# BUILD_TRIALS: the fastest and cheapest way to build Theater Mode from an annotated story

The user, 2026-12-01: "I want find the fastest and also cost effective way to build the theater mode given a annotated
story. I want to see how we may combine different models and leverage their strength so that the easier part can be
done by the cheaper and faster model, and let the heavy model do the harder part, and keep iterating. I think we should
create a separate test for this and compare a few different plans."

This file is the plan for that test. Nothing here has run yet.

## 1. The question, and how it is answered

**For a fixed annotated story:** which split of the work between models gives a bundle that meets its "Done when" at the
lowest cost and in the least time?

Each pipeline (an "arm", section 5) builds the same short benchmark film (section 2) on the same harness (section 3). The
same judge scores every arm (section 6), and we read three numbers for each:

| Number | What it is |
| --- | --- |
| **Q**, quality | the share of the benchmark's shots that meet their "Done when", as the fixed judge scores them on the frames, minus the user-rule breaks and runtime errors |
| **T**, time | wall-clock from the first agent's start to the final bundle with its frames, and separately the time spent in the page queue |
| **C**, cost | API-equivalent dollars: each agent's tokens times its model's price (section 7) |

**Q since 2026-12-02 01:10:** the mean, over the 12 shots, of the Opus and Gemini scores (0-2), out of 24, less 0.05 for
each shot with a runtime error. A rule break already scores its shot 0 (`RUBRIC.md` section 2), so the first draft's
extra 0.02 per break counted it twice and took D1, the first arm judged, to 0. The breaks are reported beside Q.

**L, added 2026-12-02 01:25:** the share of each shot's "Done when" lines met (the mean of Opus and Gemini), averaged
over the shots. Q is coarse: one rule break takes a shot to 0, and the two strict judges break most close shots. L tells
apart arms that Q puts together. The pick uses Q first and L to break ties within Q's spread.

**The winner:** the arm with the lowest C whose Q is within 10% of the best Q, provided its T is not worse than the
single-model baseline's.

## 2. The benchmark: short, fixed, covering every kind of shot

A full film is 46-49 shots and takes 2-3 hours. A trial must take 30-90 minutes. So the benchmark is a **reel of about
12 shots, 15-20 s**, taken from `film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md` (the battle and the cast are
already planned there). It covers every kind of shot the skills make:

