# CHARACTER_SURFACE: 30 fps Reference Scenes & Reuse Guide

> **This file is in git; the frames it names are not.** Relative paths below (`frames30/`, `sheets/` and the like) are under `outputs/references/skill-tests/CHARACTER_SURFACE/`. Moved here from there on 2026-12-03 (`film/README.md`, "Where files live").

The closed skill's test drawn from `film/guides/tests/CHARACTER_SURFACE/skilltest-character-surface-theater` on 2026-11-29: **961 frames at 30 fps** (`0.00–32.00 s`, `t000000.jpg`–`t032000.jpg`; story authored at 24 fps), `1280×720`, `cinema` quality, with Theater act labels.

> **Important sheet note:** `sheets/01-skin-and-hair-goldenhour.jpg` collapsed ALL 32 seconds (14 distinct `ACTS`!) into one 12-frame sheet and completely omitted 4 acts (`S2` `goldenHour`, `B2` trio BEFORE, `B3` rank BEFORE, and `B4` series cast BEFORE). Always open the exact `frames30/t<ms>.jpg` stills listed below!

**How builders and critics use this file** (`film/guides/SKILL_BUILDER_CRITIC.md` §7, `film/BUILDER_CRITIC.md` §1):
- **Builder:** Build new heroes with clean 1/16-block `mosaic()` + 3D bevelled `plate()` kit (`S1`–`S3`), build instanced crowds with `createSurfacedArmy()` and 3+ varied `floor: false` templates (`S5`), or upgrade existing `CAST_KIT` series cast in one call with `surfaceFigure(fig, { skin })` (`S6`). Stage dark backdrops behind heads and pale ground under dark legs (`S4`). **Never copy `B1`–`B4`.**
- **Critic:** Hold cast close-ups, ensemble mediums, and instanced armies beside `S1`–`S6` (and reject `B1`–`B4` defects: 16×16 noise, mirror-card silver, square un-bevelled plates, flat single-tone skin, black-crushed hair/cloth, cloned ranks, or faces merging into terracotta/wood backdrops).

- **Frames:** `frames30/t<milliseconds>.jpg` (e.g. `t014300.jpg` = `14.300 s`).
- **Guide:** `film/guides/CHARACTER_SURFACE.md` (read **Known limits** first).
- **Test code:** `src/cinema/skillTests/characterSurfaceStory.js` (14 `ACTS`), `src/cinema/skillTests/characterSurfaceCast.js` (cast & templates), `src/cinema/skillTests/characterSurfaceFilm.js` (set, armies, cameras, looks), `src/cinema/cineFigureSurface.js`.
- **Redraw command:** `node film/scripts/heavy.mjs node film/scripts/theater-samples.mjs film/guides/tests/CHARACTER_SURFACE/skilltest-character-surface-theater outputs/references/skill-tests/CHARACTER_SURFACE --name=CHARACTER_SURFACE`

---

## Core APIs & Key Known Limits

- **Core module:** `src/cinema/cineFigureSurface.js`.
- **Clean 1/16-block mosaic paint (`SURFACE_PIXEL = 1/16`):** `mosaic(colour, cols, rows, { kind, seed, mirror, pattern, accent, over })` (`chest 8×12`, `limb 4×12`, `head 8×10`; patterns `'plaid'`, `'stripe'`, `'band'`, `'check'`, `'hem'`, `'limb'`; pale cloth >0.5 caps steps ≤20%; metal paints in clean rows, never chessboard). **Never use `worn()`, riveted `plates()`, `pixels(c, 16, 16)`, or `painter.noise()` on a figure.**
- **3D bevelled pieces (`plate` & costume kit):** `plate(parent, [w,h,d], [x,y,z], { kind, colour, bevel, seed, name })`, `helmet`, `pauldrons`, `breastplate`, `cuffs`, `belt`, `hairShell`, `circlet`, `hood`, `glowTrim(parent, size, at, colour, { strength: 1.3 })` (`GLOW = '#0096f0'` azure or `'#ff9a1a'` amber on dark steel `STEEL.base`/`mid`/`plate`).
- **One-call surfacing, armies & compaction order:**
  - `surfaceFigure(fig, { skin, floor = true, regrid = true, steel, kitEdges = true })` — call **ONCE, LAST after dressing**.
  - `createSurfacedArmy(scene, createModelArmy, { n, kind, figures: [makerA, makerB, makerC] })` — templates MUST use `surfaceFigure(f, { skin, floor: false })` so crowd atlases merge cleanly.
  - **Order for Theater Mode:** `surfaceFigure` FIRST -> `compactCast(cast, { rig })` LAST (before frame 0 and before `cineGI.applyGI`).
