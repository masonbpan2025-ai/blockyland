# HORSE_RIDING: 30 fps Reference Scenes & Reuse Guide

> **This file is in git; the frames it names are not.** Relative paths below (`frames30/`, `sheets/` and the like) are under `outputs/references/skill-tests/HORSE_RIDING/`. Moved here from there on 2026-12-03 (`film/README.md`, "Where files live").

The closed skill's test drawn from `film/guides/tests/HORSE_RIDING/skilltest-horse-riding-theater` on 2026-11-29: **2,433 frames at 30 fps** (`0.00–81.07 s`, `t000000.jpg`–`t081067.jpg`), `1280×720`, `cinema` quality, with Theater act labels.

> **Important sheet note:** `sheets/12-calm-getting-off-the-captain-s-tall-hors.jpg` (`70.12–81.07 s`) covers **both `off` (calm dismount, `S13`) AND `quickOff` (wartime armed quick dismount off a moving horse, `S14`)**! All other 11 acts have dedicated sheets (`01`–`11`).

**How builders and critics use this file** (`film/guides/SKILL_BUILDER_CRITIC.md` §7, `film/BUILDER_CRITIC.md` §1):
- **Builder:** Match every mounted beat in your movie to `S1`–`S14` below (calm/quick mounts & dismounts, size-scaled gaits, solo maneuvers, arrow dodges, mounted & Parthian archery, troop wedges & wheels, joust unseating, cavalry clash, cavalry breaking infantry). Always use the **game's horse** (`R.createRideHorse`) and derive speeds, lanes, and camera distances from horse size.
- **Critic:** Hold every riding, mounting, cavalry-charge, and mounted-combat shot beside the matching `frames30/t<ms>.jpg`, checking non-sliding hooves, aerial gallop suspension, non-synchronized troops, realistic combat physics (sword drops footman where he stands; horse shoulder throws him), and shaded coat detail.

- **Frames:** `frames30/t<milliseconds>.jpg` (e.g. `t024633.jpg` = `24.633 s`). Inspect frame-by-frame for hooves, mounts/dismounts, ducks, and falls.
- **Guide:** `film/guides/HORSE_RIDING.md` (read **Known limits** first).
- **Test code:** `src/cinema/skillTests/horseRidingStory.js` (50 shots across 13 acts + `HORSES` size/coat table), `src/cinema/skillTests/horseRidingMoves.js` (routes, combat solvers, cameras), `src/cinema/skillTests/horseRidingFilm.js` (cast, faces, footfall audio).
- **Redraw command:** `node film/scripts/heavy.mjs node film/scripts/theater-samples.mjs film/guides/tests/HORSE_RIDING/skilltest-horse-riding-theater outputs/references/skill-tests/HORSE_RIDING --name=HORSE_RIDING`

---

## Core APIs & Key Known Limits

- **Core module:** `src/cinema/cineRide.js` (wrapping `src/horseModel.js`).
- **Horses, paths & mounts:** `R.createRideHorse({ name, coat, marking, size, blaze: false })` (`south: 1.22`, `north: 1.42`, `big/captain: 1.65`), `R.ridePath(keys, { horse, groundAt, skids, rears, phase, tempo })` (speed automatically drives `walk`/`trot`/`canter`/`gallop` with zero-slide planted hooves + 30° turns), `R.createMount(horse, rider, poseFn)`.
- **Size-independent helpers:** `R.sharedSpeed(horses, 'gallop')`, `R.passLane(horseA, horseB, { riderA, riderB })`, `R.mountMeasure(horse, rider)`, `R.gaitSpeed`, `R.gaitBand`, `R.paceOf`, `R.strideTime`.
- **Mounting & dismounting:** `R.getOn(..., { at, groundAt, step })` (calm stirrup, ≤ `1.43` without `step`), `R.getOn(..., { quick: true, from, back })` (wartime vault onto standing/walking horse, ≤ `1.42` for normal soldiers), `R.getOff(..., { at, groundAt })` (calm any size), `R.getOff(..., { quick: true, armed: true, run: { speed } })` (off moving horse ≤ `6.5 m/s` into combat run; pair with `R.armedCarry` before `at`).
- **Combat, archery, troops & falls:** `R.duckKeys(k, side)`, `R.smoothMoment(path, t)` (`phase = 0.87`), `R.looseSpeed`, `R.wedge(n, { horses, gap, depth, seed })`, `R.troopKeys`, `R.unseat(horse, rider, path, { at, kind: 'back'|'side', side, groundAt })`, `R.dustEvents`, `R.auditRide` (`film/scripts/check-film-horses.mjs`).
- **Key Known Limits (`film/guides/HORSE_RIDING.md`):**
  1. **Mount/dismount limits:** Near (left) side and over-croup only. No vault onto trotting/cantering horses; without a physical `step`, calm `getOn` caps at `~1.43` and quick `getOn` at `~1.42–1.47` (use `1.42` for vaulting troopers, `1.65` for commanders who only dismount or use a step). Quick dismount refuses speeds `> 6.5 m/s`.
  2. **Forward mounted archery clearance:** Shoot to the bow side `40–150°` off heading whenever possible; within `~35°` of straight ahead pass `waiting: 1` so the bow carries low over withers and doesn't sweep through the horse's neck.
  3. **Saddle blows & falls:** Mounted cuts use solved `cineActing.reach` poses (`solveBlow` + `SF.contact`), not full-body `swing()`; `unseat` uses fixed `'back'`/`'side'` shapes and dropped props are animated separately (`dropProp`).
  4. **Coats, lighting & draw cost:** Always use `natural` look with **no `edge: true`** (avoids backlit rider halos). Use light coats (`chestnut`, `creamy`, `gray`, `white`) for close shaded-side horses (`black`/`darkbrown` flatten into silhouettes in shade). Always call `compactCast([...people, ...allHorses], { rig })` for Theater Mode.

