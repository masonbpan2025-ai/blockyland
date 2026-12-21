# BODY_ACTING: 30 fps Reference Scenes & Reuse Guide

> **This file is in git; the frames it names are not.** Relative paths below (`frames30/`, `sheets/` and the like) are under `outputs/references/skill-tests/BODY_ACTING/`. Moved here from there on 2026-12-03 (`film/README.md`, "Where files live").

The closed skill's test drawn from `film/guides/tests/BODY_ACTING/skilltest-body-acting-theater` on 2026-11-29: **1,478 frames at 30 fps** (`0.00–49.23 s`, `t000000.jpg`–`t049233.jpg`), `1280×720`, `cinema` quality, with Theater act labels.

> **CRITICAL WARNING — MIXED `BEFORE` / `AFTER` SHEETS:** Five contact sheets (`sheets/01`, `03`, `04`, `06`, `10`) mix red-badged **`BEFORE THE FIX`** anti-patterns right next to green-badged **`AFTER THE FIX`** models! Always verify the exact time window below and **never copy `B1`–`B6`**.

> **This skill has a second test since 2026-12-08: arm gestures** (the user: "current arm movement in the movie are often weird and stiff ... Make sure the arm movements used proper rig and the movements are natural"). Everything an EMPTY hand does (a wave, a point at a far or a near thing, a reach, a thing picked up, handed over, drunk from, thrown or caught, a punch, a hand on a shoulder, a prayer, hands over the head in fear, a hand over the eyes, a fist raised) is in `film/references/skill-tests/ARM_ACTING/NOTES.md` (`G1`–`G21`, 1,588 frames under `outputs/references/skill-tests/ARM_ACTING/`), made with `src/cinema/cineGesture.js`. Use those for such moves; this file's `S1`–`S17` stay the model for stances, orders, weapons, runs, landings and the fight basics. `S8` (beckon) and `S11` (shove, grab) here are `cineActing.js` reaches; a new film writes such gestures with the gesture kit. State of the second test: one builder round, no critic, no page checks run.

**How builders and critics use this file** (`film/guides/SKILL_BUILDER_CRITIC.md` §7, `film/BUILDER_CRITIC.md` §1):
- **Builder:** Match every stance, idle, gesture, order, run, leap, fall-in, arm action, swing, combo, dodge, kick, and death collapse in your movie to `S1`–`S17` below, calling `cineActing.js` the way `bodyActingMoves.js` and `bodyActingBasics.js` call it.
- **Critic:** Hold every character pose, hold, weapon carry, run, dodge, kick, and collapse beside `S1`–`S17` (and use `B1`–`B6` to spot stiff stands, robotic timing, bent-elbow reaches/thrusts, and illegal blade throws).

- **Frames:** `frames30/t<milliseconds>.jpg` (e.g. `t008500.jpg` = `8.500 s`). Inspect every frame through swings, leaps, landings, dodges, kicks, and collapses.
- **Guide:** `film/guides/BODY_ACTING.md` (read **Known limits** first).
- **Test code:** `src/cinema/skillTests/bodyActingStory.js` (23 labeled spans across Acts I–VII + 6 BEFORE controls), `src/cinema/skillTests/bodyActingMoves.js` (Acts I–VI), `src/cinema/skillTests/bodyActingBasics.js` (Act VII combat basics), `src/cinema/skillTests/bodyActingFilm.js` (cast, faces, dust, audio).
- **Redraw command:** `node film/scripts/heavy.mjs node film/scripts/theater-samples.mjs film/guides/tests/BODY_ACTING/skilltest-body-acting-theater outputs/references/skill-tests/BODY_ACTING --name=BODY_ACTING`

---

## Core APIs & Key Known Limits

