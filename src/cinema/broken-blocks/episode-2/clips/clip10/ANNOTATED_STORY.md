# Clip 10 - Crush Luvale Flat: the skill plan

## Round skills-fix (group B, 2026-12-14): every lens, the slam and the snatch from their skill scenes (the user's B-21; `EP/build-critic/skills-audit/group-B/AUDIT.md`, clip 10)

`T/` = `src/cinema/skillTests/`. Sharp: how many faces the lens holds sharp (1 = the look rig on its subject's eyes; 2 = `twoSharp`; 3-5 = `fewSharp`; deep = f/8 `deepLens`). Every hold is pushed (`pushIn`: 8 % a second on a close-up, 2-6 % on a wider shot); every lens is `frameFor` / `framedShot` solved on the figures as they stand at the beat (as clips 12 and 16, `clip16.js:482-498`). Times unchanged (66.4 s); no sound cue moved (the slam's `down` mark is E.SLAM; the helmet is on his head at 53.15 s, its sound at 53.2). The white glare behind Haldor's head was the room's north and east windows (the daylight through them, bloomed), not the bloom alone: every lens on Haldor now has the west wall, the south wall or the north wall between its windows behind him. Galen's four points are gone (the lead's call: the story names none, B-34).

| # | Shot | Film s | Beat | Skill scene (file:line) and what was done | Sharp |
|---|------|--------|------|--------------------------------------------|-------|
| 1 | `wide` | 0-3.4 | Haldor struts in, the helmet in his fist | `framedShot` on the two from the east, high, pushed 3 % | 2 |
| 2 | `buckle` | 3.4-5.3 | he polishes the dent | close-up from his front | 1 |
| 3 | `wince` | 5.3-6.4 | Galen winces | close-up | 1 |
| 4 | `sweep` | 6.4-8.0 | the markers swept off | `framedShot` from above his front-left, the map under the arm | 1 |
| 5 | `slam` | 8.0-9.2 | the helmet slammed down on Luvale | ARM_ACTING G7 `G.putDown` (`T/armActingMoves.js:119`), tempo .7, from the carry; the lens before him across the table, his face and Luvale in it (`also`); `impactCam` on the landing (CAMERA_SHOTS S10, `T/cameraShotsFight.js:211-213`) | 1 |
| 6 | `hl1` | 9.2-13.2 | `ha-lu` as he paces | `framedShot` keys on him (`T/cameraShotsFilm.js:336`), always from his front: his face, the west wall behind; he turns back in the last 9 frames | 1 |
| 7 | `hl2` | 13.2-18.2 | `ha-lu` | `framedShot` with Galen in it, `twoSharp` | 2 |
| 8 | `hl3` | 18.2-24.0 | `ha-lu` ends | from his front, pushed 6 % | 1 |
| 9 | `ga1` | 24.0-27.8 | `ga-no-lu` | close-up | 1 |
| 10 | `gaw1` | 27.8-31.8 | Galen speaks | FACIAL S3 "she speaks" (`T/facialActingFilm.js:283`): over Haldor's shoulder onto Galen, fov 27 | 1 |
| 11-15 | `hr1` `ga2` `hr2` `ga3` | 31.8-48.5 | the argument | close-ups | 1 |
| 13 | `gaw2` | 37.0-41.8 | the two across the table | the side two-shot from the east, `twoSharp` | 2 |
| 16 | `ga4` | 48.5-51.9 | Galen ends | Galen with Haldor in it, `twoSharp` | 2 |
| 17 | `snatch` | 51.9-54.0 | he snatches the helmet back and sets it on his head | ARM_ACTING G6 `G.pickUp` (`T/armActingMoves.js:116`), then the gesture keys to his crown (no kit gesture puts a thing on a head) | 1 |
| 18-19 | `helmet` `gh` | 54.0-59.2 | | close-ups | 1 |
| 20 | `hw` | 59.2-62.0 | he strides off | `framedShot` beside him | 1 |
| 21 | `exit` | 62.0-66.4 | the doors bang open | `framedShot` from the north-west; `impactCam` on the bang | 1 |

