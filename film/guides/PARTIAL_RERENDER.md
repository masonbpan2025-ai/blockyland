# Re-rendering part of a film

`scripts/render-film.mjs` renders a film frame by frame in a headless browser and encodes it with FFmpeg. A long
film takes hours. After you change one scene, `--redo` re-renders only the part of the film that changed and keeps
the rest from the last render.

## Quick use

```sh
# first render (or a full one): every frame
node scripts/render-film.mjs --movie=civ-weddings

# you changed the scene at 1:40-1:45: re-render only that part
node scripts/render-film.mjs --movie=civ-weddings --redo=1:40-1:45

# several scenes changed
node scripts/render-film.mjs --movie=civ-weddings --redo=95-130,7:00-7:20

# only narration or music changed: no frames are rendered, the new soundtrack goes onto the kept video
node scripts/render-film.mjs --movie=civ-weddings --redo=none

# start over: every frame again
node scripts/render-film.mjs --movie=civ-weddings --fresh
```

Times are seconds of the finished film (`95`, `95.5`) or `m:ss` (`1:35`). A range is `from-to`; a single time
(`--redo=4:05`) means the piece that contains it. Separate several ranges with commas.

The result is the usual `outputs/<theme>/<film>/<film>.mp4`, with the soundtrack mixed again from the current narration and
music on every run.

### Finding the times

- `outputs/<theme>/<film>/storyboard.jpg` shows a frame of every shot, labelled with its time and the shot's name.
- `outputs/<theme>/<film>/frame-<time>.png` are the same review frames at full size.
- The film's story or edit file in `src/cinema/` lists each scene's start and length.
- To look at the new version of a scene before you re-render it into the film, render a clip:
  `--from=95 --to=130` writes `outputs/<theme>/<film>/<film>-clip.mp4`.

When unsure, give a wider range. A range that is too wide only costs time. A range that misses the change leaves old
frames in the film.

## How it works

### The film is kept in pieces

The renderer encodes the film in pieces (segments) of 10 seconds by default, in `outputs/<theme>/<film>/segments/`:

```
outputs/civ/civ-weddings/segments/
  manifest.json
  seg-000000.mp4      frames 0-239     (0-10 s at 24 fps)
  seg-000240.mp4      frames 240-479   (10-20 s)
  ...
```

At the end of a run, FFmpeg joins the pieces without re-encoding them (`-c copy`, so joining takes seconds) and adds
the soundtrack. Each piece starts on a key frame, so the joins are seamless.

### The manifest remembers which version of the film the pieces show

`segments/manifest.json` records:

| Field | Meaning |
| --- | --- |
| `key` | the film, its start time and frame rate (a clip also records its end time) |
| `size` | frames per piece |
| `sources` | a fingerprint of the files that shape a frame: every `src/cinema/*.js`, `src/blocks.js`, `src/mesher.js`, `src/playerModel.js` and the film's HTML page |
| `frames` | the film's length in frames |
| `segments` | each finished piece and its frame count |

The renderer adds each piece to the manifest the moment it is finished, so a run that stops partway (a crash, a
reboot, Ctrl+C) loses at most the piece it was working on.

### Which pieces are kept

On every run the renderer compares the film as it is now with the manifest and decides piece by piece
(`planSegments` in `scripts/filmSegments.mjs`):

| Situation | What is rendered |
| --- | --- |
| The film is unchanged (same fingerprint, same length) | only the missing pieces: the run resumes |
| The film changed, no `--redo` | every piece. The renderer cannot tell which frames a code change touched, so it plays safe and says so |
| The film changed, `--redo=<ranges>` | only the pieces that overlap the ranges; every other finished piece is kept |
| `--redo=none` | nothing; the video is kept and only the soundtrack is mixed again |
| The film got longer or shorter by a whole number of pieces (10 s, 20 s...), `--redo=<ranges>` | only the pieces that overlap the ranges; the pieces after them are kept, renumbered (see below) |
| The film got longer or shorter by any other amount, `--redo=<ranges>` | every piece from the start of the first range to the end (see below) |
| The film got longer or shorter, `--redo=none` | refused: the renderer needs to know where the length changed |
| `--fresh` | every piece |

For example, in a 60 s film with 10 s pieces, `--redo=25-32` re-renders the pieces for 20-30 s and 30-40 s and keeps
the other four.

