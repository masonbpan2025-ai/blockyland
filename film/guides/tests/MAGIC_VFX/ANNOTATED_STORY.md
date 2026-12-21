# The Battle of Reedford (召陵) · the magic-vfx skill test · ANNOTATED STORY

The implementation plan written from `STORY.md` (same folder): what happens in time order, and for every shot the
camera, what is in view, who is in focus and what each of them does and feels, the skill scene it is modelled on, the
calls that stage it, the effects, the arrows, and what must be seen on the frames before the shot is called done.

**The builder builds from this file.** It reads this plan, the code and guides the plan points to, and nothing else of
the earlier rounds. Where the plan and `STORY.md` differ, section 1 says why.

- Written 2026-12-01 from `STORY.md` (18:58), the current film's code as it stood that evening, the last loop reviews
  (`outputs/skill-tests/magic-vfx/round-16/REVIEW.md`, `GEMINI_REVIEW.md`) and the user's notes
  (`user-notes/round-10.md`, `user-notes/round-16.md`).
- Scratch tools that produced the numbers below (node, no browser): `outputs/skill-tests/magic-vfx/annotated/`
  (`newcut.mjs`: this plan's cut list and clocks; `dump.mjs` / `dump.txt`: every lens and every figure's place in the
  current film, read from its box-figure study).
- **Nothing below was built or seen.** Every lens number is either the current film's (measured by `dump.mjs`, at its
  skill's level on the round-15 frames by both critics) or marked **NEW** (a starting value: probe it on box figures
  before the first bundle, section 7).

Notation: `f12` is the 12th frame of a shot (its first frame is `f0`); `F642` is a film frame at 30 fps; `B 17.77` is
battle seconds (section 2.4); heights are metres above the valley floor (`G0 = 4`); `(x, z)` is metres east, metres
south.

---

## 1. Read first: the new build, what is reused, what changes

### 1.1 New files only

The current film (`src/cinema/skillTests/magicVfx*.js`, `skilltest-magic-vfx.html`, the bundle
`film/guides/tests/MAGIC_VFX/skilltest-magic-vfx-theater`) is being edited by another builder. **Do not edit, rebuild
or overwrite any of it.** Build this film beside it:

