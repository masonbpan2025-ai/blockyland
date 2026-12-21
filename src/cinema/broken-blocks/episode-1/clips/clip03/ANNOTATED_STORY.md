# Clip 3 · Oath Day: the first gifts · ANNOTATED STORY

*(in git since 2026-12-03, the user's order; `film/README.md`, "Where files live". The clip's bundle, frames and sheets stay in `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/theater3/`.)*

*The Age of Broken Blocks*, episode 1, *Ashes of the Oath*, beats **I.8-I.11**. This is the plan clip 3 is built from,
written by `film/guides/CREATE_ANNOTATED_STORY.md` from this folder's `STORY.md` (the clip's words), the episode's
`../BARS.md` and `../NOTES.md`, `../../CONTINUITY.md`, what every clip shares, `../ANNOTATED_COMMON.md` (cited as
**COMMON §n**), and clips 1 and 2's plans (cited as **clip 1 §n**, **clip 2 §n**), which this clip follows.

## 0. Header

- **Written** 2026-12-03 by round 01's builder, from the story and the recordings, before and while the code was
  written (the planner's older draft of this file, made before the 3-second pass, was replaced; it is in git's
  history). **Every number below is the code's** (`clip03.js`). `EP` = `outputs/broken-blocks/episode 1 - Ashes of
  the Oath`; `R` = `EP/build-critic/clip03/round-01`.
- **The clip:** **47.8 s, 1434 frames, 24 shots**, from the recordings (`public/cinema-broken-g4/audio/manifest.json`;
  every one of the clip's seven lines is recorded). Beats I.8 to the end of I.11: it cuts on the emperor's wince after
  the chest lands, before Aaron (I.12, clip 4). **No fade at either seam** (D1).
- **Never from the old episode** (NOTES B-01): nothing here was read in, or copied from, its code, pages or folder.
- **The code wins.** Where this plan and the engine disagree on a signature, the code wins; `R/BUILD.md` says so.
- **Notation** (clip 1 §0): `f12` is the 12th frame of a shot; `F642` a frame of the clip at 30 fps; a bare number is
  clip seconds. Coordinates are the world's (the Citadel's offset is 0, CONTINUITY 3.0): **x east, z south, y up**.
  The forum's floor is y 4, the tribute step's top 5 (z 6..7), the side steps' 6, the dais's 7. A figure's yaw: 0
  north, π south, -π/2 east, π/2 west; facing `(dx, dz)` is `atan2(-dx, -dz)`. A lens is `pos → look, fov`
  (vertical degrees, 16:9, letterboxed), keyed at the shot's first and last frame (`two(id, p0, l0, f0, p1, l1, f1)`)
  or following a walker's route (`follow(id, p0, p1, f0, f1, route, dy)`).

## 1. Read-first rules

| What | Where |
| --- | --- |
| The clip's code | `src/cinema/broken-blocks/episode-1/clips/clip03.js`, first line `import '../../../cineCanvas.js';` |
| What it shares | `clips/common.js`; this clip added `SCENE_LIGHT.hall`, `SCENE_LIGHT.avenue` and `NUMBERED.courtier` (§6.6) |
| The page | `broken-blocks-1-clip03.html` at the repository's top, made as clip 2's is |
| Inventions | `clips/INVENTIONS.md`: rows **I-190 to I-199** (§10.1) |
| The bundle | `EP/theater_mode_clips/theater3/`, built `--in-place` |
| The builder's work | `R/BUILD.md` (the delivery), `R/builder/` (the probes, the jobs, `wordless.mjs`), `R/frames/` (every frame, the sheets) |

- **Read-only, never edited by this clip:** the engine, the game, the cast and the world, as clip 1 §1 lists them;
  `sound.js`, `voices.js` and the audio (the sound agent's); clip 2's files.
- **The process** is clip 1 §1's: every page load through `film/scripts/heavy.mjs`, started detached, one job at a
  time, a progress log under `R/builder/`; the bundle `node film/scripts/heavy.mjs node film/scripts/build-theater.mjs
  broken-blocks-1-clip03.html --in-place --out="EP/theater_mode_clips/theater3"`; the checks this round runs:
  `check-theater-draws` (a gate), `check-film-scenery`'s `elsewhere` (a gate), `check-theater-shimmer` (reported); no
  other `check-film-*.mjs` page check before the user has seen the bundle; never `npm test`; no commit.
- **This clip adds no block to the world.** The throne, the gifts, the herald's staff and the banners are the kit's or
  the game's items drawn by the clip (§3.8).

## 2. Decisions and interpretations

| # | Decision | Why |
| --- | --- | --- |
| D1 | Straight cuts at both seams; `fadeIn: 0, fadeOut: 0`; the ambience full on frame 0 | film/README.md, "Making a movie clip by clip" |
| D2 | The clip ends on the emperor's wince (D6, 0.9 s after the chest's knock), the mariners holding Florin up | the brief's range: the shot after the chest lands, before Aaron; clip 4 opens with Aaron walking past the mariners holding Florin up (STORY I.12) |
| D3 | The avenue is filmed in two shots under "Each year, the five lords climbed the marble avenue"; the throne in one on "to swear the Beacon Oath"; the lords come into the hall on the cut to the herald (an ellipsis) | STORY I.8's own note (the 3-second pass): all of I.8 under the one line; A3 has no lords because its lens comes up the aisle through their row |
| D4 | The avenue is flat (W-9): "climbed" is the procession's stately walk toward the hall, seen from high behind them | the world's avenue is flat (CONTINUITY 3.3); U-32 asks the user |
| D5 | The throne hall is the open forum and dais under the crimson canopy (W-8) | the world has no roofed hall; U-31 asks the user |
| D6 | Each lord has the same five shots: the herald's knock and call; Bram's count; the walk up; the gift three-quarter from the floor; the gift's business; the emperor's reaction cut in on its beat | BARS clip 3; STORY I.8 "While the herald calls each lord, Bram's eyes go to the armed men behind him" |
| D7 | The lords wait in a row across the floor (z 12.6), each with his people behind him, and walk up to the presenting mark PM (29.5, 8.9) before the tribute step; the herald stands on the floor west of PM (CONTINUITY 3.2 HALL) | the marks the planner set in CONTINUITY are kept, so clips 4, 7 and 8 find them |
| D8 | Ignis carries his gift across his body in both hands from the avenue on (his own crossbow set down); after "Mostly" and his half-smile he steps up and lays it flat on the tribute step, and goes back to his place | the story does not say where a gift goes; the tribute step is the dais's lowest step, before the throne. The gift stays on the step for Vira and Florin |
| D9 | Vira keeps her potion: she holds it out through her line and takes it back | the emperor does not take it (he leans away) |
| D10 | The mariners carry the chest side by side by its two ends; they set it down behind Florin; he turns round to it, lifts it, turns back to the throne with it | "two mariners puffing behind him with a chest of gold between them. He waves them off, because he will present it himself" |
| D11 | The giggle is heard: a CROWD block added to STORY I.9 (dated note) | the 3-second pass counted it as a sound, but a plain paragraph is never heard; without it 19.95-23.60 is 3.65 s with no meaningful sound |
| D12 | The crown stays the cast's spiked crown, not a laurel (U-33) | the cast's look stays (the user's rule); CONTINUITY 8.3 #13 |
| D13 | The emerald's green light over the throne is a declared lamp in the emperor's shots (W-10) | the world's emerald block is unlit; `natural` adds no light the scene does not declare |
| D14 | The sound is data: the rows the sound agent makes (`make: true`), the voices to record (`record: true`); the review copy is mixed from what sound.js can make today at clip 1's balance | the brief: MIX and the soundtrack are the sound agent's; B-09 |

## 3. Globals

### 3.1 Film

30 fps, 1434 frames (47.8 s), 1280 x 720 letterboxed. Two scenes: `avenue` (A1, A2) and `hall` (the rest).

**The seams:** clip 2 ends 1.08 s after Tusker's snort; this clip's first word ("Each year,") is at 0.56 s: 1.64 s
across the cut. It ends 1.05 s after the chest's jingle (46.75): clip 4 may open with at most 1.95 s before its first
meaningful sound.

### 3.2 The place

The Hallowed Citadel only (`K.buildWorld({ places: ['citadel'] })`). The avenue x 25..33, z 22..75, flat at y 4
(chiseled quartz edges at x 25 and 33, the red carpet x 28..30); lantern structures on its edges at z 28-32 (west),
50-54 (east), 64-68 (west), which the ranks leave out. The forum floor z 7..21 (quartz and andesite, the carpet up its
middle). The tribute step z 6..7 (top 5) x 23..35; the side steps x 24 and 34 (top 6) and z 5 (top 6, the carpet's
tongue x 28..30 at 7); the dais x 25..33, z -1..4 (top 7) under the canopy (gold y 12, red wool 13, the emerald
block at (29, 14, 1)); pillars at (26, 0), (26, 3), (32, 0), (32, 3).

### 3.3 The light

`natural` throughout (the user's rule): the chapter's sun (`K.LIGHT_I`: bearing 149, elevation 58), the scene's fog
(`SCENE_LIGHT.avenue`: focus (29.5, 4, 45), fog 110-480, shadow box 60; `SCENE_LIGHT.hall`: focus (29.5, 4, 8), fog
90-420, shadow box 30). Every shot but A1 exposes for its subject's face with the marble's warm bounce (`#f2c8a8`,
0.5; 0.4 on the throne): the lords face north, away from the sun. The emperor sits in the canopy's shade: his shots
declare the emerald's lamp `{ kind: 'lamp', at: [29.5, 11.7, 2.0], color: 0x40ff80, intensity: .6 }` (I-199).

