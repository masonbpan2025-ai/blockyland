# CINEMATIC_LOOK: 30 fps Reference Scenes & Reuse Guide

> **This file is in git; the frames it names are not.** Relative paths below (`frames30/`, `sheets/` and the like) are under `outputs/references/skill-tests/CINEMATIC_LOOK/`. Moved here from there on 2026-12-03 (`film/README.md`, "Where files live").

The closed skill's test drawn from `film/guides/tests/CINEMATIC_LOOK/skilltest-cinematic-look-theater` on 2026-11-29: **2,143 frames at 30 fps** (`0.00–71.40 s`, `t000000.jpg`–`t071400.jpg`; story authored at 24 fps), `1280×720`, `cinema` quality, with Theater act labels.

> **Important sheet note:** `sheets/01-before-the-plain-day.jpg` collapses the entire `0.00–39.00 s` half (20 distinct shots across 7 looks + 2 BEFORE controls!) into 12 frames and completely skips 9 shots. Always open the specific `frames30/t<ms>.jpg` stills listed below for each reusable scene.

**How builders and critics use this file** (`film/guides/SKILL_BUILDER_CRITIC.md` §7, `film/BUILDER_CRITIC.md` §1):
- **Builder:** **Default to `natural` (`N1`–`N7`) for every scene.** Only pick a named dramatic look (`L1`–`L6`) if your scene's physical setup strongly matches its `LOOK_ASSUMES` requirement (e.g. actual fires or lamps behind the cast for `backlitFire`/`blueNight`/`duskSmoke`). **Never copy `B1`–`B3`.**
- **Critic:** Verify every shot uses `natural` (or a physically justified named look with declared `sources`), check Theater `Cinema` preset frames side-by-side against the matching `frames30/t<ms>.jpg`, and reject any unmotivated outline rim (`B3`).

- **Frames:** `frames30/t<milliseconds>.jpg` (e.g. `t040200.jpg` = `40.200 s`).
- **Guide:** `film/guides/CINEMATIC_LOOK.md` (read **Known limits** first).
- **Test code:** `src/cinema/skillTests/cinematicLookStory.js` (36 `ACTS`), `src/cinema/skillTests/cinematicLookFilm.js` (looks, practicals, cameras), `src/cinema/cineLook.js`.
- **Redraw command:** `node film/scripts/heavy.mjs node film/scripts/theater-samples.mjs film/guides/tests/CINEMATIC_LOOK/skilltest-cinematic-look-theater outputs/references/skill-tests/CINEMATIC_LOOK --name=CINEMATIC_LOOK`

---

## Core APIs & Key Known Limits

- **Core module:** `src/cinema/cineLook.js`.
- **Setup:** `const rig = createLookRig(stage, { default: 'natural' });` (after `addSkyAndHorizon`), then wrap shots with `rig.shots(list)` (auto-attaches DOF focus/blur by shot size) and `compactCast(cast, { rig })` for Theater Mode. Set `stage.lookPass = id => PLANTS.has(id)` so plants don't block the key ray.
- **Default look (`natural`):**
  - **Keep film's own light:** `{ name: 'natural', subject }` (no `time`, no `sun`; check `!rig.keeps?.(shot, t)` in `light()`). Adds DOF, subtle sky fill, and Theater close-up shadow fitting without changing the authored lighting.
  - **Time/environment presets:** `{ name: 'natural', subject, time: 'day' | 'overcast' | 'dusk' | 'night' | 'interior', sun?: [x,y,z], sources?: [...] }`. Up to 2 strongest local `sources` physically light the facing side. Shader outline rim band is **OFF by default** in `natural` (`cineLook.js:343–346`; opt in with `edge: true` only when a declared source sits ≥100° behind subject).
