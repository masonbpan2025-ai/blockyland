# Clip 2 · Chu, Qi, Yan and Jin · ANNOTATED STORY

*(in git since 2026-12-03, the user's order; `film/README.md`, "Where files live". The clip's bundle, frames and sheets stay in `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/theater2/`.)*

*The Age of Broken Blocks*, episode 1, *Ashes of the Oath*, beats **I.4-I.7**. This is the plan clip 2 is built from,
written by `film/guides/CREATE_ANNOTATED_STORY.md` from this folder's `STORY.md` (the clip's words), the episode's
`../BARS.md` and `../NOTES.md`, `../../CONTINUITY.md`, what every clip shares, `../ANNOTATED_COMMON.md` (cited as
**COMMON §n**), and clip 1's plan, `../clip01/ANNOTATED_STORY.md` (cited as **clip 1 §n**), which this clip follows.

## 0. Header

- **Written** 2026-12-03 by clip 2's planner (39.6 s, 19 shots, nothing built). **Rewritten the same day, as built**,
  by round 01's builder (`EP/build-critic/clip02/round-01/BUILD.md`; `EP` = `outputs/broken-blocks/episode 1 - Ashes
  of the Oath`), after the 3-second pass shortened STORY I.4-I.7 and after six rounds of stills (`R/builder/scout/`,
  `R` = `EP/build-critic/clip02/round-01`). **Every number below is the code's** (`clip02.js`), and every shot was
  looked at in the Theater bundle. The planner's text is kept at `R/builder/clip02-ANNOTATED_STORY.draft.md`.
- **What changed from the planner's draft:** 19 shots became **13** and 39.6 s became **28.933 s** (the lines now
  run back to back: the assassin, the bite, the argument, the scouts and Aaron's stillness play under the words, not
  after them); every realm is built in its own place (`K.placeAt`, CONTINUITY 3.0); the boats are rowed; the dire-wolf
  stands; the lords swapped sides; the gate opens outward; the howl is the lead scout's wolf; George's huff and Tusker's
  snort end the clip; and **no fade at either seam** (D1).
- **Never from the old episode** (NOTES B-01): nothing here was read in, or copied from, its code, pages or folder.
- **The code wins.** Where this plan and the engine disagree on a signature, the code wins; the delivery says so.
- **Notation** (clip 1 §0):
  - `f12` is the 12th frame of a shot from `f0`; `F642` is a frame of the clip at 30 fps; a bare number is clip
    seconds (the clip starts at 0).
  - **Coordinates are each place's own** `(x, z)` in metres, **x east, z south**, or `(x, y, z)` with y up, moved into
    the world with `K.placeAt(place, ...)` (`chu`, `qi`, `yan`, `jin`; CONTINUITY 3.0). Each realm's ground is its own:
    Chu's deck is y 6 and its water 3.6; Qi's quay y 4; Yan's snowfield y 4 and its rampart walk y 12; Jin's yard y 4.
  - A figure's yaw: 0 north, π south, -π/2 east, π/2 west; facing `(dx, dz)` is `atan2(-dx, -dz)` (COMMON §2).
  - A lens is `pos → look, fov` (vertical degrees, 16:9, letterboxed), keyed at the shot's first and last frame
    (`two(id, place, p0, l0, f0, p1, l1, f1)`).
  - "Readable" is clip 1 §0's.

## 1. Read-first rules

| What | Where |
| --- | --- |
| The clip's code | `src/cinema/broken-blocks/episode-1/clips/clip02.js`, first line `import '../../../cineCanvas.js';` |
| What it shares | `clips/common.js`; this clip added `SCENE_LIGHT` rows and `NUMBERED` builders (§6.6) |
| The page | `broken-blocks-1-clip02.html` at the repository's top, made as `broken-blocks-1-clip01.html` is |
| Inventions | `src/cinema/broken-blocks/episode-1/clips/INVENTIONS.md`: rows **I-165 to I-179** (§10.1) |
| The bundle | `EP/theater_mode_clips/theater2/`, built `--in-place` |
| The builder's work | `R/BUILD.md` (the delivery), `R/builder/` (the scouts, the probes, the jobs), `R/frames/` (every frame, the sheets) |

- **Read-only, never edited by this clip:** the engine, the game, the cast and the world, as clip 1 §1 lists them.
- **Never opened:** the old episode's files (NOTES B-01).
- **The process** is clip 1 §1's:
  - every page load through `film/scripts/heavy.mjs`, started detached, one job at a time, a progress log under
    `R/builder/`;
  - the bundle: `node film/scripts/heavy.mjs node film/scripts/build-theater.mjs broken-blocks-1-clip02.html --in-place --out="EP/theater_mode_clips/theater2"`;
  - lenses are tried without rebuilding with `R/builder/scout.mjs` (the code reads `globalThis.__scout[shotId]`);
  - the checks this round runs: `check-theater-draws` (a gate), `check-film-scenery`'s `elsewhere` (a gate),
    `check-theater-shimmer` (reported); no other `check-film-*.mjs` page check before the user has seen the bundle;
  - never `npm test`; no commit, push or deploy;
  - the plan and the code change together.
- **This clip adds no block to the world.** What the story needs and the world lacks (the sea lanterns, the gate's
  leaves, the anvil, the bellows, a banner) is drawn by the clip in its own stage (§3.8, I-165 to I-176).

## 2. Decisions and interpretations

Every gap the story leaves is closed here. The builder never reads `STORY.md` to settle a doubt.

| # | The story says | The plan does | Why |
| --- | --- | --- | --- |
| D1 | Clip 1 ends on the Legion's raised crossbows; clip 3 opens on the marble avenue | **A straight cut in and a straight cut out: `fadeIn: 0, fadeOut: 0`**, written out (the director fades 0.8 s in and 1.2 s out by default), with `noTitle`, `noEndCard`. The first picture is C1 already moving; the ambience is at full level on frame 0 and on the last frame (COMMON §10.4). Clip 1's 0.5 s fade-out was taken out to match. No dip to black anywhere in clip 2 | The lead's rule of 2026-12-03 (`film/README.md`, "Making a movie clip by clip": no fade at a seam): a fade out and in at every join would dip to black inside chapter I's montage |
| D2 | Four realms, one line each, "under 40 s" (BARS) | **28.933 s, 868 frames, 13 shots** (§4). The four lines start at 0.60, 7.75, 12.95 and 18.20 and run back to back; George's huff (26.95) and Tusker's snort (27.40) follow the last; the clip ends 1.08 s after the snort. The story's break after I.7 is kept (I.8 moves to the Citadel) | The 3-second rule (`film/README.md` guideline 13; §6.7): never more than 3 s without a meaningful sound; the clips tile the movie (NOTES B-08) |
| D3 | Each realm "with its own business" | Chu, Qi and Jin open on a big view of the realm on the realm's first words; Yan opens on Aaron at his crenel (its big view is the rampart itself). Then the lord, then the people. The story's order: Chu, Qi, Yan, Jin | One grammar for four realms; the shot list fits the four lines |
| D4 | "sea lanterns glow teal beneath the black water" | The world has none (W-4). **Six of the game's `sea_lantern` blocks are drawn just under the surface**, unlit, each with a soft teal glow on the water that breathes, away from the dock and the boats' lane: (-70.5, 48.5), (-63, 47.8), (-58, 43.5), (-60, 35), (-66.5, 34), (-57, 38.5) (I-165) | The game's block, drawn by the clip; the world is not edited |
| D5 | Vira "tosses a scrap into the air" to "a giant frog" | **Superseded 2026-12-03 by D33** (the user's review: "show Chu's army, not Vera feeding the frog"). Was: the game's `slime_ball` tossed from her right fist at 3.62 on a true arc; her harming potion hidden for the toss | the user's review of clip 2 |
| D6 | The frog "snaps it out of the air with its tongue" | **Superseded 2026-12-03 by D33**: the frog sits at the side of the deck, still, its tongue never shown (I-166 retired) | the user's review of clip 2 |
| D7 | "she smiles as if at a clever child" | **Superseded 2026-12-03 by D33**: there is no smile at the frog; her painted face is `stern`, `fierce` on her order (3.60-4.90), `stern` again | N-02: never cute |
| D33 | (fix round 01, 2026-12-03) The user: "show Chu's army, not Vera feeding the frog. The frog should be just like decoration sitting on the side" | **Chu is Vira with her Bog-Benders.** C1, the big view of the host doing one thing (CAMERA_SHOTS §20b): six long boats of hooded archers, four rowing out in three lanes from the first frame, the stilt fortress behind, moving, 2.80 s. C2, `viraDeck`: Vira at her deck's edge with two of her archers a step behind her, the assassin and the frog at the side; on ORDER (3.80) she points out over the water, her archers nod, and the two boats moored under the deck push off (4.15, 4.55). C3, the few: low ahead of the boat that pushed off, its archer and boatman coming at the lens, the second boat beside, Vira and her people above, soft. Chu keeps its 228 frames | the line names her and her army: the picture shows both (story-consistency); five in focus at most (§21) |
| D34 | (fix round 01, second pass, 2026-12-03) The lead's look at the first fix: "It is not an army": six two-man boats and two archers read as a patrol, and the water as a pale grey floor | **The host in numbers:** fourteen long boats in four lanes (eight more, instanced, their crews copies of the cast's bog archer and boatman, two archers standing and a boatman in each, Chu's banner on four prows) and ranks of archers on the south bank (16) and on Vira's deck behind her (21), copies too (I-181); C1 a moving view of all of it from the north-east; in C2 the deck's ranks are the soft band behind her and raise their bows on her order. The mist sheets come off the water (they made it grey: I-180), the lanterns glow in it, Chu's lily pads (white litter in the picture) are taken off | CAMERA_SHOTS §20b (the big view of a group all doing one thing, then the few), §21 (five in focus); story-consistency (the line names "her Bog-Benders") |
| D8 | "Bog archers in hoods glide past in long boats" | **Two long boats** (I-167): the game's mangrove boat drawn 1.9 times as long, at (-72.0, 44.9) and (-67.8, 44.9) by the deck's east edge, **rowed east from 4.90** with the game's own oars (a stroke every 1.1 s, the oars swept 0.4 rad, the blades lifted between strokes) up to 1.6 m/s. Each boat: a boatman (`bogBoatman(k)`) sitting amidships, leaning into the stroke, his fists at the oars; an archer (`bogArcher`) sitting at the bow | STORY's C9: "the bog boatmen row"; the game's boat and oars; four figures in the boats keep C3 at five in focus with the assassin |
| D9 | The boatmen's tridents | Hidden (C9: no spear, pike or trident in any hand) | C9 |
| D10 | "In the shadow of a pillar stands her assassin, so still he might be part of the deck" | He stands at **(-75.45, 46.32)**, north of the deck's south-east post, facing the water (east), on an idle with `energy` .02 (a breath, a weight shift). C3's focus racks from the boats to him at 6.25-6.95 | Still, but alive; the rack is the reveal |
| D11 | "mariners carry chests down a gangplank" | Two mariners (`qiMariner(0..1)`), each with one of the sets' `chest`s at 0.62 between his fists (I-172): one down **one gangplank** of spruce from the first ship's deck (5.22) to pier 1 (4.02) (I-168), the other already on the pier walking west. Their spears hidden (C9) | A chest is carried, not rolled (STORY changed 2026-12-03) |
| D12 | "Golden sails crowd the harbour under the lighthouse" | **Four of the sets' `ship`s** with clip 1's golden sails at (112, 21.4) (alongside pier 1, the gangplank's), (112, 43.6), (112, 51.4) and (122, 27) | The sets' ship; "crowd" needs more than two |
| D13 | Florin "at a table on the quay ... counting coins into a ledger" | A spruce table (0.8 by 1.6 m, top 4.80) and a stool (top 4.46) at (101.25, 22.0) and (100.15, 22.0) (I-169). He sits facing east. A ledger open on the table; a pile of gold coins and three stacks (discs of the game's gold colour); **the quill is the game's `feather` in his left hand**, scratching until he takes up the coin. **His sceptre and nightcap are set down** (hidden) | The game's items; both his hands are busy |
| D14 | "He stops, frowns at one coin, bites it, and nods ... then lays the coin on its stack" | Two coins dropped on the middle stack (CLINKS 9.98, 10.24); he takes up the third (RAISE 10.42) and holds it up at his eye; the coin goes to **the left corner of his mouth** (a coin is tested with the side teeth) on BITE 11.00; two small nods (11.28, 11.50); the coin laid on its stack at LAY 12.10 with a click. His face: `thinking` → `notice` → `doubt` → the bite → `resolve`. **No smile** | N-02, N-24: a lord, satisfied, not happy |
| D15 | Two scholars "argue over a chart" behind him | Qi's quay has no steps (W-5). They stand in the arcade's arch behind him, at (97.35, 20.55) and (97.75, 21.85), turned to each other: the elder holds the game's `filled_map` out in his right hand, the younger jabs at it five times (8.0, 9.2, 10.3, 11.4, 12.4); their faces doubt, shout and fury in turn | In the same picture as Florin (STORY's 3-second pass) |
| D16 | "Snow blows over the deepslate rampart" | Blown snow (I-170): 1600 flakes drifting east on the wind through a 30 by 16 by 30 m box over the wall and the snowfield, drawn only in Yan | The game's snow falls; the story's blows |
| D17 | "a dire-wolf as big as a horse stands beside him" | The cast's dire-wolf (the game's wolf at 2.4, Yan's collar) **stands** on the walk east of Aaron at (99.4, 12, -61.6), facing him (west); its head turns after the scouts from 16.8 | The film's wolf has no sitting pose; standing, it can watch (STORY changed 2026-12-03; CONTINUITY 4.3) |
| D18 | "the gate opens" | Yan's gate is a 3 by 3 m opening with no leaves (W-6). **The sets' `gateLeaves` at 3/7**, hung on the wall's outer face at (96.5, 4, -59.9), **swing outward on the cut at 15.00**, open in 0.32 s (I-171) | The sets' own leaves at this gate's size; the gate opens on screen |
| D19 | "a file of scouts in furs rides out on wolves" | **Three scouts** (`yanScout(0..2)`) on the game's wolves **at 1.8** with reins, both fists on the reins. The lead waits in the gateway (96.5, -61.4), the others behind it in the yard. As the gate opens the lead trots out (15.15-15.95) by (96.6, -59.6) to **(97.2, -58.3), side-on to the lens**, stops, howls, and sets off at OUT 16.42; the others follow 0.5 s apart up the snowfield to the south-east (route §3.5) | HORSE_RIDING's gaits from the route's speed; three keep the file readable |
| D20 | "As they set out, one of the wolves howls" | **The lead's howl at 16.00**: its head up about 60° for 0.7 s (I-179), the howl's sound (0.62 s) on it | An animal sound that serves the plot counts (NOTES B-08): the Vigil's riders setting out |
| D21 | "Aaron watches them go, and the snow takes them as the line ends. He has not moved" | Y3, from high behind Aaron and the wolf: the scouts ride up the snowfield while **the white closes** (the scene's fog from 70-380 m to 10-30 m over the shot, I-177); Aaron's head turns 0.32 rad after them over 1.2 s and stops; nothing else of him moves. The shot ends 0.6 s after the line's recording | "The snow takes them" on screen; still, not a statue |
| D22 | Yan's weather | **A colder light** for Yan (`LIGHT_YAN`, I-178): the chapter's sun paler and bluer, the sky white at the horizon, the fog white | STORY I.6 "frozen peaks"; CONTINUITY 3.11 |
| D23 | "a villager pumps the bellows while a piglin brute carries ingots" | **The villager is a Wei warden** (`jinWarden(3)`, his axe hidden), at the bellows' tail (3.5, -70.78), facing south, pumping five times (22.75-26.35) with both hands on the top board. **The bellows** (I-173): two spruce boards and a leather middle on a stand at a standing man's waist, the nozzle into the west smithy's door, the hearth's fire inside (I-174). **The brute** (`piglinBrute(0)`, his axe hidden) walks in from (6.4, -76.2) to (3.0, -72.25) (22.2-24.6) with six iron bars on his forearms (I-172) | The cast has no Jin villager; the narration's "villager" is Jin's human (U-28) |
| D24 | "the Wei wardens drill with their axes" | Two wardens (`jinWarden(0..1)`) at (21.3, -80.6) and (23.1, -81.4), facing south, drill the overhead chop together on nine beats from 18.45, every 1.15 s, the second 0.07 s behind | A drill in time; no posts needed |
| D25 | "the Zhao rider walks his horse in a circle" | The game's horse (`createRideHorse({ coat: 'chestnut', size: 1.68 })`) walks a circle of 2.4 m radius about (20.2, -90.5) at 1.5 m/s, the rider's fists on the reins (`createMount`) | HORSE_RIDING's walk |
| D26 | "the Han smith hammers at his anvil" | **An anvil** in the game's shape and picture at (18.2, 4, -83.25) (I-175); the smith at (18.2, -84.1) facing south, the blade in his left fist on the anvil, the hammer in his right, striking on 20.18, 20.73, 21.28, 21.83, 22.38 (the anvil's sound) and on to 24.03 | The world has no anvil in Jin's yard |
| D27 | "All three are under the same purple banner" | **Purple**, as clip 1 and the world fly Jin's banners (W-7). A pole banner over the east yard at (16.8, 4, -88.5), 8.5 m, its cloth 3 m wide, turned to J2's lens (I-176); J4 cranes down from the keep's two banners to the lords | Continuity with clip 1; U-21 still asks whether Jin's cloth should be red |
| D28 | "Old George and Tusker-Khan stand side by side, pointing in opposite directions, arguing" | At the top of the steps: **George on the west at (8.9, -76.4)** points **west with his staff** in his right fist (the staff in the arm's line), **Tusker on the east at (11.6, -76.4)** points **east with his free left arm**, his golden axe in its carry in his right; each turned 0.3 rad to the other, heads turned to each other. Jabs: Tusker 24.0, 25.5, 26.55; George 24.6, 26.0 | Each points the way his own side of the frame goes; the axe stays in the cast's carry, edge forward (CHARACTER_DESIGN) |
| D29 | "As the line ends, George huffs and Tusker snorts back" | **George's huff at 26.95** (his chest drawn up and the head back, `fury`), **Tusker's snort at 27.40** (the head forward, `fierce`): two new voice cues with no words (§6.7, "To record") | The argument is heard, without a line; it ends the clip on a sound |
| D30 | George's face; Tusker's face | George: the acting face, `contempt` → `fury` → `contempt`. Tusker: the cast's painted face, `stern` → `angry` (23.9) → `fierce` (the snort) → `angry` (C-1) | The cast look stays (COMMON §8.10); lords stern, never cute (N-02) |
| D31 | The light: "a high, clear sun, with each realm in its own weather" | `natural` on the chapter's light (`LIGHT_I`) for Chu, Qi and Jin, `LIGHT_YAN` for Yan; each realm's fog and shadow box from `SCENE_LIGHT` (`chu`, `chuWide`, `qi`, `qiWide`, `yan`, `jin`, `jinWide`; §6.6); the close shots `expose` for the face with a warm bounce (Yan's cold); the hearth's fire declared as a `fire` source in `jinKeep` and `forgeWork` | No named look matches better (COMMON §6) |
| D32 | AMBIENCE, SFX, VOICE | Data with their times (§6.7). The soundtrack is the sound agent's (COMMON §10) | The brief |

## 3. Globals

### 3.1 Film

- 30 fps, **868 frames = 28.933 s**, 13 shots. `story`: `noTitle`, `noEndCard`, `english`, **`fadeIn: 0, fadeOut: 0`**,
  `posterTime: 4.3` (the catch).
- The clip starts where clip 1 ends: clip 1's last 1.36 s carry no meaningful sound, and this clip's first comes at
  0.60 (the recording) or 0.91 (the voice): 1.96-2.27 s across the cut, under 3 s.
- It ends 1.08 s after Tusker's snort: clip 3 may open with at most 1.92 s before its first meaningful sound (§6.7).

### 3.2 The places (each its own: `K.placeAt(place, ...)`; only Chu, Qi, Yan and Jin are built)

| Place | What the clip uses |
| --- | --- |
| Chu | Vira's deck (y 6) and house over the water (y 3.6); the deck's south-east post at (-76, 47); the dock's tower; the mangroves and the mist (the box x -100..-58, z 15..84) |
| Qi | Pier 1 (z about 17-19, y 4), the quay and its sandstone arcade (pillars at z 20 and 24), the lighthouse |
| Yan | The gate (x 95-98, y 4-7, the wall's outer face z -59.9), the rampart walk (y 12), the snowfield rising to the south-east, the spruces |
| Jin | The keep and its steps (the top at y 4.5-5, z about -76), the west smithy's door (x 0-2, z -71.5), the east yard (x 15-25, z -78..-92) |

### 3.3 The light

- `K.applyLight(stage, LIGHT_I, key)` per frame (`LIGHT_YAN` in Yan), key = the shot's `SCENE_LIGHT` row: `chuWide`
  (C1), `qiWide` (Q1), `jinWide` (J1), else the scene's own (`chu`, `qi`, `yan`, `jin`).
- The look rig: `createLookRig(stage, { default: 'natural' })`; every shot `natural` with its subject; `expose` in
  C2, Q2, Y1, J3, J5; a bounce of .4-.5 (Yan's `#dfe8f4`); `FORGE_SRC` (the hearth at (0.25, 4.0, -71.5), `0xff7a22`)
  in J1 and J3.
