# Building a whole film independently: the rules for every builder and reviewer (BUILD_TRIALS, PLAN.md section 15)

The user: "use the top 3 pipeline you found to build magic-vfx and army-battle-rush again **independently**." You are one
pipeline's builder or reviewer for one film. Your film is `<FILM>` and your pipeline is `<PIPE>`. Paths are from the
repository root, `C:\Users\pope1\.gemini\antigravity\scratch\Minecraft_in_browser`.

## Independently: what you may NOT read, open, copy or import

Any existing implementation of either film, or of any part of it. That means:

- **Code:**
  - `src/cinema/skillTests/magicVfx*.js`, `reedfordBattle*.js`, `reedfordOpus*.js`;
  - `src/cinema/skillTests/armyRushBattle*.js`, `hammerAnvil*.js`;
  - everything under `src/cinema/skillTests/trials/` (the trials' harness and arms);
  - every other pipeline's folder under `src/cinema/skillTests/pipes/`.
- **Pages:**
  - `skilltest-magic-vfx*.html`, `skilltest-reedford-battle*.html`;
  - `skilltest-army-rush-battle*.html`, `skilltest-hammer-anvil*.html`;
  - `skilltest-trial-*.html`;
  - every other pipeline's page.
- **Bundles and outputs:**
  - every folder ending in `-theater` under `film/guides/tests/MAGIC_VFX/`, `film/guides/tests/ARMY_RUSH_BATTLE/` and
    `film/guides/tests/BUILD_TRIALS/`;
  - `outputs/skill-tests/magic-vfx/` and `outputs/skill-tests/army-rush-battle/`;
  - `outputs/build-trials/`, except your own folder `outputs/build-trials/films/<FILM>-<PIPE>/`.
- **Everything else in `film/guides/tests/MAGIC_VFX/` and `film/guides/tests/ARMY_RUSH_BATTLE/`** except the two files
  below: their study scripts, notes, INVENTIONS.md, plan maps.

**Where the plan says "copy", "keep [shot id]", or names one of those files, that code is not available to you.** Build
that part from the plan's own description, the skill guides and the closed skill tests, and write down in DELIVERY.md,
under "Plan gaps", what the plan left you to work out.

## What you build from

- **Your film's plan:** `film/guides/tests/<DIR>/STORY.md` and `film/guides/tests/<DIR>/ANNOTATED_STORY.md`, where `<DIR>`
  is `MAGIC_VFX` or `ARMY_RUSH_BATTLE`.
- **The guides:** `film/README.md`, `film/BUILDER_CRITIC.md`, `film/guides/*.md` (the skill guides the plan names:
  CAMERA_SHOTS, SWORD_FIGHT, HORSE_RIDING, ARCHERY, BODY_ACTING, FACIAL_ACTING, CINEMATIC_LOOK, MAGIC_VFX, THEATER_MODE,
  CHARACTER_*), and `film/guides/CREATE_ANNOTATED_STORY.md`.
- **The engine and the shared modules:** `src/cinema/cine*.js`, `src/cinema/reedfordField.js`, `src/cinema/reedfordCast.js`,
  the cast kits, and the game's modules under `src/`.
- **The closed skill tests and their pages and bundles,** as models of how a scene is built and how a page is wired for
  Theater Mode: `src/cinema/skillTests/swordFight*.js`, `horseRiding*.js`, `archery*.js`, `bodyActing*.js`,
  `cameraShots*.js`, `crowdShots*.js`, and their `skilltest-*.html` pages.

## Where you write

- **Code:** `src/cinema/skillTests/pipes/<FILM>-<PIPE>/` only, every file of the film.
- **The page:** `skilltest-<FILM>-pipe-<PIPE>.html` at the repository root.
- **Notes and reports:** `outputs/build-trials/films/<FILM>-<PIPE>/`.

Shared engine modules are not edited. If one blocks you, wrap or configure it in your own folder and say so in
DELIVERY.md.

## The cycle

**The Theater bundle is `<BUNDLE>`.** A cycle:
1. builds it from your page;
2. draws every frame;
3. makes the shot sheets: `outputs/build-trials/films/<FILM>-<PIPE>/frames/shots/` and `frames/SHOTS.md`.

How you run one depends on your role:
- **In the DeepSeek sandbox:**
  - write `outputs/build-trials/films/<FILM>-<PIPE>/cycle.request`, containing `{}`, or `{ "checks": true }` for the
    last cycle;
  - wait for `cycle.done`: check every 30 s, and delete it before each new request.
- **Otherwise:** run
  `bash film/guides/tests/BUILD_TRIALS/tools/film-cycle.sh <FILM>-<PIPE> skilltest-<FILM>-pipe-<PIPE>.html <BUNDLE> outputs/build-trials/films/<FILM>-<PIPE> [--checks]`.

Either way it waits for a page slot by itself.

**Before the first cycle, load the page once in node if you can** (syntax, imports), so a cycle is not spent on a page
that does not load. Read `outputs/build-trials/films/<FILM>-<PIPE>/cycle.log` after every cycle. A page that fails to
build leaves no frames.

## Rules of the house

- No other page load: no browser, no Playwright, no heavy.mjs job, no check script of your own. The cycle is the only page
  job.
- No `npm test` and no test suite.
- No git (add, commit, push).
- Stop only processes you started, by PID.
- A denied tool call is not retried another way and not handed to anyone else.
- No file over 2 MB in `src/`.

## DELIVERY.md, in `outputs/build-trials/films/<FILM>-<PIPE>/`

1. **If I stop now:** where it is, and what is left.
2. **The bundle:** its path and build stamp, the film's length, and its shot count against the plan's.
3. **Per act or group of shots:** what is in and what is wrong.
4. **Plan gaps:** what the plan left you to work out, above all where it said "copy".
5. **The cycles you ran,** and your minutes (work, and waiting for a page slot).
