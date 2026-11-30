/**
 * Height of a flying vehicle above the road, in world units. Pure functions of the phase
 * clock, so the same frame always paints at the same altitude.
 */

/** How high the air ambulance climbs once it is clear of the ground. */
export const FLIGHT_HEIGHT = 90;

const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Lift for a phase at normalised time `t` (0 at the phase start, 1 at its end):
 * the drive climbs and stays up; the arrival comes down and settles on the road.
 */
export function liftFor(phase: 'driving' | 'arriving', t: number): number {
	if (phase === 'driving') return easeOutCubic(clamp01(t / 0.35)) * FLIGHT_HEIGHT;
	return (1 - easeOutCubic(clamp01(t / 0.7))) * FLIGHT_HEIGHT;
}
