# Town Milestones Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the town backdrop grow by one building every five builds, persist the count, and stage a milestone celebration when the new building rises.

**Architecture:** A pure town module owns the rules and the skyline layout. The build counter moves from session state into `prefs.builds` and drives `sceneForBuild`. At a milestone the page switches the scene to `town`, plays a fanfare, spawns a larger burst and passes a rise animation to the scene renderer.

**Tech Stack:** SvelteKit 3, Svelte 5, TypeScript, Canvas 2D, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-30-town-milestones-design.md`

## Global Constraints

- Every build counts, including rebuilding the same vehicle.
- The total persists across sessions and is sanitised to a non-negative integer.
- `townBlocks(builds) = 4 + min(8, floor(builds / 5))`, `isMilestone(builds) = builds > 0 && builds % 5 === 0`.
- `pnpm check`, `pnpm test` and `pnpm test:e2e` stay green at every commit.
- No new art assets, no new screen, no reading.
- Test hooks live only inside `if (testMode)`.
- The garage viewer draws the grown town with no rise.

## Review Focus

1. **Opening the app on a milestone count must not replay the celebration.** A saved `builds = 5` must show five buildings with no rise and no fanfare until the next build completes.
2. **The skyline must not overlap or leave the world at any count.** Four through twelve blocks in portrait and landscape; deterministic between the page's confetti position and the renderer.
3. **The scene must stay town for the milestone vehicle's whole beat** and return to the rotation at the next arrival.
4. **Reduced motion** must still switch to town and play the fanfare, with the building at full height and no extra confetti.
5. **Reusing a garage vehicle via Play must count as a build** (the `completedVehicleId` guard resets on `requestVehicle`).

---

### Task 1: Town rules and layout

**Files:**
- Create: `src/lib/render/town.ts`
- Test: `tests/unit/town.test.ts`

**Interfaces:**
- Produces:
  - `TOWN_BASE = 4`, `TOWN_MAX = 12`, `TOWN_RISE_MS = 700`
  - `interface TownBuilding { x: number; y: number; w: number; h: number; wall: string }`
  - `interface TownView { blocks: number; flags?: number; rise?: { index: number; progress: number } }`
  - `townBlocks(builds: number): number`
  - `isMilestone(builds: number): boolean`
  - `townFlags(builds: number): number`
  - `townLayout(blocks: number, width: number, roadY: number): TownBuilding[]`
  - `riseHeight(height: number, progress: number): number`

**Rules:**
- `townBlocks` clamps to `[TOWN_BASE, TOWN_MAX]` and treats negative/NaN input as 0.
- `townFlags = min(TOWN_MAX, max(0, floor(builds / 5) - 8))` — one flag per milestone past the skyline's capacity.
- `townLayout` clamps `blocks` to `1..TOWN_MAX`, then returns that many buildings left to right: each `w = cell * 0.76` inset by `cell * 0.12`, `cell = width / blocks`, `h = min(170, 90 + ((i * 53) % 80))` scaled by `min(1, roadY / 400)`, `y = roadY - h`, with `wall` cycling the existing `TOWN_WALLS` palette. No overlaps, all inside `[0, width]`.
- `riseHeight(h, p) = h * clamp01(p)`.

- [ ] **Step 1: Write the failing tests**

```ts
import { describe, expect, it } from 'vitest';
import {
	TOWN_BASE,
	TOWN_MAX,
	isMilestone,
	riseHeight,
	townBlocks,
	townFlags,
	townLayout
} from '#lib/render/town';

it('grows the town by one building every five builds', () => {
	expect(townBlocks(0)).toBe(4);
	expect(townBlocks(4)).toBe(4);
	expect(townBlocks(5)).toBe(5);
	expect(townBlocks(39)).toBe(11);
	expect(townBlocks(40)).toBe(TOWN_MAX);
	expect(townBlocks(400)).toBe(TOWN_MAX);
	expect(townBlocks(-3)).toBe(TOWN_BASE);
});

it('marks every fifth completed build', () => {
	expect(isMilestone(0)).toBe(false);
	expect(isMilestone(5)).toBe(true);
	expect(isMilestone(6)).toBe(false);
	expect(isMilestone(10)).toBe(true);
});

