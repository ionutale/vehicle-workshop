import { describe, expect, it } from 'vitest';
import { vehicleAtLevel } from '#lib/game/difficulty';
import { PART_NAMES } from '#lib/game/parts';
import { getVehicle } from '#lib/game/vehicles';

describe('pilot taxi', () => {
	it('splits the taxi into nine recognisable pieces', () => {
		const taxi = getVehicle('taxi');
		expect(taxi.slots).toHaveLength(9);
		const ids = new Set(taxi.slots.map((slot) => slot.id));
		expect([...ids]).toEqual(
			expect.arrayContaining([
				'body',
				'windscreen',
				'rear-windows',
				'front-door',
				'rear-door',
				'bumpers',
				'sign',
				'wheel-l',
				'wheel-r'
			])
		);
		const names = taxi.slots.map((slot) => PART_NAMES[slot.part]);
		expect(names).toContain('Windscreen');
		expect(names).toContain('Roof sign');
		expect(names).toContain('Rear door');
	});

	it('starts with the body, both wheels and the roof sign', () => {
		const taxi = getVehicle('taxi');
		const view = vehicleAtLevel(taxi, 0);
		expect(view.slots.map((slot) => slot.part)).toEqual(
			expect.arrayContaining([
				'realTaxiBody',
				'realTaxiWheelFront',
				'realTaxiWheelRear',
				'realTaxiRoofSign'
			])
		);
		expect(view.slots).toHaveLength(4);
	});

	it('flags the roof sign as the cue', () => {
		const taxi = getVehicle('taxi');
		const cue = taxi.slots.find((slot) => slot.cue);
		expect(cue?.part).toBe('realTaxiRoofSign');
	});

	it('closes the glass before the panels and the panels before the fittings', () => {
		const taxi = getVehicle('taxi');
		const parts = (level: number) => vehicleAtLevel(taxi, level).slots.map((slot) => slot.part);
		// Six pieces: both windows, so the greenhouse reads as a car.
		expect(parts(1)).toEqual(
			expect.arrayContaining(['realTaxiWindscreen', 'realTaxiRearWindows'])
		);
		// Eight: both doors close the side.
		expect(parts(2)).toEqual(
			expect.arrayContaining(['realTaxiFrontDoor', 'realTaxiRearDoor'])
		);
		// Nine: the last piece is the bumper fitting.
		expect(parts(3)).toContain('realTaxiBumpers');
		expect(parts(2)).not.toContain('realTaxiBumpers');
	});
});
