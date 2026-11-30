/**
 * The garage viewer state machine. Pure: every event returns a new state, and the only clock is
 * the `now` each event carries. Returns the same state reference when nothing changes. The page
 * cannot dirty-check by identity, though: `$state` wraps the value in a proxy, so the same
 * underlying state can surface as a different reference. It compares `phase` instead.
 */

export type ViewerPhase = 'arriving' | 'waiting' | 'acting';

export interface ViewerState {
	vehicleId: string;
	phase: ViewerPhase;
	phaseStartedAt: number;
	jobStartedAt: number | null;
	autoFired: boolean;
}

export type ViewerEvent = { type: 'tick'; now: number } | { type: 'tap'; now: number };

export function viewerTiming(timeScale: number): {
	arriveMs: number;
	waitMs: number;
	workMs: number;
} {
	return {
		arriveMs: 700 * timeScale,
		waitMs: 2600 * timeScale,
		workMs: 3000 * timeScale
	};
}

export function createViewer(vehicleId: string, now: number, reduced: boolean): ViewerState {
	return {
		vehicleId,
		phase: reduced ? 'waiting' : 'arriving',
		phaseStartedAt: now,
		jobStartedAt: null,
		autoFired: false
	};
}

export function stepViewer(
	state: ViewerState,
	event: ViewerEvent,
	timeScale: number,
	reduced: boolean
): ViewerState {
	const timing = viewerTiming(timeScale);

	if (event.type === 'tap') {
		// A tap only counts while the vehicle waits for one; reduced motion never auto-fires,
		// so the tap is the only way forward there. `phaseStartedAt` stays at the waiting
		// phase's start, so `jobStartedAt - phaseStartedAt` is the time the vehicle waited:
		// usually below `waitMs` for a person's tap, though a tap that lands after the wait but
		// before the next tick can be at or above it; always at or above it for the automatic
		// fire.
		if (state.phase !== 'waiting') return state;
		return {
			...state,
			phase: 'acting',
			jobStartedAt: event.now,
			autoFired: true
		};
	}

	if (state.phase === 'arriving') {
		if (event.now - state.phaseStartedAt < timing.arriveMs) return state;
		return { ...state, phase: 'waiting', phaseStartedAt: event.now };
	}

	if (state.phase === 'waiting') {
		// Under reduced motion the viewer never starts a job on its own, and `autoFired`
		// keeps the idle-after-a-job state from looping.
		if (reduced || state.autoFired) return state;
		if (event.now - state.phaseStartedAt < timing.waitMs) return state;
		// Like a tap, the automatic fire keeps the waiting phase's start, so the wait time
		// stays readable from `jobStartedAt - phaseStartedAt`.
		return { ...state, phase: 'acting', jobStartedAt: event.now, autoFired: true };
	}

	const workMs = reduced ? timing.workMs * 0.5 : timing.workMs;
	if (state.jobStartedAt === null) return state;
	if (event.now - state.jobStartedAt < workMs) return state;
	return { ...state, phase: 'waiting', phaseStartedAt: event.now, jobStartedAt: null };
}
