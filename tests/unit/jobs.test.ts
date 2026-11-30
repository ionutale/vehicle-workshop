import { beforeEach, describe, expect, it } from 'vitest';
import { PARTS } from '#lib/game/parts';
import { getVehicle, VEHICLES } from '#lib/game/vehicles';
import { computeLayout } from '#lib/game/layout';
import { pieceBoxes } from '#lib/render/tray';
import { JOB_KINDS, jobOf, type JobKind } from '#lib/game/jobs';
import {
	drawJob,
	arrivalFrame,
	jobCentre,
	jobFrame,
	jobLean,
	jobStage,
	STRETCHER_HEIGHT,
	STRETCHER_LENGTH
} from '#lib/render/jobs';
import { recorder, stubPath } from './canvas-recorder';

const jobs: JobKind[] = [...JOB_KINDS];

it('leans the vehicle while the job acts, and not at rest', () => {
	expect(jobLean(0)).toBe(0);
	expect(jobLean(1)).toBeCloseTo(0, 6);
	expect(jobLean(0.5)).toBeGreaterThan(0);
});

describe('job cutscene', () => {
	beforeEach(stubPath);

	it('draws every job without leaving the road', () => {
		const car = getVehicle('car');
		const layout = computeLayout(
			{ width: 390, height: 844 },
			car,
			pieceBoxes(car),
			{ top: 0, right: 0, bottom: 0, left: 0 },
			34
		);

		for (const job of jobs) {
			const { ctx, calls } = recorder();
			drawJob(ctx, car, job, layout, 0.5, false);
			expect(calls.length).toBeGreaterThan(8);
		}
	});

	it('keeps every cutscene inside portrait and landscape', () => {
		for (const viewport of [
			{ width: 320, height: 568 },
			{ width: 844, height: 390 }
		]) {
			for (const vehicle of VEHICLES) {
				const layout = computeLayout(
					viewport,
					vehicle,
					pieceBoxes(vehicle),
					{ top: 0, right: 0, bottom: 0, left: 0 },
					Math.max(...vehicle.slots.map((slot) => PARTS[slot.part].radius))
				);
				const stage = jobStage(vehicle, layout);
				expect(stage.centreX - (vehicle.width * stage.scale) / 2).toBeGreaterThanOrEqual(-1);
				expect(stage.right).toBeLessThanOrEqual(layout.worldWidth + 1);
				// The widest prop (the plough mound) reaches about 2.4× the base size.
				expect(stage.propX + stage.size * 2.4).toBeLessThanOrEqual(layout.worldWidth + 1);
			}
		}
	});

	it('gives the air ambulance its own centred airlift', () => {
		expect(jobOf(getVehicle('air-ambulance'))).toBe('airlift');

		for (const viewport of [
			{ width: 320, height: 568 },
			{ width: 844, height: 390 }
		]) {
			const air = getVehicle('air-ambulance');
			const layout = computeLayout(
				viewport,
				air,
				pieceBoxes(air),
				{ top: 0, right: 0, bottom: 0, left: 0 },
				Math.max(...air.slots.map((slot) => PARTS[slot.part].radius))
			);
			const centreX = layout.worldWidth * 0.5;
			const stage = jobStage(air, layout, centreX);
			const half = (air.width * stage.scale) / 2;
			expect(stage.centreX).toBe(centreX);
			expect(centreX - half).toBeGreaterThanOrEqual(0);
			expect(centreX + half).toBeLessThanOrEqual(layout.worldWidth);
		}
	});

	it('still draws a static beat with reduced motion', () => {
		const car = getVehicle('car');
		const layout = computeLayout(
			{ width: 390, height: 844 },
			car,
			pieceBoxes(car),
			{ top: 0, right: 0, bottom: 0, left: 0 },
			34
		);
		for (const job of jobs) {
			const { ctx, calls } = recorder();
			drawJob(ctx, car, job, layout, 0.5, true);
			expect(calls.length).toBeGreaterThan(8);
		}
	});

	it('draws every waiting pose before the tap', () => {
		const car = getVehicle('car');
		const layout = computeLayout(
			{ width: 390, height: 844 },
			car,
			pieceBoxes(car),
			{ top: 0, right: 0, bottom: 0, left: 0 },
			34
		);
		for (const job of jobs) {
			const { ctx, calls } = recorder();
			drawJob(ctx, car, job, layout, 0, false, true, 0.5, 1);
			expect(calls.length).toBeGreaterThan(8);
		}
	});

	it('rests a prop at the work site before the tap', () => {
		const car = getVehicle('car');
		const layout = computeLayout(
			{ width: 390, height: 844 },
			car,
			pieceBoxes(car),
			{ top: 0, right: 0, bottom: 0, left: 0 },
			34
		);
		const stage = jobStage(car, layout);
		// `dig` draws nothing at progress 0 by design: its ring marks bare ground. The fused
		// `roll` and `beep` props rest against the vehicle itself, where their marks cannot be
		// told apart from the vehicle's own artwork. The airlift centres its vehicle and its
		// stretcher on the world's midline, so its prop is not near `propX` either.
		const noSeparateProp = new Set<JobKind>(['dig', 'roll', 'beep', 'airlift']);

		for (const job of jobs) {
			if (noSeparateProp.has(job)) continue;
			const { ctx } = recorder();
			const xs: number[] = [];
			const at = (x: number) => xs.push(x);
			ctx.moveTo = ((x: number) => at(x)) as CanvasRenderingContext2D['moveTo'];
			ctx.lineTo = ((x: number) => at(x)) as CanvasRenderingContext2D['lineTo'];
			ctx.quadraticCurveTo = ((_cx: number, _cy: number, x: number) =>
				at(x)) as CanvasRenderingContext2D['quadraticCurveTo'];
			ctx.arc = ((x: number) => at(x)) as CanvasRenderingContext2D['arc'];
			ctx.ellipse = ((x: number) => at(x)) as CanvasRenderingContext2D['ellipse'];
			ctx.rect = ((x: number) => at(x)) as CanvasRenderingContext2D['rect'];
			ctx.fillRect = ((x: number) => at(x)) as CanvasRenderingContext2D['fillRect'];
			ctx.strokeRect = ((x: number) => at(x)) as CanvasRenderingContext2D['strokeRect'];

			drawJob(ctx, car, job, layout, 0, false, true, 0.5, 1);

			// The invite ring is a single arc at propX, so a rested prop has to add its own
			// marks near it. The 2.6× band is the widest prop reach from the bounds test.
			const nearProp = xs.filter((x) => Math.abs(x - stage.propX) <= stage.size * 2.6);
			expect(nearProp.length, `no prop at rest for ${job}`).toBeGreaterThan(1);
		}
	});

	it('rests the stretcher under the winch line before the tap', () => {
		const air = getVehicle('air-ambulance');
		const layout = computeLayout(
			{ width: 390, height: 844 },
			air,
			pieceBoxes(air),
			{ top: 0, right: 0, bottom: 0, left: 0 },
			Math.max(...air.slots.map((slot) => PARTS[slot.part].radius))
		);
		const centreX = layout.worldWidth * 0.5;
		const stage = jobStage(air, layout, centreX);
		const winch = air.slots.find((slot) => /winch/i.test(slot.part))!;
		const cotX = stage.origin.x + winch.x * stage.scale;
		const { ctx } = recorder();
		const xs: number[] = [];
		const at = (x: number) => xs.push(x);
		ctx.moveTo = ((x: number) => at(x)) as CanvasRenderingContext2D['moveTo'];
		ctx.lineTo = ((x: number) => at(x)) as CanvasRenderingContext2D['lineTo'];
		ctx.quadraticCurveTo = ((_cx: number, _cy: number, x: number) =>
			at(x)) as CanvasRenderingContext2D['quadraticCurveTo'];
		ctx.arc = ((x: number) => at(x)) as CanvasRenderingContext2D['arc'];
		ctx.ellipse = ((x: number) => at(x)) as CanvasRenderingContext2D['ellipse'];
		ctx.rect = ((x: number) => at(x)) as CanvasRenderingContext2D['rect'];
		ctx.fillRect = ((x: number) => at(x)) as CanvasRenderingContext2D['fillRect'];
		ctx.strokeRect = ((x: number) => at(x)) as CanvasRenderingContext2D['strokeRect'];

		drawJob(ctx, air, 'airlift', layout, 0, false, true, 0.5, 1);

		const markAt = (x: number) => xs.some((mark) => Math.abs(mark - x) <= stage.size * 0.05);
		// The cot is a 2.4 × 0.7 bar with two straps, centred on the winch line rather than on
		// the stage's bbox. Its ends and its straps are marks the vehicle never draws.
		expect(markAt(cotX - stage.size * 1.2), 'no left end of the stretcher').toBe(true);
		expect(markAt(cotX + stage.size * 1.2), 'no right end of the stretcher').toBe(true);
		expect(markAt(cotX - stage.size * 0.528), 'no left strap').toBe(true);
		expect(markAt(cotX + stage.size * 0.528), 'no right strap').toBe(true);
		// The stretcher is the centred composition, not the usual 78 % prop site.
		expect(Math.abs(cotX - centreX)).toBeLessThanOrEqual(stage.size);
	});

	it('puts the invite ring on the prop, or on the vehicle when the prop is fused to it', () => {
		const car = getVehicle('car');
		const layout = computeLayout(
			{ width: 390, height: 844 },
			car,
			pieceBoxes(car),
			{ top: 0, right: 0, bottom: 0, left: 0 },
			34
		);
		const stage = jobStage(car, layout);

		for (const [job, fused] of [
			['dig', false],
			['beep', true],
			['roll', true]
		] as const) {
			const { ctx } = recorder();
			const arcs: { x: number; r: number; color: string }[] = [];
			ctx.arc = ((x: number, _y: number, r: number) => {
				arcs.push({ x, r, color: String(ctx.strokeStyle) });
			}) as CanvasRenderingContext2D['arc'];
			drawJob(ctx, car, job, layout, 0, false, true, 0.5, 1);

			const ring = arcs.find(
				(arc) => arc.color === '#FFD166' && Math.abs(arc.r - stage.size * 1.225) < 0.001
			);
			expect(ring, `no invite ring for ${job}`).toBeTruthy();
			expect(ring!.x).toBeCloseTo(fused ? stage.centreX : stage.propX, 6);
		}

		// The airlift's prop is the centred stretcher, so its ring marks the pulley's x and sits
		// on the cot — wide enough to breathe around the stretcher instead of through it.
		const air = getVehicle('air-ambulance');
		const airLayout = computeLayout(
			{ width: 390, height: 844 },
			air,
			pieceBoxes(air),
			{ top: 0, right: 0, bottom: 0, left: 0 },
			Math.max(...air.slots.map((slot) => PARTS[slot.part].radius))
		);
		const airStage = jobStage(air, airLayout, airLayout.worldWidth * 0.5);
		const winch = air.slots.find((slot) => /winch/i.test(slot.part))!;
		const cotX = airStage.origin.x + winch.x * airStage.scale;
		const cotY = airStage.ground - (airStage.size * STRETCHER_HEIGHT) / 2;
		const { ctx: airCtx } = recorder();
		const airArcs: { x: number; y: number; r: number; color: string }[] = [];
		airCtx.arc = ((x: number, y: number, r: number) => {
			airArcs.push({ x, y, r, color: String(airCtx.strokeStyle) });
		}) as CanvasRenderingContext2D['arc'];
		drawJob(airCtx, air, 'airlift', airLayout, 0, false, true, 0.5, 1);

		const airRing = airArcs.find((arc) => arc.color === '#FFD166');
		expect(airRing, 'no invite ring for the airlift').toBeTruthy();
		expect(airRing!.x).toBeCloseTo(cotX, 6);
		expect(airRing!.y).toBeCloseTo(cotY, 6);
		// A ring that only reaches the cot's half-length would cut through its ends.
		expect(airRing!.r).toBeGreaterThan(airStage.size * (STRETCHER_LENGTH / 2));
	});

	it('frames the garage viewer on the centre the job waits at', () => {
		const air = getVehicle('air-ambulance');
		const layout = computeLayout(
			{ width: 390, height: 844 },
			air,
			pieceBoxes(air),
			{ top: 0, right: 0, bottom: 0, left: 0 },
			Math.max(...air.slots.map((slot) => PARTS[slot.part].radius))
		);

		// The airlift is the only job that leaves the shared 27 % vignette.
		expect(jobCentre('airlift', layout)).toBe(layout.worldWidth * 0.5);
		for (const job of jobs) {
			if (job === 'airlift') continue;
			expect(jobCentre(job, layout)).toBe(layout.worldWidth * 0.27);
		}

		// The viewer slides the vehicle in on this same frame, so it lands where the wait paints
		// it: the airlift must not jump sideways from the vignette centre to the midline.
		expect(arrivalFrame(air, layout).stage.centreX).toBe(layout.worldWidth * 0.5);
		expect(arrivalFrame(getVehicle('car'), layout).stage.centreX).toBe(layout.worldWidth * 0.27);
	});

	it('stays lit when the tap starts the job', () => {
		const car = getVehicle('car');
		const layout = computeLayout(
			{ width: 390, height: 844 },
			car,
			pieceBoxes(car),
			{ top: 0, right: 0, bottom: 0, left: 0 },
			34
		);
		// The ground shadow is the first ellipse and is drawn at 0.14 * fade.
		const shadowAlpha = (t: number, waiting = false, enter = 1) => {
			const { ctx } = recorder();
			const alphas: number[] = [];
			ctx.ellipse = (() => {
				alphas.push(ctx.globalAlpha);
			}) as CanvasRenderingContext2D['ellipse'];
			drawJob(ctx, car, 'dig', layout, t, false, waiting, 0.5, enter);
			return alphas[0];
		};

		expect(shadowAlpha(0, true, 0.5)).toBeCloseTo(0.07, 6);
		expect(shadowAlpha(0, true, 1)).toBeCloseTo(0.14, 6);
		// The scene was already on screen when the tap landed: no second entrance fade.
		expect(shadowAlpha(0)).toBeCloseTo(0.14, 6);
		expect(shadowAlpha(0.5)).toBeCloseTo(0.14, 6);
		// Only the exit fade still runs.
		expect(shadowAlpha(0.94)).toBeCloseTo(0.07, 6);
	});

	it('frames the vehicle fully built at the job position', () => {
		const car = getVehicle('car');
		const layout = computeLayout(
			{ width: 390, height: 844 },
			car,
			pieceBoxes(car),
			{ top: 0, right: 0, bottom: 0, left: 0 },
			34
		);
		const frame = jobFrame(car, layout);
		expect(frame.layout.gameScale).toBe(frame.stage.scale);
		expect(frame.layout.vehicleAnchor.x).toBe(frame.stage.centreX);
		expect(frame.state.placed).toEqual(car.slots.map((slot) => slot.id));
	});

	it('holds the vehicle still with reduced motion', () => {
		const car = getVehicle('car');
		const layout = computeLayout(
			{ width: 390, height: 844 },
			car,
			pieceBoxes(car),
			{ top: 0, right: 0, bottom: 0, left: 0 },
			34
		);
		const { ctx } = recorder();
		const rotations: number[] = [];
		ctx.rotate = ((angle: number) => {
			rotations.push(angle);
		}) as CanvasRenderingContext2D['rotate'];
		drawJob(ctx, car, 'dig', layout, 0.5, true);

		expect(rotations.length).toBeGreaterThan(0);
		expect(rotations.filter((angle) => Math.abs(angle) > 1e-9)).toEqual([]);
	});

	it('plays the winch during a still reduced-motion hover', () => {
		const air = getVehicle('air-ambulance');
		const layout = computeLayout(
			{ width: 390, height: 844 },
			air,
			pieceBoxes(air),
			{ top: 0, right: 0, bottom: 0, left: 0 },
			Math.max(...air.slots.map((slot) => PARTS[slot.part].radius))
		);
		const stage = jobStage(air, layout, layout.worldWidth * 0.5);
		const winch = air.slots.find((slot) => /winch/i.test(slot.part))!;
		// Reduced motion drops the bob, so the pulley sits at the static hover height.
		const pulleyY = stage.origin.y + winch.y * stage.scale - stage.size * 2.2;
		const rotations: number[] = [];
		const translations: { x: number; y: number }[] = [];

		const draw = (t: number) => {
			const { ctx } = recorder();
			const ys: number[] = [];
			ctx.rotate = ((angle: number) => {
				rotations.push(angle);
			}) as CanvasRenderingContext2D['rotate'];
			ctx.translate = ((x: number, y: number) => {
				translations.push({ x, y });
			}) as CanvasRenderingContext2D['translate'];
			ctx.moveTo = ((_x: number, y: number) => ys.push(y)) as CanvasRenderingContext2D['moveTo'];
			ctx.lineTo = ((_x: number, y: number) => ys.push(y)) as CanvasRenderingContext2D['lineTo'];
			drawJob(ctx, air, 'airlift', layout, t, true);
			return Math.max(...ys);
		};

		const rest = draw(0);
		const mid = draw(0.25); // half of the reduced beat: the winch curve is halfway
		const end = draw(0.5); // the reduced beat hands off here: the cot reaches the pulley

		// The hover is still: the airlift never adds its own rotation, and jsdom draws no part
		// spins, so a lean or sway would show up as a rotate call here.
		expect(rotations).toEqual([]);
		// The vehicle is drawn at the hover height, clear of the road.
		const lifted = translations.some(
			(move) =>
				Math.abs(move.x) < 1e-9 &&
				Math.abs(move.y - (layout.roadY - stage.size * 2.2)) < 1e-6
		);
		expect(lifted, 'the vehicle was not hovering').toBe(true);
		// The winch moves with the beat: no forcing to the end frame at progress 0.
		expect(mid).toBeLessThan(rest);
		expect(end).toBeLessThan(mid);
		expect(end).toBeCloseTo(pulleyY + stage.size * 0.95, 6);
	});
});
