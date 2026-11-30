# Garage Viewer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tapping a parked vehicle in the garage opens a full-screen viewer where it drives in and performs its job, with a Play button to build it again.

**Architecture:** A new pure `viewer` state machine (`arriving → waiting → acting → waiting`) runs on its own clock while the page suspends the assembly tick. The viewer screen reuses the existing scene, road, `jobFrame`/`jobStage` and `drawJob`; the job's automatic fire happens once per visit, then only on a tap.

**Tech Stack:** SvelteKit 3, Svelte 5, TypeScript, Canvas 2D, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-30-garage-viewer-design.md`

## Global Constraints

- No failure state, no reading, no new art, no new dependencies.
- The viewer shows the full catalogue vehicle from `getVehicle(id)`, not the level-trimmed view.
- Reduced motion: no drive-in animation, no invite pulse, no automatic fire; a tap plays the job once with no lean.
- The assembly reducer must not tick while `screen === 'garage'`.
- The garage cap (nine) and ordering stay unchanged.
- `pnpm check`, `pnpm test` and `pnpm test:e2e` stay green at every commit.
- Test hooks live only inside `if (testMode)`.

## Review Focus

1. **The viewer overlay must not swallow stage taps, and its buttons must still work.** A tap on empty stage fires the job; a click on Play builds the vehicle and a click on the gear leaves. The wrapper needs `pointer-events: none` with `auto` on the buttons.
2. **The game must not advance behind the viewer.** The phase must not change and a job must not fire itself while the viewer is open.
3. **Reduced motion must not auto-fire or pulse, and must still be escapable.** A reduced-motion viewer must stay parked until a tap, then return to parked.
4. **The viewer must not leak its layout back into the game.** Leaving via the gear re-measures the game's own vehicle, so a later Resume is not sized for the viewed one (manual pass in Task 5; the e2e asserts the stage still paints and reports the game's vehicle).
5. **The first automatic fire must happen once, not once per wait.** After the job the ring returns but never fires itself again.

---

### Task 1: The viewer state machine

**Files:**
- Create: `src/lib/game/viewer.ts`
- Test: `tests/unit/viewer.test.ts`

**Interfaces:**
- Produces:
  - `type ViewerPhase = 'arriving' | 'waiting' | 'acting'`
  - `interface ViewerState { vehicleId: string; phase: ViewerPhase; phaseStartedAt: number; jobStartedAt: number | null; autoFired: boolean }`
  - `type ViewerEvent = { type: 'tick'; now: number } | { type: 'tap'; now: number }`
  - `viewerTiming(timeScale: number): { arriveMs: number; waitMs: number; workMs: number }` — `700`, `2600`, `3000`, each `* timeScale`
  - `createViewer(vehicleId: string, now: number, reduced: boolean): ViewerState` — starts in `arriving`, or in `waiting` when `reduced`
  - `stepViewer(state: ViewerState, event: ViewerEvent, timeScale: number, reduced: boolean): ViewerState`

**Transition rules** (the tests pin every one):
- `tap` while `waiting` → `acting`, `jobStartedAt = now`, `autoFired = true`, `phaseStartedAt` unchanged. Any other phase → the same state reference.
- `tick` while `arriving` and `now - phaseStartedAt >= arriveMs` → `waiting`, `phaseStartedAt = now`.
- `tick` while `waiting` and `!reduced && !autoFired && now - phaseStartedAt >= waitMs` → `acting`, `jobStartedAt = now`, `autoFired = true`, `phaseStartedAt` unchanged.
- `tick` while `acting` and `now - jobStartedAt >= (reduced ? workMs * 0.5 : workMs)` → `waiting`, `phaseStartedAt = now`, `jobStartedAt = null`.
- Anything else returns the same state reference (so the page's dirty check is exact).

- [ ] **Step 1: Write the failing tests**

```ts
import { describe, expect, it } from 'vitest';
import { createViewer, stepViewer, viewerTiming } from '#lib/game/viewer';

const tick = (state: ReturnType<typeof createViewer>, now: number, scale = 1, reduced = false) =>
	stepViewer(state, { type: 'tick', now }, scale, reduced);
const tap = (state: ReturnType<typeof createViewer>, now: number, scale = 1, reduced = false) =>
	stepViewer(state, { type: 'tap', now }, scale, reduced);

