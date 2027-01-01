# Daylight Shader (tag `opus`)

Opus 5.6's shader for the game. It meets the contract in `../README.md`; `createShader(game, options)` is in `index.js`.
The game's menu uses it since 2026-12-22 (`src/gameShader.js`).

The idea behind it: a voxel game knows its whole geometry, so the light of a room does not have to be guessed from the
screen every frame. It is worked out by the block on the CPU when the world changes, and read back with a few texture
reads a pixel. The GPU time that saves pays for the rest.

## A frame

1. **Room light** (`voxelLight.js`, CPU, only when blocks or lamps change): how much sky each block of air sees, the
   coloured light of the lamps with soft shadows, and where most of that light comes from. Three small 3D textures.
2. **The sun's shadow map**, one map that moves a whole texel at a time, so its edges hold still.
3. **The world**, once, into a small-float target where light may go above 1.
4. **Water**: a copy of the picture with its depth, bent and mirrored by the waves. **The sky** is drawn last, so only
   what shows of it costs anything.
5. **Light in the air** and **the glow**, at a quarter of the size and below.
6. **Haze, exposure, film**, then **smooth edges**.

All colours of the hour come from one table (`palette.js`), so the sky, the haze, the shade and the water agree.

## Effects and switches

| id | what it does | low | medium | high |
| --- | --- | --- | --- | --- |
| `volume` | sky and lamp light by the block: dark corners, lit rooms, lamp shadows behind pillars | 64 blocks | 96 | 128 |
| `relief` | relief read from the game's own textures; with a pack, parallax from its heights | off | 14 steps | 26, stones shade each other |
| `gloss` | highlights of the sun and the lamps, the sky in polished stone, metal and ice | on | on | on |
| `mirror` | puddles, ice and polished floors show what stands on them | off | 11 steps | 20 |
| `wet` | rain darkens what soaks it up, lies in puddles, and drops make rings | on | on | on |
| `water` | depth and colour, waves, light on the bed; mirrored land | sky only | 14 steps | 26 |
| `air` | sunbeams between trees, the glow in the air round a lamp, shafts under water | off | 8 steps | 16 |
| `glow` | what is bright glows a little | 3 levels | 4 | 5 |
| `clouds` | clouds' shadows drift over the land | on | on | on |
| `haze` | distance; thicker at dawn, dusk and in rain | on | on | on |
| `eye` | the eye gets used to a dark room or the night in about a second | on | on | on |
| `edges` | smooth edges | on | on | on |

The sun's map is 1536, 2048 and 3072 texels a side and reaches 26, 36 and 50 blocks from its middle, so a texel is about
3.5 cm at every quality. Past the map, how much sky a place sees stands in for its shadow. The clouds are flat at low and
have thickness at medium (6 steps) and high (12). `features` reports `air`, `relief` and `mirror` as off at low, where they do not exist.

## What it costs

Measured on 2026-12-22 with `src/shaders/showcase/bench.mjs` at 1920 x 1080, render scale held at 1, six rounds in turns, on
`ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x00009A49) Direct3D11 vs_5_0 ps_5_0, D3D11)`. The GPU time is the median in
milliseconds; the factor is against the Lightweight Shader in the same rounds. Other jobs shared the machine, so trust the
factors more than the milliseconds.