### 3.4 The clocks (`E`, clip seconds)

| Key | t | What |
| --- | --- | --- |
| OATH | 0.50 | `n-oath` starts (voice 0.56-7.43) |
| K1, K2, K3 | 8.85, 23.60, 36.10 | the herald's staff lands |
| IGNIS, VIRA, FLORIN | 9.05, 23.80, 36.30 | the herald's calls start |
| WALK_I | 10.20 | Ignis leaves the row (2 m/s); at PM 13.35 |
| BOW | 13.50 | the shortest bow lands |
| GIFT_I, OUT_I | 13.55, 13.95 | `ignis-gift` starts; the crossbow held out |
| SMOKE, PINCH | 17.80, 18.68 | the ember glows from 17.75 and the curl rises through "Fireproof" (17.91-18.58); the fingers close on the ember in the 0.4 s pause after the word (the voice silent 18.64-19.04; the hiss heard alone); every puff gone by 18.80 (fix round 01, 2026-12-04: F-02 had them at 17.80, 18.45, inside the word; the critic's sound review, A-02, moved the pinch into the pause; the builder had 17.95, 18.75) |
| MOSTLY | 19.47 | "...Mostly." (to 19.95) |
| GIGGLE, GIGGLE_END | 21.10, 21.36 | the giggle; cut off, the hand to the mouth (fix round 01, A-07: was 21.55; the giggle's two notes are over by 21.34) |
| SMILE_I | 22.05 | *An old man in a laurel*: the half-smile |
| STEP_I, LAY_I, BACK_I | 22.55, 23.75-24.30, 24.60 | Ignis steps up to the tribute step, lays the crossbow on it, goes back |
| WALK_V, GIFT_V, OUT_V | 24.70, 28.20, 28.65 | Vira leaves the row (1.6 m/s; at PM 28.08); her line; the potion held out |
| ASSASSIN, STEPBACK | 32.15, 32.45 | "assassin" (32.15-32.85); the court's front row steps back |
| LEAN | 33.45 | the emperor leans away |
| BACK_V | 35.30 | Vira goes back |
| WALK_M, WALK_F | 36.30, 36.55 | the mariners and Florin leave the row |
| SET | 39.80-40.10 | the chest set down behind Florin |
| TURN_F, WAVE | 39.95, 40.55 | Florin turns round; waves them off (twice) |
| STEP_F, BEND, LIFT, TURN_N | 40.55, 41.20, 41.45, 41.50 | a step to the chest, the bend, the lift, the turn back to the throne |
| GIFT_F | 40.65 | `florin-gift` starts ("Pure coastal gold, Majesty!" 40.82-43.23) |
| FINEST, OOF | 43.55, 44.91 | the heave to the chin; the jolt |
| LUMBAR | 45.45-45.85 | the back gives ("my lumbar!" 45.43-46.12) |
| DROP | 46.20 | the chest's last inch: the knock and the jingle |
| HURRY | 45.95 | the mariners start in as his back gives and take his arms (by 46.5) (fix round 01: was 46.30) |
| END | 47.80 | the clip's end |

### 3.5 The routes (`cineGait.route`, `paced`; never x and z by lerp)

- **The procession** (A1, A2): everyone north at 1.3 m/s on his own straight line, offset (right, back) from Ignis
  (x 29.5, at z 50 at t 0): the crossbowmen (∓0.9, 1.5), Vira (-0.5, 3.3), the assassin (-1.2, 4.3), Florin (0.4,
  5.6), the mariners (-0.35 and 1.15, 7.0) with the chest between them, Aaron (-0.6, 8.6), George and Tusker (-0.6
  and 0.9, 10.4), the warden (0.15, 11.8).
- **Ignis:** the row (25.7, 12.6) → PM at 2 m/s from 10.20; PM → (29.5, 7.45) 22.55-23.70; back by (27.3, 8.4) and
  (25.7, 10.6) to the row at 1.4 m/s from 24.60.
- **Vira:** (27.5, 12.6) → (28.6, 10.4) → PM at 1.6 m/s from 24.70; back the same way at 1.5 m/s from 35.30. **The
  assassin** a step behind on her left: (28.2, 13.6) → (27.9, 11.0) → (28.75, 9.55) from 24.90; back from 35.50.
- **Florin:** (29.4, 12.6) → PMf (29.95, 9.25) at 2 m/s from 36.55; turns south 39.95; steps to (29.95, 9.6)
  40.55-41.00; turns north 41.50.
- **The mariners** side by side, the chest between them: (28.7, 14.6) and (30.2, 14.6) → (29.2, 10.15) and (30.7,
  10.15) at 1.5 m/s from 36.30; back to (28.65, 11.2) and (31.25, 11.2) after the wave; run in 46.30-46.85 to (29.3,
  9.7) and (30.6, 9.7) facing him.

### 3.6 The cast (COMMON §3; `K.makeFigure(id, k)`; CONTINUITY §4)

| Figure | Entry | Mark | Holds (this clip) |
| --- | --- | --- | --- |
| the Old Emperor (B-16) | `oldEmperor` | seated (29.5, 7, 2.05), yaw π, on the throne (seat 7.54) | the sceptre (R); the cup hidden |
| Vesper | `vesper` | (31.15, 7, 2.1), yaw 2.75 | the scroll (R) |
| Bram | `bram` | (33.6, 4, 7.9), yaw 1.95 | the siege arms (U-37) |
| the herald | `herald` | (26.7, 4, 7.85), yaw -1.9 | the kit's staff, stood on the floor (I-193) |
| the giggler | `courtier`, 3 | (24.7, 6, 5.5), on the west side step | nothing |
| Ignis | `ignis` | the row (25.7, 12.6) | the gift (I-191) in both hands; his own crossbow hidden |
| two crossbowmen | `qinCrossbow` 0, 1 | (24.9, 14.3), (26.5, 14.3) | their crossbows |
| Vira | `vira` | (27.5, 12.6) | the pink potion (R, I-194), her staff (L) |
| the assassin | `bogAssassin` | (28.2, 13.6) | his daggers |
| Florin | `florin` | (29.4, 12.6) | the chest (I-195); sceptre and nightcap hidden |
| two mariners | `qiMariner` 0, 1 | (28.7, 14.6), (30.2, 14.6) | the chest by its ends; spears hidden |
| Aaron | `aaron` | (31.3, 12.6) | his bow (L); the silver tray on his right fist (I-200), for clip 4 |
| George, Tusker | `george`, `tusker` | (33.1, 12.6), (34.8, 12.8) | the velvet cushion in both fists (I-201), for clip 4, his staff hidden (U-154); golden axe (R) |
| a Wei warden | `jinWarden`, 0 | (33.95, 14.3) | his axe |
| three courtiers of the east front row (fix round 01, F-01) | `courtier`, 2, 4, 5 | (35.17, 9.54), (35.18, 10.59), (34.83, 11.59), facing WNW | nothing; a hand to the mouth on "assassin" |

**Copies** (`createModelArmy` through `SF.createSurfacedArmy`, the kit's painted faces): the Praetorians, one
template of `guardSword` posed in the salute (I-197): 44 in all, 36 down the avenue (x 25.55 and 33.45, every 2.5 m from z
24.25, none where the lantern structures stand), 6 in the aisle (x 25.9 and 33.1, z 16.2, 18.6, 21.0), 2 beside the
throne (25.45, 7, 1.6) and (33.55, 7, 1.6); the court, six templates of `courtier(0..5)` (I-198): 27, two blocks of
3 x 4 (west x 21.9-24.4, z 7.7-10.8; east x 34.75-37.1, z 8.4-11.5) and three on the steps' ends; since fix round 01
24 copies, the east block's front row's 2nd-4th places taken by three full cast courtiers (2, 4, 5) that C5 reads; the
copies' `stern` slot painted pleasant and `shock` painted for the step back (`expressions: ['shock']`).

### 3.7 Faces

Acting faces by one `faceScript` (§6.4): the emperor, Vesper, Bram, the herald, the giggler, Florin, the mariners,
Aaron, George, the warden and the crossbowmen; the herald's and Florin's lines move their mouths. Painted faces by
expression keys: Ignis `stern` → `proud` on his line → `stern` → `knowing` on "Mostly" and on *An old man in a laurel*;
Vira `calm` → `knowing` → a `wink` on "assassin" → `happy` as she enjoys it; Tusker and the assassin `stern`. Lords
stern or in character, never cute (N-02). The copies: the Praetorians `stern`; the court `curious` or `happy`,
`shock` as they step back.

### 3.8 Set pieces the clip draws (each an invention, §10.1)

The throne (the kit's, placed: I-190); Ignis's gift (I-191) and its smoke (I-192); the herald's staff (I-193); the
pink potion (I-194); the chest (I-195); the banners over the avenue (I-196); Aaron's tray (I-200) and George's
cushion (I-201), clip 4's gifts, carried from the avenue on so the cut into clip 4 finds them in their hands.

### 3.9 Focus: who may be read

At most five in focus (`CS.fewSharp` on each shot's eyes); copies are never among them; A1 is the big view (deep
lens, no face readable, moving every frame, 2.9 s).

### 3.10 The draw budget

≤ 700 draws a shot and ≤ 60 a figure (`check-theater-draws`); `compactCast(people, { rig, skipHidden: true })` last.
As built (round 01): an instanced crowd is never frustum-culled and each of its templates costs all its meshes whenever
one copy is listed (the guard template 54 meshes, 231 draws; a courtier template 21, about 95). So: the crowds are
listed only where the lens sees them (`seen`), the court is two templates, not six, and hidden in the avenue; the
hall's Praetorians are six full figures, compacted (4 in the aisle, 2 beside the throne; the pair at the doors dropped), and
those more than 10 m from the lens cast no shadow; a cast figure outside the lens (and its shadow) is hidden
(`cullCast`).
The full figures: 19 (5 of the court, 14 of the lords' parties); in the hall shots before the herald's first call
the lords' parties are not drawn.

### 3.11 Words on screen and the lines

English subtitles with the Chinese below; the lords' lines split in two parts at their pauses (§6.2).

## 4. The shot list

| # | Id | Frames | t | Words under it | What it shows |
| --- | --- | --- | --- | --- | --- |
| A1 | `avenueHigh` | 87 | 0.000-2.900 | "Each year, the five lords" | the big view: the procession up the avenue between the saluting ranks, banners, the hall at its end |
| A2 | `lordsWalk` | 72 | 2.900-5.300 | "climbed the marble avenue" | the five lords abreast at the procession's head (Vira, Ignis with the crossbow across him, Florin; Aaron and George a pace behind), a lens backing before them (fix round 01, F-05) |
| A3 | `throne` | 99 | 5.300-8.600 | "to swear the Beacon Oath." | up the aisle to the emperor on his throne, Vesper at his shoulder, Bram at the foot of the dais |
| B1 | `heraldIgnis` | 54 | 8.600-10.400 | the knock; "Warlord Ignis" | the herald, his staff lifted and struck |
| B2 | `bramCount1` | 33 | 10.400-11.500 | "of the Redstone" | Bram's eyes on the two crossbowmen |
| B3 | `ignisStrides` | 66 | 11.500-13.700 | "Legion!" | Ignis strides up the hall; the bow |
| B4 | `ignisGift` | 111 | 13.700-17.400 | "A five-bolt Redstone Crossbow, Majesty." | the crossbow held out at arm's length toward the throne, its picture to the lens, from his right and below (fix round 01, F-03) |
| B5 | `fireproof` | 81 | 17.400-20.100 | "Fireproof. ...Mostly." | from above his right: the ember and the curl of smoke on "Fireproof", the pinch inside the word, the hiss (fix round 01, F-02) |
| B6 | `emperorMostly` | 27 | 20.100-21.000 | — | the emperor's smile falters |
| B7 | `giggle` | 30 | 21.000-22.000 | the giggle | a courtier giggles and stops |
| B8 | `boyInLaurel` | 30 | 22.000-23.000 | — | Ignis's half-smile at the emperor, from his darker side; he starts up to the step (fix round 01, F-17: cut before he walks out of the frame) |
| C1 | `heraldVira` | 63 | 23.000-25.100 | the knock; "Spymaster Vira" | the herald from the step (fix round 01: from 23.00) |
| C2 | `bramCount2` | 30 | 25.100-26.100 | "of the Bog-Benders!" | Bram's eyes on the assassin; his brows drop |
| C3 | `viraGlides` | 69 | 26.100-28.400 | — | Vira glides up, her assassin behind; Ignis going back past them (fix round 01, F-15: her hat kept inside) |
| C4 | `viraGift` | 102 | 28.400-31.800 | "A potion of eternal friendship." | from the tribute step nearly before her: the pink bottle raised in her right hand, swirling, her staff beside her face (fix round 01, F-04) |
| C5 | `courtStep` | 45 | 31.800-33.300 | "My assassin insists" | low from the aisle: three cast courtiers of the east front row, pleased, then alarmed and stepping back in a ripple, the copies behind soft (fix round 01, F-01) |
| C6 | `emperorLeans` | 45 | 33.300-34.800 | "you try it." | the emperor leans away; Vesper's smile thins |
| C7 | `viraEnjoys` | 21 | 34.800-35.500 | — | Vira enjoys it (fix round 01, F-15: cut before she turns away) |
| D1 | `heraldFlorin` | 54 | 35.500-37.300 | the knock; "Lord Florin" | the herald on a long lens across the hall |
| D2 | `bramCount3` | 27 | 37.300-38.200 | "of the Gilded" | Bram's eyes on the mariners |
| D3 | `florinBustles` | 60 | 38.200-40.200 | "Maritime!" | Florin bustles up, the mariners puffing behind; the chest set down; he turns to them |
| D4a | `florinWave` | 49 | 40.200-41.833 | "Pure coastal gold," | (fix round 01, F-07: new) from the south, past the mariners: his face as he waves them off, bends to the chest and lifts it |
| D4b | `florinLift` | 47 | 41.833-43.400 | "Majesty!" | cut on his turn to the throne: the great show, the chest up to his chin, his face proud (fix round 01, F-07) |
| D5 | `lumbar` | 86 | 43.400-46.267 | "The finest—oof—my lumbar!" | the heave, the jolt, the back gives; the mariners start in; the chest's last inch (fix round 01, F-06/F-14: cut two frames after the knock) |
| D6 | `emperorWince` | 46 | 46.267-47.800 | — | the emperor winces at the knock: from the shot's first frame, landing at 46.43 |

## 5. One block per shot

Each block: the lens, the bodies, the faces, and **Done when** (what a critic checks on the frames).

#### A1 · `avenueHigh` · 0.000-2.900 · "Each year, the five lords"
- **Lens:** high over the avenue behind the procession, moving with it: (32.6, 13.2, 73) → (32.1, 12.2, 69), looking
  at (29.5, 4.6, 46) → (29.5, 4.8, 42.5), fov 46 → 45; deep (f/9).
- **Bodies:** the procession at 1.3 m/s (§3.5), Ignis at z 50 → 46.2; the ranks saluting; the banners; the court's
  copies far off in the hall.
- **Done when:** the procession, the two ranks and the banners read as one parade up a long marble avenue toward the
  hall; no face readable; the lens moves on every frame.

#### A2 · `lordsWalk` · 2.900-5.300 · "climbed the marble avenue"
- **Fix round 01 (2026-12-04, F-05; CROWD_SHOTS S12):** the five lords walk at the procession's head (`FILE`, right
  and back of Ignis): Vira (-1.5, .1), Ignis, Florin (1.5, .15); Aaron (-.75, 1.65) and George (.75, 1.6) a pace behind;
  Tusker (2.05, 2.5); their people behind them (the assassin, the crossbowmen, the warden, the mariners with the chest,
  2.7-5.4 m back).
- **Lens:** backing before them, 1.7 m up, 5.4 m ahead of Ignis and closing at 0.34 m/s, looking at 1.45 m 0.7 m behind
  him, fov 40; the five lords' eyes the five in focus, their people soft.
- **Done when:** five lords walk at the lens abreast, Ignis with the crossbow across him, the saluting ranks either
  side; feet keep pace (no slide).

#### A3 · `throne` · 5.300-8.600 · "to swear the Beacon Oath."
- **Lens (fix round 01, F-12):** a slow push from the aisle up to the throne, ending closer and higher: (29.75, 6.6,
  13.6) → (30.5, 7.95, 10.2), look (29.6, 8.0, 2.3) → (30.0, 8.15, 2.6), fov 40 → 28; the focus on the emperor and
  Vesper only (with Bram in it, the emperor went soft at the end). The throne's gold rougher (0.62), so its base no longer
  flares.
- **Bodies:** the emperor seated, sceptre in hand; at 6.4 his head drifts up and aside (the feast); Vesper smiling at
  nothing; Bram at the foot of the dais; the herald with his staff; the court either side; the throne guards.
- **Done when:** the emperor, the canopy and Vesper in one picture on "to swear the Beacon Oath"; his face bored and
  delighted at once (`smile` then `thinking`); Bram readable at the dais's foot.

#### B1 · `heraldIgnis` · 8.600-10.400 · the knock; "Warlord Ignis"
- **Lens:** `framed`: frameFor on the herald posed at 8.85 with the staff's foot inside the picture (size 0.74, side
  frontRight, height knee, fov 36, margin 0.1, `also: ['staffFoot']`; A-01: the knock's source on screen, above the
  Theater's control bar); a push of 0.035 a second from the cut. (Round 01's first take, size 0.82, lost the foot under
  the bar.)
- **Bodies:** the staff lifted 0.3 m in 9 frames from 8.43, struck in 3 frames, landing on 8.85; chin up, the call.
- **Done when:** the staff's foot meets the floor on the knock's frame; his face to the lens, calling.

#### B2 · `bramCount1` · 10.400-11.500 · "of the Redstone"
- **Lens:** `framed`: frameFor on Bram at 10.9 (size 1.3, side -60, chest, fov 30, headroom 0.12), from south of him,
  clear of the sword he holds; a slow push.
- **Done when:** his eyes go to one crossbowman, then the other (10.35, 10.95): he is counting.

#### B3 · `ignisStrides` · 11.500-13.700 · "Legion!"
- **Lens:** from the tribute step's east end, following his head: (32.0, 6.0, 6.4) → (31.8, 5.95, 6.5), fov 40 → 36.
- **Done when:** a stride, not a stroll (2 m/s), the crossbow across him; the bow at 13.50 a nod of shoulders and chin
  of 0.4 s ("the shortest bow the court has ever seen").

#### B4 · `ignisGift` · 13.700-17.400 · "A five-bolt Redstone Crossbow, Majesty."
- **Lens (fix round 01, F-03):** `framed`: frameFor on Ignis at 15.2 with the crossbow's corners inside (size 1.3,
  side frontRight, waist, fov 32, headroom 0.1): (31.92, 5.21, 6.08), look (29.54, 5.78, 8.95); a slow push. The huge
  pauldron on the far side; the crossbow against the hall's pale wall.
- **Bodies:** the crossbow held out toward the throne at arm's length (1.42 m up, 0.68 m before him; was 1.3 and 0.5)
  and turned 25 degrees about its upright so its picture faces the lens; the fists on the stock and under the prod
  (IK); the five bolts and the red veins.
- **Done when (BARS clip 3; RC2 F-01):** hand, crossbow and face in one picture; the five bolts and the veins
  readable; his face stern and proud.

#### B5 · `fireproof` · 17.400-20.100 · "Fireproof. ...Mostly."
- **Lens (fix round 01, F-02):** from his front-right and above, 2.15 m up looking down 12 degrees: (31.04, 6.15, 6.5)
  → (30.95, 6.12, 6.6), look (29.61, 5.68, 8.55), fov 33 → 32; the focus on his eyes and the ember together.
- **Bodies (fix round 01):** the ember (5.5 cm, the game's orange, bright past the bloom) on top of the bolts' stack
  from 17.75; a thin curl of ten 3 cm grey squares (a fixed grey, `toneMapped` off, still opaque: a see-through square
  writes no depth) from 17.84, one every 0.082 s to the pinch, on one slow sway, rising 0.3 m/s; his left hand leaves
  the prod at 18.31, reaches over and closes on the ember on 18.68, in the 0.4 s pause after "Fireproof" (the critic's
  sound review, A-02: the hiss is heard alone there), holds 0.15 s, goes back by 19.15; the ember dies in his fingers
  and the whole curl is gone by 18.80; his eyes stay on the emperor.
- **Done when:** the ember is pinched out on "Fireproof" (BARS): the curl starts with the word and stops at the pinch,
  his head does not go down.

#### B6 · `emperorMostly` · 20.100-21.000
- **Lens:** `framed`: frameFor on the emperor at 20.4 with Vesper inside (size 1.2, side front, chest, fov 30):
  (29.57, 8.34, 7.57), look (29.58, 8.23, 2.1); a slow push.
- **Done when:** his smile falters (`doubt` from 19.67; a small start back at 19.72); Vesper beside him.

#### B7 · `giggle` · 21.000-22.000
- **Lens:** `framed`: frameFor on the giggler at 21.4 (size 1.15, side frontRight, chest, fov 30): (26.66, 7.43,
  8.66), look (24.92, 7.44, 5.37).
- **Done when:** she giggles (shoulders shaking, `joy`) 21.10-21.36 and stops dead, her hand to her mouth on the
  giggle's stop, `alarm` (fix round 01, A-07: was 21.55, 0.2 s after the giggle ended).

#### B8 · `boyInLaurel` · 22.000-23.000 (fix round 01, F-17: 30 frames, cut before he walks out of the frame)
- **Lens (fix round 01, F-17):** `framed`: frameFor on Ignis at 22.4 (size 1.3, side frontLeft, chest, fov 30): his
  darker side and his mouth to the lens (the pale side of his helm filled the picture from frontRight).
- **Done when:** the half-smile (`knowing`, the head tipped) at the emperor; he starts up toward the step.

#### C1 · `heraldVira` · 23.000-25.100 · the knock; "Spymaster Vira" (fix round 01: from 23.00)
- **Lens:** `framed`: frameFor on the herald at 23.6 with the staff's foot inside (size 0.78, side front, height 1.2 m,
  fov 30, margin 0.1, `also: ['staffFoot']`); Ignis crosses its foreground going back to his place.
- **Done when:** the knock on 23.60; the call. (Ignis lays the crossbow on the step behind the lens's side, 23.75-24.30.)

#### C2 · `bramCount2` · 25.100-26.100
- **Lens:** `framed`: frameFor on Bram at 25.6 (size 1.35, side front, chest, fov 30): (30.24, 5.55, 9.11), look
  (33.69, 6.02, 7.68).
- **Done when:** Bram's eyes on the assassin (25.05), the brows drop (`notice` → `resolve` 0.55 at 25.55; `doubt` and `contempt` drop the lids until the eyes read shut at this size: scout s2).

#### C3 · `viraGlides` · 26.100-28.400
- **Lens:** from the tribute step down the hall, following Vira: (30.2, 5.9, 6.5) → (30.1, 5.85, 6.6), fov 30 → 43,
  looking at her route 1.46 m up (fix round 01, F-15: was fov 36 and 1.38 m; her hat was cut as she neared).
- **Done when:** she glides (1.6 m/s, even, no bob), the assassin a step behind on her left; Ignis going back to his
  place past them on the left of the picture.

#### C4 · `viraGift` · 28.400-31.800 · "A potion of eternal friendship."
- **Lens (fix round 01, F-04):** from the tribute step nearly before her, 17 degrees to her left: (28.55, 5.3, 6.15) →
  (28.6, 5.3, 6.27), look (29.35, 5.68, 8.75), fov 38 → 37: her face, her hat, the bottle raised; her staff (left hand)
  stands beside her face, not through it; her assassin soft over her left shoulder. From her right (+50, scout f3) her
  raised arm crossed her face.
- **Bodies (fix round 01):** the potion offered toward the dais on a straight right arm: from the shoulder, forward,
  11° up and 23° out to her right, the fist at her shoulder's height in front of her, clear of her face and of the
  subtitles; the arm swings up straight from her side on OUT_V (the user's note, 2026-12-04: "Vira's arm is bending up
  which looks awkward": the first fix put the fist at 1.70 m by her temple, the forearm folded straight up). The bottle
  1.6 times the cast's so it stands out of her fist; its swirl stronger (0.5-1.4) and its glow pulsing.
- **Done when:** the pink bottle held out upright toward the throne at 28.65, its liquid swirling; her face `knowing`.

#### C5 · `courtStep` · 31.800-33.300 · "My assassin insists"
- **Lens (fix round 01, F-01; CROWD_SHOTS S3):** low from the aisle, 1.1 m up, 3.8 m before the east block's front row:
  (31.3, 5.1, 9.5) → (31.38, 5.1, 9.52), look (35.1, 5.3, 10.22), fov 38 → 37; the three cast courtiers in focus, the
  copies behind soft. (framed's frameLeft search stood behind George's shoulder: scout f1.)
- **Bodies (fix round 01):** three cast courtiers (`courtier(2)`, `(4)`, `(5)`) take the east front row's 2nd-4th places;
  pleased (smile) until "assassin", then `alarm` (the middle one `fear`) at 32.39-32.52 and a step back of 0.55 m on a
  route, walking backwards (0.06, 0, 0.13 s apart), a recoil beat (lean back, a hand to the mouth); the copies step
  back 0.6 m (front row) and 0.3 m (behind) with their legs walking, their faces painted `shock` (the court's own
  faceSets: a pleasant face in the `stern` slot until then).
- **Done when (BARS):** the court steps back on "assassin", in a ripple, not as one.

#### C6 · `emperorLeans` · 33.300-34.800 · "you try it."
- **Lens:** frameFor on the emperor at 33.7 with Vesper (scout s1 c6a; size 1.3, side frontRight, chest, fov 30),
  typed: (26.57, 8.31, 5.68) → (26.69, 8.31, 5.55), look (29.76, 8.29, 1.92), fov 30 → 29.5.
- **Done when:** he leans away (to his left, head back, 33.45); Vesper's smile thins (`smile` 0.35 → 0.1 from 32.45).

#### C7 · `viraEnjoys` · 34.800-35.500 (fix round 01, F-15: 21 frames, cut before she turns to go)
- **Lens:** `framed`: frameFor on Vira at 35.2 (size 1.3, side frontLeft, chest, fov 30, headroom 0.12): (26.87, 5.49,
  6.34), look (29.65, 6.14, 8.92).
- **Done when:** her head tilts (34.95), `happy`; she turns to go at 35.3.

#### D1 · `heraldFlorin` · 35.500-37.300 · the knock; "Lord Florin" (fix round 01: from 35.50)
- **Lens:** `framed`: frameFor on the herald at 36.1 with the staff's foot inside (size 0.82, side front, waist, fov 20,
  margin 0.1, `also: ['staffFoot']`), a long lens across the hall from the east; Florin crosses its foreground. The lens
  stands in the east block's front row: the three cast courtiers (fix round 01) are not drawn within 2.6 m of a lens, as
  the copies are not (`offLens`).
- **Done when:** the knock on 36.10; the herald's face calling, the court soft behind him.

#### D2 · `bramCount3` · 37.300-38.200
- **Lens:** `framed`: frameFor on Bram at 37.7 (size 1.25, side frontLeft, chest, fov 30): (31.77, 5.54, 11.12), look
  (33.6, 5.96, 7.62).
- **Done when:** Bram's eyes go to each mariner (37.25, 37.75).

#### D3 · `florinBustles` · 38.200-40.200 · "Maritime!" (fix round 01: to 40.20, cut as he turns to the mariners)
- **Lens:** from the step's east end, following Florin: (32.2, 6.0, 6.6) → (32.0, 6.0, 6.8), fov 42 → 40.
- **Done when:** he bustles (2 m/s), the mariners puffing behind with the chest between them, leaning away from it;
  they set it down (39.80-40.10); he turns round and waves them off twice (40.55, 40.85).

#### D4a · `florinWave` · 40.200-41.833 · "Pure coastal gold," (fix round 01, 2026-12-04, F-07: new)
- **Why:** D4 opened on his back (he faces south to the mariners and the chest until his turn at 41.5), and a block
  head shows no face side-on, so D4 is two shots cut on his turn.
- **Lens:** from the south, 1.1 m up, past the two mariners as they let go of the chest: (29.95, 5.1, 13.1) →
  (29.95, 5.1, 12.85), look (29.95, 5.15, 9.4), fov 36 → 35; the throne behind him.
- **Done when:** his face as he waves them off (40.55, 40.85; contempt, then joy at the chest from 40.95), bends to the
  chest (41.2) and lifts it (41.45); the cut on his turn.

#### D4b · `florinLift` · 41.833-43.400 · "Majesty!"
- **Lens:** `framed`: frameFor on Florin at 42.0 with the chest's corners inside (size 1.2, side frontRight, waist,
  fov 34): (32.13, 5.06, 6.98), look (29.93, 5.54, 9.67); it opens on his face coming round.
- **Bodies (fix round 01, F-07, N-24):** the great show as a beat: the chest up 0.32 m to his chin in 0.3 s once he
  faces the throne (41.95-42.25), chin up 0.25, the weight back, held 14 frames, settled by 43.15; his face `joy`
  (0.85 at 41.8, a proud boast, not `resolve`).
- **Done when (BARS):** he turns back to the throne with the chest and shows it, chin up, beaming; the gift and his
  face in the picture.

#### D5 · `lumbar` · 43.400-46.267 · "The finest—oof—my lumbar!" (fix round 01: cut two frames after the knock)
- **Lens (fix round 01, F-14: 0.45 m lower and a little south, so the chest's bottom and the floor read at the drop):**
  side-on from the east, between Bram (33.56, 7.74) and the court's east block (x 34.75): (33.0, 4.75, 8.45) →
  (32.9, 4.75, 8.5), look (30.0, 5.05, 9.3) → (30.0, 5.0, 9.3), fov 46 → 45; Florin whole from
  the shins with his head inside through the heave, the chest on the floor before him, the mariners coming in from the
  left. (frameFor's side 80 stood in the court's front row: scout s2. Round 01's first take, at 5.0 m and fov 40, lost
  his head in the heave.) The east mariner holds him from behind his right side, at (30.4, 10.2), not between him and
  the lens.
- **Bodies:** the heave to the chin (43.55) with a dip before it (fix round 01), trembling harder after it (0.035 + 0.018
  at 31 and 47 rad/s, growing); his face `resolve` from 43.45, `pain` on "oof" (44.88) and on "lumbar"; the jolt (44.91);
  the back gives 45.45-45.85 (folded, the chest 3 cm off the floor); the mariners start in as it gives (45.95, fix round
  01: was 46.30) and take his arms by 46.5; the last inch (46.20); his right hand to the small of his back.
- **Done when (BARS):** Florin's back gives on "lumbar"; the chest drops the last inch on the knock; his face `pain`.

#### D6 · `emperorWince` · 46.267-47.800 (fix round 01, F-06: from two frames after the knock; the wince from its first frame, landing at 46.43: A-01)
- **Lens:** `framed`: frameFor on the emperor at 47.2 with Vesper (size 1.4, side 15, chest, fov 28): (28.16, 8.34,
  7.58), look (29.66, 8.28, 2.11).
- **Done when:** the emperor winces at the knock (`pain`, shoulders up); the cut to clip 4 on his face.

## 6. Data and pseudo-code

### 6.1 The cut list and the times

`CUT` and `E` in `clip03.js` (§3.4, §4).

### 6.2 The lines (all recorded; `public/cinema-broken-g4/audio/<id>.wav`)

| id | Speaker | Start | Recorded | Voiced phrases (s into the file) | Parts (subtitle) |
| --- | --- | --- | --- | --- | --- |
| `n-oath` | narrator (Charon) | 0.50 | 7.33 s | "Each year," 0.06-1.00; "the five lords climbed the marble avenue" 1.21-4.54; "to swear the Beacon Oath." 4.89-6.93 | one |
| `h-ignis` | herald (Achird) | 9.05 | 3.56 s | 0.02-1.60; 1.77-3.44 | one |
| `ignis-gift` | Ignis (Alnilam) | 13.55 | 6.63 s | "…Crossbow," 0.23-2.89; "Majesty." 3.07-3.53; "Fireproof." 4.36-4.97; "Mostly." 5.92-6.40 | at 0 and 4.2 |
| `h-vira` | herald | 23.80 | 3.44 s | 0.27-1.76; 1.95-3.30 | one |
| `vira-gift` | Vira (Kore) | 28.20 | 6.73 s | 0.04-2.87; "My assassin insists you try it." 3.69-6.21 | at 0 and 3.55 |
| `h-florin` | herald | 36.30 | 3.29 s | 0.02-1.16; 1.29-3.16 | one |
| `florin-gift` | Florin (Fenrir) | 40.65 | 5.63 s | "Pure coastal gold, Majesty!" 0.17-2.58; "The finest" 2.80-4.01; "oof" 4.26-4.36; "my lumbar!" 4.78-5.47 | at 0 and 2.7 |

### 6.3 Events and the shots they fall in

| Event | t | Shot |
| --- | --- | --- |
| the knocks | 8.85, 23.60, 36.10 | B1, C1, D1 |
| the bow | 13.50 | B3 |
| the gift out | 13.95 | B4 |
| the ember, the curl, the pinch | 17.75, 17.84, 18.68 (builder: 17.95, 18.75) | B5 |
| the giggle, the hand to the mouth | 21.10-21.36 (builder: 21.55) | B7 |
| the lay | 23.75-24.30 | C1 (off its picture) |
| the potion out (a straight arm, forward and out to her right, at shoulder height) | 28.65 | C4 |
| the step back | 32.39-32.85 | C5 |
| the lean away | 33.45 | C6 |
| the set-down | 39.80-40.10 | D3 |
| the wave, the bend, the lift | 40.55, 41.20, 41.45 | D4a (fix round 01) |
| the turn, the great show | 41.50-41.90, 41.95-43.15 | D4b (fix round 01) |
| the heave, the jolt, the back, the mariners start in, the drop | 43.55, 44.91, 45.45-45.85, 45.95, 46.20 | D5 |
| the wince | 46.267-46.43 (builder: 46.28) | D6 (from 46.267) |

### 6.4 The faces as data

`beats` in `clip03.js`: each acting face's emotion and look by time (looks at a walker follow his route); the herald's
lines `shout` 0.7, Florin's `speaking`; painted faces by `D.expressions` (§3.7).

### 6.5 Business as data

- **The gift (I-191):** `giftAt(t, w)`: across the body at the belt (forward 0.32, 1.02 up) while walking; out toward the
  throne (forward 0.68, 1.42 up, turned 25 degrees to B4's lens; fix round 01, F-03; was 0.5 and 1.3) from 13.55-13.95 to
  22.30-22.75; laid flat on the step at (29.5, 5.035, 6.6) over
  23.75-24.30 (turned flat about its stock); left there. The fists by IK on its grips; the pinch a written beat
  (anticipation 0.35 s, the strike landing on 18.68 (fix round 01, A-02: was 18.75, then 18.45), a hold of 0.15 s, a settle of 0.3 s).
- **The potion (I-194):** the right arm from the cut into C4 to 33.65, blended from hanging straight (`HANG_R`) to a
  straight reach (`OFFER_R`: `reach()` toward [0.42, 0.2, 1], extend 1) by the offer's curve (the user's note,
  2026-12-04; fix round 01 had IK to 1.70 m up, which folded the forearm), the bottle 1.6 times the cast's; the
  bottle turned upright in the world as her carry has it at rest; its pink pixels brightened in a wave.
- **The chest (I-195):** `chestAt(t)`: 0.32 m off the floor between the mariners' inner fists; set down at (29.95, 4,
  10.15); lifted from 41.20 to 0.72 m (raised 0.32 more in the great show, 41.95-43.15, fix round 01; 0.95 on the heave), 0.48-0.55 before Florin; on the back giving 3 cm off the
  floor; on the floor at 46.20.
- **The court's step back (I-198):** `STEPPED(c, t)`: 0.6 m (front row) or 0.3 m away from PM over 0.35 s from
  32.39 + 0.03 a row + 0.025 a copy (by its seed mod 5); the three cast courtiers (fix round 01) step back 0.55 m on
  routes walking backwards, 0, 0.06 and 0.13 s apart, faces `alarm` / `fear`, a hand to the mouth.

### 6.6 What `common.js` gives this clip

`buildWorld`, `applyLight`, `LIGHT_I`, `poleFlag`, `makeFigure`, `offLens`, and three additions (by adding only;
ANNOTATED_COMMON §9): `SCENE_LIGHT.hall`, `SCENE_LIGHT.avenue`, `NUMBERED.courtier`.

### 6.7 Sound, as data (COMMON §10; the soundtrack is the sound agent's)

The rows are `SOUND` in `clip03.js`. **Meaningful** (the 3-second rule), planned; `R/BUILD.md` has them measured
from the bundle:

| t | Length | Kind | Who / what | Why it counts |
| --- | --- | --- | --- | --- |
| 0.50-7.83 | 7.33 | VOICE | narrator, `n-oath` (voice 0.56-7.43) | words |
| 8.85 | 0.30 | SFX | the herald's staff on marble: one clear knock (`staffKnock`, to make) | the herald calls Ignis |
| 9.05-12.61 | 3.56 | VOICE | herald, `h-ignis` | words |
| 13.55-20.18 | 6.63 | VOICE | Ignis, `ignis-gift` | words |
| 18.75 | 0.20 | SFX | a tiny hiss as the ember is pinched out (`emberHiss`, to make) | the pinch |
| 21.10-21.36 | 0.26 | VOICE | the courtier's giggle, cut short on her hand (fix round 01, A-07: was to 21.55) (`court-giggle`, to record) | the court laughs at the emperor, and stops |
| 23.60 | 0.30 | SFX | the staff's knock | the herald calls Vira |
| 23.80-27.24 | 3.44 | VOICE | herald, `h-vira` | words |
| 28.20-34.93 | 6.73 | VOICE | Vira, `vira-gift` | words |
| 32.45-32.95 | 0.50 | CROWD | the court: a sharp intake of breath (`court-gasp-1..3`, to record) | the court's fear |
| 32.45-32.95 | 0.50 | SFX | silk rustling as the front row steps back (`silkRustle`, to make) | the step back |
| 36.10 | 0.30 | SFX | the staff's knock | the herald calls Florin |
| 36.30-39.59 | 3.29 | VOICE | herald, `h-florin` | words |
| 40.65-46.28 | 5.63 | VOICE | Florin, `florin-gift` | words |
| 46.20-46.75 | 0.55 | SFX | the chest on marble: a wooden knock and a jingle of coins (`chestDrop`, to make; drafted with `coin` at 46.24-46.50) | the gift dropped |

**The gaps** (planned, by the voices: first to last voiced phrase): silent start 0.56 s (1.64 s with clip 2's end);
7.43 → 8.85: 1.42; 12.49 → 13.78: 1.29; 19.95 → 21.10: 1.15; **21.36 → 23.60: 2.24, the longest** (fix round 01, A-07: was 21.55, 2.05); 27.10 → 28.24:
1.14; 34.41 → 36.10: 1.69; 39.46 → 40.82: 1.36; silent end 46.75 → 47.80: 1.05 s.

**Not meaningful:** the music (a processional in F major, horns over strings, stick drums at 72 a minute to the throne
(0.1-7.6); a short horn call on each herald's call (8.75, 23.5, 36.0); strings alone and low under each gift; nothing
after 45.1); the ambiences (the avenue's wind, the banners and the procession's feet on marble, `marbleSteps` to
make; the hall's still air and the court's murmur, `hallMurmur` to make).

**To make (the sound agent, `sound.js` recipes):** `staffKnock` (a hardwood staff's foot on polished stone, one clear
knock and a short ring of the open hall), `emberHiss` (a tiny hiss, 0.2 s), `silkRustle` (many silks moving at
once, 0.5 s), `chestDrop` (a wooden chest set down hard on marble from an inch: a dull knock, then a jingle of coins
inside it, 0.55 s), `hallMurmur` (a great hall filling: a court murmuring, silk, a few feet on marble), `marbleSteps`
(fourteen people walking unhurried on marble).

**To record** (checked against `manifest.json` and CONTINUITY §8.2: all seven spoken lines are recorded):

| id | Speaker | Delivery | English | Chinese | Proposed voice |
| --- | --- | --- | --- | --- | --- |
| `court-giggle` | a courtier (the jester-like giggler, `courtier(3)`) | one giggle, high and nervous, cut off short as if a hand went over the mouth; 0.45 s | *(a giggle; not subtitled)* | *（无台词：一声窃笑，戛然而止）* | **new speaker:** Gemini 3.8 Flash TTS `Leda` (light, youthful) |
| `court-gasp-1`, `-2`, `-3` | the court's front row (three voices layered by the `crowd` recipe) | a sharp intake of breath through the teeth, together but not as one; 0.4-0.5 s each | *(a gasp; not subtitled)* | *（无台词：倒吸一口凉气）* | **new speakers:** `Aoede`, `Umbriel`, `Despina` (three of the court, no named character's voice) |
| `hall-murmur` (optional) | the court | a low murmur of a crowded hall, no words to be made out, 6 s loopable | — | — | a sound model take (as clip 2's `sfx-*`), if `hallMurmur` is not synthesised |

**As made (2026-12-03, the soundtrack; `EP/sound/clip03/SOUND.md` has the measurements and the listener's names).**
Every story sound is a recording, cut on its picture; no synthesised story sound is left. The rows are `SOUND` in
`clip03.js`; the balance is clip 1's (`MIX.levels` and `duck` unchanged). The music rows are the builder's, 3.5 dB down
on the avenue. (Round 01 fix, 2026-12-04, the critic's A-01 to A-07: the herald's calls 2 dB down and Ignis's and Vira's
gifts 1.5 dB down (`MIX.lineGain`), so the clip is -16 LUFS like clips 1 and 2; the processional's first drum stroke, a
boom on the cut from clip 2, left out, the drums from 0.93.)

| t | Kind | What, as made | Recording |
| --- | --- | --- | --- |
| 0-5.30 | AMBIENCE | the avenue: a light wind, the banners snapping, the procession's feet on marble, the court far off; the banners and the feet 3 dB up in the half second before the narrator, so the place is heard first | `wind`; Seed Audio takes `sfx-banners` (high-passed at 150 Hz: its low thump was heard as a boom), `sfx-procession-2`, `sfx-court-murmur` |
| 5.30-47.80 | AMBIENCE | the hall: still air, the court murmuring, a hum with no word understood (it dips under every line, and the hall hushes 8 dB from the giggle's stop to the herald's knock at 23.60) | `wind`; `sfx-court-murmur` looped from 2.3 s (its laugh at 1.1-2.2 s left out), two copies 4 s apart, low-passed at 1.2 kHz |
| 8.85, 23.60, 36.10 | SFX | the herald's staff on marble: one clear knock, the hall ringing after it | `sfx-staff-crack` (one strike each), high-passed at 120 Hz |
| 18.68-19.00 (`PINCH`: fix round 01, F-02, then into the pause after "Fireproof", A-02) | SFX | a tiny hiss as the ember is pinched out: a dry sizzle of a third of a second, its attack softened, gone before "...Mostly." at 19.06 | `sfx-ember-drip` (a drop of water on hot iron), at 0.7 of its speed |
| 21.10-21.36 | VOICE | the giggle, *"Hee-hee!"*, cut off on her hand at her mouth (`GIGGLE_END`) | `court-giggle` (Seed-TTS 3.0 `emosarah`) on `voiceCut` |
| 32.42-32.95 | CROWD | three gasps, one for each cast courtier as his hand comes up (the centre man 32.42, the man left of centre 32.52, the man on the right 32.65), each panned where he stands in C5's frame | `court-gasp-2`, `-1`, `-3` (Gemini `Umbriel`, `Aoede`, `Despina`) on `crowdVoices` (`times`, `pans`) |
| 32.57-33.19 | SFX | the silks as the row steps back, a soft swish under the gasps | `sfx-silk-swish`, high-passed at 250 Hz |
| 46.19-46.75 | SFX | the chest on marble: the wooden clunk on the landing (`DROP` 46.20), before the emperor's wince lands at 46.43 | `sfx-chest-drop` from its loudest clunk (0.238 s), high-passed at 90 Hz |
| 46.26-46.91 | SFX | the coins inside jingling as they settle, 60 ms after the clunk and about 7 dB under it | `sfx-coins-jingle`, high-passed at 2 kHz |

Not used: `sfx-procession` (one man walking), `sfx-staff-marble` (a dull knock heard as "a breath"), `sfx-ember-hiss`
(heard as "a sniff"), `sfx-silk-rustle` (60-1000 Hz, hidden by Vira's voice), `sfx-chest-coins` (heard as "a sub-bass
boom", and filtered, as "glass breaking"), `sfx-ember-pinch` (round 1's hiss: a 0.15 s burst heard as a handclap),
`sfx-ember-sizzle` (a snort) and `sfx-ember-quench` (a click). `hall-murmur` was not recorded: the take does the work.

### 6.8 One frame, in order

`reset()` (the gift, the chest, the staff, the ember and the smoke hidden; the copies hidden) → `light()` (the rig's,
else `K.applyLight` with `avenue` or `hall`) → the scene's director: the copies (`guardList`, `courtList`, off the
lens), the throne's people, the herald and his staff, Bram and the giggler, and from 8.6 the lords and their people
(the gift, the smoke, the potion, the chest placed before the fists reach for them) → the faces (`FACES.apply`) → the
lens (`cams[id]`).

## 7. The side-by-side sheets

`R/frames/sheets/` (one per shot, `film/scripts/shot-sheets.mjs`), from every frame at 30 fps in `R/frames/frames30/`;
`R/frames/SHOTS.md` lists them.

## 8. The build order

1. The world and the light; the Citadel from `buildWorld`.
2. The set pieces (§3.8); the cast; the hides; the copies' templates.
3. The procession, then each lord's business in turn, each looked at in stills before the next.
4. The lenses, written into the code (`globalThis.__scout[id]` overrides them for a scout).
5. The faces; the sound rows; the draft mix.
6. The bundle (`--in-place`); every frame; the sheets; the draws; the scenery's `elsewhere`; the shimmer; the gaps.

## 9. The user's list against this clip

| Note | How this clip answers it |
| --- | --- |
| B-10 show what the line names; pets and props decoration only | the crossbow with five bolts and veins, the smoke, the pink bottle, the chest are each in the picture when named |
| N-02 lords stern, never cute | Ignis `stern`/`proud`/`knowing`; Vira `knowing`; Florin `resolve` and `pain`; no lord smiles wide |
| B-06, guideline 13, the 3-second rule | longest gap 2.05 s (§6.7); the giggle made a heard block for it |
| Guideline 14: the narrator Charon, Ignis Alnilam; recorded lines reused | every line is the recorded one |
| B-09: clip 1's balance | the draft mix at clip 1's `MIX` |
| The music: a processional of horns and stick drums | the MUSIC rows (§6.7) |
| RC2 F-01: each gift framed on hand, object and face | B4, C4, D4 three-quarter from the floor with the gift between the hands and the face |
| A-01 to A-04: every story sound with its source on screen | the knock on the staff's frame, the hiss on the pinch, the giggle on her face, the gasp on the stepping row, the knock on the chest's frame |
| N-33: no lens grazing down the pale marble; slow pushes | A1 high over the avenue; A2 at eye height, easing back; every hall lens a slow push or a follow |
| C9: no spear | the mariners' spears hidden; the Praetorians sword and shield |

## 10. Inventions and risks

### 10.1 Inventions (each a row of `clips/INVENTIONS.md`)

| # | What |
| --- | --- |
| I-190 | the throne placed on the dais |
| I-191 | Ignis's five-bolt Redstone Crossbow |
| I-192 | the curl of smoke and the ember |
| I-193 | the herald's staff stood on the floor |
| I-194 | Vira's pink potion and its swirl |
| I-195 | the chest of gold, its carry, lift and drop |
| I-196 | the banners over the avenue |
| I-197 | the Praetorians' salute (the copies' template) |
| I-198 | the court's copies and their step back |
| I-199 | the emerald's light over the throne |
| I-200 | Aaron's silver tray (clip 4's gift, carried from the avenue on) |
| I-201 | George's velvet cushion (clip 4's gift, carried from the avenue on) |

(CONTINUITY's older plan cited I-35, I-37, I-38, I-42 and I-43 for the smoke, the staff, the lamp, the tray and the
cushion: those draft numbers are retired; the rows above replace them. I-182..I-189 and U-144..U-149 are left for
clip 2's fix round.)

### 10.2 Risks, and what to do

- **The gift's picture edge-on:** held across his body its picture faces the throne; the three-quarter lens sees it at
  about 50 degrees. If it reads thin, turn it a little toward the lens (its yaw) while it is held out.
- **The potion's turn in the fist:** set in the world each frame (I-194); if it reads wrong, pose the wrist instead.
- **The chest's ends and Florin's reach:** IK to the ends 0.42 m either side of his middle; a round body may put the
  forearms through the chest's sides: lower the chest or widen the grip.
- **The copies' salute:** one template for all; if the sword reads as held before the chest rather than the face,
  raise the fist in the template.
- **The painted faces** of Ignis and Vira in close shots are the kit's expressions.

### 10.3 For the user

- U-31 / W-8: the throne hall is the open forum and dais (no roofed hall): keep?
- U-32 / W-9: the avenue is flat; "climbed" is played as the procession's walk toward the hall: keep?
- U-33: the emperor's crown is the cast's spiked one, not a laurel ("A boy in a laurel"): keep the crown, or give him a laurel?
- U-150: Ignis lays his crossbow on the tribute step (the story does not say where a gift goes): right?
- U-151: Vira keeps her potion after the emperor leans away: right, or should she set it beside the crossbow?
- U-152: the mariners carry the chest side by side by its ends: right, or one at each end in file?
- U-153: Aaron carries his tray on one palm from the avenue on (for clip 4): right, or should a servant carry it?
- U-154: George's staff is hidden while he holds the cushion in both hands (the old plan had a Jin warden carry it): keep it hidden?

### B-15 (2026-12-04): Aaron's tray, rebuilt (the user's note on clip 4)

The user, on clip 4 at 0:02: "the plate is too small and has no depth. The blue patch doesn't look like water, and
there seems to be arm piece penetrated through plate." The tray is built once in `common.js` (`silverTray`) and clip 3
uses it: 0.76 x 0.56 m of the game's iron block, a rim 6.5 cm high, a handle on each short side, six lapis studs, the
puddle the game's own water picture (its strip, rippling) and a sliver of the game's ice. Aaron carries it in both fists
by its handles (`trayCarry`: placed from his shoulders by `trayBefore`, the fists on the handles by IK, the elbows out),
folded about 90 degrees, on the avenue and in the row. Nothing else in clip 3's picture changed and no event moved. The
carry check (`fix/trayprobe.js` in clip 4's round-01 folder): no part of him in the tray or the water in any of the 668
frames sampled. This answers U-153 for the build: two hands, not one palm.

### B-16 to B-18, the Old Emperor (2026-12-04)

The emperor of this clip is the Old Emperor (宣王), Young Aurelian's father, who made the Beacon Oath and ruled well
for decades (`S/clips/NOTES.md` B-16 to B-19). The user: "you don't need to change anything for clip 1-4 other than
just replace the emperor" (B-18).
- `clip03.js` makes `mf('oldEmperor', null, 'oldEmperor')`. The figure's name is `'oldEmperor'` in the face rows, in
  `has()` and in `framed()`.
- The variable `emperor`, his marks, acting, times and cameras are unchanged.
- His figure is `brokenCastGemini4.js oldEmperor()` (CONTINUITY §4.1).
- `theater3`: 2026-12-04T17:08:11.341Z, with its existing soundtrack. Draws clean (25 shots); this run's pose-only
  frames are identical in the picture.
- The four emperor shots (`throne`, `emperorMostly`, `emperorLeans`, `emperorWince`), seen in
  `R/fix/b16/clip03/shots/`: he holds the sceptre gem up and wears the crown upright throughout.
