import { createAssembly, type AssemblyState } from '../game/assembly';
import { jobOf, type JobKind } from '../game/jobs';
import type { Layout } from '../game/layout';
import type { Vehicle } from '../game/vehicles';
import { roundedRect } from './draw';
import { OUTLINE } from './scene';
import { drawVehicle } from './vehicle';

/**
 * The job beat between the drive-off and the next vehicle. A small vignette: the vehicle
 * pulls up on the left, a prop waits on the right, and a family-specific action connects
 * the two. All values are world units, so it fits every orientation.
 */

const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function rectangle(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	w: number,
	h: number,
	fill: string
): void {
	ctx.beginPath();
	ctx.rect(x, y, w, h);
	ctx.fillStyle = fill;
	ctx.fill();
	ctx.strokeStyle = OUTLINE;
	ctx.lineWidth = 2;
	ctx.stroke();
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, fill: string): void {
	ctx.fillStyle = fill;
	ctx.beginPath();
	ctx.arc(x, y, radius, 0, Math.PI * 2);
	ctx.fill();
	ctx.strokeStyle = OUTLINE;
	ctx.lineWidth = 1.5;
	ctx.stroke();
}

function crate(ctx: CanvasRenderingContext2D, x: number, y: number, size: number): void {
	rectangle(ctx, x, y, size, size, '#C08552');
	ctx.strokeStyle = '#8A5A34';
	ctx.lineWidth = 2;
	ctx.beginPath();
	ctx.moveTo(x, y);
	ctx.lineTo(x + size, y + size);
	ctx.moveTo(x + size, y);
	ctx.lineTo(x, y + size);
	ctx.stroke();
}

function miniCar(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	size: number,
	fill: string
): void {
	roundedRect(ctx, x - size * 0.6, y - size * 0.22, size * 1.2, size * 0.5, size * 0.14);
	ctx.fillStyle = fill;
	ctx.fill();
	ctx.strokeStyle = OUTLINE;
	ctx.lineWidth = 1.8;
	ctx.stroke();
	roundedRect(ctx, x - size * 0.25, y - size * 0.52, size * 0.55, size * 0.32, size * 0.1);
	ctx.fillStyle = '#CFEFFF';
	ctx.fill();
	ctx.stroke();
	dot(ctx, x - size * 0.34, y + size * 0.3, size * 0.16, '#2B2D42');
	dot(ctx, x + size * 0.34, y + size * 0.3, size * 0.16, '#2B2D42');
}

function log(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	length: number,
	radius: number
): void {
	roundedRect(ctx, x - length / 2, y - radius, length, radius * 2, radius);
	ctx.fillStyle = '#8A5A34';
	ctx.fill();
	ctx.strokeStyle = OUTLINE;
	ctx.lineWidth = 1.8;
	ctx.stroke();
	ctx.strokeStyle = '#B98B3A';
	ctx.lineWidth = 1.5;
	for (const end of [-1, 1]) {
		ctx.beginPath();
		ctx.arc(x + end * (length / 2 - radius * 0.4), y, radius * 0.55, 0, Math.PI * 2);
		ctx.stroke();
	}
}

export interface JobStage {
	scale: number;
	centreX: number;
	propX: number;
	size: number;
	ground: number;
	right: number;
	top: number;
	origin: { x: number; y: number };
}

/** The cutscene geometry, shared by the renderer and its bounds test. */
export function jobStage(
	vehicle: Vehicle,
	layout: Layout,
	centreX = layout.worldWidth * 0.27
): JobStage {
	const scale = Math.min(
		layout.gameScale,
		(layout.worldWidth * 0.46) / Math.max(vehicle.width, 1),
		(layout.roadY - 120) / Math.max(vehicle.height, 1)
	);
	return {
		scale,
		centreX,
		propX: layout.worldWidth * 0.78,
		size: Math.max(10, vehicle.height * scale * 0.22),
		ground: layout.roadY + 12,
		right: centreX + (vehicle.width * scale) / 2,
		top: layout.roadY + 10 - vehicle.groundY * scale,
		origin: {
			x: centreX - (vehicle.width * scale) / 2,
			y: layout.roadY + 10 - vehicle.groundY * scale
		}
	};
}

