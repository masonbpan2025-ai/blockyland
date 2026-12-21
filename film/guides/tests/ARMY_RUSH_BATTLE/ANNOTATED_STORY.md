# The Hammer and Anvil (冲阵) · the army-rush-battle skill test · ANNOTATED STORY

The implementation plan for `STORY.md` (beside this file): what happens, in time order, and for every shot the camera,
what is in view, who is in focus and what each of them does and feels, the skill scene it is modelled on, the calls that
stage it, and what the builder must see on the frames before calling it done.

- **Length:** 54.0 s, 1,620 frames at 30 fps, **46 shots** (41 close shots, 5 big views).
- **Written:** 2026-12-01, from `STORY.md` (18:58), the rules in `outputs/skill-tests/SKILL-PARITY-LOOP.md`, the user's notes
  of rounds 08 and 15, `film/guides/CAMERA_SHOTS.md` sections 17 to 21, `film/guides/SKILL_BUILDER_CRITIC.md` section 6.4,
  and what rounds 13 to 15 of the current film found.
- **The battle plan was played forward** (no browser) while this was written. Every time, place and man's id below that
  says "draft" comes from that run: `outputs/skill-tests/army-rush-battle/annotated/hammerAnvilPlan.draft.mjs`, read by
  `probe.mjs` and `probe2.mjs` there (`probe-final.txt` is the last run).

## 0. Read this first

1. **Build in new files.** Another builder is editing `src/cinema/skillTests/armyRushBattle*.js` now. Never edit them,
   their page or their bundle. Copy what section 2.1 names into the new files and change the copies.
2. **Shared modules are read-only** (`cineArmyBattle.js`, `cineCrowdShots.js`, `cineShots.js`, `cineCamera.js`,
   `cineRide.js`, `cineArchery.js`, `cineSwordFight.js`, `cineActing.js`, `cineFaceAct.js`, `cineLook.js`, the closed
   skills' tests). If one lacks something, write it in the film's own files and list it in `INVENTIONS.md`.
3. **Every close shot is a set piece.** Its few are full cast figures placed by this plan's tables (section 4), acting what
   this plan scripts. The battle engine gives the soft band behind them, the big views, the arrows in the sky, the dead
   and the trodden snow. A copy is never what the viewer reads.
4. **Stage from the model, by the model's own calls.** Each shot names its model scene (the skill, its S-number, its
   time window in `outputs/references/skill-tests/<SKILL>/frames30/`) and the lines of the test's code that stage it.
   Open them before writing the shot. Change only the place, the people and who wins.
5. **Reuse what round 15 left at its skill's level.** Section 3 marks each shot `keep` (copy the current film's staging,
   with the fixes named), `restage` (the same beat, staged another way because it stayed short) or `new`.
6. **No page checks, no critic** until the user has seen the bundle (`film/guides/SKILL_BUILDER_CRITIC.md` section 5). The
   builder looks at frames: section 6 says which, and what must be on them.
7. **Where this plan and the code disagree about a signature, the code wins**; say so in the delivery. Where this plan and
   a number measured on a frame disagree, fix the frame, then say what was changed.

## 1. Decisions and interpretations

| # | The story or the brief says | This plan does | Why |
| --- | --- | --- | --- |
| D1 | "the sun low" (no direction) | The sun stands **12 degrees east of due south, 22 degrees up** (`SUN.dir = [.19, .38, .90]`), not in the south-east as now | Qi faces east and the raiders west. A sun square to the line of attack lights both from the side, and every close lens stands on the south side looking north, so the sun is behind it for both peoples. Under the south-east sun every raider who faced west was in shade (rounds 09 to 14) |
| D2 | "Duke Haldor, on a big horse" | Haldor is **mounted through the whole film**, on a white horse of 1.65. He never gets on or off | The current film has him on foot. The horse kit's commander's horse is 1.65, and nobody vaults onto it |
| D3 | "The anvil steps off", "marches on, holding its boards up" | The anvil comes on **at the double behind its boards** (3 m/s, ARCHERY S6's run), 22 m in 7.6 s, then **holds with boards up 26 m from the raider line** while the horse is beaten, then **charges at 5.8 m/s** | The user's rule: in a battle men rush, they do not walk. A walk needs a reason the picture shows. A shield line at the double is the story's "marches", and a hold under its own volleys is the anvil's job |
| D4 | "The two lines of foot meet on the snow, man against man" | One **big view of the charge before the lines touch** (1.5 s), a cut on action to five runners on the snow, then the single fights | `CAMERA_SHOTS.md` section 20. The current film has no view of the anvil's charge |
| D5 | "ride through each other, riders cut down on both sides" | After the big view of the troops closing, a **close shot of the pass**: five full mounts, a raider cut from his saddle, a Qi rider cut from his | The current film shows the pass only from high up, so nobody is seen cut down |
| D6 | "arrows come down from the sky at real speed" | A volley is drawn in **three legs, each a real arc** (section 2.7): out of the bow at 50 m/s and 40 degrees up; small in the sky on the engine's lob; down onto the boards at 45 m/s and 45 degrees | One arc cannot do both over 60 m: 45 degrees down at 48 m/s needs 235 m of range (v² = g R / sin 2θ). The current film's single lob lands at 24 m/s |
| D7 | "pairs circle in guard", then eight fights | The current film's eleven fight shots are kept as they are (SWORD_FIGHT acts II, III and V on three pairs, two more pairs behind) | Both critics counted them 11 of 11 at the sword-fight test's level |
| D8 | "A man turns and sees the Qi cavalry" | **Five of the rear rank**, one turning first and the others after him, each on his own frame; three of them stand beside him when he is cut down | The user's note of round 15: one raider alone in focus after a shot of his block |
| D9 | "Haldor looks over the field. It is won." | A quiet end: his face goes from fury to calm as his head turns over the field, his sword comes down, his four guards around him, the anvil cheering soft behind | The story says he looks. The current film has him shout with his sword up |
| D10 | "about 50 seconds" | 54.0 s | Five beats the current film skips are on screen (D2 to D5, D8) |

## 2. Globals

### 2.1 Files, page, bundle

| New file | Copied from (read-only source) | What changes |
| --- | --- | --- |
| `skilltest-hammer-anvil.html` | `skilltest-army-rush-battle.html` | title "The Hammer and Anvil", `max="54"`, the script `hammerAnvilFilm.js` |
| `src/cinema/skillTests/hammerAnvilPlan.js` | `outputs/skill-tests/army-rush-battle/annotated/hammerAnvilPlan.draft.mjs` | only its import path (`../cineArmyBattle.js`) |
| `src/cinema/skillTests/hammerAnvilStory.js` | `armyRushBattleStory.js` | the cut list of section 5.1, the captions of section 2.11 |
| `src/cinema/skillTests/hammerAnvilSet.js` | `armyRushBattleSet.js` | nothing (a copy, so the other builder's edits cannot reach it) |
| `src/cinema/skillTests/hammerAnvilFilm.js` | `armyRushBattleFilm.js` | the cast of 2.4, the sun of 2.2, the arrows' legs of 2.7, each shot of section 4 |
| `src/cinema/skillTests/hammerAnvilShots.js` | `armyRushBattleMoves.js` | every lens of section 4 |
| `src/cinema/skillTests/hammerAnvilDuels.js` | `armyRushBattleDuels.js` | the story's times; nothing else (D7) |
| `hammerAnvilJoust.js`, `hammerAnvilChase.js`, `hammerAnvilRiders.js`, `hammerAnvilStandIns.js`, `hammerAnvilFocus.js` | the `armyRushBattle*` module of the same name | the plan's ids and times; `StandIns` takes a mark's own facing and a band (2.6) |
| `src/cinema/skillTests/hammerAnvilClash.js` | new (from `horseRidingMoves.js:265-291, 381-401, 544-548`) | S19 |
| `src/cinema/skillTests/hammerAnvilFaces.js` | new | the face beats of section 5.3 as data |
| `film/guides/tests/ARMY_RUSH_BATTLE/study-hammer-anvil.mjs` | `outputs/.../annotated/probe.mjs` + `probe2.mjs` | fails when an event leaves its shot (section 5.2) |
| `tests/hammerAnvilPlan.test.js` (group `render` in `scripts/test.mjs`) | new | the same events, as a unit test; run with `node scripts/test.mjs --files src/cinema/skillTests/hammerAnvilPlan.js` |
| `film/guides/tests/ARMY_RUSH_BATTLE/INVENTIONS-hammer-anvil.md` | new | one row for each thing section 7 lists |

- **Bundle** (a new folder, never the current one):
  `node film/scripts/heavy.mjs node film/scripts/build-theater.mjs skilltest-hammer-anvil.html --out=film/guides/tests/ARMY_RUSH_BATTLE/skilltest-hammer-anvil-theater`
- **Output** (frames, sheets, parity, the delivery): `outputs/skill-tests/army-rush-battle/annotated/build/`.
- Story options kept from the current film: `fps: 30`, `noTitle`, `noEndCard`, `fadeIn: 0` (the film cuts in on the two
  hosts), `audioDir: null`, `lens: { fstop: 5.6 }`, `lines: []`, `posterTime: 1.5`.

### 2.2 The field, the directions, the light

- **The field** is `hammerAnvilSet.js` as it stands: flat trodden snow where anyone walks (`GY = 3`), relief, boulders and
  spruce only where `keepOut` finds no man, horse or lens within 9 m, far land, mountains and Yan's keep, falling snow.
  Build it after every lens of section 4 is known, as the current film does (`buildNearLand` after `createCams`).
- **Coordinates:** x is east (the way Qi attacks), z is south (Qi's right wing), in metres. Qi starts in the west.
- **Bearings** in this plan are degrees clockwise from north: 0 north (-z), 90 east (+x), 180 south (+z), 270 west.
  A figure's `yaw` for a bearing b is `AB.yawOf(sin b, -cos b)` (east is `-PI / 2`, west `PI / 2`).
- **The sun** is at bearing 168, 22 degrees up: `SUN = { dir: [.19, .38, .90], color: '#ffd0a8', intensity: 2.7 }`.
  Keep the current film's `BASE` look (its sky, haze and exposure) and change only `sun`.
- **The look** is `natural` on every shot: `look: { name: 'natural', time: 'dusk', sun: SUN, subject }` (the preset for a
  low sun; `createLookRig(stage, { default: 'natural' })`). No named look, no `edge: true`, no light the scene does not
  have. Keep `LOOK_EXTRA`'s pushed-back haze on the long lenses (S13, S14, S20, S21, S06, S24).
- **The rule for every close lens: it stands on the south side of its subjects.** Its bearing from them is between 105 and
  230 (the sun within about 60 degrees of straight behind it), and every figure in focus is turned so his face is within 60
  degrees of the lens on at least half the frames he is in. Section 3 gives each lens's bearing. The two exceptions are the horse test's own lenses
  that look east past a rider (S13, S15): they take `expose: true`. A raider under a pelt
  hood is filmed from within 50 degrees of his face, with his hood's sides trimmed back (`trimHood`).
- **A face is exposed to be read** (`side: 'face'` on every close shot's look; `expose: true` where a face is under a hood
  or a board). Look at each of the few's faces on a full-size frame: a black face is a fault of the lens's side, never
  fixed with a lamp.

### 2.3 The armies and the battle engine

One battle, played forward once by `src/cinema/cineArmyBattle.js` (`makeBattle` in `hammerAnvilPlan.js`): 475 men, played
in 4 to 7 s. Every copy, every arrow in the sky, every body on the snow and every big view is read from it.

| Unit | Side | Men | Formation at the start (anchor: middle of its front rank) | Draft role |
| --- | --- | --- | --- | --- |
| `qiInf1`, `qiInf2`, `qiInf3` | Qi | 60 each | 12 files x 5 ranks (1.3 m x 1.5 m), front at x -36.5, middles at z -25.9, 0, +25.9, facing east | the anvil |
| `qiArch1`, `qiArch2` | Qi | 16 each | 8 files x 2 ranks (1.5 m), x -48.6, z -17.3 and +17.3; the front rank kneels | the archers; the film's are `qiArch2` |
| `qiCav1`, `qiCav2` | Qi | 10 each | 5 x 2, horses of 1.42, at (-38.9, 56.2) and (-43.7, 71.3) | the hammer |
| `qiChamp` | Qi | 1 | (-31.9, 52.0) | the Qi champion |
| `qiChase` | Qi | 3 | (-47.1, 52.9), bows | the horse-archers |
| `qiSkirm` | Qi | 5 | (-13, 42), 3.5 m apart | the single men of the south wing |
| `rdInf1`, `rdInf2`, `rdInf3` | raiders | 72 each | 12 files x 6 ranks, front at x +12.2, z -25.9, 0, +25.9, facing west | the raider line |
| `rdCav` | raiders | 12 | 6 x 2, horses of 1.22, at (12.2, 60.5) | the raider horse |
| `rdChamp` | raiders | 1 | (6.2, 60.0) | the raider champion |
| `rdSkirm` | raiders | 5 | (15, 42) | the single men of the south wing |

- **File numbers.** For Qi, file 0 is the north end and file 11 the south end. For the raiders, file 0 is the south end.
  A man's id is `<unit>:<rank * files + file>`.
- **The tracks** are the tactical simulator's Hammer and Anvil (`SIM` in the plan file, unchanged), laid on the field by
  `MAP`. The cavalry keeps its places and their order, at the horse kit's gallop (13.8 m/s on 1.42, 11.5 on 1.22).

**The battle's times** (`PT`; the draft's measured results in brackets):

| s | What happens | Shot |
| --- | --- | --- |
| 4.37 | Haldor's sword is straight up | S03, frame 20 |
| 5.20 | his sword is levelled at the raider line | S03, frame 45 |
| 6.40 | the chief's axe is up | S04, frame 21 |
| 7.40 | the anvil steps off (3.0 m/s from 8.2 s); the hammer stands on the right wing | S05 |
| 10.40 | the captain's arm comes down: the first volley (the film's four loose 10.60 to 10.90; the rank to 11.72) | S07, frame 12 |
| 11.4 to 12.8 | the volley climbs over the anvil (mean height 6.5 m, then 12.9 m at its top) | S08 |
| 12.8 to 13.5 | it noses over, 12 to 14 m up, from x -18 to x -4 | S09 |
| 13.84 to 14.92 | it lands on the outer raider blocks [`rdInf3:0`, the south-end man of the front rank, struck at 14.37] | S10 |
| 15.0 | the anvil's front reaches x -14 and holds, boards up; the archers jog to x -29 (there by 19.0) | off screen |
| 15.9 to 19.3 | the Qi champion gathers and gallops east along z 52.0; the raider champion west along z 53.8 | S12 to S14 |
| 19.33 | they pass at x 6.2, 1.7 m apart; the raider comes off [he lies at (4.4, 53.7)] | S15, frame 7 |
| 19.9 to 22.9 | the hammer at the gallop [11.9 m/s at 20.7, 14.1 at 21.6] | S17, S18 |
| 23.00 | the troops' first contact at (8.7, 67.9) [eight riders down by 25.4: five raiders, three of Qi] | S19 |
| 24.4 to 26.1 | the raider horse breaks south-east; the horse-archers gallop on its west flank at 16.5 m/s | S20, S21 |
| 25.87, 26.27 | the shot from the saddle is loosed; it is in him | S21 frame 20, S22 frame 5 |
| 28.17 | the captain's arm comes down again (the four loose 28.37 to 28.67; all arrows down by 31.55) | S24, frame 5 |
| 30.8 | the anvil charges, off screen, the north block first (5.8 to 6.2 m/s) | under S25 |
| 31.6 | the raider blocks run to meet it | S26, frame 0 |
| 33.1 | the fronts are 9 m apart | S26's last frame |
| 33.45 | single men meet on the south wing | S27, frame 10 |
| 33.67 to 33.75 | the fronts meet (north first) | behind S27 |
| 39.55 | the hammer gathers behind the south end of the raider line, at (26.6, 55) | off screen |
| 41.6 to 43.1 | it rounds the end and wheels in [(25.6, 48.5) to (21, 32), 9.6 to 13.6 m/s] | S40 |
| 43.63 | the first blade from a saddle: `qiCav2:0` into `rdInf3:61`, rear rank, at (7.0, 30.0) | S41, frame 16 |
| 44.67 | a rider reaches `rdInf3:65` at (8.4, 23.7): staged as the horse's shoulder | S42, frame 2 (tune to 3 to 8) |
| 45.6 | the raider blocks break | S43, frame 0 |
| 46.9 on | the hammer rides the south block's rout down, to the south-east | S44, S45 |
| 54.0 | the end [down: Qi 84 of 241, raiders 165 of 234] | |

- **The engine's script.** `makeBattle({ scripted, passes, hidden })` is told what the set pieces decide, so the copies
  agree before and after:
  - `passes`: the champions (S15), the two riders cut down in S19, the rider shot in S22: `{ a, b, t, falls, kind }`.
  - `scripted`: the five pairs of the south wing (`duelScripted()` of the Duels module), blades only.
  - `hidden`: every copy a full figure stands in for, from the first frame of its shot to the last; **to the end of the
    film when the figure dies in the shot** (so he never stands again).
- **The outcomes change when the plan changes.** After any edit to the plan, run the study. It prints each event against
  its shot's window. Tune `PT.wheel` (0.1 s moves the rear strike 0.1 s) until the cut from the saddle falls 12 to 20
  frames into S41 and the next mounted blow on the rear two ranks 3 to 8 frames into S42.
- **Startle** (`BATTLE.startle`), as the current film sets it: the copies near a volley, a charge or a fallen comrade
  answer, each his own way. The copies' boards go up **over their heads** under a falling volley.

### 2.4 The cast

Every figure a lens can read is a full cast figure built by the current film's builders (`qiSoldier`, `raider`,
`haldorFig`, `mountainRaider` in the copied film file), surfaced (`SF.surfaceFigure`), with metals tamed (`tame`), a sword
held under its guard in a fist that turns (`A.gripAtGuard`, `IF.wristFists`), and **the acting face of
`film/guides/FACIAL_ACTING.md`** (`replacePaintedFace(fig, look, IF.paintedFace)`: `faceSkin` and `installActingFace`),
named in the film's one `faceScript` and driven by the beats of section 5.3. The cast kit's painted face is for copies only.

