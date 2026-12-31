# Blockyland Realism, Fable build: the generator

An original block texture pack at 512, 256 and 128 px a block, made by this code from CC0 photo scans (Poly Haven,
ambientCG) and procedural work. Nothing comes from Optimum Realism or any other pack. The study of the bar it aims at is
in `STUDY.md`.

The packs, the downloaded scans and every sheet are run output: they live in `outputs/texture-packs/fable/` and are
never committed. Only this folder (code and notes, no pictures) belongs in git.

## Rebuild

Python 3.10 with numpy, opencv-python and Pillow.

```
# 1. the sources (about 1.1 GB, cached; every file is written down in sources/manifest.json with its licence)
python3.10 scripts/realism-pack/fable/fetch.py ph 2k Diffuse,Displacement <Poly Haven id> ...
python3.10 scripts/realism-pack/fable/fetch.py acg 2k <ambientCG id> ...          # leaf and flower atlases at 1k
#    the ids are the assets named in the recipes; a missing one fails its texture with FileNotFoundError and its path.

# 2. every texture, at the three sizes (about an hour on four cores; start it detached, see AGENTS.md)
python3.10 scripts/realism-pack/fable/pack.py --jobs=3
python3.10 scripts/realism-pack/fable/pack.py stone oak_planks        # only these
python3.10 scripts/realism-pack/fable/pack.py --group=trees           # one group
python3.10 scripts/realism-pack/fable/pack.py --missing               # what has no provenance record yet
python3.10 scripts/realism-pack/fable/pack.py --list

# 3. the shared patterns, colour maps, pack.mcmeta, pack.png, PROVENANCE.json and the zips
python3.10 scripts/realism-pack/fable/pack.py --finish
```

The packs are written to `outputs/texture-packs/fable/realism-fable-{512,256,128}x/`, with a zip of each beside it.
`PACK_OUT=<folder>` writes them somewhere else; `--flat --sizes=128` is a quick build of the single tiles only.

## Look

```
python3.10 scripts/realism-pack/fable/look.py <out.jpg> <name> ...                 a recipe, before it is built
python3.10 scripts/realism-pack/fable/sheets.py contact <pack> <out.jpg> [cell]    every texture
python3.10 scripts/realism-pack/fable/sheets.py tiled   <pack> <out.jpg> [cell]    every texture 3 x 3
python3.10 scripts/realism-pack/fable/sheets.py far     <pack> <out.jpg> <name>... 48 x 48 blocks from above and at a slant
python3.10 scripts/realism-pack/fable/sheets.py walls   <pack> <out.jpg> <name>... 10 x 10 blocks at 16, 32, 64 px a block
python3.10 scripts/realism-pack/fable/sheets.py colours <pack> <out.json>          mean colour against the game's
python3.10 scripts/realism-pack/fable/close.py <pack> <out.jpg> <name>...          2 x 2 blocks of each, lit, close
python3.10 scripts/realism-pack/fable/compare.py <ref stills> <our stills> <out>   structure-page stills side by side
```

## How a texture is made

Every texture is made once at 512 px a block and reduced to 256 and 128 (area filter, a light sharpen, normals
renormalised). A recipe is a function `fn(N, seed) -> Tex` that makes a wrapping pattern N blocks square; it is
registered under the name of a texture the game has (a name the game does not have is not built).

**The game's own picture of a block** is the one it draws by default: the 64 px vanilla set in
`public/assets/packs/faithful_64x/`, and the 16 px file in `public/assets/blocks/` only for a name that set lacks
(`lib.game_file`). The two differ for about 130 names (the dirt path is tan in the first and grey-brown in the second,
deepslate grey against blue-grey, leaves grey for the tint against painted green). The colour table, the layouts and
the drawings all follow the first, because that is what the game and the structure page show. These pictures are
measured (mean colour, contrast, where a joint or a drawn part lies); no pixel of them is copied into the pack.

