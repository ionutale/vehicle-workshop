import { expect, test } from '@playwright/test';
import { start } from './helpers';

test('the air ambulance performs the airlift and then hands off', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/?test=1&vehicle=air-ambulance');
	await start(page);
	const stage = page.getByTestId('stage');
	await expect(stage).toHaveAttribute('data-job', 'airlift');
	await page.evaluate(() => (window as any).__vw.complete());
	await page.waitForFunction(() => (window as any).__vw.state().phase === 'working');
	await page.evaluate(() => (window as any).__vw.job());
	await page.waitForFunction(() => (window as any).__vw.state().phase === 'assembling', null, {
		timeout: 15_000
	});
	await expect(stage).toHaveAttribute('data-phase', 'assembling');
});
