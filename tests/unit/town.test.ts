import { describe, expect, it } from 'vitest';
import {
	TOWN_BASE,
	TOWN_MAX,
	isMilestone,
	riseHeight,
	townBlocks,
	townFlags,
	townLayout
} from '#lib/render/town';

it('grows the town by one building every five builds', () => {
	expect(townBlocks(0)).toBe(4);
	expect(townBlocks(4)).toBe(4);
	expect(townBlocks(5)).toBe(5);
	expect(townBlocks(39)).toBe(11);
	expect(townBlocks(40)).toBe(TOWN_MAX);
	expect(townBlocks(400)).toBe(TOWN_MAX);
	expect(townBlocks(-3)).toBe(TOWN_BASE);
});

it('marks every fifth completed build', () => {
	expect(isMilestone(0)).toBe(false);
	expect(isMilestone(5)).toBe(true);
	expect(isMilestone(6)).toBe(false);
	expect(isMilestone(10)).toBe(true);
});

it('puts a flag on a roof once the skyline is full', () => {
	expect(townFlags(40)).toBe(0);
	expect(townFlags(45)).toBe(1);
	expect(townFlags(1000)).toBe(TOWN_MAX);
});

it('lays the skyline inside the world without overlaps', () => {
	for (const blocks of [4, 5, 8, 12]) {
		for (const width of [320, 390, 844]) {
			const buildings = townLayout(blocks, width, 600);
			expect(buildings).toHaveLength(blocks);
			for (let i = 0; i < buildings.length; i++) {
				const b = buildings[i];
				expect(b.x).toBeGreaterThanOrEqual(0);
				expect(b.x + b.w).toBeLessThanOrEqual(width + 0.001);
				expect(b.y).toBe(600 - b.h);
				if (i > 0) expect(buildings[i - 1].x + buildings[i - 1].w).toBeLessThanOrEqual(b.x);
			}
		}
	}
	expect(townLayout(6, 390, 600)).toEqual(townLayout(6, 390, 600));
});

it('grows a rising building from the road', () => {
	expect(riseHeight(120, 0)).toBe(0);
	expect(riseHeight(120, 0.5)).toBe(60);
	expect(riseHeight(120, 1)).toBe(120);
	expect(riseHeight(120, 2)).toBe(120);
});
