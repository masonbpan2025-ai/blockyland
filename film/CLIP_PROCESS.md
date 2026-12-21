# Making a clip: the process, for any agent

How one clip of a Blockyland movie is made, from the user's story to the user's review, by agents that do not share a
memory. It is written so that **any coding agent** can follow it: Claude Code, Gemini (Antigravity's `agy`), ChatGPT
Codex, or a person. Nothing here depends on one vendor's tools. Where a step uses a Claude Code feature, section 9 says
what to do instead.

The user, 2026-12-04: "write film/CLIP_PROCESS.md so that either Gemini or ChatGPT Codex can also follow the process
and generate the next clip".

**By default a clip is made by the speed process, `film/CLIP_SPEED_PROCESS.md`** (the user, 2026-12-07: "I found that
most clips made by codex are acceptable so I want most clips to be made using such speed process"). One agent, in the
session the user talks to, hands over a watchable draft in at most 30 minutes. In both processes the watchable
bundle goes to the user the moment the code is finished, before any check is run, and is rebuilt in place when
anything changes later (B-41). In the full order, the checks, the critics and their fixes start only after the user
has approved the clip (B-55, section 4): they fix technical faults, and the user's notes set the direction. The speed
process uses this file's
sections 1, 3, 6, 7, 8 and 9. Section 4 here is the full order, used only when the user asks for it.

This file is the procedure. The rules it follows live in:
- **`AGENTS.md`** (the repository root): the repository's few rules. Read it first, every session.
- **`film/README.md`:** "The first rule", "Making a movie clip by clip", "Keeping a clip's token cost down", and the
  general guidelines (1-17).
- **`film/BUILDER_CRITIC.md`:** what a builder delivers, and what a critic looks for (a critic only when the user asks
  for one).
- **The movie's own records** (for *Ashes of the Oath*: section 1 below).

Read them by section (rule 3.2), never whole.

## 1. Where things are

Every agent's brief defines these short names. For *The Age of Broken Blocks*, episode 1, *Ashes of the Oath*:

| Name | Path | In git |
| --- | --- | --- |
| `S` | `src/cinema/broken-blocks/episode-1` | yes |
| `S/clips` | the clips: `clipNN.js`, `clipNN/STORY.md`, `clipNN/ANNOTATED_STORY.md`, the shared code and the sound tools | not yet (2026-12-04) |
| `EP` | `outputs/broken-blocks/episode 1 - Ashes of the Oath` (quote it: it has spaces) | no, run output |
| `R` | `EP/build-critic/clipNN/round-01`: the clip's round (briefs, `BUILD.md`, the review, frames, evidence) | no |
| the bundle | `EP/theater_mode_clips/theaterN/`: what the user watches | no |
| the sound | `EP/sound/clipNN/`: the mix, the stems, `SOUND.md` | no |
| the page | `broken-blocks-1-clipNN.html` at the repository root | not yet |

**The movie's records:**
- `S/STORY.md`: the whole story, approved by the user. It is kept in sync with the film.
- `S/CONTINUITY.md`: places, people, voices, joins, the next free numbers (§8.1).
- `S/clips/NOTES.md`: **every note the user has given, word for word**, as rows `B-NN`. These are the highest
  authority after the user's newest message.
- `S/clips/BARS.md`: each clip's bar, the thing it must get right.
- `S/clips/INVENTIONS.md`: one row for each hand-made thing, saying why the game and the skills don't have it.
- `S/clips/ANNOTATED_COMMON.md`: what every clip shares (the world, the cast, the voices, the code, the light, the
  sound).
- `S/clips/README.md`: the list of clips with their beats.
- `S/../GUIDELINE.md`: the series' rules, §0-1.

**The tools:**
- **Generic, in `film/scripts/`:** `wait-job.mjs`, `md-sections.mjs`,
  `beat-sheet.mjs`, `build-theater.mjs`, `theater-samples.mjs`, `shot-sheets.mjs`, `probe-film.mjs`, the checks
  (`check-theater-draws`, `check-theater-shimmer`, `check-film-scenery`, `check-film-solids`, `check-film-grips`,
  `check-film-sound`, `check-film-faces`) and `build-inspectors.mjs`.
- **The episode's, in `S/clips/`:**
  - `clipContext.mjs` (a clip's slice of the records) and `common.js` (the world and the cast, shared);
  - the sound tools: `voices.js`, `voiceAudition.mjs`, `sfxTakes.mjs`, the music tools (`musicTakes.mjs`,
    `musicFit.py`), `sound.js`, `soundExport.mjs`, `soundMeasure.py`, `soundListen.mjs`, `soundTrial.py`,
    `bundleSound.mjs`, and `soundJob.sh`, which runs them.
- **Not committed yet (2026-12-04):** `wait-job.mjs`, `md-sections.mjs`, `beat-sheet.mjs`,
  `check-theater-shimmer.mjs` and the whole `S/clips/` folder exist only in this machine's working tree.

**Never open the old film.** *Ashes of the Oath* is being made again from its story, independently of the first
version (the user's rule B-01). Never open, and exclude from every grep:
- in `S/`: `brokenFilmGemini4.js`, `brokenStoryGemini4.js`, `brokenFacesGemini4.js`, `brokenGateDuel.js`,
  `brokenGatePairs.js`, `brokenKingFalls.js`, `brokenWallPair.js`, `brokenCastSheetGemini4.js`, and `S/INVENTIONS.md`
  (the one directly in `S/`; `S/clips/INVENTIONS.md` is the current one);
- `broken-blocks-gemini4.html`, `broken-blocks-1.html`, `src/cinema/brokenFilm.js`, `src/cinema/brokenStory.js`;
- anything under `outputs/broken-blocks/(old) episode 1 - Ashes of the Oath/`.

The current cast may be read: `src/cinema/brokenCastGemini4.js`, `S/brokenCastIndexGemini4.js`,
`S/brokenDressGemini4.js`.

## 2. The roles

**One agent makes the whole clip, and the user is its review** (the user, 2026-12-06, after Codex built clips 7-9 this
way: "drop the critic as the codex does. It turns out the the quality is mostly acceptable. The number of mistakes I
find is not too many and I need to look at it and find some issues, and the faster iteration brings more benefit").

| Role | Does | Writes | Never |
| --- | --- | --- | --- |
| **The lead** | turns the user's notes into records, writes the clip's brief, starts the clip agent, looks at its scout and sheets, reports to the user | `NOTES.md` rows, the brief, the clip's `USAGE.md`, the report to the user | builds the clip itself, or shows the user a clip it has not looked at |
| **The clip agent** | the clip's story, plan, code, voices, story sounds, music and mix, the bundle, the scout, the checks; later the fixes for the user's notes | `S/clips/clipNN/STORY.md`, `ANNOTATED_STORY.md`, `S/clips/clipNN.js`, the page, the clip's sound data, `EP/sound/clipNN/SOUND.md`, `R/BUILD.md` | edits another clip's files or the face files, overwrites a recorded take, or hands over a bundle its checks did not run on |
| **The user** | watches the bundle and gives notes | the notes | |

- **One clip agent is kept for the whole film,** if the agent can be continued (section 9). It knows the cast, the code,
  the sound tools and the user's taste, so each clip costs less. It also makes the fixes for the user's notes.
- **No AI critic in the speed process.** Codex made clips 7-13 as one agent, and that is the speed process's order.
- **The full order (section 4) always has a critic round, after the user has approved the clip (B-55), and its
  critic's first job is the skills.** The user,
  2026-12-08, after the clip 12 re-make's focus was wrong: "when this process is used, critic should also check to
  maximize @film/guides skill usage. The clip 12's issue is clearly related to not using the camera shot skill properly,
  and when we build the clip using this more detailed process with builder critic, we must use the skills much better".
  - **The critic asks of every shot:** which skill in `film/guides/` should have made this, and did it, the way that
    skill's own test does? (`BUILDER_CRITIC.md` §1 and §3, A.)
  - **It starts from the clip's own story** (the user, 2026-12-12): it reads the story's verbs against
    `film/guides/SKILL_CALLS.md` and the plan's "Skill scene" column, and the code for the kits it calls; each finding is written
    `S-NN` with the scene and the call (`BUILDER_CRITIC.md` §1). **No script-based check runs in a builder-critic round** (the user,
    2026-12-13): the scripts run once, at the end, when the user asks to render the full movie (`BUILDER_CRITIC.md` §0).
  - **It fills the skills' inventory:** every reusable scene of every test that has a place in the clip
    (`film/references/skill-tests/NOTES.md`), marked used as the test does, used below the test, or not used.
  - **Clip 12's lenses are the example.** Its blur, focus and f-stop were typed by hand where the camera-shots skill's
    own tools (`frameFor`, `fewSharp`, `twoSharp`, `rackFocus`) make them, as its test does (B-36). That is pattern 1
    of `BUILDER_CRITIC.md` §3, and the first thing the critic looks for.
  - Two critics each round, working apart: Opus 5.5 at `xhigh` and, when it has usage, Gemini 4 Neon at `xhigh`
    (`BUILDER_CRITIC.md` §2).
- A separate sound agent is used only when the user asks for one. Skill tests keep their builder-critic rounds
  (`film/guides/SKILL_BUILDER_CRITIC.md`).
- **The machine checks stand in for the critic's eye** where they can: the scout and the checks of section 6 run on
  every delivery, and the clip agent looks for section 7's list itself before the lead sees the clip.
- **The lead may be the user's own session.** With an agent that cannot start other agents (section 9), the user starts
  the clip agent as its own session, with its brief.
- **In the speed process there is no separate lead:** the session the user talks to is the clip agent
  (`CLIP_SPEED_PROCESS.md` §2), and it records the user's notes itself.

**The model.**
- **In the speed process:** Sonnet 5.5 on Claude, Sol (`gpt-6.2-sol`) on Codex, Neon (`gemini-4-neon`) on Gemini,
  each at `high` effort (the user, 2026-12-07; `CLIP_SPEED_PROCESS.md` §2).
- **In the full order (section 4):** Opus 5.5 on Claude, Sol (`gpt-6.2-sol`) on Codex, Neon (`gemini-4-neon`) on
  Gemini, each at `xhigh` effort, unless the user says otherwise (the user, 2026-12-07: "when Claude/Codex/Gemini are
  used for this process, Opus/Sol/Neon with effort xHigh will be used unless specified otherwise"). On Claude Code, the
  `film-builder` type defaults to the speed process's Sonnet at `high`, so start it with `model: opus` and
  `effort: xhigh`.

A different model is the user's choice and is recorded in the clip's `USAGE.md`.

## 3. The rules for every role

These are also the Claude agent types' system prompts (`.claude/agents/film-*.md`, local): a change to one is made in
both. They apply to every agent on a film, whatever runs it.

### 3.1 The cost is the number of calls
Every call re-reads the agent's whole context, so calls cost more as the context grows (`film/README.md`, "Keeping a
clip's token cost down").
- **One call per step.** Put independent reads, greps and checks in one message as several tool calls, or in one shell
  command. Never one grep per call.
- **Read a region once and work from it.** After an edit, read back only the lines you changed.
- **Put a measurement you need more than once in a script file** and run it again, rather than writing a new inline
  script each time.
- **Keep shell output short:** `| head`, `| cut -c1-200`. Never print a whole log, JSON file or generated file.

### 3.2 Read sections, not files
- `node film/scripts/md-sections.mjs <file.md>` lists a file's headings with their sizes. `md-sections.mjs <file.md>
  "<heading>"` prints only that section.
- **A clip's agents read the clip's slice, not the episode.** `node S/clips/clipContext.mjs <n>` writes
  `EP/build-critic/clipNN/CONTEXT.md`: the rules, places, people, voices, joins and notes for that clip, about 80 KB
  instead of 150 KB. Read it instead of `CONTINUITY.md`, `NOTES.md` and `BARS.md`.
- **Read a whole file over 20 KB only when that file is the task.** Never read the episode's whole `STORY.md` or
  `CONTINUITY.md`.
- **Take every number, time and name from the files,** never from memory of an earlier clip.

### 3.3 Page loads on a shared machine
Several agents, and sometimes film renders, share this machine.
- **Start every page load at once as a detached process** (a build, frames, a check, a probe), **with a progress log,
  never in a background shell of the agent, and never through `film/scripts/heavy.mjs`.** `heavy.mjs` is retired (the
  user, 2026-12-07: "All jobs should be submitted as detached process. User is repsonsible for making sure there is
  enough memory"; `AGENTS.md`). It now runs its command at once, and no job waits for memory or a slot. On this machine (Windows,
  PowerShell), quote the script's path yourself, because `Start-Process` does not quote its arguments:
  ```powershell
  $p = 'C:\Users\...\EP\build-critic\clip07\round-01\builder\job.sh'
  Start-Process -FilePath 'C:\Program Files\Git\bin\bash.exe' -ArgumentList @(('"' + $p + '"'), 'all') -WindowStyle Hidden
  ```
  Or use a small launcher whose own path has no spaces.
- **A job script logs each step** as `say "<step>: done (exit $?)"` and ends with `say "ALL DONE"`. The episode's
  delivery job (`S/clips/deliver.sh`, section 6) is the whole delivery; for a one-off job, copy its form.
- **A check runs on the bundle,** through `film/scripts/on-bundle.mjs` (section 6), not on the page.
- **Kill no process but your own**, by its PID, and never every `node.exe`.

### 3.4 Waiting
- **Wait for a job in one call:** `node film/scripts/wait-job.mjs --log=<progress.log> --since=<n>`. It returns:
  - when the log says `ALL DONE`;
  - when a step ends with an exit code above 0;
  - or after 170 s at most.
- While it prints `RUNNING`, call it again with the `--since=` it printed.
- Give the shell call a timeout above 170 s (200000 ms). If your agent's shell cuts a call sooner, pass a smaller
  `--max=` (section 9).
- **Never look at a log every minute, and never sleep in a loop.**

### 3.5 Pictures
- **Look at a moment on a capped sheet:** `node film/scripts/beat-sheet.mjs <frames30> --from=<s> --to=<s>` (1568 px,
  about 2k tokens).
- Open a full-size frame only for the frame being judged. Never open the same picture twice.
- **An agent that cannot open image files cannot build or review a clip.** The picture is the work.

### 3.6 The repository
- **Never run `npm test` or `npm run test:all`.** Run the tests your change can reach: `node scripts/test.mjs --files
  <files> --list`, then the ones it names.
- **Commit, push and deploy nothing** unless the user asks.
- **Output goes under `outputs/`,** never into git: no video, audio, logs or files over 2 MB.
- **Keep "If I stop now" at the top of your delivery or review, current as you work.** It says what is done, what is
  running, and the next step, so that another agent can take over if you stop (a usage limit, a closed window).

### 3.7 The film's rules
The film's rules are in `film/README.md`. The ones a clip breaks most often:
- **The game and the skills come first** ("The first rule", guidelines 1 and 15):
  - the game's items, blocks, mobs, terrain, sky shader and fog;
  - every action, lens and light through a usable skill's module;
  - anything made by hand gets a row in `INVENTIONS.md`.
  - **By default every clip renders through the game** (guideline 15): its shader, sky and fog in Cinema and Fast, and
    the game's terrain round every place. An exception is stated in the plan, with its reason.
  - No grey blocks, box clouds or invented far land in a background.
- **The picture shows what the words say** (guideline 3).
- **Never more than 3 s without a meaningful sound,** across the joins too (guideline 13).
- **A held prop is held as on `cast.html`,** head end up (guidelines 6 and 10; `check-film-grips`).
- **A safe distance on every path:** nobody walks through anybody (guideline 2; `check-film-solids`).
- **No leg through a long outfit** (guideline 16, the user, 2026-12-05): a straight skirt or robe ends at the upper
  thigh (`.3`); a long dress is a bell skirt (`bellSkirt`) walked with `robeWalk`, in the clip as on the cast page.
- **Each figure looks as on its cast page** in every clip. Faces act on the beat, lords look stern, never cute
  (guideline 9).
- **At most five figures in focus** (`CAMERA_SHOTS.md` §21).
- **No arm move the story does not name** (guideline 17; the user, 2026-12-07: "unless explicitly required by the story, don't make arm movement since it is not easy to get right"): arms at rest, hanging or
  carrying as on `cast.html`, unless the story's text says what the hands do.
- **Every arm move looked at through its frames** (guideline 17, the user, 2026-12-07: "the builder needs to be very
  carefully about arm movement"): a turn, a reach, a gesture, fending off; never one frame.

## 4. The order of a clip

**This is the full order, used only when the user asks for it.** By default a clip is made by the speed process
(`film/CLIP_SPEED_PROCESS.md`):
- one agent, with no brief file;
- a short plan;
- the code written on the last clip's pattern;
- a draft delivery and a scout;
- the full checks running while the user watches.

```
lead: notes and CONTEXT.md, the clip's brief (with the skills its beats call for)
  -> clip agent: the skills' inventory, story, plan, code, voices and story sounds, the mix
  -> the first builder round finished: a watchable Theater bundle with sound (export, build), handed to the user
     before any check or critic starts (B-41, B-55)
  -> user: watches it and gives notes: the direction
  -> lead records them -> the same clip agent fixes them, the bundle rebuilt in place -> user again
     (as many rounds as the user needs; no check, no critic and no technical fix in these rounds)
  -> user approves the clip
  -> clip agent: the scout and the delivery job (checks, frames, sheets)                  (BUILD.md, SOUND.md)
  -> critics (fresh, Opus and Gemini, apart): the skills first, then BUILDER_CRITIC.md §3   (REVIEW.md)
  -> the same clip agent fixes what the checks and the reviews find, the skills' way,
     without changing what the user approved                                            (DELIVERY.md)
  -> lead: looks at the scout and the sheets, reports to the user -> the user watches the fixed clip
  -> the next clip may start as soon as the user approves; the approved clip's checks, critics and fixes run beside it
```

**A watchable bundle the moment the code is finished, before any check is run.** The user, 2026-12-08 (B-41), on
clip 15: "You should try to finish the build and let me take a look first before you run any checks". And then:
"watchable bundle should be delivered once code is finished before any check is run, and it can be re-built if there
are changes later".
- **The handover:** when the code is finished, the clip agent exports the mix, builds the bundle with sound
  (`deliver.sh <n> export build`) and hands it to the user at once, saying it is unchecked.
- **Then the user's notes, not the checks:** until the user approves the clip, each round fixes the user's notes
  only, and rebuilds the same bundle in place (`deliver.sh <n> export build`, or `build` if the timing did not move).
- **Rebuilding:** each fix rebuilds the same bundle in place, and the user is told what changed.

**Checks, critics and their fixes only after the user approves the clip.** The user, 2026-12-08 (B-55): "a theater
mode should be delivered for user to review once the first builder round finishes before any test/critic starts. tests
and critic and fix should start only after user approves it since the automatic tests, critic and fix should be
considered as fixing technical issues, not directional issues".
- **Before approval:** the builder hands over the bundle and waits for the user's notes. It starts no scout, no
  check, no delivery job and no critic, and fixes nothing the user has not named. Its own look while it builds (a beat
  sheet of a key moment, a probe of a lens) is part of the building, not a check.
- **If the user says the clip does not start,** fix that at once and rebuild in place.
- **After approval:** the scout, the delivery job (section 6) and the critic round. Their fixes are technical: a body
  in a block, a slide, a prop upside down, a head out of the frame, a skill used below its test. They never change what
  the user approved: the story, the staging, the shots chosen, the timing. A finding that would change the direction
  goes to the user as a question.

**Skills first, in every step of the full order.** The builder plans every action, pose, face, lens, light, fight,
arrow and ride with the skill that makes it, called as that skill's test calls it, before it writes any of its own. The
critic holds every shot against the skill's test at 30 fps (`BUILDER_CRITIC.md` §1). A shot made by hand where a skill
makes it is a finding, however good it looks.

**One clip at a time.** Never plan or build ahead of the user's approval of the clip before (the user's order for this
movie). Each clip builds only its own scene: its own places and its own cast (`film/README.md`, "Making a movie clip by
clip").

**Fast iteration is the point.** The user reviews every clip and would rather see it soon. Spend the agent's time on the
picture and the sound, not on reading: the scout and the delivery job (section 6) do the looking a person cannot skip,
in minutes.

### 4.1 The lead prepares
1. **Record every note the user has given since the last clip** as a `B-NN` row in `S/clips/NOTES.md`:
   - the date, and the user's words exactly, in quotation marks;
   - what it changes and where;
   - where its images are.

   Copy the user's images to `EP/build-critic/clipNN/user/B-NN-<what>-<time>.png`.
2. **Turn a note that states a general rule into a rule** where every future clip will see it: a numbered guideline or a
   rule in `film/README.md`, in the user's words. Examples: B-20, a prop never upside down; B-21, a safe distance, and
   the background is the game's.
3. **Write the clip's slice:** `node S/clips/clipContext.mjs <n>`.
4. **Find the joins:**
   - the last clip's `SOUND.md` says what this clip may open with (its silent end, and so this clip's longest silent
     start);
   - the last clip's last shot says where this one picks up.
5. **A re-make starts from the story, never from an earlier version of the clip.** The user, 2026-12-08 (B-39), when a
   re-make had kept parts of the speed-run version: "You need to complete throw away everything from the speed run and
   the existing implementation". Before the clip agent starts:
   - move every earlier version out of the tree to `EP/build-critic/clipNN/discarded/` (code, page, plans, sound,
     rounds);
   - remove its rows from the movie's `INVENTIONS.md`, and revert its changes to the story;
   - write in the brief that the agent never opens that folder.

   The brief names no "reuse what works". The only reference is one the user names.
6. **Write the clip's brief:** `R/BRIEF-clipNN.md`, from the template in section 5.1.
7. **Start the clip agent** (or continue the kept one) with: "Read `AGENTS.md`, then `film/CLIP_PROCESS.md` sections
   1-3, 6 and 7, then `R/BRIEF-clipNN.md`, and do all of it."

### 4.2 The clip agent makes the clip
0. **The skills' inventory, before the plan.** First the menu pass (`film/guides/SKILL_CALLS.md` rule 0; the user,
   2026-12-14: "use the scenes in the skill tests as much as possible"): `film/guides/SCENE_MENU.md`'s groups for the
   clip's kinds and their contact sheets, and in `ANNOTATED_STORY.md` a table of the scenes that fit, used or not and
   why not (default: used, the story bent slightly), every shot marked `copy of <scene>`, `crowd` or `invented`. Then
   `film/references/skill-tests/NOTES.md` ("Find a Reusable
   Scene by Movie Situation"). For each closed skill the clip has a place for, read its `<NAME>/NOTES.md`, its 30 fps
   frames and its test's calls. Write in `BUILD.md` which reusable scene each moment of the clip uses
   (`BUILDER_CRITIC.md` §1). The camera-shots skill is in every clip: its lens for each shot (`frameFor`), its focus
   (`fewSharp`, `twoSharp`, `rackFocus`), a move on every hold, and its pace.
   - **Every arm move the story names** comes from the body-acting skill's arm-gestures test, *Arms That Act*
     (`film/guides/tests/BODY_ACTING/skilltest-arm-acting-theater`; scenes G1-G21 in
     `film/references/skill-tests/ARM_ACTING/NOTES.md`; `src/cinema/cineGesture.js`, called as `armActingFilm.js`
     calls it). That covers a point, a reach, a hand-over, a drink, a throw, a hand on a shoulder, a prayer, cowering
     and a cheer. No arm move the story does not name (B-34). The user, 2026-12-08 (B-40): "Note that we have a new
     skill test about arm movement in ... skilltest-arm-acting-theater. Be sure to use all skills as much as possible
     and use them well".
1. **`S/clips/clipNN/STORY.md`:** the clip's beats, word for word from `S/STORY.md`.
   - If a beat cannot be filmed as written, change `S/STORY.md` first, with a dated note, and only the clip's beats.
2. **`S/clips/clipNN/ANNOTATED_STORY.md`:** the plan, shot by shot, in the form of the last approved clip's
   (`film/guides/CREATE_ANNOTATED_STORY.md`). It includes:
   - each shot's "Done when";
   - **its skill scene** (a "Skill scene" column in the plan's table, `GUIDE S<n> call`, or `none: <why>`; the calls
     are in `film/guides/SKILL_CALLS.md`), for the extras and the background as well as the hero;
   - the meaningful-sound table, with the silent start, the silent end and the longest gap;
   - "To record": every line not yet recorded or changed, with its speaker, delivery, English and Chinese;
   - the inventions.

   The plan and the code are kept in step: a change to one is made in the other.
3. **The code:** `S/clips/clipNN.js` and its page, in the last clip's layout (`fadeIn: 0, fadeOut: 0`).
   - Build only the places the clip shows (`K.buildWorld({ places, gameLand: true })` and `K.gameLook(stage)`), every
     mark through `K.placeAt`.
   - **Before the code, copy each named scene's calls from its test's film** (`src/cinema/skillTests/`; the index is
     `film/guides/SKILL_CALLS.md`), and run `node film/scripts/check-film-skills.mjs S/clips/clipNN.js
     --plan=S/clips/clipNN/ANNOTATED_STORY.md`: it must say `clean`.
   - Shared files (`common.js`, `ANNOTATED_COMMON.md`) are only ever added to, so no approved clip's picture changes.
   - **Every story sound's time comes from the picture's own marks:** an event in `E`, or a shot's start in `S_`, never
     a typed number. Then a fix moves the sound with the picture.
4. **The voices and the story sounds,** before the picture is timed finely:
   - a line already recorded and unchanged keeps its take;
   - a new or changed line is recorded (`voices.js` holds each character's voice; `ANNOTATED_COMMON.md` §10.1);
   - the story sounds are recorded takes (`sfxTakes.mjs`), each scored and named by the listener (`soundTrial.py`);
   - then the picture is timed to the real takes.
5. **The mix:** `bash S/clips/soundJob.sh <n> round` while mixing (export, measure, listen). The rules
   (`film/README.md` guidelines 13 and 14; `ANNOTATED_COMMON.md` §10):
   - every voice and every take is a new id, never an overwrite, and `manifest.json` is backed up first;
   - OpenRouter receives only the line, its direction, the voice's settings, an SFX prompt, or an audio slice: nothing
     else from the repository;
   - **gaps:** never more than 3 s without a meaningful sound. Lines, laughs, cries and story sounds count; beds and
     music do not.
   - **joins:** the silent end plus the next clip's silent start is at most 3 s, and there is no fade at a seam.
   - **loudness:** within 1 LU of the clips beside it (about -16.3 LUFS integrated), with a true peak of -1.4 dBTP or
     lower.
   - `verify` after any change to the shared `sound.js` (clips already approved must come out identical).
6. **The watchable bundle, the moment the code is finished, before any check (B-41):**
   - export the mix and build the bundle with sound (`deliver.sh <n> export build`);
   - hand it to the user at once: its `watch-theater.cmd`, the shots with their times, what is known to be short, and
     that no check has run yet.
7. **Until the user approves:** fix the user's notes, round by round (4.4), and nothing else. No scout and no check
   (B-55).
8. **The scout and the delivery job, after the user approves the clip,** detached, one log (section 6): the mix, the
   bundle with sound, the scout, every check on the bundle, the picture-only compare, the frames and the sheets. The
   scout draws one frame per shot, on one sheet, and names anyone inside a block, out of the frame or too close to
   another person.
   - Fix what it finds, then run again the steps that need it.
   - **The bundle delivered is the one the checks ran on.** After the last change to the code, rebuild and run the
     checks again. (Codex's clip 9 stopped after a fix that never reached its bundle.)
9. **Look:** the scout sheet and every shot's sheet, with section 7's list in hand, and a beat sheet for each key
   action.
10. **`R/BUILD.md` and `EP/sound/clipNN/SOUND.md`,** each with "If I stop now" at the top.
   - `BUILD.md`: beats, range, length; each shot against its Done when; the checks' results, copied; story and
     CONTINUITY changes; inventions; what is still short; the user's decisions.
   - `SOUND.md`: the cue table, the measurements, "What to listen for", what the next clip may open with.
   - The story's sound lines go into the clip's `STORY.md` and `S/STORY.md`.

### 4.3 The lead looks and reports
1. **The first watchable bundle goes to the user at once (B-41):** its path, and that no check has run yet. Look at
   the scout sheet and the sheets of every shot when they exist, before reporting on the checks.
2. **Fill in the clip's `USAGE.md`:** which agent made it, the time and the cost.
   - Claude Code: `node scripts/agent-usage.mjs --dir=<session>/subagents --agent-window --since= --until= <ids>`.
   - Other agents: what their CLI reports (section 9).
3. **Tell the user:**
   - the bundle's path;
   - what changed, by the user's own notes;
   - what to look and listen for;
   - the decisions that are theirs, one line each.

   Never more than they need.
4. **When the user approves:** mark the clip approved in `S/clips/README.md`. Start its technical round (4.2 step 8,
   then the critics and their fixes), and the next clip with the same clip agent; the two may run side by side.

### 4.4 The user's notes: the fix round
- **The lead records them** (4.1, step 1) and sends them to the same clip agent, word for word, with their ids, in a new
  round folder (`round-02`, ...).
- **The user's notes come first;** then anything the agent sees on the way that the user would stop on. Leave the rest.
- **After one failed fix, change the method** (`BUILDER_CRITIC.md` §4).
- **Move as few times as possible** and list every one that moves; the sound follows the picture's marks.
- **Before the user approves the clip,** rebuild the bundle in place (`deliver.sh <n> export build`) and hand it over:
  no delivery job, no check (B-55). **After approval,** a fix from the checks or the reviews runs the delivery job
  again. Either way, add a "Fix round" section to `BUILD.md`.
- **Reply with:** the stamp, each note fixed or left and why, the times moved.

## 5. The briefs

A brief is a file, written by the lead, in `R/`. The agent's first instruction is to read it. Write the user's words
exactly, name sections not files, and say what the agent may and may not edit. The builder's and sound agent's briefs of
clips 5 and 6 (`EP/build-critic/clip05/round-01/`, `clip06/round-01/`, `EP/sound/clip05/` and `EP/sound/clip06/`) are
full examples of the two halves.

### 5.1 The clip's brief (`R/BRIEF-clipNN.md`)
```markdown
# Clip N: its story, its plan, its picture and its sound (<date>)
The repository is <path>. `S` is ..., `EP` is ... (quote it), `R` is EP/build-critic/clipNN/round-01,
`R_last` is the last approved clip's round (the model). You work in `R/builder/` and `EP/sound/clipNN/`, and deliver
`R/BUILD.md` and `SOUND.md`.

## Where we are
- Which clips are approved. The user's notes since the last clip, word for word, with their NOTES ids.
- The order of a clip (CLIP_PROCESS.md §4): you make the whole clip; the user reviews it; you will be continued for the
  user's notes.

## What clip N is
- Its beats (ids from S/STORY.md) and what each shows.
- Its range: from the cut out of clip N-1 to the cut into clip N+1; no fade at either seam.
- The join with clip N-1: its last shot, its silent end, so this clip's silent start is at most <3 s minus it>.
- Its bar (BARS.md). New places it needs (CONTINUITY section). Lines marked changed or new, and the takes that exist.

## Read, and read only this
1. EP/build-critic/clipNN/CONTEXT.md.  2. S/STORY.md, the clip's beats.  3. GUIDELINE.md §0-1.
4. film/README.md: the sections that apply.  5. CREATE_ANNOTATED_STORY.md; the last clip's plan, sections ...
6. The code: common.js; the last clip's code, its top-level declarations first.  7. The last clip's SOUND.md.
8. What the user found in the last clips (NOTES rows): the likely repeats.  9. The skills' sections, "Known limits" first.

## The faces (or anything else frozen), and the files you may edit
## The work: 1. STORY.md 2. ANNOTATED_STORY.md 3. the code 4. voices and story sounds 5. scouts 6. the mix
   7. the delivery job 8. the look 9. BUILD.md and SOUND.md
## How you work: CLIP_PROCESS.md §3; other agents at work now and what they own; never open the old film (§1)
Reply with a short summary, the bundle's path, the checks' line, and what is still short.
```

### 5.2 The fix brief (a message to the clip agent, or `R/FIX-BRIEF-clipNN.md`)
- The user's notes, word for word, with their ids and images.
- What to leave, with the reason: engine, frozen files, the user's decisions.
- Move as few times as possible and list every one that moves.
- The delivery job again; the scout and the sheets of every changed shot.
- A "Fix round" section in `BUILD.md`, and `SOUND.md` brought up to date.
- Reply with: the stamp, each note fixed or left and why, the times moved.

## 6. The checks, after the user approves the clip

The user gets a watchable bundle the moment the code is finished, before any check is run, and it is rebuilt in place
when anything changes later (B-41, section 4). In the full order everything below runs only after the user has
approved the clip (B-55): it fixes technical faults, never the direction. In the speed process the light check runs
right after the handover (`CLIP_SPEED_PROCESS.md` §3).

**They run on the built bundle, not on the page.** A check on the page starts a development server and loads every
module from source: about 3 minutes, and up to 20 on a busy machine. On the bundle the same check loads in seconds
(Codex's method, clip 9). `node film/scripts/on-bundle.mjs <bundle> <check> <page> [flags]` runs any check below on a
bundle, unchanged.

**One command runs the whole delivery,** detached, with one log (`film/README.md`, "Running the checks fast"):

```
bash S/clips/deliver.sh <n>
```

It starts itself detached and prints the `wait-job.mjs` command to wait on it. It runs the mix's export (through a
picture-only bundle), its measure, the bundle with sound, the scout, every check below on the bundle, the picture-only
compare, the frames, the shot sheets and the sync, and ends with `CHECKS: n clean; with findings: ...`. A check with
findings logs `(exit 1, findings)` and the job goes on; a failed export or build stops it. Any step can be run alone
(`deliver.sh <n> scout solids`). Its output is in `EP/build-critic/clipNN/delivery/`; the sound stays in
`EP/sound/clipNN/`. Clip 6's whole delivery took 13.4 minutes (2026-12-07), the export and the frames about 5 of them.
`on-bundle.mjs` warns when the bundle is older than the clip's code: rebuild it first.

**The scout, after every change:** `node film/scripts/scout-shots.mjs <bundle> <out>` takes about 30 s (clip 13: 26 s).
It:
- fails at once if the clip does not start (the page's alert, or an uncaught error with no player 20 s later);
- draws one frame per shot from the clip's own shot list, on one sheet;
- names anyone inside a block, out of the frame or too close to another person;
- presses Play: the clock must move, with sound.

Codex's clip 12 went to the user and did not start. So in the speed process the scout runs right after every
handover. In the full order it runs after the user approves (B-55); if the user says the clip does not start, fix it
at once, rebuild in place, and say when it plays. Draw full frames only at the delivery.

**The first handover, in both processes:** `deliver.sh <n> export build`, about 3 minutes, then the reply. Then:
- **the speed process:** `deliver.sh <n> scout measure checks` runs while the user watches (`CLIP_SPEED_PROCESS.md` §3);
- **the full order:** nothing until the user approves the clip; then `deliver.sh <n>`, the whole delivery, and the
  critics (B-55).

| Check | Must say | When |
| --- | --- | --- |
| `scout-shots <bundle>` | `clean`: the clip starts and plays with sound, and nobody is in a block, out of frame or too close | right after every handover, after every later change, and in the delivery |
| `check-theater-draws <bundle>` | `clean` (no shot over the budget) | every clip |
| `check-film-scenery --all` (on the bundle) | `clean`: no other place in view | every clip |
| `check-film-background --nodraw` (on the bundle) | `clean`: on every shot (first, middle and last frame, and every 0.5 s), no invented background on screen (grey block, painted range, box cloud, sky sphere, the film's own ground plane) and no hole in the world; its `empty plain` warnings are named | every clip (guideline 15) |
| `check-theater-shimmer <bundle> <dir>` | report it; name the shots a viewer would see | every clip |
| `check-film-grips` (on the bundle; every pass, `--only=upright` included) | `clean`: every held prop as on `cast.html` | every clip with a held prop (B-20) |
| `check-film-motion` (on the bundle, `--from= --to=`) | `clean`: nobody slides over the ground; every move is walked (B-37) | every clip where anyone moves |
| `check-film-solids --nodraw` (on the bundle) | `clean`: nobody in a block, a prop, or another person | every clip where anyone moves (B-21) |
| the meaningful-sound gaps (`soundMeasure.py` on the mix) | longest gap 3 s or less, joins included | every clip |
| `check-film-sound` (on the bundle) | `clean` | every clip with sound |
| the picture-only compare | the picture is the same with and without sound | every delivery |
| `verify` | approved clips' mixes unchanged | after a change to shared sound code |

**Before a render, run the film checks over the whole film** (`film/README.md`, guideline 5; `--nodraw` where a check
takes it). Other `check-film-*` checks (faces, outfits) run when the user asks for them; `on-bundle.mjs`'s header says
which run on a bundle.

## 7. What to look for before the user sees a clip

In the speed process there is no critic, so the clip agent looks for these itself on the scout and the shot sheets, and
the lead looks again. In the full order the clip agent looks for them on its own beat sheets while it builds, and
after the user approves the clip the scout, the checks and the critic look for them too, the critic after the skills
(section 2). They are what the
user has caught before:
- **a held prop upside down:** a sceptre gem-down (B-20);
- **a person inside stone,** or one walking through another (B-20, B-21);
- **a smile where the moment asks for grief** (B-20);
- **a background of grey blocks and box clouds,** not the game's land, sky and fog (B-21);
- **a story beat the line names but the picture doesn't show** (B-10);
- **a leg coming through a long robe or dress as its wearer walks** (guideline 16);
- **a head or crown out of the frame,** and a lord who looks cute;
- **a seam with a gap or a fade,** or more than 3 s without a meaningful sound;
- **a body that floats, a fall that is too long, or an actor who vanishes between shots** (B-22 to B-24, clip 7);
- **a speaker seen from behind, or a lens inside a block** (B-31, clip 12);
- **a chase that does not read as a chase** (B-32, clip 12): pursuers and pursued side by side at one pace. A chase
  has a gap that closes, the pursuer lunging and snapping, the pursued looking back and running faster than a walk;
- **a game mob in a pose the game never gives it** (B-32, clip 12): a ravager with its legs in the air. A mob moves
  as the game moves it, its own rig and gait;
- **a face without the beat's feeling** (B-32, clip 12): a man backing from a wolf with a calm face and his arms out
  as if to pat it. Fear is on the face and in the body, backing away;
- **an arm move the story does not name** (B-34, clip 14: Maren's reach, wrong twice): take it out;
- **a body that slides instead of walking** (B-37, clip 14: Maren and Ilian drew back standing still): every move over
  the ground is walked (guideline 2), and `check-film-motion` runs on the bundle wherever anyone moves;
- **focus that is not the lens's** (B-36, clip 12; the user: "We have @film/guides/CAMERA_SHOTS.md skill, you must
  properly use it"). Three faults:
  - a face meant to be sharp is soft: focus on the face (the eyes), not on the head's middle (`CAMERA_SHOTS.md` §15);
  - a wall or ground just behind the subject is blurred like far land, by a hand-made `backgroundBlur`. Only the lens's
    own depth of field blurs, through the skill's `fewSharp`, `twoSharp` and `rackFocus`;
  - the background breathes in and out of focus within a shot: the focus changes inside a shot only in a rack focus;
- **an impact with a still lens** (B-48, clips 15 and 16; the user: "there are good chances to use shaking camera view in the camera shot skill during intense battling but it is not used now. A typical case is ... when the enemies are banging the doors"):
  every heavy blow, bash, kick, ram blow or body landing that a shot sees or feels shakes the lens by the camera-shots
  skill (`impactCam`, `CAMERA_SHOTS.md` §4: a directional kick with a damped rebound, hit-stop and punch-in by
  `impactTier`; a ram on the gate behind the defenders is `felt`, at full). Never a shake on a quiet shot (B-47: a man
  in bed with only the lens shaking);
- **a blow at an angle the sword-fight skill never makes** (B-51, clip 16: an End-Walker's cut landing behind a guard's head; the user:
  "I don't think the sword fight skill have such hitting angle"). A test's fight replayed on figures of another size,
  or pushed apart by hand, no longer meets where the test meets. Every blow is stood for its own two figures with the
  kit (`swordKit` with each figure's size, `standCut` / `standFor`), never replayed from the test's poses and moved;
- **an arm that moves strangely** (B-33, clip 14: Maren's arm stuck out at shoulder height as she turns; and B-11,
  N-19, B-32 before it): every arm move is looked at through its frames, by guideline 17.

The full list, with the patterns behind the user's notes, is `BUILDER_CRITIC.md` §3.

## 8. Taking over

Anyone can take over a role from disk:
1. Read `AGENTS.md`, then this file's sections 1-3.
2. Read the clip's `CONTEXT.md`, then `R/BUILD.md` and `EP/sound/clipNN/SOUND.md`. Start at their "If I stop now".
3. Check what is running: the progress logs under `R/builder/`, `EP/build-critic/clipNN/delivery/` and
   `EP/sound/clipNN/`, read with `wait-job.mjs`. Never start a second copy of a job that is still running.
4. Go on from the next step it names.

The newest note from the user outranks everything here.

## 9. Running on another agent

The process needs the same things from every agent:
- **a shell** that can run `node`, `bash` and `python`, and start a detached process;
- **files:** read, edit and write in the repository and under `outputs/`;
- **pictures:** open image files;
- **the network** (for the voices and the listener): OpenRouter, with the `OPEN_ROUTER_API` key in its environment.

What differs is how the agent is started, continued and measured.

| | Claude Code | Gemini (Antigravity `agy`) | ChatGPT Codex |
| --- | --- | --- | --- |
| Reads `AGENTS.md` by itself | yes (through `CLAUDE.md`); the film agent types skip it and read it themselves | tell it in the prompt | yes |
| The role rules (section 3) | in the agent type `.claude/agents/film-builder.md` (the clip agent); `film-critic.md` and `film-sound.md` only when the user asks for a critic or a separate sound agent | tell it to read this file's §3 | tell it to read this file's §3 |
| Starting a role | the Agent tool, with the role's type | `agy --print "<prompt>"` started detached (`film/guides/SKILL_BUILDER_CRITIC.md` §2) | a new Codex session (or `codex exec "<prompt>"`) |
| Continuing the kept clip agent | `SendMessage` to the agent | continue its session if the CLI can; otherwise a fresh one from "If I stop now" | continue its session if the CLI can (check `codex --help` for a resume command); otherwise a fresh one from "If I stop now" |
| A shell call's time limit | moved to the background at 180 s, so `wait-job` returns by 170 s | set the call's timeout above 170 s | set the call's timeout above 170 s |
| Measuring the cost | `scripts/agent-usage.mjs` (reads Claude Code's transcripts only) | the CLI's own usage report, or the plan's usage page | the CLI's own usage report |

**The prompt that starts a clip in the speed process (the default):**
> Read `AGENTS.md`, then `film/CLIP_SPEED_PROCESS.md`, then `film/CLIP_PROCESS.md` sections 1, 3, 6 and 7, and make
> clip <n> of <the movie>. Keep `BUILD.md`'s "If I stop now" current.

For the next clip, the same session gets only "Make clip <n+1>", with the user's notes, if any, word for word.

**The prompt that starts any role in the full order (section 4):**
> Read `AGENTS.md`, then `film/CLIP_PROCESS.md` sections 1, 2, 3, 6 and 7, then
> `<the brief's path>`, and do all of it. Write your delivery where the brief says, and keep its "If I stop now"
> current.

**Gemini on this machine.** A headless `agy` run cannot approve a shell command here, because its auto mode needs a
sandbox that only Windows 11 24H2 has (`SKILL_BUILDER_CRITIC.md` §2).
- **What still works:**
  - as a **critic**, it runs headless with file tools only (`--settings` allowing reads of the repository and writes to
    the round's folder), on frames the lead has already drawn for it;
  - as a **clip agent**, it needs a shell: run it interactively, where the user approves each command.
- **`--dangerously-skip-permissions` only with the user's word.** It would give the agent every tool on the machine.
- **Out of usage:** if Gemini reports its usage limit, the round goes on without it, and the lead says so.

**Codex on this machine.** Give its sandbox what the process needs:
- writes to the repository and to `outputs/`;
- detached processes, through PowerShell `Start-Process`;
- the network, for the OpenRouter calls (voices and the listener).

A sandbox that cannot start a detached process cannot run a page load. Codex
reads `AGENTS.md` by itself.

**Cost and time.** Record in the clip's `USAGE.md` what the clip agent used, in the units the agent reports (calls,
tokens, or a share of the plan's limit), and the hours from brief to delivery, beside the clips made by other agents.
The user compares agents by cost, by time, and by how many notes a clip needs.

**Briefs and records stay the same, whoever runs a role.** A Gemini or Codex builder writes the same `BUILD.md`, with
the same "If I stop now", so that a Claude builder, or anyone, can take over from it, and the other way round.
