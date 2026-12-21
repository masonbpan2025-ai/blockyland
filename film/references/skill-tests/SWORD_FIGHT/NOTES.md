# SWORD_FIGHT: 30 fps Reference Scenes & Reuse Guide

> **This file is in git; the frames it names are not.** Relative paths below (`frames30/`, `sheets/` and the like) are under `outputs/references/skill-tests/SWORD_FIGHT/`. Moved here from there on 2026-12-03 (`film/README.md`, "Where files live").

The closed skill's test drawn from `film/guides/tests/SWORD_FIGHT/skilltest-sword-fight-theater` on 2026-11-29: **799 frames at 30 fps** (`0.00–26.60 s`, `t000000.jpg`–`t026600.jpg`), `1280×720`, `cinema` quality, with Theater act labels.

> **Important sheet note:** The 4 contact sheets group multiple acts together — notably `sheets/02` covers Acts IIb–IId AND IIIa, while `sheets/03` covers Act IIIb AND all of Act IV (the leap-and-board-break one-shot). Use the exact scene windows below (`S1`–`S10`).

**How builders and critics use this file** (`film/guides/SKILL_BUILDER_CRITIC.md` §7, `film/BUILDER_CRITIC.md` §1):
- **Builder:** Build every 1v1 sword or sword-and-shield fight from `S2`–`S10` using `S.swordKit` + `S.standCut` + `S.whatBlowDoes` + `S.goDown` / `S.throwDown` + `fightTier` + `finisherSlowMo` + `twoSharp`. **Never use `kit.deprecated` APIs, never thrust at a shield, never throw a man through the air with a blade, and never let a regular soldier fight on after taking a blade.**
- **Critic:** Compare every duel beat beside `S2`–`S10` at 30 fps (checking middle-of-blade cuts, distinct parry types, zero steel hit-stops, contact-frame dodges, grounded sword drops, and clear weapon visibility).

- **Frames:** `frames30/t<milliseconds>.jpg` (e.g. `t006900.jpg` = `6.900 s`). Inspect frame-by-frame through clashes, binds, dodges, kicks, and the finisher.
- **Guide:** `film/guides/SWORD_FIGHT.md` (read **Known limits** first).
- **Test code:** `src/cinema/skillTests/swordFightStory.js` (Acts I–V), `src/cinema/skillTests/swordFightMoves.js` (blow choreography, solvers, cameras), `src/cinema/skillTests/swordFightFilm.js` (cast, duller `STEEL`, faces, debris, audio).
- **Redraw command:** `node film/scripts/heavy.mjs node film/scripts/theater-samples.mjs film/guides/tests/SWORD_FIGHT/skilltest-sword-fight-theater outputs/references/skill-tests/SWORD_FIGHT --name=SWORD_FIGHT`

---

## Core APIs & Key Known Limits