describe('garage viewer', () => {
	it('drives in before it parks', () => {
		const view = createViewer('car', 0, false);
		expect(view.phase).toBe('arriving');
		expect(tick(view, 699)).toBe(view);
		const parked = tick(view, 700);
		expect(parked.phase).toBe('waiting');
		expect(parked.phaseStartedAt).toBe(700);
	});

	it('fires its job by itself exactly once', () => {
		const waiting = tick(createViewer('car', 0, false), 700);
		expect(tick(waiting, 3299)).toBe(waiting);
		const fired = tick(waiting, 3300);
		expect(fired.phase).toBe('acting');
		expect(fired.jobStartedAt).toBe(3300);
		expect(fired.autoFired).toBe(true);

		const rested = tick(fired, 6300);
		expect(rested.phase).toBe('waiting');
		expect(rested.jobStartedAt).toBeNull();
		expect(tick(rested, 16_300)).toBe(rested);
	});

	it('fires on a tap and ignores taps in every other phase', () => {
		const arriving = createViewer('car', 0, false);
		expect(tap(arriving, 300)).toBe(arriving);

		const waiting = tick(arriving, 700);
		const fired = tap(waiting, 900);
		expect(fired.phase).toBe('acting');
		expect(fired.jobStartedAt).toBe(900);
		expect(tap(fired, 1200)).toBe(fired);
	});

	it('waits for a tap under reduced motion', () => {
		const view = createViewer('car', 0, true);
		expect(view.phase).toBe('waiting');
		expect(tick(view, 10_000, 1, true)).toBe(view);

		const fired = tap(view, 100, 1, true);
		expect(fired.phase).toBe('acting');
		expect(tick(fired, 1599, 1, true).phase).toBe('acting');
		expect(tick(fired, 1600, 1, true).phase).toBe('waiting');
	});

	it('scales with the test clock', () => {
		expect(viewerTiming(1)).toEqual({ arriveMs: 700, waitMs: 2600, workMs: 3000 });
		expect(viewerTiming(0.2)).toEqual({ arriveMs: 140, waitMs: 520, workMs: 600 });
	});
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `pnpm vitest run tests/unit/viewer.test.ts`
Expected: FAIL — the module does not exist.

- [ ] **Step 3: Implement `src/lib/game/viewer.ts`**

Follow the interface and transition rules above exactly. No DOM, no imports.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `pnpm vitest run tests/unit/viewer.test.ts`
Expected: PASS, 5 tests.

- [ ] **Step 5: Commit**

```bash
git add src/lib/game/viewer.ts tests/unit/viewer.test.ts
git commit -m "feat: add the garage viewer state machine"
```

---

### Task 2: Expose the job frame

**Files:**
- Modify: `src/lib/render/jobs.ts` (`drawJob`, new `jobFrame`)
- Test: `tests/unit/jobs.test.ts`

**Interfaces:**
- Produces: `jobFrame(vehicle: Vehicle, layout: Layout): { stage: JobStage; layout: Layout; state: AssemblyState }` — `stage` is the existing `jobStage(...)` result, `layout` is the cutscene layout (`gameScale = stage.scale`, `vehicleAnchor = { x: stage.centreX, y: layout.roadY }`, `outline = Math.max(1.6, layout.outline)`), and `state` is `createAssembly(...)` with every slot in `placed`.
- Consumes: the existing `jobStage`, `createAssembly`.

- [ ] **Step 1: Write the failing test**

Add to `tests/unit/jobs.test.ts`:

```ts
it('frames the vehicle fully built at the job position', () => {
	const car = getVehicle('car');
	const layout = computeLayout(
		{ width: 390, height: 844 },
		car,
		pieceBoxes(car),
		{ top: 0, right: 0, bottom: 0, left: 0 },
		34
	);
	const frame = jobFrame(car, layout);
	expect(frame.layout.gameScale).toBe(frame.stage.scale);
	expect(frame.layout.vehicleAnchor.x).toBe(frame.stage.centreX);
	expect(frame.state.placed).toEqual(car.slots.map((slot) => slot.id));
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `pnpm vitest run tests/unit/jobs.test.ts`
Expected: FAIL — `jobFrame` is not exported.

- [ ] **Step 3: Extract and export `jobFrame`, and use it inside `drawJob`**

Move the stage/state/layout construction currently at the top of `drawJob` into `jobFrame`, and have `drawJob` destructure the result. The drawing itself must not change; the existing cutscene tests are the regression net.

- [ ] **Step 4: Run the job tests**

Run: `pnpm vitest run tests/unit/jobs.test.ts`
Expected: PASS, including every pre-existing cutscene test.

- [ ] **Step 5: Commit**

```bash
git add src/lib/render/jobs.ts tests/unit/jobs.test.ts
git commit -m "refactor: share the job stage with the garage viewer"
```

---

### Task 3: Open the viewer from the garage

**Files:**
- Modify: `src/lib/game/viewer.ts` (only if a type import is missing)
- Modify: `src/routes/+page.svelte` (screen type, `openGarage`, `exitViewer`, frame branch, `paintViewer`, gear, test hooks)
- Modify: `e2e/garage.spec.ts`
- Test: `e2e/garage.spec.ts`

**Interfaces:**
- Consumes: `createViewer`, `stepViewer`, `viewerTiming` from Task 1; `jobFrame` from Task 2.
- Produces: `screen` includes `'garage'`; `__vw.garageOpen(id: string)`; `__vw.viewer()` returns `{ vehicleId, phase, phaseStartedAt, jobStartedAt, autoFired } | null`.

- [ ] **Step 1: Rewrite the garage e2e first**

Replace the tap half of `e2e/garage.spec.ts` (keep the persistence half) with:

```ts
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
```

- [ ] **Step 2: Run it to verify it fails**

Run: `pnpm playwright test e2e/garage.spec.ts`
Expected: FAIL — no `viewer` test id; the tap still enters the game.

- [ ] **Step 3: Add the viewer state and screen**

In `+page.svelte`:
- `screen` becomes `'menu' | 'game' | 'settings' | 'garage'`.
- Add `let viewerState: ViewerState | null = $state(null)` at top level, and import the viewer module.
- Declare `let openGarage: (id: string) => void` and `let exitViewer: () => void` alongside the other `onMount` refs (`requestVehicle`, `startVoice`), assigning them inside `onMount`, and call them from the template with `?.`.

`openGarage(id)`:
- `const viewed = getVehicle(id)`
- `viewerState = createViewer(id, nowMs(), reduced)`
- `screen = 'garage'`
- `measure(viewed)` (so the viewport layout is the viewed vehicle's)
- `scene = sceneForBuild(builds)`
- `audio.voice(familyOf(viewed))`, `audio.engine()`
- `lastInteraction = nowMs()`, `needsPaint = true`

`exitViewer()`:
- `viewerState = null`
- `screen = 'menu'`
- `measure(vehicle)` — restore the game's own vehicle so a later Resume is correct
- `needsPaint = true`

Menu wiring: `onpick={(id) => openGarage?.(id)}`.

Viewer markup, after the game block:

```svelte
{#if screen === 'garage' && viewerState}
	<div class="viewer" data-testid="viewer">
		<button class="gear" type="button" aria-label="Menu" data-testid="viewer-back"
			onclick={() => exitViewer?.()}>…same hamburger path as the game gear…</button>
	</div>
{/if}
```

`.viewer` must be `position: fixed; inset: 0; pointer-events: none;` and the button `pointer-events: auto`, so taps on the stage still reach the canvas.

- [ ] **Step 4: Suspend the assembly tick and paint the viewer**

At the top of `frame`, before the existing reducer tick:

```ts
if (screen === 'garage' && viewerState) {
	// Compare phases, not object identity: `viewerState` is a $state proxy, so assigning the
	// same underlying state can still yield a different reference.
	const phase = viewerState.phase;
	viewerState = stepViewer(viewerState, { type: 'tick', now }, timeScale, reduced);
	if (viewerState.phase !== phase) {
		needsPaint = true;
		if (viewerState.phase === 'acting') audio.job(jobOf(getVehicle(viewerState.vehicleId)));
	}
	const timings = viewerTiming(timeScale);
	if (
		shouldPaint({
			reduced,
			hidden: document.hidden,
			dirty: needsPaint,
			animating: viewerState.phase !== 'waiting',
			active: true
		})
	) {
		paintViewer(now, timings);
		needsPaint = false;
		frames++;
	}
	raf = requestAnimationFrame(frame);
	return;
}
```

`paintViewer(now, timings)`:
- `prepareCanvas(element, viewport(), devicePixelRatioFor(window), layout)`; `drawFarLayer(ctx, layout, 0, scene, reduced ? undefined : motionAt(now, layout.worldWidth, layout.roadY))`; `drawRoad(ctx, layout, 0)`.
- `arriving`: `const frame = jobFrame(viewed, layout)`; `const half = (viewed.width * frame.stage.scale) / 2`; `const from = -(frame.stage.centreX + half)`; `const t = clamp01((now - viewerState.phaseStartedAt) / timings.arriveMs)`; `const offset = from * (1 - easeOutCubic(t))`. Scroll the far layer by `-offset * 0.35` (pass it to `drawFarLayer` instead of 0). Draw `drawContactShadow(ctx, viewed, frame.layout, offset)`, then `drawVehicle(ctx, viewed, frame.state, frame.layout, offset, 1, 0, 1, driveDistance(offset - from, frame.stage.scale, reduced), now - viewerState.phaseStartedAt)`.
- `waiting`: `drawJob(ctx, viewed, jobOf(viewed), layout, 0, reduced, true, (Math.sin(now / 140) + 1) / 2, reduced ? 1 : clamp01((now - viewerState.phaseStartedAt) / 150))`.
- `acting`: `drawJob(ctx, viewed, jobOf(viewed), layout, clamp01((now - viewerState.jobStartedAt!) / timings.workMs), reduced)`.

- [ ] **Step 5: Add the test hook**

Inside the `if (testMode)` block: `garageOpen: (id: string) => openGarage?.(id)`, and `viewer: () => viewerState && { ...viewerState }`.

- [ ] **Step 6: Run the garage e2e and the checks**

Run: `pnpm playwright test e2e/garage.spec.ts && pnpm check && pnpm test`
Expected: PASS. If the e2e picks a different vehicle for the frozen check, the assertion is on the phase and `placed` only, so it holds.

- [ ] **Step 7: Commit**

```bash
git add src/routes/+page.svelte e2e/garage.spec.ts
git commit -m "feat: open a parked vehicle in a garage viewer"
```

---

### Task 4: Tap to act, Play to build

**Files:**
- Modify: `src/routes/+page.svelte` (viewer tap handler, `fireViewer`, Play button, hooks)
- Test: `e2e/garage-viewer.spec.ts` (new)

**Interfaces:**
- Consumes: `stepViewer`, `viewerState`, `screen === 'garage'`.
- Produces: `__vw.viewerTap()`; a Play button with `data-testid="viewer-play"` and `aria-label="Build it again"`.

- [ ] **Step 1: Write the failing e2e**

Create `e2e/garage-viewer.spec.ts`:

```ts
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
	expect(fired.autoFired).toBe(false);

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
	expect(fired.autoFired).toBe(true);
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `pnpm playwright test e2e/garage-viewer.spec.ts`
Expected: FAIL — no Play button, clicks do nothing, reduced motion auto-fires.

- [ ] **Step 3: Implement the tap**

- `fireViewer(now)` inside `onMount`: `if (!viewerState || viewerState.phase !== 'waiting') return;` then `viewerState = stepViewer(viewerState, { type: 'tap', now }, timeScale, reduced); audio.job(jobOf(getVehicle(viewerState.vehicleId))); needsPaint = true;`. Guard on the phase, not on object identity (see the `$state` proxy note in Task 3).
- A canvas `pointerdown` listener, `onViewerTap`: `if (screen !== 'garage' || !viewerState) return; if (!event.isPrimary || event.button !== 0) return; fireViewer(nowMs());` — add it and remove it in teardown beside the other pointer listeners.
- Guard `onJobTap` with `if (screen !== 'game') return;` so a game job cannot fire behind the viewer.
- Test hook `viewerTap: () => fireViewer(nowMs())`.

- [ ] **Step 4: Add the Play button**

In the viewer block, a circular button bottom-right, at least 64 px, with a Play triangle, `data-testid="viewer-play"`, `aria-label="Build it again"`, and:

```ts
onclick={() => {
	const id = viewerState?.vehicleId;
	if (!id) return;
	viewerState = null;
	play(id);
}}
```

`play(id)` already calls `requestVehicle`, which resets and measures the game vehicle.

- [ ] **Step 5: Run the tests**

Run: `pnpm playwright test e2e/garage-viewer.spec.ts e2e/garage.spec.ts && pnpm check && pnpm test`
Expected: PASS.

- [ ] **Step 6: Look at it**

With the dev server running, build a vehicle, open it from the garage, and confirm: the drive-in, the ring, a tap firing the job, the job replaying on a second tap, and Play starting a build. Do the same for a fused-prop job (`roll`) and under reduced motion.

- [ ] **Step 7: Commit**

```bash
git add src/routes/+page.svelte e2e/garage-viewer.spec.ts
git commit -m "feat: tap the watched job and build it again"
```

---

### Task 5: Finish

**Files:**
- Modify: `docs/superpowers/specs/2026-11-30-garage-viewer-design.md` (status → done, As-built)
- Modify: `README.md` (one line on the garage viewer)

- [ ] **Step 1:** `pnpm check && pnpm test && pnpm test:e2e && pnpm build`
- [ ] **Step 2:** Manual pass on a phone-sized viewport: open the viewer, tap twice, leave with the gear, resume the game and confirm it is the game's own vehicle at the right size.
- [ ] **Step 3:** Deploy with `vercel --prod --yes`; live-check that a garage tap opens the viewer and Play starts the build.
- [ ] **Step 4:** Commit `chore: finish the garage viewer`.
