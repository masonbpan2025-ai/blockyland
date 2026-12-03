# Films: where everything is

One place to start for making a Blockyland film. The film code lives in `src/cinema/` (the pages import it, so it stays
where Vite serves it); the guides that say how to make films, the skills' tests, and the tools that check and probe
films live here in `film/`.

- **The first rule: the game and the skills before anything new.** Read it before you make anything for a movie.
- **What goes where**: `film/` is for what every movie shares; a movie's own code and assets are in its own directory.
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
2. **Every action, camera shot and light comes from a usable skill** ("Skills you can use in a movie"): a fight from
   `sword-fight`, a pose or a move from `body-acting`, a face from `facial-acting`, an archer from `archery`, a rider
   from `horse-riding`, a lens, a cut or slow motion from `camera-shots`, the light from `cinematic-look`, all built
   with their modules' calls, never typed by hand.
3. **Anything made by hand is justified before it goes in a clip.** Each movie keeps `INVENTIONS.md` beside its code
   (episode 1: `src/cinema/broken-blocks/episode-1/INVENTIONS.md`), with one row for each thing made by hand (a model,
   a prop, a move, a camera move, an effect). A row says:
   - what it is and where it is built;
   - what was looked for in the game (the item, the block, the mob, the file) and in the skills (the guide and its
     module);
   - why none of them fits.
   A thing on screen that is made by hand and has no row is replaced by the game's or the skill's.