## Round 03 (B-28 scene-max, 2026-12-14): the murder Galen names, shown (`EP/build-critic/scene-max/OPPS-clip10.md` row 1)

Length (66.4 s) and every line's time are kept: `gaw2` (4.8 s) is split, its first 1.6 s the flash `murder` (37.0-38.6) under "Xander murdered Luvale's duke without a reason", Galen's voice over it (CAMERA S12). The flash is clip 3's, built once in `flashes/murder.js` (`flashes/murderTimes.js` its length and sounds, `flashes/arm.js` the killer's sword): clip 10 makes its own Xander for it (`murderCast()`), and its own light key `e2Murder` (`clip10/sets.js` light).

**The menu pass** (SKILL_CALLS rule 0; SCENE_MENU groups 2 a death, 8 a court, 9 a dialogue):

| Scene | The beat it fits | Used | Why not |
|---|---|---|---|
| SWORD_FIGHT S10 the finisher (`T/swordFightMoves.js:295-335`, `finisherSlowMo`, `onStruck` `:365-371`) | "Xander murdered Luvale's duke" | yes: `murder`, shared with clip 3 | |
| CAMERA_SHOTS S12 the flash cut (`T/cameraShotsFilm.js:366-374`) | the cut-in | yes | |
| FACIAL_ACTING S5 the lords judging (`T/facialActingFilm.js:296, 302`) | "every realm sees a bully" | not yet | row 2 (medium): next pass |
| HORSE_RIDING `off` + ARM hand on the shoulder | "Jura sheltered you" | not yet | row 3 (medium): next pass |
| BODY_ACTING S11 the straight-arm shove (`T/bodyActingMoves.js:480-487`) | the doors bang open | not yet | row 4 (medium): next pass (it replaces I10-3) |
| FACIAL S2 + CAMERA S14 | "...a *real* ruler" | no | row 5 (low) |

| # | Shot | Film s | Beat | Mark | Sharp |
|---|------|--------|------|------|-------|
| 1-12 | `wide` ... `ga2` | 0-37.0 | as Round skills-fix | as Round skills-fix | |
| 13 | `murder` | 37.0-38.6 | Luvale's old duke cut down at Xander's table, Xander grinning | copy of SWORD S10 finisher (`T/swordFightMoves.js:295-335, 365-371`; as clip 5 `clip05.js:77-125`) | 2 |
| 14 | `gaw2` | 38.6-41.8 | the two across the table | as Round skills-fix (the side two-shot, `twoSharp`) | 2 |
| 15-22 | `hr2` ... `exit` | 41.8-66.4 | as Round skills-fix | as Round skills-fix | |

**Share: 22 of 22 shots copy a test scene's lens or move (before: 21 of 21); the new one copies SWORD S10.** Crowd: none. Invented: the banquet table (INVENTIONS I3-b28c, I10-b28a).

## Round 04 (B-30, 2026-12-14): the helmet worn, taken off, banged down and put on again; B-28 rows 2 and 4; the window lights

The user's B-30 (on `sweep` at 0:07): "holding the helmet is an invented thing and is buggy because the helmet looks like floating in the air ... If you change it to Haldor first wears the helmet, took it off and bang it on the table, and later put it on again, it doesn't change the essence of the story, and you didn't invent new things, and you maximated skill usage" (SKILL_CALLS rule 0b; STORY III.1's dated note). Length 66.4 s and every line's time are kept; hr2 (41.8-43.1), `lords` (43.1-45.5) and ga3 (45.5-48.5) share the 6.7 s that hr2 and ga3 had.

**The menu pass** (SKILL_CALLS rule 0; SCENE_MENU groups 7 an order/slam, 8 a court, 9 a dialogue, 10 a reaction):