| New file (proposed name; use the lead's if its brief names others) | Start from a copy of | Holds |
| --- | --- | --- |
| `src/cinema/skillTests/reedfordBattleStory.js` | `magicVfxStory.js` | the cut list (section 3), the clocks, the labels, Galen's two lines |
| `src/cinema/skillTests/reedfordBattlePlan.js` | `magicVfxPlan.js` | the tactical plan, units, routes, effects' places, the fights |
| `src/cinema/skillTests/reedfordBattleMoves.js` | `magicVfxMoves.js` | every full figure's moves, every lens, the focus table |
| `src/cinema/skillTests/reedfordBattleDuels.js` | `magicVfxDuels.js` (verbatim) | the sword-fight test's acts played on the field |
| `src/cinema/skillTests/reedfordBattleFilm.js` | `magicVfxFilm.js` | the set, the cast, the crowds, the look, the sound, the pilot hooks |
| `skilltest-reedford-battle.html` | `skilltest-magic-vfx.html` (change the script path, the title, `max`) | the page |
| `film/guides/tests/MAGIC_VFX/study-reedford-battle.mjs` | `study.mjs` (change the three imports) | the browser-free study |
| `film/guides/tests/MAGIC_VFX/skilltest-reedford-battle-theater/` | new | the Theater bundle |

- Story id `skilltest-reedford-battle`; `duration` from the cut list (66.867 s); `fps: 30`.
- Copy the five source files **as they stand in the working tree when you start**, and write the time in
  `DELIVERY.md`. Before changing anything, confirm these round-16 items are in your copy (they are assumed below):
  acting faces on every full figure (`kitFace`, `actingFace` in the film file); `cams.horse` on the front
  three-quarter (`HORSE_CAM` default `'40,9.4,.85,2.15,1.75,46,-.2,.85'`); `hoofDust` and `clods`
  (`A.createDustInstanced`); `THROUGH_WIDE` default `3.6`; `runnerC`; no kit streak in `arc`; `HIT2_FOV` default 40.
  If one is missing, take it from this plan's shot.
- **Import, never copy or edit:** `src/cinema/reedfordField.js`, `reedfordCast.js`, `cineArmyBattle.js`,
  `cineArchery.js`, `cineArcherShot.js`, `cineSwordFight.js`, `cineActing.js`, `cineRide.js`, `cineMagicFx.js`,
  `cineCamera.js`, `cineShots.js`, `cineCrowdShots.js`, `cineLook.js`, `cineFaceAct.js`, `cineFigureSurface.js`,
  `cineArmy.js`, `cineCompact.js`, `claudeStage.js`, `claudeDirector.js`, and the closed tests' modules
  `skillTests/cameraShotsAttack.js` (`createAttack`, `blurAt`), `skillTests/swordFightMoves.js` and
  `skillTests/swordFightStory.js`. If a shot seems to need a change in one of these, stop and say so in the delivery
  instead: this plan needs none.
- Never `git add`, commit or push; never `npm test`; every page load through `node film/scripts/heavy.mjs`, detached,
  with a log; no page check (`check-film-*`, `check-theater-draws`, `theater-both-ways`) unless the lead's brief asks:
  the user sees the bundle first.

### 1.2 What is reused as it is

The current film's 48 shots map one to one onto `STORY.md`'s 21 beats, and both critics of round 16 found every close
shot at its skill's level. So the plan keeps its staging, its lenses and its numbers wherever a shot is not named in
1.3: for those shots "copy" below means the function or constant of that name in your copy, unchanged. Find them by
name (line numbers move).

### 1.3 What changes from the current film (each is a named edit; C1-C9)

| # | Change | Why | Shots |
| --- | --- | --- | --- |
| C1 | **The witch stands out before Chu's centre and throws the fire herself.** The attack act's `thrower` is a second figure of the witch's own design; her staff stands planted beside her while she throws | `STORY.md` I.5: "She throws a fireball"; its cast has no fire-thrower | 5, 7, 8 |
| C2 | **All four shield men take the first glowing volley on boards held over their heads.** Nobody is struck in `glowhit` | `STORY.md` I.3; the user's note of 18:40, point 1 (`round-16/user/0-06-shield-held-low.png`) | 4 |
| C3 | **`behind` is 60 frames and shows a second glowing volley: one comrade is hit beside the men behind their boards,** and four men answer it, each differently | `STORY.md` II.6 ("A comrade is hit beside them"); SKILL_BUILDER_CRITIC 6.4 "calm faces after an attack" | 11 |
| C4 | **Galen's two orders are lines** ("Archers!", "Loose!") with subtitles and a speaking face | `STORY.md`: "Nobody speaks except Galen, who shouts two orders" | 12 |
| C5 | **`slow` is cut when the archer's arrow reaches the top of the frame; a new shot `up` follows it into the sky** with his rank's arrows while the clock comes back to speed | `STORY.md` II.9 ("His arrow flies high with his rank's arrows"); round 16's open minor m1 (1.24 s of tail with no arrow) | 15, 16 |
| C6 | **Chu's men under the alliance's volley hold their boards level over their heads** while it lands, then look over the rim | the user's note of 18:40, point 1, applied to both sides | 19 |
| C7 | **No man of Chu is in two places in one act:** four more bog-warriors (17-20) take the second roles of bogs 9 and 11 | a helmeted man braced in `into` stood in another line 1.2 s later in `saddle` | 27, 28, 33 |
| C8 | **In `split` Chu's two halves run for the river** (a rout, every man his own heading), not two tidy blocks that stand | `STORY.md` V.20 ("its halves breaking back toward the river"); round 16's m9 | 48 |
| C9 | **`last` has two in focus** (Balin, and the duel's winner coming up at his shoulder), the fallen man whole in the frame, and Balin's face goes from resolve to calm as he lowers his sword | `STORY.md` V.21 ("The battle is won"); the user's note of 18:40, point 3 (as many in focus as the moment has) | 49 |

### 1.4 Where `STORY.md` was interpreted

1. **"She throws a fireball" (I.5).** The witch is not on the shamans' deck in this plan: she stands alone on the open
   ground 8.7 m before Chu's centre for her staff and for the fire (C1). `STORY.md` puts the shamans on the deck and
   does not say where she stands; from the deck a thrown fire would have to fly 80 m in the second the approved
   camera move has. Last resort only, and say so in the delivery: the current film's hooded shaman as the thrower.
2. **"One soldier sees it coming, and that moment stretches out. Then the blast" (I.5).** Kept in the order of the
   user-approved model (CAMERA_SHOTS S21-S23, `cameraShotsAttack.js`, a closed module): he looks up at the fire and
   his board comes up in the last 8 frames of `follow`; the burst is white for 3 frames; **then** 56 frames of slow
   motion on his face as it throws him; then the landing. The stretched moment begins on the burst, not before it.
3. **"Their eyes light up, then their arrows" (I.2).** By the effects kit's measured beats (`MAGIC_VFX.md` section 1):
   the nocked arrow glows dimly while a shaman aims, his eyes come up over the 3 frames before his release, and the
   arrow blazes (a star at the bow, a streak, a train of stars) from the release.
4. **"A comrade is hit beside them" (II.6).** By a second glowing volley, loosed while the film is on the fire's
   landing. The man hit is the shield man who had let his board down to look at the fire burning beside him (C3).
5. **Galen's look.** `STORY.md` says "slate robe, a teal cap with a cyan gem". The figure is `reedfordCast.galen()` as
   every round has shown it (Qi navy robe, dark hair, a gold circlet with a blue gem): a cast's look stays. Not
   redesigned here; flagged for the lead.
6. **"Chu's centre thins" (II.12).** A big view never shows an attack landing (CAMERA_SHOTS 21). The wide of beat 12
   shows the alliance's ranks loosing; the thinning is read in the close shot before it (`land`) and in the gaps the
   wedge rides at (`above`, `into`).
7. **Length.** 66.87 s in 49 shots ("about 65 seconds").

---

## 2. Globals

### 2.1 Film

- 2006 frames at 30 fps, 66.867 s, five acts (I 0-16.9, II 16.9-33.667, III 33.667-39.4, IV 39.4-47.1, V 47.1-66.867).
- No title, no end card (`noTitle`, `noEndCard`), `audioDir: null`, `lens: { fstop: 4 }`, `posterTime: T.face + 1.0`.
- Labels, one per act, each under 90 characters, naming the part and its model scenes:
  - `I · Chu strikes first: glowing arrows onto the shield line · ARCHERY S4`
  - (from `T.staff`) `I · Lightning, then fire: five in focus, the camera shows it · CAMERA_SHOTS S19-S23`
  - `II · The alliance answers: the order, the archer's shot, the volleys · ARCHERY S2-S4`
  - `III · The foot runs on through the archers' files, and waits · BODY_ACTING S4, S1`
  - `IV · The wedge through the thinned centre · HORSE_RIDING S5, S9, S12`
  - `V · Into the breach: one wide, then one fight at a time · SWORD_FIGHT S3-S10`
- Lines (C4), in the form of `skillTests/facialActingStory.js` (`LINES`, `draftManifest` with `syllableEnvelope`):
  `{ id: 'L1', face: 'galen', start: T.galen + 12 * F, est: .55, emotion: 'shout', after: 'resolve', en: 'Archers!', zh: '弓手！' }`,
  `{ id: 'L2', face: 'galen', start: T.galen + 31 * F, est: .45, emotion: 'shout', after: 'resolve', en: 'Loose!', zh: '放！' }`.
  There is no recorded voice: the sound is the film's own shout (`S.grunt`, section 2.12).

### 2.2 The field (`src/cinema/reedfordField.js`; `MAGIC_VFX.md` section 5)

```js
const stage = await createStage({ seed: 4417, chunks: 6, cine: true });
const field = buildReedfordField(stage);
const MW = meshWorld(stage, { water: { color: 0x4a6a64, opacity: .86 }, surfaces: { pbr: true } });
if (MW?.water) MW.water.roughness = .62;          // a muddy river: at .12 the low sun glints white in every big view
Object.assign(stage, addSkyAndHorizon(stage, field.ranges), { groundAt: reedfordGround });
```

| Place | Where (x east, z south; metres) |
| --- | --- |
| The valley floor (flat, `G0 = 4`) | x -66..56, z -38..40; trodden earth z -27..27 |
| The river, reeds and Chu's swamp | centre line `riverX(z)`, about x -80; reeds to x -67 |
| The shamans' deck (2 m up: `DECK = G0 + 2`) | x -65..-60, z -31..-19 |
| The eastern rise (3 m) and the eight banners | x 54..96; banners at x 86 |
| North and south cliffs (terraces, 26-36 m) | from z about -44 and z about +46 |
| Chu's front rank | x -18.2 |
| The alliance's shield lines / archers' ranks | x 9.2 / x 10.6, 12.2, 13.8, 15.4 |
| The gap between the fronts | 27 m |

`yaw`: a figure faces -z at 0; `WEST = +PI / 2` (the alliance), `EAST = -PI / 2` (Chu). Ground: `P.groundAt(x, z)`.

### 2.3 The light: `natural` at dusk, and which side each close shot is lit from

Copy `SUN`, `DUSK`, `BASE`, `applyLook`, the rig and the per-shot look table from the film file
(`createLookRig(stage, { default: 'natural' })`; each shot `look: { name: 'natural', subject, time: 'dusk', sun: SUN,
...DUSK, sources: sourcesFor(shot.at, shot.end) }`). No named look anywhere; no rim (`edge`) anywhere.

- **The sun:** `SUN = [-.86, .2, .2]` is the direction to it: **13 degrees south of due west, 12.8 degrees up**, behind
  Chu and the river. Colour `0xffb48c`. Sky zenith `#3f4aa6`, mid `#9a78c8`, horizon `#ffa48c`; haze `#b49ad0` from 4 m
  to 240 m; grade saturation 1.14, contrast 1.06; fill 1.0; ambient .85; exposure 1.24.
- **Effects are the only other lights**, each declared as a source of the shots it falls in
  (`fx.sourcesIn(BT(from), BT(to))` and the attack act's `ATK.fx.sourcesIn`): the shamans' arrows, the staff's burst,
  the bolt, the fire and what it leaves burning.

| Whose faces | Which way they face | Where the lens stands | What lights the face | The shots |
| --- | --- | --- | --- | --- |
| The alliance | west, into the sun | **west of them, looking east** (the view 125-170 degrees off the sun) | the sun itself, warm, from the front or the front-left | 4, 6, 9-15, 20, 22-24, 26, 32, 34 |
| Both sides, man against man | each other | **south or south-west of the pair, looking north to north-east** (115-160 degrees off the sun: it comes over the lens's left shoulder) | the sun on Chu's man, the alliance's man with his back to it: fill raised for all thirteen shots, `fill: { intensity: 2.6, color: '#e6c0b0' }, exposure: 1.36` (the film file's `DUEL_LIGHT`) | 35-47 |
| Both sides, across the sun | - | **south-east of them, looking north-west** (52-65 degrees off the sun, the disc outside the frame) | sky and bounce; the sun kicks the near cheek | 33, 49 |
| Chu, seen into the sun | east | north-east of them, looking south-west (9-31 degrees off the sun: the only side that shows the arrow's or the blade's way in) | fill and exposure only: `fill 2.2 '#e6c0b0', exposure 1.30` (`LAND_LIGHT`), the sky's `disc: .35, glowWide: .4` so the sun is not a white hole behind a head | 17, 19, 27, 28 |
| The masked casters | - | below them, looking up | their own glow: eyes, arrows, the crystal | 2, 5, 7 |
| Nobody (big views) | - | high | exposed for the ground: `exposure 1.32`, the sun's shadows at half (`sun: { dir: SUN, shadow: .5 }`), `disc: .12`, `glowWide: .32`, `air: { strength: .05, density: .006, g: .6, reach: 60 }`, `bloom: { strength: .14, radius: .5, threshold: 1.5 }`, grade 1.08 / 1.04 | 1, 21, 25, 31, 48 |

Every close shot is `side: 'face'` (the set `CLOSE` in the moves file; the new shot `up` is not in it).
A face that is a dark mass against the sky on a full-size frame is a fault of the shot: turn the lens across the sun
or raise that shot's fill; never add a lamp.

### 2.4 The clocks (CAMERA_SHOTS.md section 17; `finisherSlowMo`)

Two clocks, as the story file has them: **film time `t`** (the cut list, the lens's own move, faces, sound) and
**battle time `b = battle(t)`** (every body, arrow, effect and the battle engine). Slow motion is the battle clock on a
ramp (`timeRamp`), never caught up; the film ends 6.005 s later than the battle (`LAG`).

| Slow motion | Film time | Rate | Model |
| --- | --- | --- | --- |
| The bolt's first stroke | 9.167-9.733 (`strike` f24-f41) | down to 1/4 by f28, held to 8 frames after the stroke (film 9.367), back to 1 in 3 frames | CAMERA S20 |
| The fire's white frames | 12.433-12.567 | 3/4 | CAMERA S21 |
| One face in the blast | 12.567-14.633 (`face`) | 1/16 rising to 1/10 for 56 frames, then 6 frames back to speed | CAMERA S22 |
| The archer's release, again | 22.633-25.955 (`slow`, `up`) | the cut takes the clock back .167 s to the release; 1/18 to 1/12 for 53 frames (to 24.4); to 1/8 by 25.0; up to 1 at the arrival; a 3-frame hold on the arrival, not caught up | ARCHERY S2, CAMERA S13 |
| The cut that decides in the grass | 51.967-52.433 (`grass` f37-f51) | 1/4 for 11 frames from the frame after the blow, 3 frames out | SWORD S10 |
| The cut that decides the duel | 57.833-58.433 (`duel4`) | 1/5 for 15 frames from the frame after the blow, 3 frames out | SWORD S10 |

- Copy `battle`, `filmAt`, `attackClock`, `SLOW`, `FINISH`, `TM2`, `B`, `LAG` from the story file. `SHOT2 =
  { distance: 30.4, speed: 52, stay: 30 }`; `archerShotTimes({ at: T.draw, ...SHOT2 })` gives `draw` 37 frames, the
  slow release 97 frames (this plan cuts it into `slow` 61 + `up` 36: the clock is not touched), `hit` 30 frames.
- **One edit to the clock (because `behind` is longer, C3):** `ACT_II_SHIFT = B.galen - 13.0` (it was `B.behind - 11.5`,
  the same number in the current film). Every fixed moment of the plan then keeps its distance from Galen's order.
- No hit-stop on steel, a board or a dodge (`fightTier`). The only hit-stops: the two cuts from the saddle (2-3
  frames, caught up in .12 s: `hitStop` over the riders' impacts of weight 3) and the archer's arrival (3 frames).
- The moves file throws if the attack act's clock and the film's disagree, and if the duel's cut is not at the test's
  own time: keep both guards.

### 2.5 The armies and the tactical plan (`cineArmyBattle.js`, the copy of `magicVfxPlan.js`)

The battle is the tactical simulator's Fire-and-Shock Penetration (`SIM`, `MAP`, `simAt` in the plan file), played
forward once by `AB.createBattle({ units, plans, from: 0, to: TIMES.end, scripted, hidden, passes })`. The film only
reads it (`BATTLE.list`, `where`, `horseOf`, `arrows`, `blows`, `events`, `startle`). Copy `makeUnits`, `makePlans`,
`wedgeRoute`, `footRoute`, `REACT`, `ROUT`, `FIGHTS`, `scriptedOf`, `makeBattle`.

| Unit | Side | Men | Formation | Where (front, middle z) | What it does |
| --- | --- | --- | --- | --- | --- |
| `ei1`, `ei4` | Chu | 30 each | 5 ranks x 6, 1.8 m files, 1.9 m ranks | x -18.2; z 20.56 and -23.52 | hold; at `T(.68)` run back and aside to the simulator's last squares; from `T(1)` the rout of C8 |
| `ei2r` + `ei2`, `ei3r` + `ei3` | Chu's centre | 12 + 18 each | the front two ranks a unit of their own | x -18.2; z 5.48 and -8.44 | boards up under the barrage; see the wedge come (`REACT`: front ranks brace, rear ranks run); the rear routs at `shock + .25` at 5.4 m/s; the remnant fights the foot |
| `fa1`, `fa3` (+ `fs1`, `fs3`) | alliance archers (+ shield line) | 16 + 4 each | 4 ranks x 4 files, 2.4 m files; ranks at x 10.6, 12.2, 13.8, 15.4; shields at x 9.2 | z 19.8 and -16.2 | hold; volley every 1.9 s from `T(.04) - .32` to `T(.40)` onto `ei2` / `ei3` (flight 2.2 s, ripple .25-.6 s, a 7% share strike a man) |
| `fa2` | alliance archers | 8 copies + the 8 hero archers + 4 shield men (full figures) | the hero archers are its front two ranks | z 7.8 | as `fa1` |
| `fi1`, `fi2` | alliance foot | 30 each | 6 ranks x 5, 2.4 m files (on the half lattice, so they pass between the archers' files) | starts x 31, z 18.2 and -18.9 | runs up behind the archers by `T(.2)`; through their files `B 28.67-31.67`; halts; from `footRun` into the breach at 5.8 m/s; melee from `T(.72)` |
| `fc1`, `fc2`, `fc3` | alliance horse | 6 each | 2 ranks x 3; lanes z -2.4, +1.0, -5.4; `fc2`, `fc3` 8 m behind the point | gathered at x 23 | stand; push off at `wedgeGo` (the right troop .15 s, the left 1.1 s after); 14.5 m/s within 1.8 s; through Chu's centre; pull up beyond it |

Horses: `ALLY_HORSE = 1.42` (`cineRide` size), `HORSE_BODY(size)`.

**The simulator's tracks on the field** (`simAt(id, t)`: the middle of each unit as `(x, z)`; the study's track check
holds every unit within 9 m of its track, the charge and the rout by their path's shape only):

| Unit | t 0 | t .35 | t .5 | t .68 | t 1 |
| --- | --- | --- | --- | --- | --- |
| `fa1` / `fa2` / `fa3` | (15.0, 20.6) / (15.0, 2.0) / (15.0, -16.6) | (9.9, 20.6) / (9.9, 7.6) / (9.9, -16.6) | (9.7, ...) and there to the end (`fa2` at z 7.8: its step aside opens the wedge's lane) | | |
| `fc1` (the point) | (33.4, -1.5) | (22.9, -1.5) | (0.1, -1.5) | (-29.9, -1.5) | (-43.1, -1.5) |
| `fc2` / `fc3` | (40.0, 4.3) / (40.0, -7.3) | (29.5, 4.3) / (29.5, -7.3) | (6.1, 4.8) / (6.1, -7.8) | (-24.6, 5.5) / (-24.6, -8.4) | (-37.8, 9.0) / (-37.8, -11.9) |
| `fi1` / `fi2` | (36.1, 18.2) / (36.1, -18.9) | (11.2, 12.8) / (11.2, -14.3) | (4.4, 11.3) / (4.4, -13.1) | (-2.6, 10.9) / (-2.6, -13.1) | (-19.4, 10.1) / (-19.4, -13.1) |
| `ei1` / `ei4` (outer) | (-22, 20.6) / (-22, -23.5) | the same | the same | the same | (-24.6, 27.5) / (-24.6, -30.5) |
| `ei2` / `ei3` (centre) | (-22, 5.5) / (-22, -8.4) | the same | (-22.7, 6.3) / (-22.7, -9.2) | (-30.0, 14.5) / (-30.0, -17.4) | (-40.5, 20.6) / (-40.5, -23.5) |

Where the battle leaves a track on purpose: the archers stand where they loose (their blocks' middles at x 13.0); the
wedge stands gathered at x 23 until it pushes off, then rides at the riding kit's gallop; the foot stands and runs,
never walks.

**Battle time of the simulator's `t`:** `T(t) = 16.47 + 40 t` (it was 15.97). The key times, from `newcut.mjs`:

| Moment | Battle s | Film s | Shot |
| --- | --- | --- | --- |
| Shamans 0-3 loose; shaman 4 | 3.233, 3.333, 3.467, 3.567; 3.833 | the same | `shamans` f16, f19, f23, f26, f34 |
| The first glowing volley arrives | 5.97, 6.11, 6.29, 6.43; 6.68 (the ground) | the same | `glowhit` f17, f21, f27, f31, f38 |
| The twirl; the staff's burst | 7.033; 7.900 | the same | `staff` f4, f30 |
| The bolt's first stroke | 9.255 | 9.367 | `strike` f30 |
| The fire leaves her hand; goes off | 11.076; 12.076 | 11.433; 12.433 | `throw` f20; `follow` f26 |
| The second glowing volley is loosed (C3) | 12.67, 12.70, 12.74 | about 14.9-15.0 | off screen, under `landing` |
| ... and arrives: ground, a board, the comrade | 15.47, 15.50, 15.537 | 17.700, 17.733, 17.767 | `behind` f24, f25, f26 |
| Galen's arm up ("Archers!"); the order ("Loose!") | 17.137; 17.770 | 19.367; 20.000 | `galen` f14, f33 |
| The engine's barrage | 17.75 to 32.47, every 1.9 s | 19.98 on | from `galen`'s last frames |
| The hero rank's three volleys | the order + .2-.55; `B.slow - .05`; `B.volleys + .55` | 20.37-20.72; in `slow`; 29.72 on | `loose`, `slow`, `volleys` |
| The archer's release; his arrow arrives | 20.24; 20.83 | 22.467; 25.955 | `draw` f32; `hit2` f3 |
| The foot through the archers' files | 28.67-31.67 | 33.9-36.9 | `march` |
| `wedgeGo`: the wedge pushes off | 34.82 | 40.05 | `horse` (the five full riders go at f10-f15) |
| `shock`: the point at Chu's inner files | 38.37 | 43.60 | `into` |
| The centre routs | 38.62 | 43.85 | `into` on |
| `footRun`: the foot runs into the breach | 42.57 | 47.80 | `pour` |
| `T(.68)` through; `T(.72)` the melee | 43.67; 45.27 | 48.9; 50.5 | `pour`, `runin` |
| The grass: board, blade, the cut, the kick | `B.grass` + 14, 24, 36, 46 frames | 51.200, 51.533, 51.933, 52.6 | `grass` |
| `T(1)`: the simulator's end; the rout of C8 | 56.47 | 62.48 | `split` f15 |

Changes to the plan file: `SHIFT` by the new rule of 2.4; `EFFECTS.witch = { x: -9.5, z: 8.0 }` and
`EFFECTS.thrower = { x: -9.5, z: 8.0 }` (C1; drop `back`); the second glowing volley's times (C3); the rout of C8;
`FIGHTS` `meetB.b` stays the battle's man `'ei2r:1'` (only the full figure that plays him changes, C7).
Draw the plan from above before anything else and look at it: a copy of `film/guides/tests/MAGIC_VFX/plan-map.mjs`
(and of `tracks.mjs`, which it imports) in your output folder, with its import of the plan changed to the new plan
file. Every unit where the table says, the witch alone before the centre, no route through another unit. The track
check reads the simulator's tracks up to its `t = 1` only: the rout of C8 comes after it.

### 2.6 The cast (`src/cinema/reedfordCast.js`; copy the film file's cast block)

Every person is the cast kit's figure, surfaced by `cineFigureSurface` inside `reedfordCast`; weapons are the game's
items (`createMinecraftSword(hand, item, { length, depth, hand: 'R' | 'L', metalness: .28, roughness: .6 })`, then
`A.gripAtGuard`, `IF.wristFists`), boards `createMinecraftShield(f.handL, { width: .62, height: .94, gripGap: .125 })`
with `userData.face = .185`. Copy `arm`, `board`, `tipOf`, `trimHood`, `bladeAhead`, `surfacedTemplate`.

| Who | Built with | Holds | Face | Seen close in |
| --- | --- | --- | --- | --- |
| `galen` | `RC.galen()` | `iron_sword` 1.0 | acting face (in `reedfordCast`), **script** | `galen` |
| `balin` | `RC.balin()` | `iron_sword` 1.05, board (hidden outside the board fight) | acting face, **script** | `march`, `runin`, `board`-`board5`, `last` |
| `tusker` | `RC.tusker()` | `iron_axe` 1.2 (depth .09) | acting face, **script** | `files` |
| `archers[0..7]` | `RC.allianceArcher(i)` | a bow by `AR.createArcher(fig, { hand: 'L' })` | acting face (`kitFace`); 5, 1, 2, 3, 7 **script** | `glowhit`, `behind`-`slow`, `volleys` |
| `allies[0..9]` | `RC.allianceSoldier(i, ['qi', 'qi', 'yan', 'qi', 'qi', 'luvale', 'qi', 'song', 'qi', 'yan'][i])` | `iron_sword` 1.0, board (ally 7's hidden: he is the sword-fight test's "balin" in the duel) | acting face; 0, 5, 6, 7 **script** | 3-6: the shield line; 0-2: `march`, `runin`, `grass`; 7-9: `files`, the duel, `runners`, `last` |
| `jins[0..1]` | `RC.jinAxeman(i)` | `iron_axe` 1.05 | acting face | `march`, `runin`, `grass`; `files`, `runners` |
| `riders[0..4]` on `horses[0..4]` | `RC.allianceRider(i)`; `R.createRideHorse({ coat: ['chestnut', 'creamy', 'gray', 'brown', 'white'][i], size: 1.42 })` | `iron_sword` 1.05; both reins in the left fist | acting face; rider 0 **script** | `horse`, `atlens`, `into`, `saddle`, `bowled`, `through` |
| `boltArchers[0..4]` | `RC.allianceArcher([9, 10, 12, 13, 16][k])`, named `boltArcher<k>` | `AR.makeBow({ side: 1 })` in the left hand | acting face, **script** (the attack act's `faceCast`) | `strike` |
| `fireShields[0..4]` | `RC.allianceSoldier([10..14][k], ['qi', 'qi', 'yan', 'qi', 'song'][k])`; 0 is `qiLeader`, bare-headed (`SF.hairShell`) | sword, board | acting face; `qiLeader` **script** | `follow`, `face`, `landing` |
| `shamans[0..4]` | `RC.chuShaman(i)` | a bow by `createArcher({ hand: 'L', cheek: .055, arrow: { glow: 3.6, shaft: '#a47cff', head: '#e4d4ff', fletch: '#f04cff' } })` | **a bone mask and glowing eyes** (`glowEyes`): the story's design, not a simplified face | `shamans` |
| `witch` | `RC.chuWitch()`; `props.staff = RC.chuStaff(witch.handR)` | the crook staff | mask, glowing eyes | `staff` |
| `witchF` (C1) | `RC.chuWitch()` again, `name = 'witchThrow'`; no staff; `props.ember`: the film file's ember cube (`.15` m, `#ffb040`, emissive `#ff8a20` at 2.6, `userData.compact = false`, `noFrame`) in `handR` | the ember, until it leaves | mask, glowing eyes | `throw` |
| the planted staff (C1) | `RC.chuStaff(holder)`, `holder` a `Group` in the scene at (-10.2, G0 + .42, 7.5), tipped 5 degrees | - | - | `throw` only (hidden in every other shot) |
| `bogs[0..20]` (C7: 21, not 17) | `RC.bogWarrior(i, { weapon })`; sword and board for odd `i` and `i >= 10`, an axe otherwise; **1, 7, 12: the sword in the LEFT hand, no board, hood trimmed** (the sword-fight test's raider); 3: hood trimmed | as said | acting face; 3, 6, 7, 8, 9, 10, 11 **script** | below |

**The bog-warriors' roles (one place each within an act):**

| Bog | Role | Shots |
| --- | --- | --- |
| 2, 4 | struck by the hero rank's second volley | `hit2` (soft), `land` |
| 3 | the man the archer's arrow strikes (`S2`) | `hit2`, `land` |
| 9, 11 | his two neighbours of Chu's front (`COMRADES`) | `hit2`, `land` |
| 10 | cut down from the saddle in the shock | `into` |
| 17 (was 11) | the man who braces beside him and stays up (`BRACER`) | `into` |
| 15, 16 | the line of boards in the shock (`LINES.into`) | `into` |
| 5 | cut down from the saddle | `saddle` |
| 18, 19 (were 9, 11) | the line in `saddle` (`LINES.saddle`) | `saddle` |
| 6 | bowled over | `bowled` |
| 13, 14 | the line in `bowled` | `bowled` |
| 8 | cut down in the grass by Ally 0 (`MEET[0]`) | `grass` |
| 20 (was 9) | kicked onto his back by Jin 0 (`MEET[1]`) | `grass` |
| 7 | the duel's man of Chu | `duel`-`duel4` |
| 1 | the board fight's man of Chu | `board`-`board5`, `last` |
| 12 | the pair behind the board fight, with Ally 2 | `board`-`board5` (soft) |
| 0 | spare | - |

**The crowds** (copies; never what a viewer reads): `SF.createSurfacedArmy(scene, createModelArmy, { n, figures,
faceSets: EXPRESSIONS, expressions: ['shock', 'pain'] })` on these templates: Chu two (an axe; a sword and a dark
board), Qi one (sword and board), Jin one (axe), archers one (bow), riders one with two horse coats (brown, gray).
A copy keeps its template for as long as it is drawn (`lookFor`, `TEMPLATE_OF`). A copy is posed every frame by
`stateOf` and `AB.copyPose` (his own arm, weight, head and breath), draws for each of his releases (`drawOf`), flinches
within 6 m of a blast (`flinchOf`), answers an attack beside him (`BATTLE.startle`), lies where he fell.

### 2.7 Faces (FACIAL_ACTING.md; the user's note of 18:40, point 2)

**Every full figure but the masked casters wears the acting face**: `replacePaintedFace(fig, look, IF.paintedFace)`
(it paints `faceSkin(look)` on the head and calls `installActingFace`), the look from `kitFace` (skin by index; iris
`ALLY_IRIS` / `CHU_IRIS`; hair; beard; `browThick: .44`); `auditFaceDesign(look)` must find nothing for each look. The
kit's painted face (white-square eyes, `round-16/user/0-22-simplified-face.png`) is for the copies only.

**The masked casters are the one exception, by the user's word** (2026-12-01, about 19:30: "if the character is not
intended to have face for reasons like wearing mask, then the requirement for having detailed face in FACIAL_ACTING.md
when the person in focus doesn't apply"; `SKILL_BUILDER_CRITIC.md` section 6.4). Chu's five shamans and the witch (both
of her figures) keep their bone masks and glowing eyes in `shamans`, `staff` and `throw`. A mask in focus is built and
lit as carefully as a face: sharp, its pale bone clear of the hood's shadow, whole inside the frame, and the eyes do
the acting (dim while aiming, up over the 3 frames before a release or a burst). Every other figure in focus wears the
acting face.

Two ways a face is driven, both on the acting face:

- **Script** (`faceScript`, the catalogue `EMOTIONS`: `resolve`, `fury`, `shout`, `notice`, `surprise`, `alarm`,
  `fear`, `pain`, `calm`; a change takes 4-8 frames with the head; eyes go to a `look` target; no blink on a cut): for
  every figure marked **script** in 2.6. One script for the film:
  `faceScript({ cast, lines, duration, opening, cuts: MV.cuts, beats })`, applied after the bodies
  (`script.apply(t, undefined, { headShare: 0 })`: the body's pose owns the head; raise `headShare` to .4 only for a
  figure whose pose leaves its head free). Beats are on **film time**; a beat tied to a battle moment is at
  `filmAt(b)`. A face inside a slow motion gets `tempo: 3.5` and `blink: false`.
- **Track** (the director's `D.expressions(name, keys, .1)`, names from `claudeFace.EXPRESSIONS`, with blinks; it
  poses the acting face through `poseFromExpression`): for every other full figure. Keys on film time
  (`setExpr`, `exprKeys`, `struckFaces`, `glowFaces`, the startle merge: copy them).

The per-shot specs name feelings in the script's words. For a track, use this map:

| Script | Track | Script | Track |
| --- | --- | --- | --- |
| `resolve` | `determined` (set) or `stern` | `alarm` | `shock` |
| `fury` | `fierce` | `fear` | `dread` |
| `shout` | `fierce` (mouth open) | `surprise` | `surprised` |
| the strain of a full draw | `strain` | `pain` | `pained` |
| `notice` | `curious` | `calm` | `calm` |

Rules for every close shot: no two of the few change on the same frame (2-10 frames apart); nobody near an attack is
calm; the man struck shows pain from the frame of the hit through his fall; the man who strikes shows the effort; a
face is already there on a cut (`snap: true` on a scene's first beat).

### 2.8 Arrows: real speed, from the sky, IN what they hit (ARCHERY.md; the user's note of 07:30, point 2)

Copy `REAL`, `REAL_GLOW`, `REAL_CROWD`, `REAL_BODY`, `REAL_GLOW_BODY`, `CHEST_FRONT`, `farPoint`, `realArrowAt`,
`realize`, `realShot`, `realShooter`, and the film file's `drawArrows`, `clearRankArrows`, `shaftClear`, `nearGround`,
`rateAt`, `wornArrows`, `GLOW_ARROWS`, `SPENT_GEO`.

- **Why two arcs.** At 45-52 m/s an arrow that comes down steeply was loosed from about 200 m; this field is 30-80 m.
  So every flight is covered by a cut, as ARCHERY S3 to S4 cuts it: the arrow **leaves** on its own real arc
  (`up` degrees), is in no picture for the middle of its flight, and **arrives** on the real arc that ends IN what it
  strikes (`down` degrees). The arrival's moment is the one the plan or the battle gave it.

| Arrow | Speed | Leaves | Arrives | Seen leaving / arriving |
| --- | --- | --- | --- | --- |
| The shamans' glowing arrows | 50 m/s | 42 degrees up | 50 degrees down (40 into a chest) | until the cut to `arc` / from that cut |
| The hero rank's and the archer's | 48 m/s | 40 degrees up | 52 degrees down (40 into a chest) | .5 s / the last 1.8 s (the archer's: until and from the cut to `hit2`) |
| The battle's volleys (instanced) | 47 m/s | 40 degrees up | 50 degrees down | .5 s / the last 1.7 s |

- **IN what it hits:** a board: `stick: { part: shield, poseAt, box: boardOf(fig), sink: .035 }`; a chest:
  `{ ...AR.bodyBox(fig, 'chest', { armour: .03 }), ...CHEST_FRONT, poseAt, sink: .1 }`, aimed low in the chest and to
  the side away from the lens so the shaft never stands across the face; the ground: `stick: null`, `sink: .16`, each
  standing at its own angle (up to 12 degrees apart). The struck body waits for the blow and answers on the hit frame
  (`AR.stagger`), then `A.collapse`.
- A streak behind an arrow in flight is as long as it went in that frame **on the shot's clock** (`rateAt`); none below
  a quarter speed; none in `arc` (the lens flies with them).
- An arrow on a drawn string is never hidden (only a loosed arrow is tested against heads and the lens).
- A glowing arrow's glow dies over 2 s from 1 s after it strikes and it becomes a pale wooden arrow (`SPENT_GEO`).
- **Under a falling volley a board is over the head** (C2, C6): on the frames from 6 before an arrival to 4 after, the
  board's centre is at or above its man's eyes and its face looks 52-65 degrees up toward the arrows
  (`S.aimBoard(fig, pose, { normal: [0, Math.sin(a), Math.cos(a)], up: [0, Math.cos(a), -Math.sin(a)] })`, `a` .9-1.15).
  A board held upright before the face, or down at the chest or the knees while arrows fall, is the fault the user
  stopped on.

### 2.9 Effects (`src/cinema/cineMagicFx.js`; `MAGIC_VFX.md` sections 1, 2)

One kit for the film (`createMagicFx(scene, { ground: G })`) and the attack act's own (`ATK.fx`): seven meshes, four
pooled lights, at most 7 draws.

| Effect | Call | Timing | Options kept |
| --- | --- | --- | --- |
| The shamans' glowing arrows (both volleys) | `fx.arrows({ id, star: .5, shots: MV.glow.shots.map(s => ({ ...s, eyeK: 2.4 })) })` | eyes .45 to 1 over the 3 frames before a release; a star at the bow 2 frames; a streak 3 frames; 14 sparks hang 18 frames; a train of 9 stars in flight | the train follows the arc the arrow is on (`fxFlight`) |
| The staff | the act's `staffFx` | the twirl from `staff` f4: two turns in 24 frames, the crystal a lit arc; the burst at f30: 60-80 thin rays in 3 frames, held | - |
| The bolt | the act's `boltFx` at (12.4, -15.2), size .6 | two strokes; the flash on the ground and the five | `scarCol: [0x3b2c22, 0x4a382a, 0x2f2620, 0x5b5148]`, `crackle: .5` |
| The fire | the act's `fireFx` at (7.6, 19.8), size 1, flight 1.0 s, arc 4.1, `show: .6`, `ball: .5`, `cast: .18` | white 3 frames, flat yellow to frame 11, orange from 12, dark smoke from 15, a column that stands over a second | `stem: 22`, `flashHold: true`, `scarCol` as the bolt's; in `face` only: `show: .42` and the warm ramp (`WARM_RAMP`), bloom `{ strength: .05, radius: .3, threshold: 2.5 }` |
| What the fire leaves | the act's `burnFx` | burns from .7 s after the blast to the film's end | its light is a source of `behind`, `galen` |
| Who a blast throws | `blastThrow(blast, man)`: thrown inside 2.6 m, knocked down inside 4.2 m (per unit of size), nobody beyond | on the blast's frame | the battle's own men inside a blast's reach are hidden all film (the act's ten full figures are them) |

After the act, its scars, its fire and what its men dropped stay in every later shot (`ATK.drops`, `ATK.fx.update`).

### 2.10 Five in focus, all sharp; the rest a soft band that moves (CAMERA_SHOTS.md 21)

Copy the focus machinery whole: `FOCUS`, `SUBJECT`, `fewNames`, `fewHeads`, `fewSharp`, `lensed`, `lensFor`, `blurOf`,
`readHead`, `inFocus`, `clearingOf`, `keepOf`, `cullOf`, `standInCull`, `standIns`, `lookSize`, `NOT_UP`, `CLOSE`, and
the film file's `drawCrowds`, `farArmies`, `CUTOFF`, `FAR_SHOTS`.

- `FOCUS[id].few`: the figures the shot is about (at most five). `fewSharp` finds the focus distance and the f-number
  that hold the nearest and the farthest of them under .7 px of blur at 1080 (floor f/.22; f/.12 in the duels).
  **Stage the few across the frame in one band of depth**, so that stop also blurs the army behind.
- `FOCUS[id].figs`: the full figures the shot draws. Every other full figure stands in as a copy.
- A battle copy that would be read (a head of 18 px or more, blurred by less than a fifth of its width), or that
  stands inside the shot's clearing, in the lens, or between the lens and a subject, is not drawn **for the whole
  shot** (`cullOf`, decided once per shot: nobody appears or vanishes in view).
- **Five is a ceiling, not a target.** The count each shot aims at is in section 3. One figure alone is right only in
  the four shots where the story isolates him: `staff`, `throw` (the witch alone before her host), `face`, `landing`
  (the model's one face), and nowhere else. `runners` has three, `through` two, `last` two.
- **Never a few alone on an empty field:** behind the few there is always the soft band (their own rank or host),
  moving.
- A new shot id must be added to: the cut list, `cams`, `SUBJECT`, `FOCUS`, the directors' shot lists (`RANK_SHOTS`,
  the `['draw', 'slow', 'hit2']` lists in the moves and the film files), `LIVE_CAMS`, `camPlan`.

### 2.11 The draw budget (THEATER_MODE.md "Keeping the frame rate"; `MAGIC_VFX.md` section 7)

- `compactCast([...people, ...horses, witchF], { rig, skipHidden: true })` once, last, after every figure is built,
  faced, armed and surfaced. Pieces that change while the film plays are `userData.compact = false` (acting-face
  pieces, glowing eyes, the ember, the crystal, boards that are shown and hidden, a sword that is dropped, arrows whose
  material changes); the acting faces' own pieces cast no shadow.
- No shot over 700 draw calls, no figure over 60. What keeps it there: at most 6-13 full figures drawn in a shot
  (`figs`); a figure the lens cannot see is not drawn; in the five big views every full figure gives way to its copy;
  an army with no man in view is not drawn; an army whose nearest man in view is beyond the shot's `CUTOFF` (20-45 m)
  is not drawn in that shot; a crowd casts a shadow only within 20-30 m (40 in a wide).
- Count once per build with `window.pilot.frameCost(t)` at each shot's middle (one page probe through `heavy.mjs`);
  write the table in the delivery.

### 2.12 Sound (film time; copy `soundtrack`)

Wind and low strings through; war drums before the shamans; a bow release and a pass-by for each shaman; an arrow hit
(wood) for each glowing arrow; a riser through the twirl and a boom on the burst; thunder on the bolt
(`boom`, `explosionBass`, `timpani`); a swish and fire for the throw, bass and boom on the blast, a body hit on the
landing; **two shouts for Galen** (`S.grunt(filmAt(TM.armUp) - .1, { vowel: 'a', len: .4 })` and
`S.grunt(filmAt(TM.order) - .1, { pitch: 1.05, vowel: 'o', len: .32 })`); bow releases and arrow rain through the
barrage; a march; **a horn 1.2 s into `files`** and another at the push-off; the gallop; a roar at the shock; steel and
bodies for every blow of `MV.blows`; a last roar at the split. Add: an arrow hit (armour) and a body fall for the
comrade of `behind` at film 17.767; nothing else. No video-game sounds.

---

## 3. The shot list

49 shots, 2006 frames. "In focus" is the number of acting figures that are readable and sharp, which the shot aims
at. A model scene is given with its time in its own test (`film/references/skill-tests/<SKILL>/NOTES.md`,
`frames30/t<ms>.jpg`). **NEW** marks a shot or a staging the current film does not have.

| # | id | Frames | Film s | Story beat | Model scene (its time in its test) | In focus |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `open` | F0-81 (81) | 0.000-2.700 | I.1 the two hosts drawn up | CROWD_SHOTS S1 (0.00-6.23) | 0 (big view) |
| 2 | `shamans` | F81-117 (36) | 2.700-3.900 | I.2 the shamans draw and loose | ARCHERY S3 (11.53-13.53); MAGIC_VFX's glowing shot | 5 |
| 3 | `arc` | F117-162 (45) | 3.900-5.400 | I.3 the arrows climb, turn, come down | ARCHERY S4 `sky` (14.93-15.63); CAMERA_SHOTS S21 `follow` (46.97-47.97) | 0 (the arrows) |
| 4 | `glowhit` | F162-207 (45) | 5.400-6.900 | I.3 onto the boards (C2) | ARCHERY S4 `rain` (15.63-17.43) | 5 |
| 5 | `staff` | F207-251 (44) | 6.900-8.367 | I.4 the witch twirls her staff (C1) | CAMERA_SHOTS S19 (42.30-43.77) | 1 |
| 6 | `strike` | F251-323 (72) | 8.367-10.767 | I.4 lightning among the archers | CAMERA_SHOTS S20 (43.77-46.17) | 5 |
| 7 | `throw` | F323-347 (24) | 10.767-11.567 | I.5 she throws a fireball (C1) | CAMERA_SHOTS S21 `throw` (46.17-46.97) | 1 |
| 8 | `follow` | F347-377 (30) | 11.567-12.567 | I.5 it arcs over the field; one soldier sees it | CAMERA_SHOTS S21 `follow` (46.97-47.97) | 0, then up to 4 |
| 9 | `face` | F377-439 (62) | 12.567-14.633 | I.5 that moment stretches out | CAMERA_SHOTS S22 (47.97-50.03) | 1 |
| 10 | `landing` | F439-507 (68) | 14.633-16.900 | I.5 the ground torn, men thrown | CAMERA_SHOTS S23 (50.03-52.30) | 1 |
| 11 | `behind` | F507-567 (60) | 16.900-18.900 | II.6 behind the boards; a comrade is hit (C3, **NEW**) | ARCHERY S4 `rain`, `peek` (15.63-18.83); BODY_ACTING S1 (2.40-7.80) | 5 |
| 12 | `galen` | F567-609 (42) | 18.900-20.300 | II.7 "Archers!"; II.8 "Loose!" (C4) | ARCHERY S3 `order` (13.53-14.93); CROWD_SHOTS S3 (7.57-10.10) | 5 |
| 13 | `loose` | F609-642 (33) | 20.300-21.400 | II.8 the rank looses | ARCHERY S3 `rank` (11.53-13.53), the ripple (14.18-14.48) | 5 |
| 14 | `draw` | F642-679 (37) | 21.400-22.633 | II.9 one archer draws, holds, looses | ARCHERY S2 `draw` (6.20-7.43); CAMERA_SHOTS S13 `draw` | 2 |
| 15 | `slow` | F679-740 (61) | 22.633-24.667 | II.9 his release again, slowly, in his rank (C5) | ARCHERY S2 `slow` (7.43-10.20); ARCHERY S3 | 5 |
| 16 | `up` | F740-776 (36) | 24.667-25.867 | II.9 his arrow flies high with his rank's (C5, **NEW**) | ARCHERY S4 `sky` (14.93-15.63); CAMERA_SHOTS S13 `loose`'s end (25.17-25.63) | 0 (the arrows) |
| 17 | `hit2` | F776-806 (30) | 25.867-26.867 | II.10 into a man of Chu; his comrades flinch and stare | ARCHERY S2 `hit2` (10.20-11.53), S8 (25.83-27.23) | 3 |
| 18 | `sky` | F806-830 (24) | 26.867-27.667 | II.11 the volley comes down | ARCHERY S4 `sky` (14.93-15.63) | 0-2 |
| 19 | `land` | F830-875 (45) | 27.667-29.167 | II.11 men under their boards, others go down (C6) | ARCHERY S4 `rain`, `peek` (15.63-18.83); BODY_ACTING S17 (46.90-49.23) | 5 |
| 20 | `volleys` | F875-929 (54) | 29.167-30.967 | II.12 volley after volley | ARCHERY S3 (11.53-14.93); BODY_ACTING S1 | 5 |
| 21 | `thin` | F929-1010 (81) | 30.967-33.667 | II.12 from above, the ranks loose again | CROWD_SHOTS S4 (10.10-12.83) | 0 (big view) |
| 22 | `march` | F1010-1107 (97) | 33.667-36.900 | III.13 the foot runs through the lanes | BODY_ACTING S4 (11.80-14.60); CROWD_SHOTS S5 (12.83-14.77) | 5 |
| 23 | `files` | F1107-1182 (75) | 36.900-39.400 | III.14 it halts and waits for the riders | CROWD_SHOTS S12 (26.83-29.23); BODY_ACTING S1 | 5 |
| 24 | `horse` | F1182-1221 (39) | 39.400-40.700 | IV.15 the wedge pushes off | HORSE_RIDING S5 `start` (26.47-27.97); S9 | 5 |
| 25 | `above` | F1221-1251 (30) | 40.700-41.700 | IV.15 it gallops at Chu's thinned centre | CROWD_SHOTS S7 (15.97-18.50) | 0 (big view) |
| 26 | `atlens` | F1251-1287 (36) | 41.700-42.900 | IV.15 at the gallop | HORSE_RIDING S9 `ahead4` (46.33-47.53) | 5 |
| 27 | `into` | F1287-1323 (36) | 42.900-44.100 | IV.16 the shock: they brace, some run; a rider cuts a man down (C7) | HORSE_RIDING S12 `line5`, `cut5` (62.43-65.73) | 5 |
| 28 | `saddle` | F1323-1350 (27) | 44.100-45.000 | IV.16 a cut from the saddle (C7) | HORSE_RIDING S12 `cut5` (64.33-65.73) | 5 |
| 29 | `bowled` | F1350-1377 (27) | 45.000-45.900 | IV.16 another rides a man over | HORSE_RIDING S12 `bowl8` (65.73-66.73) | 5 |
| 30 | `through` | F1377-1413 (36) | 45.900-47.100 | IV.17 through; the riders pull up beyond | HORSE_RIDING S12 `held5` (66.73-70.07) | 2 |
| 31 | `pour` | F1413-1494 (81) | 47.100-49.800 | V.18 the foot pours into the breach | CROWD_SHOTS S4 (10.10-12.83) | 0 (big view) |
| 32 | `runin` | F1494-1522 (28) | 49.800-50.733 | V.18 at the knee, with the runners | CROWD_SHOTS S5 (12.83-14.77); BODY_ACTING S4 | 5 |
| 33 | `grass` | F1522-1585 (63) | 50.733-52.833 | V.19 man meets man; other pairs (C7) | SWORD_FIGHT S6, S7, S10; BODY_ACTING S17 | 4-5 |
| 34 | `runners` | F1585-1630 (45) | 52.833-54.333 | V.19 on, to one fight | CROWD_SHOTS S6 (14.77-15.97) | 3 |
| 35 | `duel` | F1630-1647 (17) | 54.333-54.900 | V.19a cut and parry | SWORD_FIGHT S3 `clashA` (6.27-6.83) | 2 |
| 36 | `duel1` | F1647-1662 (15) | 54.900-55.400 | V.19a cut and parry | SWORD_FIGHT S3 `clashB` (6.83-7.33) | 2 |
| 37 | `duel5` | F1662-1674 (12) | 55.400-55.800 | V.19a apart | SWORD_FIGHT S4 `apart` (7.33-7.73) | 2 |
| 38 | `duel6` | F1674-1693 (19) | 55.800-56.433 | V.19a a bind | SWORD_FIGHT S4 `bind` (7.73-8.37) | 2 |
| 39 | `duel7` | F1693-1708 (15) | 56.433-56.933 | V.19a thrown off | SWORD_FIGHT S4 `off` (8.37-8.87) | 2 |
| 40 | `duel2` | F1708-1727 (19) | 56.933-57.567 | V.19a a duck under a cut at the head | SWORD_FIGHT S9 `duck5` (21.53-22.17) | 2 |
| 41 | `duel3` | F1727-1735 (8) | 57.567-57.833 | V.19a the cut that decides | SWORD_FIGHT S10 `cut5` (22.17-22.43) | 2 |
| 42 | `duel4` | F1735-1765 (30) | 57.833-58.833 | V.19a down where he stands | SWORD_FIGHT S10 `slow5` (22.43 on) | 2 |
| 43 | `board` | F1765-1789 (24) | 58.833-59.633 | V.19b blows on his board | SWORD_FIGHT S6 `block` (11.20-12.00) | 2 |
| 44 | `board2` | F1789-1805 (16) | 59.633-60.167 | V.19b a cut leant out of | SWORD_FIGHT S6 `lean` (12.00-12.53) | 2 |
| 45 | `board3` | F1805-1821 (16) | 60.167-60.700 | V.19b a sweep at the legs | SWORD_FIGHT S6 `sweep` (12.53-13.07) | 2 |
| 46 | `board4` | F1821-1835 (14) | 60.700-61.167 | V.19b a bash | SWORD_FIGHT S7 `bash` (13.07-13.53) | 2 |
| 47 | `board5` | F1835-1859 (24) | 61.167-61.967 | V.19b a kick that throws the man down | SWORD_FIGHT S7 `kick` (13.53-14.33) | 2 |
| 48 | `split` | F1859-1940 (81) | 61.967-64.667 | V.20 from above: Chu split in two (C8) | CROWD_SHOTS S4, S7 (`fleeing`) | 0 (big view) |
| 49 | `last` | F1940-2006 (66) | 64.667-66.867 | V.21 Balin looks across the field (C9) | SWORD_FIGHT S10 `over`; BODY_ACTING S17's ending move | 2 |

Pace: battle shots 0.9-2.7 s, cut on action; the thirteen shots of the two close fights 0.27-1.0 s (`FIGHT_PACE`), one
action a shot; four big views of exactly 2.7 s and `above` of 1.0 s, each followed at once by a view of one to five.
In the two close fights the pair the lens is on is sharp and one more pair fights soft 8-10 m behind it: two pairs and
the men running past are the story's "other pairs fight around them".

---

## 4. The shots

Each shot: the model, the camera (position and look as `(x, height, z)`, start to end), who is in focus and what each
does frame by frame, the band behind, the calls, and **Done when** (what the builder must see on the frames).
"Copy" names a function or constant in your copies of the current film's files.

### Act I · Chu strikes first

#### 1 · `open` · 0.000-2.700 · F0-81 · the two hosts drawn up

- **Model:** CROWD_SHOTS S1 (`passAndRise`: along the nearest rank at head height, smeared, out and up, an arc that
  never stops), flown in the 2.7 s a big view may have. Copy `cams.open`, `CROWD_SMEAR.open`.
- **Camera:** `CS.flight` through five keys (heights above the floor), already moving at the first and still moving at
  the last:

  | t | pos | look | fov | roll (degrees) |
  | --- | --- | --- | --- | --- |
  | 0 | (16.8, 1.9, -3) | (10.4, 1.5, 3) | 46 | 16 |
  | .8 | (17.6, 3.2, 13) | (9.5, 1.6, 20) | 46 | 12 |
  | 1.45 | (27, 12, 22) | (3, 1, 15) | 44 | 4 |
  | 2.1 | (56, 34, 4) | (-10, 1, 2) | 40 | 0 |
  | 2.75 | (78, 32, 0) | (-20, 1, 0) | 40 | -1 |

  Until 1.45 s the lens is shallow (`fstop .6`, focused 4.5 m ahead: the rank it passes; Chu's line soft); from the
  rise `CS.deepLens(c, (-4, G0 + 1, 4), 6)`. Smear: `smearOf(cams.open, { from: 0, to: 2.1, flow: .6 })`. The film
  fades in over its first 12 frames.
- **In view:** the pass goes behind `fa2`'s archers at head height at 21 m/s (their backs and bows, smeared), south
  past `fa1`, then out and up the valley's east end: both hosts, the 27 m gap, the deck and the reeds, the river, the
  sun low behind Chu. The layout is read from the ground: Chu's four blocks before the water; the alliance's three
  archer blocks each with its shield line, the two blocks of foot behind on the wings, the wedge gathered behind the
  centre.
- **In focus:** nobody. Every full figure is hidden and stands as its copy (`FAR_SHOTS`).
- **The band (everyone):** stands in its ranks, each man his own weight, arm, board and head (`stateOf`,
  `AB.copyPose`): archers with bows low, shield lines with boards at rest, Chu shifting its feet. Nobody walks.
- **Done when:** the picture moves on every frame (never under .005 of its height a frame); after the smear ends no
  head is 40 px or more and sharp; the two hosts and the gap read; the sun is not a white blob on the river or in the
  air (the big views' look, 2.3).

#### 2 · `shamans` · 2.700-3.900 · F81-117 · Chu's shamans draw and loose

- **Model:** ARCHERY S3 (a rank, each archer at his own moment), with the kit's glowing shot (`MAGIC_VFX.md` section
  1: the eyes come up 3 frames before the release, a star at the bow, a streak for 3 frames, sparks that hang 18).
  Copy `SH`, `shamanKit`, `standBody`, `glowSeqs`, `foreSeq`, `strike()`, `cams.shamans`.
- **Camera:** a low hero angle from below the deck's edge, looking up at them, tilted: pos
  (-54.4 - .3u, 2.05, -19.9 + .15u), look (-61.4, 3.6, -25.6), fov 47, roll 11 degrees (`u` seconds into the shot: a
  slow drift back). The stop is solved for the five (about f/.45, focus 9.1 m). The sun is 51 degrees off the view:
  hoods dark against the violet sky, masks pale, eyes and arrows glowing.
- **In focus (5), all on the deck (`y = DECK`), left-handed, side-on to the alliance, each in his own column:**

  | Who | Stands (x, z) | Looses at | What the shot sees |
  | --- | --- | --- | --- |
  | shaman 2 | (-61.0, -24.1) | f23 | finishing his draw at f0; holds 16 frames, breathing; looses |
  | shaman 3 | (-62.4, -22.5) | f26 | draws f0-f10; holds; looses |
  | shaman 1 | (-62.3, -25.9) | f19 | at his anchor from f0; looses |
  | shaman 0 | (-61.2, -27.6) | f16 | at his anchor from f0; looses first |
  | shaman 4 | (-60.6, -29.6) | f34 | draws f0-f18; holds; looses 2 frames before the cut |

  Each: `AR.createArcher(fig, { hand: 'L', root, cheek: .055, arrow: { glow: 3.6, shaft: '#a47cff', head: '#e4d4ff',
  fletch: '#f04cff' } })`; one shot each by `realShot({ release: AR.releaseAt(t), time: 2.8 + .04 * (i - 1.5),
  sw: T.arc, beats: { take: false, set: 24, hold: 16 }, bodyAt: standBody(k, mark, target, { y: DECK }), ... },
  [x, DECK + 1.4, z], REAL_GLOW)`. The bow arm straight at the full draw, the string hand at the jaw, the arrow on
  the string until the frame it leaves; after it the string hand back past the ear, the bow tipped forward.
- **Faces:** bone masks; the eyes are the acting: dim (.45) while aiming, up to full over the 3 frames before each
  man's release (`eyeK: 2.4`), and the nocked arrow glows from the start. No blink, no mouth.
- **Effects:** `glowFx` (2.9). The arrows leave 42 degrees up at 50 m/s, each on its own arc, up and to the frame's
  right.
- **The band:** none in the frame (reeds, mangroves, sky): Chu's blocks are 40 m behind the lens.
- **Done when:** all five are sharp (each mask under 1 px of blur at 1080) and none stands behind another; no bow is
  cut by the frame's top; the five releases are on five different frames; every arrow goes up steeply, none level; a
  star never covers a head.

#### 3 · `arc` · 3.900-5.400 · F117-162 · the glowing volley, high over the field

- **Model:** ARCHERY S4 `sky` (the volley in the sky, its arrows sharp) filmed as CAMERA_SHOTS S21's `follow` (the
  lens beside what flies, at its speed). Copy `cams.arc`, `FOCUS.arc`, `ARC_LOOK`, `NOT_UP`.
- **Camera:** beside shaman 1's arrow on its arrival arc, flying with it: with `p` the arrow's place, `vh` its
  horizontal heading and `sd` its side, pos `p - 3.0 vh + 3.2 sd + (0, .8 - .3k, 0)` (**3.2 m to its side, not the
  current 2.4:** the near arrow was a thick white rod with a square of glow at its feathers), look
  `p + 5 vh + (0, -.9 - 1.2k, 0)`, fov 50, roll -4.6 degrees (`k` seconds into the shot). It starts 62 m over the
  field and comes down to 27 m, looking 12 to 20 degrees down. Lens f/16, focused on the arrow; the look is a wide's
  (no far blur): `size: 'wide'`, the big views' air and bloom.
- **In view:** the four glowing arrows and their trains of stars, small and sharp, coming down out of the violet sky;
  far below, sharp, the whole field (Chu's blocks passing under, the gap, then the alliance's shield lines coming up
  as the shot ends). No kit streak in this shot (the lens moves with the arrows; the train of stars stays).
- **In focus:** nobody (every head under 18 px).
- **Done when:** the field, its terraces and its units are sharp on every frame; the arrows are coming down, steeply,
  from the first frame and steeper at the last; no white rod; the alliance's shield line is under them in the last
  frames.

#### 4 · `glowhit` · 5.400-6.900 · F162-207 · onto the shield line (C2)

- **Model:** ARCHERY S4 `rain` (`frames30/t016133`-`t017367`: arrows slamming into raised boards, each man his own
  crouch, misses standing in the grass). Copy `GLOW_MEN`, `shieldAct`, `glowManAt`, `shieldPoint`, `cams.glowhit`,
  `glowFaces`; **change shield man 3 (below)**.
- **Camera:** from the gap, low, across the line so the four are at one depth: `impactCam` over pos
  (1.6 + .35k, .95, 6.7), look (9.4, 1.3, 7.6), fov 44, roll 2.3 degrees; about f/.55 focused at 7.8 m. The arrows
  come over the lens from Chu's deck behind it. The sun is behind the lens: faces lit from the front.
- **In focus (5), facing the lens:**

  | Who | Stands (x, z) | His board when his arrow lands | His arrow | After it |
  | --- | --- | --- | --- | --- |
  | Ally 3 (frame left) | (9.18, 4.2) | thrown up high over his head (`shieldHigh`), tipped `a = .92`; he turns his face from it | f17, in the board | lowers it half-way and looks along the line (`headYaw -.42`) |
  | Ally 4 | (9.22, 6.6) | at his head (`blendPose(shieldBrace, shieldHigh, .5)`), `a = .8`; he drops deep behind it | f21, in the board | sinks lower (`shieldCrush` .85) |
  | Ally 5 | (9.19, 9.0) | over his head, nearly level (`blendPose(shieldHigh, shieldCrush, .45)`, `twist -.28`), `a = .95`; onto his back knee | f27, in the board | stays down, his head under it |
  | Ally 6 (frame right) | (9.22, 11.4) | **NEW: up, late but in time.** He stands looking up (f12-f20, `headPitch -.38`, the board still low), then throws it over his head in 5 frames (`blendPose(shieldHigh, shieldBrace, .3)`, `a = .88`) by f26 | f31, **in the board's upper half** (`stick: { part: shield, box: boardOf(fig), sink: .035 }`, target `shieldPoint(fig, [.2, .1])`), not in his chest | a step back under the blow (`AR.stagger`, weight .8), then he lets it down to his chest and stands |
  | Archer 3 (kneeling behind Ally 6) | (10.66, 11.38) | - | - | looks up at the arrows (f8), ducks his head at f27-f31, then looks at the arrow standing in Ally 6's board |

  A fifth glowing arrow (shaman 4's) goes into the ground 3.4 m before Ally 5 at f38 (sparks, `sink: .16`).
- **Faces (tracks, film time; one change each, on different frames):** all `fury` at f0 (they wait for it); on seeing
  it `surprise` (Ally 3), a worried frown (Ally 4: track `worried`), `fear` (Ally 5), `alarm` (Ally 6); on the frame
  before each man's arrow the strain of a braced arm; 12-20 frames after it `fury` (3), `fear` (4), `resolve` (5),
  `fury` (6). Archer 3: `alarm` at f29, `resolve` by f40.
- **Arrows:** each from the top of the frame at 50 degrees down, 50 m/s, a streak and a train of stars behind it; each
  ends 3.5 cm in the sky-side face of a board and stays there as the man moves; 14 sparks hang 18 frames at each hit;
  the glow starts to die a second after.
- **The band:** `fa2`'s two rear ranks of copies, soft, bows low, heads coming up; the foot and the horse in the haze.
- **Done when (the user's note, `round-16/user/0-06-shield-held-low.png`):** on every frame from 6 before an arrival
  to 4 after it, that man's board is at or over his eyes with its face toward the sky, and the arrow stands in that
  face; no board is at a man's knees or chest while arrows fall; **nobody is struck**; the five are sharp, in four
  different crouches; no arrow flies level or low.

#### 5 · `staff` · 6.900-8.367 · F207-251 · the witch's staff (C1)

- **Model:** CAMERA_SHOTS S19 (the caster alone, from the knee, in and under as the staff twirls; the crystal and its
  burst inside the frame). Staged by the closed module, placed on this field:

  ```js
  const ATK = createAttack({ witch, thrower: witchF, archers: boltArchers, shields: fireShields },
    { GY: G0, pose, at: T.staff, root, frames: ATTACK_FRAMES,     // { staff: 44, strike: 72, throw: 24, follow: 30, slow: 62, land: 68 }
      places: { bolt: [12.4, -15.2], fire: [7.6, 19.8], witch: [-9.5, 8.0, G0], thrower: [-9.5, 8.0] } });
  ```

  Its six shots are this film's `staff`, `strike`, `throw`, `follow`, `face`, `landing` (`ATTACK_IDS`); its lenses,
  bodies, effects, faces and clock are its own (`ATK.cams`, `ATK.direct(t)`, `ATK.effects`, `ATK.faceCast`,
  `ATK.faceBeats`, `ATK.expressions`). Copy everything the moves and film files do with `ATK`.
- **Where she stands (C1):** (-9.5, 8.0) on the floor, alone, 8.7 m before Chu's front rank, facing east-north-east
  (toward the alliance's north archers). Before `T.staff` and after act I she is not drawn (`ATK.away()`), and she has
  no stand-in copy.
- **Camera (the act's):** from her knee, in and under. With her place `W`: from `W + (2.5, .62, -4.5)` looking at
  `W + (.5, 1.2, .2)`, fov 38, roll -5 degrees; through `W + (3.3, .48, -1.3)` looking at `W + (.2, 2.5, 0)`, fov 49;
  to `W + (3.5, .51, -.1)` looking at `W + (.1, 3.1, 0)`, fov 54, roll +8 degrees. The lens ends east of her, looking
  west and 37 degrees up: the sky, the low sun at the frame's foot.
- **In focus (1: the story isolates her):** f4-f28 two turns of the body in 24 frames (`twirlTurn`), the staff across
  her shoulders, the lit crystal drawn as an arc; f23-f28 the staff comes up straight over her head (the arm
  straight, the staff in its line); f30 the burst: a white core, 60-80 thin rays to 40-45% of the frame's height in 3
  frames, each a different length on every frame, held to the cut; her eyes come up over f24-f30; from f30 the burst
  pushes her back a little and her free arm comes down (she never holds still).
- **The band:** Chu's front rank, 12 m from the lens, a soft band at the frame's foot: boards and axes shifting.
- **Done when:** the crystal and the whole burst are inside the frame; her mask and glowing eyes are sharp; nobody of
  the band is readable; the staff never passes through her.

#### 6 · `strike` · 8.367-10.767 · F251-323 · lightning among the archers

- **Model:** CAMERA_SHOTS S20 (five archers looking up each his own way; the first stroke at a quarter speed with the
  lens still up; down with it in 5 smeared frames; two thrown out of the frame; a hold on the scorched ground).
- **Camera (the act's):** low among them, looking east and up over their heads: pos (8.1, .42, -14.85), look
  (13.6, 2.5, -15.5), fov 46, roll 6 degrees; f24-f28 the clock falls to a quarter; **f30 the first stroke, 8 film
  frames of the channel against the sky** (it crackles: a new channel every two film frames); f38-f43 the lens comes
  down with it, smeared; the second stroke a flash of 2-3 frames at full speed; then the lens rises to (8.6, 2.0,
  -14.95) and looks down at the scorch at (12.6, .2, -15.2) and holds.
- **In focus (at most 5), the bolt at (12.4, -15.2) among them, faces to the lens and lit by the sun:**
  boltArcher 4 (9.96, -16.37; the nearest, at the frame's edge), 1 (11.99, -16.63), 0 (13.08, -14.34), 3
  (13.51, -12.62), 2 (14.8, -15.98). Each looks up on his own frame; one shades his eyes. On the stroke: the two
  nearest are thrown out of the frame, their bows leaving their hands; two are knocked down; the fifth ducks out of
  the bottom of the frame.
- **Faces (script, the act's own beats):** `alarm` on the man who shades his eyes (never a shout with shut eyes),
  `fear` and `surprise` on the others, each on his own frame; `pain` on the man it lands beside.
- **The band:** the rest of `fa3`: those within 6 m flinch from the flash (a board or an arm up, a lean away over 5
  frames, held half a second, each by his distance); the battle's men inside the bolt's reach are these five.
- **Done when:** never more than five readable on a frame; the bolt is seen against the sky for 8 frames; the flash
  lights the five and the ground; nobody beyond the blast's reach is thrown; the scar, the clods and a dropped bow are
  on the ground at the hold, and still there in every later shot of that place.

#### 7 · `throw` · 10.767-11.567 · F323-347 · she throws a fireball (C1)

- **Model:** CAMERA_SHOTS S21 `throw` (the thrower alone, from the knee on the throwing side; the release on the 20th
  frame, the cut 4 after).
- **Who:** the witch, as `witchF` (the act poses its `thrower` with a throwing right arm; her staff hand is her right,
  so the throw is a second figure of her own design: the two are never drawn together). At the same place,
  (-9.5, 8.0), turned to face the fire's target (east-south-east). **Her staff stands planted in the ground a pace
  behind her left shoulder** at (-10.2, 7.5), its crystal still lit: shown in this shot only.
- **Camera (the act's):** `frameFor(thrower, { facing, side: 54, size: .82, height: 'knee', fov: 40, tilt: 7,
  x: -.15 })`: pos about (-9.1, .53, 11.5), look (-8.8, 1.07, 8.1); on the last 4 frames the look goes with the fire.
  The lens is south of her, looking north: she is lit from her left side by the sun.
- **In focus (1):** f0-f10 the ember burns in her right fist, her eyes coming up; f11-f19 the wind-up (9 frames: the
  arm back and down, the trunk turned); f20 the release (the strike 3 frames, the arm straight after it), the ember
  gone from her hand on that frame; she holds the thrown arm out to the cut.
- **The band:** the open ground and, far and soft at the frame's left, the end of Chu's line.
- **Done when:** it is plainly the witch (her black lacquer robes, the bronze circlet, the pale brows; the staff
  beside her); the fire leaves her hand on f20; the planted staff is whole in the frame, clear of her body and of her
  throwing arm in the picture. If the staff cannot be kept clear, move it, not her.

#### 8 · `follow` · 11.567-12.567 · F347-377 · with the fire; one soldier sees it come

- **Model:** CAMERA_SHOTS S21 `follow` (the lens beside the fire at its speed and height; the targets come up only in
  its last 8 frames; white for 3 frames).
- **Camera (the act's):** `arrowCam` on `fireFlight`, mode `side`, 3.1 m from the fire, .3 m over it, fov 46, roll -5
  degrees: from (-7.7, 3.4, 12.6) to (6.2, .7, 21.8), 21 m in a second, over a lob 4.1 m high. The fire is drawn as a
  ball with a trail (`ball: .5`), not a glare.
- **In focus:** nobody for 22 frames (the ground streams under the fire). In the last 8 frames the five shield men of
  `fa1`'s line come up from small and soft to big: `qiLeader` (6.1, 19.7), fireShield 1 (8.26, 18.61), 2 (9.66,
  20.93), 3 (10.31, 18.29), 4 (10.83, 21.34). **`qiLeader` is the soldier who sees it coming:** his head comes up to
  it 16 frames before it goes off (f10) and his board goes up high (`shieldHigh`), then he sinks under it 5 frames
  before (f21); the others see it later, each on his own frame.
- **Faces:** `qiLeader` (script): `resolve`, then `alarm` from f10 with his eyes on the fire. The four others (the
  act's tracks): a stern face, then dread 20, 17, 14 and 11 frames before the blast.
- **Effects:** f26 the fire goes off: white for 3 frames (the white held through its third frame: `flashHold`), at
  three quarters of full speed.
- **Done when:** the fire stays in the frame at one size; on f22-f25 the leader's face is turned up to it, eyes wide,
  his board over his head; at most four readable in the last frames; three white frames.

#### 9 · `face` · 12.567-14.633 · F377-439 · that moment stretches out

- **Model:** CAMERA_SHOTS S22 (ONE face in slow motion: 56 frames at 1/16 to 1/10, tilted 28 degrees, creeping in;
  what he holds leaves his hands; then 6 frames back to speed as the lens rushes in, smeared).
- **Camera (the act's):** low, tilted: pos (2.6, .6, 19.2) to (3.0, .93, 19.4), looking under his head, fov 56, roll
  -28 to -23 degrees, f/.22 focused on the front of his face; the last 6 frames a smeared rush in (`whipSmear`).
- **In focus (1: the model's one face):** `qiLeader`, thrown **toward** the lens by the blast behind him (`blown()`),
  in the air, his sword and his board leaving his hands (the sword turning once, the board twice). The four others
  behind him are small and soft, thrown or knocked down the other way.
- **Face (script):** `surprise` from the first frame (eyes wide, the mouth open), going slowly to `fear`
  (`tempo: 3.5`); no blink in the slow motion; his eyes on the lens.
- **Effects:** the fire under and behind him, drawn smaller in this shot only (`show: .42`) on the warm ramp, with
  the shot's own bloom (2.9): at full size its yellow turned his blue green.
- **Done when:** one face fills the moment, sharp, its feeling readable; what he held is in the air beside him; the
  men behind are soft; no green cast on him; never a white screen.

#### 10 · `landing` · 14.633-16.900 · F439-507 · the ground torn, men thrown

- **Model:** CAMERA_SHOTS S23 (the landing at full speed: one figure, what he held landing beside him, the aftermath
  behind).
- **Camera (the act's):** from the ground beside where he comes down: pos (1.6, .16, 22.7) to (2.1, .4, 22.7), look
  (4.0, .5 to .76, 19.5), fov 43 to 46; `impactCam` on his landing.
- **In focus (1):** `qiLeader` lands on his front and slides (clods, dust), his board lands in the foreground and his
  sword behind him; he pushes up on his arms and his face comes round to the lens. **He never holds still:** from
  16.0 s to the cut his head goes on turning toward where his men lie and his chest heaves (the current film held his
  elbow pose for .83 s: add a breath and a slow turn of the head through the `pose` callback for this figure in this
  shot: `lean` and `spine` of .015 on a 1.1 s sine, `headYaw` drifting .25).
- **Face (script):** `pain` on the landing, then dazed (`groggy`, slowly), his eyes finding the lens late.
- **Behind him, soft:** the fire's column standing (it stands over a second, dark smoke from its 15th frame), the
  scorched scar and the clods, the four others on the ground where they were thrown, `fa1`'s archers beyond flinching
  or bent over a man.
- **Under this shot, off screen:** the shamans loose their second volley (shamans 1, 3 and 4, at B 12.67-12.74).
- **Done when:** the landing is at full speed and has weight (a slide, dust, the board and the sword landing on their
  own frames); the column stands; the ground is torn and stays torn; he moves to the last frame.

### Act II · The alliance answers

The hero rank is `fa2`'s front two ranks, the men of every close shot of this act:

| Kneeling (x 10.6) | z | Standing (x 12.2) | z | Shield man before the file (x 9.2) |
| --- | --- | --- | --- | --- |
| Archer 0 | 4.24 | Archer 4 | 4.21 | Ally 3 |
| Archer 1 | 6.61 | **Archer 5 (the archer of the shot)** | 6.61 | Ally 4 |
| Archer 2 | 8.98 | Archer 6 | 9.04 | Ally 5 |
| Archer 3 | 11.38 | Archer 7 | 11.39 | Ally 6 |

Galen stands at (9.6, 14.0), south of the line. All face west. Copy `AK`, `rankBody`, `ORD`, `ORD2`, `ORD3`,
`archerSeqs`, `STRUCK`, `COMRADES`, `SEQ2`, `galenAct`, `archers()`.

#### 11 · `behind` · 16.900-18.900 · F507-567 · behind the boards; a comrade is hit (C3, NEW)

- **Model:** ARCHERY S4 `rain` and `peek` (`frames30/t016133`-`t018567`: men behind boards under falling arrows; one
  rises to look over his rim), staged across the frame as BODY_ACTING S1's five (`t003000`-`t004900`), and answered as
  CAMERA_SHOTS 21 asks (each of the five acts the attack, each differently).
- **Camera (NEW; a starting value, probe it):** before the line's south end, low, looking north-east along and across
  the files, so that the three ranks stand apart in the picture and the arrows cross the frame from its top left:
  `impactCam` over pos (5.9 + .1u, 1.25, 14.6 - .1u), look (9.6, 1.3, 10.4), fov 44, roll 2 degrees; the stop by
  `fewSharp` over the five (they stand 4.6-6.6 m from the lens). The sun is behind the lens's left shoulder: every
  face is lit. Galen, 2.9 m from the lens on its right, is outside the frame. Search within 1 m and 6 degrees on the
  box figures until no two of the five heads are nearer than 1.2 head-widths in the picture on any frame.
- **In focus (5):**

  | Who | Where | In the picture | What he does (frames of the shot) | Face |
  | --- | --- | --- | --- | --- |
  | Ally 5 | (9.19, 9.0), crouched under his board, the first volley's spent arrow standing in it | left of middle, 6.4 m | f6-f14 rises to look over his rim toward Chu (S4's peek: anticipation 4, strike 8); f14 sees the second volley; f16-f20 back under the board, thrown up over his head (`a = .95`); f25 an arrow into it (`AR.stagger`, weight .7); f29 his head snaps to the man beside him; f40 back to the front, lower than before | script: `resolve`; `alarm` at f14 (a jolt: the eyes on the sky); `fear` at f29 with a look to Ally 6; `resolve` at f44 |
  | **Ally 6, the comrade** | (9.22, 11.4), standing, turned half south | middle, 4.6 m: the nearest and the biggest | f0-f19 he looks at the fire burning 8 m south of him (`headYaw` to (8.1, 19.2)), his board let down to his chest; f20 his head comes up to the sky, too late (anticipation 2, strike 6), the board starting up; **f26 a glowing arrow goes into the front of his chest, low**; he staggers a step east; f27-f45 down onto his knees and over onto his side where he stood (`A.collapse(fig, { at: hit + F, kind: 'knees', from, mark, dir: [1, 0], ground: G })`); still, but for a breath, to the cut | script: `notice` (the fire); `alarm` at f20; **`pain` from f26** (eyes squeezed, mouth open), `blink: false`, to the cut |
  | Archer 2 | (10.6, 8.98), kneeling | middle, behind and between the two boards, 7.3 m | head down under the rim; f28 a flinch of 4 frames, and he does **not** look round; f34 takes an arrow from his quiver and nocks | script: `resolve` throughout (the jaw set, brows down) |
  | Archer 3 | (10.66, 11.38), kneeling behind Ally 6 | right of middle, 5.6 m | bow carried low; f31 starts back from the man falling before him (the chest up and back, the bow dipping); f38-f46 leans in, his free hand out to the fallen man's shoulder (a straight arm: `A.reach`); f50 his head comes up toward Chu | script: `surprise` at f31; `fear` at f38; `fury` at f50 with a look to Chu's line |
  | Archer 7 | (12.2, 11.39), standing | right, 6.6 m | watches the sky from f0; f33 ducks his head and takes a step back (`A.dodge`, kind `step`, .3 m); f46 straightens and takes an arrow | track: worried, `surprise` at f33, `resolve` at f46 |

- **The second glowing volley** (three more shots on the shamans' own archers, loosed off screen under `landing`,
  2.8 s of flight, `REAL_GLOW`; add them to `glowFx`): shaman 3's into the ground 1.2 m before Ally 5 at f24
  (sparks); shaman 1's into Ally 5's board at f25; **shaman 4's into Ally 6 at f26**: `REAL_GLOW_BODY` (50 m/s, 40
  degrees down), `stick: { ...AR.bodyBox(ally6, 'chest', { armour: .03 }), ...CHEST_FRONT, poseAt, sink: .1 }`,
  target `chest.localToWorld(v(sx, .1, -.2))` with `sx` on the side of his chest **away from the lens** (the current
  film's seat for its struck shield man is `GLOW_SEAT = [-.14, .1]`: check the side on a frame), so the shaft stands
  out past his shoulder and never across his face. They enter the frame from its top left over f18-f24 on lines 45-50
  degrees down, each with its train of stars. This is the current film's own code for its struck shield man
  (`glowSeqs` with `i === 3`, `glowHits`, `glowDown`), moved from the first volley to this one.
- **The band:** `fa2`'s rear ranks of copies beyond the five, soft: bows low, heads ducking as the arrows come, three
  or four answering the hit each his own way (`BATTLE.startle`); the fire's column and its light at the frame's right
  edge (a declared source); the foot and the horse in the haze.
- **Done when:** the five are sharp and apart; three glowing arrows come down out of the sky across the frame; one
  stands in the ground, one in a raised board, one is 10 cm in the front of Ally 6's chest and stays there through his
  fall; he goes down where he stands (no frame in the air), in pain from the frame of the hit; the four others answer
  on four different frames with four different bodies and faces; nobody is calm; nobody but the struck man has his
  board down.

#### 12 · `galen` · 18.900-20.300 · F567-609 · "Archers!" ... "Loose!" (C4)

- **Model:** ARCHERY S3 `order` (`t013700`: a low hero angle on the captain, his rank over his shoulder; `t014000`: the
  arm snaps down; the arrows go .2-.5 s after) and CROWD_SHOTS S3 (the order; each answers on his own frame).
  Copy `galenAct`, `galenAt`, `cams.galen`, `FOCUS.galen`.
- **Camera:** from his south-west, low: pos (6.3 + .1u, .85, 16.3), look (10.5, 1.85, 12.4), fov 42, roll -3.4
  degrees; focused a third of the way from Galen to Archer 3 so both are held (f/1.7-2.7). The sun over the lens's
  left shoulder.
- **In focus (5):** Galen (9.6, 14.0; 4 m from the lens), Archer 3, Archer 7, Archer 2, Ally 5. Ally 6 lies where he
  fell, at the frame's foot (he is not an acting figure now).

  | Who | What he does | Face |
  | --- | --- | --- |
  | Galen | f0-f6 his eyes come from the fallen man to Chu's line; f9-f13 the wind (a lean in); **f14 his sword arm straight up** (`A.pointArm(galen, pose, [.2, 1, .1], { side: 'R', via: 'side' })`: strike 4 frames), the blade in the arm's line, **"Archers!"**; held, living, to the order; f29-f32 the wind (the trunk back); **f33 the arm straight down at Chu's centre** (`[.1, .02, 1]`), **"Loose!"**; held 16 frames | script: `resolve` (snap at the cut) with a look to (-20, 1.8, 4); `shout` for line L1 from f8; `resolve`; `shout` for L2 from f29, `blink: false`; `resolve` |
  | Archer 3 (kneeling) | the first to draw: nocks at f2, draws from f10 | script: `fury` carried over the cut, the strain of the draw from f16 |
  | Archer 7 (standing) | takes his stance at f6, draws from f15 | track: `resolve`, strain |
  | Archer 2 (kneeling) | draws from f20 | script: `resolve`, strain |
  | Ally 5 | under his board; looks up to Galen at f14, back to the front at f30 | script: `resolve` (snap), a look to Galen and back |

  The rank's timing is `AR.rankOrder(8, { order: ORDER, react: [.2, .55], seed: 5, since: B.galen })` with
  `ORDER = TM.order + 5 * F`: the draws are spread over the wait, and each man looses .2-.55 s after the order (in the
  next shot).
- **The band:** the other files of the rank and `fa2`'s copies, drawing each at his own moment, soft; `fa1` beyond
  them under its smoke.
- **Done when:** Galen is sharp and his raised sword is inside the frame; his mouth opens on each order with his eyes
  open, and the subtitle is on the screen with it; three archers behind him draw on three different frames with an
  arrow on every string; the arm is straight at the top and at the end of the point (never a bent elbow held).

#### 13 · `loose` · 20.300-21.400 · F609-642 · the rank looses

- **Model:** ARCHERY S3 `rank` (`t011900`, `t013100`: a low front-oblique across two rows) and its ripple of releases
  (`t014333`). Copy `cams.loose`, `FOCUS.loose`.
- **Camera:** before the rank and off its south end, low, looking back across it at the faces: pos
  (5.06, 1.25, 15.77 - .3u), look (11.5, 1.3, 5.41), fov 42; about f/.77 focused at 7.4 m.
- **In focus (5):** Archer 3 and Archer 2 kneeling, Archer 7 and Archer 6 standing, Ally 5 crouched before them (7-10
  m from the lens, across the frame at two heights).
- **What happens:** the order was 9 frames before the cut. The five release on five different frames between f2 and
  f13 (`ORD[i].release`), each arrow on the string until the frame it leaves; each leaves 40 degrees up at 48 m/s with
  its streak, up and out of the frame's top left (`realShot(..., REAL)`, `time: 2.1 + .2 * hash`, into the ground
  before Chu's front); after it the string hand is back past the ear and the bow tipped forward; from f14 each takes
  his next arrow (`take: true, set: 3`). Ally 5 watches them go over.
- **Faces:** the strain of the full draw, then `resolve` on the release, each on his own frame; Ally 5 `resolve`.
- **The band:** the far files loosing, soft; the arrows of the engine's first volley rising behind them.
- **Done when:** five sharp; no two releases on one frame; every drawn bow has its arrow; the arrows go up, steeply;
  nobody holds a full draw as a statue.

#### 14 · `draw` · 21.400-22.633 · F642-679 · one archer draws, holds and looses

- **Model:** ARCHERY S2 `draw` (`t006333` the push-in, `t006933` the full anchor, `t007267` the release) and
  CAMERA_SHOTS S13 `draw`. Copy `SEQ2`, `realShooter`, `cams.draw`, `FOCUS.draw`.

  ```js
  const SEQ2 = archerShot({ archer: SK.fig, base: { x: SK.mark.x, z: SK.mark.z }, target: S2.fig, aim: AIM2, times: TM2, side: 1,
    shooter: realShooter(SK.archer.shooter({ body: rankBody[5], stick: { ...AR.bodyBox(S2.fig, 'chest', { armour: .03 }), ...CHEST_FRONT,
      poseAt: sc => struckAt(1, sc - LOST2), sink: .1 }, sink: .14, clear: .3 }), [SK.mark.x, G0 + 1.4, SK.mark.z], AIM2.clone(), REAL_BODY, SW2) });
  ```

- **Camera:** going in on him as he draws, from before the rank and above the bows, his face frontal: with
  `s` from 1.25 to 1 over the shot, pos (12.24 - 3.3s, 1.6 + .4s, 6.61 + 2.3s), look (11.99, 1.6, 6.61), fov 34: from
  (8.11, 2.1, 9.49) to (8.94, 2.0, 8.91). Both faces held sharp (f/1.9 to 3.6).
- **In focus (2: the story is on one archer; his neighbour is with him, his rank soft behind):** Archer 5, standing,
  and Archer 1, kneeling before him at the frame's lower left.
  - Archer 5: f4 the pull begins; f22 the anchor (the string hand at the jaw, its elbow high and behind, the bow arm
    straight, aimed 40 degrees up with his rank); held 10 frames, living; **f32 the release**; the string hand back
    past the ear; the cut 5 frames after.
  - Archer 1: draws his second arrow through the shot (he looses in the next).
- **Faces (script):** Archer 5: `resolve`; the strain from f4 (brows down, lids narrowed, teeth); on the release the
  mouth opens for 3 frames. Archer 1: `resolve`, strain from f12.
- **The band:** `fa2`'s rear ranks, soft, **moving**: each copy raises, draws and looses on the engine's volleys
  (`drawOf`), so arms go up and come down behind the two all through the shot.
- **Done when:** both faces are acting faces, sharp, with nothing over them (no hand, bow fist or string across an
  eye); an arrow on both strings; his bow arm is straight at the full draw; the band behind moves.

#### 15 · `slow` · 22.633-24.667 · F679-740 · his release again, slowly, in his rank (C5)

- **Model:** ARCHERY S2 `slow` (`t007800`-`t009133`: the release again at 1/18 to 1/12, the arrow sharp with its trail
  of sparks) inside ARCHERY S3's rank (nobody shoots alone). Copy `cams.slow`, `SLOW5`, `SLOW_REL`, `slowEarly`,
  `FOCUS.slow`; **the shot now ends at f61.**
- **Clock:** the cut takes the scene back .167 s to his release; 53 frames at 1/18 rising to 1/12.
- **Camera:** before the rank, above the bows, every face frontal: from pos (6.25, 2.2, 12.75), look
  (11.0, 1.62, 9.25), fov 40; over the first 1.77 s it goes back 5 m along its view, its look goes 3 m left and 2 m
  up with the arrow and it opens to 48 degrees: to pos about (2.5, 2.2, 15.5), look (9.3, 3.6, 6.9). Focus: the five
  and his arrow (`point`), the stop no wider than f/2 while the arrow is near his face.
- **In focus (5), each in his own column, at three depths and two heights:** Archer 5 (standing, left third), Archer 1
  and Archer 0 (kneeling), Archer 6 (standing), Archer 3 (kneeling). His arrow leaves the bow at f0 and crosses the
  frame up and to the left, sharp, with its trail (`createArrowTrail(scene, { size: .09, life: .16, opacity: .7 })`);
  no streak in slow motion. **His four neighbours loose inside the slow stretch, each at his own film moment:**
  Archer 6 at 23.05 s, Archer 0 at 23.55, Archer 3 at 24.05, Archer 1 at 24.60 (the current film's `SLOW_REL`, each
  +.5 s).
- **Faces (script for 5, 1, 3; tracks for 0, 6):** the release face held and easing (`tempo: 3.5`, `blink: false`);
  the others at the strain of the draw until each looses.
- **The cut:** on the frame his arrow's point reaches the top of the frame (f60-f61). Never hold this lens after the
  arrow has left it.
- **Done when:** the five are apart and sharp on every frame; his arrow and its sparks are in the frame to the cut;
  every drawn bow has its arrow; nobody stands at a full draw for the whole shot.

#### 16 · `up` · 24.667-25.867 · F740-776 · his arrow flies high with his rank's (C5, NEW)

- **Model:** ARCHERY S4 `sky` (`t014933` climbing, `t015533` nosing over: the volley across the sky, its arrows sharp)
  as the third beat of the archer's shot (CAMERA_SHOTS 17: "the lens pulls out to where it is going"; S13 at
  25.17-25.63), made as a cut because a lobbed arrow leaves any lens that also holds the rank.
- **Clock:** the same ramp goes on: 1/12 at the cut, 1/8 at 25.0 s, full speed at the arrival. His arrow is 5 m out
  and 6 m up at the first frame and 18 m out and 16 m up at the last: the arrows are slow at first and tear away.
- **Camera (NEW; a starting value, probe it):** behind the rank's south end and above its heads, on the same side of
  the line of fire as `slow` (the arrows still go to the frame's left): pos (14.6, 2.4, 13.8); it looks at a point 6 m
  ahead of his arrow on its path and turns with it (about 28 to 36 degrees up); fov 44 opening to 50; no roll.
  `CS.deepLens(c, arrowPoint, 8)`: the arrows are sharp. Look: a wide's (`size: 'wide'`, the big views' air and bloom,
  the sky's `disc: .35`). The sun is low at the frame's left edge or outside it: move the lens south until it is not
  a white blob.
- **In view:** the violet sky with its pink clouds; the far western ranges along the frame's foot; **his arrow, with
  its trail of sparks, among four of his rank's arrows**, all climbing away to the upper left. In the last 6 frames
  the clock is over a quarter speed and the streaks come back.
- **In focus:** nobody (no head is in the frame; the tips of two bows may be, at its foot).
- **Add `up` to:** the cut list, `cams`, `SUBJECT` (empty), `FOCUS` (`{ open: true, f: 8, focus: his arrow }`),
  `RANK_SHOTS`, the three `['draw', 'slow', 'hit2']` lists (the archers' director, `LIVE_CAMS`, the film file's trail),
  `camPlan`.
- **Done when:** his arrow can be told from the others (the sparks) on every frame and is climbing; at least four
  other arrows are in the frame; the motion goes from slow to full speed; the cut to the arrival is 2.6 frames before
  it lands (`TM2.cutToHit`).

#### 17 · `hit2` · 25.867-26.867 · F776-806 · into a man of Chu; his comrades flinch and stare

- **Model:** ARCHERY S2 `hit2` (`t010267` the arrival at full speed, `t010467`, `t010900` the answer) and S8 (driven to
  his knees). Copy `struckAt`, `S2.down`, `comradeAt`, `cams.hit2`, `FOCUS.hit2`.
- **Camera:** a three-quarter front of him from his left, 25 degrees off: `impactCam` over pos
  (S2.x + 3.26 - .14u, 1.45 - dn, S2.z - 1.52 + .06u), look (S2.x + .23, 1.36 - .8 dn, S2.z - .66), fov 40, where `dn`
  goes from 0 to .42 over the 3rd to the 14th frame after the hit: the lens sinks with him. `S2` is at (-18.16, 6.6):
  the lens starts at (-14.9, 1.45, 5.09). It looks 13 degrees off the low sun: this shot's look carries
  `fill 2.2 '#e6c0b0'`, `exposure 1.30`, the sky's `disc: .35`.
- **In focus (3), with two more soft beyond them:**

  | Who | Where, facing | What he does | Face (script) |
  | --- | --- | --- | --- |
  | Bog 3 (`S2`) | (-18.16, 6.6), east, turned .6 toward the lens | on guard, living; **f3 the arrow goes into the front of his chest, low and on his right** (`AIM2 = chest.localToWorld(v(.18, .05, -depth / 2 - .03))`), out of the sky at 40 degrees; the scene holds 3 frames; he answers on that frame (`AR.stagger`, weight 1.3, driven west) and from the next goes down onto his knees where he stands (`A.collapse`, kind `knees`, `stay`) | `resolve`; **`surprise` at f0** (his eyes go up to it: he was calm until the hit in the current film); `pain` from f3, `blink: false` |
  | Bog 9 | (-19.06, 4.9), east | 2 frames after the hit his head and trunk turn to him, his board half up (strike 4, hold 10); he leans away | `alarm` at f5, with a look to Bog 3; `fear` at f18 |
  | Bog 11 | (-18.86, 8.3), east | 4 frames after: the same turn the other way, and he stares | `surprise` at f7 with a look to Bog 3, the stare held |
  | Bog 2, Bog 4 (soft) | (-16.65, 3.4), (-16.68, 9.8) | on guard, heads turning to the fallen man | tracks |

- **Arrow:** `REAL_BODY` (48 m/s, 40 degrees down), from the top left of the frame, its streak behind it; 10 cm in his
  chest; its shaft stands out past his right shoulder. `SEQ2.impact.dir` is the arrow's own way, so the lens is kicked
  down along it.
- **The band:** Chu's front rank beyond the five, soft, boards coming up.
- **Done when:** the arrow comes down out of the sky (not level) and is IN his chest; he sinks where he stands; all
  three are whole inside the frame (the left neighbour was half out at fov 36); the two neighbours answer on two
  different frames, two different ways; the three faces read against the sky (not three dark masses).

#### 18 · `sky` · 26.867-27.667 · F806-830 · the volley comes down

- **Model:** ARCHERY S4 `sky` (a sky bridge of under .8 s). Copy `cams.sky`.
- **Camera:** low, north of the arrows' way and square to it, looking south and up across it, tilting down with them:
  pos (-6 + .8k, 1.1, -14), look (-9 + 1.2k, 9.5 - 3k, 6), fov 52.
- **In view:** the hero rank's second volley and the engine's, coming down at 48 m/s on lines 50 degrees down, small
  and fast with their streaks; Chu's centre a soft band along the frame's foot, boards going up.
- **Done when:** at least eight arrows cross the frame, all coming down; the lens tilts with them; nobody readable but,
  at most, two of Chu's front.

#### 19 · `land` · 27.667-29.167 · F830-875 · men under their boards, others go down (C6)

- **Model:** ARCHERY S4 `rain` and `peek` (`t016133`-`t017367`, `t018567`); the men struck fall as BODY_ACTING S17
  (down where he stands). Copy `cams.land`, `FOCUS.land`, `LAND_LIGHT`, `BOARD_SHOTS`, `BSEAT`, `STRUCK_SEAT`;
  **change the comrades' boards (below)**.
- **Camera:** before Chu's line and off its north end, low, looking back along it: `impactCam` over pos
  (-10.6 - .3u, 1.2, 2.1 + .08u), look (-18.5, 1.15, 8.2), fov 54. Look: `LAND_LIGHT`.
- **In focus (5 across the frame at five depths; Bog 3 is on his knees among them from the shot before):**

  | Who | Where | What happens to him | Face |
  | --- | --- | --- | --- |
  | Bog 2 | (-16.68, 3.4) | Archer 1's arrow in the front of his chest, low, on the side away from the lens; down on his knees where he stands | track: `fury`, `pain` from 2 frames before he is down |
  | Bog 9 | (-19.07, 4.9) | **C6: his board over his head, nearly level, while the volley lands** (`tipUp(a, pose)` with `a = 1.05`, its centre .2 m over his crown, his face seen under it from this low lens); Archer 2's arrow in the board's upper face; he sinks under the blow; then lets it down to his chest and looks over the rim (S4's peek) | script: `fear` under the board; `alarm` at the peek |
  | Bog 3 | (-18.16, 6.6) | down already, the archer's arrow standing in him | - |
  | Bog 4 | (-16.68, 9.8) | Archer 6's arrow in his chest; down where he stands | track: `fury`, then `pain` |
  | Bog 11 | (-18.89, 8.3) | **C6: his board over his head**, `a = 1.1`; Archer 7's arrow in it; he stays up, lower | script: `fear`; `fury` at the end |

  The boards go up as the volley comes over (the beat "the board up to the volley", at `V2 + 1.6 + .2 j`), each on
  his own frame.
- **Arrows:** from the frame's left, out of the sky at 50 degrees (40 into a chest); in two chests, two boards and the
  ground, each ground arrow at its own angle.
- **The band:** Chu's centre, soft: every copy with a board has it up (`guard .8` from `BAR0 + 1`); men go down in it
  where they stand (the engine's arrows) and stay down.
- **Done when (the user's note, applied to Chu):** while arrows fall, the two standing men's boards are over their
  heads with the faces under them in view, never upright before a face and never down at the chest; two men go down
  where they stand, in pain; arrows stand in men, boards and ground; the five are sharp at the shot's start; the faces
  are lit; no man's helmet covers the face of the man beyond him (move Bog 2's place .25 m toward the lens side or
  raise the lens .15 m if it does).

#### 20 · `volleys` · 29.167-30.967 · F875-929 · volley after volley

- **Model:** ARCHERY S3 (a rank that goes on shooting, nobody together) across BODY_ACTING S1's five. Copy
  `cams.volleys`, `FOCUS.volleys`.
- **Camera:** among the files at the rank's north end, low, looking along it: pos (6.9 - .25u, 1.3, -1.3), look
  (10.9, 1.4, 9.5), fov 34; focused on Archer 0.
- **In focus (5):** Ally 3 (9.21, 4.2), Archer 0 kneeling (10.58, 4.24), Archer 4 standing (12.22, 4.21), Ally 4
  (9.23, 6.6), Archer 1 kneeling (10.6, 6.61). The third volley's order is at `B.volleys + .55`; the archers loose
  over the half second after it, each at his own moment (`ORD3`, `react: [.05, .5]`), take and nock again. At f9 Ally
  3 comes up over his board to watch the volleys go over (4 frames up, 14 held) and goes down again; Ally 4 stays
  under his.
- **Faces:** strain, `resolve`; Ally 3 `fury`, a hard half-smile as the arrows go.
- **The band:** the standing rank and `fa2`'s copies loosing; overhead, the streaks of the engine's volleys.
- **Done when:** five sharp; arrows on the strings; three releases on three frames; every face of the five is turned
  no more than 60 degrees from the lens (two archers showed their sides for a second in the current film: turn the
  lens toward the way they shoot until they do not).

#### 21 · `thin` · 30.967-33.667 · F929-1010 · from above: the ranks loose again

- **Model:** CROWD_SHOTS S4 (`turningWide`: high and oblique, turning all the way). Copy `cams.thin`.
- **Camera:** `CS.turningWide({ at: T.thin, len: 2.7, centre: [14, G0, 2], az: [50, 76], r: [72, 66], h: [27, 25],
  fov: 38, roll: [-2, 2], drift: [-6, 0] })` under `CS.deepLens(c, (-4, G0 + 1, 2), 6)`: from the valley's east end,
  27 m up and 70 m off, 26 degrees round in 81 frames.
- **In view:** everyone doing one thing: the alliance's three blocks of archers loosing again and again toward Chu
  across the gap, their streaks rising; the foot waiting behind them; the far cliffs and the sky. Chu's centre is far
  and small beyond the gap, its dead lying in it.
- **In focus:** nobody (a head is about 10 px). Copies only.
- **Done when:** the lens never rests; no man can be picked out; arrows are seen going up from all three blocks; the
  attack's landing is not the subject (it was the close shots').

### Act III · The foot moves on

Full figures on the battle's own tracks: `onTracks(id, [[battleMan, figure], ...])` gives each figure the place the
engine has for that man on every frame of the shot (his copy is not drawn in it), running as BODY_ACTING S4's runners
(`A.runStyle`, each his own phase, weight `.6 + .1 k`, a board carried up) and, as his speed falls under 1.5 m/s,
going over to his own stand (BODY_ACTING S1: his own carry and idle). Copy `onTracks`, `runner`, `runLens`, `MARCH5`,
`FILES5`, `foot()`.

#### 22 · `march` · 33.667-36.900 · F1010-1107 · the foot runs on through the lanes

- **Model:** BODY_ACTING S4 (`t011800`-`t012900`: runners at the lens, each at his own phase, bodies leaning with their
  speed) with CROWD_SHOTS S5's low lens before a few front runners.
- **Camera:** at the knee before `fi1`'s front, backing west at their pace so they come on and grow:
  `runLens('march', 'fi1:2', { from: 8.4, to: 6.8, side: -1.4, h: .6, fov: 50, roll: .05 })`: from (9.1, .6, 17.1)
  to (-4.7, .6, 16.5), looking at the middle runner's chest. The stop from f/.24 to .54 holds the five. The sun is
  behind the lens: five lit faces.
- **In focus (5), `fi1`'s front rank, 2.4 m apart across the frame, at 5.8 m/s:** Ally 1 (`fi1:0`), Ally 2 (`fi1:1`),
  Ally 0 (`fi1:2`), Balin (`fi1:3`), Jin 0 (`fi1:4`). They run from behind the archers' rear rank, between the
  archers' files (kneeling and standing archers go by soft on both sides, still loosing), past the shield line and out
  into the gap. Boards carried up before the chest, never level like trays; swords low and back, off the faces.
- **Faces:** Balin (script): `resolve`, a `shout` at f40 (a battle cry of 12 frames), `resolve`. The others (tracks):
  `fury`, `resolve`, `fury`, `fury`; mouths open on different frames.
- **The band:** `fi1`'s five ranks behind them, running, soft; the archers they pass; arrows standing in the ground
  ahead in the gap.
- **Done when:** five sharp, running (no walk: 5.6-6 m/s), leaning with the speed, no two in step, no foot sliding;
  they pass between the archers' files and through nobody (the fallen shield man of file 3 is 1.3 m from Balin's
  lane: nobody treads on him).

#### 23 · `files` · 36.900-39.400 · F1107-1182 · they halt in the lanes and wait for the riders

- **Model:** CROWD_SHOTS S12 (`t026833`-`t029200`: the few at the head of a body of men, a call, an answer, a look
  back), each standing as BODY_ACTING S1's line-up stands.
- **Camera:** at the knee before `fi2`'s front as it comes in and halts:
  `runLens('files', 'fi2:2', { from: 7.8, to: 7.0, side: -1.6, h: .75, fov: 50 })`, then over 2.5 s it rises .5 m and
  opens to 54 degrees, its look .45 m toward Tusker: from (-6.1, .75, -12.2) to (-6.5, 1.25, -12.1).
- **In focus (5), `fi2`'s front rank:** Tusker (`fi2:0`, at about (0.1, -9.2) when halted), Jin 1 (`fi2:1`), Ally 7
  (`fi2:2`), Ally 8 (`fi2:3`), Ally 9 (`fi2:4`).

  | Frames | What happens |
  | --- | --- |
  | f0-f24 | they run in at 5.8 m/s |
  | f24-f40 | the halt: the stride dies, each trunk and arm goes over to his own stand on his own frame; each faces Chu a little his own way |
  | f40-f75 | they wait, each alive (`A.idle`, kinds `shiftFoot`, `glance`, `chinUp`), each with his own carry: Tusker's axe long in a hanging arm, Jin 1's at his hip, Ally 7 on guard, Ally 8's blade at his hip turned out, Ally 9 on guard behind his board |
  | f36 (film 38.1) | **a horn behind them** (2.12) |
  | f40, f46, f52 | Tusker's eyes and then his head go back over his right shoulder toward the horse (east); Ally 8 looks back; Jin 1 looks back; each returns to the front on his own frame |

- **Faces:** Tusker (script): `resolve`; `notice` at f40 with a look to (22, 2, -3) (the wedge); `fury` at f58, a
  hard grin, his eyes back on Chu. The others (tracks): `resolve` or `fury`, each one change.
- **The band:** `fi2`'s files halting behind them, soft, boards up; the archers' files either side; far behind, soft,
  the wedge gathered.
- **Done when:** five sharp; the halt is smooth (nobody snaps into a stand); nobody is a statue for 8 frames; three of
  them look back toward the horse on three different frames: they are waiting for the riders, and it reads.

### Act IV · The wedge

The three troops are the battle's (`fc1`, `fc2`, `fc3`); five riders are full mounts (`R.createMount(horse, rider,
pose)` on `R.createRideHorse`), each riding one battle rider's own track sampled every .2 s (`R.ridePath(track(id),
{ groundAt, size: 1.42, horse, phase, tempo })`), full figures only in the shots that show them close (their copies
hidden there). Both reins in the left fist (`hands: 'left'`); the sword carried forward and up, each rider between two
carries of his own and moving with the stride (`carryOf`). Copy all of the wedge block: `RIDER_IDS`, `track`, `PATHS`,
`MOUNTS`, `HEROES`, `TROOP`, `XP`, `troopOf`, `blowIn`, `cutPoses`, `cutAt`, `riderCut`, `lineAct`, `BRACER`,
`lineFor`, `LINES`, `BOWLED`, `HSTART`, `ALOFT`, `ALOFT3`, `wedge()`, and the film file's `HPH`, `horseState`,
`hoofBurst`.

| Rider | Battle man | Horse | His part |
| --- | --- | --- | --- |
| Rider 0 | `fc1:2` (the point troop) | chestnut | the lead: the start, the gallop, the cut in the shock, the pull-up and the rear |
| Rider 1 | `fc3:5` (the right troop's back row) | creamy | the cut from the saddle |
| Rider 2 | `fc2:0` (the left troop's first) | gray | his horse bowls a man over |
| Rider 3 | `fc1:1`, `fc3:4`, `fc2:1` by the shot | brown | the trooper beside each of them |
| Rider 4 | `fc1:0` | white | the lead's row in the start and the gallop |

#### 24 · `horse` · 39.400-40.700 · F1182-1221 · the wedge pushes off

- **Model:** HORSE_RIDING S5 `start` (`t026867` standing; the croup sinks 6 frames; `t027600` the push-off) with S9's
  troop about the lead. Copy `HSTART`, `GO0`, `GO_OFF`, `cams.horse`.
- **Camera:** a front three-quarter, 40 degrees off the five's middle on the lead's right, 9.4 m out and 2.15 m up,
  going back .85 of the lead's way as they come: pos (16.5, 2.15, -9.4) to (11.0, 2.15, -9.4), look
  (23.7, 1.55, -3.1) to (18.2, 1.55, -3.1), fov 46. From here the barrel, the croup's sink and the hind legs' drive
  are seen. The riders face the low sun: lit faces.
- **In focus (5 mounts):** Rider 0 at (21.5, -4.8), Rider 3 at (21.7, -2.4), Rider 4 at (22.1, .3) in the front row;
  Rider 1 at (25.5, -3.6) and Rider 2 at (26.1, -6.2) behind.

  | Frames | What happens |
  | --- | --- |
  | f0-f4 | gathered and still: ears forward, a hoof stamps, a rider settles his reins |
  | f4-f10 | each croup sinks, the hinds come under (the gather) |
  | f10 | the lead pushes off (`GO0 = T.horse + .35`); Rider 1 1 frame after, Rider 3 2, Rider 2 3, Rider 4 4 |
  | f10-f39 | 12 strides' worth in 1.6 s to the gallop, real footfalls (the hinds, then the fores, then 3 frames in the air); pale dust and dark clods from every hoof |

  Each path: `R.ridePath([[T.horse - 1, x, z, { stop: true }], [go, x, z], [go + 1.6, x + 12 pY hx, ...],
  [go + 2.6, x + 26 pY hx, ...]], { groundAt: G, size: 1.42, horse, phase, tempo, yaw0 })`, on film time (this shot has
  no slow motion); dust by `R.dustEvents(path, { from: go - .3, to: T.above, amount: 1.2 })` into
  `A.createDustInstanced(scene, { color: 0xc9b48a, max: 420, life: .8, opacity: .5 })` and clods (`0x5e4a30`).
- **Faces:** Rider 0 (script): `resolve`; `shout` at f8 (the cry that starts them), his eyes on Chu. The others
  (tracks): `fury`, mouths opening on their own frames after his.
- **The band:** the rest of the three troops as copies, pushing off behind (the battle's own push-off .65 s into the
  shot); the foot's halted files far and soft on both sides.
- **Done when:** still, then the gather, then the spring, each rider on his own frame; a gallop, never a walk or a
  hop (never both legs of a pair together); every helmet and every hoof inside the frame on every frame; no two heads
  on one line of sight; the dust reads against the dark turf.

#### 25 · `above` · 40.700-41.700 · F1221-1251 · from above: into the gallop

- **Model:** CROWD_SHOTS S7 (`overTheMass`: above and behind the riders, gaining on them from the first frame).
  Copy `cams.above`, `SHOT_SMEAR.above`.
- **Camera:** `CS.overTheMass(t => ({ x, z, dir }) /* the middle of fc1 and fc3, the lead's heading */, { at: T.above,
  len: 1.0, back: [34, 28], up: [42, 40], side: [2, 0], ahead: [16, 22] })` under `CS.deepLens(c, c.look, 6)`;
  smeared (`smearOf(cam, { samples: 3, flow: .6 })`).
- **In view:** the whole wedge at 14.5 m/s sliding out under the lens; ahead of it, growing, Chu's thinned centre:
  the gaps and the dead the volleys left, boards coming up. Copies only; `fi1` and `fi2` are not drawn in this shot
  (`hideUnits`).
- **Done when:** the lens gains on the riders on every frame; nobody readable; Chu's centre is visibly thinner than
  its outer blocks.

#### 26 · `atlens` · 41.700-42.900 · F1251-1287 · at the gallop

- **Model:** HORSE_RIDING S9 `ahead4` (`t046567`-`t047367`: a low lens ahead of a troop, retreating, nobody in step).
  Copy `cams.atlens`.
- **Camera:** ahead of the point, .65 m up, a little off its line, closing on it 1 m a second (8.6 m to 7.6 m ahead),
  looking back at a rider's head height one horse's length behind the point: pos (3.0, .65, -3.8) to
  (-13.3, .65, -3.8), fov 46.
- **In focus (5 mounts):** Riders 3, 0 and 4 in the front row, Riders 1 and 2 behind, each horse at its own place in
  its stride (tempos differ by up to 9%), each sword at its own carry.
- **Faces:** `fury` and open mouths, each his own; Rider 0 (script) `shout`, held.
- **The band:** the troops behind as copies in their dust; the alliance's archers and foot far behind, soft.
- **Done when:** five mounts sharp, growing in the frame; a gallop's footfalls; dust behind every horse; no horse in
  step with its neighbour.

#### 27 · `into` · 42.900-44.100 · F1287-1323 · the shock (C7)

- **Model:** HORSE_RIDING S12 `line5` and `cut5` (`t062800`: the men who brace as the riders come; `t064900`: the cut
  down from the saddle; `t065333`: the footman down where he stood). Copy `CUT0`, `BRACER`, `LINES.into`, `cams.into`.
- **Camera:** on the side the horses come from, beyond the struck man from the lane (the side his killer's blade
  points to), 1.7 m up: `impactCam` over pos (-11.7, 1.7, -11.3) to (-12.2, 1.7, -11.3), look (-19.0, 2.35, -9.0), fov 48 (with `m` the
  struck man's mark, `f` the horse's heading at the contact and `s` the vector from the horse to him: `m - f d + 1.6 s`,
  `d` from 8.3 to 7.7, looking at `m + .1 f + .7 s`): it looks
  past the rider's shoulder at the faces of the men of Chu. The riders come out of the low sun (9 degrees off the
  view): the sky's `disc: .35, glowWide: .4` and a raised fill for this shot and the next.
- **In focus (5):**

  | Who | Where | What he does | Face |
  | --- | --- | --- | --- |
  | Bog 10 | (-18.1, -7.3), in the lead's lane | his board comes up 2 s before (anticipation 2, strike 5, hold 10), then he leans into it; **the lead's cut comes down on him** (the blade's last tenth 8 cm under the top of his head, 3-7 cm in him: `S.contact`); he goes down where he stands, backwards (`A.collapse`, kind `back`) | script: `fear` as they come; `pain` on the cut |
  | Bog 17 (was Bog 11) | 1.5 m beside him, where no horse comes within 1.15 m | braces, and stays on his feet as they come through: his trunk turns .3 off the horse's side and his head follows it (the beat "they come through") | track: `fury`, strain |
  | Bog 15, Bog 16 | (-18.1, -10.8), (-18.1, -12.6), the line of boards going on from the struck man | each his board up on his own beat; each turns after the horse that passes him; **6 and 10 frames after the cut each turns his head to the man cut down** (a startle of his own) | tracks: `fear`; `alarm` |
  | Rider 0 | through the frame at 13.5 m/s | his sword carried; wound up over the shoulder in 9 frames; down in 3; through behind in 5; back to the carry. He leans out of the saddle into it (`lean .2, twist .3, tilt -.5`) | script: `fury`, a `shout` on the cut |

- **The contact** is the battle's own blow (`blowIn(0, 'into', ['body'], 1)`), put on a frame of the film; a hit-stop
  of 2-3 frames on it, caught up in .12 s; the lens is kicked along the blade.
- **The band:** Chu's centre: the front ranks braced, the ranks behind turning and running at 5 m/s from a second
  before the shock (`REACT`), each man his own way; the rest of the wedge coming on in its dust.
- **Done when:** the blade is in him on the contact frame and he drops where he stands (never thrown); the cut is
  seen from the side the blade points to, not from behind the striker; the three who brace are three different men
  doing three different things and all three answer the cut; behind them men are running; five sharp.

#### 28 · `saddle` · 44.100-45.000 · F1323-1350 · a cut from the saddle (C7)

- **Model:** HORSE_RIDING S12 `cut5` (`t064900`, `t065333`). Copy `CUT1`, `LINES.saddle`, `cams.saddle`.
- **Camera:** as `into`, a little higher: `impactCam` over pos (-12.1, 1.75, -17.4) to (-12.5, 1.75, -17.4), look
  (-17.9, 2.6, -12.0), fov 48 (`m - f (d + .8) + 1.4 s`, `d` from 6.6 to 6.15, looking at `m + .1 f - .3 s`).
- **In focus (5):** Bog 5 at (-18.1, -13.0), who is cut down (as Bog 10, his own timing; `fear`, then `pain`);
  **Bog 18 and Bog 19** (were Bogs 9 and 11) in his line at about (-18.0, -14.8) and (-17.9, -16.5), each braced on
  his own beat and turning after the horses; Rider 1 (`fc3:5`), who cuts; Rider 3 (on `fc3:4`) through the line beside
  him.
- **Done when:** as `into`; and no man of this line was in the shot before.

#### 29 · `bowled` · 45.000-45.900 · F1350-1377 · another rides a man over

- **Model:** HORSE_RIDING S12 `bowl8` (`t065967` the man in the air, `t066633` in the dust). Copy `BOWLED`,
  `bowledAt`, `LINES.bowled`, `cams.bowled`.
- **Camera:** on the side the horse comes from, low: `impactCam` over pos (-14.3, 1.1, 8.6) to (-14.7, 1.1, 8.6), look
  (-21.2, 1.95, 4.9), fov 56 (4.2 m off the horse's lane on his side and 6.3 m back along it, closing .4 m).
- **In focus (5):** Bog 6 at (-20.6, 4.4), his axe carried low before him: Rider 2's horse takes him with its
  shoulder at the gallop and **throws** him 1.9 m (`S.knockdown(fig, { dist: 1.9, apex: .35, slide: .5, air: 10 })`: a
  horse throws a man; a blade never does); Bog 13 and Bog 14 in his line, off the way he is thrown, one stepping back;
  Rider 2; Rider 3 (on `fc2:1`) through beside him.
- **Faces:** Bog 6 (script): `alarm` 6 frames before (he sees the horse), `pain` on the blow. Bog 13 `fear`, Bog 14
  `alarm`, on different frames. The riders `fury`.
- **Done when:** the horse's shoulder, not a sword, takes him; he is in the air 10 frames, lands, slides and stays
  down; nobody of the line stands where he lands or between him and the lens; dust where he lands.

#### 30 · `through` · 45.900-47.100 · F1377-1413 · through; the riders pull up beyond

- **Model:** HORSE_RIDING S12 `held5` (`t067900` the sliding stop, `t068533` the rear with the sword aloft).
  Copy `THROUGH_STOP`, `STOP0`, `ALOFT`, `ALOFT3`, `cams.through`, `FOCUS.through`.
- **Camera:** low beyond Chu's centre, orbiting from 50 to 95 degrees round the lead's right as he pulls up, so his
  face is clear of the rearing head: pos (-47.5, 1.0, -11.2) to (-42.8, 1.0, -12.1), look (-42.3, 2.0, -3.9) to
  (-43.5, 2.5, -3.9), fov 45, roll -2.3 degrees.
- **In focus (2: the point of the wedge, alone beyond the line it broke):**
  - Rider 0: hauls in (the hinds sliding under him), stops at `STOP0 = B(T.through + .48)`; 2 frames later the horse
    rears (up 9 frames, held 20, down 7); as it goes up his sword arm goes up and out, straight, the blade in its line
    (`toward: [.45, .95, -.28]`), and his head turns to the lens. Face (script): `shout`, his eyes on the field
    behind him.
  - Rider 3 (on `fc1:1`): gallops on past, pulls up .9 s later and 3.6 m wider, and 6 frames after the lead's sword
    his own goes up. Track: `fury`.
- **The band:** Chu's routed centre running back past the lens on both sides, soft and quick (two copies kept near:
  `keepNear`), boards thrown down; beyond, the reeds.
- **Done when:** two riders apart in the frame from the first frame (the trooper never behind the lead's shoulder,
  never half out of the left edge); the lead's face is clear of his arm and of his horse's head through the rear;
  nobody stops dead; men of Chu run past: the centre is driven apart.

### Act V · Into the breach

Filmed as CAMERA_SHOTS 20 films two bodies of men meeting: one wide of the masses, then the grass with a few men each
in his own room, then one fight at a time. The masses are never filmed pressed front to front. Every close fight is
the sword-fight kit's; nobody swings at air; a blade in a body puts a man down where he stands; only a kick, a bash or
a horse throws one.

#### 31 · `pour` · 47.100-49.800 · F1413-1494 · the foot pours into the breach

- **Model:** CROWD_SHOTS S4 (`turningWide`). Copy `cams.pour`.
- **Camera:** `CS.turningWide({ at: T.pour, len: 2.7, centre: [-10, G0, 0], az: [62, 78], r: [74, 68], h: [27, 25],
  fov: 38, roll: [2, -2], drift: [-8, 0] })` under `CS.deepLens(c, (-14, G0 + 1, 0), 6)`: from the valley floor's
  east-south-east, 27 m up.
- **In view:** everyone doing one thing: the alliance's two blocks of foot running west into the gap the wedge made
  (from `footRun`, 5.8 m/s, ragged fronts), Chu's broken centre going back before them, Chu's outer blocks running
  back and aside. Copies only; the wedge's three troops, standing beyond the line after the charge, are not drawn
  (`hideUnits: ['fc1', 'fc2', 'fc3']`).
- **Done when:** the lens never rests; nobody can be picked out; nobody stands parked; the foot is running.

#### 32 · `runin` · 49.800-50.733 · F1494-1522 · at the knee, with the runners

- **Model:** CROWD_SHOTS S5 (the cut from the wide to the grass: a few front runners in open ground) with BODY_ACTING
  S4's runners. Copy `RUNNERS5`, `cams.runin`.
- **Camera:** `runLens('runin', 'fi1:1', { from: 9.0, to: 7.2, side: -1.2, h: .7, fov: 50, roll: .04 })`: ahead of
  them at the knee, backing with them: (-19.5, .7, 14.7) to (-23.3, .7, 14.5).
- **In focus (5), `fi1`'s front rank on its battle tracks:** Ally 1, Ally 2, Ally 0, Balin, Jin 0, as in `march`, now
  at full cry (mouths open, each on his own frame; boards up, swords low and back).
- **The cut:** 28 frames, **before any of them reaches a man of Chu.** Nobody swings in this shot.
- **The band:** the foot behind them, running, soft.
- **Done when:** five sharp at a run; no blade is swung; no man of Chu is within a sword's reach of them at the cut.

#### 33 · `grass` · 50.733-52.833 · F1522-1585 · on the grass: man meets man (C7)

- **Model:** the reference's cut to the grass (`outputs/references/fight-reference/frames30/`, 9:55.9-9:56.8: about
  ten men each in his own room, the masses a soft band); the two fights are SWORD_FIGHT S6 (a cut laid across a
  board), S7 (the kick that throws a man 2.6 m) and S10 (the cut that decides, in slow motion; down where he stands),
  the fall BODY_ACTING S17. Copy `bout`, `boutOf`, `script2`, `MEET`, `GM4`, `cams.grass`, `FOCUS.grass`,
  `FINISH.grass`, `runnerA`.
- **Camera:** at the knee, square to both fights from their south-east: `impactCam` over pos
  (-5.0 - .25k, .6, 13.3 - .2k), look (-11.4, 1.1, 8.1), fov 46 (the look point is the middle of the four men). The
  sun is 52 degrees off the view, outside the frame. Both pairs sharp (`FOCUS.grass.few`).
- **In focus (4, and a fifth who runs through):**

  | Pair | Who and where | Frames (battle = `B.grass` + n frames) | What happens |
  | --- | --- | --- | --- |
  | Near | Ally 0 (-12.3, 11.4) and Bog 8 (-10.7, 10.4), side-on to the lens | 14 | Bog 8's axe cut laid across Ally 0's board (`S.standCut(..., { on: 'board' })`, the edge leading, the board braced and giving) |
  | | | 36 (film 51.933) | **Ally 0's diagonal cut across Bog 8's body: the cut that decides.** From the frame after it, 11 frames at a quarter speed, 3 frames out. Bog 8 goes down where he stands, backwards (`S.goDown(..., { kind: 'back' })`: flat 13 frames after), his axe out of his hand (`A.dropPath`, 8 frames) |
  | Far | Jin 0 (-9.0, 4.8) and **Bog 20** (was Bog 9) (-11.1, 4.4) | 24 | Bog 20's diagonal cut met on Jin 0's haft (`on: 'blade'`) |
  | | | 46 (film about 52.6) | **Jin 0's front kick** (`A.kick`: the sole on his belly) throws him 2.6 m onto his back (`S.throwDown(..., { dist: 2.6, apex: .4, slide: .5 })`), turned .5 rad aside so he does not fall into the other pair's column of the picture |
  | Runs through | Ally 8 | all | runs west beyond the pairs (`runnerA`: 21 m in the shot, board carried), soft, then sharp |

  Between blows every fighter is on a living guard (`LIVE`): a feint, a shift of the feet, never two men face to face
  as statues.
- **Faces:** Ally 0 (script): `pain` under the blow on his board (f14), `fury` and a `shout` into his cut (f33-f38).
  Bog 8 (script): `fury`; `fear` as the cut comes (f34); `pain` from f36, slow in the slow motion. Jin 0 (track):
  `fury`. Bog 20 (track): `fury`; `surprise` at the kick; `pain` as he lands.
- **The band:** the two hosts' copies meeting in pairs across the frame's far half, soft: blows 18-35 frames apart,
  men down staying down; runners of the alliance crossing beyond.
- **Done when:** every swing lands on a board, a blade or a body; the man the blade reaches drops where he stands (no
  frame in the air) and lets go of his axe; only the kicked man flies; the kick throws him across the picture, not at
  the lens and not into the falling man; four sharp, each pair in its own room; 11 frames of slow motion on the cut.

#### 34 · `runners` · 52.833-54.333 · F1585-1630 · on, to one fight

- **Model:** CROWD_SHOTS S6 and the reference at 9:57.0-9:57.97 (the lens goes with the runners and closes; a runner
  crosses the lens and hides the cut). Copy `runnerA`, `runnerB`, `runnerC`, `wiper`, `lensRun`, `cams.runners`.
- **Camera:** ahead of Ally 8 at his face, travelling west with him and closing: pos (-14.2, 1.1, 4.6) to
  (-22.2, 1.1, 4.2), look at his head (1.62 m), fov 44.
- **In focus (3, each in his own room):** Ally 8 (the nearest, 3.2 m), Ally 2 (2.5 m behind him and 1 m nearer the
  lens), Jin 1 (1.2 m beyond him). On the last 5 frames **Ally 9 crosses the lens** 1.5 m before it, from outside the
  frame: the cut to the duel is behind him.
- **Faces:** `fury`, `shout`, `resolve`: three men, three faces, mouths on different frames.
- **The band:** the melee, soft, behind them.
- **Done when:** three sharp runners (not one man alone after the pairs of `grass`); the man who crosses the lens
  comes from outside the frame and fills it for 3-5 frames; nobody slides.

#### 35-42 · the duel · 54.333-58.833 · F1630-1765 · cut and parry, a bind, a duck, the cut that decides

**The duel is the sword-fight test's own**, played by that test's own moves and filmed by its own lenses, put on this
field (`reedfordBattleDuels.js`, a verbatim copy of `magicVfxDuels.js`):

```js
const PD = createDuel({ id: 'duel', q: allies[7], r: bogs[7], at: [-21.40, 2.50], th: -30 * PI / 180, acts: ['duel', 'down'],
  from: BT(T.duel) - .3,
  segs: [{ from: -1e9, act: 'duel', off: BT(T.duel) - SW.clashA },
         { from: T.duel2 - 1e-4, act: 'down', off: BT(T.duel2) - SW.duck5, shift: [-1.60, -1.01] }] }, { GY: G0, pose, film: filmAt });
// each shot's lens: (t, k) => PD.cam('clashA')(t, k, BT(t))
```

- Ally 7 is the test's "balin" (the sword in his right hand; his board out of sight); Bog 7 its "raider" (the sword in
  his **left** hand, no board, his hood trimmed), so both blades are on the lens's side.
- The pair stands at (-21.4, 2.5), turned -30 degrees so the sun falls on them as the test's does; look `DUEL_LIGHT`
  on all eight shots; `FOCUS`: f/.12, `few` the pair, `figs` the pair and the board fight's pair, who fight the test's
  act II (its bind and its thrust) soft, 8 m behind.
- No hit-stop on steel. The blades' smears are the kit's (`S.createSweep`, three of them; copy `SWEEPS`,
  `sweepSamples`).

| # | id | Frames | The test's shot (its scene time) | What happens | Lens (from the study; the test's own) |
| --- | --- | --- | --- | --- | --- |
| 35 | `duel` | 17 | `clashA` (6.27-6.83) | his diagonal cut on Ally 7's upright blade; the run begins: three cuts on three parries, 7 frames apart (frames 12, 19, 26 of the run) | at the knee from the south: (-22.9, .58, 7.4) to (-23.7, .58, 6.7), look (-21.9, 1.18, 2.2), fov 38 |
| 36 | `duel1` | 15 | `clashB` (6.83-7.33) | Ally 7's level cut on his low blade; his backhand on a hanging blade | (-25.2, .62, 5.3), look (-22.2, 1.22, 2.0), fov 37.5 |
| 37 | `duel5` | 12 | `apart` (7.33-7.73) | they break apart a pace, guards alive | (-25.0, .5, 7.5), look (-22.4, 1.1, 1.9), fov 40 |
| 38 | `duel6` | 19 | `bind` (7.73-8.37) | his overhead on the blade Ally 7 holds over his head: a bind of 9 frames, Ally 7's knees giving | from the grass: (-24.5, .32, 5.6), look (-22.8, 1.3, 1.7), fov 36-38 |
| 39 | `duel7` | 15 | `off` (8.37-8.87) | thrown off; his rising cut, stepped back from (`A.dodge`, kind `step`) | (-26.4, .56, 5.6), look (-22.9, 1.15, 1.5), fov 40 |
| 40 | `duel2` | 19 | `duck5` (21.53-22.17) | his cut at the head, 18 frames in; Ally 7 ducks under it, and the duck is his wind-up | (-26.2, .5, 5.0), look (-23.1, 1.1, 1.3), fov 40 |
| 41 | `duel3` | 8 | `cut5` (22.17-22.43) | **the cut across his chest**, 7 frames in (film 57.800): the middle of the blade, edge first, going on through | past Ally 7's sword shoulder at Bog 7's face: (-24.4, .65, 5.7), look (-23.0, 1.1, 1.3), fov 38 |
| 42 | `duel4` | 30 | `slow5` (22.43 on) | 15 frames at a fifth from the frame after the cut, 3 frames out: he goes down where he stands, to the ground inside the slow motion; his sword leaves his left hand and lands | (-24.9, .5, 6.1) to (-23.3, .5, 7.7), look (-22.8, .9, 1.5), fov 40 |

- **Faces (script; the test's own feelings for its two men, on the battle's clock as `BOARD_FACES` does for Balin):**
  Ally 7: `resolve` in his guard; `fury` into each of his cuts; a `shout` on the cut that decides. Bog 7: `fury`;
  `surprise` on the frame his cut at the head meets nothing; `pain` from the cut, slowly, to the ground.
- **Done when, for each of the eight:** the shot beside its own shot of the sword-fight test shows the same blow, the
  same contact and the same framing; every cut meets a blade or is stepped back from or ducked, on screen; both men
  are sharp and both faces are lit; another pair fights soft behind; the fall is inside the slow motion and ends on
  the ground; a sword lies where it fell in every later shot of this place.

#### 43-47 · the board fight · 58.833-61.967 · F1765-1859 · blows on his board, a sweep, a bash, a kick

**The sword-fight test's act III,** the same way:

```js
const PB = createDuel({ id: 'board', q: balin, r: bogs[1], at: [-22.5, -5.5], th: -45 * PI / 180, acts: ['duel', 'shield'],
  from: BT(T.board) - .5, segs: [{ from: -1e9, off: BT(T.board) - SW.block }] }, { GY: G0, pose, film: filmAt });
const PX = createDuel({ id: 'behind', q: allies[2], r: bogs[12], at: [-23.74, -11.44], th: -50 * PI / 180, acts: ['duel'],
  from: Infinity, segs: [{ from: -1e9, act: 'duel', off: BT(T.board) - 5.3 }] }, { GY: G0, pose });   // the pair behind, soft
```

Balin's board is shown in these shots only. `FOCUS`: f/.12 (f/1.1 in `board3`: the blade and the board both sharp
from above), `few` Balin and Bog 1, `figs` those two with Ally 2 and Bog 12.

| # | id | Frames | The test's shot (its scene time) | What happens | Balin's face (script: `BOARD_FACES`) |
| --- | --- | --- | --- | --- | --- |
| 43 | `board` | 24 | `block` (11.20-12.00) | his cut laid across Balin's board, 14 frames in: the middle of the blade across its face, the board giving, the blade rebounding | `resolve`; `pain` on the blow |
| 44 | `board2` | 16 | `lean` (12.00-12.53) | Balin's level cut at his neck: he leans back out of it (`A.dodge`, kind `lean`) | a `shout` into the cut |
| 45 | `board3` | 16 | `sweep` (12.53-13.07) | his sweep at Balin's legs, caught on the board dropped to it; seen from 3 m above, looking 62 degrees down | `fury` |
| 46 | `board4` | 14 | `bash` (13.07-13.53) | the bash: the board on a straight arm drives him back 1 m (`S.standFor(..., { with: 'board' })`) | a `shout` into it |
| 47 | `board5` | 24 | `kick` (13.53-14.33) | the kick: the sole on his belly throws him 2.6 m onto his back (`A.kick`, `S.throwDown`); dust where he lands | `resolve` half a second after |

- Bog 1 (track): `fury`; `surprise` on the bash; `pain` on the kick and on the ground.
- **Done when:** as the duel; and: no thrust at the board; the blade that meets the board lies across it; the man is
  moved only by the bash and the kick; the kicked man lands, slides and stays down.

#### 48 · `split` · 61.967-64.667 · F1859-1940 · from above: Chu split in two (C8)

- **Model:** CROWD_SHOTS S4 (`turningWide`) over a rout as S7's (`fleeing`: every man his own heading, speed and
  weave; a share with nothing in their hands, a share looking back). Copy `cams.split`.
- **Camera:** `CS.turningWide({ at: T.split, len: 2.7, centre: [-30, G0, 0], az: [97, 83], r: [60, 55], h: [27, 24],
  fov: 40, roll: [-2, 2], drift: [-8, 0] })` under `CS.deepLens(c, (-34, G0 + 1, 0), 6)`: from behind the alliance's
  foot, down the gap it has made.
- **In view:** the alliance's foot coming on west through the gap; **Chu in two halves, north and south of it, each
  breaking back toward the river**: no rank, no block, every man running his own way west-north-west or
  west-south-west at 4.8-6.2 m/s, some looking back, some with empty hands; the dead of the battle lying where they
  fell; the river and the reeds ahead of the runners. The wedge's parked troops are not drawn.
- **How (NEW):** from `T.split - .4` to the film's end, Chu's living men are drawn from the crowd-shots skill's rout
  instead of the engine's standing blocks: for each of Chu's six units,
  `CS.fleeing({ ...unit, facing: way, slots: <its living men's slots> }, t, { from: T.split - .4, at: <the front of
  its living men at B(T.split)>, fan: .45, own: .25, speed: [4.8, 6.2], weave: .5, drops: .3, looks: .3, y: G0 })`.
  `fleeing` runs a unit the way its `facing` points: `way` is `[-.9, .43]` for the southern half (`ei1`, `ei2`,
  `ei2r`: west-south-west) and `[-.9, -.43]` for the northern (`ei3`, `ei3r`, `ei4`). Each man keeps his key (so his
  template); the dead are still the engine's. Read how `crowdShotsFilm.js` calls it in its act C first. The
  hand-over is on the cut from `board5`, never in view. If the engine can do it instead (a second leg after `T(1)`
  for the outer blocks, a later `rout` for the centre), that is as good: the picture decides.
- **Done when:** the lens never rests; Chu reads as two bodies of men running away from a gap, toward the water; not
  one tidy rectangle or straight rank is left; nobody of Chu stands; nobody readable.

#### 49 · `last` · 64.667-66.867 · F1940-2006 · Balin looks across the field (C9)

- **Model:** SWORD_FIGHT S10 `over` (the victor over the man he put down) ending as BODY_ACTING S17 ends (the sword
  lowered: an ending is a move, not a stop); the cut from the wide lands on a face (CROWD_SHOTS S2).
- **Who and where:** the board fight held where it ended (`PB.pose(b, t, { hold: SW.up3 + .7 })`): Bog 1 on his back at
  about (-18.5, -1.9), Balin standing over him at (-21.9, -4.8). The duel's fallen man lies 7 m south.
- **Camera (changed: 1.2 m further back, so the fallen man is whole in the frame):** from beyond the body, low,
  pushing in: with `u` the unit vector from Balin to the body and `p` its perpendicular, pos
  `V + (3.4 - .25k) u - 1.1 p` at .9 m, look (Balin, 1.45 m), fov 36, roll 2.9 degrees; `twoSharp(cam, balin,
  allies[7])`. The sun is 65 degrees off the view, outside the frame, kicking the near cheek.
- **In focus (2):**

  | Who | Frames | What he does | Face (script) |
  | --- | --- | --- | --- |
  | Balin | f0-f20 | breathing hard, his weight shifting (`A.idle(77, { base: blendPose(ready, restStand, .55), kinds: ['shiftFoot', 'glance', 'chinUp'], period: 1.0, energy: 1 })`), his eyes down on the man, his sword low and off his face | `resolve`, `snap` at the cut, a look down at the man |
  | | f21-f30 | his eyes, then 4-5 frames later his head, come up to the field in the west: Chu's halves running for the river | a look to (-45, 1.8, 0) |
  | | f36-f50 | his sword comes down to a hanging arm (`A.carryArm(balin, pose, 'low')`), his shoulders drop: a long breath out | `calm` at f40, its amount .8: the brows ease, one corner of the mouth up |
  | | f50-f66 | stands, alive, looking across the field | held, with a blink |
  | Ally 7 | f0-f24 | runs up from the duel's place (5.5 m/s, `runner`), and stops at Balin's right shoulder, 1.8 m from him and nearer the lens, going over to his own stand as his speed falls | `fury` easing |
  | | f24-f66 | his sword low; he looks at the man on the ground, then at f34 where Balin looks; his chest heaving | `resolve` at f30 |

- **In view besides:** the fallen man, whole, in the foreground; behind the two, soft and moving, the alliance's foot
  running on west; far beyond, Chu's men running for the reeds, small.
- **Done when:** the fallen man is inside the frame; neither figure is still for 8 frames; Balin's look up reads (eyes
  first, the head after); his face changes once, from the set face of the fight to an easier one, as the sword comes
  down; the last frame is two men who have won a battle, not a pose.

---

## 5. Pseudo-code

### 5.1 The cut list (the story file)

```js
// [id, frames, scene (its director), act]; names as section 3's beats. A2 = archerShotTimes({ at: 0, ...SHOT2 }).shots
const SHOTS = [
  ['open', 81, 'strike', 'I'], ['shamans', 36, 'strike', 'I'], ['arc', 45, 'strike', 'I'], ['glowhit', 45, 'strike', 'I'],
  ['staff', 44, 'attack', 'I'], ['strike', 72, 'attack', 'I'], ['throw', 24, 'attack', 'I'], ['follow', 30, 'attack', 'I'],
  ['face', 62, 'attack', 'I'], ['landing', 68, 'attack', 'I'],
  ['behind', 60, 'archers', 'II'],                                   // C3: was 45
  ['galen', 42, 'archers', 'II'], ['loose', 33, 'archers', 'II'],
  ['draw', A2[0].frames /* 37 */, 'archers', 'II'],
  ['slow', 61, 'archers', 'II'], ['up', A2[1].frames - 61 /* 36 */, 'archers', 'II'],   // C5: one shot of 97 before
  ['hit2', A2[2].frames /* 30 */, 'archers', 'II'],
  ['sky', 24, 'archers', 'II'], ['land', 45, 'archers', 'II'], ['volleys', 54, 'archers', 'II'], ['thin', 81, 'archers', 'II'],
  ['march', 97, 'foot', 'III'], ['files', 75, 'foot', 'III'],
  ['horse', 39, 'wedge', 'IV'], ['above', 30, 'wedge', 'IV'], ['atlens', 36, 'wedge', 'IV'], ['into', 36, 'wedge', 'IV'],
  ['saddle', 27, 'wedge', 'IV'], ['bowled', 27, 'wedge', 'IV'], ['through', 36, 'wedge', 'IV'],
  ['pour', 81, 'breach', 'V'], ['runin', 28, 'breach', 'V'], ['grass', 63, 'breach', 'V'], ['runners', 45, 'breach', 'V'],
  ['duel', 17, 'breach', 'V'], ['duel1', 15, 'breach', 'V'], ['duel5', 12, 'breach', 'V'], ['duel6', 19, 'breach', 'V'],
  ['duel7', 15, 'breach', 'V'], ['duel2', 19, 'breach', 'V'], ['duel3', 8, 'breach', 'V'], ['duel4', 30, 'breach', 'V'],
  ['board', 24, 'breach', 'V'], ['board2', 16, 'breach', 'V'], ['board3', 16, 'breach', 'V'], ['board4', 14, 'breach', 'V'],
  ['board5', 24, 'breach', 'V'], ['split', 81, 'breach', 'V'], ['last', 66, 'breach', 'V'],
];
export const CUT = sequence(0, SHOTS.map(([id, frames, scene, act]) => ({ id, frames, scene, act, name: NAMES[id] })), { fps: 30 });
// unchanged: TM2, base, FINISH = { grass: T.grass + 36 * F, duel: T.duel3 + 7 * F }, SLOW, attackClock, battle, filmAt, B, LAG
export const ACT_II_SHIFT = B.galen - 13.0;                          // C3: was B.behind - 11.5
```

`node outputs/skill-tests/magic-vfx/annotated/newcut.mjs` prints what the story file must give: every shot's film and
battle times, `LAG 6.005`, `B.galen 16.670`, and the key times of 2.5. Print the same from your story file and compare
before building anything on it.

### 5.2 The focus table (the moves file's `FOCUS`): the rows that change

```js
behind: { few: [ally5, ally6, archer2, archer3, archer7], figs: [ally5, ally6, archer2, archer3, archer7, ally4] },   // C3 (was one face)
glowhit: { few: [ally3, ally4, ally5, ally6, archer3] },                                                              // as now
slow: { f: .3, few: SLOW5, figs: SLOW5, point: t => SEQ2.flight.at(SEQ2.clock(t)).pos },                              // as now
up: { open: true, f: 8, focus: b => SEQ2.flight.at(SEQ2.clock(filmAt(b))).pos, figs: [] },                           // C5 (new): nobody drawn but arrows
into: { few: [bog10, bog17, bog15, bog16, rider0] },                                                                  // C7: bog17 for bog11
saddle: { few: [bog5, bog18, bog19, rider1, rider3] },                                                                // C7
grass: { few: [ally0, bog8, jin0, bog20] },                                                                           // C7
last: { few: [balin, ally7], figs: [balin, ally7, bog1, bog7] },                                                      // C9 (was Balin alone)
// SUBJECT: the same names; `up: []`. CLOSE (side: 'face'): add nothing. FAR_SHOTS: open, thin, above, pour, split.
```

### 5.3 The faces' script (film time; `F = 1 / 30`)

```js
const CHU_LINE = v(-20, G0 + 1.8, 4), SKY_W = v(-25, G0 + 30, 0), FIRE = v(8.1, G0 + 1.2, 19.2);
// a beat's emotion may be a pose of its own (FACIAL_ACTING.md section 3): the strain of a full draw
const STRAIN = { lidU: .45, lidL: .35, browY: -.6, browTilt: 18, mouthOpen: .3, mouthW: 2.2, smile: -.5, teeth: 1, headPitch: -.04 };
const script = faceScript({
  cast: { galen, tusker, balin, ally0, ally5, ally6, ally7, archer1, archer2, archer3, archer5, rider0,
          bog3, bog6, bog7, bog8, bog9, bog10, bog11, ...ATK.faceCast },
  lines: story.lines, duration: story.duration, cuts: MV.cuts,
  opening: { galen: 'resolve', tusker: 'resolve', balin: 'resolve' },
  beats: [
    ...ATK.faceBeats.map(q => q.emotion === 'shout' ? { ...q, emotion: 'alarm' } : q),          // the attack act's own
    // 11 behind (T.behind = 16.900)
    { t: T.behind, who: 'ally5', emotion: 'resolve', snap: true },  { t: T.behind + 14 * F, who: 'ally5', emotion: 'alarm', look: SKY_W },
    { t: T.behind + 29 * F, who: 'ally5', emotion: 'fear', look: ally6 }, { t: T.behind + 44 * F, who: 'ally5', emotion: 'resolve', look: CHU_LINE },
    { t: T.behind, who: 'ally6', emotion: 'notice', look: FIRE, snap: true }, { t: T.behind + 20 * F, who: 'ally6', emotion: 'alarm', look: SKY_W },
    { t: T.behind + 26 * F, who: 'ally6', emotion: 'pain', blink: false },
    { t: T.behind, who: 'archer2', emotion: 'resolve', snap: true },
    { t: T.behind + 31 * F, who: 'archer3', emotion: 'surprise', look: ally6 }, { t: T.behind + 38 * F, who: 'archer3', emotion: 'fear' },
    { t: T.behind + 50 * F, who: 'archer3', emotion: 'fury', look: CHU_LINE },
    // 12 galen: his two lines carry `shout`; between them `resolve`
    { t: T.galen, who: 'galen', emotion: 'resolve', look: ally6, snap: true }, { t: T.galen + 6 * F, who: 'galen', emotion: 'resolve', look: CHU_LINE },
    // 14-15 draw, slow
    { t: T.draw, who: 'archer5', emotion: 'resolve', snap: true }, { t: T.draw + 4 * F, who: 'archer5', emotion: STRAIN },   // STRAIN: a pose of its own (brows down, lids narrowed, teeth)
    { t: TM2.release - 2 * F, who: 'archer5', emotion: 'shout', amount: .5, blink: false }, { t: T.slow, who: 'archer5', emotion: STRAIN, tempo: 3.5, blink: false, snap: true },
    // 17 hit2, 19 land
    { t: T.hit2, who: 'bog3', emotion: 'surprise', look: v(-8, G0 + 9, 6.6), snap: true }, { t: TM2.hit, who: 'bog3', emotion: 'pain', blink: false },
    { t: T.hit2 + 5 * F, who: 'bog9', emotion: 'alarm', look: bog3 }, { t: T.hit2 + 18 * F, who: 'bog9', emotion: 'fear' },
    { t: T.hit2 + 7 * F, who: 'bog11', emotion: 'surprise', look: bog3 }, { t: T.land + 30 * F, who: 'bog11', emotion: 'fury', look: v(10, G0 + 1.5, 8) },
    // 23 files
    { t: T.files, who: 'tusker', emotion: 'resolve', look: CHU_LINE, snap: true }, { t: T.files + 40 * F, who: 'tusker', emotion: 'notice', look: v(22, G0 + 2, -3) },
    { t: T.files + 58 * F, who: 'tusker', emotion: 'fury', look: CHU_LINE },
    // 22 march, 43-47 board (BOARD_FACES), 49 last
    { t: T.march, who: 'balin', emotion: 'resolve', snap: true }, { t: T.march + 40 * F, who: 'balin', emotion: 'shout' }, { t: T.march + 52 * F, who: 'balin', emotion: 'resolve' },
    ...boardFaces,
    { t: T.last, who: 'balin', emotion: 'resolve', look: bog1, snap: true }, { t: T.last + 21 * F, who: 'balin', emotion: 'resolve', look: v(-45, G0 + 1.8, 0) },
    { t: T.last + 40 * F, who: 'balin', emotion: 'calm', amount: .8 },
    { t: T.last, who: 'ally7', emotion: 'fury', snap: true }, { t: T.last + 30 * F, who: 'ally7', emotion: 'resolve', look: v(-45, G0 + 1.8, 0) },
    // 24-30 the lead rider; 27, 29 the men struck; 33 the grass; 35-42 the duel: at filmAt(the blow's battle time)
    { t: T.horse, who: 'rider0', emotion: 'resolve', look: CHU_LINE, snap: true }, { t: T.horse + 8 * F, who: 'rider0', emotion: 'shout' },
    { t: T.into, who: 'bog10', emotion: 'fear', snap: true }, { t: filmAt(CUT0.hit), who: 'bog10', emotion: 'pain', blink: false },
    { t: filmAt(BOWLED.at) - 6 * F, who: 'bog6', emotion: 'alarm' }, { t: filmAt(BOWLED.at), who: 'bog6', emotion: 'pain', blink: false },
    { t: T.grass + 14 * F, who: 'ally0', emotion: 'pain' }, { t: T.grass + 30 * F, who: 'ally0', emotion: 'fury' }, { t: T.grass + 33 * F, who: 'ally0', emotion: 'shout', blink: false },
    { t: T.grass, who: 'bog8', emotion: 'fury', snap: true }, { t: T.grass + 33 * F, who: 'bog8', emotion: 'fear' }, { t: FINISH.grass, who: 'bog8', emotion: 'pain', tempo: 3, blink: false },
    { t: T.duel, who: 'ally7', emotion: 'resolve', snap: true }, { t: FINISH.duel - 4 * F, who: 'ally7', emotion: 'shout', blink: false },
    { t: T.duel, who: 'bog7', emotion: 'fury', snap: true }, { t: T.duel2 + 18 * F, who: 'bog7', emotion: 'surprise' }, { t: FINISH.duel, who: 'bog7', emotion: 'pain', tempo: 3, blink: false },
  ],
});
// every other full figure: its track, as now: D.expressions(name, keys, .1) (setExpr, glowFaces, struckFaces, the startle merge)
```

A figure in the script must not also carry a track that fights it: give a scripted figure no `setExpr` keys.

### 5.4 The second glowing volley (C3), in the moves file

```js
// where and when (battle time): the ground before Ally 5, his board, Ally 6's chest
const V2G = [{ sh: 3, at: SB.behind + 24 * F, to: 'ground' }, { sh: 1, at: SB.behind + 25 * F, to: 'board' }, { sh: 4, at: SB.behind + 26 * F, to: 'chest' }];
// each a second shot on that shaman's own archer (he looses again 9 s after his first; nobody sees it):
k.archer.shots([first, realShot({ release: AR.releaseAt(q.at - GLOW_T), time: GLOW_T, beats: { take: true, set: 24, hold: 16 }, bodyAt, name,
  target: q.to === 'ground' ? [GT[2].x - 1.2, G0, GT[2].z + .3] : q.to === 'board' ? s => (glowManAt(2, s), shieldPoint(ally5, [.1, .2])) : s => (glowManAt(3, s), ally6.chest.localToWorld(v(SEAT_X, .1, -.2))),
  stick: q.to === 'chest' ? { ...AR.bodyBox(ally6, 'chest', { armour: .03 }), ...CHEST_FRONT, poseAt: s => glowManAt(3, s), sink: .1 }
       : q.to === 'board' ? { part: ally5.props.shield, poseAt: s => glowManAt(2, s), box: boardOf(ally5), sink: .035 } : null,
  onSolved: sh => { /* board: glowHits[2].push(...); chest: glowHits[3].push({ t: sh.flight.hit, dir: [1, 0], w: 1.4 }); glowDown = A.collapse(ally6, { at: sh.flight.hit + F, kind: 'knees', ... }); impacts.push(...) */ } },
  [k.mark.x, DECK + 1.4, k.mark.z], q.to === 'chest' ? REAL_GLOW_BODY : REAL_GLOW)]);
// `sw` (the change-over from the leaving arc to the arriving one) for these: T.behind, on film time, as `sw: ST.arc` is for the first volley
// shieldAct[2] and [3] get the beats of shot 11; glowManAt(j, b) is called for all four in `behind`, `galen`, `loose`, `volleys`, `march`, `files`
// glowFx: add the three shots (their eyes and stars are off screen; their trains and sparks are in `behind`)
// startle: MV.startleEvents gets the hit on Ally 6 (side 'ally', r 6), so the copies behind answer it too
```

### 5.5 The witch (C1), in the film file

```js
const witch = RC.chuWitch(); witch.props.staff = RC.chuStaff(witch.handR);
const witchF = RC.chuWitch(); witchF.name = 'witchThrow'; witchF.props.ember = emberCube(witchF.handR);     // the film file's ember block
const planted = new T.Group(); planted.position.set(-10.2, G0 + .42, 7.5); planted.rotation.z = .09; planted.visible = false; scene.add(planted);
RC.chuStaff(planted);
// attack: { witch, thrower: witchF, archers: boltArchers, shields: fireShields }; plan EFFECTS.witch = EFFECTS.thrower = { x: -9.5, z: 8.0 }
// each frame: planted.visible = SHOT_OF(t).id === 'throw';
// people: [..., witch, witchF, ...]; neither has a stand-in copy; both are hidden outside the attack act
```

### 5.6 What each copy of the band does (the film file's `stateOf`), by time

| When (battle) | Who | What |
| --- | --- | --- |
| always | everyone standing | his own weight, arm, head and breath (`AB.copyPose`); nobody still for a second |
| from 3.73 (they see the glow) | `fs1`, `fs3` shield men | boards up (`guard 1`), over their heads while the glowing volley falls |
| 9.26; 12.08 | men within 6 m of the bolt or the fire, beyond its reach | a flinch: board or arm up, a lean away over 5 frames, held half a second, by distance |
| every release of the engine's volleys | each archer copy | raises and draws over .9 s, holds, looses (`drawOf`) |
| `BAR0 + 1` to `BAR1 + 2` | Chu's centre | boards up (`guard .8`) |
| any attack near him | every copy within its radius | an answer of his own in face and body (`BATTLE.startle`: fear, shock, anger or a grim face; a dodge, a board up, a flinch, a step back, a look) |
| the foot's runs | `fi1`, `fi2` | run at 5.8 m/s, boards carried up (`guard .3`), never level |
| from `shock - 2` | Chu's centre | front ranks brace, rear ranks turn and run (`REACT`); from `shock + .25` the rout |
| from `T(.68)` | `ei1`, `ei4` | run back and aside; braced, boards up, facing the breach |
| from `T(.72)` | the foot and Chu's remnant | fight in pairs at a sword's reach; a man down stays down |
| from `T.split - .4` (film) | all of Chu's living | the rout of C8 |

---

## 6. The side-by-side sheets (every close shot)

`node film/scripts/parity-sheets.mjs <pairs.json> --out=<dir> --title="Reedford, annotated build"`: the film's frames
on top, the model scene's below at the same moment of the action. Model frames are
`outputs/references/skill-tests/<SKILL>/frames30/t<ms>.jpg`. The moments to pair:

| Shots | Our moments | Model frames |
| --- | --- | --- |
| `shamans`, `galen`, `loose`, `volleys` | the draw; the order; the first and the last release | ARCHERY `t011900`, `t013100`, `t013700`, `t014000`, `t014333` |
| `arc`, `up`, `sky` | the first, the middle and the last frame | ARCHERY `t014933`, `t015533` |
| `glowhit`, `behind`, `land` | each arrival; the boards up; the peek; the men down | ARCHERY `t016133`, `t017367`, `t017967`, `t018567` |
| `behind` (the five) | f0, f26, f45 | BODY_ACTING `t003000`, `t004900` |
| `staff`, `strike`, `throw`, `follow`, `face`, `landing` | the twirl, the burst; the stroke, the hold; the release; the last 8 frames; the face; the landing | CAMERA_SHOTS `t042300`-`t052267`, the same beats |
| `draw`, `slow`, `hit2` | the anchor, the release; the slow motion's start, middle and cut; the arrival and 6, 14 frames after | ARCHERY `t006933`, `t007267`; `t007800`, `t008500`, `t009133`; `t010267`, `t010467`, `t010900` |
| `march`, `runin` | three frames a third apart | BODY_ACTING `t011800`-`t012900` |
| `files` | the halt; the look back | CROWD_SHOTS `t026833`-`t029200` |
| `horse` | still; the gather; the push-off | HORSE_RIDING `t026867`, `t027600` |
| `atlens` | first, middle, last | HORSE_RIDING `t046567`, `t047367` |
| `into`, `saddle` | the men braced; the contact; 13 frames after | HORSE_RIDING `t062800`, `t064900`, `t065333` |
| `bowled` | the blow; in the air; in the dust | HORSE_RIDING `t065967`, `t066633` |
| `through` | the stop; the rear | HORSE_RIDING `t067900`, `t068533` |
| `grass` | the cut on the board; the cut that decides; the kick; the men down | SWORD_FIGHT `t011200`-`t012000`, `t022167`-`t023500`, `t013533`-`t014333` |
| `runners` | first frame; the wipe | CROWD_SHOTS `t014767`-`t015933` |
| `duel` ... `duel4` | each shot's contact frame | SWORD_FIGHT `t006267`-`t008833` (the bind: `t008267`), `t021533`-`t026600` |
| `board` ... `board5` | each shot's contact frame | SWORD_FIGHT `t011200`-`t014333` |
| `last` | f0, f30, f60 | SWORD_FIGHT `t025500`-`t026600` |

For each sheet the delivery says: at its model's level, or what is short.

---

## 7. Build order

1. **Read** this plan; `film/README.md`'s general guidelines (the film sections of `AGENTS.md` until 2026-12-04); `film/guides/CAMERA_SHOTS.md` sections 17, 19, 20, 20b, 21;
   `film/guides/SKILL_BUILDER_CRITIC.md` section 6.4; "Known limits" at the top of `ARCHERY.md`, `SWORD_FIGHT.md`,
   `HORSE_RIDING.md`, `BODY_ACTING.md`, `FACIAL_ACTING.md`, `CINEMATIC_LOOK.md`, `MAGIC_VFX.md`; `THEATER_MODE.md`
   "Keeping the frame rate"; the model scenes of section 3 in `film/references/skill-tests/<SKILL>/NOTES.md`, and
   the user's four screenshots (`round-10/user/`, `round-16/user/`).
2. **Copy** the five files, the page and the study (1.1). Run the study unchanged
   (`node film/guides/tests/MAGIC_VFX/study-reedford-battle.mjs`): it must print the current film's shots with no
   error. This proves the copy before any change.
3. **The story file:** the cut list (5.1), the clock rule, the lines, the labels. Compare its printed times with
   `newcut.mjs`.
4. **The plan file:** 2.5's changes. Draw the map from above (`plan-map.mjs` on the new plan) and look at it.
5. **The moves file, one change at a time, in this order:** C2, C3 (5.4), C1 (the places), C5 (`up`), C6, C7, C9,
   C8. After each, draw the touched shots as strips on the box figures
   (`node film/scripts/acting-strip.mjs film/guides/tests/MAGIC_VFX/study-reedford-battle.mjs <id,id,...> --out=<dir>`)
   and look at them. For each **NEW** lens (`behind`, `up`, `last`): probe on the box figures that no two of the few
   are within 1.2 head-widths of each other in the picture on any frame, that no face is behind a hand, a board, a bow
   or another head, and that nothing is cut by the frame.
6. **The film file:** the cast (5.5; 21 bog-warriors), every acting face, the script (5.3) and the tracks, the look
   table (2.3, with `up`), the sound (2.12), `compactCast` last.
7. **The first bundle**, detached, with a log:
   `node film/scripts/heavy.mjs node film/scripts/build-theater.mjs skilltest-reedford-battle.html --quality=cinema --sound=mix --out=film/guides/tests/MAGIC_VFX/skilltest-reedford-battle-theater`
   then the frames and the sheets:
   `node film/scripts/heavy.mjs node film/scripts/theater-samples.mjs film/guides/tests/MAGIC_VFX/skilltest-reedford-battle-theater outputs/skill-tests/magic-vfx/annotated-build/frames --name=REEDFORD-annotated --quality=cinema`,
   `node film/scripts/heavy.mjs node film/scripts/shot-sheets.mjs outputs/skill-tests/magic-vfx/annotated-build/frames "--title=Reedford, annotated build"`,
   and the parity sheets (6). Later builds of this bundle add `--in-place`. The current film's bundle is in another
   folder: never build onto it.
8. **Look** at every shot's sheet, every parity sheet, and each of the few of every close shot on a full-size frame,
   against that shot's **Done when** and against section 8. Fix what fails; rebuild in place (this bundle only).
9. **Deliver** `outputs/skill-tests/magic-vfx/annotated-build/DELIVERY.md`: "If I stop now" at the top, kept current;
   the bundle's stamp; a table of the 49 shots (done as planned, or what differs and why; in focus and how sharp;
   the draw calls at its middle); every place where this plan was wrong, unclear or silent, and what you did
   instead (this is what the exercise is for); what was made by hand that no skill makes (the planted staff, the
   witch's second figure, the second volley, the `up` lens, the rout's hand-over); what is still short, ranked.

---

## 8. The whole film, held against the user's list

Before the bundle goes to the lead, on the frames, for every shot:

1. **At most five readable figures on any frame;** each of the few sharp on every frame he is in; the count each shot
   aims at is reached (section 3).
2. **Never a few alone on an empty field:** a moving soft band of their own host behind them. One figure alone only in
   `staff`, `throw`, `face`, `landing`.
3. **Every figure in focus wears the acting face,** and it acts the moment; the masked casters are the exception, and
   their masks are sharp and lit.
4. **After every attack** the struck man shows pain from the hit frame, and each man near him answers on his own
   frame in his own way. Nobody calm.
5. **Nobody fights air.** Every swing meets a blade, a board or a body, or is dodged on screen. A blade in a body puts
   a man down where he stands; only a kick, a bash, a horse or a blast throws one. No thrust at a board.
6. **Every arrow from range comes down out of the sky** at a real speed and ends IN what it hits. **Under a falling
   volley every board is level or up,** on both sides.
7. **No two heads on one line of sight; no lens behind a striker;** no lens inside a man, a horse or a block, and
   nothing within 2.2 m blocking it.
8. **Nobody walks in the battle:** men run at 5.6-6 m/s, horses gallop at 14.5 m/s, on both sides; nobody slides;
   nobody stands as a statue for 8 frames.
9. **Five big views only** (`open`, `thin`, `above`, `pour`, `split`): everyone in them doing one thing, nobody
   readable, the lens moving on every frame, 2.7 s at most, a view of one to five straight after, and no attack
   landing in them.
10. **The look is `natural` at dusk in every shot:** faces lit as 2.3 says, no rim, no white sun, no lamp the scene
    does not have; every effect lights what is near it.
11. **What happened stays:** the dead where they fell, arrows in boards, men and ground, the scars and the fire,
    dropped swords, a broken line. A figure keeps his look; a full figure and its copy change places only on a cut.
12. **What a hand holds** is the right way round and passes through nobody; nothing passes through anything solid.
13. **The budget:** no shot over 700 draws, no figure over 60.