---

## Quick-Lookup Scene Inventory (`S1`–`S14`, All 50 Shots, No `BEFORE` Controls)

*(Every shot in `HORSE_RIDING` is a reusable model — zero `BEFORE` controls.)*

| ID | Reusable Scene | Act / Shots | Time (s) | Frame Range (`frames30/`) | Sheet | Use This Scene When... | Primary API |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **S1** | Calm Stirrup Mount (Walk-Up -> Stirrup -> Leg Over -> Reins) | `on` (`on`, `onSeat`) | `0.00–5.47` | `t000000`–`t005433` | `sheets/01-...jpg` | Calm departures, camp/envoy mounting unhurriedly before a journey (`2.4 s` stirrup-to-seat) | `R.getOn(..., { at, groundAt })` + `gaitRoute` |
| **S2** | Wartime Quick Vault Mount (Standing & Walking Horse, No Stirrup) | `quickOn` (`hurry`, `hurry2`) | `5.47–12.47` | `t005467`–`t012433` | `sheets/02-...jpg` | "To horse!" ambush scramble, scout fleeing danger, vaulting onto a standing (`1.22`) or walking (`1.42`) horse in `1.2–1.4 s` | `R.getOn(..., { quick: true, from, back })` |
| **S3** | Multi-Size Horse Lineup & Shared-Speed Gait Contrast | `0` (`sizes`, `pace`) | `12.47–17.47` | `t012467`–`t017433` | `sheets/03-...jpg` | Establishing faction mount scale hierarchy (small `1.22` south vs `1.42` north vs tall `1.65` commander) riding abreast | `HORSES` table, `R.sharedSpeed`, `R.passLane` |
| **S4** | Four Gaits Progression & Low Hooves Detail (Walk -> Trot -> Canter -> Gallop -> Hooves) | `I` (`walk`, `trot`, `canter`, `gallop`, `hooves`) | `17.47–26.47` | `t017467`–`t026433` | `sheets/04-...jpg` | Travel montages, couriers spurring from walk into full gallop, or kinetic low-hooves speed cutaways | `R.ridePath` + `path.footfalls` + `R.dustEvents` |
| **S5** | Solo Horsemanship Maneuvers (Start, Charge at Lens, 30° Turn, Sliding Stop, Held Rear) | `II` (`start`, `charge`, `turn`, `stop`, `rear`) | `26.47–35.07` | `t026467`–`t035033` | `sheets/05-...jpg` | Explosive launch, head-on gallop close-up, dramatic 30° banked turn, dusty haunch-skid arrival, or skyward rally rear | `R.ridePath(..., { skids, rears })` |
| **S6** | Pursued Rider Dodging an Arrow (Look-Back -> Pursuer Loose -> Duck Beside Neck -> Ground Miss) | `III` (`hunted`, `glance`, `drawn`, `duck`, `stuck`) | `35.07–40.07` | `t035067`–`t040033` | `sheets/06-...jpg` | Horseback chase, courier escaping ambushers, hero ducking flat beside horse's neck as an arrow slashes past | `R.duckKeys(k, -1)` + `AR.createArcher(..., { cant: 46° })` |
| **S7** | Mounted Archery Abeam (Steady Stirrup Draw, Suspension-Apex Loose & Target Hit) | `IVa` (`draw3`, `loose3`, `hit3`) | `40.07–42.33` | `t040067`–`t042300` | `sheets/07-...jpg` | Horse-archers skirmishing flanks, riding past a wall/sentry, firing abeam at gallop suspension apex (`phase = 0.87`) | `steady: 1`, `R.looseSpeed`, `AR.createArcher` |
| **S8** | Parthian Shot to the Rear & Shooting a Pursuer From His Saddle | `IVb` (`rear3`, `struck4`, `down4`) | `42.33–46.33` | `t042333`–`t046300` | `sheets/07-...jpg` | Feigned-retreat Parthian shot twisting 150° back, or ANY scene shooting a cavalryman out of his saddle while his horse runs on | `AR.createArcher` + `R.unseat(..., { kind: 'side' })` + `dropProp` |
| **S9** | Cavalry Troop Wedge Charge & Wheeling Formation (Ahead, Hooves, Overhead, Wheel) | `V` (`ahead4`, `under4`, `above4`, `wheel4`) | `46.33–51.13` | `t046333`–`t051100` | `sheets/08-...jpg` | Cavalry vanguard charge, reinforcements arriving, flank-maneuver wheel, or hero front wedge ahead of instanced crowd ranks | `R.wedge(10, ...)` + `R.troopKeys(...)` |
| **S10** | Mounted 1v1 Joust Pass & Rider Unseated Back Over Croup | `VI` (`closing6`, `face6`, `pass6`, `fall6`, `on6`) | `51.13–56.33` | `t051133`–`t056300` | `sheets/09-...jpg` | Rival commanders/champions charging head-to-head at `29 m/s`, crushing shield pass launching loser back over his horse's croup | `solveBlow({ on: 'board' })` + `R.unseat(..., { kind: 'back' })` + `hitStop` |
| **S11** | Two Cavalry Groups Clashing & Riding Through Each Other + Aftermath | `VII` (`groups7`, `fronts7`, `first7`, `clash7`, `after7`) | `56.33–62.43` | `t056333`–`t062400` | `sheets/10-...jpg` | Opposing cavalry squadrons colliding through staggered lanes with varied outcomes (board unseat, duck, fatal cut, arrow kill) + foreground horse wipe | Staggered `R.passLane` lanes + 4 mixed combat outcomes |
| **S12** | Cavalry Breaking an Infantry Shield Line (Arrow, Downward Cut, Shoulder Bowl-Over, Victory Rear) | `VIII` (`line5`, `arrow5`, `cut5`, `bowl8`, `held5`) | `62.43–70.07` | `t062433`–`t070033` | `sheets/11-...jpg` | Cavalry smashing a foot shield wall: arrow in board -> blade drops footman on spot -> horse shoulder bowls man flying -> 40-fr victory rear | `SF.contact` downward cut + `A.collapse` + `SF.knockdown` (bowl) + `rears` |
| **S13** | Calm Dismount From Tall Horse (Leg Over, Straight-Arm Slide, Drop & Stand With Reins) | `off` (`off`, `offClose`) | `70.07–73.67` | `t070067`–`t073633` | `sheets/12-...jpg` | Arriving at camp, dismounting to parley, inspect a battlefield, or enter a building from a tall horse (`1.65`) | `R.getOff(horse, rider, path, { at, groundAt })` |
| **S14** | Wartime Quick Armed Dismount Off Moving Horse (1.42 Standard & 1.65 One-Hand Slide Into Run) | `quickOff` (`hurryOff`, `hurryOff2`) | `73.67–81.07` | `t073667`–`t081033` | `sheets/12-...jpg` | Warriors/captains leaping off skidding horses sword-in-hand straight into a melee or breach (`1.0–1.14 s` into combat sprint) | `R.getOff(..., { quick: true, armed: true, run })` + `R.armedCarry` |

