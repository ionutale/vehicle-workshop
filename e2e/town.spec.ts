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

test('the fifth build brings a new building and the town stays for the beat', async ({ page }) => {
	await page.goto('/?test=1&vehicle=car');
	await page.evaluate(() => localStorage.setItem('vw:builds', '4'));
	await page.reload();
	await start(page);

	await page.evaluate(() => (window as any).__vw.complete());
	const stage = page.getByTestId('stage');
	await expect(stage).toHaveAttribute('data-scene', 'town');
	const town = await page.evaluate(() => (window as any).__vw.town());
	expect(town).toMatchObject({ builds: 5, blocks: 5, milestone: true });
	expect(town.rising).toBe(true);

	await page.waitForTimeout(900);
	expect(await page.evaluate(() => (window as any).__vw.town().rising)).toBe(false);
	// The town holds through the milestone vehicle's job, then the rotation returns.
	await expect(stage).toHaveAttribute('data-scene', 'town');
	await page.waitForFunction(() => (window as any).__vw.state().phase === 'assembling', null, {
		timeout: 15_000
	});
	await expect(stage).toHaveAttribute('data-scene', 'harbour');
});

test('opening on a milestone count does not replay the celebration', async ({ page }) => {
	await page.goto('/?test=1&vehicle=car');
	await page.evaluate(() => localStorage.setItem('vw:builds', '5'));
	await page.reload();
	await start(page);
	const town = await page.evaluate(() => (window as any).__vw.town());
	expect(town).toMatchObject({ builds: 5, blocks: 5, milestone: true, rising: false });
	expect(await page.getByTestId('stage').getAttribute('data-scene')).not.toBe('town');
});

test('a non-milestone build leaves the town count alone', async ({ page }) => {
	await page.goto('/?test=1&vehicle=car');
	await page.evaluate(() => localStorage.setItem('vw:builds', '5'));
	await page.reload();
	await start(page);
	await page.evaluate(() => (window as any).__vw.complete());
	const town = await page.evaluate(() => (window as any).__vw.town());
	expect(town).toMatchObject({ builds: 6, blocks: 5, milestone: false });
});

test('reduced motion still brings the building, without a rise', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/?test=1&vehicle=car');
	await page.evaluate(() => localStorage.setItem('vw:builds', '4'));
	await page.reload();
	await start(page);
	await page.evaluate(() => (window as any).__vw.complete());
	await expect(page.getByTestId('stage')).toHaveAttribute('data-scene', 'town');
	const town = await page.evaluate(() => (window as any).__vw.town());
	expect(town).toMatchObject({ builds: 5, blocks: 5, rising: false });
});

test('past the skyline capacity the milestone celebrates without growing', async ({ page }) => {
	await page.goto('/?test=1&vehicle=car');
	await page.evaluate(() => localStorage.setItem('vw:builds', '44'));
	await page.reload();
	await start(page);
	await page.evaluate(() => (window as any).__vw.complete());
	const town = await page.evaluate(() => (window as any).__vw.town());
	expect(town).toMatchObject({ builds: 45, blocks: 12, flags: 1, milestone: true, rising: false });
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