| Name | Built as | Carries | Plays |
| --- | --- | --- | --- |
| `HALDOR` | `haldorFig()`, look `LOOKS.haldor` | the golden sword, 1.05 m, right hand; reins in the left | the Duke, mounted (S01 to S03, S46) |
| `QF1` to `QF4` | `qiSoldier({ template: false, acting: true, seed: 70 + k })` | iron sword, the game's shield | Haldor's guards (S03, S46) |
| `QF5` to `QF9` | the same, seeds 50 to 54 | sword, shield | the anvil's five (S05, S08) |
| `CAP` | `qiSoldier`, seed 41 | sword | the captain of archers (S06, S07, S24) |
| `AR1` to `AR4` | `qiSoldier({ bow: true })`, hoods trimmed (`trimArcherHood`), `AR.createArcher(fig, { hand: 'L' })` | the archery kit's bow | `qiArch2:6`, `:14`, `:7`, `:15` (S06, S07, S24). `AR1` and `AR3` kneel |
| `QC` | `qiSoldier({ rider: true })`, seed 61 | sword | the Qi champion (S12 to S15) |
| `QR1` to `QR5` | `qiSoldier({ rider: true })`, seeds 20 to 24 | sword | the hammer's front rank and whoever a lens sees largest (S17, S19, S41 to S45) |
| `HA1` to `HA3` | `qiSoldier({ rider: true })`, no sword; `AR.createArcher(fig, { hand: 'L', cant: 46° })` | bow | the horse-archers (S20 to S23). `HA1` shoots |
| `D1q` to `D5q`, `D1r` to `D5r` | as the current film's `DUEL_FIGS` | Qi: sword right, board left. Raiders: sword in the LEFT hand, no board | the south wing's single men (S27 to S38) |
| `CHIEF` | `mountainRaider(7)`, look `LOOKS.chief`, fur pauldrons, no board | iron axe, 1.0 m, `hand: 'R'` | the raider chief (S04) |
| `RF1` to `RF4` | `raider({ template: false, seed: 30 + k })`, hoods trimmed | stone sword, the game's shield | the chief's four (S04); the rear rank beside the turner (S39, S41) |
| `RF5` to `RF9` | the same, seeds 34 to 38 | sword, shield | the five under the first volley (S10, S11). `RF5` dies. `RF6`, `RF7` again in S42, S43 |
| `RF10` to `RF14` | the same, seeds 39 to 43 | sword, shield | the five under the second volley (S25). `RF12` dies. `RF10`, `RF11`, `RF13` are the rout's three (S45) |
| `TURNER`, `BW` | `raider`, seeds 5 and 7 | sword, shield | the man who turns and is cut down (S39, S41); the man bowled over (S42) |
| `RC` | `raider({ rider: true })`, seed 2, the game's shield (`userData.face = .185`) | iron sword, shield | the raider champion (S13 to S16) |
| `RR1` to `RR3`, `RV` | `raider({ rider: true })`, seeds 6 to 9 | iron sword | raider riders (S19, S22); `RV` is shot from his saddle (S22, S23) |

- **A figure that dies is never used again.** A figure plays a second man only when the table says so, never within 6 s.
- **A figure's look is the same in every shot** (its cast page). A full figure and its copy change places on a cut, never
  inside a shot, and the copy wears what the figure wore.
- **Copies** (the soft band): `cineArmy.createModelArmy` from one template of each kind, as the current film makes them
  (`ARMIES`, `RIDE`, the baked strides of `bakeStride`), their materials floored and tamed.
- **Cast and structure pages** are not part of this build.

### 2.5 The horses (the one table)

| Who rides | Horse size | Coats | Notes |
| --- | --- | --- | --- |
| Haldor | 1.65 | white, no marking | the commander's horse. He is on it at frame 0 and never off it |
| the Qi champion `QC` | 1.42 | gray | |
| the hammer (20 copies, `QR1` to `QR5`) | 1.42 | gray, chestnut, creamy, chestnut by `k % 4` | no white: white is Haldor's |
| the horse-archers `HA1` to `HA3` | 1.42 | creamy, gray, chestnut | |
| the raider champion `RC` | 1.22 | chestnut | never dark near a lens (a dark coat in shade is a flat cut-out) |
| the raider horse (12 copies) | 1.22 | chestnut, brown, darkbrown, chestnut | copies only may be dark |
| `RR1` to `RR3`, `RV` | 1.22 | chestnut | |

- Every horse is `R.createRideHorse({ name, size, coat, marking })`, every seat `R.createMount(horse, rider, pose)`, every
  ride `mount.ride(path.at(t), { path, hands: 'left', extra })` on a `R.ridePath(keys, { horse, groundAt, skids, rears })`.
  The gait comes from the path's speed. Lenses are placed from `R.mountMeasure(horse, rider)` (`QM`, `RM` in the Shots
  file), never from metres typed for one size.
- A full mount takes its copy's coat and marking (`COAT_OF`), so a horse does not change colour on a cut.
- A full mount rides its copy's own track, sampled every 0.2 s (`createRiders().assign`), unless section 4 gives it a
  path of its own (S15, S19, S43).

### 2.6 The lens recipes

**R5, the five on one band** (the user's model: BODY_ACTING S1, 2.40 to 7.80 s; `MODEL-body-acting-0-03-five-fill-the-field.png`).

```js
// M: the band's middle [x, z]; beta: the lens's bearing from M; D: its distance. Bearings as in 2.2.
const D2R = Math.PI / 180;
const lensAt = (M, beta, D) => [M[0] + D * Math.sin(beta * D2R), M[1] - D * Math.cos(beta * D2R)];
// a mark on the band: s metres along it (+ is screen right), d metres off it (+ is away from the lens)
const mark = (M, beta) => (s, d = 0) => [M[0] - s * Math.cos(beta * D2R) - d * Math.sin(beta * D2R),
                                         M[1] - s * Math.sin(beta * D2R) + d * Math.cos(beta * D2R)];
```

- **The band:** the five stand across the frame, 1.1 to 1.3 m apart, each within 0.3 m of the band (`|d| <= .3`), at three
  heights (a crouch or a kneel, a stand, a raised arm or a rider), each with his own stance and his own idle or action
  (`A.lineup(5, seed, { bases, kinds, looks, arms, carry })` for the idles, as `bodyActingMoves.js:52-72`).
- **The lens:** 4.8 to 6.0 m from M, 38 to 42 degrees, never still (a push, a truck or a travel).
- **The lens's own lens:** `fewLensOf(cam, heads, { behind, soft: .9, share: .18, min: .22 })` (the copied Focus module, over
  `CS.fewSharp`). `behind` is the distance from the band to the nearest copy that stays in the shot.
- **Nobody of the crowd is nearer than 8 m behind the band** inside the lens's cone, nor in front of it, nor within 3 m of
  the lens: `keepOut({ battle, cam, from, to, few, heads, ground: GY, dead })` gives the ids; they are `hidden` for the
  shot, from its first frame to its last. At 5.4 m and f/0.3 a man 8 m behind the band is blurred by 13 % of his head: he
  is a soft shape. A man 0.3 m off the band is blurred by under 1 px.
- **Where the five belong to a rank**, they stand as that rank's end, bent back along the band (an echelon). Section 4
  gives each band. The copies they stand in for are hidden.
- **The count on every frame** (`focusOf`, the builder's `focus-table.txt`): at most five readable (a head of 40 px or
  more of 1080, blurred by under 12 % of its width); each of the few blurred by 1 px or less.
- **Five is a ceiling.** A shot has as many in focus as its moment has. Section 4 says why wherever it is under three.

**R1, one face** (CROWD_SHOTS S2): `frameFor(fig, { size: 2.3, height: 'chest', side, tilt: 6, fov: 30 })`, `pushIn(.., {
rate: .08, arc: 2 })`, `CS.fewLens(.., headOf(fig), { behind })`. Only where the story isolates the man (S02, S14).

**RB, the big view** (`CAMERA_SHOTS.md` section 20b, CROWD_SHOTS S1, S4, S7): one of `CS.turningWide`, `CS.overTheMass`
wrapped in `CS.deepLens(c, focus, 6..9)`. All four must hold on every frame: everyone in it does one thing; no head of
40 px or more that is sharp; the lens moves from its first frame to its last (`CS.flowOf(cam, t) >= .03`, no ease at
either end); 1.3 to 2.7 s, then a cut to a few. Never while an arrow, a blade or a horse lands on anyone.

**RF, a fight seen close** (`CAMERA_SHOTS.md` section 19): the sword-fight test's own lenses through `camOf(id, name, turn)`
of the Duels module, both heads sharp (`CS.fewSharp(.., { behind: 4 })`), `impactCam(.., { tier: fightTier })`, no
hit-stop on steel or a board, a `fightWhip` of 6 frames onto each new pair (`smear: whipSmear(cam)`).

**A board is filmed from the side its face is on.** A blade laid across a board, or a shaft standing in one, is seen
40 to 60 degrees off the board's face, never edge-on and never past the striker's back.

### 2.7 The arrows

**A volley from range comes down from the sky, at a real speed, into what it hits.** Over the field's 45 to 65 m one real
arc cannot be both steep and fast (D6), and no shot shows the whole flight. So each shot draws the leg it shows, each a
true ballistic arc (g = 9.8):

| Leg | Shots | Drawn by | Numbers |
| --- | --- | --- | --- |
| **Out of the bow** | S07, S24 | the archery kit, for the four full archers: `archer.shots([{ release: AR.releaseAt(t), speed: 50, arc: 'low', target: skyPoint, stick: null, then: 'lower' }])`, `AR.solveShots` | `skyPoint` is 45 m along the bow's line, 40 to 43 degrees up. The arrow is one length out on the release frame, a streak for 3 frames, gone from the frame by the 4th. It is hidden 0.5 s after the release |
| **In the sky** | S08, S09 | the engine's own arrow (`AB.arrowAt`), as `drawArrows` draws it: the kit's war arrow and its streak | flight 3.2 s over 62 to 67 m, top at 12 to 14 m, 37 to 40 degrees down at the end; at 15 to 25 m/s it is far and small |
| **Onto the boards** | S10, S11, S25 | the film (`INVENTIONS`): for every arrow of the volley that ends within 9 m of the band, from 2.0 s before its hit | `p(tau) = tip - V * tau - .5 * g * tau² * up`, tau the time before the hit, `V` = 45 m/s along the volley's way and 45 degrees down. 1.5 m a frame, a streak as long as it went in the frame. The engine's arrow is not drawn in these shots |

- **An arrow is IN what it hits.** Into a board: `stick: { part: fig.props.shield, box: boardOf(fig), sink: .035 }`
  (`AR.seatArrow`), and it rides the board rigidly through every duck after. Into a man: `AR.bodyBox(fig, 'chest', {
  armour: .03 })`, `sink: .10`, and it rides him through his fall. Into the snow: it stands at 40 to 50 degrees, each
  leaning its own way (`leanOf`), with a puff.
- **A board that takes a shaft jolts its man** on that frame (`job.jolts`: 6 cm back, the elbow gives).
- **Boards against a falling volley are over the head, level or tipped up toward the arrows** (`aim: { dir }` on the
  stand-ins' `struck` job; `S.aimBoard`). Never below the shoulder.
- **Nothing is loosed before the order** in a shot that shows the order (the copies do not draw for it, their arrows are
  not drawn: `SHOT_NOW`).
- **The shot from the saddle** (S21, S22) is direct, at the kit's speed plus the horse's own:
  `R.looseSpeed(st, from, to, 52)`, about 58 m/s over 22 to 26 m, 0.40 s, a drop under a metre.
- **No arrow is seen flat at knee or helmet height** anywhere in the film.

### 2.8 The clocks

- **One scene clock** `WARP(t) = HSTOP(SLOW(t))`, as the current film builds it. Bodies, copies, horses, arrows, snow and
  the engine are read at `WARP(t)`. The lens's own move, the cut list, the captions, the look and the sound keep film time.
- **Slow motion, once:** the cut that decides the last fight (S37, S38): 15 film frames at a fifth, by the sword-fight
  test's own `finisherSlowMo` keys moved to the film (`DU.slow`). The 0.4 s it costs is given back on the cut into S39.
  No blink inside it; a face's beat inside it runs on the scene clock.
- **Hit-stops, 3 frames, caught up** (`hitStop(impacts, { catchUp: .12 })`), with `impactCam`'s kick and punch-in: the
  blade into the champion's board (S15), the first cut of the horses' pass (S19), the arrow into the rider (S22), the cut
  from the saddle (S41), the horse's shoulder (S42). None on steel, a board or a dodge in the fights (`fightTier`).
- `CAMERA_SHOTS.md` section 17's archer's shot is not used: nobody here shoots alone, and it cannot film a moving archer.

### 2.9 The draw budget and the frame rate

- **Compact the cast once, last:** `compactCast([...every full figure, ...every full horse], { rig, skipHidden: true })`
  after every figure is built, dressed, surfaced and armed, before `D.mount`. What changes shape or leaves a hand is
  marked `userData.compact = false` first (Haldor's cape, a dropped sword's twin, the boards of the duels).
- **Budget:** 700 draw calls a frame, 60 a figure. A shot shows at most five full figures and five full horses: about
  400 draws. The crowds are drawn by kind (`FOOT_KINDS`), culled by the lens every frame (`cullAll`), and a crowd with
  nobody in the picture is not drawn.
- **The dear shots** are S17, S19 and S20 (five and three full mounts with the crowds behind) and S45. In them: no crowd
  that is behind the lens, 700 flakes of snowfall, the shadow of the copies off. Read the badge on the frames
  `theater-samples.mjs` draws; under 20 fps in a shot is a finding for the delivery.
- **Hidden means not drawn:** a full figure outside its shots is `visible = false` (with its horse).

### 2.10 Faces

- **Names** (`EMOTIONS` in `cineFaceAct.js`): `calm`, `notice`, `surprise`, `alarm`, `fear`, `resolve`, `fury`, `shout`,
  `contempt`, `doubt`, `pain`, `smile`, `joy`, `groggy`, `asleep`. `asleep` is a dead man's face once he lies still.
- **A change takes 4 to 8 frames, with the head moving in the same frames** (`faceTrack` does it). A jolt (`notice`,
  `surprise`, `alarm`, `fear`) is eyes first; a set face (`resolve`, `fury`) brows, lids and head together.
- **A beat on a cut has `snap: true`. A beat inside a blow or a draw has `blink: false`.** No blink on a cut, none in the
  two frames after a hit, none in slow motion. A look target is cleared with `look: null` before the next shot.
- **`resolve` reads as a smirk** on a man drawing a bow or taking a blow on his board: use `fury` there (rounds 11, 12).
- **A man struck** shows it from the frame after the hit (`surprise` for 2 frames, then `pain`) until he lies still
  (`asleep`). **A man who strikes** shows the effort from his wind-up (`fury`, then `shout`).
- **Men near a blow answer within 8 frames, no two alike** in face or body (`fear`, `alarm`, `fury`, `resolve`; a duck, a
  board up, a flinch, a step back, a turn of the head).
- **Copies** take the engine's `expr` (claudeFace's names: `fierce`, `angry`, `stern`, `fear`, `shock`, `pain`).

### 2.11 Captions and sound

- **Captions** (one line, 65 characters at most, clear of the frame-rate badge), from each act's first frame to its last:
  - `I · The plan: the anvil ahead · the hammer on the right wing` (S01 to S05)
  - `II · The hammer meets their horse · the anvil comes on, boards up` (S06 to S23)
  - `III · The anvil: arrows over its own foot · man against man` (S24 to S38)
  - `IV · The hammer on their backs · the raider blocks break` (S39 to S46)
- **Sound** is the current film's mix, re-cued (`createEpicSound`): hooves by gait, the string and the air of each loosed
  arrow, shafts into wood and snow, steel on steel and on wood, bodies down, the horses' pass, breath and cries on the
  frames the faces shout. Each cue at `WARP.film(event)`. No video-game sound, nothing through the slow motion but one long
  low breath of air.

## 3. The shot list

Frames are film frames at 30 fps: a shot runs from its first number up to, not including, its second. "Lens" is the
lens's bearing from its subjects (2.2); the sun is at 168. **keep**: copy the current film's staging (its shot id in
brackets), with the fixes named in section 4. **restage**: the same beat staged another way. **new**: not in the current film.

