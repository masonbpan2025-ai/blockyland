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
   - Single-pass 8-tap spiral depth of field activates at `samples === 1` whenever `fstop > 0`, giving real bokeh without
     multi-sample accumulation.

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
- **No soundtrack unless asked** (above), and never block the picture on audio.
- **Check every bundle** with `check-theater.mjs`: `clean` (no missing files), seconds to ready, frame cost.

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
| `cinema` (**Cinema Bloom+DOF**, dev default) | `cineRender.js` single-pass HDR bloom + 8-tap spiral DOF + shafts | `1` | `0` | `16` | Everyday watching on any discrete or modern integrated GPU |
| `ultra` (**Ultra 2× + AO**) | `cineRender.js` supersampled accumulation + half-res GTAO + shafts | `2` | `0.75` | `28` | High-end GPUs or paused hero frames / screenshots |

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
| `Space` / click the picture | Play / Pause (a drag orbits instead, when paused) |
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
window.pilot.theater.getMetrics();        // { fps, frameMs, framesRendered, quality, audioMode, position, clipFrom, clipTo, orbitMode }
window.pilot.theater.chapters;            // [{ t, title, scene }, ...]
```

### Tests

Pure config, chapter extraction, subtitle timing, and 3D orbit math are unit-tested in `tests/cineTheater.test.js`:

```powershell
node scripts/test.mjs --files src/cinema/cineTheater.js,tests/cineTheater.test.js
```
