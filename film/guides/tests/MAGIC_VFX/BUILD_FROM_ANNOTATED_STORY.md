# Building this film from ANNOTATED_STORY.md: Opus, not DeepSeek

**The user's conclusion (2026-12-02):** building from the annotated story with Opus is a reasonable solution with
decent quality. DeepSeek's performance is not good.

Each build below made the whole film from `STORY.md` and `ANNOTATED_STORY.md` alone. They were independent: no builder
read any existing implementation of this film (`magicVfx*.js`, `reedfordBattle*.js`, their pages and bundles). Where the
plan said "copy", the builder wrote the code itself from the plan.

The user judged the two models by watching the army-rush-battle builds (`../ARMY_RUSH_BATTLE/BUILD_FROM_ANNOTATED_STORY.md`).
For this film, the DeepSeek build's broken shots and its checks say the same.

## The builds compared

| | Opus 5.5 at xhigh, one builder | DeepSeek V4.1 Flash, alone (dsh, effort high) |
| --- | --- | --- |
| Bundle | `skilltest-reedford-battle-opus-theater` | `skilltest-magic-vfx-pipe-deepseek-solo-theater` |
| Shots | all 49 of the plan's | all 49 of the plan's |
| Work | about 1 h 20 min in two sittings, with no critic. 2026-12-01: the film written, probed in three cycles. 2026-12-02: NaN positions in `hit2`/`land` fixed, first bundle built. | 97 min (2026-12-02), in three cycles, reviewing its own frames |
| Cost | not metered | $0.79 |
| What its last bundle shows | it plays without a page error; the faults its builder knows are below | six riding shots (`horse`, `atlens`, `into`, `saddle`, `bowled`, `through`) throw an error at their first line: they draw only their crowds, under an error banner. The fix is in its code, not in its bundle. |
| Checks | not run (the user asked for none on this build) | its last cycle: bodies 61 problems, motion 14, grips 10 findings (3 things held the wrong way round), crowdcam 7 shots with the camera inside the crowd; solids did not finish |

A third pipeline was also tried: DeepSeek built and an Opus reviewer was to write its fix orders
(`skilltest-magic-vfx-pipe-deepseek-opus-review-theater`). Its page threw an error on load in its first cycle
("Cannot set properties of undefined (setting 'visible')") and drew no frames, so no review was ever written. The user
stopped it. That bundle does not play.

## Why a benchmark first said otherwise

The BUILD_TRIALS benchmark (`film/guides/tests/BUILD_TRIALS/PLAN.md`, `outputs/build-trials/RESULTS.md`) built a
12-shot reel of the army plan and scored DeepSeek about as well as Opus. That did not hold for a whole film:
- **Every arm of the reel built on a shared harness made by Opus**: the gaits, the cast, the crowds and the blade rules.
- **The judges scored four stills a shot**, with no rule for legs that do not step or figures that pop.

## The Opus build now

- **The bundle was rebuilt on 2026-12-02 with CPU-backed canvases** (`film/README.md`, "Loading a film fast"), stamp
  `2026-12-03T02:55:24.747Z`, from the same code as its first bundle. It loads in about 23 s; before, 62 s alone, and
  about 4.5 minutes beside another page job.
- **The faults its builder knows,** none fixed (the user stopped the build once its bundle played):
  - copies near a figure or the lens are hidden frame by frame, so one can vanish or reappear mid-shot;
  - arrows trampled into the ground disappear mid-shot, not on a cut;
  - `grass` has 3 in focus and repeats the duel's last act;
  - Bog 8 carries a sword, where the plan has an axe;
  - draw calls were counted only on the non-Theater page: 2,200-7,000 in close shots.
- **Not done:**
  - no review of its shots against their "Done when" lines;
  - no checks.

  Its notes are in `outputs/skill-tests/magic-vfx/annotated-opus/DELIVERY.md`.
- **Code and page:** `src/cinema/skillTests/reedfordOpus*.js` and `skilltest-reedford-battle-opus.html`.

## For the next film built from a plan

Use one Opus builder on the annotated story, the closed skills and the engine, then have the user watch its Theater
bundle. Do not give the whole film to DeepSeek V4.1 Flash.
