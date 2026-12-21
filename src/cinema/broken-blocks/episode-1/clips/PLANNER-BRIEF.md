# Brief: the annotated story of a clip (clips 2-21, and 0)

*(in git since 2026-12-03, the user's order; `film/README.md`, "Where files live". The bundles, `cast.html`, `structure.html` and the stills stay in `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/`.)*

You write the implementation plan for one or more clips of *The Age of Broken Blocks*, episode 1, *Ashes of the Oath*.
The lead's message names the clips. A builder will build each clip from its plan alone.

The repository is `C:\Users\pope1\.gemini\antigravity\scratch\Minecraft_in_browser`. Below, `EP` is
`outputs/broken-blocks/episode 1 - Ashes of the Oath` (the folder name has spaces: quote it), and `N` is the clip's
number.

## What you write

- **`src/cinema/broken-blocks/episode-1/clips/clip<NN>/ANNOTATED_STORY.md`** (two digits) for each clip you are given, in git beside the clip's code. It follows the shape and the
  standard of `film/guides/CREATE_ANNOTATED_STORY.md`, all of it:
  - the header, the read-first rules and the decisions;
  - the globals and the shot list;
  - one block per shot;
  - data and pseudo-code (the cut list, the events, the `faceScript`);
  - the side-by-side sheets and the build order;
  - the user's list, the inventions and the risks.
- **Additions to the common plan.** `src/cinema/broken-blocks/episode-1/clips/ANNOTATED_COMMON.md` holds what every clip shares: the world,
  the sign conventions, the cast table, the voices, the code layout, the light per chapter, the rules. Clip 1's planner
  wrote it, and clip 1's builder owns it.
  - Cite it; don't repeat it.
  - **Don't edit it.** What your clips need that it lacks goes in a section of your plan, "Additions to
    ANNOTATED_COMMON.md": a new figure's row, a new site, a new voice line. The lead merges it.
- **Scratch.** Keep your scripts and probes in `EP/planning/clip<NN>/` (two digits).

## What you read

1. **The story.** Each clip's `src/cinema/broken-blocks/episode-1/clips/clip<NN>/STORY.md`, twice. Then the movie's `src/cinema/broken-blocks/episode-1/STORY.md`, for
   the people, the places and where the story goes. Read also the plans of the clips just before and after yours, if
   they exist, so the clips join: who stands where, what each wears and holds, the light, the last shot and the first.
2. **The method and the standard:**
   - `film/guides/CREATE_ANNOTATED_STORY.md`, in full;
   - `src/cinema/broken-blocks/episode-1/clips/ANNOTATED_COMMON.md`, in full;
   - `src/cinema/broken-blocks/episode-1/clips/clip01/ANNOTATED_STORY.md`, the movie's first plan, as a model of the form;
   - `film/README.md`: "What goes where", "Making a movie clip by clip", "From a plain story to code", "The first rule",
     the general guidelines;
   - `film/BUILDER_CRITIC.md`, which says how your plan will be judged;
   - `src/cinema/broken-blocks/episode-1/clips/BARS.md` and `NOTES.md` (the user's notes, word for word);
   - `film/README.md`'s general guidelines and skill table (the film sections of `AGENTS.md` until 2026-12-04).
3. **The skills your clips use,** each guide's "Known limits" first. The routing table
   `film/references/skill-tests/NOTES.md` sends each beat to a model scene. Cite each model scene's frames and the
   code that stages it.
   - A fight: `SWORD_FIGHT.md`, `BODY_ACTING.md`, `CAMERA_SHOTS.md` section 19.
   - Archers: `ARCHERY.md`. Riders and mounts: `HORSE_RIDING.md`.
   - Crowds and armies: `CAMERA_SHOTS.md` sections 20, 20b and 21, and the crowd-shots test.
   - Faces and dialogue: `FACIAL_ACTING.md`.
   - Light: `CINEMATIC_LOOK.md`, `natural` by default. Fire and blasts: `cineFireball.js`.
   - The first plans' lessons: `film/guides/tests/MAGIC_VFX/ANNOTATED_STORY.md`,
     `film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md`, and their `BUILD_FROM_ANNOTATED_STORY.md`.
4. **The code you may use and cite:**
   - the engine (`src/cinema/cine*.js`, `claudeDirector.js`, `claudeStage.js`, `minecraftWeapons.js`, `ironFigure.js`);
   - the closed skills' test code (`src/cinema/skillTests/`);
   - the game (`src/mobs.js` and the rest);
   - the movie's cast and world, as `cast.html` and `structure.html` show them to the user:
     `src/cinema/brokenCastGemini4.js`, `src/cinema/broken-blocks/episode-1/brokenDressGemini4.js`,
     `brokenCastIndexGemini4.js`, `brokenStructuresGemini4.js` and `src/cinema/brokenSetsGemini4.js`;
   - the clips' own code in `src/cinema/broken-blocks/episode-1/clips/`, once it exists.

## What you must not read: the old episode

**The user, 2026-12-03: "be sure to do it independently. Do not look at the old implementation. The old implementation
is flawed."**

Never open any of these, and never copy from them:
- the old film's code in `src/cinema/broken-blocks/episode-1/`: `brokenFilmGemini4.js`, `brokenStoryGemini4.js`,
  `brokenFacesGemini4.js`, `brokenGateDuel.js`, `brokenGatePairs.js`, `brokenKingFalls.js`, `brokenWallPair.js`,
  `brokenCastSheetGemini4.js`, and that folder's `INVENTIONS.md`;
- the old pages and films: `broken-blocks-gemini4.html`, `broken-blocks-1.html`, `src/cinema/brokenFilm.js`,
  `src/cinema/brokenStory.js`;
- anything in `outputs/broken-blocks/(old) episode 1 - Ashes of the Oath/`. The user's notes from it are already in
  `NOTES.md`.

If a cast figure or a set is wrong for the story, say so as a decision or a risk, for the user.

## Decisions already made

- **Each clip is its own short film**, starting at 0 s on its own clock. The movie is the clips in order.
- **Where things go:**
  - the code: `src/cinema/broken-blocks/episode-1/clips/clip<NN>.js`;
  - the page: `broken-blocks-1-clip<NN>.html` at the top of the repository;
  - the plans: `src/cinema/broken-blocks/episode-1/clips/clip<NN>/STORY.md` and `ANNOTATED_STORY.md`, in git;
  - the bundle: `EP/theater_mode_clips/theater<N>/`, always built with `--in-place`;
  - all as `ANNOTATED_COMMON.md` says.
- **A clip builds only its own set:** the chunks its cameras see, the figures in its shots, their props and mounts.
- **The voices are the recordings already made**: `public/cinema-broken-g4/audio/<id>.wav`, with `manifest.json` beside
  them. A line marked **changed** or **new** in the story is not recorded yet.
  - Time it from the words: about 2.6 English words a second at the line's delivery. Mark the time NEW.
  - List the line under "To record", with its voice id and its delivery.
- **No soundtrack is made by default.** Plan the SFX, AMBIENCE and MUSIC cues as data with their times.
- **The game first,** then the closed skills. Anything made by hand gets the smallest form and its row in the
  inventions.
- **The light is `natural`**: the scene's own light. A named look only when the story's setting matches it very well.
- **Clip 0, the cold open,** is cut from the siege clips (15-17). Its plan reuses their staging and says which shot of
  which clip each moment repeats.

## How you work

- **No page loads, no edits under `src/`.** Run only node scripts with no browser: probes of heights and sites, lens
  projections, the cut list, the clocks, the battle run forward.
- **Every number is measured or marked NEW,** with the rule the builder uses to settle it.
- **Where the code and this brief disagree, the code wins.** Say so in the plan.
- **Time:** about 45-75 minutes a clip.

## When you finish

Reply with a short report for each clip:
- the shot count and the exact length;
- what you decided that the story left open;
- the inventions, and the risks;
- your additions to `ANNOTATED_COMMON.md`;
- the lines still to record;
- anything in the cast or the world that is wrong for the story and needs the user.