| Scene | The beat it fits | Used | Why not |
|---|---|---|---|
| clip 8's crowning in reverse (`clip08/transit.js:60, 95-99`: both hands at the rim, a world key each) with ARM_ACTING G6/G7 (`T/armActingMoves.js:116, 119`) | the helmet off his head, banged down, put on again | yes: `gOff`, `G.putDown` x2, `G.pickUp` x2, `gCrown` (`clip10.js`) | |
| BODY_ACTING S11 the straight-arm shove (`T/bodyActingMoves.js:480-487`; clip 2's slam copy `clip02.js:86-106`) | "doors banging open" | yes: `shove` (replaces I10-3's self-swinging leaves) | |
| FACIAL_ACTING S5 the court line-up (`T/facialActingFilm.js:296-302`, `lineCam` :300) with S4's `doubt`, `contempt` | "every realm sees a bully, not a leader" | yes: shot `lords` (`clip10/lords.js`) | |
| HORSE_RIDING `off` + ARM_ACTING G17-18 (a hand on a shoulder) | "Jura sheltered *you* the exact same way" | **no** (row 3) | it needs Jura's gate, two horses and a Jura lord: a second place and a rider cast in this page (the war room's world has none of them, no cheap fit). A flash of two people in the war room would not be Jura. Left to a clip that has Jura's world (clip 6's gorge or clip 8's road) |
| FACIAL S2 + CAMERA S14 | "...a *real* ruler" | no | row 5 (low) |
| SWORD S10 the finisher | "Xander murdered Luvale's duke" | yes, round 03 (`murder`, shared) | |

| # | Shot | Film s | Beat | Mark | Share |
|---|------|--------|------|------|-------|
| 1-4 | `wide` `buckle` `wince` `sweep` | 0-8.0 | he wears the helmet from the first frame; the buckle polish and the sweep as before; from 7.37 the take-off: both hands up the sides of his head, the grip (7.73), up and clear (8.0) | take-off: copy of clip 8's crowning in reverse + ARM G6's reach; sweep and buckle: as Round skills-fix (G.handOn, typed sweep keys, I10-4) | copy |
| 5 | `slam` | 8.0-9.2 | the helmet banged down on Luvale between his two palms, the pin under it hidden at the landing | copy of ARM_ACTING G7 `G.putDown` (a hand each side, tempo .6) with CAMERA_SHOTS S10 `impactCam`; the lens takes the lifted helmet in (`also: [LUV, HTOP]`, fov 40) | copy |
| 6-12 | `hl1` ... `gaw1` | 9.2-31.8 | as Round skills-fix | as Round skills-fix | copy |
| 13-16 | `hr1` `ga2` `murder` `gaw2` | 31.8-41.8 | as Round 03 | as Round 03 | copy |
| 17 | `hr2` | 41.8-43.1 | Haldor listens (was 2.2 s) | close-up (lens only) | lens |
| 18 | `lords` | 43.1-45.5 | Lord Aaron of Yan, Duke Lucian of Luvale, Emperor Ilian and Chu's ruler (Vira, crowned as clip 1's flash) in a line, doubt then contempt, one face after another | copy of FACIAL_ACTING S5's lineCam (`T/facialActingFilm.js:296-302`) with S4 `doubt`/`contempt`; `fewSharp` on the four | copy |
| 19 | `ga3` | 45.5-48.5 | Galen ("not a leader") (was 4.5 s) | close-up | lens |
| 20 | `ga4` | 48.5-51.9 | as before | | lens |
| 21 | `snatch` | 51.9-54.0 | he takes the helmet off the map in both hands, lifts it, and slams it on his head (on at 53.15, sound 53.2) | copy of ARM_ACTING G6 `G.pickUp` x2 and clip 8's crowning (`gCrown`); lens `also: [LUV, HTOP]` so the lifted helmet stays in the picture | copy |
| 22-23 | `helmet` `gh` | 54.0-59.2 | as before (the helmet on his head, as cast.html) | lens | lens |
| 24 | `hw` | 59.2-62.0 | he strides off | `framedShot` beside him | lens |
| 25 | `exit` | 62.0-66.4 | he stops planted before the doors, shoves the east leaf with one straight arm (anticipation 6, strike 3, hold 6, settle 5), the leaves bang open on the hit (`impactCam`), he strides through | copy of BODY_ACTING S11's shove (clip 2's slam); the lens from his left side, as clip 2's `slam` (side-on to the shove) | copy |

