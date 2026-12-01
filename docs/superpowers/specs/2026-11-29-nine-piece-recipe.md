# Nine-piece recipe — every vehicle

Agreed rollout target: **every vehicle gets the same nine-piece kit**, with one
vehicle-specific special. Uniform names matter more than per-vehicle cleverness — a child
learns "front bumper" once and meets it on every vehicle.

## The fixed kit

| # | Piece | Kind | Lands at |
|---|---|---|---|
| 1 | Body | body | level 0 |
| 2 | Front wheel | locomotion | level 0 |
| 3 | Rear wheel | locomotion | level 0 |
| 4 | **Special ★ (the cue)** | varies | level 0 |
| 5 | Windscreen | face | level 1 |
| 6 | Door | detail | level 1 |
| 7 | Front bumper | detail | level 2 |
| 8 | Rear bumper | detail | level 2 |
| 9 | Front lights | detail | level 3 |

The ramp is therefore always **4 → 6 → 8 → 9**.

## Substitutions

A kit piece is replaced, not skipped, when the vehicle has no such feature:

- **Rear door** replaces *Front lights* where the vehicle has one (vans, buses, trucks).
- **Grille / Engine / Chassis / Cabin** replace the weakest kit piece when the vehicle has
  no bumper or no separate lights worth a piece.
- **Back lights** replace *Front lights* on vehicles whose rear lamps are the bigger shape.
- **No glass** (quad bike, milk float, hay baler, mini-dumper, road roller): *Cabin* and
  *Footboards* replace *Windscreen* and *Door*.
- **One track** (digger, bulldozer): the kit has one locomotion piece; level 0 takes a
  fourth piece from the next layer.
- **Three rolling parts** (steam roller): level 0 takes the two largest.
- **Boxy thin features** (race-car splitter, diffuser) are widened into a body-height
  slab so the piece stays draggable; a piece thinner than ~24 px is not allowed.
- **Air ambulance** (the one flying vehicle): front and rear skids replace the wheels, the
  main rotor is the special, the canopy replaces the windscreen, the belly winch replaces the
  front bumper, the tail rotor the rear bumper, and the searchlight the front lights.

## The special, per vehicle

| Vehicle | Special ★ |
|---|---|
| Car | Grille |
| Taxi | Roof sign |
| Limousine | Middle windows |
| Race car | Rear wing |
| Milk float | Milk crates |
| Air ambulance | Main rotor (skids replace the wheels) |
| Quad bike | Cargo rack |
| Van | Van plate |
| Camper | Awning |
| Food truck | Menu board |
| Ice-cream van | Ice-cream cone |
| Mail van | Envelope sign |
| Delivery van | Parcel roundel |
| Armoured van | Roof hatch |
| Pickup | Pickup bed |
| Milk tanker | Milk tank |
| Fuel tanker | Fuel tank |
| Tow truck | Boom |
| Garbage truck | Hopper |
| Flatbed lorry | Flatbed |
| Log truck | Log stack |
| Car transporter | Top deck |
| Monster truck | Roll bar |
| Refrigerated truck | Fridge unit |
| Box truck | Box |
| Curtain-side lorry | Curtain side |
| Livestock truck | Roof vents |
| Water tanker | Water tank |
| Airport fuel bowser | Fuel tank |
| Parcel lorry | Parcel stack |
| Removals van | Sofa |
| Recycling truck | Recycling bays |
| Ice-cream truck | Ice-cream cone |
| Bus | Destination board |
| Mini bus | Destination board |
| School bus | Stop sign |
| Mobile library | Book shelves |
| Mobile clinic | Roof cross |
| Double-decker | Destination board |
| Bendy bus | Bendy joint |
| Coach | Destination board |
| Airport shuttle | Shuttle sign |
| Tram | Pantograph |
| Trolleybus | Trolley poles |
| Light-rail train | Bendy joint |
| Metro train | Destination board |
| Fire engine | Ladder |
| Police car | Light bar |
| Ambulance | Light bar |
| Aerial ladder | Aerial ladder |
| Airport fire truck | Water monitor |
| Hazmat truck | Chemical tank |
| Police van | Light bar |
| Rescue truck | Light bar |
| Tractor | Beacon |
| Combine harvester | Header |
| Crop sprayer | Spray boom |
| Hay baler | Round bale |
| Telehandler | Pallet forks |
| Digger | Bucket |
| Crane truck | Crane boom |
| Cement mixer | Mixer drum |
| Snow plough | Plough blade |
| Street sweeper | Nozzle bar |
| Road roller | Front drum |
| Forklift | Lift mast |
| Bulldozer | Blade |
| Skid-steer | Bucket |
| Backhoe loader | Backhoe arm |
| Wheel loader | Bucket |
| Motor grader | Grader blade |
| Articulated hauler | Tipper body |
| Dump truck | Dump bed |
| Skip loader | Skip |
| Hook-lift truck | Container |
| Concrete pump | Folding boom |
| Gritter truck | Grit hopper |
| Snow blower | Chute |
| Road planer | Cutting drum |
| Asphalt paver | Screed |
| Sewer cleaner | Hose reel |
| Cherry picker | Basket |
| Scissor lift | Scissor stack |
| All-terrain crane | Crane boom |
| Side-loader garbage | Wheelie bin |
| Mini dumper | Skip |
| Steam roller | Front drum |

## Done

All 87 vehicles are split. Every catalogue entry has exactly nine slots, a cue in the
level-0 start, and a review sheet at 4 / 6 / 8 / 9. The catalogue test now asserts
`slots.length === 9`; the 121 parts left unreferenced by the split are deleted.

## Known compromises

- Some bodies already cut a piece out at five pieces; those holes are not appended twice.
- Fittings that straddle the silhouette leave a small baked-in fragment at low levels
  (mini-dumper seat, steam-roller far wheel).
- Forklift and skid-steer ROPS canopies are baked as well as drawn, because cutting them
  left floating posts at levels 0–1.
- The tractor keeps one wheel part for both tyres, placed at each axle's own anchor
  (the art draws both tyres at r36).
- On a few machines the cab glass is drawn as part of the body mask, so the windscreen
  piece is a duplicate crop rather than a hole; level 0 looks more complete than intended
  but the piece still places and snaps.

## Review findings (post-rollout)

- Fixed: `spinFor` matched "Wheel" in vehicle *names* (`realWheelLoaderBody`), so the wheel
  loader rotated its own body on drive-off. The kind must be `locomotion`.
- Fixed: the asphalt paver's windscreen piece missed the rear pane, leaving a see-through
  cab; the mask is now the union of both panes.
- Fixed: the monster truck's far tyres were painted by no piece; they are now a
  `Far wheels` piece drawn behind the body (z = -1).
- Fixed: the armoured van's cue moved from the plain door to the roof hatch.
- Fixed: the tractor's rear wheel shared the front anchor and its body mask carried the
  front hole twice, so the rear tyre was never drawn. The rear hole and anchor are now at
  x500, and both tyres appear at every level.
- Known gap: 53 pieces are under the 24 px guideline on their short axis (thin boards,
  hatches, bumpers). They stay tappable through the 44-unit hit pad, but are small to read.
