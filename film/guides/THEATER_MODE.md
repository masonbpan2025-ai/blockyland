# Interactive Theater Mode

How to watch, configure, and package any Blockyland film as an interactive, real-time WebGL movie in the browser—built
in seconds instead of hours of offline PNG-to-MP4 rendering.

| Metric (3-minute 1080p clip, *Broken Blocks* Ep. 2) | Offline MP4 (`render-film.mjs`) | Theater Mode (`build-theater.mjs`) |
| --- | --- | --- |
| Build / render time | Hours (5,400 PNG frames + FFmpeg) | **~5-10 seconds** (Vite bundle; no soundtrack unless asked for) |
| Size on disk | ~223 MB | **~9 MB** (including 192 kbps stereo `soundtrack.mp3`) |
| Resolution & typography | Fixed 1080p, subtitles baked into pixels | Native HiDPI / 4K WebGL + live crisp HTML subtitles |
| Interactivity | None | **Pause-to-Orbit 3D Director Cam**, live subtitle & quality switchers, chapter pills, Clip ↔ Full Film toggle |

**When to use which:** Use **Theater Mode** for rapid review, sharing cuts and clips, live demos, and inspecting
staging in 3D. Use **`scripts/render-film.mjs`** when you need a standalone `.mp4` for video platforms (YouTube,
social feeds) or offline 16-sample accumulation motion blur and soft-disc sun shadows (see `CINEMA_RENDERING.md`).

---

## Watching any film in Theater Mode (dev server)

Every film built on `src/cinema/claudeDirector.js` supports Theater Mode automatically—no film-specific code is needed.
Start `npm run dev` and append `?theater` to any film page:

```text
http://localhost:5173/broken-blocks-2.html?theater
http://localhost:5173/broken-blocks-2.html?theater&from=0&to=180
http://localhost:5173/broken-blocks-2.html?theater&quality=fast&subs=en
```

`?export` and `?studio` take precedence over `?theater` so render scripts and Studio Mode are never intercepted.

### URL parameters & `window.__THEATER_CONFIG__`

All options are parsed by `parseTheaterConfig()` in `src/cinema/cineTheater.js`. URL parameters override
`window.__THEATER_CONFIG__` (which `build-theater.mjs` injects into standalone builds).

| Parameter / key | Default | Effect |
| --- | --- | --- |
| `?theater` (or `window.__THEATER_CONFIG__`) | off | Activates Theater Mode instead of the default director page |
| `from` | `0` | Clip start time in seconds |
| `to` | `story.duration` | Clip end time in seconds (enables Clip Mode with a `Full Film` unlock toggle) |
| `quality` | `cinema` on the dev server, `fast` in bundles | Initial quality preset: `fast`, `cinema`, or `ultra` |
| `sound` | `auto` | `auto`: stream `soundtrack.mp3` if the bundle has one, else silent; `mix`: mix the soundtrack in the browser |
| `subs` | `bi` | Initial subtitle mode: `bi` (bilingual), `en`, `zh`, or `off` |
| `audio` | auto-discovered | Explicit URL to a streaming `soundtrack.mp3` / `.wav` |
| `audioOffset` | `0` | Offset (seconds) added to `<audio>.currentTime` when the audio file is trimmed to start at `from` |
| `label` (`clipLabel`) | `Clip M:SS–M:SS` | Badge label shown on the splash screen in Clip Mode |

To expose one-click links on a film's HTML page (as in `broken-blocks-2.html`), add anchors pointing to `?theater`
and `?theater&from=0&to=180`.

---

## Packaging a standalone Theater Movie (`build-theater.mjs`)

`film/scripts/build-theater.mjs` turns any film page—or a `--from`/`--to` clip of it—into a self-contained folder that
runs offline without Vite or `node_modules`.

```powershell
# The usual build after any change: update the bundle the user is watching, in place (no soundtrack, Fast preset):
node film/scripts/build-theater.mjs broken-blocks-2.html --in-place `
  --out="outputs/broken-blocks/episode 2 - The First Hegemon/broken-blocks-2-theater"
node film/scripts/check-theater.mjs "outputs/broken-blocks/episode 2 - The First Hegemon/broken-blocks-2-theater"

# Only when the user asks for sound: render the soundtrack once, then package it (see "Sound" below)
node film/scripts/export-soundtrack.mjs broken-blocks-2.html "outputs/.../broken-blocks-2/soundtrack.wav"
node film/scripts/build-theater.mjs broken-blocks-2.html --in-place `
  --audio="outputs/.../broken-blocks-2/soundtrack.wav" --out="outputs/.../broken-blocks-2-theater"

# A clip with its own trimmed soundtrack:
node film/scripts/build-theater.mjs broken-blocks-2.html --from=0 --to=180 `
  --audio="outputs/.../broken-blocks-2/soundtrack.wav" --out="outputs/.../broken-blocks-2-clip-theater"
