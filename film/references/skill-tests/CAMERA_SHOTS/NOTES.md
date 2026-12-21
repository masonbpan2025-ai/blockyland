# CAMERA_SHOTS: 30 fps Reference Scenes & Reuse Guide

> **This file is in git; the frames it names are not.** Relative paths below (`frames30/`, `sheets/` and the like) are under `outputs/references/skill-tests/CAMERA_SHOTS/`. Moved here from there on 2026-12-03 (`film/README.md`, "Where files live").

The closed skill's test drawn from `film/guides/tests/CAMERA_SHOTS/skilltest-camera-shots-theater` on 2026-11-29 and redrawn on 2026-11-30 after Acts G–H were added: **1,569 frames at 30 fps** (`0.00–52.30 s`, `t000000.jpg`–`t052267.jpg`; `0.00–42.30 s` is the same film as before), `1280×720`, `cinema` quality, with Theater act labels.

**How builders and critics use this file** (`film/guides/SKILL_BUILDER_CRITIC.md` §7, `film/BUILDER_CRITIC.md` §1):
- **Builder:** Match each shot in your movie to a reusable scene (`S1`–`S23`) below, open its `frames30/t<ms>.jpg` at 30 fps, and copy the exact framing/camera calls from the test code. **Never copy the `BEFORE` controls (`B1`–`B4`).**
- **Critic:** Open the matching reusable scene's `frames30/` side by side with the movie's frames to judge whether the movie used the skill at the test's level, and use `B1`–`B4` as failure benchmarks.

- **Frames:** `frames30/t<milliseconds>.jpg` (e.g. `t001000.jpg` = `1.000 s`). For whips, slow-mo, snaps, and blows, inspect every frame.
- **Guide:** `film/guides/CAMERA_SHOTS.md` (read **Known limits** first).
- **Test code:** `src/cinema/skillTests/cameraShotsStory.js` (shot list & timing), `src/cinema/skillTests/cameraShotsFilm.js` (shots 1–16 & A1–A4), `src/cinema/skillTests/cameraShotsFight.js` (Act F sword-fight grammar), `src/cinema/skillTests/cameraShotsAttack.js` (Acts G–H: an attack among many, at most five in focus; its build record `outputs/skill-tests/camera-shots/round-04/DELIVERY.md`).
- **Redraw command:** `node film/scripts/heavy.mjs node film/scripts/theater-samples.mjs film/guides/tests/CAMERA_SHOTS/skilltest-camera-shots-theater outputs/references/skill-tests/CAMERA_SHOTS --name=CAMERA_SHOTS`

---

## Core APIs & Key Known Limits

- **Core modules:** `src/cinema/cineCamera.js` (re-exporting `src/cinema/cineShots.js`), `src/cinema/cineArcherShot.js`, `src/cinema/claudeDirector.js`.
- **Framing & presets:** `frameFor(subject, opts)`, `shotKind(name)` (`twoShot`, `lineUp`, `crowdHold`, `lowHero`, `closeUp`, `travel`, `runAtLens`, `blow`, `flash`), `framedShot({ pose, subject, keys, ease })`, `bestSide(...)`.
- **Camera moves (a hold is never still):** `pushIn`, `truck`, `travelCam`, `snapZoom`, `blowOrbit`, `whipIn`, `whipCam`, `fightWhip`, `wipeAcross`, `whipSmear` (prefer over bare `smearOf`).
- **Focus, time & impacts:** `rackFocus`, `twoSharp`, `sequence`, `flashMontage`, `paceOf`, `FIGHT_PACE`, `impactCam`, `hitStop`, `impactTier` (battles) vs `fightTier` (sword duels: no stop on steel/board), `finisherSlowMo`, `slowMo`, `timeRamp`, `archerShotTimes`, `archerShot`.
- **Checks:** `film/scripts/check-film-camera.mjs`, `check-film-crowdcam.mjs`, `check-film-occlusion.mjs`, `check-film-framing.mjs`, `check-film-scenery.mjs`.
- **Key Known Limits (`film/guides/CAMERA_SHOTS.md`):**
  1. **Use `whipSmear(cam)`, not bare `smearOf(cam)`, on shots containing blows or kicks:** In Theater `cinema` quality, bare `smearOf` smears *any* fast frame (notice 5 ghosts on the sword-shield impact at `t017633.jpg` in `S10`). `whipSmear` scopes smear strictly to whip frames (`S16`).
  2. **Baked physics & blinks under slow motion:** `cineBake.js` cloth/debris stay on film time during `slowMo`/`finisherSlowMo`; blinks stretch 15× (keep blinks out of slow-mo windows); map sound cues with `warp.film(...)`.
  3. **`archerShot` constraints:** Right-handed standing archer only; lenses solved once at full draw; does not track a moving target; at 18 m the pull-out wide makes both figures tiny for ~8 frames (stage target nearer/higher or follow with `arrowCam`).
  4. **`frameFor` & `blowOrbit` caveats:** `frameFor` measures standing feet-to-head (crouches return `fit.short`); `also` keeping background men + raised blade caps hero height at ~70%. In `blowOrbit`, post-strike high views need good ground/figure contrast.
  5. **Fight camera check coverage:** `check-film-camera.mjs` does not yet evaluate `FIGHT_PACE`/`fightTier`, cannot read pixel contrast or thin blades crossing faces, and checks only the first figure in a multi-figure `subject` — always inspect Theater frames visually.
  6. **At most five in focus (`CAMERA_SHOTS.md` §21, 2026-11-30):** every shot of a movie keeps at most five readable figures; the one exception is a short (~2.7 s) wide of a large group all doing one thing, nobody readable, the camera turning on every frame, then a cut in, never while an attack lands. **S2**, **S3**, **S8** and **S9** were made before the rule and show 6–8 readable heads: reuse their camera moves with five or fewer in the lens (fewer men, or the rest behind the depth of field). An attack among many is **S19**–**S23**. `check-film-camera.mjs` knows none of §21: it flags S22's 28° tilt and the mid-shot smears of S20 and S22, which are right.

---

## Quick-Lookup Scene Inventory

### Reusable Scenes (`S1`–`S23` — Use These in Movies)