---

## Reusable Scenes — Detailed Reference

### S1. Calm Stirrup Mount (`on`, `0.00–5.47 s`)
- **Sub-shots & Key Frames (`sheets/01-calm-getting-on-a-southern-horse-of-1-22.jpg`):**
  1. `on` (`0.00–1.73 s`, 52 fr): 3/4 near-side walk-up (`t000733.jpg`, `t001200.jpg`, `t001633.jpg`) to creamy `1.22` horse.
  2. `onSeat` (`1.73–5.47 s`, 112 fr): behind-saddle near-side angle so face reads 3/4 while turning toward tail: hands on saddle (`2.00 s`, `t002000.jpg`), left foot in stirrup (`2.53 s`, `t002567.jpg`), spring & arm press (`t003000.jpg`), leg over croup (`t003467.jpg`, `t003933.jpg`), seated (`4.43 s`, `t004367.jpg`), reins gathered (`t004833.jpg`, `t005300.jpg`).
- **When to use in a movie:** Unhurried camp/envoy/travel mounting (`2.43 s` hands-to-seat).
- **How to reuse in code:** `horseRidingMoves.js:114–125,499–500` (`R.getOn(horse, rider, path, { at, groundAt })`, `gaitRoute` ending at `ON0.spot/yaw`, `userData.afoot = true` on walk-up, weapons slung).
- **What the critic checks:** Horse `≤ 1.43` (or visible `step` block); `hand-in-air ≤ 12 cm`, `foot-off-stirrup ≤ 10 cm`, `through-horse ≤ 4 cm`, `hips-jump ≤ 25 cm/fr`; behind-saddle camera keeps face visible and head/boots unclipped.

### S2. Wartime Quick Vault Mount (`quickOn`, `5.47–12.47 s`)
- **Sub-shots & Key Frames (`sheets/02-quick-getting-on-in-a-hurry-as-a-soldier.jpg`):**
  3. `hurry` (`5.47–9.17 s`, 111 fr): soldier sprints up to standing `1.22` chestnut (`t005800.jpg`, `t006400.jpg`), hands on saddle (`6.52 s`, `t006533.jpg`), 3-fr crouch + spring (`t006967.jpg`), right leg over croup (`t007567.jpg`), seated in `1.22 s` (`7.74 s`), explodes straight into gallop (`t008133.jpg`, `t008733.jpg`).
  4. `hurry2` (`9.17–12.47 s`, 99 fr): northern soldier runs beside **already walking** `1.42` creamy horse (`1.94 m/s`, `t009300.jpg`, `t009900.jpg`), 3-fr crouch + arm-assisted spring (`t010467.jpg`), leg over (`t011067.jpg`), seated in `1.38 s` (`11.54 s`, `t011633.jpg`), spurs to gallop (`t012233.jpg`).
- **When to use in a movie:** Ambush scramble, urgent flight, battle reinforcements leaping onto standing or moving horses without stirrups.
- **How to reuse in code:** `horseRidingMoves.js:136–152,561–562` (`R.getOn(..., { quick: true, groundAt, from, back })`, route launches gallop on `QON[i].seated`).
- **What the critic checks:** Horse `≤ 1.42` for normal soldiers (`quickPlan` throws above `~1.47`); horse standing or walking only; `foot-slide`, `no-gravity`, `through-horse`, `hand-in-air`, `hips-jump` all clean; immediate gallop launch.

