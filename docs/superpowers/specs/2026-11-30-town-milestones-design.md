# Town Milestones — design

**Date:** 2026-11-30
**Status:** done (2026-11-30)

## Intent

The game has no cumulative shape: `builds` is a session counter, the backdrop cycles, and nothing a
child does survives the tab closing beyond nine garage thumbnails. This change gives play a
remembered consequence — the town backdrop grows by one building every five builds, and the count
persists. At a milestone the town takes over the screen so the child sees the new building arrive.

## Goals

- The town's skyline is a record of how much the child has built, across sessions.
- Every fifth build is visibly different: the town appears, the new building rises, a bigger
  celebration plays.
- The existing loop, timing, difficulty and garage are untouched.
- No new art assets, no new screen, no reading.

## Non-goals

- A sticker album or per-vehicle collection.
- A browsable town screen.
- New vehicles, jobs or props.
- Changing the scene rotation for ordinary builds.

## Approaches considered

1. **The town takes over at the milestone.** The scene switches to `town` when the last piece
   lands; the newest building rises out of the road; the drive-off and job play in the grown town.
   Chosen: unmissable, stays inside the loop, no new screen.
2. **Silent growth.** Add the building for whenever the town next appears. Almost free, but the
   child never sees the cause.
3. **A town postcard between vehicles.** A short full-screen town view after the milestone. Always
   visible, but it interrupts the loop and needs a way out.

## Decisions

- **Every build counts**, including rebuilding the same vehicle. The reward tracks the behaviour a
  toddler actually repeats, not novelty.
- **Persist the total** as `prefs.builds` (`vw:builds`), sanitised to a non-negative integer and
  hydrated with the other preferences. `sceneForBuild(builds)` now uses the cumulative count, so
  the rotation also continues across sessions.
- **Buildings:** `townBlocks(builds) = 4 + min(8, floor(builds / 5))`, so four at the start and
  twelve once forty builds are done. Spacing is `worldWidth / blocks`, so the skyline always fits.
- **Milestone:** `builds > 0 && builds % 5 === 0`. At a milestone `completeBuild` sets the scene to
  `town`, spawns a larger burst plus a second burst at the new building's base, plays a short
  ascending fanfare, and starts a ~700 ms rise for the newest building.
- **Past twelve buildings**, milestones keep the bigger celebration and put a flag on a roof
  instead of adding a building (at most one per building).
- **Reduced motion** still switches to the town and still plays the fanfare, but the building is
  drawn at full height and the extra confetti is skipped.
- **The garage viewer** draws the same grown town (no rise), so the record is consistent everywhere
  a backdrop appears.
- The scene stays `town` for the milestone vehicle's remaining ready/drive/job phases; `handOff`
  restores the normal rotation.

## Testing

- Pure: `townBlocks`, `isMilestone`, `townLayout(blocks, width, roadY)` (count, bounds, ordering,
  determinism), plus the flag count.
- Scene: drawing more blocks draws more building rectangles; a rise at progress 0.5 draws the
  newest building at half height.
- Preferences: `builds` round-trips and rejects negatives/floats.
- e2e: seed `vw:builds = 4`, complete one build, assert `data-scene === 'town'`, the town hook
  reports `{ builds: 5, blocks: 5, milestone: true }`, and the count survives a reload. A
  non-milestone build does not switch the scene. Reduced motion reaches the town without a rise.
- Test hook: `__vw.town()` returns `{ builds, blocks, flags, milestone, rising, rises }`.

## As built

- `prefs.builds` is a JSON number in `vw:builds`, sanitised on read and write to a non-negative
  integer. The scene rotation follows it at load and at every hand-off.
- The town draws `4 + min(8, floor(builds / 5))` buildings from `townLayout`, deterministic and
  shared by the page's confetti position and the renderer. At twelve buildings the skyline is full.
- A milestone (`builds > 0 && builds % 5 === 0`) switches the scene to `town` at completion,
  plays a four-note fanfare, spawns a second burst at the new building's base and starts a 700 ms
  rise clipped to the part above the road. The town holds through the ready, drive and job phases
  and the rotation returns at the next arrival.
- Past the skyline's capacity the milestone keeps the fanfare and puts a pennant on a roof
  instead: `townFlags = min(12, max(0, floor(builds / 5) - 8))`, so the first flag appears at the
  45th build, where the milestone takeover makes the town visible even though the rotation would
  show countryside.
- Reduced motion still switches to the town and plays the fanfare, with the building at full
  height and no second burst or rise.
- The garage viewer draws the grown town with no rise.
- The `rising` flag in `__vw.town()` reports "the rise is animating now", not "a rise started", so
  it matches the drawn frame.

Known edge, deferred: opening the garage during the milestone beat recomputes the scene from the
rotation, so resuming does not hold the town for the rest of that beat.

## Left to the builder

- The rise curve and duration, the fanfare notes, the building palette and width jitter, confetti
  counts, and where the flag sits on a roof.
