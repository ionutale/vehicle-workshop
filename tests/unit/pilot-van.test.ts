import { describe, expect, it } from 'vitest';
import { vehicleAtLevel } from '#lib/game/difficulty';
import { PART_NAMES } from '#lib/game/parts';
import { getVehicle } from '#lib/game/vehicles';

describe('pilot van', () => {
	it('splits the van into nine recognisable pieces', () => {
		const van = getVehicle('van');
		expect(van.slots).toHaveLength(9);
		const ids = new Set(van.slots.map((slot) => slot.id));
		expect([...ids]).toEqual(
			expect.arrayContaining([
				'body',
				'wheel-l',
				'wheel-r',
				'windscreen',
				'side-glass',
				'door',
				'rear-doors',
				'bumpers',
				'badge'
			])
		);
		const names = van.slots.map((slot) => PART_NAMES[slot.part]);
		expect(names).toContain('Windscreen');
		expect(names).toContain('Rear doors');
	});

	it('starts with the body, both wheels and the van plate', () => {
		const van = getVehicle('van');
		const view = vehicleAtLevel(van, 0);
		expect(view.slots.map((slot) => slot.part)).toEqual(
			expect.arrayContaining(['realVanBody', 'realVanWheelFront', 'realVanWheelRear', 'realVanBadge'])
		);
		expect(view.slots).toHaveLength(4);
	});
});