- Y3's white-out: the scene's fog near 70 → 10 m and far 380 → 30 m over the shot (I-177).

### 3.4 The clocks (`E`, clip seconds)

| Key | t | What |
| --- | --- | --- |
| CHU | 0.60 | `n-five-chu` starts |
| TOSS | 3.62 | the scrap leaves Vira's fist |
| SNAP, CATCH, IN, GULP | 4.18, 4.30, 4.44, 4.58 | the tongue leaves; meets the scrap; is back in the mouth; the gulp |
| SET | 4.90 | the boats set out |
| QI | 7.75 | `n-five-qi` starts |
| CLINKS | 9.98, 10.24 | two coins onto the stack |
| RAISE, BITE, NODS, LAY | 10.42, 11.00, 11.28 and 11.50, 12.10 | Florin's coin: up to his eye; bitten; the nods; laid down |
| YAN | 12.95 | `n-five-yan` starts |
| GATE, HOWL, OUT | 15.00, 16.00, 16.42 | the leaves swing out; the lead's howl; the file sets out |
| JIN | 18.20 | `n-five-jin` starts |
| HUFF, SNORT | 26.95, 27.40 | George's huff; Tusker's snort |
| END | 28.933 | the clip's end |

### 3.5 The routes (`cineGait.route` for walkers, `cineRide.ridePath` for mounts; never x and z by lerp)

