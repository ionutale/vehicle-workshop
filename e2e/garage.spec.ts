import { expect, test } from '@playwright/test';
import { start } from './helpers';

test('a finished vehicle parks on the menu and opens in the garage viewer', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/?test=1&vehicle=car');
	await start(page);
	const stage = page.getByTestId('stage');

	await page.evaluate(() => (window as any).__vw.complete());
	await expect(stage).toHaveAttribute('data-phase', 'ready');

	await page.getByRole('button', { name: 'Menu' }).click();
	const garage = page.getByTestId('garage');
	await expect(garage).toBeVisible();
	const parked = garage.locator('button[data-vehicle="car"]');
	await expect(parked).toBeVisible();

	await parked.click();
	await expect(page.getByTestId('viewer')).toBeVisible();
	await expect(page.getByTestId('viewer-back')).toBeVisible();
	const opening = await page.evaluate(() => (window as any).__vw.viewer());
	expect(['arriving', 'waiting']).toContain(opening.phase);

	// The game must be frozen behind the viewer.
	const before = await page.evaluate(() => (window as any).__vw.state());
	await page.waitForTimeout(600);
	const after = await page.evaluate(() => (window as any).__vw.state());
	expect(after.phase).toBe(before.phase);
	expect(after.placed).toEqual(before.placed);

	await page.getByTestId('viewer-back').click();
	await expect(page.getByTestId('garage')).toBeVisible();

	// The stage still paints, and it reports the game's vehicle, not the viewed one.
	const resumed = await page.evaluate(() => (window as any).__vw.state());
	await expect(stage).toHaveAttribute('data-vehicle', resumed.vehicleId);

	await page.reload();
	await expect(page.getByTestId('garage').locator('button[data-vehicle="car"]')).toBeVisible();
	expect(await page.evaluate(() => window.localStorage.getItem('vw:garage'))).toContain('car');
});

test('the viewer keeps its size when the window resizes', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/?test=1&vehicle=car');
	await start(page);

	await page.evaluate(() => (window as any).__vw.complete());
	await expect(page.getByTestId('stage')).toHaveAttribute('data-phase', 'ready');
	await page.getByRole('button', { name: 'Menu' }).click();
	await page.getByTestId('garage').locator('button[data-vehicle="car"]').click();
	await expect(page.getByTestId('viewer')).toBeVisible();

	// A resize while the viewer is open must not realign (or otherwise touch) the frozen game.
	const realigns = await page.evaluate(() => (window as any).__vw.realigns());
	await page.setViewportSize({ width: 320, height: 700 });
	await page.waitForTimeout(300);

	expect(await page.evaluate(() => (window as any).__vw.realigns())).toBe(realigns);
	await expect(page.getByTestId('viewer')).toBeVisible();
	const viewed = await page.evaluate(() => (window as any).__vw.viewer());
	expect(viewed.vehicleId).toBe('car');
});

test('a tap in the viewer does not fire the game job behind it', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/?test=1&vehicle=car');
	await start(page);

	await page.evaluate(() => (window as any).__vw.complete());
	await page.waitForFunction(
		() => {
			const state = (window as any).__vw.state();
			return state.phase === 'working' && state.jobStartedAt === null;
		},
		null,
		{ polling: 20 }
	);
	const jobs = await page.evaluate(() => (window as any).__vw.jobs());

	await page.getByRole('button', { name: 'Menu' }).click();
	await page.getByTestId('garage').locator('button[data-vehicle="car"]').click();
	await expect(page.getByTestId('viewer')).toBeVisible();

	// The hidden game must still be waiting on its own job.
	const waiting = await page.evaluate(() => (window as any).__vw.state());
	expect(waiting.phase).toBe('working');
	expect(waiting.jobStartedAt).toBeNull();

	const box = await page.getByTestId('stage').boundingBox();
	await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
	await page.waitForTimeout(200);

	const behind = await page.evaluate(() => {
		const vw = (window as any).__vw;
		return { jobStartedAt: vw.state().jobStartedAt, jobs: vw.jobs() };
	});
	expect(behind.jobStartedAt).toBeNull();
	expect(behind.jobs).toBe(jobs);
});
