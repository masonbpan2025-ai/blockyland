# Clip 11 - Corin's Three Questions: the skill plan

## Round B-28 (2026-12-14): the skill tests' scenes to the full (NOTES B-28, `EP/build-critic/scene-max/OPPS-clip11.md`), and nobody vanishes (B-27)

`T/` = `src/cinema/skillTests/`. 72.6 s, 21 shots: `march1` and `march2` are one D1 shot now. The captions, the palace shot, the scenes under the lines and the user's fixes 2, 4, 5 are kept.

**Nobody vanishes (B-27; `film/README.md` "Nobody vanishes or pops in").** Before, a per-shot table switched people on and off: the gate's citizens, the three before the crowd and the Duke's horse showed only in `g1`/`g2`, so the finder saw `f0` pop in at n1 -> g1 and four of the crowd go at g1 -> n2 and come back at n2 -> g2 (`vanish-sweep/clip11/`). Now presence goes by the story's clock (`clip11.js` `ON`):
- Qi's column, its three and its riders are on the road until 18.0 s, every man of it drawn in every shot.
- The street's people stand from `people` to `temple` (30.2-36.2).
- The farmers stand in the hall's north end through the judgement (48.9-58.0).
- The gate's citizens, the three and the horse stand at the gate from `n1` (58.0) to the end, whichever lens looks: `n1` and `n2` see them through the doorway.
- The wall's few are on the wall all the clip; the hall's people are in the hall all the clip.
- Draws are cut only by `lensCull` (`src/cinema/cineCrowd.js`): an instanced mesh none of whose men is in that render's lens.

The finder on the final bundle (18:47 build; also on the 18:31 one, the same): 0 vanish, 0 pop-in, 0 blink, 0 jump, 0 cut-vanish, 0 cut-pop-in (one man behind blocks: Lucian in the temple, 70 m off through walls, at s1 -> temple).

**The menu pass** (SKILL_CALLS rule 0; `film/guides/SCENE_MENU.md`, groups 4, 7-12; sheets `CROWD_SHOTS.jpg`, `ARM_ACTING.jpg`):