- **Core module:** `src/cinema/cineActing.js`.
- **Poses, idles & arm/blade grammar:** `POSES` (`heroStand`, `restStand`, `shoulderArms`, `crouchReady`, `hunch`, `ready`, `overheadLift/Wind/Hit`, `thrustWind`, `lunge`, `shieldBrace/High/Crush`, `crouchLand`, `slideLow`, `fall`, `leapArch`, …), `posesFor(fig)`, `resolve(fig, mark, pose)` (2-bone leg IK + `levelBoots` + `twoHand` + `grip2`), `gripAtGuard` / `gripAtMiddle` + `IF.wristFists(fig)`, `reach`, `pointArm`, `thrustArm`, `cockArm`, `carryArm`, `holdBlade`, `sameFlat`, `showToLens`.
- **Timing, groups, runs & landings:** `act(fig, { base, beats, leads, parts, life })` (`TIMING` showcase vs `TEMPO.exchange`, `LEAD` vs `SWING_LEAD`), `follow` (capes/plumes/hair), `idle`, `lineup`, `runStyle`, `groupRun`, `landing`, `leap`, `createDust`.
- **Combat body basics (Act VII):** `swing(fig, { plane, close, tall, … })` (7 `SWING_PLANES`), `chain(beats, { at, every: 7 })`, `dodge(fig, { kind: 'step'|'lean'|'turn'|'duck' })`, `kick(fig, { side, tall })`, `collapse(fig, { kind: 'fold'|'knees'|'side'|'back'|'guard' })`, `dropPath`, `wounded`.
- **Audit:** `film/scripts/check-film-acting.mjs [--report] [--before]` (`auditActing`).
- **Key Known Limits (`film/guides/BODY_ACTING.md`):**
  1. **`collapse()` & `kick()` require ground work-rounds:** Copy `grounded`, `lain`, `FACE_ARMS`, `tuck`, `downed`, `bare`, `TALL`, `stepIn` from `bodyActingBasics.js` so knees/toes/heels/forearms don't sink into ground and standing kick feet stay planted (`0–0.4 cm`). `collapse({ kind: 'back' })` has no `fn.release` — specify drop time explicitly.
  2. **Always pair `swing()` and `chain()` with `leads: A.SWING_LEAD`:** Under default `LEAD`, the trunk unwinds early and mid-blade misses by 20–55 cm.
  3. **Do NOT copy Act IV's landing camera (`t016933.jpg`):** `cams.fall` sits 2 m behind Rook's back/cape planks during the squash; film landings from ~30° front on the grounded-hand side, 2.7–3.2 m away at `fov 36`.
  4. **Explicit reach/blade options:** `act()` has no auto-defaults for reaches — pass `over: .03–.06`, `give: .2`, `lead: true` (thrusts), `leads: { ...A.LEAD, elbowR: 2.5 }` (raises), and **no `trail`** on straight-arm points/salutes; wrap blade/elbow changes in `swing: true` or `cock`.
  5. **Heavy run weapon check & checker blind spots:** `runStyle({ carry: 'heavy' })` can swing a mace across the brow on forward strides (`12.13–12.27 s`). `check-film-acting.mjs` checks joint angles, not frame-edge weapon clips (unless `inside: 1`/`with` is declared).

---

## Quick-Lookup Scene Inventory

### Reusable `AFTER` Scenes (`S1`–`S17` — Use These in Movies)

