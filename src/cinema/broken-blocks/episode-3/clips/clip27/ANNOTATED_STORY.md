# Clip 27 · row 23, V.2a Galen's Deathbed · plan (speed process, 2026-12-15)

Numbering: PLAN row 23 = clip 27. About 57 s timed (the PLAN's 55 s): no split. The sickroom is `clip26/sickroom.js` (imported unchanged; the game's red bed and the room's lights, INVENTIONS I-18) in clip 26's world (`clip26/sets.js`, the `also` hook), with Stonehill raised in it (`pockets.js` `raiseStonehill`, builder A's) for the roof flashes. Four lines (`ep3-who` 13.78 s, `ep3-warn-yo` 15.26 s, `ep3-who2` 7.87 s, `ep3-warn-sl` 9.74 s), each with a 9-frame FLASH by the pocket adapter (`places.js` rows `houses`, `palaceDay`, `palaceNight`, `doorway`; `flashPockets`).

**The menu pass** (PLAN row 23's skills column, and the sheets opened for `scene-max/OPPS-clip27.md`):

| Scene | The beat it fits | Used (the skill scene, as the test calls it, or why not) |
| --- | --- | --- |
| BODY_ACTING `kneelBeside` (POSES) | Haldor kneels at the bed | copy of the kneel pose (`A.posesFor(haldor).kneelBeside`, blended in over 1.6 s) |
| ARM_ACTING G17-G18 | his hand on Galen's shoulder | copy of ARM_ACTING G17 (`G.handOn` onto Galen's shoulder, held to the end) |
| FACIAL_ACTING S9 | the old regent and the lord | copy of FACIAL_ACTING S9 (`faceScript`: Galen weary, Haldor stern then pleading) |
| FACIAL_ACTING S3a-S3e | the exchange: a speaks, b listens, is sure, the two | copy of FACIAL_ACTING S3 (a over-the-shoulder speaking shot, the listener's doubt, the speaker sure, the two) |
| CAMERA_SHOTS S12 (the flash) | one under each of the four lines | copy of CAMERA_SHOTS S12, 9 frames each, by the pocket adapter |
| ARM_ACTING G6 | a roof block lifted out (Yorick) | copy of ARM_ACTING G6 (`G.pickUp`: reach, grab, carry); I-5 run backwards (a block leaving the roof) |
| ARM_ACTING G16 | the family under the open rafters, against the rain | copy of ARM_ACTING G16 (`G.cower`, three figures) |
| BODY_ACTING S1 | Slythe at the palace door, day and night | copy of BODY_ACTING S1 (the living idle, two lights) |
| ARM_ACTING G7 | the brick set into the doorway (clip 1's) | copy of ARM_ACTING G7 (`G.putDown` with both arms, on one knee: clip 1's own call) |
| CINEMATIC_LOOK N6 | a room by a window, rain | copy of CINEMATIC_LOOK N6 (dim dusk by the window, the lantern) |
| ARM_ACTING G19 (the prayer) | Haldor bows his head over the bed | none: clip 28 (V.2b) |
| CROWD_SHOTS | a hall of people | none: two in a room |

| Time | We see and hear | Mark (a copy of its test scene, used as the test uses it) |
| --- | --- | --- |
| 0-4.2 `wide` | the sickroom from the door corner: the window with rain, the lantern, the bed; Haldor goes down on a knee, his hand lands on Galen's shoulder | copy of CINEMATIC_LOOK N6 (a room by a window, rain); copy of ARM_ACTING G17 (`handOn`) |
| 4.2-7.8 `lord1` | Haldor, `ep3-who` from 4.2: "Don't leave me now, Prime Minister Galen..." | copy of FACIAL_ACTING S9 (the lord, the old man's head soft in front) |
| 7.8-11.2 `galenL` | Galen listens: "If you go, who can run Qi?" | copy of FACIAL_ACTING S3b (he listens) |
| 11.2-15.3 `lord2` | Haldor: "What about Yorick? He's so devoted..." | copy of FACIAL_ACTING S9 |
| 15.3-15.6 `flashY` | **FLASH** 9 frames: Yorick on the roof of his own house lifting a block out of it, as "he tore down his own family's roof" | copy of ARM_ACTING G6 (`pickUp`) and CAMERA_SHOTS S12; I-5 run backwards |
| 15.6-18.4 `lord3` | "...for firewood just to keep my midnight soup warm!" | copy of FACIAL_ACTING S3a (he speaks) |
| 18.4-23.1 `galen1` | Galen, `ep3-warn-yo` from 18.4: "No. A man who leaves his own family out in the rain..." | copy of FACIAL_ACTING S9 (the old regent) |
| 23.1-23.4 `flashF` | **FLASH** 9 frames: the family under the open rafters, rain falling in, arms over their heads | copy of ARM_ACTING G16 (`cower`) and CAMERA_SHOTS S12 |
| 23.4-27.8 `galen2` | "...for a bowl of soup... will leave you out in the cold" | copy of FACIAL_ACTING S3c (she is sure) |
| 27.8-31.0 `hal2` | Haldor listens, doubt | copy of FACIAL_ACTING S3b |
| 31.0-34.1 `galen3` | "...the second your pot runs dry." | copy of FACIAL_ACTING S3c |
| 34.1-37.8 `lord4` | Haldor, `ep3-who2` from 34.1: "Then Slythe!" | copy of FACIAL_ACTING S3a |
| 37.8-40.9 `exch2` | "He sacrificed his own body just to serve inside my palace" over the bed | copy of FACIAL_ACTING S3e (the two of them) |
| 40.9-41.2 `flashS1` `flashS2` | **FLASH** 5 + 4 frames: Slythe at the palace door by day, then the same door by night | copy of BODY_ACTING S1 (idle) and CAMERA_SHOTS S12 |
| 41.2-42.4 `lord5` | "...day and night!" | copy of FACIAL_ACTING S3a |
| 42.4-45.3 `galen4` | Galen, `ep3-warn-sl` from 42.4: "A man who shows zero mercy to himself..." | copy of FACIAL_ACTING S3c |
| 45.3-45.6 `flashB` | **FLASH** 9 frames: Slythe on one knee sets a brick into the doorway, two bricks already in the row | copy of ARM_ACTING G7 (`putDown`, both arms) and CAMERA_SHOTS S12; clip 1's own call |
| 45.6-48.6 `galen5` | "...will show zero mercy to you." | copy of FACIAL_ACTING S3c |
| 48.6-52.5 `hal3` | Haldor, tears coming | copy of FACIAL_ACTING S9 |
| 52.5-57.0 `end` | the room holds still: Haldor kneeling, his hand on Galen's shoulder, rain on the window | copy of ARM_ACTING G18 (the hand held on the shoulder) and FACIAL_ACTING S3e |

Captions: each line by its phrases, bilingual (`LINES` parts in `clip27/timeline.js`).
