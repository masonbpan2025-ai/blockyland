# Ashes of the Oath · what every clip shares (ANNOTATED_COMMON.md)

*(in git since 2026-12-03, the user's order; `film/README.md`, "Where files live". The bundles, `cast.html`, `structure.html` and the stills stay in `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/`.)*

*The Age of Broken Blocks*, episode 1. This file holds what every clip's plan would otherwise repeat: the world and its
sites, the sign conventions, the cast, the voices, the code layout, the light of each chapter, the draw budget and the
rules every clip carries. A clip's `ANNOTATED_STORY.md` cites it as **COMMON §n** and repeats only what it changes.

- **Written** by clip 1's planner, 2026-12-03, from the code as it stands (`src/cinema/brokenSetsGemini4.js`,
  `brokenCastGemini4.js`, `broken-blocks/episode-1/brokenDressGemini4.js`, `brokenCastIndexGemini4.js`,
  `brokenStructuresGemini4.js`, the engine) and from probes run in node with no browser
  (`outputs/broken-blocks/episode 1 - Ashes of the Oath/planning/clip01/`: `sites.mjs`, `voxels.mjs`, `what.mjs`, `trees.mjs`, `plan.mjs`, `s05.mjs`).
- **Never from the old episode** (NOTES.md B-01). Nothing here was read from or copied out of it.
- **Where the code and a brief disagree, the code wins**, and the place says so.
- **Adding to it.** A later planner adds rows and sections; it never rewrites a number another clip has built on
  without saying so in §9 ("Changes"). Each part says what it is for. Mark an addition `(clip N, date)`.
- **How to read a number.** "measured" = read from the code or a probe (the probe is named); **NEW** = chosen here,
  with the rule the builder uses to settle it on a still.

---

## §1 The world (for every clip: where things are)

### 1.1 How it is built

| What | Value | Where it comes from |
| --- | --- | --- |
| Stage | `createStage({ seed: 1066, chunks: 7, cine: true })` | `brokenStructuresGemini4.js buildWorld()` uses seed 1066, chunks 7; `cine: true` is the cinematic renderer every closed skill test uses |
| Blocks | `buildSets(stage)` from `src/cinema/brokenSetsGemini4.js` | the sets: every realm in one world |
| Meshes | `meshWorld(stage, { lights: true, water: true })` → `{ chunkMeshes, lightSources, water, remesh }` | `claudeStage.js meshWorld` |
| Sky, far land | `addSkyAndHorizon(stage, RANGES)` → `{ sky, groundPlane, mountains, clouds, setHills }` | `claudeStage.js` (46 clouds at y 62-80 inside ±260 m; the ground plane is one flat green 1600 m square at y 2.96) |
| The draws of the far land | `addSkyAndHorizon` builds one mesh per tier per peak (4 ranges × 56 peaks × 6 tiers = 336 boxes) and one per cloud box (46 × 4 = 184), each its own draw. `buildWorld` merges each range's boxes into one mesh of its own material and the clouds into one mesh (`mergeHorizon`, as `mergeWater` merges the water): the same boxes and materials in the same groups, about 520 draws to 5 | round 01's review F-16: about 580 of a Qin frame's 700-818 draws were the world |
| The world's extent | blocks x -112..127, z -112..127 (240 m) | `buildSets`' land loop (measured) |
| Floor | **G0 = 4**: a figure on flat land stands at **y = 4**. The top surface block is at y 3 (a block at integer y fills y..y+1). On a hill: y = 4 + `landHeight(x, z)` | `brokenSetsGemini4.js` `G0`, `landHeight` (probe `sites.mjs`) |
| The ground under a point | `groundAt(x, z)` returned by `buildSets` (walks up through solid blocks; water and plants count as air) | `buildSets` |
| A voxel probe in node | `outputs/broken-blocks/episode 1 - Ashes of the Oath/planning/clip01/voxels.mjs` builds the same blocks into a Map with no browser (419,330 blocks, no error) and answers "what stands at (x, z)" (`what.mjs x,z`) | written for clip 1; any planner may use it |