```

**The user reviews films in Theater Mode.** After every change they ask for, rebuild the bundle they watch, in its
own folder (`--in-place`, never a new `-v2` folder), run `check-theater.mjs`, and tell them to reload the page
(Ctrl+F5).

### CLI flags

| Flag | Purpose |
| --- | --- |
| `<page.html>` | Film entry HTML at repo root (e.g. `broken-blocks-2.html`, `warring-states-1.html`, `iron-door.html`) |
| `--out=<dir>` | Output directory (cleaned and recreated; keep bundles under `outputs/`, which is gitignored) |
| `--in-place` | Build beside an existing bundle and copy over it: its folder is often locked by a running `serve.mjs` (EPERM on delete). Keeps its `soundtrack.mp3` unless `--audio` makes a new one |
| `--watch` | Keep running and rebuild (in about 2 s) whenever a file the film imports changes; an open page reloads itself. Run it in your own terminal |
| `--from=<s>` / `--to=<s>` | Optional clip window in seconds; trims `soundtrack.mp3` and sets `audioOffset: from` |
| `--audio=<file>` | Only when the user asks for sound: a `soundtrack.wav` from `export-soundtrack.mjs`, transcoded to 192 kbps MP3 |
| `--sound=mix` | Mix the soundtrack in the viewer's browser when there is no MP3 (copies every voice clip; minutes of CPU for a long film) |
| `--audioDir=<subpath>` | Override `public/` audio folder if auto-detection from the film script misses `audioDir` |
| `--quality=<mode>` | Default quality preset (`fast` by default, like the game; `cinema`, `ultra`) |
| `--subs=<mode>` | Default subtitle mode (`bi`, `en`, `zh`, `off`) |
| `--label="<text>"` | Custom splash badge text for clip bundles |
| `--alsoPublic` | Also writes the full-length `soundtrack.mp3` into `public/<film>/` so `?theater` on `npm run dev` streams audio immediately |

### What the bundle contains

```text
<outDir>/
├── index.html          # Film page with injected window.__THEATER_CONFIG__
├── assets/
│   ├── *.js, *.css     # Vite-bundled film, Three.js, and Theater player
│   ├── blocks/, block/, items/, entity/   # textures the film loads directly
│   └── packs/          # the game's default resource pack (faithful_64x): where block textures really load from
├── <audioDir>/audio/
│   └── manifest.json   # voiced line durations and lip-sync (and every clip with --sound=mix)
├── soundtrack.mp3      # only when the user asked for sound (--audio)
├── build-stamp.txt     # written last by every build: serve.mjs reloads the open page when it changes
├── serve.mjs           # Zero-dependency Node HTTP server (with Byte-Range seeking and live reload on /__live)
└── watch-theater.cmd   # Windows one-click launcher
```

### How to open a standalone bundle

Browsers block ES module imports and `fetch()` over `file://`, so open the bundle over HTTP:

- **Windows:** double-click `watch-theater.cmd` (starts `serve.mjs` on an ephemeral `127.0.0.1` port and opens your
  default browser).
- **Any OS / terminal:** `node "<outDir>/serve.mjs"` (pass `--no-open` for headless scripts or manual browser launch).
- **Web hosting:** upload `<outDir>` as-is to any static host (GitHub Pages, Cloudflare Pages, Netlify, S3)—it uses
  `base: './'` relative URLs throughout.

### Live reload: see a change without reopening