### S3. Multi-Size Horse Lineup & Shared-Speed Gait Contrast (`0`, `12.47–17.47 s`)
- **Sub-shots & Key Frames (`sheets/03-0-three-horses-three-sizes-under-riders-.jpg`):**
  5. `sizes` (`12.47–14.27 s`, 54 fr): 3 riders of equal height standing abreast on `1.65` chestnut, `1.42` gray, and `1.22` creamy (`t012733.jpg`–`t013967.jpg`).
  6. `pace` (`14.27–17.47 s`, 96 fr): all three ride abreast at `10.32 m/s` (`t015233.jpg`–`t016900.jpg`): small `1.22` gallops while `1.42` and `1.65` hold a smooth canter.
- **When to use in a movie:** Establishing faction horse scale differences or staging mixed-size mounts riding together cleanly.
- **How to reuse in code:** `horseRidingStory.js:40–46` (`HORSES`), `horseRidingMoves.js:108–113,501–502` (`R.sharedSpeed`, `1.6 * R.passLane`, staggered phases `[.1, .45, .8]`).
- **What the critic checks:** Size-derived speeds/lanes (no hardcoded distances); contrasting coats; knees clear barrels; each horse in its true gait band.

### S4. Four Gaits Progression & Low Hooves Detail (`I`, `17.47–26.47 s`)
- **Sub-shots & Key Frames (`sheets/04-i-one-horse-four-gaits-walk-31-frames-a-.jpg`):**
  7. `walk` (`17.47–19.87 s`, 72 fr): 4-beat walk 31 fr/stride (`t017900.jpg`, `t018633.jpg`) -> trot (`t019400.jpg`).
  8. `trot` (`19.87–21.97 s`, 63 fr): 2-beat diagonal pairs 20 fr/stride, rider posting (`t020133.jpg`, `t020900.jpg`) -> canter (`t021633.jpg`).
  9. `canter` (`21.97–23.97 s`, 60 fr): 3-beat 15 fr/stride (`t022400.jpg`, `t023133.jpg`) -> gallop (`t023900.jpg`).
  10. `gallop` (`23.97–25.47 s`, 45 fr): 4-beat 12 fr/stride (`~16.9 m/s`), rider leaning 17°, taut reins, clear 3–4 fr aerial suspension over ground shadow (`t024633.jpg`, `t025400.jpg`).
  11. `hooves` (`25.47–26.47 s`, 30 fr): ground-skimming tracking tight on drumming legs/hooves + dirt clods (`t026133.jpg`).
- **When to use in a movie:** Travel montages, couriers spurring up to full gallop, or kinetic low-hooves cutaways injecting speed into any chase/charge.
- **How to reuse in code:** `horseRidingMoves.js:156–160,505–509` (`P1` scaled by `pace(M.yul)`, `R.dustEvents`), `horseRidingFilm.js:262–264` (`path.footfalls` syncs exact hoof beats).
- **What the critic checks:** Zero `hop` (paired legs land 1–2 fr apart, never synchronized); `≥ 2` aerial suspension frames per gallop stride; `hoof-slide ≤ 3 cm/fr`; `loose-rein ≤ 6 cm`; rider posts at trot and sits at gallop.

### S5. Solo Horsemanship Maneuvers (`II`, `26.47–35.07 s`)
- **Sub-shots & Key Frames (`sheets/05-ii-a-rider-the-start-the-gallop-at-the-l.jpg`):**
  12. `start` (`26.47–27.97 s`, 45 fr): standing (`t026867.jpg`), croup sinks 6 fr before explosive push-off (`t027600.jpg`).
  13. `charge` (`27.97–29.47 s`, 45 fr): low head-on retreating camera ahead of galloping horse filling 60–80% height (`t028300.jpg`, `t029033.jpg`).
  14. `turn` (`29.47–31.37 s`, 57 fr): outside telephoto pan around banner pole, horse + rider banking as one line up to **30°** (`t029733.jpg`–`t031167.jpg`).
  15. `stop` (`31.37–33.17 s`, 54 fr): haunch-sliding stop (`SKID2 31.97–32.77 s`, `t031900.jpg`, `t032600.jpg`), rider leaning back pulling reins with dust plume.
  16. `rear` (`33.17–35.07 s`, 57 fr): dramatic low front-side hero angle (`REAR2` at `33.47 s`, up 9 fr `t033767.jpg`, held 16 fr pawing `t034033.jpg` at 52–57°, down 7 fr `t034767.jpg`).
- **When to use in a movie:** Individually or chained for courier launches (`start`), tense approach close-ups (`charge`), sharp evasion turns (`turn`), dramatic gate/cliff arrivals (`stop`), and battle rally cries (`rear`).
- **How to reuse in code:** `horseRidingMoves.js:164–169,511–515` (`P2` with `stop: true`, `skids: [SKID2]`, `rears: [{ at, up: 9, hold: 16, down: 7 }]`).
- **What the critic checks:** Croup visibly gathers before `start`; horse+rider lean together ≤ 30° without inside hooves sinking; rider leans *back* on skid and stays upright over saddle during `rear` while hind hooves stay planted.

