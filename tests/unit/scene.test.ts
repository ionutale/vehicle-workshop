import { beforeEach, describe, expect, it } from 'vitest';
import { computeLayout } from '#lib/game/layout';
import { getVehicle } from '#lib/game/vehicles';
import { pieceBoxes } from '#lib/render/tray';
import { drawFarLayer, sceneForBuild, SCENES, type SceneId } from '#lib/render/scene';
import { townLayout } from '#lib/render/town';
import { recorder, stubPath } from './canvas-recorder';

const car = getVehicle('car');
const layout = computeLayout(
	{ width: 390, height: 844 },
	car,
	pieceBoxes(car),
	{ top: 0, right: 0, bottom: 0, left: 0 },
	34
);

describe('scene rotation', () => {
	beforeEach(stubPath);

	it('cycles countryside, town, harbour', () => {
		expect([0, 1, 2, 3, 4].map(sceneForBuild)).toEqual([
			'countryside',
			'town',
			'harbour',
			'countryside',
			'town'
		]);
		expect(SCENES).toHaveLength(3);
	});

	it('draws every backdrop distinctly', () => {
		for (const scene of SCENES) {
			const { ctx, calls } = recorder();
			drawFarLayer(ctx, layout, 0, scene as SceneId);
			expect(calls.length).toBeGreaterThan(10);
		}

		const town = recorder();
		drawFarLayer(town.ctx, layout, 0, 'town');
		expect(town.calls.filter((call) => call === 'fillRect').length).toBeGreaterThan(8);

		const harbour = recorder();
		drawFarLayer(harbour.ctx, layout, 0, 'harbour');
		expect(harbour.calls.filter((call) => call === 'arc').length).toBeGreaterThan(2);
	});

	it('draws one building per block and a half-height rise', () => {
		const four = recorder();
		drawFarLayer(four.ctx, layout, 0, 'town', undefined, { blocks: 4 });
		const twelve = recorder();
		drawFarLayer(twelve.ctx, layout, 0, 'town', undefined, { blocks: 12 });
		const walls = (calls: string[]) => calls.filter((call) => call === 'fillRect').length;
		expect(walls(twelve.calls)).toBeGreaterThan(walls(four.calls));

		const rise = recorder();
		drawFarLayer(rise.ctx, layout, 0, 'town', undefined, {
			blocks: 5,
			rise: { index: 4, progress: 0.5 }
		});
		expect(rise.calls.length).toBeGreaterThan(10);
	});

	it('grows the newest building out of the road', () => {
		const newest = townLayout(5, layout.worldWidth, layout.roadY)[4];
		const draw = (progress: number) => {
			const view = { blocks: 5, rise: { index: 4, progress } };
			const drawn = recorder();
			drawFarLayer(drawn.ctx, layout, 0, 'town', undefined, view);
			// One clip per world copy, and no other rect in the town backdrop.
			return drawn.rects.filter((rect) => rect.w === newest.w);
		};

		const half = draw(0.5);
		expect(half).toHaveLength(3);
		for (const clip of half) {
			expect(clip.h).toBeCloseTo(newest.h / 2);
			expect(clip.y).toBeCloseTo(layout.roadY - newest.h / 2);
			// The band runs from the moving roofline down to the road: the building stands on
			// the road, not above it.
			expect(clip.y + clip.h).toBeCloseTo(layout.roadY);
		}

		const zero = draw(0);
		expect(zero).toHaveLength(3);
		for (const clip of zero) expect(clip.h).toBe(0);

		const full = draw(1);
		expect(full).toHaveLength(3);
		for (const clip of full) {
			expect(clip.h).toBeCloseTo(newest.h);
			expect(clip.y).toBeCloseTo(newest.y);
			expect(clip.y + clip.h).toBeCloseTo(layout.roadY);
		}
	});

	it('plants one flag per roof on every world copy', () => {
		const flagged = recorder();
		drawFarLayer(flagged.ctx, layout, 0, 'town', undefined, { blocks: 5, flags: 2 });
		expect(flagged.calls.filter((call) => call === 'moveTo').length).toBe(2 * 3);
	});
});