| ID | Reusable Scene | Act | Time (s) | Frame Range (`frames30/`) | Sheet (Safe Tiles Only) | Use This Scene When... | Primary API |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **S1** | Five-Figure Line-Up with Varied Stances & Living Idles | Act I | `2.40–7.80` | `t002400`–`t007767` | `sheets/01-...jpg` *(rows 2–3)* | Introducing a squad/party, briefing line-up, or waiting soldiers at varied heights with living weapon carries | `A.lineup` + `A.posesFor` + `A.follow` |
| **S2** | Captain's Sword Flourish Swing (Helmet Stop -> 5-fr Cock -> 2-Hand Crouch) | Act IIa | `7.80–9.07` | `t007800`–`t009033` | `sheets/02-...jpg` *(tiles 1–4)* | Dramatic commander sword flourish before an order (**preferred over `SWORD_FIGHT` `S1`**) | `A.reach` + `A.holdBlade` + `cock: { to, frames: 5 }` |
| **S3** | Captain's Straight-Arm Levelled Order + Staggered Crowd Answer | Act IIb | `9.07–11.80` | `t009067`–`t011767` | `sheets/02-...jpg` *(tiles 5–12)* | Commander pointing out an objective/charge order followed by troops cheering in distinct, non-unison reactions | `A.showToLens` + `A.sameFlat` + staggered bespoke cheer beats |
| **S4** | Heavy Run at Lens + Sprint, Flat 16-Frame Leap & Two-Handed Slam | Act III | `11.80–14.60` | `t011800`–`t014567` | `sheets/03-...jpg` *(tiles 1–7)* | Heavy brute/boss charging at camera with staggered followers, then flat gap-closing leap + shockwave ground slam | `A.groupRun`, `A.runStyle`, `A.leap` + 3 airborne `act` beats |
| **S5** | Fall-In Drop: Diagonal X -> 2-fr Squash -> Skid -> Pivot-Rise -> Whip Hero Pose | Act IV | `16.60–18.90` | `t016600`–`t018867` | `sheets/04-...jpg` *(tiles 1–6)* | Hero dropping from a wall/roof/cliff into a courtyard ambush and whipping straight into combat guard *(use front-30° cam)* | `A.landing` + `A.act` (`whipWind -> HERO`) + `A.follow` |
| **S6** | One-Shot Probing Thrust + Two-Handed Overhead Raise, Top Drift, Press & Tear-Away | Act V | `20.90–25.30` | `t020900`–`t025267` | `sheets/05-...jpg` *(all 12)* | Two-beat hero attack on a shield-bearer (straight-arm probe -> 2-hand sky raise -> 3-fr chop -> 10-fr press -> tear-away) | `A.thrustArm`, `grip2`, `topTo`, `hitStop` |
| **S7** | Straight-Arm Salute (Sword at Sky, Arm+Blade Inline, Folding Recovery) | Act VI.1 | `27.10–28.80` | `t027100`–`t028767` | `sheets/06-...jpg` *(tiles 6–9)* | Military salute, oath/challenge raising blade straight skyward with zero elbow kink or clock-hand drop | `A.pointArm` + `leads: { elbowR: 2.5, armL: -5 }` |
| **S8** | Beckon Gesture (Gesture Rate — Not a Punch) | Act VI.2 | `28.80–29.90` | `t028800`–`t029867` | `sheets/06-...jpg` *(tiles 10–12)* | "Come here" / "bring it on" taunt, calling someone forward, natural conversational arm gesture | `A.reach` (`reach: 'L'`, 6-fr wind / 5-fr out / 9-fr curl) |
| **S9** | Straight-Arm Thrust (Cocked 105° -> 3-fr Extension -> Opponent Gives Ground) | Act VI.3 | `29.90–31.65` | `t029900`–`t031633` | `sheets/07-...jpg` *(tiles 1–3)* | Clean fencing jab, spear/sword thrust drill, precise horizontal lunge (`lead: true`) | `A.cockArm` + `A.thrustArm` (`thrust: true, lead: true`) |
| **S10** | Two-Handed Overhead Lift (Both Arms Straight, Elbows Drop First) | Act VI.4 | `31.65–33.10` | `t031667`–`t033067` | `sheets/07-...jpg` *(tiles 4–6)* | Heavy two-handed weapon lift settling cleanly into a high guard by dropping elbows first | `A.reach(..., { extend: 1 })` + `twoHand: 1` -> `HIGH_GUARD` |
| **S11** | Straight-Arm Shove & Folding-Elbow IK Forearm Grab + Struggle | Act VI.5 | `33.10–36.10` | `t033100`–`t036067` | `sheets/07-...jpg` *(tiles 7–12)* | Close-quarters shove (120°->5° in 3 fr), wrist/forearm disarm grab with world-pinned IK elbow fold, active wrestling | `A.reach` (`reach: 'L'`) + world `reachL: [x,y,z,k]` IK |
| **S12** | Point vs Slow-Motion Cut on One Cane (Core Blade-Geometry Contrast) | Act VII.1 | `36.10–38.77` | `t036100`–`t038733` | `sheets/08-...jpg` *(tiles 1–7)* | Reference geometry contrasting a tip-on straight thrust (`4°` elbow) against a mid-blade (`0.50`) edge-first cut slicing through a prop | `A.thrustArm` vs `A.swing` + `A.SWING_LEAD` + `slowMo` + `A.dropPath` |
| **S13** | Four Chained Cuts in Four Planes (`chain()`, No Guard Between) | Act VII.2 | `38.77–40.43` | `t038767`–`t040400` | `sheets/08-...jpg` *(tiles 8–12)* | Rapid 4-strike melee flurry (level -> backhand -> rising -> diagonalL, 7 fr apart) where each follow-through winds up the next | `A.swing` + `A.chain(..., { every: 7 })` + `A.SWING_LEAD` |
| **S14** | Three Dodges Against a Mace (`dodge()`: Lean, Turn, Step) | Act VII.3 | `40.43–42.77` | `t040433`–`t042733` | `sheets/09-...jpg` *(tiles 1–7)* | Evasive fighter weaving past heavy/polearm/sword swings with zero pre-strike telegraphing (moves on frame `-3`) | `A.dodge(fig, { kind: 'lean'|'turn'|'step' })` |
| **S15** | Duck, Step-In, Front Kick (`kick()`) & Contact-Frame Reaction (`answer: true`) | Act VII.4 | `42.77–44.57` | `t042767`–`t044533` | `sheets/09-...jpg` *(tiles 8–12)* | Ducking under a head swing, stepping in onto a flat grounded foot, kicking a heavy in the gut with zero pre-contact victim twitch | `A.dodge('duck')` + `A.kick` (`bare()`) + `answer: true` |
| **S16** | Down Where He Stands — Folded Forward (`collapse({ kind: 'fold' })` + `dropPath`) | Act VII.5 | `45.63–46.90` | `t045633`–`t046867` | `sheets/10-...jpg` *(tiles 4–6)* | Lethal slash folding a regular soldier straight down where he stood (`0.16 H` travel, 0 air frames) with sword dropping flat | `A.collapse({ kind: 'fold', drop: true })` + `A.dropPath` + `downed()` |
| **S17** | Down Where He Stands — Stumble-Backwards (`collapse({ kind: 'back' })` + Ending Move) | Act VII.6 | `46.90–49.23` | `t046900`–`t049233` | `sheets/10-...jpg` *(tiles 7–12)* | Lethal slash where victim stumbles backward away from attacker (< 1 H, 0 air frames, axe dropped) and victor lowers sword to end in a move | `A.collapse({ kind: 'back', drop: true })` + `lain` + `LOWERED` |

