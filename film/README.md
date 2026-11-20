# Films: where everything is

One place to start for making a Blockyland film. The film code itself lives in `src/cinema/` (the pages import it, so
it stays where Vite serves it); the tools that check and probe films, and the guides that say how to make them, live
here in `film/`.

## Guides (`film/guides/`)

| Guide | What it covers | Skill |
| --- | --- | --- |
| `WAR_ANIMATION.md` | cutting, camera, faces, fights, physics and comedy of a blocky war film | `war-animation` |
| `FIGHT_SCENES.md` | choreography of a fight: rhythm, binds, knockback, cameras, effects, auras | `fight-scenes` |
| `CHARACTER_MOVEMENT.md` | walks, runs, crowds, turning, talking and listening | `character-movement` |
| `STORY_CONSISTENCY.md` | the picture shows what the words say | `story-consistency` |
| `CINEMA_RENDERING.md` | the cinematic renderer: soft shadows, depth of field, motion blur, AO, bloom, shafts | |
| `PARTIAL_RERENDER.md` | how `--redo` re-renders only the part of a film that changed | |

General rules for every film: `src/cinema/CINEMA_GUIDELINES.md`; Agent Arena films: `src/cinema/ARENA_FILM_GUIDELINES.md`.
The skills are in `.claude/skills/<name>/SKILL.md` (Claude Code loads them from there); each points back to its guide.

## Tools (`film/scripts/`)

| Script | What it does |
| --- | --- |
| `check-film-motion.mjs <page> [--from= --to=]` | nobody slides, crab-walks, teleports or walks into someone; nobody appears, vanishes or pops in the camera's view |
| `check-film-solids.mjs <page> [--from= --to=]` | nothing goes through a block or a solid prop |
| `check-film-bodies.mjs <page>` | every body (actors and instanced crowds) in one piece: no head or limb floating off it |
| `check-film-sound.mjs <page> [--wav]` | no video-game sounds: no pure tone swept in pitch (a synth "boo") anywhere in the soundtrack |
| `check-film-story.mjs <page> --still` | the lines' claims are on screen (a claim tied to its words for most of the time they are said); no line over a still picture; every subtitle fits the frame; each sentence told over one scene |
| `check-film-shots.mjs <page>` | lens not blocked or in a wall, speakers in the picture and not hidden, nobody floating |
| `probe-film.mjs <page> [query] [t1,t2..] [dir]` | stills at given times, and how long each takes |
| `eval-film.mjs <page> <file.js> [query]` | run a script in the page (pilot ready) and print what it returns; images it returns are saved |
| `film-keyframes.mjs`, `film-comic.mjs` | key frames; the whole film as a comic and animatic |
| `film-set-map.mjs <page> --x= --z=` | a map of a set's blocks, to stage round them |
| `film-pose-study.mjs` | pose studies of a figure |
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