- **The mariners:** 0: (112.5, 20.4) 7.0 → (112.5, 19.6) 7.9 → down the plank to (112.5, 17.8) 9.25 → (110.6, 17.4)
  10.4 → (106.6, 17.4) 13; his feet on the plank's slope (5.22 → 4.02). 1: (110.2, 17.5) 7.0 → (102.4, 17.5) 13.
- **The lead scout:** (96.5, -61.4) still to 15.15 → (96.6, -59.6) 15.60 → (97.2, -58.3) 15.95, still to 16.42 → the
  route's points from (98.9, -54.4) on, each 0.45 s sooner than the others'.
- **The other two:** from (96.5, -63.9) and (96.5, -66.3), leaving 0.55 and 1.1 s before they reach the gateway
  (96.5, -61.4) at OUT + 0.5 and OUT + 1.0, then `ROUTE_OUT` from there: +0.6 (96.5, -58.6), +1.3 (98.9, -54.4),
  +2.1 (103.4, -49.4), +3.0 (109.5, -46.6), +4.0 (117.0, -45.8), +5.0 (124.0, -45.6). Phases .3 apart, tempos 1, .96, 1.04.
- **The Zhao rider:** 24 keys on a circle of 2.4 m about (20.2, -90.5), 0.55 s apart from 17.0, at 1.5 m/s: a walk.
- **The brute:** (6.4, -76.2) at 22.2 → (3.0, -72.25) at 24.6, the ingots on his forearms.
- **The boats** are not walkers: each glides east from SET, `1.6 (u - .35 + .35 e^(-u/.35))` m after `u` s.

