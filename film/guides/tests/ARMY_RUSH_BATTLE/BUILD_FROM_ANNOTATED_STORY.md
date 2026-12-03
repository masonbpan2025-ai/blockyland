# Building this film from ANNOTATED_STORY.md: Opus, not DeepSeek

**The user's conclusion (2026-12-02):** building from the annotated story with Opus is a reasonable solution with
decent quality. DeepSeek's performance is not good.

Each build below made the whole film from `STORY.md` and `ANNOTATED_STORY.md` alone. They were independent: no builder
read any existing implementation of this film. Where the plan said "copy", the builder wrote the code itself from the
plan.

## The builds compared

| | Opus 5.5 at xhigh, one builder | DeepSeek V4.1 Flash, alone (dsh, effort high) |
| --- | --- | --- |
| Bundle | `skilltest-hammer-anvil-opus-theater` | `skilltest-army-rush-battle-pipe-deepseek-solo-theater` |
| Shots | all 46 of the plan's | all 46 of the plan's |
| Work | 63 min to a bundle of all 46 shots (2026-12-01), in two cycles of its own, with no critic | 92 min (2026-12-02), in three cycles, reviewing its own frames |
| Cost | not metered | $0.60 |
| The user, watching it | decent quality | "a lot of obvious issues": runners whose legs do not move, people who vanish and reappear, people who run through other people "as if other people is air"; "much worse than the previous skilltest-hammer-anvil-opus-theater" |
| Checks | not run (the user asked for none on this build) | its last cycle: motion 30 problems (runners sliding, duel pairs colliding, a man popping 3 m), bodies 10 (swords through heads, legs and torsos), solids 3, grips 2 |

A third pipeline was also tried: DeepSeek built and an Opus reviewer was to write its fix orders
(`skilltest-army-rush-battle-pipe-deepseek-opus-review-theater`). Its page threw an error on load in its first cycle
("Cannot read properties of undefined (reading 'matrixWorld')") and drew no frames, so no review was ever written. The
user stopped it. That bundle does not play.

DeepSeek's own review of its frames let these faults through. Its DELIVERY.md lists the check's sliding runners in shot
S08, and in the same file calls S08 "mostly passes" (`outputs/build-trials/films/army-rush-battle-deepseek-solo/`).

## Why a benchmark first said otherwise

The BUILD_TRIALS benchmark (`film/guides/tests/BUILD_TRIALS/PLAN.md`, `outputs/build-trials/RESULTS.md`) built a
12-shot reel of this plan and scored DeepSeek about as well as Opus. That did not hold for a whole film:
- **Every arm of the reel built on a shared harness made by Opus**: the gaits, the cast, the crowds and the blade rules.
  So every arm's motion was clean.
- **The judges scored four stills a shot**, with no rule for legs that do not step or figures that pop.

Building a whole film without that harness is where DeepSeek fails.

## The Opus build now

- **The bundle was rebuilt on 2026-12-02 with CPU-backed canvases** (`film/README.md`, "Loading a film fast"), stamp
  `2026-12-03T02:55:32.615Z`. It loads in about 25 s; before, about 50 s alone, and 3-4 minutes beside another page job.
- **This rebuild also builds in the builder's last changes,** made after the bundle the user watched and never built
  before:
  - copies hidden per shot;
  - runners with no jumps or slides.

  The bundle the user watched (cycle 2, stamp `2026-12-02T04:08:38.698Z`) is kept in
  `outputs/cinema-lab/theater-load/backup-hammer-anvil-opus-cycle2-theater`.
- **Not done:**
  - no review of its shots against their "done when" lines;
  - no checks.

  The plan's gaps are in `outputs/skill-tests/army-rush-battle/annotated-opus/GAPS.md`, and its state in
  `DELIVERY.md` there.
- **Code and page:** `src/cinema/skillTests/hammerAnvilOpus*.js` and `skilltest-hammer-anvil-opus.html`.

## For the next film built from a plan

Use one Opus builder on the annotated story, the closed skills and the engine, then have the user watch its Theater
bundle. Do not give the whole film to DeepSeek V4.1 Flash. It is not a good critic either: as a judge it caught 5 of 8
planted faults (Gemini 8, Opus 7) and passed about twice as many shots as the other judges
(`outputs/build-trials/JUDGES.md`).