**Share: 24 of 25 shots copy a test scene's lens or move or are lens-only on the camera skill; the new or restaged beats (take-off, bang, put-on, shove, the lords) are all copies. Invented (INVENTIONS): the helmet's landing settle (I10-b30a), the lords' line and its lamp (I10-b30b), the window-light gain (I10-b30c); I10-3 and I10-5 struck.**

Light: the windows and the lamp at .55 of what they were (`makeSets({ gain: .55 })`; clip 21 keeps 1). Faces are the look rig's key and not these lights, so they are as exposed as before.

## Round 05 (2026-12-15, the lead): the room's caption, Luvale's march under "march an army", the rulers in their own place

Menu pass (SKILL_CALLS rule 0): the caption is rule 16's (STORY_CONSISTENCY, `labels`, as clip 11's); the march is rule 15's cutaway. Jura's shelter ("Jura sheltered you the exact same way", 30.0-36.7): **not made**. It needs a Jura lord who is not in the cast, plus Haldor and Bors arriving on Jura's red-clay road; clip 6's Jura is the gorge at the gallop, not a gate or a border, and Haldor and Bors there are riding away from the race, not arriving as exiles; a restaged ride-in would be an invented scene (rule 0b). Reconsidered if the story gets a Jura lord. `ha-snort` stays on the two (B-30's helmet business carries it).

| # | Shot | Film s | Beat | Mark | Share |
|---|------|--------|------|------|-------|
| 1 | `wide` | 0.1-3.35 (caption) | "Goldport · the war room · spring, 684 BC / 临淄 · 议事堂 · 公元前684年春" through the story's `labels` (`LABELS`, `clip10/timeline.js`) | copy (clip 11's captions) | caption |
| 2 | `hl1` | 9.2-12.4 | Haldor: "Luvale dared shelter my rival brother Jasper" (was 4.0 s) | lens | lens |
| 3 | `march` | 12.4-15.1 | under "march an army to put him on my throne": Lucian and Jasper at the walk, three teal banners before them, 14 ranks of Luvale's foot behind, a dolly-and-rise from ahead of the column (clip 6's `luWide` flight, in its frame) | copy: clip 6's column by its own calls (`createMount`, `route`, `Camera.marching`, `Camera.flight`, `fewSharp`), the shared flash `flashes/march.js`; pocket ground hand-made (I10-b30d) | copy |
| 4 | `hl2` | 15.1-18.2 | Haldor on "put him on my throne!" and on to the horns (was 5.0 s; the cut moved to 15.1) | lens | lens |
| 5 | `lords` | 43.1-45.5 | the same line-up in the Gilded Throne Hall's west pocket (z 34), the test's two braziers in front, two more behind, warm light; no longer the war room's tiles (the lead: the realms judge from their own seats) | copy (FACIAL S5) | copy |

Length (66.4 s) and every line's time are kept (hl1 + march + hl2 = 9.0 s as hl1 + hl2 were). Sound: `marchSounds` (flashes/marchTimes.js): the column's boots, Luvale's war drums under them, banners. The word: `无故暗杀鲁君` is now `无故谋害鲁君` in both `zh` fields of `ga-no-lu` (the user: no 杀 and no "kill"; the English "murdered" stays until the user answers).

## Round 06 (2026-12-15, the lead's parity round): every shot's canonical mark, the lens-only shots made whole copies of FACIAL_ACTING S3/S6

