# Two shaders and one showcase (2026-12-22)

**The user's choice, 2026-12-22: "shader I will go with Opus".** The game's menu uses it through `src/gameShader.js`. For
textures: "I will go with Fable, default to 128", the game's default pack (`scripts/build-realism-pack.py`).
The films use both too, by default: `src/cinema/filmLook.js`, which reads this shader's program text; a change to
`opus/glsl.js` or `showcase/packMaterial.js` changes the films (`tests/filmLook.test.js`).

The user: "Also have both Fable 5.2 and Opus 5.6 to create a shader for the game. There is an existing shader and both
agents can use that as reference. Both agents can also reference the effects in https://optimumrealism.com/. Note that
the game is intended to play in a browser without fancy GPU. So performance is also important. When finished, create a
show case html that I can open standalone without having to run `npm run dev` to launch the local game server in order
to compare the effect of the shaders with the different texture packs that I requested in the other session. The html
serve the purpose of the gallery of https://optimumrealism.com/"

| Path | What | Owner |
| --- | --- | --- |
| `src/shaders/fable/` | Fable 5.2's shader | the fable agent |
| `src/shaders/opus/` | Opus 5.6's shader | the opus agent |
| `src/shaders/showcase/` | the showcase page, its scenes, the pack loader, the benchmark, the build script | the showcase agent |
| `outputs/shader-showcase/` | the built page (never in git) | the showcase agent |
| `src/lightweightShader.js` | the game's shader today: the reference and the baseline, unchanged | nobody |

The shader agents never look at each other's folder, tests, builds or stills.

## The contract

A shader is `src/shaders/<tag>/index.js` with one export the showcase and the game both use:

```js
export function createShader(game, { storage, quality = 'medium' } = {}) // -> shader
```

`game` is what `LightweightShader` takes (`tests/shader-effects.html` makes a small one):
`{ scene, camera, renderer, sky, sunLight, ambientLight?, moonLight?, blockLighting, textures, weather, world?, isUnderwater?, ... }`.
A field marked `?` may be missing. `shaderFocus` (Opus's only) is for a page whose lens stands far from what it shows: the
shadows and the block light are laid round its `point` and not round the lens (`src/cinema/realismLook.js`).

| Member | Meaning |
| --- | --- |
| `title`, `enabled`, `quality` | read |
| `setEnabled(on, persist = true)` | on or off at once. **Off restores every material, light, uniform and renderer setting it changed**, so another shader can take over on the same page |
| `setQuality('low' \| 'medium' \| 'high')` | at once |
| `render(dt)` | draws one frame to the current canvas. An error inside turns the shader off and draws the plain world |
| `setRenderScale(n \| null)` | hold the render scale (a benchmark needs it held), null = automatic |
| `features` | `[{ id, label, on }]`: the effects a viewer can switch one by one |
| `setFeature(id, on)` | at once |
| `materialsChanged()` | the page changed the pack or the materials: patch them again |
| `bindButton(el)`, `edgeAntialiasing`, `dispose()` | as `LightweightShader` has them |

### Texture packs

The page samples a pack, whether a shader is on or not. It patches the terrain materials first (`onBeforeCompile`), and a
shader patches after it, calling the earlier `onBeforeCompile` and extending `customProgramCacheKey`. With a pack on, the
terrain fragment shader has these, all in `src/shaders/showcase/packMaterial.js`:

- `bool packHit`: this pixel is drawn from a pack surface;
- `vec3 packNormal` (world space), `float packAO`, `float packHeight` (0-1, 1 = the surface), `float packSmooth` (0-1),
  `float packF0`, `float packMetal`, `float packEmissive`: from the pack's LabPBR `_n` and `_s` pictures, with sane values
  for a pack that has no `_s`;
- the varyings `vPackP` (world position) and `vPackN` (world normal), and the tangents `packT`, `packB`;
- the marker `/*pack_parallax*/`, just before the pack is sampled, where `vec2 packSt` (in blocks) may be moved, and
  `float packHeightAt(vec2 st)` read;
- the marker `/*pack_surface*/`, just after the values above are set.

Without a pack `packHit` is false or the names don't exist, so test `#ifdef USE_BLOCK_PACK`. **A shader must also look good
with the game's own textures**: that is what a player has today.

### What a player's machine is

The bar is this laptop: Intel Iris Xe (integrated), in Chrome, WebGL 2, three.js 0.186.

| Quality | Aim at 1920x1080, render scale held at 1, against today's Lightweight Shader in the same view and minute |
| --- | --- |
| low | no more GPU time than the Lightweight Shader |
| medium (the default) | at most 1.5 times its GPU time |
| high | for a better GPU: at most 3 times |

Measure with the showcase's benchmark (GPU timer queries, interleaved with the baseline, because other jobs share this
machine) and make sure the page runs on the Iris Xe and not on a software renderer (`WEBGL_debug_renderer_info`).
Aims, not claims: report what was measured.
