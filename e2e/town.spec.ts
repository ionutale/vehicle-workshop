import { expect, test } from '@playwright/test';
import { start } from './helpers';

test('the build count survives a reload', async ({ page }) => {
	await page.goto('/?test=1&vehicle=car');
	await page.evaluate(() => localStorage.setItem('vw:builds', '4'));
	await page.reload();
	await start(page);
	expect(await page.evaluate(() => (window as any).__vw.builds())).toBe(4);

	await page.evaluate(() => (window as any).__vw.complete());
	await expect
		.poll(() => page.evaluate(() => (window as any).__vw.builds()))
		.toBe(5);
	expect(await page.evaluate(() => JSON.parse(localStorage.getItem('vw:builds')!))).toBe(5);

	await page.reload();
	await start(page);
	expect(await page.evaluate(() => (window as any).__vw.builds())).toBe(5);
});

test('rebuilding the same vehicle counts again', async ({ page }) => {
	await page.goto('/?test=1&vehicle=car');
	await start(page);
	await page.evaluate(() => (window as any).__vw.complete());
	await expect
		.poll(() => page.evaluate(() => (window as any).__vw.builds()))
		.toBe(1);

	await page.getByRole('button', { name: 'Menu' }).click();
	await page.getByTestId('garage').locator('button[data-vehicle="car"]').click();
	await page.getByTestId('viewer-play').click();
	await expect(page.getByTestId('stage')).toHaveAttribute('data-phase', 'assembling');
	await page.evaluate(() => (window as any).__vw.complete());
	await expect
		.poll(() => page.evaluate(() => (window as any).__vw.builds()))
		.toBe(2);
});
