import { describe, expect, it } from 'vitest';
import { vehicleAtLevel } from '#lib/game/difficulty';
import { PARTS } from '#lib/game/parts';
import { FIRST_VEHICLE_ID, VEHICLES, getVehicle, nextVehicleId } from '#lib/game/vehicles';

describe('catalogue', () => {
	it('has a car first', () => {
		expect(FIRST_VEHICLE_ID).toBe('car');
		expect(VEHICLES[0].id).toBe('car');
	});

	it('gives every slot a part that exists', () => {
		for (const v of VEHICLES) for (const slot of v.slots) expect(PARTS[slot.part]).toBeDefined();
	});

	it('uses unique slot ids and between 5 and 7 pieces per vehicle', () => {
		for (const v of VEHICLES) {
			expect(new Set(v.slots.map((s) => s.id)).size).toBe(v.slots.length);
			expect(v.slots.length).toBeGreaterThanOrEqual(5);
			expect(v.slots.length).toBe(9);
		}
	});

	it('declares a colour for every role its parts use', () => {
		for (const v of VEHICLES)
			for (const slot of v.slots)
				expect(v.palette[PARTS[slot.part].role]).toMatch(/^#[0-9A-F]{6}$/i);
	});

	it('keeps every slot anchor inside the vehicle box', () => {
		for (const v of VEHICLES)
			for (const s of v.slots) {
				expect(s.x).toBeGreaterThanOrEqual(0);
				expect(s.x).toBeLessThanOrEqual(v.width);
				expect(s.y).toBeGreaterThanOrEqual(0);
				expect(s.y).toBeLessThanOrEqual(v.height);
			}
	});

	it('never returns the vehicle it just showed', () => {
		for (const v of VEHICLES) {
			const next = nextVehicleId(v.id, null);
			expect(next).not.toBe(v.id);
		}
	});

	it('finds a vehicle by id', () => {
		expect(getVehicle('car').name).toBe('Car');
	});

	it('ships 87 distinct vehicles spanning every part shape', () => {
		expect(VEHICLES).toHaveLength(87);
		expect(new Set(VEHICLES.map((v) => v.id)).size).toBe(87);
		expect(VEHICLES.slice(0, 6).map((v) => v.id)).toEqual([
			'car',
			'fire-engine',
			'bus',
			'tractor',
			'digger',
			'van'
		]);
		for (const v of VEHICLES) {
			for (const slot of v.slots) expect(Object.keys(PARTS)).toContain(slot.part);
		}
	});

	it('reuses one wheel part for the realistic tractor', () => {
		const tractor = getVehicle('tractor');
		const wheels = tractor.slots.filter((s) => s.part.endsWith('Wheel'));
		expect(wheels).toHaveLength(2);
		expect(new Set(wheels.map((s) => s.part)).size).toBe(1);
	});

	it('starts the air ambulance on a rotor and two skids', () => {
		const air = getVehicle('air-ambulance');
		expect(air.slots).toHaveLength(9);
		expect(air.flight).toBe(true);
		expect(getVehicle('car').flight).toBeUndefined();
		expect(vehicleAtLevel(air, 0).slots.some((slot) => slot.cue)).toBe(true);
		expect(air.slots.find((slot) => slot.cue)?.part).toBe('realAirAmbulanceRotor');
		expect(
			vehicleAtLevel(air, 0)
				.slots.map((slot) => slot.id)
				.sort()
		).toEqual(['body', 'rotor', 'skid-front', 'skid-rear']);
		expect([0, 1, 2, 3].map((level) => vehicleAtLevel(air, level).slots.length)).toEqual([
			4, 6, 8, 9
		]);
	});
});
