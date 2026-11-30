# Air Ambulance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the `air-ambulance`, the first flying vehicle: it lifts off instead of driving away, descends on arrival, and performs a new centred `airlift` job that winches a stretcher up from the road.

**Architecture:** The vehicle is a normal nine-piece catalogue entry plus a `flight` flag. A small pure `flight` module supplies the lift curve; the painter applies it in the driving and arriving branches, and the audio bus plays a rotor thrum. The `airlift` job kind reuses the job stage with a centred composition and draws its rope and stretcher after the vehicle.

**Tech Stack:** SvelteKit 3, Svelte 5, TypeScript, Canvas 2D, Vitest, Playwright, `scripts/vehicle-convert.mjs`, `scripts/review-sheet.mjs`.

**Spec:** `docs/superpowers/specs/2026-11-30-air-ambulance-design.md`

## Global Constraints

- Every vehicle keeps exactly nine slots; the ramp stays 4 → 6 → 8 → 9; the special is the cue and is in the level-0 four.
- Only `air-ambulance` gains `flight`; no other vehicle's behaviour changes.
- Phase durations, the job wait/tap rules and the layout maths are unchanged.
- Reduced motion has no lift and no sway; the winch still plays.
- No new image or SVG assets; all art is Canvas paths.
- `pnpm check`, `pnpm test` and `pnpm test:e2e` stay green at every commit.
- Test hooks live only inside `if (testMode)`.

## Review Focus

1. **The four-piece start reads as a helicopter.** The review sheet at level 0 must show a hull, skids and a rotor; a missing rotor is a fail even if every test is green.
2. **The lift cannot move the vehicle off its anchors or affect other vehicles.** The contact shadow, slot anchors and phase timings are unchanged; only `flight` vehicles lift.
3. **The airlift's centred staging cannot regress the other jobs.** `jobStage`'s 27/78 geometry and every existing bounds test stay intact; the airlift is the only centred kind and stays inside the world in portrait and landscape.
4. **The stretcher is visible at the belly.** It draws after the hull, and the invite ring sits on the stretcher while waiting.
5. **Reduced motion keeps the reward without the motion.** Arrival and departure are at ground level, the hover is still, and the winch plays.

---

### Task 1: The air ambulance vehicle

**Files:**
- Create: `src/lib/render/realAirAmbulance.ts`
- Create: `specs/air-ambulance.json`
- Modify: `src/lib/game/fleet.ts` (skeletal entry, before conversion)
- Regenerate: `src/lib/game/parts.ts`, `src/lib/game/vehicles.ts` or `fleet.ts`, `src/lib/render/realVehicles.ts`, `src/lib/render/levelArt.ts`
- Test: `tests/unit/catalogue.test.ts`, `tests/unit/real-masks.test.ts`, `tests/unit/art.test.ts`

**Interfaces:**
- Produces: vehicle `air-ambulance`, part ids `realAirAmbulance*`, art module exporting `drawRealAirAmbulance(ctx, x, y, scale)` and `drawRealAirAmbulanceLevel(ctx, x, y, scale, level)`.
- Consumes: the existing art kit (`src/lib/render/realKit.ts`), the converter contract.

**The art brief** (the author may adjust, but the silhouette must hold):

- Art box `760 × 380`, ground line at `y = 330`, front facing left.
- **Hull:** a rounded fuselage from about `x 70–470`, `y 190–325`, with a tail boom tapering to `x 720` at `y 215–250` and a vertical tail fin. The mast from the roof to the rotor hub is part of the hull.
- **Main rotor:** a hub around `(300, 150)` with a wide motion-blur disc from `x 30–600` at `y 105–125`; two faint blade streaks in the disc so it reads as spinning. The rotor is the naming cue.
- **Skids:** a long tube at `y ≈ 330` from `x 120–430` with two struts; split into a front half and a rear half at `x ≈ 285`, each with its strut, so the four-piece start stands on the ground.
- **Canopy:** the front glass, about `x 95–190`, `y 205–255`.
- **Side door:** about `x 250–330`, `y 200–290`, carrying the red cross.
- **Rescue winch:** a belly arm with a pulley under the fuselage centre, around `x 330–380`, `y 295–325`.
- **Tail rotor:** a small disc at the tail around `(720, 200)`, radius ≈ 38.
- **Searchlight:** a lamp in the nose around `(80, 250)`.
- Livery: white shell, red waist stripe and cross, dark glass, grey rotor, yellow searchlight, near-black skids. Finish at the same picture-book level as the ambulance (shading, glints, panel lines).