### S6. Pursued Rider Dodging an Arrow (`III`, `35.07–40.07 s`)
- **Sub-shots & Key Frames (`sheets/06-iii-hunted-he-looks-back-ducks-down-besi.jpg`):**
  17. `hunted` (`35.07–36.27 s`, 36 fr): OTS behind pursuing archer tracking Yul 26 m ahead (`t035333.jpg`–`t036167.jpg`).
  18. `glance` (`36.27–37.07 s`, 24 fr): tight tracking close-up ahead as Yul twists back over right shoulder (`resolve -> alarm`, `t036567.jpg`, `t037000.jpg`).
  19. `drawn` (`37.07–37.87 s`, 24 fr): pursuer stands steady in stirrups, canted 46° bow clear of neck (`t037400.jpg`), looses at `37.683 s` (`t037667.jpg`, `66.55 m/s`).
  20. `duck` (`37.87–39.37 s`, 45 fr): Yul whips flat beside his horse's neck in 6 fr (`R.duckKeys`); at **`t038233.jpg` (`38.23 s`) the white arrow streak slashes through empty air right above his back**; pops back up in `fury` (`t038667.jpg`, `t039067.jpg`).
  21. `stuck` (`39.37–40.07 s`, 21 fr): missed arrow embedded at 32° in grass ahead (`t039500.jpg`, `t039900.jpg`).
- **When to use in a movie:** Horseback chases, couriers escaping ambushers, heroes dodging enemy arrows at full gallop.
- **How to reuse in code:** `horseRidingMoves.js:173–201,517–521` (`CANT = 46°`, `target3` solving true ballistic line through upright shoulder, `duck3` timed `[-8f..-2f]` before `pass3()`, `R.duckKeys(k, -1)`).
- **What the critic checks:** Real ballistic arrow (`52 + V3`); 6-fr duck keeping hips seated & clear of neck (`through-horse` clean); pursuer bow clears horse neck (`bow-through-horse ≤ 1 cm`) and upper body stays steady (`bouncing-aim ≤ 60%`).

### S7. Mounted Archery Abeam (`IVa`, `40.07–42.33 s`)
- **Sub-shots & Key Frames (`sheets/07-iv-from-the-saddle-loosed-at-the-top-of-.jpg`):**
  22. `draw3` (`40.07–41.07 s`, 30 fr): bow-side tracking close-up on Ren standing lightly in stirrups (`steady: 1`, `t040367.jpg`) drawing canted 46° bow abeam (`t040900.jpg`).
  23. `loose3` (`41.07–41.63 s`, 17 fr): rear-3/4 wide linking Ren and target butt 12 m left; releases at gallop suspension apex (`41.483 s`, `phase = 0.87`, `t041433.jpg`, `t041467.jpg`).
  24. `hit3` (`41.63–42.33 s`, 21 fr): arrow slams dead-center into bullseye (`41.688 s`, `t041933.jpg`).
- **When to use in a movie:** Horse-archers skirmishing flanks, riding past a wall/sentry, firing abeam at full gallop.
- **How to reuse in code:** `horseRidingMoves.js:204–223,523–525` (`P4r` phase-locked so `phase = 0.87` at release, `steady: 1`, `R.looseSpeed`, `AR.createArcher(..., { cant: 46° })`).
- **What the critic checks:** `bouncing-aim ≤ 60%`, `bow-through-horse > 1 cm`, release on aerial apex, horse velocity folded into arrow speed, full `auditArchery` passes on horseback.

### S8. Parthian Shot to Rear & Shooting a Pursuer Down (`IVb`, `42.33–46.33 s`)
- **Sub-shots & Key Frames (`sheets/07-iv-from-the-saddle-loosed-at-the-top-of-.jpg`):**
  25. `rear3` (`42.33–44.03 s`, 51 fr): Ren nocks (`t043000.jpg`), twists 150° backward over left hip (`t043500.jpg`), looses rear shot (`43.883 s`, `t043867.jpg`).
  26. `struck4` (`44.03–45.13 s`, 33 fr): pursuing archer struck dead-center in chestplate (`44.167 s`, `t044167.jpg`), tips off far side (`kind: 'side'`, `t044567.jpg`), drops bow (`dropProp`), tumbles off galloping horse (`t045067.jpg`) with arrow rooted in chest.
  27. `down4` (`45.13–46.33 s`, 36 fr): hits earth (`44.78 s`), rolls raising dust (`t045600.jpg`), lies motionless (`t046133.jpg`) with chest arrow upright and dropped bow beside him as riderless horse gallops away.
- **When to use in a movie:** Feigned-retreat Parthian counter-shot, or ANY battle scene shooting a rider from his saddle.
- **How to reuse in code:** `horseRidingMoves.js:213–226,372–380,526–528` (`AR.bodyBox(..., 'chest')`, `R.unseat(..., { kind: 'side', side: -1 })`, `dropProp(..., { bow: true })`).
- **What the critic checks:** Arrow stays seated 10 cm in chest through entire fall/roll; bow drops 2 fr after hit; riderless horse never stops (`dead-stop`); fallen lands clear of hooves (`under-hooves`) and stays down (`up-again`).