| ID | Reusable Scene | Time (s) | Frame Range (`frames30/`) | Sheet | Use This Scene When... | Primary API |
| --- | --- | --- | --- | --- | --- | --- |
| **S1** | Held Two-Shot Push-In + Rack Focus (`watch`) | `0.00–2.60` | `t000000`–`t002567` | `sheets/01-...jpg` | Opening a quiet/suspenseful two-shot where focus shifts from a foreground listener to a background character right before they react | `rackFocus(framedShot(...))` + `shotKind('twoShot')` |
| **S2** | Low Shin-Level Line-Up Dolly (`line`) — *over §21’s five in focus: keep ≤5 readable* | `2.60–5.40` | `t002600`–`t005367` | `sheets/01-...jpg` | Introducing a squad, heroic muster, or pre-battle rank showing full-body silhouettes and loadouts | `truck(framedShot(...), { across })` + `shotKind('lineUp')` |
| **S3** | Overhead Company Crane Hold (`crowd`) — *over §21’s five in focus: keep ≤5 readable* | `5.40–7.70` | `t005400`–`t007667` | `sheets/02-...jpg` | Establishing formation depth/numbers briefly after a line-up without letting the camera go dead/still | `truck(framedShot(...), { up, along, pan: 0 })` + `shotKind('crowdHold')` |
| **S4** | Knee-Height Low Hero & Weapon Raise (`hero`) | `7.70–9.00` | `t007700`–`t008967` | `sheets/02-...jpg` | A commander gives a battle order, raises a sword/banner, or delivers an intimidation beat | multi-key `framedShot` + `shotKind('lowHero')` (`weapon: 1`) |
| **S5** | Low Tilted Answer Dolly (`answer`) | `9.00–9.80` | `t009000`–`t009767` | `sheets/02-...jpg` | Cutting immediately from a commander's order to soldiers cheering / raising weapons in reply | `truck(framedShot(...), { across })` (`height: 'shin', tilt: 7`) |
| **S6** | Whip-Pan Cut Landing on a Face -> Charge Pass-By (`whip`) | `9.80–11.40` | `t009800`–`t011367` | `sheets/03-...jpg` | Launching explosively from a muster/order into a full charge without opening on an empty blurred field | `whipIn(travelCam(...), { frames: 11, hold: 1, from })` + `whipSmear` |
| **S7** | Tilted Runner Close-Up -> Internal Whip -> Side Travel with Wipes (`travel`) | `11.40–13.90` | `t011400`–`t013867` | `sheets/03-...jpg` | Tying one hero's determined face directly into the momentum of a running charge in one unbroken shot | `whipCam(framedShot(closeUp), travelCam(...))` + thin foreground posts |
| **S8** | Ground-Level Ahead of the Front Rank (`inside`) — *over §21’s five in focus: keep ≤5 readable* | `13.90–15.10` | `t013900`–`t015067` | `sheets/04-...jpg` | Placing the audience directly in front of an oncoming battle line right before collision | `travelCam(route, { height: .3, ahead: 7, gain: -1.6, tilt: -5 })` |
| **S9** | Ground-Level Tilted Run at the Lens (`atLens`) — *over §21’s five in focus: keep ≤5 readable* | `15.10–16.17` | `t015100`–`t016133` | `sheets/04-...jpg` | Peak intimidation shot of a bruiser, boss, or champion rushing directly into the camera | `travelCam(route, { height: .22, ahead: 9.4, gain: -4.3, tilt: 11 })` |
| **S10** | One-Shot Blow Orbit (`duel`) | `16.17–18.23` | `t016167`–`t018200` | `sheets/04-...jpg` | A signature heavy/overhead blow onto a shield or boss framed in one continuous dynamic orbit | `impactCam(blowOrbit(...), impacts)` |
| **S11** | Hard Cut + 2-Frame Snap Zoom (`snap`) | `18.23–19.43` | `t018233`–`t019400` | `sheets/05-...jpg` | Sudden villain/boss reveal, ambush spotting, or shock punctuation after a hard cut | `snapZoom(pushIn(...), { at: t0 + 10*F, by: .15, frames: 2 })` |
| **S12** | Four-Shot 9-Frame Flash Montage (`flashA`–`flashD`) | `19.43–20.63` | `t019433`–`t020600` | `sheets/05-...jpg` | Rapid climax/battle chaos montage cutting across 4 distinct actions, sizes, and alternating tilts | 4 × 9-fr `pushIn(framedShot(...), { rate: .3 })` + `bestSide` |
| **S13** | The Archer's 4-Beat Sequence (`aim`, `draw`, `loose`, `hit`) | `20.63–26.63` | `t020633`–`t026600` | `sheets/05-...jpg`, `06-...jpg` | Any hero/sniper archery beat: establish target -> tight draw push -> rewind slow-mo release + rack + pull-out -> full-speed impact | `archerShotTimes` + `archerShot` + `createArrowTrail` + `impactCam` |
| **S14** | Tilted Close-Up Push-In (`last`) | `26.63–28.63` | `t026633`–`t028600` | `sheets/06-...jpg` | Heroic breather, post-action smirk/resolve close-up, or scene-ending button | `pushIn(framedShot({ ...shotKind('closeUp') }), { rate: .08 })` |
| **S15** | Both-Sharp 3/4 Fight Two-Shot (`two2`) | `29.70–30.77` | `t029700`–`t030733` | `sheets/07-...jpg` | Any 3/4 close duel or dialogue two-shot where one character stands nearer the lens than the other | `twoSharp(pushIn(...), figA, figB)` |
| **S16** | Short Fight Whip with Scoped Smear (`whip1`–`whip2`) | `30.77–32.10` | `t030767`–`t032067` | `sheets/07-...jpg` | Whipping rapidly from one fighter's face onto their opponent right before a sharp blade clash | `fightWhip(...)` + `whipSmear(cam)` + `fightTier` |
| **S17** | Close Sword-Fight Pace, `fightTier` & Finisher Slow-Mo (`fight1`–`fight5`) | `35.23–38.63` | `t035233`–`t038600` | `sheets/08-...jpg` | Any close 1v1 sword duel: rapid 0.4–0.6 s cuts, zero hit-stop on steel/shields, 15-fr 1/5× slow-mo on the deciding body blow | `FIGHT_PACE`, `fightTier`, `finisherSlowMo`, `twoSharp` |
| **S18** | Blade Across a Board — Visible Angle (`board3`) | `40.23–42.30` | `t040233`–`t042267` | `sheets/09-...jpg` | Showcasing a close diagonal cut laid flat across a defender's shield face so the entire blade reads cleanly | Camera behind attacker, ~41° off fight line on the blade-pointing side |
| **S19** | The Caster Alone: Staff Twirl from the Knee, In and Under (`staff`) | `42.30–43.77` | `t042300`–`t043733` | `sheets/09-...jpg` | The caster's beat before a spell, bolt or blast among many: one figure, close, the crystal and its burst inside the frame | `frameFor(caster, { height: 'knee' })` -> in and under; the kit's twirl (`cineMagicFx.js`) |
| **S20** | Lightning Among Five: Slowed Stroke, Down With It, Bodies Out of Frame (`strike`) | `43.77–46.17` | `t043767`–`t046133` | `sheets/09-...jpg` | A bolt or blast landing among a group: ≤5 in focus, the first instant slowed with the lens on the sky, the lens down with the stroke, the struck thrown out of the frame | `timeRamp` (¼ speed, never caught up) + `impactCam` + `whipSmear(cam, { from, to })` + `blastThrow` |
| **S21** | Fire Thrown, Then the Lens Travels With the Fireball to a White Burst (`throw` + `follow`) | `46.17–47.97` | `t046167`–`t047933` | `sheets/09-...jpg`, `sheets/10-...jpg` | A fireball, bomb or potion thrown into a group: the thrower alone, then travel WITH the projectile; the targets enter only in its last 8 frames; 3 white frames | `frameFor(thrower)` + `arrowCam(fireFlight, …, { mode: 'side' })` |
| **S22** | One Face in Slow Motion, Thrown at the Lens (`slow`) | `47.97–50.03` | `t047967`–`t050000` | `sheets/10-...jpg` | The heart of a blast among many: ONE face, 56 fr at 1/16–1/10, tilted 28°, creeping in, what he holds leaving his hands, then a smeared rush in | `timeRamp` (1/16 -> 1/10, cut) + `whipSmear` + `blown()` |
| **S23** | The Landing at Full Speed (`land`) | `50.03–52.30` | `t050033`–`t052267` | `sheets/10-...jpg` | Closing a slow-motion beat: one figure lands, his weapon and board where they fall, pain then daze, the aftermath behind | `impactCam(camLand, [impact])` + `dropper()` |

### `BEFORE` / Anti-Pattern Controls (DO NOT Copy — Critic Failure Benchmarks)

| ID | Control Shot | Time (s) | Frame Range (`frames30/`) | Sheet | What Is Broken | Use Instead |
| --- | --- | --- | --- | --- | --- | --- |
| **B1** | Soft 3/4 Two-Shot (`two1`) | `28.63–29.70` | `t028633`–`t029667` | `sheets/07-...jpg` | Look's default lens focuses on far fighter and blurs near fighter's head/shoulder | **S15** (`twoSharp`) |
| **B2** | Battle Pace + Steel Hit-Stops (`battle1`–`battle2`) | `32.10–35.23` | `t032100`–`t035200` | `sheets/07-...jpg` | 1.5–1.6 s sluggish wide shots + 2-frame freezes on every steel parry/board block; no finisher slow-mo | **S17** (`FIGHT_PACE` + `fightTier` + `finisherSlowMo`) |
| **B3** | Board Block Viewed Side-On (`board1`) | `38.63–39.43` | `t038633`–`t039400` | `sheets/08-...jpg` | Side profile (`az = π/2`) sees a cross-body cut completely end-on; the blade disappears | **S18** (`board3`) or broadside cut |
| **B4** | Board Block Over Sword Shoulder (`board2`) | `39.43–40.23` | `t039433`–`t040200` | `sheets/09-...jpg` | OTS over attacker's weapon shoulder puts back, head, and sword arm directly in front of the blow | **S18** (`board3`) |
| — | Query `?camera=plain` | all | — | — | Eye-level, 0° tilt, locked camera (`cameraShotsFilm.js:362–368`) used to verify `check-film-camera.mjs` rejects bad framing | `S1`–`S23` |

