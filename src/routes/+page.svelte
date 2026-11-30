<script lang="ts">
	import { onMount } from 'svelte';
	import {
		createAssembly,
		reduce,
		timeline,
		type AssemblyState
	} from '#lib/game/assembly';
	import { createBrowserAudioBus, type AudioBus } from '#lib/game/audio';
	import { createMusic, type MusicBus } from '#lib/game/music';
	import Menu from '#lib/components/Menu.svelte';
	import SettingsPanel from '#lib/components/SettingsPanel.svelte';
	import {
		computeLayout,
		screenToWorld,
		worldToScreen,
		type Insets,
		type Layout,
		type Point,
		type Viewport
	} from '#lib/game/layout';
	import { MAX_LEVEL, vehicleAtLevel } from '#lib/game/difficulty';
	import { familyOf } from '#lib/game/families';
	import { jobOf } from '#lib/game/jobs';
	import {
		dismissInstall,
		install,
		promptInstall,
		shouldOfferInstall
	} from '#lib/install.svelte';
	import { PARTS, partName } from '#lib/game/parts';
	import { attachPointerHandlers, hitPiece } from '#lib/game/pointer';
	import { speakPart } from '#lib/game/speech';
	import { FIRST_VEHICLE_ID, getVehicle, nextVehicleId, type Vehicle } from '#lib/game/vehicles';
	import { createViewer, stepViewer, viewerTiming, type ViewerState } from '#lib/game/viewer';
	import {
		hydratePrefs,
		markHintSeen,
		noteBuildFinished,
		noteBuildStall,
		prefs,
		recordBuild,
		recordBuildCount,
		setMuted
	} from '#lib/preferences.svelte';
	import { devicePixelRatioFor, prepareCanvas } from '#lib/render/draw';
	import { drawJob, arrivalFrame } from '#lib/render/jobs';
	import { driveDistance, motionAt, roadScroll, shouldPaint } from '#lib/render/motion';
	import { liftFor } from '#lib/render/flight';
	import { createConfetti, createDust } from '#lib/render/particles';
	import { drawFarLayer, drawRoad, sceneForBuild, type SceneId } from '#lib/render/scene';
	import { TOWN_RISE_MS, isMilestone, townBlocks, townFlags, townLayout } from '#lib/render/town';
	import { drawShelf, pieceBoxes, trayPieces, type TrayPiece } from '#lib/render/tray';
	import {
		drawChassisGhosts,
		drawContactShadow,
		drawPart,
		drawPlacedParts,
		drawVehicle
	} from '#lib/render/vehicle';

	let canvas: HTMLCanvasElement | undefined = $state();
	let screen: 'menu' | 'game' | 'settings' | 'garage' = $state('menu');
	let started = $state(false);
	let audioRef: AudioBus | null = null;
	let musicRef: MusicBus | null = null;
	let requestVehicle: ((id: string) => void) | null = null;
	let startVoice: (() => void) | null = null;
	let pauseForMenu: (() => void) | null = null;
	let openGarage: ((id: string) => void) | null = null;
	let exitViewer: (() => void) | null = null;
	let viewerState: ViewerState | null = $state(null);
	let movingPart: string | null = $state(null);

	const play = (vehicleId?: string) => {
		started = true;
		screen = 'game';
		audioRef?.unlock();
		musicRef?.start();
		if (typeof vehicleId === 'string') requestVehicle?.(vehicleId);
		else startVoice?.();
	};

	const backFromSettings = () => {
		screen = started ? 'game' : 'menu';
	};

	$effect(() => {
		audioRef?.setVolumes({
			master: prefs.sound,
			music: prefs.music,
			sfx: prefs.sfx,
			voices: prefs.voices
		});
		audioRef?.setMuted(prefs.muted);
	});

	const installHint = $derived.by((): 'ios' | 'chromium' | null => {
		if (!shouldOfferInstall(install, prefs.garage.length)) return null;
		return install.platform === 'chromium' ? 'chromium' : install.platform === 'ios' ? 'ios' : null;
	});

	const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
	const easeInCubic = (t: number) => t * t * t;
	const easeOutBack = (t: number) => {
		const c1 = 1.70158;
		const c3 = c1 + 1;
		return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
	};
	const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

	onMount(() => {
		if (!canvas) return;
		const element = canvas;
		const params = new URLSearchParams(window.location.search);
		const testMode = params.has('test');
		const timeScale = testMode ? 0.2 : 1;
		const requestedVehicle = params.get('vehicle');

		let baseVehicle: Vehicle = getVehicle(requestedVehicle ?? FIRST_VEHICLE_ID);
		let vehicle: Vehicle = baseVehicle;
		let previousVehicleId: string | null = null;
		let layout: Layout;
		let state: AssemblyState;
		let hintSlotId: string | null = null;
		let sparks: { x: number; y: number; born: number }[] = [];
		let sparklesSpawned = 0;
		let lastPlacedCount = 0;
		let lastClient: Point | null = null;
		let lastInteraction = 0;
		let hiddenAccum = 0;
		let hiddenAt: number | null = null;
		const nowMs = () => performance.now() - hiddenAccum;
		let reduced =
			typeof window.matchMedia === 'function' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		let scene: SceneId = sceneForBuild(prefs.builds);
		let needsPaint = true;
		let frames = 0;
		/** Guards the reward so a delayed frame cannot lose or repeat it. */
		let completedVehicleId: string | null = null;
		let stallNoted = false;
		let jobs = 0;
		let realigns = 0;
		/** The newest building's rise: a milestone moment that outlives the drop. */
		let townRise: { startedAt: number; index: number } | null = null;
		/** How many rises have started; monotonic, unlike the drawn `rising` flag. */
		let townRises = 0;
		/** The rise view for this instant, or undefined once it has finished. */
		const townRiseNow = (now: number) =>
			townRise && now - townRise.startedAt < TOWN_RISE_MS
				? { index: townRise.index, progress: (now - townRise.startedAt) / TOWN_RISE_MS }
				: undefined;

		const dust = createDust();
		const confetti = createConfetti();
		const audio = createBrowserAudioBus();
		const music = createMusic(audio.context(), audio.musicInput() ?? undefined);
		music.setVolume(1);
		hydratePrefs();
		// The backdrop follows the persisted total, so the rotation continues across sessions.
		scene = sceneForBuild(prefs.builds);

		const requestedLevel = params.get('level');
		if (requestedLevel !== null) {
			const parsed = Number.parseInt(requestedLevel, 10);
			prefs.difficulty = {
				...prefs.difficulty,
				level: Number.isFinite(parsed) ? Math.max(0, Math.min(MAX_LEVEL, parsed)) : 0,
				streak: 0,
				stalls: 0
			};
		}
		baseVehicle = getVehicle(requestedVehicle ?? FIRST_VEHICLE_ID);
		vehicle = vehicleAtLevel(baseVehicle, prefs.difficulty.level);

		audio.setMuted(prefs.muted);
		audio.setVolumes({
			master: prefs.sound,
			music: prefs.music,
			sfx: prefs.sfx,
			voices: prefs.voices
		});
		audioRef = audio;
		musicRef = music;
		startVoice = () => audio.voice(familyOf(vehicle));
		pauseForMenu = () => {
			if (
				!stallNoted &&
				state.phase === 'assembling' &&
				state.placed.length > 0 &&
				state.placed.length < state.anchors.length
			) {
				stallNoted = true;
				noteBuildStall();
			}
		};

		const insetProbe = document.createElement('div');
		insetProbe.setAttribute('aria-hidden', 'true');
		insetProbe.style.cssText =
			'position:fixed;inset:0;pointer-events:none;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);';
		document.body.appendChild(insetProbe);

		const viewport = (): Viewport => {
			const rect = element.getBoundingClientRect();
			return { width: rect.width, height: rect.height };
		};

		const readInsets = (): Insets => {
			const style = getComputedStyle(insetProbe);
			const unitsPerPixel = 800 / Math.max(viewport().height, 1);
			const px = (value: string) => (Number.parseFloat(value) || 0) * unitsPerPixel;
			return {
				top: px(style.paddingTop),
				right: px(style.paddingRight),
				bottom: px(style.paddingBottom),
				left: px(style.paddingLeft)
			};
		};

		const originFor = (l: Layout, v: Vehicle): Point => ({
			x: l.worldWidth / 2 - (v.width / 2) * l.gameScale,
			y: l.roadY + 10 - v.groundY * l.gameScale
		});

		const measure = (v: Vehicle) => {
			const vp = viewport();
			const largest = Math.max(...v.slots.map((slot) => PARTS[slot.part].radius));
			layout = computeLayout(vp, v, pieceBoxes(v), readInsets(), largest);
			needsPaint = true;
			return layout;
		};

		const worldAt = (client: Point, l: Layout): Point => {
			const rect = element.getBoundingClientRect();
			return screenToWorld(
				l,
				{ width: rect.width, height: rect.height },
				{ x: client.x - rect.left, y: client.y - rect.top }
			);
		};
		const toWorld = (client: Point) => worldAt(client, layout);

		const reset = (now: number) => {
			completedVehicleId = null;
			stallNoted = false;
			measure(vehicle);
			state = createAssembly(
				vehicle,
				layout.gameScale,
				layout.snapRadius,
				now,
				timeScale,
				originFor(layout, vehicle)
			);
		};

		// The garage viewer runs its own clock; the assembly below stays exactly where it was
		// until `exitViewer` hands the menu (and a later Resume) back to the game's vehicle.
		openGarage = (id) => {
			// This runs inside a real tap handler, which is the only place a cold-load
			// AudioContext may be resumed: the garage is reachable before the first Play.
			audio.unlock();
			const viewed = getVehicle(id);
			viewerState = createViewer(id, nowMs(), reduced);
			screen = 'garage';
			measure(viewed);
			audio.voice(familyOf(viewed));
			if (viewed.flight) audio.rotor();
			else audio.engine();
			lastInteraction = nowMs();
			needsPaint = true;
		};

		exitViewer = () => {
			viewerState = null;
			screen = 'menu';
			// Restore the game's own vehicle, so a later Resume is not sized for the viewed one.
			measure(vehicle);
			// A resize while the viewer was open could not re-anchor the frozen assembly; the game
			// is in charge again, so put its parts back on the viewport it will actually be drawn on.
			realign(null);
			needsPaint = true;
		};

		const shelfCenters = () => {
			const centres: Record<string, Point> = {};
			for (const row of layout.rows) {
				for (const placed of row) {
					centres[placed.slotId] = {
						x: placed.rect.x + placed.rect.w / 2,
						y: placed.rect.y + placed.rect.h / 2
					};
				}
			}
			return centres;
		};

		let trayMemo: { state: AssemblyState; layout: Layout; vehicle: Vehicle; pieces: TrayPiece[] } | null =
			null;
		const shelfPieces = () => {
			if (
				trayMemo &&
				trayMemo.state === state &&
				trayMemo.layout === layout &&
				trayMemo.vehicle === vehicle
			) {
				return trayMemo.pieces;
			}
			const pieces = trayPieces(vehicle, state, layout);
			trayMemo = { state, layout, vehicle, pieces };
			return pieces;
		};

		const realign = (at: Point | null) => {
			realigns++;
			const previous = state;
			const scaleRatio = layout.gameScale / Math.max(previous.gameScale, 0.0001);
			const fresh = createAssembly(
				vehicle,
				layout.gameScale,
				layout.snapRadius,
				nowMs(),
				timeScale,
				originFor(layout, vehicle)
			);
			state = {
				...fresh,
				phase: previous.phase,
				placed: previous.placed,
				phaseStartedAt: previous.phaseStartedAt,
				arrivedAt: previous.arrivedAt,
				// A resize must not restart a job that already fired.
				jobStartedAt: previous.jobStartedAt,
				drag: previous.drag
					? {
							...previous.drag,
							grab: {
								x: previous.drag.grab.x * scaleRatio,
								y: previous.drag.grab.y * scaleRatio
							},
							at: at ?? previous.drag.at
						}
					: null,
				settle: null
			};
		};

		const onMutePointer = (event: PointerEvent) => {
			if (screen !== 'game') return;
			// The shelf, and the mute icon with it, is not drawn during the job beat. A hit test
			// there would let a corner tap silence the game with no icon left to undo it.
			if (state.phase === 'working') return;
			const world = toWorld({ x: event.clientX, y: event.clientY });
			const button = layout.muteButton;
			if (
				world.x >= button.x &&
				world.x <= button.x + button.w &&
				world.y >= button.y &&
				world.y <= button.y + button.h
			) {
				setMuted(!prefs.muted);
				audio.setMuted(prefs.muted);
				needsPaint = true;
				event.preventDefault();
				event.stopPropagation();
			}
		};
		element.addEventListener('pointerdown', onMutePointer);

		const trackClient = (event: PointerEvent) => {
			lastClient = { x: event.clientX, y: event.clientY };
			lastInteraction = nowMs();
		};
		// A stale hover would keep the last piece lifted after the pointer left the canvas.
		const clearClient = () => {
			lastClient = null;
		};
		element.addEventListener('pointermove', trackClient);
		element.addEventListener('pointerdown', trackClient);
		element.addEventListener('pointerleave', clearClient);

		// While the vehicle waits at the work site the whole scene is the button; a toddler aims
		// at the picture, not at the prop. fireJob ignores the tap outside that wait. Only the
		// primary left-button contact counts: a second finger or a right-click is not a tap. A
		// tap on the viewer's stage is not the game's: the build behind it must stay frozen.
		const onJobTap = (event: PointerEvent) => {
			if (screen !== 'game' || !event.isPrimary || event.button !== 0) return;
			fireJob(nowMs());
		};
		element.addEventListener('pointerdown', onJobTap);

		// The viewer's stage is its own button: a tap replays the watched job. The game's job
		// listener above is gated on `screen === 'game'`, so the two can never cross.
		const onViewerTap = (event: PointerEvent) => {
			if (screen !== 'garage' || !viewerState) return;
			if (!event.isPrimary || event.button !== 0) return;
			fireViewer(nowMs());
		};
		element.addEventListener('pointerdown', onViewerTap);

		const detachPointer = attachPointerHandlers(element, {
			isActive: () => screen === 'game' && state.phase === 'assembling' && state.drag === null,
			hit: (world) =>
				hitPiece(shelfPieces(), world, 44 * (800 / Math.max(viewport().height, 1))),
			onPick: (piece: TrayPiece, world: Point) => {
				audio.unlock();
				audio.pick();
				movingPart = partName(piece.part);
				speakPart(movingPart);
				hintSlotId = null;
				state = reduce(state, {
					type: 'pick',
					slotId: piece.slotId,
					at: world,
					now: nowMs(),
					origin: {
						x: piece.rect.x + piece.rect.w / 2,
						y: piece.rect.y + piece.rect.h / 2
					}
				});
			},
			onMove: (world) => {
				state = reduce(state, { type: 'move', at: world });
				needsPaint = true;
			},
			onDrop: (world) => {
				const before = state.placed.length;
				state = reduce(state, {
					type: 'drop',
					at: world,
					now: nowMs(),
					shelfCenters: shelfCenters()
				});
				needsPaint = true;
				movingPart = null;
				if (state.placed.length > before) {
					audio.snap();
					markHintSeen();
					if (state.phase === 'ready') completeBuild();
				}
			},
			toWorld
		});

		const slotScale = (slotId: string) => {
			const slot = vehicle.slots.find((s) => s.id === slotId);
			return (slot?.scale ?? 1) * layout.gameScale;
		};

		const beginDrive = () => {
			if (reduced) return;
			dust.spawn(layout.vehicleAnchor.x, layout.roadY + 6, 8);
		};

		const celebrate = () => {
			if (reduced) return;
			confetti.spawn(
				layout.vehicleAnchor.x,
				layout.roadY - vehicle.height * 0.45 * layout.gameScale,
				[vehicle.palette.shell, vehicle.palette.trim, vehicle.palette.lamp, '#FFFFFF'],
				44
			);
		};

		// Fire the reward from the drop itself, not from a later frame: a stalled frame can
		// otherwise skip the ready phase entirely and lose the garage entry and ramp step.
		const completeBuild = () => {
			if (completedVehicleId === baseVehicle.id) return;
			completedVehicleId = baseVehicle.id;
			prefs.builds += 1;
			recordBuildCount(prefs.builds);
			if (isMilestone(prefs.builds)) {
				const blocks = townBlocks(prefs.builds);
				const grew = blocks > townBlocks(prefs.builds - 1);
				scene = 'town';
				if (grew && !reduced) {
					const newest = townLayout(blocks, layout.worldWidth, layout.roadY)[blocks - 1];
					confetti.spawn(
						newest.x + newest.w / 2,
						layout.roadY - 18,
						['#FFD166', '#FFFFFF', vehicle.palette.trim],
						26
					);
					townRise = { startedAt: nowMs(), index: blocks - 1 };
					townRises++;
				}
				audio.milestone();
			}
			audio.complete();
			celebrate();
			recordBuild(baseVehicle.id);
			noteBuildFinished();
			needsPaint = true;
		};

		// The job is the child's payoff: a tap starts it, and the wait block below starts it for
		// them if they do not. The sound and the count land on the action, not on arrival.
		const fireJob = (now: number) => {
			if (state.phase !== 'working' || state.jobStartedAt !== null) return;
			state = reduce(state, { type: 'job', now });
			jobs++;
			audio.job(jobOf(vehicle));
			needsPaint = true;
		};

		// The viewer's job is the same payoff as the game's: a tap starts it, and the viewer's
		// tick starts it for the child if they do not. The state machine ignores a tap outside
		// the wait, so the phase guard here only keeps a stale call from firing twice.
		const fireViewer = (now: number) => {
			// Compare the phase, never object identity: `viewerState` is a $state proxy.
			if (!viewerState || viewerState.phase !== 'waiting') return;
			// Safety net: a tap here is a gesture too, so the context is resumed before the job
			// sound is scheduled into it.
			audio.unlock();
			viewerState = stepViewer(viewerState, { type: 'tap', now }, timeScale, reduced);
			audio.job(jobOf(getVehicle(viewerState.vehicleId)));
			needsPaint = true;
		};

		const handOff = (now: number) => {
			confetti.clear();
			sparks = [];
			completedVehicleId = null;
			stallNoted = false;
			movingPart = null;
			townRise = null;
			scene = sceneForBuild(prefs.builds);
			const next = nextVehicleId(baseVehicle.id, previousVehicleId);
			previousVehicleId = baseVehicle.id;
			baseVehicle = getVehicle(next);
			vehicle = vehicleAtLevel(baseVehicle, prefs.difficulty.level);
			measure(vehicle);
			state = reduce(state, {
				type: 'arrive',
				vehicleId: next,
				vehicle,
				now,
				gameScale: layout.gameScale,
				snapRadius: layout.snapRadius,
				origin: originFor(layout, vehicle)
			});
		};

		const paint = (now: number, dt: number) => {
			const painter = prepareCanvas(element, viewport(), devicePixelRatioFor(window), layout);
			const ctx = painter.ctx;
			const timings = timeline(state.timeScale);
			const driving = state.phase === 'driving';
			const drivingT = driving ? clamp01((now - state.phaseStartedAt) / timings.driveMs) : 0;
			const driveOffset = driving
				? easeInCubic(drivingT) * (layout.worldWidth + vehicle.width * layout.gameScale)
				: 0;
			const readyT = state.phase === 'ready' ? now - state.phaseStartedAt : 0;

			const scroll = reduced ? 0 : driveOffset * 0.35;
			const frozen = reduced || params.get('motion') === 'off';
			const frame = frozen ? undefined : motionAt(now, layout.worldWidth, layout.roadY);
			const rise = scene === 'town' ? townRiseNow(now) : undefined;
			drawFarLayer(
				ctx,
				layout,
				scroll,
				scene,
				frame,
				scene === 'town'
					? { blocks: townBlocks(prefs.builds), flags: townFlags(prefs.builds), rise }
					: undefined
			);
			drawRoad(ctx, layout, driving ? roadScroll(driveOffset, reduced) : 0);
			// 0.6 Hz as specified; /265 ms is one radian at that period.
			const breathe = reduced ? 0 : 0.5 * Math.sin(now / 265);
			const hovered =
				reduced || state.drag || state.phase !== 'assembling' || !lastClient
					? null
					: (hitPiece(
							shelfPieces(),
							worldAt(lastClient, layout),
							44 * (800 / Math.max(viewport().height, 1))
						)?.slotId ?? null);

			if (state.phase === 'assembling') {
				drawContactShadow(ctx, vehicle, layout);
				drawChassisGhosts(ctx, vehicle, state, layout, now);
				drawPlacedParts(ctx, vehicle, state, layout, 1, breathe);
			} else if (state.phase === 'ready') {
				const hop = reduced ? 0 : 16 * Math.sin(Math.PI * Math.min(1, readyT / 260));
				drawContactShadow(ctx, vehicle, layout);
				const squash =
					!reduced && readyT < 250 ? 1 - 0.06 * Math.sin((Math.PI * readyT) / 250) : 1;
				const lampAlpha = readyT < 500 ? 0.35 + 0.65 * (Math.floor(readyT / 90) % 2) : 1;
				drawVehicle(ctx, vehicle, state, layout, 0, squash, hop + breathe);
				drawPlacedParts(ctx, vehicle, state, layout, lampAlpha, hop + breathe);
			} else if (state.phase === 'driving') {
				drawContactShadow(ctx, vehicle, layout, driveOffset);
				const lift = vehicle.flight && !reduced ? liftFor('driving', drivingT) : 0;
				drawVehicle(
					ctx,
					vehicle,
					state,
					layout,
					driveOffset,
					1,
					lift,
					1,
					driveDistance(driveOffset, layout.gameScale, reduced),
					now - state.phaseStartedAt
				);
			} else if (state.phase === 'working') {
				const waiting = state.jobStartedAt === null;
				const jobT = waiting ? 0 : clamp01((now - state.jobStartedAt!) / timings.workMs);
				const pulse = (Math.sin(now / 140) + 1) / 2;
				// A short fade stops the job scene snapping in after the vehicle drives off.
				const enter = waiting && !reduced ? clamp01((now - state.phaseStartedAt) / 150) : 1;
				drawJob(ctx, vehicle, jobOf(vehicle), layout, jobT, reduced, waiting, pulse, enter);
			} else {
				const arrivedT = clamp01((now - (state.arrivedAt ?? now)) / timings.arriveMs);
				const offset = -(vehicle.width * layout.gameScale) * (1 - easeOutBack(arrivedT));
				const liftIn = vehicle.flight && !reduced ? liftFor('arriving', arrivedT) : 0;
				drawContactShadow(ctx, vehicle, layout, offset);
				ctx.save();
				ctx.translate(offset, -liftIn);
				drawChassisGhosts(ctx, vehicle, state, layout, now);
				ctx.restore();
			}

			if (!reduced) {
				for (const spark of sparks) {
					const t = clamp01((now - spark.born) / 420);
					const radius = 6 + 10 * t;
					ctx.save();
					ctx.globalAlpha = 1 - t;
					ctx.strokeStyle = '#FFD166';
					ctx.lineWidth = 3;
					for (let k = 0; k < 8; k++) {
						const angle = (k / 8) * Math.PI * 2 + t;
						ctx.beginPath();
						ctx.moveTo(spark.x + Math.cos(angle) * 4, spark.y + Math.sin(angle) * 4);
						ctx.lineTo(spark.x + Math.cos(angle) * radius, spark.y + Math.sin(angle) * radius);
						ctx.stroke();
					}
					ctx.restore();
				}
			}

			if (state.phase !== 'working') {
				const hidden = state.drag?.slotId ?? state.settle?.slotId ?? null;
				const arriving = state.phase === 'arriving';
				const pieces = shelfPieces().filter((piece) => piece.slotId !== hidden);
				drawShelf(ctx, layout, pieces, PARTS, {
					muted: prefs.muted,
					reduced,
					now,
					hintSlotId,
					liftSlotId: hovered,
					alphaFor: arriving
						? (index) =>
								clamp01((now - (state.arrivedAt ?? now) - index * 60) / 180)
						: undefined
				});
			}

			if (state.drag) {
				drawPart(
					ctx,
					PARTS[state.drag.part],
					{ x: state.drag.at.x - state.drag.grab.x, y: state.drag.at.y - state.drag.grab.y },
					slotScale(state.drag.slotId),
					{ lift: 3 }
				);
			} else if (state.settle) {
				const settle = state.settle;
				const t = clamp01((now - settle.startedAt) / settle.duration);
				const eased = easeOutCubic(t);
				drawPart(
					ctx,
					PARTS[vehicle.slots.find((s) => s.id === settle.slotId)!.part],
					{
						x: settle.from.x + (settle.to.x - settle.from.x) * eased,
						y: settle.from.y + (settle.to.y - settle.from.y) * eased
					},
					slotScale(settle.slotId),
					{ squash: 0.88 + 0.12 * eased }
				);
			}

			dust.step(dt);
			dust.draw(ctx);
			confetti.step(dt);
			confetti.draw(ctx);

			element.dataset.vehicle = state.vehicleId;
			element.dataset.phase = state.phase;
			element.dataset.placed = String(state.placed.length);
			element.dataset.tray = String(shelfPieces().length);
			element.dataset.muted = String(prefs.muted);
			element.dataset.hint = String(hintSlotId !== null);
			element.dataset.level = String(prefs.difficulty.level);
			element.dataset.family = familyOf(vehicle);
			element.dataset.job = jobOf(vehicle);
			element.dataset.garage = String(prefs.garage.length);
			element.dataset.scene = scene;
		};

		const paintViewer = (now: number, timings: ReturnType<typeof viewerTiming>) => {
			if (!viewerState) return;
			const viewed = getVehicle(viewerState.vehicleId);
			const ctx = prepareCanvas(element, viewport(), devicePixelRatioFor(window), layout).ctx;
			const ambient = reduced ? undefined : motionAt(now, layout.worldWidth, layout.roadY);

			if (viewerState.phase === 'arriving') {
				// The job's own stage, so the vehicle lands where the wait will paint it: the
				// airlift slides in on the midline instead of jumping there at the handover.
				const job = arrivalFrame(viewed, layout);
				const half = (viewed.width * job.stage.scale) / 2;
				const from = -(job.stage.centreX + half);
				const t = clamp01((now - viewerState.phaseStartedAt) / timings.arriveMs);
				const offset = from * (1 - easeOutCubic(t));
				drawFarLayer(
					ctx,
					layout,
					-offset * 0.35,
					scene,
					ambient,
					scene === 'town'
						? { blocks: townBlocks(prefs.builds), flags: townFlags(prefs.builds) }
						: undefined
				);
				drawRoad(ctx, layout, 0);
				drawContactShadow(ctx, viewed, job.layout, offset);
				drawVehicle(
					ctx,
					viewed,
					job.state,
					job.layout,
					offset,
					1,
					0,
					1,
					driveDistance(offset - from, job.stage.scale, reduced),
					now - viewerState.phaseStartedAt
				);
				return;
			}

			drawFarLayer(
				ctx,
				layout,
				0,
				scene,
				ambient,
				scene === 'town'
					? { blocks: townBlocks(prefs.builds), flags: townFlags(prefs.builds) }
					: undefined
			);
			drawRoad(ctx, layout, 0);

			if (viewerState.phase === 'waiting') {
				drawJob(
					ctx,
					viewed,
					jobOf(viewed),
					layout,
					0,
					reduced,
					true,
					(Math.sin(now / 140) + 1) / 2,
					reduced ? 1 : clamp01((now - viewerState.phaseStartedAt) / 150)
				);
				return;
			}

			const started = viewerState.jobStartedAt ?? now;
			drawJob(ctx, viewed, jobOf(viewed), layout, clamp01((now - started) / timings.workMs), reduced);
		};

		const updateHint = (now: number) => {
			const idleFor = now - lastInteraction;
			const delay = prefs.seenHint ? 12_000 : 2_000;
			const eligible =
				state.phase === 'assembling' && state.drag === null && state.settle === null;

			if (!eligible || idleFor < delay) {
				hintSlotId = null;
				return;
			}
			if (hintSlotId === null) hintSlotId = shelfPieces()[0]?.slotId ?? null;
		};

		requestVehicle = (id) => {
			previousVehicleId = baseVehicle.id;
			baseVehicle = getVehicle(id);
			vehicle = vehicleAtLevel(baseVehicle, prefs.difficulty.level);
			movingPart = null;
			measure(vehicle);
			lastPhase = 'assembling';
			reset(nowMs());
			hintSlotId = null;
			confetti.clear();
			dust.clear();
			audio.voice(familyOf(vehicle));
			needsPaint = true;
		};

		lastInteraction = nowMs();
		reset(nowMs());

		let raf = 0;
		let last = 0;
		let lastPhase = 'assembling';

		const frame = () => {
			const now = nowMs();
			const dt = Math.min(32, now - last);
			last = now;

			// The viewer owns the clock while it is open: the assembly reducer must not tick, so
			// the build behind it stays exactly where the child left it.
			if (screen === 'garage' && viewerState) {
				// Compare phases, not object identity: `viewerState` is a $state proxy, so assigning
				// the same underlying state can still yield a different reference.
				const phase = viewerState.phase;
				viewerState = stepViewer(viewerState, { type: 'tick', now }, timeScale, reduced);
				if (viewerState.phase !== phase) {
					needsPaint = true;
					if (viewerState.phase === 'acting') audio.job(jobOf(getVehicle(viewerState.vehicleId)));
				}
				const timings = viewerTiming(timeScale);
				if (
					shouldPaint({
						reduced,
						hidden: document.hidden,
						dirty: needsPaint,
						animating: viewerState.phase !== 'waiting',
						active: true
					})
				) {
					paintViewer(now, timings);
					needsPaint = false;
					frames++;
				}
				raf = requestAnimationFrame(frame);
				return;
			}

			const previousPhase = lastPhase;
			const previous = state;
			state = reduce(state, { type: 'tick', now });
			if (state !== previous) needsPaint = true;

			if (state.placed.length > lastPlacedCount) {
				const added = state.placed[state.placed.length - 1];
				const anchor = state.anchors.find((entry) => entry.slotId === added);
				if (anchor && !reduced) {
					sparks.push({ x: anchor.x, y: anchor.y, born: now });
					sparklesSpawned++;
				}
			}
			lastPlacedCount = state.placed.length;
			sparks = sparks.filter((spark) => now - spark.born < 420);

			if (state.phase === 'ready') completeBuild();

			if (previousPhase !== state.phase) {
				if (state.phase === 'driving') {
					beginDrive();
					if (vehicle.flight) audio.rotor();
					else audio.engine();
				}
				if (state.phase === 'working') {
					// The job is its own vignette; leftover paper from the cheer would clutter it.
					confetti.clear();
				}
				if (state.phase === 'assembling' && previousPhase === 'arriving') {
					audio.voice(familyOf(vehicle));
				}
				needsPaint = true;
			}
			lastPhase = state.phase;

			if (state.phase === 'working') {
				const t = timeline(state.timeScale);
				if (state.jobStartedAt === null) {
					if (now - state.phaseStartedAt >= (reduced ? 0 : t.waitMs)) fireJob(now);
				} else if (now - state.jobStartedAt >= (reduced ? t.workMs * 0.5 : t.workMs)) {
					handOff(now);
				}
			}

			const hadHint = hintSlotId;
			updateHint(now);
			if (hintSlotId !== hadHint) needsPaint = true;

			const animating =
				state.drag !== null ||
				state.settle !== null ||
				state.phase !== 'assembling' ||
				(!reduced && hintSlotId !== null);
			if (
				shouldPaint({
					reduced,
					hidden: document.hidden,
					dirty: needsPaint,
					animating,
					active: screen === 'game'
				})
			) {
				paint(now, dt);
				needsPaint = false;
				frames++;
			}
			raf = requestAnimationFrame(frame);
		};

		const start = () => {
			if (raf !== 0) return;
			last = nowMs();
			raf = requestAnimationFrame(frame);
		};
		const stop = () => {
			cancelAnimationFrame(raf);
			raf = 0;
		};

		start();

		const onVisibility = () => {
			if (document.hidden) {
				if (hiddenAt === null) hiddenAt = performance.now();
				music.stop();
				stop();
				dust.clear();
				confetti.clear();
			} else {
				if (hiddenAt !== null) {
					hiddenAccum += performance.now() - hiddenAt;
					hiddenAt = null;
					lastInteraction = nowMs();
				}
				if (screen === 'game' && started) music.start();
				start();
			}
		};
		document.addEventListener('visibilitychange', onVisibility);

		const onResize = () => {
			// The viewer is sized for the vehicle it shows, and the assembly behind it is frozen:
			// re-measure the viewed vehicle and leave the game state alone.
			if (screen === 'garage' && viewerState) {
				measure(getVehicle(viewerState.vehicleId));
				needsPaint = true;
				return;
			}
			measure(vehicle);
			realign(lastClient ? worldAt(lastClient, layout) : null);
		};
		window.addEventListener('resize', onResize);
		window.visualViewport?.addEventListener('resize', onResize);
		window.visualViewport?.addEventListener('scroll', onResize);

		const motionQuery =
			typeof window.matchMedia === 'function'
				? window.matchMedia('(prefers-reduced-motion: reduce)')
				: null;
		const onMotion = () => {
			reduced = motionQuery?.matches ?? false;
		};
		motionQuery?.addEventListener('change', onMotion);

		if (testMode) {
			(window as unknown as Record<string, unknown>).__vw = {
				rects: () => {
					const vp = viewport();
					const toScreen = (p: Point) => worldToScreen(layout, vp, p);
					const shelf = shelfPieces().map((piece) => {
						const topLeft = toScreen({ x: piece.rect.x, y: piece.rect.y });
						const bottomRight = toScreen({
							x: piece.rect.x + piece.rect.w,
							y: piece.rect.y + piece.rect.h
						});
						return {
							slotId: piece.slotId,
							part: piece.part,
							x: topLeft.x,
							y: topLeft.y,
							w: bottomRight.x - topLeft.x,
							h: bottomRight.y - topLeft.y
						};
					});
					const slots = state.anchors.map((anchor) => {
						const p = toScreen({ x: anchor.x, y: anchor.y });
						return { slotId: anchor.slotId, part: anchor.part, x: p.x, y: p.y };
					});
					const muteTopLeft = toScreen({ x: layout.muteButton.x, y: layout.muteButton.y });
					const muteBottomRight = toScreen({
						x: layout.muteButton.x + layout.muteButton.w,
						y: layout.muteButton.y + layout.muteButton.h
					});
					return {
						shelf,
						slots,
						mute: {
							x: muteTopLeft.x,
							y: muteTopLeft.y,
							w: muteBottomRight.x - muteTopLeft.x,
							h: muteBottomRight.y - muteTopLeft.y
						}
					};
				},
				state: () => ({
					phase: state.phase,
					vehicleId: state.vehicleId,
					placed: [...state.placed],
					tray: shelfPieces().length,
					jobStartedAt: state.jobStartedAt,
					phaseStartedAt: state.phaseStartedAt
				}),
				frames: () => frames,
				motion: () => ({ enabled: !reduced, reduced, hidden: document.hidden }),
				sparkles: () => sparklesSpawned,
				confetti: () => confetti.live(),
				level: () => prefs.difficulty.level,
				family: () => familyOf(vehicle),
				job: () => fireJob(nowMs()),
				garage: () => [...prefs.garage],
				garageOpen: (id: string) => openGarage?.(id),
				viewer: () => viewerState && { ...viewerState },
				viewerTap: () => fireViewer(nowMs()),
				builds: () => prefs.builds,
				town: () => ({
					builds: prefs.builds,
					blocks: townBlocks(prefs.builds),
					flags: townFlags(prefs.builds),
					milestone: isMilestone(prefs.builds),
					rising: townRiseNow(nowMs()) !== undefined,
					rises: townRises
				}),
				jobs: () => jobs,
				realigns: () => realigns,
				scene: () => scene,
				drag: () => {
					if (!state.drag) return null;
					const screen = worldToScreen(layout, viewport(), {
						x: state.drag.at.x,
						y: state.drag.at.y
					});
					return { part: state.drag.part, screen };
				},
				pickOne: () => {
					const piece = shelfPieces()[0];
					if (!piece) return;
					const at = {
						x: piece.rect.x + piece.rect.w / 2,
						y: piece.rect.y + piece.rect.h / 2
					};
					state = reduce(state, {
						type: 'pick',
						slotId: piece.slotId,
						at,
						now: nowMs(),
						origin: at
					});
					hintSlotId = null;
				},
				complete: () => {
					for (const anchor of [...state.anchors]) {
						if (state.placed.includes(anchor.slotId)) continue;
						const at = { x: anchor.x, y: anchor.y };
						state = reduce(state, {
							type: 'pick',
							slotId: anchor.slotId,
							at,
							now: nowMs(),
							origin: at
						});
						state = reduce(state, {
							type: 'drop',
							at,
							now: nowMs(),
							shelfCenters: {}
						});
					}
					if (state.phase === 'ready') completeBuild();
				}
			};
		}

		return () => {
			stop();
			music.stop();
			audio.close();
			audioRef = null;
			musicRef = null;
			requestVehicle = null;
			startVoice = null;
			pauseForMenu = null;
			openGarage = null;
			exitViewer = null;
			detachPointer();
			element.removeEventListener('pointerdown', onMutePointer);
			element.removeEventListener('pointermove', trackClient);
			element.removeEventListener('pointerdown', trackClient);
			element.removeEventListener('pointerdown', onJobTap);
			element.removeEventListener('pointerdown', onViewerTap);
			element.removeEventListener('pointerleave', clearClient);
			document.removeEventListener('visibilitychange', onVisibility);
			window.removeEventListener('resize', onResize);
			window.visualViewport?.removeEventListener('resize', onResize);
			window.visualViewport?.removeEventListener('scroll', onResize);
			motionQuery?.removeEventListener('change', onMotion);
			insetProbe.remove();
		};
	});