### 3.6 The cast (COMMON §3; `K.makeFigure(id, k)`, dressed by `brokenDressGemini4`; CONTINUITY §4)

| Figure | Where | Holds (CONTINUITY 4.2, the c02 row) | Face |
| --- | --- | --- | --- |
| Vira | her deck (-80.2, 41.8), facing SE | the slime ball R (tossed); the staff L; **the potion hidden** | painted (C-1) |
| the assassin | (-75.45, 46.32), facing E | as cast | painted, `stern` |
| bog archers ×2 | at each boat's bow, sitting | their carry | painted, `stern` |
| bog boatmen ×2 | amidships, sitting, rowing | **tridents hidden** | acting, `calm` |
| Florin | seated at (100.15, 22.0), facing E | a gold coin R; the feather L; **sceptre and nightcap set down** | acting |
| Qi scholars ×2 | the arcade, (97.35, 20.55) and (97.75, 21.85) | the elder a `filled_map` R | acting |
| Qi mariners ×2 | the plank and the pier | a chest between the fists; **spears hidden** | acting, `calm` |
| Aaron | his crenel (96.5, 12, -61.35), facing S | bow L | acting |
| the dire-wolf | the walk (99.4, 12, -61.6), facing W, **standing** | — | — |
| Yan scouts ×3 | on wolves at 1.8 | both fists on the reins | acting, `resolve` |
| George | (8.9, -76.4) | the staff R | acting |
| Tusker | (11.6, -76.4) | `golden_axe` R in its carry | painted (C-1) |
| Wei wardens ×2 | the east yard | their axes | acting |
| the villager (`jinWarden(3)`) | the bellows (3.5, -70.78), facing S | **axe hidden**, both hands on the bellows | acting |
| the Han smith | (18.2, -84.1), facing S | the blade L on the anvil, the hammer R | acting |
| the Zhao rider | his horse | the reins | acting |
| the piglin brute | walking in | the ingots; **axe hidden** | painted, `stern` |

Beasts: Vira's frog (the game's, cold, 2.4); the dire-wolf (the game's wolf, 2.4, collar `#4a5a6a`); three scouts'
wolves (1.8, reins); the Zhao rider's chestnut horse (1.68). Each beast's feet are on its ground.

### 3.7 Faces

- Acting faces by one `faceScript` (§6.4), applied per scene (`headShare` .5); painted faces by expression keys.
- Lords stern or in character, never cute (N-02): Florin `doubt`/`resolve`, never a smile; Aaron `resolve`; George
  `contempt`/`fury`; Vira's only smile is `knowing`.

### 3.8 Set pieces the clip draws (each an invention, §10.1)

The sea lanterns (I-165); the long boats (I-167); the ships and the gangplank (I-168); Florin's table, stool, ledger
and coins (I-169); the blown snow (I-170); the gate's leaves (I-171); the chests and the ingots (I-172); the bellows
(I-173); the hearth's fire (I-174); the anvil (I-175); Jin's yard banner (I-176). Chu's mist (`K.mist`; second pass: no sheets in Chu, D34), the forges'
smoke (`smoke`, as clip 1 has it) and the realms' banners as clip 1 flew them (`K.poleFlag`) are clip 1's.

### 3.9 Focus: who may be read

At most five in focus in any frame (CAMERA_SHOTS §21): C2 Vira's eyes, the catch point and the frog's head; C3 the
boats' four, then the assassin (a rack); Q2 Florin and the two scholars; Y1 Aaron; J3 the villager and the brute; J5
George and Tusker. The big views (C1, Q1, J1) and the yard (J2) are deep (`deepLens`), with no face read.

### 3.10 The draw budget

`check-theater-draws` must say clean: no shot over 700 draw calls a frame, no figure over 60 (the cast compacted once,
last: `compactCast(people, { rig, skipHidden: true })`). The four ships are the sets' boxes with six materials a box
(about 180 draws a ship with its shadow): they never move, so each is merged by look once (`mergeStill`: the faces of one
plain colour as one mesh, each painted face on its own). `qiHarbour` went from 935 draws to 345.

### 3.11 Words on screen and the lines

No card. The four lines' subtitles, English with the Chinese below; `n-five-chu` and `n-five-jin` in two parts each
(§6.2).

## 4. The shot list

Beats are STORY.md's (I.4-I.7).

| # | id | Frames | Clip s | Beat, and the words over it | Model scene | In focus | keep / NEW |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C1 | `chuMarsh` | F0-84 | 0.000-2.800 | I.4: the host rowing out over the black water past the stilt fortress, the fleet in four lanes and the ranks on the bank and the deck (D34), the lanterns glowing in the water, the haze in the trees; "In the misty southern marshes," (from 0.60) | CROWD_SHOTS S1, S4 (the big view of a host doing one thing, moving) | none | fix 01 |
| C2 | `viraDeck` | F84-155 | 2.800-5.167 | I.4: Vira with two archers on her deck, the assassin and the frog at the side; her order (3.80), the archers' nods; "Spymaster Vira" (the subtitle's second part from 3.35) | BODY_ACTING (a point: the arm straight at the end); CROWD_SHOTS S3 (the few) | Vira, her two archers | fix 01 |
| C3 | `bogBoats` | F155-228 | 5.167-7.600 | I.4: the boat that pushed off comes at the lens, its archer and boatman; the second boat beside; Vira and her people above; "and her Bog-Benders." | CROWD_SHOTS S3 (the few sharp) | the two boats' four | fix 01 |
| Q1 | `qiHarbour` | F228-294 | 7.600-9.800 | I.5: the golden sails, the lighthouse, a chest carried down the gangplank; "On the gilded coast," (from 7.75) | CROWD_SHOTS S4 | none | NEW |
| Q2 | `florinBite` | F294-384 | 9.800-12.800 | I.5: the clinks, the coin up, the bite (11.00), the nods, the click (12.10); the scholars arguing behind him; "the Merchant Lords of Qi." | FACIAL_ACTING; BODY_ACTING S1 (three figures, each his own) | Florin, the two scholars | NEW |
| Y1 | `yanRampart` | F384-450 | 12.800-15.000 | I.6: Aaron at his crenel, the dire-wolf standing beside him, the snow blowing; "On the frozen peaks," (from 12.95) | CROWD_SHOTS S2 (one face, the land behind) | Aaron | NEW |
| Y2 | `scoutsOut` | F450-504 | 15.000-16.800 | I.6: the leaves swing out on the cut, the lead trots out and stops (15.85), howls with its head held up 15.90-16.62, sets off (16.62); "the Frost-Iron Vigil." | HORSE_RIDING (gaits from the route) | the lead scout | fix 01 |
| Y3 | `aaronWatch` | F504-545 | 16.800-18.167 | I.6: from high behind Aaron and the wolf, the file up the snowfield into the white; the line's end (its recording to 17.59) | CROWD_SHOTS S4 | none (Aaron from behind) | NEW (fix 01 tried over the shoulder: the merlons hide the riders) |
| J1 | `jinKeep` | F545-600 | 18.167-20.000 | I.7: the copper battlements, the keep's purple banners, the forges' smoke; "And in the north," (from 18.20) | CROWD_SHOTS S4 | none | NEW |
| J2 | `threeHouses` | F600-680 | 20.000-22.667 | I.7: the wardens drilling, the smith hammering, the rider circling, under the yard's banner; "the stout citadel of Jin," | BODY_ACTING S1 (a line-up, each his own) | none (deep) | NEW |
| J3 | `forgeWork` | F680-740 | 22.667-24.667 | I.7: the villager pumps the bellows, the fire in the door, the brute walks in with the ingots; "where villager and piglin" (from 22.65) | BODY_ACTING S1 | the villager, the brute | NEW |
| J4 | `craneBanner` | F740-795 | 24.667-26.500 | I.7: down from the keep's banners to the two lords pointing apart; "stood beneath one banner." | CAMERA_SHOTS (a crane) | the lords at the end (deep) | NEW |
| J5 | `pointApart` | F795-868 | 26.500-28.933 | I.7: the two-shot; George's huff (26.95), Tusker's snort (27.40); the clip ends 1.08 s after the snort | FACIAL_ACTING (two faces) | George, Tusker | NEW |

