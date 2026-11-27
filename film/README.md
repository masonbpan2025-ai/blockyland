# Films: where everything is

One place to start for making a Blockyland film. The film code itself lives in `src/cinema/` (the pages import it, so
it stays where Vite serves it); the tools that check and probe films, and the guides that say how to make them, live
here in `film/`.

## General guidelines for making a film

These hold for every Blockyland film. The detailed rules for each kind of scene are in the skills below. The general
rules are in `src/cinema/CINEMA_GUIDELINES.md`, and Agent Arena films follow `src/cinema/ARENA_FILM_GUIDELINES.md`.

### 1. Use the game's own assets and logic before building anything

The films are set in the game, and the game already solves most of what a film needs. Something a film builds from
scratch looks wrong next to the real thing, and it has none of the game's checks. Before building a model, a movement
or an effect, look for it in the game (`AGENTS.md`, "Where things live").

What each film need is already solved by:

| A film needs | The game already has | Not this |
| --- | --- | --- |
| a horse, a wolf, a skeleton, any animal or monster | the mob models in `src/mobs.js`; the horse in `src/horseModel.js` (`createHorseModel`, 7 coats, saddle, armour), posed by `horsePose`/`horsePath` in `src/cinema/claudeActors.js`. Browse them on `mob-debug.html` | a quadruped from boxes and stick legs. Episode 2's `beast({ kind: 'horse' })` hopped like a frog |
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
| bows that shoot | `src/cinema/cineBow.js` (a drawn string, arms solved to the target on foot or in the saddle, the hands from raise to release) | a bow held like a stick, an arrow thrown |

When the game's version doesn't fit a shot, extend it there, or wrap it in `src/cinema/`, rather than writing a second
version. A film may *add* to the game (a face that acts, a bendy elbow, a camera), but a thing the game already has
should be that thing on screen.

One exception is sound. The game's sounds are synthesised (`src/audio.js`), and films never use them: the user rejects
"video game" sound (`check-film-sound`).

### 2. Movement comes from routes, never from straight lines

- Plan every route through the set with the pathfinder, and let the route drive the body (`cineGait.js`): facing, gait,
  steps.
- Map the blocks around a scene (`film-set-map.mjs`) and keep bodies clear of solid props.
- Something that passes through a solid object must break it on screen, and it stays broken.

### 3. The picture shows what the words say

- Every action in a line is acted out on screen while it is said.
- Every line that states an action (strike, chase, flee, shoot, ride) declares a claim that `check-film-story` can
  test. A line with no claim is not checked.
- The order of events follows the words: a setup line ends before its action, and an effect comes after its cause.

### 4. Copy reality, then check it

- For an action we haven't animated before, find a reference video first (`outputs/references/`) and study it frame
  by frame: timing, poses, speeds.
- Write what you learn into a guide, and turn it into a skill.

### 5. Every check, over the whole film, before every render

- Run motion, solids, bodies, story (`--still`), shots and sound over the **whole film**, not only the scenes changed.
- A failing check blocks the render, whoever wrote the scene. `scripts/render-film.mjs` enforces it: each check records
  its runs (`film/scripts/checkStamps.mjs`), and a render of a film with the checks stops unless motion, solids, bodies,
  shots and story `--still` have run clean on the current sources over everything it would draw.
- When the user finds a problem a check missed, fix the scene and also add the missing test.

### 6. Output and git

- Renders, stills, references and logs go under `outputs/`, which is never committed.
- Run long checks and renders detached, one heavy process at a time.

## Skills

Each skill is in `.claude/skills/<name>/SKILL.md`, where Claude Code loads it. Each is a checklist that points to its
full guide in `film/guides/`. Load the skill before working on that kind of scene: each one holds what an earlier film
got wrong and how the user wanted it fixed.

