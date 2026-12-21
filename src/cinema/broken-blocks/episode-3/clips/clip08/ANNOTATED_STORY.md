# Clip 8 · row 7, I.5 The Fifteen-Mile Border Gift · plan (speed process, 2026-12-15)

Numbering: PLAN row 7 = clip 8. About 56 s timed (the PLAN's 55 s): no split. The menu pass (PLAN row 7's skills column). The flashes' old numbers (clip 4b, clip 6) are now clip 3 (Haldor before Qi's host at dawn), clip 5 (the charge) and clip 7 (the axe on the buckle); each flash is staged from that clip's own kit calls on this page's snow. *(Re-pointed 2026-12-18 to the new battle of Yan: the places, lenses and marks are in `clips/yanBattle/flashes.js`.)*

| Time | We see and hear | Skill scene (a copy of its test scene, used as the test uses it) |
| --- | --- | --- |
| 0-6.6 `crane` | the column from high on the march, the lens comes down to Haldor riding, Aaron walking at his stirrup | **HERO** CROWD S10-S12 `marchCrane` (`Camera.flight` high, `Camera.craneInto` to a close lens on the lead rider) |
| 6.6-11.2 `off` | the horse is stopped; Haldor swings his leg over and drops to the snow beside Aaron, on bare snow (B-15, 2026-12-19: the drift he mounts from is 2.8 m ahead now, at the stirrup of where the horse stands for the mount) | HORSE S13 `off` (`R.getOff`, calm, on the stopped path) |
| 11.2-16.2 `point` | he grins and points at the stone on a bent arm, the line from 11.7; over his shoulder, the arm leading the eye; `ha-valley-mi` (B-15: "fifteen miles") | ARM G4 the bent-arm point (`G.point`, `extend: .7`) |
| 16.2-19.8 `listen` | Aaron's face, taking it in | FACE S3a-S3e (`faceScript`: surprise, a close lens) |
| 19.8-23.7 `smile` | Haldor's face for "Every pace you crossed is Yan's now!" | FACE S3 the smile close-up |
| 23.7-25.5 `kneelA` | Aaron drops to one knee in the snow as `ep3-aaron-awe` begins (24.0) | the kneel (`A.POSES.kneelBeside`, blended in over 0.9 s) |
| 25.5-25.8 / 26.5-26.8 / 27.4-27.7 | **FLASH x3**, 9 frames each, under "through fire and snow": Haldor mounted before Qi's host on the snow at Yan's south gate at dawn, the banners at his sides, the PING on his buckle; Qi's riders galloping at the lens; the Chief's axe on Haldor's gold buckle with its sparks | camera-shots S12 (the flash); clip 3's `heroLow` and `E.PING`, clip 5's `hammerCharge` (`R.ridePath`), clip 7's `clang` at `MARKS.buckle` (`SW.standCut` on the buckle as a board, I-1) |
| 25.8-26.5, 26.8-27.4 `kneelB`, `kneelC` | Aaron in two closer lenses | the kneel |
| 27.7-31.0 `kneelD` | the two of them, the column and the stone behind | the kneel, wide |
| 31.0-35.6 `face` | Aaron's face for the vow, "Yan's banner belongs to Qi!"; behind the lens Haldor's riderless horse walks 2.6 m on (31.4-34.2, B-15), a soft harness sound | FACE S3 |
| 35.6-40.0 `shoulder` | Haldor lays his hand on the kneeling shoulder, pats twice, and Aaron rises | ARM G17 (`G.handOn`) |
| 40.0-45.4 `remount` | Haldor walks to his horse, up onto the snow drift at its stirrup (0.45 m high, 0.8 by 0.6 m: his near foot up onto it, his hips up over it, the far foot after), and climbs up; the column moves off | HORSE S1 `on` (`R.getOn`, calm) |
| 45.4-49.0 `wave` | Aaron by the stone, the big wave from far off, the column going away | ARM G2 (`G.wave`, high, size 1.15) |
| 49.0-51.8 `answer` | Haldor, riding, looks back and lifts his hand, small | ARM G1 (`G.wave`, low, size .55) |
| 51.8-54.3 `cheerA` | the riders cheer, one after another | BODY S3 the column's cheer (`G.cheer`, the riders .21 s apart: no two together) |
| 54.3-56.4 `cheerB` | Aaron and the two Yan soldiers cheer at the stone | BODY S3 (`G.cheer`) |

LOOK N1: a plain clear day on the snow (sun in the south-west, high). The stone is built on this page from the game's blocks (three courses, a cap, moss, snow).
Voices: `ha-valley-mi` (Haldor, young, 11.68 s; B-15, 2026-12-19: "fifteen miles", re-voiced in the same voice from `ha-valley`) and `ep3-aaron-awe` (Aaron, 11.28 s), new takes, `E3/clips/voices.js`.
Left out of this draft (open): a cheer take (none in the library); the three flashes are staged poses, not footage of the earlier clips; they stand on Yan's stored land before the gate (north of z -17), so the snow beyond is the game's own slopes, not the battle's flat field.