### `BEFORE` / Anti-Pattern Controls (DO NOT Copy — Critic Failure Benchmarks)

| ID | Control Shot (Red Badge) | Time (s) | Frame Range (`frames30/`) | Sheet & Tiles | What Is Broken | Use Instead |
| --- | --- | --- | --- | --- | --- | --- |
| **B1** | Rig Standing By Itself (`lineBefore`) | `0.00–2.40` | `t000000`–`t002367` | `sheets/01` *(row 1)* | Upright, symmetric, locked-knee, completely motionless statue line-up (`stiff`, `still`) | **S1** (`A.lineup`) |
| **B2** | Fall With Even Timing & Upright Body (`fallBefore`) | `14.60–16.60` | `t014600`–`t016567` | `sheets/03` *(tiles 8–12)* | Drops stiff/upright with linear timing, lands straight-legged with zero squash or skid (`no-squash`, `stiff`) | **S5** (`A.landing`) |
| **B3** | Blow With Even Timing & Upright Body (`blowBefore`) | `18.90–20.90` | `t018900`–`t020867` | `sheets/04` *(tiles 7–12)* | Slow linear wind-up and strike on a rigid upright torso with no anticipation/snap/hold (`no-wind`, `slow`, `no-hold`) | **S6** (`A.act` `TIMING`) |
| **B4** | Sword at Sky on Bent Elbow 62° (`armsBefore` part 1) | `25.30–26.20` | `t025300`–`t026167` | `sheets/06` *(tiles 1–3)* | Round-03 fault: sword raised to sky on an elbow stuck bent at `62°` (`bent-reach`, `locked-elbow`) | **S7** (`A.pointArm`) |
| **B5** | Thrust on Bent Elbow 83°, Blade 45° Off (`armsBefore` part 2) | `26.20–27.10` | `t026200`–`t027067` | `sheets/06` *(tiles 4–5)* | Round-03 fault: thrust on an `83°` bent elbow with blade crooked `45°` off forearm (`bent-reach`, `bent-wrist`) | **S9** (`A.thrustArm` + `lead: true`) |
| **B6** | Body THROWN by a Blade (`thrown`) | `44.57–45.63` | `t044567`–`t045600` | `sheets/10` *(tiles 1–3)* | Diagonal sword cut launches a soldier 1.5 m through the air off his feet (`blade-throw` — blades NEVER throw bodies!) | **S16** (`fold`) or **S17** (`back`) |

---

## Reusable Scenes — Detailed Reference