</script>

<canvas bind:this={canvas} data-testid="stage"></canvas>

{#if screen === 'game' && started}
	<button
		class="gear"
		type="button"
		aria-label="Menu"
		onclick={() => {
			pauseForMenu?.();
			movingPart = null;
			screen = 'menu';
		}}
	>
		<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
			<path
				d="M4 6h16M4 12h16M4 18h16"
				stroke="currentColor"
				stroke-width="2.4"
				stroke-linecap="round"
			/>
		</svg>
	</button>
	{#if movingPart}
		<div class="piece-label" data-testid="piece-label" aria-live="polite">{movingPart}</div>
	{/if}
{/if}

{#if screen === 'garage' && viewerState}
	<div class="viewer" data-testid="viewer">
		<button
			class="gear"
			type="button"
			aria-label="Menu"
			data-testid="viewer-back"
			onclick={() => exitViewer?.()}
		>
			<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
				<path
					d="M4 6h16M4 12h16M4 18h16"
					stroke="currentColor"
					stroke-width="2.4"
					stroke-linecap="round"
				/>
			</svg>
		</button>
		<button
			class="play"
			type="button"
			data-testid="viewer-play"
			aria-label="Build it again"
			onclick={() => {
				const id = viewerState?.vehicleId;
				if (!id) return;
				viewerState = null;
				play(id);
			}}
		>
			<svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true">
				<path d="M8 5.5v13l11-6.5z" fill="currentColor" />
			</svg>
		</button>
	</div>
{/if}

{#if screen === 'menu'}
	<Menu
		{started}
		{installHint}
		garage={prefs.garage}
		onplay={() => play()}
		onpick={(id) => openGarage?.(id)}
		oninstall={() => void promptInstall()}
		ondismissinstall={dismissInstall}
		onsettings={() => (screen = 'settings')}
	/>
{:else if screen === 'settings'}
	<SettingsPanel onback={backFromSettings} />
{/if}

<style>
	:global(html, body) {
		margin: 0;
		height: 100%;
		overflow: hidden;
		background: #bfeaff;
	}
	canvas {
		display: block;
		width: 100vw;
		height: 100dvh;
		touch-action: none;
	}

	.piece-label {
		position: fixed;
		top: max(6px, env(safe-area-inset-top));
		left: 50%;
		transform: translateX(-50%);
		z-index: 15;
		pointer-events: none;
		padding: 6px 20px;
		border-radius: 999px;
		border: 3px solid #3a271b;
		background: #fff9ec;
		color: #3a271b;
		font-size: clamp(19px, 5.5vw, 26px);
		font-weight: 700;
		line-height: 1.1;
		box-shadow: 0 4px 0 #3a271b;
		animation: label-pop 140ms ease-out;
	}

	@keyframes label-pop {
		from {
			opacity: 0;
			transform: translateX(-50%) scale(0.85);
		}
		to {
			opacity: 1;
			transform: translateX(-50%) scale(1);
		}
	}

	.gear {
		position: fixed;
		left: max(14px, env(safe-area-inset-left));
		bottom: max(14px, env(safe-area-inset-bottom));
		width: 52px;
		height: 52px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		border: 3px solid rgb(58 39 27 / 0.35);
		background: rgb(255 249 236 / 0.85);
		color: #3a271b;
		padding: 0;
		z-index: 10;
		touch-action: manipulation;
	}

	/* The viewer is a transparent overlay: taps on the stage still belong to the canvas. */
	.viewer {
		position: fixed;
		inset: 0;
		pointer-events: none;
	}

	.viewer .gear {
		pointer-events: auto;
	}

	/* The viewer's one invitation: build this vehicle again. Sized for a toddler's aim. */
	.viewer .play {
		position: fixed;
		right: max(18px, env(safe-area-inset-right));
		bottom: max(18px, env(safe-area-inset-bottom));
		width: 76px;
		height: 76px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		border: 3px solid #3a271b;
		background: #ffd166;
		color: #3a271b;
		padding: 0 0 0 6px;
		z-index: 10;
		pointer-events: auto;
		touch-action: manipulation;
		box-shadow: 0 5px 0 rgb(58 39 27 / 0.35);
	}
</style>