### S9. Cavalry Troop Wedge Charge & Wheeling Formation (`V`, `46.33–51.13 s`)
- **Sub-shots & Key Frames (`sheets/08-v-a-troop-of-ten-nobody-in-step-1-2-leng.jpg`):**
  28. `ahead4` (`46.33–47.53 s`, 36 fr): low head-on retreating shot ahead of 10-rider `1-2-3-4` wedge (`14.58 m/s`, `t046567.jpg`–`t047367.jpg`).
  29. `under4` (`47.53–48.43 s`, 27 fr): ground-level wide parked in lane gap as horses thunder past either edge (`t047767.jpg`, `t048167.jpg`).
  30. `above4` (`48.43–49.63 s`, 36 fr): tracking overhead revealing whole staggered wedge entering left turn with mixed coats and asynchronous strides (`t048567.jpg`–`t049367.jpg`).
  31. `wheel4` (`49.63–51.13 s`, 45 fr): low outside-of-turn pan by banner pole as entire wedge banks left and sweeps past in dust (`t049767.jpg`–`t050967.jpg`).
- **When to use in a movie:** Cavalry vanguard charge, flank wheel, reinforcements arriving, or hero front wedge ahead of cheaper instanced crowd ranks.
- **How to reuse in code:** `horseRidingMoves.js:230–241,530–536` (`R.wedge(10, { horses, gap: 1.04, depth: 1.41, seed: 4 })`, `R.troopKeys(LEAD5, SLOTS, { groundAt, size })` with per-horse `phase`/`tempo`, cameras scaled in `BIG5` length); `horseRidingFilm.js:267,294` (`compactCast`).
- **What the critic checks:** `in-step` clean (no neighbors locked in stride); all 10 hold gallop through turn; `under4` lens sits cleanly in open lane gap; overhead tracks one troop tightly (never two armies as tiny dots).

### S10. Mounted 1v1 Joust Pass & Unseating Over Croup (`VI`, `51.13–56.33 s`)
- **Sub-shots & Key Frames (`sheets/09-vi-two-riders-at-each-other-the-cut-land.jpg`):**
  32. `closing6` (`51.13–52.33 s`, 36 fr): long telephoto (`fov 21 -> 17.5`) behind Yul compressing `29.1 m/s` closing speed (`t051400.jpg`–`t052267.jpg`).
  33. `face6` (`52.33–53.13 s`, 24 fr): retreating head-on on opponent raising wooden board (`t052700.jpg`).
  34. `pass6` (`53.13–53.93 s`, 24 fr): over Yul's sword shoulder (`impactCam`, 3-fr `hitStop`): straight blade laid **across** shield face (`53.567 s`, `t053567.jpg`, `lane = 1.57 m`).
  35. `fall6` (`53.93–55.43 s`, 45 fr): low static side lens at impact spot catching full backward arc **over croup** (`t054000.jpg`, sword airborne), crash (`54.23 s`, `t054433.jpg`), dusty slide, stillness (`t054867.jpg`, `t055300.jpg`).
  36. `on6` (`55.43–56.33 s`, 27 fr): low aftermath over motionless loser & dropped sword (`t055733.jpg`, `t056167.jpg`) as horses thunder away.
- **When to use in a movie:** Rival commanders/champions charging head-on and unhorsing an opponent with a crushing shield blow.
- **How to reuse in code:** `horseRidingMoves.js:246–260,447–475,538–542` (`LANE6 = 1.1 * R.passLane`, `solveBlow({ on: 'board' })`, `R.unseat(..., { kind: 'back', side: -1 })`, `hitStop`, `dropProp`).
- **What the critic checks:** Blade laid *across* board (never thrust) at 0–3 cm depth; horses clear by ≥ `passLane`; heavy shield blow justifies `'back'` over-croup launch; sword drops; riderless horse keeps galloping; loser stays down.

### S11. Two Cavalry Groups Clashing Through Each Other (`VII`, `56.33–62.43 s`)
- **Sub-shots & Key Frames (`sheets/10-vii-two-groups-meet-and-ride-through-eac.jpg`):**
  37. `groups7` (`56.33–57.13 s`, 24 fr): ultra-long telephoto (`fov 14`) down charging southern riders (`t056633.jpg`).
  38. `fronts7` (`57.13–57.93 s`, 24 fr): side-tracking wide on countering northern front rank (`t057133.jpg`, `t057667.jpg`).
  39. `first7` (`57.93–59.13 s`, 36 fr): OTS first impact — Yul's board blow (`58.533 s`) knocks `south3` back over croup (`t058667.jpg`).
  40. `clash7` (`59.13–60.93 s`, 54 fr): **signature fixed knee-height side clash (1.8 s)** over fallen `south3`: 4 varied outcomes across staggered lanes — ducked head-cut (`59.33 s`), fatal saddle cut (`59.73 s`, `t059700.jpg`, `t059733.jpg`, side fall), Ren shooting `south5` down (`59.87 s`, `t060200.jpg`, `waiting: 1`), capped by nearest-lane horse wiping across the entire lens (`t060700.jpg`)!
  41. `after7` (`60.93–62.43 s`, 45 fr): wide aftermath over 3 still bodies, dropped gear, and receding riderless horses (`t061200.jpg`–`t062233.jpg`).
- **When to use in a movie:** Any cavalry-vs-cavalry collision passing through staggered lanes.
- **How to reuse in code:** `horseRidingMoves.js:265–291,381–401,544–548` (lanes spaced by `1.1–1.38 × R.passLane`, 4 distinct combat outcomes, `waiting: 1` for forward-ish mounted shot, nearest lane timed as organic wipe).
- **What the critic checks:** Zero horse-through-horse overlap; varied outcomes (not clones); `under-hooves` clean; `waiting: 1` avoids bow-through-neck; aftermath bodies stay down and horses run on.

