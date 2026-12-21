# Clip 28 · row 24, V.2b Galen's Deathbed (the third warning, the vow) · plan (speed process, 2026-12-17)

Numbering: PLAN row 24 = clip 28. About 54.5 s timed (the PLAN's 55 s): no split. The sickroom is `clip26/sickroom.js` (clip 27's staging: `clip27/sets.js`: the world with Stonehill raised for the parents' flash). Three lines: `ep3-who3` (7.60 s), `ep3-warn-ka` (14.23 s), `ep3-promise` (7.68 s) over the rain on the shutters; `ep3-promise-sfx` is `sfx-e3-emerald` (the click, then the hush, the rain bed running under it: the 3 s rule). Two flashes through builder A's pocket adapter (`places.js` rows `parentsGate` (Stonehill's meadow) and `goldportGate` (Goldport's front gate); the gate's staging is `clip28/gateOut.js`, which clip 29 imports).

**The menu pass** (PLAN row 24's skills column and the sheets opened for `scene-max/OPPS-clip28.md`):

| Scene | The beat it fits | Used (the skill scene, as the test calls it, or why not) |
| --- | --- | --- |
| BODY_ACTING `kneelBeside` (POSES) | Haldor kneels at the bed (clip 27's) | copy of the kneel pose (`A.posesFor(haldor).kneelBeside`, head up to Galen's face) |
| ARM_ACTING G17-G18 | his hand on Galen's shoulder, held | copy of ARM_ACTING G17 (`G.handOn`, held, then lifted off before the prayer) |
| FACIAL_ACTING S3c, S9 | the firm reply; the old regent and the lord | copy of FACIAL_ACTING S3c (the speaker sure) and S9 (`faceScript`) |
| HORSE_RIDING S1 | Kaelen mounts to ride away | copy of HORSE_RIDING S1 `on` (`R.getOn` on a 1.2 horse, the 9 frames hold the spring and the press up over the saddle) |
| ARM_ACTING G2 | his parents' big wave, unanswered | copy of ARM_ACTING G2 (`G.wave`, `high: 1`, two figures) |
| CAMERA_SHOTS S12 | a 9-frame flash under each of two lines | copy of CAMERA_SHOTS S12, 9 frames each, by the pocket adapter |
| CAMERA_SHOTS S14 `last` | Galen's last smile | copy of CAMERA_SHOTS S14 (a slow push in on the face, level) |
| BODY_ACTING `dropPath` + CAMERA S22 slow | the emerald falls | copy of `A.dropPath` (the thing falls from the frame it is let go, lies level) with CAMERA S22 (slow, down with it) |
| ARM_ACTING G19 | Haldor bows his head, his hands together | copy of ARM_ACTING G19 (`G.pray`) |
| CINEMATIC_LOOK N6 | a room by a window, rain | copy of CINEMATIC_LOOK N6 (dim dusk by the window, the lantern) |
| ARM_ACTING G16 | the family under the rafters | none: clip 27's |
| CROWD_SHOTS | a hall of people | none: two in a room; the three and two guards at the gate are a loose line, walked (cineGait) |

| Time | We see and hear | Mark (a copy of its test scene, used as the test uses it) |
| --- | --- | --- |
| 0-1.5 `wide` | the sickroom from the door corner: rain at the window, the lantern, Haldor kneeling, his hand on Galen's shoulder | copy of CINEMATIC_LOOK N6; copy of ARM_ACTING G17 (`handOn`) |
| 1.5-4.8 `lord1` | Haldor, `ep3-who3` from 1.5: "What about Kaelen?!" | copy of FACIAL_ACTING S9 (the lord) |
| 4.8-5.1 `flashK` | **FLASH** 9 frames: Kaelen's foot in the stirrup, his spring and press over the saddle, his old parents at their gate waving big, unanswered | copy of HORSE_RIDING S1 (`getOn`) and ARM_ACTING G2 (`wave`) and CAMERA_SHOTS S12 |
| 5.1-9.5 `lord2` | "He left his own homeland and aging parents for fifteen years just to stand at my side!" | copy of FACIAL_ACTING S9 |
| 9.5-13.5 `galen1` | Galen, `ep3-warn-ka` from 9.5, coughing softly, shaking his head: "A man who forgets his own parents for power..." | copy of FACIAL_ACTING S9 (the old regent) |
| 13.5-18.4 `galen2` | "...will forget you the second you fall." | copy of FACIAL_ACTING S3c |
| 18.4-18.7 `flashG` | **FLASH** 9 frames: the three walked out of Goldport's gate by two guards | lens of CAMERA_SHOTS S12 (a 9-frame flash by the pocket adapter with a fixed lens on the gate: no strike in it, so not S12's copy); the walk: copy of BODY_ACTING S1's step (cineGait `route`, feet planted) |
| 18.7-22.2 `galen3` | "Drive all three out of Goldport, my lord." | copy of FACIAL_ACTING S3c |
| 22.2-24.2 `galen4` | "Promise me." | copy of FACIAL_ACTING S3c |
| 24.2-28.4 `lord3` | Haldor, `ep3-promise`: "I promise, Prime Minister Galen." | copy of FACIAL_ACTING S3c (the firm reply: he is sure) |
| 28.4-31.9 `lord4` | "I swear it. I'll banish all three tonight." his hand tight on the shoulder | copy of FACIAL_ACTING S3c; copy of ARM_ACTING G18 (the hand held) |
| 31.9-36.4 `smile` | Galen's one last, faint, bone-dry smile; his eyes close | copy of CAMERA_SHOTS S14 `last` (the push in on the face) |
| 36.4-41.4 `emerald` | the emerald slips from his fingers and falls to the floor: the click, then the silence | copy of BODY_ACTING `dropPath` with CAMERA_SHOTS S22 (slow) |
| 41.4-47.0 `pray` | Haldor lifts his hand off, bows his head over the bed, his hands together | copy of ARM_ACTING G19 (`pray`) |
| 47.0-54.5 `end` | the room holds still: the rain, the lantern, the two of them | copy of CINEMATIC_LOOK N6; invented: a held wide (the heavy silence of the story's SFX line) |

Captions: each line by its phrases, bilingual (`LINES` parts in `clip28/timeline.js`).

**Skill pass B-14 (builder H, 2026-12-19):** `flashG` is a lens of CAMERA S12 (a 9-frame flash, a fixed lens: no strike, so not S12's copy; the earlier mark was set back, 2026-12-19). No code change. Story, lines, length and seams as before.

**Sweep B-15/B-16 (builder F, 2026-12-20):** `ga-dry-b` (32.8-36.6, voice galenSick: "Forgive an old man for being right.") under the smile shot, so his smile is not silent; `E.CLOSE` is S.smile+4.3 (was +3.4), after the last word. The emerald's fall is on screen (36.4-38.8), as before.