- **Named dramatic looks (`LOOKS`):** `goldenHour`, `pinkDusk`, `duskSmoke`, `backlitFire`, `blueNight`, `overcastBattle`, `neutral` (customise with `withLook()`, blend with `mixLooks()`). **`duskSmoke`, `backlitFire`, and `blueNight` REQUIRE declared `sources: [...]` behind the subject** (via `rig.practical(...)`) or `check-film-look.mjs` faults `unmotivated-rim`.
- **Checks:** `film/scripts/check-film-look.mjs` (`--theater` + export), `createLookProbe`.
- **Key Known Limits (`film/guides/CINEMATIC_LOOK.md`):**
  1. **Named-look readiness tiers:** Ready: `natural` (default), `goldenHour`, `neutral` (with `side: 'face'`), `overcastBattle` (wides/walks). Use with care: `duskSmoke` (pass `rim: { edge: .3 }` so dark hair doesn't get a red ring), `blueNight` (lamp mist reaches ~6 blocks -> place a lantern behind every ~2nd figure; legs darken; backlit helmet planes can outshine faces in close-ups), `backlitFire` (wide/medium in `Cinema` preset only; close-ups have flat cheeks 1.0–1.2). Avoid for close/mediums: `pinkDusk` (shades violet -> use `natural` `dusk` or `duskSmoke`).
  2. **Close-ups & two-shots:** Always pass `side: 'face'` in close-ups (sampled on frame 1 of the shot). For dark skins or two characters facing each other, keep key within 20° of lens and add warm `bounce: { color: '#f2c8a8', intensity: .9..1.2, az: 14..20, el: -10..-8 }`. Never override `key` and `fill` together on a shot object — use `withLook()`.
  3. **Nose shadow & skin/steel warmth:** Under a 62–68° side key a box nose shadows the mouth (bring `key: { az: 32..60 }` or use `faceKey`); `goldenHour` pushes lit skin warm-orange and warms steel.
  4. **Always inspect in Theater `Cinema` preset:** `Fast` disables volumetric air, gather DOF, and close-up shadow fitting; `check-film-look.mjs` cannot spot red rim lines, violet shade, black planes, or non-subject faces visually.

---

## Quick-Lookup Scene Inventory

### Part A — Default `natural` Look (`N1`–`N7` — Always Start Here!)

| ID | Reusable Scene | Time (s) | Frame Range (`frames30/`) | Sheet | Use This Scene When... | Primary Look Call |
| --- | --- | --- | --- | --- | --- | --- |
| **N1** | `natural`: Plain Day (close-up & medium) | `39.00–43.00` | `t039000`–`t042967` | `sheets/02-...jpg` | Any normal sunny outdoor dialogue, travel, camp, or battle without golden-hour drama | `{ name: 'natural', subject, time: 'day' }` |
| **N2** | `natural`: Overcast Day (close-up & medium) | `43.00–47.00` | `t043000`–`t046967` | `sheets/03-...jpg` | Cloudy days, somber marches, tense outdoor parleys without harsh sunlight or thick rose fog | `{ name: 'natural', subject, time: 'overcast' }` |
| **N3** | `natural`: Dusk (close-up & medium) | `47.00–51.00` | `t047000`–`t050967` | `sheets/04-...jpg` | Normal late-afternoon/twilight dialogue or camp close-ups/mediums (preferred over `pinkDusk`!) | `{ name: 'natural', subject, time: 'dusk' }` |
| **N4** | `natural`: Plain Night, No Source (close-up, medium & direct fix vs `blueNight`) | `51.00–55.00`, `65.20–67.40` | `t051000`–`t054967`, `t065200`–`t067367` | `sheets/05-...jpg`, `08-...jpg` (bottom) | **Every ordinary night scene without lamps/fires behind the actors** (forest, ambush, night watch, dark road) | `{ name: 'natural', subject, time: 'night' }` |
| **N5** | `natural`: Night with One Local Source (Torch to Left, close-up & medium) | `55.00–59.00` | `t055000`–`t058967` | `sheets/06-...jpg` | Campfire/torchlit night conversations, guard posts with 1–2 lanterns, caves/dungeons with wall torches | `{ name: 'natural', subject, time: 'night', sources: [TORCH] }` |
| **N6** | `natural`: Interior Room by a Window (close-up & medium) | `59.00–63.00` | `t059000`–`t062967` | `sheets/07-...jpg` | Any indoor room, tavern, hall, cabin, or corridor lit by windows, hearths, or indoor lanterns | `{ name: 'natural', subject, time: 'interior', sources: [WINDOW] }` |
| **N7** | `natural`: Keeping the Film's Own Light (close-up & medium) | `67.40–71.40` | `t067400`–`t071400` | `sheets/09-...jpg` | Upgrading an existing film's custom `applyLook()` onto the cinematic rig for DOF + clean close-up shadows without altering its palette | `{ name: 'natural', subject }` (no `time`/`sun`, `!rig.keeps?.(...)`) |

### Part B — Named Dramatic Looks (`L1`–`L6` — Use ONLY on a Strong Physical Match!)

| ID | Reusable Look Scene | Time (s) | Key Frames (`frames30/`) | Sheet | Use ONLY When... | Primary Look Call |
| --- | --- | --- | --- | --- | --- | --- |
| **L1** | `goldenHour` (medium, close-up, line-up dolly) | `2.00–8.60` | `t003100`, `t005200`, `t007800` | `sheets/01-...jpg` *(partial)* | Heroic outdoor dawn/late-afternoon sun with warm-key / cool-shadow contrast (arrivals, line-ups, farewells) | `{ name: 'goldenHour', subject, side: 'face', key: { az: 52..60 } }` |
| **L2** | `duskSmoke` (fire behind two-shot) & `pinkDusk` (walk & wide) | `8.60–14.80` | `t009800` (`duskSmoke`), `t012000`, `t013900` | `sheets/01-...jpg` *(partial)* | `duskSmoke`: fire + smoke directly behind two figures at dusk (needs `sources`). `pinkDusk`: wide twilight establishing shots only | `{ name: 'duskSmoke', rim: { edge: .3 }, sources: [camp.lamp] }` / `{ name: 'pinkDusk' }` |
| **L3** | `backlitFire` (rank wide, medium, close-up) | `14.80–20.80` | `t016000`, `t018200`, `t019900` | `sheets/01-...jpg` *(partial)* | Blazing watch fires, explosions, or a burning city directly **behind** the cast in wide/medium shots (`Cinema` preset) | `{ name: 'backlitFire', subject, sources: FIRES }` |
| **L4** | `blueNight` with Motivated Lamps Behind (rank, close-up, low wide) | `22.60–28.60` | `t023800`, `t025900`, `t027600` | `sheets/01-...jpg` *(partial)* | Night scene WITH warm glowing lanterns/fires placed low **behind** figures in mist (gates, lantern-lit ranks) | `{ name: 'blueNight', subject, sources: lamps }` (`LOOKS.blueNight.practical`) |
| **L5** | `overcastBattle` (walk into fog, medium, close-up) | `28.60–34.60` | `t029800`, `t031900`, `t033700` | `sheets/01-...jpg` *(partial)* | Thick battlefield fog/mist with a faint dusty-rose horizon glow (ominous approaches, armies in mist) | `{ name: 'overcastBattle', subject, haze: { from: 3 } }` |
| **L6** | `neutral` (close-up, medium, wide) | `34.60–39.00` | `t035300`, `t036700`, `t038200` | `sheets/01-...jpg` *(partial)* | Bright clear day where you explicitly want camera-following studio light, crisp white rim, and true blue-steel fidelity | `{ name: 'neutral', subject, side: 'face' }` |

### `BEFORE` / Anti-Pattern Controls (DO NOT Copy — Critic Rejection Benchmarks)

| ID | Control Shot | Time (s) | Key Frames (`frames30/`) | Sheet | What Is Broken | Use Instead |
| --- | --- | --- | --- | --- | --- | --- |
| **B1** | Old Plain Day Light (`episodes 1–2`) | `0.00–2.00` | `t001000`, `t001633` | `sheets/01-...jpg` | Zero DOF, harsh flat single sun, blown-out white specular bloom on sword hilt, no haze/separation | **N1** (`natural` `day`) or **N7** (keep own light) or **L1** (`goldenHour`) |
| **B2** | Old Episode 2 Night | `20.80–22.60` | `t021700`, `t021133` | `sheets/01-...jpg` | Flat muddy blue-teal wash, sharp noisy foliage behind heads, dead unlit lantern, zero directional shadows | **N4** (`natural` `night`) or **L4** (`blueNight` + lamps) |
| **B3** | Unmotivated `blueNight` Rim on Plain Night | `63.00–65.20` | `t064100` | `sheets/08-...jpg` (top) | Glowing neon-amber outline wraps both sides of figures in an empty dark night with zero lamps (`unmotivated-rim` fault!) | **N4** (`natural` `night`, `t066300.jpg`) |

---

## Reusable Scenes — Detailed Reference

### N1. `natural`: Plain Day (`39.00–43.00 s`)
- **Time & Frames:** Close-up `39.00–41.00 s` (`t040200.jpg`, `t040500.jpg`); Medium `41.00–43.00 s` (`t041833.jpg`). Sheet: `sheets/02-natural-a-plain-day-close-up.jpg`.
- **What happens on screen:** Clean midday sun from upper-left casts a crisp, tooth-free helmet-brim shadow across forehead and breastplate; cool sky-blue fill models the shade side naturally; zero artificial outline rim; creamy gather-blurred bokeh in close-up and light mountain haze in medium.
- **When to use in a movie:** Default sunny outdoor daytime scenes (dialogue, travel, camp, day battles) where golden-hour stylization isn't requested.
- **How to reuse in code:** `cinematicLookFilm.js:367–374` (`setDay`): `look: { name: 'natural', subject: bram, time: 'day' }` (pass fixed `sun: [x,y,z]` for cross-cut continuity).
- **What the critic checks:** Smooth close-up bokeh (`bg-rough ≤ 0.0045`), clean brim shadow (`shadow-teeth ≤ 0.25`), natural skin (no orange wash, no artificial rim), readable eyes.

### N2. `natural`: Overcast Day (`43.00–47.00 s`)
- **Time & Frames:** Close-up `43.00–45.00 s` (`t044200.jpg`); Medium `45.00–47.00 s` (`t045833.jpg`). Sheet: `sheets/03-natural-an-overcast-day-close-up.jpg`.
- **What happens on screen:** Diffuse overhead skylight gives faint, soft shadows, cool-neutral steel tones, muted greens under a pale grey sky, and zero artificial rim.
- **When to use in a movie:** Cloudy/overcast exteriors, somber marches, parleys before a storm (without `overcastBattle`'s thick rose fog).
- **How to reuse in code:** `cinematicLookFilm.js:367–374` (`setOvercast`): `look: { name: 'natural', subject, time: 'overcast' }`.
- **What the critic checks:** Soft faint shadows (no harsh sunlight cast), neutral colour without tint wash, face luminance ≥ 0.28, zero artificial rim.

### N3. `natural`: Dusk (`47.00–51.00 s`)
- **Time & Frames:** Close-up `47.00–49.00 s` (`t048200.jpg`); Medium `49.00–51.00 s` (`t049833.jpg`). Sheet: `sheets/04-natural-dusk-close-up.jpg`.
- **What happens on screen:** Warm low dusk sun lights the left cheek while gentle violet-lavender skylight cools the shaded armour and distant foliage—without turning dark hair red or staining skin purple.
- **When to use in a movie:** Late-afternoon/twilight dialogue, camp setup, or sunset close-ups/mediums (**prefer over `pinkDusk`** for faces!).
- **How to reuse in code:** `cinematicLookFilm.js:367–374` (`setDusk`): `look: { name: 'natural', subject, time: 'dusk' }` (with optional world `sun`).
- **What the critic checks:** Warm key vs gentle violet shade without muddy/purple skin, zero red outline on dark hair, crisp face readability.

### N4. `natural`: Plain Night, No Source (`51.00–55.00 s` & Direct Fix `65.20–67.40 s`)
- **Time & Frames:** Close-up `51.00–53.00 s` (`t052200.jpg`); Medium `53.00–55.00 s` (`t053833.jpg`); Direct AFTER fix vs unmotivated `blueNight` `65.20–67.40 s` (`t066300.jpg`, compare directly with **B3** `t064100.jpg`). Sheets: `sheets/05-natural-a-plain-night-close-up.jpg`, `sheets/08-before-a-plain-night-under-bluenight.jpg` (bottom half).
- **What happens on screen:** Dim overhead skylight keeps faces dark-warm (never blue-grey) and legible against deep blue-navy bokeh foliage and sky, with **zero outline glow on either side of either actor**.
- **When to use in a movie:** **Every ordinary night scene without lights behind the characters** (woods, stealth, ambush, moonless road). Add `sources: [{ kind: 'moon', dir }]` if moonlit. **Never use `blueNight` here.**
- **How to reuse in code:** `cinematicLookFilm.js:367–374,378`: `look: { name: 'natural', subject: [bram, maren], time: 'night' }`.
- **What the critic checks:** Zero `unmotivated-rim`, night median ≤ 0.17, face luminance ≥ 0.10 with warm (non-blue) hue, darkest pixels ≥ 0.04 (no black holes).

### N5. `natural`: Night with One Local Source — Torch to Left (`55.00–59.00 s`)
- **Time & Frames:** Close-up `55.00–57.00 s` (`t056000.jpg`); Medium `57.00–59.00 s` (`t058000.jpg`). Sheet: `sheets/06-natural-a-night-one-torch-close-up.jpg`.
- **What happens on screen:** Blooming torch on camera-left throws warm amber firelight across Bram's camera-left cheek/pauldron and Maren's left edge, while camera-right sides drop cleanly into cool blue night shade with zero fake rim.
- **When to use in a movie:** Campfire/torchlit conversations, lantern-lit watch posts, caves/dungeons with wall torches, characters carrying torches at night.
- **How to reuse in code:** `cinematicLookFilm.js:166–168,308,367–374`:
  ```js
  const TORCH = { at: [x, y, z], kind: 'fire', color: '#ffa040', intensity: 9 };
  // plus visible flame practical via rig.practical(...), then:
  look: { name: 'natural', subject, time: 'night', sources: [TORCH] }
  ```
- **What the critic checks:** Warm light hits ONLY the torch-facing side; dark side stays cool with no unmotivated glow; flame blooms warmly without clipping the frame.

### N6. `natural`: Interior Room by a Window (`59.00–63.00 s`)
- **Time & Frames:** Close-up `59.00–61.00 s` (`t060200.jpg`); Medium `61.00–63.00 s` (`t061833.jpg`). Sheet: `sheets/07-natural-a-room-by-a-window-close-up.jpg`.
- **What happens on screen:** Inside a closed oak-plank room with a 2×2 west window on camera-left, cool directional window light (`#dce8ff`) models Bram's left cheek, pauldron, and ear-guard while interior walls fall into dim warm-brown bokeh with zero outdoor sun leak or crushed black corners.
- **When to use in a movie:** Any indoor scene (tavern, hall, cabin, chamber, corridor) lit by windows, hearths, or indoor lamps.
- **How to reuse in code:** `cinematicLookFilm.js:106–112,169,368–374`:
  ```js
  const WINDOW = { at: [x, y, z], kind: 'window', color: '#dce8ff', intensity: 12 };
  look: { name: 'natural', subject, time: 'interior', sources: [WINDOW] }
  ```
- **What the critic checks:** Walls dim/warm-shaded (no black holes < 0.04, no sun leak), directional window side clearly brighter than room side, faces readable, smooth interior bokeh.

### N7. `natural`: Keeping the Film's Own Light (`67.40–71.40 s`)
- **Time & Frames:** Close-up `67.40–69.40 s` (`t068300.jpg`); Medium `69.40–71.40 s` (`t070233.jpg`; end fade starts ~`71.2 s`). Sheet: `sheets/09-natural-the-film-s-own-light-close-up.jpg`.
- **What happens on screen:** Preserves the exact sun direction, sky, grass brightness, and exposure of the film's `0:00` authored `DAY` light (`t001000.jpg`), while adding smooth close-up gather DOF, gentle sky fill, and crisp shadow fitting under helmet brims — zero tint shift or fake rim.
- **When to use in a movie:** Retrofitting an existing episode onto `createLookRig` when you want to keep its authored `applyLook()` palette while gaining cinematic DOF and clean shadows.
- **How to reuse in code:** `cinematicLookFilm.js:381–390`: `look: { name: 'natural', subject }` (omit `time` and `sun`), and guard `light()` with `if (shot.look && rig.enabled && !rig.keeps?.(shot, t)) return;`.
- **What the critic checks:** Palette/exposure matches authored `light()`, close-up bokeh smooth (`bg-rough ≤ 0.0045`), clean brim shadows, no unrequested colour tint or rim.

### L1. Named Look: `goldenHour` (`2.00–8.60 s`) — *Ready*
- **Time & Frames:** Medium AFTER `2.00–4.20 s` (`t003100.jpg` — *only in `frames30/`*, compare with **B1** `t001000.jpg`); Close-up `4.20–6.20 s` (`t005200.jpg`, `t004867.jpg`); Line-up dolly `6.20–8.60 s` (`t007800.jpg`, `t008133.jpg`). Sheet: `sheets/01-before-the-plain-day.jpg` *(only 4.87 s & 8.13 s)*.
- **What happens on screen:** Warm low orange sun (`30°` el) models warm lit left cheeks against slate-blue shaded cheeks and armour, thin pale-gold rim separates silhouettes from lavender-hazed peaks and creamy bokeh trees, specular cap stops sword hilts from blowing out white. Line-up uses `key: { az: 52 }` so all 5 faces read clearly.
- **When to use in a movie:** Heroic outdoor dawn/late-afternoon sun (muster line-ups, arrivals, resolve close-ups, farewells). Avoid on showcase blue-steel close-ups if warm cast on steel is unwanted (`CHARACTER_SURFACE` Known limit 1).
- **How to reuse in code:** `cinematicLookFilm.js:329–333`: `{ name: 'goldenHour', subject, side: 'face', key: { az: 60 } }` (close-up; `az: 52` for facing rank).
- **What the critic checks:** Warm/cool balance ≥ 18%, lit cheek ≤ 0.55 (`face-hot`), cheek ratio ≥ 1.1, narrow rim (no flooded helmet), zero specular burn (`burnt-subject ≤ 2%`), clean brim shadow.

### L2. Named Looks: `duskSmoke` (`8.60–11.00 s`) & `pinkDusk` (`11.00–14.80 s`) — *Use with care / wides only*
- **Time & Frames:** `duskSmoke` low two-shot with campfire `8.60–11.00 s` (`t009800.jpg` — *only in `frames30/`*); `pinkDusk` low Dutch medium with foreground poppy & hazy mountains `11.00–13.00 s` (`t012000.jpg`, `t011367.jpg`); `pinkDusk` wide `13.00–14.80 s` (`t013900.jpg`, `t014633.jpg`). Sheet: `sheets/01-...jpg` *(only 11.37 s & 14.63 s)*.
- **What happens on screen:** `duskSmoke` sets a blooming orange campfire & rising embers low between two characters against magenta-purple smoke with `rim: { edge: .3 }` avoiding red halos on dark hair. `pinkDusk` showcases **three depth layers** (blurred poppy foreground, crisp Dutch-tilted walker, lilac-hazed mountains) under a pink-lavender sky, though notice violet shade on Bram's tunic/armour in medium (`t012000.jpg`).
- **When to use in a movie:** `duskSmoke` ONLY when fire + smoke sit close behind two characters at dusk (`sources: [camp.lamp]`, `rim: { edge: .3 }`). `pinkDusk` for wide twilight establishing shots; for dusk faces use **N3** (`natural` `dusk`).
- **How to reuse in code:** `cinematicLookFilm.js:122–150,334–340`: `{ name: 'duskSmoke', subject: guard, size: 'close', side: 1, rim: { edge: .3 }, sources: [camp.lamp] }` / `{ name: 'pinkDusk', subject }`.
- **What the critic checks:** `duskSmoke` has declared fire in `sources` and no red halo on dark hair; `pinkDusk` foreground blur stays < 30% of screen (`check-film-crowdcam`) and skin doesn't turn purple.

### L3. Named Look: `backlitFire` (`14.80–20.80 s`) — *Wide & medium in Cinema preset*
- **Time & Frames:** Wide rank against 3 watch fires `14.80–17.20 s` (`t016000.jpg` — *only in `frames30/`*); Medium `17.20–19.00 s` (`t018200.jpg`, `t017867.jpg`); Close-up `19.00–20.80 s` (`t019900.jpg` — *only in `frames30/`*). Sheet: `sheets/01-...jpg` *(only 17.87 s)*.
- **What happens on screen:** Blazing pyres behind the rank create golden volumetric light shafts + embers on the left against cool teal-blue sky on the right, throwing long shadows toward the lens while warm bounce (`0.9`) keeps front faces legible. Close-up (`t019900.jpg`) stays warm and readable but has flatter cheeks (Known limit 1).
- **When to use in a movie:** Wide/medium confrontations, battle stands, or burning-village scenes with actual flames/explosions behind the figures (`sources: FIRES`, reviewed in Theater `Cinema` preset).
- **How to reuse in code:** `cinematicLookFilm.js:122–151,342–346`: build blooming fires (`rig.practical`, flame emissive 2–2.7), pass `{ name: 'backlitFire', subject, sources: FIRES }`.
- **What the critic checks:** Declared `sources: FIRES` (no `unmotivated-rim`), teal/cool counter-temperature ≥ 18%, faces kept warm via bounce (not grey, not brighter than fire behind them), flames keep amber colour without solid-white clipping.

### L4. Named Look: `blueNight` with Motivated Lamps Behind (`22.60–28.60 s`) — *Use with care*
- **Time & Frames:** AFTER rank `22.60–25.00 s` (`t023800.jpg`, `t024367.jpg`, compare with **B2** `t021700.jpg`); Close-up with bokeh lanterns `25.00–26.80 s` (`t025900.jpg` — *only in `frames30/`*); Low wide with shadows running at lens `26.80–28.60 s` (`t027600.jpg`, `t027633.jpg`). Sheet: `sheets/01-...jpg` *(only 24.37 s & 27.63 s)*.
- **What happens on screen:** Deep cobalt night sky with glowing cream lanterns placed directly behind the gaps between figures (`6`-block mist halos), throwing crisp long shadows toward camera and visibly motivating the warm rim outline while keeping faces dark-warm (never blue). Note Known limit 1 in `t025900.jpg`: backlit ear-guard plane shines brighter than face in close-up.
- **When to use in a movie:** Night ranks, gate patrols, or town-edge scenes **ONLY when visible glowing lamps/fires stand directly behind the figures** (`sources: lamps`). For unlit nights always use **N4** (`natural` `night`).
- **How to reuse in code:** `cinematicLookFilm.js:153–163,348–352`: place lanterns behind every ~2nd figure via `rig.practical({ ...LOOKS.blueNight.practical, at, size: [.4, .56, .4], glow: 2.5, unlit: '#4a3440' })`, pass `{ name: 'blueNight', subject, sources: lamps }`.
- **What the critic checks:** Visible lamps behind cast declared in `sources` (no `unmotivated-rim`), night median ≤ 0.17, silhouettes clear against mist without black-crushing (< 0.04), dark-warm (non-blue) faces, cobalt sky (not magenta).

### L5. Named Look: `overcastBattle` (`28.60–34.60 s`) — *Ready for wides & walks*
- **Time & Frames:** Walk into fog `28.60–31.00 s` (`t029800.jpg`, `t030867.jpg`); Medium `31.00–32.80 s` (`t031900.jpg` — *only in `frames30/`*); Close-up `32.80–34.60 s` (`t033700.jpg`, `t034133.jpg`). Sheet: `sheets/01-...jpg` *(only 30.87 s & 34.13 s)*.
- **What happens on screen:** Thick two-tone fog (slate blue-grey + faint dusty-rose glow upper-right) dissolves the distant rank into layered silhouettes as Bram walks away (`haze: { from: 3 }` pins fog depth so it doesn't shift as subject moves), with soft warm bounce preserving faces in medium/close-up.
- **When to use in a movie:** Foggy battlefields, dread-filled walks into mist, ominous army reveals (`CHARACTER_SURFACE` `S5` uses this).
- **How to reuse in code:** `cinematicLookFilm.js:353–358`: `{ name: 'overcastBattle', subject: bram, haze: { from: 3 } }` (walk into fog) / `{ name: 'overcastBattle', subject, side: 'face' }` (close-up).
- **What the critic checks:** Ground darker than fog, two-tone blue-grey + soft rose balance (not pink wash), faces not brighter than fog behind (`face-flash`) and not muddy grey.

### L6. Named Look: `neutral` (`34.60–39.00 s`) — *Ready (with `side: 'face'`)*
- **Time & Frames:** Close-up `34.60–36.00 s` (`t035300.jpg` — *only in `frames30/`*); Medium `36.00–37.40 s` (`t036700.jpg`, `t037367.jpg`); Wide `37.40–39.00 s` (`t038200.jpg` — *only in `frames30/`*). Sheet: `sheets/01-...jpg` *(only 37.37 s)*.
- **What happens on screen:** Studio-clean clear daylight with zero orange or violet tint: warm-white camera-following key, pale blue sky fill, crisp narrow white rim, creamy cherry-blossom bokeh, true blue-grey steel and accurate skin tones.
- **When to use in a movie:** Clear bright daylight when you explicitly want camera-following lighting + crisp white rim (or showcasing blue steel & costume colours accurately). For world-locked sun continuity across cuts, use **N1** (`natural` `day`).
- **How to reuse in code:** `cinematicLookFilm.js:359–364`: `{ name: 'neutral', subject, side: 'face' }` (close/medium) / `{ name: 'neutral', subject: rank }` (wide).
- **What the critic checks:** Accurate white/cool-steel colour (no orange/violet cast), narrow white rim (no flooded helmet), smooth bokeh, clean brim shadow, no blade specular clipping.

---

## `BEFORE` / Anti-Pattern Controls (Detailed)

- **B1 (`0.00–2.00 s`, `t001000.jpg`, `t001633.jpg`):** Old plain day (`DAY`, `cinematicLookFilm.js:317,328`): infinite sharp focus, flat unmodelled faces, blown-out white specular bloom on sword hilt, zero haze/separation. Replaced by **N1**, **N7**, or **L1**.
- **B2 (`20.80–22.60 s`, `t021700.jpg`, `t021133.jpg`):** Old Ep. 2 night (`NIGHT`, `cinematicLookFilm.js:318,347`): flat muddy blue-teal wash, sharp noisy foliage, dead unlit lantern, zero directional shadows. Replaced by **N4** or **L4**.
- **B3 (`63.00–65.20 s`, `t064100.jpg`, `sheets/08-...jpg` top):** `blueNight` applied to a plain night with NO lamps (`cinematicLookFilm.js:307,377`): glowing neon-amber rim wraps both sides of figures out of nowhere (`unmotivated-rim` rejection). Replaced by **N4** (`t066300.jpg`).

---

## Contact Sheet Index (`sheets/`)

| Sheet File | Time Covered (s) | Scenes Shown on Sheet (Note Skips!) |
| --- | --- | --- |
| `sheets/01-before-the-plain-day.jpg` | `0.00–39.00` | Coarse 12-frame sample across **B1**, **L1**–**L6**, **B2** (*skips 9 shots including `L1` medium, `L2` `duskSmoke`, `L3` wide & close-up, `L4` close-up, `L5` medium, `L6` close-up & wide — open `frames30/` directly!*) |
| `sheets/02-natural-a-plain-day-close-up.jpg` | `39.00–43.00` | **N1** (`natural` day: close-up & medium) |
| `sheets/03-natural-an-overcast-day-close-up.jpg` | `43.00–47.00` | **N2** (`natural` overcast: close-up & medium) |
| `sheets/04-natural-dusk-close-up.jpg` | `47.00–51.00` | **N3** (`natural` dusk: close-up & medium) |
| `sheets/05-natural-a-plain-night-close-up.jpg` | `51.00–55.00` | **N4** (`natural` plain night: close-up & medium) |
| `sheets/06-natural-a-night-one-torch-close-up.jpg` | `55.00–59.00` | **N5** (`natural` night + 1 torch: close-up & medium) |
| `sheets/07-natural-a-room-by-a-window-close-up.jpg` | `59.00–63.00` | **N6** (`natural` interior room by window: close-up & medium) |
| `sheets/08-before-a-plain-night-under-bluenight.jpg` | `63.00–67.40` | **B3** (top: unmotivated `blueNight`), **N4** (bottom: `natural` night fix) |
| `sheets/09-natural-the-film-s-own-light-close-up.jpg` | `67.40–71.40` | **N7** (`natural` keeping film's own light: close-up & medium) |
