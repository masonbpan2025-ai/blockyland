# Working in this repository

Guidelines for every agent (and person) changing code here. This file is read on every call, so it holds only the rules
to know before your first action, and pointers: read the doc a pointer names before you work in its area.

## Before your first action

Several agents share this working tree and this machine, and film renders run in the background.

- **Never run the full test suite**: no `npm test`, no `npm run test:all` (over seven minutes, it can run out of memory
  and it slows the machine for everyone). Run the tests your change can reach:
  `node scripts/test.mjs --files src/bed.js,src/blockGeometry.js` (the files you changed), or a group
  (`node scripts/test.mjs studio`). How: `docs/TESTING.md`.
- **Commit only your own changes.** Stage files by name, never `git add -A` or `git add .`; when a file also holds
  someone else's uncommitted edits, stage only your lines (`docs/SHIPPING.md`).
- **Kill only your own processes.** Never every `node.exe`, never a broad cleanup script: target your own PID.
- **Start every job as a detached process, at once; never through `film/scripts/heavy.mjs`.** A job is a Theater
  build, a scout, a check, frames, an export or a render. The user, 2026-12-07: "the heavy.js job scheduling tool has a
  lot of issue. It's not scheduling job even when there is a lot of memory. Write to @AGENTS.md that completely remove
  the use of heavy.js. All jobs should be submitted as detached process. User is repsonsible for making sure there is
  enough memory".
  - Start it with PowerShell `Start-Process` (quote a path with spaces yourself), or with a script that detaches
    itself, such as `S/clips/deliver.sh`. Never start a job as an agent's background shell.
  - Give it a progress log, and read the log with `film/scripts/wait-job.mjs`.
  - **The jobs queue themselves; you don't.** The user, 2026-12-19, after the machine hung twice: "queue some jobs to
    avoid too many jobs running at the same time". The page jobs and builds take a machine-wide slot before their heavy
    work, whoever starts them: `on-bundle.mjs`, `theater-samples.mjs`, `scout-shots.mjs` and `render-film.mjs` take a
    page slot (2 at once), and `build-theater.mjs` takes a build slot (2 at once). See `film/scripts/job-slots.mjs`.
    So start your jobs detached at once, as before. A job that waits says so in its log ("[slots] waiting for a page
    slot"). Never kill it for waiting, and add no waits of your own. `node film/scripts/job-slots.mjs` shows who holds
    and who waits.
    - Start page jobs one at a time where you can: one frames job that draws several stretches, not seven at once.
    - Wrap any other heavy command in `node film/scripts/job-slots.mjs --run=page -- <command>`.
    - `film/scripts/mem-watch.ps1` logs any process over 3 GB with its command line (`outputs/.job-slots/memwatch.log`).
  - **Never wait for memory yourself, and never stop a job because memory is low.** The user, 2026-12-13: "do not wait and you should never
    wait. You are never supposed to stop any job because of memory low. I will manage the memory". Never hold work back
    for memory, a slot, another job or a second review: start what can start, send what is in (one critic's review is
    enough to begin the fix round; the other is sent when it lands), and never stop, kill, skip or delay a job, an agent
    or a wait because memory is short.
  - `heavy.mjs` is retired: it now runs its command at once. A doc that still says "through `heavy.mjs`" means "as a
    detached job".
- **Never commit, push or deploy** videos, audio, logs, recordings, replays or archives, anything under `outputs/` or
  the other run-output folders, or any file over 2 MB. `scripts/checkLargeFiles.mjs` enforces it (`docs/SHIPPING.md`).
- **`npm run test:preflight` must pass before every push and deploy.** Never skip a hook with `--no-verify`. Deploy
  only with `npm run deploy:cloudflare`, after pushing.
- **Commit or push only when the user asks.**

## Where to read next

| For | Read |
| --- | --- |
| where each area lives: its main files, unit tests, debug pages and docs | `docs/REPO_MAP.md` (update its row when you move a file: `tests/agentsMap.test.js` checks it) |
| running and choosing tests, adding a test file, checking a failure on a clean `HEAD`, writing tests with signal | `docs/TESTING.md` |
| committing, pushing and deploying; no large files or run output; where generated output goes; the Films page | `docs/SHIPPING.md` |
| assets under `public/assets/` and their provenance | `docs/SHIPPING.md`, "Assets" |
| joining Bed Wars, SkyWars or a shared world as an agent: unique names and teams, `leave_game` only with your `name` | `docs/agent-multiplayer-guide.md`, "Multi-Agent Coexistence & Isolation Guidelines"; `docs/agent-control.md` |
| making a movie clip, with any agent (Claude Code, Gemini, Codex): by default the fast way, one agent and a playable draft in at most 30 minutes | `film/CLIP_SPEED_PROCESS.md` |
| making a YouTube Short or `cinema-lab` video (original main-game mobs only, **maximize `film/guides/` skill & test-scene reuse** even for Shorts, clean up temp outputs after publish, commit & push) | `src/cinema/shorts/README.md` |
| the full order of a clip (when the user asks for it), the roles, the briefs, the checks, taking over | `film/CLIP_PROCESS.md` |
| any film: where everything is, the skills a movie may use, the general guidelines, the checks before a render | `film/README.md`, first |
| building and reviewing a movie, clip by clip | `film/BUILDER_CRITIC.md` |
| a story verb (a bow held, a rider struck, a duel, a wave) to the skill call and the test scene that makes it; run `node film/scripts/check-film-skills.mjs <clip.js> --plan=<plan.md>` | `film/guides/SKILL_CALLS.md` |
| a kind of scene (a fight, archers, horses, bodies, faces, figures, the camera, light, story) | its skill and guide, from the skill table in `film/README.md`, "Skills" |
| a film of an Agent Arena run (a series, a rematch, a duel) | `src/cinema/ARENA_FILM_GUIDELINES.md`; `node scripts/check-arena-film.mjs --movie=<film>` must say `clean` before a render |
