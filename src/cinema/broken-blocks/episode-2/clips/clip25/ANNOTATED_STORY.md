# Clip 25: V.? the courier at Goldport

## Round B-21 (2026-12-14, the group D skills fixer): the shots as built, each a copy of a test scene

The skills audit's group D, clip 25: Galen's two taps as `G.point({ jab: true })`, filmed from the side; the two men by `twoShot` with both heads sharp; every lens by clip 12's lens kit (`clip12.js:337-344`: `few`/`lazy`/`framedAt`).

| # | Shot | Film s | Story beat | Test scene copied (file:line) | Sharp |
| --- | --- | --- | --- | --- | --- |
| 1 | w1 | 0.0-1.9 | the room, the two at the table | the clip's own fixed lens kept; `fewSharp` on the heads (`cineCrowdShots.js:94`) | 2 |
| 2 | dr | 1.9-4.9 | the courier through the door | the clip's own fixed lens kept; `fewSharp` on the heads (`cineCrowdShots.js:94`) | 1 |
| 3 | fl | 4.9-6.9 | the courier on the floor | the clip's own fixed lens kept; `fewSharp` on the heads (`cineCrowdShots.js:94`) | 1 |
| 4 | hs | 6.9-10.0 | Haldor over him | the clip's own fixed lens kept; `fewSharp` on the heads (`cineCrowdShots.js:94`) | 2 |
| 5 | hr | 10.0-12.9 | Haldor reads | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |
| 6 | gs | 12.9-17.7 | Galen | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |
| 7 | gb | 17.7-23.5 | the pointer taps the crimson standard (19.35) and Qi's banner (21.6) | ARM_ACTING G4's jab `G.point({ jab: true, hold: 20 })` (`armActingMoves.js:100`; `cineGesture.js:512-521`), from and back to the carry (I25-6); the lens from his front-right square to the pointer (`frameFor` side 52, waist, `also` the two tips) | 3 (head, two tips) |
| 8 | gm | 23.5-26.6 | the two side by side | CAMERA S1 twoShot (`shotKind('twoShot')`, front-right), `fewSharp` on both heads | 2 |
| 9 | hf | 26.6-29.9 | Haldor | CAMERA S1 closeUp: `frameFor` + `shotKind('closeUp')` (`cineShots.js:145`), a push; `fewSharp` on the head (`cineCrowdShots.js:94`) | 1 |

## Round B-28 (2026-12-14, the scene-max builder): the courier's stumble

OPPS-clip25 row 1 (medium). The fall is 0.4 s later (E.FALL 4.35; every cue and beat on it moves with it); the length (29.9 s) is unchanged. Row 2 (the flashes of Aaron's scroll and the Chief's laugh under `ga-yan`) is not made: it needs Yan's keep, its snow and its people built into the war room's world, the cost of a second clip for two 9-frame flashes.

**Menu pass:** ARCHERY V `through` -> `knee` (used, `dr`); CAMERA S5 `closeOnRun` (tried on `dr`, not kept: the table and Haldor stand between it and him); BODY S16 fold (kept, `dr`); CAMERA S12 flash with clip 24's `ar1`/`ct1` (not made: above).

| # | Shot | Film s | Story beat | Kind | Test scene copied (file:line) | Sharp |
| --- | --- | --- | --- | --- | --- | --- |
| 2 | dr | 1.9-4.9 | the courier stumbles in, each stumble slower; a knee goes, he gets up, two more steps, he folds | copy of ARCHERY V through/knee + BODY S16 | `AR.woundedAdvance` (`archeryMoves.js:162`: hits that cost pace, `kneelAt`), `AR.stagger` (`:172`), `AR.fallForward` (`:174`, the test's KN shortened: down 7, held 4, up 8); the fold as B-21; the door's fixed lens kept (CAMERA S5's `closeOnRun`, `cameraShotsFilm.js:328`, was tried: framed ahead of him it had Haldor and the table's corner between it and him from 2.5 s, frames 21:45) | 1 |

**Share:** before 6 of 9 shots copied a test scene; now 7 of 9 (`dr`: its motion ARCHERY V's, its lens the clip's own).

## Round B-33 (2026-12-15): captions and dialogue cutaways (STORY_CONSISTENCY rules 15-16; `EP/build-critic/captions-dialogue/AUDIT.md`), and rule 0b (`film/guides/SKILL_CALLS.md`: restage, never invent business; `EP/build-critic/clip10/b30/SWEEP-0b.md`)

| # | shot | time (s) | story | skill / call | figures |
|---|---|---|---|---|---|
| 1 | `emp` | 15.3-16.3 | "East-Hollow only sent a prayer scroll" (ga-yan p2) | rule 15, CAMERA S12's flash: clip 22's built scene (`clip22/seen.js` with `only: ['hall']`, FACIAL S6), East-Hollow built into this world (makeSets({ seen: { luvale: false } })); `gs` 4.8 -> 2.4 + 1.4 (`gs2`) | Ilian, the Herald |
| 2 | `raid` | 17.7-18.7 | "and the raiders are laughing" (ga-yan p3) | rule 15: clip 1's raid whole (CROWD C1, as clip 22's); `gb` 5.8 -> 4.8, its two taps kept | 3 villagers, the crowds |

