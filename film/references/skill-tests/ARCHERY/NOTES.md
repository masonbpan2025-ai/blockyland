# ARCHERY: 30 fps Reference Scenes & Reuse Guide

> **This file is in git; the frames it names are not.** Relative paths below (`frames30/`, `sheets/` and the like) are under `outputs/references/skill-tests/ARCHERY/`. Moved here from there on 2026-12-03 (`film/README.md`, "Where files live").

The closed skill's test drawn from `film/guides/tests/ARCHERY/skilltest-archery-theater` on 2026-11-29: **946 frames at 30 fps** (`0.00–31.53 s`, `t000000.jpg`–`t031500.jpg`), `1280×720`, `cinema` quality, with Theater act labels.

> **Important sheet note:** `sheets/04-iv-walking-while-aiming-the-legs-walk-th.jpg` (`18.88–31.53 s`) covers **both Act IV (`S5`–`S6`) AND all of Act V (`S7`–`S9`, the kneeling flank line and heavy-target champion takedown)**! Do not overlook Act V — it holds some of the most reusable battle-archery shots in the library.

**How builders and critics use this file** (`film/guides/SKILL_BUILDER_CRITIC.md` §7, `film/BUILDER_CRITIC.md` §1):
- **Builder:** Check every archery beat in your movie against `S1`–`S9` below (single shot, slow-mo archer's shot, captain's order + staggered rank, sky arc + shield wall + over-the-rim peek, skirmishers walking while aiming, running behind a shield into arrows, kneeling flank rack-focus line, heavy target worn down to knees and felled). Call `cineArchery` the way `archeryMoves.js` calls it.
- **Critic:** Inventory every one of `S1`–`S9` against the movie's story beats (flagging any beat the story has a place for that wasn't used, or was used below the test's standard), and compare frames side-by-side against `frames30/t<ms>.jpg`.

- **Frames:** `frames30/t<milliseconds>.jpg` (e.g. `t003233.jpg` = `3.233 s`). Inspect frame-by-frame around draw, release, and impact.
- **Guide:** `film/guides/ARCHERY.md` (read **Known limits** first).
- **Test code:** `src/cinema/skillTests/archeryStory.js` (21 shots across Acts I–V), `src/cinema/skillTests/archeryMoves.js` (archer rigs, trajectories, cameras), `src/cinema/skillTests/archeryFilm.js` (cast, faces, dust, audio).
- **Redraw command:** `node film/scripts/heavy.mjs node film/scripts/theater-samples.mjs film/guides/tests/ARCHERY/skilltest-archery-theater outputs/references/skill-tests/ARCHERY --name=ARCHERY`

---

## Core APIs & Key Known Limits