### S12. Cavalry Breaking an Infantry Shield Line (`VIII`, `62.43–70.07 s`)
- **Sub-shots & Key Frames (`sheets/11-viii-horse-against-foot-an-arrow-in-a-bo.jpg`):**
  42. `line5` (`62.43–63.43 s`, 30 fr): low angle behind 6-man southern shield wall watching 4 northern riders charge into lanes (`t062800.jpg`).
  43. `arrow5` (`63.43–64.33 s`, 27 fr): Ren's mounted arrow slams into braced board (`63.959 s`, `t064067.jpg`).
  44. `cut5` (`64.33–65.73 s`, 42 fr): Yul leans deeply out of tall `1.65` saddle (`tilt: -0.5`) cutting **downward** onto `foot3`'s helmet (`64.900 s`, `t064900.jpg`, 3-fr hit-stop); footman drops **where he stands** (`A.collapse`, 0 air frames, `t065333.jpg`).
  45. `bowl8` (`65.73–66.73 s`, 30 fr): galloping horse's shoulder slams `foot0` (`65.733 s`), **throwing him airborne** `1.9 m` (`SF.knockdown`, `t065967.jpg`) into dust (`t066633.jpg`).
  46. `held5` (`66.73–70.07 s`, 100 fr): troopers gallop past (`t067267.jpg`), Yul hauls into dusty sliding stop (`t067900.jpg`) and raises a **40-frame victory rear** (`67.98 s`, `t068533.jpg`, `t069167.jpg`, sword aloft, shouting) before landing (`t069800.jpg`).
- **When to use in a movie:** Cavalry smashing through an infantry shield line and capping the breach with the commander's victory rear.
- **How to reuse in code:** `horseRidingMoves.js:296–369,550–555,566` (`SF.contact` downward helmet cut + `A.collapse` vs `SF.knockdown` horse shoulder throw, `rears` 40-fr hold, background troopers keep galloping past).
- **What the critic checks:** **Physics rule:** sword drops footman on the spot (`A.collapse`, never airborne), horse shoulder throws footman (`SF.knockdown`); tall-horse rider visibly leans down so blade actually contacts helmet; background troopers never freeze dead during `held5`.

### S13. Calm Dismount From a Tall Horse (`off`, `70.07–73.67 s`)
- **Sub-shots & Key Frames (`sheets/12-calm-getting-off-the-captain-s-tall-hors.jpg`):**
  47. `off` (`70.07–71.67 s`, 48 fr): 3/4 near-side medium (generous headroom above `1.65` mount): sword stowed, leg sweeps back over croup (`t070567.jpg`), begins straight-arm flank slide (`t071500.jpg`).
  48. `offClose` (`71.67–73.67 s`, 60 fr): pushes off at straight-arm hang, drops final `0.21 m` under gravity (`72.18 s`), knees flex on landing (`t072400.jpg`), rises and stands beside horse holding reins (`t073300.jpg`).