| Scene | Beat it fits | Used | Why not |
|---|---|---|---|
| CROWD_SHOTS S10-S12 `marchCrane` (D1) | the opening: Qi's column on the road | yes, `march` | |
| CROWD_SHOTS S1-S3 `standArc`, `standFace`, `standThree` | a host drawn up | A3 yes (`people`, `g2`); the arc and the face no | Qi's host marches here, it is never drawn up; Luvale's few are five men |
| CROWD_SHOTS S4-S9 (rush, chase) | none | no | no battle in III.2 (it is clips 13-17) |
| CROWD_SHOTS B1 `turningWide` | the gate's crowd | yes, `g1` | |
| CAMERA_SHOTS S2-S3 `line`, `crowd`; BODY_ACTING S1; FACIAL S5 | the five captains in the hall | no | the five are seen behind Corin's step; a dolly along them would take a shot from a line |
| BODY_ACTING S2-S3; CAMERA_SHOTS S4-S5 `hero`, `answer` | the captain's call at the column's head | no | D1's own call and answer are in its one shot, with no cut (the list's high row) |
| FACIAL_ACTING S3, S6 | the dialogue | yes (`n2`; the faces of every talk shot by `faceScript`) | |
| ARM_ACTING G6-G7 (pick up, give, take) | `lu-answer1`, the bread and the silk | yes, `store1`, `store2` | |
| ARM_ACTING G19 (prayer) and G4's put-down | `lu-answer2`, the offering | yes, `temple` | |
| ARM_ACTING G3-G4 (points) | `lu-answer3`, the quarrel and the ruling | yes, `judge1`, `judge2` | |
| ARM_ACTING G5 (shade) | `co-ask`, the watch on the wall | yes, `wall` | |
| ARM_ACTING G21 (cheer) | `co-nod`, the gate | yes, `g2` | |
| ARM_ACTING G16, G8-G10, G11-G13, G14-G15, G17-G18 | none | no | no fear, meal, throw, brawl or comfort in III.2 |
| HORSE_RIDING S1 `on`, `onSeat` | `co-nod`: Lucian mounts at the gate (the list's row 3) | no | he would stand in two places at once: `n1` and `n2` keep him in the hall at the doorway, and their lens sees the gate square, so mounting at the gate in `g1` would make him vanish and pop in across g1 -> n2 -> g2. That is the very fault this round removes. |

**The round table.** Mark: `copy of` a test scene, `crowd`, or `invented` (a lens or a hand-keyed move with no test scene).

| # | Shot | Film s | Beat | Mark: scene (file:line) and what was done | Sharp |
|---|------|--------|------|--------------------------------------------|-------|
| 1 | march | 0-5.5 | Qi's column; the three at its head; the call | copy of CROWD_SHOTS D1 `marchCrane` (`T/crowdShotsFilm.js:257-275` the column and the three, `:298-301` their faces, `:347-351` the flight and `craneInto`; the beats `T/crowdShotsStory.js:41` scaled from 6.8 to 5.5 s). High, ahead of the column and off the road, drifting; the crane down to the three with no cut (1.9-3.3 s); a frontier captain calls back with his hand up (3.6 s), the man on his right lifts his shield, the man on his left looks back; the first ranks answer (a roar). The riders, banners and upright swords as B-24 | deep, then the captain (`fewLens`) |
| 2 | palace | 5.5-8.1 | the palace (caption) | invented (a lens: CAMERA_SHOTS' establishing a place, `film/guides/CAMERA_SHOTS.md:172`) | deep |
| 3 | host | 8.1-9.6 | the window, the dust | invented (the user's window) | deep |
| 4 | buckle | 9.6-12.2 | Lucian (caption) | invented (lens; the buckle hand-keyed) | 1 |
| 5 | step | 12.2-14.8 | Corin (caption) | invented (lens; Corin's step on his route) | 4 |
| 6 | wall | 14.8-18.0 | `co-ask`: Qi's many, Luvale's few | copy of ARM_ACTING G5 `shade` (`T/armActingMoves.js:102`): the watchman, a full figure in the five's place w2, shades his eyes toward the dust, his head turning along it; crowd (the other four) | deep |
| 7 | ca1 | 18.0-20.4 | `co-ask` | invented (lens) | 1 |
| 8 | ca2 | 20.4-23.7 | `co-ask` | invented (lens) | 2 |
| 9 | store1 | 23.7-26.9 | `lu-answer1`: the loaf | copy of ARM_ACTING G6-G7 (`T/armActingMoves.js:116-119`) | 2 |
| 10 | store2 | 26.9-30.2 | `lu-answer1`: the silk | copy of ARM_ACTING G6-G7 (`T/armActingMoves.js:116-119`) | 2 |
| 11 | people | 30.2-33.1 | `co-shake1` | copy of CROWD_SHOTS A3 (`T/crowdShotsFilm.js:186-193, 321-324`); crowd | 3 |
| 12 | s1 | 33.1-36.2 | Corin shakes his head | invented (lens; the shake hand-keyed) | 1 |
| 13 | temple | 36.2-40.6 | `lu-answer2` | copy of ARM_ACTING G4 put-down and G19 prayer (`T/armActingMoves.js:119, 186-189`) | 1 |
| 14 | l2 | 40.6-44.8 | the vow | invented (the user's fix 4) | 1 |
| 15 | s2 | 44.8-48.9 | Corin shakes his head | invented (the user's fix 2) | 1 |
| 16 | judge1 | 48.9-52.4 | the farmers' quarrel | copy of ARM_ACTING G3-G4 points (`T/armActingMoves.js:100-101`). The first farmer points out through the east windows at the field on a straight arm; the second jabs at him on a bent arm, then points at the same field. Lucian's eyes go from one hand to the other (the list's row 2) | 3 |
| 17 | judge2 | 52.4-58.0 | the ruling | copy of ARM_ACTING G3 point (`T/armActingMoves.js:100-101`) | 3 |
| 18 | n1 | 58.0-60.5 | `co-nod` | invented (lens) | 1 |
| 19 | g1 | 60.5-66.1 | the citizens before his horse | copy of CROWD_SHOTS B1 `turningWide` (`T/crowdShotsFilm.js:328-329`); crowd | deep |
| 20 | n2 | 66.1-68.6 | the grip | copy of FACIAL_ACTING S3 (`T/facialActingFilm.js:283`) | 1 |
| 21 | g2 | 68.6-72.6 | the cheer | copy of CROWD_SHOTS A3 and ARM_ACTING G21 (`T/armActingMoves.js:191`); crowd | 3 |

**Share:** 11 of 21 shots copy a test scene (march, wall, store1, store2, people, temple, judge1, judge2, g1, n2, g2). Before this round it was 9 of 22.

**The list's rows:**
- Made: 1 (high, D1), 2 (medium, the farmers' points), 4 (low, cheap: the watchman's shade).
- Skipped: 3 (medium, Lucian mounts at the gate; why: the menu table above).

## Round B-24 (2026-12-14): the march, the captions, a scene under each line (the user's NOTES B-24; STORY.md III.2 as changed)

`T/` = `src/cinema/skillTests/`. Sharp: as in the round below (1 = the look rig on the subject's eyes; 2 = `twoSharp` or `fewSharp` on two; 3-5 = `fewSharp`; deep = f/8 `deepLens`). 72.6 s, 22 shots (`clip11/timeline.js`; the palace shot added on the lead's note). The lines run on over the scenes; Corin's head-shakes and nod stay short cuts on his face. Captions are `story.labels` (the Theater's chapter line, top left): "Luvale · the Duke's palace / 鲁国 · 公宫" 5.6-9.5 s (over the palace from outside, then its window), "Lucian, Duke of Luvale / 鲁庄公" 9.7-12.15 s, "Corin, a commoner of Luvale / 曹刿" 12.3-14.75 s.

| # | Shot | Film s | Beat | Skill scene (file:line) and what was done | Sharp |
|---|------|--------|------|--------------------------------------------|-------|
| 1 | march1 | 0-3.0 | Qi's host on Luvale's highway | CROWD S10-S12 (`T/crowdShotsFilm.js:259-276`): `CS.marching` over `AB.makeUnit` (26 ranks of 4, three templates of the cast's Qi swordsman, the bearers' banners upright as clip 12's), two flank files of riders by `CS.riding` (swords upright, clip 12's `swordUp`); CROWD B1 `turningWide` (`T/crowdShotsFilm.js:328-329`) high over the column from ahead of it, 22 degrees at an even rate. The wheat fields are gone: grass, one strip of wheat at the roadside (x 106..132, z -9..-7) | deep |
| 2 | march2 | 3.0-5.5 | the column passes | CAMERA travel (`cineShots.js` `travelCam`) beside the near file's first rider, low, the column overtaking the lens; the roadside strip a soft foreground | 3 (riders) |
| 3a | palace | 5.5-8.1 | the palace (caption) | CAMERA_SHOTS' establishing a place (`film/guides/CAMERA_SHOTS.md:172`): a crane up from the road outside the east wall and in, the gate shut under its towers, Luvale's few on the wall-walk, the war hall's stone over the wall | deep |
| 3 | host | 8.1-9.6 | inside: the window (caption still on) | the user's window (fix 1's place, kept): the long lens from the war hall's south-east window down the road, the column's dust on the horizon; B1's even pan | deep |
| 4 | buckle | 9.6-12.2 | Lucian buckles (caption) | as the round below (`framedShot` follow, gBuckle) | 1 |
| 5 | step | 12.2-14.8 | Corin blocks the doorway (caption) | as the round below | 4 |
| 6 | wall | 14.8-18.0 | `co-ask`: the host against Luvale's few | Luvale's few (five of the city crowd's soldier templates) on the wall-walk south of the gate, the lens over their shoulders, the column and its dust down the road between them; B1's even pan | deep |
| 7 | ca1 | 18.0-20.4 | `co-ask` | as the round below | 1 |
| 8 | ca2 | 20.4-23.7 | `co-ask` | as the round below | 2 |
| 9 | store1 | 23.7-26.9 | `lu-answer1`: the loaf to a captain | ARM_ACTING G4 (`T/armActingMoves.js:116-119`): `G.pickUp` the game's bread item from the storehouse table, `G.give` to the first captain, `G.take`; he bows (BODY keys: trunk and head down, held, up); the item stood as `T/armActingMoves.js:270` `standItem`. Lens across the table from the west, the two in profile | 2 |
| 10 | store2 | 26.9-30.2 | `lu-answer1`: the silk to a second | G4 again with a folded bolt of red silk (I11-7); from the side, square to the line between the two (the lead's note, as G4's give lens): the bolt passes between the hands in profile, then his bow | 2 |
| 11 | people | 30.2-33.1 | `co-shake1`: the people, empty-handed | CROWD A3 (`T/crowdShotsFilm.js:186-193, 321-324`): three citizens in the cast, sharp, faces `doubt` (FACIAL faceScript), 44 instanced villagers a soft band behind them, looking toward the palace | 3 |
| 12 | s1 | 33.1-36.2 | Corin shakes his head | as the round below | 1 |
| 13 | temple | 36.2-40.6 | `lu-answer2`: one plain offering | ARM_ACTING G4 `G.putDown` (`T/armActingMoves.js:119`) of the game's wheat item on the quartz altar, G11 `G.pray` (`T/armActingMoves.js:186-189`, hold 30, bow .34) | 1 |
| 14 | l2 | 40.6-44.8 | "I keep strict faith" (the vow) | the user's fix 4, kept | 1 |
| 15 | s2 | 44.8-48.9 | Corin shakes his head | the user's fix 2, kept | 1 |
| 16 | judge1 | 48.9-52.4 | `lu-answer3`: the farmers' dispute heard | two citizens before Lucian in the war hall argue in turn (faceScript lines with `est` mouths, `fury`; gazes at each other), Lucian leans in to each (BODY keys, his look on the speaker); the lens behind the two, between them | 3 |
| 17 | judge2 | 52.4-58.0 | `lu-answer3`: the ruling | ARM_ACTING G2 `G.point` (`T/armActingMoves.js:100-101`) at the one in the right (his face to `joy`); the other bows and accepts (BODY keys) | 3 |
| 18 | n1 | 58.0-60.5 | `co-nod` | as the round below | 1 |
| 19 | g1 | 60.5-66.1 | the citizens before the Duke's horse; the bar | B1 `turningWide` (as the round below), Lucian's chestnut horse (the horse kit's `standState`, as clips 12-15) standing behind the crowd | deep |
| 20 | n2 | 66.1-68.6 | the grip | as the round below | 1 |
| 21 | g2 | 68.6-72.6 | the cheer | the user's fix 5, kept (A3, `G.cheer`, the sparkles) | 3 |

Replaced: fix 1 (the host as a far line through the window) by the march (the window keeps the dust); fix 3 (`t3`, no jamb) by `judge2`. Dropped: `l1` (now the storehouse), `cr1`, `t1`, `cr2`, `l3`, `n3`. Lucian keeps his cast look, breastplate on, in every scene (the builder's call).

## Round skills-fix (group B, 2026-12-14): every lens and the gate's cheer from their skill scenes (the user's B-21; `EP/build-critic/skills-audit/group-B/AUDIT.md`, clip 11)

`T/` = `src/cinema/skillTests/`. Sharp: how many faces the lens holds sharp (1 = the look rig on its subject's eyes; 2 = `twoSharp`; 3-5 = `fewSharp`; deep = f/8 `deepLens`). Every hold is pushed (`pushIn`: 8 % a second on a close-up, 2-6 % on a wider shot); every lens is `frameFor` / `framedShot` solved on the figures as they stand at the beat (as clips 12 and 16, `clip16.js:482-498`). Times unchanged (68.4 s); no sound cue moved. The user's five fixes of 2026-12-10 stay: the host on the horizon 118 m beyond the window; `s2` over Lucian's shoulder; `t3` with no jamb; `l2` the vow; the citizens' faces and raised arms at the gate. Lucian's hand on his heart is gone (the lead's call: the story names none, B-34).

| # | Shot | Film s | Beat | Skill scene (file:line) and what was done | Sharp |
|---|------|--------|------|--------------------------------------------|-------|
| 1 | `host` | 0-3.6 | Qi's host on the horizon | the user's picture on a lens that never stops (CROWD B1's even rate, `cineCrowdShots.js:187`): a pan 10 m along the line, widening .6 degrees | deep |
| 2 | `buckle` | 3.6-6.2 | Lucian buckles on his breastplate | `framedShot` before him as he walks | 1 |
| 3 | `step` | 6.2-8.8 | Corin steps out and blocks the door | from inside the hall, north-west of the door, high; `fewSharp` on Corin, Lucian and two of the five | 4 |
| 4 | `ca1` | 8.8-12.2 | `co-ask` | close-up | 1 |
| 5 | `ca2` | 12.2-17.1 | | the side two-shot from the west, `twoSharp` | 2 |
| 6 | `l1` | 17.1-20.9 | `lu-answer1` | close-up; no hand on the heart | 1 |
| 7 | `cr1` | 20.9-24.1 | the crowd answers | the three, `fewSharp` | 3 |
| 8 | `s1` | 24.1-27.3 | `co-shake1` | close-up | 1 |
| 9 | `t1` | 27.3-30.5 | | the side two-shot from the east, `twoSharp` | 2 |
| 10 | `l2` | 30.5-34.9 | the vow | the user's lens, pushed; the rig on his face | 1 |
| 11 | `cr2` | 34.9-38.3 | | the two, `fewSharp` | 2 |
| 12 | `s2` | 38.3-42.3 | `co-shake2` | the user's lens over Lucian's shoulder, pushed | 1 |
| 13 | `l3` | 42.3-45.9 | `lu-answer3` | close-up | 1 |
| 14 | `t3` | 45.9-51.2 | | the user's lens, pushed | 1 |
| 15 | `n1` | 51.2-54.8 | Corin's eyes light up | close-up | 1 |
| 16 | `n2` | 54.8-57.8 | `co-nod`, the grip | FACIAL S3 (`T/facialActingFilm.js:283`): his face from his front-right as he says it, the hand at the hilt in it | 1 |
| 17 | `n3` | 57.8-60.8 | | the two from the west, `twoSharp` | 2 |
| 18 | `g1` | 60.8-64.0 | the bar lifts, the gate opens | CROWD B1 `turningWide` (`T/crowdShotsFilm.js:328-329`): over the citizens' backs, 18 degrees round the gate, deep | deep |
| 19 | `g2` | 64.0-68.4 | the citizens cheer | CROWD A3 (`T/crowdShotsFilm.js:186-193, 323-324`): three citizens before the crowd as full figures, each cheering on his own beat (ARM_ACTING G21 `G.cheer`, `T/armActingMoves.js:191`), from the knee, a small arc and push; `fewSharp` on the three, the crowd 1.2 m behind them soft, its raised arms and sparkles as the user had them | 3 |

## Round 06 (2026-12-15, the lead's parity round): every shot's honest mark

The user praised this clip's cutaways and captions; every shot, line time and caption stays. Pictures changed: only the close-up lens of `ca1`, `s1`, `n1` (FACIAL S3c's fov 27 at the eyes, was 30) and the two-shot `ca2` (FACIAL S6's pair lens, fov 30 at the eyes' height, was 34 at the chest): the same people from the same sides, a little longer. The shots that were `invented` are marked for what they are.

| # | Shot | Film s | Beat | Mark | Share |
|---|------|--------|------|------|-------|
| 1 | `march` | 0-5.5 | Qi's column; the three at its head; the call | copy of CROWD_SHOTS S10 `marchCrane` (the column, the three, their faces, the flight and `craneInto`) | copy + crowd |
| 2 | `palace` | 5.5-8.1 | the palace (caption) | invented: an establishing flight over Luvale's palace and gate (no test scene is a palace; the lens eases as CAMERA_SHOTS S3's crane) | invented |
| 3 | `host` | 8.1-9.6 | the window, the dust | invented: the user's window onto the column's dust (a long lens, fov 13) | invented |
| 4 | `buckle` | 9.6-12.2 | Lucian (caption) | lens of CAMERA_SHOTS S1 `watch` (`framedShot` keys on him) | lens |
| 5 | `step` | 12.2-14.8 | Corin (caption) | lens of CAMERA_SHOTS S1 `watch` (over the walkers' heads, `fewSharp` on four) | lens |
| 6 | `wall` | 14.8-18.0 | `co-ask`: Qi's many, Luvale's few | copy of ARM_ACTING G5 `shade` (the watchman); crowd | copy + crowd |
| 7 | `ca1` | 18.0-20.4 | `co-ask` | copy of FACIAL_ACTING S3c (close-up, fov 27) | copy |
| 8 | `ca2` | 20.4-23.7 | `co-ask` | copy of FACIAL_ACTING S6 (the pair lens: two-shot at the eyes' height, fov 30) | copy |
| 9 | `store1` | 23.7-26.9 | `lu-answer1`: the loaf | copy of ARM_ACTING G7 (G6-G7: reach, pick up, hand over) | copy |
| 10 | `store2` | 26.9-30.2 | `lu-answer1`: the silk | copy of ARM_ACTING G7 | copy |
| 11 | `people` | 30.2-33.1 | `co-shake1` | copy of CROWD_SHOTS A3; crowd | copy + crowd |
| 12 | `s1` | 33.1-36.2 | Corin shakes his head | copy of FACIAL_ACTING S3c (fov 27) | copy |
| 13 | `temple` | 36.2-40.6 | `lu-answer2` | copy of ARM_ACTING G19 (prayer, and G4's put-down) | copy |
| 14 | `l2` | 40.6-44.8 | the vow | lens of FACIAL_ACTING S3a (the user's fix 4: from the doorway past Corin's shoulder, Lucian's face and his raised hand) | lens |
| 15 | `s2` | 44.8-48.9 | Corin shakes his head | lens of FACIAL_ACTING S3a (the user's fix 2: over Lucian's shoulder, Corin's face whole) | lens |
| 16 | `judge1` | 48.9-52.4 | the farmers' quarrel | copy of ARM_ACTING G4 (the points, straight arm and bent) | copy |
| 17 | `judge2` | 52.4-58.0 | the ruling | copy of ARM_ACTING G3 | copy |
| 18 | `n1` | 58.0-60.5 | `co-nod` | copy of FACIAL_ACTING S3c (fov 27) | copy |
| 19 | `g1` | 60.5-66.1 | the citizens before his horse | copy of CROWD_SHOTS B1 `turningWide`; crowd | copy + crowd |
| 20 | `n2` | 66.1-68.6 | the grip | copy of FACIAL_ACTING S3a | copy |
| 21 | `g2` | 68.6-72.6 | the cheer | copy of CROWD_SHOTS A3 and ARM_ACTING G21; crowd | copy + crowd |