| File | What |
| --- | --- |
| `lib.py` | scans read at a block's scale, `synth` (a pattern with no period inside it: irregular cells, each from another place of the scan), `flatten`, `grade` (to the game's mean colour), `relief` (height to LabPBR normal, AO, height), `vector_up` (the layout of the game's drawing redrawn large) |
| `recipes_ground.py` | sand, dirt, grass, gravel, snow, mud, clay, ice, farmland; the sides of grass, snowy grass, podzol and path blocks (the dirt pattern itself with a top edge), and `grass_block_side_overlay`, the same turf in grey for Java Edition's tint |
| `recipes_stone.py` | rock, cobbles, bricks and tiles laid by rule on the game's joints, dressed stone, sandstone, quartz, concrete, terracotta |
| `recipes_wood.py` | bark, log ends, stripped logs, planks, leaves |
| `recipes_built.py` | wool, metal, glass, ores, hay, and the blocks whose identity is a drawing (doors, tables, shelves) |
| `recipes_plants.py` | grass, fern, wheat, cane grown by rule; flowers and saplings from the game's drawing |
| `pack.py` | the writer: tiles, CTM patterns, `_n` and `_s`, provenance, the finishing step |
| `sheets.py`, `close.py`, `look.py`, `compare.py` | sheets to judge by eye, the colour table |
| `fetch.py`, `thumbs.py`, `flats.py`, `acg_previews.py` | fetching the sources and choosing among them |

Rules the recipes keep:

- **No repeat seen from above.** A ground or rock pattern is 4 x 4 blocks, synthesised from scattered (not gridded)
  cells, then flattened so no part of it is lighter or darker than another, and graded with a limit on outliers (a
  clod, fleck or frost patch that stands out is seen again at every period): nothing in it can mark the period. The
  cobbles are the one scan used whole (cut stones look wrong); its courses are bent by one slow wave a pattern and its
  rows and columns evened, because a straight course reads as a stripe from far above. Check a change with
  `sheets.py far`: 48 x 48 blocks from above and at a slant.
- **The game's colour.** Every texture is graded to the mean colour of the game's own texture of that name
  (`game_colour`). `lib.WRAPPED` lists 16 px game pictures whose colour channel wrapped round; they are repaired
  before they are measured, and only when the 64 px set has no picture of that name.
- **The game's grain at a distance.** A scan's detail is finer than a 16 px drawing's and averages to nothing when a
  block is 64 px or less on the screen, so a ground or stone looked like plain paint from ten metres. `grade(std64=)`
  raises what is wider than 1/64 of a block until the texture at 64 px a block has about three quarters of the
  brightness spread the game's own has (`game_std64`); the fine grain is left as the scan has it.
- **Joints by rule.** Bricks, tiles and planks are laid on the joints measured from the game's textures; the
  joint is low and darker, the brick's edge worn and lighter, so the lines hold at 16 px a block.
- **Light-neutral colour.** Shade comes from the height (normals and AO), not from paint.

## For the structure page

```
python3.10 film/scripts/prepare-texture-pack.py outputs/texture-packs/fable/realism-fable-512x outputs/texture-packs/fable/tiles.json outputs/texture-packs/fable/for-structure-page --title="Blockyland Realism (Fable)"
node film/scripts/build-inspectors.mjs broken-blocks-ep3 --only=structure --pack=outputs/texture-packs/fable/for-structure-page --out=outputs/texture-packs/fable/structure-fable
node film/scripts/shoot-structure-pack.mjs outputs/texture-packs/fable/structure-fable/structure.html outputs/texture-packs/fable/stills-fable
```

The tool reads `optifine/ctm/<name>/<name>.properties` (`method=repeat`), `optifine/ctm/concrete/1..4.png` and
`optifine/ctm/white_terracotta` tinted by `optifine/colormap/blocks/{concrete,terracotta}/<name>.properties`,
`optifine/ctm/quartz_block_side/1.png` and `optifine/ctm/chiseled_sandstone/1.png`: `pack.py --finish` writes them all.
It loads every picture at 64 px, whichever pack it is given, and it lights a pattern with the pack's AO, so a block
with deep relief (grass, bark) shows a little darker in the page than its colour in `colours.json`.