- **Core modules:** `src/cinema/cineArchery.js` + `src/cinema/cineArcherShot.js`.
- **Archer & shot scheduling:** `AR.createArcher(fig, { hand: 'L'|'R', root, cheek, cant, pose })`, `archer.shots(list)` (standard `AR.SHOT` beat cycle + real ballistic arcs `38–95 m/s` + arrival streaks + seated stuck arrows via `stick: { part, poseAt, box, sink }` with `AR.bodyBox(...)`), **`AR.solveShots(seqs)`** (always call before rendering!), `AR.releaseAt(t)`, `archer.carry(poseKeys)` (upright bow carry while commanding/waiting), `archer.shooter(...)` (plugs into `archerShot()`).
- **Director rule:** Always pose **targets first, archers second** (`seq.at(t, body)` for visible archers; `seq.arrowsAt(t)` for off-screen archers so arrows stay seated without paying figure draw calls).
- **Ranks, staggers & heavy targets:** `AR.rankOrder(n, { order, since, react: [.2, .5], seed })`, `AR.stagger(hits, s, { mass, facing })`, `AR.woundedAdvance({ from, to, speed, start, hits, mass, slow, kneelAt, fallAt, fallFrames })`, `AR.fallForward(k, 0, fig)`, `AR.fallBackward(k, fig)`.
- **Checks:** `film/scripts/check-film-archery.mjs` (`AR.auditArchery`), `AR.arrowSeat(shot)` (`window.pilot.arrowSeats()`), `node film/guides/tests/ARCHERY/study.mjs`.
- **Key Known Limits (`film/guides/ARCHERY.md`):**
  1. **Stuck-arrow seating depends on `stick.box`:** Always supply an accurate `box` matching drawn geometry and visually crop-check shield arrivals (running shields must cancel stride shoulder counter-twist so arrows don't clamp 40° sideways).
  2. **Fast arrows cross frames between exposures:** At `47–52 m/s` (~1.7 m/fr), rely on the arrival trailing streak + `clear: .3` in close-ups; slow-mo `archerShot` hides the arrow behind the bow fist for its first ~0.6 s.
  3. **Lowering the bow clips the chest on kneeling/walking archers:** Cut away before `recover` finishes or pass `then: 'hold'`.
  4. **Heavy-target kneel/fall is kinematic:** `fallBackward` tips rigidly about the heels in 15 fr; weapon drop uses a scripted `axeDrop` arc; in the current bundle Gor's lower shins dip slightly into grass on his knees (`fallForward` fixed on box figures post-bundle).
  5. **Rank draw cost & stance limits:** 12+ uncompacted cast archers drop Cinema fps — use `compactCast(cast)` and pose only visible archers (`seq.arrowsAt(t)` off-screen); kneeling is a fixed stance (no kneel-down transition); film single archers from the chest side (fists are 22 cm blocks, arrow passes 0.4 m to string side of head center).

---

## Quick-Lookup Scene Inventory (`S1`–`S9`, All 21 Shots, No `BEFORE` Controls)

*(Every shot in `ARCHERY` is a reusable model — zero `BEFORE` anti-pattern controls. Breakage faults are triggered via `?fault=early|bent-arm|short-draw|...`.)*

| ID | Reusable Scene | Act / Shots | Time (s) | Frame Range (`frames30/`) | Sheet | Use This Scene When... | Primary API |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **S1** | Single Deliberate Hero Shot (Quiver -> Draw -> Hold -> Loose -> Shield Hit -> Reload) | Act I (`take`, `loose1`, `hit1`, `again`) | `0.00–6.20` | `t000000`–`t006167` | `sheets/01-...jpg` | A lone archer takes a deliberate, readable medium-range shot (15–30 m): sentry warning, assassination, archery duel, marksmanship demo | `AR.createArcher`, `archer.shots`, `AR.releaseAt`, `AR.stagger`, `AR.solveShots` |
| **S2** | The Archer's Signature Slow-Motion Shot (Push-In Draw -> 18×–12× Slow Release + Pull-Out -> Chest Hit) | Act II (`draw`, `slow`, `hit2`) | `6.20–11.53` | `t006200`–`t011500` | `sheets/02-...jpg` | The decisive sniper/hero arrow of an episode (killing a commander, cutting off a boast, hitting a critical weak spot) | `archerShotTimes`, `archerShot` + `archer.shooter` + `createArrowTrail` |
| **S3** | Massed Archer Rank & Captain's Straight-Arm Order to Loose | Act IIIa (`rank`, `order`) | `11.53–14.93` | `t011533`–`t014900` | `sheets/03-...jpg` | An organized commander shouts "Ready… Loose!" to a two-row kneeling/standing archer rank opening a battle volley | `AR.rankOrder(n, { order, since })`, `A.pointArm`, `archer.carry` |
| **S4** | Volley Sky Arc, Shield Wall Taking the Rain & Over-the-Rim Peek | Act IIIb (`sky`, `rain`, `peek`) | `14.93–18.83` | `t014933`–`t018800` | `sheets/03-...jpg` | Showing the receiving end of a ranged barrage: brief sky arc -> arrows slamming into raised shields & grass -> soldier peeking over rim | `volleyShot` (`arc: 'low'`), `stick` on `boardOf` + `null` ground misses, `AR.stagger` |
| **S5** | Skirmishers Walking While Aiming (Steady Upper Body Over Walking Legs) | Act IVa (`walk`) | `18.83–20.03` | `t018833`–`t020000` | `sheets/04-...jpg` | Advancing skirmishers firing on the move while closing distance or pressing behind melee fighters | `cineGait.route` + `walkShot` (`take: false`) |
| **S6** | Infantryman Charging Into Arrows Behind a Braced Shield | Act IVb (`duck`) | `20.03–21.63` | `t020033`–`t021600` | `sheets/04-...jpg` | Brave warrior or shock infantry sprinting under arrow fire behind raised shields to bridge into melee | `A.runStyle` + `keepIn: true` + stride counter-twist cancellation + `AR.stagger` |
| **S7** | Heavy Target Advance & Flank-Profile Kneeling Line with Rack Focus | Act Va (`comes`, `line`, `through`) | `21.63–25.83` | `t021633`–`t025800` | `sheets/04-...jpg` | Wearing down a giant champion/boss/war-beast with sustained arrow fire; **shot 16 (`line`) is also the standalone template for filming a kneeling rank in profile** | `AR.woundedAdvance`, `focus.line` rack focus, constant-pace drift cam |
| **S8** | Heavy Target Driven to Knees & Defiant Recovery | Act Vb (`knee`) | `25.83–27.23` | `t025833`–`t027200` | `sheets/04-...jpg` | Midpoint "not dead yet" boss beat: cumulative arrows force a juggernaut to his knees before a defiant glare & rise | `AR.fallForward(kn, 0, fig)`, `CARRY.knee`, full-body low framing |
| **S9** | Captain's Finishing Shot, Rigid Backward Fall With Flying Weapon & Aftermath | Act Vc (`last`, `falls`, `after`) | `27.23–31.53` | `t027233`–`t031500` | `sheets/04-...jpg` | Climactic boss/commander death by arrow fire: named shooter close-up -> fatal cluster + weapon flying out of fist + backward fall -> still crane-up aftermath | `AR.fallBackward(k, fig)`, `axeDrop`, `bodyFall` dust burst |

---

## Reusable Scenes — Detailed Reference

### S1. Single Deliberate Hero Shot (Act I, `0.00–6.20 s`)
- **Sub-shots & Key Frames (`sheets/01-i-one-shot-an-arrow-from-the-quiver-the-.jpg`):**
  1. `take` (`0.00–2.20 s`, 66 fr): over-shoulder establishing archer + sentry 20 m east; right hand pulls arrow from back quiver (`t001867.jpg`) to string.
  2. `loose1` (`2.20–3.50 s`, 39 fr): low nocked carry (`t002367.jpg`) -> 9-fr raise/draw -> 10-fr anchor (`t002900.jpg`) -> **release `t003233.jpg` (`3.217 s`)** showing straight string, bow tipped ~20°, string fist snapped past ear, arrow one full length out -> follow-through (`t003400.jpg`).
  3. `hit1` (`3.50–4.60 s`, 33 fr): cuts 3 fr before impact; **arrival `t003600.jpg` (`3.600 s`, 11.5 fr flight)** with trailing white streak into shield, sentry staggering & ducking behind board (`t003933.jpg`, `t004433.jpg`).
  4. `again` (`4.60–6.20 s`, 48 fr): bow lowers (`t004967.jpg`), hand reaches for next arrow (`t005067.jpg`, `t005467.jpg`), nocks (`t006000.jpg`).
- **When to use in a movie:** Any deliberate, clear medium-range single shot (15–30 m): sentry warning, assassination attempt, proving marksmanship, opening an exchange.
- **How to reuse in code:** `archeryMoves.js:40–46,55–72,261–264` (`AR.createArcher`, `AR.releaseAt(97*F)`, `seqW`, `boardOf(sentry)`, `AR.stagger`, `cams.take/loose1/hit1/again`); `archeryFilm.js:218,265–271`.
- **What the critic checks:** Target established beforehand; bow upright in fist; bow elbow `< 15°`, draw elbow `≥ 55°` high & behind, anchor ≤ 14 cm off jaw; straight string + arrow ≥ 1 length ahead on release frame; zero early flinch (`answers-early ≤ 3 cm`); arrow seated 2–5 cm inside board and stays planted through duck.

### S2. The Archer's Signature Slow-Motion Shot (Act II, `6.20–11.53 s`)
- **Sub-shots & Key Frames (`sheets/02-ii-the-archer-s-shot-the-lens-goes-in-as.jpg`):**
  5. `draw` (`6.20–7.43 s`, 37 fr): push-in along bow side (`t006333.jpg`) -> fierce full anchor (`t006933.jpg`) -> full-speed release (`t007267.jpg`) -> 5-fr follow-through (`t007367.jpg`).
  6. `slow` (`7.43–10.20 s`, 83 fr): rewinds `0.167 s` to release, plays `1/18× -> 1/12×` for 53 fr (`t007800.jpg`–`t009133.jpg`) as sharp arrow + spark trail cross DOF-blurred archer, then pulls out (`9.20–9.80 s`, `t009567.jpg`, `t010033.jpg`) revealing the 20 m field and target.
  7. `hit2` (`10.20–11.53 s`, 40 fr): cuts 2.4 fr before impact; **arrival `t010267.jpg` (`10.280 s`)** full speed into chestplate -> recoil (`t010467.jpg`, `t010900.jpg`) -> hunched guard keeping sword off grass (`t011367.jpg`; Act I arrow remains stuck in his shield).
- **When to use in a movie:** The decisive hero/sniper arrow of an episode (killing a commander, interrupting a speech, landing a critical weak-spot hit).
- **How to reuse in code:** `archeryStory.js:26–27` (`SHOT2`, `archerShotTimes`); `archeryMoves.js:75–89,266,302–304` (`archerShot` + `KW.archer.shooter({ body, stick: { ...AR.bodyBox(sentry, 'chest', { armour: .03 }), poseAt, sink: .1 }, clear: .3 })`, `SEQ2.loose.shots.solveAll()`, target `leads: { root: 0, torso: 0 }` to stop pre-hit anticipation); `archeryFilm.js:239,251,274–276`.
- **What the critic checks:** Full draw-anchor-release visible in `draw`; slow-mo arrow crisp (no streak in slow-mo), never crawls across a static wide, pull-out reveals target before cut; zero pre-hit target flinch; arrow seated ~10 cm inside chest box; sword stays off grass while hunched.

### S3. Massed Archer Rank & Captain's Order to Loose (Act IIIa, `11.53–14.93 s`)
- **Sub-shots & Key Frames (`sheets/03-iii-a-rank-looses-on-an-order-each-arche.jpg`):**
  8. `rank` (`11.53–13.53 s`, 60 fr): low front-oblique dolly across 2 staggered rows of 12 archers (6 kneeling front, 6 standing rear, mixed L/R handedness, staggered draw phases `t011900.jpg`, `t013100.jpg`); Captain Wei clear on left flank raises right arm straight up (`12.200 s`, `t012200.jpg`, `t012500.jpg`) while carrying bow upright (`archer.carry`).
  9. `order` (`13.53–14.93 s`, 42 fr): tight low hero angle on Wei with rank over shoulder (`t013700.jpg`); at `14.000 s` (`t014000.jpg`) Wei snaps right arm straight down at enemy; `0.2–0.5 s` later (`14.183–14.483 s`, `t014333.jpg`) arrows streak out in a staggered 9-frame ripple.
- **When to use in a movie:** Any organized commander ordering a volley ("Archers! Ready… Loose!") on a wall, battlefield opening, ambush, or covering fire.
- **How to reuse in code:** `archeryMoves.js:92–96,118–124,230–236,268–269`: `AR.rankOrder(N, { order: T_ORD, react: [.2, .5], since: AT.rank, seed: 5 })`, `A.pointArm` (`ARM_UP`/`ARM_DOWN`), `KW.archer.carry`, and pose only shown figures (`seqA[i].arrowsAt(t)` off-screen).
- **What the critic checks:** `in-unison` clean (releases spread ≥ 5 fr, ≤ 1/3 on any single frame; pre-order draws staggered via `since`); captain's bow upright (`archer.carry`) and positioned clear of rank arrow lines; `compactCast` keeps frame rate smooth.

### S4. Volley Sky Arc, Shield Wall & Over-the-Rim Peek (Act IIIb, `14.93–18.83 s`)
- **Sub-shots & Key Frames (`sheets/03-iii-a-rank-looses-on-an-order-each-arche.jpg`):**
  10. `sky` (`14.93–15.63 s`, 21 fr): brief 0.7 s upward pan (`fov 52`) watching the 12-arrow volley arc across golden sky (`t014933.jpg` climbing -> `t015533.jpg` nosing down).
  11. `rain` (`15.63–17.43 s`, 54 fr): low oblique along 4 braced shieldmen 76 m east (`impactCam`); 8 arrows slam successively into shields (`15.70–16.10 s`, `t016133.jpg`–`t017367.jpg`) while 4 misses stick at 32° into grass with dust puffs; men crouch deeper (`shieldBrace -> shieldCrush`).
  12. `peek` (`17.43–18.83 s`, 42 fr): tight close-up (`fov 30`, `side: 'face'`) on shieldman #1 crouched behind his arrow-bristling board (`t017967.jpg`), rising cautiously over 8 frames (`17.900 s`) to peer over the rim (`t018567.jpg`).
- **When to use in a movie:** Receiving end of any arrow barrage — infantry holding shields under fire, defenders behind battlements, or humanizing tension before the next wave.
- **How to reuse in code:** `archeryMoves.js:98–116,231–235,270–272` (`volleyShot` with `arc: 'low'`, `speed: 43–47`, `stick: { part: shield, box: boardOf, sink: .035 }` vs `stick: null` ground misses, `AR.stagger` + peek offset); `archeryFilm.js:238,272` (`E.arrowBy` pass-by air cuts, never cartoon whistles).
- **What the critic checks:** Sky bridge kept short (≤ 0.8 s) with realistic parabolic pitch; `vanished-arrow` clean (all shield + ground arrows persist); ground arrows planted at ~32°; shield arrows stay inside board outline and ride rigidly through duck & peek.

### S5. Skirmishers Walking While Aiming (Act IVa, `18.83–20.03 s`)
- **Sub-shots & Key Frames (`sheets/04-iv-walking-while-aiming-the-legs-walk-th.jpg`):**
  13. `walk` (`18.83–20.03 s`, 36 fr): waist-high backing camera (`fov 44`, `+0.05` roll) retreating ahead of 3 advancing archers (`1.25–1.37 m/s`) aiming side-on while walking, loosing asynchronously at `19.317 s` (`t019333.jpg`), `19.650 s` (`t019667.jpg`), and `19.917 s` (`t019933.jpg`), cutting 3 fr after the final release.
- **When to use in a movie:** Advancing skirmisher screen firing while closing distance, archers pressing behind melee duels, pursuing retreating troops on foot.
- **How to reuse in code:** `archeryMoves.js:127–129,142–146,219,274`: `cineGait.route` starting `1.2 s` before and running `0.2 s` past cut (no premature deceleration), `walkShot` (`beats: { take: false, set: 30, hold: 12..20 }`), staggered release frames. `cineArchery` auto-strips stride counter-twist and breathing chest scale (`breathe: 0`).
- **What the critic checks:** Steady upper body and straight bow elbow (`< 15°`) over walking legs; staggered releases; cut before any archer lowers bow into chest (Known limit 3); keep generous lateral spacing so bows don't kiss frame edge.

### S6. Infantryman Charging Into Arrows Behind a Braced Shield (Act IVb, `20.03–21.63 s`)
- **Sub-shots & Key Frames (`sheets/04-iv-walking-while-aiming-the-legs-walk-th.jpg`):**
  14. `duck` (`20.03–21.63 s`, 48 fr): low backing tracking camera (`fov 38`, `impactCam`) ahead of southern swordsman sprinting at `3.3 m/s` behind raised shield; two arrows slam into his moving board at `20.035 s` (`t020033.jpg`) and `20.295 s` (`t020300.jpg`), driving him lower (`t020467.jpg`, `t021533.jpg`) as he powers forward sword-ready.
- **When to use in a movie:** Warrior or shock infantry sprinting across open ground under arrow fire to close into melee range.
- **How to reuse in code:** `archeryMoves.js:131–141,275`: extend `swordRoute` `0.4 s` past cut; pose with `A.runStyle(g, { carry: 'shield', weight: 1 })`, **`keepIn: true`**, AND **explicitly cancel stride counter-twist** (`- Math.sin(g.phase) * g.stride * (.18 + .12 * run)`) so the board stays square and arrows don't wag 25°.
- **What the critic checks:** Route never decelerates before cut; shield stays face-forward without flipping or wagging; stuck arrows enter ≤ 40° off square (`2–5 cm` deep) and ride glued to moving shield; zero early flinch before contact.

### S7. Heavy Target Advance & Flank-Profile Kneeling Line (Act Va, `21.63–25.83 s`)
- **Sub-shots & Key Frames (`sheets/04-iv-walking-while-aiming-the-legs-walk-th.jpg`):**
  15. `comes` (`21.63–23.13 s`, 45 fr): low upward hero angle ahead of towering iron champion Gor (`tall: 1.33, wide: 0.68`, axe carried edge-forward off grass, `t022567.jpg`); absorbs first chest arrow (`22.633 s`, `t022633.jpg`) with only 1/3 recoil (`mass: 3`), shifting `contempt -> fury`.
  16. `line` (`23.13–24.53 s`, 42 fr) — **standalone reusable kneeling-rank shot**: long-lens (`fov 25.5`) flank profile looking down 3 kneeling archers (`LINE = [5, 4, 3]`) with target blurred right (`t023633.jpg`, `t023767.jpg`), optical rack-focus (`focus.line`) pulling from archer 5 -> 4 -> 3 as they loose in rapid relay (`23.350 / 23.517 / 23.850 s`).
  17. `through` (`24.53–25.83 s`, 39 fr): constant-speed lateral tracking shot moving at Gor's *initial* speed so accumulating hits (`24.800, 25.367, 25.633 s` + ground miss `25.067 s`, `t024667.jpg`, `t025733.jpg`) visibly push him backward in frame as each arrow slows him by `11%`.
- **When to use in a movie:** Bringing down a giant champion, armoured warlord, or war-beast under sustained volleys — and copy **shot 16 (`line`)** anytime you need to film a kneeling rank cleanly in profile without showing backs of heads.
- **How to reuse in code:** `archeryMoves.js:149–179,205–218,243–258,277–283` (`AR.woundedAdvance`, `CARRY.fresh/hurt/knee`, `champShot`, `focus.line`, constant-pace `cams.through`); `archeryFilm.js:126` (`hand: 'R'` on axe so blade edge faces forward).
- **What the critic checks:** `line` shows bows cleanly in profile (not blurred backs of heads); weapon edge faces forward (`hand: 'R'`) and never clips grass; `through` camera does NOT lock to wounded speed so slowdown is visually obvious; every arrow stays attached to its hit bone (`chest`, `armL`, `hips`, `legR`).

### S8. Heavy Target Driven to Knees & Defiant Recovery (Act Vb, `25.83–27.23 s`)
- **Sub-shots & Key Frames (`sheets/04-iv-walking-while-aiming-the-legs-walk-th.jpg`):**
  18. `knee` (`25.83–27.23 s`, 42 fr): low full-body 3/4 shot (`4.7 m` back so head through knees/boots remain inside frame) tilting down as the 9th body arrow (`26.467 s`, `t026467.jpg`) drops Gor onto both knees over 9 fr (`t026767.jpg`, `t026800.jpg`, `pain`), holds 10 fr (`t026933.jpg`) lifting a defiant `fury` glare upward with axe held clear (`CARRY.knee`), and starts pushing back up (`27.10–27.50 s`).
- **When to use in a movie:** Dramatic "still won't go down" midpoint before finishing off a boss or stubborn warrior.
- **How to reuse in code:** `archeryMoves.js:169–178,281` (`KN = { down: 9, held: 10, up: 12 }`, `AR.fallForward(kn, 0, gor)`, `CARRY.knee`, `cams.knee`); `archeryFilm.js:226`.
- **What the critic checks:** Full body including knees/boots stays inside frame; axe clears grass; single clean knee drop + defiant recovery without oscillation.

### S9. Captain's Finishing Shot, Backward Fall & Aftermath (Act Vc, `27.23–31.53 s`)
- **Sub-shots & Key Frames (`sheets/04-iv-walking-while-aiming-the-legs-walk-th.jpg`):**
  19. `last` (`27.23–28.33 s`, 33 fr): tight hero close-up (`fov 30`, `side: 'face'`) on Captain Wei drawing (`t027833.jpg`, `resolve -> fury`) and loosing (`28.050 s`, `t028067.jpg`).
  20. `falls` (`28.33–30.33 s`, 60 fr): low front-oblique (`impactCam`): Wei's arrow slams dead-center into Gor's chestplate (`28.433 s`, `t028433.jpg`) + 3 rapid finishing hits (`28.57–28.77 s`, `t028900.jpg`); at `28.833 s` (`T_FALL`) Gor switches to `surprise`, his iron axe tumbles 360° out of his fist (`axeDrop`, airborne `t029000.jpg`, lands `t029167.jpg` with dust skid), and he tips backward over 15 fr (`AR.fallBackward`), hitting earth at `29.333 s` (`t029333.jpg`) with a 26-particle dust burst and lying supine bristling with arrows (`t029967.jpg`).
  21. `after` (`30.33–31.53 s`, 36 fr): slow crane-up (`GY + 1.0 -> 3.5`) over the still fallen champion, arrows pointing skyward and axe lying visible in foreground (`t031000.jpg`).
- **When to use in a movie:** Climactic boss/commander defeat by arrow fire needing a named shooter, unmistakable coup de grâce, flying dropped weapon, heavy landing, and quiet aftermath.
- **How to reuse in code:** `archeryMoves.js:182–204,222–224,284–286` (`axeDrop`, `AR.fallBackward(k, gor)` with `yLift` & `freeR: true`, landing dust burst, `cams.last/falls/after`); `archeryFilm.js:227–228,281–282`.
- **What the critic checks:** Dropped weapon clearly leaves fist on fall frame 1 and rests flat on ground in view; every arrow rotates rigidly with falling body and points straight up when supine (`vanished-arrow`/`not-in-target` clean); fallen body stays motionless through `after`.

---

## Contact Sheet Index (`sheets/`)

| Sheet File | Time Covered (s) | Scenes Shown on Sheet |
| --- | --- | --- |
| `sheets/01-i-one-shot-an-arrow-from-the-quiver-the-.jpg` | `0.05–6.25` | **S1** (Act I: `take`, `loose1`, `hit1`, `again`) |
| `sheets/02-ii-the-archer-s-shot-the-lens-goes-in-as.jpg` | `6.25–11.58` | **S2** (Act II: `draw`, `slow`, `hit2`) |
| `sheets/03-iii-a-rank-looses-on-an-order-each-arche.jpg` | `11.58–18.88` | **S3** (Act IIIa: `rank`, `order`), **S4** (Act IIIb: `sky`, `rain`, `peek`) |
| `sheets/04-iv-walking-while-aiming-the-legs-walk-th.jpg` | `18.88–31.53` | **S5** (`walk`), **S6** (`duck`), **S7** (`comes`, `line`, `through`), **S8** (`knee`), **S9** (`last`, `falls`, `after`) |

## Body contacts, 2026-12-16 (the scout's INTO / SUNK / WORN: `film/scripts/grip-sweep.mjs`)

Before: SUNK 1 in view (Gor's head 12 cm under the ground as he lies on his back, 29.3-29.6 s). After: 0. `archeryMoves.js` `gorAt`: on his back his head is level (`headPitch` at most 0: `AR.fallBackward`'s .12 hung the back of a head that is already a box deeper than his trunk), and the whole body is lifted (`bodyGround.js` `lowestBody`, `headSink: 'rig'`) by what is still under. `cineArchery.js` is as it was. Left: one frame at 29.333 s, the first lying frame, 14 cm (size 28%).

## The lens and the held pose, 2026-12-17 (the scout's JITTER / STOP / FROZEN: `film/README.md`, `grip-sweep.mjs --lens-only`)

Before: FROZEN in "III · The shields take them" (shield0, braced 1.6 s at 15.83-17.40 s). After: 0. `archeryMoves.js` `shieldMan`: the beat's `then:` was `A.blendPose(P.shieldBrace, P.shieldCrush, ...)`, one held pose; it is now `A.idle(42 + j * 7, { base: that blend, kinds: ['shiftFoot', 'glance'], period: 1.4 + .15 * j })`, so a braced man breathes, shifts his weight and glances under his board. Lay an idle over any held brace or stance.
