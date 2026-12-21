# Clip 17, annotated: "Fluke!" and the war speedrun (III.7, 41.1 s since B-41)

- **The beat:** `../../STORY.md` III.7 (the hall: Haldor back from the field in mud, the helmet thrown, the rage, Galen's warning; then the gate: out with the army, back in a rout).
- **The plan:** the PLAN comment in `timeline.js` (the one table the clip was built from, 2026-12-11). This file holds the skills fix's round (B-21).
- **Files:** `../clip17.js`, `timeline.js`, `sets.js`, `sound.js`; page `broken-blocks-ep2-clip17.html`; bundle `theater_mode_clips/theater17`.

## Round B-41 (2026-12-16): the war speedrun restaged (NOTES B-41; STORY.md III.7 rewritten)

The user, 2026-12-16 (on `out` at 0:27 and `back` at 0:32): "it says that Sorrel is riding with us this time, then it should be Qi army and Sorrel army marching together,
but there is only Sorrel army and Haldor; later when you show Sorrel army ran away first, they are battling right at Qi's gate. This should happen on Luvale's territory."
`T/` = `src/cinema/skillTests/`. The hall (0-24.8 s) is unchanged. The gate's three shots become eight: 24.8-41.1 s (the clip 34.5 -> 41.1 s).

**The scene map.**

| Place | World | Marks (own coordinates) | Shots |
|---|---|---|---|
| Goldport's front gate and the road west (clip 6's) | `qi` | the gate x -168..-166, open z 29..35; the road z 30..34; the gate key (B-21) | `out`, `back` |
| **Chariot Hill** (乘丘; new) | `luvale` (`buildLuvale` in this clip's world, as clip 11 raises it) | the grass band north of the highway's fields, x 80..191, z 31..63, its trees cleared, and the highway's fields south of it grassed over from z 5 (round 2: no wheat at Chariot Hill); the game's plains rise beyond z 63 and x 191. Sorrel's camp west (its block x 127..133, z 50..56, three orange-terracotta tents south of it, three rust banners staked a metre east of it at x 133.5); Qi's camp east (block x 160..166, z 34..40, three blue tents south-west of it, two azure banners at x 158.5); Haldor before Qi's camp at x 156, z 41.5. 150 m east of Luvale's walls (x -16), 30 m north of the highway, 40 m from the wheat strip (x 106..132, z -9..-7) | `hill`, `rout`, `hunt`, `ow`, `wait`, `fall` |

**The shots.**

| # | shot | time (s) | story | skill / call | figures |
|---|---|---|---|---|---|
| 1 | `out` | 24.8-30.4 | "two armies march boldly out of Goldport's front gate together, Qi's azure host and Sorrel's orange host side by side under both realms' banners, with Haldor riding at their head"; `ha-again-out2` (the take's first 5.25 s, cut in the pause at the "...") from 25.3 to 30.4: "Sorrel marches with us this time—sound the horns, back to Luvale!"; the caption `Sorrel · Qi's ally` 25.15-27.65 | CROWD_SHOTS S10-S12 (`T/crowdShotsFilm.js:259-276`, `CS.marching` over `AB.makeUnit`): two columns three abreast (the gate is 7 m), Qi's on the south (z 30.9), Sorrel's on the north (z 34.1), their first ranks 9 m behind Haldor (VAN_GAP); a standard-bearer on a 1.4 horse at the head of each, 4.5 m behind him (clip 6's banner pole, the banner rider's carry of I17-5: `hands: 'left'`); the lens as B-21 (the gate key, `flight`, `craneInto` to `travelCam`); its last 6 frames whip out (`whipCam`-style pan 60 degrees) | Haldor, the two bearers, Qi's host (21), Sorrel's host (21) |
| 2 | `hill` | 30.4-32.0 | "Instant whip-pan to Chariot Hill ... The two hosts have camped apart. Luvale's riders fall on Sorrel's camp first"; Luvale's horn; the caption `Chariot Hill · Luvale  /  乘丘 · 鲁国` 30.55-33.05 | `whipIn` (`cineShots.js:270`, 8 frames, pan -55) onto a wide from the south over the wheat: both camps across the frame, the riders coming in from the west at a gallop (CROWD S7's horse army: `CS.riding` over `AB.makeUnit({ kind: 'horse' })`, `T/crowdShotsFilm.js:224-226`, 2 x 7 riders, 12 m/s); two Luvale banner riders at its head (I17-5's) | Haldor (small), both camps, Luvale's riders |
| 3 | `rout` | 32.0-33.6 | "Sorrel's host breaks at once and runs, its orange banners thrown down" | CROWD S7 `chaseOver` (`T/crowdShotsFilm.js:339-340`): `CS.overTheMass` over the riders from behind, overtaking, on the riders' PLANNED line (`cavX(t)`, the unit's own route keys; never a mean of the men, B-40), `deepLens` ahead; Sorrel's men in `CS.fleeing` (`T/crowdShotsFilm.js:227`), each turning from his stand in his own 0.1-0.5 s and running up to speed in 0.5 s, some throwing down what they held (the army kit's drop); the three staked banners fall flat, one after another | the riders, Sorrel's host, the banners |
| 4 | `hunt` | 33.6-34.3 | "An arrow thunks into Haldor's shield" (the arrow seen coming) | HORSE_RIDING III `hunted` and ARCHERY `hit1`, kept as B-28 made them (`AR.createArcher`, one shot `{ take: false, set: 8, hold: 9 }`, the lens beside the archer, `horseRidingMoves.js:519`): Haldor rides out west from Qi's camp toward Sorrel's at the gallop; the horse-archer 6.5 m behind him in his lane and riding straight through the draw, the release (34.1) and the hold, as B-28 had him (HU_BACK 6.5, HU_OUT 0); he sheers off south only from 34.5, the bow carried out from his side (round 3: 1.7 m north of the lane, the bow lay 2.4 cm in his forearm at the release) | the horse-archer (Haldor ahead) |
| 5 | `ow` | 34.3-35.4 | the arrow thuds into the shield at 34.55; `ha-again-hill2` (the take from 5.75 s, cut in the same pause) from 34.55: "Ow!" at 34.65 | a `travelCam` before him on his left (the shield's side; 3.6 m ahead, 2.3 m out, at his eyes less 0.45 m, fov 40: the gait's bounce never reaches the lens), `fewSharp` on his eyes; HORSE_RIDING S6 duck (`R.duckKeys`); he pulls up hard, wheeling round to his right on a short arc (`ridePath` keys), his head leading the turn; the horse-archer sheers off south and passes him 4-5 m clear | Haldor |
| 6 | `wait` | 35.4-37.1 | over Sorrel's rout: "Wait—why is Sorrel running away?!" (35.6-37.6) | over his shoulder: he comes to stand facing the rout (36.75); a still lens 4.7 m behind that place, 1.3 m over his eyes (the sight line clears Luvale's riders' heads), looking down the rout's PLANNED middle (the camp's front run at the men's mean 6 m/s), a push of 3% a second; Sorrel's men running away, Luvale's riders on their heels; `fewLens` on the rout, his head and shoulders soft in the left of the frame | Haldor (his back), Sorrel's host, the riders |
| 7 | `fall` | 37.1-38.3 | "Left alone, Qi's host falls back after Sorrel" | a still wide from the south-west, its look drifting east: Qi's men turn from their stand and run east after Sorrel (`CS.fleeing`, the same turn and ramp), Haldor gallops after them from where he stood; its last 6 frames whip away (60 degrees, fastest on the last) | Haldor, Qi's host, the rout beyond |
| 8 | `back` | 38.3-41.1 | "Whip-pan back, and he is galloping straight back in through the exact same Goldport gate, arrows sticking out of his shield and his cape, the ragged remains of his host trailing in behind him. Luvale does not chase him home" | `whipIn` (8 frames, pan 55) landing on the gate key (the same framing `out` opened on), then B-21's crane to the travelCam ahead of him; the remains: 7 of Qi's and 6 of Sorrel's men in `CS.fleeing` behind him on the road at 3.5-5.5 m/s, heads down (fear), some without what they held; no Luvale rider and no banner at Goldport | Haldor, the remains |

**The line.** `ha-again` is cut in two at the "..." (5.12-5.82 s of the take is silence), the words unchanged: `ha-again-out2` = 0-5.25 s ("...back to Luvale!" ends at 5.10),
`ha-again-hill2` = 5.75 s to the end ("Ow!" at 0.10, "Wait" at 1.05, "why is Sorrel running away?!" 1.70-3.05), so its subtitle parts start at 0. (Not used: `ha-again-out`, a first cut at 4.90 s that clipped "Luvale!"; `ha-again-hill`, from 5.30 s, whose parts began at .45 s and left the whole line on screen with no Chinese before "Ow!".)

**The sound at Chariot Hill (the 3 s rule).** 30.4 Luvale's horn; 30.5 the riders' gallop; 31.6 the crash of the rout (Sorrel's men breaking, shields and banners down); 33.5 the gallop of Haldor and the archer; 34.1 the arrow off the string; 34.5 the thunk in the shield; 35.4 the rout running away; 37.0 Qi's host falling back; 38.3 the gallop home through the gate.

**Hand-made (INVENTIONS I17-11..14).** Chariot Hill's camps (the wool tents, the staked banners and their fall); the two standard-bearers in `out`; Qi's instanced host; the stand-to-flight turn of a standing crowd.

## Round B-28 (2026-12-14): the skill tests' scenes to the full (NOTES B-28, `EP/build-critic/scene-max/OPPS-clip17.md`)

`T/` = `src/cinema/skillTests/`. 34.3 s, as before; 11 shots: `out` (5.6 s) is now `out` 4.9 and `hunt` 0.7. No story change.

**The menu pass** (the list's rows):

| Scene | Beat it fits | Used | Why not |
|---|---|---|---|
| HORSE_RIDING III `hunted`..`stuck` + ARCHERY `hit1` | "Ow!": the arrow seen coming | yes, `hunt` |  |
| FACIAL_ACTING S5 (`T/facialActingFilm.js:296-302`) | `court`: "nobody dares to laugh" | no | the court stands in two lines 4-6 m apart across the hall: a 1.2 s dolly at S5's distance passes one face; a line of five would restage six hall shots |
| FACIAL_ACTING S3d / S3b (cut-ins) | `rage`: "Raise taxes! Double the swords!" | no | not this round (medium row) |
| CROWD S7 `chaseOver` -> S8 `chaseFace` | `back`: Sorrel's rout | no | not this round (medium row): 1.5-2 s more of the rout would be cut from the gate |

**The round table.**

| # | Shot | Film s | Mark: scene (file:line) and what was done |
|---|---|---|---|
| 1 | `door` | 0-2.3 | copy (as round B-21: CAMERA S5 `closeOnRun`); B-30: he comes in wearing his helmet, and from 1.67 s both hands go up to its sides (clip 8's crowning in reverse, `clip08/transit.js:86-98`) |
| 2 | `helmet` | 2.3-4.1 | copy (as round B-21: framedShot keys + CAMERA `snap` push); B-30: the helmet lifted off his head in both hands, the left lets go and the right throws it at once (`G.throwOver`, as before): copies of clip 8's two-hand rim keys and ARM_GESTURES' throw, nothing carried |
| 3 | `court` | 4.1-5.3 | copy (as round B-21: CAMERA `line`) |
| 4 | `rage` | 5.3-8.7 | copy (as round B-21: CAMERA `last` close-up) |
| 5 | `rage2` | 8.7-11.7 | copy (as round B-21) |
| 6 | `rage3` | 11.7-15.0 | copy (as round B-21) |
| 7 | `galen` | 15.0-19.4 | copy (as round B-21) |
| 8 | `two` | 19.4-24.8 | copy (as round B-21: CAMERA `watch`) |
| 9 | `out` | 24.8-29.7 | copy (as round B-21: CROWD S11 `flight` + `craneInto`); B-28: Haldor's shield held out from his side, the reins knotted (HORSE_RIDING's BOWARM, `T/horseRidingMoves.js:212`), so the board is clear of his arm and leg (grips) |
| 10 | `hunt` | 29.7-30.4 | copy of HORSE_RIDING III `hunted` (`T/horseRidingMoves.js:172-181`): a Luvale horse-archer (luArcher, on a brown horse) 6.5 m behind Haldor in his lane, `AR.createArcher(hunter, { hand: 'L', cant: 46 deg })`, one shot into Haldor's shield (ARCHERY `hit1`: the arrow stuck in the board); B-28 follow-up: the lens is the test's `drawn` (`T/horseRidingMoves.js:519`, a travelCam on his bow side, 2.2 m out and 4.2 m ahead, 36 degrees), and the release is 0.1 s earlier (30.18) so the arrow is seen leaving him for six frames before the cut |
| 11 | `back` | 30.4-34.3 | copy (as round B-21: CROWD S12 whip landing); B-28: the shield held out as in `out`, also through the duck; the archer carries his bow out from his side after the shot (the test's hunterCarry, `T/horseRidingMoves.js:199, :212-214`) |

**Share:** 11 of 11 shots copy a test scene (before: 10 of 10).

**B-28 follow-up and B-30 (2026-12-14):** the coordinator's notes: from behind, the draw read as a back and a white blob, so the `hunt` lens is now the test's own `drawn` side lens; the carried bow is a little further out (`HU_BOWARM` -.95, it lay 1.6 cm in his shin). The user's rule on clip 10 (SKILL_CALLS 0b: nothing handled that the story does not ask for): the helmet is no longer carried in his fist; he wears it in, takes it off in both hands and throws it (I17-2). No story word changes (III.7: "throwing his dented helmet across the floor").

## Round B-21 of the group C skills fixer (2026-12-14): every lens from the camera kit, the gate's rides from the tests

The audit: `EP/build-critic/skills-audit/group-C/AUDIT.md` (clip 17). Sheets: `EP/build-critic/clip17/skills-fix/`. "Sharp": the eyes or points `Camera.fewSharp` / `twoSharp` holds in focus (at most five).

| # | Shot | Film s | Story beat | The test scene copied (file:line) | Sharp |
|---|---|---|---|---|---|
| 1 | `door` | 0.0-2.3 | Haldor in at the door, muddy | CAMERA S5 `closeOnRun` (cameraShotsFilm.js:326): framedShot keys every 7 frames, knee, frontLeft, 0.55 to 0.95 | 1 (his eyes) |
| 2 | `helmet` | 2.3-4.1 | the helmet thrown | framedShot keys at the throw and the release, the helmet's mark inside (`also`), then CAMERA `snap` push .05 (cameraShotsFilm.js:366) | 2 (his eyes, the mark) |
| 3 | `court` | 4.1-5.3 | the court watches | CAMERA `line` (cameraShotsFilm.js:331): lineUp, frontLeft, a dolly across .65 m/s | 2 |
| 4 | `rage` `rage2` `rage3` | 5.3-15.0 | "Fluke!", the rage | CAMERA `last` close-up (cameraShotsFilm.js:379): the closeUp kind, push .08 a second | 1 each |
| 5 | `galen` | 15.0-19.4 | Galen: "Bleed your own farmers..." | as 4, headroom .2 (his hat) | 1 |
| 6 | `two` | 19.4-24.8 | Galen and Haldor, face to face | CAMERA `watch` (cameraShotsFilm.js:347): twoShot keys 1.3 to 1.4, the subject from the pair to the one who answers, rackFocus 12 frames f/1.2; FACIAL S3e cheat .35 to the lens (facialActingFilm.js:204, :236); each body turned .3 rad toward the lens | 2 then 1 (rack) |
| 7 | `out` | 24.8-29.7 | out through the gate at the column's head | the gate key (the same framing as `back`'s), then CROWD S11 `flight` + `craneInto` (crowdShotsFilm.js:348-351) down to a travelCam on him; the column: CS.marching over AB.makeUnit (crowdShotsFilm.js:259-276, D_COL's spacing, rowGap, jitter, seed 61), three templates (characterSurfaceFilm.js:83); the f-stop from f/9 to fewLens | 1 (his eyes; the column soft behind) |
| 8 | `back` | 29.7-34.3 | back in a rout; "Ow" | CROWD S12 whip landing (crowdShotsFilm.js:340-346: frameFor 2.5, chest, frontLeft, tilt 9, fov 30), 22 frames held (fightWhip), out to the gate key (the joke's repeat), crane to HORSE S4's gallop beside lens (horseRidingMoves.js:508); HORSE glance3/duck3 (horseRidingMoves.js:192-197) on R.duckKeys; the rout: CS.fleeing (crowdShotsFilm.js:253) | 1 |

Left as it was: the shield's seat on his forearm (the audit's item 5, `aimBoard` on the ride's extra): not done in this round (the lead's list for clip 17 is `back`, `out`, `two`).
Draws (the WebGL draw calls of a whole frame, the way `check-theater-draws` counts them): door 233, helmet 182, court 206, rage 187, galen 189, two 201, out 283, back 419, the three Sorrel templates kept (no army of clones). They were 757 / 895: the templates' floor-lit materials kept each part out of the crowd's merged atlases; the army's template copies are now made without the floor, and the merged crowd is floored by `createSurfacedArmy` (the B-21 follow-up). Row 8's last lens: a travelCam from ahead on the road (`aim: 1`) after the crane, not HORSE S4's beside lens, which stood in the gate's wall 32.2-33.2 (I17-9).

## Round B-33 (2026-12-15): captions and dialogue cutaways (STORY_CONSISTENCY rules 15-16; `EP/build-critic/captions-dialogue/AUDIT.md`)

| # | shot | time (s) | story | skill / call | figures |
|---|---|---|---|---|---|
| 1 | `ruin` | 15.8-17.3 | "Bleed your own farmers to fund reckless wars" (ga-ruin) | rule 15, the audit's medium row: at a Goldport house door a farmer holds out his last basket (ARM G6 `give`, cineGesture.js:642) and Qi's collector takes it (G7 `take`, :654; clip 2's hand-over the model), the wife and boy in the doorway as listeners (FACIAL S3b); a pocket of its own (`flashes/door.js`); `galen` 4.4 s became `galen` .8 + `ruin` 1.5 + `galen2` 2.1 | 4 |
| 2 | `out` | 25.15-27.65 | the caption `Sorrel · Qi's ally  /  宋国 · 齐之盟军` | rule 16: `out` 4.9 -> 5.1 s and `ha-again` 0.2 s later (25.3), so the caption ends before its second subtitle (27.75); the hunt and the arrow follow it (OW 30.75) | (Haldor, Sorrel's host) |

## Round P (2026-12-15): the parity round (the lead's PARITY_ROUND.md; SKILL_CALLS rule 0, the mark)

Every shot's mark as of this round (the share and parity-from-plan read these); "Parity" is what its sheet showed and what was done.

| shot | film s | Mark | Parity |
|---|---|---|---|
| `door` | 0.0-2.3 | copy of CAMERA_SHOTS S5 | as good: low and tilted on Haldor storming in |
| `helmet` | 2.3-4.1 | copy of CAMERA_SHOTS `snap` | short, missing detail: the wide of the throw pushed slowly, with no snap. Fixed: the test's snapZoom, 15% in 2 frames 10 frames in (on the throw's start); the frame stays wide, the story's helmet flies across the hall |
| `court` | 4.1-5.3 | copy of CAMERA_SHOTS `line` | short, the lens: two courtiers small in the frame; the test's line fills 67% of the height. Not fixed this round |
| `rage` | 5.3-8.7 | copy of CAMERA_SHOTS S14 `last` | judged on the recipe (the sheet's span runs over other test shots): his close-up, pushed |
| `rage2` | 8.7-11.7 | copy of CAMERA_SHOTS S14 `last` | as rage |
| `rage3` | 11.7-15.0 | copy of CAMERA_SHOTS S14 `last` | as rage |
| `galen` | 15.0-15.8 | copy of CAMERA_SHOTS S14 `last` | as good: the tilted close-up, pushed |
| `ruin` | 15.8-17.3 | copy of ARM_ACTING G7 | was "copy (guessed)": the farmer hands his basket to the collector (G.give, G.take; B-33's door cutaway, the lead approved) |
| `galen2` | 17.3-19.4 | copy of CAMERA_SHOTS S14 `last` | was unmarked: galen's lens again after the door's cutaway |
| `two` | 19.4-24.8 | copy of CAMERA_SHOTS `watch` | short, the lens: it opens wide and ends on Haldor alone; the test holds the two and racks focus. Not fixed this round |
| `out` | 24.8-29.9 | copy of CROWD_SHOTS S11 | as good: the crane down from the column at the gate onto his face |
| `hunt` | 29.9-30.6 | copy of HORSE_RIDING S6 `hunted` | as good: the horse-archer draws on the gallop, the arrow away (ARCHERY hit1 at the cut) |
| `back` | 30.6-34.5 | copy of CROWD_SHOTS S12 | short, the lens: his face with the arrow, then the gate from behind the riders; the test holds three in focus. Not fixed ("Ow!" is his alone) |
