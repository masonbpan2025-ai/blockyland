# Clip 29 · row 25, VI.1a Without the Ballast Stone · plan (speed process, 2026-12-17)

Numbering: PLAN row 25 = clip 29. About 49 s timed (the PLAN's 50 s): no split. The hall is `clip26/hall.js` (clip 26's Gilded Throne Hall) and the gate `clip28/gateOut.js` (clip 28's staging, `dir: 'out'` and `'in'`): one world (the gate 150 m west of the throne), so no pocket is needed. One line: `ep3-cave` (14.45 s, from 31.7 s; the bowl flung down at 32.0 s with `ep3-cave-sfx`).

**The menu pass** (sheets opened for `scene-max/OPPS-clip29.md`):

| Scene | The beat it fits | Used |
| --- | --- | --- |
| ARM_ACTING G3 | Haldor points the three out | copy of ARM_ACTING G3 (`G.point`, the arm toward the door) |
| BODY_ACTING S1 | the two guards at the gate, idle | copy of BODY_ACTING S1 (idle standing; `A.idle`) |
| CROWD_SHOTS / CAMERA S3 `crowd` | the three walked out between guards | crowd: five on cineGait routes, feet planted (guideline 2) |
| BODY_ACTING S11 | a guard takes Slythe's forearm | copy of BODY_ACTING S11, the grab only (the hand closes and holds; no fight) |
| ARM_ACTING G8-G10 | the soup sipped, spat, the mouth wiped, the bowl put down hard | copy of ARM_ACTING G8 (`G.drink`), G9 (the sip, the spit by the body), G10 (`G.wipe`), `G.pickUp` and `G.putDown` |
| FACIAL_ACTING S3b | the listener held: the minister's blank face | copy of FACIAL_ACTING S3b (the listener, a slow blink) |
| CAMERA_SHOTS S12 | a 9-frame flash under the cave line | copy of CAMERA_SHOTS S12 (9 frames, the gate staged as clip 28's, `dir: 'in'`) |

| Time | We see and hear | Mark |
| --- | --- | --- |
| 0-3.4 `wide` | the hall: Haldor on the throne, the five below the dais | copy of CINEMATIC_LOOK (the hall's `natural` look); invented: a held wide to open on the hall |
| 3.4-6.8 `point` | Haldor points at the door, the three small behind his arm | copy of ARM_ACTING G3 |
| 6.8-10.4 `walk` | the five turn and walk the length of the hall | copy of CAMERA_SHOTS S7 `travel` (`travelCam` beside the five walkers, ahead of the five abreast, going backwards at their pace, all five faces in the frame; was: crowd) |
| 10.4-12.6 `gateIdle` | the gate: the two guards idle, the wind | copy of BODY_ACTING S1 |
| 12.6-16.4 `gate` | the three walked out between guards, Slythe stops in the gate's mouth and looks back | crowd |
| 16.4-19.2 `grab` | a guard takes Slythe by the forearm; he goes | copy of BODY_ACTING S11 (the grab only) |
| 19.2-20.9 `sip` | the bowl lifted and sipped | copy of ARM_ACTING G8 |
| 20.9-22.5 `spit` | spat, the face drawn | copy of ARM_ACTING G9; invented: the spit's drops (seven small boxes) |
| 22.5-25.1 `wipe` | the back of the hand across his mouth | copy of ARM_ACTING G10 |
| 25.1-28.5 `joke` | the buckle joke: Haldor close, smiling | copy of FACIAL_ACTING S4 (a smile, close); lens of FACIAL_ACTING S3b |
| 28.5-31.7 `blank` | the minister alone, his blank face held, no one laughs; dead silence | copy of FACIAL_ACTING S3b |
| 31.7-37.2 `cave1` | `ep3-cave`: "This soup tastes like rainwater!" the bowl flung down | copy of ARM_ACTING G8 (`putDown`) |
| 37.2-43.4 `cave2` | "My slippers are freezing! Nobody laughs at my jokes! Galen was just being a grumpy old man" | copy of FACIAL_ACTING S3 `S3a` (Haldor speaks, over the listener's shoulder: 32 degrees off the line, 2.7 m, fov 27, the push; `skillLens.js`; was: lens of S3b) |
| 43.4-43.7 `flashIn` | **FLASH** 9 frames: the gate, the three walking back in between guards | copy of CAMERA_SHOTS S12 (`dir: 'in'`) |
| 43.7-46.7 `cave3` | "bring Yorick, Slythe, and Kaelen back!" | copy of FACIAL_ACTING S3 `S3c` (the firm reply in close-up: 28 degrees off, fov 27, roll -2.3, the push; was: lens of S3b) |
| 46.7-49.1 `end` | the hall holds: the throne, the minister's face | copy of CAMERA_SHOTS S3 `crowd` (the crane that keeps looking at the same place: the throne, the minister's face; was: invented) |

Captions: the line by its phrases, bilingual (`LINES` parts in `clip29/timeline.js`).

**Skill pass B-14 (builder H, 2026-12-19):** `walk`, `cave2`, `cave3` and `end` are the tests' copies now (CAMERA S3 and S7, FACIAL S3; `../skillLens.js`); `gate` stays the crowd's (the three and the guards walk out between the gate's own lens, clip 28's `gateLens`). Story, lines, length and seams as before. Skill-share 11/16 -> 15/16.

**Sweep B-15/B-16 (builder F, 2026-12-20):** `ha-out-b` (voice haldorGrief, at S.point+.3) as Haldor points, and `sl-linger` (at S.gate+2.6) as the guard's glove closes on Slythe's arm; the `point` lens now stands on the dais corner behind and north of him (wide), so Haldor with his pointing arm, the three and the open far door are all in the frame; the `grab` lens shows Slythe's face and the guard's hand.