The bundle is a built copy of the film, so a code change shows only after a rebuild. The page opened through
`serve.mjs` reloads itself after every rebuild: each build writes `build-stamp.txt` last, `serve.mjs` tells the page
over `/__live` (server-sent events), and the page comes back to the moment it was on, paused, with a note
("Updated · 1:40 · Space to continue"; `cineTheater.js` keeps the position in `sessionStorage` per tab, which also
covers F5 and Vite's reload on `npm run dev`). A bundle older than this needs its `watch-theater.cmd` started once again.

- **Rebuild on every code change:** add `--watch` to the build command and leave it running in your own terminal. Vite
  watches only the files the film imports and rebuilds in about 2 s; a build error leaves the last good build playing.
- **Each in-place build removes the previous build's code files** from `assets/`, so a bundle does not grow with each
  rebuild (episode 1's had reached 51 MB, half of it old builds; 25 MB after).
- Check: `outputs/broken-blocks/episode 1 - Ashes of the Oath/logs/verify-live-reload.mjs` (click play/pause, drag,
  double-click, reload to the same moment).

> **Extra static assets:** `build-theater.mjs` copies the texture folders above and the voice manifest. If a film loads
> other files directly from `public/` (for example `assets/fonts/`), add them to its copy list, and check every
> bundle with `node film/scripts/check-theater.mjs <bundleDir>`: it serves the bundle headless and lists every file
> that fails to load. Episode 2's first bundles lacked `assets/packs/`, so all 874 block textures 404'd and every
> block showed as a flat colour (grass a plain green, stone a bare grey; 2026-11-23).

---

## A film as clips: the standard way to make and review a film

The user's rule (2026-11-27): a film is made and reviewed as Theater Mode clips of half a minute to a minute, in
story order, because a clip loads in a fraction of the whole film's time, plays smoothly, and is rebuilt in seconds
after a change. The whole film is the clips one after another; a render can go clip by clip and be stitched (below).

```powershell
# plan the cuts once (one page load, in the heavy slot), then build every clip (no browser)
node film/scripts/heavy.mjs node film/scripts/build-theater-clips.mjs broken-blocks-gemini4.html `
  --out="outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips" `
  --audio="outputs/broken-blocks/episode 1 - Ashes of the Oath/broken-blocks-gemini4/soundtrack.wav" --plan-only
node film/scripts/build-theater-clips.mjs broken-blocks-gemini4.html --out="<same>" --audio="<same>"
# after a change to one part: rebuild only its clip from the saved plan (seconds)
node film/scripts/build-theater-clips.mjs broken-blocks-gemini4.html --out="<same>" --audio="<same>" --only=7
# the film's timing changed (a line re-voiced, a shot moved): plan again
node film/scripts/build-theater-clips.mjs broken-blocks-gemini4.html --out="<same>" --audio="<same>" --replan
```

- **The cuts** (`clips.json`, and `README.md` beside the clips): on a shot boundary, never inside a spoken line, each
  clip 30-60 s (`--min`, `--max`, `--target`), and among those the cuts that put the fewest scenes in each clip: a
  scene is a place, its cast and its armies, so a clip of one or two scenes builds little. The cold open, which flashes
  later moments, may be a clip of its own. The clips go in `theater1`, `theater2`, ... in story order.
- **Each clip's folder has `story_brief.md`**: what the clip tells (the narrator's words), who speaks, its lines with
  their times and its shots with their scenes, from the film's own story and shot list. It is written with the clip;
  `--briefs` writes only the briefs.
- **A clip has no "Full Film" button** and carries only its stretch of the soundtrack. The bar's controls keep their
  places for the whole clip (the shot's name has a fixed slot and ends in "…" when it is long).
- **The film must build only what its window shows.** `build-theater.mjs` writes the window into the bundle
  (`window.__THEATER_CONFIG__.from` / `to`); a film that reads it skips the rest. *The Age of Broken Blocks* episode 1
  (`src/cinema/broken-blocks/episode-1/brokenFilmGemini4.js`, `CLIP`) is the model:
  - the window is played through once before the director mounts, without drawing (6 poses a second, mapped through
    the cold open), and every figure it never shows leaves the scene;
  - only the figures it shows get their acting faces and surfaces (surfacing every figure was 31 s of a load);
  - the armies of scenes outside the window are not built (`NO_ARMY`), and the physics is baked only round the window;
  - the world's chunks farther than 80 blocks from every camera of the window are dropped;
  - each figure's boxes are drawn with one material a kind of surface (`mergeBoxFaces`: the faces' pixel pictures in
    one small atlas; a Praetorian was about 320 draw calls a frame), and small pieces cast no shadow.
  On the battle at the gate (8:55-9:30), measured headless with the figures, chunks, armies and physics cut, the load
  went from 67 s to 50 s; the frames then still had 3,300-5,900 draw calls (half of them the sun's shadow pass, a
  Praetorian about 320), which is what the box merge and the merged hills are for. Their effect has not been measured
  yet; the user found the clip "much faster" with them.
  Another film gets the same by reading the window the same way; until it does, its clips load like the whole film.
- **Rendering clip by clip.** `scripts/render-film.mjs` renders a window with `--from`/`--to` and encodes in 10 s
  segments that a later render keeps (`--redo`, `scripts/filmSegments.mjs`), so a film can be rendered a clip at a
  time and stitched with ffmpeg's concat. The film's clip mode reads the Theater config only, so an export of a window
  still builds the whole film today: give the export page the same window (`?from=&to=`) before rendering that way.

## Real-time architecture & quality presets

Theater Mode stays smooth at interactive frame rates without giving up the cinematic look by changing three things
compared to the default director preview and offline export:

1. **Direct WebGL presentation (`src/cinema/cineTheater.js`):** The Three.js WebGL canvas is mounted directly inside a
   responsive 16:9 viewport—eliminating the per-frame 2D `<canvas>` `drawImage` framebuffer copy used by offline export.
2. **Hardware-accelerated HTML/CSS cinema overlays:** Letterbox bars, opening title cards, chapter labels, bilingual
   subtitles, vignette, dissolve veils, flash/fade curtains, and the ending moral card render as GPU-composited DOM
   layers at native display DPI. A transparent 2D FX canvas is layered only if the film provides a custom `overlay` hook.
3. **Real-time cinema shader defaults (`src/cinema/claudeStage.js`, `src/cinema/cineRender.js`):**
   - Shadow map size drops from `4096×4096` to `2048×2048` in Theater Mode.
   - Volumetric sun shafts expose `shaftSteps` (`16` in Cinema preset vs. `40` offline).
   - GTAO is skipped completely when `aoIntensity <= 0.001`.
   - Depth of field at `samples === 1` is a gather blur at half size in two passes (`settings.lensGather`, whenever
     `fstop > 0`), shadow edges are filtered with sixteen fixed taps, and a look rig fits the key's shadow map to the
     shot: "One render a frame" below.

### Speed: as fast as the game

The game in Blockyland starts in seconds and runs at 60 fps; Theater Mode should feel the same. Measured on episode 2's
bundle (613 s film, headless, `check-theater.mjs`, 2026-11-23):

| Step | Before | Now | What did it |
| --- | --- | --- | --- |
| Pressing Play to sound and picture | 10+ minutes (the whole soundtrack mixed in the browser first) | at once | no soundtrack by default; the picture never waits for a mix |
| Blocks textured | none (874 textures 404) | all | `assets/packs/` copied into every bundle |
| Physics baked at load (sparks, dust) | 4.2 s | 2.9 s | baked at 30 steps a second in Theater Mode (`createBake({ rate: IS_THEATER ? 30 : 60 })`) |
| Page to the first playable frame | 16.5 s | about 13-18 s | (the world build below is the rest) |
| A frame after the first | | about 30 ms in Fast | Fast preset by default |

Rules for every film and bundle:
- **Fast by default** (`--quality` defaults to `fast`: the game's renderer, no bloom or depth-of-field pass). Viewers
  switch to Cinema for the look.
- **Skip what only the offline render needs** when `IS_THEATER` (`query.has('theater') || window.__THEATER_CONFIG__`):
  surface normal maps (`meshWorld(..., { surfaces: false })`), fewer point lights (episode 2: 4 instead of 10), a coarser
  physics bake.
- **Compact the cast** (`compactCast(cast, { rig })` of `src/cinema/cineCompact.js`, after the figures are dressed): a
  figure is 12-55 draws instead of 100-300. "Keeping the frame rate" below has the call, the budget and the check.
- **No soundtrack unless asked** (above), and never block the picture on audio.
- **Check every bundle** with `check-theater.mjs`: `clean` (no missing files), seconds to ready, frame cost.
- **Check every bundle's draws** with `check-theater-draws.mjs`: `clean` (no shot over 700 draw calls a frame, no figure
  over 60).

What still separates the theater from the game, to fix next (in `src/cinema/claudeStage.js`, shared by every film):
- **The whole world is built before the first frame.** `meshWorld` meshes every chunk of every set (episode 2: 225
  chunks) on the main thread, and lights the whole world first. The game meshes in workers and only near the player:
  mesh the opening scene's chunks first and the rest after the first frame, or in workers.
- **About 900 texture files load one by one.** Build the atlas once at bundle time and ship it as one image.
- **The physics is baked for the whole film at load.** Bake per scene, the first time it plays.

### Quality presets

Viewers can switch presets live from the bottom bar (or via `?quality=`):

| Preset | Renderer path | `samples` | `aoIntensity` | `shaftSteps` | Best for |
| --- | --- | --- | --- | --- | --- |
| `fast` (**Fast 60fps**, bundle default) | Direct `stage.renderer.render()` (`linearOut = 0`) | — | — | — | Everyday review, like the game; integrated GPUs, fast scrubbing |
| `cinema` (**Cinema Bloom+DOF**, dev default) | `cineRender.js` single-pass HDR bloom + gather-blur DOF + shafts | `1` | `0` | `16` | Everyday watching on any discrete or modern integrated GPU |
| `ultra` (**Ultra 2× + AO**) | `cineRender.js` supersampled accumulation + half-res GTAO + shafts | `2` | `0.75` | `28` | High-end GPUs |

### One render a frame: what Cinema and Ultra draw differently from the export

The export averages sixteen renders of each frame, and the average is what makes its background blur and its shadow
edges smooth. One render (Cinema) or two (Ultra) cannot average anything. Until 2026-11-26 they drew the export's own
per-render pieces alone, and a close-up showed it. The user, on `skilltest-cinematic-look-theater` paused at 0:05 in
Cinema: "background is like look through a semi transparent glass, not smooth at all. People's look is quite rough and
has a lot of small triangular spike patterns." What the two presets do now (`applyQuality` in `cineTheater.js`; the
Fast preset and the export do none of it):

