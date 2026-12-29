# Voxel Dash

Open **Designed Worlds → Voxel Dash • Eleven Biomes**. Eleven original Geometry Dash object layouts are available, levels 2 to 12 of the game, with Minecraft biome scenery. Space, Up, W, click or tap jumps; hold for repeated cube jumps or ship ascent. The run is played on the page itself, every displayed frame, and a press counts at the moment it happens (as Geometry Dash 2.206's "click between frames"); `e2e/voxelDash.pw.js` holds it to moving every frame, jumping within one 240 Hz tick and a bounded, cheap canvas. Ran off an edge? A press still jumps while the cube has tipped no more than 30 degrees (coyote time, as in Geometry Dash 2.2). As a ball, a press rolls you to the other side; as a UFO, each press flaps once. Hitting a spike, or a square from the front or from below, blows the player up like a creeper, and a second later the level starts again by itself as the next attempt ("Attempt 1", "Attempt 2", ...). P pauses, R retries at once, Escape returns to the main screen with the levels (and from there to the title screen). The Dash Inspector (`voxel-dash-inspector.html`) shows and checks all of this. Enable Practice, then press C anywhere to save a checkpoint, including during flight. Practice finishes do not earn stars. Progress is stored separately from the old generated remix courses.

| # | Level | Rating | Biome | New in it |
| --- | --- | --- | --- | --- |
| 2 | Back On Track | Easy · 2 stars | Sunlit Meadow | |
| 3 | Polargeist | Normal · 3 stars | Frozen Peaks | yellow orbs |
| 4 | Dry Out | Normal · 4 stars | Redstone Badlands | gravity portals |
| 5 | Base After Base | Hard · 5 stars | Lush Caverns | |
| 6 | Can't Let Go | Hard · 6 stars | The End | |
| 7 | Jumper | Harder · 7 stars | Jungle Canopy | |
| 8 | Time Machine | Harder · 8 stars | Deep Dark | mirror portals, pink orbs |
| 9 | Cycles | Harder · 9 stars | Nether Wastes | ball |
| 10 | xStep | Insane · 10 stars | Mushroom Fields | blue orbs, gravity pads everywhere |
| 11 | Clutterfunk | Insane · 11 stars | Abandoned Mineshaft | mini size, sawblades |
| 12 | Theory of Everything | Insane · 12 stars | Stronghold | UFO |

The courses use the archived original-level dataset from gd.py 0.11.0. Gameplay object centers, types, flips, rotations and scales are retained. The ship points forward and pitches with its trajectory. Clear floors, ceilings and horizontal platform surfaces allow sliding; spikes, black pit hazards, sawblades and side impacts remain fatal. The camera follows elevated and inverted cube sections. A mirror portal turns the view round; it changes nothing else.

See [RESEARCH.md](RESEARCH.md) for sources, reproducible import, object mappings, numerical physics references and explicit fidelity limits. This is an unofficial browser adaptation of the original layouts, with synthesized music and procedural Minecraft artwork. It is not the native Geometry Dash engine or original soundtrack.

Rules run in the shared authoritative worker, at fixed 240-Hz physics steps. The engine owns the view lifetime and frame loop. Exiting disposes worker, audio, DOM and listeners.

Validation: `node --test --test-isolation=none tests/voxelDash.test.js`, `npm run test:mods`, `npm run build`. Course search/replay, every level or one by index: `node scripts/verify-voxel-dash-courses.mjs [index]`. To reimport: `node scripts/import-geometry-dash-levels.mjs path/to/official_levels.json`.

Look: on the level page, LOOK → CHANGE opens a picker of twenty characters: the default Voxel Cube (a creeper face in the level's colour) or the head of Steve, a zombie, skeleton, wither skeleton, creeper, piglin, husk, drowned, stray, sheep, cow, pig, chicken, spider, blaze, villager, iron golem, witch or pillager. Each face is cut from that mob's own skin in `public/assets/entity` (`client/characters.js`), and is drawn on the cube, in the ship and UFO, and round the ball, in 2D and 3D. Beside it, Biome or Plain picks the backdrop: Plain drops the hills, trees, stars and glows for the level's flat background colour with a faint grid (in 3D, a flat sky with no hills or pillars). Both choices are remembered.

3D view: on the level page, beside Play, VIEW picks the side view (always where the page opens) or a 3D view (V there too). Choosing 3D opens a small preview beside the button: drag (or arrow keys, Page Up/Down) to turn the camera round the player, scroll (or + and -) to zoom; the angle is remembered and is the one the run is played from
(`client/painter3d.js`). The run is the same simulation; the course is laid along a fixed, winding path through a
blocky world (`client/track3d.js`), with a chase camera behind and beside the creeper head, as Minecraft's Sonic the
Hedgehog DLC runs its player along a set route. Course distance becomes distance along the path, height stays height,
and the 3-block-wide track is never crossed. The 3D world is lit by a sun that follows the player and casts its shadow on the track, a rim light in the level colour, and a light the player carries; spikes are bright and outlined in black, and glowing things bloom. The glow switches itself off where it would cost the frame rate (below 45 fps, or with no graphics chip).