- **Checks:** `film/scripts/check-film-surface.mjs`, `check-film-outfits.mjs --all`.
- **Key Known Limits (`film/guides/CHARACTER_SURFACE.md`):**
  1. **Steel warms under `goldenHour` (`steel-warm`):** Under `goldenHour`, lit steel reads blue/red `0.92–1.02` (`t011600.jpg`); under `neutral`, it reads `1.22–1.25` (`t014300.jpg`, clean). Under `overcastBattle`, helmet sides pick up a slight maroon tint.
  2. **Steel-only ready-made armour kit:** `helmet()`, `pauldrons()`, `breastplate()` build steel only; for gold/bronze/leather armour use `plate(..., { kind: 'gold' | 'leather' })`.
  3. **One-call `CAST_KIT` retrofit keeps original kit geometry:** `surfaceFigure(fig, { skin })` removes noise, applies `faceTones`, bevels boxes, softens metal, and adds coloured `FLOOR`, but **cannot** shrink oversized kit pauldrons, remove box noses, or turn a painted gem into `glowTrim` (`S6`).
  4. **Glows & checker blind spots:** Only azure (`#0096f0`) and amber (`#ff9a1a`) glows are verified; glows cast no night light/halo on their own (add a point light at night). `check-film-surface.mjs` cannot catch on-grid noise, chessboard metal, unlit painted gems, army pixel defects, or figure-vs-set colour merging — inspect frames visually!

---

## Quick-Lookup Scene Inventory

### Reusable Surfaced Scenes (`S1`–`S6` — Use These in Movies)

| ID | Reusable Scene | Time (s) | Key Frames (`frames30/`) | Sheet | Use This Scene When... | Primary API |
| --- | --- | --- | --- | --- | --- | --- |
| **S1** | Bare Skin, 3D `hairShell` & Circlet (Tamsin — `goldenHour` & `neutral`) | `0.00–4.40` | `t001100` (gold), `t003300` (neutral) | `sheets/01-...jpg` (`1.33, 4.00`) | Unarmoured heroes, scouts, runners, civilians, or bare-headed nobility in close-up | `mosaic(..., { pattern: 'limb' })` + `hairShell` + `circlet` + `cuffs` + `surfaceFigure` |
| **S2** | Designed `plaid` Cloth, 3D `hood`, Cape & Amber Clasp (Odo — `goldenHour` & `neutral`) | `4.40–8.80` | `t005500` (gold), `t007700` (neutral) | `sheets/01-...jpg` (`6.67` only) | Cloaked scouts, mages, pilgrims, messengers, or robed royals needing designed cloth (never noisy `worn()`) | `mosaic(..., { pattern: 'plaid', accent })` + `hood` + `cape` + `glowTrim('#ff9a1a')` |
| **S3** | Full Bevelled Steel Armour & Azure Glows (Alwen — `goldenHour` & `neutral`) | `11.00–15.40` | `t011600` (gold), `t014300` (neutral) | `sheets/01-...jpg` (`12.00, 14.67`) | Knights, captains, elite guards, champions in full 3D bevelled steel plate with glowing trims | `helmet` + `pauldrons` + `breastplate` + `cuffs` + `belt` + `glowTrim(GLOW)` |
| **S4** | Ensemble Medium Against Set (Palette & Backdrop Separation) | `17.00–20.40` | `t018700`, `t017333`, `t020000` | `sheets/01-...jpg` (`17.33, 20.00`) | Any multi-character medium shot — showing dark foliage behind warm heads + pale gravel under dark legs | Set-to-cast contrast staging + dual warm/cool costume palettes |
| **S5** | Surfaced Crowd / Rank of 14 in Two Steel Colourways (`overcastBattle`) | `22.00–26.00` | `t024500`, `t025333` | `sheets/01-...jpg` (`22.67, 25.33`) | Any instanced army, garrison, shield wall, or marching rank (varied skins, 2 steel colourways, azure/amber trims) | `createSurfacedArmy(..., { figures: [A, B, C] })` with `surfaceFigure(..., { floor: false })` |
| **S6** | One-Call Retrofit on Existing Series Cast (Haldor, Galen, Guard — `neutral` & `goldenHour`) | `27.80–32.00` | `t029000` (neutral med), `t031400` (gold close) | `sheets/01-...jpg` (`28.00, 30.67`) | Upgrading existing `CAST_KIT` / *Broken Blocks* episode cast in one call without rebuilding them from scratch | `surfaceFigure(fig, { skin: CAST_KIT.SKIN.* })` (before `compactCast`) |