- [ ] **Step 1: Add the skeletal entry to `fleet.ts`**

The converter only rewrites an existing entry. Add a minimal `{ id: 'air-ambulance', name: 'Air ambulance', width: 700, height: 330, groundY: 330, palette: pal('#F7F9FC', '#E63946'), chassisPath: '<literal path for a helicopter silhouette>', realistic: true, slots: [] }` at the end of the fleet array; `tsc` accepts the empty slot list.

- [ ] **Step 2: Write the art module**

`src/lib/render/realAirAmbulance.ts`, using only `realKit` primitives and the same structure as `realAmbulance.ts` (named shape constants, then a level-5 draw, then the plain draw that calls it). Export both functions the converter expects.

- [ ] **Step 3: Write the nine-mask spec**

`specs/air-ambulance.json` with `artWidth: 760`, `artHeight: 380`, and parts:

| Part | Kind | Cue | Approx. bounds |
|---|---|---|---|
| `realAirAmbulanceHull` | body | — | the whole silhouette |
| `realAirAmbulanceSkidFront` | locomotion | — | front skid + strut |
| `realAirAmbulanceSkidRear` | locomotion | — | rear skid + strut |
| `realAirAmbulanceRotor` | detail | **yes** | the disc + hub |
| `realAirAmbulanceCanopy` | face | — | front glass |
| `realAirAmbulanceDoor` | detail | — | side door |
| `realAirAmbulanceWinch` | detail | — | belly arm |
| `realAirAmbulanceTailRotor` | detail | — | tail disc |
| `realAirAmbulanceSearchlight` | lamp | — | nose lamp |

The hull mask is the silhouette **minus** the other eight regions; a duplicate subpath cancels under evenodd, so each hole appears exactly once. Slots: body at `z 0`, skids at `z 4` (like wheels), rotor at `z 2` with `cue: true`, canopy/door at `z 1`, winch at `z 3`, tail rotor at `z 2`, searchlight at `z 3`. The vehicle block carries `flight: true` (Task 2 is what consumes it).

- [ ] **Step 4: Register it**

Run: `node scripts/vehicle-convert.mjs specs/air-ambulance.json --upsert`

- [ ] **Step 5: Look at it**

Start the dev server on `127.0.0.1:5182` and run:
`node scripts/review-sheet.mjs air-ambulance --out specs/air-ambulance-levels.png`
Read the image. Level 0 must show a hull, two skids and the rotor; every level must have a visible gap where the missing piece goes; no pane may be blank or doubled. Iterate the art/spec until it holds.

- [ ] **Step 6: Run the tests**

Add to `tests/unit/catalogue.test.ts`:

```ts
const air = getVehicle('air-ambulance');
expect(air.slots).toHaveLength(9);
expect(vehicleAtLevel(air, 0).slots.some((slot) => slot.cue)).toBe(true);
expect(air.slots.find((slot) => slot.cue)?.part).toBe('realAirAmbulanceRotor');
```

Then run: `pnpm vitest run tests/unit/catalogue.test.ts tests/unit/real-masks.test.ts tests/unit/art.test.ts && pnpm check && pnpm test`
Expected: PASS. The catalogue test proves nine slots and the rotor in the four-piece start; the mask test proves every mask is inside the art box.

- [ ] **Step 7: Commit**

```bash
git add src/lib/render/realAirAmbulance.ts specs/air-ambulance.json specs/air-ambulance-levels.png src/lib/game src/lib/render
git commit -m "feat: add the air ambulance"
```

---

### Task 2: Flight

**Files:**
- Create: `src/lib/render/flight.ts`
- Modify: `src/lib/game/vehicles.ts` (`Vehicle.flight?`)
- Modify: `scripts/vehicle-convert.mjs` (emit `flight: true` from the spec)
- Modify: `src/lib/game/audio.ts` (`rotor()`)
- Modify: `src/routes/+page.svelte` (driving lift, arriving descent, rotor sound, reduced motion)
- Regenerate: the vehicle entry (re-run the converter)
- Test: `tests/unit/flight.test.ts`, `tests/unit/audio.test.ts`, `tests/unit/catalogue.test.ts`

