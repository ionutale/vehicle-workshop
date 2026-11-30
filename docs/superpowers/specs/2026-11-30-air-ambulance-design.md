# Air Ambulance — design

**Date:** 2026-11-30
**Status:** approved

## Intent

The catalogue has eight emergency vehicles, all of which sit on the road and drive off with their
wheels spinning. The air ambulance is the first vehicle that flies: it lifts off instead of
driving away, descends instead of sliding in, and does its job from a hover, winching a stretcher
up from the road. It is the most visible new thing the game can add for a child who loves
sirens, and it gives the `airlift` beat nowhere else can.

The police motorcycle is deliberately **not** part of this project; it follows as its own
content slice once the flying class exists.

## Goals

- One new vehicle, `air-ambulance`, in the emergency family, with the uniform nine-piece kit.
- It lifts off on the drive-off and lands on arrival, at the same phase timings as every other
  vehicle.
- Its job is a new `airlift`: the helicopter hovers, a winch line lowers a stretcher, and the
  stretcher rises.
- The kit's four-piece start already reads as a helicopter.
- No failure state, no reading, no new image or SVG assets; all art is Canvas paths.

## Non-goals

- The police motorcycle, a second flying vehicle, or a helicopter for any other job.
- Passenger or pilot figures.
- A new scene, a landing pad, or a rooftop.
- Changing the phase durations or the job wait/tap rules.

## Approaches considered

1. **Hover and winch.** Lift-off, descent, hover over a stretcher, winch it up. Chosen: it is the
   behaviour the child will remember, and it makes the new job kind worth adding.
2. **Landing-only air ambulance.** Fly in and out, but land to perform the existing `rescue`
   beat. Much smaller (no hover, no new job), but it is a helicopter that behaves like a van for
   the part the child watches longest.
3. **Rotorcraft on the road.** Skids scrape along, rotors static. Cheapest and worst; rejected.

## The kit

The uniform kit is preserved by substitution, recorded in the recipe doc:

| # | Kit piece | Air ambulance piece | Level |
|---|---|---|---|
| 1 | Body | Hull (fuselage + tail boom + belly) | 0 |
| 2 | Front wheel | Front skid | 0 |
| 3 | Rear wheel | Rear skid | 0 |
| 4 | **Special ★** | **Main rotor** | 0 |
| 5 | Windscreen | Canopy | 1 |
| 6 | Door | Side door (red cross) | 1 |
| 7 | Front bumper | Rescue winch | 2 |
| 8 | Rear bumper | Tail rotor | 2 |
| 9 | Front lights | Searchlight | 3 |

The main rotor is the special because it is the part that names the machine; the red cross rides
on the side door, so the medical identity arrives at six pieces. The two locomotion pieces are
the skids, which is what the helicopter stands on; they never spin because the renderer only
spins parts whose id contains `Wheel`.

Art: a side view facing left, in the flat paper-cut-out style, white and red like the ambulance,
with a wide grey rotor disc drawn as motion blur (no runtime rotor animation), a tail boom and
tail rotor, dark skids, a yellow searchlight, and a picture-book level-5 finish.

## Flight

The vehicle gains `flight?: boolean` (default false), written by the converter from
`spec.vehicle.flight`. The page's painter reads it:

- **Driving:** the lift rises with the horizontal drive (`easeOutCubic` over the first third),
  reaching `FLIGHT_HEIGHT` while the vehicle exits right; the contact shadow stays on the road.
- **Arriving:** the vehicle enters at altitude and descends to the road by the end of the
  arrival; the chassis ghosts and the shelf fade are unchanged.
- **Ready / assembling:** no change; the helicopter stands on its skids.
- **Working:** the `airlift` renderer owns the hover.

`audio.rotor()` replaces `audio.engine()` when the vehicle flies: a low two-beat thrum instead
of the engine ramp.

## The airlift job

`JobKind` gains `airlift`; `jobOf` maps `air-ambulance` to it; `JOB_SOUNDS` gains a rotor thrum
and a winch whine.

- **Waiting:** the helicopter hovers above the road at the job's centre; a stretcher rests on the
  road directly beneath it; the invite ring pulses around the stretcher (the ring belongs on the
  thing to be picked up, as with the fused props).
- **Acting:** the winch line lowers to the stretcher, hooks, and draws it up to the belly; the
  helicopter does not lean.
- **The prop** is a rounded stretcher with two straps and a small red cross, drawn in the same
  outline language as the other props.
- **Bounds:** the helicopter and stretcher stay inside the portrait and landscape job stage; the
  existing bounds test covers every kind.

## Testing

- Unit: the catalogue reports exactly nine slots for `air-ambulance`; every mask is inside the
  art box; the job kind is `airlift`; the rotor part is the cue; the mask bounds of the rotor and
  skids are non-trivial.
- Unit: `JOB_SOUNDS.airlift` exists; `airlift` draws within bounds in both orientations.
- e2e: `?vehicle=air-ambulance`, complete, the job kind is `airlift`, the tap fires it, and the
  next vehicle arrives.
- Visual: the review sheet at levels 0–3 (the four-piece start must read as a helicopter), a
  drive-off screenshot mid-lift, and the airlift mid-winch in portrait and landscape.

## Left to the builder

- Exact art coordinates, palette shades and the rotor's blur treatment.
- `FLIGHT_HEIGHT`, the hover height, the sway curve, and the winch timing inside the job.
- The rotor and winch sounds' notes.
- Whether the garage viewer's drive-in lifts, or stays grounded.
