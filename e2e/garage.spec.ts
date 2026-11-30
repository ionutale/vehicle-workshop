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
