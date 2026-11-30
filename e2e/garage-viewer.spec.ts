import { expect, test } from '@playwright/test';
import { start } from './helpers';

const openGarage = async (page: import('@playwright/test').Page) => {
	await page.goto('/?test=1&vehicle=car');
	await start(page);
	await page.evaluate(() => (window as any).__vw.complete());
	await expect(page.getByTestId('stage')).toHaveAttribute('data-phase', 'ready');
	await page.getByRole('button', { name: 'Menu' }).click();
	await page.getByTestId('garage').locator('button[data-vehicle="car"]').click();
	await expect(page.getByTestId('viewer')).toBeVisible();
};

test('a tap fires the job before it can fire itself', async ({ page }) => {
	await openGarage(page);
	await page.waitForFunction(() => (window as any).__vw.viewer()?.phase === 'waiting');

	const box = await page.getByTestId('stage').boundingBox();
	await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);

	const fired = await page.evaluate(() => (window as any).__vw.viewer());
	expect(fired.phase).toBe('acting');
	expect(fired.jobStartedAt).not.toBeNull();
	// A manual tap spends the visit's one automatic fire, exactly like the timer.
	expect(fired.autoFired).toBe(true);
	expect(fired.jobStartedAt - fired.phaseStartedAt).toBeLessThan(520);

	// The ring comes back, and a second tap replays the job.
	await page.waitForFunction(() => (window as any).__vw.viewer()?.phase === 'waiting');
	await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
	await expect
		.poll(() => page.evaluate(() => (window as any).__vw.viewer()?.phase))
		.toBe('acting');
});

test('the job fires itself once, then waits for a tap', async ({ page }) => {
	await openGarage(page);
	await expect
		.poll(() => page.evaluate(() => (window as any).__vw.viewer().autoFired), { timeout: 4000 })
		.toBe(true);
	// The wait time proves the timer fired it: it had waited the full 520 ms test-clock beat.
	const fired = await page.evaluate(() => (window as any).__vw.viewer());
	expect(fired.jobStartedAt - fired.phaseStartedAt).toBeGreaterThanOrEqual(520);
	await page.waitForFunction(() => (window as any).__vw.viewer()?.phase === 'waiting');
	await page.waitForTimeout(900);
	const later = await page.evaluate(() => (window as any).__vw.viewer());
	expect(later.phase).toBe('waiting');
	expect(later.jobStartedAt).toBeNull();
});

test('Play builds the viewed vehicle and the gear returns to the menu', async ({ page }) => {
	await openGarage(page);
	await page.getByTestId('viewer-play').click();
	await expect(page.getByTestId('viewer')).toHaveCount(0);
	await expect(page.getByTestId('stage')).toHaveAttribute('data-vehicle', 'car');
	await expect(page.getByTestId('stage')).toHaveAttribute('data-phase', 'assembling');
});

test('reduced motion stays parked until a tap', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await openGarage(page);
	await page.waitForTimeout(900);
	const parked = await page.evaluate(() => (window as any).__vw.viewer());
	expect(parked.phase).toBe('waiting');
	expect(parked.autoFired).toBe(false);

	await page.evaluate(() => (window as any).__vw.viewerTap());
	const fired = await page.evaluate(() => (window as any).__vw.viewer());
	expect(fired.phase).toBe('acting');
});
