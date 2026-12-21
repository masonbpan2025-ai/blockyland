# Clip 31 · row 27, VI.1c The war room's door · plan (speed process, 2026-12-17)

Numbering: PLAN row 27 = clip 31. About 30.9 s timed (the PLAN's 35 s): no split. The room is `clip26/hall.js` dressed by `clip30/warRoom.js` (clip 30's, imported, the tenth cake set on the tower); the hall's main door, the 7 x 7 m opening in the west wall, is given two big oak leaves (`clip31/sets.js`, the game's oak_door textures, INVENTIONS I-37). The flash is by the pocket adapter (`places.js` row `doorway`, clip 1's corridor, the brick wall of clip 32's last frame). Two lines: `ep3-excess-ha` (14.55 s) and `ep3-bors-door` (3.12 s).

**The menu pass** (sheets opened for `scene-max/OPPS-clip31.md`):

| Scene | The beat it fits | Used |
| --- | --- | --- |
| ARM_ACTING G11 | the palace key tossed, caught in two hands | copy of ARM_ACTING G11 (`G.toss`, `G.flight`, `G.catchIt`; the game's trial key) |
| BODY_ACTING S11 | Slythe's straight arm on Bors's chest, a gentle shove | copy of BODY_ACTING S11's straight arm (`G.point` on the chest, Bors stepping back: `back: true`), gentle: no lunge |
| FACIAL_ACTING S6 | Bors's horror in the doorway | copy of FACIAL_ACTING S6 (surprise, then alarm, then fear) |
| FACIAL_ACTING S2 | Slythe's cold polite smile | copy of FACIAL_ACTING S2 (a smile that goes cold: `smile`, then `contempt`) |
| CAMERA_SHOTS S12 | the 9-frame flash under the door's thud | copy of CAMERA_SHOTS S12, by the pocket adapter |
| CAMERA_SHOTS S1 | the long travelling shots of Slythe's glide | lens of CAMERA_SHOTS S1 (a flight that goes with the walker) |

| Time | We see and hear | Mark |
| --- | --- | --- |
| 0-3.4 `wide` | from the doorway between the two open leaves down the hall to the throne; Haldor laughs, the three at the dais foot, the cakes on the table | copy of CAMERA_SHOTS S3 `crowd` (from the doorway above the heads, a crane of .45 m/s that keeps looking at the same faces down the hall; was: invented) |
| 3.4-6.9 `hal1` | Haldor roars: `ep3-excess-ha` "...That's the respect a Hegemon deserves!" | copy of FACIAL_ACTING S4 `joy` |
| 6.9-9.2 `toss` | "Here--you three take the palace keys": the key tossed, caught | copy of ARM_ACTING G11 |
| 9.2-11.4 `catch` | the two hands on the key, Slythe's cold smile | copy of FACIAL_ACTING S2 |
| 11.4-15.6 `hal2` | "Handle all the boring state business while I enjoy my peace!" | copy of FACIAL_ACTING S4 (`IV: the catalogue`: head-on to Haldor's face, 2.6 m, fov 26, the slow arc and the push; `skillLens.js` `s4Lens`) |
| 15.6-18.6 `glide` | Slythe walks down the hall toward the lens, the key in his hand, the court behind him | copy of CAMERA_SHOTS S8 `inside` (`travelCam` ahead of the walker on the ground, he closes on the lens; the test's 5 degrees of tilt left out: a calm walk) |
| 18.6-21.0 `door0` | Bors in the doorway: surprise, then alarm | copy of FACIAL_ACTING S6 |
| 21.0-23.3 `glide2` | behind Slythe, the door ahead, Bors steps into the hall | copy of CAMERA_SHOTS S7 `travel` (`travelCam` beside the walker, level, gaining a little, turned toward the door where Bors steps in) |
| 23.3-24.9 `shove` | Slythe's straight arm on Bors's chest; `ep3-bors-door` "My lord," | copy of BODY_ACTING S11 |
| 24.9-26.2 `bors` | Bors's face as he is eased back: "...you're handing them the entire palace--" | copy of FACIAL_ACTING S6 |
| 26.2-27.3 `shut` | the two leaves swing shut, the thud, Bors cut off | invented: the oak leaves are the game's door and no test scene has a door, a gate that shuts on a man (the lens is a fixed wide of the door) |
| 27.3-27.6 `flashB` | **FLASH** 9 frames: the brick wall across a doorway (clip 1's corridor) | copy of CAMERA_SHOTS S12; place of clip 1 by the adapter |
| 27.6-30.9 `end` | the shut door; Slythe turns to the hall, the key in his hand | copy of CAMERA_SHOTS S3 `crowd` (the crane that keeps looking at the same place: the shut door; was: invented) |

Captions: each line by its phrases, bilingual (`LINES` parts in `clip31/timeline.js`).

**Skill pass B-14 (builder H, 2026-12-19):** `wide`, `hal2`, `glide`, `glide2` and `end` are the tests' copies now (`../skillLens.js`, `travelCam`, `truck`); `shut` stays invented for the reason in its row. Story, lines, length and seams as before. Skill-share 7/13 -> 12/13.

**Sweep B-15/B-16 (builder F, 2026-12-20):** `sl-rest` (S.door0+.2) to Bors; two palace guards walk each leaf's swing (stand a half-metre off the leaf, one hand on it) and push the leaves shut, so the door no longer closes by itself; the `bors` shot is .7 s and `shut` 1.7 s.