| | Was | Now | Setting |
| --- | --- | --- | --- |
| Background blur | 28 taps on a spiral over up to 37 pixels, with no regard for depth: 28 copies of the background, and the subject smeared into it | a gather blur at half size, twice (32 taps, then 16 over a disc 0.3 as wide), each tap counted only if its own blur reaches the pixel from the pixel's side of the focus | `cine.settings.lensGather` |
| The lit air | added after the blur, with its ray-march noise | added before the blur: its noise is blurred with the background | (with `lensGather`) |
| Shadow edges, every light | three.js r186's five taps on a disc turned by noise at every pixel: a dither along every edge | sixteen taps on a fixed disc, 1.5 texels wide: smooth, the same on every frame | `softShadowKernel()`; a light's `shadow.radius` negative |
| The key's shadow under a look | one map for 48 x 48 blocks: a face was 21 texels wide, a brim's shadow on it a sawtooth; 5.6 cm of depth bias let light in under the brim | the map covers 10 to 48 blocks round the subject by the size of the shot (a close-up: 10, a face 102 texels wide), biases of a few texels, the map held still on the world while the subject sways | `cine.settings.shadowFit` (`cineLook.js` `shadowBox`) |
| Film grain | the look's (0.012: made for a 1080p video; upscaled by the page it is a pattern) | at most 0.004, one step of the display: enough to hide banding in a smooth blur | `cine.settings.grainMax` |

A film without a look rig gets the gather blur, the fixed shadow filter and the grain cap; the fitted shadow map is
the rig's (it knows the subject).

### Shimmer: far textures and cut-outs that crawl

One render a frame at 1× has nothing to average the crawl of a texture whose texels are smaller than a pixel. The user,
on *The Age of Broken Blocks* ep. 1 clip 1 in Fast (2026-12-03): "there are moving stripes on the far away structures
when the camera moves, and there are moving stripe patterns on certain structure, like the gold block here".
Measured (`outputs/broken-blocks/episode 1 - Ashes of the Oath/build-critic/round-02/STRIPES.md`): the stripes were the
world atlas sampled nearest within its mip level, and the 64x pack's stained glass (alpha 0.40) sitting on the cut-out
threshold of 0.4, so its panes were kept or dropped by rounding and the dark window recess showed through in patches
that moved. Shadows (off, biases a few texels, a fixed filter) changed nothing. Since then `meshWorld`
(`claudeStage.js`) gives Theater Mode, in every preset, a world atlas minified trilinearly and cut-outs at 0.3
(`CUTOUT_THEATER`); the export is unchanged, and `?world=export` draws a bundle's world the export's way. Far
leaf canopies twinkled too: a leaf's holes (4 × 4 texels in the 64x pack) are a pixel wide at 10-16 pixels a block and
showed bright snow or sky in specks that moved (clip 1's `realmYan` and `realmChu`). So `fillLeafHoles` makes the
leaves' tiles opaque in the atlas's far mip levels (from level 2 of 64-px tiles, 1 of 16-px), the holes filled with the
mean of the leaf's own darkest quarter of texels; a block under about 26 pixels draws its leaves solid, as Minecraft's
mipmapped leaves do, and leaves near the lens are drawn from levels 0 and 1, which are untouched (shimmer of
`realmYan` 2.77 → 1.90 in Fast, 2.68 → 1.71 in Cinema; no frame cost). Alpha to coverage made the leaves worse, and the
plain average lit the filled holes by a third. Not filled: plants on crossed quads (grass, flowers, bamboo's leaves:
filled, each would be a square) and vines.

The user, after those fixes: "the stripes are just better but not completely gone. The stripes are most obvious on white
objects like snow, or the white marble road". Two causes, measured on the user's two views and on the shimmer reel
(below):

- **The neighbour tile of the atlas, bled round every far block.** Trilinear minification blends a texel with its
  neighbours, and at a block's edge the neighbour is the next tile of the atlas (half a texel of level 5 is a quarter of
  a 64-px tile); and a face's edge pixels are shaded at the pixel's centre, outside the face, where the UV has already
  run into the next tile. Every far block had a line of another block's colour round it: white and yellow bands across
  the red carpet of the marble road, a grid on the snow and on the quartz that beat into stripes. `sampleInTile`
  (`claudeStage.js`, Theater only) takes the UV inside the face (`centroid`; the mip level still from the plain UV) and
  reads each of the two levels inside the tile, clamped by half a texel of that level. On the user's road view the
  carpet's alias went 21.3 → 0.9 and its shimmer 1.14 → 0.14 (Fast); on the snow view the snow's alias 3.95 → 1.42; no
  frame cost.
