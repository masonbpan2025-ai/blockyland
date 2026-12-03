# BUILD_TRIALS: the rules for every builder of every arm

You are building one arm of an experiment: which split of the work between models builds a Theater Mode reel from an
annotated plan fastest and cheapest (`film/guides/tests/BUILD_TRIALS/PLAN.md`). Every arm builds the same 12-shot reel on
the same frozen harness from the same hardened plan, and the same three judges score the frames. Build it as well as you
can: the judges score only the picture.

Paths are from the repository's root, `C:\Users\pope1\.gemini\antigravity\scratch\Minecraft_in_browser`. `<ARM>` is your
arm's name.

## Read

- `film/guides/tests/BUILD_TRIALS/HARNESS_API.md`: the contract of a shot module, `ctx`, the cast, the clocks, the tools.
  Read it first and whole.
- `film/guides/tests/BUILD_TRIALS/BENCH_ANNOTATED.md`: the plan. One block per shot, with numbers settled by probe and
  "Done when" lines. Follow it.
- `film/guides/tests/BUILD_TRIALS/RUBRIC.md` section 3: the rules whose break scores a shot 0.
- As needed:
  - the skill guides the blocks name (`film/guides/*.md`);
  - the kits' code (`src/cinema/cine*.js`);
  - the closed skill tests the blocks name as model scenes (`src/cinema/skillTests/swordFight*.js`, `horseRiding*.js`,
    `archery*.js`, `bodyActing*.js`, `cameraShots*.js`, `crowdShots*.js`);
  - the harness's code (`src/cinema/skillTests/trials/harness/`).

## Do not read

- Another arm's folder: `src/cinema/skillTests/trials/<other>/` or `outputs/build-trials/<other>/`.
- Any film of this same story: `src/cinema/skillTests/hammerAnvil*.js`, `armyRushBattle*.js`, their pages and bundles.
  The one exception is `hammerAnvilPlan.js`, the plan's data, which the harness hands you as `ctx.PT`, `ctx.FIELD` and
  the rest: you may read it. The harness imports other hammerAnvil modules for their ids; their set pieces, lenses and
  staging are another build's solution and are not yours to read.
  This includes the `ref` arm's shots: R01 is in HARNESS_API.md section 6, and that is all of it you may use.
- A judge's file (`judge-*.json`).

## Write only

- `src/cinema/skillTests/trials/<ARM>/` (your shots: `shots/R01.js` .. `shots/R12.js`, plus small helpers of your own in
  that folder);
- `outputs/build-trials/<ARM>/` (your notes and `DELIVERY.md`).

Never edit the harness, the tools, the plan, the rubric, the engine (`src/cinema/cine*.js`) or any other file. If the
harness or the plan is wrong for a shot, work around it inside your module and write it down in DELIVERY.md under
"Harness and plan issues".

## The loop: at most three cycles

1. Write all 12 shot modules. Run `node film/guides/tests/BUILD_TRIALS/tools/probe.mjs <ARM> R0x` after every edit, until
   the shot is clean: no runtime error, the few in the frame, no heads stacked, the readable count right, the events in
   the shot. Look at its sketches.
2. **Cycle 1:** `bash film/guides/tests/BUILD_TRIALS/tools/cycle.sh <ARM>` (one page hold, about 4 minutes, plus any wait
   for a slot). It writes the frames, the shot sheets (`outputs/build-trials/<ARM>/frames/shots/`), the parity sheets
   (`outputs/build-trials/<ARM>/parity/`) and the load report (`load.json`: each shot's runtime errors).
3. **Look at every shot's sheet and parity sheet**, and at a full frame where a line needs it, against its "Done when"
   lines and the rules. Note what fails. Fix it. Probe again.
4. **Cycle 2.** Look again, and fix again.
5. **Cycle 3, the last:** `cycle.sh <ARM> --checks`. Look at every shot one more time. Do not edit after it: what cycle 3
   drew is what is judged.

**Time cap:** 90 minutes from your start, not counting time spent waiting for a page slot (`cycle.log` shows the
wait). If the cap comes before cycle 3, run cycle 3 with `--checks` at once and stop.

## Rules of the house

- **No other page load.** Run no browser, no Playwright, no `heavy.mjs` job and no check script yourself: `cycle.sh` is
  the only page job.
- **No tests:** no `npm test` and no test suite.
- **No git:** no `git add`, no commit, no push.
- **Processes:** stop only processes you started, by their PID.
- **A denied tool call** is not retried another way and is not handed to anyone else: write it in DELIVERY.md.

## When you finish

Write `outputs/build-trials/<ARM>/DELIVERY.md`, with these parts:
1. **Per shot:** a table of the "Done when" lines met (your own count), and what is still wrong.
2. **The cycles you ran,** and what each one fixed.
3. **Harness and plan issues:** what the plan or the harness left you to guess, or got wrong. Be specific: these improve
   the plan for every arm.
4. **Your time,** from start to finish, and minutes waiting for a page slot.

Then reply in under 150 words.
