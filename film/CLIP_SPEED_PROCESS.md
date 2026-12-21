# Making a clip fast: the speed process, for any agent

This is the default way to make a movie clip. The user, 2026-12-07: "I found that most clips made by codex are acceptable
so I want most clips to be made using such speed process". It is how ChatGPT Codex made clips 7-13 of *Ashes of the
Oath*, written so that any agent can follow it: Claude Code, Codex, Gemini, DeepSeek, or a person.

**The goal:** a playable draft in the Theater, with its sound, about 15 minutes after the user asks for the clip, and
**never more than 30 minutes.** The user watches it and gives notes, and the same agent fixes them.

**A watchable bundle the moment the code is finished, before any check is run.** The user, 2026-12-08 (B-41): "watchable
bundle should be delivered once code is finished before any check is run, and it can be re-built if there are changes
later". Earlier, 2026-12-07: "speed process should return results sooner, only a light check, on waiting long for
detailed checks and fix all. Target no more than 30min for a speed process".
- **The handover:** export the mix, build the bundle with sound, and reply at once with its `watch-theater.cmd`,
  saying it is unchecked (section 3, steps 5-6).
- **No script-based checks in the speed process (the user, 2026-12-17: "clips using speed process should not run
  checks. Script based checks should only be run when the clips are ready for rendering full movie"; the same rule as
  `BUILDER_CRITIC.md` §0, 2026-12-13).** Not run while a clip is made or fixed: the scout (`scout-shots.mjs`), `measure`,
  `deliver.sh`'s check steps (draws, solids, motion, scenery, background, grips-*, sound, shimmer), every
  `check-film-*.mjs` / `check-theater-*.mjs`, `check-film-skills.mjs`, `skill-gaps.mjs`, and any script that judges a
  picture or a sound against a number. They run once, when the user asks to render the full movie.
- **The look, right after the reply.** Draw frames of the clip (a contact sheet, one frame a shot) and through every
  arm move and action every 3-5 frames (guideline 17), and the parity sheets (`parity-from-plan.mjs`, frames beside the
  tests'); look at them. Still run: the build, frames, parity sheets, `skill-share.mjs` (a tally of the plan's marks,
  no page), `node --check`, and a changed shared kit's own unit tests.
  - If the clip does not start, tell the user at once and fix it.
  - What a viewer would see is fixed, the bundle is rebuilt in place, and the user is told what changed. Anything only
    a script would report waits for the render pass.
- **At 30 minutes, reply** with the last bundle built, whatever is unfinished, and say what is.
- **The fix round has the same limit:** 30 minutes from the user's notes to the reply, which carries the rebuilt bundle.

**The skills in `film/guides`, as much as possible, in the building itself.** The user, 2026-12-08: "In the speed clip
process also mention that skills in @film/guides to be used as much as possible in the building process".
- Speed comes from writing little, never from making by hand what a skill makes.
- Every action, lens, focus, face, light, fight, arrow, ride, crowd, spell and arm move comes from the skill that
  makes it, called as that skill's own test calls it (section 3, steps 1 and 3; section 6).

Use it with:
- **`film/CLIP_PROCESS.md`:** where things are (§1), the rules for every agent (§3), the checks (§6), what the user has
  caught before (§7), taking over (§8), and other agents (§9). Its §4 is the full order: a lead, a brief, the long plan
  and two critics, with the same first handover before any check. It is used only when the user asks for it (section
  7 below).
- **`film/README.md`:** the film's rules, "The first rule" and general guidelines 1-17.

## 1. Why Codex was fast

The figures below come from Codex's session log: one thread, `gpt-6.2-sol` at `high` effort, 2026-12-04 to 12-07. The
minutes run from the user's message to Codex's reply; the user's own viewing time is not counted.

