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

test('the opening scene follows the persisted count', async ({ page }) => {
	await page.goto('/?test=1&vehicle=car');
	await page.evaluate(() => localStorage.setItem('vw:builds', '4'));
	await page.reload();
	await start(page);

	// Four builds is the town in the rotation, and the count must come from storage.
	await expect(page.getByTestId('stage')).toHaveAttribute('data-scene', 'town');
	const town = await page.evaluate(() => (window as any).__vw.town());
	expect(town).toMatchObject({ builds: 4, blocks: 4 });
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
	expect(town.rises).toBe(1);

	await page.waitForTimeout(900);
	expect(await page.evaluate(() => (window as any).__vw.town())).toMatchObject({
		rising: false,
		rises: 1
	});
	// The town holds through the milestone vehicle's job, then the rotation returns.
	await expect(stage).toHaveAttribute('data-scene', 'town');
	await page.waitForFunction(() => (window as any).__vw.state().phase === 'assembling', null, {
		timeout: 15_000
	});
	await expect(stage).toHaveAttribute('data-scene', 'harbour');
});

test('the garage keeps the milestone town, not the rotation', async ({ page }) => {
	await page.goto('/?test=1&vehicle=car');
	await page.evaluate(() => localStorage.setItem('vw:builds', '4'));
	await page.reload();
	await start(page);
	await page.evaluate(() => (window as any).__vw.complete());
	const stage = page.getByTestId('stage');

	// The rotation for five builds is harbour; only the milestone holds the town. Opening
	// the garage mid-beat must not recompute the scene from the rotation.
	await page.evaluate(() => (window as any).__vw.garageOpen('car'));
	expect(await page.evaluate(() => (window as any).__vw.scene())).toBe('town');
	await page.getByTestId('viewer-back').click();
	await start(page);
	await expect(stage).toHaveAttribute('data-scene', 'town');
});

test('the tenth build takes the town and holds through the garage', async ({ page }) => {
	await page.goto('/?test=1&vehicle=car');
	await page.evaluate(() => localStorage.setItem('vw:builds', '9'));
	await page.reload();
	await start(page);
	const stage = page.getByTestId('stage');
	// Nine builds is countryside; the tenth milestone is the only reason the town appears.
	await expect(stage).toHaveAttribute('data-scene', 'countryside');

	await page.evaluate(() => (window as any).__vw.complete());
	// Read the live scene immediately: the next hand-off lands on the rotation (also town
	// for ten builds), so a polling assertion could pass without the takeover.
	expect(await page.evaluate(() => (window as any).__vw.scene())).toBe('town');
	await expect(stage).toHaveAttribute('data-scene', 'town');

	await page.evaluate(() => (window as any).__vw.garageOpen('car'));
	await page.getByTestId('viewer-back').click();
	await start(page);
	await expect(stage).toHaveAttribute('data-scene', 'town');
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
	// The rotation for five builds is harbour; six is not a milestone, so no takeover.
	await expect(page.getByTestId('stage')).toHaveAttribute('data-scene', 'harbour');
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
	expect(town).toMatchObject({ builds: 5, blocks: 5, rising: false, rises: 0 });
	// Reduced motion still switches and plays the fanfare, but spawns no paper.
	expect(await page.evaluate(() => (window as any).__vw.confetti())).toBe(0);
});

test('past the skyline capacity the milestone celebrates without growing', async ({ page }) => {
	await page.goto('/?test=1&vehicle=car');
	await page.evaluate(() => localStorage.setItem('vw:builds', '44'));
	await page.reload();
	await start(page);
	await page.evaluate(() => (window as any).__vw.complete());
	// The rotation for forty-five builds is countryside; the milestone still takes over.
	await expect(page.getByTestId('stage')).toHaveAttribute('data-scene', 'town');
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