## Skill pass (D, 2026-12-15): the shot table as built, with the mark of every shot

Every shot of `timeline.js` (SKILL_CALLS rule 0); the plan's table above is the older round.

| Shot | Film s | Mark |
| --- | --- | --- |
| `crane` | 0.0-6.6 | copy of CROWD_SHOTS S11 `marchCrane` (the column from high, the crane down to a close lens on the lead rider: `Camera.flight`, `Camera.craneInto`) |
| `off` | 6.6-11.2 | copy of HORSE_RIDING S13 `off` (`R.getOff`, calm, on the stopped path) |
| `point` | 11.2-16.2 | copy of ARM_ACTING G4 (a point on a bent arm at a near thing: `G.point`, `extend: .7`) |
| `listen` | 16.2-19.8 | copy of FACIAL_ACTING S3b (the listener held in close-up while the other speaks; `faceScript`) |
| `smile` | 19.8-23.7 | copy of FACIAL_ACTING S3d (the smile cut-in, close) |
| `kneelA` | 23.7-25.5 | lens of CAMERA_SHOTS S1 `watch` (the profile two-shot of Aaron kneeling beside Haldor, a slow push: a fixed lens, because `framedShot` `twoShot` turned the kneeler's back to the lens; no test scene stages a kneel beside a stander; was: invented) |
| `flashA` | 25.5-25.8 | copy of CAMERA_SHOTS S12 `flashA` (a 9-frame flash; re-pointed 2026-12-18: the new clip 3's `heroLow` and its PING, `E.PING`: Haldor mounted before Qi's centre on the snow before Yan's south gate, the azure and crimson banners at his sides, three of Qi's foot with their boards before him, the lens low in front looking up; `yanBattle/flashes.js` QI_DAWN) |
| `kneelB` | 25.8-26.5 | copy of CAMERA_SHOTS S12 `flashC` (the close-up between flashes: `framedShot` closeUp size 2.1 from the chest, frontLeft, 6 degrees, a push; Aaron's face, kneeling; was: lens only) |
| `flashB` | 26.5-26.8 | copy of CAMERA_SHOTS S12 `flashB` (a 9-frame flash by the pocket kit, the call of the new clip 5's `hammerCharge`, as clip 23's flashQ is the call of clip 3's; re-pointed 2026-12-18; was: lens only) |
| `kneelC` | 26.8-27.4 | copy of CAMERA_SHOTS S12 `flashD` (the next close-up: size 1.4 from the chest, frontRight, -7 degrees, a push; was: lens only) |
| `flashC` | 27.4-27.7 | copy of CAMERA_SHOTS S12 `flashC` (a 9-frame flash by the pocket kit, the call of the new clip 7's `clang` at `MARKS.buckle`; re-pointed 2026-12-18; was: lens only) |
| `kneelD` | 27.7-31.0 | lens of CAMERA_SHOTS S1 `watch` again (wider, from the other side: Aaron kneeling beside Haldor, the column and stone behind; was: invented) |
| `face` | 31.0-35.6 | copy of FACIAL_ACTING S3c (the firm reply in close-up: Aaron's vow) |
| `shoulder` | 35.6-40.0 | copy of ARM_ACTING G17 (a hand laid on a man's shoulder, two pats, the hand staying as he rises: `G.handOn`) |
| `remount` | 40.0-45.4 | copy of HORSE_RIDING S1 `on` (`R.getOn`, calm: foot in the stirrup, the spring, the leg over) |
| `wave` | 45.4-49.0 | copy of ARM_ACTING G2 (a big wave from far off: `G.wave`, high) |
| `answer` | 49.0-51.8 | copy of ARM_ACTING G1 (a wave beside the head and a small answer: `G.wave`, low) |
| `cheerA` | 51.8-54.3 | copy of ARM_ACTING G21 (the raised fists, no two together: `G.cheer`, the riders .21 s apart) |
| `cheerB` | 54.3-56.4 | copy of ARM_ACTING G21 (as `cheerA`: Aaron and the two Yan soldiers) |

OPPS answers (skill pass D, `build-critic/scene-max/OPPS-clip08.md`). OPPS row 1: not made (other: `placePocket` is a rebuild of the page's world and its three stagings, left for a later pass). OPPS row 2: not made (other: no test scene has a man kneel of his own will; marked invented). OPPS row 5: not made (story: no drums in the leave-taking).

**Skill pass B-14 (builder H, 2026-12-19):** the kneel is staged as FACIAL_ACTING S1 stages Bram kneeling over Wren (its low two-shot, `s1Lens`), the two close-ups between the flashes are CAMERA S12's close-up sizes (`framedShot`), and the two battle flashes are marked as the copies of S12 they are (their calls are the new clips 5 and 7's). Story, lines, length and seams as before. Skill-share 13/19 -> 19/19.
