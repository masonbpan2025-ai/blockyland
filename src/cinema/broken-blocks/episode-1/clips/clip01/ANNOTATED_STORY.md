# Clip 1 · The Hallowed Citadel and the realm of Qin · ANNOTATED STORY

*(in git since 2026-12-03, the user's order; `film/README.md`, "Where files live". The clip's bundle, frames and sheets stay in `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/theater1/`.)*

*The Age of Broken Blocks*, episode 1, *Ashes of the Oath*, beats **I.1-I.3**. This is the plan a builder builds clip 1
from, written by `film/guides/CREATE_ANNOTATED_STORY.md` from this folder's `STORY.md` (the user's approved words), the
episode's `../BARS.md` and `../NOTES.md`, `../../CONTINUITY.md`, and what every clip shares, `../ANNOTATED_COMMON.md`
(cited as **COMMON §n**).

## 0. Header

- **Written** 2026-12-03 by clip 1's planner; fixed by round 01's builder (F-nn, `EP/build-critic/round-01/DELIVERY-clip01.md`).
- **Revised 2026-12-03, round 02** (this text), by round 02's builder, from the user's review of clip 1
  (`EP/build-critic/round-02/BUILDER-BRIEF-clip01.md`; `EP` = `outputs/broken-blocks/episode 1 - Ashes of the Oath`):
  - **The 3-second rule** (`src/cinema/broken-blocks/GUIDELINE.md` §0): never more than 3 s of picture without words.
    STORY's new I.3 is all under the narrator's one line. **Cut** from the plan and the code: the ravager (it is not in
    clip 1 at all), Ignis walking the front rank, the stare, the correction, the chin lift and the walk on to his beast
    (round 01's S13 `legionPass`, S16-S24). The clip went from 50.40 s and 24 shots to **30.30 s and 15 shots**.
  - **The places far apart** (GUIDELINE §0, CONTINUITY R28, `EP/build-critic/round-02/WORLD.md`): every realm and Qin
    mark is written in its place's own coordinates and moved with `K.placeAt(place, ...)`; the clip builds only the
    places it shows. From the Citadel no realm is seen; each realm's shot has only its own land behind it.
  - **The cast**: the Qin soldiers have hair now (`EP/build-critic/round-02/CAST.md`); nothing in this clip changes for it.
  - The plan before this revision is kept at `EP/build-critic/round-02/builder/ANNOTATED_STORY.before.md` (its numbers,
    probes and the cut business, for the record). Round 02's builder's delivery is `EP/build-critic/round-02/BUILD.md`.
- **Fixed 2026-12-03, round 02's fix** (`EP/build-critic/round-02/FIXER-BRIEF-clip01.md`, the critic's F-01 to F-15;
  the delivery `EP/build-critic/round-02/DELIVERY-clip01.md`): Qin's land as CROWD_SHOTS S1 (`passAndRise`) over
  lava channels with their glow (S11); the realms re-staged, each banner on its own building with its land behind it
  (S06-S10); the bark as an order with the arm before the host (S13); the raise against the sky from the sand and the
  clip's end on the four (S14 run on; **S15 cut**); the copies' sterner face and the nearest copies 4.2 m back; S05
  under the clouds; the land beyond the blocks at the blocks' scale; S03 raised over the moat; the beacon's crystal
  lit; `frameFor` in S12 and S13. The clip is now **28.867 s, 866 frames, 14 shots**; the card at 13.35-15.30 and
  `n-five` at 15.35. The plan before the fix: `EP/build-critic/round-02/fix/ANNOTATED_STORY.before.md`; the code's:
  `fix/clip01.before.js`.
- **Never from the old episode** (NOTES B-01): nothing here was read in or copied from its code, pages or folder.
- **The code wins.** Where this plan and the engine disagree on a signature, the code wins; the delivery says so.
- **Notation.**
  - `f12` is the 12th frame of a shot from `f0`; `t` or a bare number is clip seconds (the clip starts at 0, COMMON §5).
  - **Coordinates are each place's own** `(x, z)` in metres, **x east, z south**, or `(x, y, z)` with y up; the world's
    point is `placeAt(place, ...)` (the Citadel's offset is 0; Qin's (-2480, 32); CONTINUITY 3.0). Flat land is
    **y = 4** (G0, COMMON §1.1).
  - Bearings are degrees clockwise from north (-z). A figure's yaw: 0 north, π south, -π/2 east, π/2 west; to face
    bearing b, yaw = -b (COMMON §2).
  - A lens is `pos → look, fov` (vertical degrees, 16:9, letterboxed 38/720).
  - "Readable" = a head of 40 px or more at 1080 lines blurred by under 12% of its width (`cineCrowdShots.readableOf`).

## 1. Read-first rules

| What | Where |
| --- | --- |
| The clip's code | `src/cinema/broken-blocks/episode-1/clips/clip01.js` (first line `import '../../../cineCanvas.js';`) |
| What it shares with every clip | `src/cinema/broken-blocks/episode-1/clips/common.js` (§6.6) |
| The page | `broken-blocks-1-clip01.html` at the repository's top: a `#stage`, the controls, one module script; it says 30 s |
| Inventions | `src/cinema/broken-blocks/episode-1/clips/INVENTIONS.md` (§10.1; the cut rows are marked, not deleted) |
| The bundle | `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/theater1/` (it holds `# Moved` pointers beside the bundle) |

- **Imported read-only:** the engine (`src/cinema/claudeDirector.js`, `claudeStage.js`, `cineShots.js`,
  `cineCrowdShots.js`, `cineArmy.js`, `cineArmyBattle.js`, `cineActing.js`, `cineFaceAct.js`, `cineLook.js`,
  `cineCompact.js`, `cineFigureSurface.js`, `ironFigure.js`, `claudeFace.js`), the cast and the world as the cast and
  structure pages show them (`src/cinema/brokenCastGemini4.js`, `brokenSetsGemini4.js`,
  `broken-blocks/episode-1/brokenDressGemini4.js`, `brokenCastIndexGemini4.js`). **Never edited by this clip.**