Lengths: the big views 1.83-3.07 s; the business shots 1.37-3.00 s. 868 frames, 28.933 s.

## 5. One block per shot

Every shot below was looked at in the Theater bundle; the stills are `R/builder/scout/s1`-`s6` and, for the last
build, the sheets in `R/frames/`.

#### C1 · `chuMarsh` · 0.000-2.800 · "In the misty southern marshes," (fix round 01, D33, D34)
- **Camera:** (-44.0, 13.5, 30.5) → (-69.5, 4.6, 47.0), 50° to (-46.6, 12.8, 31.6) → (-70.5, 4.6, 47.2), 48°: high over
  the basin's north-east shore, moving in about 1 m/s toward the host as it rows east; `deepLens` 9 (D34; the first
  fix's lens from the east saw six boats).
- **In view:** the fleet: fourteen long boats under way in four lanes (z 33.8 and 37.4 north of the dock, 44.7 and 47.9
  south of it), rowing a stroke every 1.1 s each at its own phase: the six with the cast's figures (a hooded archer
  sitting at the bow, a boatman) and eight more (I-167, I-181: two archers standing with their bows, a boatman rowing;
  Chu's teal banner on four prows); the two moored under the deck; the ranks of archers on the south bank (left) and on
  Vira's deck behind her and her people (right); the stilt fortress and the dock's tower; the lanterns glowing in the
  black water (I-180); the haze in the trees beyond.
- **Done when:** the host reads as an army, no face read; the lens moves on every frame; the water black.

#### C2 · `viraDeck` · 2.800-5.167 · "Spymaster Vira" (fix round 01, D33)
- **Camera:** (-67.6, 7.85, 40.45) → (-76.6, 7.05, 44.4), 36° to (-68.3, 7.8, 40.75) → (-76.6, 7.05, 44.35), 35°: from
  the dock north-east of her, a little above a man's eye, a slow push; her face 33° off the lens in the sun.
  `fewSharp` on her eyes and her two archers' heads.
- **Action:** Vira (-76.75, 44.05, facing bearing 100) stern; on ORDER (3.80) her right arm, drawn in at her side for 9
  frames, goes out straight over the water in 4 and holds 26 frames, then settles (`A.act`, `A.reach` extend 1); her
  painted face `fierce` from 3.60 to 4.90. Her archers (-77.7, 42.75) and (-77.85, 45.35) turn their heads to her
  before the order and nod on it (3.98, 4.10). The assassin (-75.45, 46.32) still in the post's shadow; the frog
  (-79.3, 47.0) sitting, its head turning slowly. Behind them, soft (`fewSharp` behind 2.5 m, share 0.45), three ranks of
  her archers (copies, I-181) raise their bows to the full arm on her order, each on his own frame 3.95-4.50, and hold
  them to about 5.4. The two moored boats push off below, out of this frame.
- **Done when:** her point reads across the frame with a straight arm; four people and the frog, none cut by the frame's
  edge but the assassin; her face stern, never cute.

#### C3 · `bogBoats` · 5.167-7.600 · "and her Bog-Benders." (fix round 01, D33)
- **Camera:** (-63.2, 4.8, 45.35) → (-71.5, 5.05, 45.7), 38° to (-63.5, 4.85, 45.35) → (-71.5, 5.1, 45.75), 36°: low on
  the water east of the moored boats' lane, looking west at them as they come. `fewSharp` on the two boats' archers
  and boatmen.
- **In view:** the boat that pushed off first (lane A) coming at the lens, its hooded archer at the bow and the boatman
  rowing behind; the second boat (lane B) on the left; Vira, her two archers and the assassin on the deck above them,
  soft.
- **Done when:** the oars sweep and lift with the boatmen's lean; the archer's face sharp; Vira and her people in the
  picture behind.

#### Q1 · `qiHarbour` · 7.600-9.800 · "On the gilded coast,"
- **Camera:** (129, 15.5, 3.5) → (107.5, 5.5, 22.5), 46° to (126.5, 13.2, 6.8) → (107.5, 5.2, 22.5), 45°: high over the
  sea north-east of the harbour, descending; `deepLens` 9.
- **In view:** the first ship's golden sails over the foreground, pier 1 with the gangplank and the first mariner coming
  down it with his chest, the second on the pier, the quay and its arcade behind (the lighthouse is out of this frame).
- **Done when:** a chest on the plank, the sails gold, both mariners' feet on the plank or the pier.

#### Q2 · `florinBite` · 9.800-12.800 · the count, the bite, the nods, the click
- **Camera:** (fix round 01, F-01) four keys: 9.80 (103.25, 5.75, 19.55) → (99.3, 5.45, 22.0), 40°; BITE 11.00 (102.2, 5.64,
  20.55) → (100.1, 5.45, 22.0), 34°, the push ending on the bite, his face close, the coin in the near corner of his
  mouth; 12.00 and 12.80 (102.8, 5.85, 20.05) → (100.7, 5.15, 22.0), 37°, back and down for the lay, the table and its
  stacks in the picture. `fewSharp` on Florin's and both scholars' eyes.
- **Action:** the right hand between the pile and the stacks; the two clinks; the coin up between finger and thumb at
  his eye (10.70-10.82, held at the fist's top, its face to the lens); the fist under his mouth and the coin in its left
  corner on BITE (fix round 01: his right corner, the near one); the nods; the coin laid on its stack (LAY), by the arm and
  the eyes, the head bowed only 0.08. Every gesture an `A.act` beat on E's times. The quill rests in his left on the
  ledger (fix round 01, F-16: no scratching, so the sound agent drops the quill).
- **In view:** Florin seated at his table, his ledger and coins, the two scholars in the arch behind him, the elder's
  map held out and the younger jabbing at it.
- **Done when:** the coin is at his eye, then at his mouth on the bite, then on its stack; his face frowns, never
  smiles; the scholars argue in the same picture.

#### Y1 · `yanRampart` · 12.800-15.000 · "On the frozen peaks,"
- **Camera:** (94.3, 13.0, -52.6) → (97.6, 13.6, -61.4), 40° to (94.5, 13.1, -53.3) → (97.6, 13.6, -61.4), 39°: over the
  snowfield south of the wall at the walk's height; a slight push. `fewSharp` on Aaron's eyes.
- **In view:** Aaron in his crenel facing the lens, his bow; the dire-wolf standing beside him to the east; the keep's
  tower and the pines behind; the snow blowing past.
- **Done when:** Aaron's face reads, still but alive; the wolf whole, its feet on the walk.

#### Y2 · `scoutsOut` · 15.000-16.800 · "the Frost-Iron Vigil."
- **Camera:** (91.2, 5.3, -55.2) → (96.6, 6.0, -59.0), 44° to (91.0, 5.3, -54.8) → (97.6, 5.9, -56.6), 46°: low on the
  snowfield south-west of the gate, following the lead out; `deepLens` 8.
- **Action:** the leaves swing out on the cut (15.00-15.32); the lead trots out and stops side-on to the lens at
  15.85; (fix round 01, F-05) its head up from 15.90 in 5 frames, held to 16.62, down in 6; it sets off at 16.62
  (LEAD_OUT); the second scout is in the gateway at 16.92 (OUT 16.42 + 0.5). The riders sit up,
  their faces to the snowfield (`headPitch` -0.06, the faces' `resolve` without its bow).
- **Done when:** the leaves open on screen; the howl reads in profile (the head up, the muzzle to the sky); the lead
  leaves the frame moving; the wolf's paws on the snow.

#### Y3 · `aaronWatch` · 16.800-18.167 · the snow takes them
- **Camera:** (95.0, 19.0, -65.5) → (103, 6, -50), 40° to (95.1, 18.9, -65.6) → (103.5, 6, -49.5), 40°: high behind Aaron
  and the dire-wolf, looking down over the rampart after the scouts riding up the snowfield; `deepLens` 9. (Fix round
  01, F-04: three lenses over his shoulder at his head's height were tried, `R/fix/scout/y3`: the rampart's ice merlons
  hide the riders, who are under the wall in this shot; kept.)
- **Action:** the fog closes from 70-380 m to 10-30 m; the file rides into it; Aaron's head turns after them and
  stops; the dire-wolf's head turns after them.
- **Done when:** the riders are seen going into the white, and by the shot's end the lead is a grey shape in it; Aaron
  and the wolf stay clear.

#### J1 · `jinKeep` · 18.167-20.000 · "And in the north,"
- **Camera:** (-22, 25, -44) → (11, 9, -80), 44° to (-18.5, 22.5, -47) → (11, 9, -80.5), 44°: high south-west of the walls,
  descending; `deepLens` 9.
- **In view:** the copper battlements, the keep with its purple banners, the west smithy's smoke and the east one's.
- **Done when:** the keep and both smokes are in the picture on both keys.

#### J2 · `threeHouses` · 20.000-22.667 · "the stout citadel of Jin,"
- **Camera:** (20.0, 7.5, -74.6) → (20.0, 5.2, -87.0), 50° to (20.2, 7.4, -75.1) → (20.2, 5.2, -87.0), 49°: down the east
  yard from its south end; `deepLens` 6.
- **In view:** the two wardens drilling on the right, the smith at his anvil on the left, the rider circling behind
  them, and over them the purple banner on its pole.
- **Done when:** the three houses are in one picture under the banner; the hammer lands on its five sounds; the horse's
  hooves on the ground.

#### J3 · `forgeWork` · 22.667-24.667 · "where villager and piglin"
- **Camera:** (5.4, 5.35, -67.3) → (3.2, 5.1, -71.4), 48° to (5.3, 5.35, -67.5) → (3.1, 5.1, -71.6), 47°: south-east of the
  west smithy's door at a man's height; `fewSharp` on the villager's and the brute's eyes.
- **In view:** the villager at his bellows facing the lens, pressing the top board on each pump; the hearth's fire in
  the door beyond; the brute walking in behind him with his ingots.
- **Done when:** the board goes down with his hands on it; the fire lights the door; the ingots stay on the brute's
  forearms; both faces read.

#### J4 · `craneBanner` · 24.667-26.500 · "stood beneath one banner."
- **Camera:** (fix round 01, F-08, F-17) (10.25, 7.0, -67.4) → (10.2, 11.6, -79.2), 54° to (10.25, 6.7, -68.6) → (10.2, 5.7,
  -76.4), 46°: from the keep's two purple banners down to the two lords at the top of the steps, 29° of tilt in 1.83 s
  (round 01: 36°), the lords' heads above the subtitle at the end; `deepLens` 8.
- **Done when:** the banners on the first frame, the lords pointing apart under them on the last.

#### J5 · `pointApart` · 26.500-28.933 · the huff and the snort
- **Camera:** (fix round 01, F-08) (13.9, 6.95, -71.4) → (10.0, 7.45, -76.4), 46° to (13.6, 6.95, -71.8), 44°: 35° off J4's
  axis, from the south-east on Tusker's side, a slow push; George's face to the lens, Tusker at his three-quarter;
  `fewSharp` on both pairs of eyes.
- **Action:** George's jab (26.0) settles; (fix round 01, F-09) his huff on 26.95 in the body: a breath in, then back on
  his heels, chest out, chin up (lean -0.16, spine -0.18, head -0.36); Tusker's snort on 27.40: drawn back, then thrust at
  George, head down like a boar (lean 0.18, head 0.28); both back to pointing apart.
- **Done when:** George's staff and Tusker's arm point out of opposite sides of the frame; the huff and the snort land
  on their bodies; the axe's edge forward in its carry.

## 6. Data and pseudo-code

### 6.1 The cut list and the times

```js
export const CUT = [
  { id: 'chuMarsh', frames: 84, scene: 'chu', big: true }, { id: 'viraDeck', frames: 71, scene: 'chu' },
  { id: 'bogBoats', frames: 73, scene: 'chu' }, { id: 'qiHarbour', frames: 66, scene: 'qi', big: true },
  { id: 'florinBite', frames: 90, scene: 'qi' }, { id: 'yanRampart', frames: 66, scene: 'yan' },
  { id: 'scoutsOut', frames: 54, scene: 'yan' }, { id: 'aaronWatch', frames: 41, scene: 'yan' },
  { id: 'jinKeep', frames: 55, scene: 'jin', big: true }, { id: 'threeHouses', frames: 80, scene: 'jin' },
  { id: 'forgeWork', frames: 60, scene: 'jin' }, { id: 'craneBanner', frames: 55, scene: 'jin' },
  { id: 'pointApart', frames: 73, scene: 'jin' },
]; // 868 frames = 28.933 s
export const E = { CHU: .60, TOSS: 3.62, SNAP: 4.18, CATCH: 4.30, IN: 4.44, GULP: 4.58, SET: 4.90, // (TOSS-SET: no picture since fix 01)
  STROKE0: .25, ORDER: 3.80,
  QI: 7.75, CLINKS: [9.98, 10.24], RAISE: 10.42, BITE: 11.00, NODS: [11.28, 11.50], LAY: 12.10,
  YAN: 12.95, GATE: 15.00, HOWL: 16.00, HOWL_UP: [15.90, 16.62], OUT: 16.42, LEAD_OUT: 16.62, JIN: 18.20, HUFF: 26.95, SNORT: 27.40, END: 28.933 };
```

### 6.2 The lines (all recorded; `public/cinema-broken-g4/audio/<id>.wav`)

| id | start | recorded | the voice (envelope over 0.1) | subtitle parts |
| --- | --- | --- | --- | --- |
| `n-five-chu` | 0.60 | 6.67 s, to 7.27 | 0.91-7.11 | 0.60 "In the misty southern marshes," · 3.35 "Spymaster Vira and her Bog-Benders." |
| `n-five-qi` | 7.75 | 4.43 s, to 12.18 | 7.77-11.60 | one |
| `n-five-yan` | 12.95 | 4.64 s, to 17.59 | 13.24-17.16 | one |
| `n-five-jin` | 18.20 | 8.80 s, to 27.00 | 18.22-26.63 | 18.20 "And in the north, the stout citadel of Jin," · 22.65 "where villager and piglin stood beneath one banner." |

### 6.3 Events and the shots they fall in

| Event | t | Shot |
| --- | --- | --- |
| the toss, the catch, the gulp | 3.62-4.88 | C2 (3.067-5.167) |
| the boats set out | 4.90 | C2's end, seen in C3 |
| the rack to the assassin | 6.25-6.95 | C3 |
| the clinks, the raise, the bite, the nods, the lay | 9.98-12.22 | Q2 (9.800-12.800) |
| the gate, the howl, the set-out | 15.00, 16.00, 16.42 | Y2 (15.000-16.800) |
| the white-out | 16.80-18.07 | Y3 |
| the anvil's five strokes | 20.18-22.38 | J2 (20.000-22.667) |
| the pumps, the brute's walk | 22.75-24.6 | J3 (22.667-24.667) |
| the huff, the snort | 26.95, 27.40 | J5 (26.500-28.933) |

### 6.4 The faces as data

```js
// faceScript beats (acting faces): florin 7.6 thinking .5 → RAISE notice .55 → +.2 doubt .85 → BITE-.1 shout .3 (the
// teeth) → BITE+.12 doubt .55 → NODS[0]-.08 resolve .85 → LAY-.25 resolve .7 (looking at the coin, then the table);
// the scholars doubt/shout/fury at each other and the map; aaron 12.8 resolve .8 (the far snowfield) → OUT+.4 resolve
// .85 (the lead scout); george 18.2 contempt .7 → HUFF-.12 fury .7 → HUFF+.4 contempt (at Tusker); the wardens, the
// smith (his anvil), the rider, the villager (the fire), the scouts: resolve or calm; boatmen and mariners calm.
// Painted: vira stern → TOSS-.5 curious → IN-.02 knowing; tusker stern → 23.9 angry → SNORT-.08 fierce → SNORT+.45 angry;
// the assassin, the bog archers, the brute: stern.
```

### 6.5 The frog's catch (I-166) — retired 2026-12-03 (D33); kept for the record

The catch point is fixed before the film plays: Vira posed on TOSS gives the release (her right fist); the frog posed
on CATCH gives its mouth; the catch is 1.1 m from the mouth toward her and 1.0 m over it. The scrap flies from the
release to the catch in `CATCH - TOSS` = 0.68 s under gravity. The tongue (`aimTongue`) turns from its pivot to the
catch with its flat face to the lens and is scaled along its length: out on `1 - (1 - u)²` from SNAP to CATCH, back on a
smooth step from CATCH to IN with the scrap at its tip.

### 6.6 What `common.js` gives this clip

`buildWorld({ places: ['chu', 'qi', 'yan', 'jin'] })`, `applyLight`, `LIGHT_I`, `placeAt`, `makeFigure`, `mist`,
`poleFlag`, `FPS`. **Added by this clip** (COMMON §9): `SCENE_LIGHT` rows `chu`, `chuWide`, `qi`, `qiWide`, `yan`, `jin`,
`jinWide`; `NUMBERED` builders `bogBoatman`, `qiMariner`, `qiScholar`, `yanScout`, `jinWarden`, `piglinBrute`.

### 6.7 Sound, as data (COMMON §10; the soundtrack is the sound agent's)

The rows are `SOUND` in `clip02.js`; the sound as made, with every number measured, is `EP/sound/clip02/SOUND.md`
(2026-12-03). Meaningful (the 3-second rule):

| t | Length | Kind | Who / what | Why it counts |
| --- | --- | --- | --- | --- |
| 0.60-7.27 | 6.67 | VOICE | narrator, `n-five-chu` | words |
| ~~4.18-4.56~~ | — | SFX | **dropped in fix round 01 (D33): no catch on screen.** Was: the frog's tongue | — |
| ~~4.58~~ | — | SFX | **dropped in fix round 01 (D33).** Was: the frog's gulp | — |
| 7.75-12.18 | 4.43 | VOICE | narrator, `n-five-qi` | words |
| 9.98, 10.24 | 0.15 each | SFX | coins clinking onto a stack | Florin's count |
| 11.00 | 0.05 | SFX | his teeth on the gold: one small hard click | the bite (plot: he trusts nothing he has not tested) |
| 12.10 | 0.15 | SFX | the coin laid on its stack | the business's end |
| 12.95-17.59 | 4.64 | VOICE | narrator, `n-five-yan` | words |
| 15.00-15.62 | 0.62 | SFX | the gate's leaves swinging out: a creak of wood and iron (a Seed Audio 1.5 take, sliced) | the gate opens |
| 15.90-16.77 | 0.87 | SFX | the lead scout's wolf howls from its onset, rising, on its head up (15.90-16.62), faded as the head comes down, before the cut into Y3 (a second Seed Audio 1.5 take, `sfx-wolf-howl-5`; fix round 01, A-02) | the Vigil's riders setting out (plot) |
| 18.20-27.00 | 8.80 | VOICE | narrator, `n-five-jin` | words |
| 26.95 | 0.40 | VOICE | George, `george-huff`, *"Hmph!"* (no words) | the argument: he will not hear of it |
| 27.40 | 0.65 | VOICE | Tusker, `tusker-snort-3`, *"Snrrk!"* (no words) | the argument: nor will he |

Not meaningful: the music (strings, one colour a realm, the last note ends by 26.7; fix round 01: each realm's chord
rises after its cut, not before), the ambiences, all cut on their shots. **Chu** (to 7.60, fix round 01: the user's
review and the critic's A-01, A-05): a real marsh, all field recordings: frogs croaking close, water dripping and
trickling with frogs far off, the fleet's oars as a bed, a low murmur of the host far off, the deck's ranks' bows
raised with a soft rustle (3.90-5.17), and the two close boats' strokes on their catches (push-off 4.43, 4.83; C3
5.53, 5.93, 6.63, 7.03). The frog has no sound. **Qi** 7.60-12.80: the harbour's waves and gulls, the moored ships'
rigging creaking in Q1 (the quill rests: no scratching). **Yan** 12.80-18.17: wind over snow, thickening in Y3, the
wolves' paws in the snow from 15.15. **Jin** 18.17-28.93: a low wind (3 dB down in fix round 01), the far anvils in
J1; in J2 the smith's five strokes (a recorded anvil, loudest on the two in the line's pauses, 20.73 and 22.38), the
wardens' two axes in time, the horse walking, the banner; in J3 the hearth and three bellows pushes (recorded), the
banners from J4 to the end. No piglin grunt and no whinny: the brute carries in silence and the horse walks calmly.

**The gaps without a meaningful sound**, from the rendered track (`EP/sound/clip02/measurements.md`):

| Measure | Silent start | Longest inside | Silent end |
| --- | --- | --- | --- |
| by the recordings | 0.60 | 0.70 (12.25-12.95: `n-five-qi`'s end to `n-five-yan`) | 0.97 (27.96-28.93) |
| by what is heard (over -45 dBFS) | 0.60 | 0.92 (17.30-18.22: `n-five-yan`'s last word to `n-five-jin`; fix round 01, the howl now ends on its head at 16.77) | 1.09 (27.84-28.93) |

The builder's figures before the sound (`R/builder/wordless.mjs`, `R/BUILD.md` §10.2) were 0.60 / 0.73 / 1.08 by the
recordings. Every gap is under 3 s; with clip 1's silent end (1.35 s by the recordings, 1.47 s heard) the cut in carries 1.95-2.07 s; clip 3 may open with
at most 1.91 s before its first meaningful sound.

**Recorded** 2026-12-03 (new voices, no words; COMMON §10.1; CONTINUITY §4.4 has the auditions):

| id | Speaker | Delivery | English | Chinese | Voice | Length |
| --- | --- | --- | --- | --- | --- | --- |
| `george-huff` | George | an old man's indignant huff through the nose, short, the breath cut off | *"Hmph!"* (not subtitled) | *（无台词：一声愤愤的哼）* | Gemini 3.8 Flash TTS `Schedar` (his own) | 0.40 s |
| `tusker-snort-3` | Tusker | a piglin's wet snort back at him through the snout, half a second later | *"Snrrk!"* (not subtitled) | *（无台词：一声猪哼）* | Gemini 3.8 Flash TTS `Zubenelgenubi` (his own) | 0.65 s |

(`tusker-snort`, a human "hm-mm", and `tusker-snort-2`, two snorts in 1.8 s, are recorded too and not played.)

### 6.8 One frame, in order

1. `reset()`: every beast and loose prop hidden (the scrap, the coins, the ingots, the chests, the snow).
2. `light(scene, t)`: the look rig, or the realm's light and `SCENE_LIGHT` row; Y3's fog.
3. The scene's director: bodies (`play`, `D.act`, mounts), beasts, props placed from the fists, flags, mist, snow,
   smoke, fire.
4. Every visible figure's matrices; `FACES.apply` for the scene's acting faces.
5. The lens (`cams[id](t)`), with its focus.

## 7. The side-by-side sheets

`R/frames/sheets/` (one per shot, `film/scripts/shot-sheets.mjs`), from every frame at 30 fps in
`R/frames/frames30/`; `R/frames/SHOTS.md` lists them. The parity sheets against the skill tests are not made this round.

## 8. The build order

1. The world and the light; the four places from `buildWorld`.
2. The set pieces (§3.8); the cast and the beasts; the hides.
3. Each realm's business (Chu, Qi, Yan, Jin), each looked at in stills before the next.
4. The lenses: tried with `scout.mjs`, written into the code.
5. The faces; the sound rows; the soundtrack's call.
6. The bundle (`--in-place`); every frame; the sheets; the draws; the scenery's `elsewhere`; the shimmer; the gaps.

## 9. The user's list against this clip

| Note | How this clip answers it |
| --- | --- |
| N-02 lords stern, never cute | Florin frowns and nods, no smile; Vira's only smile is `knowing`; Aaron `resolve`; George and Tusker angry |
| N-06 the game first | the game's frog, wolves, horse, boat and oars, slime ball, feather, map, sea lantern, anvil picture |
| C9 no spear, pike or trident | the boatmen's tridents, the mariners' spears hidden; the scouts' fists on the reins |
| Guideline 13, the 3-second rule | longest gap 1.07 s (§6.7) |
| No overlap, no gap; no J-cut; no fade at a seam | the cues inside the clip; ambience full at both ends; `fadeIn: 0, fadeOut: 0` |
| Animal sounds count only when they serve the plot | the snap and the gulp (the catch), the howl (the riders set out); the paws, the grunt and the horse are background |
| Every character detailed; what a hand holds right | the cast's own figures; the axe in the cast's carry, edge forward; the staff in George's arm's line |

## 10. Inventions and risks

### 10.1 Inventions (each a row of `clips/INVENTIONS.md`)

| # | What |
| --- | --- |
| I-165 | the sea lanterns under Chu's water |
| I-166 | the frog's catch (retired in fix round 01, D33) |
| I-180 | Chu's black water; no mist sheets on it (fix round 01) |
| I-181 | Chu's host in numbers: the fleet's eight more boats and the ranks, copies of the cast's archer and boatman (fix round 01, D34) |
| I-167 | the long boats, rowed with the game's oars |
| I-168 | Qi's ships at their berths and the gangplank |
| I-169 | Florin's table, stool, ledger and coins |
| I-170 | the blown snow over Yan |
| I-171 | Yan's gate leaves |
| I-172 | the chests and the ingots carried between the fists |
| I-173 | the bellows on their stand |
| I-174 | the fire in the west smithy's hearth |
| I-175 | the Han smith's anvil |
| I-176 | Jin's yard banner |
| I-177 | the white-out in Y3 |
| I-178 | Yan's colder light |
| I-179 | the lead wolf's howl |

### 10.2 Risks, and what to do

- **The howl reads at 1.8 s of shot only in profile.** If it does not read for the user, hold the lead's stop longer
  (move OUT later) or give the howl its own 0.6 s close shot.
- **Florin's coin at his mouth** (fix round 01): in his near corner and the push ends on it; the lay is seen from further back, his head bowed to the stack.
  further south would show it whole but lose the scholars.
- **The villager's face** is bowed to the bellows and turned to the fire: readable at three-quarter, not full.
- **Vira and Tusker's painted faces** in close shots (C-1): the expressions are the kit's.
- **The scouts' wolves at 1.8** are the planner's size (the cast page gives none).

### 10.3 For the user

- U-21: Jin's cloth purple (as clip 1 and the world) or red (as the story's VIII.9)?
- U-141: Vira's harming potion stays hidden (fix round 01: her right hand points her boats out): keep it hidden in this beat?
- U-142: the dire-wolf stands (the film's wolf has no sitting pose): is standing right?
- U-143: Tusker's golden axe stays in its carry while he points with his left: or should he point with the axe?

## 11. Fix round 01 (2026-12-03): what changed and why

The user's review of clip 2 (relayed by the lead, 2026-12-03): "1. show Chu's army, not Vera feeding the frog. The frog
should be just like decoration sitting on the side; 2. Other issues you mentioned are small things. You can fix the easy
ones but don't need to bother to spend a lot of effort to fix." So Chu was rebuilt round Vira's host (D33, §5 C1-C3),
and of the critic's other findings only the easy ones (a lens, a timing, a parameter, a small pose) were done:

| Finding | What changed |
| --- | --- |
| F-01 Florin's bite | the push ends on the bite (four lens keys); the coin in his near (right) corner; the lay from further back with the head bowed 0.08; every gesture an `A.act` beat |
| F-02 the mist through the figures | first pass: the sheets laid just over the water; second pass (D34): no sheets in Chu at all, the mist is the marsh's haze in the trees (on the black water even thin sheets read as a grey floor) |
| F-03 C1's opening | the black water (I-180), the lanterns glowing in it, a lens that moves, the host in numbers (D34); the near frog and drip were dropped with the frog's catch (the user) |
| F-04 Y3 | not done: over his shoulder the merlons hide the riders (`R/fix/scout/y3`); the lens kept |
| F-05 the howl | the head held up 15.90-16.62 (0.9 s with the rise and fall); the lead sets off after it (16.62); the riders' heads up |
| F-08, F-09, F-17 J4, J5 | a slower crane (29° in 1.83 s) landing lower, its shimmer still over the limit (2.84); J5 38° off J4's last axis; the huff and the snort bigger in the bodies |
| F-15 | the Chu subtitle ends at 7.00 + its hold, inside Chu |
| F-16 | the quill rests |
| F-06, F-07, F-10-F-14 | not done (F-06 and F-14 have no subject now; the rest skipped per the user) |

The clip keeps its 868 frames and its 13 shots; Chu's three shots are 84, 71 and 73 frames. The sound's new times are in
`R/DELIVERY-clip02.md`, "The sound timing hand-off".