- **Core module:** `src/cinema/cineSwordFight.js` (built on `src/cinema/cineActing.js` + `src/cinema/cineCamera.js`).
- **Setup & kit:** `createMinecraftSword(..., STEEL)` (`metalness: .26, roughness: .62` avoids sun-bloom glare) + `A.gripAtGuard(weapon)` + `IF.wristFists(fig)` -> `S.swordKit(fig, { hand: 'R'|'L', shield, tall, flat })` giving guards (`guard`, `high`, `low`, `upright`, `drawn`), round-03 cuts (`kit.cuts.<plane>` / `kit.cut(plane, opts)`), parries (`upright`, `low`, `hanging`, `high`, `rising`), bind exits (`throwOff`, `thrown`, `bearDown`, `boardLow`, `boardUp`), `thrust`, `bash`, `takes`.
- **Standing & motion (never hand-type marks):** `S.standCut(attacker, cut, target, { on: 'body'|'board'|'blade', parry, parryAlong, pose, taking, mark, line, ground, ... })` (stands cuts by **middle third `0.3–0.7`**, re-solved 3× via `settle()` so footwork offsets never leave blows short); `S.standFor(...)` for thrusts & bashes; `S.phrase(fig, keys, { t0, life, leads: A.SWING_LEAD })`, `S.blowKeys`, `S.keepBlade`, `S.markPath`, `S.footwork`, `S.aimBoard`.
- **Enforced outcome rules:** `S.whatBlowDoes({ kind, on, weight, hero })`; `S.goDown(fig, blow, { kind: 'fold'|'knees'|'side'|'back'|'guard', ... })` (drops regular soldiers where they stand, 0 air frames); `S.throwDown(fig, blow, ...)` (strictly for kicks, bashes, shoves, heavy-on-board — refuses blades in bodies).
- **Camera, time & VFX:** `hitStop(impacts, { tier: fightTier })` (0 freeze on steel), `finisherSlowMo(impacts)` (15 film fr at 1/5× on `finisher: true`), `impactCam(..., { tier: fightTier })`, `twoSharp(cam, headA, headB)`, `S.createSweep(scene)`, `A.dropPath(...)`.
- **Audit:** `S.auditBlows({ render, blows, fighters, from, to, swords: true })` via `film/scripts/check-film-swords.mjs`.
- **Key Known Limits (`film/guides/SWORD_FIGHT.md`):**
  1. **Close/laid-across cuts vanish from a side lens:** `close: true` cuts lie across the fight line and read end-on from the side (`11.667 s` in `S6`). Film board blocks high/angled (`12.800 s`, `S6`, or `CAMERA_SHOTS` `S18` `board3`) or use long cuts (`22.400 s`).
  2. **Explicit weapon drop time for `kind: 'back'`:** `A.collapse()` only computes `fn.release` for `kind: 'fold'` — for `kind: 'back'` pass explicit release time (`LET_GO`, `swordFightMoves.js:337`) and mark dropped props `userData.compact = false`.
  3. **Dodged cuts & framing safety:** `auditBlows` does not check visual blade clearance on dodges — pad attacker mark ~25–28 cm further back (`R5`, `swordFightMoves.js:131`). Check that raised swords stay inside the letterbox across every frame (e.g. `lean` backed out to `6.8 m`).
  4. **Draw budget & unbuilt features:** Call `compactCast(cast, { rig, skipHidden: true })` (keeping shields non-compact puts Balin over 60 draws). `wounded()` / `hero: true` is untested on film; axes (`swing()` reads blade midpoint, not axe head) need manual tuning; `cineMelee.js` still uses deprecated APIs.

---

## Quick-Lookup Scene Inventory (`S1`–`S10`)

*(No red-badged `BEFORE` controls exist inside this test, though see "Anti-Patterns & Caveats to Avoid" below for 3 legacy compromises inside this bundle and deprecated APIs to avoid.)*