/** The small forward lean the vehicle takes through its action, peaking mid-job. */
export function jobLean(progress: number): number {
	return Math.sin(Math.max(0, Math.min(1, progress)) * Math.PI) * 0.035;
}

/**
 * Jobs whose prop is fused to the vehicle — the beep arcs come from the cab, the roller starts
 * at the vehicle's front. Their invite ring marks the vehicle, not an empty patch of road.
 */
const FUSED_TO_VEHICLE: ReadonlySet<JobKind> = new Set<JobKind>(['roll', 'beep']);

/** The airlift hover, as a multiple of the prop size: high enough to see the winch fall. */
const HOVER_LIFT = 2.2;

/** The stretcher's proportions, in prop sizes. It is a long bar, so it reads as a cot. */
export const STRETCHER_LENGTH = 2.4;
export const STRETCHER_HEIGHT = 0.7;

/**
 * The airlift ring's base size, in prop sizes: the cot's half-length plus a margin, so the
 * pulse clears both ends of the stretcher instead of cutting through it.
 */
const COT_RING_SIZE = STRETCHER_LENGTH / 2 + 0.2;

/**
 * The centre of a job's vignette. Every job keeps the shared 27 % stage; the airlift is a
 * vertical beat and gets the world's midline. The renderer and the garage viewer's slide-in
 * both ask here, so a vehicle can never land at one centre and wait at another.
 */
export function jobCentre(job: JobKind, layout: Layout): number {
	return job === 'airlift' ? layout.worldWidth * 0.5 : layout.worldWidth * 0.27;
}

/**
 * Everything the job beat needs to draw its vehicle: the cutscene stage, the layout the
 * vehicle is drawn in, and the assembly state with every part already placed.
 */
export function jobFrame(
	vehicle: Vehicle,
	layout: Layout,
	centreX?: number
): { stage: JobStage; layout: Layout; state: AssemblyState } {
	const stage = jobStage(vehicle, layout, centreX);
	const state = createAssembly(vehicle, stage.scale, 0, 0, 1, stage.origin);
	return {
		stage,
		layout: {
			...layout,
			gameScale: stage.scale,
			vehicleAnchor: { x: stage.centreX, y: layout.roadY },
			outline: Math.max(1.6, layout.outline)
		},
		state: { ...state, placed: vehicle.slots.map((slot) => slot.id) }
	};
}

/**
 * The frame the garage viewer slides a vehicle in on: the job's own stage, so the vehicle
 * lands exactly where the waiting job paints it — the airlift's midline, the shared 27 %
 * vignette for every other job — rather than jumping sideways when the job takes over.
 */
export function arrivalFrame(
	vehicle: Vehicle,
	layout: Layout
): { stage: JobStage; layout: Layout; state: AssemblyState } {
	return jobFrame(vehicle, layout, jobCentre(jobOf(vehicle), layout));
}