4. **When a review finds an invention** (the user's piglin axe), replace it with the game's, look for the same mistake
   everywhere else in the movie, and add the rest to `INVENTIONS.md`'s "not yet checked" list. Then work through that
   list.
5. **The example to follow: a battle is filmed as single fights, so the skills can make it** (general guideline 12).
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
- **In the movie's own directory**: everything made for that one movie, and every page that shows it. For
  *The Age of Broken Blocks* episode 1 that is `outputs/broken-blocks/episode 1 - Ashes of the Oath/`: its Theater
  clips (`theater_mode_clips/`), its cast and structure pages beside them (`theater_mode_clips/cast.html`,
  `structure.html`), renders, soundtrack, stills, studies and records. A new movie gets its own directory under
  `outputs/<theme>/` (`scripts/outputDirs.mjs`) before anything is made for it.
- **A movie's source code** (its scenes, story, faces, fights, and the indexes its cast and structure pages read) is in
  a committed folder of its own, `src/cinema/<series>/<episode>/` (the user's choice, 2026-11-27: `outputs/` is never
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

## Making a movie clip by clip

**A movie is made as clips, and each clip sets up only its own scene** (the user, 2026-11-27: "Using clip should be
the new standard for making movie. Just like making movies in real life, when filming a scene, we should only setup the
background, people, tools, etc related to the scene, instead of setting up the entire world that has everything in
it. This way each clip can be much faster and use less resources.").

- **A clip** is 30-60 s of the movie, in story order, cut on a shot boundary and never inside a spoken line. The movie
  is its clips one after another. `film/scripts/build-theater-clips.mjs` plans the cuts and builds each clip as a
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

## From a plain story to code: the annotated story comes first

**The rule** (the user, 2026-12-01): when a movie, a clip or a test film is built from a plain text story, an **annotated
story** is written first, before any code for its Theater Mode. The annotated story is the implementation plan, and
the code builds what it says. How to write one: `guides/CREATE_ANNOTATED_STORY.md`.

- **The three pieces, in this order:**
  1. **`STORY.md`:** the plain story. Who, where, what happens, in what order. No cameras, no skills, no code.
  2. **`ANNOTATED_STORY.md`:** the plan written from it. In time order, every shot gets:
     - its camera;
     - what is in view;
     - who is in focus, doing what, with what face;
     - which skill scene stages it, and with which calls;
     - the arrows and effects;
     - what must be on the frames before it counts as done.
  3. **The code** that builds the Theater Mode bundle from the plan.
- **A story told in several clips:** each clip gets its own `STORY.md`, its own `ANNOTATED_STORY.md` and its own code,
  in that order. The three live together in the clip's folder, in the movie's own directory (`film/` holds only what is
  general). A skill test keeps its pair in `guides/tests/<NAME>/`.
  - A clip's `story_brief.md` (written by `build-theater-clips.mjs`) is a summary of what was built. It is not a
    substitute for the clip's `STORY.md` or its plan.
- **The annotated story and the code are one piece, always in sync.** The plan says what the code does, shot by shot.
  The code does what the plan says. A change to one is a change to both, made at the same time:
  - a shot moved, a lens changed, a figure added, a face's beat retimed;
  - a fix from a review, from the user's notes or from a check.
  The code never drifts from its plan, and the plan never describes code that no longer exists.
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
  what its shoulders wear, and any fault in its face's design. A figure is built when it is first chosen.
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
  `AGENTS.md` requires before a render.
- A skill becomes usable when its test is in `film/guides/tests/<NAME>/`, and stops being usable when its test is
  removed (the user removed the tests of `character` and `army-rush-battle` on 2026-11-27). Move its row between the
  two tables in the same change.

### Skills you can use in a movie

The user's review of 2026-11-27 ("sword fight, fight basic, cinematic look, character-surface, facial-acting are
good"; later the same day: "only army-rush-battle and magic-vfx are not done") closed every skill in this table. The tests are in `film/guides/tests/`: double-click `watch-theater.cmd` in the bundle to watch one.

| Skill | Use it for | State (2026-11-27) | Its test |
| --- | --- | --- | --- |
| `archery` | an archer, a bow, a volley, a single arrow, a target brought down by arrows | **closed by the user** ("ARCHERY looks fine") | `ARCHERY/skilltest-archery-theater` |
| `horse-riding` | a horse, a rider, mounted archers, cavalry, a charge, getting on and off, a fall from the saddle | **closed by the user** ("HORSE_RIDING is good"); round 03 adds a quick wartime mount and dismount | `HORSE_RIDING/skilltest-horse-riding-theater` |
| `cinematic-look` | the light and colour of every shot: `natural` by default, a named look only on a very good match | **closed by the user** ("CINEMATIC_LOOK is good") | `CINEMATIC_LOOK/skilltest-cinematic-look-theater` |
| `facial-acting` | close and medium shots, dialogue, reactions, looks, a change of feeling; designing a face | **closed by the user** ("facial-acting ... good") | `FACIAL_ACTING/skilltest-facial-acting-theater` |
| `character-surface` | skin, cloth, hair, armour, helmets, hoods, glowing trims; an army's look | **closed by the user** ("character-surface ... good") | `CHARACTER_SURFACE/skilltest-character-surface-theater` |
| `camera-shots` | placing and cutting shots, the lens, shake, hit-stop, slow motion, the archer's shot | **closed by the user** (its fight basics: "fight basic ... good") | `CAMERA_SHOTS/skilltest-camera-shots-theater` |
| `camera-shots`: a large group | the big view of a host (standing, rushing, riding, fleeing, marching) and the switch from it to at most five in focus (`CAMERA_SHOTS.md` 20b; `src/cinema/cineCrowdShots.js`) | built 2026-11-30; the user on its Theater bundle: "looks reasonable"; no critic and no checks were run; its scenes S1-S12 at 30 fps: `outputs/references/skill-tests/CROWD_SHOTS/NOTES.md` | `CAMERA_SHOTS/skilltest-crowd-shots-theater` |
| `body-acting` | poses and timing: a stance, a raise, an order, a reach, a swing, a dodge, a fall, a landing, a rank, a run | **closed by the user** (its fight basics: "fight basic ... good") | `BODY_ACTING/skilltest-body-acting-theater` |
| `sword-fight` | two figures fighting with swords or shields | **closed by the user** ("sword fight ... good", its sixth build) | `SWORD_FIGHT/skilltest-sword-fight-theater` |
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
- **Test**: `skilltest-body-acting.html` (`bodyActingFilm.js`, `bodyActingBasics.js`, `bodyActingMoves.js`,
  `bodyActingStory.js`) and `film/guides/tests/BODY_ACTING/study.mjs`.

#### `sword-fight` (`film/guides/SWORD_FIGHT.md`)

- **Read first**: the user's review of 2026-11-27 and "Known limits after round 03" at the top of the guide, and
  `AGENTS.md`, "Fight scenes". The rules: a sword fight is swings, not thrusts (at most one blade blow in seven a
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
| `army-rush-battle` | `ARMY_RUSH_BATTLE.md` | not done: being built (started 2026-11-27, 17:51, after the user cleared the sword fight); its old test was removed by the user, and a new one goes in `tests/ARMY_RUSH_BATTLE/` | its study of the reference: `outputs/skill-tests/army-rush-battle/round-01/REFERENCE.md` |
| `story-consistency` | `STORY_CONSISTENCY.md` | no test; on hold | general guideline 3; `check-film-story --still` must say `clean` before a render |
| `sound-effects` | `SOUND_EFFECTS.md` | no test; on hold | `check-film-sound`: no video-game sounds |
| `drumming` | `DRUMMING.md` | no test; on hold | |
| `magic-vfx` | `MAGIC_VFX.md`, being written | not done: being built (started 2026-11-27, 17:51); its test goes in `tests/MAGIC_VFX/` | its study of the reference: `outputs/skill-tests/magic-vfx/round-01/REFERENCE.md`; fireballs and blasts: `src/cinema/cineFireball.js` (general guideline 1) |

**Removed** (the user, 2026-11-27: "git rm war-animation and character. They are not needed now"): the
`character` and `war-animation` skills, their guides, and `character`'s test film. What `character` held for every
film stays: general guidelines 2 (routes) and 6 (held things the right way round), and `check-film-motion`,
`check-film-bodies`, `check-film-outfits` and `check-film-grips --only=facing` must say `clean` before a render.

### How to use a skill

1. **Check that it is in "Skills you can use in a movie".**
2. **Load it.** In Claude Code, type its name as a command (`/archery`, `/horse-riding`), or ask for that kind of
   scene and Claude Code loads the skill whose description matches. Outside Claude Code, read its skill file and guide.
3. **Read "Known limits" at the top of the guide.** They say what the skill still gets wrong.
4. **Watch its test.** Double-click `watch-theater.cmd` in the test's bundle and pause on frames. The test's code in
   `src/cinema/skillTests/` is the worked example to copy from.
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
or an effect, look for it in the game (`AGENTS.md`, "Where things live").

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
| bows that shoot | `src/cinema/cineArchery.js` (`archery`: an archer built to draw, shots timed from their cue, arrows in what they hit); the older `src/cinema/cineBow.js` (a drawn string, arms solved to the target on foot or in the saddle) | a bow held like a stick, an arrow thrown |

When the game's version doesn't fit a shot, extend it there, or wrap it in `src/cinema/`, rather than writing a second
version. A film may *add* to the game (a face that acts, a bendy elbow, a camera), but a thing the game already has
should be that thing on screen.

One exception is sound. The game's sounds are synthesised (`src/audio.js`), and films never use them: the user rejects
"video game" sound (`check-film-sound`).

### 2. Movement comes from routes, never from straight lines

- Plan every route through the set with the pathfinder, and let the route drive the body (`cineGait.js`): facing, gait,
  steps.
- Map the blocks around a scene (`film-set-map.mjs`, `ground-map.mjs`) and keep bodies clear of solid props.
- Something that passes through a solid object must break it on screen, and it stays broken.

### 3. The picture shows what the words say

- Every action in a line is acted out on screen while it is said.
- Every line that states an action (strike, chase, flee, shoot, ride) declares a claim that `check-film-story` can
  test. A line with no claim is not checked.
- The order of events follows the words: a setup line ends before its action, and an effect comes after its cause.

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
  say `clean: everything held is the right way round` before a bundle or a render. It reads where an edge faces, not
  the picture: one still of every held thing, in each hand that holds it, is still looked at. A crowd is read only
  when the page lists its templates (`window.__heldTemplates = [{ name, fig }]`).


### 7. Output and git

- Renders, stills, references and logs go under `outputs/`, which is never committed.
- Run long checks and renders detached, one heavy process at a time (`film/scripts/heavy.mjs`).

### 8. The head turns above what the shoulders wear

A block figure has no neck, so nothing fixed to the chest rises into the space its head turns and nods in. A collar, a
scarf or a fur is a mantle under the shoulder line, and a cape hangs from under it. What stands beside the head stands
outside the circle the head's corners sweep, and what the head wears ends at the head's bottom. `neckClashes` must find
nothing. The detail, and the user's note on a fur collar "stuck in the neck": `guides/CHARACTER_DESIGN.md`, section 3.

### 9. Lords look like lords

A ruler's face is designed with authority, not as a wide-eyed child: narrower eyes, full brows, no glint, and a bearing
under every expression (`look.bearing`). His rank is in his dress and stance too. The detail, and the user's note that
the lords "looks too cute": `guides/CHARACTER_DESIGN.md`, section 4.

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

Read `run.log` from time to time. `heavy.mjs` gives the hold a slot when one is free and memory allows.

### What it saves

| Run | Before | With `--nodraw` | With the runner as well (not built yet) |
| --- | --- | --- | --- |
| motion and solids, clip 9 | 610 s | about 390 s (the two page loads stay) | about 90 s (one load of a built copy, 56-72 s, and 26 s of sweeps) |
| the whole film: motion, solids, bodies, crowdcam, story, grips, faces (clips 1-4) | about 5 h 15 min | about 1-1¼ h | about 35-40 min |

### Not built yet: one page load, a built copy

Measured, but not yet built.

- **One page load for every check.** Vite and Edge start once, the page loads once, and each check runs in it. This
  saves 3-6 minutes for every check after the first. It is planned in `outputs/test-logs/check-runner/BRIEF.md`
  (`check-film-all.mjs`), to be built after the user approves magic-vfx.
- **A built copy of the page instead of the dev server.** The page loads in 56-72 s instead of 188-369 s, with the same
  findings line for line. `vite build` takes 0.8 s.

When they are built, this section says how to run them.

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

## Tools (`film/scripts/`)

| Script | What it does |
| --- | --- |
| `check-film-motion.mjs <page> [--from= --to=]` | nobody slides, crab-walks, teleports or walks into someone; nobody appears, vanishes or pops in the camera's view |
| `check-film-solids.mjs <page> [--from= --to=]` | nothing goes through a block or a solid prop |
| `check-film-bodies.mjs <page>` | every body (actors and instanced crowds) in one piece: no head or limb floating off it |
| `check-film-sound.mjs <page> [--wav]` | no video-game sounds: no pure tone swept in pitch (a synth "boo") anywhere in the soundtrack |
| `check-film-story.mjs <page> --still [--from= --to=]` | the lines' claims are on screen (a claim tied to its words for most of the time they are said); no line over a still picture; every subtitle fits the frame; each sentence told over one scene; every action line carries a claim; every arrow in story order at a bow's speed; every horse the game's |
| `clipQuery.mjs`: `--nodraw` and `--clip` on every `check-film-*.mjs` | `--nodraw` (`drawQuery`): the film poses every frame without drawing it, 6-15 times faster with the same findings, on the checks listed in "Running the checks fast" above. `--clip`: the film sets up only the stretch the check sweeps (`--clip` takes the check's `--from`/`--to` or `--at=`; `--clip=<a>-<b>` names it); measured, it saves no time (`BUILDER_CRITIC.md`, speed-up 1). The film must read `?clip=<a>-<b>` (episode 1 of The Age of Broken Blocks does); one that does not loads in full |
| `checkStamps.mjs` | the checks' record (`outputs/<theme>/<film>/checks.json`) and the gate `render-film.mjs` puts a render through |
| `check-film-shots.mjs <page>` | lens not blocked or in a wall, speakers in the picture and not hidden, nobody floating |
| `check-film-camera.mjs <page> [--from= --to=]` | the camera work of the fights (needs `pilot.impacts()`): battle shots 1.5-2.5 s, a shake and punch-in on every blow seen, hit-stops of 2-4 frames, thrown bodies kept in frame (`camera-shots`) |
| `check-film-crowdcam.mjs <page> [--from= --to= --step=]` | no camera inside a crowd figure or an actor; no frame more than 30% covered within 2.2 m of the lens (depth render) |
| `check-film-scenery.mjs <page> [--from= --to= --scene=]` | the scene's own blocks seen from every lens: no lens inside a block, no frame filled by a wall within 3 m, no leaves across the view, nothing the scene's season forbids (`guides/SCENE_CONSISTENCY.md`) |
| `check-film-weapons.mjs <page> [--from= --to=]` | no spear, lance or other polearm in any hand or army on screen: only horse, bow and sword/axe |
| `check-film-faces.mjs <page> [--from= --to= --stats --query=]` | every acting face in a close or medium shot: not frozen, blinking at a human rate, showing the emotion and looking at the target its beat or line declares, big enough to read, no change made in one frame (POP), on a head that does not move (STILL) or behind a hand, a prop or hair (OCCLUDED), and brows, lips and whites that stand off the skin on the drawn frame (CONTRAST) (`facial-acting`; `window.pilot.faceReport`). A film with painted faces and no `faceScript` is read for expressions held through a whole shot (HELD), and gets no `clean` |
| `check-film-outfits.mjs <page> [--from= --to= --all]` | no clothing layer flush with the one beneath it on any actor, as posed in each shot (flicker; `src/outfitLayers.js`) |
| `check-film-surface.mjs <page>` | the surfaces of the figures held to the reference's numbers, shot by shot: noisy or speckled skin, cloth and hair, surfaces too flat to read (`character-surface`); reported, not a gate |
| `check-film-swords.mjs <page> [--from= --to= --scene=]` | every declared sword or axe blow: the weapon in the hand, the striker facing his man and within reach, the arm swinging through, the chest turning or the feet stepping; and no army in the melee standing still waving its arms |
| `check-film-horses.mjs <page> [--from= --to= --scene=]` | hooves, seats, reins and falls of every horse and rider (`horse-riding`) |
| `check-film-archery.mjs <page>` | every declared arrow shot: on the string until the release, the target seen before it, drawn to the anchor and aimed, a bow's speed, on its cue, and in what it hits (`archery`; `window.pilot.checkArchery`) |
| `check-film-pace.mjs <page> [--from= --to=]` | everyone walking slower than 0.7 m/s for 1.5 s or more, legs swinging: a creep that reads as slow motion; uses `pilot.poseAt` where the film has it |
| `check-film-acting.mjs <page> [--from= --to= --report --before]` | no named actor standing upright and symmetric for 2 s or a statue for 8 frames, nobody of a group in step, no boot or knee under the ground, every declared action with an anticipation, a strike of at most 5 frames, a pose that is held, goes on living (no 8 dead frames), stands 31 frames at most and is shown to the lens (0.7 of the weapon's length), every declared landing squashed and its fall spread across the view (`body-acting`; the film exposes `pilot.checkActing`; a film that does not is checked for stiff stands among `pilot.cast`). `--before`: the stretches a film shows without the skill, where it must find faults |
| `check-film-occlusion.mjs <page> [--from= --to= --near= --max=]` | the start, middle and end of each shot: how much of the frame is covered within 1.4 m of the lens (`pilot.nearCover`, `src/cinema/cineOcclusion.js`); the quick companion of `check-film-crowdcam.mjs` |
| `check-film-framing.mjs <page> [--from= --to= --top=]` | every spoken line at three moments: the speaker's head cut by the top of the frame (a crown or hat included) or his back to the lens for the whole line, and any big head cut in the middle of a shot (`pilot.framing`, `src/cinema/cineFraming.js`); found by the critics three rounds running in episode 2 |
| `check-film-flicker.mjs <page> [--times= --size= --depth=]` | clothing and armour pieces whose pixels change hands in an id pass (z-fighting), from the film camera and close views at grazing angles (`pilot.flicker`, `src/cinema/cineFlicker.js`) |
| `check-film-look.mjs <page> [--from= --to= --stills= --json= --query=look=off --theater]` | the look of every shot, drawn with the cinematic renderer and measured (`pilot.lookProbe`, `src/cinema/cineLook.js`): too dark or washed out, crushed blacks, one colour temperature only, too few hues, a face in shadow, a subject that merges with its background, a rim with no source behind it, a subject burnt white, no depth of field in a close shot (`cinematic-look`); `--theater` measures the picture a Theater bundle plays; `--query=look=off` draws the film without its looks, which must not come out clean |
| `measure-look.mjs <image or video> [--t= --crop= --rect=name:x,y,w,h --rects=file.json --judge]` | the same measurements on any picture: a reference frame, a rendered still, a frame of a finished film; `--judge` holds it to the look check's limits |
| `check-film-heights.mjs <page> [--from= --to=]` | no person, horse or mob rises or drops more than 0.3 m in one frame (a block or plant under the feet), unless thrown, flying or mounting |
| `check-film-grips.mjs <page> [--from= --to= --step=0.1 --grip=0.16 --handle=0.16 --boxes]` | every held object (sword, spear, staff, shield, cup) clear of its holder's body: no blade turned back through the forearm or chest. It tests the prop's own vertices (a plain box every 10 cm over its faces) against limbs where they are bent, joints included, every 0.1 s; the handle below the fist is allowed 0.16 m (`--handle`), and a second fist on the same hilt is a grip (`--boxes`: the older test of bounding-box corners against unbent boxes). **And every held thing the right way round** (general guideline 6; `src/cinema/cineHeld.js`), on every frame: `edge-backward` (carried, an axe's edge faces back up its holder's forearm, or at his chest or face), `back-first` / `flat-first` (a blow led by the back of the head or the flat), `wrong-end`, `upside-down`, `unmarked` (an axe, hoe, scythe or sabre that declares no working side: read from its shape instead), `mismarked`. `--only=facing` or `--only=through` runs one pass; `--query=held=asbuilt` loads the film with the builder's turn switched off (the fault on purpose: the check must find it) |
| `heavy.mjs <command...>` | runs one job that loads a film page (a check, a probe, a Theater build) in one of two machine-wide slots (two jobs at a time since 2026-11-28, shared in turns between tasks: the `outputs/<theme>/<task>` a command names; run a long hold detached, with its own progress log; holds short: `SKILL_BUILDER_CRITIC.md` section 9), waiting for a slot and 3 GB of free memory, so several agents can share the machine |
| `theater-samples.mjs <bundle> <outDir> --name=<NAME>` | draws a skill test's Theater bundle at 30 fps into `frames30/`, a sheet for each chapter and a `NOTES.md`: the samples in `outputs/references/skill-tests/<NAME>/` that a scene is held to, act by act (`guides/SKILL_BUILDER_CRITIC.md` section 7, `BUILDER_CRITIC.md` section 1); run through `heavy.mjs` |
| `shot-sheets.mjs <samplesDir> [--out=<dir>] [--title=<text>]` | one sheet per shot (9 frames, 3 x 3, the film time burnt in) and `SHOTS.md`, from what `theater-samples.mjs` drew (it writes `shots.json`, the shot of every frame); the frames a critic reads (`guides/SKILL_BUILDER_CRITIC.md` section 6); ffmpeg only |
| `parity-sheets.mjs <pairs.json> [--out=<dir>] [--title=<text>]` | a film's shots against the skill-test scenes they are modelled on: the film's frames on top, the model scene's from `outputs/references/skill-tests/<SKILL>/frames30/` below, and `PARITY.md`; is each scene at its skill's level (`outputs/skill-tests/SKILL-PARITY-LOOP.md`); ffmpeg only |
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
| `theater-both-ways.mjs <page \| bundleDir> <outDir>` | a film page or a bundle drawn both ways in ONE page load, its figures' own pieces and compact (`cineCompact.js`), turn about: ms a frame with the GPU waited for, draw calls, the slowest shots by pass, frames compared pixel by pixel with enlarged crops, paused frames, a screenshot of every shot, and every shot played by the Theater both ways (frames drawn a second) |
| `theater-passes.mjs <page \| bundleDir> <out.txt> --shots=…` | what the shadow map, the lit air, the lens's blurs, bloom and the figures each cost inside a playing Cinema frame: the same frames with one pass left out, turn about |
| `theater-motion.mjs <page \| bundleDir> <outDir> [--from= --to= --control]` | compact figures checked in motion: every frame drawn as the Theater plays it, a run with the figures' own pieces and the same run compact, compared frame by frame; a frame far from its shot's usual difference (a piece missing or popping for a frame) is written out as a picture; `--control` draws the own pieces twice, to tell a film's own frame-to-frame state from compact's |
| `theater-switch.mjs <page \| bundleDir> <out.md> --a=<js> --b=<js>` | any run-time switch measured both ways in ONE page load: posing ms, frame ms, every shot played, and the middle frame of each shot both ways pixel by pixel (the fast layers watch: `window.pilot.watch`) |
| `export-soundtrack.mjs <page> <out.wav>` | the film's soundtrack rendered once, only when the user asks for sound in Theater Mode (then `build-theater.mjs --audio`) |
| `export-soundtrack-fast.mjs <page> <out.wav> [--seg=30] [--pages=2]` | the same mix in 30 s segments, each with only its own cues connected: minutes instead of hours for a long film (`SOUND_EFFECTS.md`, "Mixing a long soundtrack fast") |
| `split-voice.mjs <audioDir> <id> <newId>=<text> ...` | cut a voiced line into one clip per sentence at its pauses, with manifest entries (`--dry` first) |

Rendering and voices stay in `scripts/`: `scripts/render-film.mjs --movie=<film>` (renders, encodes, `--redo`,
`--from/--to` clips) and `scripts/narrate-claude.mjs <film> --tts=gemini` (voices the lines). Every check loads the
film page through Vite and headless Edge; run long checks and renders detached (`Start-Process`) so they survive.

## Films

| Film | Page | Code |
| --- | --- | --- |
| *The Age of Broken Blocks*, episode 1: *Ashes of the Oath* | `broken-blocks-gemini4.html` (an earlier version: `broken-blocks-1.html`, `src/cinema/brokenFilm.js`) | `src/cinema/broken-blocks/episode-1/brokenFilmGemini4.js`, `brokenCastGemini4.js`; story `src/cinema/BROKEN_BLOCKS_STORY.md`; its Theater clips in `outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips/` |
| *The Age of Broken Blocks*, episode 2: *The First Hegemon* | `broken-blocks-2.html` | `src/cinema/brokenFilmEp2.js`, `brokenCastEp2.js` |
| *The Age of Broken Blocks*, episode 3: *Cracks in the Gold* | `broken-blocks-3.html` | `src/cinema/brokenFilmEp3.js`, `brokenCastEp3.js` |
| *The Warring States, episode 1: The Beacon Fires* (烽火戏诸侯) | `warring-states-1.html` | `src/cinema/warFilm.js`, `warStory.js`, `warCast.js`, `warSets.js`; story `src/cinema/WARRING_STATES_STORY.md` |
| *Room 309: The Iron Door* | `iron-door.html` | `src/cinema/ironFilm.js`, `ironStory.js`, `ironCast.js`, `ironSets.js`, `ironFight.js` |
| the test reel of the cinematic renderer | `test-reel.html` | `src/cinema/reelFilm.js` |

The episodes of *The Age of Broken Blocks* stay as they are until the skills are finished; a skill is adopted in an
episode only after asking the user. Output goes to `outputs/<theme>/<film>` (`scripts/outputDirs.mjs`); nothing under
`outputs/` is committed. References studied for craft (never copied) are in `outputs/references/`.