| # | Id | Frames | Seconds | Story | Shows | Model scene | In focus | Lens | |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| S01 | `plan` | 0-81 | 0.00-2.70 | 1 | the two hosts, the two lines of attack | CROWD S4 lens over a host standing (S1's rules) | 0 (big view) | 232 to 210 | restage [`plan`] |
| S02 | `haldorFace` | 81-111 | 2.70-3.70 | 2 | Haldor, mounted, looks along the raider line | CROWD S2; FACIAL S2 | 1 | 130 | restage [`haldor`] |
| S03 | `order` | 111-171 | 3.70-5.70 | 2 | his sword up, then levelled; his four guards answer | CROWD S3; BODY S3 | 5 | 125 | new |
| S04 | `chief` | 171-222 | 5.70-7.40 | 3 | the chief's axe up; his four set their boards | CROWD S3; BODY S1 | 5 | 222 | restage [`chief`] |
| S05 | `stepOff` | 222-252 | 7.40-8.40 | 4 | five of the anvil step off, boards coming up | ARCHERY S6; CAMERA S2 (five) | 5 | 140 | restage [`stepOff`] |
| S06 | `archersReady` | 252-300 | 8.40-10.00 | 5 | four archers make ready, their captain's arm goes up | ARCHERY S3 `rank` | 5 | 150 | keep [`cavGo`] |
| S07 | `firstVolley` | 300-342 | 10.00-11.40 | 5 | the arm comes down; each looses on his own frame | ARCHERY S3 `order` | 5 | 142 | keep [`volley1`] |
| S08 | `anvilMarch` | 342-384 | 11.40-12.80 | 6 | the anvil's five at the double, boards up, the volley going over | ARCHERY S6 `duck`; BODY S4 runners | 5 | 106 | restage [`anvilAdv`] |
| S09 | `volleySky` | 384-405 | 12.80-13.50 | 7 | the volley noses over in the sky | ARCHERY S4 `sky` | 0 (the arrows) | 170 | restage [`rdFollow`] |
| S10 | `volleyLands` | 405-453 | 13.50-15.10 | 7 | it comes down on five raiders under their boards; one goes down | ARCHERY S4 `rain` | 5 | 222 | restage [`rdCav`] |
| S11 | `peek` | 453-477 | 15.10-15.90 | 7 | one looks over his bristling board | ARCHERY S4 `peek` | 2 | 215 | new |
| S12 | `champOut` | 477-513 | 15.90-17.10 | 8 | the Qi champion rides out of the hammer | HORSE S5 `start`, S9 `ahead4` | 1 | 106 | keep [`cavRide`] |
| S13 | `champsClose` | 513-543 | 17.10-18.10 | 9 | the two champions at each other | HORSE S10 `closing6` | 2 | 90 | keep [`cavMeet`] |
| S14 | `champFace` | 543-573 | 18.10-19.10 | 9 | the raider's board comes up | HORSE S10 `face6` | 1 | 230 | keep [`joustFace`], longer |
| S15 | `champPass` | 573-591 | 19.10-19.70 | 9 | the blade ridden into the board | HORSE S10 `pass6` | 2 | 285 | keep [`joust`], opens later |
| S16 | `champFall` | 591-621 | 19.70-20.70 | 9 | back over the croup; his horse runs on | HORSE S10 `fall6`, `on6` | 1 | 180 | keep [`unseat`] |
| S17 | `hammerCharge` | 621-648 | 20.70-21.60 | 10 | five of the hammer at the gallop | HORSE S9 `ahead4` | 5 | 118 | keep [`cavLens`] |
| S18 | `cavClose` | 648-687 | 21.60-22.90 | 11 | the two troops close | CROWD S4 | 0 (big view) | 210 to 193 | keep [`ridersAfter`], shorter |
| S19 | `cavClash` | 687-732 | 22.90-24.40 | 11 | through each other: a raider cut down, a Qi rider cut down | HORSE S11 `first7`, `clash7` | 5 | 202 | new |
| S20 | `raiderBreak` | 732-756 | 24.40-25.20 | 12 | three horse-archers on the flank of the breaking raider horse | HORSE S9 `ahead4` | 3 | 163 | restage [`driven`] |
| S21 | `chaseDraw` | 756-783 | 25.20-26.10 | 12 | one draws over the gallop and looses | HORSE S7 `draw3` | 2 | 135 | keep [`chaseDraw`] |
| S22 | `chaseHit` | 783-807 | 26.10-26.90 | 12 | a raider shot from his saddle | HORSE S8 `struck4` | 2 | 200 | keep [`chaseHit`] |
| S23 | `chaseDown` | 807-840 | 26.90-28.00 | 12 | down; his horse runs on | HORSE S8 `down4` | 1 | 150 to 200 | keep [`chaseDown`] |
| S24 | `archersOrder` | 840-888 | 28.00-29.60 | 13 | on the order they loose again, each in his own time | ARCHERY S3 `order` | 5 | 128 | keep [`archers`] |
| S25 | `volley2Lands` | 888-948 | 29.60-31.60 | 14 | the arrows come down into the north block | ARCHERY S4 `sky`, `rain`; CAMERA S20 | 5 | 218 | keep [`struck`] |
| S26 | `footCharge` | 948-993 | 31.60-33.10 | 15 | the anvil's charge, the raiders running to meet it | CROWD S4 | 0 (big view) | 189 to 173 | new |
| S27 | `footMeet` | 993-1017 | 33.10-33.90 | 15 | single men meet on the snow; one crosses the lens | CROWD S5 | 5 | 205 | keep [`footMeet`] |
| S28 | `circle` | 1017-1035 | 33.90-34.50 | 16 | pairs circle in guard | SWORD S2 | 2 to 4 | 145 to 215 | keep [`mass`] |
| S29 | `f1a` | 1035-1051 | 34.50-35.03 | 17 | a diagonal on an upright blade | SWORD S3 `clashA` | 2 to 4 | as the test | keep |
| S30 | `f1b` | 1051-1067 | 35.03-35.57 | 17 | a level cut on a low blade, a backhand on a hanging blade | SWORD S3 `clashB` | 2 to 4 | | keep |
| S31 | `f2a` | 1067-1087 | 35.57-36.23 | 17 | a cut laid across a board | SWORD S6 `block`; CAMERA S18 | 4 | | keep |
| S32 | `f2b` | 1087-1105 | 36.23-36.83 | 17 | a level cut leant out of | SWORD S6 `lean` | 4 | | keep |
| S33 | `f2c` | 1105-1119 | 36.83-37.30 | 17 | a sweep at the legs, on the board | SWORD S6 `sweep` | 2 | | keep, lens turned |
| S34 | `f2d` | 1119-1135 | 37.30-37.83 | 17 | the bash | SWORD S7 `bash` | 2 | | keep |
| S35 | `f2e` | 1135-1159 | 37.83-38.63 | 17 | the kick throws him | SWORD S7 `kick` | 2 | | keep |
| S36 | `f3a` | 1159-1176 | 38.63-39.20 | 17 | a cut at the head, ducked | SWORD S9 `duck5` | 2 | | keep |
| S37 | `f3b` | 1176-1184 | 39.20-39.47 | 17 | the cut across the chest | SWORD S10 `cut5` | 2 to 4 | | keep |
| S38 | `f3c` | 1184-1212 | 39.47-40.40 | 17 | slow: he goes down where he stands | SWORD S10 `slow5` | 2 | | keep |
| S39 | `turner` | 1212-1248 | 40.40-41.60 | 18 | five of the rear rank; one turns, the others after him | FACIAL S1; BODY S1 | 5 | 135 | restage [`turn`] |
| S40 | `wheel` | 1248-1293 | 41.60-43.10 | 19 | the hammer rounds the end of their line | CROWD S7 | 0 (big view) | 165 | keep [`wheel`] |
| S41 | `saddleCut` | 1293-1338 | 43.10-44.60 | 20 | a rider cuts the man who turned down; his three beside him | HORSE S12 `cut5` | 5 | 130 | keep [`strike`] + three |
| S42 | `bowl` | 1338-1368 | 44.60-45.60 | 20 | a horse's shoulder bowls a man over | HORSE S12 `bowl8` | 4 | 150 | keep [`strikeBowl`] + two |
| S43 | `pullUp` | 1368-1407 | 45.60-46.90 | 21 | two riders pull up, one rears; two raiders give way | HORSE S5 `stop`, `rear`; S12 `held5` | 4 | 225 | restage [`rear`] |
| S44 | `rout` | 1407-1470 | 46.90-49.00 | 22 | the south block runs, riders among its last men | CROWD S7 | 0 (big view) | 140 | restage [`rout`] |
| S45 | `lastOfRout` | 1470-1542 | 49.00-51.40 | 23 | three who run at the lens, riders behind | CROWD S8 | 3 | 140 | keep [`wide`] |
| S46 | `haldorEnd` | 1542-1620 | 51.40-54.00 | 24 | Haldor looks over the field; his guards; the anvil cheers | CAMERA S14; CROWD S3 | 5 | 130 | restage [`end`] |

**The count this plan aims at:** 41 close shots, each at its skill's level; 15 with five in focus; none with more than
five readable; none with a man or two alone on an empty field; 5 big views, 9.1 s in all (S01, S18, S26, S40, S44), each
followed by a cut to one to five figures.

## 4. The shots

In every block: **f** is a frame counted from the shot's first frame (f0). "M, beta, D" are R5's band (2.6). A man's
"mark (s, d)" is his place on the band. A face line is `second: emotion`, read as a beat of section 5.3.

### Act I · The plan

#### S01 `plan` · 0-81 · 0.00-2.70 · "I · The two hosts and the two lines of attack"

- **Beat (story 1):** seen from high above, the two hosts face each other. The anvil stands before the raider foot; the
  hammer is out on the right wing, opposite the raider horse.
- **Model:** the big view of a host standing (CROWD S1's rules, 0.00-6.23 s) on S4's lens (`crowdShotsFilm.js:325-329`).
- **Camera (RB):** `CS.turningWide({ at: 0, len: 2.7, centre: [-8, GY, 20], az: [-52, -30], r: [124, 116], h: [58, 52],
  drift: [3, -4], fov: 46, roll: [-1.5, 1.5] })` in `CS.deepLens(c, v(-8, GY + 1, 20), 9)`. The lens is high behind Qi's
  right rear and swings 22 degrees toward the south, sinking 6 m. It never eases.
- **In view:** near and left, the hammer (two troops, the champion before them, the horse-archers behind); beyond it the
  anvil's three blue blocks and the two archer blocks; across 49 m of white, the three brown blocks and, nearest on the
  right, the raider horse. Haldor on his white horse before his centre, the chief before his. Spruce and hills behind.
- **In focus:** nobody. The nearest man is 95 m off (a head of 7 px).
- **Everyone:** stands in his rank, alive (`AB.copyPose`: each his own arm, board, weight and look about; a standing horse
  shifts its weight on its own beat).
- **Done when:** the picture moves on every frame (`flowOf >= .03`); the two blue bodies and the two brown bodies each read
  as one against the other (the anvil before the foot, the hammer before the horse); no head over 12 px; frame 0 is a
  picture, not black.

#### S02 `haldorFace` · 81-111 · 2.70-3.70 · "I · Haldor"

- **Beat (story 2):** the Duke looks along the line he is about to break.
- **Model:** CROWD S2, the hard cut from the big view to one face (6.23-7.57 s; `crowdShotsFilm.js:317-320`); FACIAL S2
  (7.20-9.50 s), the brow that comes down.
- **Where:** `HALDOR` on the white horse at (-27.5, 0), facing 90, 9 m before his centre block. `QF1` to `QF4` stand round
  him on S03's marks, below this frame.
- **Camera (R1):** `frameFor(HALDOR, { size: 2.3, height: 'chest', side: 'frontRight', tilt: 6, fov: 30, x: .08 })`, then
  `pushIn(.., { from: 2.70, rate: .08, arc: 2 })`, then `CS.fewLens(.., headOf(HALDOR), { behind: 9 })`. From below his
  chin on his right, the sun behind the lens.
- **In view:** his head and shoulders, the circlet, the horse's ears at the bottom edge; his host a soft blue band.
- **In focus (1):** the story isolates the man who gives the order, and the next shot has his five.

| Who | Does | Face |
| --- | --- | --- |
| `HALDOR` | sits still, his sword low and back at his right thigh (`A.reach(.., { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] })`), out of the frame. f0-f12: his eyes, then his head, travel 25 degrees along the raider line, north to south. f13: the horse tosses its head; he gives with it | 2.70 `calm` (snap), look (12, GY + 1.6, -22); 3.10 look (12, GY + 1.6, 22); 3.33 `resolve`, the brows down with the head in 5 frames |

- **Done when:** his eyes move before his head; the change of face is inside the shot, 8 frames before the cut; nothing
  crosses his face; the band behind is soft and blue.

#### S03 `order` · 111-171 · 3.70-5.70 · "I · The order"

- **Beat (story 2):** Haldor raises his sword: the order. The men around him answer. He levels it at the raiders.
- **Model:** CROWD S3 (7.57-10.10 s; `crowdShotsFilm.js:171-191, 321-324`): the order with wind 8, strike 3, hold 13, each
  man answering on his own frame, the host's weapons going up soft behind. BODY S3 (9.07-11.80 s;
  `bodyActingMoves.js:148-217`): the straight-arm levelled order held 9 frames, four answers at 7, 11, 16 and 22 frames.
- **Band:** M (-27.5, 0), beta 125, D 7.4, lens 0.55 m up (the knee), fov 40.
- **Camera:** `frameFor(HALDOR, { size: .46, height: 'knee', side: 35, fov: 40, weapon: 1, also: [QF1, QF2, QF3, QF4],
  margin: .1 })`, then `truck(.., { from: 3.70, across: .12 })`, `pushIn(.., { rate: .03, arc: 1.5 })`, then `fewLensOf` on
  the five heads, `behind: 9`. The whole of the raised sword stays inside the picture.
- **In view:** five at three heights (the rider, two standing, two low), the horse whole; the centre block a soft band 9 m
  behind, its swords going up on their own beats from f24 (`brandish`, each copy delayed 0 to 18 frames by his place).

| Who | Mark (s, d) | Base | Does | Face |
| --- | --- | --- | --- | --- |
| `QF1` | (-2.5, -.2) | `heroStand`, tall | watches Haldor. f30: board and sword up together | 3.70 `notice`, look `HALDOR`; 4.55 `fury`; 4.72 `shout`; 5.20 `resolve`, look the raiders |
| `QF2` | (-1.3, +.25) | `shieldBrace`, low | eyes on the raiders; f26 his head comes round to Haldor; f35 he rises, sword up | 3.70 `resolve`; 4.50 look `HALDOR`; 4.85 `shout`; 5.35 `fury` |
| `HALDOR` | (0, 0), mounted | seated, reins left | f8-f15 wind: the sword dips back (`A.cockArm`). f16-f18 strike: straight up (`A.reach(.., { toward: [.22, 1, .12], extend: 1, blade: 'arm' })`). **f20 = 4.37 s: the order.** f19-f31 hold, alive (the point circles 3 cm). f32-f44 down and round. f45-f47: levelled dead straight at the raider line (`A.pointArm`, forward). f48-f59 held: the cut is on the hold | 3.70 `resolve` (snap); 4.10 `fury`; 4.30 `shout`; 4.85 `fury`; 5.15 `shout`, look (12, GY + 1.6, 0) |
| `QF3` | (+1.35, -.25) | `shoulderArms` | the first to answer: f26 sword straight up | 3.70 `notice`, look `HALDOR`; 4.50 `shout`; 5.00 `fury`, look the raiders |
| `QF4` | (+2.6, +.15) | `crouchReady` | the youngest: f24 looks to Haldor; f41 rises, sword up, down to his side by f55 | 3.70 `doubt`; 4.60 `notice`, look `HALDOR`; 5.05 `resolve`; 5.30 `shout` |

- **The horse:** stands, shifting weight; a head toss at f22; from f44 two steps forward at a walk (ride keys
  `[3.70, -27.5, 0], [5.15, -27.5, 0], [5.70, -26.7, 0]`).
- **Calls:** each guard `A.act(fig, { base: A.idle(seed, { base, kinds, carry: 'R' }), beats: [{ at, wind, hit, anticipation: 5,
  strike: 3, hold: 10, settle: 12, then }] })`; Haldor's arm as `extra` of `mount.ride` (the keys above, eased as `A.act`
  eases a beat).
- **Done when:** the sword's tip is 3 % or more inside the letterbox on f19-f31; his forearm never crosses his face; the
  four answer on four different frames and end in four different poses; five heads sharp; the band behind is soft and
  its swords are going up.

#### S04 `chief` · 171-222 · 5.70-7.40 · "I · The raider chief: they stand"

- **Beat (story 3):** the chief sees it. His axe goes up: stand. The boards come up.
- **Model:** CROWD S3 (the order, the answers); BODY S1 for the five (2.40-7.80 s; `bodyActingMoves.js:52-72`).
- **Band:** M (3.2, 0), beta 222, D 5.6, lens 1.25 m up, fov 40. The five face 270, their eyes on Haldor's host:
  look (-27.5, GY + 2.9, 0). The lens is on their left front, so the south sun is on the cheek it sees.
- **Camera:** `frameFor(CHIEF, { size: .62, height: 'waist', side: -48, fov: 40, weapon: 1, also: [RF1, RF2, RF3,
  RF4], margin: .08 })`, `truck(.., { across: -.10 })`, `pushIn(.., { rate: .04 })`, `fewLensOf(.., { behind: 9 })`.
- **In view:** the chief a step before four of his men; the centre block a soft brown band 9 m behind, its boards coming
  up as a ripple from f28.

| Who | Mark (s, d) | Does | Face |
| --- | --- | --- | --- |
| `RF1` | (-2.5, +.2) | board at his side; glances at the chief; f33 board up, standing tall behind it | 5.70 `doubt`, look `CHIEF`; 6.60 `resolve`, look west |
| `RF2` | (-1.25, -.15) | f26: the first board up, deep into `shieldBrace` | 5.70 `resolve`; 6.45 `fury` |
| `CHIEF` | (0, -.3) | f0-f9 watches, his jaw working. f15-f20 wind: the axe dips. f21-f23: straight up (`A.reach(.., { toward: [.25, 1, .1], extend: 1, blade: 'arm' })`), **f21 = 6.40 s**. f24-f36 held, alive. f37-f46: down to a guard before his chest, his feet set | 5.70 `contempt` (snap); 6.03 `fury`; 6.33 `shout`; 6.95 `fury` |
| `RF3` | (+1.3, +.1) | eyes wide at the host; f29 board up, a half step back with his rear foot | 5.70 `notice`; 6.55 `resolve` |
| `RF4` | (+2.55, -.1) | f38: the last; down into `shieldCrush`, up to a brace by f48 | 5.70 `fear`; 6.75 `resolve` |

- **Boards here are a wall before the chest** (no arrow is in the air yet): the rim under the eyes, tipped back 15 degrees.
- **Done when:** five faces lit on the lens's side (no black face under a hood); the axe whole in the picture with its edge
  leading; four boards up on four frames; the block behind soft, its boards rising.

#### S05 `stepOff` · 222-252 · 7.40-8.40 · "I · The anvil steps off"

- **Beat (story 4):** Qi's anvil steps off toward them.
- **Model:** ARCHERY S6 (20.03-21.63 s; `archeryMoves.js:131-141, 275`): a man at a run behind a board held square;
  CAMERA S2's low dolly (2.60-5.10 s) with five in the lens.
- **Who:** `QF5` to `QF9`, the file leaders of the south block (`qiInf3:7` to `:11`), 8.5 m ahead of its front rank.
- **Band:** M (front + 8.5, 30.4): (-27.9, 30.4) at f0, (-25.9, 30.4) at f30. beta 140, D 5.4 closing to 4.9, lens 0.35 m
  rising to 0.6 (the shin), fov 40. They face 90.
- **Camera:** `travelCam(t => bandMiddle(t), { ..., gain: -.5, aim: 1, fov: 40 })` set to the band's numbers, in `fewLensOf`,
  `behind: 8.5`.