### S1. Five-Figure Line-Up with Varied Stances & Living Idles (Act I, `2.40–7.80 s`)
- **Frames (`sheets/01`, rows 2–3):** Pass 1 `2.40–5.10 s` (`t003000`–`t004900`); Pass 2 closer right->left `5.10–7.80 s` (`t005567`–`t007467`).
- **What happens:** Five figures staggered in depth at 3 heights (`crouchReady`, `shoulderArms`, `heroStand`, `ready/shieldBrace`, `hunch`) with independent living idles (`reseat`, `heft`, `shiftFoot`, `glance`), swaying capes/hair (`A.follow`), and steady ground-level dolly (`0.34–0.40 m`).
- **When to use:** Squad intros, briefings, pre-battle arrays, waiting guards.
- **How to reuse:** `bodyActingMoves.js:52–72,558–559` (`A.posesFor` + `A.lineup(5, 7, { bases, kinds, looks, arms, carry })` + `A.follow`).
- **Critic checks (vs B1):** No `stiff` stand (`lean ≥ 8°`), no `still` (>8 fr), no `in-step`, no `frozen-elbow`, readable gesture every 2–3 s.

### S2. Captain's Sword Flourish Swing (Act IIa, `7.80–9.07 s`)
- **Frames (`sheets/02`, tiles 1–4):** Bowed stand (`t007967`) -> arm open blade trailing `-82°` (`t008300`) -> fist stops beside helmet (`8.500 s`, `t008500`) -> even 5-fr wrist turn `14–16°/fr` through arm line to `+116°` cock (`t008667`) -> down into two-hand belly crouch (`t008933`, `t009000`).
- **When to use:** Hero/commander sword flourish before giving an order (superior to `SWORD_FIGHT` `S1`).
- **How to reuse:** `bodyActingMoves.js:99–147,155–172` (`A.reach` + `A.holdBlade`, `cock: { to: COCKED, frames: 5 }`, `keepIn: true`, `frameFor` with `also: [...guards, tipIn(...)]`). Requires `IF.wristFists` + `A.gripAtGuard`.
- **Critic checks:** No `loose-blade` drift after fist stop, even `10–20°/fr` cock turn, `act().flips === 0` (`sameFlat`), whole blade & background men inside frame.

### S3. Straight-Arm Levelled Order + Staggered Crowd Answer (Act IIb, `9.07–11.80 s`)
- **Frames (`sheets/02`, tiles 5–12):** `9.333 s` (`t009333`) sword driven dead-straight across frame, held 9 fr (`t009667`) while 4 bank soldiers answer at staggered `7, 11, 16, 22 fr`, swept down (`t009967`–`t010033`); front shot `10.20–11.80 s` (`t010367`–`t011733`) of 4 distinct cheers + distinct ending rests.
- **When to use:** Commander pointing out a target/charge order + troops rallying asynchronously.
- **How to reuse:** `bodyActingMoves.js:148–217,565–572` (`A.sameFlat` + `A.showToLens(..., { arm: true })`, `over: .02, give: .15`, 4 bespoke soldier beat arrays at staggered offsets).
- **Critic checks:** Straight arm (`≤ 20°`), inline blade (`≤ 15°`), hold `≤ 16 fr` ending in a move, zero `in-step` clones.

### S4. Heavy Run at Lens + Flat 16-Frame Leap & Two-Handed Slam (Act III, `11.80–14.60 s`)
- **Frames (`sheets/03`, tiles 1–7):** Run at Dutch-tilted lens `11.80–12.80 s` (`t012100`–`t012500`, 3 out-of-phase followers); side sprint + 16-fr flat leap `13.30–13.83 s` (`t013500` arms wide -> `t013633` up -> `t013700` cocked) -> feet land `t013833` -> mace slams ground 2 fr later `t013900` (2-fr hit-stop, shock ring, dust, victim thrown 1.5 m) -> recovery (`t014100`–`t014500`).
- **When to use:** Heavy brute/boss charge, gap-closing flat leap, shockwave slam (airborne throw valid for slam/shockwave, NOT regular blades).
- **How to reuse:** `bodyActingMoves.js:220–273,574–578` (`A.groupRun`, `A.runStyle`, `A.leap({ air: 16, apexH: .32, ... })` as `base` of 3 airborne `A.act` beats, 2-fr `hitStop`).
- **Critic checks:** Out-of-phase runners, pumping elbows (`frozen-elbow` ≤ 20 fr), flat leap with sky behind hang, weapon lands 2 fr *after* feet on straight arms, landing squash (`knees ≥ 70°`).