**The far land (NEW, every clip that sees past the world's edge).** `RANGES` for `addSkyAndHorizon`, each
`[cx, cz, dirX, dirZ, count, colour, seed]`:
`[-235, 0, 1, 0, 14, 0x9a6a50, 3]` (west, beyond Qin: red-brown mesas), `[0, -240, 0, 1, 16, 0x8f9aa8, 5]` (north),
`[200, -200, 0, 1, 10, 0xd6dce4, 7]` (north-east: white peaks behind Yan), `[0, 240, 0, -1, 16, 0x8a98ac, 9]` (south).
None in the east: the east is sea. Settle: on a still of an aerial, each range reads as far land in the realm's colour,
never as a wall closer than the world's edge.

**The sea beyond the edge (NEW, an invention: `clips/INVENTIONS.md` row I-01).** The world's sea (x ≥ 102, z > -36)
ends at x = 127, and the ground plane beyond it is green, so any lens that sees east past Qi shows the sea cut off by a
straight green edge. `common.js` lays one flat plane of the meshed water's colour (`0x3f76e4` until matched on a still)
at y = 3.95, x 127..800, z -36..800, under the same fog. Settle: on a still the world's water and the plane meet with no
line visible at 100 m.

### 1.2 Directions and bearings

- **+x is east, +z is south, north is -z**, y is up. Bearings are degrees clockwise from north (north 0, east 90,
  south 180, west 270).
- The Citadel's avenue runs from its gate (z 77) due north to the throne (z 1); the East Garden (x 58) is east of the
  forum (x 29); the Great Beacon's peak (-82, -82) is north-west of the Citadel. This is how the story places them.

### 1.3 The sites (measured: `SITES` in `brokenSetsGemini4.js`, the blocks read by `voxels.mjs`/`what.mjs`)

Coordinates are [x, z]; "top y" is the highest block's own y (it fills to y + 1).

**The Hallowed Citadel**

| Place | Where | Heights and notes |
| --- | --- | --- |
| Walls | x -20..76, z -14..78, 3 blocks thick | stone bricks (mossy, cracked), y 4..13; crenels y 14 |
| Corner towers | (-20, -14), (76, -14), (-20, 78), (76, 78) | stone bricks to y 18, quartz crenels y 19, spires to y 34 (end rod) |
| Wall towers | (-20, 22), (-20, 50), (76, 22), (76, 50), (2, -14), (58, -14) | to y 20, spires to y 30 |
| South gate | x 29, opening x 26..32, 6 high | gatehouse towers at x 22 and 36 (z 74..79) to y 19, spires to y 29; a gold and quartz-pillar parapet over the gate at y 14 |
| Moat | z 80..82, x -23..79 | water at y 3 |
| Marble avenue | x 25..33, z 22..75 | red/yellow carpet, quartz |
| Forum | x 10..48, z 5..21 | |
| Throne dais | (29, 1) | open to the forum; three steps from y 4; canopy of gold at y 12, red wool y 13, emerald y 14 |
| Palace basilica | x 11..47, z -13..-3 | quartz, gold frieze at y 16; red terracotta roof; gold dome over (29, -9) to y 24 with an emerald at y 25 |
| Imperial Keep | x 15..43, z -42..-15 (outside the north wall) | 28 m; corner towers; central tower (29, -28) to an end rod at y 64 |
| East Garden | fountain (58, 8), pavilion (58, -2) | cherry trees at (48, -1), (68, 0), (68, 15), (48, 16), (52, 18), (66, 18) |
| South highway | x 26..32, z 83..126 | lamp posts |

**The Great Beacon**: the peak is at (-82, -82), land 32 m high there (walk y 36); the highest land is 33 at
(-83, -87). The tower is stone bricks y 32..42, smooth stone at y 43, iron base at y 44, **the beacon block at
(-82, 45, -82)**. Pell's hut at (-75, -77). A stair on the tower's east side.

**The realms** (each has a tower with a beacon on an iron base: the chain the story lights in V)

| Realm | Ground | Landmark | Beacon (top y) |
| --- | --- | --- | --- |
| Qin (west) | land x < -54, -50 < z ≤ 14: red sand, orange terracotta | the blackstone wall and gatehouse, §1.4 | on the gatehouse, (-84, 20, -8) |
| Chu (south-west) | x < -54, 14 < z ≤ 84: mud, moss, grass; pools of water with lily pads; mangroves (z ≥ 17 next to Qin, up to y 15) | the stilt fortress on a deck of mangrove planks x -93..-75, z 33..47 (y 5); dock to x -62; cyan wool banners; sea lanterns | tower (-64, 39), top y 17 |
| Qi (east) | x ≥ 80, z > -36: sand; sea at x ≥ 102 | quay arcade x 96..103, z -6..76 (blue wool banners); piers at z 16 and 46, x 104..120; Florin's villa (90, 78) | lighthouse (114, 26), top y 21 |
| Yan (north-east) | x ≥ 60, z ≤ -46: snow; spruce | keep (96, -70) of deepslate bricks and packed ice (top y 19), walls x 87..105, z -79..-61; light grey wool banners; peaks at (122, -106) 16 m, (86, -112) 13 m, (126, -60) 11 m, (62, -110) 9 m | keep tower (96, -72), top y 21 |
| Jin (north) | -44 < x < 54, z < -46 | walls x -6..26, z -98..-66 (7 high, copper crenels); keep (10, -84), 11 by 11, copper crenels; purple wool banners; smithies; wheat z -110..-98 | (10, -84), top y 21 |
| The Ashen March | x < -54, z > 84: basalt, blackstone, soul sand | the obsidian door (-84, 110); camp (-84, 98) | none |
| The Eastern Keep | (68, -34) | the humble keep of chapter VIII | none |

### 1.4 Qin, block by block (measured, `voxels.mjs`; clips 1, 9, 21)

| Thing | Blocks |
| --- | --- |
| Wall | polished blackstone bricks x -100..-68, z -8..-4, y 4..13; on its face (z -4) bands of deepslate bricks at y 6 and 12 and redstone blocks at y 9; crenels y 14 every 2 x |
| Gatehouse | x -88..-80, z -10..-3, y 4..18, crenels y 19; **gate opening x -86..-82, y 4..8**; shroomlights at x -87 and -81, y 11 and 15, z -3; beacon on iron at (-84, 20, -8) |
| Red banners on the wall face | wool at z -3, x -98, -93 and -73, y 7..11 (gold at y 9) |
| Tents (red wool, door south, 3 high) | x -97..-93, z 0..4 and x -74..-70, z 0..4; lanterns at (-95, 4, -1) and (-72, 4, -1) |
| Lava (flush with the ground, y 3) | x -96..-94, z 8..11 (magma along z 7, x -97..-93); x -74..-71, z -30..-28 and x -62..-60, z -20..-18 behind the wall |
| Mesas (terracotta bands) | x -105..-97, z 3..10 to y 15; x -59..-54, z 7..12 to y 10; three more north (x -107..-99, z -41..-31; x -109..-104, z -23..-16; x -63..-57, z -45..-39) |
| Basalt spires (north of the wall) | (-96, -16) 18 high, (-90, -22) 22, (-78, -18) 16, (-72, -26) 20, (-102, -28) 14 |
| **The parade ground** | open red sand **x -92..-75, z -2..14** (the tents' inner faces are at x -92 and x -74). South of z 14 is Chu: grass and mud, and mangroves from z 17 (a tree at x -73..-66, z 17..24 to y 14; trees at x -100..-82 from z 19, to y 15). Open lanes south: x -81..-75 for z 15..24 |

### 1.5 Where the story and the world disagree (for the user; no clip changes the sets without asking)

| # | The story says | The world has | What clip 1 does |
| --- | --- | --- | --- |
| W-1 | "a city of white marble", "white walls" | grey stone-brick walls and towers, black deepslate roofs on the houses; quartz only on the palace, columns, crenels and the keep's bands (structure.html) | films the white and gold where it is (the palace, the avenue, the keep) and asks the user (clip 1, risk R-1) |
| W-2 | Qin: "lava in channels" | three pools of lava, 3 by 4 m | films the pool by the parade ground and the magma; asks the user |
| W-3 | the Imperial Keep is "the palace behind the throne hall" | a 28 m keep outside the north wall, behind the basilica | none needed: from the air it reads as the palace behind the hall |

---

### 1.6 The game's land round each place (clips 1-4, 6, 7; the user, 2026-12-05: "it also uses the game's terrain ... instead of any invented things like grey skyline blocks")

Every clip that builds its world with `K.buildWorld({ gameLand: true, ... })` and calls `K.gameLook(stage)` stands in the game's own terrain: the game's generator (`src/world.js`) in one biome a place, made by `gameLand`
(`src/cinema/cineGameLand.js`), drawn out to where the fog closes (the Citadel 16 chunks, 184-253 m, as clip 5; a realm 12 chunks, 138-190 m, to keep the load short) but only where one of the clip's shots can see it (every shot's lens is sampled at half-second steps by
`gameLook`'s `stage.onShots`, the film's own blocks hide what they hide). The film's own ground planes, ring hills, stepped silhouettes and Qin's invented mesas are not drawn. What stays is the story's own
blocks and the land they stand on (the *keep*); the game's land is levelled to the film's ground (y 3, the top face at 4) at the keep's edge and blends to its own over 40 m. `LAND_PLAN` in `clips/common.js` is the table:

| Place | Biome | Kept as the film's own | Why (the story, CONTINUITY §3) |
| --- | --- | --- | --- |
| `citadel` | `plains` | the city and the field before its gate (x -34.., z -24.. of its own coordinates, to its box's edge) and the beacon's mountain (x, z -144..-18) | "On the plain to the south the horde comes on" (VII.6); a green plain round a city; the plain of blocks outside the keep is the game's land |
| `qin` | `badlands` | all its box: the fortress, parade ground, tents, lava channels and basalt spires (the story's; the film's own eight banded mesas are not built) | "the volcanic west ... red sand, mesas" (I.3): the badlands are red sand and banded terracotta mesas of their own |
| `chu` | `mangrove_swamp` | all its box: stilt fortress, black water, mangroves | "the Bog-Benders ... mangroves, black water and mist" (I.4) |
| `qi` | `beach` + `warm_ocean` | all its box, its quay and sea blocks included | "a port on its sea" (I.5): sand and low land behind it; east of the shore (x 102) the game's own sea, its warm ocean biome; the land sinks under it |
| `yan` | `snowy_slopes` | all its box: keep, wall and its four snow peaks | "the frozen north, white peaks" (I.6) |
| `jin` | `savanna` | all its box: walls, keep, wheat, forges | "the plains of the north, copper-brown" (I.7): the savanna's brown grass and acacias |
| `eastPalace` | `plains` | all its box | a green valley |

`?gameland=off` on a clip's address draws the film's own land, to compare. Where a keep's edge shows (the film's flat ground meeting the game's land) a clip says so in its plan; `check-film-background` checks every shot.

## §2 Sign conventions (for every clip; probed where marked)

| Thing | Convention | How it was found |
| --- | --- | --- |
| A figure's yaw | 0 faces north (-z); **π faces south, -π/2 east, +π/2 west**; `yaw = atan2(-dx, -dz)` for a figure facing (dx, dz) | `crowdShotsFilm.js` line 46 (`SOUTH = PI, EAST = -PI / 2, WEST = PI / 2`), `cineGait.route` (`Math.atan2(sx, sz)` of the step) |
| A body's pose keys | lean > 0 bows forward; twist/turn > 0 bring the right shoulder forward; tilt and headRoll > 0 tip to the figure's left; headYaw > 0 looks left; headPitch > 0 looks up | `cineActing.js` POSES header (lines 60-75) |
| An arm | `armR: [x, z, y]`: x > 0 forward and up, z > 0 swings the right arm out (< 0 the left); elbow > 0 folds | same |
| A wrist | `wrist[x]`: 0 lays a +Y blade back along the forearm, -1.57 points it ahead of the palm, -3.14 continues the arm | same |
| What a hand holds | built along +Y from the fist; `userData.hold = 'upright'` stands it (the carry the user chose: `CARRY_BETWEEN`, §3.3) | `ironFigure.js carryHeld`, `brokenDressGemini4.carryAsDesigned` |
| A crowd copy | `{ x, y, z, yaw, phase, stride, tall, armR, elbowR, armRz, headYaw, headPitch, lean, brandish, guard, key }`; armR etc. are the segment's own angles (absolute, not added) | `cineArmy.createModelArmy` (lines 500-600) |
| A unit's slots | `makeUnit({ anchor, facing, spacing, rowGap })`: a man stands at `anchor - back·facing + right·(facing turned to its right)`; for facing east [1, 0] his `right` runs to +z (south), his rank `back` to -x | `cineCrowdShots.js placeOf` (line 222), checked in `plan.mjs` |
| A game mob's model | built facing **+z**; `mesh.rotation.y = θ` turns it to face (sin θ, cos θ): +π/2 east, 0 south, π north | `src/mobs.js spawnRavager` (head at z +1.3) |
| `turningWide` azimuth | 0 = the lens south of the centre, 90 = east | `cineCrowdShots.js` doc, line 181 |
| A lens | `{ pos: Vector3, look: Vector3, fov (vertical degrees), roll (radians) }`; the picture is 16:9 with a 38/720 letterbox | `cineShots.js` |
| On the picture | x, y in -1..1, x right, y up; inside when \|x\| ≤ 1 and \|y\| ≤ 0.894 | `cineShots.inPicture`, `plan.mjs` |

---

## §3 The cast (for every clip: who is built how)

### 3.1 How a figure is made

`buildEntry(entry)` in `brokenCastIndexGemini4.js`: `entry.make()` (the kit's builder in `brokenCastGemini4.js`), then
`gameItems(figure)` (the game's own items in place of the kit's props, `brokenDressGemini4.js`), then
`dressFigure(figure)` (the carry, the acting face where `canAct` allows one, the surfaces). **A clip builds its figures
by `buildEntry` on the cast index's entries**, so every figure is what cast.html shows (the user's rule "cast look
stays"). A second copy of one entry (five Qin soldiers) is the same builder with another index (`C.qinSoldier(k)`) and
the same three steps.

**Which faces act.** `canAct(a)` (`brokenDressGemini4.js` line 25): a kit person with a face plane, no `mask`, no
`glowEyes`, not `red`, skin brighter than 60. Those get the acting face (`replacePaintedFace` with
`episodeLook`: since 2026-12-04 a face designed from the person's setup, `FACE_SETUPS` and, for a copy by its index,
`COPY_SETUPS`, no two alike, on a head of one box with the hair painted on it by `hairOnBox`; CONTINUITY §4, "The
faces"; `actingLookOf` and `LORD_BEARING` only for a name the episode does not design); the rest keep the kit's painted face with its own expressions (`D.expressions(name, keys)`).
From the kit's specs: **Ignis (glowEyes), Vira (glowEyes), Tusker (red), the bog assassin and the bog archer (mask),
the wither cultist (mask, glowEyes)** keep painted faces; the sculk-skinned End-Walkers and Vex-Ahl are too dark to act
(skin luma 24). Every other person acts. **This is a conflict for the user (risk C-1 below).**

### 3.2 The table (from `brokenCastIndexGemini4.js` CAST; clips from the README)

Items are the game's ids (`gameItems` ITEM map). "R" and "L" are the hand. Heights are the cast page's where measured.

| id | Who | Builder | Face | Holds | Rides | In clips |
| --- | --- | --- | --- | --- | --- | --- |
| emperor | Emperor Aurelian | `C.emperor` | acting (not in `LORDS`) | sceptre (kit) | | 3-8, 12, 13, 18 |
| consort | Selene | `C.consort` | acting | | | 6, 7, 12, 18 |
| maren | Queen Maren | `C.maren` | acting | | | 7, 14 |
| princeIlian | Crown Prince Ilian | `C.princeIlian` | acting | | | 7, 14, 19, 20 |
| princeValen | Prince Valen | `C.princeValen` | acting | | | 7 |
| vesper | Vesper | `C.vesper` | acting | | | 3, 4, 8 |
| bram | Commander Bram | `armed(C.bram, siegeArms)` | acting | iron_sword R, the game's shield L | | 4, 6, 8, 15-17 |
| pell | Old Pell | `C.pell` | acting, hair shell | | | 5, 9, 13, 15, 18 |
| herald | The herald | `C.herald` | acting | | | 3, 4, 9 |
| jester | The jester | `C.jester` | acting | | | 6 |
| mordrek | Mordrek | `C.mordrek` | acting | flint and steel (clip 14) | | 7, 14 |
| courtier | A courtier | `C.courtier(k)` | acting | | | 3, 4, 6 |
| guardSword | A Praetorian | `armed(() => C.citadelGuard(k, 'sword'), siegeArms)` | acting | iron_sword R, shield L | | 3, 4, 15-17 |
| archer | The young archer | `C.citadelGuard(11)` + `createArcher` | acting | bow L (archery kit) | | 15, 0 |
| **ignis** | **Warlord Ignis**, lord of Qin, 2.43 m (cast page) | `C.ignis` | **painted** (glowEyes) | **crossbow_standby R**, gripped at the stock (N-09), carried upright `CARRY_BETWEEN` | | **1**, 3, 4, 9, 12, 16, 21 |
| **qinCrossbow** | **A Qin soldier** of the Legion | `C.qinSoldier(k, 'crossbow')` (k varies the red, the cowl, a pauldron, warpaint) | **acting** | **crossbow_standby R**, upright | | **1**, 3, 9, 12, 21 |
| **ravager** | A ravager | cast page: the kit's stand-in `C.beast({ kind: 'ravager' })`; **clip 1 uses the game's** (`MobManager.spawnMob('ravager')`, `src/mobs.js spawnRavager`), §3.4 | | | | **1**, 9, 12 |
| vira | Spymaster Vira | `C.vira` | painted (glowEyes) | potion_of_harming | | 2-4, 10, 12, 16, 20 |
| bogAssassin, bogArcher, bogBoatman | Chu's people | `C.bogAssassin`, `C.bogArcher(k)` + archer, `C.bogBoatman(k)` | painted (masks); boatman acting | bow (archer) | | 2, 3, 10 |
| frog | A giant frog | the kit's stand-in | | | | 2, 10 |
| florin, florinNight, florinPig | Lord Florin | `C.florin` | acting, lord | carrot_on_a_stick L (on the pig) | the game's pig at 1.5 | 2-4, 10-13 |
| qiScholar, qiMariner | Qi's people | `C.qiScholar(k)`, `C.qiMariner(k)` | acting | | | 2, 3 |
| aaron | Aaron, lord of Yan | `C.aaron` + archer | acting, lord | bow | the game's wolf at 2.4 (`createRideBeast`) | 2-4, 10, 11 |
| yanScout | A northern scout | `C.yanScout(k)` | acting | crossbow or bow | the game's wolf | 2, 10, 11 |
| george, tusker | Old George, Tusker-Khan | `C.george`, `C.tusker` | George acting; **Tusker painted (red)** | Tusker golden_axe | George the game's horse at 1.68; Tusker the hoglin (kit stand-in) | 2-4, 10-12 |
| jinWarden, jinZhaoRider, jinHanSmith, piglinBrute | Jin's people | the kit | acting (piglin brute: check) | golden_axe (piglins) | | 2, 3 |
| vexAhl, endWalker, witherCultist | the End-Walkers | `armed(C.vexAhl, siegeArms)`, `C.endWalker(k)`, `C.witherCultist(k)` | painted (dark skin, masks) | iron_sword, shield | | 14-18, 0 |

### 3.3 How everything is held (every clip)

- **The carry the user chose** (N-07, N-18 "In between"): `CARRY_BETWEEN` (`ironFigure.js` line 413): the fist 0.45
  forward and 0.42 out of the shoulder line, elbow 1.1, the pole turned out 0.4, upright with a cant of 0.22; an axe
  leans 0.3. `carryAsDesigned` sets it on every figure; `poseFigure` carries the arms by it unless the scene sets that
  arm, wrist or elbow.
- **Crossbows** (N-05, N-09): the game's `crossbow_standby` picture, gripped at its stock (pixel [10, 11]) with the
  stock along +Y and its front up, then carried upright like a spear. A copy of a crowd keeps the wrist its template was
  posed with (copies move only their shoulder and elbow), §3.5.
- **Nothing through the body, nothing across the face** (N-03, N-07, BARS "Held things"): `check-film-grips
  --only=facing` and `check-film-bodies` after the user approves a clip; before that, a still of each held thing.

### 3.4 The game's mobs in a film (every clip with a beast)

`src/cinema/skillTests/archeryPiglinFilm.js` lines 69-71 is the closed archery skill's way: `new MobManager(scene,
stage.world, new Proxy({}, { get: () => () => {} }), { spawnDroppedItem() {}, spawnXpOrbs() {}, spawnDeathParticles()
{}, spawnBlockBreakParticles() {} })`, `mobs.game = { player: { position: new T.Vector3(0, -50, 0) }, difficulty:
'normal', weather: { weatherType: 'clear' }, mechanisms: { isFeatureEnabled: () => false } }`, then
`mobs.spawnMob(type, 0, -50, 0, opts)` with `Math.random` held at .99. The film never calls `mobs.update`; it moves the
returned `mob.mesh`, `mob.head` and `mob.legs` itself. The wolf and the pig are ridden through `cineRide.createRideBeast`
(the horse-riding kit). **The ravager**: `spawnRavager` gives a group with `body` (1.4 × 1.2 × 2.0 at y 1.4), `head`
(0.9 cube at (0, 1.8, 1.3)), horns, and `legs` [front-left, front-right, back-left, back-right] that pivot at y 1.0
(the game's size: 1.95 wide, 2.2 high). The hoglin and the frog are still the kit's stand-ins on the cast page.

### 3.5 A crowd of the cast's soldiers (every clip with an army)

`SF.createSurfacedArmy(scene, createModelArmy, { n, figures: templates.map(t => () => t), faceSets: EXPRESSIONS,
expressions: [] , weapon })` (`crowdShotsFilm.js` line 142). Each template is a cast figure made by `buildEntry`'s three
steps, then **posed in the carry the copies should hold** before the army is made (the copies keep its wrist). Units
from `cineArmyBattle.makeUnit`; standing men from `cineCrowdShots.standing(unit, t, { y: 4 })` (each his own arm,
weight and head). A copy has a painted face and is never one of the five in focus: the few the lens reads are full
figures standing in the copies' places (their slots left out of the copies' list by `key`).

---

## §4 The voices and the words on screen (every clip)

- **The recordings**: `public/cinema-broken-g4/audio/<id>.wav`; `manifest.json` beside them holds each line's
  `duration` and its mouth `envelope` (48 values a second). The director loads it from `audioDir: 'cinema-broken-g4'`
  (`createDirector`, `claudeDirector.js` line 128) and refuses a line that ends less than 0.12 s before the next starts.
- **A line in a clip's story**: `{ id, start, face?, en, zh }` in `story.lines` (`face`: the figure whose mouth the
  envelope drives; none for the narrator, whose subtitle is then drawn in italics). The words, English and Chinese, are
  the clip's `STORY.md`, letter for letter. A long line may carry `parts: [{ at, en, zh }]` to be subtitled as said.
- **Subtitles**: English on top, Chinese below: `story.english = true` (`claudeDirector.js` lines 432-440). Shown from
  the line's start to 0.45 s after its end.
- **Phrases**: a line's phrases are found from its envelope (runs above 0.1 joined across gaps under 0.12 s:
  `planning/clip01/pauses.mjs`, `plan.mjs`), so a cut can land on a word.
- **Sound**: every clip has its soundtrack, made and measured as §10 says (the user, 2026-12-03). Each clip writes its
  AMBIENCE, SFX, CROWD and MUSIC cues as data with times (`SOUND` in its `clipNN.js`), mixed by `clips/sound.js` (the
  sound rules of STORY.md: a historical epic, real materials, no game sounds, no sliding synths, no low booms).
- **Text on the picture**: the chapter cards (`ON SCREEN` in a STORY.md) are drawn by `common.js chapterCard(ink, t, {
  at, len, en, zh, band })` from the film's `overlay` (NEW; `clips/INVENTIONS.md` row I-04): centred, English (Georgia 40 px)
  over Chinese (Microsoft YaHei 30 px), on a soft dark band, 0.5 s in and out. Never under a subtitle. `band` is the
  band's top and bottom as fractions of the height (default `[.395, .605]`, the middle); a card goes over the sky or the
  far land, never over what it names (clip 1 passes `[.055, .265]`: round 01's review, F-07).

---

## §5 The code and the commands (every clip)

| What | Where |
| --- | --- |
| What every clip shares | `src/cinema/broken-blocks/episode-1/clips/common.js`: `buildWorld({ keep })`, `RANGES`, `seaPlane(stage)`, `LIGHT_I` and the other chapters' lights (§6), `SCENE_LIGHT`, `lightOf(key)`, `applyLight(stage, L, key)`, `makeFigure(id, k, { faces, name })` (buildEntry on the cast index), `gameMob(stage, type, { at, yaw })` (§3.4), `chapterCard(ink, t, o)`, `REALM_FLAGS`, `realmFlag(scene, realm, middle, o)` and `poleFlag(scene, realm, at, o)` (§7), `mist(scene, box, layers)`, `swallows(scene, centres, n)`, an `offLens` filter (as `crowdShotsFilm.js` line 153), `FPS = 30`, `G0`. Clip 1's plan (§6.6) says what each does; a later clip adds its own and says so here |
| A clip | `src/cinema/broken-blocks/episode-1/clips/clipNN.js` (first line: `import '../../../cineCanvas.js';`, film/README.md "Loading fast"); its `story` sets `fadeIn: 0, fadeOut: 0` unless its plan and its neighbour's agree on a dip to black (§10.4) |
| Its page | `broken-blocks-1-clipNN.html` at the top of the repository, as `skilltest-crowd-shots.html` is made: one `<script type="module" src="/src/cinema/broken-blocks/episode-1/clips/clipNN.js">` |
| Inventions | `src/cinema/broken-blocks/episode-1/clips/INVENTIONS.md` (new; never the old episode's) |
| Its bundle | `EP/theater_mode_clips/theaterN/` |

```powershell
# the bundle the user watches (ALWAYS --in-place: the folder holds STORY.md and ANNOTATED_STORY.md)
node film/scripts/heavy.mjs node film/scripts/build-theater.mjs broken-blocks-1-clipNN.html --in-place --out="outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/theaterN"
# a quick look while building (never a review copy)
node film/scripts/heavy.mjs node film/scripts/build-theater.mjs broken-blocks-1-clipNN.html --in-place --draft --out="<same>"
```

- Every page load goes through `film/scripts/heavy.mjs`, detached, with a progress log; at most one of this movie's
  page jobs at a time (two at once slow each about four times, film/README.md "Loading fast").
- **A clip builds only its own set** (film/README.md, "A clip is a film set"): `buildWorld({ keep })` drops every chunk
  whose centre is farther than `keep.far` (default 80 m) from every lens position the clip samples at 6 a second
  (`keep.lenses`); the figures, props, mounts and armies are only those its shots show. A clip whose lenses see the
  whole world (clip 1's aerials) keeps every chunk.
- **The checks**: none before the user has seen a clip (BARS.md, "Before the user has seen a clip"); after approval,
  each with `--nodraw` (film/README.md "Running the checks fast").
- **Never** `npm test`. Tests a clip adds go in `scripts/test.mjs`'s groups.

---

## §6 Light and colour by chapter (every clip)

`natural` is the look of every shot unless its row says otherwise (CINEMATIC_LOOK.md; the user's rule of 2026-11-26).
The film sets its own light once with `applyLook` (sun, sky, fog) and the rig is `createLookRig(stage, { default:
'natural' })`; a shot names `look: { name: 'natural', subject }` with **no `time` and no `sun`**, so natural keeps the
film's own light and adds the lens, a weak fill and soft shadows (`cineLook.js` lines 210-216). Close shots of faces
add `expose: true`. A named look only where the row says the story's setup matches it very well.

**A face turned from the sun (every clip of chapter I).** SUN_I stands at bearing 149: a vertical face turned toward
bearing b takes cos 58° × cos(b − 149) of it, so any face turned west, north-west or north (b 240-60) is in shade, and a
face turned south-east to south-west (b 100-200) is lit. Two figures facing each other cannot both be lit. Block the
figure the shot is about with its face in the sun's half where the story allows (clip 1: Ignis stops north-east of the
man he stares at, facing bearing 236, and walks on toward the lens facing bearing 174); give the face that is still in
shade CINEMATIC_LOOK's limit-5 bounce, the warm light off the ground (a light the scene has):
`look: { name: 'natural', subject, expose: true, bounce: { color: '#f2c8a8', intensity: .5-1, az: 20, el: -8 } }`.
`side: 'face'` does nothing under the film's own light (the rig takes the side from the scene's sun: `cineLook.js`
`frame()`). (Round 01's review of clip 1, F-02.)

| Chapter | Story (When / Light) | The sun or source (toward it, +z south) | Look |
| --- | --- | --- | --- |
| I, outside (clips 1, 2) | Oath Day, a clear morning at the end of summer; "a high, clear sun, with each realm in its own weather" | **SUN_I = [0.27, 0.85, 0.45]** (bearing 149, 58 degrees up: late morning), colour `#fff0d6`, intensity 3.0 | natural; each realm's weather by its scene's fog (clip 1, §4 of its plan) |
| I, the throne hall (clips 3, 4) | sun slanting between the columns; the emerald's green glow | SUN_I; the emerald a declared `lamp` source | natural (`time` from the film's light; the emerald's light as a practical) |
| II (clip 5) | late afternoon; a low gold sun from the west; the beacon's glass gleaming | west, about 15 degrees up | natural (goldenHour only if its low sun stands behind the figures as the lens sees them) |
| III (clips 6, 7) | warm afternoon sun through cherry blossom; columns of light | south-west, 35 degrees | natural |
| IV (clip 8) | that evening: lanterns, torches, the emerald, windows blue with dusk | lanterns and torches as sources | natural, `time: 'interior'` with sources |
| V (clips 9-12) | night, moonrise to dawn: the moon, a torch, a lantern, then the beacon's pillar; each realm's own light | the moon, the fires | natural `time: 'night'` with sources (N-12: a night reads, mean brightness ≥ 0.16) |
| VI (clip 13) | the beacon's fire at night; dawns gold, pale, then overcast | | natural night, then `dusk`, then `overcast` |
| VII (clips 14-18, 0) | dusk under a bruised sky; then night with fires, the moon behind smoke, the beacon's pillar; the last hour before dawn | fires, the beacon | natural night with sources; `backlitFire` or `siegeNight` only where flames stand behind the figures |
| VIII (clips 19-21) | a grey dawn through smoke; plain daylight; small windows and candles; each realm in its own light | | natural `overcast`, `day`, `interior` |

**The draw budget** (THEATER_MODE.md, "Keeping the frame rate"): no shot over **700 draw calls** a frame, no figure over
**60**. Every full figure is compacted once, last: `compactCast(cast, { rig, skipHidden: true })` after every figure
is built, dressed, surfaced and armed. Crowds are instanced copies already. A flag (`flag` in the sets) is two draws.

---

## §7 Banners (every clip that flies one)

`flag(scene, at, colour, EMBLEMS[e], h, { w })` from `brokenSetsGemini4.js` (a cloth that waves: call
`g.userData.update(t, wind)` every frame). The realms' colours are their wool banners in the sets; the emblems are
chosen here (NEW, settled by the user on the first clip's stills):

| Realm | Cloth | Emblem |
| --- | --- | --- |
| The Citadel | red `#8e1814` | `crown` (gold) |
| Qin | red `#7e1a16` | `sun` |
| Chu | cyan `#1a8e9c` | `wave` |
| Qi | blue `#2a5ab0` | `anchor` |
| Yan | light grey `#9aa0a8` | `owl` |
| Jin | purple `#5a2a7a` | `jin` |

N-10: a banner never crosses a face; turn it (`g.rotation.y`) or move it until a still shows the face clear.

---

## §8 Rules every clip carries

From `film/guides/CREATE_ANNOTATED_STORY.md` section 7, `film/README.md`, BARS.md and the user's notes (NOTES.md).

1. **Game and skills first.** Every block, item and mob the game has is the game's; every action, lens and light is a
   closed skill's; anything made by hand has its row in `clips/INVENTIONS.md` (what, where built, what was looked for
   in the game and the skills, why none fits).
2. **The picture shows what the words say**, when they are said; a list is a montage; nothing over 3 s of still picture
   under a line.
3. **At most five in focus**, each acting, each sharp, each with an acting face unless the cast designed it without
   one; five is a ceiling. The rest soft, small or out of the frame. A lone figure only when the story isolates him.
4. **A big view of a group** moves on every frame, about 2.7 s, no face readable (a head under 40 px of 1080, or
   blurred by more than 12% of its width), then a switch to five or fewer.
5. **Bodies act**: anticipation about 9 frames, a strike of 3-5, a living hold, a settle; nobody a statue for 8 frames;
   arms straight at the end of a reach, folded in a carry; walks from a route (`cineGait`), never x/z by lerp.
6. **Faces act from a `faceScript`**: a change in 4-8 frames with the head moving, never on a cut; blinks at a human
   rate; lords stern, never cute (N-02); every human nose short (N-26); hair like Steve's unless the story says (N-04).
7. **Held things**: the game's item at the game's size (N-06, N-08), carried as the user chose (N-07, N-18), never
   through the body or across the face (N-03), crossbows by the stock (N-05, N-09).
8. **The camera**: never inside a body, a crowd, a wall or a tent; nothing within 2.2 m covering more than 30% of the
   frame; a move on every hold; dialogue shots 2.5-4.5 s; nothing over 6 s outside a held moment.
9. **Light**: `natural` (§6); nothing burnt white; a face read.
10. **The cast looks as on its cast page** in every clip; a change needs a strong story reason, is designed, and goes on
    cast.html.
11. **Nothing from the old episode** (B-01).

**Conflicts for the user, carried by every clip until settled**

- **C-1. Painted faces on figures the story makes act.** Ignis, Vira and Tusker are lords with lines and close-ups
  (Ignis: clips 1, 3, 4, 9, 12, 21; his last line in clip 21), but the cast gives them painted faces (`canAct` false:
  glowing eyes, or red). FACIAL_ACTING.md wants the acting face on every figure in focus unless masked. Clip 1 keeps
  Ignis's painted face (the cast look stays) and plays his stare with the painted face's `stern` and his body; the user
  decides whether lords with glowing eyes get acting faces with glowing irises (a cast change, on cast.html first).

---

## §10 Sound (every clip)

Every clip's bundle now carries its soundtrack (the user, 2026-12-03: "clip 2 should also have sound track created and
the review should include sound track too"). Clip 1's is the model: `EP/sound/clip01/SOUND.md` says what was made and
measured. **The sound-effects skill has no test** (film/README.md, "Skills you cannot use in a movie"):
`film/guides/SOUND_EFFECTS.md` is the reference for `epicSound.js`'s calls and the mix, and the user's ears are the
judge. Each clip works in `EP/sound/clipNN/`.

### 10.1 The voices

- **The lines module** is `clips/voices.js` (the rebuild's own; never the old episode's story module): `VOICES` (one
  entry per character for the whole movie: `model` and `voice`, or `gm` for Gemini 3.8 Flash TTS; `gmAge`, `persona`,
  `why`), `MOODS` (a scene's mood), `ACT` (a line's direction), `LINES` (**only lines that have no recording yet**,
  each a new id) and `REUSED` (the earlier recordings a clip plays as they are).
- **A character's voice is chosen once, by audition** (film/README.md general guideline 14): put the character's line
  and two or three candidates (an OpenRouter speech model and voice each) in `AUDITION.clipNN`, then
  `node src/cinema/broken-blocks/episode-1/clips/voiceAudition.mjs clipNN [who ...]`. It records each take, levels it,
  lets a listening model (`google/gemini-3.8-flash`) score them blind three times and writes
  `EP/sound/clipNN/audition/index.html` (play them side by side) and `audition.json` (scores, what was heard, the
  spend). One pass's scores of the same take differ by up to 7 points, so the mean ranks them and the user's ears
  choose. The choice goes into `VOICES` with its reason and into CONTINUITY.md §4.4. The models and their voices:
  `GET https://openrouter.ai/api/v1/audio/speech/models`; their prices: `GET /api/v1/models?output_modalities=speech`.
  The narrator is one voice through the movie, and a character keeps his voice from clip to clip.
- **Recording a line**: give it a new id in `LINES` (`who`, `scene`, `en`; `words: false` for a sound without words),
  back up `public/cinema-broken-g4/audio/manifest.json` to `EP/sound/clipNN/`, then
  `node scripts/narrate-claude.mjs broken-blocks-1-clips --tts=openrouter <id> ...`. It sends each line with its
  character's voice, `persona`, the scene's mood and the line's `ACT` (Seed-TTS, Qwen, Gemini: written instructions;
  ElevenLabs: an inline tag: `direct` in VOICES), trims and levels it, and writes `<id>.wav` (48 kHz) and its manifest
  entry (merged; `voice` names the model and voice). **Never put an id that already has a recording in `LINES`**: a
  line whose words or direction differ from its recording's is voiced again under the same id, over the old wav.
- **Sounds without words** (a bark, a grunt, a cry) are recorded the same way and are not subtitled; the clip's
  STORY.md and `S/STORY.md` say what is heard (clip 1: Ignis's *"Hah!"*, the Legion's *"Hut!"*). A crowd is a few men
  recorded one by one and layered by the mix (`crowd`, §10.2).
- **Sounds a sound model makes better than synthesis** (birds, gulls, frogs): an entry in `SFX_TAKES`
  (`clips/sound.js`), recorded by `node src/cinema/broken-blocks/episode-1/clips/sfxTakes.mjs [id]` (ByteDance Seed
  Audio 1.5, about $0.0014 a second) into `public/cinema-broken-g4/sfx/` with a listening model's note of what is in
  it (no voice, no music). Ask with a plain description of the place: prompts that said "no voice, no music" failed
  with the provider's 500, and with a voice named one prompt was read aloud as speech.
- **Privacy**: OpenRouter gets only the line, its direction and the voice settings (or a place's description).
  Recordings stay out of git (`public/cinema-*`).

### 10.2 The sound as data

- **`SOUND` in `clipNN.js`**: one row a cue, `{ kind, recipe, at | from, to, gain, pan, meaningful }`. `kind` is the
  STORY.md mark (VOICE, CROWD, SFX, AMBIENCE, MUSIC); `gain` is in dB against the recipe's own level; `from`-`to` are
  the shots' cut times (`S_` in clip01.js), so each sound is cut on its picture.
- **The recipes** (`RECIPES` in `clips/sound.js`), built from epicSound's acoustic layers (noise bands, struck
  partials, plucked and bowed strings; never a pitch sweep, a boom or a low ring):
  - ambience: `wind`, `bells`, `lava`, `flags`, `surf`, `anvil`, and `take` (an `SFX_TAKES` recording, cut to its shot);
  - story: `voice` (a recording at its cue, its first loud sample on `at`), `crowd` (each man's take twice, 0.25-0.7
    semitone up and down, all inside 30 ms, spread across the field), `crossbowRaise`;
  - added for clip 2: ambience `takeLoop` (a take too short for its shots, played in passes crossed back into
    itself), `quill`, `snowSteps`, `hooves`, `bellows`, `forgeFire`, `drill`; story `takeSlice` (a slice of a take put
    on its cue: a creak, a howl), `frogTongue`, `frogGulp`, `coin`, `bite`; and in clip 2's round 01 fix, story
    `takeSplice` (pieces of a take joined with crossfades, on one cue) and ambience `takeHits` (one slice of a take on
    each of a list of times: a recorded anvil blow on each stroke, an oar's catch on each stroke). The clip-2 synthesised
    yard foley (`anvil` under words, `bellows`) was heard by the listening model as sneakers and footsteps: a recorded
    take, sliced onto the picture's beats, reads better;
  - added for clip 3: story `voiceCut` (a recording on its onset, cut off `len` after it: the giggle stopped by a hand),
    `crowdVoices` (a few recordings layered as `crowd` does, with no chest grunt under them: the court's gasp) and
    `takeTone` (`takeSlice` through a high-pass and a low-pass: a take's boom under 90-150 Hz, which the listening model
    hears as "a cinematic impact", cut away). Every other story sound of clip 3 is a Seed Audio take on `takeTone` (the
    staff's three knocks, the ember, the silks, the chest), and its beds are takes on `take` and `takeLoop` (the
    banners, the procession, the court's murmur): recordings first, as clip 2's review taught. The listening model
    names a short sound (under 0.3 s) in a mix poorly and differently on each pass: ask it twice, and on the story stem
    alone too;
  - added in clip 3's round 01 fix (2026-12-04): `takeTone`'s `rate` (a sizzle played slower, its length with it);
    `takeLoopTone` (`takeLoop` through a low-pass, with `dips`: walla low-passed at 1.2 kHz in two copies a few seconds
    apart, so no word is understood, and the hall hushed between two beats); `crowdVoices`' `times` and `pans` (each
    voice on its own figure's beat and place in the frame); and the mix's `lineGain` (dB for a line by its id, for the
    characters' lines that stood over the narrator: clip 3's herald -2, two gifts -1.5, so each clip sits at -16 LUFS).
    A drum or a flag's thump under 150 Hz before the first line is heard as "a cinematic boom": a clip opens on its
    place, high-passed;
  - music: `strings` (chords, horns over some), `pulse` (low plucks and a hide drum).
  A new kind of sound is a new recipe there, never code in the clip.
- **What counts for the 3-second rule** (film/README.md general guideline 13): `meaningful: true` on the story's
  sounds (a line, a bark, a crowd's answer, a blow, the clack that is the story's action). Music, ambience and an
  animal in the background do not; an animal counts only when it serves the plot (the user, 2026-12-03).
- **Music** only where the story or the plan asks, from epicSound's orchestra (strings, horns, plucks, a hide drum).
  A music model (Lyria 3 on OpenRouter) is not used until the user says so.
- **Nothing heard that is not on screen**: a place's sound is the place in the shot; it changes on the cut.

### 10.3 The mix

`mixClip` in `clips/sound.js`, called by the clip's `soundtrack(opts)` with its `MIX`:
- **Stems:** voice (dry, 0 dB), story (-4 dB; a courtyard's room only, no hall), ambience (-13 dB), music (-15 dB);
  the ambience 6 dB and the music 8 dB down under every line (`SOUND_EFFECTS.md` §3); `master` set from the measured
  loudness (clip 1: -2 dB).
- **No compressor or limiter**: Chromium's look-ahead delays what passes through it by 6 ms against the picture.
  Loudness is set by `master` and measured.
- `soundtrack({ only: ['voice'] })` mixes one stem alone, for the measurements.

### 10.4 The joining rule

The user, 2026-12-03: "the clips should be non-overlapping at all and also has no gaps. When we render a full movie,
rendering each clip and put them together should produce the full movie" (film/README.md, "Making a movie clip by
clip").
- **Length**: exactly the picture's frames, to the sample: `frames: CUT.reduce((n, c) => n + c.frames, 0)` (clip 1:
  866 frames, 1,385,600 samples at 48 kHz). Never `story.duration` times the rate: 28.867 s is not 866 frames.
- **No cue cut by the clip's start or end**: `mixClip` refuses a cue that runs past the end. A story sound's tail is a
  1.1 s room; the music's last note ends 2 s or more before the end, so its hall has died. Measured: each stem's last
  100 ms (§10.5).
- **No pre-lap** (a J-cut) into the next clip, and nothing of the next clip in this one.
- **Ambience at a seam** starts and ends at full level: the cut changes it. Only a 6 ms edge at each end of the mix,
  so the seam does not click. The sound comes up with the picture only where the picture fades in from black
  (`MIX.open = story.fadeIn`): clip 1, after clip 0's title over black.
- **No fade at a seam in the picture either** (the lead, 2026-12-03; film/README.md, "Making a movie clip by clip"):
  every clip's `story` sets **`fadeIn: 0, fadeOut: 0`**, written out (the director's defaults are 0.8 and 1.2), so a
  seam is a straight cut, unless the clip's plan, agreed with the neighbouring clip's plan, calls for a dip to black.
  The exception so far: clip 1's `fadeIn: 1.0`, after clip 0 ends on its title over black (CONTINUITY 6.4, P.7). The
  film fades only at its two ends and at a planned dip. Clip 1's `fadeOut: .5` was taken out on 2026-12-03 (its last
  15 frames were a fade to black: the picture's mean brightness 8 of 255 at 28.8 s); the cut into clip 2 (Chu) is
  straight.
- **The seam test**: `soundMeasure.py <dir> --next=<the next clip's mix.wav>` joins this clip's mix to the next one's
  and reports the joined length against the sum (no gap, no overlap), the sample jump at the seam against the 99.9th
  percentile of the second around it (a click), and the 20 ms levels over the seam (a dip). Without a next clip it
  joins the clip to itself.
- Clip N's silent end and clip N+1's silent start together stay at or under 3 s (CONTINUITY.md §6).

### 10.5 The measurements, from the rendered track

```bash
# From clip 4 on, one shared job for every clip (no job.sh copied into the clip's sound folder), started detached:
#   $p = 'C:\Users\pope1\.gemini\antigravity\scratch\Minecraft_in_browser\src\cinema\broken-blocks\episode-1\clips\soundJob.sh'
#   PowerShell: Start-Process 'C:\Program Files\Git\bin\bash.exe' -ArgumentList @(('"' + $p + '"'), '4', 'round') -WindowStyle Hidden
#   round = export measure listen (a change to the mix); all = export measure build frames draws check measure (the delivery)
#   then one call per 4.5 minutes: node film/scripts/wait-job.mjs --log="<EP>/sound/clip04/progress.log" --since=<n>
# measure, on its own (no browser; the job runs it with --next and --bundle when they exist):
python3.10 src/cinema/broken-blocks/episode-1/clips/soundMeasure.py "outputs/broken-blocks/episode 1 - Ashes of the Oath/sound/clipNN" [--next=<the next clip's mix.wav>] [--bundle=<EP>/theater_mode_clips/theaterN]
python3.10 src/cinema/broken-blocks/episode-1/clips/soundMeasure.py --compare <a.wav> <b.wav>   # an earlier clip unmoved (the job's verify)
# the listener, every story sound in one round (only the audio slices and the question go to OpenRouter):
node src/cinema/broken-blocks/episode-1/clips/soundListen.mjs "<EP>/sound/clipNN" --cues [--spans=a-b,...] [--q=named|all|words] [--tag=r2]
```
The job's `progress.log` carries a summary of each measure (the length, the loudness, the gaps, the story sounds under
12 dB over their beds, the seam, the sync), so a step's result is read once from the log; `measurements.md` holds the
tables and `listen/<tag>.md` the listener's answers beside what each slice means. A measurement the tools lack is added
to `soundMeasure.py` (or a new shared tool in `clips/`), never written as a new inline script in the clip's folder.
`measurements.md` and `.json`, and `sound-picture.png`:
- `check-film-sound`: `clean`;
- the length, exact;
- integrated loudness about -16 LUFS and the true peak under -1 dBTP (ffmpeg's ebur128);
- each shot's level, steady;
- the voice over the ambience and over the music under each line;
- the meaningful sounds and every gap, read from the voice and story stems (20 ms windows over -45 dBFS): no gap over
  3 s, inside a line or between; the silent start and end as the plan says;
- **each story sound on its own**, in 10-20 ms windows of the story stem across its cue: two sounds meant to be
  heard apart (clip 1's clack and the grunt 20 ms after it) are two peaks with a dip between, within a few dB of each
  other. At first clip 1's clack was 17 dB under the grunt: it would have been heard as the grunt's onset, not as
  wood (fixed in `crossbowRaise`, 2026-12-03);
- **each story sound over its beds** (`storySounds` in the table): where it really starts against its cue, its loudest
  10 ms, the beds in the 300 ms before it and how far it stands over them, and the voice at its peak;
- each stem's last 100 ms;
- the seam;
- with `--bundle`, **the sync**: the bundle's `soundtrack.mp3` decoded and matched against `mix.wav` (lag, and whether
  it is this mix at all).

The picture: a spectrogram of the mix and the waveform of each stem, with the cuts, the lines, the story sounds and
the gaps marked.

### 10.6 The bundle

- `node film/scripts/heavy.mjs node film/scripts/build-theater.mjs broken-blocks-1-clipNN.html --in-place
  --out="<EP>/theater_mode_clips/theaterN" --audio="<EP>/sound/clipNN/mix.wav"`: `soundtrack.mp3` (192 kbps), whose
  stream is the picture's clock. A rebuild without `--audio` keeps it, so after any change of timing or sound the mix
  is exported and measured again and passed with `--audio`.
- **The picture unchanged**: `bundleSound.mjs <bundle> "<EP>/sound/clipNN/bundle" --tag=before` before the build,
  `--tag=after` after it, then `bundleSound.mjs "<EP>/sound/clipNN/bundle" --compare=before,after`: ten frames,
  each a finished still, pixel for pixel. The picture (rows 90-640 of the 1280x720 screen, `--rows`) must be
  identical; the whole screen differs only in the badge at the top right, which prints the frame rate measured live
  (in clip 1, x 1101-1179, y 59-65). `check-theater-draws` must still say `clean`.
- **In sync**: `bundleSound.mjs` (`--tag=after`) plays a stretch with the sound and records the sound's clock and each
  subtitle as it comes up; the bundle's `soundtrack.mp3`, decoded by ffmpeg, is matched against `mix.wav` to the sample
  (cross-correlation over a few windows: the first line, each story sound, the end); the frame drawn at each story
  sound's time is looked at (clip 1: `bundle/raise-at-the-clack-t026380.png`).
- The `# Moved` pointers in the bundle (STORY.md, ANNOTATED_STORY.md) stay.

---

## §9 Changes to this file

| Date | Clip | What changed |
| --- | --- | --- |
| 2026-12-03 | 1 | written |
| 2026-12-03 | 1 (builder) | `common.js` as built: `buildWorld()` also merges the near land into 64 m blocks (`armyRushBattleSet.mergeLand`, the army-rush-battle test's, for the draw budget) and returns `{ stage, meshed, land, groundAt, landHeight, sea }`; `applyLight(stage, L, key)` (applyLook with the scene's fog and focus from `SCENE_LIGHT`, then the far ranges put back in their own colours, which `applyLook` paints all one colour (`setHills`), and the sun's shadow box sized to the scene); the sea plane is in the meshed water's blue family (`0x2f5aa8`, opaque: the meshed water is `0x3a68b8` at .84 over a sand floor; settle on a still), not `0x3f76e4`; `makeFigure(id, k, { faces, name })` (`faces: false` keeps the kit's painted face: a crowd's template); `poleFlag(scene, realm, at, o)` beside `realmFlag`; `REALM_FLAGS` holds §7's table; `offLens` is one line |
| 2026-12-03 | 1 (round 01 fix) | `buildWorld()` merges the far ranges' boxes (one mesh per range, its own material) and the clouds (one mesh) after `addSkyAndHorizon` (`mergeHorizon`; `stage.horizonMerge` = `{ before, after }`): F-16. `chapterCard` takes `band` (§4). `SCENE_LIGHT.landAir` fog 200-560 → 300-680 (it washed S05's lower half white; the camera's `far` is 700). §6: "A face turned from the sun" (the bounce; `side: 'face'` does nothing under the film's light) |
| 2026-12-03 | 1 (builder) | `buildWorld()` also merges the water: meshWorld adds each chunk's water as its own mesh at the scene's top (outside `chunkMeshes`, so `mergeLand` leaves it), about 140 draws in every aerial; `mergeWater(stage, mat, cell = 64)` merges the meshes of that material by 64 m cell (render order and shadow kept); `buildWorld` returns `water: { before, after }` with the rest |
| 2026-12-03 | 1 (sound) | §10 Sound written (the voices: `clips/voices.js`, `voiceAudition.mjs`, `narrate-claude.mjs broken-blocks-1-clips --tts=openrouter`, `sfxTakes.mjs`; the mix: `clips/sound.js`; the joining rule; the measurements: `soundExport.mjs`, `soundMeasure.py`; the bundle: `--audio`, `bundleSound.mjs`); §4 "Sound" points to it |
| 2026-12-03 | 1 (sound) | §10.4: no fade at a seam in the picture (every clip `fadeIn: 0, fadeOut: 0` unless a planned dip; clip 1 keeps `fadeIn: 1.0` after clip 0's black title, its `fadeOut` now 0); §5's "A clip" row points to it. §10.5: each story sound measured on its own. §10.6: the picture compared without the frame-rate badge; the mp3 matched in windows |
| 2026-12-03 | 2 (builder) | `common.js`: `SCENE_LIGHT` rows `chu`, `chuWide`, `qi`, `qiWide`, `yan`, `jin`, `jinWide` (each realm's close shots and big views: fog, horizon, the shadow box; clip 1's realm rows unchanged); `NUMBERED` builders `bogBoatman`, `qiMariner`, `qiScholar`, `yanScout`, `jinWarden`, `piglinBrute` for `makeFigure(id, k)`. Nothing clip 1 uses changed. Clip 2 sets `fadeIn: 0, fadeOut: 0` (§10.4) |
| 2026-12-03 | 2 (sound) | §10.2: the recipes added for clip 2 (`clips/sound.js`, additions only: clip 1's mix unchanged); `voiceAudition.mjs` takes a pair's `scene` (its mood from `MOODS`; clip 1's audition keeps Qin's). Clip 2's sound: `EP/sound/clip02/SOUND.md` |
| 2026-12-03 | 3 (builder) | `common.js`, by adding only: `SCENE_LIGHT` rows `hall` (the forum and dais: focus (29.5, 4, 8), fog 90-420, shadow box 30) and `avenue` (focus (29.5, 4, 45), fog 110-480, shadow box 60), both `place: 'citadel'`; the `NUMBERED` builder `courtier` (the cast's six courtiers, `C.courtier(k)`). Clips 1 and 2 use none of them. The hall's marks, the copy templates, the smoke and the emerald's light stay in `clip03.js` (CONTINUITY 7.2) |
| 2026-12-03 | 3 (sound) | §10.2: the recipes `voiceCut`, `crowdVoices` and `takeTone` (`clips/sound.js`, additions only: clips 1 and 2 mix as before), the clip's story sounds and beds as Seed Audio takes. Clip 3's sound: `EP/sound/clip03/SOUND.md` |
| 2026-12-04 | 3 (sound, round 01 fix) | §10.2: `takeTone`'s `rate`, `takeLoopTone`, `crowdVoices`' `times` and `pans`, `mixClip`'s `lineGain` (`clips/sound.js`, additions only: clips 1 and 2 pass none of them). Clip 3's fix: `EP/sound/clip03/SOUND.md`, "Round 01 fix" |
| 2026-12-04 | the lead | §10.5: one shared sound job for every clip (`clips/soundJob.sh <clip> <steps>`, with `round` and `all`, waited on with `wait-job.mjs`); `soundMeasure.py` also measures each story sound over its beds, the bundle's sync (`--bundle`) and two tracks sample by sample (`--compare`); `clips/soundListen.mjs` sends every story sound's slice in one round (the user, 2026-12-04: "Implement your suggested improvement on sound agent"). Tried on a copy of clip 3's sound: its numbers as before, the sync aligned. |