| Who | Mark (s, d) | Starts | Does | Face |
| --- | --- | --- | --- | --- |
| `QF5` | (-2.5, 0) | f10 | each from a stand: the board comes off the hip and up before the chest in 8 frames, the first stride lands, and by f24 all five run at 3 m/s (`route` of `cineGait.js` from rest; `A.runStyle(g, { carry: 'shield', weight: 1 })`, `keepIn: true`, the stride's counter-twist cancelled as `archeryMoves.js:131-141`), each at his own phase (`A.groupRun(5, seed)`) | 7.40 `resolve` |
| `QF6` | (-1.25, +.2) | f5 | | 7.40 `fury`; 7.93 `shout` |
| `QF7` | (0, -.15) | f2 | the first to move | 7.40 `resolve`; 7.60 `fury` |
| `QF8` | (+1.25, +.15) | f7 | glances left at `QF7` f4-f10 | 7.40 `notice`; 7.75 `resolve` |
| `QF9` | (+2.5, -.1) | f13 | the last | 7.40 `doubt`; 8.00 `resolve` |

- **Behind:** their block steps off (the engine: 0 to 3.3 m/s over the shot), soft.
- **Done when:** no two neighbours start on one frame; no foot slides; every board is square to the front and does not wag;
  swords are low and clear of the faces; five sharp.

### Act II · The hammer meets their horse

#### S06 `archersReady` · 252-300 · 8.40-10.00 · "II · The archers make ready"

- **Beat (story 5):** behind the anvil the archers make ready.
- **Model:** ARCHERY S3 `rank` (11.53-13.53 s; `archeryMoves.js:92-96, 118-124, 230-236, 268`): two rows, the front kneeling,
  each archer at his own moment of the cycle, the captain's arm straight up.
- **Who:** `AR1` (kneels), `AR2`, `AR3` (kneels), `AR4`, `CAP`: the south end of `qiArch2`, stepped out 3 m beyond it.
- **Band:** M (-49.5, 26.3), beta 150, D 6.0, lens 0.7 m, fov 42, a dolly of 0.5 m/s toward the west.
  Marks: `CAP` (-2.6, -.25), `AR1` (-1.3, 0), `AR2` (-.1, +.15), `AR3` (+1.15, -.05), `AR4` (+2.35, +.1).
- **Hidden:** the rank's four south files (`qiArch2:4` to `:7`, `:12` to `:15`), S06 through S07, so the nearest copy is
  9 m behind the band.
- **Each archer** stands side-on to his mark, the bow hand east (`sideOn`), chest to the lens, head turned along the
  arrow and up 40 degrees (a lob). Stances as `archeryMoves.js` `STANCE` and `KNEEL` (`ARCH_STANCE`, `ARCH_KNEEL`).
- **Timing:** `AR.rankOrder(4, { order: 10.40, react: [.2, .5], since: 8.40, seed: 11 })` and nothing fitted afterwards: at
  f0 `AR2` is at the full draw and holds, alive; `AR1` takes an arrow from his quiver (f0-f9) and nocks (f17); `AR3` is
  nocked with the bow low, raises f20-f25, draws f26-f31; `AR4` reaches for his quiver at f14.
- **`CAP`:** `heroStand`, a glance along his rank; f11-f15 "draw!": the sword from low to straight up (`A.act` beat:
  anticipation 5, strike 3; `A.reach(.., { toward: [.22, 1, .12], extend: 1, blade: 'arm' })`), held to the cut.

| Who | Face |
| --- | --- |
| `CAP` | 8.40 `notice` (snap); 8.67 `fury`; 8.82 `shout`; 9.15 `fury` |
| `AR1` | 8.40 `notice`, look his arrow; 9.00 `fury` |
| `AR2` | 8.40 `fury`, look along his arrow |
| `AR3` | 8.40 `notice`; 9.25 `fury` |
| `AR4` | 8.40 `doubt`; 8.90 `notice` |

- **Behind:** the rest of the rank, each copy at his own moment (`f.draw` by his own release), soft; the anvil's rear ranks
  going away to the right, soft.
- **Done when** (ARCHERY's bars): the bow upright in its fist, the string through the drawing fingers, the arrow on the
  string; the bow arm straight at the full draw; no two of the four at one moment; the captain's raised arm clear of his
  face and 2 m clear of `AR1`'s bow; four faces of the five readable.

#### S07 `firstVolley` · 300-342 · 10.00-11.40 · "II · Loose!"

- **Beat (story 5):** at the same moment their first volley goes up.
- **Model:** ARCHERY S3 `order` (13.53-14.93 s; `archeryMoves.js:269`): the arm down, the arrows out 0.2 to 0.5 s after, in
  a ripple.
- **Band:** the same five on the same marks. beta 142, D 5.0, lens 1.45 m, fov 34, a push of 0.1 m/s: waist up, faces.
- **Timing:**

| Frame | What |
| --- | --- |
| f9-f11 | `CAP` gathers; f12-f14 his arm and sword come straight down and out toward the raiders, across the picture (`A.pointArm`). **f12 = 10.40 s: the order** |
| f18, f21, f24, f27 | `AR2`, `AR3`, `AR1`, `AR4` loose, each on his own frame: the string hand back past the ear, the bow tipped forward, the arrow one length out and a streak for 3 frames (the leg "out of the bow", 2.7) |
| f18-f51 | the rank behind looses in its own ripple (the engine: 10.64 to 11.72 s), soft streaks climbing out of the top of the frame |
| f28-f41 | each follows through 12 frames and follows his arrow with his eyes, then his head; `AR2` lowers and reaches for his quiver at f34; `CAP`'s sword is down at his side by f32 and he watches the volley go |

| Who | Face |
| --- | --- |
| `CAP` | 10.00 `fury` (snap); 10.30 `shout`; 10.85 `notice`, look the sky to the east |
| `AR2` | 10.00 `fury`; 10.65 `notice`, look up |
| `AR3` | 10.00 `fury`; 10.75 `notice` |
| `AR1` | 10.00 `notice`; 10.40 `fury`; 10.85 `notice` |
| `AR4` | 10.00 `notice`; 10.50 `fury`; 10.95 `notice` |

- **Done when:** nothing leaves a bow before f12; four releases on four frames; each release is one frame; the arrows
  leave 38 degrees or more above level at 1.5 m a frame or more; nobody is cut by an edge at his release; five sharp.

#### S08 `anvilMarch` · 342-384 · 11.40-12.80 · "II · The anvil comes on, boards up"

- **Beat (story 6):** the anvil marches on, holding its boards up as it comes. Its own volley goes over it.
- **Model:** ARCHERY S6 `duck` (the lens backing away before a man who runs behind his board; `archeryMoves.js:275`); BODY
  S4's runners, each out of phase (11.80-12.80 s).
- **Who:** `QF5` to `QF9` again, 8.5 m ahead of the south block's front: M from (-16.2, 30.4) to (-11.7, 30.4), 3.2 m/s.
- **Band:** square to beta 106 (nearly a rank abreast). Marks: `QF5` (-2.4, +.1), `QF6` (-1.2, -.1), `QF7` (0, +.15),
  `QF8` (+1.2, -.15), `QF9` (+2.4, 0).
- **Camera:** `travelCam(t => bandMiddle(t), { side: 1, dist: 1.6, height: 1.15, ground: GY, lookUp: 1.45, ahead: 5.6, gain:
  -.3, aim: 1, fov: 38 })`: 5.6 m ahead of them and 1.6 m to their south, losing 0.3 m/s to them. `lookUp` rises to 2.6
  over the shot so the sky over them opens. `fewLensOf`, `behind: 8.5`.
- **In view:** five at the double, boards up before their chests with the rims under their eyes; over them the volley,
  small against the sky, climbing from the left behind them and passing over toward the lens (the engine's arrows).

| Who | Does | Face |
| --- | --- | --- |
| `QF5` | runs low behind his board | 11.40 `fury` |
| `QF6` | calls the pace, f8-f24 | 11.40 `resolve`; 11.65 `shout`; 12.20 `fury` |
| `QF7` | sword at his thigh, steady | 11.40 `resolve` |
| `QF8` | f20: his eyes go up to the arrows, f24 his head; back to the front by f34 | 11.40 `resolve`; 12.07 `notice`, look the arrows; 12.53 `resolve`, look the raiders |
| `QF9` | f30: a shout | 11.40 `fury`; 12.40 `shout` |

- **Bodies:** `A.runStyle(g, { carry: 'shield', weight: 1 })`, a lean of 12 to 15 degrees (3.2 m/s is not a sprint), each
  his own phase and stride (`A.groupRun`), the boards square.
- **Done when:** five faces over five rims; nobody in step with his neighbour; the block soft behind and moving; arrows
  seen in the sky over them on f10 or later.

#### S09 `volleySky` · 384-405 · 12.80-13.50 · "II · The first volley in the sky"

- **Beat (story 7):** the volley climbs into the sky.
- **Model:** ARCHERY S4 `sky` (14.93-15.63 s, 21 frames; `archeryMoves.js:270`): a short upward pan with the volley as it
  noses over.
- **Camera:** from the snow south of the flight, at (-4, 47), 1.3 m up, fov 52, roll -3 to 0. It looks at
  (-17, GY + 12.5, 22) on f0 and at (2, GY + 7.5, 26) on f20: a pan of 28 degrees to the east, tipping down from 27
  degrees to 16. `CS.deepLens`, f/8.
- **In view:** sky in the upper four fifths, the far spruce and hills along the bottom; sixteen shafts with their streaks
  (and sixteen more, smaller, further north) from level to 25 degrees nose-down; on the last 5 frames the raiders' raised
  boards come into the lower right, small and soft.
- **In focus:** nobody. The arrows are the subject.
- **Done when:** sky is above the arrows and the ground far below them (their height reads); twelve shafts or more are in
  the frame; they nose down across the shot; the lens never rests.

#### S10 `volleyLands` · 405-453 · 13.50-15.10 · "II · It comes down on their line"

- **Beat (story 7):** it comes down on the raider line. The raiders crouch under their boards, arrows standing in the
  wood and the snow, and a man goes down.
- **Model:** ARCHERY S4 `rain` (15.63-17.43 s; `archeryMoves.js:98-116, 231-235, 271`): low and oblique to a line of men
  under boards; eight shafts into the boards in 0.4 s, four into the ground; the men crouch deeper.
- **Who:** `RF5` to `RF9`, the south end of the south block's front rank (`rdInf3:0` to `:4`), bent back along the band.
- **Band:** M (12.2, 30.7), beta 222, D 5.2, lens 1.0 m rising to 1.25, fov 42, creeping in 0.3 m/s. Marks: `RF9`
  (-2.5, +.1), `RF8` (-1.25, -.1), `RF7` (0, 0), `RF6` (+1.25, +.15), `RF5` (+2.5, -.1). They face 270.
- **The boards:** over the heads, tipped up toward the arrows (west, 40 to 45 degrees up), each at his own height, from f8
  at the latest: the stand-ins' `struck` job with `aim` set to where the arrows come from (the west). From this lens a board's face is seen 48 degrees
  off, and the face under it is seen beside its rim.
- **Camera:** the band's lens in `impactCam(.., impacts)` (each shaft a weight 1, the one into `RF5` a weight 2) and
  `fewLensOf`, `behind: 8`.

| Frame | What lands (the leg "onto the boards", 2.7: from the upper left, 45 degrees down, 1.5 m a frame) |
| --- | --- |
| f0-f8 | the five get their boards up, each on his own frame (`RF7` f0, `RF9` f2, `RF6` f4, `RF8` f6, `RF5` f8) |
| f10 | into `RF7`'s board (it jolts him) |
| f12, f19, f29, f38 | into the snow among them and before them |
| f14, f31 | into `RF9`'s board |
| f17, f34 | into `RF6`'s board |
| f21 | into `RF8`'s board |
| f24 | into `RF7`'s board, his second |
| **f26 = 14.37 s** | **into `RF5`**: he had let his board down a hand to look, and it goes past the rim into his chest |
| f41 | into `RF5`'s board, lying on him |

| Who | Does | Face |
| --- | --- | --- |
| `RF5` | f18-f24: lowers his board a hand to look. f26: struck. He folds where he stands (`A.collapse(fig, { at: 14.40, kind: 'fold', from: brace, mark, dir: north-east, ground: GY })`), his sword out of his hand (`A.dropPath`), down by f38, still | 13.50 `fear`, look up to the west; 14.10 `notice`; 14.40 `surprise`; 14.47 `pain`, look null; 14.90 `asleep` |
| `RF6` | beside him. f30: his head turns to the fallen; f33: down into `shieldCrush` | 13.50 `fear`; 14.47 `alarm`, look `RF5`; 14.75 `fear` |
| `RF7` | steady under two shafts; f32: shouts at the Qi line | 13.50 `resolve`; 14.20 `fury`; 14.55 `shout` |
| `RF8` | f33-f40: a step back, his board still up | 13.50 `alarm`; 14.50 `fear` |
| `RF9` | holds, his jaw set | 13.50 `fury`; 14.30 `resolve` |

- **Behind:** the south block, its boards up over its heads (the engine's startle), soft; arrows standing in it.
- **Calls:** `STAND.assign({ figs: [RF5..RF9], ids, from, to, kind: 'struck', marks, aim, fallDir, arrows })` of the copied
  StandIns (its round-15 form: startles chained, never replaced); the landing leg from the film's `drawArrows`.
- **If the engine strikes one of the five inside the shot** (the draft: `rdInf3:0` at 14.37), he is `RF5` and the time is
  the engine's. If not, `RF5` is struck at f26 as written and his copy stays hidden to the end of the film.
- **Done when:** every board is level over a head or tipped up to the arrows from f8, none below a shoulder; on f45 six
  shafts or more stand in boards and three or more in the snow, each IN it; the shaft in `RF5` is seen going in or seen in
  him as he folds; the arrows arrive 40 degrees or more below level; `RF5` is down where he stood and does not move again;
  nobody jumps from a crouch to upright in a frame; three faces or more read under and beside the boards; five sharp.

#### S11 `peek` · 453-477 · 15.10-15.90 · "II · Under the boards"

- **Beat (story 7):** arrows standing in the wood and the snow.
- **Model:** ARCHERY S4 `peek` (17.43-18.83 s; `archeryMoves.js:272`): one man behind his bristling board, rising over 8
  frames to look over its rim.
- **Camera:** `frameFor(RF7, { size: 1.5, height: 'chest', side: 'frontLeft', fov: 30, also: [RF6] })` from beta 215, 2.6 m,
  `pushIn(.., { rate: .06 })`, `fewLensOf` on the two heads, `behind: 8`.
- **In focus (2):** `RF7` and `RF6`. `RF8`'s shoulder is soft at the left edge, `RF5` lies soft at the bottom right, the
  block is soft behind: the man is among his own, as the shot before showed him.

| Who | Does | Face |
| --- | --- | --- |
| `RF7` | f0-f8: crouched under his board, breathing. f4: a late shaft into the snow a metre before him, a flinch of 2 frames. f9: one more into his board (a jolt). f14-f21: he brings the board down before his chest and rises to look over its rim | 15.10 `fear`, look the underside of his board; 15.57 `notice`, look west; 15.77 `fury` |
| `RF6` | f0-f10: his head down to `RF5`. f16: he looks up over his own rim | 15.10 `fear`, look `RF5`; 15.63 `resolve`, look west |

- **Done when:** the two shafts in `RF7`'s board ride it rigidly through the crouch and the rise; his eyes are over the
  rim by f21; the two faces differ; both sharp.

#### S12 `champOut` · 477-513 · 15.90-17.10 · "II · The Qi champion rides out"

- **Beat (story 8):** out on the right wing, the Qi champion rides out ahead of the hammer.
- **Model:** HORSE S5 `start` (26.47-27.97 s: the croup sinks, the push-off) and S9 `ahead4` on one rider (46.33-47.53 s;
  `horseRidingMoves.js:230-241, 530`).
- **Where:** `QC` on the gray, east along z 52.0: (-28.7, 52) at 3 m/s on f0, (-21.4, 52) at 9 m/s on f35: a canter that
  becomes a gallop inside the shot. The hammer stands 7 to 13 m behind him.
- **Camera:** the current film's `cavRide` on his **right** (the sun's side): `travelCam(t => JOUST.paths.q.sample(t), {
  side: 1, dist: 2.4, height: .64 * QM.head, lookUp: .56 * QM.head, fov: 30, ahead: 8.4, gain: -.5, aim: 1, ground: GY })`,
  `fewLensOf(.., { behind: 5, keepBehind: 3.5 })`.
- **In focus (1):** the story sends him out alone. The hammer he leaves is a soft band behind him, its horses shifting.
  The copies within 10 m of him are hidden.

| Who | Does | Face |
| --- | --- | --- |
| `QC` | reins in his left fist. His sword low and back at his right thigh (clear of his face from this side) until f28, then up to a carry at his shoulder by f33. He leans into the gallop as the gait changes (the seat's own lean) | 15.90 `resolve` (snap), look (34, GY + 2.2, 53.8); 16.50 `fury`; 16.95 `shout` |

- **Done when:** the footfalls are the kit's canter, then its gallop (never the two legs of a pair together); his face is
  lit and read; the horse is whole in the frame with ground under its hooves; snow flies from each hoof
  (`R.dustEvents`); no copy behind him can be read.

#### S13 `champsClose` · 513-543 · 17.10-18.10 · "II · Their champions ride at each other"

- **Beat (story 9):** the two champions ride at each other.
- **Model:** HORSE S10 `closing6` (51.13-52.33 s; `horseRidingMoves.js:538`): a long lens from behind one, the other
  growing.
- **Camera:** the current film's `cavMeet`: from behind `RC`, 4.5 of his heights behind where he is on f0 and 1.48 of them
  to the side beyond `QC`'s lane, at his head's height falling 0.13 of it; it looks at the place of the pass 0.68 of a
  height across; fov 21 to 17.5. Both riders inside the middle third. Haze pushed back (`LOOK_EXTRA.cavMeet`).
- **In focus (2):** `QC` coming on, his face; `RC`'s back and his horse's quarters, large.
- **Speeds:** Qi 9 to 13.3 m/s, the raider 7.6 to 11.1 m/s, closing at 24 m/s by the end.

| Who | Face |
| --- | --- |
| `QC` | 17.10 `fury` (snap); 17.60 `shout` |

- **Done when:** both gallop; `QC` grows 1.6 times over the shot; the frame is not a pale fog; the hammer is a far soft
  band behind him.

#### S14 `champFace` · 543-573 · 18.10-19.10 · "II · His board comes up"

- **Beat (story 9):** the raider's board comes up.
- **Model:** HORSE S10 `face6` (52.33-53.13 s; `horseRidingMoves.js:539`).
- **Camera:** the current film's `joustFace`, on his **left**, 40 degrees off his line (the sun's side): `D = (2.52 - .5 *
  k) * RM.head` ahead of him, 0.3 of `RM.head` up, looking at 0.6 of it, fov 36, travelling with him. `fewLensOf(..,
  { behind: 5, keepBehind: 3.5 })`.
- **In focus (1):** the story has two champions; this is the one who will lose. His own horse and the south raider block
  are a soft band behind him.
- **Longer than now (30 frames, not 23):** it holds his face until 7 frames before the blow, so the next shot does not open
  on the side of his hood (round 15, both critics).

| Who | Does | Face |
| --- | --- | --- |
| `RC` | f0-f10: rides hard, his sword on his far side, his board at his left side. f11-f16: the board comes up and across his chest to his right front. f17-f29: braced behind it, his eyes over its rim | 18.10 `fury` (snap), look `QC`; 18.60 `resolve`; 18.90 `alarm` |

- **Done when:** his face is three-quarter and lit from f0; the board is up by f16 and does not cover his eyes; his
  expression changes twice inside the shot.

#### S15 `champPass` · 573-591 · 19.10-19.70 · "II · A blade ridden into a board"

- **Beat (story 9):** the Qi champion's blade is ridden into it.
- **Model:** HORSE S10 `pass6` (53.13-53.93 s; `horseRidingMoves.js:246-260, 447-475, 540`).
- **Staging:** the copied Joust module, unchanged: `createJoust({ q, r, battle, t: 19.333, groundAt, pose, rebound: [.3,
  .62, .15] })`. `QC`'s arm is straight out to his sword side (`JOUST_OUT`), the blade across the board's face with its
  middle two thirds, 0 to 3 cm in; the raider's line is moved by the solve, not by hand.
- **Camera:** the current film's `joust` lens (from behind `QC`'s far shoulder: 1.35 of his heights back and 0.85 to the
  side away from the raider, at his shoulders, looking 0.77 ahead and across the lane at the raider's chest; fov 40) in
  `impactCam(.., [the blow])`. The board's face and the raider's face come at the lens; `QC`'s back does not cover the
  contact.
- **Timing:** f0-f6 the last 6 m of the approach. **f7 = 19.333 s: the blow**, a hit-stop of 3 frames. f8-f17: the
  blade rebounds up off the board; `RC` starts back out of his saddle.
- **In focus (2):** `RC` (face and board), `QC` (arm and blade).

| Who | Face |
| --- | --- |
| `RC` | 19.10 `alarm` (snap); 19.36 `surprise`; 19.45 `pain`, look null |
| `QC` | 19.10 `shout` (snap) |

- **Done when:** the blade lies across the board (never its point first), 0 to 3 cm past its face on the contact frame; the
  horses pass 1.5 m or more apart; the raider's face is in the picture on the frame of the blow.

#### S16 `champFall` · 591-621 · 19.70-20.70 · "II · Back over the croup; his horse runs on"

- **Beat (story 9):** the raider champion goes back over his horse's croup into the snow, and his horse runs on.
- **Model:** HORSE S10 `fall6` and `on6` (53.93-56.33 s; `horseRidingMoves.js:541-542`); `R.unseat(horse, rider, path, {
  at, kind: 'back', groundAt })`.
- **Camera:** the current film's `unseat` lens: low, square to his lane on its south side, 2.1 of `RM.head` off closing
  to 1.35 once he is down, looking 0.6 m ahead of where he lands; fov 42; `impactCam` on the landing.
- **Timing:** f0-f8 he is in the air behind his horse, his sword leaving his hand (`dropProp`); f9 he lands on his back
  (a burst of snow and clods), slides 1.5 m, still by f22; his horse crosses the frame and is gone by f6, its saddle empty.
- **In focus (1):** `RC`. The south blocks are a soft band 20 m beyond.

| Who | Face |
| --- | --- |
| `RC` | 19.70 `pain` (snap); 20.45 `asleep` |

- **Done when:** he goes back over the croup (a heavy blow on a board may throw a rider); he lands clear of every hoof and
  does not rise; the horse never slows; his sword lies in the picture, clear of his body.

#### S17 `hammerCharge` · 621-648 · 20.70-21.60 · "II · The hammer charges"

- **Beat (story 10):** the hammer charges at a full gallop.
- **Model:** HORSE S9 `ahead4` (46.33-47.53 s; `horseRidingMoves.js:230-241, 530`): low, ahead of the front rank, backing
  away slower than it comes.
- **Who:** `QR1` to `QR5` on full mounts, standing in for the front rank of `qiCav2` (`RIDERS.pick({ units: ['qiCav2'], n:
  5 })`; the draft: `qiCav2:0` to `:4`, from (-30, 69)-(-36, 80) to (-18, 73)-(-27, 83)), heading 112 at 11.9 to 14.1 m/s.
- **Camera:** the current film's `cavLens` as it ended (round 14): travelling with the south-end rider, `(3.3 - .35 * k)`
  of `QM.head` ahead of him and 0.22 to his outside, 0.23 up, looking 1.0 back along the rank at 0.48; fov 46.
  `fewLensOf` on the five riders' heads.
- **In focus (5):** each rider his own.

| Who | Does | Face |
| --- | --- | --- |
| `QR5` (nearest) | f12: his sword from a low carry to straight out before him | 20.70 `fury` (snap); 21.07 `shout` |
| `QR4` | low over his horse's neck | 20.70 `fury` |
| `QR3` | sword at his shoulder | 20.70 `resolve`; 21.20 `shout` |
| `QR2` | f4-f10: looks along the rank to his left, then to the front | 20.70 `notice`; 21.00 `fury` |
| `QR1` (farthest) | rides | 20.70 `fury` |

- **Behind:** the second rank and the other troop (copies, soft); the raider champion's horse going the other way, its
  saddle empty, small and soft.
- **Done when:** every horse gallops (the hinds, then the fores, then 3 frames in the air, in 12 frames), none in step with
  its neighbour; five horses whole (no muzzle cut by an edge); five faces read; snow from every hoof; 20 fps or more on
  the badge.

#### S18 `cavClose` · 648-687 · 21.60-22.90 · "II · The two troops close"

- **Beat (story 11):** the two cavalries close.
- **Model:** CROWD S4 (10.10-12.83 s; `crowdShotsFilm.js:325-329`).
- **Camera (RB):** the current film's `ridersAfter`, shorter: `CS.turningWide({ at: 21.6, len: 1.3, centre: [2.7, GY, 53.9],
  az: [-30, -13], r: [80, 74], h: [31, 27], drift: [0, -5], fov: 42, roll: [-2, 1.5] })` in `CS.deepLens(c, v(8.7, GY + 1,
  67.9))`.
- **In view:** the hammer's two troops in from the left at the gallop, the raider troop coming down from the right; the
  gap between them from 30 m to 3 m; beyond, the two lines of foot standing 26 m apart with boards up.
- **In focus:** nobody (a head of 8 px).
- **Done when:** it ends on the frame before the first contact (23.00 s); the picture turns on every frame; nobody is
  struck in it.

#### S19 `cavClash` · 687-732 · 22.90-24.40 · "II · Through each other"

- **Beat (story 11):** they ride through each other, riders cut down on both sides.
- **Model:** HORSE S11 `first7` and `clash7` (57.93-60.93 s; `horseRidingMoves.js:265-291, 381-401, 544-548`): lanes a
  horse's pass apart, a lens fixed at a horse's knee beside the nearest lane, a different outcome in each lane, the
  nearest horse wiping the lens at the end.
- **A set piece of its own** (`hammerAnvilClash.js`): three lanes through C (9, 68), 1.9 m and 4.1 m apart (1.1 to 1.38 of
  `R.passLane(qiHorse, rdHorse)`), Qi heading 112 at 13.8 m/s, the raiders 292 at 11.5 m/s. Each rider has a straight
  `R.ridePath` through C, from 1.2 s before his pass to 1.5 s after. Their copies are hidden for the shot. (The engine's
  troops cross at 70 degrees; the lanes are a cheated angle that the cuts hide.)
- **Camera:** HORSE `clash7`'s: `1.52 * QM.head` outside lane A on its south-south-west side (beta 202 from C), 0.28 of a
  horse's top up, looking square across the lanes at 0.45 of the tallest rider, `fovFor(tallest * 1.35, d)`, drifting
  0.3 m/s; `impactCam(.., impacts)`; `fewLensOf` on the riders in the picture.

| Lane | Who | What | When |
| --- | --- | --- | --- |
| A (nearest) | `QR1` against `RR1` | `QR1` cuts from the saddle (wound up over the shoulder in 9 frames, out in 3, through in 5: `cutPoses`, `cutAt` of the Joust module) into `RR1`'s body: the middle of the blade, 3 to 7 cm in (`S.contact`). `RR1` comes off the far side of his horse (`R.unseat(.., { kind: 'side' })`), lands, lies; his horse runs on | the cut **f9 = 23.20 s** (a hit-stop of 3 frames); he is down by f29 |
| B | `RR2` against `QR2` | `RR2`'s cut into `QR2`: `QR2` comes off the side of his horse, which runs on | the cut **f20 = 23.57 s**; down by f40 |
| C (farthest) | `QR3` | gallops through the gap, his sword out before him | f26-f38 |
| A | `RR1`'s horse | wipes the lens from right to left, its saddle empty: it covers 60 % of the frame on the last 3 frames | f38-f44 |

| Who | Face |
| --- | --- |
| `QR1` | 22.90 `fury` (snap); 23.10 `shout`; 23.40 `fury` |
| `RR1` | 22.90 `fury` (snap), look `QR1`; 23.23 `surprise`, look null; 23.30 `pain` |
| `RR2` | 22.90 `fury` (snap); 23.47 `shout` |
| `QR2` | 22.90 `resolve` (snap); 23.45 `alarm`; 23.60 `pain` |
| `QR3` | 22.90 `shout` (snap) |

- **The engine is told:** `passes: [{ a: <QR1's man>, b: <RR1's>, t: 23.20, falls: 'b', kind: 'side' }, { a: <RR2's>, b:
  <QR2's>, t: 23.57, falls: 'b', kind: 'side' }]`. The men: of `qiCav1`'s front rank and of `rdCav`, the two pairs nearest
  C at 23.0 s whom the engine does not unseat before 24.5 s and who are not `RV` (the draft: `qiCav1:1` and `:2`, `:6`
  for `QR3`; `rdCav:2` and `:10`).
- **Behind:** the rest of the two troops crossing, 10 m and more beyond lane C, soft; those nearer are hidden.
- **Done when:** each blade meets a body with its middle third, edge first, and goes on through; each struck rider comes
  off the SIDE of his horse and lies still; nobody is thrown through the air; both horses run on; no horse passes through
  a horse; five or fewer readable; snow from every hoof.
- **If it cannot be made right in the time:** one lane only, `first7`'s lens over `QR1`'s far shoulder for the cut on
  `RR1`, then the wipe. Say so in the delivery.

#### S20 `raiderBreak` · 732-756 · 24.40-25.20 · "II · Their horse breaks; horse-archers on its flank"

- **Beat (story 12):** the raider horse breaks and scatters. Qi's horse-archers ride along its flank.
- **Model:** HORSE S9 `ahead4` by its numbers (`horseRidingMoves.js:530`).
- **Who:** `HA1` (middle), `HA2` (on his left, nearest the raiders), `HA3` (on his right), full mounts on `qiChase`'s
  tracks: from (-13, 74) to (-6, 84), heading 152 at 16.5 m/s, three abreast within 0.4 m of one line (move a track by up
  to a metre to get it). The raider horse scatters 10 to 30 m to their left and ahead.
- **Camera:** `(3.94 - .37 * k) * Lb` ahead of `HA1` and `.54 * Lb` to his **right** (the side away from the raiders),
  a third of a mount's top up, looking `1.04 * Lb` behind him at 0.52 of `QM.head`; fov 44 (`Lb` a horse's length).
  `fewLensOf` on the three heads, `behind: 8`.
- **In focus (3):** the three faces, three-quarter, the sun behind the lens. The raider horse is a scattering soft mass
  beyond them on the frame's right (round 15's fault here was one face in profile).

| Who | Does | Face |
| --- | --- | --- |
| `HA1` | bow low over the withers (`waiting: 1`); f0-f10 an arrow from his quiver to the string; standing lightly in his stirrups | 24.40 `resolve` (snap); 24.87 `fury`, look `RV` |
| `HA2` | an arrow nocked, bow low; his head to the raiders on his left | 24.40 `notice` (snap), look the raider horse; 24.80 `fury` |
| `HA3` | f8: points at a raider with his bow arm and calls to `HA1` | 24.40 `fury` (snap); 24.67 `shout` |

- **Done when:** three faces three-quarter and lit, none cut by the top of the frame; the gallop; the raider horse in the
  picture beyond them, unreadable.

#### S21 `chaseDraw` · 756-783 · 25.20-26.10 · "II · Drawn over the gallop"

- **Beat (story 12):** one draws over the gallop and shoots.
- **Model:** HORSE S7 `draw3` (40.07-41.07 s; `horseRidingMoves.js:204-223, 523`).
- **Staging:** the copied Chase module (`createChase`), with the plan's ids and times. `HA1` stands in his stirrups
  (`steady: 1`), his bow canted 46 degrees, and draws to his bow side, 50 to 66 degrees left of his way.
- **Camera:** the current film's `chaseDraw` as it ended: `travelCam(HA1's path, { side: -1, dist: .9, height: QM.eyes -
  .35, lookUp: QM.eyes - .3, fov: 36, ahead: 4.8, aim: 1, gain: 0, ground: GY })`: ahead of him on his bow side, a little
  above his bow hand, so no limb, fist or string crosses his eyes.
- **Timing:** f5-f13 the draw (9 frames); f14-f19 the hold, alive; **f20 = 25.867 s: the release**, in one frame, at the
  top of the stride (`R.smoothMoment`); f21-f26 the follow-through.
- **The arrow:** direct, about 58 m/s (`R.looseSpeed(st, from, to, 52)`), 24 m, 0.40 s.
- **In focus (2):** `HA1`; `HA2` beyond him, half a length back, at the half draw (he does not loose in the shot).

| Who | Face |
| --- | --- |
| `HA1` | 25.20 `fury` (snap), look `RV`; 25.93 `notice` (he watches it go). No blink in the shot |
| `HA2` | 25.20 `fury` (snap) |

- **Done when:** the bow arm is straight at the full draw; the string runs through his fingers; the arrow is on the string
  until f20 and a length out on f20; his eyes are open and uncovered; the draw does not bounce with the stride.

#### S22 `chaseHit` · 783-807 · 26.10-26.90 · "II · Shot from his horse"

- **Beat (story 12):** a raider is shot from his horse.
- **Model:** HORSE S8 `struck4` (44.03-45.13 s; `horseRidingMoves.js:213-226, 372-380, 527`).
- **Who:** `RV`, standing in for the raider 22 to 26 m from `HA1` and 50 to 70 degrees to the left of his way at the hit
  (the draft: `rdCav:8`); `RR3` half a length ahead of him.
- **Camera:** the current film's `chaseHit`: `impactCam(travelCam(RV's path, { side: 1, dist: 1.23 * RM.head, height:
  RM.chest - .65, lookUp: RM.chest - .25, fov: 40, ahead: 1.48 * RM.head, aim: 1 }), [the hit])`, on the side the arrow
  comes from.

| Frame | What |
| --- | --- |
| f0-f4 | `RV` twists in his saddle to look back over his right shoulder at the archers |
| **f5 = 26.267 s** | the arrow is in his chest (`AR.bodyBox(RV, 'chest', { armour: .03 })`, 10 cm): a hit-stop of 3 frames |
| f7 | his sword leaves his hand (`dropProp`) |
| f8-f20 | he tips off the far side of his horse (`R.unseat(.., { kind: 'side', side: -1 })`) |
| f8-f16 | `RR3` looks back and ducks flat beside his horse's neck (`R.duckKeys(k, -1)`) |
| f21-f23 | the horse runs on, its saddle empty |

| Who | Face |
| --- | --- |
| `RV` | 26.10 `fear` (snap), look `HA1`; 26.30 `surprise`, look null; 26.37 `pain` |
| `RR3` | 26.10 `fear` (snap); 26.40 `alarm`, look `RV` |

- **The engine is told:** `passes: [{ a: HA1's man, b: RV's man, t: 26.267, falls: 'b', kind: 'side' }]`.
- **Done when:** the arrow is IN him and rides him through the fall; his face shows it from the frame after the hit; he
  falls clear of every hoof; the horse does not slow.

#### S23 `chaseDown` · 807-840 · 26.90-28.00 · "II · Down; his horse runs on"

- **Beat (story 12):** he falls, and his horse runs on.
- **Model:** HORSE S8 `down4` (45.13-46.33 s; `horseRidingMoves.js:528`).
- **Camera:** the current film's `chaseDown`: `clearCam(chase.spot, .., { dists: [4.6, 5.6, 6.8], prefer: 175, spread: 50,
  h: .6, up: .55, fov: 42, push: .55 })` with its sideways drift of 0.16 m/s: low, from the south.
- **In focus (1):** `RV`. He lands at f2, rolls once, slides a metre and lies, the arrow upright in his chest, his sword
  beside him. The three horse-archers cross beyond him at f8-f20, 8 m and more off, soft and fast; his horse goes away
  small. The story isolates the fallen man.

| Who | Face |
| --- | --- |
| `RV` | 26.90 `pain` (snap); 27.45 `asleep` |

- **Done when:** he lies still from f14 to the cut; the arrow stays seated; the lens never rests; nobody behind is read.

### Act III · The anvil

#### S24 `archersOrder` · 840-888 · 28.00-29.60 · "III · On the order they loose again"

- **Beat (story 13):** on the captain's order, Qi's archers loose again, each archer in his own time.
- **Model:** ARCHERY S3 `order` (13.53-14.93 s), as the current film's `archers` shot ended (round 14: five faces at the
  full draw).
- **Where:** the archers' second stand, 9 m behind the anvil's rear rank: the rank at x -29.0 and -30.8, z 12.3 to 23.3.
- **Band:** M (-29.9, 26.3), beta 128, D 5.6, lens 1.5 m, fov 38, a dolly of 0.4 m/s to the south. Marks: `CAP`
  (-2.6, -.2), `AR1` kneeling (-1.3, +.1), `AR2` (-.05, -.1), `AR3` kneeling (+1.2, +.05), `AR4` (+2.4, -.05). The lens
  stands at (-25.5, 29.8), 5 m behind the anvil's rear rank, and looks north-west: the anvil is behind it.
- **Hidden:** the rank's four south files, for the shot.
- **Timing:** `AR.rankOrder(4, { order: 28.167, react: [.2, .5], since: 27.2, seed: 9 })`.

| Frame | What |
| --- | --- |
| f0 | `CAP`'s arm is up; two of the four are at the full draw, one is raising, one is nocking |
| **f5 = 28.167 s** | his arm comes down (`A.pointArm`, out to the raiders across the picture) |
| f11, f14, f17, f20 | `AR3`, `AR1`, `AR4`, `AR2` loose |
| f11-f44 | the rank behind looses in its ripple (to 29.5 s), soft |
| f21-f33 | each follows his arrow with his eyes and takes a new one from his quiver on his own frame |
| f34-f47 | `AR1` and `AR3` are drawing again; `CAP` points his sword at the north block and calls |

| Who | Face |
| --- | --- |
| `CAP` | 28.00 `fury` (snap); 28.13 `shout`; 28.60 `notice`, look the sky; 29.10 `fury`; 29.25 `shout` |
| `AR1` to `AR4` | 28.00 `fury` (snap); `notice`, look up, 0.25 s after each man's own release (staggered); `fury` again as he draws |

- **Done when:** S07's bars; no arrow in the sky before f5; five faces readable at f8; the rank a soft band behind.

#### S25 `volley2Lands` · 888-948 · 29.60-31.60 · "III · Into the outer raider blocks"

- **Beat (story 14):** the arrows come down into the outer raider blocks.
- **Model:** ARCHERY S4 `sky` and `rain` (14.93-17.43 s), filmed as CAMERA S20 films a strike from the sky
  (43.77-46.17 s; `cameraShotsAttack.js`): the lens is up while it comes and goes down with it; five men look up, each his
  own way. The current film's `struck` shot, on the north block.
- **Who:** `RF10` to `RF14`, the south end of the north block's front rank (`rdInf1:0` to `:4`), bent back along the band.
- **Band:** M (12.0, -21.3), beta 218, D 5.4, lens 1.05 m rising to 1.4. Marks: `RF10` (-2.5, +.1), `RF11` (-1.25, -.1),
  `RF12` (0, +.05), `RF13` (+1.25, -.15), `RF14` (+2.5, +.1). They face 270. The lens stands at (8.7, -17.0), in the gap
  between the north and centre blocks.
- **Camera:** the current film's `struck` lens on this band: `up = 1 - smooth(hit - .95, hit - .4, t)` with `hit` = 31.15 s:
  while `up` is 1 it looks 8.4 m up and 4.5 m to the west of M (fov 46, f/8, the five's boards along the bottom); it comes
  down with the arrows over 0.55 s (f18-f34) to the five (fov 40), opening to `fewLensOf(.., { behind: 8 })` as it lands.
- **The volley** is the leg "onto the boards" from f0: on f0 the first shafts are 25 m up and 25 m off, small, coming.

| Frame | What |
| --- | --- |
| f0-f17 | the five look up, boards rising over their heads, each on his own frame (`RF13` f0, `RF10` f3, `RF14` f6, `RF11` f9, `RF12` f12) |
| f38, f40, f43, f47, f49, f52, f55, f58 | shafts into the boards of `RF13`, `RF11`, `RF10`, `RF14`, `RF13`, `RF11`, `RF10`, `RF14` |
| f39, f44, f50, f57 | shafts into the snow |
| **f45 = 31.10 s** | **into `RF12`**, who had turned his head to shout at `RF11` and let his board swing aside |

| Who | Does | Face |
| --- | --- | --- |
| `RF10` | f46: ducks low under his board (`A.dodge(.., { kind: 'duck' })`) | 29.60 `fear` (snap), look up to the west; 31.20 `alarm` |
| `RF11` | f48: his head turns to `RF12` | 29.60 `alarm` (snap); 31.23 `fear`, look `RF12` |
| `RF12` | f30: shouts across at `RF11`. f45: struck. Down onto his knees and over on his side where he stands (`A.collapse(.., { kind: 'knees' })`), still by f58 | 29.60 `fury` (snap); 30.55 `shout`, look `RF11`; 31.13 `surprise`, look null; 31.20 `pain`; 31.55 `asleep` |
| `RF13` | f47: a step across before the fallen man, his board higher | 29.60 `resolve` (snap); 31.20 `fury` |
| `RF14` | f50: shouts at the Qi line | 29.60 `notice` (snap); 30.40 `fury`; 31.27 `shout` |

- **If the engine strikes one of the five** between 30.7 and 31.4 s, he is `RF12` and the time is the engine's. If not
  (the draft), `RF12` is struck as written and his copy stays hidden to the end.
- **Done when:** S10's bars; ten shafts or more are seen high and coming on f0-f17, and they stay in the frame as the lens
  comes down; the fall differs from `RF5`'s; the last shaft is in before f60.

#### S26 `footCharge` · 948-993 · 31.60-33.10 · "III · The anvil's charge"

- **Beat (story 15):** the two lines of foot run at each other.
- **Model:** CROWD S4 (10.10-12.83 s): high over the open end of the gap, turning all the way; the cut comes before they
  touch.
- **Camera (RB):** `CS.turningWide({ at: 31.6, len: 1.5, centre: [-1, GY, -2], az: [-9, 7], r: [84, 78], h: [30, 27], drift:
  [0, -5], fov: 40, roll: [-2, 2] })` in `CS.deepLens(c, v(-1, GY + 1, 0))`: over the south end of the gap, looking
  north along it.
- **In view:** Qi's three blocks in from the left at 5 to 6 m/s, the raiders' three from the right (from a stand at f0 to
  6 m/s by f24); the white between them from 24 m to 9 m; at the bottom edge the single men of the south wing running
  at each other; arrows standing in the snow before the outer blocks. The hammer and the champion's body are below the
  frame.
- **In focus:** nobody (a head of 9 px).
- **Done when:** both hosts run; no arrow lands in it; the fronts are 6 to 10 m apart on the last frame; the picture
  turns on every frame.

#### S27 `footMeet` · 993-1017 · 33.10-33.90 · "III · On the snow, man against man"

- **Beat (story 15):** the two lines meet on the snow, man against man.
- **Model:** CROWD S5 (12.83-14.77 s; `crowdShotsFilm.js:207-217, 330-333, 368`): the cut to the ground, a few men each in
  his own room, a runner across the lens to hide the next cut. The current film's `footMeet`.
- **Who:** `D4q` and `D4r`, `D1q` and `D1r` (two pairs, running at each other along z 45 to 47), and `D3q`, who crosses the
  lens. Each on a `cineGait` route that ends on his duel's first mark.
- **Camera:** at knee height (0.6 m rising to 1.1) from (-4.5, 52.8), moving east 0.45 m/s, looking north-north-east at
  the place the first pair meets, fov 46 closing to 40; `fewLensOf`, `behind: 12`; on the last 7 frames it gives way to
  `D3q` passing 1.2 m before it (`shot.smear = whipSmear(cam, { from: 33.67, to: 33.90 })`).
- **Behind:** the south blocks' fronts crash together at 33.7 s, 20 m beyond: a soft band (a head under 40 px).

| Who | Does | Face |
| --- | --- | --- |
| `D1q`, `D4q` | run east at 5.8 m/s, leaning 25 to 30 degrees, each his own phase; sword low and back, board forward | 33.10 `fury` (snap); `shout` at 33.33 and 33.42 |
| `D1r`, `D4r` | run west at 5.6 m/s, sword in the left hand, low | 33.10 `fury` (snap); `shout` at 33.40; `D4r` 33.10 `contempt`, 33.50 `fury` |
| all four | f10-f14: each pair comes to a sword's length and checks: the last stride lands, the guards come up (SWORD S2's guards). **Nobody swings** | |
| `D3q` | f17-f23: crosses the lens from left to right, a smear | 33.10 `fury` |

- **Done when:** five readable by f8, all sharp; runners lean and do not slide; no blade is swung; the wipe covers the cut.

#### S28 to S38 · the single fights · 1017-1212 · 33.90-40.40

- **Beats (story 16, 17):** pairs circle in guard; then one fight at a time.
- **Staging:** `hammerAnvilDuels.js`, a copy of `armyRushBattleDuels.js` with the new story's times and nothing else. Five
  pairs play the sword-fight test's own acts by its own moves (`swordFightMoves.createMoves`), each solved at the test's
  origin and put on the field: `D1` act II at (-0.76, 46.9), `D2` act III at (10.06, 40.04), `D3` act V at (4.72, 42.46),
  `D4` act II behind at (-7, 46.77), `D5` act IV behind at (6.76, 38.39). Every lens is the test's (`camOf`), looking
  north across the pair at the south blocks' clash, the sun behind it.
- **The faces** are the test's beats for each act (`ACT_BEATS` in the Duels module), on each pair's own clock.

| # | Id | Frames | Pair, the test's shot | The blow (SWORD_FIGHT) | What must be on the frames |
| --- | --- | --- | --- | --- | --- |
| S28 | `circle` | 18 | `D1` `circle`, turned -35, the pair cheated 60 degrees for this shot | S2, 3.60-5.10 s | both step along the arc in low guards; the raider's face three-quarter and lit, the Qi man three-quarter from behind; `D4` circling beside them |
| S29 | `f1a` | 16 | `D1` `clashA` | S3: his diagonal on an upright parry (6.667 s) | the blades meet at their middles, edge first; sparks where they meet; no freeze |
| S30 | `f1b` | 16 | `D1` `clashB`, turned -15 | S3: a level cut on a low parry, a backhand on a hanging parry (6.900, 7.133 s) | two contacts 7 frames apart; `D5`'s two both in the picture behind |
| S31 | `f2a` | 20 | `D2` `block`, turned 28; a `fightWhip` of 6 frames, pan 28 | S6: his cut laid across the board (11.667 s); CAMERA S18 `board3` | the blade ACROSS the board's face, seen 40 to 60 degrees off the face; chips; he skids 0.35 m; the south blocks soft behind |
| S32 | `f2b` | 18 | `D2` `lean` | S6: a level cut at the neck, leant out of (12.333 s) | the lean starts by the strike's first frame; 30 cm of air; the whole raised sword in the frame |
| S33 | `f2c` | 14 | `D2` `sweep`, turned 25 | S6: a sweep at the legs on the lowered board (12.800 s) | from 3 m up: the blade flat across the board's FACE, its point past the edge (in the current film the board is edge-on: turn the lens until its face shows) |
| S34 | `f2d` | 16 | `D2` `bash` | S7: the board in his chest (13.333 s) | he is driven a metre back on his feet |
| S35 | `f2e` | 24 | `D2` `kick`, turned 34 | S7: the kick (13.800 s) | the standing sole flat; he is thrown 2.6 m onto his back, his sword arm wide. Only a kick, a bash or a horse throws a man |
| S36 | `f3a` | 17 | `D3` `duck5`; a `fightWhip`, pan -28 | S9: a cut at the head, ducked (22.133 s) | the duck starts with the strike; the blade passes 16 cm over him; he stays coiled |
| S37 | `f3b` | 8 | `D3` `cut5` | S10: the cut across the chest (22.400 s) | the long blade's middle, 3 cm in, going on through |
| S38 | `f3c` | 28 | `D3` `slow5` | S10: 15 frames at a fifth; his sword leaves his hand; he goes down where he stands (23.28 s) | no air under him at any frame; he does not rise; the Qi man steps past |

- **Three faults of the current film to close:** (1) nobody lying in a lower corner of S28 and S30: the unseated champion
  lies at (4.4, 53.7), behind every lens here; count a fallen rider as dead in `keepOut`'s `dead`. (2) S33's board
  edge-on. (3) S31 with only snow behind: if the south blocks are not in its frame at a turn of 28, use 18.
- **Done when:** every swing meets a blade, a board or a body, or a man seen to dodge it; a copy of
  `tests/armyRushBattleDuels.test.js` for the new module passes; each of the eleven sits beside its SWORD_FIGHT frames on a
  parity sheet and reaches them.

### Act IV · The hammer

#### S39 `turner` · 1212-1248 · 40.40-41.60 · "IV · At the back of their line, a man turns"

- **Beat (story 18):** at the back of a raider block, a man turns and sees the Qi cavalry coming round the end of
  their line.
- **Model:** FACIAL S1 (3.20-7.20 s; `facialActingFilm.js`): one notices with his eyes first, alarm follows, and the man
  beside him follows 6 frames after. BODY S1 for five who each stand their own way.
- **Who:** `TURNER` (the man the first blade from a saddle will reach: the draft's `rdInf3:61`) and `RF1` to `RF4`, the
  south end of the south block's rear rank (`rdInf3:60`, `:62`, `:63`, `:64`).
- **Band:** M (8.7, 28.0), beta 135, D 5.2 closing to 4.7, lens 1.62 m, fov 36. Marks: `RF4` (-2.5, 0), `RF1`
  (-1.25, +.1), `TURNER` (0, -.15), `RF2` (+1.2, +.1), `RF3` (+2.4, -.05). On f0 all five face 285 (the fight): the lens
  sees five backs. The riders come from bearing 120 to 150.
- **Hidden:** ranks 3 and 4 behind the band; the fighting ranks 6 m and more beyond are the soft band.
- **Camera:** the band's lens (`lensAt(M, 135, D)`, 1.62 m up, looking at `TURNER`'s head: behind him, where he will
  look), closing 0.5 m over the shot, in `fewLensOf(.., { behind: 6 })`.

| Who | Does | Face |
| --- | --- | --- |
| `TURNER` | f0-f5: shifts from foot to foot, pressing forward. **f6:** his eyes go right, f8 his head over his right shoulder, f10-f16 his body round to face 135 (`A.act` beat: anticipation 3, strike 6). f24-f36: half a pace toward the riders, his board coming up before him | 40.40 `resolve` (snap), look the fight; 40.60 `notice`, look the riders (25, GY + 2.5, 45); 40.80 `alarm`; 41.20 `fear` |
| `RF2` | pushing with his board. f12 his head, f22 half round | 40.40 `fury` (snap); 41.00 `alarm`, look the riders; 41.27 `shout`, look `RF1` |
| `RF3` | on his toes, craning at the front. f18: his head over his left shoulder; round with his board by f34 | 40.40 `notice` (snap); 41.13 `surprise`, look the riders; 41.40 `resolve` |
| `RF1` | shoving the man before him. f28: his head round at `RF2`'s shout | 40.40 `fury` (snap); 41.47 `fear`, look the riders |
| `RF4` | shouting at the front; he never turns in this shot | 40.40 `shout` (snap) |

- **Done when:** each turn is eyes, then head, then body; four different moments; three faces or more to the lens by f30,
  each a different feeling, each lit; nobody behind them readable.

#### S40 `wheel` · 1248-1293 · 41.60-43.10 · "IV · The hammer rounds the end of their line"

- **Beat (story 19):** the hammer rounds the end of the raider line and wheels into their backs.
- **Model:** CROWD S7 (15.97-18.50 s; `crowdShotsFilm.js:337-339`): over the riders from behind, gaining on them.
- **Camera (RB):** the current film's `wheel`: `mass(t)` the middle of the hammer's mounted riders and its way;
  `CS.overTheMass(mass, { at: 41.6, len: 2.6, back: [24, 12], up: [18, 15], side: [12, 8], ahead: [16, 19], lookY: [1.2,
  1.3], fov: 46, roll: [-6, 2], ground: GY })` in `CS.deepLens(c, mass + 12 m ahead, 6)`. The arc is 2.6 s long in a shot
  of 1.5, so it never eases.
- **In view:** seventeen riders from behind and above at 9.6 to 13.6 m/s, sliding out under the lens; ahead of them the
  backs of the south block. The pressed fronts beyond are small, at the left edge.
- **In focus:** nobody.
- **Done when:** the lens gains on every frame; no rider's face and no raider's face is read; the shot ends 0.4 s or more
  before the first blade (43.63 s).

#### S41 `saddleCut` · 1293-1338 · 43.10-44.60 · "IV · The cut from the saddle"

- **Beat (story 20):** a rider cuts a raider down from the saddle.
- **Model:** HORSE S12 `cut5` (64.33-65.73 s; `horseRidingMoves.js:296-369, 553`): past the rider's sword shoulder at the
  struck man's face; the blade down onto him; he drops where he stands. The current film's `strike`, with the man's three
  beside him.
- **Who:** `QR1` on a full mount on the track of the rider who gives the engine's first blade into the rear rank inside the
  shot (the draft: `qiCav2:0`, at 43.63 s, at 11 m/s); `TURNER` where the solve puts him, within a step of his S39 mark;
  `RF1`, `RF2`, `RF3` on their S39 marks.
- **Camera:** `cut5`'s: 6.6 m (closing 0.45 m/s) back along the rider's way from `TURNER`, out beyond him from the rider's
  lane by 1.4 times his own offset from it (1.2 m at least), 1.75 m up, looking at him; fov 40; `impactCam(.., [the cut])`;
  `fewLensOf` on the four men and the rider. The horse passes beside him, never between him and the lens.

| Frame | What |
| --- | --- |
| f0-f6 | the rider comes on, his sword carried; `TURNER` braced behind his board; `RF2` sets his board beside him; `RF1` lifts his sword at the next rider; `RF3` breaks and runs into his own block, looking back once at f10 |
| f7-f15 | the rider winds up over his shoulder (9 frames) and leans out of his saddle toward the man (`tilt` -.35 to -.5) |
| **f16-f18 = 43.63 s** | the cut: down past the board's rim onto his helmet and shoulder, the blade's middle 3 to 7 cm in (the Joust module's solve, as the current film's `CUT_POSES`); a hit-stop of 3 frames |
| f19-f23 | the blade goes on through; the rider rides on, out of the frame by f30 |
| f17-f33 | `TURNER` folds where he stands (`A.collapse(.., { kind: 'fold' })`), his sword out of his hand at f20; down by f33; still |
| f18-f44 | `RF2` starts back a step, then backs away behind his board; `RF1` turns and runs |

| Who | Face |
| --- | --- |
| `QR1` | 43.10 `fury` (snap); 43.50 `shout` |
| `TURNER` | 43.10 `fear` (snap), look `QR1`; 43.67 `surprise`, look null; 43.73 `pain`; 44.25 `asleep` |
| `RF2` | 43.10 `resolve` (snap); 43.75 `alarm`, look `TURNER`; 44.10 `fear` |
| `RF1` | 43.10 `fury` (snap); 43.85 `fear` |
| `RF3` | 43.10 `fear` (snap) |

- **Done when:** the blade meets the man with its middle and goes on through; he is down where he stood with no air under
  him, and stays down; the rider's blade and the man's face are both in the picture on f16; four on foot and the rider
  readable; the user's fault of round 15 (one raider alone here) is gone.

#### S42 `bowl` · 1338-1368 · 44.60-45.60 · "IV · Bowled over"

- **Beat (story 20):** another rider bowls a man over.
- **Model:** HORSE S12 `bowl8` (65.73-66.73 s; `horseRidingMoves.js:554`).
- **Who:** `BW`, standing in for the man the next mounted blow on the rear two ranks reaches 3 to 8 frames into the shot
  (the draft: `rdInf3:65` at (8.4, 23.7), 44.67 s; whatever the engine calls that blow, it is staged as the horse's
  shoulder and the rider's sword stays carried); `RF6` and `RF7` beside him; `QR2` on a full mount on that rider's track.
- **Camera:** `bowl8`'s: 4.6 m before the man along his facing and 3.4 m to his side away from the horse, 1.0 m up, looking
  0.6 m behind him, fov 44, closing 0.4 m/s; `impactCam`. His face as the horse comes; he is thrown away from the lens.

| Frame | What |
| --- | --- |
| f0-f3 | `BW` faces the horse, his board up |
| **f4** | the shoulder takes him: thrown 1.9 m on a low arc (`S.throwDown(BW, { kind: 'shove', .. }, { dist: 1.9, apex: .4, slide: .5 })`, or the knockdown the horse test calls at `horseRidingMoves.js:296-369`), 5 or 6 frames in the air, on his back by f10, his sword arm wide, still by f20 |
| f4-f12 | `RF6` throws himself aside (`A.dodge(.., { kind: 'step' })`) and comes up running by f24 |
| f5-f14 | `RF7`, brushed, is turned two steps round |
| f0-f20 | `QR2` rides through and out of the frame |

| Who | Face |
| --- | --- |
| `BW` | 44.60 `alarm` (snap), look the horse; 44.77 `pain`, look null; 45.30 `asleep` |
| `RF6` | 44.60 `fear` (snap) |
| `RF7` | 44.60 `resolve` (snap); 44.80 `alarm` |
| `QR2` | 44.60 `fury` (snap) |

- **Done when:** a horse throws him (no blade does); he lands and lies; the horse is never between him and the lens.

#### S43 `pullUp` · 1368-1407 · 45.60-46.90 · "IV · Pulled up among them"

- **Beat (story 21):** the riders pull up among the broken raiders.
- **Model:** HORSE S5 `stop` and `rear` (31.37-35.07 s; `horseRidingMoves.js:164-169, 514-515`) and S12 `held5`
  (66.73-70.07 s): a stop on sliding hinds, a rear held 16 frames.
- **Who:** `QR3` on the track of `rearOf(BATTLE)`'s rider (a rider at 5 m/s or more who strikes nobody over the shot), with
  its `skids` and `rears`; `QR4` pulling up beside him; `RF6` and `RF7`, 2.5 m before `QR3`'s horse.
- **Camera:** HORSE `rear`'s numbers on his **left** side (the south-west): 1.95 of `QM.head` off, 0.5 of it up, looking
  at 0.74 of it, 0.2 ahead of where he stands, fov 40, closing 0.06 of a height a second; `fewLensOf`, `behind: 6`.

| Frame | What |
| --- | --- |
| f0-f4 | `QR3` gallops in at 6 m/s |
| f5-f19 | the stop: the hinds slide, he leans back on the reins, snow flies |
| f23-f31 | the forelegs come up (9 frames), his sword straight up |
| f32-f38 | the rear is held (the cut is on the hold) |
| f6-f30 | `QR4` comes in at a canter, leans 30 degrees into a turn, stops beyond him, his sword arm out at the men who run |
| f0-f20 | `RF6` backs two steps, lets his sword fall (`A.dropPath`); at f23 he throws his board arm up before the forelegs; from f30 he turns and runs |
| f4-f20 | `RF7` turns and runs across the lens, looking back once |

| Who | Face |
| --- | --- |
| `QR3` | 45.60 `fury` (snap); 46.45 `shout` |
| `QR4` | 45.60 `fury` (snap); 46.40 `shout` |
| `RF6` | 45.60 `fear` (snap); 46.37 `alarm` |
| `RF7` | 45.60 `fear` (snap) |

- **Behind:** the blocks break (45.6 s): men turn and run, soft.
- **Done when:** the hinds are planted and sliding through the stop; the rider is upright over his saddle in the rear and
  his face is clear of the horse's neck; two riders and two raiders readable, no two alike.

#### S44 `rout` · 1407-1470 · 46.90-49.00 · "IV · The raider blocks break"

- **Beat (story 22):** caught front and back, the raider blocks break.
- **Model:** CROWD S7's tools (`overTheMass`, `fleeing`), with the lens AHEAD of the mass.
- **Camera (RB):** `RO = routOf(BATTLE, GY)` (the south block's living men by `CS.fleeing`, from 1 s before the break,
  `fan: .6`, 5.6 to 6.4 m/s, a third looking back, a third with empty hands; they run for (49, 89)).
  `CS.overTheMass(RO.mass, { at: 46.9, len: 3.2, back: [-34, -14], up: [21, 17], side: [-8, -3], ahead: [-6, -10], lookY: [1,
  1.2], fov: 46, roll: [4, -3], ground: GY })` in `CS.deepLens(c, the mass's middle, 7)`: 17 to 21 m up, ahead of the
  rout and giving ground slower than it comes, looking back north-west over it at the field.
- **Why ahead:** a lens behind this rout looks into the low sun (the current film's `rout` shot). From ahead the sun is
  behind it, and the picture holds what the story says: the men who run, the riders among their last, the anvil's line
  and the dead beyond.
- **In view:** forty men running at the lens and under it, each on his own heading; eight or more riders at the gallop
  among and behind them, swords out (the engine's hammer on its `PURSUE` keys; its copies cut as they ride); behind, the
  trodden field.
- **In focus:** nobody (the nearest head is 17 m off: 37 px, from above).
- **Done when:** no face is read; six riders or more are in the picture; the lens moves on every frame; no man stands
  still.

#### S45 `lastOfRout` · 1470-1542 · 49.00-51.40 · "IV · The last of the rout"

- **Beat (story 23):** the last of the rout runs across the snow, Qi riders behind them.
- **Model:** CROWD S8 (18.50-21.10 s; `crowdShotsFilm.js:229-240, 340-343, 368`), as the current film's `wide`.
- **Who:** `RF11`, `RF10`, `RF13` (the left, the middle, the right), each on his own `cineGait` route toward (49, 89) at
  5.8 to 6.2 m/s; `QR2` and `QR5` on full mounts 39 m behind them, 15 m behind at the cut.
- **Camera:** `ahead3 = travelCam(RF10's route, { side: 1, dist: .5, height: .55, ground: GY, lookUp: 1.3, ahead: 5.4, gain:
  -.8, aim: 1, fov: 40, tilt: -6 })`; `whipIn(ahead3, { at: 49.0, frames: 11, hold: 2, from: () => frameFor(RF10, { size: 2.5,
  height: 'chest', side: 'frontLeft', tilt: 9, fov: 30 }) })`; `CS.fewLens(.., headOf(RF10), { behind: 7 })`;
  `shot.smear = whipSmear(cam)`.

| Frame | What |
| --- | --- |
| f0-f1 | the cut lands on `RF10`'s face, sharp |
| f2-f12 | the whip out |
| f13 on | three run at a lens on the snow ahead of them |
| f23-f36 | `RF10` looks back over his shoulder once, then drives harder |
| f47-f62 | `RF11` looks back, his second and longer look (his first at f18-f24) |
| f52-f67 | `RF13`, head down until now, looks round at the riders |

| Who | Carries | Face |
| --- | --- | --- |
| `RF10` | his sword still | 49.00 `fear` (snap); 49.80 `alarm`; 50.35 `fear` |
| `RF11` | nothing | 49.00 `alarm` (snap); 49.32 `fear`; 50.60 `surprise` |
| `RF13` | his board on his arm | 49.00 `fear` (snap); 50.80 `alarm` |

- **In focus (3):** CROWD S8's three. The two riders are soft and growing, their swords out to the side (`A.reach(.., {
  side: 'R', toward: [.5, .78, .38], extend: 1, blade: 'arm' })`).
- **Done when:** the cut lands sharp on a face for 2 frames; three fears on three different frames; the riders grow; no
  one else is read.

#### S46 `haldorEnd` · 1542-1620 · 51.40-54.00 · "IV · Haldor"

- **Beat (story 24):** Haldor looks over the field. It is won.
- **Model:** CAMERA S14 (26.63-28.63 s): a tilted close shot that pushes in; CROWD S3's five.
- **Where:** `HALDOR` rides his white horse at a walk into (10.5, 13), in the gap where the raider line stood, and halts at
  f14. `QF1` to `QF4` come up at a jog and stop round him, each on his own frame (f6, f10, f15, f20). The anvil's line is
  8 to 11 m behind them, cheering (`brandish` on the Qi foot's copies from 50.5 s, each on his own beat): the soft band.
- **Band:** M (10.5, 13), beta 130, D 5.2 closing to 4.6, fov 40, rolled 9 degrees. Marks: `QF1` (-2.4, +.1), `QF2`
  (-1.2, -.1), `HALDOR` (0, 0), `QF3` (+1.3, +.15), `QF4` (+2.5, -.1).
- **Camera:** `frameFor(HALDOR, { size: .7, height: 'chest', side: 40, tilt: 9, fov: 40, also: [QF1, QF2, QF3, QF4] })`,
  `pushIn(.., { from: 51.4, rate: .08, arc: 2 })`, `fewLensOf` on the five heads, `behind: 8`. The dead within 6 m of the
  lens are not drawn in this shot.

| Who | Does | Face |
| --- | --- | --- |
| `HALDOR` | f0-f14: the last steps, the halt. f15-f40: his eyes, then his head, go from the rout (the south-east) across the field to the north-east. f30-f42: his sword comes down from his thigh to hang at his side. f48: a breath out, a small nod | 51.40 `fury` (snap), look (40, GY + 1.6, 70); 52.07 `resolve`; 52.40 look (30, GY + 1.6, -20); 53.00 `calm` |
| `QF1` | f24: his sword up, a shout | 51.40 `fury` (snap); 52.20 `joy` |
| `QF2` | plants his board and leans on it (`leanOnWeapon`), breathing hard | 51.40 `groggy` (snap); 53.10 `smile` |
| `QF3` | looks up at Haldor, then where he looks | 51.40 `notice` (snap), look `HALDOR`; 52.60 `smile`, look the field |
| `QF4` | f40: his sword up | 51.40 `resolve` (snap); 52.75 `joy` |

- **The last frame** is still pushing in on his calm face. The film ends on a cut.
- **Done when:** his face changes twice with his head; the horse stands, alive; four guards do four things; the band
  behind is soft and cheering; nothing in the frame is still for more than 8 frames.

## 5. Data and pseudo-code

### 5.1 The cut list (`hammerAnvilStory.js`)

```js
import { sequence } from '../cineShots.js';
export const FPS = 30;
export const CUT = sequence(0, [
  // Act I · The plan
  { frames: 81, id: 'plan',         act: 'I',   name: 'I · The two hosts and the two lines of attack', ref: 'CROWD_SHOTS S1, S4' },
  { frames: 30, id: 'haldorFace',   act: 'I',   name: 'I · Haldor',                                   ref: 'CROWD_SHOTS S2; FACIAL_ACTING S2' },
  { frames: 60, id: 'order',        act: 'I',   name: 'I · The order',                                ref: 'CROWD_SHOTS S3; BODY_ACTING S3' },
  { frames: 51, id: 'chief',        act: 'I',   name: 'I · The raider chief: they stand',             ref: 'CROWD_SHOTS S3; BODY_ACTING S1' },
  { frames: 30, id: 'stepOff',      act: 'I',   name: 'I · The anvil steps off',                      ref: 'ARCHERY S6; CAMERA_SHOTS S2' },
  // Act II · The hammer meets their horse
  { frames: 48, id: 'archersReady', act: 'II',  name: 'II · The archers make ready',                  ref: 'ARCHERY S3 rank' },
  { frames: 42, id: 'firstVolley',  act: 'II',  name: 'II · Loose!',                                  ref: 'ARCHERY S3 order' },
  { frames: 42, id: 'anvilMarch',   act: 'II',  name: 'II · The anvil comes on, boards up',           ref: 'ARCHERY S6 duck; BODY_ACTING S4' },
  { frames: 21, id: 'volleySky',    act: 'II',  name: 'II · The first volley in the sky',             ref: 'ARCHERY S4 sky' },
  { frames: 48, id: 'volleyLands',  act: 'II',  name: 'II · It comes down on their line',             ref: 'ARCHERY S4 rain' },
  { frames: 24, id: 'peek',         act: 'II',  name: 'II · Under the boards',                        ref: 'ARCHERY S4 peek' },
  { frames: 36, id: 'champOut',     act: 'II',  name: 'II · The Qi champion rides out',               ref: 'HORSE_RIDING S5 start, S9 ahead4' },
  { frames: 30, id: 'champsClose',  act: 'II',  name: 'II · Their champions ride at each other',      ref: 'HORSE_RIDING S10 closing6' },
  { frames: 30, id: 'champFace',    act: 'II',  name: 'II · His board comes up',                      ref: 'HORSE_RIDING S10 face6' },
  { frames: 18, id: 'champPass',    act: 'II',  name: 'II · A blade ridden into a board',             ref: 'HORSE_RIDING S10 pass6' },
  { frames: 30, id: 'champFall',    act: 'II',  name: 'II · Back over the croup; his horse runs on',  ref: 'HORSE_RIDING S10 fall6, on6' },
  { frames: 27, id: 'hammerCharge', act: 'II',  name: 'II · The hammer charges',                      ref: 'HORSE_RIDING S9 ahead4' },
  { frames: 39, id: 'cavClose',     act: 'II',  name: 'II · The two troops close',                    ref: 'CROWD_SHOTS S4' },
  { frames: 45, id: 'cavClash',     act: 'II',  name: 'II · Through each other',                      ref: 'HORSE_RIDING S11 first7, clash7' },
  { frames: 24, id: 'raiderBreak',  act: 'II',  name: 'II · Their horse breaks; horse-archers on its flank', ref: 'HORSE_RIDING S9 ahead4' },
  { frames: 27, id: 'chaseDraw',    act: 'II',  name: 'II · Drawn over the gallop',                   ref: 'HORSE_RIDING S7 draw3' },
  { frames: 24, id: 'chaseHit',     act: 'II',  name: 'II · Shot from his horse',                     ref: 'HORSE_RIDING S8 struck4' },
  { frames: 33, id: 'chaseDown',    act: 'II',  name: 'II · Down; his horse runs on',                 ref: 'HORSE_RIDING S8 down4' },
  // Act III · The anvil
  { frames: 48, id: 'archersOrder', act: 'III', name: 'III · On the order they loose again',          ref: 'ARCHERY S3 order' },
  { frames: 60, id: 'volley2Lands', act: 'III', name: 'III · Into the outer raider blocks',           ref: 'ARCHERY S4 sky, rain; CAMERA_SHOTS S20' },
  { frames: 45, id: 'footCharge',   act: 'III', name: "III · The anvil's charge",                     ref: 'CROWD_SHOTS S4' },
  { frames: 24, id: 'footMeet',     act: 'III', name: 'III · On the snow, man against man',           ref: 'CROWD_SHOTS S5' },
  { frames: 18, id: 'circle',       act: 'III', name: 'III · Guards that circle',                     ref: 'SWORD_FIGHT S2' },
  { frames: 16, id: 'f1a',          act: 'III', name: 'III · A diagonal on an upright blade',         ref: 'SWORD_FIGHT S3 clashA' },
  { frames: 16, id: 'f1b',          act: 'III', name: 'III · A level cut, a backhand: two parries',   ref: 'SWORD_FIGHT S3 clashB' },
  { frames: 20, id: 'f2a',          act: 'III', name: 'III · His cut across the board',               ref: 'SWORD_FIGHT S6 block; CAMERA_SHOTS S18' },
  { frames: 18, id: 'f2b',          act: 'III', name: 'III · A level cut, leant out of',              ref: 'SWORD_FIGHT S6 lean' },
  { frames: 14, id: 'f2c',          act: 'III', name: 'III · A sweep at the legs, on the board',      ref: 'SWORD_FIGHT S6 sweep' },
  { frames: 16, id: 'f2d',          act: 'III', name: 'III · The bash',                               ref: 'SWORD_FIGHT S7 bash' },
  { frames: 24, id: 'f2e',          act: 'III', name: 'III · The kick throws him',                    ref: 'SWORD_FIGHT S7 kick' },
  { frames: 17, id: 'f3a',          act: 'III', name: 'III · A cut at the head, ducked',              ref: 'SWORD_FIGHT S9 duck5' },
  { frames: 8,  id: 'f3b',          act: 'III', name: 'III · The cut across his chest',               ref: 'SWORD_FIGHT S10 cut5' },
  { frames: 28, id: 'f3c',          act: 'III', name: 'III · Slow: he goes down where he stands',     ref: 'SWORD_FIGHT S10 slow5' },
  // Act IV · The hammer
  { frames: 36, id: 'turner',       act: 'IV',  name: 'IV · At the back of their line, a man turns',  ref: 'FACIAL_ACTING S1; BODY_ACTING S1' },
  { frames: 45, id: 'wheel',        act: 'IV',  name: 'IV · The hammer rounds the end of their line', ref: 'CROWD_SHOTS S7' },
  { frames: 45, id: 'saddleCut',    act: 'IV',  name: 'IV · The cut from the saddle',                 ref: 'HORSE_RIDING S12 cut5' },
  { frames: 30, id: 'bowl',         act: 'IV',  name: 'IV · Bowled over',                             ref: 'HORSE_RIDING S12 bowl8' },
  { frames: 39, id: 'pullUp',       act: 'IV',  name: 'IV · Pulled up among them',                    ref: 'HORSE_RIDING S5 stop, rear; S12 held5' },
  { frames: 63, id: 'rout',         act: 'IV',  name: 'IV · The raider blocks break',                 ref: 'CROWD_SHOTS S7' },
  { frames: 72, id: 'lastOfRout',   act: 'IV',  name: 'IV · The last of the rout',                    ref: 'CROWD_SHOTS S8' },
  { frames: 78, id: 'haldorEnd',    act: 'IV',  name: 'IV · Haldor',                                  ref: 'CAMERA_SHOTS S14; CROWD_SHOTS S3' },
], { fps: FPS });   // 1,620 frames: CUT.end === 54.0
export const T = { ...Object.fromEntries(CUT.map(s => [s.id, s.at])), END: CUT.end };   // never a key named `end` beside a shot's id
```

The Duels module's clock: its `OFF` is keyed to `T.circle` where the current module uses `ST.mass` (and `T.f1a`,
`T.f2a` unchanged), so each act lines up with the sword-fight test's own cut.

### 5.2 The events, and the shot each must fall in (the study and the unit test)

| Event (how it is read from the battle) | Window | Draft |
| --- | --- | --- |
| the anvil's front (10 % of tongues left out) moves at 2.8 to 3.4 m/s | all of S08 | 3.2 |
| the film's four archers' first releases (their `rankOrder` slots) | S07, f18 to f27, four different frames | 10.60 to 10.90 s |
| the first volley's top (the highest mean height of its arrows) | inside S08 or S09 | 12.9 m at 12.8 s |
| the first volley's landings on `rdInf3` | all inside S10 | 13.84 to 14.92 s |
| the champions' nearest pass (`passTime`) | S15, f6 to f8 | 19.333 s, 1.71 m |
| the hammer's mean speed | 11.9 m/s or more through S17 | 11.9 to 14.1 |
| the first contact of `qiCav1` and `rdCav` (`AB.firstContact`) | within 3 frames after S18's last | 23.00 s |
| the raider `RV` at the hit: range and bearing from `HA1` | 22 to 26 m, 50 to 70 degrees left of his way | 24.5 m, 66 |
| the second volley's last landing | before S26's first frame | 31.55 s |
| the gap between the fronts of `qiInf2` and `rdInf2` | 20 m or more on S26's first frame, 6 to 10 m on its last | 24.5, 9 |
| the first contact of each pair of blocks | within S27 | 33.67 to 33.75 s |
| the first mounted blow on a body of ranks 4 or 5 (`strikeBlows`) | S41, f12 to f20 | 43.63 s (f16) |
| the next mounted blow on ranks 4 or 5, another man | S42, f3 to f8 | 44.67 s (f2: add 0.07 s to `PT.wheel`) |
| `rearOf`'s rider (5 m/s or more, strikes nobody over S43) | exists | check |
| nobody the film shows down is up later (`auditArmy`) | the whole film | check |
| every lens against every man: nobody within 3 m of a lens, nobody before the band | every close shot | check |

### 5.3 The faces as data (`hammerAnvilFaces.js`)

```js
// one script for the film; every figure of 2.4 is in `cast` by the name this plan uses
const script = faceScript({
  cast: { HALDOR, CHIEF, QF1, /* ... every full figure ... */ },
  lines: [], duration: 54.0, cuts: CUT.map(s => s.at),
  opening: { HALDOR: 'calm', CHIEF: 'contempt' },
  beats: [
    // a line "3.33 `resolve`" of section 4 is one beat:
    { t: 3.33, who: 'HALDOR', emotion: 'resolve', blink: false },
    // "(snap)" on a shot's first frame; "look X" names a figure or a point; "look null" clears it
    { t: 2.70, who: 'HALDOR', emotion: 'calm', look: v(12, GY + 1.6, -22), snap: true },
    ...DU.beats,                                   // the duels: the sword-fight test's own beats (S28 to S38)
  ],
});
// each frame, after every body is posed:  script.apply(t, undefined, { headShare: .5 });
```

- Every full figure gets a `snap` beat on the first frame of every shot it is in (its face for that shot's start), and a
  `look: null` when its look target is behind it. A figure that is not in a shot needs no beat for it.
- A beat inside the slow motion (S37, S38) is on the scene clock (the Duels module does it).
- Blink seeds (`seeds` of `faceScript`) are chosen so no scheduled blink falls in S02, S14, S21 or the 6 frames either
  side of a hit.

### 5.4 The set pieces at a glance

(2026-12-16, the skill tests' own contacts: the marks written in this plan are `hammerAnvilShots.js` BANDS, which the build trials also read. On them,
1.2-1.25 m apart, a board, a sword, a bow or a fist went 7-19 cm into the next man, so the film stands its few set out further:
`SPACED_MARKS` at the top of `hammerAnvilFilm.js` (order, chief, stepOff, anvilMarch, archersReady, archersOrder, volleyLands, volley2Lands,
turner, haldorEnd), each band's middle man where he was, its lens and beats as they were. S41's RF2 stands at the first place beside the cut man
that keeps 1.6 m from RF1; S43's RF6 stands 3.4 m before the horse (2.7 in this plan) and RF7 crosses between him and the horse.)

| Shots | Few | M (x, z) | beta | D (m) | Lens up (m) | fov | Copies hidden for the shot |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S02, S03 | `HALDOR`, `QF1`-`QF4` | (-27.5, 0) | 130, 125 | 2.3, 7.4 | chest, 0.55 | 30, 40 | none (the block is 9 m behind) |
| S04 | `CHIEF`, `RF1`-`RF4` | (3.2, 0) | 222 | 5.6 | 1.25 | 40 | none (9 m) |
| S05 | `QF5`-`QF9` | (front + 8.5, 30.4) | 140 | 5.4 to 4.9 | 0.35 to 0.6 | 40 | `qiInf3:7`-`:11` |
| S06, S07 | `CAP`, `AR1`-`AR4` | (-49.5, 26.3) | 150, 142 | 6.0, 5.0 | 0.7, 1.45 | 42, 34 | `qiArch2:4`-`:7`, `:12`-`:15` |
| S08 | `QF5`-`QF9` | (front + 8.5, 30.4) | 106 | 5.8 | 1.15 | 38 | `qiInf3:7`-`:11` |
| S10, S11 | `RF5`-`RF9` | (12.2, 30.7) | 222, 215 | 5.2, 2.6 | 1.0 to 1.25 | 42, 30 | `rdInf3:0`-`:4` and `keepOut`'s |
| S24 | `CAP`, `AR1`-`AR4` | (-29.9, 26.3) | 128 | 5.6 | 1.5 | 38 | `qiArch2:4`-`:7`, `:12`-`:15` |
| S25 | `RF10`-`RF14` | (12.0, -21.3) | 218 | 5.4 | 1.05 to 1.4 | 46 to 40 | `rdInf1:0`-`:4` and `keepOut`'s |
| S27 to S38 | the ten duellists | the Duels module's `at` | the test's | the test's | the test's | the test's | `qiSkirm:*`, `rdSkirm:*`, from S27 to the end |
| S39, S41 | `TURNER`, `RF1`-`RF4`, `QR1` | (8.7, 28.0) | 135, 130 | 5.2, 6.6 | 1.62, 1.75 | 36, 40 | `rdInf3:60`-`:64` (to the end for `:61`), ranks 3 and 4 behind them, the cutter's copy |
| S42 | `BW`, `RF6`, `RF7`, `QR2` | the struck man's place | 150 | 5.7 | 1.0 | 44 | the three men's copies, the rider's |
| S43 | `QR3`, `QR4`, `RF6`, `RF7` | `rearOf`'s stop | 225 | 1.95 heights | 0.5 height | 40 | the two riders' copies, `keepOut`'s |
| S45 | `RF10`, `RF11`, `RF13`; `QR2`, `QR5` | on their routes | 140 | 5.4 | 0.55 | 40 | the rout's copies within 7 m behind them |
| S46 | `HALDOR`, `QF1`-`QF4` | (10.5, 13) | 130 | 5.2 to 4.6 | chest | 40 | the dead within 6 m of the lens |

### 5.5 Haldor's ride and his guards

```js
// R.ridePath keys [t, x, z] (a stand is two keys at one place); the gait follows the speed
const HALDOR_KEYS = [[0, -27.5, 0], [5.15, -27.5, 0], [5.70, -26.7, 0],     // S01 to S03: he stands; two steps on the order
  [8.9, -29.5, 13], [15.0, -17, 13], [31.0, -17, 13],                       // off screen: into the gap between his centre and right blocks, with the anvil
  [34.2, -3, 13], [48.0, -3, 13],                                           // behind the charge; he watches the fight
  [51.87, 10.5, 13], [54.0, 10.5, 13]];                                     // S46: onto the field at a walk, the halt at f14
// QF1 to QF4: cineGait routes that keep S03's marks beside him to 5.7 s and reach S46's marks at f6, f10, f15, f20 of S46
```

He and his guards are not men of the engine. Outside S01 to S03 and S46 they are not drawn.

### 5.6 The leg "onto the boards" (the film's `drawArrows`)

```js
// for a landing shot (S10, S11, S25): every engine arrow of the volley that ends within 9 m of the band's middle
const V_IMPACT = 45, DOWN = 45 * D2R, G = 9.8, LEAD = 2.0;
function landingAt(a, t, way /* [x, z] unit, the volley's way over the ground */) {
  const tau = a.hitAt - t; if (tau > LEAD) return null;                    // not yet in the sky of this shot
  const tip = a.tip;                                                       // where its point ends: in a board (seatArrow), a chest, or the snow
  if (tau <= 0) return { p: tip, d: a.dir, stuck: true };                  // it is IN it, and rides it
  const vx = V_IMPACT * Math.cos(DOWN), vy = -V_IMPACT * Math.sin(DOWN);
  const p = [tip[0] - way[0] * vx * tau, tip[1] - vy * tau - .5 * G * tau * tau, tip[2] - way[1] * vx * tau];
  const d = norm([way[0] * vx, vy + G * tau, way[1] * vx]);                // its heading on that frame (steeper as it comes)
  return { p, d, stuck: false, streak: Math.hypot(vx, vy + G * tau) / 30 }; // a streak as long as it went in the frame
}
// a.tip for a shaft into a board is solved once, before the film plays, on the board as its man holds it at a.hitAt
// (AR.seatArrow on boardOf(fig)); the frames of section 4's tables replace the engine's a.hitAt for the shafts they name
```

### 5.7 A frame, in order

```js
function frame(t) {                       // t: film time
  const s = WARP(t), shot = shotAt(t);    // the scene clock (2.8); the shot
  KO_NOW = HIDE[shot.id];                 // the copies this shot leaves out (keepOut, found once per shot before the film plays)
  drawCopies(s); drawRiders(s);           // the engine's men and horses, culled by the lens
  setPieces[shot.id]?.(s, t);             // the few: bodies first (targets before archers), then what they hold, then mounts
  drawArrows(s, shot);                    // the leg this shot shows (2.7)
  drawGround(s);                          // trodden snow, falling snow, bursts
  faces(t);                               // script.apply, after every body is posed
  const c = CAMS[shot.id](t, s);          // the lens (its own move on film time), with its own lens (fewLensOf / deepLens)
  applyLook(c, LOOK(subjectOf(shot), shot.id));
}
```

## 6. Looking at it, and what to deliver

1. **Before any page is loaded:** the study (5.2) prints `ok` on every row; `node scripts/test.mjs --files` on the new plan,
   Duels and Focus modules passes. Never `npm test`.
2. **Every page load goes through `node film/scripts/heavy.mjs`.** Build the bundle (2.1), then draw it:
   - `node film/scripts/heavy.mjs node film/scripts/theater-samples.mjs film/guides/tests/ARMY_RUSH_BATTLE/skilltest-hammer-anvil-theater outputs/skill-tests/army-rush-battle/annotated/build/frames --name=HAMMER_ANVIL`
   - `node film/scripts/shot-sheets.mjs outputs/skill-tests/army-rush-battle/annotated/build/frames --title="The Hammer and Anvil, from the annotated story"`
3. **Look at every shot:** its sheet (9 frames), then every frame through each action named in its table, then each of
   the few's faces on one full-size frame. Hold each against its "Done when".
4. **A parity sheet for every close shot** (`node film/scripts/parity-sheets.mjs <pairs.json> --out=<dir>`): the film's
   frames over the model scene's frames at the same moment of the action (the draw, the release, the contact, the fall).
   The windows are in section 3 and in `film/references/skill-tests/<SKILL>/NOTES.md`.
5. **The count** (`pilot.focusReport()` as the current film has it, to `focus-table.txt`): for each shot the most readable
   on any frame, and the softest of its few in pixels.
6. **No page check** (`check-film-*`, `check-theater-draws`, `theater-both-ways`) before the user has seen the bundle.
7. **The delivery**, `outputs/skill-tests/army-rush-battle/annotated/build/DELIVERY.md`: "If I stop now" at the top; the
   build stamp; a table of the 46 shots (the model scene, the calls used, at its level or what is short, how many in
   focus and the softest of them, every swing meeting something, the arrows' leg); what of this plan was changed and
   why; `INVENTIONS-hammer-anvil.md`; the unit tests run; "Still short", ranked.

**What the user stops on first** (look for each on every shot before delivering):

| The user's words | Where it can come back |
| --- | --- |
| "this soldier is fighting with air" | S27 (nobody swings), S28 to S38, S19, S41: a swing meets a blade, a board or a body, or a man seen to dodge it |
| "this arrow shoots so low" | S07, S24 (38 degrees up or more out of the bow); S09 (sky above, ground far below); S10, S25 (40 degrees down or more) |
| "soldier block the arrow falling so low with shield" | S10, S11, S25 and the copies behind them: every board over a head, level or tipped up |
| "this archer is just shooting here by himself" | S06, S07, S24 (five, the rank soft behind); S21 (the second horse-archer beyond him) |
| "5 people can give a sense of a field full of people" | the fifteen shots with five; spread across the frame, three heights, each his own action |
| "just one soldier standing there in focus with no soldiers around" | S41 (four on foot), S39 (five); one alone only in S02, S12, S14, S16, S23 |
| "not very good looking simplified face" | every figure of 2.4 wears the acting face; look at the riders and the archers |
| "the people are blurred when they should be in focus" | the softest of the few in every shot: 1 px or less |
| "not as good as those in the sword fight skill tests" | the eleven fight shots beside SWORD_FIGHT's frames |
| "the horses are too slow" | S12 to S23, S40 to S45: a gallop of 11.9 m/s or more wherever a horse charges, chases or rides off |
| men "oblivious to the battle" | every readable figure acts the moment; every big view moves on every frame and shows no face |

## 7. Invented here, and the risks

**For `INVENTIONS-hammer-anvil.md`** (each because no skill has it; keep each as small as written):

| What | Why no skill has it | Where |
| --- | --- | --- |
| A volley drawn in three legs | the archery kit flies one arc; over 60 m a steep fall and a real speed need two | 2.7, 5.6 |
| The five of a rank stood as its end, bent back along the lens's band | BODY_ACTING's line-up has no army behind it to keep soft | 2.6, S05, S10, S25, S39 |
| The horses' pass on lanes of its own, at a cheated angle | the engine's troops cross at 70 degrees; HORSE S11's lens needs lanes side by side | S19 |
| A mounted blow staged as the horse's shoulder whatever the engine calls it | the engine's shoves did not fall in the shot | S42 |
| Haldor's ride and his guards' routes | they are not men of the engine | 5.5 |
| The rout seen from ahead of it (`overTheMass` with a negative `back`) | CROWD S7 looks from behind, which here looks into the sun | S44 |

**Risks, and what to do:**

- **The sun's new place** changes every exposure the current film tuned. Draw S03, S04, S10, S14, S15 and S39 first. If a
  face is flat or hot, change the lens's side by 10 to 20 degrees before anything else; S13 and S15 keep the horse test's
  lenses, which look east past a rider, and need `expose: true`.
- **S19 is the largest new piece.** Its fallback is in its block.
- **`CS.overTheMass` with a negative `back`** (S44) is not used by any test. If it does not take one, fly the lens with
  `CS.flight` through three keys ahead of the rout (21 m, 19 m and 17 m up).
- **The engine's outcomes move** with every change of `scripted`, `passes` or `hidden`. Run the study after each, and
  tune `PT.wheel` last.
- **A full figure of a rank's end stands up to 2 m from its copy's place.** The change is on a cut. If it shows across
  S26 to S27 or S40 to S41, move the band's middle toward the copies.
- **Frame rate:** the current film plays 6 to 9 frames a second with five full mounts (S17). Say what the badge reads.
- **`frameFor` on a mounted figure** (S02, S03, S46) frames the rider. If it cuts the horse in S03, give it the horse's
  hooves through `also`.
- **Haldor's cape on a horse** may lie in the croup. Look at it in S03 and S46; pin its lowest row to the saddle's cantle
  if it does.
- **Time.** If the whole cannot be built at this level, build Acts I and II complete first, then III, then IV, and say
  where it stopped. A shot left out is better than a shot below its skill.