export function drawJob(
	ctx: CanvasRenderingContext2D,
	vehicle: Vehicle,
	job: JobKind,
	layout: Layout,
	t: number,
	reduced: boolean,
	waiting = false,
	pulse = 0,
	enter = 1
): void {
	const progress = clamp01(t);
	// The wait is fully lit once it has entered: the prop and the ring are the invitation, so
	// they cannot fade with the job's own progress (which is 0 until the tap). `enter` is the
	// page's short fade-in from the phase start, so the cut off the road is softened. The job
	// itself is already on screen when the tap starts it, so it stays at full alpha until its
	// last stretch and only then fades out.
	const fade = waiting
		? clamp01(enter)
		: progress > 0.88
			? (1 - progress) / 0.12
			: 1;
	const airlift = job === 'airlift';
	// The airlift is the one vertical beat: its own centred composition instead of the shared
	// 27/78 vignette. Every other job keeps the default centre.
	const centre = jobCentre(job, layout);
	const { stage, layout: jobLayout, state: placed } = jobFrame(vehicle, layout, centre);
	const { scale, centreX, propX, size, ground, right, top } = stage;
	const fused = FUSED_TO_VEHICLE.has(job);

	// The helicopter hovers clear of the road and bobs with its rotor; reduced motion keeps
	// the static hover and drops the bob.
	const hover = airlift
		? size * HOVER_LIFT + (reduced ? 0 : Math.sin(progress * Math.PI * 2) * size * 0.15)
		: 0;
	// The line hangs from the winch pulley, so the stretcher and its ring mark that x — not the
	// stage's bbox centre, which is 22 art units to the right of the pulley.
	const pulley = airlift ? winchPulley(vehicle, stage, hover) : null;

	ctx.save();
	ctx.globalAlpha = 0.14 * fade;
	ctx.fillStyle = OUTLINE;
	ctx.beginPath();
	ctx.ellipse(centreX, ground, (vehicle.width * scale) / 2 + size, size * 0.3, 0, 0, Math.PI * 2);
	ctx.fill();

	if (waiting && !fused) {
		const ringPulse = reduced ? 0.5 : pulse;
		if (airlift && pulley) {
			// The airlift's prop is the centred stretcher, so the ring marks it there, not at
			// propX. It is centred on the cot and sized from its half-length: the ring must
			// breathe around the stretcher, not through it.
			inviteRing(
				ctx,
				pulley.x,
				ground - (size * STRETCHER_HEIGHT) / 2,
				size * COT_RING_SIZE,
				ringPulse,
				fade
			);
		} else {
			inviteRing(ctx, propX, ground - size * 0.9, size, ringPulse, fade);
		}
	}

	ctx.globalAlpha = fade;
	drawProp(ctx, job, waiting ? 0 : progress, reduced, fade, {
		vehicle,
		propX,
		ground,
		size,
		right,
		top
	});

	ctx.globalAlpha = 1;
	ctx.save();
	if (!waiting && !airlift) {
		ctx.translate(centreX, ground);
		// Reduced motion gets the static pose: the job must not add a pitch of its own.
		ctx.rotate(reduced ? 0 : jobLean(progress));
		ctx.translate(-centreX, -ground);
	}
	drawVehicle(ctx, vehicle, placed, jobLayout, 0, 1, hover, fade);
	ctx.restore();

	if (airlift && pulley) {
		ctx.globalAlpha = fade;
		drawAirlift(ctx, {
			stage,
			pulley,
			progress: waiting ? 0 : progress,
			reduced
		});
		ctx.globalAlpha = 1;
	}

	// A fused prop would be hidden under its own vehicle, so the ring goes on top of it.
	if (waiting && fused) inviteRing(ctx, centreX, ground - size * 0.35, size, reduced ? 0.5 : pulse, fade);
	ctx.restore();
}

/**
 * The belly winch pulley in world units. The job draws the level vehicle, whose slot list can
 * still be missing the winch piece, so fall back to the hull's belly just above the lifted skid
 * line. The line always hangs from this x, so the rope falls straight.
 */
function winchPulley(vehicle: Vehicle, stage: JobStage, hover: number): { x: number; y: number } {
	const winch = vehicle.slots.find((slot) => /winch/i.test(slot.part));
	if (winch) {
		return {
			x: stage.origin.x + winch.x * stage.scale,
			y: stage.origin.y + winch.y * stage.scale - hover
		};
	}
	return {
		x: stage.centreX,
		y: stage.origin.y + vehicle.groundY * stage.scale - hover - stage.size * 0.4
	};
}

/**
 * The airlift's rope and stretcher, drawn after the hull so they stay in front of it. The
 * winch line falls vertically from the pulley, hooks the stretcher on the road, and reels it up
 * under the pulley. The winch runs with the beat's progress — including under reduced motion,
 * where the beat is half the clock, so the same curve plays against that shorter beat.
 */
