import { describe, expect, it } from 'vitest';
import { CONFETTI_CAP, createConfetti } from '#lib/render/particles';

describe('confetti', () => {
	it('spawns a burst and reports how many pieces are still flying', () => {
		const field = createConfetti();
		expect(field.live()).toBe(0);
		field.spawn(100, 100, ['#FF6B6B', '#FFD166'], 20);
		expect(field.live()).toBe(20);
	});

	it('clears every piece when the celebration is over', () => {
		const field = createConfetti();
		field.spawn(0, 0, ['#FFFFFF'], 12);
		field.clear();
		expect(field.live()).toBe(0);
	});

	it('retires pieces once their life runs out', () => {
		const field = createConfetti();
		field.spawn(0, 0, ['#FFFFFF'], 8);
		field.step(5_000);
		expect(field.live()).toBe(0);
	});

	it('holds a whole milestone celebration without recycling a live piece', () => {
		// A milestone is the 44-piece cheer plus the 26-piece burst at the new building.
		const milestoneSpawn = 44 + 26;
		expect(CONFETTI_CAP).toBeGreaterThanOrEqual(milestoneSpawn);

		const field = createConfetti();
		field.spawn(100, 100, ['#FFD166'], 44);
		field.spawn(200, 400, ['#FFFFFF'], 26);
		expect(field.live()).toBe(milestoneSpawn);
	});
});
