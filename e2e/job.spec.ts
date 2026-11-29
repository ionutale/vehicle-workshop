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
	await page.evaluate(() => (window as any).__vw.job());
	await expect.poll(() => page.evaluate(() => (window as any).__vw.jobs())).toBe(before + 1);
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
