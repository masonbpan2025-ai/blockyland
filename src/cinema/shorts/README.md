# `cinema-lab` — Original-Mob Default & Automated Video Workflow

This folder documents the rules and end-to-end automated pipeline for videos produced under `outputs/cinema-lab/` (and their committed source pages/modules, such as `short-*.html` and `src/cinema/shorts/`).

> [!IMPORTANT]
> **Default Character Rule (Mandatory Unless Explicitly Overridden)**
>
> Unless the user **explicitly requests** otherwise (for example, asking for *The Age of Broken Blocks* cast, human characters, or custom stylized OCs), **every video in `cinema-lab` MUST use original Minecraft characters — mobs from the main game — only.**

> [!IMPORTANT]
> **Skill-Usage Maximization Rule (Mandatory — Even for Shorts)**
>
> Even for short-form `cinema-lab` videos and Shorts, **maximize reuse of existing skills and test scenes** under `film/guides/` and `src/cinema/skillTests/` instead of inventing simplified hand-made choreography, cameras, or effects (matching `src/cinema/broken-blocks/GUIDELINE.md` §0, `film/BUILDER_CRITIC.md` §1, `film/README.md` "The first rule", and `film/guides/SKILL_CALLS.md` Rules 0, 0b, 0c).
>
> **Lesson learned (`short-warden-golem` vs `bodyfight-golem-warden`):** When `short-warden-golem` re-wrote a simplified fight by hand, pacing slowed down and knock-back flew opposite to the hit. When `bodyfight-golem-warden` reused `skilltest-body-fight-opus-theater` directly (swapping only the cast to vanilla Iron Golem + Warden and the set to a Minecraft battle arena), movement, hit-stop, contact accuracy (63/66 blows), camera work, shock rings, and sound immediately matched movie quality.
>
> - **Reuse first, bend the story slightly to fit, invent last:** Consult `film/guides/SCENE_MENU.md`, `film/guides/SKILL_CALLS.md`, `film/references/skill-tests/NOTES.md`, and the relevant test's `frames30/` / `NOTES.md` *before* writing any story beat or code. Keep what the beat means and adjust minor details to match an existing closed skill (`BODY_FIGHT`, `SWORD_FIGHT`, `ARCHERY`, `HORSE_RIDING`, `CATAPULT`, `BODY_ACTING`, `FACIAL_ACTING`, `CAMERA_SHOTS`, `CINEMATIC_LOOK`, etc.) rather than writing custom substitutes.
> - **Always pass this rule to subagents (including Claude Code):** Every brief sent to another agent to build or review a `cinema-lab` video must require checking `film/guides/SKILL_CALLS.md` + `SCENE_MENU.md` and maximizing skill/test-scene reuse, and must name the exact skill test(s) it adapts.
> - **Justify any unavoidable invention:** Anything written by hand that no game asset or skill covers must be recorded in the video's brief/plan (or `INVENTIONS.md`) with: (1) what was checked in the game and `film/guides/`, (2) why none of them fits (even with the story adjusted slightly), and (3) why the invention is strictly necessary.
> - **No debug/skill-test chrome in final uploads:** Set `chrome: false`, `labels: []`, `brand: ''`, `englishTitle: ''`, `noTitle: true`, and `noEndCard: true` on the `story` object (unless intentional captions are designed) so test row labels and `Blockyland Studios` top bars never leak into published Shorts or videos.

