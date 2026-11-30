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

	// The game must be frozen behind the viewer while the viewer's own loop keeps painting:
	// the frames count is what tells "frozen" apart from a dead loop.
	const before = await page.evaluate(() => ({
		state: (window as any).__vw.state(),
		frames: (window as any).__vw.frames()
	}));
	await page.waitForTimeout(600);
	const after = await page.evaluate(() => ({
		state: (window as any).__vw.state(),
		frames: (window as any).__vw.frames()
	}));
	expect(after.state.phase).toBe(before.state.phase);
	expect(after.state.placed).toEqual(before.state.placed);
	expect(after.frames).toBeGreaterThan(before.frames);

	await page.getByTestId('viewer-back').click();
	await expect(page.getByTestId('garage')).toBeVisible();

	// The stage still paints, and it reports the game's vehicle, not the viewed one.
	const resumed = await page.evaluate(() => (window as any).__vw.state());
	await expect(stage).toHaveAttribute('data-vehicle', resumed.vehicleId);

	await page.reload();
	await expect(page.getByTestId('garage').locator('button[data-vehicle="car"]')).toBeVisible();
	expect(await page.evaluate(() => window.localStorage.getItem('vw:garage'))).toContain('car');
});

test('leaving the viewer restores the game vehicle and its layout', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/?test=1&vehicle=car');
	await start(page);

	// Seed the garage so the menu has a row to come back to, then reload so the game is a fresh,
	// un-built assembly that cannot hand itself off to another vehicle mid-test.
	await page.evaluate(() => (window as any).__vw.complete());
	await page.reload();
	await start(page);

	// Snapshot the game's slot projections and open a *different* vehicle's viewer in the same
	// page task: a leaked layout would move the slots, so equal slots prove the restore.
	const before = await page.evaluate(() => {
		const vw = (window as any).__vw;
		const slots = vw.rects().slots;
		const vehicle = vw.state().vehicleId;
		vw.garageOpen('fire-engine');
		return { slots, vehicle };
	});
	expect(before.vehicle).toBe('car');

	await expect(page.getByTestId('viewer')).toBeVisible();
	const viewed = await page.evaluate(() => (window as any).__vw.viewer());
	expect(viewed.vehicleId).toBe('fire-engine');

	await page.getByTestId('viewer-back').click();
	await expect(page.getByTestId('garage')).toBeVisible();

	const after = await page.evaluate(() => ({
		slots: (window as any).__vw.rects().slots,
		vehicle: (window as any).__vw.state().vehicleId
	}));
	expect(after.vehicle).toBe(before.vehicle);
	expect(after.slots).toEqual(before.slots);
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

	// Open the viewer in the same page task that spots the game's waiting job. Two menu clicks
	// after the game enters its 520 ms wait let the game tick fire the job under load.
	const behind = await page.evaluate(
		() =>
			new Promise<{ phase: string; jobStartedAt: number | null; jobs: number }>((resolve) => {
				const vw = (window as any).__vw;
				vw.complete();
				const step = () => {
					const state = vw.state();
					if (state.phase !== 'working' || state.jobStartedAt !== null) {
						requestAnimationFrame(step);
						return;
					}
					const jobs = vw.jobs();
					vw.garageOpen('car');
					resolve({ phase: state.phase, jobStartedAt: state.jobStartedAt, jobs });
				};
				requestAnimationFrame(step);
			})
	);
	expect(behind.phase).toBe('working');
	expect(behind.jobStartedAt).toBeNull();

	await expect(page.getByTestId('viewer')).toBeVisible();

	const box = await page.getByTestId('stage').boundingBox();
	await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
	await page.waitForTimeout(200);

	// The hidden game must still be waiting on its own job.
	const hidden = await page.evaluate(() => {
		const state = (window as any).__vw.state();
		return { phase: state.phase, jobStartedAt: state.jobStartedAt, jobs: (window as any).__vw.jobs() };
	});
	expect(hidden.phase).toBe('working');
	expect(hidden.jobStartedAt).toBeNull();
	expect(hidden.jobs).toBe(behind.jobs);
});
