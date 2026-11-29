# Job Tap — design

**Date:** 2026-11-29
**Status:** done (2026-11-29)

## Intent

Today the job is a three-second cutscene the child watches: the vehicle pulls up, a prop
reacts, the next vehicle arrives. The child has just built the vehicle and gets no say in
what it does. This change makes the job the payoff: the vehicle waits at the work site,
a ring pulses around the prop, and the child's tap makes it happen.

It is the same idea as the assembly loop — "I did that" — applied to the moment after.

## Goals

- A tap during the job starts it; the vehicle visibly acts and the prop responds.
- No failure and no timer pressure: if the child does not tap, the job plays itself.
- Works with `prefers-reduced-motion` and with the existing test hooks.
- Reuses the 18 existing job vignettes and their sounds; no new art.

## Non-goals

- New vehicles, new job kinds, or new props.
- Scoring, streaks, or a time limit.
- Reworking the assembly or drive-off phases.

## Approach

**State.** `AssemblyState` gains `jobStartedAt: number | null`, set by a new `{ type: 'job' }`
event. `tick` leaves `working` untouched; the page owns the hand-off, as it does now.

**Timing.** On entering `working`, the vehicle waits `waitMs` (≈ 2.6 s scaled). A tap before
that fires the job immediately. If nothing is tapped, the job fires itself at `waitMs`. Once
fired, the animation runs `workMs` (3 s scaled), then the page hands off. So the worst case
is the current behaviour, and the best case gives the child the cause.

**Input.** During `working` only, any primary pointerdown on the canvas fires the job. No
precise target: a two-year-old aims at the picture, not at the prop. A pulsing ring around
the prop is the invitation, and the whole scene is the button. This avoids coupling the
input layer to the job renderer's prop geometry.

**Render.** Before the tap, `drawJob` draws the vehicle parked and the prop resting at
`progress = 0`, with a ring around the prop pulsing (`sin` on the ring's radius and alpha)
and no action. After the tap, progress is
`(now - jobStartedAt) / workMs`, and the existing per-kind prop animation runs as it does
today. In addition the vehicle itself leans toward the prop and settles back — a small
rotation and a one-unit lunge — so the vehicle, not just the prop, is the actor. Per-tool
pivot animation (boom, ladder, brush) is deliberately a later slice: it needs a joint per
tool and a table per vehicle, and the lean already reads as "it did it".

**Sound.** The job sound moves from phase entry to the tap (or the auto-fire), so the sound
lands on the action. The engine sound stays on the drive-off.

**Reduced motion.** The job fires on entry with a static pose, as it does now, and the invite
ring is not shown. No waiting state is shown.

**Counting.** `jobs++` moves from phase entry to the fire, so the counter means "jobs the
child saw happen", not "vehicles that reached the site".

**Test hook.** `__vw.state()` already exposes the phase; add `jobStartedAt` and a
`__vw.job()` helper that fires the job, so e2e can drive the tap without pixel maths.

## Risks

- Input: the canvas already owns pointerdown for drags. The job handler must only act during
  `working`, so it cannot interfere with assembly.
- Existing e2e waits for the next vehicle after `complete()`; the auto-fire keeps that path
  working, but the timeouts must still fit within the scaled `waitMs`.
- A tap anywhere could be hit accidentally while the child celebrates; the wait state starts
  only after the drive-off animation, which is already a natural pause.

## As built

- The waiting prop rests at `progress = 0`; `logs` and `cars` needed a small guard so they are visible at rest.
- A 150 ms entry fade softens the cut into the wait; the acting branch holds `fade = 1` so the tap does not blink the scene.
- The invite ring sits at `propX`, except `roll` and `beep`, whose prop is fused to the vehicle — there it sits on the vehicle.
- `jobLean` is gated by `reduced`, so reduced motion keeps a static pose.
- `dig` has no prop at rest, so its ring marks empty ground; left as the intended "tap to dig" spot.

## Left to the builder

- Exact lean/lunge curves and magnitudes.
- Whether the pulse is scale, alpha, or both.
- The per-tool animation table for the later slice.