- **Never opened:** the old episode's files (NOTES B-01 lists them).
- **Process:**
  - every page load through `node film/scripts/heavy.mjs`, detached, with a progress log; one page job at a time;
  - the bundle **always with `--in-place`**:
    `node film/scripts/heavy.mjs node film/scripts/build-theater.mjs broken-blocks-1-clip01.html --in-place --out="outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/theater1"`;
  - before the user has seen the bundle, the page checks are only `check-film-scenery.mjs` (its `elsewhere` kind, written
    for the user's complaint); the Theater checks `check-theater-draws` and `check-theater-shimmer` run on the bundle;
  - never `npm test`; no commit, push or deploy;
  - the plan and the code change together: a builder who changes a number here changes it in the code in the same step.

## 2. Decisions and interpretations

Every gap the story leaves is closed here. The builder never reads `STORY.md` to settle a doubt.

| # | The story says | The plan does | Why |
| --- | --- | --- | --- |
| D1 | Clip 0 ends in black; clip 1 opens on I.1 | **A fade from black, 1.0 s** (`story.fadeIn = 1.0`); the first picture is S01 already moving. The clip ends on a **straight cut** into clip 2 (`fadeOut: 0`, written out: the director's default is 1.2; it was a 0.5 s fade to black until 2026-12-03, when the lead ruled out a fade at a seam: film/README.md "Making a movie clip by clip", ANNOTATED_COMMON §10.4); clip 2 opens with `fadeIn: 0` | Clip 0 ends on its title over black, so the fade in is seamless. The clips joined end to end are the movie: a dip to black at every seam would be a flicker the story does not ask for |
| D2 | No title (clip 0 has it) | `noTitle: true`, `noEndCard: true` | The movie's title is clip 0's |
| D3 | "about 31 s" | **28.867 s, 866 frames, 14 shots** *(round 02's fix; round 02's build was 30.30 s and 15 shots, round 01's 50.40 s and 24)*. The three lines take 12.19 + 3.89 + 5.76 = 21.84 s; the four stretches without words, by the recordings, 1.10 + 2.06 + 2.51 + 1.36 = 7.03 s (§3.1) | The 3-second rule sets the length: every gap is under 3 s, and nothing is shown that needs more picture than the words around it give. The end is 1.36 s so that clip 2's first line can come within about 1.1 s of its start (F-10) |
| D4 | "Bells ring for the morning, and swallows wheel round the towers" | The bells are sound only (§6.7). The swallows: 10 dark specks wheeling round the gatehouse towers and 5 over the highway in S01 and S03 (`swallows`, I-02) | The game has no swallow; a parrot or a bat is wrong for a summer morning over a city |
| D5 | "Red and gold banners stirring on every tower" | A red cloth with the gold crown on a pole on each of the 12 wall towers, the keep's central tower and over the gate: 14 flags, 3 m wide, poles 6 m (I-03) | `flag()` is the sets' own waving cloth; 3 m reads at S01's 100-140 m |
| D6 | "white walls ... like something carved from a single block of marble" | The set's grey stone brick is kept; the lenses favour the quartz and gold (S02, S03, the keep) | The world is the user's (U-1) |
| D7 | "lava glowing between them" | **Five winding channels of lava** between the mesas (round 02's fix, U-3 answered "channels" by the critic: `brokenSetsGemini4.js` MORE.qin, I-21), banks of magma and black rock, none on the parade ground; a thin glow over every lava block (`LAVA_GLOW`, I-19), so they read as light against the red sand; in S06 and S11 the light is a declared `fire` source | STORY I.3 changed with it ("channels of lava"). The mesher's lava is the red sand's orange at noon: without the glow the channels did not read (scout r1) |
| D8 | I.2: "each realm's banner flies from one of its own buildings, close and large, over its own land, with the land's mark behind it" | **Five shots of 33 frames (1.10 s) each**, W, SW, E, NE, N, from "stood" (about 16.16) to 21.667: each banner flown from the realm's own building near the lens, 25-35% of the frame's height in a side third, the realm's landmark behind it against its own horizon (round 02's fix, F-02; §5 S06-S10). The five open on one phase of the swing (`swingClock`) and each lens pushes 1.3 m | "A list is a montage" (STORY_CONSISTENCY). The critic (F-02): from 22 m off and 8 m above, the banner was a tenth of the frame on a tower top beside a white beacon block in every realm, and the land was cut off; a banner this close names the realm by its colour and emblem at once, and the landmark behind it names the land |
| D9 | Chu is "a misty swamp" | Two soft sheets of mist over Chu's water (I-06), in Chu's place, and `realmChu`'s fog 25-160 m | A realm "in its own weather" (Chapter I's Light) |
| D10 | "a golden port in the east" | Two ships with golden sails at Qi's piers (`ship`, the sets' own), in Qi's place | The set's `ship` exists; only its place is chosen |
| D11 | ON SCREEN "I · The Hallowed Crown · 一 · 天子之冠" | **The chapter card from 13.35 to 15.30** (1.95 s, 0.4 s in and out; round 02's fix, F-10), inside the gap between `n-open` (its recording ends 13.29) and `n-five` (**15.35**), over the frame's top band (`band: [.055, .265]`) | GUIDELINE §0: "A chapter card plays inside one of these gaps". The gap is 2.06 s by the recordings: the card fills it and `n-five` follows it at once |
| D12 | "the Legion's crossbowmen, in charcoal and red, stand in ranks" | **100 men in 8 ranks of 13** facing east, 1.15 m apart, ranks 1.4 m apart, before the blackstone gatehouse: front rank on Qin's x -80.0, z 0.60-14.40. **96 are copies** of the cast's Qin soldier (`createSurfacedArmy`); **cols 9-12 of the front rank are full figures** with acting faces (`qin9`..`qin12`): the only men a close lens reads (§3.9). Each soldier has hair (CAST.md) | 100 is the old story's number, kept; copies have painted faces and are never among the few in focus |
| D13 | "On 'his Redstone Legion', Ignis barks once, his free arm thrown up and out over the ranks" | The bark is an order (round 02's fix, F-04): breath in, chin down, **the left arm drawn in to the belt** (9 frames); on **E.BARK = 25.75** the chest up, the chin out, the mouth wide (his painted face's `fierce`) and **the left arm thrown up and out, straight** (BODY_ACTING S3's order: `reach(ignis, ..., { side: 'L', toward: [-.3, .9, .3], extend: 1 })`), held 10 frames, settled to `stern`. Filmed with his host behind him (S13). Not recorded: U-5 | CROWD_SHOTS S3: the order is given before the host that answers it; an order with the arms in the carry read as a man shouting (F-04). A wordless bark does not count as words (GUIDELINE §0) |
| D14 | "the ranks raise their crossbows in a single motion, upright, their tops above their heads. The raised crossbows hold for a moment against the sky" | **A drill raise past the carry** (round 02's fix, F-05): every man's crossbow from at ease (leaning forward 46°, the forearm lowered) up, the upper arm 0.7 rad above the carry and the elbow opened by as much (`RAISED`, I-09), so the crossbow stands upright with its top above the head; each man's strike from **E.RAISE = 26.33** (`(col + 2 row) mod 3` frames plus half a frame of hash); anticipation 3 frames, strike 3, a settle of 4 with each man's own small overshoot. Then held, eyes front, the breath going on, **filmed from the sand against the sky** to the end (28.867) | Discipline is the point of Qin; the spread and the settles keep it from being one frame (U-7). The carry's raise travelled too little to read (F-05) |
| D15 | ~~"A ravager stamps and snorts"~~ | **Cut 2026-12-03 (3-second rule).** No ravager in clip 1: not built, not drawn | STORY I.3 changed: "the ravager: it is not in clip 1 at all" |
| D16-D19 | ~~Ignis walks the front rank, stops, stares; the man corrects his crossbow; Ignis says nothing, lifts his chin, walks on to his beast~~ | **Cut 2026-12-03 (3-second rule).** Ignis stands at his mark the whole clip; the four soldiers only stand, raise and hold | STORY I.3 changed: with nothing more to say over them, they ran 20 s with no words |
| D20 | "a high, clear sun, with each realm in its own weather" | `natural` on the film's own light: the sun from bearing 149 (SSE), 58° up (`LIGHT_I`, COMMON §6); fog and haze per scene and per realm, each at its place (§3.3). No named look | A plain clear day: no named look matches better |
| D21 | Ignis's face | His cast face is painted (glowing eyes: `canAct` false) and stays so (the cast look stays): `D.expressions('ignis', ...)`, `stern`, and `fierce` for the bark. U-2 (COMMON C-1) | The cast page is what the user approved |
| D22 | "with Warlord Ignis in front of them" | **Ignis stands 4.6 m in front of the front rank's middle, at Qin's (-75.4, 9.0), facing bearing 115** (east-south-east, out over the field the way his men face, yaw -2.007), his back to his men. His face takes cos 58° × cos(149 − 115) = **+0.44** of the sun (round 01's mark, facing west to the Legion, took −0.27 and was lit only by the bounce). 3.6 m south of the east tent's corner (Qin's (-74, 5)), so the lenses on his near side stand clear of it | CROWD_SHOTS S3: the one who gives the order stands before his host, facing out, and the host answers behind him; round 01's F-02: "Ignis's face blocked into the sun's half" is kept by blocking, not only by the bounce |
| D23 | I.2: "from the Citadel none of them can be seen" | The old `fiveHorizons` (the five realms round the city from the air) is **`beyondWalls`**: the same high lens, rising, now on the city alone on its green plain, the beacon's mountain behind it, the plain and the blue hills out to the horizon. It carries the card and then "Around it" | WORLD.md §8 left the shot to the plan: the city alone says "far beyond the walls" before the realms appear each in its own land |
| D24 | "Places far apart" (GUIDELINE §0) | `K.buildWorld({ places: ['citadel', 'qin', 'chu', 'qi', 'yan', 'jin'] })`: the Ash and the Eastern Keep are not built. Every mark and lens of a realm is written in its own coordinates and moved with `placeAt` | Build only what the clip shows (WORLD.md §8) |

## 3. Globals

### 3.1 Film

| Item | Value |
| --- | --- |
| Length | **28.867 s = 866 frames at 30 fps**, 14 shots (§4; round 02's fix) |
| **The longest stretch without a meaningful sound** (film/README.md guideline 13, widened 2026-12-03 from "words") | **2.51 s, from 19.24 (the end of `n-five`'s recording) to 21.75 (the start of `n-five-qin`)**, over S09-S10 (Yan and Jin): no story sound covers it (the banners' flap is ambience). The table below; measured on the bundle by `EP/build-critic/round-02/builder/wordless.mjs` (the lines' starts as built and their recorded durations) |
| Stretches and the sounds that cover the clip | **silent start 1.10 s** (0 to `n-open`; the morning bells are ambience) · `n-open` 1.10-13.29 · **2.06 s** (13.29-15.35: the card) · `n-five` 15.35-19.24 · **2.51 s** (19.24-21.75) · `n-five-qin` 21.75-27.51, with the story sounds inside it: Ignis's bark (25.75), the clack of the raise (26.38), the Legion's grunt (26.40) (§6.7; as measured on the mixed track: `EP/sound/clip01/measurements.md`) · **silent end 1.36 s** (27.51-28.867). Clip 2's silent start may be at most 1.64 s; it is 0.60 s (CONTINUITY §6.1) |
| Story options | `{ id: 'broken-blocks-1-clip01', title: '镐京与秦', englishTitle: 'The Hallowed Citadel and the realm of Qin', noTitle: true, noEndCard: true, english: true, fadeIn: 1.0, fadeOut: 0, duration: E.END (28.867), fps: 30, posterTime: 12.4, lines: LINES (§6.2), labels: [] }` |
| Director | `createDirector({ story, stage, cast: [ignis, qin9, qin10, qin11, qin12], audioDir: 'cinema-broken-g4' })`; only Ignis's painted face is the director's; the soldiers' faces are the `faceScript`'s (§6.4) |
| Sound | the soundtrack is in the bundle (2026-12-03; COMMON §10): the cues are data (§6.7), mixed by `clips/sound.js` |
| Theater config | `from/to` default 0 and 28.867 |

### 3.2 The field

The places this clip shows are built (D24). Qin's parade ground, in **Qin's own coordinates** (`planning/clip01/voxels.mjs`
measured them in the packed world; WORLD.md §7 proved they stand on the same blocks in the apart layout):

```
          x: -100        -92 -89.8      -84    -80        -75.4  -74   -70      -59..-54
z  -10 .. -3   [==== blackstone wall (y 4-13) ====[ GATEHOUSE x -88..-80 to y 18, beacon (-84,20,-8) ]==== wall ====]
z   -3        red banners at x -98, -93 (wool, gold at y 9)                        banner x -73
z  0 .. 4     [TENT x -97..-93]                                              [TENT x -74..-70, to z 5.0 m]
z  0.6                         L L L L L L L L L L L L L   front rank: x -80.0, cols 0..12 (z 0.60 .. 14.40)
z  7 .. 11    [magma z 7, LAVA x -96..-94, z 8..11]       (8 ranks, 1.4 m apart, to x -89.8)   [MESA x -59..-54, z 7..12, to y 10]
z  9.0                                                    A = Ignis (-75.4, 9.0), facing bearing 115
z 10.95..14.4                                       cols 9-12 = FULL FIGURES (qin9..qin12)
z ≥ 15        red sand (in the apart layout Qin's own land fills its box; no mangroves: they were Chu's corner of the packed world)
```

- **The Legion** (`cineArmyBattle.makeUnit`): `makeUnit({ id: 'legion', side: 'qin', rows: 8, cols: 13, n: 100, anchor: placeAt('qin', [-80.0, 7.5]), facing: [1, 0], spacing: 1.15, rowGap: 1.4, jitter: .04, seed: 7, knots: { share: 0, size: [4, 6], ahead: [0, 0] }, tall: [.98, 1.02] })`.
  Front rank z by column: 0: 0.60, ... 9: 10.95, 10: 12.10, 11: 13.25, 12: 14.40. Copies stand by
  `cineCrowdShots.standing(unit, t, { y: 4 })`, less the slots `legion:9`..`legion:12`, where the full figures stand.
- **Ignis**: mark A, Qin's (-75.4, 9.0), yaw -2.007 (bearing 115), the whole clip (D22).

### 3.3 The light

- **The film's own light, set once** by `applyLook` through `common.applyLight(stage, LIGHT_I, key)` and kept by the rig
  (`createLookRig(stage, { default: 'natural' })`; every shot `look: { name: 'natural', subject }` with no `time` and no
  `sun`). Close shots of a face add `expose: true`.
- `LIGHT_I` (COMMON §6): the sun **bearing 149 (SSE), 58° up**, `0xfff0d6`, 3.0.
- **Fog, focus and haze by scene or shot** (`SCENE_LIGHT` in `common.js`; each row has its `place`, and `lightOf` moves
  its focus there):

| Scene / shot | Place | focus (own coordinates) | fogNear-fogFar | horizon (fog's colour) | Settle |
| --- | --- | --- | --- | --- | --- |
| `citadelAir` S01-S04 | citadel | (28, 4, 32) | 120-520 | `0xcfe0f2` | the beacon's peak at 160 m reads, paler than the city |
| `landAir` S05 | citadel | (10, 4, 0) | 300-680 (camera `far` 700) | `0xd6e2ee` | the plain and the hills to the horizon; no hard edge of the ground |
| S06 `realmQin` | qin | (-84, 4, -6) | 90-420 | `0xe2c9a8` (warm dust) | the wall's black still black |
| S07 `realmChu` | chu | (-70, 4, 38) | 25-160 | `0xc8d4d0` (mist) | the tower's flag readable through the mist |
| S08 `realmQi` | qi | (111, 4, 24) | 140-560 | `0xd8ecf8` | the lighthouse and the sails sharp |
| S09 `realmYan` | yan | (100, 4, -76) | 110-480 | `0xe6edf4` | snow not burnt white |
| S10 `realmJin` | jin | (7, 4, -87) | 100-450 | `0xd8dccf` | the copper crenels read green-orange |
| `qin` S11-S14 | qin | (-80, 4, 10) | 80-420 | `0xe2c9a8` | the mesas soft at 40 m, the faces clear |

- **Whose faces, which way they face, what lights them:**

| Face | Faces (bearing) | Sun on the face | Shots | Lens | Lit by |
| --- | --- | --- | --- | --- | --- |
| Ignis at mark A | **115** (D22) | **+0.44** | S12, S13 (S11 passed at 2 m, smeared) | S12 and S13 by `frameFor` from his front-left (round 02's fix, F-13; §5) | the sun; the bounce at .6 (`bounce: { color: '#f2c8a8', intensity: .6, az: 20, el: -8 }`, CINEMATIC_LOOK limit 5) with `expose` |
| The four soldiers | east (90) | +0.27 | S14 | 4 m in front of them (east), low | the sun; the bounce .4 |

### 3.4 The clocks

One clock: clip time. No slow motion. Everything (bodies, faces, flags, the camera, the subtitles, the card) runs on `t`.

### 3.5 The Legion's raise, and Ignis's bark

- **The raise** (D14; round 01's values, INVENTIONS I-07, I-09). The copies' template is posed once in the carry and its
  right shoulder `(R.x, R.y, R.z)` and elbow `E` read (`CARRY` in `clip01.js`), then its `armR` and `foreR` turns are
  zeroed before the army is made. Per copy: `RAISED = { armR: R.x + K, armRy: R.y, armRz: R.z, elbowR: E - K }` (round
  02's fix, F-05: **past the carry**, the upper arm up by K and the elbow opened by as much, so the forearm keeps the
  carry's angle and the crossbow, frozen to it in a copy, stays upright and rises with the fist; K is `RAISE_K` in
  `clip01.js`, set on the bundle so that the crossbow's top is above the head);
  **`EASE = { armR: R.x - .38, elbowR: E - .42 }`** (the crossbow, frozen to the forearm in a copy, leans forward 46° at
  ease and comes upright as it is raised). Per man `d = (col + 2 row) mod 3 + .5 hash` frames; his strike arrives at
  `E.RAISE + d / 30` (**26.33-26.41**, round 02's fix); anticipation 3 frames (the fist sinks, the chest in), strike 3 (ease-in), overshoot
  `.05 + .05 * hash2`, settle 4. After it each man's `headYaw` from `standing` is scaled by .3 (eyes front), he
  straightens (`lean` to -.01) and his breath goes on. The four full figures play the same `u(t)` on their right arm as
  keys (`raiseKeys`, round 02's fix) with their crossbow's lean `prop.userData.tilt` .80 → 0, and blend from an at-ease idle to an
  at-attention idle by the same `u`. The anticipation of the first men starts at 26.13, two frames before the cut from
  S13 to S14 (behind Ignis, soft); the strikes fall in S14's f4-f6.
- **Ignis** stands at mark A the whole clip (D22), the carry in his right hand, his body from
  `idle(11, { base: heroStand, energy: .2, kinds: ['glance', 'shiftFoot'] })` (the breath, a glance, a weight shift).
  **The bark** (D13, I-08): `act(ignis, { base: idle, parts: ['torso', 'head'], beats: [{ at: E.BARK, wind: BARK_WIND,
  hit: BARK_HIT, anticipation: 9, top: 2, strike: 3, hold: 10, settle: 8, over: .02, give: .15 }] })` with **the parts
  `torso`, `head`, `arm`, `fore` and `wrist`** (round 02's fix, F-04: the order is given with the arm, BODY_ACTING
  S3) and `BARK_WIND = addPose(heroStand, { lean: .12, spine: .10, headPitch: -.20 })` plus `reach(ignis, ..., { side:
  'L', toward: [-.25, -.55, .55], extend: .45 })` (breath in, the chest curled in, the chin down, **the left arm drawn
  in to the belt, folded**) and `BARK_HIT = addPose(heroStand, { lean: -.02, spine: -.06, headPitch: .08 })` plus
  `reach(ignis, ..., { side: 'L', toward: [-.3, .9, .3], extend: 1 })` (chest up, chin out, **the left arm thrown up and
  out, straight**): the anticipation from 25.45, the peak on **25.75**, the hold to 26.08, the settle to 26.35. The right
  hand keeps the crossbow's carry.

### 3.6 The cast

| Who | Builder (COMMON §3) | Face | Holds | Where |
| --- | --- | --- | --- | --- |
| **Ignis** (`ignis`) | `K.makeFigure('ignis')` (`buildEntry` on the cast index: `C.ignis`, `gameItems`, `dressFigure`). 2.43 m, bald (CAST.md: "a pillager warlord") | painted (glowing eyes), `D.expressions` | the game's `crossbow_standby`, right hand, gripped at the stock, carried upright (`CARRY_BETWEEN`) | mark A |
| **cols 9-12** (`qin9`..`qin12`) | `K.makeFigure('qinCrossbow', k)` for k = 9, 10, 11, 12 (`C.qinSoldier(k, 'crossbow')`, `gameItems`, `dressFigure`) | **acting** (`canAct` true); hair like Steve's (CAST.md) | `crossbow_standby`, right hand, carried upright | the front rank's slots 9-12 |
| **The copies** | four templates `C.qinSoldier(20 + k, 'crossbow')`, k 0-3, posed in the carry, then `SF.createSurfacedArmy(scene, createModelArmy, { n: 96, figures, faceSets: EXPRESSIONS, expressions: [], weapon: null })` | painted (copies), with the templates' hair | the template's crossbow, frozen to the forearm | 96 slots |

The cast look stays (the user's rule): nobody is restyled for this clip. Round 01's `qinFix` is `qin12`: no crossbow out of
line, no correction.

**How they stand** (BODY_ACTING S1's living idles, `cineActing.idle`):
- Ignis: as §3.5. The pose's right arm (`armR`, `elbowR`, `wristR` of `heroStand`) is taken out and the carry given as
  keys (`carryKeys`): a pose's wrist would own the crossbow and take it out of the carry.
- The four soldiers: `idle(30 + k, { base: restStand, energy: .15, kinds: ['shiftFoot', 'heft'] })` at ease, blended by
  the raise's `u` into `idle(130 + k, { base: ATTN, energy: .06, kinds: ['shiftFoot', 'adjust'] })` at attention.
- The copies: `standing` (each his own arm, weight and head), the raise laid on.

### 3.7 Faces

- Every figure in focus wears the acting face (FACIAL_ACTING), except Ignis, whose cast face is painted (D21, U-2).
- The four soldiers: one `faceScript` (§6.4) with `cuts` = the cut times, applied every frame with
  `.apply(t, Q4, { headShare: .5 })`: `STEADY` (I-11) with the eyes front; at the bark each one's eyes flick to Ignis
  (`alarm` .35, each on his own frame), then front again with the raise.
- Ignis: `D.expressions('ignis', [[0, 'stern'], [25.75, 'stern'], [25.97, 'fierce'], [26.33, 'stern']], .14)` (a change
  takes 4 frames; `fierce` opens the painted mouth for the bark). The director blinks him, never on a cut.

### 3.8 Effects and set pieces

| Piece | Where | How | Settle |
| --- | --- | --- | --- |
| Citadel flags (I-03) | each pole on its spire's shoulder, 1 m off the end rod toward S01's lens: corner towers (-20,-14), (76,-14), (-20,78), (76,78) at y 31; wall towers (-20,22), (-20,50), (76,22), (76,50), (2,-14), (58,-14) at y 27; gatehouse towers (22,77), (36,77) at y 27; the keep's central tower (29,-28) at y 61; over the gate on the parapet (29.5, 14, 77.5) | `K.poleFlag(scene, 'citadel', foot, { yaw, h: 6, w: 3 })`, each turned to S01's lens; `update(t, 1.2)` every frame | ≥ 20 px wide at S01's start; never through a spire |
| Realm flags (I-03; round 02's fix, F-02) | each pole's foot on its realm's own building near the lens, in the realm's own coordinates: Qin the east war tent's ridge (-72, 7, 2), Chu the dock (-71, 6, 40.5), Qi the arcade's top (96.5, 15, -1.5), Yan the ice rampart (88.5, 12, -72), Jin the copper corner tower (26.5, 17, -65.5), moved by `placeAt(realm, ...)` (`REALM_SHOTS` in `clip01.js`) | `K.poleFlag(scene, realm, foot, { yaw, h, w: 1.8 })`, COMMON §7's colours, turned to its montage lens; each on its own clock (`swingClock`) so all five open their shots on one phase of the swing | 25-35% of the frame's height in a side third, the cloth whole |
| Lava channels (I-21) and their glow (I-19) | five channels across Qin's box (CONTINUITY 3.15, W-2) | the set (`brokenSetsGemini4.js` MORE.qin); `LAVA_GLOW`: one unlit sheet of added light over every lava block, its brightness rippling (`.78 + .12 sin 1.3t`) | the channels read as yellow light between the mesas in S06 and S11 |
| The Great Beacon's crystal (I-20) | the beacon block on the mountain's tower (`BEACON_AT`, found in the world) | a warm-white unlit cube and an added glow, declared to the Citadel shots' looks as a `lamp` (`BEACON_LAMP`) | a small bright point behind the city in S01, S04 and S05 |
| Jin's forge smoke (I-24) | over the two smithies' roof ridges, Jin's own (21.5, 9.6, -71.5) and (-0.5, 9.6, -71.5) | `wedProps.smoke`, 18 puffs, scaled 1.6; `g.at(t)` every frame | rising over the copper wall in S10 |
| Clouds (I-23) | the stage's clouds raised 25 m (87-105 m) | `stage.clouds.position.y += 25` | S05's lens (70-80 m) under them, none between it and the city |
| Swallows (I-02) | 5 round each gatehouse tower's top (22.5, 24, 77.5), (36.5, 24, 77.5) and 5 over the moat's approach (30.5, 14.5, 101: round 02's fix, F-11, 7-11 m from S03's lens) | one merged mesh of dark quads | birds at S03's 12-30 m, specks in S01 |
| Mist over Chu (I-06) | Chu's own x -100..-58, z 15..84, at y 4.6 and 6.2, moved by Chu's offset | `K.mist(scene, box)` | a veil in S07; never a hard edge |
| Ships of Qi | hull middles at Qi's (112, 3.9, 19.5) and (112, 3.9, 49.5), bows east | `ship(scene, { sail: '#e8c040', trim: '#8e1814' })`, the sets' own | clear of the pier in S08 |
| Each place's horizon (I-16, I-22) | its ground to 900 m, two rings of hills, clouds, Qi's sea; **the ground at the blocks' scale** (round 02's fix, F-01: one texel a metre, each a block's colour, brightness varied by the range's `grain`, Qin's and Chu's tinted like their blocks) | `common.js placeHorizons` (WORLD.md §3), `claudeStage.js groundAround` (`grain`, `tints`) | in every realm shot its own land to its own horizon; look for the blocks' box edge from the realm lenses' 20-24 m |

### 3.9 Focus: who may be read

- **Big views** (S01-S10, S11 after its pass): nobody readable; `deepLens(c, look, 9)`. On S11's pass the front rank's
  faces sweep by 1.25 m away, smeared and stopped down to 4 (CROWD_SHOTS S1); S15 is cut (round 02's fix).
- **The few** (S12, S13, S14): `fewSharp(c, the eyes, { behind: 1.4, soft: 3, min: .22 })`, the points **a face's two
  eyes on its own plane** (`eyesOf`). S12: Ignis alone, the front rank 4.6-6 m behind him soft. S13: Ignis by `CS.fewLens(cam, his eyes' middle, { behind:
  11 })`, the front rank behind him soft but read as men (CROWD_SHOTS S3). S14: the four full soldiers at one depth,
  **the nearest copies 4.2 m behind them** (rows 1-2, cols 7-12 left out of this shot: I-18) and soft. **The Theater's blur is a gather of at most 24 px**
  (`GATHER_COC`, R21): a copy near the focus can stay readable there; each such lens is checked on the bundle's frames.
- No copy is ever one of the few (R6).

### 3.10 The draw budget

700 draws a shot, 60 a figure (THEATER_MODE). Full figures: Ignis and four soldiers, compacted once, last:
`compactCast([ignis, ...soldiers], { rig, skipHidden: true })`. The copies are instanced. The far ranges and the clouds
are merged (COMMON §1.1). Measured on the bundle by `check-theater-draws`: see `EP/build-critic/round-02/BUILD.md`
(every shot's count is copied there).

### 3.11 Words on screen and the lines

- Subtitles: English on top, Chinese below (`english: true`), the narrator's in italics. `n-open` is subtitled in four
  parts as it is said (§6.2).
- The chapter card (D11).
- No line is spoken by anyone on screen in this clip; no mouth is driven by a voice.

## 4. The shot list

Beats are STORY.md's (I.1, I.2, I.3).

| # | id | Frames | Clip s | Beat, and the words over it | Model scene (skill, S-number, its frames) | In focus | keep / NEW |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S01 | `citadelHigh` | F0-165 | 0.000-5.500 | I.1: the city from high above; "Before the age of broken blocks," (from 1.10) | CROWD_SHOTS S4 (a high lens that never stops); CINEMATIC_LOOK N7 | none | keep |
| S02 | `palaceGold` | F165-252 | 5.500-8.400 | I.1: "from a palace of marble and gold" | the same | none | keep |
| S03 | `gateAndMoat` | F252-333 | 8.400-11.100 | I.1: towers, banners, swallows, the moat | the same | none | keep, raised 5.5 m and tilted 16-18° down (F-11) |
| S04 | `citadelWhole` | F333-407 | 11.100-13.567 | I.1: "the Hallowed Citadel" | the same | none | keep |
| S05 | `beyondWalls` | F407-485 | 13.567-16.167 | I.2: far beyond the walls, under the clouds; the card (13.35-15.30); "Around it" (from 15.35) | the same | none | lens lowered under the clouds (F-08) |
| S06 | `realmQin` | F485-518 | 16.167-17.267 | I.2: lava between red mesas ("stood") | CAMERA_SHOTS S12 (one beat of a montage, read at once) | none | re-staged (F-02): the banner on the war tent |
| S07 | `realmChu` | F518-551 | 17.267-18.367 | I.2: mist and teal lanterns over a swamp ("five") | the same | none | the same, Chu: on the dock |
| S08 | `realmQi` | F551-584 | 18.367-19.467 | I.2: the golden port, its lighthouse and gold-sailed ships ("great realms") | the same | none | the same, Qi: on the quay's arcade |
| S09 | `realmYan` | F584-617 | 19.467-20.567 | I.2: white peaks (the line's end) | the same | none | the same, Yan: on the ice wall |
| S10 | `realmJin` | F617-650 | 20.567-21.667 | I.2: the copper-topped keep (no words; 1.10 s before the next line) | the same | none | the same, Jin: on the copper tower |
| S11 | `qinLand` | F650-708 | 21.667-23.600 | I.3: "In the volcanic west," (from 21.75): the pass along the front rank, out and up over the Legion to the lava between the mesas | **CROWD_SHOTS S1** (`passAndRise`, F-03) | none | NEW lens |
| S12 | `ignisHero` | F708-759 | 23.600-25.300 | I.3: "Warlord Ignis": Ignis before his Legion | CROWD_SHOTS S2 (the cut to one face, the host soft behind) | Ignis | `frameFor` (F-13) |
| S13 | `ignisBark` | F759-786 | 25.300-26.200 | I.3: "and his Redstone": the bark (hit 25.75), the arm thrown up and out | CROWD_SHOTS S3 (`fewLens`: the one who orders, the host behind him); BODY_ACTING S3 (the order on a straight arm) | Ignis (the front rank soft, readable as men) | NEW lens (F-04) |
| S14 | `legionRaise` | F786-866 | 26.200-28.867 | I.3: "Legion": the raise (from 26.33), clack and grunt; then the crossbows held against the sky; the clip ends 1.36 s after the line's recording | CROWD_SHOTS S3 (the few who answer sharp, the slow push); BODY_ACTING S1 (a line-up of four, each his own) | the four soldiers (cols 9-12) | NEW lens from the sand (F-05, F-07) |
| ~~S15~~ | ~~`legionHold`~~ | | | **cut** (F-07): the mass is seen in S11; the clip ends on the few | | | cut |

Lengths: S01 5.5 s holds under the first words and never stops moving; the city's other aerials 2.47-2.90 s; the
montage 1.10 s a realm; the Qin shots 0.90-2.67 s. 866 frames, 28.867 s.

## 5. One block per shot

Every lens below is written in its place's own coordinates (moved with `placeAt`). A lens with two keys moves between
them at an even rate (`cineCrowdShots.flight`: moving at the first frame and still moving at the last); none stops.
Every lens is clear of solid blocks by 2.2 m or more unless it says so.

#### S01 · `citadelHigh` · 0.000-5.500 · I.1 the city from high above (keep)
- **Camera:** `flight([{ t: 0, pos: [70, 58, 152], look: [26, 12, 6], fov: 46 }, { t: 5.5, pos: [58, 47, 122], look: [26, 10, 14], fov: 44 }])`; `deepLens(c, c.look, 9)`.
- **In view:** the south wall and gate, the avenue to the forum and the palace's gold dome, the East Garden's pink trees,
  the keep behind, and far behind it the mountain with the beacon small and bright; flags stirring; swallows as specks;
  beyond the city its own green plain and blue hills (no realm, R28).
- **Done when:** every place I.1 names is on the frame at 2.0 s; flags move; the first frame under the fade is moving; no
  block of another place (`check-film-scenery` `elsewhere`).

#### S02 · `palaceGold` · 5.500-8.400 · "from a palace of marble and gold" (keep)
- **Camera:** `flight` from `[48, 30, 44] → [33, 15, -6], fov 42` to `[46, 28, 38] → [38, 14, -3], fov 42`.
- **Done when:** the gold reads gold and the quartz white; "palace of marble and gold" (5.66-7.78) falls in this shot.

#### S03 · `gateAndMoat` · 8.400-11.100 · towers, banners, swallows, the moat (keep)
- **Camera:** `flight` from `[32.5, 13, 112] → [29.5, 13, 78], fov 56` to `[32.2, 12.8, 108.5] → [29.5, 12.8, 78], fov 54`
  (round 01's F-12): over the highway 31-34 m south of the gate at the parapet's height.
- **Done when:** the swallows read as birds; the moat a band of water at the wall's foot; the flags and parapet red and gold.

#### S04 · `citadelWhole` · 11.100-13.567 · "the Hallowed Citadel" (keep, shorter)
- **Camera:** `flight` from `[96, 36, 112] → [20, 12, 16], fov 46` to `[104, 50, 124] → [18, 12, 10], fov 46`: rising and
  pulling back from the south-east (the same keys over 2.47 s instead of 3.8 s: a faster rise).
- **Done when:** on "the Hallowed Citadel" (11.23-12.71) the whole city is in the frame, the avenue a straight line gate to
  hall, the beacon on its summit behind. Poster frame 12.4.

#### S05 · `beyondWalls` · 13.567-16.167 · far beyond the walls, under the clouds; the card; "Around it" (D23; round 02's fix, F-08)
- **Camera:** `flight([{ t: 13.567, pos: [124, 74, 132] }, { t: 14.867, pos: [120, 77, 128] }, { t: 16.167, pos: [116, 80,
  124] }])`, each look `pitchTo(pos, the beacon's mountain (-82, 40, -82), 20)` (20° below level on the bearing to the
  mountain), fov 50 → 49; `deepLens`. **The clouds are raised 25 m** for this clip (87-105 m: `stage.clouds`, I-23), so
  the lens, 70-76 m over the plain, stands under them.
- **In view:** from the south-east, rising and drifting north-west: the city in the lower middle on its green plain, the
  beacon's mountain behind it (its crystal lit, I-20), the plain and the hills' ring out to the horizon; **no realm**.
  The haze takes only the ground beyond 300 m (`SCENE_LIGHT.landAir`), so the plain near the city keeps its colour.
- **The card** (D11) 13.35-15.30 over the frame's top band.
- **Done when:** the card is clear of the subtitle; the city reads alone on its plain; no cloud between the lens and the
  city; "Around it" (from 15.35) is said over it, and the cut to Qin's banner lands at 16.167, on "stood".

#### S06-S10 · the five realms · 16.167-21.667 · "stood five great realms" (round 02's fix, F-02: the banner and its land in one picture)
- **The method** (the critic's F-02; `clip01.js REALM_SHOTS`, `realmCam`): each realm's banner flies **from its own
  building**, near the lens, **25-35% of the frame's height**, in one side third; behind it the realm's land to its own
  horizon with its landmark in the middle distance. The lens 8.5-14.6 m up, looking 6-11° down (Yan 3° up, to hold its peak), fov 38 (Jin 40), and
  pushes 1.3 m toward its look over the 1.10 s (1.2 m/s, F-15; Yan 0.5 m, 0.45 m/s: its near spruce's leaves shimmered under the full push); `deepLens`. Each banner faces its lens, its cloth to the
  right of the pole, and is played on its own clock so that **the five open their shots on one phase of the swing**
  (`swingClock`: the cut on the banner's swing). No banner stands by a tower top's beacon block. The keys were found on
  the bundle (`EP/build-critic/round-02/fix/scout.mjs`, the stills in `fix/scout/r2/`); the numbers in the table are the
  realm's own coordinates.

| Shot | Banner: pole's foot on (own) | Lens → look (own) | Up, down, banner (measured) | In frame | Weather (§3.3) |
| --- | --- | --- | --- | --- | --- |
| S06 Qin | the east war tent's ridge (-72, 7, 2), pole 4.6 m | (-61.3, 12.5, -2.1) → (-104, 4, 26) | 8.5 m, 9.7°, 36% at x .78 | the Legion's tents and ranks, the mesas, **the lava channels glowing between them** (I-19, I-21), the red-brown hills on the horizon | hot haze |
| S07 Chu | the dock at the stilt tower's foot (-71, 6, 40.5), pole 7 m | (-78, 14.5, 51) → (-50, 9, 30) | 10.5 m, 9°, about 30% at the left third | the stilt tower with its teal lanterns (its top just inside the frame), black water, lily pads, mangroves, the mist going away | mist |
| S08 Qi | the arcade along the quay (96.5, 15, -1.5), pole 2.8 m on its top | (95.5, 17, -14) → (117, 8, 36) | 13 m (1.5 m over the arcade: its wall), 9.4°, 34% at x .85 | the lighthouse, the gold-sailed ships at the piers, the open sea, the villa's blue roof | clear, bright |
| S09 Yan | the ice wall's south-east corner (104.5, 12, -66), pole 3 m on the rampart | (100, 14, -55) → (130, 17, -100), from outside the south wall | 10-11 m over the snow, **3° up** (so the great peak's top, 33 m, is in the frame), about 30% at x .4 | the ice crenels in front, snowy spruce, **the great white peak** behind the banner | cold, clear |
| S10 Jin | the copper corner tower (26.5, 17, -65.5), pole 3 m on its battlement | (38, 18.6, -60) → (8, 14, -88) | 14.6 m (1.6 m over the battlement), 6.4°, 30% at x .32 | the copper battlement, the keep's copper top over the walls, **its forges' smoke** (I-24), the plains, the copper-brown hills | plain |

- **Done when:** each realm is named by its picture alone within its 1.10 s; the banner whole and 25-35% high; no tower
  top composed round its beacon block; **no block of another place and nothing of the Citadel** (`elsewhere`); the land
  beyond the blocks wears the blocks' scale (I-22). **Short:** Qi's lighthouse and Jin's keep still carry their beacon
  block, a glint of about 1 m at 40-45 m at the frame's top; Qi and Jin's lenses are 13-14.6 m up, over the brief's
  6-10 m: their landmarks stand 15-17 m high within 40 m of any building that can fly the banner, and from lower the
  landmark's top leaves the frame.

#### S11 · `qinLand` · 21.667-23.600 · "In the volcanic west" (round 02's fix, F-03: CROWD_SHOTS S1)
- **Model:** CROWD_SHOTS S1, a host standing: the pass along the rank, out and up (`passAndRise`), the shutter's smear on
  the pass and the way out (`smearOf`, flow .6), `deepLens` (stopped down to 4 on the pass, 9 after).
- **Camera:** `CS.passAndRise({ at: 21.667, rank: [(-80, 0.8), (-80, 6.2)] (the front rank's northern stretch, cols 0-4),
  out: [1, 0], ground: 4, centre: (-117.6, 13.0), lookUp: -1.4, wide: [(-56, 9.5, 19), (-54, 10.5, 21.5), (-51, 12, 25)],
  len: 4.0, clear: 14, lift: 4.5, fov: [46, 42] })`, every point moved by `placeAt('qin', ...)`. The shot is the first
  58 frames: the pass (24 frames, 1.25 m from the faces at head height, rolled 18°), the way out east and up (19), and
  the start of the rise; the function's len of 4.0 s puts its first wide key 6 frames past the cut, so the last frame is
  still travelling. It ends 8.7 m over the sand east-south-east of the host, looking 10.7° down.
- **In view:** first the faces of the front rank sweeping past, smeared; then the Legion from above and behind its
  front, the black fortress at the right, the mesas, and **the lava channels glowing yellow between them** (I-19, I-21)
  above the subtitle band, the red-brown hills on the horizon. Ignis is passed at 2 m as the lens leaves the rank, a
  smeared shape in the lower left for a few frames.
- **Done when:** "In the volcanic west" is said over the pass and the rise; the last frame shows the lava between the
  mesas above 70% of the frame's height; no face readable once the smear ends.

#### S12 · `ignisHero` · 23.600-25.300 · "Warlord Ignis" (round 02's fix, F-13: `frameFor`)
- **Model:** CROWD_SHOTS S2, the cut from a big view to one face, the host soft behind; a low hero angle.
- **Camera:** his body posed on the shot's first frame (as the camera-shots test's `bodiesAt`), then
  `frameFor(ignis, { size: 1.3, height: 'chest', side: 'frontLeft', fov: 32, x: .2, headroom: .12, weapon: 1 })`, a push
  of 6% a second (`pushIn`, arc 2°); `fewSharp` on his eyes. I-12's `aimAt` is gone.
- **Look:** natural, `expose`, `bounce` .6.
- **In view:** Ignis from the thighs up with his crossbow, the front rank of his Legion soft behind him, the mesas and
  the sky.
- **Done when:** his head and his crossbow inside the frame and above the subtitle band; "Warlord Ignis" said over it.

#### S13 · `ignisBark` · 25.300-26.200 · the bark, an order before the host (round 02's fix, F-04)
- **Model:** CROWD_SHOTS S3 (the one who leads, his host behind him, `fewLens`); BODY_ACTING S3 (the captain's order:
  a straight arm on the strike).
- **Camera:** his body posed on the bark's hit (E.BARK + 3 frames), then `frameFor(ignis, { size: .62, height: 'chest',
  side: 'frontLeft', fov: 38, weapon: 1, also: [the heads of qin10 and qin11, his left fist], margin: .08 })` (4.5-6 m
  from his front-left quarter), a push of 5% a second; `CS.fewLens(cam, his eyes' middle, { behind: 11 })`: his eyes
  sharp, the front rank 4.6 m behind him soft but read as men, the rest a soft band.
- **Action:** the bark on 25.75 (§3.5): the breath in with the chin down and the left arm drawn in to the belt, folded
  (`reach` at .45, the wind, 9 frames), then the chest up, the chin out and **the left arm thrown up and out, straight**
  (`reach(ignis, BARK_H0, { side: 'L', toward: [-.3, .9, .3], extend: 1 })`, the strike, 3 frames), held 10 frames with
  `over` .02 and `give` .15, let down in the settle (8). His face `stern` → `fierce` → `stern` (his painted face: F-09 is
  the user's). The right hand keeps the crossbow's carry.
- **Done when:** the arm straight at the top of the order, in the frame, with the front rank behind him in one picture.

#### S14 · `legionRaise` · 26.200-28.867 · "Legion": the raise against the sky, then the hold on the few (round 02's fix, F-05, F-06, F-07, F-14)
- **Model:** CROWD_SHOTS S3 (the few who answer sharp, the host a soft band, the slow push); BODY_ACTING S1's line-up
  (each man his own stance, height and idle) and S3's answer.
- **Camera:** from 0.6 m above the sand at Qin's (-75.4, 12.7), **4.6 m straight in front of the four** full figures
  (cols 9-12, their middle at z 12.7), looking west at them and **12° up**, fov 46: their faces to the lens, over their
  shoulders the sky and the mesa's top; a push of 5% a second (`pushIn`) **from the first frame to the clip's end**.
  `fewSharp` on the four's eyes. Ignis is 3.7 m north of the lens, out of the frame. (`RAISE_KEY`; the scout key
  `__scout.legionRaise`. Tried on the bundle, `fix/scout/r5`: from the north-east the raised arms crossed the faces;
  from the south-east the crossbows rose against the black fortress, not the sky.)
- **Left out of this shot** (I-18): the copies of rows 1-2, cols 7-12 (the nearest copies are now 4.2 m behind the four)
  and col 8 of the front rank.
- **Action:** the raise (D14, §3.5) from 26.33: each of the four on his own frame, a larger travel (the forearm leaning
  forward at ease, then the upper arm going up 1.8 rad past the carry with the elbow opened by as much, the fist to the
  shoulder and the crossbow's top over the head: `RAISE_K`, I-09; measured on the bundle, `fix/scout/r4`); clack and grunt; then the hold, eyes front, the breath going on, at full brightness to the last frame: a straight cut into clip 2 (no fade-out since 2026-12-03, D1).
- **Done when:** the four crossbows rise into the sky and break the skyline; nobody else sharp; the push never stops; the
  last frame at 28.867, 1.36 s after the line's recording (F-07, F-10).

#### S15 · ~~`legionHold`~~ · **cut** (round 02's fix, F-07)
- S14 runs on as the hold, on the few. The mass was shown under "In the volcanic west" (S11).

## 6. Data and pseudo-code

### 6.1 The cut list and the times

```js
// clip01.js: the cut list through cineShots.sequence
export const CUT = [
  { id: 'citadelHigh',  frames: 165, scene: 'citadelAir', big: true },
  { id: 'palaceGold',   frames: 87,  scene: 'citadelAir', big: true },
  { id: 'gateAndMoat',  frames: 81,  scene: 'citadelAir', big: true },
  { id: 'citadelWhole', frames: 74,  scene: 'citadelAir', big: true },
  { id: 'beyondWalls',  frames: 78,  scene: 'landAir',    big: true },
  { id: 'realmQin',     frames: 33,  scene: 'realms' },
  { id: 'realmChu',     frames: 33,  scene: 'realms' },
  { id: 'realmQi',      frames: 33,  scene: 'realms' },
  { id: 'realmYan',     frames: 33,  scene: 'realms' },
  { id: 'realmJin',     frames: 33,  scene: 'realms' },
  { id: 'qinLand',      frames: 58,  scene: 'qin', big: true },
  { id: 'ignisHero',    frames: 51,  scene: 'qin' },
  { id: 'ignisBark',    frames: 27,  scene: 'qin' },
  { id: 'legionRaise',  frames: 80,  scene: 'qin' },   // runs on as the hold (round 02's fix, F-07: legionHold cut)
]; // 866 frames = 28.867 s
// starts (s): 0, 5.5, 8.4, 11.1, 13.567, 16.167, 17.267, 18.367, 19.467, 20.567, 21.667, 23.6, 25.3, 26.2; end 28.867
export const E = { OPEN: 1.10, CARD: [13.35, 15.30], FIVE: 15.35, QIN: 21.75, BARK: 25.75, RAISE: 26.33, CLACK: 26.38,
  GRUNT: 26.40, END: 28.867 };
```

### 6.2 The lines

The words are STORY.md's, letter for letter. Starts (round 02): `n-open` 1.10 (unchanged), **`n-five` 15.65** (was
18.20), **`n-five-qin` 22.05** (was 23.85). Recorded durations (`public/cinema-broken-g4/audio/manifest.json`): 12.194,
3.888, 5.763 s. Phrases from the envelopes (≥ 0.12 s pauses), absolute seconds:
`n-open` 1.10-13.294: 1.35-3.04, 3.22-4.03, 4.26-4.41, 4.80-5.51, 5.66-6.70, 6.82-7.78, 7.93-9.69, 9.84-10.13,
11.23-11.34, 11.50-12.71. `n-five` 15.65-19.538: "Around it" 15.67-16.36, "stood" 16.48-16.96, "five" 17.21-17.77,
"great realms" 17.96-19.39. `n-five-qin` 22.05-27.813: "In the volcanic west," 22.07-23.82, "Warlord Ignis" 24.07-25.52,
"and his Redstone Legion" 25.67-27.40 ("Redstone" about 25.97-26.45, "Legion" about 26.47-27.40, read off the envelope).
The director refuses a line that ends less than 0.12 s before the next: the gaps are 2.36 and 2.51 s.

```js
export const LINES = [
  { id: 'n-open', start: E.OPEN, en: 'Before the age of broken blocks, one imperial laurel ruled from a palace of marble and gold: the Hallowed Citadel.',
    zh: '在方块破碎的纪元之前，一顶帝国桂冠统御着大理石与黄金铸就的宫殿——镐京。',
    parts: [{ at: 0, ... 'Before the age of broken blocks,' }, { at: 2.05, ... }, { at: 4.49, ... }, { at: 10.06, en: 'the Hallowed Citadel.', zh: '镐京。' }] },
  { id: 'n-five', start: E.FIVE, en: 'Around it stood five great realms.', zh: '王冠之下，屹立着五大王国。' },
  { id: 'n-five-qin', start: E.QIN, en: 'In the volcanic west, Warlord Ignis and his Redstone Legion.',
    zh: '西方火山峡谷，是秦国——秦襄公和他的红石军团。' },
];
```

### 6.3 Events and the shots they must fall in

| Event | Time | Must fall in | Frames of that shot |
| --- | --- | --- | --- |
| "the Hallowed Citadel" | 11.23-12.71 | S04 | f4-f48 |
| the card | 13.35-15.30 | S04's last 7 frames, S05 | S05 f0-f52 |
| "Around it" | about 15.37-16.06 | S05 | f54-f75 |
| "stood five great realms" | about 16.18-19.09 | S06-S09 | |
| "In the volcanic west" | about 21.77-23.52 | S11 | f3-f56 |
| "Warlord Ignis" | about 23.77-25.22 | S12 | f5-f48 |
| the bark's anticipation, peak, hold | 25.45, 25.75, to 26.08 | S13 | f4, f13, f23 |
| the raise's strikes | 26.33-26.41 | S14 | f4-f6 |
| the clack, the grunt | 26.38, 26.40 | S14 | f5, f6 |
| the crossbows held | 26.45-28.867 | S14 | |
(The words' times are round 02's measured ones moved with their lines' starts; `wordless.mjs` measures the stretches on the bundle: §3.1.)

### 6.4 The faces as data

```js
// the four full soldiers (acting faces); Ignis is the director's (§3.7)
const STEADY = { ...EMOTIONS.resolve, smirk: 0, smile: 0, mouthW: 1.6 };      // I-11 (round 01, F-03)
const AHEAD = placeAt('qin', [-60, 5.6, 12.7]);                              // eyes front: a point due east of the four
const ignisEyes = () => headOf(ignis, .25);
export const FACES = faceScript({
  cast: { qin9, qin10, qin11, qin12 },
  opening: { qin9: STEADY, qin10: STEADY, qin11: STEADY, qin12: STEADY },
  beats: [
    ...Q4.map(who => ({ t: 1, who, emotion: STEADY, amount: .75, look: AHEAD })),
    ...Q4.map((who, i) => ({ t: E.BARK + .02 + i * .05, who, emotion: 'alarm', amount: .35, look: ignisEyes })), // the bark: a flicker to Ignis
    ...Q4.map((who, i) => ({ t: E.RAISE + .10 + i * .04, who, emotion: STEADY, amount: .85, look: AHEAD })),     // eyes front with the raise
  ],
  duration: story.duration, cuts: CUT_TIMES,
});
// every frame, after the bodies: FACES.apply(t, Q4, { headShare: .5 });
```

### 6.5 ~~The ravager's moves~~

Cut 2026-12-03 (3-second rule): no ravager in clip 1 (D15). INVENTIONS I-05 and I-13 are marked.

### 6.6 What `common.js` gives this clip

`buildWorld({ places })` (the apart layout: COMMON §1.1, WORLD.md §2), `placeAt`, `SCENE_LIGHT`, `LIGHT_I`,
`applyLight(stage, L, key)` (it moves each scene's focus to its place), `makeFigure(id, k, { faces, name })`,
`chapterCard(ink, t, { at, len, fade, en, zh, band })`, `poleFlag`, `realmFlag`, `mist(scene, box, layers)`,
`swallows(scene, centres, n)`, `offLens`, `FPS`, `G0`. Clip 1 no longer calls `gameMob`; it stays in `common.js` for the
clips with a beast (COMMON §3.4; COMMON §3's cast table has ravagers in clips 9 and 12). CONTINUITY §4.3 now names `createRideBeast` (cineRide.js) for the beasts: whether `gameMob` is still needed is for the clip that next has one.

### 6.7 Sound, as data (made 2026-12-03: COMMON §10; what each cue is, how loud and how it measured: `EP/sound/clip01/SOUND.md`)

The soundtrack is in the bundle. Each row is a cue for `clips/sound.js` (`mixClip`): its recipe, its time (the ambience
from cut to cut, `S_` the shots' times) and its level in dB against the recipe's own. The voices: `n-open`, `n-five`,
`n-five-qin` reused (Gemini `Charon`); `ignis-bark` *"Hah!"* (Gemini `Alnilam`, Ignis's voice) and `legion-grunt-1`-`6`
*"Hut!"* (Seed-TTS 3.0, six men, layered at mix time) recorded new; the swallows, the swamp and the harbour are Seed
Audio 1.5 recordings (`SFX_TAKES`); everything else is epicSound's acoustic layers.

```js
const S_ = Object.fromEntries(SHOTS.map((s, i) => [s.id, [s.at, SHOTS[i + 1]?.at ?? SHOTS.end]]));
export const SOUND = [
  // ---- music: the main theme, horns over strings, wide and slow (D minor: i, VI, III, VII); strings alone from Qin;
  // low plucked strings and a hide drum under the Legion from 25.3; the last note on the raise, dead before the end
  { kind: 'MUSIC', recipe: 'strings', gain: 0, chords: [
    [0.0, 4.3, ['D3', 'A3', 'F4']],
    [4.4, 4.3, ['Bb2', 'F3', 'D4'], ['F3', 'Bb3']],
    [8.8, 4.4, ['F3', 'C4', 'A4'], ['C4', 'F4']],
    [13.3, 2.2, ['C3', 'G3', 'E4'], ['G3', 'C4', 'E4']],          // the card: the horns lift in the gap (13.29-15.35)
    [15.5, 3.0, ['D3', 'A3', 'F4']],
  ], what: 'the main theme: horns over strings, wide and slow' },
  { kind: 'MUSIC', recipe: 'strings', gain: 0, release: .6, chords: [[18.6, 2.85, ['Bb2', 'F3', 'D4'], ['D4', 'F4']]], what: 'the realms; the horns in the gap (19.24-21.75), let go on the cut to Qin' },
  { kind: 'MUSIC', recipe: 'strings', gain: -2, bright: .7, release: 1.1, chords: [[21.667, 3.4, ['A2', 'E3', 'C4']]], what: 'Qin: strings alone, low' },
  { kind: 'MUSIC', recipe: 'pulse', gain: 0, plucks: [[25.3, 'A2', .9], [25.75, 'E2', .7], [26.38, 'A2', .5]], drums: [25.3, 25.75], what: 'low plucked strings and a hide drum under the Legion; the last pluck on the raise, dead 2 s before the end' },
  // ---- the Citadel (S01-S04): wind high up, the city's bells far below, swallows round the towers (on screen in S01, near in S03)
  { kind: 'AMBIENCE', recipe: 'wind', from: 0, to: S_.beyondWalls[0], gain: 0, high: 1.15 },
  { kind: 'AMBIENCE', recipe: 'bells', at: [1.8, 4.2, 6.6], notes: ['D4', 'A3', 'F4'], gain: 0, pan: -.2 },
  { kind: 'AMBIENCE', recipe: 'take', take: 'sfx-swallows', from: S_.citadelHigh[0] + 1.6, to: S_.citadelHigh[1], gain: -10, pan: .3, offset: 0 },
  { kind: 'AMBIENCE', recipe: 'take', take: 'sfx-swallows', from: S_.gateAndMoat[0], to: S_.gateAndMoat[1], gain: 0, offset: .4 },
  // ---- beyond the walls and the five realms (S05-S10): high wind under the clouds; each realm 1.1 s of its own
  { kind: 'AMBIENCE', recipe: 'wind', from: S_.beyondWalls[0], to: S_.realmJin[1], gain: -3, high: 1.3 },
  { kind: 'AMBIENCE', recipe: 'wind', from: S_.realmQin[0], to: S_.realmQin[1], gain: 6, high: .8, gust: .6 },          // Qin: hot wind
  { kind: 'AMBIENCE', recipe: 'lava', from: S_.realmQin[0], to: S_.realmQin[1], gain: 1 },
  { kind: 'AMBIENCE', recipe: 'take', take: 'sfx-swamp', from: S_.realmChu[0], to: S_.realmChu[1], gain: 0, offset: .5 },  // Chu: frogs, dripping
  { kind: 'AMBIENCE', recipe: 'take', take: 'sfx-harbour', from: S_.realmQi[0], to: S_.realmQi[1], gain: -11, offset: .5 }, // Qi: gulls, surf
  { kind: 'AMBIENCE', recipe: 'wind', from: S_.realmYan[0], to: S_.realmYan[1], gain: 3, high: 1.6, gust: 1 },          // Yan: a cold gust
  { kind: 'AMBIENCE', recipe: 'anvil', at: [S_.realmJin[0] + .2, S_.realmJin[0] + .62], gain: 0, pan: .25 },              // Jin: a hammer on an anvil
  // ---- Qin (S11-S14): hot wind over rock, the slow bubble and spit of lava, banners cracking; at full level to the end
  { kind: 'AMBIENCE', recipe: 'wind', from: S_.qinLand[0], to: E.END, gain: 5, high: .8, gust: .5 },
  { kind: 'AMBIENCE', recipe: 'lava', from: S_.qinLand[0], to: E.END, gain: 5 },
  { kind: 'AMBIENCE', recipe: 'flags', from: S_.qinLand[0], to: E.END, gain: 3 },
  // ---- the story sounds: Ignis's bark (on "Red-"), the raise's clack and the Legion's grunt (on "Le-")
  { kind: 'VOICE', recipe: 'voice', id: 'ignis-bark', at: E.BARK, gain: -13, room: .3, meaningful: true, what: 'Ignis barks: "Hah!" (one syllable, no word)' },
  { kind: 'SFX', recipe: 'crossbowRaise', at: E.CLACK, gain: -4, meaningful: true, what: 'a hundred wooden stocks raised at once: one sharp clack, leather creaking' },
  { kind: 'CROWD', recipe: 'crowd', ids: [1, 2, 3, 4, 5, 6].map(k => `legion-grunt-${k}`), at: E.GRUNT, spread: .03, gain: -4, meaningful: true, what: 'the Legion: one short grunt in unison, "Hut!"' },
];
// the mix: exactly the picture's 866 frames (1,385,600 samples); the ambience 6 dB and the music 8 dB down under every
// line; the movie opens with the picture's 1.0 s fade from black, so the ambience and the music come up with it
export const MIX = { levels: { voice: 0, story: -4, amb: -13, music: -15, master: -0.8 }, duck: { amb: -6, music: -8 }, open: story.fadeIn };
```
- **Which of these count for the 3-second rule** (film/README.md guideline 13, widened 2026-12-03): the bark, the clack
  and the grunt are story sounds (an order and its answer); all three fall inside `n-five-qin`, so they do not shorten
  any silent stretch. The music, the bells, the swallows, the realms' own sounds (Jin's hammer included: a smithy's
  work, not a story event; the frogs and the gulls: animals in the background, serving no plot) and the wind are music
  and ambience: they do not count. The realm montage's gap after `n-five` is covered by no story sound: 2.51 s by the
  recordings, 2.66 s by what is heard over -45 dBFS (`measurements.md`).
- **The joining rule** (the user, 2026-12-03): the track is the picture's length to the sample; nothing is cut by its
  end (the story sounds' 1.1 s room has died before 28.0, and the story stem is silent in the last 100 ms; the music's
  last pluck ends at 26.88, 40 dB down by the end); the ambience runs at full level
  into the cut to clip 2, where Chu's begins. The bark lands on "Red-" 2 dB under the narrator's voice in the same
  windows; the clack and the grunt land on "Le-" about 3 dB under it. The clack is a peak of its own (26.38, the
  story stem's loudest sample at 26.382), 2 dB under the grunt's (26.44), with a 9 dB dip between: at first it was
  17 dB under the grunt and would have been heard as its onset (`crossbowRaise` raised, 2026-12-03).

### 6.8 One frame, in order

1. `reset(t)`: the copies hidden; the shot and its scene from `CUT`.
2. Light: `light(scene, t)` (§3.3; the realm shots by their own id).
3. Bodies (`qin` only): Ignis at mark A (`idle` + the bark, the carry as keys), the four soldiers (`idle` + the raise),
   then `carryHeld` through `poseFigure` (the crossbows).
4. The copies (`qin`, and `realmQin`): `standing(legion, t, { y: 4 })` less the four slots, the raise keys laid on,
   `army.draw(list)`, less any copy within 0.95 m of the lens (`offLens`).
5. Flags (`update(t, 1.2)`), swallows, mist.
6. Faces: `FACES.apply(t, Q4, { headShare: .5 })`; the director's face for Ignis.
7. The lens: the shot's camera, its `fewSharp` / `deepLens`, `look` to the rig.
8. The overlay: the card (13.60-15.62), subtitles (the director).

In `citadelAir`, `landAir` and `realms` the cast is hidden, and the Legion's copies too, except in `realmQin`.

## 7. The side-by-side sheets

After the bundle, its frames (`film/scripts/theater-samples.mjs`, `shot-sheets.mjs`, into `EP/build-critic/round-02/frames/`)
beside the model scenes' `frames30/` stills:

| Film shot, its frames | Model scene, its frames | Compare |
| --- | --- | --- |
| S06-S10 at their middles (17.0, 18.1, 19.2, 20.3, 21.4) | CAMERA_SHOTS S12 | one beat of a list, read at once |
| S11 at 21.75, 22.4, 23.0, 23.55 | CROWD_SHOTS S1 (the pass, out and up) | the pass along the rank, the rise, the lava between the mesas over the subtitle |
| S12 at 23.8, 24.5, 25.2 | CROWD_SHOTS S2 t006233, t006900, t007533; CINEMATIC_LOOK N1 t040000 | the cut landing on one face, the host soft behind; a face read in plain day light |
| S13 at 25.45, 25.65, 25.75, 26.10 | CROWD_SHOTS S3 t008033, t008300; BODY_ACTING S3 t009300, t009567, t009667, t010100 | the order given before the host; the wind, the strike, the hold |
| S14 at 26.25, 26.35, 26.45, 26.90, 28.3 | CROWD_SHOTS S3 t008600-t010067; BODY_ACTING S3 t010133, t010300, t010467, t010800 | the few answering on near frames, each with his own settle, the crossbows against the sky; the host a soft band behind |

## 8. The build order

1. The plan and the code change together (this revision and `clip01.js`).
2. One `heavy.mjs` job (`EP/build-critic/round-02/builder/job.sh cycle`): the bundle with `--in-place`, its 30 fps frames
   (`theater-samples.mjs`), the shot sheets (`shot-sheets.mjs`), `check-theater-draws`.
3. Look at every shot's sheet and at full frames through the bark, the raise and the end: every face in focus lit,
   nothing cut off at the frame's edge, nothing still; each realm's background its own.
4. `wordless.mjs` on the bundle (§3.1).
5. `check-theater-shimmer` on the bundle; `check-film-scenery` on the page (its `elsewhere` kind). No other page check.
6. The delivery (`EP/build-critic/round-02/BUILD.md`) says what was settled, what was changed against this plan and why,
   and the user's list (§9).

## 9. The user's list against this clip

| Note | The user's words (NOTES.md) | Where it could come back here | How this plan meets it |
| --- | --- | --- | --- |
| GUIDE §0 | "invented content should lead to no more than 3s of picture without words" | every gap, and the cut to clip 2 | §3.1: the longest stretch is 2.51 s by the recordings; the clip's end 1.36 s (CONTINUITY §6.1) |
| GUIDE §0 | "each realm should be far away from the Hallowed Citadel and from each other" | S01-S10 | the apart layout; each realm filmed in its own place; `check-film-scenery` `elsewhere` |
| CAST | "Qin soldier doesn't have hair" | S06, S11-S14 | the cast's soldiers have hair (CAST.md); a still of S14 |
| B-01 | "be sure to do it independently. Do not look at the old implementation" | everything | nothing from the old episode |
| N-01 | no scarf or collar the turning head passes through | the soldiers' cowls, S14 | the cast as dressed; a still of S14 |
| N-02 | "the lords of the five realms looks too cute. They should look authorative like lords" | Ignis, S12, S13 | `stern`, `fierce`; a low hero angle in S12 |
| N-03 | "the cross bow can go through his leg" | Ignis's carry | he does not walk in this clip |
| N-04 | "most characters should have hair like Steve" | the soldiers; Ignis bald as a pillager (CAST.md) | the cast as approved |
| N-05, N-07, N-18 | crossbows held up, "In between" | every crossbow | upright in `CARRY_BETWEEN` (§3.5), at ease leaning, raised upright |
| N-06, N-08, N-09 | the game's items, at the game's size, held by the stock | every crossbow | `crossbow_standby` from `gameItems`, gripped at the stock |
| N-10 | "the flag block the person's face" | flags near faces | no flag near any face (the realm flags are on towers) |
| N-16 | "apply skills whenever possible" | every shot | §4's model column; §7's sheets |
| N-26 | "All humans: short nose only" | the soldiers in S14 | the cast's acting faces |

## 10. Inventions and risks

### 10.1 Inventions (each a row of `clips/INVENTIONS.md`)

| # | What | Built where | State |
| --- | --- | --- | --- |
| I-01 | A flat sea beyond the packed world's east edge | `common.js seaPlane` | packed layout only; in the apart layout Qi's own sea (I-16) |
| I-02 | Swallows | `common.js swallows` | used (S01, S03) |
| I-03 | 19 waving flags: 14 on the Citadel, 5 for the realms | `common.js poleFlag`; places in `clip01.js` (`REALM_SHOTS`) | used; the realms' moved to their places, and in round 02's fix onto each realm's own building near the lens (F-02) |
| I-04 | The chapter card | `common.js chapterCard` | used, 1.95 s (D11) |
| I-05 | The ravager's stamps and snort | `clip01.js ravagerAt` | **cut 2026-12-03 (3-second rule)** |
| I-06 | Mist over Chu | `common.js mist` | used, in Chu's place |
| I-07 | The drill raise | `clip01.js raiseU`, `legionList`, `soldierPose` | used; past the carry since round 02's fix (I-09) |
| I-08 | The bark's two poses (and the chin lift) | `clip01.js`, through `act()` | the bark used, with the left arm's order by `reach` since round 02's fix (F-04); **the chin lift cut 2026-12-03 (3-second rule)** |
| I-09 | The crossbow's lean at ease, and the raise past the carry | `clip01.js EASE`, `EASE_TILT`, `RAISE_K` | used |
| I-10 | qinFix's correction | `clip01.js fixAt` | **cut 2026-12-03 (3-second rule)** |
| I-11 | `STEADY`, `SET`, `NOTICE_DOWN`, `FEAR_DOWN` | `clip01.js` | `STEADY` used; **`SET`, `NOTICE_DOWN`, `FEAR_DOWN` cut 2026-12-03 (3-second rule)** |
| I-12 | `aimAt` | `clip01.js aimAt` | **replaced 2026-12-03 (round 02's fix, F-13) by `frameFor`** |
| I-13 | The ravager's stamps made bigger | `clip01.js ravagerAt` | **cut 2026-12-03 (3-second rule)** |
| I-16 | Each place's horizon in the places-apart world | `claudeStage.js`, `common.js`, `brokenSetsGemini4.js` | used (the world agent's row) |
| I-17 | The copies' painted `stern` repainted for this clip | `clip01.js COPY_STERN` | used (round 02's fix, F-06) |
| I-18 | S14 leaves out the copies of rows 1-2, cols 7-12, and col 8 of the front rank | `clip01.js RAISE_OUT` | used (round 02's fix, F-06, F-14) |
| I-19 | The lava's glow | `clip01.js LAVA_GLOW` | used (round 02's fix, F-03) |
| I-20 | The Great Beacon's crystal lit, a `lamp` source | `clip01.js BEACON_AT`, `BEACON_LAMP` | used (round 02's fix, F-12) |
| I-21 | Qin's lava channels | `brokenSetsGemini4.js` MORE.qin | used (round 02's fix, F-03, U-3) |
| I-22 | The ground beyond the blocks at the blocks' scale | `claudeStage.js groundAround`, `common.js` RANGES | used (round 02's fix, F-01) |
| I-23 | The clouds raised 25 m | `clip01.js` | used (round 02's fix, F-08) |
| I-24 | Jin's forge smoke | `clip01.js FORGE_SMOKE` (`wedProps.smoke`) | used (round 02's fix, F-02) |

### 10.2 Risks, and what to do

| # | Risk | If it happens |
| --- | --- | --- |
| R-1 | The Citadel reads grey, not white marble (D6) | keep the lenses on the quartz and gold; U-1 |
| R-2 | Ignis's painted face reads flat beside the soldiers' acting faces | keep it (the cast look stays); U-2 |
| R-3 | Lava pools, not channels (D7) | film the pools and their magma; U-3 |
| R-4 | A realm's shot shows the line where its blocks end and its flat ground beyond begins (WORLD.md §4) | turn or lower that lens so the line falls behind its landmark or into the haze; say which in the delivery |
| R-5 | 1.10 s a realm is still too short to read | the user decides (U-8); longer pushes the gap after `n-five` over 3 s unless `n-five-qin` starts later and the clip grows by the same |
| R-6 | Facing out, Ignis's back is to his men; the bark could read as shouted at nobody | the bark is short and the band behind him answers at once (S13 → S14); the user decides (U-9) |
| R-7 | A copy close behind Ignis stays readable in the Theater (the 24 px cap) | turn the lens to put it out of the frame (R21) |
| R-8 | The near-unison raise is faulted as "an army on one frame" | it is spread over 3 frames with its own settles (D14); U-7 |
| R-9 | The silent bark reads as a yawn | the anticipation and the head's forward drive; U-5 |
| R-10 | `n-open`'s parts are placed by the envelope, not by ear | listen once and move `parts[].at` |
| R-11 | Swallows read as noise | larger and fewer; if still noise, drop them |
| R-12 | The card's 2.02 s is too short to read | its words are four and three; if it is, it may overlap the last of `n-open`'s subtitle by more (top band against bottom) |

### 10.3 For the user

| # | Question |
| --- | --- |
| U-1 | The story's Citadel is "white marble"; the set's walls are grey stone brick. Keep the set, or whiten the walls? |
| U-2 | Ignis keeps the cast's painted face with glowing eyes, so his face does not act. Give the lords with glowing eyes acting faces with glowing irises? |
| U-3 | Qin has pools of lava, not channels. Keep, or add channels to the set? |
| U-5 | Ignis's bark has no recording (STORY: *no words*). Silent, or record one (a voice for `ignis`)? **Settled** (the user, 2026-12-03: "yes they should be recorded"): `ignis-bark`, *"Hah!"*, and the Legion's `legion-grunt-1`-`6`, *"Hut!"* (§6.7) |
| U-7 | The Legion raises its crossbows within 3 frames of each other (the story's "single motion"). Keep the drill? |
| U-8 | The five realms are 1.10 s each, under "stood five great realms" and the gap after it. Is a banner over its land enough in that time? |
| U-9 | Ignis stands before his Legion facing out over the field (his face in the sun), his back to his men, and barks without turning. Is that right, or should he face his men (his face then in shade)? |
