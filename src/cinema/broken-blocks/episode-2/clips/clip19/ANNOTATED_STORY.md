# Clip 19, annotated: the knife at Kestrel (IV.1, 58.6 s since B-35)

- **The beat:** `../../STORY.md` IV.1 (Haldor struts up to Luvale's altar in gilded armour; Corin comes round it and puts his blade under Haldor's chin; Qi's three guards draw; "Choose, Duke of Qi"; "Fine! Fine!").
- **The plan:** the PLAN comment in `timeline.js` (2026-12-11). This file holds the skills fix's round (B-21).
- **Files:** `../clip19.js`, `timeline.js`, `sets.js`, `sound.js`; page `broken-blocks-ep2-clip19.html`; bundle `theater_mode_clips/theater19`.

## Round B-28 (2026-12-14): the skill tests' scenes to the full (NOTES B-28, `EP/build-critic/scene-max/OPPS-clip19.md`)

`T/` = `src/cinema/skillTests/`. 36.0 s, as before; 10 shots: `grab` (2.4 s) is now `grab` 2.2 and `snap` 0.6, `draw` 3.8 is now 3.4. No story change.

**The menu pass** (the list's rows):

| Scene | Beat it fits | Used | Why not |
|---|---|---|---|
| BODY_ACTING S11, the grab (`T/bodyActingMoves.js:489-509`) | `grab`: Corin takes Haldor's sleeve | yes |  |
| CAMERA_SHOTS S11 `snap` (`T/cameraShotsFilm.js:363`) | "Qi's guards draw steel; the air freezes" | yes, `snap` |  |
| SWORD_FIGHT S2 (living guards) | `draw`: the guards hold | no | low row; not this round |

**The round table.**

| # | Shot | Film s | Mark: scene (file:line) and what was done |
|---|---|---|---|
| 1 | `est` | 0-5.2 | invented (framedShot keys, as round B-21) |
| 2 | `strut` | 5.2-10.6 | copy (as round B-21: CAMERA `closeOnRun`) |
| 3 | `gal` | 10.6-13.0 | copy (as round B-21) |
| 4 | `cor` | 13.0-17.6 | copy (as round B-21) |
| 5 | `grab` | 17.6-19.8 | copy (lens as round B-21: CAMERA `watch`) + BODY_ACTING S11 the grab by its beats (`T/bodyActingMoves.js:489-509`): Corin's left arm drawn in, 2 frames, 4 of strike onto the sleeve with a dead stop, hold 4, settle 8 with the elbow folding down; the hand on the sleeve on the frame it was, held to the end. The arm only: with the test's body lean his chest went 6.4 cm onto the blade he raises (grips check) |
| 6 | `snap` | 19.8-20.4 | copy of CAMERA_SHOTS S11 `snap` (`T/cameraShotsFilm.js:363`): a hard cut to the copper blade under Haldor's chin, framed and pushed 5 % a second with an arc of 4, held 10 frames, then a snap zoom of 15 % in 2 frames; the edge rings on the snap (an existing take) |
| 7 | `draw` | 20.4-23.8 | copy (as round B-21: CROWD S3) |
| 8 | `ck` | 23.8-28.0 | copy (as round B-21: FACIAL S2 / CAMERA S14) |
| 9 | `ha` | 28.0-33.0 | invented (the 2026-12-11 lens, as round B-21) |
| 10 | `wide` | 33.0-36.0 | copy (as round B-21: CAMERA `crowd`) |

**Share:** 8 of 10 shots copy a test scene (before: 7 of 9). `est` and `ha` as before.

**B-28 follow-up (2026-12-14):** the grips check found Corin's sword 7.4 cm in his hips at 17.9-18.3 (the hand at the hilt by his hip). The hilt is now held out from the hip (`HIP_C_AT`, I19-2), and his sword is clear; the guards' single samples at 20.7 and 21.4 moved from their hips to the pommel in the chest (5.0 cm) and are left: their draw path needs more than a small change.

## Round B-21 of the group C skills fixer (2026-12-14): the draws as body beats, the strut, Corin's lock-in, every lens from the camera kit

The audit: `EP/build-critic/skills-audit/group-C/AUDIT.md` (clip 19). Sheets: `EP/build-critic/clip19/skills-fix/`.

| # | Shot | Film s | Story beat | The test scene copied (file:line) | Sharp |
|---|---|---|---|---|---|
| 1 | `est` | 0.0-5.2 | the party up the path, Luvale at the altar | framedShot, a key at each end from the north-west, the lens 5.5 m up over Luvale's two swordsmen (cameraShotsFilm.js:326-333) | 3 (Haldor, Lucian, Corin) |
| 2 | `strut` | 5.2-10.6 | the strut; the chest puffed out on E.PUFF | CAMERA `closeOnRun` (cameraShotsFilm.js:326): keys every 7 frames, chest, frontLeft, then a key growing .05 a second; the puff: an `A.act` beat (BODY_ACTING S2, bodyActingMoves.js:160) into heroStand's chest (cineActing.js:82) | 2 (Haldor, Galen) |
| 3 | `gal` | 10.6-13.0 | Galen | CAMERA `last` close-up (cameraShotsFilm.js:379), push .08, headroom .2 | 1 |
| 4 | `cor` | 13.0-17.6 | Corin round the altar's east end to Haldor's side | `closeOnRun` keys on Corin's heading (side -70), the last key on the pair from the grab's side (the same screen line) | 2 (Corin, Haldor) |
| 5 | `grab` | 17.6-20.0 | the blade up under his chin | CAMERA `watch` two-shot (cameraShotsFilm.js:347), 1.3 growing 9% a second; twoSharp (cameraShotsFight.js:210); Corin's raise: two `A.act` beats (chain, then `swing`) through the hip pose and the solved blade, no overshoot (the point within 1 cm, I19-3) | 2 |
| 6 | `draw` | 20.0-23.8 | Qi's three guards draw, each on his own frame (E.DRAW 20.45, 20.8, 21.15) | CROWD S3 (crowdShotsFilm.js:320-322): frameFor on the three, `weapon: 1`, Haldor and Corin `also`, truck .12 and push .03 arc 1.5; each draw three `A.act` beats (hand to hilt, out with `swing`, to the guard) through the same sword-kit poses | 3 (the guards) |
| 7 | `ck` | 23.8-28.0 | Corin's lock-in: "or give this altar your blood", "Choose, Duke of Qi" | FACIAL S2 / CAMERA S14 (cameraShotsFilm.js:379): the closeUp kind with its 10-degree tilt, frontLeft, push .08; his face: resolve, fury .7 on "blood", resolve on "Choose" | 1 |
| 8 | `ha` | 28.0-33.0 | "Fine! Fine!" | the 2026-12-11 lens kept (from his open north side over the altar), push .05; focus on his eyes | 1 |
| 9 | `wide` | 33.0-36.0 | the company | CAMERA `crowd` (cameraShotsFilm.js:333): crowdHold .62, crane up .45 m/s, along .2, pan 0, from the south-east | 3 (Haldor, Corin, Lucian) |

The blade through the chest (the audit: qg0 2.2 cm at 20.7, qg1 9.3 cm at 21.1, qg2 3.4 cm at 21.4): the draws are now `swing` beats (the shoulders and wrists mixed as turns); measured on the bundle after the change, see BUILD.md. Follow-up: the grip at the hip, where the draw starts, set lower (`HIP_AT` y .40, was .44) so it is below the breastplate: the box test over every frame of the three draws reads zero (nearest 3.2 cm outside).

## Round B-33 (2026-12-15): captions and dialogue cutaways (STORY_CONSISTENCY rules 15-16; `EP/build-critic/captions-dialogue/AUDIT.md`)

| # | shot | time (s) | story | skill / call | figures |
|---|---|---|---|---|---|
| 1 | `est` | 0.2-3.7 | the caption `Kestrel · the peace altar · 681 BC  /  柯 · 盟坛 · 公元前681年` | rule 16 | (the altar, both parties) |
| 2 | `field` | 20.4-21.9 | "Give Luvale back her stolen fields," (ke-knife p1) | rule 15, the audit's high row: Qi's azure banner planted in a strip of Luvale's wheat by its highway, two of Qi's swordsmen on guard (their shields, no swords out), the field's farmer walking away down the road, head down (FACIAL grief; cineGait's planted feet); no arm moves, the story names none (the audit's straight-arm order is not used); a pocket (`flashes/field.js`); `draw` 3.4 -> 1.9 and the draws 1.5 s later; STORY IV.1's dated note | 3 |

## Round P (2026-12-15): the parity round (the lead's PARITY_ROUND.md; SKILL_CALLS rule 0, the mark)

Every shot's mark as of this round (the share and parity-from-plan read these); "Parity" is what its sheet showed and what was done.

| shot | film s | Mark | Parity |
|---|---|---|---|
| `est` | 0.0-5.2 | copy of CAMERA_SHOTS `crowd` | was invented (a free high wide); now with the crowd test's crane over the company (up .45 m/s, along .2) on the same framing, the B-33 caption kept |
| `strut` | 5.2-10.6 | copy of CAMERA_SHOTS `travel` | the mark named closeOnRun, which the menu does not list: it is the first half of `travel` (cameraShotsFilm.js:328, 353) |
| `gal` | 10.6-13.0 | copy of CAMERA_SHOTS S14 `last` | as good to the recipe (the tilted close-up, pushed); the sheet's test span runs over other test shots |
| `cor` | 13.0-17.6 | copy of CAMERA_SHOTS `travel` | as strut: closeOnRun keys on Corin's heading |
| `grab` | 17.6-19.8 | copy of BODY_ACTING S11 | short, the lens: behind Corin's shoulder his back hides the hand on the sleeve; the test's side lens holds both whole. Tried (after/02-grab.jpg): the side lens puts Bors, beside them, across two thirds of the frame; the B-28 two-shot kept |
| `snap` | 19.8-20.4 | copy of CAMERA_SHOTS S11 `snap` | as good on the snap zoom; nearer than the test (the blade at his throat is the subject) |
| `field` | 20.4-21.9 | invented: Luvale's stolen field, the cutaway the story names (STORY IV.1, B-33); no test holds a taken field | the lead approved it in B-33 |
| `draw` | 21.9-23.8 | copy of CROWD_SHOTS S3 | short, the lens: Haldor and Corin in the frame made all five small and sharp; the test holds the three whole and close. Fixed in part: standThree on the guards (knee, frontLeft, fov 40, the roll): two draw big in the frame, each at his own moment; the altar's corner takes the left third |
| `ck` | 23.8-28.0 | copy of FACIAL_ACTING S2 | as good: the close, the Dutch tilt, the scowl; Haldor's shoulder at the left is the story's (the blade at his throat) |
| `ha` | 28.0-33.0 | copy of CAMERA_SHOTS S14 `last` | was invented (the 2026-12-11 fixed lens); now S14's recipe whole: his face big and tilted, Corin's blade across his chin |
| `wide` | 33.0-36.0 | copy of CAMERA_SHOTS `crowd` | short, the lens: from behind the guards, their backs to the lens; the test's company faces it. Not fixed: the wide is on the three at the altar, which the guards face |

## Round B-44 (2026-12-17): the war years as flashes of battles (the user, on clip 19 at 0:05, `war3`)

The user: "this scene doesn't make sense. It should be showing flash shots of battles, but instead just soldiers running without weapons. The line is about 3 years of wars, not a running contest." The crowds of B-35 hid every sword and board and only ran. Now 0-8.17 s is eight flashes of eight battles, each its own place, hour and weather (sets.js e2War19a-e), every man armed, Qi winning at a cost, ending on Luvale beaten. `est` still starts at 8.17 s. Menu pass (SCENE_MENU group 1, 3, 4, 6): used the foot melee, the board-then-cut pair, the man lost, the riders and the rout, the fall to the knees; not used: the arrow volley (ARCHERY S3-S4 is a 38 KB scene of its own; left out), the 9-frame flash montage (the fights are read at 0.6-1.5 s each, as CAMERA_SHOTS 13's median asks).

| Shot | Film s | Line | What is seen | Mark (restaged, never invented) |
| --- | --- | --- | --- | --- |
| war1 | 0.00-1.13 | "Three years, Bors—" | caption; a clear morning, the east fields: Qi's three ranks and Luvale's three fight across two metres, every man his own blow, from the line's end at chest height, pushing in | ARMY_RUSH_BATTLE's crowd of fighting copies (cineArmyBattle.copyPose `attack`), CROWD_SHOTS S5 `rushGrass`'s ground-level lens (`meleeLine` in battle.js) |
| duelA | 1.13-1.73 | "battle after battle!" | a dusty afternoon, the south fields: a Luvale man's diagonal cut laid on a Qi man's board, a melee line behind them | SWORD_FIGHT S6 / ARMY_RUSH_BATTLE F1 `boardThenCut` (episode 1's clip17/fights.js, as clip 14's close fight), the army-rush `fightCam` two-shot (`fightLens`) |
| duelB | 1.73-2.53 | (same) | the same fight over the Qi man's shoulder: his level cut answers, the Luvale man goes over backwards where he stands, his sword let go | SWORD_FIGHT S10 `goDown 'back'`, `dropPath`'s twin; ARMY_RUSH F1 |
| cost | 2.53-3.33 | (same) | a cold dawn mist, the middle fields: a Luvale cut beats a Qi man's board aside and cuts into him; the Qi man folds where he stands, sword and board let go (Qi wins, but pays) | ARMY_RUSH_BATTLE F4 `a man lost` (`boardThenStruck`), `goDown 'fold'` |
| riders | 3.33-4.47 | (same) | a golden dusk, the far east fields: Qi's riders at the gallop, swords up, at Luvale's braced line, shields up | HORSE_RIDING S9 / ARMY_RUSH S9 riders (CROWD_SHOTS `riding` crowd, clip 12's upright sword), CAMERA_SHOTS S6 `travelCam` beside a charge |
| rout | 4.47-5.47 | "And at last Luvale is on her knees." | an overcast evening, the north fields: Luvale's line breaks, her men run with swords in their fists or thrown down, Qi's armed ranks after them | CROWD_SHOTS S8 `fleeing` / `advancing`, `rushOne`'s lens (as B-35, now armed) |
| knees | 5.47-6.97 | (same) | a Qi man's level cut; the Luvale man goes onto his knees and stays there, head bowed, sword let go in the grass; Qi's ranks after the runners behind | SWORD_FIGHT S10 / BODY_ACTING S16-S17 `goDown 'knees'` (stay, drop), `boardThenCut` |
| bnr | 6.97-8.17 | (same) | Luvale's banner thrown down in the grass, the lens on the ground behind it, the rout over it | CAMERA_SHOTS S8 `inside` (as B-35) |

Sound (clip19/sound.js, on the pictures' hits; clips 13-17's recordings): ls14-hack on the melee; swords-shields-2 and c15r4-bash on the board cut (duelA 1.5 s); c16-steel + c16-grunt on each body cut (duelB 2.0 s, cost 2.7 s, knees 5.7 s); c17-fall on the falls; ls16-gallop, c15r10-warhorn and ls16-roar under the riders; ls16-rout and ls16-charge on the rout; c15r4-bash and c16-steel for the knees and the dropped sword; ls15-rout and the banner on bnr. The bed of the years (roarbed, war drums) runs under all.
Carries over: tre, trudge, plant and everything after are as B-35; `ha-boast` and `ga-cost` are untouched.

## Round B-35 / B-36 (2026-12-15): the war's background shown, the dagger a surprise, Luvale in force (NOTES B-35, B-36; STORY IV.1-IV.2)

The user (B-35): show that Qi beat Luvale after many costly battles and took some of her land, with shots, not words; and the knife a surprise at the signing, Haldor 得意洋洋. (B-36): "Luvale has army there too". The clip is 58.63 s (23 shots). Every shot's mark (SKILL_CALLS rule 0):

| Shot | Film s | Line | What is seen | Mark (restaged, never invented) |
| --- | --- | --- | --- | --- |
| war1 | 0.00-2.33 | ha-boast "Three years, Bors—" | caption "Luvale's border · 684–681 BC"; a clear morning, Qi's azure ranks (5x9) driving into Luvale's (4x9), which break and fall back | CROWD_SHOTS `advancing`/`fleeing` over army-rush-battle's makeUnit (the ARMY_RUSH_BATTLE test's rush), the lens side-on at chest height (CROWD S9) |
| war2 | 2.33-4.47 | "battle after battle!" | a dusty afternoon on the south fields: Qi's line charging west at the lens | copy of CROWD S6 `rushOne` (the lens 11 m ahead, gaining) |
| war3 | 4.47-6.37 | "And at last Luvale is on her knees." | an overcast evening, the north fields: Luvale's men running west, Qi's ranks after them | CROWD S6 `rushOne` on the rout |
| bnr | 6.37-8.17 | (same) | Luvale's banner (I6-1) thrown down in the grass, the rout coming over it | CAMERA S8 `inside` (the lens on the ground behind it) |
| est | 8.17-10.60 | "Today Lucian signs his border fields over to me!" | caption "Kestrel · the peace altar · 681 BC"; from behind Qi's party high on the south slope: the altar, the treaty on it, Lucian and his guard, and Luvale's host drawn up at the hill's north foot (B-36) | CAMERA S1 establishing (a held wide, pushed 3%/s) |
| strut | 10.60-13.70 | (end of ha-boast) | the strut and the chest out (B-21, kept) | BODY S2 beat |
| gal | 13.70-17.40 | ga-cost "Three years of victories..." | Galen's wince (kept, level) | FACIAL S5 / CAMERA S14 `last` |
| tre | 17.40-19.30 | "...paid for with our gold" | Goldport's treasury, three of its five gold blocks gone | clip 22's `fTre` lens (CAMERA hold) |
| trudge | 19.30-21.20 | "...and our men." | three of Qi's wounded trudging home down Luvale's highway, heads down | CROWD S3 `standThree` (clip 15's trudge) |
| plant | 21.20-23.40 | "A costly strip of wheat." | Qi's banner just driven into Luvale's border wheat, still rocking, its guards at their posts | flashes/field.js (I19-7) |
| stamp | 23.40-26.70 | | Haldor stamps Qi's seal on the treaty with a flourish, then his flat hand slides the sheet across to Lucian | ARM_ACTING G7 `putDown` (clip 18's stamp), the push as G7's world keys |
| luc | 26.70-28.30 | | Lucian grey-faced, his eyes on the treaty; he does not touch it | FACIAL grief; CAMERA S14 `last` level |
| cor | 28.30-32.00 | | Corin steps out of Lucian's guard and round the altar's east end to the treaty at Haldor's side | onWalk (B-21, kept), walked (cineGait) |
| gloat | 32.00-34.60 | ha-gloat "Go on, sign it—nice and clear..." | Haldor leaning back, hand on his buckle, grinning; Corin bent at the left | CAMERA S14 `last`, level (not rage: no Dutch) |
| sign | 34.60-36.70 | (same) | Corin bent over the treaty, his hand to Luvale's seal as if to sign | lens of G7 (the reach) |
| gloat2 | 36.70-40.73 | "Ha! At last, Qi wins!" + laugh | the laugh out to Lucian, to the moment Corin's hand leaves the seal (B-35b: from 40.73 the shot is `gloat3`) | CAMERA S14 `last` |
| grab | 41.83-42.43 | ke-knife "Give Luvale back..." (from 41.63, over gloat3) | the grab on the sleeve, landing at 41.90 (cut on the action) | BODY S11 grab |
| snap | 42.43-43.03 | | the blade at the chin | BODY S11 snap |
| field | 43.03-44.53 | "...her stolen fields," | the farmer walking away (B-33, kept) | flashes/field.js |
| draw | 44.53-46.43 | "or give this altar your blood." | Qi's three guards draw, each on his own frame | CROWD S3 `standThree` (kept) |
| ck | 46.43-50.63 | "Choose, Duke of Qi." | Corin's face (kept, level) | CAMERA S14 |
| ha | 50.63-55.63 | ha-ke | Haldor gives in (kept, level) | CAMERA S14 |
| wide | 55.63-58.63 | | the company over the heads; Luvale's host at the hill's foot beyond (B-36) | CAMERA `crowdHold` (kept) |

Staging notes (what the kit could not do, told to the lead): no two-handed planting move is in the arm kit, so the planting is shown as its moment after (the banner rocking where it was driven in); Corin's hand goes to Luvale's seal but does not lift it (his hand comes up with the dagger instead, and the seal stays on the altar for the seam); the laugh is cut off by the blade (the cut take `ha-gloat-cut`). The dagger (I19-12) has no scabbard and is not seen until 40.83 s.

## Round B-35b (2026-12-15): the coordinator's five notes on the B-35 cut

| Shot | Film s | What changed | Mark |
| --- | --- | --- | --- |
| trudge | 19.30-21.20 | the three walk slowly (0.5-0.6 m/s), bent (lean .2-.28), heads down, pain and exhaustion (`groggy`) at full | CROWD S3 `standThree` (kept); FACIAL pain / groggy; cineGait route |
| stamp | 23.40-26.70 | the lens at the altar's height across it: the seal's fall onto the sheet reads, his face over it | copy of ARM_ACTING G7's table lens |
| sign | 34.60-36.70 | from Lucian's side at the altar's height: the treaty and Luvale's seal in front, Corin's hand closing on the seal, Corin bent at the right, Haldor gloating above | copy of ARM_ACTING G7's table lens |
| gloat2 | 36.70-40.73 | the laugh, to the moment Corin's hand leaves the seal | CAMERA S14 `last` (kept) |
| gloat3 | 40.73-41.83 | (33 frames; B-35b re-time, the coordinator's order) Haldor's frame from Corin's side, a little low. Still laughing (ha-gloat-cut2, the take cut mid-laugh at 9.85 s), he turns to Corin, who steps to his side by 41.03; the bronze blade comes up into the frame in front of his chest at 41.0 and rises for 9 frames, a 4-frame glint at 41.15, to stop under his chin at 41.28; the laugh is cut on its arrival, the grin goes, and the alarm is there 4-8 frames later with his head going back (BODY_ACTING's reaction, hit at 41.45); held to the cut | CAMERA S14 `last`, level, a slow push (10% a second) |

Also: the dagger is the game's golden sword tinted bronze (a metal colour with the picture's light edge), not the copper sword that read as wood; Haldor's start at the blade is BODY_ACTING's reaction beat by its timing at a third of its size (was a whole-body tip of about 30 degrees), and his gloat a chin-up, not a lean; Corin signs from (3.42, 2.5), 1.36 m from Haldor (was 1.19). The dagger is hidden until the fist is at its low pose (40.87), the blade out to his right, so it never passes through his own arm or head. Bors's walk up (5.8-13.4) bends east through (3.7, 8.3), 1.2 m off qg1 (straight, their arms crossed 12 cm at 10.4-11.0, the coordinator's sweep); Haldor is turned to Corin by 41.03 and Corin is at his side by 41.03 (B-35b re-time), so the blade rises in front of Haldor's chest, in his frame; the dagger poses keep Corin's left arm at rest until the grab (the sword kit's ready pose held it forward, 11 cm into Haldor's forearm). Qi's guards wear their sheathed swords slung back 43 degrees (the scout's new WORN test: hung straight down, the 0.98 m blades went 30 cm into the platform).