### `BEFORE` / Anti-Pattern Controls (DO NOT Copy — Critic Rejection Benchmarks)

| ID | Control Shot | Time (s) | Key Frames (`frames30/`) | Sheet | What Is Broken | Use Instead |
| --- | --- | --- | --- | --- | --- | --- |
| **B1** | Plain Kit Armour Close-Up (Alwen) | `8.80–11.00` | `t009900`, `t009333` | `sheets/01-...jpg` (`9.33`) | Flat orange skin, 16×16 riveted `plates()` noise, polished neutral silver reflecting cream mirror cards, square un-bevelled boxes, matte painted teal gem | **S3** (`t011600` / `t014300`) |
| **B2** | Unsurfaced Trio Medium | `15.40–17.00` | `t016200` | *Not on sheet!* | Painted-on flat hair with black side, heavy `worn()` speckle on linen/arms/tunic, black-crushed dark trousers, flat orange faces | **S4** (`t018700`) |
| **B3** | Unsurfaced Clone Rank of 14 | `20.40–22.00` | `t021200` | *Not on sheet!* | 14 identical clones, noisy grey `plates()`, dull painted teal stripes, black-crushed limbs, square helmets (`army` check failure) | **S5** (`t024500`) |
| **B4** | Unsurfaced Series Cast (`brokenCastEp2.js`) | `26.00–27.80` | `t026900` | *Not on sheet!* | 71 mottled noise colours on Haldor's skin, speckled square gold plates, noisy streaked robes on Galen, muddy dark leather on guard | **S6** (`t029000` / `t031400`) |

---

## Reusable Scenes — Detailed Reference

### S1. Bare Skin, 3D `hairShell` & Circlet (`0.00–4.40 s`, Tamsin)
- **Time & Frames:** `goldenHour` `0.00–2.20 s` (`t001100.jpg`, `t001333.jpg`); `neutral` `2.20–4.40 s` (`t003300.jpg`, `t004000.jpg`). Sheet: `sheets/01-skin-and-hair-goldenhour.jpg` (`1.33 s`, `4.00 s`).
- **What happens on screen:** Clean 8×10 `faceTones` pixels across Tamsin's face (bright brow/nose-bridge/chin, warm cheeks, darker nose underside & jaw corners, zero speckle); `4×12` `limb` mosaic bare arms; 3D `hairShell` standing 5% off skull staying rich brown in shade (`FLOOR = 0.12`, never black/navy); bevelled gold `circlet` with glowing azure gem; clean pale linen (≤20% tone steps, no dark stain blotches). Compare `t001100.jpg` (warmer orange `goldenHour` skin compression) vs `t003300.jpg` (full subtle `faceTones` hues under `neutral`).
- **When to use in a movie:** Unarmoured heroes, scouts, runners, villagers, bare-headed nobility seen in close-up.
- **How to reuse in code:** `characterSurfaceCast.js:50–56`, `characterSurfaceFilm.js:162–163`:
  ```js
  // sleeve: mosaic(skin, 4, 12, { kind: 'skin', pattern: 'limb' })
  // extras: hairShell(f, hairHex, { len: .56 }), circlet(f), belt(f), cuffs(f, { kind: 'leather' }) (covers wrist gap!)
  surfaceFigure(f, { skin });
  ```
