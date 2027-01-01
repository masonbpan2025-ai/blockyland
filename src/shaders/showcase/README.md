READY: the harness works (packs, scenes, stills, benchmark). Give a script its own output folder under `outputs/shader-showcase/work-<tag>/`.

# The shader and texture-pack showcase

A page that opens with a double-click (no server, no network) and compares shaders and texture packs on small worlds made of
the game's own blocks. Everything runs on the real modules of the game: mesher, sky, water, weather, lights. It takes no side.

## For a shader's maker

Run from the repo's root. `start.mjs` starts a script detached with a log; the page jobs take a machine-wide page slot themselves.

```
# 1. build a page with ONLY your shader (no other shader's code is read). About 20 s. The packs are shared, not copied.
node src/shaders/showcase/build.mjs --shaders=<tag> --out=outputs/shader-showcase/work-<tag>
# 2. stills: the same view at the same moment for every shader
node src/shaders/showcase/start.mjs outputs/shader-showcase/work-<tag>/stills.log src/shaders/showcase/shoot.mjs --page=outputs/shader-showcase/work-<tag> --out=outputs/shader-showcase/work-<tag>/stills --scenes=village,lake --shaders=none,lightweight,<tag> --packs=game,fable-256
# 3. the benchmark: GPU timer queries, in turns with the Lightweight Shader, render scale held at 1
node src/shaders/showcase/start.mjs outputs/shader-showcase/work-<tag>/bench.log src/shaders/showcase/bench.mjs --page=outputs/shader-showcase/work-<tag> --scenes=village,lake --entries=none,lightweight,<tag>:low,<tag>:medium,<tag>:high
# wait for either
node film/scripts/wait-job.mjs --log=outputs/shader-showcase/work-<tag>/stills.log
```

More of `shoot.mjs`: `--qualities=low,medium,high`, `--hour=17.5` (0-24), `--weather=clear|rain`, `--t=0.2` (along the camera's path), `--view=x,y,z,lookx,looky,lookz`,
`--off=<feature ids>`, `--size=1920x1080`, `--png`. More of `bench.mjs`: `--pack=fable-256`, `--size`, `--rounds`, `--count`, `--json=<file>`. Both print the graphics card's name and every error on the page; the benchmark refuses a software renderer.
Scenes: village, forest, interior, ruins, lake, snow, desert, deepslate, wall, field, rain (`scenes.js`). Packs: `game`, `fable-128|256|512`, `opus-128|256|512`, `optimum-realism-64`.

What the stage hands `createShader`: `{ scene, camera, renderer, sky, sunLight, ambientLight, moonLight, blockLighting, textures, weather, world, isUnderwater, underwaterSurfaceY, renderDistance }` (`stage.js`; the lights are set each frame before `render(dt)` by the game's own functions, as `src/main.js` does).
It calls `setRenderScale(1)`, `setEnabled(on, false)`, `setQuality`, `setFeature`, and `materialsChanged()` after a pack goes on or off. `None` on the page is the Lightweight Shader switched off, which is the game without a shader.

## Reading a pack in a shader (`packMaterial.js`)

The names are in `../README.md`. Beyond them:
- The material is patched once, before any shader, and changes itself when a pack goes on or off: call the earlier `onBeforeCompile` and extend `customProgramCacheKey` as always. `USE_BLOCK_PACK` is defined in both stages only with a pack on.
- The pack's code stands where `#include <map_fragment>` was. Both markers are inside `if (cell.a != 0u ...) { ... }`, so they cost nothing on other pixels. `packSt` is in blocks, x along `packT` (right), y along `packB` (DOWN the picture). `packHeightAt(st)` is a `textureLod` at `packLod`: fine in a loop.
- `packRepeats` is false for a picture laid on one face (a door, a flower): `packSt` is then 0-1 and stops at the edges. `packSprite` marks plants: flat crosses, `packNormal` is up. March neither.
- The base material already bends the lighting `normal` to `packNormal`, multiplies the ambient light by `packAO` (the line with `/*pack_ao*/`, after `#include <aomap_fragment>`) and adds `packEmissive`. Replace those lines rather than doing it twice.
- Set your uniforms on `shader.uniforms` in EVERY `onBeforeCompile` call, also while your shader is off. three.js calls it once for each new `customProgramCacheKey` and keeps the uniforms of the LAST compile when it goes back to an earlier program: added only while on, they are missing after on, off, on. `check.mjs` looks for this.
- The pack takes 4 texture units. `diffuseColor` holds the pack's colour after the map fragment; the mesher's vertex colour (corner shade, plant tint) comes after, as always.

## The parts

| File | What |
| --- | --- |
| `scenes.js` | the eleven worlds, their hours, camera paths |
| `stage.js` | one canvas: renderer, sky, lights, a world, a pack, a shader, GPU timing |
| `packMaterial.js` | a pack on the terrain materials |
| `packLoader.js`, `decode.worker.js`, `blockCompress.js` | loading a pack when it is chosen: data by script tags, decoding and BC3/BC5 packing in workers |
| `app.js`, `style.css`, `stats.js` | the page, its look, its arithmetic |
| `prepare_packs.py`, `sceneTextures.mjs` | which textures the scenes draw, and those textures out of the packs into `outputs/shader-showcase/data/` |
| `build.mjs`, `shoot.mjs`, `bench.mjs`, `check.mjs`, `openPage.mjs`, `start.mjs` | build, stills, benchmark, the page's own check |

The whole build:

```
node src/shaders/showcase/build.mjs                                   # the page, and scene-tiles.json: the textures the scenes draw
python3.10 src/shaders/showcase/prepare_packs.py outputs/shader-showcase/scene-tiles.json outputs/shader-showcase/data   # after a change of scenes or packs
node src/shaders/showcase/shoot.mjs --gallery                          # the gallery's pictures, into data/stills/
node src/shaders/showcase/build.mjs                                   # again, so the page knows the pictures
node src/shaders/showcase/check.mjs                                    # (also takes --page=<your folder>: finds what a shader leaves behind when it is switched off)
                                                                       # opens it from disk and works every control
```

Optimum Realism (not ours, no redistribution) is one file, `data/optimum-realism-64.js`; its gallery pictures are in `data/stills/*/optimum-realism-64/`. Delete them and the page goes on without. Nothing of it may leave `outputs/`.
Tests: `node scripts/test.mjs --files tests/shaderShowcase.test.js`.