### S5. Fall-In Drop: X-Opening, Squash, Skid, Pivot-Rise & Hero Whip (Act IV, `16.60–18.90 s`)
- **Frames (`sheets/04`, tiles 1–6):** 8-fr drop opening into rolled `-0.6 rad` diagonal X (`t016633`–`t016833`) -> bent contact `t016867` -> 2-fr deep squash with left hand grounded `t016933` -> 10-fr skid `t017167` -> 8-fr pivot-rise on planted left foot `t017233`–`t017433` -> 4-fr sword whip into `HERO` (`t017600`, held 20 fr while cape/plume swing on) -> settles into guard (`t018300`–`t018667`).
- **When to use:** Hero drop-in from rooftop/cliff straight into combat stance. *(Do NOT copy `cams.fall` behind back — film landing from 30° front on hand-down side!)*
- **How to reuse:** `bodyActingMoves.js:278–309,609–612` (`A.landing({ hand: 'L', pivot: 'L', roll: -.6, ... })` + `A.act` whip beat + `A.follow`).
- **Critic checks (vs B2):** Bent contact (never straight-legged doll), `knees ≥ 100°` / `hips ≤ 0.45 H`, true diagonal X, planted pivot foot, levelled boots, living hero hold ending in a move.

### S6. One-Shot Probing Thrust + Two-Handed Overhead Raise, Press & Tear-Away (Act V, `20.90–25.30 s`)
- **Frames (`sheets/05`, all 12 tiles):** Straight-arm probing thrust stopped on shield (`21.90 s`, `t021900`) -> 9-fr two-hand raise orbiting behind weapon hip (`t023000`, straight arms apart via `grip2`, blade drifting 28° over 5 fr via `topTo`) -> 3-fr strike (`t023200`, 3-fr hit-stop, 10-fr heavy press `t023367` as Oda skids back) -> tear-away step back (`t023733`–`t025167`).
- **When to use:** Continuous orbiting hero probe + heavy overhead shield-breaker beat.
- **How to reuse:** `bodyActingMoves.js:312–374,605–606` (`A.thrustArm` with `lead: true`, `grip2: [.34, .07]`, `topTo`, `blowStop` 3-fr `hitStop`).
- **Critic checks (vs B3):** Straight thrust arm + inline blade, straight separated arms overhead actively drifting (`topTo`), 3-fr strike, 10-fr press ending in tear-away, camera strictly on striker's side.

### S7–S11. Act VI Arm Grammar Suite (`27.10–36.10 s`, 5 Standalone Shots)
- **S7 — Straight-Arm Salute (`27.10–28.80 s`, `sheets/06` tiles 6–9):** Dip (`t027467`) -> straight arm + sword one line skyward (`27.90 s`, `t027900`, **no trail**, `elbowR: 2.5` lead, free arm back 5 fr later) -> 10-fr hold (`t028233`, `give: .2`) -> elbow folds past chest down (`t028600`). Code: `bodyActingMoves.js:413–420,443–449,598`. Compare vs **B4**.
- **S8 — Beckon Gesture (`28.80–29.90 s`, `sheets/06` tiles 10–12):** Wind (`t029000`) -> 11-fr gesture-rate straight reach (`t029367`, `reach: 'L'`, sword arm counter-swings) -> 9-fr curl back (`t029767`). Code: `bodyActingMoves.js:468–470,504–506,599`.
- **S9 — Straight-Arm Thrust (`29.90–31.65 s`, `sheets/07` tiles 1–3):** Cocked 105° on target line (`t030200`) -> 3-fr horizontal straight extension (`t030700`–`t030733`, `lead: true`, partner gives `0.2 m`) -> folding recovery (`t031233`). Code: `bodyActingMoves.js:422–423,454,475–488,600`. Compare vs **B5**.
- **S10 — Two-Handed Lift (`31.65–33.10 s`, `sheets/07` tiles 4–6):** Low crouch (`t031767`) -> both arms straight overhead for 5 fr (`t032400`) -> elbows drop first into `HIGH_GUARD` (`t032800`). Code: `bodyActingMoves.js:426–430,455,601`.
- **S11 — Straight-Arm Shove & IK Forearm Grab (`33.10–36.10 s`, `sheets/07` tiles 7–12):** Coiled (`t033300`) -> 3-fr straight shove `120°->5°` (`t033533`, recruit jolted `0.28 m` `t033833`) -> straight-arm forearm catch (`t034067`) -> step-in with world-pinned `reachL` IK folding grabbing elbow through live struggle (`t034367`–`t035900`). Code: `bodyActingMoves.js:432–441,456–460,480–533,602`.