---

## Reusable Scenes — Detailed Reference

### S1. Held Two-Shot Push-In + Rack Focus (`watch`, Shot 1)
- **Time & Frames:** `0.00–2.60 s` (78 fr). Sheet: `sheets/01-a-hold-is-never-still-push-in-9-a-second.jpg`. Key frames: `t000700.jpg` (Wren sharp foreground-left, Bram soft right), `t001133.jpg` (focus arrived on Bram after 12-fr rack `0.45–0.85 s`), `t001600.jpg` (Bram looks up 5 fr *after* focus lands), `t002500.jpg` (Bram crisp and large; Wren blurred sliver on left edge).
- **What happens on screen:** Low pink-dusk two-shot from under the chins pushing in at ~9%/s. Focus racks from foreground Wren to background Bram over 12 frames at `f/1.2` while the camera gradually shifts its framing onto Bram alone (`t > 1.0 s`). Five frames after focus settles, Bram's eyes and head lift into `notice` -> `alarm`.
- **When to use in a movie:** Quiet openings, lookout/discovery beats, or dialogue turns where attention must transfer from a foreground figure to a background figure right before they react.
- **How to reuse in code:** `cameraShotsFilm.js:298,350`:
  ```js
  rackFocus(framedShot({
    pose: bodies.watch, ease: false,
    subject: t => (t > AT.watch + 1 ? bram : [wren, bram]),
    keys: [
      { t: AT.watch, ...shotKind('twoShot'), size: 1.3, side: -8, x: .05 },
      { t: AT.watch + 2.6, ...shotKind('twoShot'), size: 1.4, side: -8, facing: Math.PI + .025, x: -.15 }
    ]
  }), { from: wren, to: bram, at: AT.watch + .45, frames: 12, fstop: 1.2 })
  ```
- **What the critic checks:** Rack finishes 2–6 frames *before* the far figure reacts; continuous push ≥2%/s (never still); on the final frame the soft foreground head is narrower than the sharp head and ≤15% of frame width (`soft-larger`); `fstop` 1.2–2.2 gives genuine shallow-DOF separation.

### S2. Low Shin-Level Line-Up Dolly (`line`, Shot 2)
- **Time & Frames:** `2.60–5.40 s` (84 fr). Sheet: `sheets/01-a-hold-is-never-still-push-in-9-a-second.jpg`. Key frames: `t002933.jpg` (left end), `t003833.jpg` (centre three), `t004733.jpg`–`t005200.jpg` (sweeping to right end).
- **What happens on screen:** Golden-hour level camera (`0°` tilt) positioned below knee/shin height looking slightly up across a five-figure muster line (with three staggered guards behind). Full figures fill ~67% of height with feet clear above bottom edge and sky above heads while the camera trucks laterally at `0.65 m/s` (~11.6% width/s) from frame 1 to cut.
- **When to use in a movie:** Introducing a team/party, heroic pre-battle muster, or displaying contrasting silhouettes and weapons before action begins.
- **How to reuse in code:** `cameraShotsFilm.js:300,350`:
  ```js
  truck(framedShot({ pose: bodies.muster, subject: [bram, wren, tobb], keys: [{ t: AT.line + 1.4, ...shotKind('lineUp') }] }), { from: AT.line + 1.4, across: .65 })
  ```
- **What the critic checks:** Zero Dutch tilt; lens below knee (`<0.35` subject height); feet not clipped and ~20–25% headroom; steady lateral travel from first frame to last (never eased to rest at cuts).

### S3. Overhead Company Crane Hold (`crowd`, Shot 3)
- **Time & Frames:** `5.40–7.70 s` (69 fr). Sheet: `sheets/02-a-crowd-from-above-the-heads-craning-the.jpg`. Key frames: `t005600.jpg`, `t006700.jpg`, `t007433.jpg`.
- **What happens on screen:** Golden-hour high angle above the company's heads showing both front and back ranks on grass. The camera steadily rises (`up: .45`) and drifts forward (`along: .2`) with `pan: 0` so aim stays locked on the group while the ground flows beneath them.
- **When to use in a movie:** Brief formation-establishing hold showing numbers/depth before a command or charge. Keep crowd wides short and moving (`CAMERA_SHOTS.md` §20) so background figures never read as static statues.
- **How to reuse in code:** `cameraShotsFilm.js:302,350`:
  ```js
  truck(framedShot({ pose: bodies.muster, subject: [bram, ...LINE.filter(f => f !== bram), ...BACK], keys: [{ t: AT.crowd, ...shotKind('crowdHold'), size: .62, side: 6 }] }), { from: AT.crowd + 1.15, up: .45, along: .2, pan: 0 })
  ```
- **What the critic checks:** Even the slowest hold moves ≥2%/s (`up >= 0.35–0.45 m/s` prevents `still`); level horizon (`0°` tilt); no heads clipped at top edge.

### S4. Knee-Height Low Hero & Weapon Raise (`hero`, Shot 4)
- **Time & Frames:** `7.70–9.00 s` (39 fr; weapon raise at `8.100 s`). Sheet: `sheets/02-a-crowd-from-above-the-heads-craning-the.jpg`. Key frames: `t007800.jpg` (bowed stance over lens), `t008167.jpg` (sword whipped skyward, full blade inside frame), `t008533.jpg`–`t008900.jpg` (rapid push-in from `1.0` to `1.5`× height).
- **What happens on screen:** Pink-dusk wide (`fov: 56`) low hero shot from Bram's knee looking steeply up against sky. Bram leans forward and pitches his head down (`lean: .26, headPitch: -.42`) so the low lens sees his shouting face rather than his chin underside. Nine closely spaced keys (`HERO_KEYS`, every 2–6 fr) tilt up with his sword raise so the entire blade tip stays cleanly inside frame while pushing in 1.5×.
- **When to use in a movie:** Battle orders, rallying cries, raising a sword/banner/staff, villain power poses.
- **How to reuse in code:** `cameraShotsFilm.js:181,285–286,308,350`:
  ```js
  const HERO_LENS = { side: 'frontLeft', x: .2, fov: 56 };
  const HERO_KEYS = [[2, 1.0], [6, 1.0], [10, 1.04], [12, 1.08], [14, 1.12], [20, 1.22], [26, 1.32], [32, 1.42], [38, 1.5]];
  framedShot({ pose: bodies.order, subject: bram, ease: false, keys: HERO_KEYS.map(([n, size]) => ({ t: AT.hero + n * F, ...shotKind('lowHero'), ...HERO_LENS, size, weapon: n >= 12 ? 1 : .5 })) })
  ```
- **What the critic checks:** ≥95% of raised weapon stays inside picture throughout `weaponAt` (`weapon-cut`); head pitched down toward low lens (readable face, not chin underside); strong push-in without lagging behind a fast arm raise.

### S5. Low Tilted Answer Dolly (`answer`, Shot 5)
- **Time & Frames:** `9.00–9.80 s` (24 fr). Sheet: `sheets/02-a-crowd-from-above-the-heads-craning-the.jpg`. Key frames: `t009267.jpg`, `t009633.jpg`.
- **What happens on screen:** Crisp 0.8 s pink-dusk shin-level shot (`tilt: 7°`, `side: 'frontRight'`) trucking sideways (`across: .9 m/s`) past cheering soldiers whose weapons go up staggered on frames `3, 9, 6, 13`.
- **When to use in a movie:** Immediate reaction cut answering a commander's order before launching a charge.
- **How to reuse in code:** `cameraShotsFilm.js:310`:
  ```js
  truck(framedShot({ pose: bodies.order, subject: [guards[1], guards[2]], keys: [{ t: AT.answer + 14 * F, size: .7, height: 'shin', side: 'frontRight', tilt: 7, fov: 40, weapon: 1 }] }), { from: AT.answer + .4, across: .9 })
  ```