| Skill | Guide | Use it when | Why |
| --- | --- | --- | --- |
| `story-consistency` | `STORY_CONSISTENCY.md` | writing or staging any scene or line; before every render | So the picture shows what the narration and dialogue say: actions acted out, lists as montages, nobody standing still under an action line, events in the order the words give |
| `character` | `CHARACTER.md` | any character is built, dressed, armed, holds something, walks, runs, turns, chases or moves through a crowd; any army | Every character (soldiers too) a rigged figure with a face that acts and detailed clothing and armour; things held in the hand gripped right and never through the body; and people move like people: feet keep pace with the ground, they face where they go, runs lean, and nobody slides, crab-walks, teleports or walks into someone |
| `facial-acting` | `FACIAL_ACTING.md` | any close-up or medium shot of a character, a line of dialogue, a reaction, a look, a change of feeling; designing a character's face, hair or headgear | So faces read at film distance and act: a clean pixel skin (`faceSkin`) with eyes, lids, brows and a mouth as pieces on it (`cineFaceAct.js`), near-black features (`auditFaceDesign`), a change in 4-8 frames with the head in the same frames (a scowl sets brows, lids and head together; a start goes mouth, brows, blink, wide eyes), blinks and darts, faces written from the story with listeners reacting and a cue for the body, one director per staging, the key light past the face on the side it is turned to (`faceLook`); `face-sheet.mjs`, `check-film-faces.mjs` |
| `fight-scenes` | `FIGHT_SCENES.md` | any fight: a duel, a brawl, a battle, super-powered fighters, blasts, auras | So a fight reads as one: rhythm, wind-up and strike, hit-stop, knockback, binds, cameras at the right distance, and nothing through anything solid |
| `war-animation` | `WAR_ANIMATION.md` | war or history films: armies, sieges, marches, court scenes, *The Warring States*, *Broken Blocks* | So the film cuts, moves and hits like a good blocky war animation: frequent cuts, a camera that's never dead still, faces that act, arrows on real arcs, debris that stays, comedy from the story |
| `archery` | `ARCHERY.md` | any bow, crossbow, volley or single arrow | So a shot reads as shooting, not throwing: draw to the chin, aim, release, follow-through. The arrow leaves at the release at a real speed and lands on its cue, after the setup line, with the target on screen |
| `horse-riding` | `HORSE_RIDING.md` | any horse, camel or other mount, ridden or not | So horses are the game's horse and gallop with their legs in sequence, not a hop, and riders sit the saddle and lean with the gait |
| `sound-effects` | `SOUND_EFFECTS.md` | adding or tuning combat foley, steel clashes, arrow whooshes, explosion bass, or camera shake | So fights hit hard (bright steel, Doppler arrows, damped sub concussion, shake coupling) without triggering video-game synth sweeps (`E.sweeps === 0`) |
| `cinematic-look` | `CINEMATIC_LOOK.md` | lighting or relighting any scene; a shot that looks flat, grey-brown, dark or everything-sharp; a face in shadow; any night, fire, dusk or fog scene | So every shot has a colour idea: a warm key against a cool fill, an edge light on every figure that follows the camera, a graded sky, haze and lit air with distance, night that is blue and lit, bloom on what glows and a lens that keeps the subject sharp, as named looks (`src/cinema/cineLook.js`; `?look=off` or the L key shows any shot without its look), each shot measured against the reference's numbers |
| `camera-shots` | `CAMERA_SHOTS.md` | placing or changing shots; any battle that feels slow, stiff or weightless; adding shake or hit-stop | So the camera and the edit carry the fight: battle shots of 1.5-2.5 s cut on action, a 2-4 frame hit-stop that catches up, a directional shake and punch-in on the blows the shot sees, knockback arcs kept in frame |

**Making or improving a skill**: `guides/SKILL_BUILDER_CRITIC.md` (a builder writes the guide, the tools and the tests
in `guides/tests/<NAME>/`; a critic holds the tests against a reference video frame by frame; they go round until the
critic is satisfied). `guides/SKILL_ROADMAP.md` lists the skills the films still need, their state and their reference
shots.

Guides with no skill:

