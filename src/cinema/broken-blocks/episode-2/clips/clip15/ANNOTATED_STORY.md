# Clip 15, the plan: the third drum and the countercharge (III.5)

- **The film:** *The Age of Broken Blocks*, episode 2, *Honor the Emperor*. Clip 15 of the re-made Battle of Longspoon (NOTES B-06, B-09, B-10), the full order with a critic round, 2026-12-12.
- **The story:** `STORY.md` beside this file (III.5 word for word, what it names, this clip's two dated changes).
- **The battle:** one record for clips 12-16, `../clip12/battle.js`, played once by `cineArmyBattle`; imported, never changed. This clip is its seconds 70 (Qi's third drum) to 96 (the rout). `BATTLE-CHANGES.md` change 1 is built on: the 21 riders the arrows took lie where the record has them and their horses stand, four of them inside Luvale's line.
- **Length:** 55.5 s, 1665 frames at 30 a second, 24 shots (2026-12-12 takeover, change 2: Luvale's drum on the screen 6.7 s, B-06). No fade at either end; the first frame is the battle's 70, the last its 96.
- **The battle's clock.** The two lines need 18 s and the battle gives the time before Luvale's drum 9.6 s. So every shot has its own battle time (`timeline.js` `BT0`): before Luvale's drum a shot shows either a place where nothing of the record moves (Qi's drums and the two who lead Qi, 118 m from the fight; Corin's drum and the crouched reserve) or a stretch of the record in order (the gasping men 68.7-72, the walk to the boards 72.6-75.2). From Corin's first blow (film 32.7 s, the battle's 79.6) the film runs at the battle's own speed to 96; three pairs of shots look at two places at about one time (the cut and the flank, the three who run and the rear).
- **Who is a full figure:** Haldor, Bors, Lucian, Corin; two of Qi's drummers; three of Qi's foot (they gasp, and later run); three drummers of Luvale's row (two sticks each); three of Luvale's reserve (they leap, one makes the cut); one bearer of Qi's.
- **Change 2 of the battle (landed 19:45, built on 2026-12-12 evening):** Lucian stands on foot at the command drum's west (`MARKS.lucianDrum`) and Corin at its north (`MARKS.corinDrum`), their horses riderless at their marks; Corin leaves the drum at `PT.toHorse` 84.2, after the last shot that sees it (`gates`, which ends there), and no lens sees the two between 84.2 and their riding out at 92.3. Qi's foot is spent by the record's `spentOf` (leaning, breathing, heads down); the bogged horse plays the record's `bogAct` and is sunk to the knee in the mud; every rider of Qi's is drawn from `horseOf`: in the saddle, or on foot or fallen beside his loose horse (the 8 the reserves cut out of the saddle 89.6-96, the 3 shot, the 6 who got down); the record's arrows (`arrowAt`) and the archers drawing to their own arrows (the volleys at 85.0, 88.2, 91.0). Everyone else is an instanced copy of the cast's own figures, where the record has him.

## B-40 (2026-12-16, the clip 15 builder): the rout's lens shook

- **The note:** the user, on `rout` at 1:05: "the camera shakes in an unnatural way here".
- **The cause:** `routCam` followed `routMass`, the median x and z of Qi's running men (speed 3 or more), taken anew every frame.
  - The median hopped from one man to another as men crossed that speed or overtook each other.
  - `overTheMass` set the lens at that point less `back`, and `deepLens` aimed 10 m past it, so both the lens's place and its aim jumped.
  - The lens's speed went from 2.6 to 62 m/s between frames on a 13.3 m/s glide; its velocity changed by up to 107 m/s in one frame.
  - The army-rush test's S24 follows a planned track (`routOf(...).mass`). The per-frame median was this clip's own invention.
- **The fix (I15-36):**
  - **`rout` and `chase`:** `steadyLine` samples the middle every 0.5 s and fits a straight line, which the lens follows. The rout's lens now glides at 12.6 m/s, its velocity changing by 0.04 m/s or less a frame. The chase's mean of the ridden horses gets the same line.
  - **`leap`:** the S9 lens over one horse changed its velocity by up to 6.7 m/s a frame. With the horse's place and heading averaged over 0.5 s (`calm`), it now gains steadily from 7.5 to 14 m/s, changing by 0.74 m/s or less a frame.
  - **`struck`:** the lens stopped from 17.6 m/s in one frame. It now brakes evenly over 0.4 s, 1.5 m/s a frame.
  - The framing, heights and numbers are unchanged.
- **What is left:**
  - the shake of `impactCam`'s hits (`thun`, `cho`, `cut`, `rear`, `meet`, `struck`, `felled`);
  - `thru`'s planned pass, which speeds from 8 to 29 m/s and back to 7, smoothly.
- **The measure:** `EP/build-critic/clip15/b40/lenspath.mjs` reads every frame's lens from the page's camera and gives, for each shot, its speed, the change of its velocity and of its turn. The numbers are in `lens-before.out` and `lens-final.out`.

## B-27's second round and B-32 (2026-12-15, the clip 15 builder): what changed in the table below

The lead's five fixes on the B-27/B-28 bundle, and the user's B-32 ("don't use the word kill. Replace with defeat"). These rows replace the same rows of the table below; the rest stands. **68.1 s, 34 shots.**

| Shot | Clip s | Battle s | What changed | Test scene, file:line |
|---|---|---|---|---|
| ha1, ha2 | 6.3-11.15, 11.15-12.9 | | B-32: the new take `ha-drum3b` (6.33 s, was 6.09): "...Beat the drums a THIRD time! Defeat them ALL!", ZH 给寡人把他们全部击败！; `ha2` from 0.45 s before "Defeat" as it was before "Kill"; the sword's beats, the head turns and the sword's sound on the new phrases. Corin's last ZH 骑兵——冲锋！ | (kept) |
| trudge | 12.9-15.5 | 73.6-76.2 | the spent men spread in this shot only (I15-35): of the 95 in its frames, 118 pairs under 0.9 m before, 10 after (least 0.66 m); nobody it sees within 4.1 m of the lens (was 2.85) | (kept) |
| leap | 45.3-47.0 | 84.2 | ARMY_RUSH S9's lens on the rider, distance, step out and height that see nobody close (I15-34): luC4:0, 3.3 of his heights ahead, 0.6 out, 1.3 up; no belly over the lens, the barded horses stay at the frame's foot | ARMY_RUSH S9 (armyRushBattleMoves.js:157) |
| cut | 48.6-50.5 | 86.5 | the blow, the cutter's gallop and the bearer's mark moved 5.4 m to where the test's cut5 lens sees nobody close (I15-32): 6.6 m back, 1.4 out, 4.2 m up (from 1.75 m Qi's host stood in it); the bearer's run 9.7 m (was 13.7) | horseRidingMoves.js:552 (cut5) |
| meet, clash, struck | 55.9-57.85, 57.85-58.85, 58.85-60.45 | 92.4-94.35, 94.35-95.35, 95.35-96.95 | one run of the battle: clash 1.0 s (was 2.0), struck from where clash ends (it went back 0.9 s and troop1 rode again); meet from 1.8 s before Yul's blow. Struck's lens holds once the rider is hit and turns down after him (it went into his horse when it pulled up), on the side the meeting's riders leave clear | first7, clash7, struck4 (horseRidingMoves.js:546, 547, 527) |
| draw | 60.45-61.65 | 91.3 | the draw, the loose (0.9 s in) and the arrow leaving, all in the shot; the flank archer (luC0:2) and the side of him chosen so nothing crosses between the lens and the bow: the test's draw3 at 4.2 m out, 2.6 m ahead | draw3 (horseRidingMoves.js:523) |
| felled | 61.65-63.7 | 92.1 | from 0.35 s before the arrow strikes (the arrow is seen twice across the cut, 0.3 s) | down4 (:528) |

## B-27 and B-28 (2026-12-14, the clip 15 builder): the round table

The user's notes B-27 (men through men; men and horses popping in and out; the riders' swords; more of the horse-riding and archery tests at the end) and B-28 (the skill tests' scenes wherever they fit). **68.1 s, 34 shots.** Kinds: **copy** = the test's scene and lens by its numbers; **crowd** = the record as it is, the lens moved off anyone it would stand in (never anyone hidden); **invented** = this clip's own (rows I15-28 to I15-33 in `../INVENTIONS.md`).

| Shot | Clip s | Battle s | Beat | Test scene, file:line | Sharp | Kind |
|---|---|---|---|---|---|---|
| d3 | 0.0-3.0 | 70 | Qi's third drum, ragged | DRUMMING (kept) | 2 | copy |
| gasp | 3.0-6.3 | 70.3 | three spent swordsmen, apart, each gasping his own way | BODY_ACTING's idle lineup (bodyActingMoves.js:61: hitch/lookDown, chinUp, shiftFoot) on cineActing's fitted hunch, leanOnWeapon, restStand; faces by faceScript | 3 | copy; the spot invented (I15-28) |
| ha1, ha2, trudge | 6.3-15.5 | 71.6-76.2 | Haldor's sword; Bors at rest; the foot trudging | kept | 1-3 | as before |
| sees | 15.5-17.8 | 75.2 | "his eyes flash like flint" | FACIAL_ACTING S2 (facialActingFilm.js:281; beats 133-135, WRY 102): 3.0 to 2.5 m, ground + 1.18, fov 28, roll .21 | 1 | copy |
| rip | 17.8-20.6 | 76 | the cloth ripped off | kept | 1 | as before |
| c1, f1, lu, f2, c3, f3 | 20.6-28.4 | 76 | Corin's three lines, each over one of Qi's tiring drums | DRUMMING S9, S10, S11 (drummingMoves.js:107-109); his face at each line's start | 1-2 | copy |
| res to drm | 28.4-43.7 | 76 to 88 | the reserve; the drums uncovered; "Cavalry, RIDE!"; the chorus; the gates | kept | 1-3 | as before |
| rise | 43.7-45.3 | 82.4 | the hidden cavalry sits up and pushes off | MAGIC_VFX S17 (magicVfxStory.js:75) + HORSE_RIDING II `start` (horseRidingStory.js:62; lens horseRidingMoves.js:511) | 1 | copy |
| leap | 45.3-47.0 | 84.2 | the cavalry through the gap | ARMY_RUSH S9 (armyRushBattleMoves.js:157) | 1 | crowd |
| thru | 47.0-48.6 | 83.7 | a champion out at the gallop, his sword upright (`armedCarry`) | ARMY_RUSH S7 (armyRushBattleMoves.js:153) | 1 | crowd |
| cut | 48.6-50.5 | 86.5 | the cut from the saddle that takes the bearer | HORSE_RIDING's cut (horseRidingMoves.js:63-73, guard 77-78) | 2 | copy |
| wheel | 50.5-52.3 | 91.7 | Qi's last riders come on | HORSE_RIDING VII `groups7` (horseRidingMoves.js:544; the act 262-291) | 0 | copy |
| run3 | 52.3-53.7 | 89.0 | three of Qi run at the lens | kept | 3 | crowd |
| rear | 53.7-55.9 | 89.4 | Haldor's horse rears | kept | 1 | as before |
| meet | 55.9-57.4 | 93.1 | the troops meet: Yul's blade on the Qi rider's board | `first7` (horseRidingMoves.js:546); the blow by solveBlow (447-475) | 2 | copy |
| clash | 57.4-59.4 | 94.4 | the troops pass through each other; riders knocked off, most of them Qi's, their horses running on | `clash7` (:547); the falls by R.unseat as act VI's `fall6`/`on6` | 0 | copy |
| struck | 59.4-60.7 | 95.5 | a Qi rider shot from his horse by a mounted archer | `struck4` (:527); Ren's shot (act VII 382-395) | 1 | copy |
| draw | 60.7-61.9 | 90.8 | a mounted archer draws at the gallop; the loose is heard at the cut | `draw3` (:523); cineArchery createArcher, solveShots | 1 | copy |
| felled | 61.9-63.7 | 92.1 | a Qi swordsman goes down where he stands, the arrow in him | `down4` (:528); AR.stagger and fallBackward (archeryMoves.js:60-64) | 1 | copy |
| rout, chase | 63.7-68.1 | 91.6, 94.2 | the rout; the chase | CROWD_SHOTS S7 (kept) | 0 | crowd |

- **Nobody vanishes (VANISH.md's five, all gone):** no THIN, no per-frame ROOM cull, no HIDE sets, no hero shown only in his own shot, no per-shot army table. Every army draws its whole list in every shot; `lensCull` (cineCrowd.js) cuts only what is out of the frame. A man of the record drawn as a full figure (the cut's two, the rise's rider, the meeting's four of Luvale, the archer) is that figure at every battle time (`KIT_IDS`).
- **A lens never takes anyone away:** every shot's lens is measured against the record every 0.1 s (0.75 m round a man, 1.5 m round a horse, and the three who gasp); a lens someone walks into is moved for its whole shot, sideways, up or in (the `lens room` log).
- **Room round everyone:** the three who gasp stand 2.4-3.4 m apart on a spot 1.6 m from every man and 2.3 m from every horse of the record (battle 70-97); the meeting's eight ride the test's lanes (1.1-1.38 of `passLane`), the four of Luvale chosen together so their ways in keep 1.5 m from each other and from the record.

## Round 04 of the Opus Longspoon builder (2026-12-13 20:15): the lead's notes on round 05

| Beat | Test scene, file:line | In the clip |
|---|---|---|
| `cho` | DRUMMING S15 (drummingMoves.js:113) | the three 2.0 m apart (I15-23), the lens 5.6 m before the drummers, level at 1.3 m, fov 40, push .012 arc 2.5 |
| `drm` | DRUMMING S8 (:106) | drums 5 and 6 now 2.0 m apart: S8's numbers at 1.11 scale, level |
| `flank` | HORSE_RIDING struck4 (horseRidingMoves.js:527) + clip 14's makeHero (I14-3) | qiC3:8 unseated at 86.82 (the record's), a hero rider and horse, R.unseat kind side keep .3, the horse bolts; the blow 1.0 s into the shot |

## Round 03 of the Opus Longspoon builder (2026-12-13 19:55): the lead's five left items

| Beat | Test scene, file:line | In the clip |
|---|---|---|
| `d3` | DRUMMING S11 `pushIn` (drummingMoves.js:109) | `framed` on the Qi drummer and the two drum heads, 36 mm, rate .025, arc 1.5; two sharp |
| `unc` | DRUMMING S7 `truck` down the line (:105) | the Luvale row (`ROWS`, scaled span/8.4), 38 mm, across .35, pan .5; the near cloth lifts |
| `cho` | DRUMMING S15 `pushIn` (:113) | front-on the row at 7.3 x scale, 42 mm, rate .012, arc 2.5 |
| `drm` | DRUMMING S8 `pushIn` (:106) | drums 5 and 6 (`PAIR`), 36 mm, rate .04; two sharp; 1.3 s |
| `ha1` | ARMY_RUSH S2 `leaderCam` (armyRushBattleMoves.js:117) | on Haldor, his own height (3.53 m, page), d 4.3, side .4, 40 mm; Bors soft |
| `trudge` | CROWD S3 `standThree` (crowdShotsFilm.js:322-323) | three Qi walkers picked in the page (qiNo1:4, qiNo1:8, qiNo0:6), the lens backing with them, roll 3, fewLens behind 11 |
| `rear` | ARMY_RUSH S23 AB5 (:428) | on his left (the test's side), 0.5 head up, 40 mm |
| `gates` | CROWD S4 `rushWide` turningWide (:328-329) | 2.0 s, from behind the wall, high and turning: both sections swing, the gap, the cavalry under |
| `flank` | ARMY S8 / HORSE_RIDING `struck4` | not done: the record draws an unseated rider as a ground man (needs I14-3) |

## Round 02 of the Opus Longspoon builder (2026-12-13 19:10): the fix round on both reviews of `EP/build-critic/clip15/round-04`

Built on the record of change 5 (`EP/build-critic/longspoon/BATTLE-CHANGES.md` 18:50: the gates swing, the cavalry gallops out). Delivered with `deliver.sh 15 export build` (19:06; a new mix, the timeline changed). Sheets in `EP/build-critic/clip15/round-05/`: `fin.jpg` (33 frames, 0 page errors), `beside-1-countercharge.jpg`, `beside-2-rear-res.jpg`; the drums' beside sheet is round 04's (`round-04/beside-3-drums.jpg`, the drums unchanged). "Sharp" is counted on those frames. Page facts (`console.info` 'clip15 r02 cavalry'): the lead riders 8.2 m/s at 83.5, 9.9-10.5 from 84; Qi's foot in the gate lane 4 men at 82.5-83, 3 at 84-85, none from 86; the cut is qiSo1:19 by luC4:0 at 85.60.

| # | Shot | Film (s) | Beat | Test scene copied (file:line); what round 02 changed | Sharp |
|---|---|---|---|---|---|
| 1 | `d3` | 0.0-3.0 | the ragged third drum | DRUMMING S11 *kept* | 1-2 |
| 2 | `gasp` | 3.0-6.3 | three of Qi's gasping | BODY_ACTING hunch *kept*; head roll held within 10 degrees | 4 |
| 3 | `ha1` | 6.3-10.9 | "Cowards!", the sword waved | ARMY_RUSH S2's order *kept* | 1 |
| 4 | `ha2` | 10.9-12.9 | "Defeat them ALL!" | twoShot *kept* | 2 |
| 5 | `trudge` | 12.9-15.5 | Qi's foot on at a walk | CROWD_SHOTS S7's angle *kept* | 2-3 |
| 6-8 | `sees` `rip` `c1` | 15.5-23.1 | his eyes; the cloth off; "First drum" | FACIAL_ACTING closeUp; DRUMMING S13 *kept* | 1-2 |
| 9 | `lu` | 23.1-25.2 | "Second drum fades!" | twoShot *kept*, Corin's horse in place of the reserve's in the background | 2 |
| 10 | `c3` | 25.2-28.4 | "By the third" | closeUp *kept*; head roll held within 10 degrees | 1 |
| 11 | `res` | 28.4-32.2 | "Time to fight back!" (3.8 s, was 4.5) | ARMY_RUSH S2 `haldor` leaderCam by its numbers, armyRushBattleMoves.js:117 (d 4.3, h 1.2, up 2.1, side .4, fov 40, rate .3), along Corin's own facing: his face three-quarter on, Lucian soft at the left (X-6) | 1 |
| 12 | `unc` | 32.2-33.6 | the cloths off (1.4 s, was 0.7) | DRUMMING S13 in small *kept* | 1-3 |
| 13 | `chg` | 33.6-35.7 | "Cavalry-RIDE!" | lowHero *kept* | 1 |
| 14 | `thun` | 35.7-38.2 | his three blows | DRUMMING S14 *kept* | 2-3 |
| 15 | `cho` | 38.2-40.4 | the row answers | DRUMMING S15 *kept* | 2-4 |
| 16 | `gates` | 40.4-42.6 | the wall swings, the cavalry moves off | CROWD_SHOTS S4 `rushWide` by its numbers, crowdShotsFilm.js:328-329 (turning az -14 to 12, fov 40, roll -2 to 2) at 0.7 of its distance and 1.15 of its height, deepLens on the gate; the record now swings the sections (X-1) | 0 |
| 17 | `drm` | 42.6-43.7 | the doubled beat | DRUMMING S8 *kept* | 2-3 |
| 18 | `leap` | 43.7-45.4 | the riders pour through the gap | ARMY_RUSH S9 *kept*; the record gallops them (X-1); THIN keeps 5 riders (X-3) | 3-4 |
| 19 | `thru` | 45.4-47.0 | one rider out at the gallop | ARMY_RUSH S7 `cavRide` (armyRushBattleMoves.js:153) on the cutter's own path, the cutter's mount drawn (`cutPlay`), the victim and killer copies hidden | 1-3 |
| 20 | `cut` | 47.0-48.9 | the cut takes a bearer; the banner over | ARMY_RUSH S21 *kept*; fewSharp on the two (behind 6, soft .7), THIN R 14, the horses near the gallop line not drawn; the banner's teleport removed (Gemini B-01) | 2-3 |
| 21 | `flank` | 48.9-50.8 | riders into the bogged horse's flanks | *kept* | 2-3 |
| 22 | `run3` | 50.8-52.2 | three of Qi's run at the lens | ARMY_RUSH S25 *kept* | 3 |
| 23 | `rear` | 52.2-54.4 | Haldor's horse rears and wheels | HORSE_RIDING S5 `rear` by its numbers, horseRidingMoves.js:515, mirrored to his right (fov 44); Bors and his horse out; THIN R 7 (X-2) | 1 |
| 24 | `rout` | 54.4-57.0 | Qi's host in flight | ARMY_RUSH S24, armyRushBattleMoves.js:215-220, at S24's 2.6 s (was 4.4) | 0 |
| 25 | `chase` | 57.0-58.8 | Luvale's riders on their backs (new) | CROWD_SHOTS S7 `chaseOver` by its numbers, crowdShotsFilm.js:337-338 (overTheMass on the ridden mass, deepLens 40 m ahead) | 0 |

**Short:** `gates` reads the swing on the south section only (the north one is end-on from this side) and is still far; `rear` has sky behind him, not S23's melee; `chase` sits higher than S7's lens; the drums `d3`, `cho`, `drm` are not remade on S11, S15 and S8's numbers; `trudge` (CROWD S3), `flank` (ARMY S8 / HORSE_RIDING struck4), `ha1` as S2's lens, Bors's sword at rest, the subtitle bleeds and the older sections of this file below the tables are not done.

## Round 01 of the Opus Longspoon builder (2026-12-13): the plan, a test scene a beat

The brief (`EP/build-critic/longspoon/BRIEF-opus-13-16.md`): every beat a copy of a test scene, frames beside the test's, at most five sharp, no horse over a man, every line on its speaker, no check scripts. Film seconds from `timeline.js`; "Sharp" counted by eye on `EP/build-critic/clip15/round-04/fin.jpg`. Rows marked *kept* are round 03's shots, not yet re-made by a test's numbers.

| # | Shot | Film (s) | Battle | Beat | Test scene copied (file:line) | Sharp |
|---|---|---|---|---|---|---|
| 1 | `d3` | 0.0-3.0 | 70.0 | the ragged third drum | DRUMMING S11 (`cineDrum.drummer`, tired) *kept* | 1-2 |
| 2 | `gasp` | 3.0-6.3 | 70.3 | three of Qi's gasping, eyes to the ridges | BODY_ACTING hunch *kept*; the few counted over every host (8 m, 2) | 4-5 |
| 3 | `ha1` | 6.3-10.9 | 71.6 | `ha-drum3`, the golden sword waved (B-10) | ARMY_RUSH S2's order (leader, sword up) *kept* | 1 |
| 4 | `ha2` | 10.9-12.9 | 76.2 | "Defeat them ALL!" | twoShot *kept* | 2 |
| 5 | `trudge` | 12.9-15.5 | 73.6 | Qi's foot on at a walk | CROWD_SHOTS S7's angle *kept*; few over every host (9 m, 3) | 1-3 |
| 6-8 | `sees` `rip` `c1` | 15.5-23.1 | 75.2-76 | his eyes flash; the cloth off, the mallet; "First drum fires their spirit!" | FACIAL_ACTING closeUp; DRUMMING S13 *kept* | 1-2 |
| 9 | `lu` | 23.1-25.2 | 76 | "Second drum fades!" | twoShot (as `ha2`): Corin speaking, Lucian listening | 2 |
| 10 | `c3` | 25.2-28.4 | 76 | "By the third-they are completely spent!" | closeUp *kept* | 1 |
| 11 | `res` | 28.4-32.9 | 76.0 | "Time to fight back! Luvale-UNCOVER THE DRUMS!", the hidden cavalry behind him (B-17) | ARMY_RUSH S2 leaderCam (`armyRushBattleMoves.js` 89, its defaults) | 2 |
| 12 | `unc` | 32.9-33.6 | 77.1 | the cloths off on his word | DRUMMING S13 in small *kept* | 2-3 |
| 13 | `chg` | 33.6-35.7 | 77.1 | "Cavalry-RIDE!" | lowHero *kept* | 1 |
| 14 | `thun` | 35.7-38.2 | 79.3 | THUNDER: his three blows | DRUMMING S14 (`drummingMoves.js` 112, by its numbers: 3.1 m before the drum on his axis, 1.25 aside, 1.78 up, 40 degrees), shaken on each blow | 2 |
| 15 | `cho` | 38.2-40.4 | 79.4 | the row answers as one | DRUMMING S15 *kept* | 2-3 |
| 16 | `gates` | 40.4-42.6 | 82.0 | the wall swings open, the hidden cavalry moves off (B-17) | ARMY_RUSH S20 (`armyRushBattleMoves.js` 360-366, CAMS.wheel) | 0 |
| 17 | `drm` | 42.6-43.7 | 83.2 | the row's doubled beat | DRUMMING S8 *kept* | 1 |
| 18 | `leap` | 43.7-45.4 | 84.2 | the riders pour through the gap | ARMY_RUSH S9 (`armyRushBattleMoves.js` 157, cavLens P14) on the first through | 3-5 |
| 19 | `thru` | 45.4-47.0 | cut - 1.6 | one rider out at the gallop | ARMY_RUSH S7 (`armyRushBattleMoves.js` 153, cavRide) on the cutter | 2-3 |
| 20 | `cut` | 47.0-48.9 | 88.27 | "one rider's cut from the saddle takes a banner's bearer" | ARMY_RUSH S21 (`armyRushBattleFilm.js` 680-699; cut5 `armyRushBattleMoves.js` 396-398; `armyRushBattleJoust.js` 41-48) | 3 |
| 21 | `flank` | 48.9-50.8 | 87.6 | riders into the bogged horse's flanks | *kept* (round 03's lens; no test copy yet) | 3-5 |
| 22 | `run3` | 50.8-52.2 | 89.0 | three of Qi's run at the lens | ARMY_RUSH S25 *kept* lens; nobody else within 14 m | 3 |
| 23 | `rear` | 52.2-54.4 | 89.4 | Haldor's horse rears and wheels | ARMY_RUSH S23 / HORSE_RIDING S5 (`armyRushBattleMoves.js` 428, AB5) | 1 |
| 24 | `rout` | 54.4-58.8 | 91.6-96 | Qi's host in flight | ARMY_RUSH S24 (`armyRushBattleMoves.js` 215-220) | 0 |

## Read first (the skills this clip is made of)

| Moment | Skill, guide | The test's scenes used |
|---|---|---|
| Qi's third drum; Corin's drum; the row's answer | drumming, `film/guides/DRUMMING.md`, `src/cinema/cineDrum.js` | S11 (the spent third drum: late, weak, strokes dropped), S12 (the commander's face after it), S13 (the cloth torn off, the mallet taken), S14 (the great blows, the lens above the skin and shaken), S15 (the corps answers, two strokes to each of his) |
| Every man of both hosts | army-rush-battle, `film/guides/ARMY_RUSH_BATTLE.md`, `cineArmyBattle.js` | the record, `copyPose`, instanced copies of the cast's figures, riders with their own strides, the fallen each his own way |
| The few among the many; the wides | crowd-shots, `cineCrowdShots.js` | `fewSharp` (S3: three sharp, the rank soft), `turningWide` (S5), `overTheMass` (S7), the rout seen through three who run at the lens (S8) |
| Haldor's horse; every standing horse | horse-riding, `film/guides/HORSE_RIDING.md`, `cineRide.js` | `createMount`, `ridePath` with `rears` (the rear on a horse that stands), the wheel as an arc |
| The gasping men; the leap; the fall | body-acting, `film/guides/BODY_ACTING.md`, `cineActing.js` | `POSES.hunch` on `idle`, `leap` (take-off, air, landing), `runStyle` on `cineGait.route`, `collapse` through sword-fight's `goDown` |
| The one cut | sword-fight, `film/guides/SWORD_FIGHT.md`, `cineSwordFight.js` | S10's finisher: `swordKit().cut('level')`, `standCut` for these two bodies, `goDown` (B-51) |
| Haldor's sword waved; the drumstick taken up | arm-gestures, `cineGesture.js` | the cheer's keys (cocked low, up in 4 frames, pumped), `pickUp` |
| Faces | facial-acting, `cineFaceAct.js` | `faceScript`: lines, beats, looks |
| Every lens | camera-shots, `cineShots.js`, `cineCamera.js` | `pushIn` on every hold, `truck`, `impactCam` on every heavy blow |
| The look | cinematic-look, `cineLook.js` | `natural`, clip 12's dawn |

## The shots

| # | Shot | At (s) | Battle | Beat | What is seen | Skill and test scene | Done when |
|---|---|---|---|---|---|---|---|
| 1 | `d3` | 0.0-3.0 | 70 | "BOOM... boom... boom..." | Two of Qi's drummers at their colossal drums, a mallet each, spent: the strokes late, weak, not together; a third beyond | drumming S11 (`drummer`, `tired`), `fewSharp` | each stroke lands on its sound; no two drummers in step; nobody filmed from behind |
| 2 | `gasp` | 3.0-6.3 | 68.7 | Qi's swordsmen lean gasping, eyes to the ridges | Three of Qi's foot bent over in the mud, chests heaving, looking to one ridge then the other; their block behind them, the bogged horse beyond | body-acting `hunch`; facial-acting; crowd-shots S3 | three faces read; the chests move on the gasps; nobody stands like a statue |
| 3 | `ha1` | 6.3-10.9 | 71.6 | `ha-drum3`: "Cowards! Why aren't you moving?! Beat the drums a THIRD time!" | Haldor on his warhorse, the golden sword whipped up and waved; he screams at his men, then round over his sword shoulder at the drums | arm-gestures (the cheer's keys); horse-riding (the seat, the horse's toss); drumming S12 | the blade is head end up in every frame and never crosses his face, his helmet or the horse's head |
| 4 | `ha2` | 10.9-12.9 | 76.2 | "Defeat them ALL!" | The two who lead Qi: Haldor's sword cut down toward the wall; Bors looks at him, then away to the ridge; the drummers behind, weaker | the same; facial-acting | the cut ends outside the horse's neck; Bors's arms are at rest |
| 5 | `trudge` | 12.9-15.5 | 72.6 | Qi's ranks sag | From over the heads of Luvale's wall: Qi's foot comes on at a walk, heads down, past its own dead and the riderless horses | army-rush-battle (the record's third push); `pushIn` with a slow arc | the walk reads as spent; their faces are to the lens |
| 6 | `sees` | 15.5-17.8 | 75.2 | Corin's eyes flash like flint | Corin close, on foot at the covered drum, watching; the look hardens | facial-acting (a snap beat) | the change of face reads |
| 7 | `rip` | 17.8-20.6 | 76 | He takes up the drumstick and rips the cloth off the drum | The drumstick lies on the cloth where clips 13 and 14 left it (I13-3); his right fist takes it up (18.0-18.5), his left hand rips the cloth off and flings it south-east (18.75-19.3) (the lead, 2026-12-13 00:05) | drumming S13 (`coverPull`), arm-gestures `pickUp` | the stick in the fist from the grab; the cloth leaves on the left hand's pull |
| 8 | `c1` | 20.6-23.1 | 76 | `co-drum`: "First drum fires their spirit!" | Corin from low, the mallet in his fist | facial-acting; `pushIn` | the mouth is on the words |
| 9 | `lu` | 23.1-25.2 | 76 | "Second drum fades!" | Lucian in the saddle, turned to listen | horse-riding (the seat); facial-acting | his face is to the lens |
| 10 | `c3` | 25.2-28.4 | 76 | "By the third—they are completely spent!" | Corin close | facial-acting | - |
| 11 | `res` | 28.4-30.1 | 77.4 | "NOW, Luvale—" | The reserve crouched behind the mounds; the heads come up, the drummers of the row get to their feet | army-rush-battle (the copies' crouch) | the rise reads as one will, not one frame |
| 12 | `unc` | 30.1-31.5 | 77.8 | "UNCOVER THE DRUMS" | Along the row of ten drums: three drummers rip the cloths off with their left hands, mallets ready in their right; the far cloths fly too | drumming S13 (`coverPull`, `pullCover` left-handed) | every cloth leaves its drum; none passes through a man |
| 13 | `chg` | 31.5-32.4 | 78.4 | "AND CHARGE!" | Corin at the bare drum, the mallet coming up | drumming S14's wind-up | - |
| 14 | `thun` | 32.4-34.9 | 79.3 | THUNDER | From above the skin, Lucian watching on the left: his three great blows alone at 32.7, 33.5, 34.3 (the battle's 79.6, 80.4, 81.2), the row erupting under the second; the lens shaken by each | drumming S14 (`impactCam`, the bass under each blow) | the mallet is on the skin on the frame of the sound; the lens is 10 degrees or more above the skin |
| 15 | `cho` | 34.9-37.1 | 79.4 | Luvale's drums erupt in unison | Along the row from its south end, in front of the drums: the row's own three drummers (not the men who leap) answer as one, two sticks each, the right with his blow and the left between (S15), faces shouting on the hard strokes | drumming S15 (`drummer`, `drumPoseAt` for the far copies) | nobody in step to the frame; every stroke on its sound |
| 16 | `leap` | 37.1-38.8 | 81.5 | The reserves leap over the mounds | From low before the mound: three leap it at the lens, swords in hand, and run on; the rest come over behind | body-acting `leap` (26 frames in the air, 1.68 m up, 6.3 m: off the ground a pace before the bank and down a pace past it; the sword carried through it as in the run on either side), `runStyle` on `route`; `impactCam` on each landing | feet clear the bank; no one slides; no one in the bank |
| 16b | `drm` | 38.8-39.9 | (83.2) | The drums drive the charge | One of the row close from the front, the doubled beat (150 a minute a hand, from the cut to the leap: S7), the sticks coming up into the frame, his face shouting on the hard strokes; the lens shaken lightly on them | drumming S8 / S3, S7's doubling | every stroke on its sound; the skin among the few in focus |
| 17 | `gates` | 39.9-42.1 | 82.0 | The shield wall swings open like iron gates | From over the heads of Qi's men at the north gate, turning and coming down: the boards swing away and the reserve comes out of the gap at them (corrected 2026-12-12 after clip 12's review: the far wide from the west showed two armies and no gate) | (from the swing at 82.0 to Corin's leaving the drum at 84.2) crowd-shots S5 (`turningWide`, brought down to 5-7 m over one gate) | the gap and the men coming through it read; 2.2 s and never still |
| 18 | `thru` | 42.1-43.7 | 84.2 | Swordsmen surge through the gaps | Over the heads, through the north gate with the last of them, into Qi's line | crowd-shots S7 (`truck` forward over a mass) | the lens touches no one |
| 19 | `cut` | 43.7-45.6 | 86.2 | One cut takes a bearer; the banner goes over | A swordsman steps in and cuts level across the bearer's chest; the bearer goes down on his back where he stands; the banner drops from his fist and topples away from the blow | sword-fight S10 (`standCut`, `goDown`); `impactCam`; the banner's fall is hand-made | the edge bites (the kit's `lands`); he is down where he stood; the banner lies flat |
| 20 | `flank` | 45.6-47.5 | 87.6 | Flanking Qi's bogged cavalry from both sides | From Luvale's side, over the heads that run at one horse of the bogged front row: its legs work and get nowhere, its rider looks about, Qi's foot flees past it and the swordsmen come on both sides | army-rush-battle (the record); the floundering is hand-made | they pass on both sides; nobody runs through the horse |
| 21 | `run3` | 47.5-48.9 | 89.0 | Qi's lines shatter | Three of Qi's run at the lens, each his own fear, one looking back; the rout behind them | crowd-shots S8; `route` through the record's own tracks, `runStyle`; facial-acting | no slide; three faces read |
| 22 | `rear` | 48.9-51.7 | 89.4 | Haldor's warhorse rears and wheels | The horse goes up at 45.55 (the battle's 89.65), comes down, wheels south of Bors and gallops east; his sword upright at his side; Bors's horse turns after him | horse-riding (`ridePath` `rears`, the arc); `impactCam` as the hooves come down | the blade never crosses the horse's head or his own; hooves 0.3 m from every body |
| 23 | `rout` | 51.7-55.5 | 92.2 | Banners topple everywhere | Ahead of Qi's flight, looking back at it and outrunning it: horse and foot run east at the lens over the open plain, Luvale's swordsmen on their heels on both sides | crowd-shots S7 (`overTheMass`, turned to face the flight) | the last frame is the battle's 96 |

**The lenses (2026-12-12, after clip 12's review).** Every shot of a named figure is framed by the camera skill: `frameFor` with the kind of shot's own size, height and lens (`shotKind`: `closeUp` for Corin's and Lucian's faces, `lowHero` for the two orders, `twoShot` for Haldor with Bors and for the gasping three), solved on the figures as they stand in the shot, with `also` holding what the story names in the frame (the waved sword at seven moments of the wave, the command drum, the man where he walks). Every hold has `pushIn` at 5-10 % a second. The crowd's lenses are crowd-shots' (`fewSharp`, `turningWide`, `overTheMass`) or stand where the record leaves room (I15-6). **No readable clones:** Qi's foot, Luvale's reserve and Qi's riders are three templates a kind (three skins, hairs and heights of the cast's own soldiers), the wall two.

## Marks (film seconds; `timeline.js` `E`)

(2026-12-12 takeover: from `thun` the times below are the new ones: `TB` 32.7, `LEAP` 36.85, `GATES` 40.4, `CUTAT` 44.6, `REAR` 49.15, `WHEEL` 50.25; Corin's blows every 0.8 s from 32.7 to 41.5, 12 of them.) `HA` 6.5 (`ha-drum3`, 6.09 s) · `UP` 6.38 the sword goes up · `SWAY1` 7.65 · `SWAY2` 9.05 · `THIRD` 9.95 · `KILL` 11.4 the cut down · `FLASH` 16.55 · `PULL` 18.1 the hand goes to the cloth (grab +11 frames, thrown +17) · `TAKE_M` 18.95 the hand goes to the mallet · `CO` 20.4 (`co-drum`, 12.11 s: 20.69 "First", 23.34 "Second", 25.56 "By the third", 28.97 "NOW", 30.33 "UNCOVER", 31.57 "AND CHARGE") · `RISE` 29.15 · `UNC` 30.22 · `TB` 32.7 Luvale's drum · `LEAP` 34.1 · `GATES` 35.1 · `CUTAT` 41.0 · `REAR` 45.55 · `WHEEL` 46.65.

The drums are lists of strikes (`QI_STRIKES` six lists, `LORD_STRIKES`, `LU_STRIKES` ten lists): a drummer's arm and his sound are both made from his list, and no drum sound has a typed time.

## The meaningful sounds

| From | To | Sound | Made from |
|---|---|---|---|
| 0.2 | 15.2 | Qi's third drum, six drums, ragged and failing | `QI_STRIKES` (`playDrums`) |
| 3.0 | 6.3 | Men gasping in the mud; mud; armour | `sfx-ls15-gasp`, library |
| 6.38 | 12.6 | `ha-drum3`; the sword arm; his horse | the take; `sfx-ls12-mace`, `-blow`, `-stamp` |
| 12.9 | 15.5 | Feet dragging through mud, gasping | library, `sfx-ls15-gasp` |
| 15.5 | 32.7 | The valley holding its breath; Qi's feeble blows far off; a drip; the cloth; the mallet; `co-drum`; the reserves stir; the row's cloths | `sfx-ls12-mist`, library, `sfx-ls15-cloth`, the take |
| 32.7 | 36.7 | Corin's blows, 0.8 s apart, a bass under each | `LORD_STRIKES` |
| 33.5 | 51.8 | Luvale's drums as one, off both ridges | the row's middle drum on its own list (`LU_STRIKES[5]`) to the end, the two beside it while the lens is on the row; under them a recording of many war drums (`sfx-c15r10-wardrums`) |
| 33.85 | 39.9 | The reserves' roar; feet; the wall swinging open | `sfx-ls15-roar`, `sfx-ls15-gates`, library |
| 38.5 | 43.9 | Running feet; blades; the cut; the fall; the banner; horses floundering | library, `sfx-ls15-flounder` |
| 39.9 | 51.9 | Qi breaks; the warhorse rears; hooves; Luvale's roar | `sfx-ls15-rout`, `sfx-ls15-rear`, library |

Silent start 0.2 s (the first stroke); silent end 0.2 s (the drums beat on into clip 16); never more than 3 s without one of these.

## To record

No voice: `ha-drum3` (6.093 s) and `co-drum` (12.112 s) are the story's lines unchanged, real takes. Seven story sounds, new ids, each one prompt through `clip15/sfxTakes.mjs`: `sfx-ls15-gasp`, `-cloth`, `-roar`, `-gates`, `-flounder`, `-rout`, `-rear`.

## Hand-made, and its risks (rows I15-1.. in `../INVENTIONS.md`)

1. **A battle clock a shot** (`BT0`): a shot before Luvale's drum must show only what does not move at its battle time, or a stretch in order. Risk: a copy seen in two shots at two places.
2. **The copies' leap over the mounds**: a copy of the reserve that runs between the mound's two faces is carried over on an arc with its legs tucked. Risk: the arc is the same for every copy.
3. **The banner's fall**: the bearer's banner leaves his fist on the blow, its foot drops to the mud and the pole goes over in 24 frames. Risk: it is not the engine's.
4. **The far drums' cloths**: seven of the row's ten cloths are one stiff piece each, thrown on an arc. Far and soft only.
5. **The bogged horses' floundering**: a copy horse that stands in the mud works its legs with no ground covered.
6. **The lens put where the record leaves room**: six lenses are placed by a search of the record for the spot farthest from any body; in the cut's shot the men who would stand between the lens and the two are not drawn.
7. **Draws**: the copies' templates without the cast's floor light (so the crowd kit merges them: an army 26-79 draws), the drums merged to a few meshes each, no shadow of its own for a small piece.

## Change 3 (2026-12-12 night, the user): Luvale's Fortified Kill Zone

See `../clip12/ANNOTATED_STORY.md`, "Change 3": the layout, the stakes, and what moves in each clip. For clip 15: Corin's `co-drum2` is the cue for the cavalry's ride out through the wall's middle gap and round both ends; the bearer's cut is by a Luvale footman of the wall at the gate, the cavalry pouring past (the record's own blades at the gate); the reserves' leap over the mounds is retired. Built 2026-12-13: the reserves no longer leap; the `luCavA` army rides out from `PT.gates` (clip15.js); see `build-critic/clip15/BUILD.md` for what is still open.

## Parity round (2026-12-15, the clip 15 builder): every shot's mark

This table restates every shot's mark (SKILL_CALLS rule 0). For each shot's "falls short" line, after looking at its sheet, see `build-critic/clip15/parity/verdicts.json`. No lens was changed for parity this round, beyond the B-27 fixes in the section above.

| Shot | Mark | Note |
| --- | --- | --- |
| d3 | copy of DRUMMING S11 |  |
| gasp | lens of CROWD_SHOTS S3 | BODY_ACTING `hunch` on three of the foot |
| ha1 | copy of ARMY_RUSH_BATTLE S2 `haldor` |  |
| ha2 | copy of ARMY_RUSH_BATTLE S2 `haldor` | "Defeat them ALL!" (B-32) |
| trudge | crowd |  |
| sees | copy of FACIAL_ACTING S2 |  |
| rip | copy of DRUMMING S13 |  |
| c1 | invented: the speaker's close-up, CAMERA_SHOTS' shotKind('closeUp') by the clip's own lens | corrected: Corin speaking, not the drum row; FACIAL_ACTING S6 is the scene to copy here |
| f1 | copy of DRUMMING S9 |  |
| lu | lens of CAMERA_SHOTS S15 | corrected: the two-shot of Corin speaking and Lucian listening |
| f2 | copy of DRUMMING S10 |  |
| c3 | invented: the speaker's close-up, CAMERA_SHOTS' shotKind('closeUp') by the clip's own lens | corrected, as c1 |
| f3 | copy of DRUMMING S11 |  |
| res | copy of ARMY_RUSH_BATTLE S2 `haldor` | the commander's call |
| unc | copy of DRUMMING S7 |  |
| chg | copy of ARMY_RUSH_BATTLE S2 `haldor` | corrected: Corin's call "Cavalry—RIDE!", not the great drum (DRUMMING S14) |
| thun | copy of DRUMMING S14 |  |
| cho | copy of DRUMMING S15 |  |
| gates | crowd |  |
| drm | copy of DRUMMING S8 |  |
| rise | copy of HORSE_RIDING II `start` |  |
| leap | copy of ARMY_RUSH_BATTLE S9 | S9's lens over the rank (B-27) |
| thru | copy of ARMY_RUSH_BATTLE S7 |  |
| cut | copy of HORSE_RIDING S12 `cut5` | the lens 4.2 m up, not 1.75 m (I15-32) |
| wheel | copy of HORSE_RIDING VII `groups7` |  |
| run3 | crowd |  |
| rear | copy of ARMY_RUSH_BATTLE S23 `rear` |  |
| meet | copy of HORSE_RIDING `first7` |  |
| clash | copy of HORSE_RIDING `clash7` |  |
| struck | copy of HORSE_RIDING S8 `struck4` |  |
| draw | copy of HORSE_RIDING `draw3` |  |
| felled | copy of HORSE_RIDING S8 `down4` |  |
| rout | lens of CROWD_SHOTS S7 | `overTheMass`, turned to face the flight |
| chase | copy of CROWD_SHOTS S7 `chaseOver` |  |
