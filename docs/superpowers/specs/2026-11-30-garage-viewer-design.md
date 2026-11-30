# Garage Viewer — design

**Date:** 2026-11-30
**Status:** done (2026-11-30)

## Intent

The garage currently shows the nine most recent builds as thumbnails, and tapping one starts a
fresh build of that vehicle. So the collection is a shortcut, not a place: there is no way to
look at something the child made. This change makes the garage a shelf you can visit — tap a
parked vehicle and it drives in and does its job, full screen, with the option to build it again
from there.

## Goals

- Tapping a parked vehicle opens a full-screen viewer, not the assembly.
- The viewer plays the vehicle's own job beat: drive in, park, invite, act.
- The child can watch it again as often as they like, and rebuild it from the viewer.
- No failure state, no reading, no new art, no new dependencies.

## Non-goals

- Paging or swiping between parked vehicles (a later slice; arrows and swipe are their own
  interaction).
- Rebuilding the persistence, the nine-vehicle cap, or the ordering.
- Changing the drive-off/job beat inside the game loop.
- New job kinds or props.

## Approaches considered

1. **Inline preview inside the menu panel.** Cheapest, but the panel already holds nine
   thumbnails, the install hint and the settings; and the job only reads at full size.
2. **Full-screen viewer as a third screen.** Reuses the scene, road and `drawJob`; gives the job
   room; matches the game's whole-scene tap. Chosen.
3. **No viewer; make the existing rebuild shortcut reveal more.** Keeps one tap, but never lets
   the child look at what they built, which is the point of the change.

For the tap semantics, the alternatives were: rebuild immediately (today's behaviour), watch
then build (chosen), or watch only (museum). Watch-then-build keeps rebuilding one tap away
inside the viewer and puts the reward first.

## The viewer

```
┌────────────────────────────────┐
│ ☰                              │
│           [vehicle]            │
│            ╭ ✓ ╮   ← ring      │
│  ═══════════════════════════   │
│                        ( ▶ )   │
└────────────────────────────────┘
```

- **Drive in:** the vehicle enters from the left over ~700 ms with the engine sound.
- **Wait:** it parks; a ring pulses around the prop, or the vehicle for fused props, exactly as
  in the game.
- **Act:** a tap (anywhere on the stage) or the first automatic wait expiry fires the job — the
  same prop animation, lean and sound as the game.
- **Rest:** after the job the scene settles, then returns to the waiting pose.
- **Then it waits for a tap.** The automatic fire happens at most once per visit; after that the
  invitation never fires itself, so the viewer does not become a screensaver. A child who never
  taps still sees one job.
- **Play (bottom right):** starts a fresh build of the viewed vehicle and enters the game.
- **Gear (bottom left):** returns to the menu.

## Decisions

- **A new pure module, `src/lib/game/viewer.ts`, not the assembly reducer.** The build must not
  advance behind the viewer, and the viewer's loop (arriving → waiting → acting → resting →
  waiting) is not the assembly lifecycle. The page suspends the assembly tick while the viewer
  is open.
- **Full screen**, because the job needs the size and the menu panel is full.
- **Reduced motion:** no drive-in animation, no ring, no automatic fire; the vehicle is parked
  with its prop at rest, and a tap plays the job once with no lean, returning to the parked
  pose. (The game's reduced path also runs the job, shortened; this matches it.)
- **The viewer shows the full catalogue vehicle**, the same one the thumbnail draws, not the
  level-trimmed view.
- **The cap and order stay** — nine newest, newest last, rebuilt vehicles move to the end.

## Test hooks and tests

- `__vw.viewer()` returns `{ vehicleId, phase, phaseStartedAt, jobStartedAt, autoFired }`.
- `__vw.garageOpen(id)` opens the viewer directly; `__vw.viewerTap()` fires the job.
- Unit tests pin every transition, the single auto-fire, taps ignored while acting, and the
  reduced-motion path.
- e2e: a built vehicle opens from the menu's garage, the game state does not advance behind the
  viewer, a tap fires the job, and Play enters the game with that vehicle.

## As built

- `screen` gained `'garage'`; the viewer is a full-screen scene with a gear (menu) and a Play
  button, and the wrapper is pointer-transparent so a stage tap reaches the canvas.
- `src/lib/game/viewer.ts` is the pure clock: `arriving` (700 ms scaled) → `waiting` →
  `acting` (3000 ms scaled, half under reduced motion) → `waiting`. Firing never rewrites
  `phaseStartedAt`, so `jobStartedAt - phaseStartedAt` proves whether a tap or the timer fired.
- Any fire — tap or automatic — spends the visit's one automatic invitation (`autoFired`), so
  the ring waits for a tap afterwards and never becomes a screensaver.
- The assembly reducer is genuinely frozen: the frame loop returns to the viewer before the
  game tick, and the game's own job tap is gated on `screen === 'game'`, so a viewer tap cannot
  fire a hidden job.
- Resizing while the viewer is open re-measures the viewed vehicle and skips `realign`;
  leaving the viewer restores the game vehicle and re-anchors the frozen assembly without
  losing a partial build.
- Reduced motion: no drive-in, no automatic fire; the ring is drawn static rather than pulsing.
  This refines the "no ring" line above — hiding it entirely would leave the viewer with no
  invitation at all.
- Rebuilding from the viewer calls the existing `play(id)` path, so the cap, ordering and the
  garage's "newest last" behaviour are unchanged.
- `dig` still has no prop at rest, so its ring marks the empty spot the hole will grow from.

## Left to the builder

- Exact drive-in curve and the rest duration.
- Whether the Play and gear buttons sit inset or over a soft scrim.
- The empty-garage case is unchanged: the row is hidden when nothing has been built.
