import { expect, test } from '@playwright/test';
import { start } from './helpers';

test('the tram boards passengers before the next vehicle arrives', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/?test=1&vehicle=tram');
	await start(page);
	const stage = page.getByTestId('stage');

	await expect(stage).toHaveAttribute('data-family', 'rail');
	await expect(stage).toHaveAttribute('data-job', 'platform');

	await page.evaluate(() => (window as any).__vw.complete());
	await expect(stage).toHaveAttribute('data-phase', 'working', { timeout: 3_000 });
	await expect(stage).toHaveAttribute('data-phase', 'assembling', { timeout: 3_000 });
});

for (const [id, job, viewport] of [
	['tow-truck', 'tow', { width: 390, height: 844 }],
	['cement-mixer', 'mix', { width: 390, height: 844 }],
	['snow-plough', 'plough', { width: 320, height: 568 }],
	['street-sweeper', 'sweep', { width: 390, height: 844 }],
	['car-transporter', 'cars', { width: 844, height: 390 }]
] as const) {
	test(`${id} performs its ${job} job`, async ({ page }) => {
		await page.setViewportSize(viewport);
		await page.goto(`/?test=1&vehicle=${id}`);
		await start(page);
		const stage = page.getByTestId('stage');

		await expect(stage).toHaveAttribute('data-job', job);
		await page.evaluate(() => (window as any).__vw.complete());
		await expect(stage).toHaveAttribute('data-phase', 'working', { timeout: 3_000 });
		await expect(stage).toHaveAttribute('data-phase', 'assembling', { timeout: 3_000 });
	});
}

test('a tap starts the job, and it plays itself if nobody taps', async ({ page }) => {
	await page.goto('/?test=1&vehicle=car');
	await start(page);
	await page.evaluate(() => (window as any).__vw.complete());
	// One in-page read for the whole precondition: the wait only lasts `waitMs` (~520 ms in test
	// mode), and a round trip per value can land after the auto-fire when the suite runs parallel.
	const waiting = await page.waitForFunction(
		() => {
			const vw = (window as any).__vw;
			const state = vw.state();
			return state.phase === 'working' && state.jobStartedAt === null
				? { jobs: vw.jobs() }
				: false;
		},
		undefined,
		{ timeout: 5000, polling: 'raf' }
	);
	const { jobs: before } = (await waiting.jsonValue()) as { jobs: number };
	// Fire and read the cause in the same in-page turn. A job that starts before the 520 ms
	// `waitMs` can only have been started on purpose; the auto-fire is always at or after it,
	// so counting jobs alone would also pass when the tap did nothing.
	const fired = await page.evaluate(() => {
		const vw = (window as any).__vw;
		vw.job();
		const state = vw.state();
		return {
			jobs: vw.jobs(),
			delta: state.jobStartedAt === null ? null : state.jobStartedAt - state.phaseStartedAt
		};
	});
	expect(fired.jobs).toBe(before + 1);
	expect(fired.delta).not.toBeNull();
	expect(fired.delta!).toBeLessThan(520);
	await page.waitForFunction(() => (window as any).__vw.state().phase === 'assembling');
	await page.evaluate(() => (window as any).__vw.complete());
	// Sample in the page: jobStartedAt is only non-null for the length of the job beat, and a
	// round-trip poll can land outside that window when the suite runs in parallel.
	await page.waitForFunction(
		() => (window as any).__vw.state().jobStartedAt !== null,
		undefined,
		{ timeout: 5000, polling: 'raf' }
	);
});

test('a real tap on the canvas starts the job', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/?test=1&vehicle=car');
	await start(page);
	await page.evaluate(() => (window as any).__vw.complete());
	await page.waitForFunction(
		() => {
			const state = (window as any).__vw.state();
			return state.phase === 'working' && state.jobStartedAt === null;
		},
		undefined,
		{ timeout: 5000, polling: 'raf' }
	);
	const viewport = page.viewportSize()!;
	// The middle of the picture, not the mute corner: a real pointer event must reach the
	// listener the page wires to the canvas, which `__vw.job()` never does.
	await page.mouse.click(viewport.width / 2, viewport.height / 2);
	const fired = await page.waitForFunction(
		() => {
			const state = (window as any).__vw.state();
			return state.phase === 'working' && state.jobStartedAt !== null
				? { delta: state.jobStartedAt - state.phaseStartedAt }
				: false;
		},
		undefined,
		{ timeout: 5000, polling: 'raf' }
	);
	const { delta } = (await fired.jsonValue()) as { delta: number };
	// Same cause assertion as above: earlier than the 520 ms auto-fire means the tap did it.
	expect(delta).toBeLessThan(520);
});

