# What Optimum Realism does, and what our pack must do (study, 2026-12-22)

The bar is Optimum Realism (optimumrealism.com), a paid pack by Atmosphere Of Tech. Its site and gallery were read
only to judge the level of detail. Nothing of it is in our pack: no pixel, crop, trace, colour sample or picture layout.

## How it was read

- The site answers scripts with a Cloudflare challenge (HTTP 403 to curl and to WebFetch), so the pages were read from
  the public web archive (web.archive.org snapshots of 2026-12-07 and 2026-12-10), and 31 of the gallery's 74 pictures
  were downloaded from the archive into `outputs/texture-packs/fable/study/site/` (never committed).
- Looked at closely: `blocks`, `collage0`, `log-depth`, `torch-cobble`, `planks-sand`, `pom_depth`, `ruins-path`, `5`
  (stone with depth), `stone-interior`, `forest`, `ivy-ruins`.
- The home page says: 64x free, 128x / 256x / 512x paid, "every paid tier has the exact same textures", 690+ PBR
  materials, LabPBR, parallax depth, connected textures. So the three sizes are one set of pictures at three sharpnesses.

## What the pictures show, block by block

| Block | What it looks like there | What that means for ours |
| --- | --- | --- |
| Stone bricks | The vanilla layout kept exactly: two courses a block, each brick one block long, half-offset. Every brick is its own photographic stone face, with chipped corners, a worn edge and a recessed, darker joint. No two neighbouring bricks alike. | Lay the bricks out by rule (the vanilla joints), fill each from a different part of a scanned rock, chip the edges in the height, shade the joints by AO. A pattern several blocks wide. |
| Cobblestone | Real setts and cobbles, 15-25 cm, four to six across a block, deep dirty joints, tops worn pale. It runs across the blocks: no block edge can be found in a street of it. | A scanned cobble floor scaled so a stone is about a quarter of a block, as a 4 x 4 block pattern. |
| Mossy cobble / mossy bricks | The same stones, with moss in the joints and creeping over some faces in patches a block or two wide. | The same layout as the plain form, moss added by a mask that prefers the low places. |
| Bricks | Vanilla layout (four courses, bricks half a block long), fired-clay faces of several reds and oranges, pitted, pale sandy mortar set back. | Rule-laid bricks, each tinted a little differently, mortar from a plaster scan. |
| Stone | A quiet natural rock face: fine grain, a few hairline cracks and strata, no pattern the eye can lock on. | A scanned rock face, greyed to the game's stone, re-tiled without a visible period. |
| Sand | Fine grain, wind ripples 5-10 cm apart, soft hollows half a block wide. The ripples run on from block to block; a beach is one surface. Their pattern is 5 x 5 blocks. | Scanned sand, plus ripples in the height only, as a 4 x 4 pattern. |
| Gravel | Pebbles 2-5 cm, grey with white, brown and reddish ones. | Scanned river pebbles, partly desaturated to the game's grey. |
| Dirt, grass | Crumbly soil with small stones; the grass top is dense real turf, tinted by the biome; the side shows turf hanging over soil. | Scanned dry soil; scanned lawn made grey for the tint; a side built from both. |
| Planks | Four boards a block, as vanilla, real grain along each board, dark gaps, butt joints, weathered. Boards differ in tone. | Rule-laid boards cut from a scanned veneer, one strip each, with gaps in the height. |
| Logs | Bark with ridges 3-5 cm wide and real depth; the cut end is a photographed cross-section: rings, a radial crack, a ragged bark rim. Oak, birch (white with dark scars) and spruce stay distinct. | A different scanned bark for each wood, graded to its vanilla colour; scanned log ends fitted to the square face. |
| Leaves | Whole photographed leaves of the right species (lobed oak, small birch, needles), layered, the lower ones darker, with real holes. | Leaves cut from scanned leaf atlases, scattered in layers, grey for the tint, with alpha. |
| Sandstone | Bedded, slightly banded stone; the cut and chiseled forms keep the vanilla border and motif as carved relief. | Scanned sandstone with the vanilla bands and borders carved in the height. |

## The rules read off it

1. **Scale.** A block is 1 m. Grain is grain-sized (sand, plaster), pebbles 2-5 cm, cobbles 15-25 cm, bark ridges
   3-5 cm, a plank 25 cm, a brick 25 x 50 cm (the vanilla brick, not a real one). Where the real thing is smaller than
   the vanilla motif (cobbles, bricks), the vanilla count per block wins and the scan is scaled to it.
2. **No visible repeat.** Ground and wall materials are patterns 2-5 blocks wide (OptiFine `method=repeat`), placed by
   world position, so a wall is one surface. Inside a pattern no block looks like its neighbour.
3. **Vanilla identity.** The colour of every block is its vanilla colour (the mean of the game's texture); the
   layouts with a rule (bricks, planks, tiles, pillars) are the vanilla layouts.
4. **Depth, not paint.** The albedo is flat-lit: no highlight, no cast shadow, no sun side. The form is in the height
   map: its normals (lit by the shader) and its AO (the shade in the cracks).
5. **Variety inside a material.** Each brick, board and cobble has its own tone (a few percent) and its own surface.
6. **Three sizes, one picture.** Made once at 512 px a block and reduced.

## Where ours will fall short, known before starting

- Optimum Realism re-models some blocks (bushy leaves, 3D rails, round logs) and has hand-fitted transitions
  (sand creeping over planks is an overlay). Ours is textures on the game's own cubes.
- Its materials were hand-tuned over years for specific shaders; ours are CC0 scans graded by rule.