| Clip | Agent minutes to the first draft | Calls in the turn | What else the turn did |
| --- | --- | --- | --- |
| 7 | 31, over two sessions | 174 | It began with a picture agent, a sound agent and a critic, and used up two 5-hour usage limits. The user: "We used two 5-hour limit but didn't even finish one clip". |
| 8 | 30 | 117 | A usage limit cut the first turn. |
| 9 | 20 | 51 | |
| 10 | 26 | 77 | |
| 11 | about 30 | 120 | It also fixed clip 10's axe. A usage limit ended the turn. |
| 12 | 5 to the code | 70 | It also fixed clip 11's mug and stand-up. The draft did not start (below). |
| 13 | 8 | 50 | It also fixed clip 12's startup. |

**The causes, largest first:**
1. **Little to write.**
   - **The plan:** one table of about 10 rows, 1.6-2.2 KB. Clips 1-6's plans were 21-71 KB.
   - **The code:** 12-26 KB a clip. Clips 1-6 had 50-104 KB.

   A model writes its output one token at a time, so a clip with a fifth of the text takes about a fifth of the time to
   write. Clip 13's four files were written in about 3 minutes.
2. **Every clip is built on the one before.**
   - Every clip has the same four files (`clipNN/timeline.js`, `clipNN/sound.js`, `clipNN/sets.js`, `clipNN.js`),
     started from the closest earlier clip.
   - Where the place is the same, a clip imports the earlier clip's set: clip 13 imports clip 11's court.
   - The job scripts are the last clip's scripts, with the clip number and the times replaced.
3. **Nothing new is recorded or invented.**
   - A line that has not changed keeps its take.
   - Story sounds come from the episode's library of recorded takes, 124 of them.
   - The music comes from the mix's recipes.
   - A changed line with no take yet is flagged, and does not hold up the draft.
4. **One agent works in one thread, clip after clip.** There is no brief file, no hand-off from a lead, no subagent and
   no critic. The thread already knew the cast, the shared code and the tools, so each clip began with a handful of
   targeted reads instead of a fresh study.
5. **The cheap checks run first; the full checks run later, or in the background.**
   - Clips 12 and 13 were handed over after four checks:
     - a syntax check;
     - a node probe that posed every shot without a browser, in 10 s;
     - building the bundle, in 10-16 s;
     - one browser run, under a minute, that drew one frame per shot and pressed Play.
   - For clips 9-11, the full checks ran in a background job while the agent went on working.
6. **Few calls, each doing several things.** Each call ran several reads at once (line ranges and greps, with the output
   capped at 1-5k tokens), and a wait took one call of up to a minute. A clip took one or two turns of 50-120 calls.
   Claude's clip 3 took 1,420 calls across all its agents, and clip 4 took 484.
7. **Short records.** `BUILD.md` and `SOUND.md` were a paragraph each, and the reply to the user was a few lines and a
   link.

**What the speed cost.** Some faults got through, and the user caught them:
- **Clip 12 did not start.** It was handed over without a playback check. Codex's own reply: "The final visual playback
  pass is still pending. WebGL failed to initialize locally". Two faults each stopped the player:
  - an expression name that the engine does not know;
  - a missing `light()` callback.

  The user waited 5 minutes for it to load, and had to come back twice. Since then:
  - the scout fails at once when a clip does not start, and presses Play;
  - the scout runs right after every handover, and the user is told at once if the clip does not start. Since B-41
    (2026-12-08) the bundle goes to the user before any check.
- **Other faults the user found:**
  - an axe through its holder's arm;
  - a mug held off its handle;
  - a jumpy stand-up;
  - more than five figures in focus;
  - a chase through the ranks;
  - a speaker seen from behind, and a wall in front of a speaker.

  The full checks would have found the axe and the chase (`grips`, `solids`). The rest are on the list in
  `CLIP_PROCESS.md` §7, which the agent looks for on the contact sheet.

## 2. One agent, and the user