**Interfaces:**
- Produces: `FLIGHT_HEIGHT` and `liftFor(phase: 'driving' | 'arriving', t: number): number`; `AudioBus.rotor(): void`; `Vehicle.flight?: boolean`.
- Consumes: the `air-ambulance` from Task 1.

- [ ] **Step 1: Write the failing flight test**

```ts
import { describe, expect, it } from 'vitest';
import { FLIGHT_HEIGHT, liftFor } from '#lib/render/flight';

it('lifts off on the drive and lands on the arrival', () => {
	expect(liftFor('driving', 0)).toBe(0);
	expect(liftFor('driving', 0.35)).toBe(FLIGHT_HEIGHT);
	expect(liftFor('driving', 1)).toBe(FLIGHT_HEIGHT);
	expect(liftFor('arriving', 0)).toBe(FLIGHT_HEIGHT);
	expect(liftFor('arriving', 0.7)).toBe(0);
	expect(liftFor('arriving', 1)).toBe(0);
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `pnpm vitest run tests/unit/flight.test.ts`
Expected: FAIL — the module does not exist.

- [ ] **Step 3: Implement `flight.ts`**

`FLIGHT_HEIGHT = 90`; driving `easeOutCubic(clamp01(t / 0.35)) * FLIGHT_HEIGHT`; arriving `(1 - easeOutCubic(clamp01(t / 0.7))) * FLIGHT_HEIGHT`.

- [ ] **Step 4: Emit the flag and read it**

- Add `flight?: boolean` to `Vehicle`.
- In `vehicle-convert.mjs`, after `groundY`, emit `\n\t\tflight: true,` when `spec.vehicle.flight` is true.
- Re-run `node scripts/vehicle-convert.mjs specs/air-ambulance.json --upsert` and confirm the entry has `flight: true`.
- Add to `tests/unit/catalogue.test.ts`:
  `expect(getVehicle('air-ambulance').flight).toBe(true);`
  `expect(getVehicle('car').flight).toBeUndefined();`

- [ ] **Step 5: Apply the lift and the rotor sound**

In `+page.svelte`:

```ts
// driving
const lift = vehicle.flight && !reduced ? liftFor('driving', drivingT) : 0;
drawVehicle(ctx, vehicle, state, layout, driveOffset, 1, lift, 1,
	driveDistance(driveOffset, layout.gameScale, reduced), now - state.phaseStartedAt);

// arriving
const liftIn = vehicle.flight && !reduced ? liftFor('arriving', arrivedT) : 0;
ctx.save();
ctx.translate(offset, -liftIn);
drawChassisGhosts(ctx, vehicle, state, layout, now);
ctx.restore();