### S12–S17. Act VII Combat Body Basics (`36.10–49.23 s`, `bodyActingBasics.js`)
- **S12 — Point vs Slow-Motion Cut on Cane (`36.10–38.77 s`, `sheets/08` tiles 1–7):** Straight thrust stopping tip-on (`36.77 s`, `t036767`, elbow `4°`, blade `1°`) contrasted directly against 1/5× slow-mo diagonal cut (`37.83 s`, `t037833`) slicing with **middle `0.50`** of blade, tip `49 cm` past cane, severing top onto cobbles (`A.dropPath`, `t038133`, `t038500`). Code: `bodyActingBasics.js:56–78,95–110` (`A.swing` + `A.SWING_LEAD`).
- **S13 — Four Chained Cuts in Four Planes (`38.77–40.43 s`, `sheets/08` tiles 8–12):** Four planes 7 fr apart with zero guard reset (`39.233 s` `level` -> `39.467 s` `backhand` -> `39.700 s` `rising` -> `39.933 s` `diagonalL`, `t039233`–`t039933`), slicing cane into 4 tumbling chunks (`t040300`). Code: `bodyActingBasics.js:80–93` (`A.chain(..., { every: 7 })` + `A.SWING_LEAD`, lowest `tall ≥ 0.44`).
- **S14 — Three Mace Dodges (`40.43–42.77 s`, `sheets/09` tiles 1–7):** Against Brakk's mace (`40.967 s` level -> **`lean`** `t040967`; `41.667 s` overhead -> **`turn`** `t041667`; `42.433 s` diagonalR -> **`step`** `t042433`). Every dodge stays motionless until frame `-3` (first strike frame). Code: `bodyActingBasics.js:112–156` (`A.dodge`, camera angled `20°` so sidestep depth reads).
- **S15 — Duck, Step-In, Front Kick & Contact-Frame Reaction (`42.77–44.57 s`, `sheets/09` tiles 8–12):** Deep duck under backhand mace (`43.233 s`, `t043233`) -> 5-fr step-in (`t043400`) -> straight left kick into belly with right standing sole flat on cobbles (`43.567 s`, `t043567`) -> Brakk moves **zero** before contact (`answer: true`), folds & skids `1.3 m` back (`t043767`–`t044433`). Code: `bodyActingBasics.js:158–202` (`A.kick` + `bare()`, `TALL`, `stepIn`, `grounded()`).
- **S16 — Collapse Folded Forward (`45.63–46.90 s`, `sheets/10` tiles 4–6):** Same diagonal cut as **B6** (`46.067 s`, `t046067`), now folding victim straight down on spot (`0.16 H` travel, **0 air frames**, flat by `46.467 s`, `t046333`–`t046733`) with sword dropped via `A.dropPath`. Code: `bodyActingBasics.js:207–225,239–277` (`A.collapse({ kind: 'fold', drop: true })` + `downed()`).
- **S17 — Collapse Stumble-Backwards & Ending Move (`46.90–49.23 s`, `sheets/10` tiles 7–12):** Level cut (`47.333 s`, `t047333`) releases axe on impact, victim stumbles back on grounded feet (`t047500`, **0 air frames**, `< 1 H`), hits flat on back (`47.767 s`, `t047767`–`t047900`) while S16's fallen body persists behind; hero lowers sword (`48.20 s`, `t048267`–`t048667`) to end in a live move. Code: `bodyActingBasics.js:207–208,222–224,239–282` (`A.collapse({ kind: 'back', drop: true })` + `lain` straightening knees on back).

---

## Contact Sheet Index (`sheets/`)

