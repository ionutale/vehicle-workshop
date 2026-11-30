import { describe, expect, it } from 'vitest';
import { FLIGHT_HEIGHT, liftFor } from '#lib/render/flight';

describe('flight', () => {
	it('lifts off on the drive and lands on the arrival', () => {
		expect(liftFor('driving', 0)).toBe(0);
		expect(liftFor('driving', 0.35)).toBe(FLIGHT_HEIGHT);
		expect(liftFor('driving', 1)).toBe(FLIGHT_HEIGHT);
		expect(liftFor('arriving', 0)).toBe(FLIGHT_HEIGHT);
		expect(liftFor('arriving', 0.7)).toBe(0);
		expect(liftFor('arriving', 1)).toBe(0);
	});

	it('climbs monotonically through the drive', () => {
		// Halfway through the climb the helicopter is off the ground, but not yet at altitude.
		const mid = liftFor('driving', 0.175);
		expect(mid).toBeGreaterThan(0);
		expect(mid).toBeLessThan(FLIGHT_HEIGHT);

		const climb = [0, 0.1, 0.35, 0.6, 1].map((t) => liftFor('driving', t));
		for (let i = 1; i < climb.length; i++) {
			expect(climb[i], `lift fell between ${i - 1} and ${i}`).toBeGreaterThanOrEqual(climb[i - 1]);
		}
	});
});