The lenses of the close-ups are now FACIAL S3's own (fov 27 at the eyes: `facialActingFilm.js:283-290`, S3b's listener and S3c's firm reply), the two-shots FACIAL S6's pair lens (a two-shot at the eyes' height pushing in, fov 30, `:307-309`); the faces are `faceScript`'s S4 emotions as before. Marks restated:

| # | Shot | Film s | Beat | Mark | Share |
|---|------|--------|------|------|-------|
| 1 | `wide` | 0-3.4 | Haldor struts, Galen at the table's south side | lens of CAMERA_SHOTS S1 `watch` (a held two-shot, pushed, rack focus: `framedShot`, `cameraShotsFilm.js:336`) | lens |
| 2 | `buckle` | 3.4-5.3 | he polishes the dent | copy of FACIAL_ACTING S3c (the firm close-up, fov 27) | copy |
| 3 | `wince` | 5.3-6.4 | Galen winces | copy of FACIAL_ACTING S3b (the listener's reaction held) | copy |
| 4 | `sweep` | 6.4-8.0 | the markers swept off | copy of ARM_ACTING G6 (a reach across a table; the sweep's keys are I10-4) | copy |
| 5 | `slam` | 8.0-9.2 | the helmet banged on Luvale | copy of ARM_ACTING G7 `putDown` with CAMERA_SHOTS S10 | copy |
| 6 | `hl1` | 9.2-12.4 | Haldor paces, "Luvale dared shelter my rival brother Jasper" | lens of CAMERA_SHOTS S1 `watch` (framedShot keys on a walker, from his front) | lens |
| 7 | `march` | 12.4-15.1 | Luvale's column | copy of CROWD_SHOTS S10 (the march crane's flight over a column, `flashes/march.js`) | copy |
| 8 | `hl2` | 15.1-18.2 | Haldor and Galen | copy of FACIAL_ACTING S6 (a ruler and his wary counsellor: the pair lens) | copy |
| 9 | `hl3` | 18.2-24.0 | Haldor ends | copy of FACIAL_ACTING S3c | copy |
| 10 | `ga1` | 24.0-27.8 | Galen refuses | copy of FACIAL_ACTING S3c | copy |
| 11 | `gaw1` | 27.8-31.8 | Galen, over Haldor's shoulder | copy of FACIAL_ACTING S3a (over the shoulder, fov 27) | copy |
| 12 | `hr1` | 31.8-34.2 | Haldor listens | copy of FACIAL_ACTING S3b | copy |
| 13 | `ga2` | 34.2-37.0 | Galen: "zero moral high ground" | copy of FACIAL_ACTING S3c | copy |
| 14 | `murder` | 37.0-38.6 | the flash | copy of SWORD_FIGHT S10 | copy |
| 15 | `gaw2` | 38.6-41.8 | the two across the table | copy of FACIAL_ACTING S3e (the cheated two-shot) | copy |
| 16 | `hr2` | 41.8-43.1 | Haldor listens | copy of FACIAL_ACTING S3b | copy |
| 17 | `lords` | 43.1-45.5 | the rulers | copy of FACIAL_ACTING S5 | copy |
| 18 | `ga3` | 45.5-48.5 | Galen: "not a leader" | copy of FACIAL_ACTING S3c | copy |
| 19 | `ga4` | 48.5-51.9 | Galen ends | copy of FACIAL_ACTING S6 | copy |
| 20 | `snatch` | 51.9-54.0 | the helmet snatched and put on | copy of ARM_ACTING G6 `pickUp` | copy |
| 21 | `helmet` | 54.0-56.6 | Haldor's snort | copy of FACIAL_ACTING S3c | copy |
| 22 | `gh` | 56.6-59.2 | Galen listens | copy of FACIAL_ACTING S3b | copy |
| 23 | `hw` | 59.2-62.0 | he strides off | lens of CAMERA_SHOTS S7 (travel beside a walker) | lens |
| 24 | `exit` | 62.0-66.4 | the doors bang open | copy of BODY_ACTING S11 | copy |

Note (2026-12-15, the tilt sweep, PARITY_ROUND item 6): the 2.3-degree roll (`roll: -.04`, FACIAL S3c's own) is kept only on the shouting faces (`hl3`, `helmet`); `buckle`, `ga1`, `ga2` and `ga3` are level, their push-in kept. Marks unchanged.

Note (2026-12-16, the sweep, not clip 10's own code): the clips 1-5 fixer changed the shared `clips/flashes/murder.js` and redelivered clip 10 at 2026-12-16T12:30:31Z: the murdered duke now lies as the BODY_ACTING test lays a body (legs straight, grounded on the floor, flat one frame sooner); before, his shin was 19 cm in the quartz floor (the sweep's SUNK at `murder`, 0:38.3-0:38.5). Nothing of clip 10's own code moved.
