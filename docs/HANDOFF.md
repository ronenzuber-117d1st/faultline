# Handoff: from code-drawn figures to painted sprites

## Where things stand
The game is playable from start to boss with four heroes: Plumb, Oboe, Tack and Relay. Each has a power with three levels: Plumb's dragon, Oboe's fire, Tack's explosions, Relay's double run. All figures are drawn by code. The goal now is painted frames, with the same moves and feel.

## Phase 1: pilot with Plumb (done)
Painted Plumb plays in real fights. `game/sprites.js` picks the frame: `fightSprite()` maps her state, `WHICH` maps each move to an animation. Other heroes still use `fig()`.
Painted: idle, walk, combo1, combo2, combo4, hurt. Entries marked `*` in `WHICH`, and jump, grab, throw, run and power in `fightSprite()`, are stand-ins that reuse those frames.

### Next for Plumb, most visible first
1. combo3 (low weight swing; borrows the cross) 2. jump and air attacks (borrow the getting-up frame) 3. run (borrows the walk, faster) 4. dash, grab and throw (borrow the slam) 5. charge, forward special, air special, power
For each: paint the sheet, import it, then point `WHICH` at it and add hand points to `at['hands']` in the atlas if the cable is used.

## Phase 2: full cast
Plumb's remaining sheets, then Oboe, Tack, Relay, then enemies. Extend `export_guides.py` with enemy animations first. Load only the chosen hero's sheets before a fight and pack frames into one WebP per hero.

## Phase 3: content

### Street length (done)
Harbour Street is now roughly twice as long (world LEN 3000 → 5800). Nine fight zones instead of five:

| Zone | Enemies |
|------|---------|
| 0 | 3 troopers |
| 1 | 2 shields + trooper |
| 2 | medic + 2 troopers + shield |
| 3 | handler + drone + 2 troopers |
| 4 | **The Enforcer** (mid-boss, 260 HP) + 2 troopers |
| 5 | 2 shields + 2 troopers |
| 6 | medic + handler + 2 drones + trooper |
| 7 | 2 shields + medic + 2 troopers |
| 8 | The Surveyor (boss) |

**The Enforcer** (`bruiser` type, `art.js` SPEC, scale 1.32×): boss-style punch and slam, adapted "learned" mechanic (threshold ~half the boss's), stagger at 44/80 cumulative damage. Orange HUD bar. Zone clears normally after it falls. Added to SPEC with trooper-style head in dark armour.

**Breakable props**: 8 crates and barrels at fixed x positions across the street (`props` array, `game.js`). Any melee attack that connects calls `smashProp()` — sparks, thud, power gain, ~45% chance to drop a crystal. Drawn with `drawProp()` using the same rim-lit style. `strike()` in `moves.js` checks props after the enemy loop.

Playtest: 19/20 normal-health clears across all four heroes, no errors.

### Still to do
- A second stage with its own hazard, and painted background layers replacing `stage.js` tiles
- More heroes, up to 12, each with one rule nobody else has
- Painted versions of the power effects, dragon first (head, body segment, spike)
- Two-player co-op on one keyboard or with gamepads

## Art decisions
- Painted so far for Plumb: idle (8 frames), combo1 (4, jab with the far hand), combo2 (6, cross with the near hand, hit on frame index 2). walk (8 frames, built by tools/build_plumb_walk.py; don't run import_sheet.py on it). In the atlas, `travel` is how many sprite pixels she advances while each frame shows: pick the frame from distance walked, not from time, so her feet never slide. combo4 (5 frames, built by tools/build_plumb_slam.py, hit on frame index 1; the last two frames come from combo2). Originals are in art/painted/plumb.
- The leg farther from the viewer is painted darker. That is how to tell the legs apart.
- Walk and run use about 8 frames, attacks 4 to 6.
- Plumb's braid hangs naturally and swings with her movement. It does not float.
- Plumb's trousers have no pockets. tools/remove_pockets.py painted them out of the first sheets (the -np.png files are the ones to import).
- The weight and cable are drawn by the game, never painted.

## Known gaps
- Tack may be too strong. The playtest wins far more often with him.
- Not yet tested on a real phone. Resolution drops by itself on slow devices.
- Relay is the hardest hero to survive with; balance after the pilot.
- The playtest bot fights crudely. Its win rate shows relative difficulty, not how hard the game feels.