## Seam to clip 20 (B-36, 2026-12-15): the last frame, 58.63 s, for clip 20's builder

All places are Kestrel's own coordinates (x east, z south; `placeAt2('kestrel', ...)`, the place at world (4192, -1520)); the platform's floor is y 10 (`F`, clip19/sets.js), the altar's top y 11 (`ALT_TOP`), the altar's blocks x -2..2, z -1..1. A yaw is the figure's (0 faces north, -z; `yawTo` in clip19.js). Constants are in `src/cinema/broken-blocks/episode-2/clips/clip19.js` unless named otherwise; times in `clip19/timeline.js` `E`.

| Who / what | Place on the last frame | Pose |
| --- | --- | --- |
| Haldor | `HAL` (2.30, 3.30), the altar's south side, west of Corin | facing Corin (`yawHC`, east, a little north), his chin up off the point, a small recoil held (`haldorBody`, `FEAR_ACT`: BODY_ACTING's reaction beat at a third of its size), face `fear` 1 on Corin; left hand off the buckle and at rest since `E.GRAB`; right arm at rest, its sleeve in Corin's left fist |
| Corin | `COR` (3.55, 3.15), at Haldor's right side | facing Haldor (`yawCH`, west, a little south); right fist up with the dagger (the game's golden sword cut to .5 m and tinted bronze, `armWith(corin, DAGGER.item, DAGGER.length, ...)`; its look in ONE place for clip 20: `clips/clip19/dagger.js`, `DAGGER`, `createDagger(hand)`, `dressDagger(sw)`, `daggerGlint(sw, k)`), its point under Haldor's chin within 1 cm of the mark (`BLADE_C`, solved in `solveBlade` at `E.BLADE1 + .8`, after his recoil has settled; `BD`, `TIPD`; B-35b: the mark 1.2 cm under the head block's underside and 1.5 cm in from the face, so neither the point nor the blade goes into his head or chest); left fist on Haldor's right sleeve (`sleeve()`, BODY S11's grab, held to the end; B-35b: on the sleeve's surface on Corin's side, 20 cm up the forearm from the hand and `SLEEVE_OUT` .09 off its axis, bearing down 1 cm; clip 20's copy had the fist 8 cm in the forearm); face `resolve` 1 |
| Lucian | `LUC` (0.60, -2.30), the altar's north side | facing south (`SOUTH`) across the altar, standing at rest, face `alarm` .35 on Haldor; he has touched neither sheet nor seal |
| Galen | (0.40, 6.20) (route `wG`) | facing north (yaw 0), at rest, face `alarm` .5 on Corin |
| Bors | (4.40, 5.90) (route `wB`) | facing north (yaw 0), at rest, face `alarm` .6 on Corin |
| Qi's three guards | `QG`: (-1.9, 6.8), (2.6, 7.7), (6.2, 6.5) | facing north (yaw 0), swords drawn and held at guard (`guardQ`; drawn at `E.DRAW` 44.58 / 44.93 / 45.28), faces fury / alarm / contempt on Corin |
| Lucian's guard (B-36) | `LG`: (-1.0, -2.6), (-2.5, -3.1) behind Lucian facing south; (-5.6, -5.4), (5.6, -5.4), (-6.2, 0.6), (4.8, -4.4) each facing the altar's middle | standing, their swords as the cast page carries them (not drawn) |
| The treaty (I19-8, copy of I20-1) | flat on the altar's top, its middle at `T_B` (2.10, 1.40), turned `TREATY_YAW` .08 rad; .42 x .3 m, its rolled edges at z ±.16 from its middle | where Haldor slid it toward Lucian (`treatyAt`, from `T_A` (2.10, 1.72)) |
| Qi's seal (I19-9, gold cap) | standing on the treaty at `T_B + QS_OFF` = (2.02, 1.45), its middle at `SEAL_Y` (y 11.10) | stamped at 24.0 s (`DOWN`); nobody holds it |
| Luvale's seal (I19-9, teal cap) | standing on the altar at `LSEAL` (2.72, 1.70), its middle y 11.09, turned -.2 rad | never lifted: Corin's hand went to it and came up with the dagger instead; it is on the altar, not in his hand |
| Luvale's host (B-36, I19-11) | two blocks of 6 ranks of 12 at the hill's north foot, the front ranks at z -38.5 and the rear at about -45.5; west block x -19.4..-6.6 (anchor (-13, -38.5)), east block x 5.1..17.9 (anchor (11.5, -38.5)); Luvale's path between them clear; two Luvale banners planted at (-6.2, -37.0) and (4.8, -37.0) | facing south up the hill, standing; each man on the ground under his feet (`kestrelHeight` + `G0`); `clip19/war.js` `kestrelHost` (spacing 1.16, rowGap 1.39, jitter .2, seeds 81 / 82, clip 6's `luSwordsman` / `luShield` templates via `warCast().hostFoot`) |
| The lens | `wide`: CAMERA `crowdHold` from the south-east over the heads, craning up .45 m/s | the host is seen beyond the platform at the top right |

Files: `clips/clip19.js` (places, routes `wH` `wC` `wG` `wB` `wQ`, `LG`, the treaty and seals `treaty` `sealQ` `sealL` `things()`, the blade `solveBlade`), `clips/clip19/timeline.js` (`E`, `END` 58.633), `clips/clip19/war.js` (`kestrelHost`), `clips/clip19/sets.js` (`F`, the world), episode 2's `sets.js` (`kestrelHeight`, `G0`).