| Scene, textures | Lightweight | low | medium | high |
| --- | --- | --- | --- | --- |
| village, the game's | 27.9 | 15.2 (0.56x) | 24.3 (0.84x) | 30.3 (1.08x) |
| forest, the game's | 28.8 | 14.1 (0.49x) | 29.7 (1.04x) | 45.0 (1.61x) |
| lake, the game's | 41.3 | 16.4 (0.50x) | 30.4 (0.97x) | 64.6 (1.42x) |
| interior, the game's | 35.2 | 10.2 (0.29x) | 30.1 (0.81x) | 37.4 (1.08x) |
| rain, the game's | 21.4 | 13.4 (0.62x) | 20.3 (0.96x) | 25.4 (1.18x) |
| village, `opus-128` | 33.9 | 25.5 (0.77x) | 35.1 (1.04x) | 43.2 (1.27x) |
| wall, `opus-128` | 18.5 | 10.4 (0.56x) | 19.5 (1.05x) | 27.3 (1.47x) |
| ruins, `opus-128` | 25.8 | 17.0 (0.65x) | 26.9 (1.05x) | 39.1 (1.52x) |
| lake, `opus-128` | 38.0 | 26.1 (0.68x) | 42.7 (1.19x) | 52.6 (1.43x) |

The aims were 1.0x, 1.5x and 3x. Larger sun's maps (2048, 3072, 4096) were tried and dropped. In that
run the forest at medium measured 1.7x, but a second benchmark was running beside it, so how much of that was the map is not
known; the gain, a finer ripple on slanted shadow edges, was small.

What one switch costs at medium, as the time it saves when off, from the fastest twentieth and fifth of 216 frames each (whole
frame: 14.7-16.8 ms on the green, 16.1-18.0 at the lakeside, 12.4-19.1 in the rain). Differences under about 0.5 ms are noise:

| Switch | ms | Switch | ms |
| --- | --- | --- | --- |
| `edges` | 2.3-2.8 | `water` (lakeside) | 0.7 |
| `gloss` | 1.8-2.4 | `volume` | 0.6-0.7 |
| `mirror` (rain) | 3.6 or more | `wet` (rain) | 0.6 or more |
| `air` | 0.7-0.9 | `relief`, `clouds` | under 0.3 |
| `glow` | 0.7-0.9 | `haze`, `eye` | not measured: a few numbers a frame |

On the CPU the median frame was 8.2 ms with the Lightweight Shader and 10.8, 9.7 and 13.3 ms at low, medium and high. Low above
medium shows how noisy that is: read it as a few milliseconds more, no finer. The whole block light
takes 82, 163 and 312 ms at the three qualities. While playing it is spread at about 2.5 ms a frame; only when the shader
goes on, or the player jumps more than 12 blocks at once, is it done in one go, which is a short hitch.

**Flicker**, as the mean change of a pixel against its neighbours in time on a slow glide (Lightweight Shader / medium):
forest 6.7 / 5.5, room 2.0 / 1.7, cottage by night 2.4 / 1.7, yard in rain 2.8 / 1.7, green 2.6 / 2.6, hill view 1.2 / 1.2,
yard wall 2.6 / 2.7, lakeside 4.0 / 4.8. The lakeside is the one view clearly above the baseline: tall grass sways right before
the lens there, with more contrast between its lit and shaded blades. Taken before the last change to the sun's map and shade.

## Choices made, and refused

- **No temporal accumulation (TAA) and no noise that changes from frame to frame.** They hide sampling noise by smearing
  frames together; on block textures that ghosts and crawls. Every filter here gives the same answer for the same view.
  The one dither, in the air pass, is a fixed 4 x 4 pattern that a 4 x 4 average removes exactly.
- **No screen-space ambient occlusion.** The block light already knows the corners, costs less, and does not change at
  the screen's edge. Its price: corners are as fine as a block, not as a stair or a fence.
- **No contact-hardening shadows (PCSS).** They need many noisy reads. A cubic filter in four reads holds still.
  Every read is compared with the surface's own plane, so thin things (a layer of snow) keep their shadow.
- **Tone:** colours up to three quarters of white pass as they are, and only what is brighter rolls off. A filmic curve
  over everything would have shifted the blocks' own colours.
- **Shade is paler than a real sky would make it.** Physically blue shade turned grey stone blue.
- **Parallax is 5.5 cm deep and held at a slant.** At 11 cm the marching steps showed as stripes in grass.
- **Relief from the game's own textures is gentle** (it is a guess: light is high, dark is low). Stronger, it sparkled.
- Sharp reflections of what is outside the picture are not possible with this method; they fade into the sky's colour.