- **When to use in a movie:** Camp arrival, dismounting to parley, inspect a battlefield, or enter a building from any horse including tall `1.65+` mounts.
- **How to reuse in code:** `horseRidingMoves.js:404–412,557–558` (`R.getOff(horse, rider, path, { at, groundAt })`, extend background routes so other riders don't stop dead).
- **What the critic checks:** Head never clipped at top of frame; hands stay on saddle until push-off; visible gravity drop + knee flexion; horse coat readable in shade (`chestnut`, not black).

### S14. Wartime Quick Armed Dismount Off a Moving Horse (`quickOff`, `73.67–81.07 s`)
- **Sub-shots & Key Frames (`sheets/12-calm-getting-off-the-captain-s-tall-hors.jpg`):**
  49. `hurryOff` (`73.67–77.87 s`, 126 fr): trooper on `1.42` gray gallops in sword-raised (`R.armedCarry`, `t074233.jpg`), pulls into skid (`74.77–76.67 s`), vaults off while moving at `5.19 m/s` (`t075133.jpg`), lands running in `1.00 s` (`76.06 s`, `t076033.jpg`), sprints straight into combat (`t076967.jpg`) while horse stops itself.
  50. `hurryOff2` (`77.87–81.07 s`, 96 fr): Captain Yul on **tall `1.65` chestnut** (`t077867.jpg`) pulls into skid, vaults leg over (`t078800.jpg`), **slides `0.17 m` down tall flank on left hand alone** keeping sword clear (`t079000.jpg`), drops (`5.15 m/s`), lands with deep knee give (`79.27 s`, `1.14 s` total, `t079200.jpg`), and sprints into fight (`t079700.jpg`, `t080600.jpg`).
- **When to use in a movie:** Cavalry leaping off moving horses sword-first into a breach, gate fight, or rescue.
- **How to reuse in code:** `horseRidingMoves.js:420–433,564–565` (pull-up route with `skids`, find frame `speed <= 5.4`, `R.getOff(..., { at, quick: true, armed: true, groundAt, run: { speed: 4.6 } })`, **`R.armedCarry`** before `at` so sword arm doesn't pop).
- **What the critic checks:** Release speed `≤ 6.5 m/s`; smooth `R.armedCarry` entry (no pop) and blade clears horse; tall horse visibly shows one-hand flank slide (`t079000.jpg`); `no-gravity`, `stiff-landing` (`≥ 6 cm` knee give), `foot-slide`, `through-horse` all clean; feet stay inside frame on landing.

---

## Contact Sheet Index (`sheets/`)

| Sheet File | Time Covered (s) | Scenes Shown on Sheet |
| --- | --- | --- |
| `sheets/01-calm-getting-on-a-southern-horse-of-1-22.jpg` | `0.05–5.52` | **S1** (`on`: `on`, `onSeat`) |
| `sheets/02-quick-getting-on-in-a-hurry-as-a-soldier.jpg` | `5.52–12.52` | **S2** (`quickOn`: `hurry`, `hurry2`) |
| `sheets/03-0-three-horses-three-sizes-under-riders-.jpg` | `12.52–17.52` | **S3** (`0`: `sizes`, `pace`) |
| `sheets/04-i-one-horse-four-gaits-walk-31-frames-a-.jpg` | `17.52–26.52` | **S4** (`I`: `walk`, `trot`, `canter`, `gallop`, `hooves`) |
| `sheets/05-ii-a-rider-the-start-the-gallop-at-the-l.jpg` | `26.52–35.12` | **S5** (`II`: `start`, `charge`, `turn`, `stop`, `rear`) |
| `sheets/06-iii-hunted-he-looks-back-ducks-down-besi.jpg` | `35.12–40.12` | **S6** (`III`: `hunted`, `glance`, `drawn`, `duck`, `stuck`) |
| `sheets/07-iv-from-the-saddle-loosed-at-the-top-of-.jpg` | `40.12–46.38` | **S7** (`IVa`: `draw3`, `loose3`, `hit3`), **S8** (`IVb`: `rear3`, `struck4`, `down4`) |
| `sheets/08-v-a-troop-of-ten-nobody-in-step-1-2-leng.jpg` | `46.38–51.18` | **S9** (`V`: `ahead4`, `under4`, `above4`, `wheel4`) |
| `sheets/09-vi-two-riders-at-each-other-the-cut-land.jpg` | `51.18–56.38` | **S10** (`VI`: `closing6`, `face6`, `pass6`, `fall6`, `on6`) |
| `sheets/10-vii-two-groups-meet-and-ride-through-eac.jpg` | `56.38–62.48` | **S11** (`VII`: `groups7`, `fronts7`, `first7`, `clash7`, `after7`) |
| `sheets/11-viii-horse-against-foot-an-arrow-in-a-bo.jpg` | `62.48–70.12` | **S12** (`VIII`: `line5`, `arrow5`, `cut5`, `bowl8`, `held5`) |
| `sheets/12-calm-getting-off-the-captain-s-tall-hors.jpg` | `70.12–81.07` | **S13** (`off`: `off`, `offClose`), **S14** (`quickOff`: `hurryOff`, `hurryOff2`) |

## Body contacts, 2026-12-16 (the scout's INTO / SUNK / WORN: `film/scripts/grip-sweep.mjs`)

Before: WORN 1 (the hunter's quiver 14 cm in the ground at 45.3-46.3 s), SUNK 2 (the hunter's forearm 69 cm at 44.7-45.2 s; the fifth rider's 79 cm at 60.4-60.7 s). After: 0 in view. `cineRide.js` (`unseat`, `finishFall`) is as it was (episodes 2 and 3 and the battle tests use them); the fixes are the test's own (`horseRidingMoves.js`):
- `fallPose(rider, q)` poses a rider off his horse with the fall's keys, lifts what is under the ground (at most 6 cm), then folds an arm that is still under it toward the fold across the chest the fall ends in (the least part of the way that clears), and lifts the rest. Every frame from its own pose. It replaces `poser(rider)(q); R.finishFall(rider, q)` at the four fall sites (`faller`, `hunterFalls`, `s5at`).
- The hunter's quiver comes off his back with the fall (`dropProp(..., { bow: true, to })`, 5 frames after the arrow, `to: lieBeside`, 0.95 m beside his hips) and lies on the ground: a quiver on the back of a man lying on it is in the ground whatever the body does.
- The footmen struck down and bowled over in Act VIII (`footAt`) are lifted by the whole body when it is under (a shin was 32 cm under).
Left: a footman's shield 11 cm in a rider's thigh for one frame at 65.8 s (the ride past).

## The lens and the held pose, 2026-12-17 (the scout's JITTER / STOP / FROZEN: `film/README.md`, `grip-sweep.mjs --lens-only`)

Before: STOP at 11.63 s in "Getting on, quick: a northern soldier..." (the lens at 2.31, 0.82, then 0.01 m/s: the picture's motion 1.8 % -> 0.01 % a frame); FROZEN in "VIII · Bowled over" (foot2, 1 s). After: both 0. `hurry2` followed the horse with `QP[1].sample(Math.min(t, seated + .1))`, a clamp that stops a lens dead. `horseRidingMoves.js` `brake(t, T, w = 10 frames)`: the follow runs on at its pace and is braked to rest over `w` (it rests where the clamp rested, at `T`). Use it for any lens that follows a path to a time and then stands. The footmen of Act VIII held `P.shieldBrace` and a crush blend as bare pose objects after their beats (`then:`); each `then:` is now `A.idle(seed, { base: held pose, kinds: ['shiftFoot', 'glance'], period })`, the idle the same men stand in before their beats.