| # | Kind of shot | From the army plan | Skill model |
| --- | --- | --- | --- |
| 1 | a big view | S01 (the two hosts) | CROWD_SHOTS S1, S4 |
| 2 | five filling the frame, an order given | S03 (Haldor's order) | BODY_ACTING S1-S3 |
| 3 | a rank of archers ordered and loosing | S07 | ARCHERY S3 |
| 4 | a volley onto raised boards | S10 | ARCHERY S4 |
| 5 | riders galloping at the lens | S17 | HORSE_RIDING S9 |
| 6 | a blow from the saddle into a board | S13-S15 (the joust) | HORSE_RIDING S10; CAMERA_SHOTS S18 |
| 7 | a sword exchange in a two-shot | S29 | SWORD_FIGHT S3 |
| 8 | a cut on a board, a bash | S31-S32 | SWORD_FIGHT S6, S7 |
| 9 | the blow that decides, in slow motion | S35 | SWORD_FIGHT S10 |
| 10 | a cut from the saddle among five | S41 | HORSE_RIDING S12 |
| 11 | a rout seen moving | S44 | CROWD_SHOTS S7, S8 |
| 12 | a face at the end | S46 (Haldor) | FACIAL_ACTING |

- **`BENCH_STORY.md`** names the reel's shots in order.
- **`BENCH_ANNOTATED.md`** holds their plan blocks, **hardened once** before any trial by Opus or Fable. Hardened means:
  - every NEW value settled by a probe;
  - the sign conventions stated;
  - every place checked by projecting it through the lens (`film/guides/CREATE_ANNOTATED_STORY.md` section 5).

  Every arm builds from the same hardened plan, so the trials compare build pipelines, not plans. A second benchmark from
  the magic-vfx plan (with its effects) checks the winner later (phase 3).

## 3. The harness: built once, frozen, shared by every arm

What every shot needs but no shot decides is built once, by Opus, and frozen:
- the stage, the cast with acting faces, and the battle engine run forward;
- the look rig and the face script machinery;
- the cut list loader and the clip window;
- **a set-piece registry: one small module per shot**, `shots/<id>.js`, exporting `{ cam, setPiece, faces }`.

Then each shot is a unit small enough for a cheap model, and the shots can be written in parallel.

The harness's tools:
- **`probe.mjs`:** runs one shot module on box figures in node, with no browser, in seconds. It reports runtime errors,
  where each of the few lands in the frame, overlapping heads, and the event windows.
- **`cycle.sh`:** one `heavy.mjs` hold that builds the bundle, draws its frames and makes the shot sheets and the parity
  sheets.
- **`score.mjs`:** collects the arm's tokens and times from its log, and the judge's scores.

If the Opus build now running (`skilltest-hammer-anvil-opus`) has a clean harness, it is the starting point. Otherwise
Opus writes one from the army plan.

## 4. The work, split by how hard it is

| Task | Hard? | Who could do it |
| --- | --- | --- |
| Hardening the plan: NEW values by probe, signs, every place seen through its lens | hard, once | Opus or Fable |
| The harness | hard, once | Opus |
| A shot module from a hardened block: data and named calls into code | easy to medium | Haiku or Sonnet |
| Fixing a runtime error from its stack trace | medium | Sonnet; Haiku first, with escalation |
| Running a build cycle and reading its log | easy | **a script, no model**; or Haiku |
| Reviewing frames against "Done when" (faces, overlaps, blur, staging) | hard | Opus; or Gemini 4 Neon, on its own quota |
| Turning a review into precise fix orders (file, function, value) | medium to hard | Opus |
| Applying precise fix orders | easy | Haiku or Sonnet |
| Writing the delivery's tables | easy | Haiku |

## 5. The arms

**First batch** (run these first):

| Arm | Who builds | Who reviews and orders the fixes | Note |
| --- | --- | --- | --- |
| **A0**, the reference | Opus 5.5 xhigh, alone | itself | as the builds so far; the baseline every arm is held against |
| **A1** | Opus 5.5 at `high` (or `medium`), alone | itself | the API guide's advice: measure the top model at lower effort before building a cascade |
| **A2** | Sonnet 5.5 at `high`, alone | itself | the middle tier on its own |
| **B1**, architect and crew | Haiku 5.5: three agents in parallel, four shots each | Opus 5.5 xhigh: orders the work per shot, reviews the frames, writes the fix orders; Haiku applies them | the heavy model only thinks and judges |
| **B3**, escalation ladder | each shot first by Haiku; after 2 failed gates (the probe not clean, or the judge's "no"), by Sonnet; after 2 more, by Opus | Opus at the gate | records which kinds of shot climb the ladder |
| **D1**, DeepSeek alone | DeepSeek V4.1 Flash, alone (`dsh`, section 11) | itself, on its own frames | the cheap model end to end: the user, 23:40, "focus on testing deepseek v4.1 Flash" |
| **D2**, architect and DeepSeek crew | DeepSeek V4.1 Flash: three tasks in parallel, four shots each | Opus 5.5 xhigh, as in B1 | B1 with Flash in Haiku's place |

**Second batch** (chosen from what the first shows):

| Arm | Who builds | Who reviews | Note |
| --- | --- | --- | --- |
| **B2** | Sonnet crew, as B1 | Opus | if Haiku's shots fail too often in B1 |
| **B4** | Sonnet alone | Gemini 4 Neon (no Opus at all) | the lowest Claude spend |
| **B5** | Opus codes | a Haiku "runner" runs every cycle, reads the logs, draws and summarises the frames | the heavy model spends no tokens waiting or reading logs |
| **A3** | Haiku alone | itself | the floor: worth one run to know it |

Every arm:
- **2 iterations** of build, review and fix after its first bundle;
- **a cap of 90 minutes** of wall-clock;
- **the same brief template**: only the model assigned to each role changes;
- **its own folders:**
  - code: `src/cinema/skillTests/trials/<arm>/shots/*.js`;
  - bundle: `film/guides/tests/BUILD_TRIALS/<arm>-theater/`;
  - log: `outputs/build-trials/<arm>/` (log, judge results, `RESULT.md`).

## 6. The judge, the same for every arm

1. **Automatic, no model:**
   - runtime errors;
   - the fast checks with `--nodraw` (motion, solids, bodies, grips, crowdcam);
   - the focus count (readable figures and the softest of the few per shot);
   - the event windows.
2. **Visual** (since 23:55, three judges score every arm: section 12): one judge scores each shot from its sheet, its parity sheet and one full-size frame:
   - 2: meets its "Done when";
   - 1: in part;
   - 0: fails.
   Every user rule it breaks is listed (`film/guides/SKILL_BUILDER_CRITIC.md` 6.4). The judge's brief is `RUBRIC.md`:
   the hardened plan's "Done when" lines, word for word.
   - **The judge is Gemini 4 Neon xhigh** (its own quota, not Claude's; strict and consistent in the loop).
   - **Opus judges a sample of 4 shots per arm** as a check on Gemini.
   - **A final shot that two judges disagree on goes to the user.**

## 7. Cost, by the price list

Prices per million tokens, input / output (the Claude API's list, cached 2026-11-03):

| Model | Input | Output | Relative to Opus |
| --- | --- | --- | --- |
| Claude Fable 5.2 | $8.00 | $40.00 | 2x |
| Claude Opus 5.5 | $4.00 | $20.00 | 1x |
| Claude Sonnet 5.5 | $2.00 | $10.00 | 0.5x |
| Claude Haiku 5.5 | $0.10 | $0.50 | 0.025x, **while a prompt stays under 100K tokens** ($0.50 / $2.50 beyond) |
| DeepSeek V4.1 Flash (`deepseek-flash`) | $0.15 off-peak / $0.30 peak (a cache hit: $0.003 / $0.006) | $0.60 / $1.20 | about 0.04x to 0.06x; context 1M with no price step; peak is 01:00-04:00 and 06:00-10:00 UTC on weekdays |

- **Agents here run on the Claude Code subscription,** so the dollars are a common scale, not a bill. Each agent's tokens
  come from its completion notice. Where the input and output split is unknown, a blended rate is used, the same for
  every arm.
- **Haiku's price jumps fivefold past 100K tokens of context.** So a Haiku task must stay small: one shot module, the
  hardened block, the harness's API sheet. Never the whole plan.
- **For scale, from this session:**
  - a full-film builder round on Opus took 550-900K tokens and 50-90 min;
  - a critic took 320-430K tokens and 9-15 min;
  - the Fable full-film builds took 441K-913K tokens and 2h11m-2h42m, about a third of it queued for a page slot.

**How a Claude agent is priced (since 2026-12-02 02:00).** A completion notice gives `subagent_tokens`, which is the
agent's context at the end of its run. For an agent resumed by message, it is cumulative over its runs. Adding a resumed
agent's runs together counted the same context several times, so `score.mjs` prices each run like DeepSeek's exact
accounting:
- every call reads the context so far from the cache, taken as the mean of the run's start and end context, at 5 % of
  input;
- the run's new tokens are 70 % cache writes, at 1.25 x input, and 30 % output;
- the share of Haiku's calls whose prompt is over 100K tokens is priced five times higher.

It is an estimate, and the same for every Claude arm. DeepSeek's cost is exact, from its usage events.

**T** in the pick is net working time: wall-clock less the minutes queued for a page slot, since other arms' load decides
those.

## 8. Running the trials fairly and fast

- **One arm at a time, or two with one page slot each,** and no other page jobs (checks, other builders): queue time
  must not decide the race. Each arm's page jobs carry `BLOCKYLAND_HEAVY_OWNER=build-trials/<arm>`.
- **The cycle is one hold** (`cycle.sh`): the build, the frames and the sheets together.
- **The same start for every arm:** the hardened plan, the harness, the brief template, an empty `shots/` folder.
- **The top two arms run a second time,** to see how much a run varies.
- **The lead does not help an arm mid-run.** Every intervention is counted and logged.

## 9. Phases

| Phase | What | Who | Time |
| --- | --- | --- | --- |
| P0 | the reel (`BENCH_STORY.md`), the hardened plan (`BENCH_ANNOTATED.md`), the harness, `probe.mjs`, `cycle.sh`, `score.mjs`, `RUBRIC.md`, the brief template; one reference shot built on the harness to prove it | Opus (Fable for the hardening, if preferred), the lead | 2-3 h, mostly without page loads, so it can start while the full Opus builds finish |
| P1 | the first batch: A0, A1, A2, B1, B3 | as section 5 | half a day, one or two arms at a time |
| P2 | the second batch, chosen from P1 | as section 5 | 2-4 h |
| P3 | the winner on the magic-vfx benchmark, then on a full film | the winning arm | half a day |

The result: `outputs/build-trials/RESULTS.md`, a table of Q, T and C per arm, with the pick and why. The winning pipeline
then goes into `film/guides/CREATE_ANNOTATED_STORY.md` and the builder briefs.

## 10. The user's decisions (2026-12-01, about 23:10)

"1. 12 shot reel sounds good; 2. both Gemini and Opus; 3. A0, A1, S2, B1 and B3 as you proposed. 4. Stop all jobs
running now and let's get started working on this."
- **The benchmark:** the 12-shot reel (`BENCH_STORY.md`).
- **The judges:** both Gemini 4 Neon and Opus judge every arm in full, not only a sample.
- **The first batch:** A0, A1, A2 ("S2" read as A2), B1, B3.
- **Every job was stopped at 23:15:**
  - the two Opus builds from the annotated plans: the army one has a bundle of all 46 shots, not reviewed; the magic one
    has no bundle;
  - the two fix rounds of the page checks, paused earlier, resumable from their `FIX-DELIVERY.md`.
- **P0 started at 23:16:** the harness and tools by one Opus agent (`outputs/build-trials/P0-harness.md`), and the
  reel's plan hardened by another (`outputs/build-trials/P0-harden/NOTES.md`).

- **Then go straight on** (the user, about 23:25): "after you finish your first batch, you can review what you got and
  automatically move on to the next batch". After P1 the lead reviews the results, chooses P2's arms from them (section
  5), and starts P2 without waiting. The repeat of the top two arms and P3 follow the same way.

## 11. DeepSeek V4.1 Flash (added 2026-12-01, about 23:45)

The user, 23:30: "I want to add a test which include deepseek as well"; then "I want to focus on testing deepseek v4.1
Flash, unless it has limitation like can't read image".

**What was checked, 23:28-23:40:**
- **How it runs:** `dsh` 0.2.2-rc.5 with the `headless` profile (`dsh --profile headless --json`). It answered a
  read-only task in 12 s.
- **Workspace-write mode:** it wrote a node script, ran it and reported the right number (27 lines).
- **Images:** V4.1 Flash read a reference frame (`SWORD_FIGHT/frames30/t007000.jpg`) and described it correctly.
  V4 Pro (`deepseek-v4-pro`, through a `--patch` overlay) cannot read images, so Pro is not used.
- **Tokens:** the JSON events carry each step's `usage` (input, output, cache reads), which is enough to price a run.
- **Prices:** from https://api-docs.deepseek.com/quick_start/pricing, read 2026-12-01 (section 7).

**Its one limit: the sandbox.** In `workspace-write` mode, dsh cannot write outside the repository, even with
`--add-dir`. So it cannot take a page slot in `%TEMP%lockyland-heavy-slots`. A DeepSeek agent therefore never runs
`heavy.mjs` itself:
- it writes `outputs/build-trials/<arm>/cycle.request`;
- a runner the lead starts outside the sandbox (`tools/cycle-runner.sh <arm>`) runs `cycle.sh <arm>`, the same cycle as
  every arm's, and writes `cycle.done` with the exit code and the log;
- the agent waits for that file, then reads the frames.

The sandbox stays on: `danger-full-access` is not used.

**D2:** the Opus architect starts each Flash task with `tools/dsh-task.sh <arm> <label> <brief>`. That runs
`dsh --profile headless --permission-mode workspace-write --approval-policy never --json` and keeps the event log for
the tokens.

## 12. The second batch is the lead's, and DeepSeek judges too (the user, 2026-12-01, about 23:55)

"You can adjust the 2nd batch plan accordingly based on the first batch results yourself without asking me. You should
adjust 2nd batch plan based on first batch results to see what more experiments you should do in order to make the
results more conclusive. You should also add deepseek as the judge/critic and see how good deepseek is at judging
comparing with Opus and Gemini".

**The second batch.** The lead chooses it from P1's results, aiming to make the answer conclusive:
- repeat the arms that are close (within one run's spread) until their order is clear;
- try the next split where P1 shows a seam, for example a Flash crew with a Sonnet fixer, or Flash with Opus fix orders only;
- drop the arms that are clearly out.

The reasons go into `outputs/build-trials/RESULTS.md`, and the run starts without asking.

**Three judges.** Opus 5.5 xhigh, Gemini 4 Neon xhigh and DeepSeek V4.1 Flash each judge every arm in full, on the same
`RUBRIC.md` and the same frames, writing `judge-opus.json`, `judge-gemini.json` and `judge-deepseek.json`.
- **No judge sees another's scores.**
- **Agreement:** for each pair of judges, the share of shots scored the same, and Cohen's kappa on the 0/1/2 scores.
- **The consensus:** a score where Opus and Gemini agree. A shot they disagree on goes to the user, if the user wants to
  settle it.

**Planted faults, to measure each judge's recall.** One finished arm's bundle is copied, and about eight faults the
user has named before are planted in it, each on a known shot. The fault list goes in `outputs/build-trials/judge-cal/PLANTED.md`,
and the three judges never see it:
- a board held low under a falling volley;
- a figure in focus with the kit's simple face;
- a soldier swinging at air;
- an arrow flat and low from range;
- a lone figure right after a shot of his group;
- a blade in a body with the man fighting on;
- six figures in focus;
- a man thrown by a blade.

Each judge is scored on:
- **recall:** the planted faults it names;
- **false alarms:** rule breaks it names on the unchanged shots that the other two judges don't;
- **cost and time per judged arm.**

The verdict on DeepSeek as a judge goes into `RESULTS.md`: whether it could replace Gemini (when Gemini is out of
quota) or Opus as a critic.

## 13. The second batch (chosen by the lead, 2026-12-02 03:05, from five judged arms of the first)

**What the first batch showed:**

| Arm | Q | L | Net time | Cost (est.) |
| --- | --- | --- | --- | --- |
| A0 (Opus xhigh) | 0.17 | 0.49 | 54 min | $12.70 |
| A1 (Opus high) | 0.25 | 0.55 | 53 min | $9.00 |
| A2 (Sonnet) | 0.19 | 0.56 | 56 min | $5.50 |
| B1 (Opus architect + Haiku crew) | 0.23 | 0.65 | 70 min | $13.40 |
| D1 (DeepSeek alone) | 0.25 | 0.55 | 52 min | $0.32 |

D2 and B3 were not judged yet.
- **The arms are close.** Q is 0.17-0.25, a shot or two apart. Without the spread of one arm run twice, the order is not known.
- **The cost spans 40x.** If the quality cannot be told apart, the cheapest wins, and that is DeepSeek.
- **B1 met the most lines** (L 0.65), the only arm where a strong model reviewed frames it had not built. Self-review was
  weak: D1's own count was far above its judges'.
- **Faults common to every arm.** The same rule breaks repeat: dark faces; props through bodies (the harness's own
  rider carry, Haldor's sword through his shin); contacts that the plan settled on box figures but that miss on the cast
  (R05, R11); heads stacked in R12. These set a ceiling no pipeline passes. They are a plan and harness finding, not a
  pipeline one.

**The second batch, to make the answer conclusive:**

| Arm | What | Why |
| --- | --- | --- |
| D1b, D1c | DeepSeek alone, as D1 | the spread of the cheapest arm |
| A1b | Opus high alone, as A1 | the spread of the best single Claude arm |
| D3 | DeepSeek builds; an Opus reviewer writes the fix orders after cycles 1 and 2 (`tools/pipeline.sh D3 external`, `briefs/builder-reviewed.md`, `briefs/reviewer.md`) | does a strong reviewer lift a cheap builder to B1's lines at a fraction of B1's cost? |
| D4 | DeepSeek builds; Gemini 4 Neon reviews (`tools/pipeline.sh D4 gemini`) | the same with no Claude at all |
| judge-cal | B1's bundle with eight planted faults, judged by all three judges | each judge's recall and false alarms (section 12) |

D1b, D1c and judge-cal start at once. D3, D4 and A1b start when B3 ends, to keep the page queue short.

## 14. The third batch: lift the shared ceiling (chosen by the lead, 2026-12-02 06:30)

**What the first two batches show:**

| Arm | Q |
| --- | --- |
| D3 (DeepSeek builds, Opus reviews) | 0.31 |
| A1, D1, D2 | 0.25 |
| D1b, B1 | 0.23 |
| D1c | 0.21 |
| A2 | 0.19 |
| A0 | 0.17 |
| B3 | 0.14 |

D4 was not judged yet. DeepSeek alone, run three times, spans 0.21-0.25, and most arms fall inside that spread.
- **The same faults recur in every arm** (392 rule breaks, `outputs/build-trials/v2/BREAKS.json`):
  - below-skill: 85, mostly R03, R09, R11;
  - through-solid: 72;
  - cut-by-edge: 59, mostly R11, R08;
  - face-dark: 41;
  - heads-stacked: 29, mostly R12;
  - calm-face: 24, mostly R04;
  - board-low: 17, R04.

  They come from the harness and the plan, which every arm shares, not from the builders.
- **So the model that builds decides little.** What decides quality is what the builders are handed, and whether a strong
  reviewer looks at the frames.

**The third batch:**
1. **v2:** an Opus agent fixes the harness's and the plan's share of those faults, keeping version 1 as a record
   (`harness-v1/`, `BENCH_ANNOTATED.v1.md`), and writes `outputs/build-trials/v2/V2.md`.
2. **v2check:** D3's shots, unchanged, rebuilt on the v2 harness and judged, to show what the harness alone fixes.
3. **The finalists rebuilt from scratch on v2:** D1 (DeepSeek alone) and the better of D3 or D4 (DeepSeek and a reviewer).
   This shows whether better inputs lift every arm, and whether the reviewer still adds as much.

**A1b** (paused, its shell reaped for low memory) would run on v2 if resumed. It is then a v2 arm, not a repeat of A1.

## 15. After the trials: the top three pipelines build both films independently (the user, 2026-12-02 07:00)

"memory should be good now. resume A1b. Continue and finish the work and make your conclusion conclusive. Once you finish
and got a conclusive result, use the top 3 pipeline you found to build magic-vfx and army-battle-rush again independently.
Note you need to emphasize independently. Record the theater mode they built with folder names that are easy to tell
which one is which".

- **A1b resumed** at 07:00, on v2.
- **Batch 3 finishes first, and the conclusion must be conclusive.** v2check is judged, then the finalists are rebuilt from
  scratch on v2: D1v2, D3v2, D4v2, and a repeat of D4v2 for its spread. Then RESULTS.md, with the pick and the reasons.
- **Then the three best pipelines each build both full films** from their annotated stories
  (`film/guides/tests/MAGIC_VFX/ANNOTATED_STORY.md` and `film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md`):
  - **independently:** no builder or reviewer may read any existing implementation of either film. That covers the current
    skill-test films, the Fable and Opus exercise builds, any other pipeline's build, and the trials' harness (made from a
    Fable build);
  - **from the story's plan, the skills and the engine only;**
  - each in its own folder named `<film>-<pipeline>`, for example
    `film/guides/tests/MAGIC_VFX/skilltest-magic-vfx-pipe-deepseek-gemini-theater`.

## 10b. The decisions as first proposed

1. **The benchmark:** the 12-shot reel from the army plan (section 2), or a new short story written for the test.
2. **The judge:** Gemini 4 Neon with an Opus sample (proposed), or Opus alone.
3. **The first batch:** A0, A1, A2, B1, B3 (proposed), or another set.
4. **The harness:** start P0 now alongside the running Opus builds (no page loads), and start the arms only once they
   finish and the page slots are free (proposed).