| Guide | What it covers |
| --- | --- |
| `RIG_ANIMATION.md` | how to use the figure rig (`ironFigure.js`, `cineRig.js`): wrist joints, clavicle shrug, 2-bone arm IK, eye-target gaze, BVH motion retargeting (`cineBvh.js`), and animated glTF 2.0 prop coupling (`cineGltfProp.js`) |
| `SCENE_CONSISTENCY.md` | the picture shows the scene's own place: one world many places (a scene's own ground with `remesh`), the season and the land (no green or water in winter), nothing blocking the view; `check-film-scenery.mjs` |
| `CINEMA_RENDERING.md` | the cinematic renderer: soft shadows, depth of field, motion blur, AO, bloom, shafts |
| `THEATER_MODE.md` | real-time interactive WebGL Theater Mode (`?theater`), standalone bundling (`build-theater.mjs`), quality presets, audio sync, and Pause-to-Orbit 3D Director Cam |
| `PARTIAL_RERENDER.md` | how `--redo` re-renders only the part of a film that changed |

## Tools (`film/scripts/`)

| Script | What it does |
| --- | --- |
| `check-film-motion.mjs <page> [--from= --to=]` | nobody slides, crab-walks, teleports or walks into someone; nobody appears, vanishes or pops in the camera's view |
| `check-film-solids.mjs <page> [--from= --to=]` | nothing goes through a block or a solid prop |
| `check-film-bodies.mjs <page>` | every body (actors and instanced crowds) in one piece: no head or limb floating off it |
| `check-film-sound.mjs <page> [--wav]` | no video-game sounds: no pure tone swept in pitch (a synth "boo") anywhere in the soundtrack |
| `check-film-story.mjs <page> --still [--from= --to=]` | the lines' claims are on screen (a claim tied to its words for most of the time they are said); no line over a still picture; every subtitle fits the frame; each sentence told over one scene; every action line carries a claim; every arrow in story order at a bow's speed; every horse the game's |
| `checkStamps.mjs` | the checks' record (`outputs/<theme>/<film>/checks.json`) and the gate `render-film.mjs` puts a render through |
| `check-film-shots.mjs <page>` | lens not blocked or in a wall, speakers in the picture and not hidden, nobody floating |
| `check-film-camera.mjs <page> [--from= --to=]` | the camera work of the fights (needs `pilot.impacts()`): battle shots 1.5-2.5 s, a shake and punch-in on every blow seen, hit-stops of 2-4 frames, thrown bodies kept in frame |
| `check-film-crowdcam.mjs <page> [--from= --to= --step=]` | no camera inside a crowd figure or an actor; no frame more than 30% covered within 2.2 m of the lens (depth render) |
| `check-film-scenery.mjs <page> [--from= --to= --scene=]` | the scene's own blocks seen from every lens: no lens inside a block, no frame filled by a wall within 3 m, no leaves across the view, nothing the scene's season forbids (`guides/SCENE_CONSISTENCY.md`) |
| `check-film-weapons.mjs <page> [--from= --to=]` | no spear, lance or other polearm in any hand or army on screen: only horse, bow and sword/axe (`guides/WAR_ANIMATION.md`) |
| `check-film-faces.mjs <page> [--from= --to= --stats --query=]` | every acting face in a close or medium shot: not frozen, blinking at a human rate, showing the emotion and looking at the target its beat or line declares, big enough to read, no change made in one frame (POP), on a head that does not move (STILL) or behind a hand, a prop or hair (OCCLUDED), and brows, lips and whites that stand off the skin on the drawn frame (CONTRAST) (`guides/FACIAL_ACTING.md`; `window.pilot.faceReport`). A film with painted faces and no `faceScript` is read for expressions held through a whole shot (HELD), and gets no `clean` |
| `check-film-outfits.mjs <page> [--from= --to= --all]` | no clothing layer flush with the one beneath it on any actor, as posed in each shot (flicker; `src/outfitLayers.js`, `guides/CHARACTER.md`) |
| `check-film-swords.mjs <page> [--from= --to= --scene=]` | every declared sword or axe blow: the weapon in the hand, the striker facing his man and within reach, the arm swinging through, the chest turning or the feet stepping; and no army in the melee standing still waving its arms (`guides/SWORD_FIGHT.md`) |
| `check-film-horses.mjs <page> [--from= --to= --scene=]` | every horse of the cast on screen on the ground (not floating or sunk), its legs moving when it moves, its rider in the saddle (`guides/HORSE_RIDING.md`) |
| `check-film-pace.mjs <page> [--from= --to=]` | everyone walking slower than 0.7 m/s for 1.5 s or more, legs swinging: a creep that reads as slow motion (`guides/CHARACTER.md` §5); uses `pilot.poseAt` where the film has it |
| `check-film-acting.mjs <page> [--from= --to= --report --before]` | no named actor standing upright and symmetric for 2 s or a statue for 8 frames, nobody of a group in step, no boot or knee under the ground, every declared action with an anticipation, a strike of at most 5 frames, a pose that is held, goes on living (no 8 dead frames), stands 31 frames at most and is shown to the lens (0.7 of the weapon's length), every declared landing squashed and its fall spread across the view (`guides/BODY_ACTING.md`; the film exposes `pilot.checkActing`; a film that does not is checked for stiff stands among `pilot.cast`). `--before`: the stretches a film shows without the skill, where it must find faults |
| `check-film-occlusion.mjs <page> [--from= --to= --near= --max=]` | the start, middle and end of each shot: how much of the frame is covered within 1.4 m of the lens (`pilot.nearCover`, `src/cinema/cineOcclusion.js`); the quick companion of `check-film-crowdcam.mjs` |
| `check-film-framing.mjs <page> [--from= --to= --top=]` | every spoken line at three moments: the speaker's head cut by the top of the frame (a crown or hat included) or his back to the lens for the whole line, and any big head cut in the middle of a shot (`pilot.framing`, `src/cinema/cineFraming.js`) | episode 2's crowns and witch's hat cut off and speakers filmed from behind, found by the critics three rounds running |
| `check-film-flicker.mjs <page> [--times= --size= --depth=]` | clothing and armour pieces whose pixels change hands in an id pass (z-fighting), from the film camera and close views at grazing angles (`pilot.flicker`, `src/cinema/cineFlicker.js`) |
| `check-film-look.mjs <page> [--from= --to= --stills= --json= --query=look=off]` | the look of every shot, drawn with the cinematic renderer and measured (`pilot.lookProbe`, `src/cinema/cineLook.js`): too dark or washed out, crushed blacks, one colour temperature only, too few hues, a face in shadow, a subject that merges with its background, no rim light, a subject burnt white, no depth of field in a close shot (`guides/CINEMATIC_LOOK.md`); `--query=look=off` draws the film without its looks, which must not come out clean |
| `measure-look.mjs <image or video> [--t= --crop= --rect=name:x,y,w,h --rects=file.json --judge]` | the same measurements on any picture: a reference frame, a rendered still, a frame of a finished film; `--judge` holds it to the look check's limits |
| `scout-camera.mjs <page> <candidates.json> <outDir>` | candidate cameras (`{ t, pos, look, fov, rel }`) measured for what blocks the lens, with a still of each: place cameras from what they see (`pilot.viewFrom`) |
| `review-video.mjs <page> <outDir> [--seg= --fps= --only= --audio=]` | the film as the viewer sees it, in segments of mp4 with stills every 0.5 s, for a critic who watches video (`outputs/broken-blocks/CRITIC.md`) |
| `critic-round.mjs <episodeDir> <round> [--changes=]` | a critic round with Gemini in the Antigravity CLI: four part critics on the review video, then a lead critic who writes `reviews/review-NN.md` |
| `check-film-archery.mjs <page>` | every declared arrow shot: on the string until the release, the target seen before it, drawn to the anchor and aimed, a bow's speed, on its cue (`guides/ARCHERY.md`; `window.pilot.checkArchery`) |
| `check-film-heights.mjs <page> [--from= --to=]` | no person, horse or mob rises or drops more than 0.3 m in one frame (a block or plant under the feet), unless thrown, flying or mounting |
| `check-film-grips.mjs <page> [--from= --to= --step=0.1 --grip=0.16 --handle=0.16 --boxes]` | every held object (sword, spear, staff, shield, cup) clear of its holder's body: no blade turned back through the forearm or chest. It tests the prop's own vertices (a plain box every 10 cm over its faces) against limbs where they are bent, joints included, every 0.1 s; the handle below the fist is allowed 0.16 m (`--handle`), and a second fist on the same hilt is a grip (`--boxes`: the older test of bounding-box corners against unbent boxes) |
| `heavy.mjs <command...>` | runs one job that loads a film page (a check, a probe, a Theater build) in a machine-wide slot (one job at a time), waiting for the slot and 3 GB of free memory, so several agents can share the machine |
| `probe-film.mjs <page> [query] [t1,t2..] [dir]` | stills at given times, and how long each takes |
| `acting-strip.mjs <study.mjs> [names] [--out=]` | every frame of a body performance as a sheet, **without a browser**: box figures on the real rig holding the game's item sprites, drawn by a software rasteriser through the study's cameras (`guides/BODY_ACTING.md` §5; example study `guides/tests/BODY_ACTING/study.mjs`, which also checks held things and weapons under the ground at every frame) |
| `face-sheet.mjs <cast module.js> <out.png> [--who= --views= --emotions= --strip=]` | a figure's head, close, in every emotion and from the angles a film shoots it (front, three-quarter, low, grazing), or 16 frames through one change of expression; loads the cast only, in seconds (`guides/FACIAL_ACTING.md` section 2; page `face-sheet.html`) |
| `eval-film.mjs <page> <file.js> [query]` | run a script in the page (pilot ready) and print what it returns; images it returns are saved |
| `film-keyframes.mjs`, `film-comic.mjs` | key frames; the whole film as a comic and animatic |
| `film-set-map.mjs <page> --x= --z=` | a map of a set's blocks, to stage round them |
| `film-pose-study.mjs` | pose studies of two fighters (side/top views) plus automated telemetry (head-lock angle, leg spread, overlap, sightline occluders) |
| `build-theater.mjs <page> --out=<dir>` | packages any film (or `--from/--to` clip) into a self-contained real-time Interactive Theater Mode web movie in seconds (`watch-theater.cmd`, streaming `soundtrack.mp3`, HTML subtitles, chapter scrub bar, pause-to-orbit 3D cam) |
| `check-theater.mjs <bundleDir>` | a built Theater Mode bundle as a viewer meets it: every file that fails to load (a missing texture pack turns blocks into flat colours), seconds to the first playable frame, frame cost |
| `export-soundtrack.mjs <page> <out.wav>` | the film's soundtrack rendered once, only when the user asks for sound in Theater Mode (then `build-theater.mjs --audio`) |
| `export-soundtrack-fast.mjs <page> <out.wav> [--seg=30] [--pages=2]` | the same mix in 30 s segments, each with only its own cues connected: minutes instead of hours for a long film (`SOUND_EFFECTS.md`, "Mixing a long soundtrack fast") |
| `split-voice.mjs <audioDir> <id> <newId>=<text> ...` | cut a voiced line into one clip per sentence at its pauses, with manifest entries (`--dry` first) |

Rendering and voices stay in `scripts/`: `scripts/render-film.mjs --movie=<film>` (renders, encodes, `--redo`,
`--from/--to` clips) and `scripts/narrate-claude.mjs <film> --tts=gemini` (voices the lines). Every check loads the
film page through Vite and headless Edge; run long checks and renders detached (`Start-Process`) so they survive.

## Films

| Film | Page | Code |
| --- | --- | --- |
| *The Warring States, episode 1: The Beacon Fires* (烽火戏诸侯) | `warring-states-1.html` | `src/cinema/warFilm.js`, `warStory.js`, `warCast.js`, `warSets.js`; story `src/cinema/WARRING_STATES_STORY.md` |
| *Room 309: The Iron Door* | `iron-door.html` | `src/cinema/ironFilm.js`, `ironStory.js`, `ironCast.js`, `ironSets.js`, `ironFight.js` |
| the test reel of the cinematic renderer | `test-reel.html` | `src/cinema/reelFilm.js` |

Output goes to `outputs/<theme>/<film>` (`scripts/outputDirs.mjs`); nothing under `outputs/` is committed.
References studied for craft (never copied) are in `outputs/references/`.