// phase change into driving
if (vehicle.flight) audio.rotor();
else audio.engine();
```

- [ ] **Step 6: Implement `rotor()`**

Two low sawtooth pulses (`TONES.rotorA`, `rotorB`) about 110 ms apart with a short low-pass noise whiff, following `engine()`'s style. Add a unit test asserting the two tones are low and distinct, and that `bus.rotor()` does not throw without a context.

- [ ] **Step 7: Run the tests and look at it**

Run: `pnpm vitest run tests/unit/flight.test.ts tests/unit/audio.test.ts tests/unit/catalogue.test.ts && pnpm check && pnpm test`

Then with the dev server: `?test=1&vehicle=air-ambulance`, complete the build, and confirm the lift-off (it rises as it exits) and the rotor sound. Under `prefers-reduced-motion`, it exits at ground level.

- [ ] **Step 8: Commit**

```bash
git add src/lib/render/flight.ts src/lib/game/vehicles.ts scripts/vehicle-convert.mjs src/lib/game/audio.ts src/routes/+page.svelte tests/unit
git commit -m "feat: let the air ambulance fly"
```

---

### Task 3: The airlift job

**Files:**
- Modify: `src/lib/game/jobs.ts` (`JobKind`, `JOB_KINDS`, `JOB_OVERRIDES`)
- Modify: `src/lib/game/audio.ts` (`JOB_SOUNDS.airlift`)
- Modify: `src/lib/render/jobs.ts` (`jobStage`/`jobFrame` optional centre, airlift drawing)
- Modify: `tests/unit/jobs.test.ts` (the waiting-pose exemption + an airlift assertion)
- Test: `tests/unit/jobs.test.ts`, `e2e/town.spec.ts`? no — new `e2e/air-ambulance.spec.ts`

**Interfaces:**
- Produces: `JobKind` member `'airlift'`; `jobStage(vehicle, layout, centreX = layout.worldWidth * 0.27)`; `jobFrame(vehicle, layout, centreX?)`; `JOB_SOUNDS.airlift`.
- Consumes: the `air-ambulance` and `flight` from Tasks 1–2.

- [ ] **Step 1: Write the failing tests**

- `tests/unit/jobs.test.ts`: assert `jobOf(getVehicle('air-ambulance'))` is `'airlift'`, and that the airlift's vehicle stays inside the world when centred: `centreX - half >= 0` and `centreX + half <= worldWidth` for portrait and landscape.
- `e2e/air-ambulance.spec.ts`:

```ts
test('the air ambulance performs the airlift and then hands off', async ({ page }) => {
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
```

- [ ] **Step 2: Run them to verify they fail**

Run: `pnpm vitest run tests/unit/jobs.test.ts` and `pnpm playwright test e2e/air-ambulance.spec.ts`
Expected: FAIL — `airlift` is not a job kind, and the job falls back to `rescue`.

- [ ] **Step 3: Add the kind, the sound and the override**

- `JobKind` gains `'airlift'`; add it to `JOB_KINDS`.
- `JOB_OVERRIDES['air-ambulance'] = 'airlift'`.
- `JOB_SOUNDS.airlift`: a low rotor thrum (a 70 Hz sawtooth, 0.5 s) plus a short high-pass noise whiff, and a rising winch tone late in the beat.

- [ ] **Step 4: Centre the stage for this job only**

- `jobStage(vehicle, layout, centreX = layout.worldWidth * 0.27)` uses the given centre for `centreX`, `right` and `origin`.
- `jobFrame(vehicle, layout, centreX?)` forwards it.
- Every existing caller is unchanged.

- [ ] **Step 5: Draw the airlift**

In `drawJob`, for `job === 'airlift'`:
- `const centreX = layout.worldWidth * 0.5;` and `jobFrame(vehicle, layout, centreX)`.
- Draw the contact shadow at `centreX`; the invite ring (waiting) at `centreX`, `ground - size`.
- Draw the vehicle with `lift = HOVER_LIFT` (≈ `size * 2.2`) and **no lean**; reduced motion skips the sway.
- Draw the rope and the stretcher **after** the vehicle: a thin line from the winch pulley to the stretcher's top, and a rounded stretcher with two straps and a red cross. During the act, the rope and stretcher rise from the road to just below the belly.
- `drawProp` gets an `airlift` case that returns early (the stretcher is drawn after the vehicle).

- [ ] **Step 6: Update the waiting-pose test**

Add `airlift` to the exempt set in the "rests a prop at the work site" test (its prop is at the centre, not `propX`) and assert there is a stretcher-shaped mark near the world's centre while waiting.

- [ ] **Step 7: Run the tests and look at it**

Run: `pnpm vitest run tests/unit/jobs.test.ts tests/unit/audio.test.ts && pnpm playwright test e2e/air-ambulance.spec.ts && pnpm check && pnpm test`

Then screenshot the job waiting and mid-winch in portrait and landscape; the stretcher must be visible in front of the hull at the belly, and the ring on the stretcher.

- [ ] **Step 8: Commit**

```bash
git add src/lib/game/jobs.ts src/lib/game/audio.ts src/lib/render/jobs.ts tests/unit/jobs.test.ts e2e/air-ambulance.spec.ts
git commit -m "feat: the airlift beat"
```

---

### Task 4: Finish

**Files:**
- Modify: `docs/superpowers/specs/2026-11-30-air-ambulance-design.md` (status → done, As-built)
- Modify: `docs/superpowers/specs/2026-11-29-nine-piece-recipe.md` (the air ambulance's substitutions)
- Modify: `README.md` (one line: the fleet flies once)

- [ ] **Step 1:** `pnpm check && pnpm test && pnpm test:e2e && pnpm build`
- [ ] **Step 2:** Visual pass: the review sheet at 0–3, a mid-lift drive-off, the airlift waiting and mid-winch, portrait and landscape, and reduced motion. Confirm the four-piece start reads as a helicopter.
- [ ] **Step 3:** Deploy with `vercel --prod --yes` after the final review; live-check the air ambulance's build, lift and job.
- [ ] **Step 4:** Commit `chore: finish the air ambulance`.