| Sheet File | Time Covered (s) | Safe `AFTER` Scenes vs Red `BEFORE` Controls on Sheet |
| --- | --- | --- |
| `sheets/01-before-the-rig-standing-by-itself-uprigh.jpg` | `0.10–7.80` | **B1** (row 1: DO NOT COPY) · **S1** (rows 2–3: Act I line-up) |
| `sheets/02-ii-the-swing-the-blade-behind-the-travel.jpg` | `7.80–11.90` | **S2** (tiles 1–4: flourish) · **S3** (tiles 5–12: order & staggered crowd answers) |
| `sheets/03-iii-run-at-the-lens-a-long-flat-leap-of-.jpg` | `11.90–16.70` | **S4** (tiles 1–7: run, flat leap & slam) · **B2** (tiles 8–12: DO NOT COPY) |
| `sheets/04-iv-fall-in-an-x-that-opens-squash-in-2-f.jpg` | `16.70–21.00` | **S5** (tiles 1–6: fall-in) · **B3** (tiles 7–12: DO NOT COPY) |
| `sheets/05-v-one-shot-a-thrust-on-a-straight-arm-ra.jpg` | `21.00–25.35` | **S6** (all 12 tiles: Act V thrust + 2-hand overhead raise, press, tear-away) |
| `sheets/06-before-the-two-arms-the-user-pointed-at-.jpg` | `25.35–29.95` | **B4** & **B5** (tiles 1–5: DO NOT COPY) · **S7** (tiles 6–9: salute) · **S8** (tiles 10–12: beckon) |
| `sheets/07-vi-the-thrust-cocked-105-the-point-on-it.jpg` | `29.95–36.15` | **S9** (tiles 1–3: thrust) · **S10** (tiles 4–6: 2-hand lift) · **S11** (tiles 7–12: shove & IK grab) |
| `sheets/08-vii-basics-a-point-the-thrust-on-a-strai.jpg` | `36.15–40.48` | **S12** (tiles 1–7: point vs slow-mo cut) · **S13** (tiles 8–12: 4-plane `chain()`) |
| `sheets/09-vii-out-of-the-way-of-a-mace-a-lean-a-tu.jpg` | `40.48–44.62` | **S14** (tiles 1–7: mace dodges) · **S15** (tiles 8–12: duck + kick + `answer: true`) |
| `sheets/10-before-a-body-thrown-by-a-blade-as-act-i.jpg` | `44.62–49.23` | **B6** (tiles 1–3: DO NOT COPY) · **S16** (tiles 4–6: `fold`) · **S17** (tiles 7–12: `back`) |

## Body contacts, 2026-12-16 (the scout's INTO / SUNK / WORN: `film/scripts/grip-sweep.mjs`)

Before: INTO 5, SUNK 2 in view. After: GRIP, WORN, INTO, SUNK 0 in view. What moved (marks and lanes; no arm was changed):
- **The line-up** (Act I, `bodyActingMoves.js` `LMARK`): the five stand 1.5-1.7 m apart (x -3.2 ... 3.2, with a little depth), not 1.25-1.45: a shield, a board and a fist reached into the next man's arm. The lenses are the same; the framing is the lens's own.
- **Act VI, the grab**: the recruit's `FORCED` stance bends less (`lean .24 -> .15, spine .1 -> .07`) and the sergeant steps in `STEP_IN .26 -> .04` m: the two heads were 22 cm in each other. His fist rides 5 cm higher on the forearm it holds (`forearmOf`: +.12 up). The fist on the forearm is the story's own contact, declared in `bodyActingFilm.js` (`pilot.solidsAllow`, guard1/guard2, `T_GRAB - .15` to `T_GRAB + 2.3`); the heads were measured clear before it was declared.
- **The fallen** (Act VII): `grounded` and `lain` (`bodyActingBasics.js`) read the whole body with `src/cinema/skillTests/bodyGround.js` `lowestBody`, not `A.lowestOf` (legs only): a man laid on his face had his head 40-50 cm under the ground. A down body is lifted by `y` (never `crouch`, which slides a lying body along its axis), and `lain` lays the head level (`lean 0, spine 0, headPitch 0`).
Left, brief (under 0.3 s, so not counted): 13.9 s Brakk's head takes a fist 8 cm (the slam); 43.4-43.5 s the sergeant's blade passes 10 cm into Brakk's head for two frames (the duck).

## The lens and the held pose, 2026-12-17 (the scout's JITTER / STOP / FROZEN: `film/README.md`, `grip-sweep.mjs --lens-only`)

Before: FROZEN in "Before: the rig by itself" (Fenn 1.47 s, Rook, Kes and Oda 2.37 s) and "Before: an even blow, an upright body" (Oda 1.97 s). After: 0, declared in `bodyActingFilm.js` `pilot.stillAllow` (who, from and to the shot's own span, with the why): they are the controls, bodies with no idle laid over a held pose, beside the ones that live. Nothing in the picture changed. The scout's lens notes left (not findings): 2 jolts and 3 jumps, in Acts IV-VII.