Published techniques are credited in `glsl.js` and `voxelLight.js`. The code is our own, and nothing was taken from any
shader pack.

## When something is missing or fails

- No `EXT_color_buffer_float`: half-float targets; without `EXT_color_buffer_half_float` either, ordinary 8-bit ones,
  where light stops at 1 and the glow is weaker.
- An error in a frame turns the shader off, gives everything back and draws the plain world.
- Off restores every material, light, fog, uniform and renderer setting; the tests compare them before and after.

## Limits

- The block light reaches 32, 48 or 64 blocks from the eye; past it, only the sun's height and the hour light a place, so a
  far cave mouth is brighter than it should be. It holds the 160 lamps that matter most.
- Lamp shadows are soft and by the block. A creature casts none by torchlight, a fence only a faint one.
- After a block changes, the light follows within a few frames to about a second, as the CPU budget allows.
- Reflections use the last picture for floors, so in a fast turn a puddle's picture is one frame late.
- The edge of a sharp shadow that runs at a slant has a fine ripple, up to 0.8 of a texel (3 cm), and a low sun
  stretches it. That is what a shadow map gives after a cubic filter; a finer map makes it smaller, not gone.
- Trees farther off than the sun's map reaches (26, 36 or 50 blocks) stand without a cast shadow, which shows from a hilltop.
- Rain by day is clearly dimmer and greyer than under the Lightweight Shader. That is meant, but it is a matter of taste.
- Haze and fog close in a little sooner than the Lightweight Shader's, which shows from a hilltop.
- With the game's own textures medium and high look much alike; high shows its worth with a texture pack and at the water.
- Leaves seen edge-on against the sky still sparkle a little, as in the Lightweight Shader; only more samples would cure it.
- The Nether, the End and other places without a sky get flat light from the game's own ambient colour, plus the lamps.

## A trap in three.js (0.186), for whoever patches materials after this

When a material goes back to a program it has used before, three.js keeps the uniform table of the *last* compile.
Switching shaders on the game's shared materials then binds the wrong textures: terrain disappears, or WebGL reports a
feedback loop. `Patches` in `materials.js` keeps the right table for each side and swaps it. A test covers it.

## Files, tests, tools

`index.js` the frame and the contract; `glsl.js` all GLSL; `materials.js` patches on the game's materials; `voxelLight.js`
the block light; `palette.js` the hours; `pictures.js` small generated textures and the table of what blocks are made of.

    node --test tests/shaderOpus.test.js
    node src/shaders/showcase/build.mjs --shaders=opus --out=outputs/shader-showcase/work-opus/page
    node src/shaders/showcase/start.mjs <log> src/shaders/showcase/shoot.mjs --page=<page> --out=<folder> --shaders=lightweight,opus --packs=game
    node src/shaders/showcase/start.mjs <log> src/shaders/showcase/bench.mjs --page=<page> --scenes=village,lake --entries=none,lightweight,opus:low,opus:medium,opus:high

## Putting it in the game

(Done on 2026-12-22, in `src/gameShader.js`, with `materialsChanged()` called after a pack change. What follows is the note it was made from.)

The shader needs no change to a game file to run. To offer it, `src/main.js` would build it where it builds the
Lightweight Shader (line 402), for example:

```diff
+import { createShader as createDaylight } from './shaders/opus/index.js';
-    this.shader = new LightweightShader(this);
+    this.shader = chosen === 'daylight' ? createDaylight(this) : new LightweightShader(this);
```

`chosen` is whatever the settings menu stores; the two must never be on together, because both patch the same materials.
After the block atlas or a resource pack changes, call `this.shader.materialsChanged?.()`. Without it the relief and the
shine keep the old pack's table. Neither change has been made or tried in the game itself.