function drawAirlift(
	ctx: CanvasRenderingContext2D,
	pose: {
		stage: JobStage;
		pulley: { x: number; y: number };
		progress: number;
		reduced: boolean;
	}
): void {
	const { stage, pulley, progress, reduced } = pose;
	const { size, ground } = stage;
	const height = size * STRETCHER_HEIGHT;
	const act = reduced ? progress * 2 : progress;
	const out = ease(clamp01(act / 0.25));
	const rise = ease(clamp01((act - 0.3) / 0.62));
	const restTop = ground - height;
	const hookedTop = pulley.y + size * 0.25;
	const top = lerp(restTop, hookedTop, rise);
	const ropeY = lerp(pulley.y, top, out);

	if (ropeY > pulley.y + 1) {
		ctx.strokeStyle = '#6B6B6B';
		ctx.lineWidth = Math.max(1.5, size * 0.1);
		ctx.beginPath();
		ctx.moveTo(pulley.x, pulley.y);
		ctx.lineTo(pulley.x, ropeY);
		ctx.stroke();
	}

	stretcher(ctx, pulley.x, top + height / 2, size);
}

/** A rounded rescue stretcher: a pale sheet, two dark straps and a red cross. */
function stretcher(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	size: number
): void {
	const w = size * STRETCHER_LENGTH;
	const h = size * STRETCHER_HEIGHT;
	roundedRect(ctx, x - w / 2, y - h / 2, w, h, h / 2);
	ctx.fillStyle = '#DCE4EE';
	ctx.fill();
	ctx.strokeStyle = OUTLINE;
	ctx.lineWidth = 2;
	ctx.stroke();

	ctx.strokeStyle = '#39566F';
	ctx.lineWidth = Math.max(1.5, size * 0.12);
	for (const side of [-1, 1]) {
		ctx.beginPath();
		ctx.moveTo(x + side * w * 0.22, y - h / 2);
		ctx.lineTo(x + side * w * 0.22, y + h / 2);
		ctx.stroke();
	}

	const arm = size * 0.26;
	const thick = size * 0.14;
	ctx.fillStyle = '#E63946';
	ctx.fillRect(x - thick / 2, y - arm, thick, arm * 2);
	ctx.fillRect(x - arm, y - thick / 2, arm * 2, thick);
}

/** The breathing ring around the waiting prop: the toddler's "tap me" cue. */
function inviteRing(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	size: number,
	pulse: number,
	enter: number
): void {
	ctx.globalAlpha = (0.2 + 0.5 * pulse) * enter;
	ctx.strokeStyle = '#FFD166';
	ctx.lineWidth = Math.max(2, size * 0.12);
	ctx.beginPath();
	ctx.arc(x, y, size * (1.1 + 0.25 * pulse), 0, Math.PI * 2);
	ctx.stroke();
}

interface Stage {
	vehicle: Vehicle;
	propX: number;
	ground: number;
	size: number;
	right: number;
	top: number;
}

