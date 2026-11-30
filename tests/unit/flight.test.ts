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
});