it('puts a flag on a roof once the skyline is full', () => {
	expect(townFlags(40)).toBe(0);
	expect(townFlags(45)).toBe(1);
	expect(townFlags(1000)).toBe(TOWN_MAX);
});

it('lays the skyline inside the world without overlaps', () => {
	for (const blocks of [4, 5, 8, 12]) {
		for (const width of [320, 390, 844]) {
			const buildings = townLayout(blocks, width, 600);
			expect(buildings).toHaveLength(blocks);
			for (let i = 0; i < buildings.length; i++) {
				const b = buildings[i];
				expect(b.x).toBeGreaterThanOrEqual(0);
				expect(b.x + b.w).toBeLessThanOrEqual(width + 0.001);
				expect(b.y).toBe(600 - b.h);
				if (i > 0) expect(buildings[i - 1].x + buildings[i - 1].w).toBeLessThanOrEqual(b.x);
			}
		}
	}
	expect(townLayout(6, 390, 600)).toEqual(townLayout(6, 390, 600));
});

it('grows a rising building from the road', () => {
	expect(riseHeight(120, 0)).toBe(0);
	expect(riseHeight(120, 0.5)).toBe(60);
	expect(riseHeight(120, 1)).toBe(120);
	expect(riseHeight(120, 2)).toBe(120);
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `pnpm vitest run tests/unit/town.test.ts`
Expected: FAIL — the module does not exist.

- [ ] **Step 3: Implement `src/lib/render/town.ts`**

Pure module, no DOM. Move the `TOWN_WALLS` palette here and import it in `scene.ts` when Task 3 needs it (keep `scene.ts` exporting nothing new).

- [ ] **Step 4: Run the tests to verify they pass**

Run: `pnpm vitest run tests/unit/town.test.ts`
Expected: PASS, 5 tests.

- [ ] **Step 5: Commit**

```bash
git add src/lib/render/town.ts tests/unit/town.test.ts
git commit -m "feat: add the town's rules and skyline layout"
```

---

### Task 2: Persist the build count

**Files:**
- Modify: `src/lib/preferences.svelte.ts` (state, `KEYS`, `hydratePrefs`, new `recordBuildCount`)
- Modify: `src/routes/+page.svelte` (remove the local `builds`, use `prefs.builds`)
- Test: `tests/unit/progress.test.ts`, `e2e/garage.spec.ts` (or a new `e2e/town.spec.ts`)

**Interfaces:**
- Produces: `prefs.builds: number` (default 0), `recordBuildCount(count: number): void` which sanitises to a non-negative integer and writes `vw:builds`.
- Consumes: existing `prefs` storage helpers.

- [ ] **Step 1: Write the failing unit test**

```ts
it('remembers the total build count and rejects nonsense', () => {
	recordBuildCount(7);
	expect(prefs.builds).toBe(7);
	expect(JSON.parse(window.localStorage.getItem('vw:builds')!)).toBe(7);

	recordBuildCount(-4);
	expect(prefs.builds).toBe(0);
	recordBuildCount(3.9);
	expect(prefs.builds).toBe(3);

	prefs.builds = 0;
	hydratePrefs();
	expect(prefs.builds).toBe(3);
});
```

Follow the existing `progress.test.ts` setup for clearing storage between tests.

- [ ] **Step 2: Run it to verify it fails**

Run: `pnpm vitest run tests/unit/progress.test.ts`
Expected: FAIL — `prefs.builds` and `recordBuildCount` do not exist.

- [ ] **Step 3: Implement the preference and switch the page to it**

- Add `builds: 0` to the `prefs` state, `builds: 'vw:builds'` to `KEYS`, and a numeric sanitiser in `hydratePrefs`.
- Add `recordBuildCount(count)` that floors, clamps at 0, assigns and writes.
- In `+page.svelte`: delete `let builds = 0`; replace every read with `prefs.builds`; in `completeBuild` do `prefs.builds += 1; recordBuildCount(prefs.builds);` before `celebrate()`; update `sceneForBuild(prefs.builds)` at `handOff` and `openGarage`; update the `builds` hook to `() => prefs.builds`.

- [ ] **Step 4: Write the failing e2e**

Add to `e2e/town.spec.ts`:

```ts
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
```

- [ ] **Step 5: Run it to verify it fails**

Run: `pnpm playwright test e2e/town.spec.ts`
Expected: FAIL — `builds` is not persisted and resets to 0.

- [ ] **Step 6: Run the unit and e2e tests**

Run: `pnpm vitest run tests/unit/progress.test.ts && pnpm playwright test e2e/town.spec.ts && pnpm check && pnpm test`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/lib/preferences.svelte.ts src/routes/+page.svelte tests/unit/progress.test.ts e2e/town.spec.ts
git commit -m "feat: remember the total build count"
```

---

### Task 3: Draw the grown town and the rise

**Files:**
- Modify: `src/lib/render/scene.ts` (`drawFarLayer` signature, `drawTown`)
- Modify: `src/routes/+page.svelte` (pass the town view in `paint` and `paintViewer`)
- Test: `tests/unit/scene.test.ts`

**Interfaces:**
- Consumes: `TownView`, `townLayout`, `townFlags`, `riseHeight` from Task 1.
- Produces: `drawFarLayer(ctx, layout, scrollX?, scene?, frame?, town?: TownView)`; when `scene === 'town'`, `town` defaults to `{ blocks: TOWN_BASE }`.

- [ ] **Step 1: Write the failing test**

```ts
it('draws one building per block and a half-height rise', () => {
	const four = recorder();
	drawFarLayer(four.ctx, layout, 0, 'town', undefined, { blocks: 4 });
	const twelve = recorder();
	drawFarLayer(twelve.ctx, layout, 0, 'town', undefined, { blocks: 12 });
	const walls = (calls: string[]) => calls.filter((call) => call === 'fillRect').length;
	expect(walls(twelve.calls)).toBeGreaterThan(walls(four.calls));

	const rise = recorder();
	drawFarLayer(rise.ctx, layout, 0, 'town', undefined, {
		blocks: 5,
		rise: { index: 4, progress: 0.5 }
	});
	expect(rise.calls.length).toBeGreaterThan(10);
});
```

The half-height claim is pinned by `riseHeight` in Task 1; this test proves the renderer accepts the view and draws more buildings.

- [ ] **Step 2: Run it to verify it fails**

Run: `pnpm vitest run tests/unit/scene.test.ts`
Expected: FAIL — `drawFarLayer` takes no sixth argument and the town is hard-coded to six.

- [ ] **Step 3: Implement the town view**

- In `scene.ts`, `drawTown(ctx, w, roadY, shift, view)` loops the buildings from `townLayout(view.blocks, w, roadY)` instead of the hard-coded six, keeping the existing wall strip and 4×3 window pattern.
- For `view.rise`, draw that building clipped to `rect(x, roadY - riseHeight(h, progress), w, riseHeight(...))` with `y = roadY - riseHeight(...)`.
- Add `view.flags` triangles on the roofs of the first `flags` buildings.
- `drawFarLayer` passes `town ?? { blocks: TOWN_BASE }` only when `scene === 'town'`.

- [ ] **Step 4: Pass the real count from the page**

In `+page.svelte`, both `drawFarLayer` calls (the game `paint` and `paintViewer`) pass:

```ts
scene === 'town'
	? { blocks: townBlocks(prefs.builds), flags: townFlags(prefs.builds) }
	: undefined
```

No rise yet — Task 4 adds it.

- [ ] **Step 5: Run the tests**

Run: `pnpm vitest run tests/unit/scene.test.ts tests/unit/town.test.ts && pnpm check && pnpm test`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/lib/render/scene.ts src/routes/+page.svelte tests/unit/scene.test.ts
git commit -m "feat: draw the town the child has grown"
```

---

### Task 4: The milestone moment

**Files:**
- Modify: `src/lib/game/audio.ts` (interface + `milestone()` + tones)
- Modify: `src/routes/+page.svelte` (`completeBuild`, `townRise`, `handOff`, paint, `__vw.town()`)
- Test: `tests/unit/audio.test.ts`, `e2e/town.spec.ts`

**Interfaces:**
- Consumes: `isMilestone`, `townBlocks`, `townFlags`, `townLayout`, `TOWN_RISE_MS` from Task 1; `TownView` from Task 3; `prefs.builds` from Task 2.
- Produces: `AudioBus.milestone(): void`; `__vw.town()` returning `{ builds, blocks, milestone, rising }`.

- [ ] **Step 1: Write the failing unit test for the fanfare**

```ts
it('plays a rising fanfare for a milestone', () => {
	expect(TONES.milestoneB).toBeGreaterThan(TONES.milestoneA);
	expect(TONES.milestoneC).toBeGreaterThan(TONES.milestoneB);
	const bus = createAudioBus();
	bus.milestone();
});
```

Match the existing audio test file's construction (it uses a stub context); the note ordering is the assertion.

- [ ] **Step 2: Run it to verify it fails**

Run: `pnpm vitest run tests/unit/audio.test.ts`
Expected: FAIL — `milestone` is not defined.

- [ ] **Step 3: Implement the fanfare**

Add four ascending `TONES` (`milestoneA` through `milestoneD`) and a `milestone()` that schedules them ~90 ms apart with `tone(...)`, following `complete()` exactly. Add it to `AudioBus` and the returned object.

- [ ] **Step 4: Write the failing e2e**

Add to `e2e/town.spec.ts`:

```ts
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
```

- [ ] **Step 5: Run it to verify it fails**

Run: `pnpm playwright test e2e/town.spec.ts`
Expected: FAIL — no takeover, no rise, no hook.

- [ ] **Step 6: Implement the moment**

- Add `let townRise: { startedAt: number; index: number } | null = null;` beside `builds`/`jobs`.
- In `completeBuild`, after the count is recorded:

```ts
if (isMilestone(prefs.builds)) {
	const blocks = townBlocks(prefs.builds);
	const grew = blocks > townBlocks(prefs.builds - 1);
	scene = 'town';
	if (grew && !reduced) {
		const newest = townLayout(blocks, layout.worldWidth, layout.roadY)[blocks - 1];
		confetti.spawn(newest.x + newest.w / 2, layout.roadY - 18, ['#FFD166', '#FFFFFF', vehicle.palette.trim], 26);
		townRise = { startedAt: nowMs(), index: blocks - 1 };
	}
	audio.milestone();
}
```

The existing `celebrate()` call stays exactly once for every build; the milestone adds the second burst, the fanfare and the rise. Past twelve buildings `grew` is false, so only the fanfare and the flag (Task 1/3) mark it.

- In `paint`, when `scene === 'town'`, pass `rise` to `drawFarLayer`:

```ts
const rise =
	townRise && now - townRise.startedAt < TOWN_RISE_MS
		? { index: townRise.index, progress: (now - townRise.startedAt) / TOWN_RISE_MS }
		: undefined;
```

- In `handOff`, set `townRise = null` beside the other resets.
- Add the hook: `town: () => ({ builds: prefs.builds, blocks: townBlocks(prefs.builds), flags: townFlags(prefs.builds), milestone: isMilestone(prefs.builds), rising: townRise !== null })`.

- Add one more e2e for the cap: seed `vw:builds = 44`, complete, and assert `{ builds: 45, blocks: 12, flags: 1, milestone: true, rising: false }` — past the skyline's capacity the milestone celebrates but does not grow.

- [ ] **Step 7: Run the tests**

Run: `pnpm vitest run tests/unit/town.test.ts tests/unit/audio.test.ts && pnpm playwright test e2e/town.spec.ts && pnpm check && pnpm test`
Expected: PASS. If the `rising` assertion flakes because the rise ends before the read, assert it with a poll or drop the assertion and keep `town.rising` as a debug hook; do not lengthen the rise.

- [ ] **Step 8: Commit**

```bash
git add src/lib/game/audio.ts src/routes/+page.svelte tests/unit/audio.test.ts e2e/town.spec.ts
git commit -m "feat: celebrate a new building every five builds"
```

---

### Task 5: Finish

**Files:**
- Modify: `docs/superpowers/specs/2026-11-30-town-milestones-design.md` (status → done, As-built)
- Modify: `README.md` (one line on the growing town)

- [ ] **Step 1:** `pnpm check && pnpm test && pnpm test:e2e && pnpm build`
- [ ] **Step 2:** Visual pass with seeded counts: 4 (four buildings), 5 (rise and five), 40 (twelve with a flag), portrait and landscape, and reduced motion.
- [ ] **Step 3:** Deploy with `vercel --prod --yes` after the final review; live-check one seeded milestone.
- [ ] **Step 4:** Commit `chore: finish the town milestones`.