- **What the critic checks:** 8 clean pixels across head (never 16×16 noise), `stepsToHead ≥ 3.5` & `step ≥ 0.17` (not flat single-tone), hair darkest 5% ≥ 0.04 and still brown, 3D hair thickness (5% off skull), pale linen stain-free.

### S2. Designed `plaid` Cloth, 3D `hood`, Cape & Amber Clasp (`4.40–8.80 s`, Odo)
- **Time & Frames:** `goldenHour` `4.40–6.60 s` (`t005500.jpg` — *not on sheet!*); `neutral` `6.60–8.80 s` (`t007700.jpg`, `t006667.jpg`). Sheet: `sheets/01-skin-and-hair-goldenhour.jpg` (`6.67 s` only).
- **What happens on screen:** Crisp designed teal `plaid` tunic (`8×12` chest, `4×12` sleeves, unmirrored); 3D plum `hood` standing 8% off head with gold trim staying rich plum in shade; glowing amber cape clasp (`#ff9a1a`, `glowTrim`) at throat; crimson cape with gold hem; beard integrated cleanly with `faceTones`.
- **When to use in a movie:** Cloaked scouts, mages, pilgrims, messengers, robed royals, or villagers needing woven fabric patterns (`plaid`, `stripe`, `check`, `hem`) instead of `worn()` noise or flat solids.
- **How to reuse in code:** `characterSurfaceCast.js:45–46,57–69`, `characterSurfaceFilm.js:164–165`:
  ```js
  mosaic(COL.teal, 8, 12, { kind: 'cloth', seed, pattern: 'plaid', accent: '#24525e' }); // never mirror cloth
  hood(f, COL.plum, { edge: GOLD.base }); cape(f, COL.cape, { ragged: false, trim: GOLD.base });
  glowTrim(f.chest, [.07, .07, .014], [0, .47, -(torsoD / 2 + .012)], '#ff9a1a');
  surfaceFigure(f, { skin });
  ```
- **What the critic checks:** Clean 1/16-block cloth pattern (no `worn()` speckle, no mirrored centre-seam blocks), hood thickness 6–12.5% with zero z-flicker (`check-film-outfits.mjs --all`), amber clasp visibly glowing (`≥ 1.6×` cloth), saturated dark shade (≥ 0.04).

### S3. Full Bevelled Steel Armour & Azure Glows (`11.00–15.40 s`, Alwen)
- **Time & Frames:** AFTER `goldenHour` `11.00–13.20 s` (`t011600.jpg` eyes open; `t012000.jpg` blinks; compare with **B1** `t009900.jpg`); `neutral` `13.20–15.40 s` (`t014300.jpg`, `t014667.jpg`). Sheet: `sheets/01-...jpg` (`12.00 s`, `14.67 s`).
- **What happens on screen:** Multi-layered 3D dark navy-slate steel (`helmet` wrapping 0.72 down skull, `pauldrons`, `breastplate` with raised boss, `cuffs`, `belt`) painted in clean row mosaics across `STEEL.base`/`mid`/`plate` (only 4 light accent pieces). 7 mm cut bevels catch narrow 2–4 px metallic highlights without mirror-card glare (`roughness 0.5, metalness 0.35`). Glowing azure `#0096f0` trims/gems sit cleanly in dark steel settings. Under `neutral` (`t014300.jpg`), steel reads cool navy-slate (clean `1.22–1.25` blue/red); under `goldenHour` (`t011600.jpg`), lit top planes warm slightly (`0.92–1.02`, Known limit 1).
- **When to use in a movie:** Knights, captains, elite guards, champions in full plate. Pass `nose: false` on speaking close-up heroes (`nose: true` for rank soldiers) and prefer `neutral`/cool looks for steel showcase close-ups.
- **How to reuse in code:** `characterSurfaceCast.js:71–78`, `characterSurfaceFilm.js:167–168`:
  ```js
  helmet(f, { nose: false, glow: GLOW }); pauldrons(f, { glow: GLOW }); breastplate(f, { glow: GLOW });
  cuffs(f, { glow: GLOW, colour: STEEL.base, band: STEEL.mid }); belt(f, { colour: '#3a2a20', buckle: STEEL.plate });
  surfaceFigure(f, { skin });
  ```