| ID | Reusable Scene | Act / Shots | Time (s) | Frame Range (`frames30/`) | Sheet | Use This Scene When... | Primary API |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **S1** | Solo Sword Flourish *(legacy round 02 — prefer `BODY_ACTING` `S2` for captain flourish)* | Act I (`swing`) | `0.00–3.60` | `t000000`–`t003567` | `sheets/01-...jpg` | Solo warm-up flourish stepping straight into low fighting guard | `S.armed` + `S.phrase` + `S.keepBlade` |
| **S2** | Living Guards, Circling & Pre-Duel Face Close-Ups | Act IIa (`circle`, `faceA`, `faceB`) | `3.60–6.27` | `t003600`–`t006233` | `sheets/01-...jpg` | Duelists sizing each other up, stepping along a circling arc in low guard, intercut with 3/4 resolve/fury close-ups | `A.idle(..., { carry })`, `S.footwork`, `twoSharp`, `faceScript` |
| **S3** | Rapid 3-Cut / 3-Parry Clash Run (0.5 s Burst) | Act IIb (`clashA`, `clashB`) | `6.27–7.33` | `t006267`–`t007300` | `sheets/02-...jpg` | High-tempo exchange between skilled equals: diagonal->upright, level->low, backhand->hanging parries, 7 fr apart, 0 steel freeze | `S.standCut(..., { on: 'blade', parry })`, `fightTier`, `createSweep` |
| **S4** | Overhead on High Parry, 9-Frame Bind, Throw-Off & Stepped-Back Rising Cut | Act IIc (`apart`, `bind`, `off`) | `7.33–8.87` | `t007333`–`t008833` | `sheets/02-...jpg` | Heavy strength-test beat: overhead caught on horizontal forte parry, knees give through 9-fr bind, thrown off, counter-cut dodged by stepping back | `parry: 'high', parryAlong: .32`, `kit.out.throwOff`, `A.dodge({ kind: 'step' })` |
| **S5** | The One Thrust, Swept Up & Past by Rising Parry | Act IId (`thrust`, `after2`) | `8.87–10.20` | `t008867`–`t010167` | `sheets/02-...jpg` | Rare disciplined lunge thrust (keep thrusts ≤ 15% of blows, never at a shield) deflected upward cleanly past the chest | `S.standCut(..., { on: 'blade', parry: 'rising', gap: .92 })` |
| **S6** | Sword vs Shield (Cut Laid Across Board, Leant-Out Neck Cut, Low Leg Sweep) | Act IIIa (`board`, `block`, `lean`, `sweep`) | `10.20–13.07` | `t010200`–`t013033` | `sheets/02-...jpg` | Shield-bearer blocking high & low cuts laid across board (`rebound: true`), intercut with a counter-cut dodged by leaning back | `S.standCut(..., { on: 'board' })`, `rebound: true`, `A.dodge({ kind: 'lean' })` |
| **S7** | What Moves a Man: Shield Bash (1 m Drive) & Front Kick (2.6 m Throw) | Act IIIb (`bash`, `kick`, `up3`) | `13.07–15.20` | `t013067`–`t015167` | `sheets/03-...jpg` | Physically driving or launching an opponent through the air — **the ONLY legal way to throw a fighter** (never with a blade!) | `S.standFor(..., { with: 'board' })`, `A.kick`, `S.throwDown` |
| **S8** | One-Shot Sprint, Leap Over Guard, Skid, Turning Rise & Board-Breaking Overhead | Act IV (`runIn`, `oneShot`, `over4`) | `15.20–20.00` | `t015200`–`t019967` | `sheets/03-...jpg` | Dramatic set-piece shift: leaping over a ducked guard, skidding/pivoting, shattering a shield, knocking bearer onto his back where he stood so he scrambles up | `A.leap`, `S.aimBoard`, `A.collapse({ kind: 'guard', rise })`, `physics.debris` |
| **S9** | Pre-Finisher Close-Ups & Ducked Head-Cut Wind-Up (Duck = Wind-Up) | Act Va (`face5A`, `face5B`, `duck5`) | `20.00–22.17` | `t020000`–`t022133` | `sheets/04-...jpg` | Climax setup where the hero ducks under an over-committed head swing straight into a coiled counter-attack wind-up | `A.dodge({ kind: 'duck', then: false })` -> `heldLow` as `wind` |
| **S10** | Slow-Motion Finishing Chest Cut, Collapse Where He Stands & Dropped Sword | Act Vb (`cut5`, `slow5`, `fallen`, `over`) | `22.17–26.60` | `t022167`–`t026600` | `sheets/04-...jpg` | Decisive lethal slash on a regular soldier: broadside chest cut -> 15-fr 1/5× `finisherSlowMo` -> sword drops -> grounded collapse (0 air frames) -> victor steps over | `S.goDown(..., { kind: 'back' })`, `finisherSlowMo`, `A.dropPath` |

---

## Reusable Scenes — Detailed Reference

### S1. Solo Sword Flourish (Act I, `0.00–3.60 s`)
- **Frames (`sheets/01-i-one-swing-a-flourish-at-nobody-out-thr.jpg`):** Idle (`t000000`–`t001333`), dip (`t001433`), side extension (`t001500`), fist stops beside helmet (`t001633`), 5-fr wrist turn (`t001800`), two-hand belly grip (`t002100`), crouch (`t002233`), turn & step into low guard (`t002933`–`t003467`).
- **When to use in a movie:** Duel warm-up flourish flowing straight into a fighting guard. *(For a dramatic commander/hero flourish facing the lens, prefer **`BODY_ACTING` S2** `7.80–9.07 s`.)*
- **How to reuse in code:** `swordFightMoves.js:83–104,375` (`S.armed`, `S.phrase`, `S.keepBlade`, `S.footwork`).
- **What the critic checks:** Fist stops cleanly before 5-fr blade turn (no `loose-blade`), `keepBlade` stays in plane, living idle before `f40`, blade clears grass.