- **The snow hill's steps themselves.** What crawls on Yan's stepped hill now is geometry: a step 4-5 pixels a block,
  white tops against blue-grey risers, whose edges the canvas's 4 samples a pixel resolve in 5 levels (the snow's shimmer
  4.42 → 3.88 only). Shadows off, anisotropic filtering and flattening the far levels' tiles changed nothing; more samples
  a pixel do (see STRIPES.md, round 3: 8 samples, 2× supersampling); temporal antialiasing is the last resort and the
  user's decision.

`?world=export` still draws a bundle's world the export's way, for a comparison. **The shimmer reel**
(`shimmer-reel.html`, `film/shimmer-reel/shimmerReel.js`: 24 s, no figures, only the lens moves) drifts over the places
that crawled: the city from the air, the gate and the marble road from the moat, the road at a standing man's height,
Yan's snowy hills from clip 1's distance and from the air, Chu's forest. Build it with
`node film/scripts/build-theater.mjs shimmer-reel.html --out=<dir>` and measure the engine on it after any change to the
world's textures or sampling.

**Check every bundle for shimmer** before it goes to review:

```bash
node film/scripts/heavy.mjs node film/scripts/check-theater-shimmer.mjs <bundle folder | page.html> <outDir> [--shots=a|b] [--fps=240,30]
```

It draws 31 frames in a row in the middle of every shot, in Fast and in Cinema, and measures the mean of
|f0 − 2 f1 + f2| (luma, 0-255) over each three. The steps are an eighth of a frame (240 a second): there the picture moves
under a pixel a step, so a well-filtered picture gives almost nothing and only what jumps (a texel, a cut-out, a shadow
texel) counts. A lens that turns faster than 6° a second is measured at a finer step, so that it too moves under a
pixel (an orbit at 28°/s: 1/1200 s; `--turn=`). At 30 fps the same metric is mostly the camera's own motion (12-15 levels over a moving city before and
after the fix), so `--fps=240,30` reports it for the record and judges the first. Each shot gets a number, the share of
the frame over 10 levels ("hot"), and a heat map (`<outDir>/<preset>/<shot>-heat.png`). A moving shot over 2.3 levels
or 3 % hot fails. A mean over the frame hides stripes on a small bright patch, so the heat is also averaged in tiles
of 32 px: more than `--tilesMax` (0) tiles over `--tileLimit` (6 levels) fails (outlined in cyan on the heat map). And
stripes that slide smoothly (moire) are missed by a second difference: so in Fast the first frame of each shot is drawn
again at 3× and averaged down, both are blurred 5 × 5 px, and their difference ("alias") is averaged in the same tiles: a
tile over `--aliasLimit` (10 levels) fails (`<shot>-alias.png`, `<shot>-ref.png`). On the user's road view the carpet
scored 25 before the fix and 0.9 after; grass tufts and flowers near the lens score 6-10 and still twinkle (not filled,
as above). `clean` otherwise. Moving figures add their own differences: look at a failing shot's heat map before
believing it. `--regions=name@shot:x,y,w,h` measures a box alone and writes it out at 4× (three frames and the heat),
`--exp=<file.mjs>` measures changes made in the page one at a time in the same load, and `--timing` gives ms a frame
for the page and each change turn about.

### A paused frame is refined

A viewer who reviews a film pauses it, and a paused frame should be the film's real picture, not a sketch of it. When
the picture has stood still for 0.18 s in Cinema or Ultra, Theater Mode draws the same frame again with the export's
sixteen renders (the lens, the sun's disc, sub-pixel and shutter positions, ambient occlusion, 40 air steps:
`cine.still()` in `cineRender.js`), a few renders each animation frame so the page stays live, and shows it when all
sixteen are in. The badge at the top right counts (`refining 7/16`) and then says `still · 16 renders`. Anything that
draws a frame starts it over: Play, a seek, a step with `,` / `.`, a preset, the orbit camera. `?refine=off` (or
`refine: false` in `window.__THEATER_CONFIG__`) leaves a paused frame as it was played;
`window.pilot.theater.getMetrics().still` is `{ drawn, samples, done, ms }`.

What a refined frame has that a playing one has not: motion blur, ambient occlusion, shadow edges softened by the
look's sun (`key.soft`), anti-aliasing from sixteen sub-pixel positions. So a paused frame is a little darker in
creases than the frame that was playing. It keeps the fitted shadow map and the grain cap, so it is not the export's
picture pixel for pixel: its shadows are finer than the export's.

### Keeping the frame rate: compact figures and the draw budget

**A figure as it is built costs 100-300 draw calls a frame, and every one of them refreshes a material.** A cast-kit
figure is boxes with a material on each face, so a rank of thirteen was 3,400 draw calls and 2,571 materials a frame:
81-88 ms a frame, played at 12-13 frames a second, on the Iris Xe laptop the films are reviewed on, 48-57 ms
of it in the picture pass alone (three.js refreshes and uploads a material's whole set of uniforms for each draw:
about 18 microseconds a draw; the shadow pass, whose draws share one depth material, was 4 microseconds a draw).
Measured 2026-11-27 (`outputs/skill-tests/theater-speed/round-01/DELIVERY.md`).

**One call makes a figure compact** (`src/cinema/cineCompact.js`):