- **What the critic checks:** Zero square un-bevelled boxes (`square`), piece standoffs 6–12.5% (15–20% pauldrons), crisp 2–4 px bevel highlights without bloom halo, row mosaic (no chessboard/rivets), no mirror cards (`card`), bright azure glows (`glow`), cool blue-grey steel under `neutral` (`steel-warm`).

### S4. Ensemble Medium Against Set — Palette & Separation (`17.00–20.40 s`)
- **Time & Frames:** `17.00–20.40 s` (`t018700.jpg`, `t017333.jpg`, `t020000.jpg`; compare with **B2** `t016200.jpg`). Sheet: `sheets/01-...jpg` (`17.33 s`, `20.00 s`).
- **What happens on screen:** Tamsin (warm linen/leather), Odo (teal plaid + plum/gold hood), and Alwen (navy steel + azure glows) stand together in medium shot under `goldenHour`. Each combines warm + cool temperatures and reads cleanly off the set because a dark spruce/oak hedge sits behind their heads (preventing warm faces from merging into the terracotta ridge) and pale gravel sits under their boots (preventing dark trousers from crushing into dark grass).
- **When to use in a movie:** Every multi-character medium shot, briefing, courtyard lineup, or ensemble dialogue — apply both cast surface harmony AND background-behind-heads / pale-ground-under-legs staging rules (`CHARACTER_SURFACE.md` §6).
- **How to reuse in code:** `characterSurfaceFilm.js:59,62,65–66,170`: place dark foliage/shade behind head height, pale gravel/stone under dark legs, and light with `look: { name: 'goldenHour', subject: three, side: 'face' }`.
- **What the critic checks:** Visual check (checker cannot measure set-to-cast merge!): every face clearly separated from backdrop, dark boots/legs distinct from ground, consistent 1/16-block pixel scale across all three figures.

### S5. Surfaced Crowd / Rank of 14 in Two Steel Colourways (`22.00–26.00 s`, `createSurfacedArmy`)
- **Time & Frames:** `22.00–26.00 s` (`t024500.jpg` crisp Cinema frame, `t025333.jpg`; compare with **B3** `t021200.jpg`). Sheet: `sheets/01-...jpg` (`22.67 s`, `25.33 s`).
- **What happens on screen:** 14 soldiers in two staggered ranks built from **3 distinct templates dealt in turn** (`soldier`, `soldierB`, `soldierC`) with varied heights, 3 skin tones, **2 steel colourways** (navy steel + azure `#0096f0` trims alternating with teal-grey steel `#2c444e`/`#3d5c68`/`#587c88` + amber `#ff9a1a` trims & horned helmets), and lifted slate trousers (`#48506a`–`#50586e`) separating cleanly off pale gravel in misty `overcastBattle` fog.
- **When to use in a movie:** Every instanced `createModelArmy` crowd (armies, garrisons, shield walls, marching ranks). Never deploy single-template unsurfaced clone crowds.
- **How to reuse in code:** `characterSurfaceCast.js:49,79–82,121`, `characterSurfaceFilm.js:83,137`:
  ```js
  // Each template maker calls surfaceFigure(f, { skin, floor: false }) — floor: false is REQUIRED for atlas merging!
  const { army } = createSurfacedArmy(scene, createModelArmy, { n: RANK, kind: 'foot', figures: made.on.soldiers });
  ```
- **What the critic checks:** Passes `army` audit (`createSurfacedArmy` + all templates surfaced with `floor: false`), visually distinct skins/armour colourways/helmets (no clone army), glowing azure/amber trims readable in fog, legs separated from gravel ground.