Not done, with why: clip 24's Aaron reading (`ar1`), the Chief laughing (`ct1`) and the ram (`tw`): Yan, its Chief, his host and the ram are clip 24's, not in this world, and building them for three 9-frame flashes is the audit's "high"; the map shows Yan under "March north". Captions: none due (CONTINUITY §7: "Goldport · that winter" optional). I25-2 (the courier's scroll) kept: named by the story.

## Round B-34 (2026-12-15): parity (`EP/build-critic/skill-share/PARITY_ROUND.md`; `film/guides/SKILL_CALLS.md` rule 0, the mark; rule 0c, the pocket kit)

Every shot's mark, from the parity sheets (`EP/build-critic/clipNN/parity/`, verdicts.json there) and the fixes made from them.

| # | Shot | Film s | Story beat | Mark | Parity fix |
| --- | --- | --- | --- | --- | --- |
| 1 | `w1` | 0.0-1.9 | the war room | invented: the room's establishing wide (as B-21) | none |
| 2 | `dr` | 1.9-4.9 | the courier stumbles in and folds | copy of BODY_ACTING S16 | fov 48 -> 42 and a push of 4%: the fold bigger; the door's lens kept (B-28: a closer one had Haldor and the table between) |
| 3 | `fl` | 4.9-6.9 | the man on the floor | lens of BODY_ACTING S16 | marked: low beside him, S16's last frame |
| 4 | `hs` | 6.9-10.0 | Haldor over him | invented: the clip's own lens over the fallen man (as B-21) | none |
| 5 | `hr` | 10.0-12.9 | Haldor reads; Galen steps beside him | copy of CAMERA_SHOTS S1 | S1's two-shot from the front, framed after Galen's step (from frontLeft his head covered Haldor's, frames 02:24) |
| 6 | `gs` | 12.9-15.3 | "Now is the moment, my lord." | copy of CAMERA_SHOTS S1 | S1's two-shot and rack |
| 7 | `gs2` | 16.3-17.7 | "East-Hollow only sent a prayer scroll," | copy of CAMERA_SHOTS S1 | marked (was unmarked); the pull at +.15 s |
| 8 | `raid` | 17.7-18.7 | "and the raiders are laughing..." | copy of CROWD_SHOTS C1 | as clip 22's: off the roof, travelling over them |
| 9 | `gb` | 18.7-22.0 | "March north" | copy of ARM_ACTING G4 | as B-33, 3.3 s |
| 10 | `fYan` | 22.0-22.3 | "to save Yan--" (flash) | copy of CROWD_SHOTS A2 | rule 0c: the B-28 OPPS row 2 ("needs Yan's keep built into the war room") made with the pocket kit: Aaron before Yan's men in the snow by the keep, realmCutaway (`clip25/yan.js`), CAMERA S12's 9 frames |
| 11 | `gb2` | 22.3-23.5 | gb goes on | copy of ARM_ACTING G4 | gb's lens on its own clock after the flash |
| 12 | `gm` | 23.5-26.6 | "and every realm under heaven will see that" | copy of CAMERA_SHOTS S1 | S1's two-shot and rack |
| 13 | `hf` | 26.6-29.9 | "...is no empty slogan!" | copy of CAMERA_SHOTS S1 | a cut in from gm on the same side (size 1.9) |

Not made, with why (B-34): the Chief laughing (clip 24's ct1) under "the raiders are laughing": the realm kit has no raiders' realm (REALMS has no Mountain Raiders), so it is clip 1's raid as B-33; Aaron reading (ar1): the pocket raises Yan and its lord before his host, not clip 24's reading on the wall with its scroll.

## Round B-34 follow-up (2026-12-15): the Raider Chief's flash from the pocket kit (rule 0c), hr

| # | Shot | Film s | Story beat | Mark | Parity fix |
|---|---|---|---|---|---|
| 1 | `fChief` | 18.40-18.70 | "the raiders are laughing" (ga-yan p3) | copy of CROWD_SHOTS A2 | a 9-frame flash of the Raider Chief laughing before his host on the white field before Yan's keep (places.js `yanSnow`, clip 24's snowField; cineRealmHost realmHost with the Chief as ruler, clip25/chief.js), A2's face lens as a flash; the raid 1.0 -> .7 s |
| 2 | `hr` | 10.00-12.90 | Galen steps in beside Haldor | copy of CAMERA_SHOTS S1 | from 2.3 m, over Galen's head as he walks in and bows, so both faces read from the start |

Not made (follow-up): none. The tilt sweep: no S14 tilt in clip 25 (fYan and fChief keep CROWD A2's own 6 degrees: the test's, a flash of a host, not dialogue).

## Round B-38 (2026-12-15): the courier sunk into the floor (NOTES B-38, the user: "clip 25: the person's body fell into the floor", 0:08 `hs`)

| # | Shot | Film s | Story beat | Mark | Fix |
|---|---|---|---|---|---|
| 1 | `dr`, `fl`, `hs`, `hr`, `gb`, `gb2` | 4.35-29.9 (the courier down) | "collapsing onto the stone floor with Aaron's blood-stained distress scroll" | copy of BODY_ACTING S16 (the test's fold and lie, bodyActingBasics.js:241-271: collapse `fold`, `tuck`, `lain`, `grounded`) | he lies on the carpet's top (F + .03) from the blow on, measured on every frame: before 43-47 cm under it (89 cm at 5.17 s). The trunk straightened as he comes flat (face down, the fold's lean .2 and spine .1 bent him into the floor); the heave a 2 cm lift of the back; the scroll arm carried level with the floor through the fall to lie along it past his head (it had swept through straight down); his head lifted as he comes flat and held as posed (the face aims his eyes only); arm, legs and head fitted once so each rests on the carpet with his trunk; the grounding measured on a direct pose and acted once |

Not changed: Haldor's take of the scroll (G.pickUp at the fist, wherever it lies: the fist now rests on the carpet a little further past the courier's head).

## Round B-39 (2026-12-16): arms in another body (B-37), Haldor's bend in the floor, the courier's boots, Haldor in the table

| # | Shot | Film s | Story beat | Mark | Fix |
|---|---|---|---|---|---|
| 1 | `fl`, `hs` | 5.8-9.0 | Haldor steps to the courier and bends for the scroll | the B-37 rule: marks set by the reach | Galen waits at -3.4 (was -3.0, as clip 23 now ends) and Haldor stops 0.12 m further east (-2.08, 9.05): Haldor's left arm had been 10.7 cm in Galen's pointer forearm, his fist 1 cm off; now over 10 cm (b39/gap-final2.txt) |
| 2 | `hr` to `hf` | 10.0-29.9 | Haldor back at the map, Galen beside him tapping it | the B-37 rule | Haldor's map mark 0.75 m further east (-0.6, was -1.35): Galen's pointer fist had been 14.8 cm in Haldor's chest, their forearms 11.4 cm in each other; Galen's mark and the taps' tips unchanged; Galen's step to him 0.15 s longer |
| 3 | `hs` | 7.3-7.7 | Haldor bends and takes the scroll | copy of BODY_ACTING `grounded` (bodyActingBasics.js:38) | the bend's crouch measured on his rig over the whole bend and set on its keys before anything is drawn, so his feet and shins stay on the floor (his left shin was 9.8 cm under it) and the reach is solved on the body as it stands |
| 4 | `w1`, `dr` | 0-4.35 | the courier stumbles in | grounded on the higher foot | where both boots are under the stone he is lifted until the higher is on it; the lower (the left, toe down in the stagger) stays up to 5 cm in: lifting it out would set the other foot in the air (left, said in the hand-back) |
| 5 | every war-room shot | 0-29.9 | Haldor at the rim | the coordinator: a body clears furniture by 0.1 m | his marks at the rim at z 9.22 (were 9.55-9.6): his buckle and cuffs were 4-9 cm inside the table's top; he turns to the door with a step back to z 9.05, walks to the map facing east along z 8.9 and turns to it there (a step or a turn at 9.22 swung his arms into the top) |

## Round B-46 (2026-12-17, the user, `hs` at 0:07: "here the Yan messenger said nothing. He should say something like northern raider are attacking. Please help us."; reworked the same day after the coordinator: his face lying face down could not be framed, so he says the line kneeling)

The Yan courier says `ya-help2`, "Raiders from the north... they're attacking Yan! Please... help us!" / 北方的山戎……在攻打燕国！求求你们……救救我们！ (STORY V.2), before Haldor reads the scroll. His own voice, `yanCourier` in `clips/voices.js` (Gemini Enceladus, the Yan courier; not clip 6's Goldport `courier`); take `ya-help2` 6.97 s (the first, `ya-help`, ran 8.8 s: unused, on disk).

**Staging (BODY_ACTING `collapse`, no hand-made pose).** At E.KNEEL 4.35 he drops onto both knees, upright (`collapse` kind `'knees'`, `stay: true`, the kit's kneel with the head raised and the scroll carried in his fist as before: no new arm move). He says the line kneeling, 5.35-12.32 s. Haldor waits at the rim until it ends and steps to him at 12.4; bends at 13.5; takes the scroll at 14.2 (E.GRAB). Only then, at 15.2, he slumps and goes forward onto his face (the same kit's `'knees'` kind again from the kneeling pose: forward 8 frames, flat 15.87), the old lying pose after. D = 6.6 s is added to the clip (29.9 -> 36.5 s): Haldor's step, bend, grab, Galen's step, `ga-yan` (now 18.9) and the taps (25.95, 28.2) move by it.

| Shot | Film s | Story beat | Mark | What |
| --- | --- | --- | --- | --- |
| `dr` | 1.9-4.9 | the courier staggers in, a knee goes, he gets up, two more steps | as B-28 | he now drops onto his knees at 4.35 (was: folds) |
| `cf` | 4.9-7.6 | "Raiders from the north... they're attacking Yan!" | CAMERA_SHOTS closeUp by `frameFor` (`faceCam`): head and shoulders, tilt 0, eye height, 22 degrees round, size 1.9, a push of 2% a second | NEW: his face whole and upright, mouth on the take's voiced runs, `pain` then `fear` |
| `cf2` | 7.6-10.1 | "Please..." | the same, 28 degrees round the other way, size 2.0 | NEW: `fear`; he looks at Haldor, so his head is turned |
| `cf3` | 10.1-12.35 | "help us!" | the same as `cf` | NEW: `fear` at 1.0; the cut at 12.35 is on the voice's end, so the subtitle ends with it |
| `fl` | 12.35-14.35 | Haldor steps to him | CAMERA_SHOTS S1 (`s1`: the two in one two-shot, rack focus) from the east, both in profile | was a low lens that cut the kneeling man's head; Haldor 12.4-13.1 |
| `hs` | 14.35-15.35 | Haldor bends and takes the scroll | the old `hs` lens | moved by D; the grab at 14.2 |
| `hs2` | 15.35-16.6 | he slumps and goes forward onto his face; Haldor with the scroll | `s1` from the east as `fl` | NEW |

Faces (`faceScript`): the courier's line is `LINES[0]` (`to: 'haldor'`, `emotion: 'pain'`, `after: 'groggy'`), `fear` beats at +1.45, +2.9 and +4.8 s, `pain` at the knees and at the slump. Sound (`clip25/sound.js`): his knees (4.3) and his fall (15.55) each have a fall and a thud; his breath before the line and after the fall is `sfx-ls16-pant` (the old `sfx-c12-pant` and `sfx-c15-breath` were not in the episode's sfx folder and played nothing: every cue's take is now checked to exist); the first string chord runs to 18.6. Haldor, silent and off the picture for 5-12 s, is the listener of the line (`to: 'haldor'`). The hand-made face lens of the first B-46 build (INVENTIONS I25-8) is dropped.

Not changed: Galen's `ga-yan`, the flashes and the taps (all later by D), clip 26. No script check was run (the speed process, 2026-12-17).