```js
import { compactCast, compactPilot } from './cineCompact.js';   // from a skill test: '../cineCompact.js'
// after every figure is built, dressed, surfaced and armed (surfaceFigure, armour, hair, weapons, floorMaterials),
// before the first frame, before cineGI.applyGI, and with the look rig if the film has one:
const compacted = compactCast(cast, { rig });
await D.mount({ ... });
window.pilot.compact = Object.assign(compactPilot(), { cast: compacted });   // the switch the tools use
```

- **What it does.** Every plain opaque piece of the figure (its skinned limbs, its body's boxes, armour, hair, a
  helmet, a shield, a sword) is drawn by one skinned mesh whose bones are the pieces themselves, from one picture atlas
  a figure with a material for each kind of surface; the shadow is cast by a second mesh over the same vertices in one
  draw. A figure goes from 100-300 draws in the picture to 12-55, from 100-290 into the shadow map to 1-3, and from
  100-300 materials to 7-30 (an acting face is 13-20 of them: it is left as it is). Measured on the six skill tests
  that use it (archery, the look, body-acting, camera-shots, character-surface, facial-acting).
- **The picture is the same.** Each piece is drawn exactly where its own object is (a pose, a fist turned by
  `wristFists`, a squash), with its own pixels (nearest when enlarged; mip levels made cell by cell, so nothing bleeds; a picture its own
  mesh drew nearest when small, as the game's horse coats, is read nearest from the same atlas),
  the look rig's edge and ramp, the depth steps of `outfitLayers.js`, the same shadow casters, and the normals its own
  mesh had (`COMPACT_NORMALS`: three.js turns a skinned vertex's normal by the skin matrix itself, which is a degree or
  so off wherever a piece is scaled unevenly against the figure, and every figure posed by `poseFigure` breathes by
  scaling its chest bone; without it a glint or a lit edge came and went a frame apart from the own pieces). Drawn both
  ways in one page load (every frame compared is in `outputs/skill-tests/theater-speed/round-01/DELIVERY.md`, sections
  4 and 12), 0.1-3% of the pixels differ by one level or more and at most 0.13% by nine or more, on the outlines of
  pieces and where a border between two tones steps from one row of pixels to the next (the same border a pixel along).
- **What is left as it was**: an acting face's pieces, flat planes (a painted face, a decal), anything see-through,
  unlit (`glowTrim`), coloured by its vertices (the archery module's bows, quivers and arrows) or with a shader of its
  own, and any mesh with `userData.compact = false`. So **a cheap stand-in made of vertex colours is a step back**
  under compact: the horse test's cheap riders were 945 draws a frame in its troop shots where full figures are 850, no
  slower, with their own pixels; that film draws full figures in Theater Mode since 2026-11-27.
- **What the film does afterwards is followed**: a piece hidden or shown; a prop that leaves the figure (a weapon
  dropped, a shield handed over: its own mesh is drawn while it is away); a depth step that the layers' watch changes;
  a piece whose picture or shape the film changes while it plays (a bow string rewritten every frame, a face
  repainted): that piece goes back to its own mesh for good, the frame it changes, and the page's console says so
  (`[compact] wei: "bow string" changes while the film plays`). A piece that changes on purpose every frame is better
  marked `userData.compact = false` before the call.
- **A piece hidden for good** (a shield that breaks): by default its runs are still drawn, with no area, and cost their
  draws. `compactCast(cast, { rig, skipHidden: true })` lays the runs out again on the frame a piece is hidden, shown,
  leaves the figure or is given back, so a hidden piece costs nothing (the picture is the same; the index buffer is made
  once with room for every piece). Off by default.
- **It is opt-in, and on in Theater Mode only.** A film that does not call it draws as before. A film that calls it is
  compact when the page is a Theater page (`?theater`, or a bundle) or has `?compact=1`; `?compact=0` draws the
  figures' own pieces. The checks load plain pages, so they measure the figures as built. The figure's own meshes stay
  in the scene on a layer no camera draws, with their materials and boxes: everything that measures a figure (a check,
  the rig's skin tone, a raycast) reads what it always read. `window.pilot.compact.set(false)` and `.set(true)` switch
  at run time: the same frame both ways in one page load.

**The budget** (`DRAW_BUDGET` in `cineCompact.js`): **700 draw calls a frame, all passes; 60 draws a figure.**
A Cinema frame with nothing in it is 23-25 ms on that laptop, which leaves 9 ms for everything else at 30 frames a
second: 700 draws are about 5 ms of it when most share a material. A shot over the budget is a shot to change: compact its
figures, pose only who the shot shows, or draw a crowd as instances (`createModelArmy`).

```powershell
# a page (dev server, ?theater) or a bundle folder: every shot's draws, uniform uploads, figures and their draws
node film/scripts/heavy.mjs node film/scripts/check-theater-draws.mjs skilltest-archery.html
node film/scripts/heavy.mjs node film/scripts/check-theater-draws.mjs film/guides/tests/ARCHERY/skilltest-archery-theater
```

It must say `clean` before a bundle goes to review. It counts at the WebGL calls themselves, so it holds for any film;
the milliseconds it prints are that machine at that moment, the draws are the film.

**How to measure a frame rate so it can be believed.** One run differs from the next by up to a factor of two on a
shared machine, so never compare two runs: compare two ways of drawing in ONE page load, turn about.

- `gl.finish()` does not wait for the GPU in Edge: a frame "timed" with it reads 6-18 ms where the GPU needs 24. Read
  one pixel back from a small framebuffer of your own after the frame (`sync()` in
  `film/scripts/theater-both-ways.mjs`).
- `node film/scripts/heavy.mjs node film/scripts/theater-both-ways.mjs <page | bundle> <outDir> --all --shotsTop=2
  --cropsEvery=3 --stills=2 --framesDir=<dir> --play=2`: every shot timed both ways turn about (medians, each turn's
  median, free memory), the two slowest split by pass, every third shot's frame drawn both ways with the count of
  pixels that differ and enlarged crops (look at them), two paused frames the same way, a screenshot of every shot,
  and every shot PLAYED by the Theater itself both ways turn about: frames drawn a second, the number a viewer gets.
- `node film/scripts/heavy.mjs node film/scripts/theater-passes.mjs <page | bundle> <out.txt> --shots=<names>`: what
  the shadow map, the lit air, the lens's blurs, bloom and the figures each cost inside a playing frame.
- **Before a compact bundle goes to review, check it in motion**: `node film/scripts/heavy.mjs node
  film/scripts/theater-motion.mjs <page | bundle> <outDir>` draws every frame as the Theater plays it, a run with the
  figures' own pieces and the same run compact, and writes out any frame far from its shot's usual difference (a piece
  missing or popping for a frame, a prop that vanishes as it leaves a hand). Look at every picture it writes; run the
  stretch again with `--control` (own pieces both times): a spike that is there too is the film's own frame-to-frame
  state (a cut, a face that remembers), not compact's. Stills alone do not see motion: on 2026-11-27 the four bundles
  checked this way had no piece missing or popping in 3,400 frames, one glint and one lit edge that differed for a
  moment, and two cuts that differ in any second drawing.
- `node film/scripts/heavy.mjs node film/scripts/theater-switch.mjs <page | bundle> <out.md> --a=<js> --b=<js>`: any
  run-time switch both ways in one page load (posing ms, frame ms, every shot played, the middle frames pixel by pixel).

**What still costs, with compact figures** (the same laptop):

- **The preset itself: 23-25 ms with nothing in the shot.** One pass left out of a playing frame at a time
  (`theater-passes.mjs` on the archery bundle): the sun's shadow map is 6-9 ms of every frame (6.0 with nobody in the
  shot: the ground and the trees drawn a second time), the lens's blurs 1-4, bloom 1-3, the lit air about 1. No shot
  plays above about 42 frames a second in Cinema on that laptop, and a shot has 9-10 ms for everything else at 30.
- **Posing.** A figure is about 110 objects whose matrices are made again every frame, a layers' watch, its moves and
  its face. Measured without a profiler (from a frame's start to the stage's first render call, in one page load): 4-5 ms
  for the archery test's thirteen figures, 2-3 ms for the look test's five; a sampling CPU profile reads three times
  that. With compact figures a crowded frame is the GPU's and the renderer's, not the posing's. **Pose only the
  figures a shot shows** (a figure that is not visible costs nothing to draw and should not be posed either).
  **Watch the layers the fast way**: a film whose settle() makes each figure's matrices and then watches its layers
  passes two opt-ins, `a.updateMatrixWorld(true); watchLayers(a, { fresh: true, quick: true })` (`src/outfitLayers.js`):
  `fresh` because the matrices were just made (the watch made them a second time), `quick` because only the pieces with
  a piece on another bone within reach need comparing face by face (a dressed figure has dozens of pieces that share a
  depth step with a piece on another bone, and the plain watch compared all of them in pairs every frame). The same
  pairs are found and settled (`tests/outfitLayers.test.js`, 80 poses). The gain is a few tenths of a millisecond a
  frame in the skill tests (the archery rank's posing 4.6 -> 4.3 ms; figures with many more such pieces gain more:
  3.5 -> 1.5 ms for thirteen of 59 in node). The archery, look, character-surface and facial-acting skill
  tests have it (`const WATCH = { fresh: true, quick: true }`; `window.pilot.watch` lets a tool switch it).
- **A smear** (`smearOf`, `shot.smear`) draws the scene 4-8 times in each of its frames: those frames cost that many
  frames. The check shows such a frame as `4x199` and judges one render's draws.
- **An acting face** is 13-20 draws with materials of their own; it is left as it is. In a close shot of five figures
  with acting faces (the look test's line-up) they are 72 of 330 draws, and the uniforms each draw uploads are the
  largest CPU cost left: compacting the acting face is the next gain for close shots (not done).
- **More than about twenty-five compact figures in one shot** are over the budget (25-30 draws each, and about
  0.35 ms of posing each, all of it posed every frame): the mass of an army is an instanced crowd (`createModelArmy`), compact figures are its cast and its front rank.

---

## Sound: none by default, a soundtrack only when asked for

**By default a bundle has no soundtrack and the theater makes none.** The picture plays at once and the subtitles
carry every line. Mixing a film's soundtrack is the slowest thing in Theater Mode: episode 2's 10-minute
`soundtrack()` took over 10 minutes of CPU in the browser, and the theater used to hold the picture until it was done.

**Make a soundtrack only when the user asks for sound:**
1. `node film/scripts/export-soundtrack.mjs <page.html> <out.wav>` renders it once (about the film's length in time and
   a few hundred MB). On this machine Claude Code's memory reaper kills it as a background shell, so give the user the
   command, or a one-click `.cmd` like episode 2's `runners/make-soundtrack.cmd`, to run in their own terminal.
2. `build-theater.mjs ... --in-place --audio=<out.wav>` puts it in the bundle as `soundtrack.mp3`.
3. **Whenever the film's timing changes** (a line's pause, a re-voiced line), the MP3 is out of sync from that point
   on: remove it from the bundle (back it up first) and tell the user, or make a new one if they asked for sound.

On load, `cineTheater.js` resolves the sound in order:
1. **Streaming `<audio>` (`audioMode = 'stream'`):** `config.audioUrl` (`./soundtrack.mp3` in bundles) or, in Vite dev
   mode, `<audioDir parent>/soundtrack.mp3`, probed with a `HEAD` request. Playback starts at once, and the stream is
   the master clock, so dialogue, music and foley stay on the picture. `serve.mjs` answers byte ranges, so seeking is
   instant.
2. **`?sound=mix` (or `--sound=mix`, `audioMode = 'synth'`):** the film's `buildAudio()` runs in the browser. **The
   picture never waits for it:** Play starts the film at once and the sound joins, in sync, when the mix is ready.
3. **Otherwise `audioMode = 'none'`:** silent, subtitles on.

---

## Viewer controls & 3D Director Cam

While playing, the bottom bar, FPS badge, and cursor auto-hide after **2.5 seconds** of mouse inactivity, and subtitles
glide down to sit just above the lower letterbox bar. Moving the mouse or pausing brings the HUD back and lifts the
subtitles cleanly above the controls.

### Controls & keyboard shortcuts

| Input | Action |
| --- | --- |
| `Space` / click the picture | Play / Pause (a drag orbits instead, when paused). A paused frame is refined to the export's sixteen renders: the badge says `still · 16 renders` when it is done |
| Double-click the picture | Fullscreen (the play state is unchanged, as on YouTube) |
| `←` / `→` | Seek `-5 s` / `+5 s` |
| `,` / `.` (while paused) | Step backward / forward by 1 film frame (`1 / story.fps`) |
| Scrub bar | Click or drag to seek; hover shows live timestamp + shot name; ticks mark chapters |
| Splash chapter pills | Jump straight to any chapter and start playing |
| `Clip ↔ Full Film` button | Unlocks the entire episode when opened in Clip Mode (and switches back) |
| Subtitle selector | Live switch: `EN + ZH`, `EN`, `ZH`, `Off` |
| Quality / Speed selectors | Switch `Fast` / `Cinema` / `Ultra` and `0.5×` / `0.75×` / `1×` / `1.25×` / `1.5×` / `2×` |
| `F` / `M` | Fullscreen / Mute |
| `O` / **3D Orbit** button / **drag on paused frame** | Enter or exit **Pause-to-Orbit 3D Director Cam** |

### Pause-to-Orbit 3D Director Cam

When paused (or after clicking **3D Orbit** / pressing `O`), the film clock freezes on the exact frame and the camera
detaches from the scripted shot (`orbitStep()` in `src/cinema/cineTheater.js`):

- **Left-drag:** orbit spherically around the shot's look target
- **Mouse wheel:** zoom in / out (`1.2`–`160` blocks)
- **`W` / `A` / `S` / `D`:** pan target horizontally relative to camera yaw
- **`Q` / `E`:** lower / raise target elevation
- **`O`, Return to Film, or `Space` (Play):** snap back to the scripted camera and resume

---

## Authoring tips for Theater-friendly films

Theater Mode reads the same `story` object your film already passes to `claudeDirector.js`. A few optional fields make
the Theater experience noticeably sharper:

- **`story.posterTime`:** Timestamp (in seconds) rendered behind the splash Play button. Defaults to `clipFrom + 4.5`
  so the splash shows an atmospheric lit frame instead of an opening fade from black. Set `posterTime` if your film's
  best establishing still is at a different second.
- **A label's `kind`:** `{ from, to, text, kind: 'before' | 'after' }` puts a badge over the label: red "BEFORE THE FIX: a
  fault shown on purpose", green "AFTER THE FIX". For skill tests that show a fault on purpose and then its fix. Only
  one label shows at a time (the first whose span holds the playhead), so spans must not overlap.
- **`story.labels`:** `[{ from, to, text }]` entries automatically populate both the on-screen chapter card and the
  clickable chapter ticks & splash pills (via `buildChapters()`, which falls back to scene transitions if fewer than 3
  labels fall inside `[from, to]`).
- **`story.coldOpen`, `story.moral`, `story.hideSubtitles`, `story.noTitle`, `story.noEndCard`:** Honoured identically
  to offline renders in `claudeDirector.js`.
- **The picture leads the clock.** Every place the cold open cuts to (`story.coldOpen.clips`) is drawn once behind
  the splash, one per idle moment *after* the poster is up (never before the page is ready: drawing all six first
  took episode 1's bundle from 16 s to 49-74 s to ready), so its shaders compile before anyone presses Play; Play draws the first frame and waits two
  animation frames before the sound and the clock start; and any frame that takes over 0.25 s while playing holds the
  sound and the clock at the picture. Without these, the first draws of episode 1's cold open (10 s on a cold GPU)
  let the sound run straight past the 15 s cold open (*The Age of Broken Blocks*, 2026-11-23). The big Play button hides
  the controls after `startPlay()` returns, so the opening plays clean. Check it with a headless click on
  `.th-big-play` and read `.th-time` 1, 3 and 6 s later (`outputs/broken-blocks/episode 1 - Ashes of the Oath/logs/verify-first-play.mjs`).
- **Clip boundary fade:** In Clip Mode, Theater Mode applies a short 0.35 s fade-out right before `clipTo` so trimmed
  clips end cleanly instead of cutting mid-frame; unlocking `Full Film` removes it.

---

## Programmatic API & verification

When Theater Mode mounts, `claudeDirector.js` exposes the controller on `window.pilot.theater`:

```js
window.pilot.theater.seek(95.0);          // seek & render exact frame
window.pilot.theater.setQuality('fast');  // 'fast' | 'cinema' | 'ultra'
window.pilot.theater.setSubs('en');       // 'bi' | 'en' | 'zh' | 'off'
window.pilot.theater.enterOrbit();        // detach camera at current frame
window.pilot.theater.exitOrbit();         // return to scripted shot
window.pilot.theater.renderFrame(110);    // render arbitrary t (benchmarking / stills)
window.pilot.theater.getMetrics();        // { fps, frameMs, framesRendered, quality, audioMode, position, clipFrom, clipTo, orbitMode, still }
window.pilot.theater.chapters;            // [{ t, title, scene }, ...]
```

### Tests

Pure config, chapter extraction, subtitle timing, and 3D orbit math are unit-tested in `tests/cineTheater.test.js`:

```powershell
node scripts/test.mjs --files src/cinema/cineTheater.js,tests/cineTheater.test.js
```