### S6. One-Call Retrofit on Existing Series Cast (`27.80–32.00 s`, Haldor, Galen & Guard)
- **Time & Frames:** `neutral` medium `27.80–30.00 s` (`t029000.jpg` all eyes open + Galen smiling after live expression change at `28.6 s`; Sheet 01 `28.00 s` blinks); `goldenHour` Haldor close-up `30.00–32.00 s` (`t031400.jpg` eyes open; compare with **B4** `t026900.jpg`). Sheet: `sheets/01-...jpg` (`28.00 s`, `30.67 s`).
- **What happens on screen:** Existing unchanged `brokenCastEp2.js` figures (`haldor`, `galen`, `westmarchGuard`) cleaned by a single `surfaceFigure(fig, { skin })` call: Haldor's 71 mottled face-noise colours collapse into 14 crisp `faceTones` blocks while Galen's beard/wrinkles and **live expression redraws (`28.6 s`, `28.9 s`) stay clean**; Haldor's gold plates gain clean pixel tiles, cut bevels (`kitEdges: true`), softened sheen, and true blue trim stripes. Demonstrates Known limit 3: original kit box nose, 35% pauldrons, 5% circlet, and matte painted mint chest gem remain intact.
- **When to use in a movie:** Fast zero-rewrite surface upgrade for any existing `CAST_KIT` / *Broken Blocks* episode cast — add one call per figure right before `compactCast(cast, { rig })`.
- **How to reuse in code:** `characterSurfaceCast.js:130–139`, `characterSurfaceFilm.js:174–175,203`:
  ```js
  const f = haldor(); surfaceFigure(f, { skin: CAST_KIT.SKIN.light }); // add steel: STEEL.plate for neutral #a4a8ae metal
  ```
- **What the critic checks:** All 16×16 noise gone (`noise` clean), kit faces stay clean across expression redraws, kit stripes keep true hue, kit metal boxes bevelled and softened (`card` clean), dark cloth/hair above 0.04 (`black` clean).

---

## `BEFORE` / Anti-Pattern Controls (Detailed)

- **B1 (`8.80–11.00 s`, `t009900.jpg`, `t009333.jpg`):** Plain kit armour (`plain('alwen')`, `characterSurfaceCast.js:98–111`): flat orange skin, noisy 16×16 riveted `plates()`, polished silver reflecting cream mirror cards (`card`, `steel-warm`), square corners (`square`), matte painted teal gem. Replaced by **S3**.
- **B2 (`15.40–17.00 s`, `t016200.jpg` — *not on sheet!*):** Unsurfaced trio (`buildCast({ surfaced: false })`): painted flat hair with black side, heavy `worn()` speckle across linen/arms/tunic, black-crushed dark trousers. Replaced by **S4**.
- **B3 (`20.40–22.00 s`, `t021200.jpg` — *not on sheet!*):** Unsurfaced 14-soldier clone rank (`createModelArmy` directly, `characterSurfaceFilm.js:84`): 14 identical noisy clones with square helmets, dull painted teal stripes, and black-crushed limbs. Replaced by **S5**.
- **B4 (`26.00–27.80 s`, `t026900.jpg` — *not on sheet!*):** Unsurfaced `brokenCastEp2.js` cast (`buildSeriesCast({ surfaced: false })`): 71 mottled skin colours, speckled square gold plates, noisy streaked robes. Replaced by **S6**.

---

## Contact Sheet Index (`sheets/`)

| Sheet File | Time Covered (s) | Scenes Shown on Sheet (Note Skips!) |
| --- | --- | --- |
| `sheets/01-skin-and-hair-goldenhour.jpg` | `0.00–32.00` | Coarse 12-frame sample across **S1**, **S2** (`neutral` only), **B1**, **S3**, **S4**, **S5**, **S6** (*skips `S2` `goldenHour` `t005500`, `B2` `t016200`, `B3` `t021200`, and `B4` `t026900` — open `frames30/` directly!*) |