> [!IMPORTANT]
> **Temporary Output Cleanup & Commit/Push (Mandatory After Publish)**
>
> 1. **Clean up temp files:** Renders produce hundreds of megabytes per video (`bundle/`, `frames/`, `stills/`, `soundtrack.wav`, `.mp4`, logs, and staged thumbnails). Once a video is **uploaded, verified** (`processingStatus: succeeded`, custom thumbnail live, `privacyStatus: public`), **delete all temporary output files for that run** (`outputs/cinema-lab/<name>/`, `.tmp/shorts-thumb/`, and any scratch briefs/logs you created under `.tmp/`). **Delete ONLY your own `<name>/` folder and staging files** — never delete other agents' folders under `outputs/` or unrelated `.tmp/` caches.
> 2. **Always commit and push when finished:** For `cinema-lab` Shorts, always commit and push your own finished source files (`short-<name>.html`, `src/cinema/shorts/*.js`, `src/cinema/shorts/README.md`) right after finishing — stage **only your own files by name** (never `git add -A` / `git add .`, never `outputs/`, `.tmp/`, or other agents' edits), pass `npm run test:preflight` before pushing, and never use `--no-verify`.

## 1. Character Rules

### Allowed (Default)
- **Main-game mobs built from vanilla models and textures** under `public/assets/entity/` (matching `src/mobs.js`), via `src/cinema/shorts/originalMobs.js` or equivalent vanilla-mob builders:
  - **Villagers:** `villager.png` + `villager/type/<biome>.png` + `villager/profession/<job>.png` (e.g., `fletcher`, `farmer`, `librarian`, `butcher`, `armorer`, `cleric`, `mason`, `shepherd`, `cartographer`, `toolsmith`, `weaponsmith`, `fisherman`, `nitwit`), including baby villager scale/proportions.
  - **Wandering Trader:** `wandering_trader.png` (and trader llama if needed).
  - **Village Defenders:** **Iron Golems** (`iron_golem.png`, vanilla `8×10×8` head, `18×12×11` torso, `4×30×6` arms, `6×16×5` legs) or **Snow Golems** (`snow_golem.png`).
  - **Raiders / Illagers:** **Pillagers** (`pillager.png`), **Vindicators** (`illager/vindicator.png`), **Evokers** (`illager/evoker.png`), **Ravagers** (`illager/ravager.png`), **Witches** (`witch.png`).
  - **Other main-game mobs:** any mob shipped in `src/mobs.js` / `public/assets/entity/`.
- **Vanilla silhouettes and faces:** keep the original blocky noses, unibrows, eye colors, and un-armored mob silhouettes.
- **Minimal mob-faithful motion:** use simple vanilla-matched blinks (e.g., a skin-colored eyelid shutter), head turns, nods, crouches, arm raises, and camera/timing beats for acting.
- **Giant roles:** when a skill (such as `CATAPULT`) calls for a large loader/brute and the user has not asked for custom monsters, use **scaled-up original main-game mobs** (e.g., scaled Pillager, Vindicator, or Evoker) rather than custom ogre/troll rigs.

### Disallowed (Unless Explicitly Requested)
- Importing `src/cinema/brokenCast*.js` (including `brokenCastGemini4.js`), `src/cinema/broken-blocks/` named cast, or skill-test casts that wrap them (for example `src/cinema/skillTests/catapultOpusCast.js` — its `townsfolk()` and `soldiers()` are Broken Blocks human figures and its `crew()` adds custom armor/helmets/painted human faces).
- Adding Broken Blocks human faces (`replacePaintedFace` with blue/purple/amber human irises, split eyebrows, lips, cheekbones, beards, or hair shells) onto main-game mobs.
- Adding custom medieval steel helmets, crests, pauldrons, or shields onto villagers or golems.
- Using non-vanilla creature rigs (such as `cineCatapultOpusGiant.js` ogres with ears, tusks, bare chests, and loincloths).

## 2. Where Files Live

- **Committed source code (git):**
  - Entry page: `short-<name>.html` (or film HTML page)
  - Modules: `src/cinema/shorts/<name>{Story,Set,Cast,Play,Film,Sound}.js`, reusable vanilla-mob kit `src/cinema/shorts/originalMobs.js`, and vertical renderer `src/cinema/shorts/render-vertical.mjs`
  - Documentation & briefs: `src/cinema/shorts/README.md` (this file; top-level `cinema-*` is reserved for ignored media by `scripts/checkLargeFiles.mjs`), stories/notes per `docs/SHIPPING.md`
- **Generated run output (gitignored, never committed — delete after Stage 7 verification):**
  - `outputs/cinema-lab/<name>/` — `bundle/`, `frames/`, `stills/`, `soundtrack.wav`, `check.json`, `report.json`, `storyboard.jpg`, `<name>.mp4`, `round-XX/REVIEW.md`, `logs/`
  - Temporary staging (e.g., thumbnails, description text, scratch briefs/logs): `.tmp/`
- **YouTube OAuth credentials (outside the repo):**
  - `~/.config/blockyland-youtube/client_secret.json` and `token.json` (used by `scripts/youtube.mjs`; never commit or print).

## 3. Automated Video Pipeline

```text
1. Brief & Story  ->  2. Isolated Code (original mobs)  ->  3. Build Bundle
        ->  4. Render + Audio + Checks  ->  5. Builder/Critic Review
        ->  6. Fix Pass & Re-render  ->  7. Thumbnail + YouTube Upload + Verify
        ->  8. Clean Up Temporary Outputs  ->  9. Commit & Push Source (mandatory)
```

### Stage 1 — Story, Format & Creative Brief
1. Choose a short, high-retention hook built around a Blockyland cinema skill (`film/guides/*.md`, e.g. `CATAPULT.md`, `BODY_FIGHT.md`). **Start from the skill menu (`film/guides/SCENE_MENU.md`, `film/guides/SKILL_CALLS.md`, `film/references/skill-tests/NOTES.md`)** and adapt the story beat slightly if needed so existing closed skill modules and test scenes carry as much of the video as possible (per the Skill-Usage Maximization Rule above).
2. Lock format up front:
   - **YouTube Shorts:** native `1080×1920` (9:16), `30 fps`, ~`25–35 s`, hard cut loop ending, captions inside safe zone (`y ∈ [180, 1540]`, horizontal margins ≥ `150 px`).
   - **Long-form:** `1920×1080` (16:9).
3. Write a cast table mapping **every role to a main-game mob** (and verify no Broken Blocks characters are listed), plus a short **skill inventory** naming which `film/guides/` test scene(s) and modules each shot reuses (and justifying any unavoidable hand-made invention).

### Stage 2 — Isolated Scene & Code Construction
Create isolated files under `src/cinema/shorts/` (never edit shared game/skill files unless required):
- `<name>Story.js` — single source of truth for `SHOTS`, physics throws/cues, `CAPTIONS`, and duration.
- `<name>Set.js` — world geometry built from game blocks, with deterministic pinned physics (`FALLS` seeds) so every browser run matches the soundtrack.
- `<name>Cast.js` — built strictly from `originalMobs.js` (vanilla `public/assets/entity/*.png` textures + `ironFigure` bone hierarchy). Keep zero imports from `brokenCast*.js`, `broken-blocks/`, or `catapultOpusCast.js`.
- `<name>Play.js` — choreography, routes, grips (props seated cleanly in fists with no floating gaps), and poses tuned to each mob's actual vanilla proportions.
- `<name>Sound.js` — synthesized Web Audio SFX / soundtrack (48 kHz stereo) synced directly to `Story.js` timestamps.
- `<name>Film.js` — tall/wide renderer setup, lighting, cameras, dust/smoke, instanced host crowd, caption overlay, `window.pilot.short`, and `window.pilot.checkSolids`.
- `short-<name>.html` — standalone page loading `<name>Film.js`.

Quick static check before bundling:
- Confirm no `brokenCast*`, `broken-blocks/`, `catapultOpusCast`, or `cineCatapultOpusGiant` imports appear in `<name>Cast.js` (or other `<name>*.js` files).

### Stage 3 — Build the Theater Bundle (Detached, Slotted)
Run `build-theater.mjs` as a detached process (never via `heavy.mjs`; `job-slots.mjs` queues slots automatically):
```powershell
Start-Process -FilePath node -ArgumentList 'film/scripts/build-theater.mjs','short-<name>.html','--out=outputs/cinema-lab/<name>/bundle','--no-minify' `
  -RedirectStandardOutput outputs/cinema-lab/<name>/logs/build.log -RedirectStandardError outputs/cinema-lab/<name>/logs/build.err.log
```
Check progress with `node film/scripts/wait-job.mjs ...`.

### Stage 4 — Render Frames, Soundtrack & Automated Checks
1. **Smoke stills first** (fast, catches cast/framing/clipping bugs in ~1 minute before rendering 870+ frames):
   ```powershell
   node film/scripts/job-slots.mjs --run=page -- node src/cinema/shorts/render-vertical.mjs outputs/cinema-lab/<name>/bundle outputs/cinema-lab/<name> --stills=1.0,4.5,15.8,17.5,24.2,26.0,28.2 --samples=4
   ```
   Visually inspect every still (confirm original mobs, held items, framing, captions).
2. **Export soundtrack** (`soundtrack.wav`, 48 kHz stereo) once shot/impact timings are locked.
3. **Full render + `checkSolids` + encode** (detached, `job-slots.mjs --run=page`, `--samples=16`):
   - Runs `window.pilot.checkSolids` (checks camera, actors, boulders, masonry) and `hanging` checks (`check.json`).
   - Renders native `1080×1920` JPEG frames (`frames/%04d.jpg`), or splits across `--range=<start>-<end>` / `--part=k/n`.
   - Joins frames + `soundtrack.wav` with two-pass `loudnorm` (`-14 LUFS`, `-1.5 dBTP`), encodes H.264 `yuv420p` BT.709 `faststart` + AAC `48 kHz` stereo, generates `storyboard.jpg` and `report.json`.

### Stage 5 — Builder/Critic Review (`film/BUILDER_CRITIC.md`)
An independent reviewer inspects `storyboard.jpg`, close-up proof frames from **every shot containing characters**, and cast/play code:
- **Cast fidelity:** Are 100% of visible characters original main-game mobs (no Broken Blocks human faces, hair, helmets, crests, shields, or custom ogres)?
- **Grips & physics (`S-*`):** Items seated in hands, feet on ground, zero clipping or floating blocks.
- **Skill reuse (`S-*`):** Did the video reuse existing `film/guides/` skills and test-scene modules wherever applicable (matching `SKILL_CALLS.md` / `SCENE_MENU.md`), without hand-rolling inferior substitutes for pacing, knock-back, camera, or lighting? Are any hand-made inventions explicitly justified?
- **Visuals, text & framing (`V-*`):** Subjects clearly framed, **no leaked skill-test labels or top-bar chrome** (`chrome: false`, `labels: []`), captions inside Shorts safe zones, mob faces readable (e.g. Warden gaping mouth, no blank head squares), no dead background artifacts, eyes open on loop end frame.
- Records numbered findings in `outputs/cinema-lab/<name>/round-XX/REVIEW.md`.

### Stage 6 — Improvement Pass & Targeted Re-render
- Fix every major finding in source code.
- Rebuild the bundle.
- Re-run `--check` whenever cast models, scales, or positions changed (so `checkSolids` reflects the final cast).
- Re-render affected frame ranges (`--range=<t0>-<t1>`) — or all frames when cast changed across the whole film — and run `--join`.
- Visually inspect the updated frames and verify `ffprobe` specs + `report.json` loudness/errors.

### Stage 7 — Thumbnail, Metadata & YouTube Upload
1. Generate/stage a custom thumbnail matching the final video (for Shorts: `1080×1920` JPEG under `.tmp/shorts-thumb/<name>.jpg`) depicting **original Minecraft mobs only**.
2. Write the description file under `.tmp/shorts-thumb/desc.txt`:
   - Line 1–2: `https://blockyland.online/` and `https://blockyland.online/movies`
   - Honest title & hook matching the rendered scene
   - Links only to files that are **already committed** on GitHub (avoid linking untracked local docs)
   - Relevant tags & `#Shorts` (and bilingual summary if desired)
3. Upload via `scripts/youtube.mjs`:
   ```powershell
   node scripts/youtube.mjs upload `
     --file outputs/cinema-lab/<name>/<name>.mp4 `
     --title "<Title> #Shorts" `
     --description-file .tmp/shorts-thumb/desc.txt `
     --privacy unlisted `
     --category 1 `
     --tags "<comma-separated tags>" `
     --thumbnail .tmp/shorts-thumb/<name>.jpg `
     --made-for-kids false
   ```
4. Wait until `processingStatus` reaches `succeeded`, confirm `https://i.ytimg.com/vi/<id>/maxresdefault.jpg` serves the custom thumbnail (re-apply if YouTube cached a video frame mid-processing), then publish when ready:
   ```powershell
   node scripts/youtube.mjs update-video <id> --privacy public
   ```
   *(Note: YouTube Data API v3 cannot replace the MP4 bytes of an existing video ID. Any video fix requires uploading a new video ID and unlisting/archiving the superseded one.)*

### Stage 8 — Clean Up Temporary Output Files (Mandatory)
Do **not** skip this step. Once `node scripts/youtube.mjs video <id>` confirms `privacyStatus: "public"` (or your intended final privacy state), `processingStatus` is `succeeded`, and the live thumbnail is verified, remove **all** temporary output files for that run so large renders do not pile up on disk:

```powershell
foreach ($p in @(
  'outputs/cinema-lab/<name>',
  '.tmp/shorts-thumb',
  '.tmp/<name>-brief.md',
  '.tmp/<name>-log.txt'
)) {
  if (Test-Path -LiteralPath $p) {
    Remove-Item -LiteralPath $p -Recurse -Force
  }
}
```
- **Only delete your own run's paths.** Never wipe `outputs/cinema-lab/` as a whole, and never touch other agents' folders under `outputs/` or unrelated `.tmp/` caches.
- Source code (`short-<name>.html`, `src/cinema/shorts/*.js`) stays untouched — every video can be rebuilt and re-rendered deterministically from committed code.

### Stage 9 — Commit & Push Finished Source Code (Mandatory)
Once Stage 8 cleanup is complete, commit and push **only your own source files** (overriding the default "wait to be asked" habit for finished `cinema-lab` Shorts):
1. Stage files explicitly by name (`git add short-<name>.html src/cinema/shorts/<name>*.js ...`) — never `git add -A` or `git add .`, and never include `outputs/`, `.tmp/`, credentials, or another agent's uncommitted changes.
2. Run `git commit -m "..."` (the pre-commit hook checks file sizes and staged content).
3. Run `npm run test:preflight` and confirm it passes before pushing.
4. Run `git push origin master` (never `--no-verify`).

## 4. Pre-Upload & Post-Publish Verification Checklist
- [ ] Every visible character (hero, crew, townsfolk, defenders, giants, crowd) is an original main-game mob — **zero** Broken Blocks human faces/helmets/ogres (unless explicitly requested).
- [ ] Static import check confirms zero `brokenCast*` / `broken-blocks/` / `catapultOpusCast` imports in the video's cast file.
- [ ] `report.json` shows `errors: []`, native resolution & fps, loudness near `-14 LUFS`, true peak ≤ `-1.5 dBTP`.
- [ ] `check.json` matches the final bundle (or any un-rerun caveat is explicitly documented).
- [ ] Proof frames inspected directly from the final MP4/frames across every shot with characters.
- [ ] Thumbnail staged at exact resolution and visually verified after YouTube processing finishes.
- [ ] Every GitHub URL in the description points to a committed file on `origin/master`.
- [ ] Run outputs (`outputs/`, `.tmp/`) and credentials remain uncommitted.
- [ ] **Post-publish cleanup complete:** `outputs/cinema-lab/<name>/` and all temporary `.tmp/` staging files/logs for this run have been deleted (without touching other agents' folders under `outputs/`).
- [ ] **Committed & pushed:** finished source files staged by name (no `outputs/` or `.tmp/`), `npm run test:preflight` passed, and pushed to `origin/master`.