### S2. Living Guards, Circling & Pre-Duel Face Close-Ups (Act IIa, `3.60–6.27 s`)
- **Sub-shots & Frames (`sheets/01-...jpg`):** `circle` `3.60–5.10 s` (`t003967`–`t005000`: low knee-high orbiting two-shot closing along a polar arc with stepping feet and low swords); `faceA` `5.10–5.70 s` (`t005533`: Balin 3/4 `resolve -> fury`); `faceB` `5.70–6.27 s` (`t006033`: Raider 3/4 `contempt -> fury`, hood sides trimmed back so eyes read cleanly).
- **When to use in a movie:** Sizing-up beat and pre-clash facial tension right before rapid exchanges.
- **How to reuse in code:** `swordFightMoves.js:38–39,114,136–138,356–357,378–380` (`A.idle` with `shiftFoot`/`adjust` + `carry`, `polar()`, `S.footwork`, `twoSharp`, `face()`); `swordFightFilm.js:105,142–143,215` (`expose: true` on `side: 'face'`).
- **What the critic checks:** Neither fighter frozen (`still`), feet plant/step without skating, low guards keep swords clear of faces in close-ups, both faces sharp in two-shot (`twoSharp`).

### S3. Rapid 3-Cut / 3-Parry Clash Run (Act IIb, `6.27–7.33 s`)
- **Sub-shots & Blows (`sheets/02-ii-three-cuts-on-three-parries-in-half-a.jpg`):** `clashA` `6.27–6.83 s` & `clashB` `6.83–7.33 s`. Three contacts 7 frames apart with **0 hit-stop freezes** (`fightTier`), gold sparks, and `createSweep` fans:
  1. `6.667 s` (`t006667.jpg`): Raider **diagonal** cut on Balin's **upright** parry (`0.49` along blade, `77°` edge-first).
  2. `6.900 s` (`t006900.jpg`): Balin **level** riposte (`wind: 1` straight out of parry) on Raider's **low** parry (`0.51` along).
  3. `7.133 s` (`t007133.jpg`): Raider **backhand** riposte (`wind: 1`) on Balin's **hanging** parry (`0.49` along, hilt high, point down).
- **When to use in a movie:** High-tempo opening clash burst between skilled swordsmen.
- **How to reuse in code:** `swordFightMoves.js:113–125,140–152,163–165,381–382` (`S.standCut(..., { on: 'blade', parry: 'upright'|'low'|'hanging' })` inside `settle()`, `inAt(f, m)` puts attacker on mark 5 fr early, `given()` drops defender hips/knees 2 fr after contact, `wind: 1` chains riposte straight out of parry).
- **What the critic checks:** Contacts 4–16 fr apart, middle-third contact (`0.3–0.7`), edge-first (`≥ 60°`), blades within `8 cm`, 3 distinct parry types, zero steel hit-stops, no contact-frame foot sliding.

