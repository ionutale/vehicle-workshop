import { describe, expect, it } from 'vitest';
import { createViewer, stepViewer, viewerTiming } from '#lib/game/viewer';

const tick = (state: ReturnType<typeof createViewer>, now: number, scale = 1, reduced = false) =>
	stepViewer(state, { type: 'tick', now }, scale, reduced);
const tap = (state: ReturnType<typeof createViewer>, now: number, scale = 1, reduced = false) =>
	stepViewer(state, { type: 'tap', now }, scale, reduced);

describe('garage viewer', () => {
	it('drives in before it parks', () => {
		const view = createViewer('car', 0, false);
		expect(view.phase).toBe('arriving');
		expect(tick(view, 699)).toBe(view);
		const parked = tick(view, 700);
		expect(parked.phase).toBe('waiting');
		expect(parked.phaseStartedAt).toBe(700);
	});

	it('fires its job by itself exactly once', () => {
		const waiting = tick(createViewer('car', 0, false), 700);
		expect(tick(waiting, 3299)).toBe(waiting);
		const fired = tick(waiting, 3300);
		expect(fired.phase).toBe('acting');
		expect(fired.jobStartedAt).toBe(3300);
		expect(fired.autoFired).toBe(true);
		// The automatic fire keeps the waiting start, so the wait time is 2600 ms.
		expect(fired.phaseStartedAt).toBe(waiting.phaseStartedAt);
		expect(fired.jobStartedAt).not.toBeNull();
		expect(fired.jobStartedAt! - fired.phaseStartedAt).toBe(2600);

		const rested = tick(fired, 6300);
		expect(rested.phase).toBe('waiting');
		expect(rested.jobStartedAt).toBeNull();
		// The visit's one automatic fire is spent, so the ring never fires itself again;
		// a tap, however, still replays the job.
		expect(tick(rested, 16_300)).toBe(rested);
		expect(tap(rested, 16_300).phase).toBe('acting');
	});

	it('fires on a tap and ignores taps in every other phase', () => {
		const arriving = createViewer('car', 0, false);
		expect(tap(arriving, 300)).toBe(arriving);

		const waiting = tick(arriving, 700);
		const fired = tap(waiting, 900);
		expect(fired.phase).toBe('acting');
		expect(fired.jobStartedAt).toBe(900);
		// A manual tap spends the visit's one automatic fire, exactly like the timer.
		expect(fired.autoFired).toBe(true);
		// The wait time proves the tap fired it: only 200 ms in, well below the 2600 ms timer.
		expect(fired.phaseStartedAt).toBe(700);
		expect(fired.jobStartedAt).not.toBeNull();
		expect(fired.jobStartedAt! - fired.phaseStartedAt).toBe(200);
		expect(tap(fired, 1200)).toBe(fired);
	});

	it('waits for a tap under reduced motion', () => {
		const view = createViewer('car', 0, true);
		expect(view.phase).toBe('waiting');
		expect(tick(view, 10_000, 1, true)).toBe(view);

		const fired = tap(view, 100, 1, true);
		expect(fired.phase).toBe('acting');
		expect(tick(fired, 1599, 1, true).phase).toBe('acting');
		expect(tick(fired, 1600, 1, true).phase).toBe('waiting');
	});

	it('scales with the test clock', () => {
		expect(viewerTiming(1)).toEqual({ arriveMs: 700, waitMs: 2600, workMs: 3000 });
		expect(viewerTiming(0.2)).toEqual({ arriveMs: 140, waitMs: 520, workMs: 600 });
	});
});