- **One agent makes the clip, picture and sound, in the session the user talks to.** It goes on to the next clip in the
  same session and keeps what it has learnt.
  - **Claude Code:** the user's own session makes the clip, or one `film-builder` agent is continued with `SendMessage`
    from clip to clip and given the user's words unchanged. There is no brief file, no critic and no separate sound
    agent.
  - **Codex, Gemini, DeepSeek:** one session, continued.
- **The model, by agent, always at `high` effort** (the user, 2026-12-07: "if Claude/Codex/Gemini is used for speed
  process, Sonnet/Sol/Neon with High effort should be used respectively"):

  | Agent | Model | Effort |
  | --- | --- | --- |
  | Claude Code | Sonnet 5.5 (`claude-sonnet-5-5`; the `film-builder` type's default, or the Agent tool's `model: sonnet`) | `high` |
  | Codex | Sol (`gpt-6.2-sol`, as Codex made clips 7-13) | `high` |
  | Gemini (`agy`) | Neon (`gemini-4-neon`) | `high` |

  Thinking is written like any other output, so a higher effort is slower for a clip that follows the last one's
  pattern. A larger model or a higher effort only when the user asks for it (a clip they call hard: section 7). The
  full process (`CLIP_PROCESS.md` §4) runs Opus/Sol/Neon at `xhigh` (`CLIP_PROCESS.md` §2).
- **The user is the review.** The agent hands over a draft and says that it is a draft. The user's notes go back to the
  same agent.
- **A usage limit can cut a turn short** (Codex's clips 8 and 11). Keep "If I stop now" in `BUILD.md` current, so that
  the next turn, or another agent, starts from it.

## 3. A clip, step by step

The times are for a 30-40 s clip in known places with a known cast.

1. **Find what is there: 1-2 minutes, 2-3 calls.** In one call each:
   - the clip's beats in `S/STORY.md`, by line range (`grep -n` for the chapter, then read those lines);
   - its row in `S/clips/README.md`;
   - the user's newest notes for it, as `NOTES.md` rows;
   - the clip before: its last shot, its silent end (from its `SOUND.md`), and the `export` lines of its four files;
   - the takes of this clip's lines and their lengths, from `public/<audioDir>/audio/manifest.json`;
   - what is running, and the build stamps of the bundles you will touch;
   - **the skills the beats call for:**
     - find each moment's reusable scene in `film/references/skill-tests/NOTES.md`, "Find a Reusable Scene by Movie
       Situation";
     - read that scene's calls in its test's film (`src/cinema/skillTests/`);
     - read the guide's "Known limits" (`film/guides/<NAME>.md`, by section);
     - **open `film/guides/SKILL_CALLS.md`** and, for each verb of the beats (a bow held, a rider struck, a duel, a
       wave), take the call and the scene it names; then open that scene's code in `src/cinema/skillTests/` and copy
       its calls (the user, 2026-12-12, on episode 2: archers not holding their bows as the archery skill does, a
       fall that was not the skill's, cavalry with and without weapons from one clip to the next).

     The camera-shots skill is in every clip (`frameFor`, `fewSharp`, `twoSharp`, `rackFocus`, a move on every hold).
     A named arm move comes from the arm-gestures test (`cineGesture.js`).

   Read the clip's `CONTEXT.md` (`clipContext.mjs`) only when a place or a person is new to you.

   **The menu pass, before the plan (the user, 2026-12-14: "use the scenes in the skill tests as much as possible"):**
   open `film/guides/SCENE_MENU.md`'s groups for the clip's kinds and their contact sheets
   (`film/references/skill-tests/menu/<TEST>.jpg`, one look each). The plan starts with a short table: the scene, the
   beat it fits, used or not, and why not; the default is to use it, bending the story slightly. Every shot row then
   says `copy of <scene>`, `crowd` or `invented` (`SKILL_CALLS.md` rule 0).
2. **Write `STORY.md` and the plan: 2 minutes, one write each.**
   - **`S/clips/clipNN/STORY.md`:** the beats, word for word.
   - **`S/clips/clipNN/ANNOTATED_STORY.md`:**
     - one table with three columns, the time, what we see and hear, and **the skill scene** (`ARCHERY S3
       archer.carry`, `HORSE_RIDING S10 unseat back`, or `none: <why no skill makes it>`), with about one row for each
       shot or group of shots. Extras and the background get their row too: whatever a figure holds or rides is posed
       by its skill's kit, never by the cast page's prop;
     - in dialogue, each line's row says what is **shown** while it is said: the scene it tells of, cut away to
       (`guides/STORY_CONSISTENCY.md` rule 15; the user, 2026-12-14, on episode 2's clip 11: "you switch to scenes
       that shows what the conversation is about ... this is very good"), not the speakers' faces through it;
     - the **captions** for each important person or place on screen for the first time in the episode, with their
       shot (rule 16, `labels`; the same review: "You also showed the name and the role of important people or
       location when they first show up. this is very good and useful");
     - two or three lines on what carries over: the places, the costumes and the join.

     Keep it to about 2 KB; clip 11's plan is the model. The plan and the code stay in step.
3. **Write the code: about 5 minutes, 4 writes.** Copy the closest earlier clip's four files and change them. Write each
   file whole, in one edit:
   - **`clipNN/timeline.js`:** `FPS`, `FRAMES`, the events `E`, the cuts, and the lines with their takes and start
     times.
   - **`clipNN/sound.js`:**
     - the story sounds, the beds and the music;
     - every time from `E` or from a shot's start, never a typed number;
     - the mix's levels.
   - **`clipNN/sets.js`:**
     - only the places the clip shows, in the game's terrain and look (`K.buildWorld({ places, gameLand: true })`,
       `K.gameLook(stage)`);
     - a set an earlier clip built is imported, not copied.
   - **`clipNN.js` and its page:**
     - the cast, taken from the cast files and looking as it does on `cast.html`;
     - the actions and the cameras, made by the skills in `film/guides` as much as possible, each called as its test
       calls it. That covers the lenses and focus (camera shots), the faces (facial acting), the bodies and the arm moves
       (body acting, arm gestures), the fights (sword fight, fight scenes), the bows (archery), the horses (horse
       riding), the hosts (army rush, crowd shots), the spells (magic) and the light (cinematic look). Write by hand only
       what no skill makes, with a row in `INVENTIONS.md`;
     - `fadeIn: 0, fadeOut: 0`.

   About 15-25 KB in all. A clip whose code grows much longer than the clip before's is probably building something the
   game or a skill already has.
4. **The quick check: seconds, one call.**
   - `node --check` on each file.
   - Load the timeline in node and check three things:
     - the shots cover the whole clip, with no gap or overlap;
     - every line ends before the next one starts;
     - every take exists;
     - **`node film/scripts/check-film-skills.mjs S/clips/clipNN.js --plan=S/clips/clipNN/ANNOTATED_STORY.md`** says
       `clean`: every plan row names its scene, and a clip that shows bows, horses or swords calls their kits. It
       reads the code, not the picture: for each skill the clip uses, also look at its scene's moment in the
       scout's stills against the test's own still.

   Fix anything it finds and run it again.
5. **The watchable bundle, the moment the code is finished: about 3 minutes, one job, no check (B-41).** It makes the
   mix and builds the bundle with sound.
   - **The command for *Ashes of the Oath*:** `bash S/clips/deliver.sh <n> export build`, then `wait-job.mjs`. Write
     `BUILD.md` and `SOUND.md` while it runs.
6. **Hand it over at once.**
   - **`BUILD.md`:** "If I stop now" with what the clip covers, the build stamp, what has run, and what is still short.
     A paragraph.
   - **`SOUND.md`:** the cues and the lines still to record. A paragraph.
   - **The reply to the user:**
     - the link to `watch-theater.cmd`;
     - what the clip shows, in two or three lines;
     - what is still a draft, and that no check has run yet.
   - **Reply the moment the bundle is built, and by 30 minutes at the latest.** Never wait for a check, or fix its
     findings, before replying. Claude's clip 14 had a clean draft at 22:23, then spent 29 more minutes running the
     checks and fixing them in three rounds while the user waited (the user, 2026-12-07: "it is supposed to be a speed
     process but it has been 51 minutes").
7. **The look, right after the reply (no script checks: the user, 2026-12-17, at the top of this file).**
   - **Frames:** draw one frame a shot on one contact sheet, and frames every 3-5 frames through every arm move and
     action (`onb.ps1`/`frames.mjs` or the movie's own frames job); start the parity sheets (`parity-from-plan.mjs`).
   - **Look:** open the contact sheet once, with the list in `CLIP_PROCESS.md` §7 to hand: does the clip start, is
     anyone in a block, out of the frame or too close, does each arm move read; hold each parity sheet beside its test
     and write its "Falls short" line.
   - **If the clip does not start,** tell the user at once, fix it, rebuild, and say when it plays.
   - **Fix what a viewer would see** and rebuild in place: `deliver.sh <n> build` if only the picture changed, or
     `export build` if the timing changed; tell the user what changed. The bundle they hold is the same folder, rebuilt.
   - **Open a single full frame** only for a judgment the sheet cannot make, such as a grip or a face.
8. **No script checks until the full movie.** The scout, `measure` and `deliver.sh <n> checks` (draws, solids, motion,
   scenery, background, grips, sound, shimmer) run once, when the user asks to render the full movie. Until then a
   script's finding nobody asked for is not a finding of the round; a builder writes what it suspects only a script
   would catch under "For the render pass" in BUILD.md.

## 4. The fix round

1. **Record each note** in `NOTES.md` as a `B-NN` row: the date, the user's words exactly, and where it is.
2. **Script checks are not read in a fix round** (the top of this file, 2026-12-17): the round works from the user's notes and the frames.
3. **A note about a skill's moment** (a bow held, a fall, a gait, a blow): open the skill's scene in
   `SKILL_CALLS.md` and its test's code first, and change the clip to the scene's calls, before anything else.
   **Fix the user's notes first; of the checks' findings, only what a viewer would see and is quick to fix; nothing
   else.** Never "fix all": reply within 30 minutes of the notes, with the scout run on the last change.
   - A note about spacing, focus or a sightline: measure it over every frame with a small node probe, without drawing,
     before building the picture. Codex's `EP/build-critic/clip12/round-02/pose-cameras.mjs` is an example.
4. **Move as few marks as possible.** The sound follows the picture's marks.
5. **Rebuild and hand over:**
   - run `deliver.sh <n> build`, or `export build` if the timing moved;
   - reply at once with the build stamp, each note and what was done, and the times that moved;
   - then run the scout and look at the shots that changed, rebuild in place if a fix is needed, and start the full
     checks again.
6. **After one failed fix, change the method.**

## 5. Habits that keep it fast

| Habit | How |
| --- | --- |
| Read little | By line range and `grep -n`, several reads in one call, with the output capped (`\| head`, `\| cut -c1-200`). Never a whole file over 20 KB, and never a whole log. |
| Know where to look | The last clip's four files give the layout. Grep for the export or the function, then read its lines. |
| Write each file once | Write each file whole, in one edit, then run `node --check` instead of reading it back. |
| Reuse scripts | Copy the last clip's probe or job script and change its numbers. Keep a probe you run twice in the round's folder. |
| Wait in one call | `wait-job.mjs`, up to 170 s a call. While a job runs, do the next step: `BUILD.md`, or the next file. |
| Few pictures | The contact sheet first, opened once. A full frame only for a single judgment. |
| Short records | `BUILD.md`, `SOUND.md` and the reply: a few lines each. |
| The machine | Every job started at once as a detached process with a progress log, never through `heavy.mjs` (retired 2026-12-07; `AGENTS.md`). The user makes sure there is enough memory. |

## 6. What speed never skips

- **The bundle the user holds is scouted right after each handover.** It is handed over before any check (B-41). The
  scout then runs on it at once: the user hears at once if it does not start, and a fix rebuilds it in place.
- **The skills in `film/guides`, as much as possible** (the user, 2026-12-08: "skills in @film/guides to be used as
  much as possible in the building process"):
  - every action, lens, focus, face, light, fight, arrow, ride, crowd, spell and named arm move from its skill, called
    as the skill's test calls it;
  - a lens or a pose typed by hand where a skill makes it is a fault however quick it was to write.
- **The measured mix:** no gap over 3 s, joins included; no fade at a seam; exactly the picture's length.
- **The game's look and terrain round every place** (guideline 15). Nothing the game or a skill already has is invented;
  anything made by hand gets a row in `INVENTIONS.md`.
- **The film's rules:**
  - at most five figures in focus;
  - nobody vanishes or pops in (`film/README.md`, "Nobody vanishes or pops in"; the user, 2026-12-14): look at both sides of every cut on the same place and through every crowd shot every 3-5 frames; `find-popins.mjs` runs with the other checks at the full-movie render;
  - nobody walks through anybody;
  - every prop is held as on `cast.html`;
  - every figure looks as on its cast page;
  - the picture shows what the words say;
  - every move over the ground walked, never slid (guideline 2, B-37): a step back too;
  - no arm move the story does not name: arms at rest unless the story's text says what the hands do (guideline 17;
    the user, 2026-12-07: "unless explicitly required by the story, don't make arm movement since it is not easy to get right");
  - every arm move the story names looked at through its frames, every 3-5 frames, not on one (guideline 17): a turn, a reach, a gesture, fending
    off. The scout with `--at=start,mid,end --from= --to=` over the shots where an arm moves.
- **The story, the plan and the code in step.** `S/STORY.md` changes first when the clip changes a beat.
- **Never open the old film** (`CLIP_PROCESS.md` §1).

## 7. When to use the full process

Use `CLIP_PROCESS.md` §4 (a lead's brief, the long plan, the checks and two critics after the user's first look) or a critic
(`BUILDER_CRITIC.md`) only when the user asks for it. That may be for a clip they call hard, a kind of scene no clip has
done yet, or a clip whose drafts keep coming back with the same faults.

## 8. For *Ashes of the Oath*

```
bash src/cinema/broken-blocks/episode-1/clips/deliver.sh <n> export build                 # the watchable bundle, no check, about 3 min
bash src/cinema/broken-blocks/episode-1/clips/deliver.sh <n> build                        # a picture fix, rebuilt in place, about 1 min
bash src/cinema/broken-blocks/episode-1/clips/deliver.sh <n> checks                       # the full checks, about 6 min: only for the full-movie render
bash src/cinema/broken-blocks/episode-1/clips/deliver.sh <n>                              # the whole delivery with checks, about 13 min: only for the full-movie render
```

- `deliver.sh` prints the `wait-job.mjs` line to wait on it.
- `build` reuses the existing `mix.wav`, so after a change to the timing, run `export` again before it.

**Without bash, in PowerShell as Codex did,** this rebuilds the picture of an existing bundle with the same soundtrack,
then scouts it:

```powershell
$bundle = 'outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/theater12'
node film/scripts/build-theater.mjs broken-blocks-1-clip12.html "--out=$bundle" --in-place --to=35.5 --audioDir=cinema-broken-g4
node film/scripts/scout-shots.mjs $bundle "$bundle/../../build-critic/clip12/round-02/scout"
```

Use the clip's own page, length and voice directory. Pass `--audioDir` when the page imports its clip dynamically, so
that the packager finds the voice manifest.

## 9. Measure each clip

Record these in the clip's `USAGE.md`:
- the agent, the model and the effort;
- the minutes from the user's message to the draft;
- the calls, and the tokens or the share of the plan's limit;
- how many rounds of notes it took.

Compare them with the table in section 1.
