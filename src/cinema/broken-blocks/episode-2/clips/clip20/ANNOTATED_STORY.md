# Clip 20, annotated: the forced seal, the angry ride home, Goldport's war room and the kept word (IV.2-IV.3, 84.7 s since B-36; the older rounds below are for the shots they name)

- **The beat:** `../../STORY.md` IV.2-IV.3 (Haldor reneges behind Bors's shield; Galen steps between: "Stop, my lord!"; the silence; the deeds slammed on the altar, "I, Haldor of Qi, keep my word!"; messengers gallop out; three envoys ride into Goldport under their banners).
- **The plan:** the PLAN comment in `timeline.js` (2026-12-11). This file holds the skills fix's round (B-21).
- **Files:** `../clip20.js`, `timeline.js`, `sets.js`, `sound.js`; page `broken-blocks-ep2-clip20.html`; bundle `theater_mode_clips/theater20`.

## Round B-36 (2026-12-15): the forced seal, the angry ride home, Goldport's war room, the banners in the fists (the user's note B-36; STORY IV.2-IV.3 as restructured)

Rebuilt whole, 84.73 s (was 51.8). The old `low`..`gate3` shots are gone; the plan is the PLAN comment in `timeline.js`. Voices: three new takes (`co-seal` 3.99 s, `ha-storm` 2.79 s, `ha-renege3` 7.11 s: new ids, `clips/voices.js`), `ga-ke` and `ha-ke-give` and the three `en-wait` takes unchanged. Never "kill".
Mark column (rule 0): `copy of <TEST> <S-id>`, `lens of`, `crowd`, `invented: <why>`. Focus: at most five in focus. Tilt (CAMERA S14): only on rage and action (`storm`, `wr1`, `rideB`), never on calm faces.

| # | Shot | Film s | Story beat | Mark | In focus |
|---|---|---|---|---|---|
| 1 | `lay` | 0.00-2.40 | clip 19's last frame continued; Lucian takes the second sheet from his robe and walks round the altar's east end | lens of CAMERA S9 `crowd` (cameraShotsFilm.js:333, crowdHold, the crane .45 m/s) exactly as clip 19's `wide` (its code, 3.0 s on), so the seam is the same lens | Haldor, Corin, Lucian |
| 2 | `lay2` | 2.40-4.00 | he lays it beside the first (arm-gestures `putDown`) | invented: a fixed lens along the altar's top from its south-west (sheets, seal and Lucian's hands in one frame) | Lucian |
| 3 | `co` | 4.00-5.30 | Corin: "Now seal it. Luvale's fields, back to Luvale." (`co-seal`) | copy of CAMERA S14 `last` close-up (cameraShotsFilm.js:378), 8 % push | Corin |
| 4 | `stamp` | 5.30-8.90 | Haldor's LEFT hand takes Qi's seal (`pickUp`), holds it shaking over the second sheet, stamps it (`putDown`, down 8.07); the blade follows his chin on every frame | lens of clip 19 `stamp`, wider (46 degrees, over the altar from the north-west, deep focus) | Haldor, Lucian, Corin |
| 5 | `low` | 8.90-10.70 | Corin lowers the dagger and steps back (cineGait `back`); Haldor bolts | copy of CAMERA S3 two-shot + rack focus Corin to Haldor (as the old `low`), the lens now west of them | Haldor, Corin |
| 6 | `dive` | 10.70-12.70 | behind Bors's board, his hand at his throat; no sword drawn | invented: frameFor `free`, the pair | Haldor, Bors |
| 7 | `look` | 12.70-14.30 | his eyes round the platform: Luvale's guard | copy of CAMERA S14 close-up level | Haldor |
| 8 | `host` | 14.30-16.30 | Luvale's host: two blocks of 72 at the hill's foot (the bows are not staged: see below) | invented: a held long lens (30 degrees) from behind him over the platform, deep focus | the host |
| 9 | `storm` | 16.30-19.30 | "Back to Goldport. NOW!" (`ha-storm` 16.45), purple with rage | copy of CAMERA S14 close-up with its own Dutch tilt (rage); a bearing kept across four keys while he walks at the lens (B-36b: from his south-south-west, so qg1 at (2.6, 7.7) is outside the frame and his face is clear from the first frame) | Haldor |
| 10 | `down` | 19.30-22.50 | the party after him, off the platform (Bors, Galen and the guards follow 1-2 s behind) | lens of CAMERA S9 `crowd` | Haldor |
| 11 | `rideA` | 22.50-26.50 | Qi's company rides home | copy of HORSE_RIDING S4 beside lens (horseRidingMoves.js:508) | Haldor |
| 12 | `rideB` | 26.50-29.10 | his face like thunder, from ahead | lens of HORSE_RIDING S4 from ahead (travelCam aim 1), rage tilt 7 | Haldor |
| 13 | `wr0` | 29.10-32.07 | Goldport's war room (clip 10's): he paces before the carved map in gilded armour | lens of CROWD A `crowdHold` (clip 21's `wide`) | Haldor, messenger |
| 14 | `knife` | 32.07-32.37 | 9-frame flash: the blade at his throat (Kestrel, clip 19's last frame) | copy of CAMERA S12 flash montage, the lens on the altar's north side | Haldor, Corin |
| 15 | `wr1` | 32.37-33.77 | "doesn't count!": he walks west to the lens | copy of CAMERA S14 close-up with rage tilt (the lens west of him) | Haldor |
| 16 | `wr1b` | 33.77-34.93 | he turns east: "Ride to our men in Luvale's fields--" (cut on the turn) | copy of CAMERA S14 close-up with rage tilt (the lens east of him) | Haldor |
| 17 | `fld1` | 34.93-36.43 | Qi's swordsmen guarding the azure banner in Luvale's wheat | copy of B-33's field (`flashes/field.js` lens) | the guards |
| 18 | `wr2` | 36.43-38.53 | "hold every pebble!"; Galen steps squarely between Haldor and the messenger (round the messenger, not through him) | invented: a fixed lens from the room's north side, the three in a row | Galen, Haldor |
| 19 | `stop` | 38.53-40.13 | "Stop, my lord!" | copy of CAMERA S1 two-shot, both pairs of eyes sharp | Galen, Haldor |
| 20 | `h1` | 40.13-41.13 | Haldor struck still | copy of CAMERA S14 close-up | Haldor |
| 21 | `gal` | 41.13-42.43 | "Trade your word for" | copy of CAMERA S14 close-up | Galen |
| 22 | `patch` | 42.43-43.93 | "a tiny patch of dirt": the strip of wheat small in the plain | invented: a high wide on the B-33 field | the banner |
| 23 | `h2` | 43.93-45.43 | "just to save face": his face | copy of CAMERA S14 close-up | Haldor |
| 24-26 | `fJin`, `fQin`, `fChu` | 45.43-48.93 | "every realm under heaven will know Qi is faithless": Jin, Qin, Chu's rulers before their hosts, hearing it and turning cold; caption "Jin . Qin . Chu" | copy of CROWD A3 `standThree`, A2 `standFace`, between (pocket kit, as clip 21's `realms.js`, held 1.0-1.5 s) | the ruler of each |
| 27 | `map` | 48.93-53.13 | "you lose the whole world": the carved map, Qi's pin alone, a slow push | invented: a held close on clip 10's map | Qi's pin |
| 28 | `gal2` | 53.13-54.53 | "Give them the land!" | copy of CAMERA S14 close-up | Galen |
| 29 | `throat` | 54.53-55.53 | the silence (ga-ke ends 54.17; the first word 57.12: 2.95 s): his hand to his throat | copy of CAMERA S14 close-up | Haldor |
| 30 | `eyes` | 55.53-56.33 | Galen's eyes | copy of CAMERA S14 `eye` close | Galen |
| 31 | `maplook` | 56.33-56.60 | he looks to the map | invented: an insert across the map from the south, Haldor beyond it | Haldor, the map |
| 32 | `slam` | 56.60-58.37 | the deeds from his belt slammed on the war table (down 56.95) | invented: frameFor `free` | Haldor |
| 33 | `give` | 58.37-60.47 | "Luvale's fields are Luvale's." | copy of CAMERA S14 close-up | Haldor |
| 34 | `give2` | 60.47-64.23 | "I, Haldor of Qi, keep my word!" (the take: "I," 60.5, "Haldor of Qi," 61.25, "keep my word!" 63.0-64.0) on his face, looking ahead across the table; the messenger takes up the deeds at the table's east end (`pickUp`, upright, at the lens's right edge) | lens of CAMERA S14 close-up (eye-level chest-up, 36 degrees, a slow push), fixed from Haldor's front right (42 degrees off his front) so nobody stands between the lens and the face | Haldor |
| 35 | `gallop` | 64.23-66.83 | snap-cut: the messenger gallops out of Goldport's gate with the deeds in his fist | lens of HORSE S4 from ahead (travelCam aim 1) | the messenger |
| 36 | `leave` | 66.83-72.33 | Qi's banner comes up out of Luvale's wheat (`pickUp`, then in the guard's fist), the swordsmen march off, the farmer walks back to his field | copy of B-33's field (clip20/field.js), the lens from the road's north side | the guard, the farmer |
| 37 | `gate1` | 72.33-75.93 | the envoys ride in under their banners, each banner IN ITS RIDER'S FIST; caption "Envoys of the smaller realms" | copy of HORSE S4 beside lens | env0 |
| 38 | `gate2` | 75.93-80.33 | | invented: travelCam from ahead | env1 |
| 39 | `gate3` | 80.33-84.73 | | invented: travelCam from ahead | env2 |

(The film seconds are the timeline's: `S` in `timeline.js`.) 39 shots since B-36b (`give2` and the old `msgtake` are one shot); each held thing declares its holder (`userData.heldBy`) for the scout's and check-film-grips's not-in-fist test.

**The floating banners (the user, B-36).** Cause: a held thing's group is turned about the fist each frame (ironFigure.js `carryHeld`), but its POSITION stays in the hand's own frame, so clip 20's banner group (`position.y = -.25 - .25`, then `-.5`) put the pole half a metre along the forearm, ahead of the fist, whenever the forearm was held forward. Fix: the group's origin is the fist (`position (0, 0, 0)`), the pole inside it from .4 m below to 3.6 m above (`clip20/sets.js` `banner`; the field's banner the same, `clip20/field.js`). `clip20/held.mjs` measures every held thing's gap to its fist. Clip 17's `banner(hand)` (-.25) and clip 21's `memories.js` (-.5) copy the old offset.

**Round B-36b (2026-12-16, the lead's review of the first draft):** (1) `give2` is the line's shot, 60.47-64.23 (the old `msgtake` is gone: the take of ha-ke-give has "I," at 60.5, "Haldor of Qi," at 61.25 and "keep my word!" at 63.0-64.0, so the face holds all of it; the tile ends at 64.23 as before, so no sound cue or line start moved; the mix is the one kept). The messenger steps (59.3-60.3) to the table's EAST end at his own side, 0.6 m from the deeds (`MS1` (-.02, 10.2); the deeds lie 0.2 m inside the east edge at (-.62, 10.2)) so his hand reaches them upright, no bend across the table; Haldor stands at (-1.1, 9.4), Galen at (-.05, 8.7), all 1.4 m or more apart. (2) `low`: Bors at (3.05, 5.3) (board 0.4 m farther from Corin's fist), Haldor runs round Bors's west side to `BEHIND` (2.3, 6.0), west of qg1's blade (its point reaches (3.0, 6.5)). (3) `knife`: Corin's fist on the sleeve's surface (clip 19's `sleeve` of B-35b: out of the forearm's axis by the two boxes' half-depths less 1.2 cm), the dagger clip 19's (`clip19/dagger.js`, bronze). (4) `fJin`: the host's armour plates drawn one depth step nearer (`cineRealmHost.js` `hostCrowd`). (5) the party's walk down the hill (`storm`, `down`): Haldor goes down west of qg1, the guards, Galen and Bors in lanes 1.3 m or more apart, nobody ahead of a guard's blade.

**Not staged with the skills (told, not invented):** Luvale's men "bows strung": clip 19's host and guard carry no bows; a rank of archers (ARCHERY S3) was not added, so the host stands as clip 19 left it. Mounting the horses is skipped (the cut from `down` to `rideA`).


## Round B-28 (2026-12-14): the skill tests' scenes to the full (NOTES B-28, `EP/build-critic/scene-max/OPPS-clip20.md`)

`T/` = `src/cinema/skillTests/`. 51.8 s and the shots as before. No story change.

**The menu pass** (the list's rows):

| Scene | Beat it fits | Used | Why not |
|---|---|---|---|
| FACIAL_ACTING S5 (`T/facialActingFilm.js:296, :302`, act VI) | `lords`, `lords2`: the lords of the realms watch | yes |  |
| BODY_ACTING S15 duck / S14 dodge | `dive`: Haldor bolts behind Bors | no | not this round (medium row); a body move on a man drawing his sword at the same time |
| CROWD S10 -> S11 -> S12 `marchCrane` (`T/crowdShotsStory.js:37`) | the envoys at the gate | no | not this round (medium row): the gate shots are the envoys' lines |

**The round table.**

| # | Shot | Film s | Mark: scene (file:line) and what was done |
|---|---|---|---|
| 1 | `low` | 0-2.4 | copy (as round B-21) |
| 2 | `dive` | 2.4-5.2 | invented (framedShot, as round B-21) |
| 3 | `shout` | 5.2-10.0 | copy (as round B-21) |
| 4 | `stop` | 10.0-14.2 | copy (as round B-21) |
| 5 | `gal` | 14.2-17.8 | copy (as round B-21) |
| 6 | `lords` | 17.8-21.8 | copy of FACIAL_ACTING S5 (`T/facialActingFilm.js:302` lineCam, act VI "every face its own"): a dolly along the three lords at chest height, 3.5 m before them and square to the line, looking at 1.66 m, 30 degrees, eased .7 smooth and .3 even; each his own reaction (the eldest aghast, alarm then surprise; the blue lord weighing it, his eyes on Galen; the third cold, contempt); BODY S1's stances kept |
| 7 | `gal2` | 21.8-25.6 | copy (as round B-21) |
| 8 | `throat` | 25.6-26.6 | copy (as round B-21) |
| 9 | `eyes` | 26.6-27.4 | copy (as round B-21) |
| 10 | `lords2` | 27.4-28.2 | copy of FACIAL_ACTING S5 (the same dolly, back along the line onto the eldest) |
| 11 | `slam` | 28.2-30.4 | invented (framedShot, as round B-21) |
| 12 | `give` | 30.4-36.8 | copy (as round B-21) |
| 13 | `gallop` | 36.8-39.4 | copy (as round B-21: HORSE S4) |
| 14 | `gate1` | 39.4-43.0 | copy (as round B-21: HORSE S4) |
| 15 | `gate2` | 43.0-47.4 | invented (travelCam, as round B-21) |
| 16 | `gate3` | 47.4-51.8 | invented (travelCam, as round B-21) |

**Share:** 12 of 16 shots copy a test scene (as before; `lords` and `lords2` now copy FACIAL S5 instead of CAMERA `line`).

**B-32 (2026-12-14):** the user: "don't use the word kill. Replace with defeat". `ha-renege` is now the new take `ha-renege2` (7.63 s, was 7.30; `clips/voices.js`, a new id and direction): "Seize him! Defeat that lunatic! ..." (打倒这狂徒！), STORY IV.2 as the lead changed it. Its parts at the take's own gaps (1.1, 2.6); it ends at 9.83, before ga-ke at 10.0, so nothing else moves.

## Round B-21 of the group C skills fixer (2026-12-14): the banners in the fists, the messengers apart, the stop, the lords' line-up, every lens from the camera kit

The audit: `EP/build-critic/skills-audit/group-C/AUDIT.md` (clip 20). Sheets: `EP/build-critic/clip20/skills-fix/`. Each Kestrel frame is turned toward the side the clip's old lens stood on (frameFor's `facing`), so the screen lines are the ones the clip had.

| # | Shot | Film s | Story beat | The test scene copied (file:line) | Sharp |
|---|---|---|---|---|---|
| 1 | `low` | 0.0-2.4 | Corin lowers the blade; Haldor bolts | CAMERA `watch` two-shot (cameraShotsFilm.js:347), 1.1 growing 9% a second until he bolts, then a push .03 | 2 (twoSharp) |
| 2 | `dive` | 2.4-5.2 | behind Bors's shield, drawing (ha-renege) | framedShot on the pair when he is there (cameraShotsFilm.js:326), chest, from the north-west, push .05 | 2 (Haldor, Bors) |
| 3 | `shout` | 5.2-10.0 | "Seize him! Kill that lunatic!" | CAMERA `last` close-up (cameraShotsFilm.js:379), eye height, push .08, 8 degrees off his front; his head's roll in the picture kept under 10 (follow-up) | 1 |
| 4 | `stop` | 10.0-14.2 | Galen: "Stop, my lord!" | CAMERA S1 two-shot: frameFor([galen, haldor], twoShot, frontRight of Galen's own facing; follow-up), 9% a second; his face cheated .35 to the lens; twoSharp (cameraShotsFight.js:210) | 2 |
| 5 | `gal` `gal2` | 14.2-17.8, 21.8-25.6 | Galen, iron; "Give them the land!" | as 3, frontRight, headroom .2 | 1 |
| 6 | `lords` | 17.8-21.8 | the lords of the realms watch | BODY_ACTING S1 `A.lineup(3, 11, bases)` (bodyActingMoves.js:61: each his own stance and idle, no foot or arm move); CAMERA `line` (cameraShotsFilm.js:331): a dolly across .65 m/s | 3 |
| 7 | `throat` | 25.6-26.6 | his hand to his throat (the silence) | as 3, from the old lens's side | 1 |
| 8 | `eyes` | 26.6-27.4 | Galen's unblinking eyes | the closeUp kind at 1.9 (follow-up: his face inside the frame), eye height | 1 |
| 9 | `lords2` | 27.4-28.2 | the lords again | as 6, the twoShot kind .9 from their front-right | 3 |
| 10 | `slam` | 28.2-30.4 | the sword sheathed, the deeds slammed down | framedShot on him from the altar's north, the deeds' place inside (`also`), push .05 | 1 |
| 11 | `give` | 30.4-36.8 | "I, Haldor of Qi, keep my word!" | as 3 | 1 |
| 12 | `gallop` | 36.8-39.4 | two messengers gallop out | HORSE S4 gallop lens (horseRidingMoves.js:508: 2.6 rider-heights off, .37 up, looking at .53, fov 33, half a length ahead), on the path's ground; the second horse .28 s (4 m) behind, not at the first's flank | 2 |
| 13 | `gate1` | 39.4-43.0 | "Wait, he kept a promise made at knifepoint?!" | HORSE S4 canter lens (horseRidingMoves.js:507) on the speaking envoy, north of the lanes | 1 |
| 14 | `gate2` `gate3` | 43.0-51.8 | "If Qi's word is that solid...", "we can trust their banner!" | travelCam from ahead, `aim: 1` (the run comes at the lens; cineShots.js:258), on the speaking envoy, through the gate's opening | 1 |

The banners: in each envoy's right fist, head end up (clip 17's way, `clip17/sets.js` banner(hand)), the reins in the left fist (cineRide `hands: 'left'`).
Left as it was: the dive as `A.dodge('duck')`, the deeds as `G.pickUp`, the slam's tempo, and an INVENTIONS row for the hand at the throat (the audit's lower items; not on the lead's list for this clip).

## Round B-33 (2026-12-15): captions and dialogue cutaways (STORY_CONSISTENCY rules 15-16; `EP/build-critic/captions-dialogue/AUDIT.md`)

| # | shot | time (s) | story | skill / call | figures |
|---|---|---|---|---|---|
| 1 | `gate1` | 39.85-42.95 | the caption `Envoys of the smaller realms  /  小国使节` | rule 16, inside `en-wait1`'s one subtitle | the three envoys |
| 2 | `gate1`-`gate3` | 39.4-51.2 | the envoys | the audit's note: they rode in Qi's azure; each is now in his own realm's colour, his banner's (I20-2; `cast.js` `envoy`) | 3 |

## Round P (2026-12-15): the parity round (the lead's PARITY_ROUND.md; SKILL_CALLS rule 0, the mark)

Every shot's mark as of this round (the share and parity-from-plan read these); "Parity" is what its sheet showed and what was done.

| shot | film s | Mark | Parity |
|---|---|---|---|
| `low` | 0.0-2.4 | copy of CAMERA_SHOTS `watch` | short, missing detail: both kept sharp; the test pulls focus from one to the other in 12 frames. Fixed: rackFocus from Corin to Haldor .45 s in, 12 frames, f 1.2 |
| `dive` | 2.4-5.2 | invented: he dives behind Bors's shield; no test scene holds a dive behind a board | the free kind on the pair, kept |
| `shout` | 5.2-10.0 | copy of CAMERA_SHOTS S14 `last` | short, the lens: Bors's head fills the left third; the test's face is unblocked. Not fixed: he shouts from behind Bors's shield, which the story puts there |
| `stop` | 10.0-14.2 | copy of CAMERA_SHOTS `watch` | short, missing detail: twoSharp keeps both sharp where the test racks focus. Not fixed this round (the stop is Galen's: both faces carry it) |
| `gal` | 14.2-17.8 | copy of CAMERA_SHOTS S14 `last` | as good to the recipe |
| `lords` | 17.8-21.8 | copy of FACIAL_ACTING S5 | short, the lens: 3.5 m off, the dolly showed one lord's face at a time; the test holds the row of faces together, each its own. Fixed: 6.2 m off, the row whole, a slow drift along it |
| `gal2` | 21.8-25.6 | copy of CAMERA_SHOTS S14 `last` | as good to the recipe |
| `throat` | 25.6-26.6 | copy of CAMERA_SHOTS S14 `last` | as good |
| `eyes` | 26.6-27.4 | lens of CAMERA_SHOTS S14 | the close-up kind tighter, on Galen's eyes (was a copy with no scene found) |
| `lords2` | 27.4-28.2 | copy of FACIAL_ACTING S5 | as good on the faces: two lords each his own; the dolly back along the line onto the eldest (B-28) kept |
| `slam` | 28.2-30.4 | copy of ARM_ACTING G7 | was invented; the deeds set down hard by the arm kit's putDown (G7, clip20.js:144), the lens on him with the deeds' place inside |
| `give` | 30.4-36.8 | copy of CAMERA_SHOTS S14 `last` | as good to the recipe |
| `gallop` | 36.8-39.4 | copy of HORSE_RIDING S4 `gallop` | short, the lens: the test's numbers, but this clip's rider-height unit put the rider's head at the frame's top and the horse half again bigger than the test's. Fixed: 3.6 heights off, the look at .6 |
| `gate1` | 39.4-43.0 | copy of HORSE_RIDING S4 `canter` | short, the lens: heads and banner cloths cut at the top. Fixed: 3.4 heights off, the look at .62; the B-33 caption and colours kept |
| `gate2` | 43.0-47.4 | lens of CAMERA_SHOTS `atLens` | was invented (travelCam from ahead); now with atLens's 11-degree tilt; the run at the lens (aim 1) as the test's |
| `gate3` | 47.4-51.8 | lens of CAMERA_SHOTS `atLens` | as gate2 |
