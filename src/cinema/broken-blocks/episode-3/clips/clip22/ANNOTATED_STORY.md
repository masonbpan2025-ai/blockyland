# Clip 22 · row 18, IV.1a Suncrown Bluff, The Grand Assembly (R42) · plan (speed process, 2026-12-15)

PLAN row 18 = clip 22. 60 s, no split. Suncrown Bluff is built once in `clip22/sets.js` (`makeSets()`, importable: clips 23-25 play there too), >1.5 km from every other place. Six realms (NOTES B-03). At most five in focus; the guards are twelve, not thousands (draft). Lords and guards are the cast page's as they are.

| Skill (PLAN row 18) | Scene used | Where (clip time) |
| --- | --- | --- |
| LOOK golden afternoon, SET pillars and banners | eight pillar banners (4 swinging strips each, `bannersAt`), two standards, fires as the lights | 0-3.0 `banners` |
| **HERO** HORSE S13 `off`, `offClose` (HORSE:~480) | four lords' horses halt abreast at the foot; `R.getOff` George first (5.2), Lucian, Corin, Aaron; the Duke, Sorin and Tusker stand at the foot | 3.0-9.5 `foot`, `offClose` |
| CROWD S10-S12 `marchCrane` | the column climbs the steps (walked, `runStyle`, Tusker's axe upright); `craneInto(flight, close)` from high | 9.5-16.5 `climb` |
| CROWD S1 `standArc` | twelve guards in an arc on the middle terrace facing in, the lens turning past them | 16.5-19.5 `ring` |
| FACE S5 court of eight | the lords in a line at the top, every face its own, the lens along the line | 19.5-23.0 `line` |
| FACE S6 | Haldor, Galen, Bors on the altar | 23.0-25.5 `altar` |
| SOUND fanfare | `sfx-e3-fanfare` | 25.5-28.0 `fanfare` |
| I-10 (walked, both hands on the tray) | the Envoy climbs with the tray | 28.0-33.5 `envoy` |
| FACE S6, `ep3-ku-aaron` | Aaron leans toward Lucian; Corin and the Duke behind | 33.5-42.0 `aaronA`, 42.3-46.0 `aaronB` |
| camera-shots S12 flash (clip 2's own calls) | the gate bursting, re-staged in Yan's place of this world | 42.0 `flashG` |
| camera-shots S12 x4 flashes | Kestrel (stand-in: Corin's blade behind Haldor), Haldor before Qi's host at dawn (the new clip 3's `heroLow` and PING, as clip 8's flashA; re-pointed 2026-12-18), the houses rising (STAND-IN, clip 12 not built: OPEN), Chu rowing away (STAND-IN, clip 16 not built: OPEN) | 47.4, 48.2, 50.4, 52.5 |

Draft deviations: the flashes of Kestrel, the houses and Chu are stand-ins; twelve guards.

## Shot table with the mark (NOTES B-06; SKILL_CALLS rule 0, 2026-12-15)

| Shot | Time | We see | Mark |
| --- | --- | --- | --- |
| `banners` | 0-3.0 | a pillar, its banner snapping in the river wind, fire on top; caption **Suncrown Bluff** | lens of CAMERA_SHOTS S4 `hero` (a low push-in on one tall thing); no test film has a banner or a pillar to copy (the banners are I-17), so this one stays the lens only |
| `foot` | 3.0-7.0 | the four lords' horses halt abreast at the foot, three sizes of horse | copy of HORSE_RIDING S3 `sizes` |
| `offClose` | 7.0-9.5 | the lords swing down, George first, Lucian, Corin, Aaron | copy of HORSE_RIDING S13 `offClose` |
| `climb` | 9.5-16.5 | the column up the steps, from high, craning down to the walkers | copy of CROWD_SHOTS S11 `marchCrane` |
| `ring` | 16.5-19.5 | the guards' arc, the lens turning with it | copy of CROWD_SHOTS S1 `standArc` |
| `line` | 19.5-23.0 | the lords stand in a line, every face its own | copy of FACIAL_ACTING S5 |
| `altar` | 23.0-25.5 | Haldor, Galen and Bors on the altar | copy of FACIAL_ACTING S6 |
| `fanfare` | 25.5-28.0 | the pillars wide, the horns heard | copy of CAMERA_SHOTS S3 `crowd` (from above the heads, a crane of .45 m/s that keeps looking at the same place; was: invented, a wide of the set) |
| `envoy` | 28.0-33.5 | the Envoy climbs the steps with the tray | copy of CAMERA_SHOTS S7 `travel` (`travelCam` beside the walker, level, gaining a little, riding the steps' height with him; I-10's walk is kept; was: invented) |
| `aaronA` | 33.5-42.0 | Aaron leans to Lucian, the court behind | copy of FACIAL_ACTING S3 `S3a` |
| `flashG` | 42.0-42.3 | the gate bursting (clip 2's own calls), by clip 2's own lamps (`clip02/lamps.js`, 2026-12-24) | copy of CAMERA_SHOTS S12 (9-frame flash) |
| `aaronB` | 42.3-46.0 | Aaron's face, "a fairy tale" | copy of FACIAL_ACTING S3 `S3c` |
| `luc0` | 46.0-47.4 | Lucian answers (two-shot with Aaron) | copy of FACIAL_ACTING S3 `S3c` (Lucian's firm answer: over Aaron's shoulder, 28 degrees off, 2.74 m, fov 27, roll, the push; `skillLens.js`) |
| `flashK` | 47.4-47.7 | Kestrel's altar, Corin's blade behind Haldor | copy of CAMERA_SHOTS S12 |
| `luc1` | 47.7-48.2 | Lucian's face | copy of FACIAL_ACTING S3 `S3d` (the cut-in of a smile: 38 degrees the other way, roll the other way) |
| `flashQ` | 48.2-48.5 | Haldor mounted before Qi's host on the snow at Yan's south gate at dawn, the banners at his sides, three of Qi's foot before him, the PING on his buckle (the new clip 3's `heroLow` and `E.PING`, `yanBattle/flashes.js` QI_DAWN; re-pointed 2026-12-18) | copy of CAMERA_SHOTS S12 |
| `luc2` | 48.5-50.4 | Lucian and the altar behind | copy of FACIAL_ACTING S6 (`pairCam`: Lucian and Aaron side by side at the eyes, fov 30, the push; the altar behind them) |
| `flashH` | 50.4-50.7 | the houses rising (stand-in until clip 12) | copy of CAMERA_SHOTS S12 |
| `luc3` | 50.7-52.5 | Lucian's face | copy of FACIAL_ACTING S3 `S3d` (the smile again, a little more push) |
| `flashC` | 52.5-52.8 | Chu's boats rowing away across the Heron: clip 20's `row` (clip 13's boats, lanterns, a Chu man in the lead boat; the Heron built into this world) | copy of CAMERA_SHOTS S12 on clip 20's `row` lens (2026-12-20) |
| `luc4` | 52.8-56.0 | Lucian's face, the Duke behind | copy of FACIAL_ACTING S3 `S3e` (`III: the two of them`: the cheated two-shot, 3.2 m off at the chest, fov 30, a push of .35 m; Lucian and Aaron; the Duke is off the picture) |
| `lucEnd` | 56.0-60 | the whole court, the guards' ring beyond | copy of CAMERA_SHOTS S3 `crowd` (the whole court from above, the crane that keeps looking at the same faces; was: invented + crowd) |

**Sweep B-15/B-16/B-18 (builder F, 2026-12-20):** three short lines added where the lords face each other with no word said (B-16): `ep3-ku-lucian-a` 7.3-11.65 (`offClose`/`climb`, Lucian to Corin: "Steady, Corin. Today we climb with open hands."), `ep3-ku-corin` 11.9-16.9 (`climb`, Corin's dry answer: "My hands are open, my lord. It is my knees that argue."), `ep3-ku-tusker-b` 19.9-23.8 (`line`, Tusker aside: "No swords at the gate? Then who is guarding the roast?"); the voices are the episode's (Algieba, Orus, Zubenelgenubi) from `../voices.js`. The lords now react to the horns in `fanfare` (B-18): Lucian and George bow, Corin, Aaron and Tusker turn their heads (Tusker away, chin up), the Duke whispers to Sorin who glances back (FACIAL_ACTING's head turn, BODY_ACTING's lean for the bow, no arms). The Envoy's feet stand on the real treads under him, looking .4 m ahead (B-15, `envY`). The scroll stays as held.

Parity (after the build): see `build-critic/clip22/parity/PARITY.md`. The OPPS list: `build-critic/scene-max/OPPS-clip22.md`.

**Skill pass B-14 (builder H, 2026-12-19):** the lens-only, invented and crowd shots above are the tests' copies now, by `../skillLens.js` (the tests' own numbers in the figures' frame); `banners` stays the lens only, for the reason in its row. The story, the lines, the length and the seams are as before. Skill-share 13/22 -> 21/22.
