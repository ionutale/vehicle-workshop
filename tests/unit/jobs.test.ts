import { beforeEach, describe, expect, it } from 'vitest';
import { PARTS } from '#lib/game/parts';
import { getVehicle, VEHICLES } from '#lib/game/vehicles';
import { computeLayout } from '#lib/game/layout';
import { pieceBoxes } from '#lib/render/tray';
import { JOB_KINDS, type JobKind } from '#lib/game/jobs';
import { drawJob, jobLean, jobStage } from '#lib/render/jobs';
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
});
