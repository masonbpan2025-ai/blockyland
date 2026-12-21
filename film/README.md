# Films: where everything is

One place to start for making a Blockyland film. The film code lives in `src/cinema/` (the pages import it, so it stays
where Vite serves it); the guides that say how to make films, the skills' tests, and the tools that check and probe
films live here in `film/`.

- **The first rule: the game and the skills before anything new.** Read it before you make anything for a movie.
- **What goes where**: `film/` is for what every movie shares; a movie's own code and assets are in its own directory.
- **Where files live**: what is written by hand (stories, plans, guidelines, the user's notes, notes on references) is
  in git; `outputs/` holds only what runs make.
- **Making a movie clip by clip**: the standard way to make every movie. Read it first.
- **Every film has a cast page and a structure page**: `cast.html` and `structure.html` beside its clips.
- **Skills**: what each one does, how to use it, and which of them a movie may use.
- **General guidelines**: the rules for every film, whatever skills it uses.
- **Loading a film fast**: the standard for every Theater Mode build: the film's canvases are CPU-backed, and loads are
  timed one page job at a time.
- **Tools** and **Films**: the scripts in `film/scripts/` and the films made so far.

## The first rule: the game and the skills before anything new

**Never invent what the game or a skill already has.** The user, 2026-11-27, on a piglin brute's axe built from
boxes: "why not use the axe in the game? I mentioned many times that you must try not to invent things yourself. You
need to use the items in the game as much as possible, and for any actions/camera shots you need to use the skills in
film/guides as much as possible. Actually for everything you create in a clip, whenever you create something new, you
should justify why you can't find it in the game or in the skills in film/guides."

1. **Everything you see comes from the game first**: its items (`public/assets/items/`, made into a held 3D item by
   `createMinecraftSword` in `src/cinema/minecraftWeapons.js`: swords, axes, spears, the trident, bows, crossbows, the
   mace, shields, a carrot on a stick), its blocks, its mobs (`src/mobs.js`; the horse ridden by `cineRide.js`), its
   beds, chests and boats (`src/bed.js`, `src/chest.js`, `src/boatModel.js`), its fire, water and weather. General
   guideline 1 below says where each lives.
   - **This includes how the game draws, not only what it draws.** Its shaders, its sky with the sun and the clouds,
     its fog, its terrain and its lighting are the game's too, and a film uses them before writing its own. The user,
     2026-12-04, on clip 5 of *Ashes of the Oath* (box clouds, grey stepped blocks on the horizon, plain hills): "You
     should just use the shader in the game so that the sun and the cloud would look realistic. I already mentioned in
     film/README.md that the film should leverage the game engine as much as possible, and you should emphasize again
     that this applies to things like shader too." General guideline 15 says how.
2. **Every action, camera shot and light comes from a usable skill** ("Skills you can use in a movie"): a fight from
   `sword-fight`, a pose or a move from `body-acting`, a face from `facial-acting`, an archer from `archery`, a rider
   from `horse-riding`, a drummer from `drumming`, a lens, a cut or slow motion from `camera-shots`, the light from
   `cinematic-look`, all built with their modules' calls, never typed by hand.
3. **The story and the annotated story are written for the skills.** The user, 2026-12-08: "when the story and
   annotated story are created, they must take the skills in @film/guides/ into consideration so as to maximize the use
   of those skills and minimize the invention of new things that can't be covered by the existing skills, and if new
   things has to be invented, document them in INVENTIONS.md and explain why they are absolutely necessary. Prioritize
   re-use of skills over inventions and it is ok to change the story slightly in order to fit."
   - **Read the skills before writing the story.** Know what the usable skills make (the list under "Skills you can use
     in a movie", and the scene index in `references/skill-tests/NOTES.md`, "Find a Reusable Scene by Movie
     Situation"). Then write each beat so that a skill's test scene can stage it.
   - **Reuse comes before invention, and the story may bend a little to fit.** When the history or the first idea asks
     for something no skill makes, change that detail to the nearest thing a skill does make, and keep what the beat
     means: who fights whom, who wins, who dies, what is said. The user's example: "if I ask the agent to create the
     story based on history, and the history says the soldiers fight with spears, but we don't have spear fighting
     skill, we should use sword fight instead of asking to invent the scene of spear fight." Likewise, in *Ashes of the
     Oath* the archers "string their bows" became "nock their arrows" (2026-12-08): the game's bow is always strung, and
     `archery` nocks an arrow but has no stringing.
   - **The annotated story names, for every shot, the skill scene that stages it and its calls** ("From a plain story to
     code"). A shot with no skill scene is either rewritten until one fits, or is an invention, with its row.
   - **An invention is the last resort.** It goes in only when no skill can make the beat, even with the story changed
     slightly, and when cutting it would lose something the story cannot do without. Its row in `INVENTIONS.md` says
     why it is absolutely necessary (item 4).
   - **A change made to fit a skill is a story change like any other:** it goes into `STORY.md` first, with a dated
     note naming the skill it fits ("From a plain story to code", "The story is in sync with the film, too").
4. **Anything made by hand is justified before it goes in a clip.** Each movie keeps `INVENTIONS.md` beside its code
   (episode 1: `src/cinema/broken-blocks/episode-1/INVENTIONS.md`), with one row for each thing made by hand (a model,
   a prop, a move, a camera move, an effect). A row says:
   - what it is and where it is built;
   - what was looked for in the game (the item, the block, the mob, the file) and in the skills (the guide and its
     module);
   - why none of them fits;
   - why it is absolutely necessary: why the beat could not be changed slightly to fit a skill instead (item 3).
   A thing on screen that is made by hand and has no row is replaced by the game's or the skill's.
5. **When a review finds an invention** (the user's piglin axe), replace it with the game's, look for the same mistake
   everywhere else in the movie, and add the rest to `INVENTIONS.md`'s "not yet checked" list. Then work through that
   list.
6. **The example to follow: a battle is filmed as single fights, so the skills can make it** (general guideline 12).
   Nobody has a skill for a crowd of soldiers fighting all at once, and nobody needs one. The reference never films
   that crowd. It cuts from the two armies rushing at each other straight to single soldiers fighting, with the armies
   behind them, and a single fight is what `sword-fight` and `body-acting` already make. Look for a way of filming
   that lets a closed skill do the work before you think of building something new.

## What goes where

**`film/` holds only what is general to every movie. A movie's own code and assets are in the movie's own directory**
(the user, 2026-11-27: "film/ is for general guideline for any movie. The cast and structure pages should be in
outputs\broken-blocks\episode 1 - Ashes of the Oath\theater_mode_clips because the cast and structure are the common
asset for epsiode 1 of broken blocks, not for films in general", and: "Be clear that film\ is for general things
related to the film. Any movie specific code and assets should be in the movie's own directory").

- **In `film/`**: the guides (`film/guides/`), the skills' tests (`film/guides/tests/`), this README, and tools that
  work for any movie (`film/scripts/`). A tool takes the movie it works on as an argument, or reads it from a table
  the movie fills in. It never holds one movie's pages, sets, cast, story, scenes, pictures or sounds.
- **In the movie's own directories**: everything made for that one movie. What its runs make, and every page that
  shows it, is in its output directory. For *The Age of Broken Blocks* episode 1 that is
  `outputs/broken-blocks/episode 1 - Ashes of the Oath/`: its Theater clips (`theater_mode_clips/`), its cast and
  structure pages beside them (`theater_mode_clips/cast.html`, `structure.html`), renders, soundtrack, stills and
  records. A new movie gets its own directory under `outputs/<theme>/` (`scripts/outputDirs.mjs`) before anything is
  made for it. What is written by hand for it (its story, its plans, its guidelines, the user's notes) is in its
  committed folder with its code (next point, and "Where files live").
- **A movie's source code** (its scenes, story, faces, fights, and the indexes its cast and structure pages read) and
  its hand-written plans (`STORY.md`, the clips' `ANNOTATED_STORY.md`, design notes) are in a committed folder of its own, `src/cinema/<series>/<episode>/` (the user's choice, 2026-11-27: `outputs/` is never
  committed, so code kept there would leave git). `src/cinema/` itself holds the general modules every movie uses.
  Episode 1's code is in `src/cinema/broken-blocks/episode-1/`: `brokenFilmGemini4.js`, `brokenStoryGemini4.js`,
  `brokenFacesGemini4.js`, `brokenGateDuel.js`, `brokenDressGemini4.js`, `brokenCastIndexGemini4.js`,
  `brokenStructuresGemini4.js` and `brokenCastSheetGemini4.js`. Code a whole series shares goes in the series' folder
  (`src/cinema/broken-blocks/`).
- **Not moved yet**: the series' shared cast kit and world, `src/cinema/brokenCastGemini4.js` and
  `src/cinema/brokenSetsGemini4.js`. Episodes 2 and 3, the skill tests, `cineBow.js` and the army and magic builders at
  work all import them, so they move to `src/cinema/broken-blocks/` once that work is done. Episodes 2 and 3, the older
  episode 1 (`brokenFilm.js`) and the other films also still have their code in `src/cinema/`, and the films' entry
  pages (`broken-blocks-gemini4.html` and the rest) are still at the top of the repository, where the film tools
  open them by name.

## Where files live

**Text written by hand, that the work is built from or judged by, is in git. `outputs/` holds only what runs make.**
The user, 2026-12-03: "some text files in the output/ directory are worth committing & pushing. For example, the
STORY and ANNOTATED_STORY of the episodes in broken-blocks, the NOTES in the skills-tests". `outputs/` is never
committed (`.gitignore`, `scripts/checkLargeFiles.mjs`), and its folders get renamed, replaced and cleared, so a plan
kept only there can be lost. That already happened to `outputs/broken-blocks/CRITIC.md`: the guides still cite it,
and no copy of it was found on 2026-12-03.

- **The test.** Is the file a source the work is built from or judged by? Then it goes in git. That means:
  - a story or a plan;
  - a guideline;
  - the user's notes;
  - notes measured on a reference.

  Is it something a run made or reported? Then it stays in `outputs/`. That means:
  - a render, a frame, a sheet or a bundle;
  - a log, or a page a script writes;
  - a builder's delivery or a critic's review.
- **Pictures stay out of git.** A file in git names its frames, sheets and screenshots by their path in `outputs/`.
  When its relative paths (`frames30/`, a bare screenshot name) point there, a line under its title says where.

| What | In git | Its pictures and records, in `outputs/` |
| --- | --- | --- |
| A skill test's story and plan | `film/guides/tests/<NAME>/STORY.md`, `ANNOTATED_STORY.md` | the rounds: `outputs/skill-tests/<skill>/` |
| The user's notes on a skill test | `film/guides/tests/<NAME>/user-notes/round-NN.md` | the screenshots: `outputs/skill-tests/<skill>/round-NN/user/` |
| The skill tests drawn at 30 fps, scene by scene | `film/references/skill-tests/NOTES.md` (the routing table by movie situation) and `film/references/skill-tests/<NAME>/NOTES.md` (with `CROWD_SHOTS/SHOTS.md`) | `outputs/references/skill-tests/<NAME>/frames30/` and `sheets/`, drawn by `theater-samples.mjs` |
| Notes and studies of a reference film | `film/references/<name>/NOTES.md`, `STUDY*.md` | the video and its frames: `outputs/references/<name>/` |
| A series' guidelines | `src/cinema/<series>/`: `src/cinema/broken-blocks/GUIDELINE.md`, `COMIC_GUIDELINES.md` | |
| An episode's story, design and work queue | `src/cinema/<series>/<episode>/`: `src/cinema/broken-blocks/episode-2/STORY.md`, `battle-design.md`, `WORK_QUEUE.md`; `episode-3/STORY.md` | renders, clips, records: `outputs/broken-blocks/<episode>/` |
| A clip's story and plan | `src/cinema/<series>/<episode>/clips/clipNN/STORY.md` and `ANNOTATED_STORY.md`, beside the clip's code `clips/clipNN.js`; the plan the clips share (`ANNOTATED_COMMON.md`) in `clips/` | the clip's bundle, `story_brief.md`, cast and structure pages: `outputs/<theme>/<episode>/theater_mode_clips/` |
| A single film's story | beside its code: `src/cinema/IRON_DOOR_STORY.md` (the story in Chinese: `IRON_DOOR_STORY.zh.md`) | `outputs/iron-door/` |

- **What stays in `outputs/`:**
  - Theater bundles: a `-theater/` folder is build output wherever it sits, and is never committed;
  - the pages scripts write: `cast.html`, `structure.html`, `story_brief.md`, `SHOTS.md`;
  - renders, frames, sheets, soundtracks and logs;
  - a round's records: deliveries, reviews, critic briefs and check reports.

  What a round learns goes into the guide, the plan or `guides/SKILL_ROADMAP.md`, which are in git.
- **Moving a file out of `outputs/`:**
  1. Copy it to its place in git, and add a line under its title saying where its pictures stay.
  2. Leave a pointer at the old path: a file headed `# Moved` that names the new path. Records and agents that still
     name the old path find the file that way.
  3. Change every reference: `git grep -n "<old path>"`, the skills in `.claude/skills/`, and the memory notes.
  4. Commit the moved file.
- **Scripts write only to `outputs/`.** `theater-samples.mjs` writes its chapter index as `NOTES.generated.md` when
  the folder's `NOTES.md` is a pointer, so a redraw never overwrites the notes written by hand. Copy the new chapter
  times into the notes in `film/references/` by hand.
- **Moved on 2026-12-03:**
  - the notes on the skill tests at 30 fps and the reference studies, to `film/references/`;
  - the user's 19 notes on skill-test rounds, to `film/guides/tests/<NAME>/user-notes/`;
  - *The Age of Broken Blocks*' guidelines and episodes 2 and 3, to `src/cinema/broken-blocks/`;
  - *Room 309*'s story in Chinese.

  Each old path in `outputs/` holds a pointer.
- **Episode 1's plans, moved later on 2026-12-03** (the user asked, during the rebuild), from
  `outputs/broken-blocks/episode 1 - Ashes of the Oath/` to `src/cinema/broken-blocks/episode-1/`:
  - its `STORY.md`, its take-over record `PROGRESS.md` and its continuity digest `CONTINUITY.md`;
  - each clip's `STORY.md` and `ANNOTATED_STORY.md`, in `clips/clipNN/`;
  - in `clips/`: `ANNOTATED_COMMON.md`, the episode's notes `NOTES.md`, `BARS.md`, the clip index `README.md` and the
    planners' brief `PLANNER-BRIEF.md`.

  The bundles, `cast.html`, `structure.html`, the probes (`planning/`) and the rounds' records (`build-critic/`) stay in
  `outputs/`. Some code
  comments in episodes 1 and 2 still name the old paths, because those episodes are not edited during the skills work;
  the pointers answer them.

## Making a movie clip by clip

**By default a clip is made by the speed process, `film/CLIP_SPEED_PROCESS.md`, for any agent** (the user,
2026-12-07: "I found that most clips made by codex are acceptable so I want most clips to be made using such speed
process"). One agent in the session the user talks to writes a short plan and the code on the last clip's pattern. It
hands over a draft that has started and played in the scout, in at most 30 minutes (the target is 15), and runs the
full checks while the user watches, without waiting for them (the user, 2026-12-07: "Target no more than 30min for a
speed process").

**The full step-by-step procedure, used when the user asks for it: `film/CLIP_PROCESS.md`.** It has the roles,
the order of a clip, a template for each brief, the checks, and how to take over. A watchable bundle goes to the user
the moment the first builder round is finished, before any check (B-41). The checks, the critics and their fixes start
only after the user approves the clip: they fix technical faults, and the user's notes set the direction (B-55).

**A movie is made as clips, and each clip sets up only its own scene** (the user, 2026-11-27: "Using clip should be
the new standard for making movie. Just like making movies in real life, when filming a scene, we should only setup the
background, people, tools, etc related to the scene, instead of setting up the entire world that has everything in
it. This way each clip can be much faster and use less resources.").

- **A clip** is 30-60 s of the movie, in story order, cut on a shot boundary and never inside a spoken line. The movie
  is its clips one after another.
- **The clips tile the movie: no overlap and no gap** (the user, 2026-12-03: "the clips should be non-overlapping at all
  and also has no gaps. When we render a full movie, rendering each clip and put them together should produce the full
  movie").
  - Each moment of the movie is in exactly one clip. No clip repeats the end of the one before or the start of the one
    after, and nothing plays between two clips that is in neither (a card, a title, a black frame, a held picture).
  - **The picture:** the renders of the clips, joined end to end in order, are the full movie, with nothing trimmed or
    added at a join.
  - **The sound:** each clip's soundtrack is exactly as long as its picture, and joined end to end the soundtracks are
    the movie's. A line, a story sound or a music cue is never cut by a join; ambience that runs on across a join
    meets itself at the same level on both sides, with no fade to silence and no click.
  - **No fade at a seam.** A clip cuts straight into the next: it neither fades in from black nor out to black at a join
    (the director fades by default, `story.fadeIn` 0.8 s and `fadeOut` 1.2 s, so a clip sets both to 0). Only the
    movie's first picture fades in and its last fades out, plus a dip to black that the story asks for (a chapter's end,
    a death), planned on both sides of the seam and played whole inside one clip, or after black that the clip before
    ends on (a title on black).
  - **A clip's length** follows the story's break. When the break makes a clip shorter than 30 s, the clip is kept short
    rather than taking a beat that belongs to its neighbour.
  - **A cold open or a flashback** that shows a moment from later in the story is its own clip, with its own shots; it
    may repeat a later scene's staging, but it is not cut out of that later clip. `film/scripts/build-theater-clips.mjs` plans the cuts and builds each clip as a
  Theater Mode bundle (`guides/THEATER_MODE.md`, "A film as clips").
- **A clip is a film set, not the whole world.** A crew filming a scene builds that set, calls that scene's actors and
  brings that scene's props. A clip does the same: it builds the ground and buildings its cameras see, the people who
  appear in its shots (with their faces, clothes and armour), what they hold, ride and use, the armies it shows and
  the physics around them. Nothing from the rest of the story is built, posed, lit or kept in memory.
- **Why:** a clip that builds only its scene loads in a fraction of the whole movie's time, uses a fraction of its
  memory, plays smoothly, and is rebuilt in seconds after a change. Several agents share one machine, so this also
  keeps their jobs running.
- **How a film does it:** it reads its window, `window.__THEATER_CONFIG__.from` / `to` (written into each bundle by
  `build-theater.mjs`; `?theater&from=&to=` on the page), and makes only what the shots inside the window show.
  Write every new scene that way from the start: its set, cast, props, horses and armies come from that scene's own
  builder, called only when a clip shows the scene, never made up front for the whole story.
- **Where things stand:** *The Age of Broken Blocks* episode 1 (`src/cinema/broken-blocks/episode-1/brokenFilmGemini4.js`, `CLIP`) is the
  first film to read its window, and it gets only part of the way. It skips the armies of scenes outside the window,
  bakes physics only round the window, and gives faces and surfaces only to the figures the window shows. But it still
  makes every figure and then removes the ones the window never shows, and it still generates the whole world before
  dropping the chunks more than 80 blocks from every camera. The next step is to make each scene's set and cast only
  when a clip shows it.
- **Every clip has a `story_brief.md`** in its folder (the user, 2026-11-28: "for each theater mode clip, there should be a
  story_brief.md summarizing the content of the clip"). It gives what the clip tells (the narrator's words), who
  speaks, every line with its time (English and Chinese), and every shot with its scene, taken from the film's own story
  and shot list. `build-theater-clips.mjs` writes it whenever it builds a clip, and `--briefs` writes only the briefs.
  Read a clip's brief before changing it, and rebuild the clip after a change to its lines.
- **Working clip by clip:** make, check and review each change in the clip it belongs to. Rebuild only that clip in
  place (`--only=<n>`) and say which clip to reload. Plan again with `--replan` when the movie's timing changes (a
  line re-voiced, a shot moved). A render can also go clip by clip and be stitched (`guides/THEATER_MODE.md`).

## Keeping a clip's token cost down

The user asked where clip 3 of *Ashes of the Oath* spent its tokens, then asked for the savings ("implement everything
you suggested", 2026-12-04). Clip 3 took 1,420 agent calls (the builder, the fixer, the sound agent, the critic and the
lead), about $125 at the API's list prices.

**Why it costs what it does:**
- Every call re-reads that agent's whole context: a median of 240k tokens, from 63k at the start to 366k at the peak.
  So the cost is about calls × context: 54% was re-reading the context, 24% writing it to the cache, 22% output.
- **The number of calls is the lever** (the second pass over every call of clip 3, 2026-12-04):
  - A long agent's context runs in a sawtooth: it grows to about 365k tokens, Claude Code compacts it to about 120k (a
    summary and the files it read last), and it grows again. Clip 3 had 11 compactions. So a long agent's average
    context is about 240k, however much it reads: reading less mostly delays the next compaction.
  - What it costs is then about the number of calls × 240k. Fewer calls is what saves the most.
  - Reading less still saves the cost of writing to the cache and some compactions, and a short agent stays well
    under 365k.
- **Where clip 3's 1,342 agent calls went:**
  - 617 were runs of single reads and greps, one after another, that could have gone two or three to a call;
  - 224 were reads of a job's log;
  - 15 times an agent waited more than 5 minutes between calls, and its whole context, about 240k tokens, was written
    to the cache again: about $10.
- **Thinking stays in the context.** Each call's thinking is paid as output, then re-read by every later call until
  the next compaction: 24% of the cost at `xhigh`.
- **Duplicated text was smaller than it looks:**
  - The clip's documents repeat each other very little: under 4% word for word.
  - 17% of what the agents read was already in their context: a file read again after a compaction, or the same
    lines of the agent's own clip file (the fixer read `clip03.js` 70 times).
  - Each of the four agents learns the same shared records again: about 215k tokens in all.
- **Clip 3's biggest costs:**
  - reading whole files with the shell or Read: 60% of the context's cost;
  - pictures: 12%;
  - reading a job's log again and again: 323 calls, 23% of all of them.

**The rules, for every agent on a film:**
0. **One call per step, and the agent types that hold these rules.**
   - Independent reads, greps and checks go in one message, as several tool calls, or in one shell command. Never one
     grep per call.
   - A file region is read once and worked from. After an edit, read back only the lines that changed.
   - A measurement needed more than once goes in a script file, not a new inline script each time.
   - Film agents are started as the project's agent types (`.claude/agents/`, local, not in git): `film-builder` for
     the clip agent, and `film-critic` and `film-sound` only when the user asks for a critic or a separate sound agent
     (rule 5). Each has only the tools a film agent uses, its model and effort, and these rules as its system prompt, so
     a brief does not repeat them. An agent that is not Claude Code (Gemini,
     Codex) reads the same rules in `film/CLIP_PROCESS.md` §3; a change to one is made in both.
     - They skip `CLAUDE.md` (`omitClaudeMd: true`) and read the short `AGENTS.md` themselves. A session holds the
       `CLAUDE.md` it started with, so a general-purpose agent still carries the AGENTS.md of when its session began.
     - A film agent starts at 39.7k tokens, against 62.8k for a general-purpose agent (measured 2026-12-04): 37% less
       on every call.
     - Claude Code picks up a new or changed type while a session runs. The first time the folder was made, that took
       a few minutes.
1. **Read sections, not files.**
   - `node film/scripts/md-sections.mjs <file.md>` lists a file's headings with their sizes;
     `md-sections.mjs <file.md> "<heading>"` prints only those sections.
   - A brief names the sections each agent needs (file and heading), not whole files.
   - Read a whole file over 20 KB only when that file is the task.
   - Search with `grep -n ... | cut -c1-200`. Never print a whole log, a JSON file or a generated file.
2. **A clip's agents read the clip's slice of the episode, not the whole episode.** That slice is:
   - the clip's own `STORY.md` and `ANNOTATED_STORY.md`;
   - the shared plan's sections its brief names;
   - a `CONTEXT.md` that the episode's slice tool writes before the agents start.
     - For *Ashes of the Oath* the tool is `src/cinema/broken-blocks/episode-1/clips/clipContext.mjs <n>`. It keeps the
       rules, the places and people the clip's story names, this clip's rows and notes, and the joins on both
       sides: about 80 KB instead of the 150 KB of `CONTINUITY.md`, `NOTES.md` and `BARS.md`.
     - It never includes the episode's whole `STORY.md` (125 KB) or `CONTINUITY.md` (125 KB).
3. **Wait for a job in one call.**
   - `node film/scripts/wait-job.mjs --log=<progress.log>` returns:
     - when the log says `ALL DONE`;
     - when a step ends with `(exit N)` and N is above 0;
     - or after 170 s, under the 180 s after which Claude Code moves a shell call into the background (and under the
       5-minute life of the agent's cache). A larger `--max` is cut to 170.
   - While it prints `RUNNING`, call it again with the `--since=` it printed. Give the shell call a 200000 ms timeout.
   - A job script logs each step as `say "<step>: done (exit $?)"` and ends with `say "ALL DONE"`.
   - Never look at a log every minute.
4. **Pictures small, and each one once.**
   - To look at a moment, make a sheet capped at 1568 px: `node film/scripts/beat-sheet.mjs <frames30> --from=<s>
     --to=<s>`. That is about 2k tokens; the same moment in a 2880 px sheet is about 5k.
   - A single frame at full size is for the frame being judged only.
   - Never open the same picture twice.
5. **One agent per clip, no AI critic: the user is the review** (the user, 2026-12-06, after Codex made clips 7-9 this
   way: "drop the critic as the codex does. It turns out the the quality is mostly acceptable. The number of mistakes I
   find is not too many and I need to look at it and find some issues, and the faster iteration brings more benefit").
   - **One clip agent makes the whole clip:** story, plan, code, voices and story sounds, the mix, the bundle, the scout
     and the checks. The user watches it, and the same agent fixes the user's notes. **By default it follows the speed
     process** (`film/CLIP_SPEED_PROCESS.md`, the user, 2026-12-07):
     - the agent is the session the user talks to;
     - a plan of one table;
     - about 15-25 KB of code, written on the last clip's pattern;
     - a draft delivery with the scout in about 4 minutes;
     - the full checks while the user watches.

     `film/CLIP_PROCESS.md` §4 is the full order, used when the user asks for it.
   - **The machine checks stand in for a critic's eye,** on every delivery and on the built bundle: the scout after every
     change, then one delivery job (rule 9 below; `film/CLIP_PROCESS.md` §6). The clip agent looks for the user's
     usual catches itself (`CLIP_PROCESS.md` §7).
   - **One clip agent for the whole film,** continued from clip to clip (`SendMessage` in Claude Code). It keeps the
     rules, the cast, the code's layout, the tools and the user's earlier notes. A fresh agent takes over from the clip's
     "If I stop now" only when the kept one cannot be continued, and is kept from then on.
     - The next clip's brief says: read the new clip's `CONTEXT.md`, `STORY.md` and plan first, and take every number
       and time from the files, never from memory of the clip before.
     - A continued agent starts at its working context (about 240k), not at 40k; after more than 5 minutes idle, its
       first call writes the whole context to the cache again. Both are still cheaper than a fresh start.
   - **A critic or a separate sound agent only when the user asks for one** (a hard clip, a new kind of scene). Then
     the older order holds: builder, sound agent, one fresh critic of picture and sound, the builder's fix round, the
     sound agent's follow-up (`BUILDER_CRITIC.md` §2-3). Clips 1-6 of *Ashes of the Oath* were made that way. Skill
     tests keep their builder-critic rounds (`guides/SKILL_BUILDER_CRITIC.md`).
   - The lead records which agent made which clip, its time from brief to delivery and its cost, in the clip's
     `USAGE.md`.
6. **Effort:**
   - **In the speed process:** Sonnet 5.5 on Claude, Sol (`gpt-6.2-sol`) on Codex, Neon (`gemini-4-neon`) on Gemini,
     each at `high` (the user, 2026-12-07: "if Claude/Codex/Gemini is used for speed process, Sonnet/Sol/Neon with High
     effort should be used respectively"). Thinking is output, written one token at a time.
   - **In the full order (`film/CLIP_PROCESS.md` §4):** Opus 5.5 on Claude, Sol on Codex, Neon on Gemini, each at
     `xhigh`, unless the user says otherwise (the user, 2026-12-07: "when Claude/Codex/Gemini are used for this process,
     Opus/Sol/Neon with effort xHigh will be used unless specified otherwise"); a critic too, when the user asks for one.
   - A separate sound agent or a fresh fixer at `high`.
7. **Measure every clip.**
   - `node scripts/agent-usage.mjs --dir=<session>/subagents --match="clip 4"` (add
     `--lead=<session>.jsonl --since= --until=` for the lead) gives:
     - the calls, contexts and cost of each agent;
     - which steps the calls went to;
     - what filled the context.
   - The lead puts the table in the clip's delivery.
   - The baseline is clip 3: 1,420 calls, a median context of 240k, $125.
   - **Clip 4, the first made these ways** (2026-12-04): 484 calls and $49 against clip 3's 1,420 and $125; $1.26 a
     second of film against $2.61 (52% less). The sound agent fell the most, from $29.71 to $6.96; the builder that fixed
     its own clip spent less on the fix than clip 3's fresh fixer did. Its table is in the clip's `USAGE.md`.
8. **Sound: one job, one listening round.** Clip 3's sound agent spent $30 in 371 calls, though OpenRouter itself was
   only 40 of them ($4). The rest: 114 calls reading the logs of its 10 page jobs ($7.50), 65 ad-hoc ffmpeg and Python
   measurements ($5.20), 71 reads of files ($6.40), and a third of its time in the fix round.
   - A film's sound runs through **one shared job script with steps**, the same for every clip. For *Ashes of the
     Oath*: `src/cinema/broken-blocks/episode-1/clips/soundJob.sh <clip> round` (export, measure, listen) while mixing,
     and `... all` (export, measure, the bundle, its frames at every story sound, draws, check-film-sound, and the sync)
     to deliver. Each step logs `(exit N)`, each measure writes a summary into the log, and the job ends `ALL DONE`.
   - The agent waits with `wait-job.mjs`, one call per 4.5 minutes.
   - **A measurement needed again goes into the shared tool**, not a new inline script: the episode's `soundMeasure.py`
     measures each story sound over its beds, the bundle's sync (`--bundle`) and two tracks sample by sample
     (`--compare`).
   - **The listener hears every story sound in one round**: `clips/soundListen.mjs <dir> --cues` sends each slice (four
     at a time) and writes one page with what each slice means beside what was heard.
   - Sound cues are tied to the picture's events (shot marks, event times), so that a picture fix moves them; following
     the new times is one `round` and one `all`.
   - Expected: about $12-15 for a clip's sound instead of $30. Clip 4 measures it.
9. **The checks run on the built bundle, in one delivery job, with a scout before it** (the user, 2026-12-06, adopting
   how Codex made clips 7-9).
   - **On the bundle, not the page.** A check on the page starts a development server and loads every module from
     source: about 3 minutes, up to 20 on a busy machine. On the built bundle the same check loads in seconds.
     `node film/scripts/on-bundle.mjs <bundle> <check-script> <page> [flags]` runs any check on a bundle, unchanged; its
     header says which checks need the page.
   - **A scout after every change:** `node film/scripts/scout-shots.mjs <bundle> <out>` draws one frame per shot of the
     clip's own shot list, on one sheet, and names anyone inside a block, out of the frame or too close to another
     person, and any FLICKER: two surfaces of different meshes in one plane, which the depth buffer cannot order, shown
     in magenta with the two meshes' names (`film/scripts/flickerPass.mjs`; the user, 2026-12-09, on a villa floor that
     flickered: "make it a general fix so that there won't be such flickering issue again"). In about a minute. Full
     frames only at the delivery. Never lay one surface on another to hide it, and never two lands in one place: the
     game's land (`cineGameLand.js`) stays out of every place's keep and is built once where two places' lands meet.
     It also names any HELD thing: a thing in a figure's hand inside a solid block 3 cm deep or more, such as a sword's
     point in the floor (`film/scripts/heldPass.mjs`). The user, 2026-12-09, on episode 2's clip 3, whose court held
     their swords blade-down through the hall's floor: "swords are inside the floor ... you should just remove those
     swords".
     - Give a figure only what the story puts in its hands at that moment, not everything its cast entry carries. A
       court in session holds no bare swords; a man holds no bow before he borrows one.
     - Carry a thing clear of the floor in one of the carries the body-acting and sword-fight kits use (on the shoulder,
       or forward in the guard), or hide it.
     It also names any WORN thing: a thing worn on a body (a sword sheathed at the hip, a quiver, a shield on the back,
     a horn at the belt; not a helmet, hair or a cape, which go down with the body: SUNK) 3 cm or more inside a solid
     block or a seat, as HELD; 8 cm for a body lying down (`src/cinema/cineInto.js` wornInSolid). The
     sweep of episode 2, 2026-12-15, found two sheathed swords hanging straight down through the floor all through
     clips 23 and 26, nothing in a hand. A sword worn at the hip is shorter than the leg below it, or rides tilted back
     (a scabbard hangs from the belt, not from the hip joint), and comes off for a figure that sits or kneels.
     It also names any GRIP: a thing in a figure's hand that is not in its fist, no part of its drawn geometry within
     3 cm of the hand's own box (`src/cinema/cineGrip.js`). The user, 2026-12-15, on episode 2's clip 20, where two
     envoys' banner poles stood in the air a hand's width and more beside their fists: "there are multiple scenes where
     flags are floating instead of being held in hand. this kind of issue should never happen" (B-36). The usual cause:
     a prop hung on the grip with an offset of its own (`g.position.y = -.5`) and stood upright by the carry, which
     turns it about its own origin, not about the fist (general guideline 6).
     It also names any INTO: a part of one person (an arm, a fist, a head, a leg, the trunk, what the hands hold) more
     than 5 cm inside another person's body (`src/cinema/cineInto.js` bodiesInto; a contact the page declares in
     `pilot.solidsAllow`, a grab or a blade in a chest, is not reported). The user, 2026-12-15, on episode 2's clip 21,
     a hand-over: "Galen and Haldor's bodies are too close to each other and their arms got into the other person's
     body, violating the planning safe space room to avoid collision rule in the guideline" (B-37; NEAR tests hips to
     hips only). Set two people's marks from the reach the moment needs, measured, not from where they stood before.
     Hands are notes, not findings (B-39, 2026-12-16: "small amount of body overlapping is acceptable. For example,
     there can be an overlap between the hands"): a fist in another person's fist, and a fist's shallow hold, 10 cm or
     less into a forearm or an upper arm (a sleeve, a wrist, a shoulder it holds). An arm, a head, a trunk, a leg, or a
     held weapon or shield in another body still counts, and so does a fist in a head, a trunk or a leg.
     It also names any SUNK body, lying (or fallen), sitting or kneeling more than 8 cm under the top of what it rests on
     (a block's rest box: a carpet's sixteenth, a slab's half; or the page's own floor or seat; a rider's pelvis more than
     14 cm into his saddle: the riding kit's own seat and fall measure 6-11 cm), and any FLOAT: a lying body, still, more
     than 5 cm over it (`bodiesSunk`; a body the page declares in water or mud,
     `pilot.sunkAllow = [{ who, from, to, why }]`, is not reported). INTO and SUNK are named when one of the people
     stands a fifth of the picture's height or more (`IN_VIEW`); `grip-sweep.mjs` also wants them to last 0.3 s (a
     blade on a body for a frame or two is the fight kits' own). The user, 2026-12-15, on episode 2's clip 25,
     a courier lying on the war room's carpet with his trunk under the floor: "the person's body fell into the floor"
     (B-38). They are posed and measured, never drawn; `film/scripts/grip-sweep.mjs` runs GRIP, WORN, INTO, SUNK and
     FLOAT over every clip of an episode, every 0.1 s.
     It also names any JITTER: a shot whose lens jerks, its acceleration turning round from one frame to the next, twice
     or more (`src/cinema/cineJitter.js` lensJitter, over the lens of every frame, posed and never drawn:
     `film/scripts/lensPass.mjs`). A jerk counts when it moves the picture by 0.6% of its height or more in a frame
     (about 6 px at 1080 lines; the lens's place across the view over the distance to the nearest person in the
     picture, or its aim), or its zoom by 0.25 degrees. The user, 2026-12-16, on episode 2's clip 15, the high wide over Qi's flight:
     "the camera shakes in an unnatural way here" (B-40). That lens followed the median of the men running faster than
     3 m/s, taken afresh every frame; as men crossed 3 m/s the median hopped from man to man, and the lens with it: 7
     jerks in 2.2 s, 0.5-1.8 m in one frame, 1.5-4.7% of the picture at the 42 m it looked from, on a path that
     otherwise changed its speed by 2 mm a frame. A lens follows a smooth path: a route eased through keys, or the mean
     of a set that does not change inside the shot, or a target followed with a lag (`pushIn`, `travelCam`), never a
     mean or median of a set that changes from frame to frame, never a running man's head, never a `few()` that picks
     its focus again each frame. Not judged: 2 frames each side of a cut and of a lens jump (a JUMP note: a cut the
     shot list does not name); impactCam's shake (CAMERA_SHOTS §4: a declared blow, `pilot.impacts()`, to 0.8 s after
     it, and the other hits its lenses are kicked by, `pilot.shakes()`, the same `{ t, weight }`: a volley's shafts, a
     fall; a page that declares none, as an episode's clip, has each jerk that begins with impactCam's punch-in, fits its
     kick, or rings after one recognised as a SHAKE, but shafts landing 2-3 frames apart ring as one shake no fit reads:
     declare them, as hammer-anvil's `volleyLands`); a stretch the page declares hand-held,
     `pilot.lensAllow = [{ from, to, why }]`. A lone jerk is a JOLT note. In the same pass, a STOP: a lens that has
     travelled steadily for half a second and stops dead within 2 frames (to 5% of its speed, staying stopped), or
     starts as hard from rest, the picture's motion changing by 1% of its height a frame or more; clip 15's `struck`
     went from 17.5 m/s to rest in two frames (B-40); braked over 8-12 frames it is a move. An eased pass (clip 15's
     `thru`, 8 to 29 m/s and back), a whip or a swoop is never a stop. And a FROZEN (`src/cinema/cineStill.js`): a
     person in the picture, 8% of its height or more, whose whole pose stands still (no joint turning 0.2 degrees, no
     place moving 5 mm) for 1 s or more of a shot, on the film's clock and on the scene's (`pilot.sceneTime(t)`, the
     scene's seconds at film time t: a man held 1.5 s of film in a slow motion at a fifteenth stood 0.1 s of his own;
     a page with slow motion gives it, as magic-vfx does): a cast figure by its joints, a crowd copy by its instanced
     pieces (none of them moving: a copy whose arm swings acts), unless the set or the cast hides him (rays from the
     lens); a crowd horse standing still is a STILL HORSE note, at any size (the crowd's meshes say which copies are
     beasts, `cineCrowd.js` modelCrowd, and a rider's pieces are never joined to his horse's: a still rider is found). A
     held kneel or stance (one pose object passed every frame) and a copy whose only life is a slow glance read frozen:
     lay `cineActing.js` idle(seed) over a held pose, and pass every copy that stands, a rider on a standing horse and
     a hero's stand-in too, through the crowd kit's own life, `cineArmyBattle.copyPose` (magic-vfx's fix, 2026-12-17);
     or give standing copies an act of their own (clip 24's fix: arms that swing, crossbows that loose).
     The user, 2026-12-16, on episode 2's clip 24, `fin`: "a bunch of raiders on the ladder not moving. Just don't show
     them" (B-42). Everyone in view acts; one who cannot is kept out of the picture. Not a body lying (the fallen,
     settled), nor a declared still, `pilot.stillAllow = [{ who, from, to, why }]` (who a cast name, or `'copies'`
     for the crowd's: a corpse, a statue, a sleeper). `grip-sweep.mjs` runs all three over every clip too
     (`JITTER.md`; `--lens-only` runs this pass alone, a minute or two a clip).
     It also names any GLARE, a washed frame (`film/scripts/glarePass.mjs`), measured on a Cinema-quality frame (the scout draws it itself and
     switches back): (a) a cast member's face (the head box in view) washed, mean luma 220 or more, or 205 or more and flat (luma sd under 30), the head box in view and not behind a wall; or the head box half or more at luma 235, or the bloom lifting the face's mean by 120 or more to 120 or more (a dark face inside a white glow),
     whatever the source; or (b) more than 14% of the picture flat near-white (luma 232 or more with no texture in its 3 x 3), whatever the
     source: a beacon's beam may be bright at its core, its bloom and halo must not wash the frame or a face. It gives the faces, the share,
     the box and the likely source (the light whose removal clears most of it, or the bloom). The user, 2026-12-11, on episode 1 clip 8, whose
     left third was white at 0:01 (a lamp 0.72 m over a quartz ledge): "the glare at the beginning of clip 8, episode 1 is overly strong. Fix
     such overly strong glare issues too"; and on the beacon shots whose faces were white: a declared beacon does not excuse a washed face.
     Move or weaken the light (a lamp hangs 1.5 m or more from a pale block it lights), or for the shot lower the exposure and raise the bloom's
     threshold (episode 1's `K.glareGuard`). `--glare=off` skips it; `--glare-limit=<share>` moves the 14%.
   - **One delivery job, the same for every clip** (for *Ashes of the Oath*: `src/cinema/broken-blocks/episode-1/clips/
     deliver.sh <clip>`): the mix, the bundle with sound, the scout, every check on the bundle, the picture-only compare,
     the frames, the sheets and the sync, one log, ending `CHECKS: n clean; with findings: ...`. The bundle handed over
     is the one the checks ran on.
   - **Read only what the step needs,** by line range, several reads in one call, with the output capped; write the
     clip's code in a few whole-file edits from the plan, and run the scout early.

## From a plain story to code: the annotated story comes first

**The rule** (the user, 2026-12-01): when a movie, a clip or a test film is built from a plain text story, an **annotated
story** is written first, before any code for its Theater Mode. The annotated story is the implementation plan, and
the code builds what it says. How to write one: `guides/CREATE_ANNOTATED_STORY.md`.

- **The three pieces, in this order:**
  1. **`STORY.md`:** the plain story. Who, where, what happens, in what order. No cameras, no skill names, no code.
     But **what happens in it is chosen for the skills** ("The first rule", item 3): each beat is something a usable
     skill's test can stage, and a detail no skill makes is changed slightly to one a skill does (swords for the
     history's spears), with a dated note.
  2. **`ANNOTATED_STORY.md`:** the plan written from it. In time order, every shot gets:
     - its camera;
     - what is in view;
     - who is in focus, doing what, with what face;
     - which skill scene stages it, and with which calls;
     - the arrows and effects;
     - what must be on the frames before it counts as done.

     The plan uses the skills as much as it can. A shot that no skill scene stages is rewritten until one does, or is
     listed as an invention, each with its `INVENTIONS.md` row saying why it is absolutely necessary.
  3. **The code** that builds the Theater Mode bundle from the plan.
- **In the speed process** (`CLIP_SPEED_PROCESS.md` §3), a clip's plan is short:
  - one table, the time, what we see and hear, and the skill scene each row is made from (`film/guides/SKILL_CALLS.md`; `check-film-skills.mjs` fails a row with none), with about one row per shot or group of shots;
  - two or three lines on what carries over.

  It runs to about 2 KB (clip 11's is the model). It is still written before the code and kept in step with it.
- **A story told in several clips:** each clip gets its own `STORY.md`, its own `ANNOTATED_STORY.md` and its own code,
  in that order. The plans live in the clip's folder in the movie's committed folder, beside the clip's code
  (`src/cinema/<series>/<episode>/clips/clipNN/` and `clips/clipNN.js`; "Where files live"). `film/` holds only what is
  general. A skill test keeps its pair in `guides/tests/<NAME>/`.
  - A clip's `story_brief.md` (written by `build-theater-clips.mjs`) is a summary of what was built. It is not a
    substitute for the clip's `STORY.md` or its plan.
- **The annotated story and the code are one piece, always in sync.** The plan says what the code does, shot by shot.
  The code does what the plan says. A change to one is a change to both, made at the same time:
  - a shot moved, a lens changed, a figure added, a face's beat retimed;
  - a fix from a review, from the user's notes or from a check.
  The code never drifts from its plan, and the plan never describes code that no longer exists.
- **The story is in sync with the film, too** (the user, 2026-12-03: "story should be in sync with the movie").
  - The movie's `STORY.md` and each clip's `STORY.md` say what the film shows and says.
  - When a plan, a build or a fix changes what is seen or said, the story changes first, in the same round. That covers
    a beat cut or added, an action moved under another line, a place, and a line's words.
  - Each such change carries a dated change note that gives its reason. Then the annotated story and the code follow,
    together.
  - A rule that changes the story is applied to the whole story at once, not clip by clip, because the story is one
    document. For example general guideline 13, "never more than 3 seconds without a meaningful sound".
  - The changed story goes to the user before the next clip is planned from it.
  - **The critic** checks the film against the story: anything on screen or in a line that the story does not have, and
    anything the story has that the film does not show, is a finding.
- **In builder and critic rounds** (`BUILDER_CRITIC.md` for a movie, `guides/SKILL_BUILDER_CRITIC.md` for a skill test):
  - a critic says where the code is wrong (the picture does not do what the plan says), and also where the plan itself
    is wrong (a shot planned the wrong way, a beat missing, a lens that cannot work);
  - the builder fixes both in the same round, and its delivery names, for each change, the plan's section and the
    code's file.
- **Examples:** `guides/tests/MAGIC_VFX/STORY.md` with its `ANNOTATED_STORY.md`, and `guides/tests/ARMY_RUSH_BATTLE/`'s pair.

## Every film has a cast page and a structure page

**Beside its Theater clips, every film has `cast.html` and `structure.html`** (the user, 2026-11-27: "In the
theater_mode_clips folder, there should be a cast.html page that is similar in nature to the mob Inspector in the game
so that I can quickly see view the design of each character without needed any clip. There should also be a
structure.html which works like te structure Inspector in the game so that I can see the commonly used structures in
the movie, like the Hallowed Citadel in episode 1").

- **`cast.html`** shows every figure of the film, one of each kind (each named character, each kind of soldier, beast and
  horse), made, armed and dressed exactly as the film makes it, under a plain daylight on an orbit camera, like the
  game's Mob Inspector (`mob-debug.html`). It plays the face in every emotion of its kind (an acting face, or a painted
  face's own expressions), turns the head through the range the film gives it (general guideline 8), walks, turns on a
  turntable and frames the face. For each figure it gives its height, what it holds, whether its head turns clear of
  what its shoulders wear, and any fault in its face's design. A figure is built when it is first chosen. A beast is the
  game's own mob as a mount of `src/cinema/cineRide.js` (`createRideHorse`, `createRideBeast`: the horse, wolf, pig,
  ravager, hoglin, frog), and Walk and "Turn the head" work for it too: it walks in place from a route of its own (a
  frog hops) and turns and nods its head.
- **The cast page checks every entry as it builds it** (`src/cinema/castChecks.js`; the user, 2026-12-03, on episode 1's
  page: "Qin soldier doesn't have hair, and Ravager can't walk or turn head": every complaint about the page becomes a
  check). **Hair**: a person has hair (painted like Steve's on the head's one box: since 2026-12-04 a head is one box,
  FACIAL_ACTING.md section 2b), or 70% of the top of
  its head under something it wears (a helmet, a hood, a cap), or its cast entry says why the story leaves it without
  (`bald: '...'`, CHARACTER_DESIGN.md section 1: the game's illagers, piglins and endermen). **Beasts**: a beast is the
  game's own mob, its leg joints turn on Walk and its head turns on "Turn the head", measured on the joints'
  rotations. **Flat parts** (the same day: "the frog's feet has clear flickering issue"): no part with no thickness
  lies in the plane of the ground the figure stands on unless it is drawn a depth step over it, and no box of no
  thickness is lit as its underside (`flat-ground`, `flat-dark`: `src/outfitLayers.js` `flatFindings`). **The ground**
  (the lead's review the same day: the giant frog's hop put its feet 23 cm under it): no part of a beast goes more than
  5 mm under the ground standing, turning its head or over 3 s of its walk, a frog's whole hop included
  (`beast-ground`: `castChecks.js` `groundReach`, on every vertex drawn). The card shows what was found; `build-inspectors.mjs --only=cast` prints a line for every person and
  beast and ends with `cast checks: clean` or the number of findings (it writes the page either way).
- **`structure.html`** shows the places the story keeps going back to, like the game's Structure Inspector
  (`structure-inspector.html`). For episode 1 these are the Hallowed Citadel, its gate, the throne hall, the Great
  Beacon, the Eastern Keep, the five realms' strongholds and the obsidian door. The film's world is built once, exactly
  as the film builds it, and each structure is drawn alone (only the chunks round it) on an orbit camera, from around
  or from above, with a cut that takes away everything above a height to show the inside of a hall. It shows the
  blocks of the sets; the props the film places shot by shot (a throne, banners, ships, fires) are not on it.
- **The pages belong to the movie, so they exist only in the movie's own directory** (beside its clips), never under
  `film/`: no template of them is kept anywhere. Each page's markup is in its module, and the builder writes the
  entry page it needs into `outputs/cinema-lab/inspect-build/` and removes it after.
- **Each opens with a double-click** from the folder, with no server: it is one HTML file with the code inline and every
  texture it uses inside it. `film/scripts/build-inspectors.mjs <film> --out=<theater_mode_clips> --check` builds both
  (through `heavy.mjs`); `--check` opens each from disk, as a double-click does, and saves a screenshot.
- **A film gives the two pages its own indexes**: a cast index (`CAST`: one entry for each kind of figure, built by the
  film's own builders and dressed by the same code the film dresses with) and a structures index (`STRUCTURES`: each a
  box of blocks, and `buildWorld()`, which builds the world as the film does). Episode 1's are
  `src/cinema/broken-blocks/episode-1/brokenCastIndexGemini4.js` and `src/cinema/broken-blocks/episode-1/brokenStructuresGemini4.js`, with
  `src/cinema/broken-blocks/episode-1/brokenDressGemini4.js` holding the dressing the film and its cast page share. The pages are
  `src/cinema/castPage.js` and `src/cinema/structurePage.js`; a new film adds its indexes to their `FILMS` tables.
- **Rebuild them with the clips**: when a figure is added or redesigned, or a set changes, rebuild the two pages along
  with the clips that show it. Look at a new or changed figure on the cast page, from every side and in every emotion,
  before rebuilding the clips it is in.

## Skills

A skill is the craft of one kind of scene (archers, horses, a sword fight, light, faces), learned from reference
videos and from the user's reviews. Each skill has three parts:

| Part | Where | What it is |
| --- | --- | --- |
| the skill | `.claude/skills/<name>/SKILL.md` | a checklist that Claude Code loads; it points to the guide |
| the guide | `film/guides/<NAME>.md` | the full rules, the code's calls, the mistakes made once, and "Known limits" at the top |
| the test | `film/guides/tests/<NAME>/` | a short film that shows the skill working, as a Theater Mode bundle (`watch-theater.cmd`), built from `skilltest-<name>.html` and its code in `src/cinema/skillTests/` |

### Only a skill with a test is used in a movie

**A movie may use a skill only if the skill has a test in `film/guides/tests/<NAME>/`** (the user, 2026-11-27). The
test is the short film the user reviews the skill in.

- A skill in **"Skills you can use in a movie"** below: load it, read its known limits, and follow its guide.
- A skill in **"Skills you cannot use in a movie"**: do not load it for a film and do not follow its guide. The general
  guidelines further down still hold for every film (routes, held things, the words on screen), and so do the checks
  general guideline 5 requires before a render.
- A skill becomes usable when its test is in `film/guides/tests/<NAME>/`, and stops being usable when its test is
  removed (the user removed the tests of `character` and `army-rush-battle` on 2026-11-27). Move its row between the
  two tables in the same change.

### Skills you can use in a movie

The user's review of 2026-11-27 ("sword fight, fight basic, cinematic look, character-surface, facial-acting are
good"; later the same day: "only army-rush-battle and magic-vfx are not done") closed every skill in this table but those two. They joined it on
2026-12-08 (the user: "move army-rush-battle and magic-vfx to the usable skills table"), after their tests' last review
(2026-12-01: "both movie looks mostly good"). `drumming` joined it on 2026-12-09, closed by the user after one builder
round ("DRUMMING skill looks good. sample it using 30fps and create the corresponding NOTES and add it to the usable
skills"). The tests are in `film/guides/tests/`: double-click `watch-theater.cmd` in the bundle to watch one.

| Skill | Use it for | State (2026-11-27) | Its test |
| --- | --- | --- | --- |
| `archery` | an archer, a bow, a volley, a single arrow, a target brought down by arrows | **closed by the user** ("ARCHERY looks fine") | `ARCHERY/skilltest-archery-theater` |
| `horse-riding` | a horse, a rider, mounted archers, cavalry, a charge, getting on and off, a fall from the saddle | **closed by the user** ("HORSE_RIDING is good"); round 03 adds a quick wartime mount and dismount | `HORSE_RIDING/skilltest-horse-riding-theater` |
| `cinematic-look` | the light and colour of every shot: `natural` by default, a named look only on a very good match | **closed by the user** ("CINEMATIC_LOOK is good") | `CINEMATIC_LOOK/skilltest-cinematic-look-theater` |
| `facial-acting` | close and medium shots, dialogue, reactions, looks, a change of feeling; designing a face | **closed by the user** ("facial-acting ... good") | `FACIAL_ACTING/skilltest-facial-acting-theater` |
| `character-surface` | skin, cloth, hair, armour, helmets, hoods, glowing trims; an army's look | **closed by the user** ("character-surface ... good") | `CHARACTER_SURFACE/skilltest-character-surface-theater` |
| `camera-shots` | placing and cutting shots, the lens, shake, hit-stop, slow motion, the archer's shot | **closed by the user** (its fight basics: "fight basic ... good") | `CAMERA_SHOTS/skilltest-camera-shots-theater` |
| `camera-shots`: a large group | the big view of a host (standing, rushing, riding, fleeing, marching) and the switch from it to at most five in focus (`CAMERA_SHOTS.md` 20b; `src/cinema/cineCrowdShots.js`) | built 2026-11-30; the user on its Theater bundle: "looks reasonable"; no critic and no checks were run; its scenes S1-S12 at 30 fps: `film/references/skill-tests/CROWD_SHOTS/NOTES.md` | `CAMERA_SHOTS/skilltest-crowd-shots-theater` |
| `body-acting` | poses and timing: a stance, a raise, an order, a reach, a swing, a dodge, a fall, a landing, a rank, a run | **closed by the user** (its fight basics: "fight basic ... good") | `BODY_ACTING/skilltest-body-acting-theater`; arm gestures (round 09, 2026-12-08: built, not yet seen by the user or a critic): `BODY_ACTING/skilltest-arm-acting-theater` |
| `sword-fight` | two figures fighting with swords or shields | **closed by the user** ("sword fight ... good", its sixth build) | `SWORD_FIGHT/skilltest-sword-fight-theater` |
| `army-rush-battle` | two armies rushing at each other: the hosts and their orders, the riders' charge, the foot charge, the meeting, single fights at ground height, volleys, the dead staying down; a battle's plan from a tactical pattern | **usable** (the user, 2026-12-08: "move army-rush-battle and magic-vfx to the usable skills table"); its last review, 2026-12-01: "both movie looks mostly good. No need to do further rounds of critics. Just some small issues to fix" | `ARMY_RUSH_BATTLE/skilltest-hammer-anvil-theater` and `ARMY_RUSH_BATTLE/skilltest-alliance-rush-theater` (the two tests since 2026-12-12; indexed in `film/references/skill-tests/ARMY_RUSH_BATTLE/NOTES.md`) |
| `magic-vfx` | magic in a battle: glowing arrows, a staff's twirl and burst, a bolt from the sky, a thrown fireball, a burning patch, the effect's light on the men and the ground | **usable** (the user, 2026-12-08, as above); its last review, 2026-12-01, as above | `MAGIC_VFX/skilltest-magic-vfx-theater` |
| `drumming` | war drums: a drummer close, a drum corps before a host, a signal by drum, a tempo doubled on an order, drums that tire over three beatings, a commander who uncovers a great drum and beats it himself, the drums' answer | **closed by the user** (2026-12-09: "DRUMMING skill looks good"); one builder round, no critic, no page checks run yet | `DRUMMING/skilltest-drumming-theater` |
| `block-studio-logo` | the Blocky Studio Logo intro/bumper animation (`film/guides/blocky_studio_logo.gif`) | **ready for review** (2026-11-29) | `BLOCK_STUDIO_LOGO/skilltest-block-studio-logo-theater` |
| `fight-scenes` | super-powered fighters, blasts and auras (the older part of its guide) only | **stopped by the user** (2026-11-27); its test is not a model | `FIGHT_SCENES/skilltest-fight-scenes-theater` |

Every usable skill is described below: what to read first, what to build with, what checks it, and where its test is.

#### `archery` (`film/guides/ARCHERY.md`)

- **Read first**: "Known limits". The first: a shot with a dozen full figures plays at 11-15 frames a second in
  Theater Mode (a cast-kit figure is about 190 draws), so play every shot for its frame rate.
- **Build with** `src/cinema/cineArchery.js`. An archer is made, not posed: `createArcher` puts the bow in a fist that
  turns with it, the string through the drawing fingers and the arrow on the string until the frame it leaves. A shot
  is beats timed backwards from its cue (`archer.shots`), so no arrow leaves before the line that sets it up. Every
  shot's `stick` names the solid the arrow ends in (`box`, or `bodyBox(fig, part)`), and the struck body answers on the
  hit frame (`stagger`). A rank seen before its order: `rankOrder(n, { order, since })`. A heavy target that takes many
  arrows and goes down: `woundedAdvance`, `fallForward`. The slow-motion archer's shot is `archerShot` (`camera-shots`).
- **Check**: `node film/scripts/check-film-archery.mjs <page>` must say `clean` before a render. It reads joints, props
  and arrow points, not the picture, so every frame of every draw, release and arrival is looked at.
- **Test**: `skilltest-archery.html` (`archeryFilm.js`, `archeryMoves.js`, `archeryStory.js`) and
  `film/guides/tests/ARCHERY/study.mjs`. The piglin bundle and video in the same folder are an older test, superseded.

#### `horse-riding` (`film/guides/HORSE_RIDING.md`)

- **Read first**: "Known limits": on a big horse the rider sits on it, not round it; a blow from the saddle is a held
  blade, not yet a swing; ten riders play at 18-24 frames a second.
- **Build with** `src/cinema/cineRide.js`, on the game's own horse (`src/horseModel.js`). `createRideHorse` makes a
  horse with no white stripe on its head, at any size from 0.8 to 1.95 of the game's (1.68 by default; each army may
  have its own). Its gait comes from its route's speed: a walk, a trot, a canter or a gallop with a real horse's
  footfalls, never the two legs of a pair together (a hop). A rider sits the saddle with his fists on the reins, gets
  on and off from the near side (`getOn`, `getOff`), and comes off as a body that falls and lies still while the horse
  runs on (`unseat`).
- **Check**: `node film/scripts/check-film-horses.mjs <page>` must say `clean` before a render. It reads hooves, seats,
  reins and falls, not the picture, so the horses are looked at in stills too.
- **Test**: `skilltest-horse-riding.html` (`horseRidingFilm.js`, `horseRidingMoves.js`, `horseRidingStory.js`) and
  `film/guides/tests/HORSE_RIDING/study.mjs`. `skilltest-horse-archery-theater` in the same folder is an older test,
  superseded.

#### `cinematic-look` (`film/guides/CINEMATIC_LOOK.md`)

- **Read first**: "Known limits", which says which looks to use today: the rim reads as a drawn line on dark hair, dark
  skins are under-exposed, and `pinkDusk` is not ready for close shots.
- **Build with** `src/cinema/cineLook.js`. **The default look is `natural`**: `createLookRig(stage, { default:
  'natural' })` keeps the light the film's own `light()` sets (sun, sky, haze, lamps) and adds only the lens, a weak
  fill, soft shadows and bloom on what gives light. It draws no band on a figure's outline unless a shot asks for one
  (`edge: true`, with a source behind the figure). A scene with no light of its own declares it: `look: { name:
  'natural', subject, time: 'day' | 'overcast' | 'dusk' | 'night' | 'interior', sources: [...] }`. A named look
  (`goldenHour`, `pinkDusk`, `duskSmoke`, `backlitFire`, `blueNight`, `overcastBattle`, `neutral`) is used only when
  the scene really has that light, and then the shot declares the source behind its figures. Every close shot says
  `side: 'face'`.
- **Check**: `node film/scripts/check-film-look.mjs <page>` (and `--theater` for a bundle's picture) is run and its
  findings reported; it is not a gate before a render. `measure-look.mjs` measures any picture against the same limits.
  A paused Theater frame is judged once its badge says `still · 16 renders`.
- **Test**: `skilltest-cinematic-look.html` (`cinematicLookFilm.js`, `cinematicLookStory.js`);
  `reference-rects.json` holds the reference's measured areas.

#### `facial-acting` (`film/guides/FACIAL_ACTING.md`)

- **Read first**: "Known limits": faces come out bright and flat under the looks, teeth flash inside a spoken line, and
  light irises wash out.
- **Build with** `src/cinema/cineFaceAct.js`: a clean pixel skin (`faceSkin`) with pieces on it that read at film
  distance (`installActingFace`: eyes with whites, irises and lids, brows, a mouth); `auditFaceDesign` says whether a
  face can act. Faces are written from the story in one `faceScript`, with an emotion and a listener's reaction for
  every line, and change inside a shot in 4-8 frames with the head moving in the same frames. Each staging of a film is
  its own director, chosen by the shot's `scene`, never by the clock. Look at a new face from the film's angles before
  filming it: `film/scripts/face-sheet.mjs`.
- **Every face its own** (round 04, the user's note of 2026-12-04: section 2b of the guide): a face is made from the
  character's setup with `faceFor({ role, age, sex, temperament, life, origin }, { seed, apart })` and finished by
  hand; it varies in proportions, a painted nose, jaw and cheekbones, marks, hair and a resting bearing before colour.
  `auditCastVariety(cast)` (no browser) names every pair of a cast that differs in fewer than 4 features of shape:
  put it in the cast's unit test.
- **Check**: `node film/scripts/check-film-faces.mjs <page>` must say `clean` before a render of a film with a
  `faceScript`.
- **Test**: `skilltest-facial-acting.html` (`facialActingFilm.js`, `facialActingCast.js`, `facialActingStory.js`).

#### `character-surface` (`film/guides/CHARACTER_SURFACE.md`)

- **Read first**: "Known limits": steel turns warm under a golden key; armour is boxes in rows, not designed relief; a
  cast-kit figure keeps the kit's shapes.
- **Build with** `src/cinema/cineFigureSurface.js`: clean flat pixels of one size, 8 across a head (`mosaic`); armour,
  helmets and cuffs as bevelled pieces standing off the body (`plate`, `helmet`); one call cleans a cast-kit figure a
  series already has (`surfaceFigure(fig, { skin })`); an army in the same finish (`createSurfacedArmy`).
- **Check**: `node film/scripts/check-film-surface.mjs <page>` is run and its findings reported; it is not a gate.
- **Test**: `skilltest-character-surface.html` (`characterSurfaceFilm.js`, `characterSurfaceCast.js`,
  `characterSurfaceStory.js`); `reference-rects.json` holds the reference's measured areas.

#### `camera-shots` (`film/guides/CAMERA_SHOTS.md`)

- **Read first**: "Known limits"; section 17 before an archer's shot or anything in slow motion; the note of
  2026-11-27 before a close sword fight.
- **Build with** `src/cinema/cineShots.js` and `src/cinema/cineCamera.js`. A lens found for a figure's size with its
  weapon and head inside the picture (`frameFor`); a move on every hold; a whip-pan cut that lands on a face
  (`whipIn`, its shot carrying `smear: smearOf(cam)`). In a battle: shots of 1.5-2.5 s cut on action, a hit-stop of
  2-4 frames that catches up, a directional shake and a punch-in on the blows the shot sees (`hitStop`, `impactCam`).
  Slow motion is `slowMo` / `timeRamp`, never `hitStop`; the archer's shot is one call, `archerShot`
  (`src/cinema/cineArcherShot.js`). A close sword fight is cut differently: 0.3-0.8 s a shot (`FIGHT_PACE`), no
  hit-stop on a blow met by a blade, a board or the air (`fightTier`), the deciding blow in slow motion
  (`finisherSlowMo`), exchanges with both figures sharp (`twoSharp`), a 6-frame whip between fights (`fightWhip`, with
  `smear: whipSmear(cam)`).
- **Cutaways to places and people the clip does not have** (2026-12-15): the pocket kit, `src/cinema/cinePocket.js`
  (a pocket 1.5 km from every place, its 9-frame flash windows, its people shown only in its windows, its own light and
  the game sky's sun on its frames, a test scene's marks and lens copied in, a host's ground that fits the set; tests
  `tests/cinePocket.test.js`) and `src/cinema/cineRealmHost.js` (a ruler before his host: the CROWD test's scene A and
  its lenses). A test scene is never skipped as too dear because the clip's world lacks its place or its cast
  (`guides/SKILL_CALLS.md` rule 0c). A movie names its places in its own index (episode 2:
  `src/cinema/broken-blocks/episode-2/places.js`).
- **Check**: `node film/scripts/check-film-camera.mjs <page>` must say `clean` for every battle, and
  `check-film-crowdcam.mjs <page>` for the whole film, before a render.
- **Test**: `skilltest-camera-shots.html` (`cameraShotsFilm.js`, `cameraShotsFight.js`, `cameraShotsStory.js`).
  `siege-before.mp4` and `siege-after-theater` in the same folder are a siege before and after the skill.
  Since 2026-11-30 its last act (`cameraShotsAttack.js`, 42.3-52.3 s; `tests/cameraShotsAttack.test.js`) is section 21's
  "an attack among many": a bolt and a fireball among twelve people, at most five in focus, the lens showing the effect.
- **Second test, a large group** (2026-11-30; the user: "looks reasonable"; no critic, no checks run): `skilltest-crowd-shots.html` (`crowdShotsFilm.js`,
  `crowdShotsStory.js`, on `src/cinema/cineCrowdShots.js`): four cases of section 20b, each the big view, the switch and
  the few: a host standing in its layout (a hard cut to one face), two hosts rushing (a cut to the grass, a runner who
  crosses the lens), horse after a rout (a whip that lands on a face), a column on the march (a crane down with no cut).

#### `body-acting` (`film/guides/BODY_ACTING.md`)

- **Read first**: "Known limits" (three sections; rounds 06 and 07 have not been read by a critic). The user's notes:
  arms are folded or straight, never one bent angle; what a fist holds belongs to the forearm; anything that swings
  meets with the middle of what is swung, edge-first, and goes on through.
- **Build with** `src/cinema/cineActing.js`. Every action is `act()`: an anticipation of about 9 frames, a strike of
  3-5, a hold that goes on living and a settle. Poses from `POSES`; an arm from the shoulder with `reach()`, `pointArm`,
  `thrustArm` or `carryArm`, never an elbow angle typed by hand. A swing is `swing(fig, { plane })` (the trunk turns,
  the step lands on the contact frame); a run of blows is `chain` with `tempo: 'exchange'`; a struck body waits for the
  blow (`answer: true`); `dodge()`, `kick()`; a blade puts a body down where it stands (`collapse()`), and only a hero
  fights on (`wounded()`). Landings, line-ups and runs: `landing`, `leap`, `lineup`, `runStyle`, `groupRun`; capes:
  `follow`; a sword under its guard: `gripAtGuard`, `wristFists`.
- **Check**: `node film/scripts/check-film-acting.mjs <page>` is run and its findings reported (`bent-reach`,
  `locked-elbow`, `loose-blade`, `off-plane` and others); `clean` does not mean the action is in the picture.
  `node film/scripts/acting-strip.mjs film/guides/tests/BODY_ACTING/study.mjs` draws every frame without a browser.
- **Arm gestures** (round 09, the user, 2026-12-08: "current arm movement in the movie are often weird and stiff ...
  Make sure the arm movements used proper rig and the movements are natural"; the user watched it once: "mostly good.
  Small issues: some arms are too detached from the body", fixed the same day; not yet read by a critic): every arm move that is not a weapon's (a wave, a point, a reach, a thing picked up, handed over, drunk from,
  thrown or caught, a punch, a hand on a shoulder, a prayer, hands over the head, a hand over the eyes, a fist raised)
  is a recipe of `src/cinema/cineGesture.js`, played on the body's pose: `const P = G.perform(fig)`,
  `P.add(seconds, G.handOn(fig, { of: other }))`, and each frame `director.act(fig, r, t, P.pose(t, r, r.q))`. The hand's
  path is written and the rig's arm IK finds the arm; never shoulder and elbow angles typed per pose for a hand that
  touches or aims at something. A raised arm stays on its shoulder: `shoulderCaps(fig)` (`ironFigure.js`; `perform`
  calls it; before `compactCast`) carries the arm's root into the trunk, and `G.shoulderGap(fig)` reads the air between
  them. The guide's "Arm gestures" has the fourteen rules and each recipe's frames; "Known
  limits: round 09" first (a hand is a block; the legs, and the thing in the hand, are the film's to move).
  Check: `node film/guides/tests/BODY_ACTING/study-arms.mjs`, and `window.pilot.checkArms()` on the page.
- **Test**: `skilltest-body-acting.html` (`bodyActingFilm.js`, `bodyActingBasics.js`, `bodyActingMoves.js`,
  `bodyActingStory.js`) and `film/guides/tests/BODY_ACTING/study.mjs`; arm gestures: `skilltest-arm-acting.html`
  (`armActingFilm.js`, `armActingMoves.js`, `armActingStory.js`) and `film/guides/tests/BODY_ACTING/study-arms.mjs`;
  its 30 fps frames: `film/references/skill-tests/ARM_ACTING/NOTES.md`.

#### `sword-fight` (`film/guides/SWORD_FIGHT.md`)

- **Read first**: the user's review of 2026-11-27 and "Known limits after round 03" at the top of the guide, and
  general guideline 12 (two armies meeting). The rules: a sword fight is swings, not thrusts (at most one blade blow in seven a
  thrust, never at a board); a cut meets with the middle of its blade, edge-first, and goes on through; a blade in a
  regular soldier's body puts him down where he stands and he does not fight again; only a heavy blow on a board, a
  kick, a bash or a shove throws a man; only a figure the story has set up as a hero (`hero: true`) fights on wounded.
- **Build with** `src/cinema/cineSwordFight.js`. Each fighter gets a kit (`swordKit`) with cuts by direction
  (`kit.cuts.overhead`, `diagonal`, `level`, `backhand`, `low`, `rising`). Nobody types a mark: `standCut(attacker,
  cut, target, { on: 'body' | 'board' | 'blade', parry })` stands the pair for each blow (`standFor` for a thrust or a
  bash), and `whatBlowDoes` says what the blow does (`goDown`, `throwDown`). Dodges come from `cineActing.dodge`. The
  kit's older blows (`kit.deprecated`) and `src/cinema/cineMelee.js` are the picture the user rejected.
- **Check**: after every change to a blow, a pose or a lens, run `auditBlows({ swords: true })` (the film's
  `window.pilot.checkBlows()`) and `node film/guides/tests/SWORD_FIGHT/study.mjs` (no browser) and report their
  findings. They measure boxes and a blade's line, not the picture, so every frame of every blow is looked at.
- **Test**: `skilltest-sword-fight.html` (`swordFightFilm.js`, `swordFightMoves.js`, `swordFightStory.js`) and
  `film/guides/tests/SWORD_FIGHT/study.mjs`. The references it is held to:
  `outputs/references/herobrine-revenge/frames30/` (1:55-2:20, a group fight) and
  `outputs/references/herobrine-vs-steve/frames30/` (1:00-1:15, a duel).
- **Test at the references' pace** (2026-12-19; round 2 the same day, after the user's note "not enough body movement";
  round 3 after the notes on jumps, the ground roll and knock-back):
  `skilltest-sword-duel.html` (`swordDuelFilm.js`, `swordDuelMoves.js`, `swordDuelStory.js`), bundle
  `SWORD_FIGHT/skilltest-sword-duel-theater`: one duel of two heroes, 41 blows a fifth of a second apart, ten moves
  that turn a body over (a back somersault over a sweep, a thrown flight turned into one, a roll backwards from a kick,
  a pass flat in the air over a cut as the attacker follows through into a duck, a dive away from a spinning slash and a roll
  over a shoulder, a somersault over a cut and over a head, a dive and a shoulder roll, three-point landings), 46
  shots, slow motion in six places, drawn at 60 frames a second. Two rules it is held to since round 3: **a jump
  answers a swing at the jumper** (the cut starts before the take-off and is in the picture; `duel/study.mjs` prints
  each jump with the cut it answers), and **a heavy blow sends a body back, never forward** (the deciding cut on a
  hero's breastplate throws him 1.5 of his height through the air and 2.3 at rest, the one blade in the film that
  throws anybody: the user's direction, from herobrine-vs-steve 1:09-1:11). Its study of the two reference fights,
  plan and take-over record are in `film/guides/tests/SWORD_FIGHT/duel/` (`REFERENCE_STUDY.md`, `PLAN.md`,
  `BUILD.md`); `duel/study.mjs` is its no-browser check.
- **Bodies that turn over**: `src/cinema/cineAcrobatics.js` (`flip`, `barrel`, `roll`, `backbend`, `tumble`; each move
  a function of time; unit test `tests/cineAcrobatics.test.js`). The duel test above is where each is used and filmed;
  its moves file's `acro()` shows how one is put between two stance poses.

#### `army-rush-battle` (`film/guides/ARMY_RUSH_BATTLE.md`)

- **Read first**: "Known limits" at the top of the guide (round 05's, then the older rounds'), its two user's rules
  (use the skills and invent as little as you can; each closed skill as its own test uses it, and as well), and
  general guideline 12 (one wide of the armies, then single fights). The rules: both hosts run at 5.6-6 m/s once they
  are joined and the horses gallop; a blade or an arrow in a man puts him down for good, where he stands; only a heavy
  blow on a board, a kick or a horse throws a man; nobody fights pressed front to front; at most five in focus
  (`CAMERA_SHOTS.md` section 21); the dead stay on the field.
- **Build with** `src/cinema/cineArmyBattle.js`: the battle as data, played forward once (`makeUnit`,
  `createBattle`: routes, volleys, strikes, rout, scripted fights), drawn by copies of polished cast figures and the
  game's horse; its lenses travel with the battle's own fronts. A battle's plan comes from a tactical pattern and is
  checked from above first (section "A battle's plan from a tactical pattern"). Every close fight, rider, archer, face
  and light is the skill that owns it, as the guide's table at its top says.
- **Check**: `AB.auditArmy` (the page's `window.pilot.checkArmy()`: `risen`, `fights-on`, `blade-throw`, `same-pose`,
  `in-step`, `gap`, `slide`, `overlap`, `arrow-air`, `waiting`), `pilot.checkBlows()`, and without a browser
  `node film/guides/tests/ARMY_RUSH_BATTLE/study.mjs`; then the film checks of general guideline 5, as detached jobs.
- **Test**: `skilltest-army-rush-battle.html` (`armyRushBattleFilm.js` and its `armyRushBattle*.js` parts), the
  Hammer and Anvil on the snow at Yan. Its 30 fps samples: `outputs/references/skill-tests/ARMY_RUSH_BATTLE/`, notes
  in `film/references/skill-tests/ARMY_RUSH_BATTLE/NOTES.md`. The reference it is held to:
  `outputs/references/fight-reference/frames30/` (9:30-11:00).

#### `magic-vfx` (`film/guides/MAGIC_VFX.md`)

- **Read first**: "Known limits" at the top of the guide (round 09's, then the older rounds'), "The user's words",
  and section 8b (at most five in focus in a battle of hundreds). The rules: magic is used where the story has magic,
  never in place of a thing the game or another skill already makes; every effect's light falls on the caster, the men
  and the ground near it, and is declared to the shot's look as a source; a glowing arrow ends IN what it hits; a blast
  throws the men inside its reach and nobody beyond it; what an effect leaves (clods, a scorched scar, a burning patch)
  stays.
- **Build with** `src/cinema/cineMagicFx.js` (glowing arrows, the staff's twirl and burst, the bolt, the fireball, the
  burn, their pooled lights), with a battle's armies from `army-rush-battle` and every archer, blade, rider, face and
  light from the skill that owns it (the guide's table at its top).
- **Check**: `auditMagicFx` and `node film/scripts/check-film-magic.mjs <page>.html --pixels --mutants` (`no-source`,
  `edge-without-source`, `arrow-not-in`, `blast-throws-nobody` and the rest, each found on its mutant), as a detached
  job; then the film checks of general guideline 5.
- **Test**: `skilltest-magic-vfx.html` (`magicVfxFilm.js` and its `magicVfx*.js` parts), the battle of Reedford fought
  as the Fire-and-Shock Penetration. Its 30 fps samples: `outputs/references/skill-tests/MAGIC_VFX/`, notes in
  `film/references/skill-tests/MAGIC_VFX/NOTES.md`. The reference it is held to:
  `outputs/references/pillager-invasion/frames30/`.

#### `drumming` (`film/guides/DRUMMING.md`)

- **Read first**: "Known limits" at the top of the guide. The first ones: there is no reference footage of drummers
  (the stroke's numbers are the guide's own, each with its source); a drum's skin must be at its drummer's hips, so
  the drummers stand at drums on stands (a drum carried on a strap, or struck on a standing skin, is not built); the
  cloth over a drum is a stiff top with a hinged skirt, not cloth. The drum, the sticks, the mallet and the cloth are
  hand-made (the game has none): one row each in the film's `INVENTIONS.md`.
- **Build with** `src/cinema/cineDrum.js`. **One list of strikes keys the arm and places the sound**: `drumBeats`
  writes a beat (a tempo change is two sections, the second starting on a strike), `humanize` makes each drummer's own
  list (never one list for two drummers; `tired` makes it late, weak and ragged), `drummer(fig, { drum, strikes, seed,
  tired })` plays it (the sticks in his fists, his own stance, a rebound, a slow lift, a whip down, the body's bob) and
  `playDrums(E, strikes)` sounds it. A drum sound is never placed by a typed time. A great drum: one mallet, `lift:
  1.5`; a covered one: `makeDrumCover`, `coverPull`, `pullCover`. Faces: `drumFace`. Shots: from the front, a close
  one across the skin, cuts on a strike, at most five in focus with the drum's skin among them.
- **Check**: `node scripts/test.mjs --files src/cinema/cineDrum.js,tests/cineDrum.test.js`; the film hands its
  drummers to `window.pilot.checkDrums` (`auditDrumming`) and `node film/scripts/check-film-drums.mjs <page>` must say
  `clean` before a render (it is written and has not yet been run on the skill's own test). Look at a still of every
  drummer at a strike and between strikes, each hand, and listen with the sound.
- **Test**: `skilltest-drumming.html` (`drummingFilm.js`, `drummingMoves.js`, `drummingStory.js`, `drummingCast.js`)
  and `film/guides/tests/DRUMMING/study.mjs`: *The Drums*, 44.4 s, four acts and a before/after. Its 30 fps samples:
  `outputs/references/skill-tests/DRUMMING/`, notes in `film/references/skill-tests/DRUMMING/NOTES.md` (16 scenes to
  copy, `S1`-`S16`, and one "before" never to copy).

#### `fight-scenes` (`film/guides/FIGHT_SCENES.md`)

- **Stopped by the user, 2026-11-27**: "fight-scenes currently is almost the same as sword-fight. There is no point to
  work on that". Its test (`skilltest-fight-scenes.html`) is not a model. For anything with blades and shields, use
  `sword-fight`.
- What is still used: the guide's older part (super-powered fighters, blasts and auras), and
  `src/cinema/cineMelee.js` (many pairs on one ground), kept for the army skills, whose defaults for a struck man must
  be changed first.

### Skills you cannot use in a movie

Their skill files and guides stay, for when their tests are built. Until then a film does not load them or follow
their guides.

| Skill | Guide | Why not | What still holds for every film |
| --- | --- | --- | --- |
| `story-consistency` | `STORY_CONSISTENCY.md` | no test; on hold | general guideline 3; `check-film-story --still` must say `clean` before a render |
| `sound-effects` | `SOUND_EFFECTS.md` | no test; on hold | `check-film-sound`: no video-game sounds |

**Removed** (the user, 2026-11-27: "git rm war-animation and character. They are not needed now"): the
`character` and `war-animation` skills, their guides, and `character`'s test film. What `character` held for every
film stays: general guidelines 2 (routes) and 6 (held things the right way round), and `check-film-motion`,
`check-film-bodies`, `check-film-outfits` and `check-film-grips --only=facing` must say `clean` before a render. And
**every character, every soldier of an army included, is a rigged figure whose elbows and knees bend, with a painted
face that acts and clothing and armour in detail**: an army is a polished cast soldier copied (`createModelArmy` in
`src/cinema/cineArmy.js`), never instanced boxes, and what a hand holds is gripped right and stays out of the body
(`carryHeld` in `src/cinema/ironFigure.js`; `guides/CHARACTER_DESIGN.md`).

### How to use a skill

1. **Check that it is in "Skills you can use in a movie".**
2. **Load it.** In Claude Code, type its name as a command (`/archery`, `/horse-riding`), or ask for that kind of
   scene and Claude Code loads the skill whose description matches. Outside Claude Code, read its skill file and guide.
3. **Read "Known limits" at the top of the guide.** They say what the skill still gets wrong.
4. **Watch its test.** Double-click `watch-theater.cmd` in the test's bundle and pause on frames. The test's code in
   `src/cinema/skillTests/` is the worked example to copy from. **Every test's scenes on one page:
   `film/guides/SCENE_MENU.md`**, grouped by what a story needs (a fight, archers, riders, a host, drums, a death, an
   order, a dialogue, a court, a reaction, a meal, travel, magic, light), each scene with its contact sheet
   (`film/references/skill-tests/menu/<TEST>.jpg`) and the lines to copy; a clip's plan starts with its menu pass
   (`film/guides/SKILL_CALLS.md` rule 0).
5. **Build with the module's calls**, never with poses, marks or angles typed by hand.
6. **Run the skill's check and the general checks** (general guideline 5), each page-loading job through
   `node film/scripts/heavy.mjs` (one at a time on the machine), and look at the frames yourself: the checks read
   numbers, not the picture.
7. **Make and review the film as Theater clips** of 30-60 s in story order, each building only its own scene
   ("Making a movie clip by clip" above), rebuilt in place after every change.

### Reviewing and improving a movie: builder and critic

`BUILDER_CRITIC.md` is the process for a movie, clip by clip. A critic reviews each group of clips and a builder fixes
them, above all by using the skills wherever one covers what is on screen. It lists what the critic looks for (a skill
not used, something through a body, too dark, a weird posture, unnatural movement, a held thing wrong, a face hidden,
the words not on screen) and how rebuilds and checks are kept fast (`--nodraw`, and only the checks a change can reach:
"Running the checks fast", below).

### Making or improving a skill

`guides/SKILL_BUILDER_CRITIC.md` is the process: a builder writes the guide, the tools and the test in
`guides/tests/<NAME>/`; one AI critic round at most; then the user watches the test and their notes decide.
`guides/SKILL_ROADMAP.md` lists every skill's state, its reference shots and the order of the work. A test is rebuilt
in place, never in a new folder. When a skill gains or loses its test, update the two tables above.

### Guides with no skill

| Guide | What it covers |
| --- | --- |
| `CREATE_ANNOTATED_STORY.md` | how a plain `STORY.md` becomes an `ANNOTATED_STORY.md`, the shot-by-shot plan a builder follows without guessing: the sections, what each shot block holds (the model scene and its code, the camera, who is in focus doing what with what face, the arrows, "done when"), how to route every beat to a closed skill, numbers by probe and by picture, and the mistakes of the first two plans (2026-12-01) |
| `CHARACTER_DESIGN.md` | how a film's figures are designed: hair like Steve's, how a hand carries what it holds (the arm's carry, `carryClashes`), what the shoulders wear under a turning head (`neckClashes`), rulers who look like rulers; general guidelines 8-11 |
| `RIG_ANIMATION.md` | how to use the figure rig (`ironFigure.js`, `cineRig.js`): wrist joints, clavicle shrug, 2-bone arm IK, eye-target gaze, BVH motion retargeting (`cineBvh.js`), and animated glTF 2.0 prop coupling (`cineGltfProp.js`) |
| `SCENE_CONSISTENCY.md` | the picture shows the scene's own place: one world many places (a scene's own ground with `remesh`), the season and the land (no green or water in winter), nothing blocking the view; `check-film-scenery.mjs` |
| `CINEMA_RENDERING.md` | the cinematic renderer: soft shadows, depth of field, motion blur, AO, bloom, shafts |
| `THEATER_MODE.md` | real-time interactive WebGL Theater Mode (`?theater`), standalone bundling (`build-theater.mjs`), a film as clips (`build-theater-clips.mjs`), quality presets, audio sync, and Pause-to-Orbit 3D Director Cam |
| `PARTIAL_RERENDER.md` | how `--redo` re-renders only the part of a film that changed |

## General guidelines for making a film

These hold for every Blockyland film, whatever skills it uses. The detailed rules for each kind of scene are in the
skills above. The general rules are in `src/cinema/CINEMA_GUIDELINES.md`, and Agent Arena films follow
`src/cinema/ARENA_FILM_GUIDELINES.md`.

### 1. Use the game's own assets and logic before building anything

(The first rule at the top of this file makes this hard: anything made by hand has a row in the movie's
`INVENTIONS.md` that says why the game and the skills do not have it.)

The films are set in the game, and the game already solves most of what a film needs. Something a film builds from
scratch looks wrong next to the real thing, and it has none of the game's checks. Before building a model, a movement
or an effect, look for it in the game (`docs/REPO_MAP.md`, "Where things live").

What each film needs is already solved by:

| A film needs | The game already has | Not this |
| --- | --- | --- |
| a horse, a wolf, a skeleton, any animal or monster | the mob models in `src/mobs.js`; the horse in `src/horseModel.js` (`createHorseModel`, 7 coats, saddle, armour), ridden in films with `src/cinema/cineRide.js` (`horse-riding`). Browse them on `mob-debug.html` | a quadruped from boxes and stick legs. Episode 2's `beast({ kind: 'horse' })` hopped like a frog |
| people | the player model and skins (`src/skinManager.js`), or the film rigs built on them (`src/cinema/ironFigure.js`, `cineRig.js`) | new body proportions for each film |
| blocks, buildings, terrain | the block registry and its textures (`src/blocks.js`, `src/textures.js`), structures (`src/worldgen/`), schematics (`src/buildingLibrary.js`) | coloured boxes standing in for blocks |
| items and weapons: swords, bows, crossbows, tools | the item models and textures (`src/itemVisuals.js`), the bow's draw (`src/bow.js`) | a hand-drawn prop that doesn't match the item the words name |
| arrows | `createArrowModel` and the flight in `src/arrows.js` (gravity, sticking where it lands) | an arrow slid between two points |
| a route from A to B | the mobs' A* pathfinder, `findPath` in `src/mobPathfinder.js`. It needs only `world.getVoxel`, `isBlockSolid` and a body size, and it steps around blocks, climbs one block and avoids hazards. Pass its waypoints to the gaits in `src/cinema/cineGait.js` | waypoints typed by hand in a straight line through a barrel |
| staying out of blocks | the collision logic: `canOccupy`/`hasFloor`/`surfaceY` in `src/mobPathfinder.js`, `isBlockSolid`/`checkCollision` in `src/player.js`, `mobBounds` in `src/mobPlayerCollision.js` | a body that is only checked after the render |
| standing on the ground | `surfaceY` and the world's own voxels | a floor height typed by hand |
| knockback, falls, landing | `knockbackVector` and the ground movement in `src/mobMotion.js` | a body that floats or sinks into the floor |
| water, lava, weather, particles | `src/waterSimulation.js`, `src/lavaSimulation.js`, `src/weather.js`, `src/combatParticles.js` (and `src/cinema/cineWater.js` for film water) | flat blue planes or debris chips |
| fireballs, explosions, magic fire | `src/cinema/cineFireball.js` (`createFireMagic`: a white-hot core in a flame glow with a trail cooling into smoke and its own moving light; a blast with a flash, a billowing fireball into a dark smoke column, sparks, clods that land and stay, a dust ring and a burst of light; lightning strikes the same, blue-white) | a coloured ball and a growing sphere ("the fireball blasting effect is really fake") |
| a sky, the sun, clouds | the game's sky shader, `Sky` in `src/sky.js`: one draw of an atmospheric gradient, the sun and moon discs and two procedural cloud layers, with day, twilight, sunset, rain and night (`uEnhanced`), drawn under the game's renderer (`src/lightweightShader.js`) | box clouds and a gradient sphere of the film's own (`addSkyAndHorizon`'s sky and clouds in `src/cinema/claudeStage.js` are the old way) |
| what is too far to build | the game's fog (`overworldFogRange` in `src/atmosphere.js`): real land out to the fog, and the fog covering the rest, as in the game | grey or white stepped boxes, flat silhouettes or painted ranges standing for far hills (`addSkyAndHorizon`'s ranges, `ringHills`) |
| the land round a place | the game's terrain: its world generator and biomes (`src/terrainService.js`, `src/terrainWorker.js`, `src/biomes.js`), its trees, grass, flowers, rivers and its animals (`src/mobs.js`) | a flat green plane and plain stepped hills |
| bows that shoot | `src/cinema/cineArchery.js` (`archery`: an archer built to draw, shots timed from their cue, arrows in what they hit); the older `src/cinema/cineBow.js` (a drawn string, arms solved to the target on foot or in the saddle) | a bow held like a stick, an arrow thrown |

When the game's version doesn't fit a shot, extend it there, or wrap it in `src/cinema/`, rather than writing a second
version. A film may *add* to the game (a face that acts, a bendy elbow, a camera), but a thing the game already has
should be that thing on screen.

One exception is sound. The game's sounds are synthesised (`src/audio.js`), and films never use them: the user rejects
"video game" sound (`check-film-sound`).

### 2. Movement comes from routes, never from straight lines

- **Every move over the ground is walked, never slid.** The user, 2026-12-08, on clip 14, where Maren and Ilian drew
  back 0.8 m standing still: "Queen Maron and her son are sliding when the move without foot walk. I asked you to limit
  unnecessary arm movement, but you must make proper foot movement when people move."
  - Fewer arm moves (guideline 17) never means fewer steps.
  - A step back, a step aside or a turn on the spot is walked too: one to three short steps, each foot planted while it
    bears weight. A long dress walks with `robeWalk`.
  - `check-film-motion` (on the bundle, `--from= --to=`) must find nobody sliding wherever anyone moves.
- Plan every route through the set with the pathfinder, and let the route drive the body (`cineGait.js`): facing, gait,
  steps. Never move x/z with `lerp` under a standing pose, or set `yaw`/`phase`/`stride` by hand for a moving body.
- Map the blocks around a scene (`film-set-map.mjs`, `ground-map.mjs`) and keep bodies clear of solid props.
- Nothing goes through anything solid unless the story breaks it on screen, and then it stays broken until it is
  repaired on screen. `check-film-solids --from=<s> --to=<s>` must say `clean` for the scene and its neighbours.
- **Leave a safe distance on every planned path.** The user, 2026-12-04, on clip 6 of *Ashes of the Oath*, where Selene's
  procession walked through a courtier: "Selene ran through a person ... you should leave safe distance for objects on
  people's planned path to avoid such run through issue."
  - Before anyone walks, runs, rides or is carried, plan the route with room round everything on it: other people
    (standing, kneeling, bowing, every crowd copy), props, furniture and the set.
  - Keep at least 0.5 m between the edges of two bodies along the whole route and at its end mark, 1 m round a runner,
    a rider or a procession, and the full width of a train, a cape or a robe.
  - The route's width is the widest thing on it: a procession is as wide as its widest rank.
  - Move whoever stands in the way before the shot, or route round them. Never let the camera hide a pass-through.
  - Each crowd copy counts as a person. A copy placed after the routes are planned is placed clear of them.
  - **Every reach toward another person, too.** The user, 2026-12-15, on clip 21 of *The Age of Broken Blocks* episode
    2, where Haldor handed Galen a pointer chest to chest and each one's arm went into the other's body: "Galen and
    Haldor's bodies are too close to each other and their arms got into the other person's body, violating the planning
    safe space room to avoid collision rule in the guideline".
    - For a hand-over, a point, a touch on the shoulder or a grab, measure each arm's reach from the rig first. Then set
      the two marks at the distance the reach needs: the thing passes fist to fist across the gap, and no arm, head,
      trunk, leg or weapon goes into the other body.
    - **A small overlap is acceptable** (the user, 2026-12-16: "small amount of body overlapping is acceptable. For
      example, there can be an overlap between the hands"). Hands may overlap each other, or rest a few centimetres into
      a sleeve, a wrist or a shoulder they hold. What is not acceptable is what the eye reads as one body inside another:
      an arm sunk into a chest, a head in a head, a blade through a head.
    - Move the marks and the lens, never the arm: do not bend or shorten an arm to fit two bodies that stand too close.
    - The scout reports a part of one person inside another (INTO; hands on hands and a hand's shallow hold are not
      counted) and a held thing that is not in its holder's fist (GRIP) at every delivery. Both must be empty before a
      hand-back.
  - `check-film-solids` tests people against people as well as against props and blocks. Run it over every stretch in
    which anyone moves.
- **Nobody vanishes or pops in: a man placed stays drawn, as in the game.** The user, 2026-12-14, on clips 13-15 of
  *The Age of Broken Blocks* episode 2: "Some soldiers just disappeared … didn't you just placed the soldier there like
  in the game, and why do you make it disappear instead of keeping it there?"; "there are way too many cavalry and
  soldier randomly appearing and disappearing issues here. You need to come up with a systematic solution for this issue".
  - Banned, five ways clips made men vanish (`outputs/broken-blocks/episode 2 - Honor the Emperor/build-critic/longspoon/VANISH.md`):
    1. thinning a crowd to keep few in focus (only the nearest N drawn);
    2. per-frame culls near the lens (more than a lens inside a body, 1 m) or near a horse;
    3. a kit hero's skip set that hides the crowd round him (skip only his own copy, and a rider within 1.6 m of his horse at that moment);
    4. a hero drawn only in his own shots;
    5. per-shot on/off tables that switch off an army, a leader or a set piece where the lens sees its place.
  - Focus is the lens's job (`fewSharp`, depth of field), never deleting men. Draws are cut only from what is never in
    the frame: frustum culling (a crowd's bounding sphere kept current, and `lensCull(scene, meshes)` from
    `src/cinema/cineCrowd.js`: an instanced mesh none of whose men is in that render's lens is not drawn), never a
    per-shot table.
  - A kit hero, once seen, stays drawn where he stands or fell, his weapon where it fell, in every later shot; his
    crowd copy is hidden only while the kit figure stands in for him.
  - Look at both sides of every cut on the same place, and through every crowd shot every 3-5 frames.
    `find-popins.mjs` (on the bundle, `--nodraw`) lists every vanish, pop-in and cut-vanish; it runs with the other
    checks before a render (section 5).
- **Lay the set out so the paths cannot collide.** The user, 2026-12-09, on clip 20 of *Ashes of the Oath*, where the
  herald's head went through a beam he walked under and the seated emperor's legs were inside his chair: "Since
  detecting such object collision is slow and costly, as a general rule ..., object layout should create safe distance
  when designing moving path to avoid such collision. The door should just be bigger and the beam shouldn't be there
  and then there won't be such collision issue".
  - Design the layout from the paths, before any pose. First draw every route and every place where someone stands,
    sits, kneels or lies. Then put the doors, beams, furniture and props where they leave the room above.
  - When a set piece crowds a path, change the set, not the body:
    - make the door bigger;
    - take the beam away or raise it;
    - move the table.
    Never bend a walk, duck a head or tuck a leg to squeeze past something the plan put there.
  - **Headroom:** at least 0.4 m over the tallest head and hat on a route, through every door, arch, beam and branch it
    passes under. A door is at least 0.6 m wider than the widest body or train that goes through it.
  - **Seats and beds:** fit each to the body that uses it. Measure the figure's sitting pose (hips, thighs, knees, feet)
    and build the seat round it, its height and depth to the figure's legs. A body is never posed into a seat that was
    built first.
  - **Every move made in a seat, too** (B-69). The user, 2026-12-09, on clip 4 of *Ashes of the Oath*, where the laughing
    emperor's crown went into the throne's back: "Be sure to apply the safety distance rule we previously discussed to
    leave sufficient space for object movements to avoid collision like that".
    - Before the seat is placed, list what the sitter does in it: a laugh thrown back, a slump, a lean to one side, a turn
      to look behind, a rise. Include the head, the crown or hat, the hair, the cape and anything held.
    - Measure how far each of them reaches, behind and above, in every frame he sits. For example, clip 4's laugh
      (the torso back 0.3 rad, the head 0.5 rad more) took the crown 0.75 m behind the old throne's back.
      `outputs/.../build-critic/clip04/crown/seat.mjs` is a probe of the kind: every vertex of the posed figure, each
      frame, the farthest point at each height.
    - Build the back, the arms and any canopy at least 0.1 m clear of all of it. When a high back would meet the head,
      make the back lower (at the shoulders), so the head and the crown go over it; do not tip the head less.
    - Lay it out the same way for a bed, a bench, a saddle with a high cantle, or a wall someone leans on.
  - A set piece that exists only to be squeezed past is a joke the story must ask for. Otherwise leave it out.
  - The check (`check-film-solids`) is the last net, slow and costly, not the method. A layout made this way gives it
    nothing to find.

### 3. The picture shows what the words say

- Every action in a line is acted out on screen while it is said.
- Every line that states an action (strike, chase, flee, shoot, ride) declares a claim that `check-film-story` can
  test. A line with no claim is not checked.
- The order of events follows the words: a setup line ends before its action, and an effect comes after its cause.
- **Never the word "kill"** (the user, 2026-12-14: "through out the episode and for future stories, don't use the
  word kill. Replace with defeat"). No line, subtitle, caption or title says "kill" in English or 杀 in Chinese; say
  "defeat" (击败 / 打败 / 打倒), and a charge is 冲锋 / 冲啊. Search a story before review: `grep -n -i -E "\bkill|杀"`.
- **A conversation is shown, not only heard** (the user, 2026-12-14, on episode 2's clip 11: "instead of just showing
  people carrying out conversation, you switch to scenes that shows what the conversation is about and trying to
  convey, this is very good"). A line that tells of a deed, a place, a plan, a promise or a past event cuts away to a
  short scene of it, made from a skill test's scene; a past event too short for a scene is a 9-frame flash. Talking
  heads only for a line about the speakers themselves (`guides/STORY_CONSISTENCY.md` rule 15).
- **Name who and where on first sight** (the same review: "You also showed the name and the role of important people
  or location when they first show up. this is very good and useful"). The first time an important person or place is
  on screen in an episode, a caption names it in both languages ("Lucian, Duke of Luvale / 鲁庄公", "Luvale · the
  Duke's palace / 鲁国 · 公宫") on its first clear shot, through the story's `labels` (`guides/STORY_CONSISTENCY.md`
  rule 16).
- The story and the film stay in sync: a change to what the film shows or says is made in `STORY.md` first ("From a
  plain story to code").

### 4. Copy reality, then check it

- For an action we haven't animated before, find a reference video first (`outputs/references/`) and study it frame
  by frame: timing, poses, speeds.
- Write what you learn into a guide, turn it into a skill, and give the skill a test (`guides/tests/<NAME>/`): only
  then may a movie use it.

### 5. Every check, over the whole film, before every render

- Run motion, solids, bodies, story (`--still`), shots and sound over the **whole film**, not only the scenes changed.
  While a scene is being built, only the checks a change can reach may run (`BUILDER_CRITIC.md` section 6); before a
  render, every check runs on the whole film. Run them the fast way: `--nodraw` on every check proven for it, several
  checks in one detached hold ("Running the checks fast", below).
- A failing check blocks the render, whoever wrote the scene. `scripts/render-film.mjs` enforces it: each check records
  its runs (`film/scripts/checkStamps.mjs`), and a render of a film with the checks stops unless motion, solids, bodies,
  shots and story `--still` have run clean on the current sources over everything it would draw.
- **Every check in one list** (`film/scripts/<name>.mjs <page>`, each page load through `film/scripts/heavy.mjs`). These
  must say `clean` before a render:
  - on the whole film: `check-film-motion` (nobody slides, crab-walks, teleports inside a shot or walks into someone),
    `check-film-solids` (nothing through anything solid), `check-film-bodies` (every actor and every figure of an
    instanced crowd in one piece, a head on its body and arms at the shoulders, and nothing held in a hand passing
    through its holder's body), `check-film-outfits` (no layer of clothing, armour or a prop flush with the one beneath
    it, which flickers as the body moves: `src/outfitLayers.js`), `check-film-grips --only=facing` (`clean: everything
    held is the right way round`; before a bundle too: guideline 6), `check-film-story --still` (the declared claims on
    screen, no line told over 3 s of still picture; its `--sheets` are read against the words), `check-film-shots`,
    `check-film-sound` (no video-game sounds), `check-film-crowdcam` (no camera inside an army, a rider or an actor,
    and no frame blocked by something within 2.2 m) and `find-popins` (on each clip's bundle with `--nodraw`: no man
    who vanishes or pops in inside a shot or across a cut; each event it lists is a fault or a true exit, said why);
  - `check-film-camera` for every battle, `check-film-archery` for a film with archers, `check-film-horses` for a film
    with horses, `check-film-drums` for a film with drums, and `check-film-faces` for a film with a `faceScript`
    (without one it cannot say `clean`);
  - an Agent Arena film: `node scripts/check-arena-film.mjs --movie=<film>` (`scripts/render-film.mjs` runs it for every
    film built on `src/cinema/arenaDuelFilm.js` and refuses one that fails; `src/cinema/ARENA_FILM_GUIDELINES.md`);
  - before a Theater bundle goes to review: `node film/scripts/heavy.mjs node film/scripts/check-theater-draws.mjs
    <page | bundle>` (no shot over 700 draw calls a frame, no figure over 60: `guides/THEATER_MODE.md`, "Keeping the
    frame rate").

  Run and their findings reported, not gates: `check-film-acting`, `check-film-look` (with `--theater` for a bundle's
  picture), `check-film-surface`, and for a sword fight the film's `pilot.checkBlows()` and
  `film/guides/tests/SWORD_FIGHT/study.mjs`. Every check reads numbers, not the picture: the frames of each key action
  are still drawn and looked at.
- When the user finds a problem a check missed, fix the scene and also add the missing test.

### 6. What a hand holds is held the right way round

Everything a character holds has a right way round, and a viewer sees at once when it is wrong (the user, 2026-11-27,
on a champion who carried his axe with its edge turned up and back at his own face: "why the axe is hold is the reverse
way? ... make sure that no such issue in any case"). For every held thing, in every shot, crowds included:

- **The right end is in the hand.** A weapon or a tool is held by its handle; the head, blade or point is the far end.
- **The working side faces the work.** An axe's edge, a single-edged blade, a hammer's face, a pick's point: carried,
  it faces forward and down, away from the holder; in a blow it leads the swing. It never faces back at the holder's
  own arm, body or face, and a blow is never struck with the back of the head or the flat.
- **The same for either hand.** A thing built for the right hand is mirrored for the left, not carried over as it is.
- **Things with a top stay upright**: a torch's flame, a banner, a cup, a lantern, a shield's device.
- **What is held is IN the fist** (the user, 2026-12-15, on banners standing in the air beside two envoys' fists: "there
  are multiple scenes where flags are floating instead of being held in hand. this kind of issue should never happen").
  Some part of a held thing goes through the hand's own box: hang it on the grip at its handle (the grip is inside the
  fist), never with an offset of its own along the grip: a carry turns it about its own origin, so a pole hung 0.5 m
  down the grip stands 0.5 m from the fist as soon as the forearm is level. Hold a thing as its cast page holds it, by
  the kit's own hold (`castHold`). A thing placed in the world and moved to the hand each frame (a film's deeds) says
  whose fist it is in while it is there, `prop.userData.heldBy = { fig, hand: 'L' | 'R' }` (null when it is put
  down), and is measured the same way; one that floats over the palm by the story (a spell's light) says so,
  `userData.floats = '<why>'`. The scout's GRIP and the grips check's `not-in-fist` (`check-film-grips.mjs
  --only=fist`) find the rest.
- **The item's picture does not decide it.** The weapon builder (`src/cinema/minecraftWeapons.js`) once mounted every
  item as if it were a sword, so an axe's edge fell wherever its picture had it (the game's axe pictures have the
  blade on the top-left of the haft, which the builder lays on the side that faces back up the forearm). Now a held
  thing says what it is and where its one working side is (`userData.kind`, `userData.edgeDir`: the builder reads
  them off the item's name and picture), and the film says which hand holds it:
  `createMinecraftSword(hand, 'iron_axe', { hand: 'R' })` turns it about its own length so the edge leads
  (`faceHeld(prop, { hand })` does the same for a prop built another way and for a crowd's template, before it is
  copied; `declareHeld` in `src/cinema/cineHeld.js` marks a prop built from boxes).
- **The check reads every held thing on every frame**: `node film/scripts/check-film-grips.mjs <page>` names a
  working side that faces back at its holder in a carry (`edge-backward`), a blow struck with the back of the head or
  the flat (`back-first`, `flat-first`), a fist on the working end (`wrong-end`), a top carried down (`upside-down`),
  an axe, hoe, scythe or sabre that declares no working side (`unmarked`: it is then read from its shape, so a film
  cannot slip past by declaring nothing) and a declaration the prop's own shape contradicts (`mismarked`). It must
  say `clean: everything held is the right way round` (and, since 2026-12-15, `and in the fist`) before a bundle or a render. It reads where an edge faces, not
  the picture: one still of every held thing, in each hand that holds it, is still looked at. A crowd is read only
  when the page lists its templates (`window.__heldTemplates = [{ name, fig }]`).


### 7. Output and git

- Renders, stills, the reference videos and their frames, and logs go under `outputs/`, which is never committed.
  Stories, plans, guidelines, the user's notes and the notes on references are in git ("Where files live").
- Run long checks and renders as detached processes with a progress log, started at once. `film/scripts/heavy.mjs` is
  retired (2026-12-07, `AGENTS.md`), and the user makes sure there is enough memory.

### 8. The head turns above what the shoulders wear

A block figure has no neck, so nothing fixed to the chest rises into the space its head turns and nods in. A collar, a
scarf or a fur is a mantle under the shoulder line, and a cape hangs from under it. What stands beside the head stands
outside the circle the head's corners sweep, and what the head wears ends at the head's bottom. `neckClashes` must find
nothing. The detail, and the user's note on a fur collar "stuck in the neck": `guides/CHARACTER_DESIGN.md`, section 3.

### 9. Lords look like lords

A ruler's face is designed with authority, not as a wide-eyed child: narrower eyes, full brows, no glint, and a bearing
under every expression (`look.bearing`). His rank is in his dress and stance too. The detail, and the user's note that
the lords "looks too cute": `guides/CHARACTER_DESIGN.md`, section 4.

**And every person has a face of their own that fits who they are.** The user, 2026-12-04: "The faces of different
people are too similar ... the emperor and the person next to him has almost the same face ... Selene and Queen Maren,
they are the same face just with a different outfit. You need to have more variations in faces and the faces should
fit the setup of the character." Two people never share a face in other colours: their eyes (size, shape, spacing,
height), noses, jaws, brows, hair, marks and the way they carry the face differ, as the reference trailer's do, and
each follows the role, age, life and temper the story gives them (`faceFor`). `auditCastVariety` must find no pair too
alike in a film's cast. The detail: `guides/FACIAL_ACTING.md`, section 2b.

### 10. What a hand holds is the game's, carried as a spear is

A weapon or a tool in a hand is the game's own item (the first rule, at the top), and it never passes through its
holder as they stand, walk or run. The user, 2026-11-27: "End-Walker's sword is held in his arm ... when Ignis walk, the
cross bow can go through his leg, as the Qin soldier walk the spear can go through his arm", and then: "For all
characters holding something in his/her hand, make it like the way the spear is held, then you won't have the bump
into body problem".

- **Everything is carried as a spear is**: upright in front of the shoulder, the forearm level, the fist ahead at the
  waist. A sword's blade points up and an axe's edge faces forward. Only a shield stays at the side.
- **The carrying arm keeps little of the walk's swing.**
- **In code**: each prop's `userData.hold` is `'upright'`, and the figure asks for the arm's carry with
  `userData.carryArms`.
- **The check**: `carryClashes` (stand, walk and run, the holding arm counted) must find nothing.

The detail: `guides/CHARACTER_DESIGN.md`, section 2.

### 11. People have hair

Every person has hair like Steve's (the reference: *Alex & Steve Legends*), painted on the head's top, back and sides,
with a fringe across the top of the face. The exceptions are those the story leaves without: the game's illagers,
piglins, endermen and wither skeletons, a man the story calls bald, and a head under a hood or a helmet. Old men get
white or grey hair, not a bare head. The user, 2026-11-27: "currently characters like Wei warden doesn't have hair which
looks weird". The detail: `guides/CHARACTER_DESIGN.md`, section 1.

**And the outfit is designed with the walk**: a straight skirt or robe must not reach down a leg it cannot contain;
guideline 16.

### 12. Never film a large group of soldiers fighting together

When two armies meet, the camera never stays on the mass of them fighting. The user, 2026-11-27, on a test where the
two fronts met pressed together, "more like start a wrestling": "It is hard to film how so many soldiers battle. look
at the camera of the reference video outputs\references\fight-reference\frames30\9m5{5|6|7}s.jpg, after filming two
armings rush to each other, the camera immediately zoom in to show individual soldier battle and most other soldiers
will be in the background. When the camera switch to zoomed in view, you can use the SWORD_FIGHT and BODY_ACTING skill
to show the battle." And the next day: "never film a lot group of soldiers fighing together ... This is a great
example how you always use the existing skills to make the movie instead of inventing new things."

What the reference does (`outputs/references/fight-reference/frames30/`, read at 30 frames a second):

| Time | The shot |
| --- | --- |
| 9:53.167-9:55.867 | **one wide shot** (2.7 s), high and far, the camera turning on every frame: the two armies closing and touching. No single man can be made out. This is the only shot of the armies together, and the one kind of shot allowed more than five figures in focus (`guides/CAMERA_SHOTS.md` section 21) |
| 9:55.900 | **straight down to the grass**: the camera at knee height, about ten men each with room around him, the two armies a thin, soft band on the horizon |
| 9:56.267-9:57.900 | single men meet inside that shot; the camera moves with the runners and closes on them; a runner crosses right in front of the lens |
| 9:58.000-9:58.967 | among the fighters, then **one figure alone**, sharp, with the battle soft and small behind |

- **One wide shot of the armies, then single fights.** After the wide, go straight to the ground: a few men in their
  own room, the armies only a soft background, then one fight or one figure at a time.
- **Never film the fronts pressed against each other.** Two men the camera shows fighting stand a sword's reach apart,
  and the blow can be seen: a cut on a shield, a parry, a dodge, a kick.
- **Every fight the camera comes close to is a skill's.** Use `sword-fight` and `body-acting` as the sword-fight test
  does (`src/cinema/skillTests/swordFightMoves.js`), and `horse-riding` for a rider as its test does
  (`horseRidingMoves.js`, acts VI-VIII). Film them with `camera-shots` (`FIGHT_PACE`, `twoSharp`, `finisherSlowMo`).
- **The armies behind are copies that are soft and moving**: running, fighting, men falling. Nobody has to read their
  bodies.
- **Where this lives in the guides**: the camera's side is `guides/CAMERA_SHOTS.md`, section 20, and the process's is
  `guides/SKILL_BUILDER_CRITIC.md`, section 7 (a scene skill is made of the closed skills).

### 13. Never more than 3 seconds without a meaningful sound

- **The rule.** A film's story may invent beyond what the narration and the dialogue say: how a place looks, what people do
  while a line is spoken, a short beat between two lines. But **invented content must never lead to more than 3 s of
  picture without a sound that is meaningful to the story.**
  - **The user, watching clip 1 of *The Age of Broken Blocks* episode 1's rebuild:** "you shouldn't invent so much details outside of the
    narrated story", and "The story should be created in a way that shots without conversation/narrator should be no
    more than 3 seconds."
  - **Then:** "I am not saying the story can't invent anything beyond the conversation/narrator, but it can't be that
    much. The rule is that invented content should lead to no more than 3s of picture without words."
  - **Then, widening "words"** (2026-12-03, on the story pass): "other sounds like laugh, cry, sound of explosion, sound
    of ram banging the gate should all count a 'words'. We should generalize words to 'sounds that are meaningful to
    the story', and the 3 second rule means no more than 3 seconds of shots without any meaningful sound."
  - **Why:** that clip ran 20 s with nothing said. It showed the Qin army's looks, a ravager stamping that no line
    named, and Ignis staring down a soldier until he corrected his crossbow.
  - **So:** an invented detail is shown under a meaningful sound, or inside a gap of at most 3 s. Business that needs
    longer gets a line or a story sound that covers it, or is cut.
- **What counts as a meaningful sound:** a sound that carries the story at that moment.
  - **Voices:** a narrator's line, a character's line, a shouted order, a laugh, a cry, a scream, a bark, a whimper, an
    army's roar or war cry.
  - **Story events:** the ram striking the gate, an explosion, a gate or a wall breaking, a volley loosed, a beacon
    lighting, a horn or a drum signal.
  - **The test:** muted, would the viewer miss something that happens in the story? Then it counts.
  - **Animal sounds** count when they serve the plot (a war-beast's roar as a host sets out, a wolf's howl that sends
    scouts off, a frog's croak as it catches something), and do not when they are background (paws, hooves, trotters,
    a grunt on the run, birds in the trees). The film's maker decides from the story (the user, 2026-12-03: "If the
    animal sound serves a purpose in the plot, it is a meaningful sound. If it is a background sound it doesn't
    count").
  - **What does not count:** music, ambience (wind, water, birds, a fire's crackle in the background, a crowd's murmur)
    and footsteps.
  - **A sound counts only for the event it belongs to,** heard when that event is on screen. A sound added only to
    fill a silence does not count.
- **At most 3 seconds of picture without a meaningful sound.**
  - **Where it applies:** every gap between one meaningful sound's end and the next one's start, the time before the
    first, and the time after the last.
  - **Across a cut between clips:** the film plays its clips in order, so one clip's silent end and the next clip's
    silent start are one gap and must add up to 3 s or less. A clip's plan states its silent start and end; the next
    clip's plan takes the end it is given (the critic of Broken Blocks episode 1's clip 1, 2026-12-03: 2.49 s + 0.60 s = 3.09 s).
  - **A beat that needs more picture** either gets a line or a story sound that covers it, or is cut.
  - **The end titles** after the last line are exempt (the user, 2026-12-03).
  - **A chapter card or a title** plays inside one of these gaps.
- **How to check it:**
  - **The writer:** place each beat's action under a line or a story sound. Time a line from its recording, or at about
    2.6 English words a second for a new one; give each story sound its length. Count the silent time around them.
  - **Each clip's plan:** does the sum again, shot by shot, naming each sound that covers a stretch, and states its
    longest silent stretch in seconds.
  - **The critic:** measures that stretch on the bundle, from its line timings and its sound cues.
- **The story keeps to it, too:** the rule is applied to the whole `STORY.md` at once ("The story is in sync with the
  film, too", above), and each clip's plan and critic measure it again.

### 14. Voices come from OpenRouter's speech models, chosen for each character and each scene

The user, 2026-12-03: "for sound track, you have OPEN_ROUTER_API so that you can use the voice models in Open Router to
create sound tracks as necessary. You should pick the most appropriate voice model for the character and the scene."

- **The key.** `OPEN_ROUTER_API` is in the user's environment. On Windows, `scripts/narrate-claude.mjs` also reads it
  from the user environment when the shell started before it was set. Every voice a film needs (a line, a shout, a
  laugh, a cry, a bark, a crowd's roar) is made through it, as often as the film needs.
- **Which models there are.** OpenRouter lists its speech models at
  `https://openrouter.ai/api/v1/models?output_modalities=speech`; no key is needed to read the list. On 2026-12-03 it
  held 47 models.
  - Directed performance: `bytedance-seed/seed-tts-3-0` (new on 2026-11-25, inline audio tags, delivery
    instructions and speed; the user, 2026-12-03: "a new strong Seed-TTS 3.0 ... It's worth trying"),
    `fish-audio/drama-3`, ElevenLabs `eleven-v3` and `eleven-v4` (inline audio tags),
    `google/gemini-3.8-flash-tts` and `gemini-2.5-pro-tts` (natural-language direction), Qwen-Audio 3.1 TTS (emotion and
    nonverbal tags).
  - Long, even narration: ElevenLabs `eleven-multilingual-v2`, `microsoft/mai-voice-2.1`.
  - Speech, effects and background in one prompt: `bytedance-seed/seed-audio-1-5`.

  Music models are listed with `?output_modalities=audio` (`google/lyria-3-pro-preview` and `lyria-3-clip-preview`).
  The list changes: read it again before choosing.
- **Choose for each character and each scene, not one model for the film.**
  - Try two or three candidate models and voices on a short take of the character's own line, and keep the one that
    suits who they are (a war-lord barks, a narrator tells a chronicle, a hundred soldiers grunt as one) and the scene
    they are in.
  - Write the choice down with its reason: the model, the voice and its settings, in the movie's `CONTINUITY.md` (or its
    cast table) for each character.
  - The same person keeps the same voice for the whole movie. A new model for them is a choice made for the whole movie
    and recorded again for all their lines, never one clip in another voice.
  - The narrator is one voice through a film.
- **Direction.** Give the model what the line needs to be acted: the character, the scene's mood, the lines just before
  it, and an acting note for each line that carries the story (`src/cinema/CINEMA_GUIDELINES.md`, "Voices"). Describe
  voices; never imitate a real actor's voice.
- **What is sent.** Only the line, its direction and the voice's settings: nothing else from the repository.
- **The money.** Short test takes, then the line. Record what each clip's voices cost beside its soundtrack.
- **What is made from it.** One trimmed clip per line at 48 kHz in the movie's audio folder (out of git), with its entry
  in `manifest.json`: its length, and the loudness envelope that drives the lip-sync. Never overwrite a recording a
  film already uses: a new take gets a new id. `scripts/narrate-claude.mjs` makes these clips. Its `--tts=gemini`
  path already goes through OpenRouter to one model; give it the model per character, or add a path, rather than a
  second voicing script.

### 15. Every film renders through the game: its shader, its sky, its fog and its terrain, unless stated otherwise

**This is the default for every film and every clip** (the user, 2026-12-05: "update film/README.md so that it always
uses the game shader to render unless stated otherwise. It should also use the game's terrain algorithm to make the
background look natural instead of using any invented things like grey skyline blocks").
- **Every scene is drawn through the game's shader**, in Cinema and in Fast: its sky, sun and clouds, its glow and
  composite passes, its fog. The film's own sky sphere, box clouds and painted ranges are the old way and are not used.
- **Every place stands in the game's terrain**, made by the game's own generator and biomes, out to where the fog closes.
  The film's own ground planes, ring hills, stepped silhouettes and hand-built far land (mesas, cones, banded stacks) are
  invented things: they are replaced by the biome that fits the place (a badlands for a land of red mesas, a swamp for a
  marsh, a meadow or plains round a city, mountains for a summit). The story's own buildings are set into the terrain,
  with the ground levelled only under them.
- **"Unless stated otherwise"** means the clip's plan says so in a line, with the reason (a dream, a map, a stage with no
  sky), and `INVENTIONS.md` has its row. Silence is never an exception.
- **Hiding a fault with fog is not a fix.** Fog closes the view at the game's own distance; it is not pulled in to cover
  invented land.

The user, 2026-12-04, on clip 5 of *Ashes of the Oath*, the summit at sunset: "The cloud is not realistic and there are a
lot of grey blocks in the background and the landscape looks quite simple and boring. ... we shouldn't allow such grey
blocks in the background. You should handle background the same way as in the game, i.e., use fog to cover objects
that are too far away. You should just use the shader in the game so that the sun and the cloud would look realistic."

- **No grey blocks in the background.** Grey or white stepped boxes, flat silhouettes and painted ranges standing for
  far hills are not allowed. Neither are box clouds.
- **Distance as the game does it.** Build real land out to where the game's fog closes (`overworldFogRange` in
  `src/atmosphere.js`). Let the fog cover everything beyond it. A far place the story needs (a city on the plain below,
  a chain of towers) is the real place, at its real distance, softened by the same fog.
- **The sky, the sun and the clouds are the game's:** its sky shader, `Sky` in `src/sky.js`, drawn the way the game
  draws it, with its sunset and twilight colours and its cloud layers. It sits under the game's own renderer
  (`src/lightweightShader.js`). The film's look (`cinematic-look`) works on that picture; it does not replace the sky.
- **The land is the game's terrain:** its generator and biomes, so hills, slopes, trees, grass, flowers, water and
  animals come as they do in the game. It is never a plain green plane with stepped hills. Choose the biome the story
  names (a mountain summit, a marsh, a coast), and put the story's own buildings into it.
- **Before a render, check every shot's background, not samples of it** (the user, 2026-12-05, after a 4-second sweep
  could miss a short shot): look at every shot's own sheet (`shot-sheets.mjs` gives each shot, however short, its
  frames), and run **`check-film-background <page>`** on every shot for a grey block, a box cloud, a hard edge where the world stops,
  or an empty plain. It samples from the film's own shot list (every shot's first frame, middle and last frame, and every 0.5 s),
  so no shot falls between samples; it reads invented things by the tag `userData.background = 'invented'` (set where they are made:
  `addSkyAndHorizon`, `ringHills`, `groundAround`; a set marks any other far dressing the same way, additions only). `check-film-scenery` checks that other places stay out of view. This rule is about what each
  place's own background is made of.
- **Two calls give a clip the game's look and the game's land.** In *Ashes of the Oath* a clip builds its world with `K.buildWorld({ gameLand: true, places })` and calls `K.gameLook(stage)` once
  (`clips/common.js`, built on `gameLook` and `gameLand` in `src/cinema/cineGameLand.js`). `gameLook` gives the game's `Sky` aimed at each scene's own sun, the game's fog (a 16-chunk view),
  its glow and composite passes in Cinema **and** in Fast (`renderDistance` a number of chunks, or by place: *Ashes of the Oath* uses 16 in the Citadel, 12 in a realm), and draws none of the film's own sky, box clouds or painted ranges. With the land plan (`LAND_PLAN` in `common.js`: a biome a place, chosen from the story, and
  the `keep`, the story's own blocks and the land under them) it also builds the game's terrain round every place: the game's generator in that biome, out to where the fog closes, only where a shot of the clip looks
  (the director's `stage.onShots` hands over every shot's lens; the film's own blocks hide what they hide), and each frame draws only the land its own shot's lenses see (in 32 m cells; a free camera shows all), with the game's caves under it filled and the floor of the world not drawn: the land costs a Fast frame about 3 ms (clips 1, 2, 7; measured in the page, land drawn against land hidden), and the load about 8 to 11 s, levelled to the film's ground at the keep's edge (a coast, as Qi's, takes the game's own sea: the land sinks under the `coastBiome`'s water, and the film's sea is not drawn). The film's ground planes, ring hills and far land are
  not drawn. Options: `K.gameLook(stage, { renderDistance, wind, sunDirection })`; `?gameland=off` on a clip's address draws the film's own land, to compare. A clip that says otherwise says so in its plan.
  Never copy the wiring. The summit of clip 5 keeps its own `gameTerrain`.

### 16. A long outfit must not swallow the walking leg

**Character design comes before the walk: a straight, rigid skirt or robe never reaches down a leg it cannot contain.**
The user, 2026-12-05, on the cast page: "look throught cast.html and check which character's outfit is too long which
would cause leg to penetrate the outfit in a not natural way. For example, the Old Emperor. For all characters like
this, make their outfit shorter similar to that of the bog boatman." It was the same fault on a man and a woman: the Old
Emperor's long ivory robe and Vira's `.82` gown both let the walking thigh come out through the cloth; the bog boatman's
short tunic did not.

**Why it happens.** A cast-kit skirt is one rigid box hanging from the hips (`person`'s `skirt`,
`src/cinema/brokenCastGemini4.js`). The walk swings the whole thigh at the hip, so the lower the hem, the farther the leg
travels across the skirt's front at that height. A straight skirt long enough to reach the thigh or below cannot contain
the swing: the leg comes through the cloth above the hem, a leg-shaped patch on the robe. The cast page's **Walk** shows
it at once.

**How long is safe.** The kit's skirt is a box `[w + .06, length, d + .08]` on the hips, its front `.19 m` from the
middle; at the cast page's `.9` stride the thigh's front at the hem is about `0.12 + 0.44 × (length − 0.14) m`. At
`length = .3` (the bog boatman's tunic) the leg meets the hem; past `.3` it comes out at the hem, and from about `.45` it
is through the cloth above the hem, which a viewer reads as a leg inside the robe. The episode's long straight skirts
(`.46`–`.82`; the Old Emperor at `.65` and Vira at `.82` were the worst) were cut to `.3`; the short tunics (`.32`–`.44`)
keep their legs at their hem, which is where a short tunic's legs belong.

**If the character needs a long dress, do not use a straight skirt.** Build a **bell (hoop) skirt** that widens toward
the hem — `bellSkirt` in `src/cinema/brokenCastGemini4.js`: nine stepped tiers, Selene's from about `.46 × .38 m` at the
waist to `.96 × .78 m` at the hem (roughly twice the torso), so the legs swing inside it — and walk it with `robeWalk`
(same file), which caps the stride at `.3` and adds no hip roll. Selene and Queen Maren are that solution. A straight long
skirt with the full cast walk is the fault.

**The rules for character design:**
- Choose the outfit's length with the walk in mind, for every walking figure, man or woman. A rigid tunic ends at or
  above the upper thigh (the bog boatman's `.3`); the legs below it are meant to show.
- Never put a straight skirt or robe at the knee or below on a figure the film walks. Long cloth is a bell, wide and
  stepped, with `robeWalk` — or it is cut.
- A long cape or hanging cloth behind the legs follows the same rule: keep it out of the back leg's swing, or short.
- Shorten an existing long outfit when you find it; rebuild the cast page and look at its Walk from the front, both
  sides, and at the middle of the stride.

**How to check.** On the cast page (`cast.html`), press **Walk** on every new or changed figure and watch the legs
against the cloth from the front, from both sides, and at mid-stride: the leg must not appear through the cloth above
its hem. The cast checks do not see it (they read hair, beasts and flat parts), and `check-film-outfits` reads layers
against the body, not the skirt against the leg; the Walk is the check. A long dress that passes is a bell with
`robeWalk`, not a straight skirt.

### 17. Arms move as arms do: look at every arm move through it

**The builder is very careful with every arm.** The user, 2026-12-07, on clip 14 (`mareRises` at 0:38: Maren turns to
Ilian with one arm stuck out stiff at shoulder height): "Queen Maren's arm is behaving weirdly when she turned. Document
that we the builder needs to be very carefully about arm movement. We had multiple issues like that before."

**Arms go wrong more often than anything else in these films:**

| Note | Where | The fault |
| --- | --- | --- |
| `BODY_ACTING.md`, 2026-11-26 | the skill test | every elbow bent at one angle, even on a sword raised to the sky or thrust straight out |
| N-03 | the cast | a weapon held inside the arm |
| N-11 | old clip 13 | a piglin's axe arm not forward |
| N-19 | old clip 9 | the cocoa drinkers' arms flipped over their heads instead of bringing the cup to the mouth |
| N-22 | every archer | the bow held in the wrong way |
| B-11 | clip 3 | Vira's arm bending up |
| B-32 | clip 12 | Florin, fleeing a wolf, with both arms out as if to pat it |
| B-33 | clip 14 | Maren's arm on her turn |
| clip 14's grips check | clip 14 | Vex-Ahl's sword 9 cm into his own forearm |

**Why it happens.** An arm is posed angle by angle, and a pose that reads on the one frame the builder looked at breaks
on the frames round it:
- in a turn, an arm held at a fixed angle while the body turns under it;
- on the way into a reach or a gesture, and on the way out of it;
- in a pose with no reason a viewer can read.

**The first rule: no arm move the story does not ask for.** The user, 2026-12-07, after clip 14's first fix still
showed Maren's arm wrong at 0:40: "In this scene Queen Maren's arm movement is not necessary. Don't let Queen Maren's do
arm movement. Also add to the rule that unless explicitly required by the story, don't make arm movement since it is not
easy to get right."
- **Arms stay at rest by default.** That means hanging and swinging with the walk (the idle), or a held prop carried as
  on `cast.html`.
- **An arm moves only when the story's text names what the hands do:** strikes flint, raises a cup, draws a bow, hands
  over a gift, pulls someone back.
- **Leave out every move the story does not name:** a reach, a point, a raised fist, a gesture on a line, a hand on a
  shoulder. Turning, rising, stepping back, the face and the head carry the moment instead.
- **When the user drops a move, change the story's text with it.** Clip 14's VII.5 had "pulls Ilian back"; the user
  dropped the pull.

**When the story does name an arm move:**
- **An arm moves with its body.** On a turn the arms turn with the torso, hanging or carried. A reach starts as the
  turn ends: from the shoulder, toward its target, in the body's own frame.
- **Every arm pose has a reason the viewer reads at once:**
  - a reach goes to the person or thing, the elbow straightening as the hand arrives;
  - fending off is both hands up before the chest, palms out, the elbows bent;
  - a gesture comes from the elbow, brief;
  - at rest, the arm hangs a little bent and swings with the walk.

  An arm straight out at shoulder height is a point at something on its line, and nothing else.
- **Poses come from the body-acting skill's tools** (`reach()`, `act()`, `idle`; `film/guides/BODY_ACTING.md` §1 "Arms"
  and §2), never from shoulder angles typed alone:
  - the elbow is straight at the end of a reach, a point or a raise;
  - it is folded in a carry or a wind-up;
  - it is never one angle held for seconds.
- **The way in and the way out count.** An arm goes from rest to its pose in about 6-12 frames, on a natural path (down
  and forward, never up over the head or through the chest), and back the same way.
- **Nothing passes through an arm or a body:** not the other arm, not a prop (guidelines 6 and 10), not another person.

**How to check, every clip, before the user sees it:**
- Name every shot where an arm moves (a turn, a reach, a gesture, a pick-up, a hold, fending off).
- **First, ask whether the story names the move.** If it does not, take it out (the first rule above).
- **Three frames are not enough.** Clip 14's re-posed reach looked right at its start, middle and end (37.4, 39.2 and
  41.0 s), and the user found it wrong at 40.0 s. Look at a move every 3-5 frames, all the way through.
- Look at each such move through its frames, not on the one frame the scout draws in the middle of the shot:
  - in the speed process: `scout-shots.mjs <bundle> <out> --at=start,mid,end --from=<s> --to=<s>`, over those shots;
  - at a delivery: a beat sheet of the move (`beat-sheet.mjs <frames30> --from= --to=`).
- Run `check-film-acting` (its `bent-reach` and `frozen-elbow`) and `check-film-grips` on the bundle when anyone reaches,
  gestures or holds.
- In `BUILD.md`, list the arm moves you looked at.

## Loading a film fast

**The standard for every Theater Mode build** (the user, 2026-12-02, on the change below: "worked well ... it becomes
the new standard of building theater mode").

### What a load is

A film builds itself in the browser every time its page or bundle is opened. It simulates the battle, builds and
paints every figure, stages every shot, and compacts the cast. Only then does it draw its first frame. The download
plays no part: a bundle's 250 files arrive in about 1 s from `serve.mjs`.

Measured on 2026-12-02 on the review laptop (Iris Xe), headless Edge, one page job at a time. The times are from
opening the page to `window.pilot.theater`. The numbers are in `outputs/cinema-lab/theater-load/SUMMARY.md`.

| Film | Before | With CPU-backed canvases |
| --- | --- | --- |
| magic-vfx, the Opus build (`skilltest-reedford-battle-opus`) | 62 s | **20 s** |
| army-rush-battle, the Opus build (`skilltest-hammer-anvil-opus`) | 49 s | **21 s** |

### Why it was slow

Painting a figure reads its pictures back again and again: to retone the skin, to lay the floor of light under dark
cloth, to find a material's mean colour, and to pack the figure's atlas when it is compacted. Measured on the two films
above:
- 35,000-43,000 reads (`getImageData`) of 22,000-27,000 small canvases, about 700 pixels each;
- the browser had kept each canvas on the GPU, so every read waited for the GPU;
- 40 of magic's 62 s and 27 of army's 49 s were spent inside those reads.

In CPU memory, the same reads take 0.4-0.5 s in all.

### The rules

1. **Every 2D canvas a film opens is CPU-backed.** `src/cinema/cineCanvas.js` does it for the whole page (it asks for
   `willReadFrequently: true`). These modules import it first:
   - `ironFigure.js`, `cineFigureSurface.js`, `cineFaceAct.js`, `cineCompact.js` and `cineCrowd.js`;
   - `claudeStage.js`.

   A film built on them has it already. The pixels are the same, and WebGL uploads them as before.
2. **A new module that paints or reads canvases, and does not come through those modules, imports it first**:
   `import './cineCanvas.js';` as its first line. Never ask for `willReadFrequently: false` without a measured reason.
3. **Rebuild a bundle to get it.** A bundle is a frozen copy of the code it was built from, so every bundle built before
   2026-12-02 at 21:40 loads at the old speed until it is rebuilt: `build-theater.mjs <page> --out=<its folder>
   --in-place`. Checks load the page from the source, so they have it already.
4. **Time a load with nothing else loading.** Two page jobs at once (`heavy.mjs` allows two) slowed each load about
   four times: 218-270 s for the films above. Under the CPU profiler a load takes more than twice as long, so a time
   from a profiled run is not the film's time.
5. **When a film loads slowly, measure before changing anything.**
   - `outputs/cinema-lab/theater-load/load-time.mjs <bundle> <out.md> <label>`, run through `heavy.mjs`: the time to
     ready, the film's own log lines with their times, and every canvas read.
   - `profile-load.mjs` in the same folder: a CPU profile from navigation to ready. Build the bundle with
     `build-theater.mjs --no-minify` for it, so the profile has function names.
   - `?gpucanvas` on a film page turns the CPU-backed canvases off, to compare.
6. **`build-theater.mjs --draft` is a coarse preview and never a review copy.** Its figures keep the cast kit's own
   paint (`filmDraft()` in `cineFigureSurface.js`); motion, lenses, faces and effects are the film's.
   - Since the CPU-backed canvases, it saves only about 3 s of a load: 17 s against 20 s for magic.
   - The figures' look is not the film's, so the look is never judged on it.

### What does not help

- **A server that stays running, as the game has.** The files are not the slow part.
- **Browser GPU flags** (`--use-angle=d3d11 --force_high_performance_gpu --ignore-gpu-blocklist`, from teardown and
  claude-motion's frame capture). Headless Edge already draws on the GPU (ANGLE, Direct3D 11), and the loads were the
  same with the flags: 61 s against 62 s, 49 s against 49 s.

### What a sample costs now

The magic Opus film's draft at 30 fps (quality fast) took 289 s for 2,007 frames, with its load: 24 s to load and
127 ms a frame. An mp4 of the frames takes 17 s with ffmpeg. Drawing is now most of a sample's time:
- the cinema quality (bloom, depth of field) is about 390 ms a frame;
- `theater-samples.mjs` waits 40 ms after every frame, about 80 s over 2,007 frames.

## Running the checks fast

Every builder and critic who runs a `check-film-*.mjs` runs it this way. The numbers were measured on 2026-11-30 on
*The Age of Broken Blocks* episode 1 (`outputs/test-logs/check-speed-ep1/REPORT.md`, clip 9: 57.5 s of film).

### Where a check's time goes

| Part | Time | What it is |
| --- | --- | --- |
| Start | about 3 s | Vite's dev server and headless Edge |
| Page load | 3-6 minutes | the film building itself in the browser, from about 1,200 modules served one by one |
| Sweep | seconds to hours | posing the film frame after frame and measuring it |

The sweep is the long part, and almost all of it is **drawing**. In a check's export mode, `renderFrame` draws every
frame at 3840x2160 with soft shadows: 254 of the frame's 264 ms. Only the faces check reads that picture, and only on a
few frames; crowdcam draws its own small depth picture.

A whole-film run of motion, solids, bodies, crowdcam, story, grips and faces (clips 1-4) took about 5 h 15 min.

### The rules

1. **Add `--nodraw` to every check on the list below.** The film then poses each frame and places its lens, but draws
   nothing that the check does not read. The findings are the same, line for line, 6-15 times faster.
2. **Leave `--nodraw` off every check about the picture.** That is `check-film-look`, `measure-look`,
   `check-film-surface`, `check-film-magic --pixels`, `check-film-flicker`, story's `--sheets`, frames, stills, review
   videos and Theater builds. A check not on the list is run without it until it is proven (rule 6).
3. **While building, run only the checks a change can reach, over the times it changed** and their neighbours
   (`--from`/`--to`; which checks: `BUILDER_CRITIC.md` section 6, "Speed-up 2").
4. **Before a render, every check over the whole film** (general guideline 5), with `--nodraw` where the list allows.
5. **Several checks go in one hold**, one after another, through `heavy.mjs`, detached, with a progress log (below).
   Never one hold per check: each waits in the queue.
6. **To add a check to the list**, run it both ways back to back in one hold, on the same code, over a stretch where it
   has findings. If the two outputs are identical, it joins the list here, with where it was proven.
7. **Clip mode (`--clip`) is not a speed-up.** It was measured and saves nothing (`BUILDER_CRITIC.md` section 6,
   "Speed-up 1"). Leave it off unless you need it for another reason.

### Which checks take `--nodraw`

| Check | Proven | Faster | How it was proven |
| --- | --- | --- | --- |
| `check-film-motion` | yes | (draws nothing already: 1x) | |
| `check-film-solids` | yes | 15x (239 s → 16 s) | the script with and without `--nodraw`, 21 findings identical line for line |
| `check-film-bodies` | yes | 6x (112 s → 19 s) | its page call both ways, findings identical |
| `check-film-story --still` | yes | 6x (231 s → 38 s) | claims and stillness both ways, identical |
| `check-film-crowdcam` | yes | 6x (92 s → 16 s) | the script both ways, identical; its finding over clip 9 ("Across lava", 36% of the frame) reproduced with `--nodraw`: its own depth picture still draws |
| `check-film-grips --only=facing` | yes | 10x (554 s → 54 s) | its page code both ways, identical |
| `check-film-faces` | yes | 15x (1,389 s → 95 s) | the script both ways over 340-350 s, all 64 lines identical, contrast findings included. A frame is drawn only where the contrast sampler reads it: 5 of 4,547 frames |
| `check-film-grips` (the `through` pass), `-shots`, `-acting`, `-swords`, `-horses`, `-archery`, `-camera`, `-outfits` | not yet | | run without `--nodraw` until proven (rule 6) |
| `check-film-sound` | no use | | it sweeps no frames |

All of these were proven on episode 1 (`outputs/test-logs/check-speed-ep1/`, `REPORT.md` sections 2 and 5).

- **Solids, faces and crowdcam** were run as scripts, with and without `--nodraw`.
- **Bodies, story and grips** were proven in the probes, with the draw skipped at the same place inside `renderFrame`.
  The director's switch skips exactly that draw.

### How to run them

A hold is a bash script that runs the checks one after another, each into its own file, with a timestamped line per
step:

```bash
#!/bin/bash
# <round>/tools/checks.sh: the checks a change of poses at 300-340 s can reach
cd /c/Users/pope1/.gemini/antigravity/scratch/Minecraft_in_browser
P=broken-blocks-gemini4.html; O="outputs/broken-blocks/<episode>/<round>/checks"; R="--from=298 --to=342 --nodraw"
for c in motion solids bodies; do
  echo "== $(date +%T) $c"; node film/scripts/check-film-$c.mjs $P $R > "$O/$c.txt" 2>&1; tail -1 "$O/$c.txt"
done
echo "== $(date +%T) grips facing"; node film/scripts/check-film-grips.mjs $P $R --only=facing > "$O/grips.txt" 2>&1; tail -1 "$O/grips.txt"
echo "== $(date +%T) done"
```

(`check-film-bodies` has no `--from`/`--to`: give it `--at=<t1,t2,...>`, or run it on the whole film.)

Start it detached, through a launcher whose path has no spaces (`Start-Process` does not quote its arguments):

```bash
# launcher.sh, in a folder without spaces (your scratchpad)
cd /c/Users/pope1/.gemini/antigravity/scratch/Minecraft_in_browser
node film/scripts/heavy.mjs bash "<round>/tools/checks.sh" >> "<round>/checks/run.log" 2>&1
```

```powershell
Start-Process -FilePath 'C:\Program Files\Git\bin\bash.exe' -ArgumentList '<path of launcher.sh>' -WindowStyle Hidden
```

Wait on `run.log` in one call, `node film/scripts/wait-job.mjs --log=<run.log>` ("Keeping a clip's token cost down"). `heavy.mjs` gives the hold a slot when one is free and memory allows.

### What it saves

| Run | Before | With `--nodraw` | With the runner as well (not built yet) |
| --- | --- | --- | --- |
| motion and solids, clip 9 | 610 s | about 390 s (the two page loads stay) | about 90 s (one load of a built copy, 56-72 s, and 26 s of sweeps) |
| the whole film: motion, solids, bodies, crowdcam, story, grips, faces (clips 1-4) | about 5 h 15 min | about 1-1¼ h | about 35-40 min |

### A built copy instead of the dev server (built 2026-12-07); one page load (not built yet)

- **A check on the built bundle, built:** `node film/scripts/on-bundle.mjs <bundle> <check> <page> [flags]` (rule 9
  of "Keeping a clip's token cost down"; the paragraph at the end of this section). Clip 6, whole clip, bundle against
  page: solids 51 s / 302 s, background 24 s / 224 s, scenery 40 s / 258 s, sound 38 s / 239 s, with the same findings
  line for line. The checks that stop for want of a hook (camera, crowdcam, flicker, framing, occlusion, look, looks,
  magic, surface, shots, story) stop the same way on the page: the hook is the clip's own code. `shots` and `story`
  wait out a 600 s timeout first, so run them only on a clip that has their hooks.
- **One page load for every check, not built yet.** Vite and Edge start once, the page loads once, and each check runs
  in it. It is planned in `outputs/test-logs/check-runner/BRIEF.md` (`check-film-all.mjs`). On a bundle a load is
  18-30 s, so it would save less than it did on the dev server.

### How the switch works

- `--nodraw` on a check's command line: `film/scripts/clipQuery.mjs` (`drawQuery`) adds `draw=off` to the page's URL.
  Every check already puts `clipQuery()` in its URL.
- `draw=off` in the page: `src/cinema/claudeDirector.js`, in `stageFrame`.
  - Every film and skill test is built on the director, so all of them obey it.
  - The film poses each frame, updates the scene's matrices and places its lens, as when it draws, and leaves the
    picture undrawn.
  - A `gl.readPixels` of the screen draws the posed frame first, once.
  - A read from a render target (crowdcam's depth picture) is left alone.
  - `capture()` and `poster()` always draw.
- It is off unless the query asks for it. Theater Mode, the film page and renders never see it.

**The built copy, built: checks on the Theater bundle (2026-12-07).** Any `check-film-*.mjs` runs unchanged on a clip's
built bundle, its Vite server swapped for a static server over the bundle, and the page loads in 15-20 s instead of 3-4
minutes: `node film/scripts/heavy.mjs node film/scripts/on-bundle.mjs <bundle> film/scripts/check-film-solids.mjs
<page.html> --nodraw` (the check's own flags after the page). Rebuild the bundle first (`build-theater.mjs --in-place`,
10-20 s): a bundle older than its sources is said so, and the check's record is not written. On clip 6 of *Ashes of the
Oath* (42 s) solids took 51 s on the bundle against 302 s on the page, background 24 s against 224 s, scenery 40 s
against 258 s and sound 38 s against 239 s, each with the same findings line for line, also with flags that make
findings (`--bodyR=.45`: 2; `--showInvented`: 58). Grips' `through` and `upright` passes gave the same 8 and 4 findings
with and without `--nodraw` there (`--grip=0 --handle=0`, `--upLimit=0.97`: rule 6). A check needs nothing the bundle
lacks; on a clip page twelve checks stop because the clip exposes no hook for them, the same on the page (`impacts`,
`crowd`, `framing`, `flicker`, `nearCover`, `lookProbe`, `checkLooks`, `checkMagic`, `surfaceProbe`, `checkShots`,
`checkStory`; faces: no `faceScript`). `scout-shots.mjs` draws one frame a shot of the bundle before anything else
(about 30 s), and episode 1's delivery runs the whole set this way in one detached command, from the mix to the sheets
in 13 minutes for clip 6 (`src/cinema/broken-blocks/episode-1/clips/deliver.sh <clip>`). The proof and its logs:
`outputs/broken-blocks/episode 1 - Ashes of the Oath/build-critic/clip06/on-bundle-test/`.

## Tools (`film/scripts/`)

| Script | What it does |
| --- | --- |
| `md-sections.mjs <file.md> ["<heading>" ...] [--lines=a-b]` | lists a Markdown file's headings with their sizes, or prints only the sections named: read a long guide or plan by its sections ("Keeping a clip's token cost down") |
| `wait-job.mjs --log=<file> [--since=<bytes>]` | waits for a detached job in one call: returns on `ALL DONE`, on a step's `(exit N)` above 0, or after 170 s (exit 0 done, 1 failed, 2 still running) |
| `beat-sheet.mjs <frames30> --from=<s> --to=<s> [--n=12] [--max=1568]` | one sheet of a moment, capped at 1568 px on its long side, each frame with its time |
| `node scripts/agent-usage.mjs --dir=<session>/subagents --match=<regex>` (in the top `scripts/`) | what agents cost, from their transcripts: calls, contexts, an API-price estimate, the steps the calls went to and what filled the context |
| `check-film-motion.mjs <page> [--from= --to=]` | nobody slides, crab-walks, teleports or walks into someone; nobody appears, vanishes or pops in the camera's view |
| `check-film-solids.mjs <page> [--from= --to= --only=people|props]` | nothing goes through a block or a solid prop, and no person through another person or a crowd copy (a body is a 0.3 m-radius capsule; `pilot.solidsAllow` declares a hug or a blow; the page sets `pilot.copies`) |
| `check-film-bodies.mjs <page>` | every body (actors and instanced crowds) in one piece: no head or limb floating off it |
| `check-film-sound.mjs <page> [--wav]` | no video-game sounds: no pure tone swept in pitch (a synth "boo") anywhere in the soundtrack |
| `check-film-story.mjs <page> --still [--from= --to=]` | the lines' claims are on screen (a claim tied to its words for most of the time they are said); no line over a still picture; every subtitle fits the frame; each sentence told over one scene; every action line carries a claim; every arrow in story order at a bow's speed; every horse the game's |
| `clipQuery.mjs`: `--nodraw` and `--clip` on every `check-film-*.mjs` | `--nodraw` (`drawQuery`): the film poses every frame without drawing it, 6-15 times faster with the same findings, on the checks listed in "Running the checks fast" above. `--clip`: the film sets up only the stretch the check sweeps (`--clip` takes the check's `--from`/`--to` or `--at=`; `--clip=<a>-<b>` names it); measured, it saves no time (`BUILDER_CRITIC.md`, speed-up 1). The film must read `?clip=<a>-<b>` (episode 1 of The Age of Broken Blocks does); one that does not loads in full |
| `checkStamps.mjs` | the checks' record (`outputs/<theme>/<film>/checks.json`) and the gate `render-film.mjs` puts a render through |
| `check-film-shots.mjs <page>` | lens not blocked or in a wall, speakers in the picture and not hidden, nobody floating |
| `check-film-camera.mjs <page> [--from= --to=]` | the camera work of the fights (needs `pilot.impacts()`): battle shots 1.5-2.5 s, a shake and punch-in on every blow seen, hit-stops of 2-4 frames, thrown bodies kept in frame (`camera-shots`) |
| `check-film-crowdcam.mjs <page> [--from= --to= --step=]` | no camera inside a crowd figure or an actor; no frame more than 30% covered within 2.2 m of the lens (depth render) |
| `check-film-background.mjs <page> [--from= --to= --step=0.5 --max=0.2 --nodraw --showInvented]` | every shot's background, by machine, on every shot: no invented background on screen (a share over 0.2% of the picture of a tagged sky sphere, ground plane, painted range, box cloud or ring hill that the page draws), no hole in the world (sky where the ground should be, nearer than the fog closes), and a warning for an empty plain; `--showInvented` draws what the game look hides (the known-bad case) |
| `check-film-scenery.mjs <page> [--from= --to= --scene= --query=]` | the scene's own blocks seen from every lens: no lens inside a block, no frame filled by a wall within 3 m, no leaves across the view, nothing the scene's season forbids (`guides/SCENE_CONSISTENCY.md`); `elsewhere`: no block of another place in view out to the far plane, for a page whose `window.__scenery.siteOf(x, z)` names the place a point belongs to (each place's background is its own: The Age of Broken Blocks' `GUIDELINE.md` section 0) |
| `check-film-weapons.mjs <page> [--from= --to=]` | no spear, lance or other polearm in any hand or army on screen: only horse, bow and sword/axe |
| `check-film-faces.mjs <page> [--from= --to= --stats --query=]` | every acting face in a close or medium shot: not frozen, blinking at a human rate, showing the emotion and looking at the target its beat or line declares, big enough to read, no change made in one frame (POP), on a head that does not move (STILL) or behind a hand, a prop or hair (OCCLUDED), and brows, lips and whites that stand off the skin on the drawn frame (CONTRAST) (`facial-acting`; `window.pilot.faceReport`). A film with painted faces and no `faceScript` is read for expressions held through a whole shot (HELD), and gets no `clean` |
| `check-film-outfits.mjs <page> [--from= --to= --all]` | no clothing layer flush with the one beneath it on any actor, as posed in each shot, and no flat part (a frog's foot, a decal: no thickness) lying in the plane of the ground the actor stands on unless it is drawn a depth step over it, nor a box of no thickness lit as its underside (flicker; `src/outfitLayers.js` `layerConflicts`, `flatFindings`) |
| `check-film-surface.mjs <page>` | the surfaces of the figures held to the reference's numbers, shot by shot: noisy or speckled skin, cloth and hair, surfaces too flat to read (`character-surface`); reported, not a gate |
| `check-film-swords.mjs <page> [--from= --to= --scene=]` | every declared sword or axe blow: the weapon in the hand, the striker facing his man and within reach, the arm swinging through, the chest turning or the feet stepping; and no army in the melee standing still waving its arms |
| `check-film-horses.mjs <page> [--from= --to= --scene=]` | hooves, seats, reins and falls of every horse and rider (`horse-riding`) |
| `check-film-archery.mjs <page>` | every declared arrow shot: on the string until the release, the target seen before it, drawn to the anchor and aimed, a bow's speed, on its cue, and in what it hits (`archery`; `window.pilot.checkArchery`) |
| `check-film-drums.mjs <page> [--before --query= --json=]` | every drum played, not waved at: each stick on the skin at the time of its sound and in its fist, a rebound and a whip, an arm that is not swung from the shoulder, a body that plays the beat, no two drummers in step like copies, no drummer filmed from behind (`drumming`; `window.pilot.checkDrums`, `cineDrum.js` `auditDrumming`); `--before` reads a skill test's "before", which must be named |
| `check-film-pace.mjs <page> [--from= --to=]` | everyone walking slower than 0.7 m/s for 1.5 s or more, legs swinging: a creep that reads as slow motion; uses `pilot.poseAt` where the film has it |
| `check-film-acting.mjs <page> [--from= --to= --report --before]` | no named actor standing upright and symmetric for 2 s or a statue for 8 frames, nobody of a group in step, no boot or knee under the ground, every declared action with an anticipation, a strike of at most 5 frames, a pose that is held, goes on living (no 8 dead frames), stands 31 frames at most and is shown to the lens (0.7 of the weapon's length), every declared landing squashed and its fall spread across the view (`body-acting`; the film exposes `pilot.checkActing`; a film that does not is checked for stiff stands among `pilot.cast`). `--before`: the stretches a film shows without the skill, where it must find faults |
| `find-popins.mjs <page> --nodraw [--from= --to= --out= --pairs=4 --pair-at=t,.. --all]` (on the bundle: `on-bundle.mjs`) | every frame: each drawn figure (by uuid) and each instance of every instanced mesh (by position) in the lens's frame, matched to the next frame; a man drawn at N and not at N+1 inside a shot (vanish), the reverse (pop-in), gone for a few frames (blink), and across a cut a place both lenses see that has a man on one side only (cut-vanish, cut-pop-in); writes `popins.json` and frame pairs of the worst. No hook in the clip; 10-40 ms a frame (general guideline "Nobody vanishes or pops in") |
| `check-film-occlusion.mjs <page> [--from= --to= --near= --max=]` | the start, middle and end of each shot: how much of the frame is covered within 1.4 m of the lens (`pilot.nearCover`, `src/cinema/cineOcclusion.js`); the quick companion of `check-film-crowdcam.mjs` |
| `check-film-framing.mjs <page> [--from= --to= --top=]` | every spoken line at three moments: the speaker's head cut by the top of the frame (a crown or hat included) or his back to the lens for the whole line, and any big head cut in the middle of a shot (`pilot.framing`, `src/cinema/cineFraming.js`); found by the critics three rounds running in episode 2 |
| `check-film-flicker.mjs <page> [--times= --size= --depth=]` | clothing and armour pieces whose pixels change hands in an id pass (z-fighting), from the film camera and close views at grazing angles (`pilot.flicker`, `src/cinema/cineFlicker.js`) |
| `check-film-look.mjs <page> [--from= --to= --stills= --json= --query=look=off --theater]` | the look of every shot, drawn with the cinematic renderer and measured (`pilot.lookProbe`, `src/cinema/cineLook.js`): too dark or washed out, crushed blacks, one colour temperature only, too few hues, a face in shadow, a subject that merges with its background, a rim with no source behind it, a subject burnt white, no depth of field in a close shot (`cinematic-look`); `--theater` measures the picture a Theater bundle plays; `--query=look=off` draws the film without its looks, which must not come out clean |
| `measure-look.mjs <image or video> [--t= --crop= --rect=name:x,y,w,h --rects=file.json --judge]` | the same measurements on any picture: a reference frame, a rendered still, a frame of a finished film; `--judge` holds it to the look check's limits |
| `check-film-heights.mjs <page> [--from= --to=]` | no person, horse or mob rises or drops more than 0.3 m in one frame (a block or plant under the feet), unless thrown, flying or mounting |
| `check-film-grips.mjs <page> [--from= --to= --step=0.1 --grip=0.16 --handle=0.16 --boxes]` | every held object (sword, spear, staff, shield, cup) clear of its holder's body: no blade turned back through the forearm or chest. It tests the prop's own vertices (a plain box every 10 cm over its faces) against limbs where they are bent, joints included, every 0.1 s; the handle below the fist is allowed 0.16 m (`--handle`), and a second fist on the same hilt is a grip (`--boxes`: the older test of bounding-box corners against unbent boxes). **And every held thing the right way round** (general guideline 6; `src/cinema/cineHeld.js`), on every frame: `edge-backward` (carried, an axe's edge faces back up its holder's forearm, or at his chest or face), `back-first` / `flat-first` (a blow led by the back of the head or the flat), `wrong-end`, `upside-down`, `unmarked` (an axe, hoe, scythe or sabre that declares no working side: read from its shape instead), `mismarked`. `--only=facing` or `--only=through` runs one pass; `--query=held=asbuilt` loads the film with the builder's turn switched off (the fault on purpose: the check must find it) **And every upright thing's head end up** (`--only=upright`, added 2026-12-04 after the user saw a sceptre held upside down in clip 6): a sceptre, staff, rod, torch, banner pole, crook or lantern pole in a hand, on every step (`--upStep`, 0.1 s), is reported when its head end (local +Y) is below its grip (world-up component under `--upLimit`, -0.2); a holder lying down, or a moment the page lists in `window.pilot.gripsAllow = [{ who, prop, from, to, why }]`, is not reported. **And every held thing in its fist** (`not-in-fist`, added 2026-12-15, B-36: no part of it within 3 cm of the hand's own box, `src/cinema/cineGrip.js`; `--only=fist` runs it alone every 0.1 s, `--fistFps=30` every frame, `--json=<file>` writes the findings; a small thing of the world in a fist that declares no holder, `userData.heldBy`, is printed as a NOTE). **Every clip with a held prop runs `check-film-grips` before the user sees it.** |
| `grip-sweep.mjs --ep=<episode dir> --page=<page with {NN}> --out=<dir> [--clips= --lanes=3 --lens-only]` (or `--skilltests=<menu-bundles dir>`) | the scout's GRIP, WORN, INTO, SUNK and FLOAT over every clip's Theater bundle of an episode (or every skill test's), posed and never drawn, every 0.1 s, for the people in the picture: one `GRIP.md` (when, which shot, who, what, how far) and a json a clip; and its JITTER, STOP and FROZEN over the lens and the bodies of every frame: one `JITTER.md` and a `<clip>.lens.json` a clip (`--lens-only`: the lens alone; `--report` judges the lens jsons again). Start it detached; it ends with `ALL DONE`. `on-bundle.mjs <bundle> film/scripts/grip-sweep.mjs <page> --look --at=<t> --who=<a,b> [--fist=R] [--alone] --out=<dir>` draws a figure close from three sides with the page's own renderer, to see a finding (B-36, B-37, B-38) |
| `heavy.mjs <command...>` | **retired 2026-12-07** (the user: "completely remove the use of heavy.js. All jobs should be submitted as detached process. User is repsonsible for making sure there is enough memory"; `AGENTS.md`). It now runs its command at once, as a pass-through for scripts that still call it; start every job as a detached process instead. Wherever a guide says "through `heavy.mjs`", read "as a detached job". The queue it had is in git history (commit a2eec2c) |
| `on-bundle.mjs <bundle-dir> <check-film-…mjs> <page.html> [the check's flags]` | runs any film check unchanged on a built Theater bundle instead of the page's sources: about a minute with the load instead of 3-20 (its `vite` swapped for a static server over the bundle; the page as the source page runs it, the bundle's Theater config left out; a repo module the check imports into the page bundled on request by rolldown, cached in `node_modules/.on-bundle-cache/`, on the page's own three, `pilot.THREE`). Same findings line for line ("Running the checks fast"); a bundle older than its sources is said so and not recorded in `checks.json`. Through `heavy.mjs` |
| `scout-shots.mjs <bundle-dir> <out-dir> [--quality=fast\|cinema] [--at=mid\|start,mid,end] [--from= --to=] [--play=off] [--glare=off] [--glare-limit=0.14]` | fails at once (exit 2) when the clip does not start (the page's alert, or an uncaught error with no player 20 s later); then one frame a shot of a built bundle, drawn as the Theater plays it, before any full frames; then Play from the first frame, whose clock must move 0.35 s in 15 s, with sound (a `PLAY` finding otherwise). It writes `contact.jpg` (1920 px wide, each tile with the shot's name, its time and its findings), `report.json`, and a line per finding for every cast member in the picture: its body in a solid block (thigh, chest, head), its head out of the picture while its body is in it, within 0.58 m of another person or a crowd copy; `clean` or the count. About 30 s for a 42 s clip in Fast. Through `heavy.mjs` |
| `theater-samples.mjs <bundle> <outDir> --name=<NAME>` | draws a skill test's Theater bundle at 30 fps into `frames30/`, a sheet for each chapter and a chapter index (`NOTES.md`, or `NOTES.generated.md` beside a pointer): the samples in `outputs/references/skill-tests/<NAME>/` that a scene is held to, act by act, described by hand in `film/references/skill-tests/<NAME>/NOTES.md` (`guides/SKILL_BUILDER_CRITIC.md` section 7, `BUILDER_CRITIC.md` section 1); run through `heavy.mjs` |
| `shot-sheets.mjs <samplesDir> [--out=<dir>] [--title=<text>]` | one sheet per shot (9 frames, 3 x 3, the film time burnt in) and `SHOTS.md`, from what `theater-samples.mjs` drew (it writes `shots.json`, the shot of every frame); the frames a critic reads (`guides/SKILL_BUILDER_CRITIC.md` section 6); ffmpeg only |
| `parity-sheets.mjs <pairs.json> [--out=<dir>] [--title=<text>]` | a film's shots against the skill-test scenes they are modelled on: the film's frames on top, the model scene's from `outputs/references/skill-tests/<SKILL>/frames30/` below, and `PARITY.md`; is each scene at its skill's level (`outputs/skill-tests/SKILL-PARITY-LOOP.md`); ffmpeg only |
| `skill-share.mjs <clips dir> [--out=<SHARE.md>] [--opps=<scene-max dir>] [--audit=<AUDIT.md>] [--json=] [--clips=1,10]` | the skill share of a film's clips, counted from their plans: each shot's mark (`film/guides/SKILL_CALLS.md` rule 0: `copy of <TEST> <S-id>`, `lens of`, `crowd`, `invented: why`; the newest round's row for each shot of `timeline.js`, older looser forms read too) tallied per clip as copies / shots; every invented shot with its reason; every menu row (and scene-max OPPS row, captions-audit proposal) not made, grouped by reason (dear, the story, a technical block, time). Writes `SHARE.md`; no page |
| `parity-from-plan.mjs <page> <bundle-dir> <ANNOTATED_STORY.md> [--out=<dir>] [--shots=a,b] [--fracs=.12,.5,.88] [--verdicts=<json>] [--list] [--no-wait]` | a parity sheet for every shot the plan marks `copy of <TEST> <S-id>`: the shot's start, middle and end from the bundle (ONE detached page load, `on-bundle.mjs`, log `<out>/film/frames.log`; a frame drawn from the same bundle build is not drawn again, a shot the bundle lacks gets no sheet; a shot named as one of the test's moves, `rank` under `copy: ARCHERY S3`, is compared with that move) over the same fractions of the test scene (`menu.json`, the tests' CUT ids; `frames30/`), through `parity-sheets.mjs`; `PARITY.md` with a "Falls short" column for the line a person writes after looking (the lens, the timing, the pose, missing detail, or as good). Default out `outputs/<film>/build-critic/<clipNN>/parity/` |
| `probe-film.mjs <page> [query] [t1,t2..] [dir]` | stills at given times, and how long each takes |
| `scout-camera.mjs <page> <candidates.json> <outDir>` | candidate cameras (`{ t, pos, look, fov, rel }`) measured for what blocks the lens, with a still of each: place cameras from what they see (`pilot.viewFrom`) |
| `acting-strip.mjs <study.mjs> [names] [--out=]` | every frame of a body performance as a sheet, **without a browser**: box figures on the real rig holding the game's item sprites, drawn by a software rasteriser through the study's cameras (`guides/BODY_ACTING.md` §5; example study `guides/tests/BODY_ACTING/study.mjs`, which also checks held things and weapons under the ground at every frame) |
| `face-sheet.mjs <cast module.js> <out.png> [--who= --views= --emotions= --strip=]` | a figure's head, close, in every emotion and from the angles a film shoots it (front, three-quarter, low, grazing), or 16 frames through one change of expression; loads the cast only, in seconds (`guides/FACIAL_ACTING.md` section 2; page `face-sheet.html`) |
| `film-pose-study.mjs` | pose studies of two fighters (side/top views) plus automated telemetry (head-lock angle, leg spread, overlap, sightline occluders) |
| `eval-film.mjs <page> <file.js> [query]` | run a script in the page (pilot ready) and print what it returns; images it returns are saved |
| `film-keyframes.mjs`, `film-comic.mjs` | key frames; the whole film as a comic and animatic |
| `film-set-map.mjs <page> --x= --z=` | a map of a set's blocks, to stage round them |
| `ground-map.mjs <page> <x0> <z0> <x1> <z1> [scene]` | the ground height over a rectangle as a text map (one character a block), to place a walk where people can stand |
| `review-video.mjs <page> <outDir> [--seg= --fps= --only= --audio=]` | the film as the viewer sees it, in segments of mp4 with stills every 0.5 s, for a critic who watches video (`outputs/broken-blocks/CRITIC.md`) |
| `critic-round.mjs <episodeDir> <round> [--changes=]` | a critic round with Gemini in the Antigravity CLI: four part critics on the review video, then a lead critic who writes `reviews/review-NN.md` |
| `build-theater.mjs <page> --out=<dir>` | packages any film (or `--from/--to` clip) into a self-contained real-time Interactive Theater Mode web movie in seconds (`watch-theater.cmd`, streaming `soundtrack.mp3`, HTML subtitles, chapter scrub bar, pause-to-orbit 3D cam) |
| `build-theater-clips.mjs <page> --out=<dir> [--audio=<wav>]` | a film as Theater Mode clips of 30-60 s in story order, cut on shot boundaries and never inside a spoken line, each building only what it shows: the standard way to review a film (`guides/THEATER_MODE.md`, "A film as clips") |
| `build-inspectors.mjs <film> --out=<theater_mode_clips> [--only=cast|structure] [--check]` | a film's cast page (`cast.html`: every figure as the film makes it, its face in every emotion, its head turned through its range) and structure page (`structure.html`: the film's structures, each alone, with a cut-away), each one HTML file that opens with a double-click ("Every film has a cast page and a structure page") |
| `check-theater.mjs <bundleDir>` | a built Theater Mode bundle as a viewer meets it: every file that fails to load (a missing texture pack turns blocks into flat colours), seconds to the first playable frame, frame cost |
| `check-theater-draws.mjs <page \| bundleDir>` | what every shot costs to draw in Theater Mode, counted at the WebGL calls: draw calls, uniform uploads and program switches a frame, the figures in the shot and the most draws one of them takes; names every shot over the budget (700 draws a frame, 60 a figure: `DRAW_BUDGET` in `src/cinema/cineCompact.js`); `clean` before a bundle goes to review |
| `check-theater-shimmer.mjs <page \| bundleDir> <outDir> [--shots=a\|b] [--fps=240,30] [--regions= --exp= --timing]` | stripes and crawl in Theater Mode, measured: 31 frames in a row in every shot, Fast and Cinema, the mean of \|f0 − 2 f1 + f2\| at steps of 1/240 s (and 30 fps for the record), the share of the frame that flickers and a heat map per shot; experiments made in the page one at a time and frame times turn about; a moving shot over 2.3 levels or 3 % fails, and so does a 32-px tile over 6 levels, or (Fast) a tile whose picture differs by over 10 levels from the same frame drawn at 3× (moire: `<shot>-alias.png`) (`THEATER_MODE.md`, "Shimmer"); `clean` before a bundle goes to review. Its test reel: `shimmer-reel.html` (`film/shimmer-reel/shimmerReel.js`, the places that crawled, only the lens moving) |
| `theater-both-ways.mjs <page \| bundleDir> <outDir>` | a film page or a bundle drawn both ways in ONE page load, its figures' own pieces and compact (`cineCompact.js`), turn about: ms a frame with the GPU waited for, draw calls, the slowest shots by pass, frames compared pixel by pixel with enlarged crops, paused frames, a screenshot of every shot, and every shot played by the Theater both ways (frames drawn a second) |
| `theater-passes.mjs <page \| bundleDir> <out.txt> --shots=…` | what the shadow map, the lit air, the lens's blurs, bloom and the figures each cost inside a playing Cinema frame: the same frames with one pass left out, turn about |
| `theater-motion.mjs <page \| bundleDir> <outDir> [--from= --to= --control]` | compact figures checked in motion: every frame drawn as the Theater plays it, a run with the figures' own pieces and the same run compact, compared frame by frame; a frame far from its shot's usual difference (a piece missing or popping for a frame) is written out as a picture; `--control` draws the own pieces twice, to tell a film's own frame-to-frame state from compact's |
| `theater-switch.mjs <page \| bundleDir> <out.md> --a=<js> --b=<js>` | any run-time switch measured both ways in ONE page load: posing ms, frame ms, every shot played, and the middle frame of each shot both ways pixel by pixel (the fast layers watch: `window.pilot.watch`) |
| `export-soundtrack.mjs <page> <out.wav>` | the film's soundtrack rendered once, only when the user asks for sound in Theater Mode (then `build-theater.mjs --audio`) |
| `export-soundtrack-fast.mjs <page> <out.wav> [--seg=30] [--pages=2]` | the same mix in 30 s segments, each with only its own cues connected: minutes instead of hours for a long film (`SOUND_EFFECTS.md`, "Mixing a long soundtrack fast") |
| `split-voice.mjs <audioDir> <id> <newId>=<text> ...` | cut a voiced line into one clip per sentence at its pauses, with manifest entries (`--dry` first) |

Rendering and voices stay in `scripts/`: `scripts/render-film.mjs --movie=<film>` (renders, encodes, `--redo`,
`--from/--to` clips) and `scripts/narrate-claude.mjs <film> --tts=gemini` (voices the lines through OpenRouter; the model and voice for each character: general guideline 14). Every check loads the
film page through Vite and headless Edge; run long checks and renders detached (`Start-Process`) so they survive.

## Films

| Film | Page | Code |
| --- | --- | --- |
| *The Age of Broken Blocks*, episode 1: *Ashes of the Oath* | `broken-blocks-gemini4.html` (an earlier version: `broken-blocks-1.html`, `src/cinema/brokenFilm.js`) | `src/cinema/broken-blocks/episode-1/brokenFilmGemini4.js`, `brokenCastGemini4.js`; story `src/cinema/BROKEN_BLOCKS_STORY.md`; its Theater clips in `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/` |
| *The Age of Broken Blocks*, episode 2: *The First Hegemon* | `broken-blocks-2.html` | `src/cinema/brokenFilmEp2.js`, `brokenCastEp2.js`; story, battle design and work queue in `src/cinema/broken-blocks/episode-2/` |
| *The Age of Broken Blocks*, episode 3: *The First Hegemon* (started afresh 2026-12-14; the user: "completely discard any existing implementation/output for episode 3 and start fresh") | clips, not yet made | story, review, continuity and plan in `src/cinema/broken-blocks/episode-3/`; output `outputs/broken-blocks/episode 3 - The First Hegemon/`. **Discarded, never opened:** the old *Cracks in the Gold* (`broken-blocks-3.html`, `src/cinema/brokenFilmEp3.js`, `brokenStoryEp3.js`, `brokenSetsEp3.js`, `brokenCastEp3.js`, `outputs/broken-blocks/(old) episode 3 - Cracks in the Gold/`) |
| *The Warring States, episode 1: The Beacon Fires* (烽火戏诸侯) | `warring-states-1.html` | `src/cinema/warFilm.js`, `warStory.js`, `warCast.js`, `warSets.js`; story `src/cinema/WARRING_STATES_STORY.md` |
| *Room 309: The Iron Door* | `iron-door.html` | `src/cinema/ironFilm.js`, `ironStory.js`, `ironCast.js`, `ironSets.js`, `ironFight.js`; story `src/cinema/IRON_DOOR_STORY.md` (in Chinese: `IRON_DOOR_STORY.zh.md`) |
| the test reel of the cinematic renderer | `test-reel.html` | `src/cinema/reelFilm.js` |

The episodes of *The Age of Broken Blocks* stay as they are until the skills are finished; a skill is adopted in an
episode only after asking the user. Output goes to `outputs/<theme>/<film>` (`scripts/outputDirs.mjs`); nothing under
`outputs/` is committed. The series' guidelines are `src/cinema/broken-blocks/GUIDELINE.md` and `COMIC_GUIDELINES.md`.
References studied for craft (never copied) are in `outputs/references/`; the notes on them are in `film/references/`.