function drawProp(
	ctx: CanvasRenderingContext2D,
	job: JobKind,
	progress: number,
	reduced: boolean,
	fade: number,
	stage: Stage
): void {
	const { vehicle, propX, ground, size, right, top } = stage;
	const accent = vehicle.palette.trim;

	switch (job) {
		case 'deliver': {
			const move = reduced ? 1 : ease(clamp01((progress - 0.12) / 0.55));
			const x = lerp(propX - size * 0.5, right - size * 0.6, move);
			const y = lerp(ground - size, top + size * 0.8, move);
			rectangle(ctx, x, y, size, size, '#C08552');
			ctx.strokeStyle = '#8A5A34';
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.moveTo(x, y);
			ctx.lineTo(x + size, y + size);
			ctx.moveTo(x + size, y);
			ctx.lineTo(x, y + size);
			ctx.stroke();
			break;
		}

		case 'dig': {
			const grow = reduced ? 1 : clamp01(progress * 2.4);
			ctx.fillStyle = '#8A5A34';
			ctx.beginPath();
			ctx.ellipse(propX, ground, size * 1.1 * grow, size * 0.5 * grow, 0, 0, Math.PI * 2);
			ctx.fill();
			for (let i = 0; i < 4; i++) {
				const q = reduced ? 0.3 + i * 0.14 : clamp01((progress - i * 0.08) / 0.55);
				if (q <= 0 || q >= 1) continue;
				dot(
					ctx,
					lerp(propX, right + size * 0.4, q),
					ground - size * 0.4 - Math.sin(Math.PI * q) * size * 1.7,
					size * 0.12,
					'#8A5A34'
				);
			}
			break;
		}

		case 'spray': {
			const flame = size * (1.5 - progress * 1.15);
			ctx.fillStyle = '#F2792B';
			ctx.beginPath();
			ctx.moveTo(propX, ground - flame);
			ctx.quadraticCurveTo(propX + size * 0.55, ground - flame * 0.35, propX, ground);
			ctx.quadraticCurveTo(propX - size * 0.55, ground - flame * 0.35, propX, ground - flame);
			ctx.fill();
			ctx.fillStyle = '#FFE066';
			ctx.beginPath();
			ctx.ellipse(propX, ground - flame * 0.28, size * 0.2, flame * 0.22, 0, 0, Math.PI * 2);
			ctx.fill();
			for (let i = 0; i < 6; i++) {
				const q = reduced ? 0.15 + i * 0.13 : clamp01(progress * 1.5 - i * 0.07);
				if (q <= 0 || q >= 1) continue;
				dot(
					ctx,
					lerp(right, propX - size * 0.2, q),
					lerp(top + size * 1.3, ground - flame * 0.5, q) - Math.sin(Math.PI * q) * size * 1.1,
					size * 0.12,
					'#6FC3F7'
				);
			}
			break;
		}

		case 'siren': {
			const rings = reduced ? 1 : 3;
			for (let i = 0; i < rings; i++) {
				const q = reduced ? 0.45 : (progress * 2 + i / 3) % 1;
				ctx.globalAlpha = 0.75 * (1 - q) * fade;
				ctx.strokeStyle = i % 2 === 0 ? '#E63946' : '#2C5AA0';
				ctx.lineWidth = 4;
				ctx.beginPath();
				ctx.arc(propX, ground - size, size * (0.5 + q * 1.7), 0, Math.PI * 2);
				ctx.stroke();
			}
			ctx.globalAlpha = fade;
			break;
		}

		case 'passengers':
		case 'platform': {
			if (job === 'passengers') {
				rectangle(ctx, propX - 2, ground - size * 2, 4, size * 2, '#6B6B6B');
				rectangle(ctx, propX - size * 0.6, ground - size * 2.7, size * 1.2, size * 0.75, accent);
			} else {
				rectangle(ctx, propX - size * 1.2, ground - size * 0.35, size * 2.4, size * 0.35, '#B9A58A');
			}
			for (let i = 0; i < 3; i++) {
				const q = reduced ? 1 : clamp01((progress - i * 0.1) / 0.5);
				dot(
					ctx,
					lerp(propX, right - size * 0.35, q),
					ground - size * 0.35 - (reduced ? 0 : Math.sin(Math.PI * q) * size * 1.1),
					size * 0.17,
					accent
				);
			}
			break;
		}

		case 'harvest': {
			const stalks = reduced ? 0.6 : 1 - clamp01((progress - 0.2) / 0.55);
			ctx.globalAlpha = stalks * fade;
			for (let i = 0; i < 3; i++) {
				const x = propX + (i - 1) * size * 0.65;
				ctx.strokeStyle = '#D9A441';
				ctx.lineWidth = 3;
				ctx.beginPath();
				ctx.moveTo(x, ground);
				ctx.lineTo(x, ground - size * 1.7);
				ctx.stroke();
				for (let grain = 0; grain < 3; grain++) {
					dot(ctx, x, ground - size * (1.1 + grain * 0.3), size * 0.14, '#F4C95D');
				}
			}
			ctx.globalAlpha = fade;
			const roll = reduced ? 1 : clamp01((progress - 0.45) / 0.45);
			if (roll > 0) {
				const x = lerp(propX, right + size * 0.3, ease(roll));
				dot(ctx, x, ground - size * 0.55, size * 0.55, '#E9C46A');
				ctx.strokeStyle = '#B98B3A';
				ctx.lineWidth = 2;
				ctx.beginPath();
				ctx.arc(x, ground - size * 0.55, size * 0.3, roll * 6, roll * 6 + Math.PI * 1.6);
				ctx.stroke();
			}
			break;
		}

		case 'lift': {
			const rise = reduced ? 1 : Math.sin(clamp01((progress - 0.08) / 0.78) * Math.PI);
			const x = propX - size * 0.5;
			const y = ground - size - rise * size * 1.8;
			ctx.strokeStyle = '#6B6B6B';
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.moveTo(x + size * 0.15, y);
			ctx.lineTo(x + size * 0.15, y - size * 0.7);
			ctx.moveTo(x + size * 0.85, y);
			ctx.lineTo(x + size * 0.85, y - size * 0.7);
			ctx.stroke();
			crate(ctx, x, y, size);
			break;
		}

		case 'tow': {
			const move = reduced ? 1 : ease(clamp01((progress - 0.12) / 0.6));
			const x = lerp(propX, right + size * 0.2, move);
			const y = ground - size * 0.55;
			ctx.strokeStyle = OUTLINE;
			ctx.lineWidth = 2.5;
			ctx.beginPath();
			ctx.moveTo(right - size * 0.2, ground - size * 1.1);
			ctx.lineTo(x - size * 0.6, y - size * 0.1);
			ctx.stroke();
			miniCar(ctx, x, y, size, accent);
			break;
		}

		case 'mix': {
			const drumX = right - size * 0.5;
			const drumY = top + size * 2.3;
			dot(ctx, drumX, drumY, size * 0.72, '#8A93A3');
			ctx.strokeStyle = '#D9D9D9';
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.arc(
				drumX,
				drumY,
				size * 0.4,
				progress * 9,
				progress * 9 + Math.PI * 1.5
			);
			ctx.stroke();
			rectangle(ctx, propX - size * 0.65, ground - size * 0.8, size * 1.3, size * 0.8, '#B9A58A');
			for (let i = 0; i < 3; i++) {
				const q = reduced ? 0.4 + i * 0.18 : clamp01(progress * 1.7 - i * 0.09);
				if (q <= 0 || q >= 1) continue;
				dot(
					ctx,
					lerp(drumX, propX, q),
					lerp(drumY, ground - size * 0.8, q) - Math.sin(Math.PI * q) * size * 0.6,
					size * 0.1,
					'#9AA3B2'
				);
			}
			break;
		}

		case 'plough': {
			const shrink = reduced ? 0.5 : clamp01(progress);
			ctx.fillStyle = '#FFFFFF';
			ctx.beginPath();
			ctx.ellipse(
				propX + size * 0.9,
				ground - size * 0.18,
				size * (1.5 - shrink * 0.85),
				size * (0.55 - shrink * 0.2),
				0,
				0,
				Math.PI * 2
			);
			ctx.fill();
			ctx.strokeStyle = OUTLINE;
			ctx.lineWidth = 1.5;
			ctx.stroke();
			if (!reduced) {
				for (let i = 0; i < 3; i++) {
					dot(
						ctx,
						propX + size * (1.2 + i * 0.35),
						ground - size * (0.45 + (i % 2) * 0.2),
						size * 0.11,
						'#FFFFFF'
					);
				}
			}
			break;
		}

		case 'sweep': {
			ctx.strokeStyle = accent;
			ctx.lineWidth = 3;
			ctx.beginPath();
			ctx.arc(
				propX,
				ground - size * 0.35,
				size * 0.45,
				progress * 8,
				progress * 8 + Math.PI * 1.4
			);
			ctx.stroke();
			for (let i = 0; i < 5; i++) {
				dot(
					ctx,
					propX - size * (0.25 + i * 0.38),
					ground - size * (0.18 + (i % 2) * 0.22),
					size * 0.12,
					i % 2 ? '#8AD88A' : '#D9A441'
				);
			}
			break;
		}

		case 'roll': {
			const q = reduced ? 1 : ease(clamp01(progress / 0.8));
			ctx.fillStyle = '#5C6472';
			ctx.fillRect(right, ground - size * 0.1, (propX - right) * q, size * 0.22);
			dot(ctx, lerp(right, propX, q), ground - size * 0.3, size * 0.4, '#9AA3B2');
			break;
		}

		case 'pour': {
			rectangle(ctx, propX - size * 0.65, ground - size * 1.05, size * 1.3, size * 1.05, '#B9A58A');
			ctx.fillStyle = '#9AA3B2';
			ctx.fillRect(propX - size * 0.55, ground - size * 1.05 * clamp01(progress), size * 1.1, size * 1.05 * clamp01(progress));
			for (let i = 0; i < 3; i++) {
				const q = reduced ? 0.4 + i * 0.18 : clamp01(progress * 1.5 - i * 0.08);
				if (q <= 0 || q >= 1) continue;
				dot(
					ctx,
					lerp(right, propX, q),
					lerp(top + size * 1.2, ground - size, q) - Math.sin(Math.PI * q) * size * 0.8,
					size * 0.11,
					'#9AA3B2'
				);
			}
			break;
		}

		case 'logs': {
			for (let i = 0; i < 2; i++) {
				const q = reduced ? 1 : ease(clamp01((progress - i * 0.12) / 0.6));
				// q = 0 is the waiting pose: the logs already lie at the pick-up point.
				if (q < 0) continue;
				log(
					ctx,
					lerp(propX, right - size * 0.2, q),
					ground - size * (0.28 + i * 0.34),
					size * 1.2,
					size * 0.18
				);
			}
			break;
		}

		case 'cars': {
			for (let i = 0; i < 2; i++) {
				const q = reduced ? 1 : ease(clamp01((progress - i * 0.12) / 0.6));
				// q = 0 is the waiting pose: the cars wait in a short queue at the foot of the
				// transporter, offset so they do not stack into one shape.
				if (q < 0) continue;
				miniCar(
					ctx,
					lerp(propX, right - size * 0.1, q) + i * size * 0.8 * (1 - q),
					ground - size * (0.4 + i * 0.25),
					size * 0.8,
					i === 0 ? '#F4A261' : '#6FC3F7'
				);
			}
			break;
		}

		case 'rescue': {
			for (let i = 0; i < 2; i++) {
				const q = reduced ? 0.45 : (progress * 2 + i / 2) % 1;
				ctx.globalAlpha = 0.6 * (1 - q) * fade;
				ctx.strokeStyle = '#E63946';
				ctx.lineWidth = 4;
				ctx.beginPath();
				ctx.arc(propX, ground - size, size * (0.5 + q * 1.6), 0, Math.PI * 2);
				ctx.stroke();
			}
			ctx.globalAlpha = fade;
			const cx = right - size * 1.3;
			const cy = top - size * 0.4;
			ctx.fillStyle = '#FFFFFF';
			ctx.strokeStyle = '#E63946';
			ctx.lineWidth = 2;
			ctx.fillRect(cx - size * 0.13, cy - size * 0.55, size * 0.26, size * 1.1);
			ctx.strokeRect(cx - size * 0.13, cy - size * 0.55, size * 0.26, size * 1.1);
			ctx.fillRect(cx - size * 0.5, cy - size * 0.13, size, size * 0.26);
			ctx.strokeRect(cx - size * 0.5, cy - size * 0.13, size, size * 0.26);
			break;
		}

		case 'airlift': {
			// The stretcher hangs in front of the hull, so it is drawn after the vehicle.
			return;
		}

		case 'beep':
		default: {
			for (let i = 0; i < 3; i++) {
				ctx.strokeStyle = '#FFB703';
				ctx.lineWidth = 3;
				ctx.beginPath();
				ctx.arc(
					right + size * 0.15,
					top + size * 1.1,
					size * (0.45 + i * 0.32),
					-0.6,
					0.6
				);
				ctx.stroke();
			}
			if (!reduced) {
				for (let i = 0; i < 2; i++) {
					const q = clamp01(progress * 1.3 - i * 0.15);
					dot(
						ctx,
						right - vehicle.width * 0.5 * 0.3 - q * size * 0.7,
						ground - size * (0.3 + i * 0.25) - q * size,
						size * (0.12 + i * 0.04),
						'#D9D9D9'
					);
				}
			}
			break;
		}
	}
}