test('a tap where the mute note was starts the job without muting', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/?test=1&vehicle=car');
	await start(page);
	const stage = page.getByTestId('stage');
	await expect(stage).toHaveAttribute('data-muted', 'false');
	const corner = await page.evaluate(() => {
		const rect = (window as any).__vw.rects().mute;
		return { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
	});
	await page.evaluate(() => (window as any).__vw.complete());
	await page.waitForFunction(
		() => {
			const state = (window as any).__vw.state();
			return state.phase === 'working' && state.jobStartedAt === null;
		},
		undefined,
		{ timeout: 5000, polling: 'raf' }
	);
	const frame = await page.evaluate(() => (window as any).__vw.frames());
	// The shelf and its mute note are not drawn during the job, so this tap is a job tap only.
	await page.mouse.click(corner.x, corner.y);
	await page.waitForFunction(
		() => {
			const state = (window as any).__vw.state();
			return state.phase === 'working' && state.jobStartedAt !== null;
		},
		undefined,
		{ timeout: 5000, polling: 'raf' }
	);
	// `data-muted` is written by the render loop, so wait for a paint after the tap before
	// reading it; the previous frame's value would otherwise win the race.
	await page.waitForFunction(
		(since: number) => (window as any).__vw.frames() > since,
		frame,
		{ timeout: 2000, polling: 'raf' }
	);
	await expect(stage).toHaveAttribute('data-muted', 'false');
});

test('reduced motion fires the job without waiting', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/?test=1&vehicle=car');
	await start(page);
	await page.evaluate(() => (window as any).__vw.complete());
	await page.waitForFunction(() => (window as any).__vw.state().phase === 'working');
	const fired = await page.waitForFunction(
		() => {
			const state = (window as any).__vw.state();
			return state.phase === 'working' && state.jobStartedAt !== null
				? { jobStartedAt: state.jobStartedAt, phaseStartedAt: state.phaseStartedAt }
				: false;
		},
		undefined,
		{ timeout: 2000, polling: 'raf' }
	);
	const { jobStartedAt, phaseStartedAt } = (await fired.jsonValue()) as {
		jobStartedAt: number;
		phaseStartedAt: number;
	};
	// Waiting would put this delta near the 520 ms `waitMs`; reduced motion fires on entry.
	expect(jobStartedAt - phaseStartedAt).toBeLessThan(200);
});

test('a resize after the job fires keeps its start time', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 720 });
	await page.goto('/?test=1&vehicle=car');
	await start(page);
	await page.evaluate(() => (window as any).__vw.complete());
	await page.waitForFunction(() => (window as any).__vw.state().phase === 'working');
	await page.evaluate(() => (window as any).__vw.job());
	await page.waitForFunction(() => (window as any).__vw.state().jobStartedAt !== null);
	const before = await page.evaluate(() => {
		const vw = (window as any).__vw;
		return { jobStartedAt: vw.state().jobStartedAt, jobs: vw.jobs(), realigns: vw.realigns() };
	});
	expect(before.jobStartedAt).not.toBeNull();

	await page.setViewportSize({ width: 900, height: 900 });
	// Sample in the page on the first frame after `realign` has run: earlier would read the
	// pre-resize state, and a round trip could miss a reset between frames.
	const after = await page.waitForFunction(
		(since: number) => {
			const vw = (window as any).__vw;
			if (vw.realigns() <= since) return false;
			return { jobStartedAt: vw.state().jobStartedAt, jobs: vw.jobs() };
		},
		before.realigns,
		{ timeout: 2000, polling: 'raf' }
	);
	const state = (await after.jsonValue()) as { jobStartedAt: number | null; jobs: number };
	expect(state.jobStartedAt).toBe(before.jobStartedAt);
	expect(state.jobs).toBe(before.jobs);
});