- **What the critic checks:** Raised weapons stay inside frame (`weapon: 1`), staggered (non-unison) cheer timing, low height (`<0.35`), brisk lateral move.

### S6. Whip-Pan Cut Landing on a Face -> Charge Pass-By (`whip`, Shot 6)
- **Time & Frames:** `9.80–11.40 s` (48 fr; whip settles in 11 fr by `10.200 s`). Sheet: `sheets/03-a-whip-pan-cut-the-cut-on-the-first-fram.jpg`. Key frames: `t009833.jpg` (frame 1: Bram's shouting face fills >60% of frame), `t010000.jpg` (smeared whip-out), `t010333.jpg`–`t011367.jpg` (settled knee-height `travelCam` as runners rush past right-to-left).
- **What happens on screen:** Hard cut onto a tight shouting face (`hold: 1`), immediately followed by an 11-frame smeared whip-out dropping to knee height (`0.45 m`, `tilt: 4°`) between running lanes (`gain: -4.2 m/s`) so the charging squad tears past the lens.
- **When to use in a movie:** Explosive transition from a battle order into a full running charge.
- **How to reuse in code:** `cameraShotsFilm.js:313,357`:
  ```js
  whipIn(
    travelCam(wrenRoute, { side: -1, dist: 2.9, height: .45, ground: GY, lookUp: 1.1, ahead: 2.5, gain: -4.2, aim: .3, fov: 46, tilt: 4, from: AT.whip }),
    { at: AT.whip, frames: 11, hold: 1, from: () => frameFor(bram, { size: 2.6, height: 'chest', side: -32, tilt: 12, fov: 30, x: .05 }) }
  )
  // attach smear: whipSmear(cam) (or smearOf(cam) only when no blow occurs in the shot)
  ```
- **What the critic checks:** Incoming frame 1 shows a readable face ≥60% frame height (`whip-empty` rejects empty-field whips); whip smears and settles within 14 frames; ≥1.2–1.5 m clearance from running lanes so no runner clips the lens.

### S7. Tilted Runner Close-Up -> Internal Whip -> Side Travel with Wipes (`travel`, Shot 7)
- **Time & Frames:** `11.40–13.90 s` (75 fr: close-up 16 fr `11.40–11.93 s`, whip 5 fr `11.93–12.10 s`, side-track `12.10–13.90 s`). Sheet: `sheets/03-a-whip-pan-cut-the-cut-on-the-first-fram.jpg`. Key frames: `t011700.jpg` (10°-tilted close-up on Wren's face), `t012033.jpg` (5-frame smeared whip-out), `t012367.jpg`–`t013733.jpg` (knee-level side-track with blurred red pennant pole wiping past at `t013067.jpg` for 8 fr).
- **What happens on screen:** Connects a tight tilted close-up on a runner's face (from below chin on her non-weapon side so forward lean doesn't show the crown) via a 5-frame `whipCam` to a level knee-height side-track matching the charge's speed while thin foreground poles wipe rapidly across the lens for speed feel.
- **When to use in a movie:** Linking an individual hero's resolve/fury directly into the sweep of a group charge in a single continuous shot.
- **How to reuse in code:** `cameraShotsFilm.js:76–80,290–291,315,357`:
  ```js
  const closeOnRun = framedShot({ pose: t => bodies.charge(t), subject: wren, ease: false, keys: [0, 7, 14, 21, 28].map(n => ({ t: AT.travel + n * F, ...shotKind('closeUp'), height: 1.0, side: -28, x: -.1 })) });
  const besideRun = travelCam(wrenRoute, { side: -1, dist: 7.6, height: .5, ground: GY, lookUp: 1.0, ahead: -1.5, gain: .5, fov: 40, from: AT.travel });
  whipCam(closeOnRun, besideRun, AT.travel + 16 * F, 5 * F)
  ```
- **What the critic checks:** Close-up keyed every ~7 fr (`ease: false`) from below chin on the non-weapon side (matching screen direction of the wide); steady background streaming ≥50% width/s with zero gait bounce; foreground wipe posts stay narrow (<10% width, <9 fr) so occlusion checks stay clean.

### S8. Ground-Level Ahead of the Front Rank (`inside`, Shot 8)
- **Time & Frames:** `13.90–15.10 s` (36 fr). Sheet: `sheets/04-ground-level-ahead-of-the-charge-the-fro.jpg`. Key frames: `t014100.jpg`, `t014467.jpg`, `t014833.jpg`.
- **What happens on screen:** Ground-level (`0.3 m`, `tilt: -5°`) reverse-tracking shot retreating just ahead of the charging front rank (`ahead: 7, gain: -1.6 m/s`) so the entire line fills the frame and looms steadily closer.
- **When to use in a movie:** Showing an oncoming infantry charge head-on right before contact.
- **How to reuse in code:** `cameraShotsFilm.js:317`:
  ```js
  travelCam(wrenRoute, { side: 1, dist: .7, height: .3, ground: GY, lookUp: 1.2, ahead: 7, gain: -1.6, aim: 1, fov: 40, tilt: -5, from: AT.inside })
  ```
- **What the critic checks:** Ground height (`<0.35`), smooth closing without jitter, flowers/tall grass cleared along the lens lane (`cameraShotsFilm.js:50–53`), front-rank faces readable.

### S9. Ground-Level Tilted Run at the Lens (`atLens`, Shot 9)
- **Time & Frames:** `15.10–16.17 s` (32 fr). Sheet: `sheets/04-ground-level-ahead-of-the-charge-the-fro.jpg`. Key frames: `t015200.jpg`, `t015533.jpg`, `t015900.jpg`.
- **What happens on screen:** Pink-dusk ground-level camera (`0.22 m`), tilted `11°` (`fov: 34`), backing slower than the runner (`gain: -4.3 m/s`) so a heavy bruiser swells dramatically toward the camera to ~86% frame height with his weapon held clear of the grass.
- **When to use in a movie:** High-intensity approach of a heavy, champion, or boss charging straight toward the camera right before a duel cut.
- **How to reuse in code:** `cameraShotsFilm.js:319`:
  ```js
  travelCam(holtRoute, { side: 1, dist: .5, height: .22, ground: GY, lookUp: 1.35, ahead: 9.4, gain: -4.3, aim: 1, fov: 34, tilt: 11, from: AT.atLens })
  ```
- **What the critic checks:** Ground height (~0.22 m), `10–12°` Dutch tilt, rapid growth to ~86% height without clipping crown or breaching `>1.6 m` lens clearance.

### S10. One-Shot Blow Orbit (`duel`, Shot 10)
- **Time & Frames:** `16.17–18.23 s` (62 fr; contact `T_BLOW = 17.633 s`). Sheet: `sheets/04-ground-level-ahead-of-the-charge-the-fro.jpg`. Key frames: `t016267.jpg` (3/4 front on attacker's face, `12°` tilt), `t017000.jpg` (orbiting to profile), `t017367.jpg` (ground wide at raise apex: whole blade + defender inside frame), `t017633.jpg` (strike onto shield + 3-fr hit-stop & `impactCam` kick), `t018067.jpg` (high post-strike hold with defender skidding back in dust).
- **What happens on screen:** One continuous dynamic shot orbiting `66°` around the attacker from a tilted face 3/4 out to a ground-level wide framing the full two-handed raise against the sky, then swinging `70°` up and over her head (`h1: 2.55 m`) with her 3-frame strike onto the defender's shield. *(Caveat: `t017633.jpg` shows 5 ghosts because the test used bare `smearOf`; in new movies use `whipSmear` or omit smear on blow-orbit impacts.)*
- **When to use in a movie:** Signature heavy/overhead strike onto a shield or boss where one seamless orbit sells weight and spatial geography.
- **How to reuse in code:** `cameraShotsFilm.js:210–224,323`:
  ```js
  impactCam(blowOrbit(() => ({ x: DUEL.wren.x, y: GY, z: DUEL.wren.z }), {
    at: T_BLOW, side: 'frontLeft', square: 76, orbit: [24, 14], swing: 70, into: [4, -1],
    near: 2.9, wide: 6.9, tight: 3.0, h: .8, low: .22, h1: 2.55,
    lookUp: 1.3, lookWide: 1.75, fov: 42, tilt: 12, drift: 10, from: AT.duel,
    target: () => ({ x: DUEL.tobb.x, y: GY, z: DUEL.tobb.z })
  }), IMPACTS)
  ```
- **What the critic checks:** Attacker's face visible ≥60% of pre-contact frames; whole body & weapon inside picture at raise top (`wholeAt`); lens rises >1.3× attacker height within 8 fr post-contact (`blow-low`); 3-fr hit-stop + directional kick; no impact-frame smear ghosts.

### S11. Hard Cut + 2-Frame Snap Zoom (`snap`, Shot 11)
- **Time & Frames:** `18.23–19.43 s` (36 fr; snap `18.567–18.633 s` = frames 10–12). Sheet: `sheets/05-a-hard-cut-10-frames-then-a-snap-zoom-of.jpg`. Key frames: `t018467.jpg` (10 sharp frames pre-snap), `t018633.jpg` (snapped 15% tighter), `t018867.jpg`–`t019267.jpg` (continued push/arc).
- **What happens on screen:** Backlit knee-height cut onto a waiting bruiser and guards. Holds sharp with a subtle push/arc for 10 frames, then snaps 15% tighter in exactly 2 frames accented by a drum hit.
- **When to use in a movie:** Villain/boss reveal, sudden ambush/reinforcements spotted, shock beat punctuating a hard cut.
- **How to reuse in code:** `cameraShotsFilm.js:325`:
  ```js
  snapZoom(
    pushIn(framedShot({ pose: bodies.gang, subject: [holt, guards[2], guards[3]], keys: [{ t: AT.snap, size: .6, height: 'knee', side: 'frontLeft', fov: 40, x: -.1 }] }), { from: AT.snap, rate: .05, arc: 4 }),
    { at: AT.snap + 10 * F, by: .15, frames: 2 }
  )
  ```
- **What the critic checks:** Clean 10-frame hold before snap, crisp 2-frame ~15% punch (not a sluggish zoom), continuous `pushIn` before and after, low (`knee`) height.

### S12. Four-Shot 9-Frame Flash Montage (`flashA`–`flashD`, Shots 12–15)
- **Time & Frames:** `19.43–20.63 s` (36 fr = 4 × 9 fr @ 0.30 s each):
  - `flashA` (`19.43–19.73 s`, hit fr 7 `19.63 s`): wide (`0.5`), shin, `+8°` tilt, `pinkDusk` — sword up (`t019667.jpg`, sheet `05`).
  - `flashB` (`19.73–20.03 s`, hit fr 5 `19.87 s`): medium (`1.0`), ground, `-8°` tilt, `backlitFire` — mace slam via `bestSide` (`t019900.jpg`, `t019967.jpg` in `frames30/`).
  - `flashC` (`20.03–20.33 s`, hit fr 7 `20.23 s`): close-up (`2.1`), chest, `+6°` tilt, `overcastBattle` — 2-key lunge thrust (`t020067.jpg`, sheet `05`).
  - `flashD` (`20.33–20.63 s`, hit fr 7 `20.53 s`): medium-close (`1.4`), chest, `-7°` tilt, `goldenHour` — shield raised (`t020467.jpg`, sheet `05`).
- **What happens on screen:** Four rapid 9-frame cuts alternating tilts (`+8 / -8 / +6 / -7`), contrasting looks, and >30% size jumps (`0.5 -> 1.0 -> 2.1 -> 1.4`), each pushing rapidly (`rate: .3`) with its peak action landing 2 frames before the cut.
- **When to use in a movie:** Battle-climax hype montage, trailer peaks, rapid simultaneous action across multiple fighters.
- **How to reuse in code:** `cameraShotsFilm.js:234–243,293,331–336`: use `flashMontage(start, flashes)` or 9-frame entries in `sequence()`, `bestSide(...)` for unobstructed weapon side, and wrap each in `pushIn(..., { rate: .3 })`.
- **What the critic checks:** ≥3 consecutive 9-frame shots (isolated `<0.4 s` cuts fail `pace`); neighboring sizes differ >30% (`montage`); face clear on frame 1 (`first-frame`); fast `pushIn` so every 9-frame cut moves.

### S13. The Archer's 4-Beat Sequence (`aim`, `draw`, `loose`, `hit`, Shots A1–A4)
- **Time & Frames:** `20.63–26.63 s` (180 fr across 4 shots; `ARCHER = { distance: 18, speed: 55 }`):
  - **A1 `aim` (`20.63–21.83 s`, 36 fr):** Sheet `05` (`t020867.jpg`, `t021267.jpg`, `t021667.jpg`) — OTS past Galen (left) down the lane to armoured Haldor 18 m off (`across: .22, rate: .06`).
  - **A2 `draw` (`21.83–23.07 s`, 37 fr):** Sheet `05` (`t022067.jpg`, `t022467.jpg`, `t022900.jpg`) — pulls at `21.97 s`, pushes into tight bow-hand/arrow/eye close-up (`fov: 30`), holds 10 fr creeping `15%/s`, releases full-speed at `22.90 s` (4-fr streak), cuts 5 fr later.
  - **A3 `loose` (`23.07–25.70 s`, 79 fr):** Sheet `06` (`t023333.jpg`–`t025633.jpg`) — hard cut **rewinds 5 fr back to release (`22.90 s`)**, runs `1/18 -> 1/12` slow motion for 53 fr (`23.07–24.83 s`) with Galen in left third (`62%` height), racks focus from Galen to the glowing arrow + spark trail (`t024700.jpg`), then pulls out over 18 fr (`24.83–25.43 s`, `smear: 3`) into a wide showing both archer and target while ramping to 1× speed.
  - **A4 `hit` (`25.70–26.63 s`, 28 fr):** Sheet `06` (`t026100.jpg`, `t026567.jpg`) & `t025800.jpg` — cuts 2 fr *before* arrival (`25.78 s`) on the **same side of the line of fire**; arrow flies in from screen-left at full speed, embeds in chest buckle (`t025800.jpg`), triggers 3-fr hit-stop + directional `impactCam` kick as target skids back.
- **When to use in a movie:** Heroic/decisive single-archer sniper shots (also paired with `ARCHERY` Act II).
- **How to reuse in code:** `cameraShotsStory.js:42–43,65–68`; `cameraShotsFilm.js:251–275,338–339,354,357`:
  ```js
  const TM = archerShotTimes({ at: AT.draw, distance: 18, speed: 55 });
  const SEQ = archerShot({ archer: galen, rig: attachBowWithStrings(galen), pose: poseGalen,
    base: { x, z, yaw: archerYaw(from, to), twist: .3, headYaw: .9, headPitch: .04 },
    target: haldor, aim: haldor.props.buckle, times: TM });
  const trail = createArrowTrail(scene);
  // impactCam(SEQ.cams.hit, [SEQ.impact]); shift post-shot audio by SEQ.warp.lost(...)
  ```
- **What the critic checks:** Target established beforehand (`aim`); release ≥8 fr into draw and ≥3 fr before cut; slow-mo rate `1/20–1/11` for ≥30 fr (ref 53) with arrow never leaving frame (`arrow-out`); consistent screen direction across all 4 shots; full-speed arrival with 3-fr hit-stop.

### S14. Tilted Close-Up Push-In (`last`, Shot 16)
- **Time & Frames:** `26.63–28.63 s` (60 fr). Sheet: `sheets/06-back-to-the-release-at-1-18-to-1-12-spee.jpg`. Key frames: `t027033.jpg` (resolve scowl), `t027500.jpg`–`t028433.jpg` (expression eases into smile while pushing in 8%/s).
- **What happens on screen:** Golden-hour chest-level close-up tilted `10°` (`side: 'frontLeft'`, keeping right-hand shouldered sword behind her shoulder and clear of her face), pushing in smoothly at `8%/s`.
- **When to use in a movie:** Post-action breather, character smirk/resolve beat, cliffhanger close-up. (Add `+0.8 s` if it is the final shot of a film so the end fade doesn't swallow the acting.)
- **How to reuse in code:** `cameraShotsFilm.js:341`:
  ```js
  pushIn(framedShot({ pose: bodies.last, subject: wren, keys: [{ t: AT.last + .3, ...shotKind('closeUp'), side: 'frontLeft', x: .12 }] }), { from: AT.last, rate: .08 })
  ```
- **What the critic checks:** Lens below eye (`chest`), `10–13°` Dutch tilt, ~8%/s push-in, face within `72°` of lens, weapon clear of face.

### S15. Both-Sharp 3/4 Fight Two-Shot (`two2`, Act F)
- **Time & Frames:** `29.70–30.77 s` (32 fr). Sheet: `sheets/07-before-a-two-shot-seen-three-quarter-wit.jpg`. Key frames: `t030033.jpg`, `t030600.jpg` (compare directly against `B1` at `t028933.jpg`, `t029500.jpg`).
- **What happens on screen:** Identical 3/4 close two-shot as `B1` (`size: 1.2, height: 'chest', fov: 40, side: -24`), wrapped in `twoSharp`. Both Tobb's nearer helmet/face and Wren's farther face are simultaneously crisp while the background stays softly blurred.
- **When to use in a movie:** Every close 3/4 fight exchange and every 3/4 dialogue two-shot where characters sit at different distances from the lens.
- **How to reuse in code:** `cameraShotsFight.js:188,210`:
  ```js
  twoSharp(pushIn(() => C_TWO, { from: AT.two2, rate: .06, arc: 2 }), FA, FB)
  ```
- **What the critic checks:** Both heads crisp (no soft foreground head); focus solved at harmonic mean of inverse depths with automatic stop-down keeping background separation.

### S16. Short Fight Whip with Scoped Smear (`whip1`–`whip2`, Act F)
- **Time & Frames:** `30.77–32.10 s` (40 fr: `whip1` `30.77–31.17 s` [12 fr] -> `whip2` `31.17–32.10 s` [28 fr]; 6-fr whip `31.17–31.37 s`, blade clash `31.633 s`). Sheet: `sheets/07-before-a-two-shot-seen-three-quarter-wit.jpg` (`t031133.jpg`, `t031700.jpg`) + `frames30/t031233.jpg` (smeared whip frame) & `t031633.jpg` (100% sharp steel clash).
- **What happens on screen:** 12-frame close-up on attacker's face whips horizontally in 6 smeared frames (`pan: 55, up: 4`) onto the opponent right before a sharp steel parry 14 frames later. `whipSmear` restricts motion blur strictly to the 6 whip frames so the blade impact + camera kick render completely crisp.
- **When to use in a movie:** Rapid mid-fight transition between duelists or neighbouring pairs when a blow/kick happens later in the landing shot.
- **How to reuse in code:** `cameraShotsFight.js:205–206,215–216,225`:
  ```js
  whip2: impactCam(fightWhip(hold(C_Z2, AT.whip2, .06, 2), { at: AT.whip2, pan: 55, up: 4 }), impW, { tier: fightTier }),
  // on shot object:
  smear: whipSmear(cams.whip2)
  ```
- **What the critic checks:** Whip finishes in ~6 frames; whip frames visibly smear (`t031233.jpg`); impact/kick frames later in the shot have zero ghosting (`t031633.jpg`); zero hit-stop on steel (`fightTier`).

### S17. Close Sword-Fight Pace, `fightTier` & Finisher Slow-Mo (`fight1`–`fight5`, Act F)
- **Time & Frames:** `35.23–38.63 s` (102 fr across 5 shots, median `0.53 s`; compare against `B2` at `32.10–35.23 s`). Sheet: `sheets/08-f-the-same-exchange-at-the-fight-s-pace-.jpg`:
  - `fight1` (`35.23–35.67 s`, 13 fr): `6°`-tilted close-up on Wren winding up (`t035433.jpg`).
  - `fight2` (`35.67–36.10 s`, 13 fr): low `-5°` two-shot on clash 1 (`35.700 s`, **0 stop on steel**, kick only, `t035800.jpg`).
  - `fight3` (`36.10–36.63 s`, 16 fr): high `+5°` over-heads two-shot clearing shield for cut 2 (`36.233 s`, **0 stop**, `t036133.jpg`, `t036500.jpg`).
  - `fight4` (`36.63–37.23 s`, 18 fr): board-pointing-side angle on shield block (`36.767 s`, **0 stop**, `t036833.jpg`, `t037200.jpg`).
  - `fight5` (`37.23–38.63 s`, 42 fr): `twoSharp` open-side two-shot on deciding chest cut (`37.367 s`), immediately entering **15 film frames of 1/5× `finisherSlowMo`** (`37.40–37.90 s`: `t037433.jpg`, `t037533.jpg`, `t037900.jpg`) ramping back to 1× as victim drops weapons and collapses where he stood (`t038233.jpg`, `t038600.jpg`).
- **When to use in a movie:** Every close 1v1 sword duel or melee exchange after cutting down from a wide (`CAMERA_SHOTS.md` §§19–20).
- **How to reuse in code:** `cameraShotsFight.js:163–164,196–201,212–213,233`:
  ```js
  const stopF = hitStop(impF, { tier: fightTier });
  const slowF = finisherSlowMo(impF);
  // pose exchange at slowF(stopF(t)) - XF; wrap cams with impactCam(..., impF, { tier: fightTier }) and twoSharp(...)
  ```
- **What the critic checks:** `FIGHT_PACE` (0.3–0.8 s median, ≥8 fr, 1 action/shot); zero frozen frames on steel/boards (`fightTier`); 15-fr 1/5× slow-mo on the deciding body blow (`finisherSlowMo`, never a flat freeze); both fighters sharp (`twoSharp`); victim drops where he stands (not thrown airborne).

### S18. Blade Across a Board — Visible Angle (`board3`, Act F)
- **Time & Frames:** `40.23–42.30 s` (62 fr; contact `40.667 s`; until 2026-11-30 the film faded out over its last ~36 fr, `41.5–42.3 s`: the fade is now at the end of Act H, `52.0–52.3 s`). Sheet: `sheets/09-before-the-same-blow-over-the-sword-shou.jpg`. Key frames: `t040533.jpg` (wind-up), `t040767.jpg` & `t041000.jpg` (full blade broadside across Tobb's shield face, Tobb's face clear).
- **What happens on screen:** Camera placed `3.0 m` out, `1.7 m` high, **behind the attacker and ~41° (`0.72 rad`) off the fight line on the side the blade points to**. Unlike `B3` and `B4`, the entire diagonal blade reads clearly across the shield face with no occlusion or end-on foreshortening.
- **When to use in a movie:** Close shield-block showcase beats where a diagonal cut laid across a board must be clearly readable. (Because this angle can cross the 180° line depending on handedness, prefer broadside cuts for standard side two-shots and reserve this camera specifically for board-impact cuts.)
- **How to reuse in code:** `cameraShotsFight.js:199–200,203,214`:
  ```js
  const C_Y3 = shown(fs(F3), Math.PI + .72, 3.0, 1.7, 34); // behind attacker, ~41° off line on blade-pointing side
  board3: pushIn(() => C_Y3, { from: AT.board3, rate: .06, arc: 3 })
  ```
- **What the critic checks:** Entire blade readable flat across shield face on contact frame (`t040767.jpg`) without torso/arm occlusion or end-on collapse; defender's bracing reaction visible.

**Acts G–H (S19–S23), added 2026-11-30:** the magic-vfx test's lightning and fireball attacks staged again to `CAMERA_SHOTS.md` §21 (the user, 2026-11-30: at most five in focus; "use camera techniques like slow motion, zoom in, focus, etc to illustrate some core effects rather than getting a large number of people right"; reference *Tricky Trials* 1:37–1:41 and 1:57–1:59). Approved by the user ("the new camera shots look good"). The sheets show 12 frames across a chapter: for these moving moments read `frames30/` frame by frame, or the builder's one-second sheets of every frame, `outputs/skill-tests/camera-shots/round-04/sheets-fix/act-42s30.jpg` … `act-51s30.jpg`.

### S19. The Caster Alone: Staff Twirl from the Knee, In and Under (`staff`, Act G)
- **Time & Frames:** `42.30–43.77 s` (44 fr). Sheet: `sheets/09-before-the-same-blow-over-the-sword-shou.jpg`. Key frames: `t042433.jpg` (twirl starts, crystal low and lit), `t042633.jpg`–`t042767.jpg` (the lens goes in and under her as she turns), `t042900.jpg`–`t042933.jpg` (the crystal drawn as an arc across the frame), `t043200.jpg`–`t043267.jpg` (staff up, the crystal inside the picture over her head, her eyes lit).
- **What happens on screen:** **One figure in focus** (the witch). The lens starts at her knee (`frameFor`, 40° to her side) and travels in and under her as she turns twice in 24 frames; the staff goes up and its burst stays inside the picture above her head. Nobody else is in the shot: the targets are not shown before the strike.
- **When to use in a movie:** The caster's beat before any spell, bolt or blast that lands among many: show the one who makes the attack alone, close, before you cut to where it lands (`CAMERA_SHOTS.md` §21, Tricky Trials 1:37.733 the thrower).
- **How to reuse in code:** `cameraShotsAttack.js:332–335` (the kit's twirl from `cineMagicFx.js`):
  ```js
  const C_W0 = posed('staff', TW + 2 * F, () => frameFor(WI, { facing: YAW_W, side: -40, size: .7, height: 'knee', fov: 38, tilt: -5, x: .08 }));
  // C_W1: 3.7 m out, 0.32 m up, looking at 3.1 m over her, roll 8°; camStaff mixes C_W0 -> C_W1 over the twirl and pushes in 5%/s
  ```
- **What the critic checks:** 1 in focus; the crystal and its burst inside the frame on every frame; the arc reads as an arc; the move never stops.

### S20. Lightning Among Five: Look Up, Slowed Stroke, Down With It, Bodies Out of Frame (`strike`, Act G)
- **Time & Frames:** `43.77–46.17 s` (72 fr). Sheet: `sheets/09-before-the-same-blow-over-the-sword-shou.jpg`. Key frames: `t044300.jpg`–`t044700.jpg` (five archers, low lens, each looking up his own way: one shades his eyes, one points, one crouches), `t044767.jpg`–`t044967.jpg` (**the first stroke at a quarter speed for 8 frames, the lens still up**: the channel against the sky), `t045000.jpg`–`t045067.jpg` (**the lens comes down with it in 5 smeared frames**), `t045100.jpg`–`t045267.jpg` (the second stroke at full speed; two thrown out of the frame with their bows, the others down; clods in the air), then the lens rises over the scorched ground and holds.
- **What happens on screen:** **At most 5 in focus before the bolt, 2–3 after.** The camera shows the effect: the sky, the stroke, the white flash on the ground, the frame emptied of the men it threw. Each archer answers on his own frame (pain +2 frames on the man beside the strike; fear or surprise at +5, +6, +10, +14), and what he holds leaves his hand. Who is thrown is `blastThrow`'s rule (a bolt is size 0.6: thrown inside 1.56 m, down inside 2.52 m, nobody beyond).
- **When to use in a movie:** Lightning, a sky-strike or any blast that lands among a group: never a wide of the whole army while it lands. A few men close, a slowed first instant, the lens moving with what falls, the men gone from the frame (`CAMERA_SHOTS.md` §21; Tricky Trials 1:57.633–1:59.433).
- **How to reuse in code:** `cameraShotsAttack.js:111–114` (the scene's clock, `timeRamp`, a quarter for the first stroke, never caught up), `:337–345` (`camStrike`: up at the sky, down with the stroke, up over the scorch), `:381` (the smear only on the 5 frames down):
  ```js
  const clock = timeRamp([{ t: SLOW.strike[0], rate: 1 }, { t: SLOW.strike[1], rate: .25 }, { t: SLOW.strike[2], rate: .25 }, { t: SLOW.strike[3], rate: 1 }, ...]);
  strike: impactCam(camStrike, [impacts[0]]),
  SMEAR.strike = whipSmear(camStrike, { from: FS + 5 * F, to: FS + 10 * F });
  ```
- **What the critic checks:** never more than 5 readable figures; the bolt seen (not 16 white frames: the first build's fault); faces change in 4–8 frames with the head, each differently; bows leave the hands; the thrown leave the frame; no one beyond the reach is thrown.
- **Known short (round-04 DELIVERY §6):** the slowed stroke is one frozen line in a pink haze; the scorched-ground hold (`45.70–46.13 s`) is dark, its scar shapeless lumps near the lens.

### S21. Fire Thrown, Then the Lens Travels With the Fireball to a White Burst (`throw` + `follow`, Act H)
- **Time & Frames:** `46.17–47.97 s` (54 fr: `throw` 24, `follow` 30). Sheets: `sheets/09-before-the-same-blow-over-the-sword-shou.jpg` (its first frames), `sheets/10-h-an-attack-among-many-fire-the-lens-tra.jpg`. Key frames: `t046300.jpg`–`t046733.jpg` (the thrower alone from his knee, the ember in his fist, his eyes lit), `t046833.jpg` (release, frame 20), `t046967.jpg`–`t047567.jpg` (**the lens beside the fire at its speed and height**, an empty hazy field), `t047633.jpg`–`t047833.jpg` (the shield men come up from small and soft to big; their boards come up), `t047867.jpg`–`t047933.jpg` (**white for 3 frames**).
- **What happens on screen:** **1 in focus** on the throw; **0 for 6 frames, then at most 4** on the follow. What flies is the subject; the targets enter the frame only in its last 8 frames, already bracing.
- **When to use in a movie:** A thrown fireball, bomb, potion or anything that flies into a group: show the thrower alone, then travel WITH the projectile instead of cutting to a wide of the targets (`CAMERA_SHOTS.md` §21; Tricky Trials 1:37.833–1:39.200: 37 frames with the charge, 4 white).
- **How to reuse in code:** `cameraShotsAttack.js:348–350` (`frameFor` the thrower, the last 4 frames look after the fire), `:353–354` (`arrowCam` on the kit's own lob, `fireFlight` in `cineMagicFx.js`):
  ```js
  const SIDE = arrowCam(t => ball(Math.min(clock(t), TFs - F / 4)), t => { /* the lob's direction, flattened */ }, { mode: 'side', dist: 3.1, up: .3, fov: 46 });
  fx.fire({ ball: .5 })   // the drawn size of the fire in flight (opt-in): a full-size ball fills half the frame this close
  ```
- **What the critic checks:** the release on its frame and the cut 4 frames later; the projectile in the frame and the lens at its speed; at most 5 in focus as the targets come up; the burst white for 2–4 frames.
- **Known short:** the first 16 frames of the follow cross an empty field (nothing big and soft passes in the foreground for speed, as TT's mobs do); the fire in flight is a soft ball of light.

### S22. One Face in Slow Motion, Thrown at the Lens (`slow`, Act H)
- **Time & Frames:** `47.97–50.03 s` (62 fr: 56 at 1/16 rising to 1/10, then 6 back to speed). Sheet: `sheets/10-h-an-attack-among-many-fire-the-lens-tra.jpg`. Key frames: `t047967.jpg` (first frame after the white: the leader in the air, tilted 28°), `t048500.jpg`–`t049300.jpg` (near-still: shock going slowly to fear, his sword and board leaving his hands, the fire under him, four others small and soft behind), `t049900.jpg`–`t050000.jpg` (**the smeared rush in on his face**).
- **What happens on screen:** **1 in focus** (the shield men's leader). The blast throws him FORWARD at a low lens (0.6 m up, ahead of where he flies, on his sword side), rolled 28° and creeping in on film time while the scene's clock is near-still; the last 6 frames rush in on his face, smeared, back to full speed.
- **When to use in a movie:** The heart of any blast among many: instead of a crowd thrown, ONE face (`CAMERA_SHOTS.md` §21; Tricky Trials 1:39.233–1:41.467: 61 frames near-still on one shocked face, tilted about 30°, then a smeared push back to speed). Pick the man the story cares about.
- **How to reuse in code:** `cameraShotsAttack.js:111–114` (`timeRamp`: `{ t: SLOW.face[0], rate: 1/16, cut: true }, { t: SLOW.face[1], rate: 1/10 }, { t: SLOW.face[2], rate: 1 }`), `:356–366` (`camSlow`: the drop under his head shrinks as he nears so his head stays in the frame), `:381` (`whipSmear(camSlow, { from: SLOW.face[1], to: AT.land - F, flow: .6 })`), `blown()` at `:225–250` (a man thrown forward by a blast behind him, on `blastThrow`'s numbers).
- **What the critic checks:** one face, readable, changing slowly (no frozen face, no pop); the tilt 20–35°; what he holds leaves his hands; the others soft; his whole head in the frame until the rush-in; the scene's clock never caught up (`slowMo`/`timeRamp`, never `hitStop`). `check-film-camera.mjs` flags the 28° tilt (its reference is 10–25) and the mid-shot smear as a whip-in without a smear: both are §21's, not faults.
- **Known short:** the frame is thin beside TT's (one man against open sky, no debris hanging round him; the others fly too low to be seen acting); he reads green-teal for the first second (`47.97–48.90 s`) in the fire's glow.

### S23. The Landing at Full Speed (`land`, Act H)
- **Time & Frames:** `50.03–52.30 s` (68 fr; the film's fade at the end). Sheet: `sheets/10-h-an-attack-among-many-fire-the-lens-tra.jpg`. Key frames: `t050067.jpg` (he lands on his front, clods in the air, the fire's column behind), `t050133.jpg`–`t050233.jpg` (his board tumbles in and lands flat in the foreground), `t050800.jpg`–`t051267.jpg` (he pushes up, face to the lens: pain, then dazed).
- **What happens on screen:** **1 in focus.** Full speed, from the ground beside where he comes down; the lens kicked as he lands (`impactCam`); the scorched ground, the column and the debris behind him soft.
- **When to use in a movie:** Closing every slow-motion beat: the landing at full speed, one figure, the effect's aftermath behind him (`CAMERA_SHOTS.md` §21; Tricky Trials 1:41.500–1:41.967).
- **How to reuse in code:** `cameraShotsAttack.js:368–373` (`camLand0`), `:378` (`land: impactCam(camLand0, [impacts[1]])`), `dropper()` at `:283` (what a thrown man held, on `cineActing.dropPath`, a board laid flat).
- **What the critic checks:** full speed (no lingering slow motion); the landing on the ground (no sinking: `grounded()`); his weapon and board where they fell; the face acts pain then daze, not calm.

---

## `BEFORE` / Anti-Pattern Controls (Detailed)

- **B1 (`two1`, `28.63–29.70 s`, `sheets/07-...jpg`, `t028933.jpg`, `t029500.jpg`):** Bare 3/4 two-shot under the look's default lens blurs the nearer fighter's helmet/head. Replaced by **S15** (`twoSharp`).
- **B2 (`battle1`–`battle2`, `32.10–35.23 s`, `sheets/07-...jpg`, `t032233.jpg`–`t035000.jpg`):** Films a 4-blow sword exchange in two slow `1.50–1.63 s` wide shots with 2-frame freezes on every steel/board contact (`hitStop(impB)` battle defaults) and no finisher slow-mo. Replaced by **S17** (`FIGHT_PACE` + `fightTier` + `finisherSlowMo`).
- **B3 (`board1`, `38.63–39.43 s`, `sheets/08-...jpg`, `t038933.jpg`, `t039300.jpg`):** Side profile (`az = π/2`) collapses a cross-body board cut end-on into an unreadable sliver. Replaced by **S18** (`board3`).
- **B4 (`board2`, `39.43–40.23 s`, `sheets/09-...jpg`, `t039567.jpg`–`t040067.jpg`):** Over-the-sword-shoulder angle (`az = π - 0.5`) hides the strike behind the attacker's back, head, and right arm. Replaced by **S18** (`board3`).

---

## Contact Sheet Index (`sheets/`)

| Sheet File | Time Covered (s) | Scenes Shown on Sheet |
| --- | --- | --- |
| `sheets/01-a-hold-is-never-still-push-in-9-a-second.jpg` | `0.02–5.42` | **S1** (`watch`), **S2** (`line`) |
| `sheets/02-a-crowd-from-above-the-heads-craning-the.jpg` | `5.42–9.82` | **S3** (`crowd`), **S4** (`hero`), **S5** (`answer`) |
| `sheets/03-a-whip-pan-cut-the-cut-on-the-first-fram.jpg` | `9.82–13.92` | **S6** (`whip`), **S7** (`travel`) |
| `sheets/04-ground-level-ahead-of-the-charge-the-fro.jpg` | `13.92–18.25` | **S8** (`inside`), **S9** (`atLens`), **S10** (`duel`) |
| `sheets/05-a-hard-cut-10-frames-then-a-snap-zoom-of.jpg` | `18.25–23.09` | **S11** (`snap`), **S12** (`flashA/C/D`; inspect `flashB` in `frames30/`), **S13** (`aim`, `draw`) |
| `sheets/06-back-to-the-release-at-1-18-to-1-12-spee.jpg` | `23.09–28.66` | **S13** (`loose`, `hit`), **S14** (`last`) |
| `sheets/07-before-a-two-shot-seen-three-quarter-wit.jpg` | `28.66–35.26` | **B1** (`two1`), **S15** (`two2`), **S16** (`whip1`–`whip2`), **B2** (`battle1`–`battle2`) |
| `sheets/08-f-the-same-exchange-at-the-fight-s-pace-.jpg` | `35.26–39.46` | **S17** (`fight1`–`fight5`), **B3** (`board1`) |
| `sheets/09-before-the-same-blow-over-the-sword-shou.jpg` | `39.46–46.20` | **B4** (`board2`), **S18** (`board3`), **S19** (`staff`), **S20** (`strike`), first frames of **S21** (`throw`) |
| `sheets/10-h-an-attack-among-many-fire-the-lens-tra.jpg` | `46.20–52.30` | **S21** (`throw`, `follow`), **S22** (`slow`), **S23** (`land`) |

## Body contacts, 2026-12-16 (the scout's INTO / SUNK / WORN: `film/scripts/grip-sweep.mjs`)

Before: INTO 2, SUNK 1 in view. After: all 0 in view. The muster (the line-up shots "2 The line" and "3 The company", `cameraShotsFilm.js` `LMARK`) has the five 1.5-1.7 m apart, the same as BODY_ACTING S1 (a shield and a fist reached into the next man). The attack act's fallen (`cameraShotsAttack.js` `grounded`, `lain`) are grounded by the whole body (`bodyGround.js` `lowestBody`, raised only, so a landing's bounce is kept) and lain with the head level: a man felled on his face had his head 40 cm under. Left, brief or small (not counted): a one-frame blade through a head at 41.27 s ("a blade across a board", the fight act's blow, 15 cm), a shin 15 cm into a chest at 49.5-49.8 s (Song, 19% of the picture), and two far archers whose forearm is under the ground in the blast's tumble (45.1 s; 48-49.8 s, 19%).