### When a scene gets longer or shorter

Every frame after a change of length moves to a new time, so the old pieces after it no longer line up with the
film. The renderer therefore re-renders from the start of the first range you name to the end of the film, and keeps
everything before it. Put the change late in the film and the saving is still large; a change in the first minute
costs nearly a full render.

**Unless the length changes by exactly one piece's length or a multiple of it** (10 s, 20 s, -10 s...). Then every
frame after the change is an old frame moved by whole pieces, so the renderer renames the old pieces into their new
places and renders only the pieces your ranges touch. When you cut or lengthen a scene, aim for a multiple of 10 s.
If the cut is shorter, balance it with a pause elsewhere in the same range (a line's `pause` in the story file).

Example (Room 309, 2026-11-16): the narrator started at 12.2 s. Moving the narration to 1.5 s, and adding 0.7 s before the next
line, cut the opening by exactly 10.0 s. `--redo=0-17` then rendered the first two pieces (0-20 s) and kept the
other 77, each moved 10 s earlier.

The kept pieces carry the film grain, light-shaft noise and spark flicker of their old times. These are random
per frame anyway, so the join cannot be seen. Everything else in a frame is the same at its new time, provided every
moment in the film is placed relative to its lines (`L()`/`LEND()`/`X()` in the film file), not at a fixed second.
Check one frame before and after: render the old cut's frame at time T and the new cut's at T - shift and compare
them.

### What the fingerprint does not cover

Agents edit other game code all day, and it rarely changes a film frame, so files outside the list above (`src/world.js`,
the mob models, textures) are not in the fingerprint. A change there that does show in a film is not noticed: name the
affected part with `--redo`, or use `--fresh`.

### Clips

`--from/--to` renders keep their own pieces in `outputs/<theme>/<film>/clip-segments/`, so reviewing a clip never discards the
pieces of the whole film. A clip cannot be published.

### Films rendered before this existed

Older renders kept their pieces in `outputs/<theme>/<film>/segments-<fingerprint>/`, 1200 frames each (40-50 s), and threw
them all away on any change. The first run after the update takes over the newest such folder of a finished film
(one whose `<film>.mp4` exists and whose pieces are all complete). It keeps its piece size, so `--redo` re-renders
40-50 s at a time for that film until you run it once with `--fresh`, which switches it to 10 s pieces. If those old
pieces show an earlier version of the film than the current sources, the renderer says so: run with `--redo` naming
everything changed since, or `--fresh`.

## Settings

| Environment variable | Default | Meaning |
| --- | --- | --- |
| `FRAME_SEGMENT` | 10 s of frames | frames per piece. Smaller pieces make `--redo` finer. Changing it re-renders the film once |
| `FRAME_BATCH` | 1200 | frames rendered before the browser is restarted, which keeps a long render's memory in check. It has no effect on which pieces are kept |
| `FFMPEG_PATH` | `ffmpeg` | the FFmpeg to encode with; `ffprobe` is expected next to it |

## Mistakes to avoid

- **A range that misses the change.** The renderer trusts `--redo`: old frames of the part you really changed stay in
  the film. Check the result at the changed times, or use a wider range.
- **Forgetting that a change of length moves everything after it.** The renderer handles this itself, but expect a
  longer run, unless the change is a whole number of pieces (see above).
- **A fixed second after the change.** A moment written as a number of seconds (`t > 300`) does not move with the
  lines, so a renumbered piece shows it at the old time. Tie moments to lines.
- **Deleting `segments/manifest.json`.** Without it the renderer cannot match the pieces and renders every frame.
- **Committing the output.** Rendered pieces and films stay in `outputs/` (`outputs/<theme>/<film>/`, scripts/outputDirs.mjs) and are never committed or deployed
  (`docs/SHIPPING.md`, "Commit, push and deploy").

## Files

- `scripts/render-film.mjs`: the renderer; `--redo`, `--fresh`, `--from/--to`.
- `scripts/filmSegments.mjs`: `parseRedo` (reads the ranges), `segmentGrid` (the pieces), `planSegments` (which pieces
  are kept), `adoptOldSegments` (takes over a render made before the manifest).
- `tests/filmSegments.test.js`: the rules above as tests (group `tooling`).
