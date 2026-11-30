/**
 * The town's rules and skyline geometry: how many buildings a build count earns, when a
 * milestone lands, and a deterministic layout so the renderer and the confetti agree on
 * where the newest building stands. Pure: no DOM.
 */

export const TOWN_BASE = 4;
export const TOWN_MAX = 12;
export const TOWN_RISE_MS = 700;

/** Wall fills, cycled left to right across the skyline. */
export const TOWN_WALLS = ['#E8C7A8', '#D9A07A', '#C98B7A', '#B7C9D6'];

export interface TownBuilding {
	x: number;
	y: number;
	w: number;
	h: number;
	wall: string;
}

export interface TownView {
	blocks: number;
	flags?: number;
	rise?: { index: number; progress: number };
}

/** Completed builds, normalised: negative and non-finite counts are nothing built. */
function buildCount(builds: number): number {
	return Number.isFinite(builds) ? Math.max(0, Math.floor(builds)) : 0;
}

/** The skyline grows one building every five builds, up to the width of the town. */
export function townBlocks(builds: number): number {
	const count = buildCount(builds);
	return Math.min(TOWN_MAX, TOWN_BASE + Math.floor(count / 5));
}

/** Every fifth completed build is a milestone moment. */
export function isMilestone(builds: number): boolean {
	const count = buildCount(builds);
	return count > 0 && count % 5 === 0;
}

/** One rooftop flag per milestone past the skyline's capacity. */
export function townFlags(builds: number): number {
	const count = buildCount(builds);
	return Math.min(TOWN_MAX, Math.max(0, Math.floor(count / 5) - 8));
}

/**
 * That many buildings, left to right, each inset inside its cell by a twelfth on either
 * side. Heights climb and fall on a fixed pattern so the town never reshuffles between
 * builds.
 */
export function townLayout(blocks: number, width: number, roadY: number): TownBuilding[] {
	const count = Math.min(
		TOWN_MAX,
		Math.max(1, Number.isFinite(blocks) ? Math.floor(blocks) : 1)
	);
	const cell = width / count;
	const scale = Math.min(1, roadY / 400);
	const buildings: TownBuilding[] = [];

	for (let i = 0; i < count; i++) {
		const h = Math.min(170, 90 + ((i * 53) % 80)) * scale;
		buildings.push({
			x: i * cell + cell * 0.12,
			y: roadY - h,
			w: cell * 0.76,
			h,
			wall: TOWN_WALLS[i % TOWN_WALLS.length]
		});
	}

	return buildings;
}

/** How much of a building has risen from the road at a given 0..1 animation progress. */
export function riseHeight(height: number, progress: number): number {
	const p = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
	return height * p;
}