### S4. Overhead on High Parry, 9-Frame Bind, Throw-Off & Stepped-Back Rising Cut (Act IIc, `7.33–8.87 s`)
- **Sub-shots & Blows (`sheets/02-...jpg`):** `apart` `7.33–7.73 s` (`t007733` brief wide breather); `bind` `7.73–8.37 s` (Raider **overhead** slammed at `8.033 s` `t008033` onto Balin's horizontal **high** forte parry `parryAlong: .32`, knees buckle then press back through 9-fr bind `t008133`–`t008333`); `off` `8.37–8.87 s` (`8.400 s` `t008400` Balin throws bind off up-and-across -> `8.700 s` `t008700` Raider whips rising counter-cut while Balin steps back a pace clearing head by `27 cm`).
- **When to use in a movie:** Power-struggle bind breaking up fast exchanges, transitioning into a footwork-dodged counter-slash.
- **How to reuse in code:** `swordFightMoves.js:126–131,143–156,166–167,383–385` (`parry: 'high', parryAlong: .32`, `KA2.out.throwOff`, `A.dodge({ kind: 'step', then: false })`, pad `R5` +28 cm back so dodged cut visibly clears in side view).
- **What the critic checks:** Defender's knees yield 20–40° during bind (never frozen); `throwOff` clears opponent's head; step-back begins on/before strike's first frame (`late-dodge` = 0) with ≥ 25 cm side clearance; missed cut sweeps ≥ 90° through air.

### S5. The One Thrust, Swept Up & Past (Act IId, `8.87–10.20 s`)
- **Sub-shots & Blow (`sheets/02-...jpg`):** `thrust` `8.87–9.47 s` (wind-up `t009033`, `9.167 s` `t009167` Balin straight-arm horizontal thrust met at `0.59` along blade by Raider's **rising** golden blade `15 cm` short of chest -> swept high over shoulder `t009267`); `after2` `9.47–10.20 s` (`t009967` Raider smirk close-up).
- **When to use in a movie:** Rare disciplined thrust inside a swing-heavy duel (keep thrusts ≤ 15% of blade blows, never at a shield).
- **How to reuse in code:** `swordFightMoves.js:116,133,146,157,168,386–387` (`S.standCut(balin, KA2.blows.thrust.hit, raider, { on: 'blade', parry: 'rising', span: [.5, .7], gap: .92 })`).
- **What the critic checks:** Straight thrust arm (`≤ 20°`) & inline blade (`≤ 10°`); thrust share ≤ 15% of fight; parry meets shaft well clear of defender's chest.

### S6. Sword vs Shield — Board Cuts & Leant-Out Neck Cut (Act IIIa, `10.20–13.07 s`)
- **Sub-shots & Blows (`sheets/02-...jpg`):**
  - `board` `10.20–11.20 s` (`t010567`–`t011133`): 3/4 close-up over Balin's shield rim.
  - `block` `11.20–12.00 s` (`11.667 s` `t011667`): Raider close diagonal laid across braced board -> wood splinters + Balin skids `0.35 m` back (`rebound: true`). *(Note: blade reads end-on from this side angle — see Known limit 1.)*
  - `lean` `12.00–12.53 s` (`12.333 s` `t012267`–`t012333`): Balin level cut at neck; Raider arches back (`A.dodge({ kind: 'lean' })`, `33 cm` clearance) in wide `6.8 m` frame keeping whole raised sword inside letterbox.
  - `sweep` `12.53–13.07 s` (`12.800 s` `t012800`–`t012833`): **steep overhead angle (`h: 3.0 m`) clearly showing golden blade laid flat across Balin's lowered shield (`boardLow`), point past edge.**
- **When to use in a movie:** Shield-bearer blocking high & low cuts intercut with an upper-body lean dodge.
- **How to reuse in code:** `swordFightMoves.js:175–191,200–213,226–228,390–393` (`close: true, across: 3`, `S.standCut(..., { on: 'board' })`, **`rebound: true`** so blade bounces back instead of slicing through board, `A.dodge({ kind: 'lean' })`, dull `STEEL` rim on shield).
- **What the critic checks:** Zero thrusts on boards (`thrust-on-board`), mid-blade meets board `≤ 5 cm` past outer face (`through-guard`), rebound off board, lean dodge starts on/before strike frame 1, raised weapons stay inside frame.

### S7. What Moves a Man — Shield Bash & Front Kick (Act IIIb, `13.07–15.20 s`)
- **Sub-shots & Blows (`sheets/03-iii-what-moves-a-man-the-board-in-his-ch.jpg`):**
  - `bash` `13.07–13.53 s`: `13.333 s` (`t013333`) Balin slams shield face into Raider's chest -> Raider reacts on `FBASH + 1` (`t013400`), skids `1.0 m` back on his feet.
  - `kick` `13.53–14.33 s`: `13.800 s` (`t013800`) Balin plants left sole flat on grass and drives right sole into chest -> **throws** Raider `2.6 m` (`3.85 m` with slide, 5–6 fr airborne) onto his back at `14.000 s` (`t013967`) with sword arm flung wide (`armOut`).
  - `up3` `14.33–15.20 s` (`t014567`–`t015133`): low foreground/background shot over downed Raider toward Balin.
- **When to use in a movie:** Physically driving or throwing an opponent through the air to break a stalemate (**only bashes, kicks, shoves, or horse shoulders may launch a fighter airborne**).
- **How to reuse in code:** `swordFightMoves.js:179–180,192–206,213–232,394–396` (`S.standFor(..., { with: 'board', bite: -.005 })`, `A.kick(balin, { side: 'R', tall: .5 })` + grounded standing-foot prep, `S.throwDown(raider, KICK, { dist: 2.6, apex: .4, slide: .5, from0 })`, `armOut` clears fallen sword from torso).
- **What the critic checks:** Zero pre-contact victim movement (`from0` passed), standing sole flat on grass, kicked man genuinely airborne, fallen weapon clear of torso.

### S8. One-Shot Leap Over Guard, Skid, Turning Rise & Board-Breaking Overhead (Act IV, `15.20–20.00 s`)
- **Sub-shots & Frames (`sheets/03-...jpg`):**
  - `runIn` `15.20–16.13 s` (`t015733`): Dutch-tilted (`0.2 rad`) sprint at lens.
  - `oneShot` `16.13–18.43 s`: continuous 2.3 s one-shot — 16-fr leap (`16.47–17.00 s`, `t016900`) over ducking Balin -> 8-fr low skid (`t017467`, blade `levelled()` above grass) + 9-fr 180° turning rise -> heavy overhead (`18.033 s`, `t018033`) squarely across Balin's roof-sloped board (`S.aimBoard`) -> shield shatters (`18.100 s`, 30 wood/steel debris chunks) -> Balin knocked flat onto his back **where he stood** in 7 fr (`18.267 s`, `t018267`, 0 air frames).
  - `over4` `18.43–20.00 s` (`t018633`–`t019800`): Balin climbs back up to his feet (`18.97 s`) because no blade touched his body.
- **When to use in a movie:** Dramatic mid-duel turning point: acrobatic leap over guard + shattering a shield + knocking defender down so he scrambles up without his board. *(Omit the legacy white shock ring at `18.067 s` in grounded fights — Known limit 5.)*
- **How to reuse in code:** `swordFightMoves.js:238–279,399–413` (`A.leap`, `levelled()`, `S.aimBoard`, `A.collapse(balin, { kind: 'guard', rise: { after: 8, knees: 6, feet: 7, into: liveA } })`, `shieldUp(t)` + `physics.debris`).
- **What the critic checks:** Blade stays above grass on skid (`levelled()`); broken shield stays broken; heavy-on-guard drops bearer on spot (0 air frames) and allows recovery only because no blade hit flesh.

### S9. Pre-Finisher Close-Ups & Ducked Head-Cut Wind-Up (Act Va, `20.00–22.17 s`)
- **Sub-shots & Frames (`sheets/04-v-his-cut-at-the-head-ducked-the-duck-is.jpg`):** `face5A` `20.00–20.90 s` (`t020367` Balin `resolve -> fury`), `face5B` `20.90–21.53 s` (`t020900`–`t021467` Raider `fury -> shout`), `duck5` `21.53–22.17 s` (`22.133 s` `t022133`: Raider swings head-height level cut while Balin drops to `0.6` height in 2 fr clearing blade by `16 cm` and holds coiled low wind-up `heldLow` for 5 fr).
- **When to use in a movie:** Turning an enemy's over-committed head swing directly into the coiled wind-up for the decisive counter-slash.
- **How to reuse in code:** `swordFightMoves.js:286–309,327,416–418` (`A.dodge({ kind: 'duck', then: false })` -> `heldLow` passed straight as `wind` & `from` to the counter-cut).
- **What the critic checks:** Duck starts by strike's first frame; missed head cut aimed at standing head height and carries ≥ 90° through; zero return to standing guard before counter-cut.

### S10. Slow-Motion Finishing Chest Cut, Collapse & Dropped Sword (Act Vb, `22.17–26.60 s`)
- **Sub-shots & Frames (`sheets/04-...jpg`):**
  - `cut5` `22.17–22.43 s` (`22.400 s` `t022400.jpg`): long broadside iron cut across Raider's stooped chest (`0.44` along blade, `3.0 cm` deep) + wide smear fan + cloth burst.
  - `slow5` `22.43–23.41 s` (`t022533`–`t023267`): **15 film frames at 1/5× `finisherSlowMo` (`22.433–22.933 s`)**; Raider's golden sword leaves his hand (`22.600 s`, `t022600`, `A.dropPath`), he stumbles one grounded step back (`t023067`, **0 air frames**), and hits flat on his back at `23.280 s` (`t023267`).
  - `fallen` `23.41–24.78 s` (`t023633`–`t024167`) & `over` `24.78–26.60 s` (`t024700`–`t025800`): Balin steps past (`footwork`, no glide), lowers sword, and turns the short way round (`yawBack`) to look down over the dead raider.
- **When to use in a movie:** Any fatal sword climax on a regular soldier (or duel finale).
- **How to reuse in code:** `swordFightMoves.js:290–341,419–427` (`S.goDown(raider, { kind: 'cut', on: 'body', weight: 3 }, { kind: 'back', at: T_CUT, from, mark, dir, ground })`, `finisherSlowMo`, explicit `LET_GO` + `A.dropPath` twin mesh with `userData.compact = false`, short-way `yawBack`).
- **What the critic checks:** Mid-blade cut (`0.44`) carries `≥ 90°` through (`held-in-body`), `0` air frames (`blade-throw`), regular soldier never fights again (`fights-on`), dropped sword tumbles flat onto grass, 15-fr 1/5× slow-mo (no frozen hit-stop), winner steps cleanly and turns `< 180°`.

---

## Anti-Patterns & Legacy Caveats to Avoid (DO NOT Copy)

1. **`kit.deprecated` APIs (`kit.blows.cut/rise/overhead`, `kit.takes.voided/...`, `S.standFor` for cuts):** Send cuts point-first, hold blades inside bodies, or raise shields behind heads — use `kit.cut()` + `S.standCut()` + `A.dodge()`.
2. **Thrusting at a shield or throwing a man with a blade:** Hard rule violations (`thrust-on-board`, `blade-throw`; see **`BODY_ACTING` B6** `44.57–45.63 s` for a visual comparison).
3. **Regular soldier fighting on after taking a blade (`fights-on`):** Only a story-established `hero: true` with ≥ 20 fr of `A.wounded()` may continue.
4. **Three legacy spots inside this bundle to skip:** side-on `close: true` board framing (`11.20–12.00 s` — use `12.53–13.07 s` or `CAMERA_SHOTS` `S18`), legacy white slam ring (`18.067 s`), Act I flourish (`0.00–3.60 s` — prefer `BODY_ACTING` `S2`), and deprecated `src/cinema/cineMelee.js`.

---

## Contact Sheet Index (`sheets/`)

| Sheet File | Time Covered (s) | Scenes Shown on Sheet |
| --- | --- | --- |
| `sheets/01-i-one-swing-a-flourish-at-nobody-out-thr.jpg` | `0.10–6.30` | **S1** (Act I: `swing`), **S2** (Act IIa: `circle`, `faceA`, `faceB`) |
| `sheets/02-ii-three-cuts-on-three-parries-in-half-a.jpg` | `6.30–13.10` | **S3** (Act IIb: `clashA/B`), **S4** (Act IIc: `apart/bind/off`), **S5** (Act IId: `thrust/after2`), **S6** (Act IIIa: `board/block/lean/sweep`) |
| `sheets/03-iii-what-moves-a-man-the-board-in-his-ch.jpg` | `13.10–20.10` | **S7** (Act IIIb: `bash/kick/up3`), **S8** (Act IV: `runIn/oneShot/over4`) |
| `sheets/04-v-his-cut-at-the-head-ducked-the-duck-is.jpg` | `20.10–26.60` | **S9** (Act Va: `face5A/B`, `duck5`), **S10** (Act Vb: `cut5`, `slow5`, `fallen`, `over`) |
