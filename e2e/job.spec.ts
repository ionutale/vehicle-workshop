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
	await page.waitForFunction(() => (window as any).__vw.state().phase === 'working');
	const before = await page.evaluate(() => (window as any).__vw.jobs());
	expect(await page.evaluate(() => (window as any).__vw.state().jobStartedAt)).toBeNull();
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
	await page.waitForFunction(
		() => (window as any).__vw.state().jobStartedAt !== null,
		undefined,
		{ timeout: 2000, polling: 'raf' }
	);
});
