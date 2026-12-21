# The cinematic look

How a Blockyland film is lit and coloured, shot by shot: the default look that films the scene's own light, named looks
for the stagings that match them, the numbers a good frame measures, and the check that holds every shot to them.

**The default look is `natural`. A named look is used only when the story's setup matches it very well.** The
user, 2026-11-26: "add to the guideline that the default is natural, unless the story suggested a setup that matches
some mode in cinematic mode very well". Section 4 has the question to ask of each named look.

The renderer itself (accumulation, depth of field, bloom, ambient occlusion, light shafts, bounce light) is
`CINEMA_RENDERING.md`: this guide is what to ask of it. The tools are `src/cinema/cineLook.js` (the rig and the looks)
and `src/cinema/cineLookMetrics.js` (the measurements); the check is `film/scripts/check-film-look.mjs`; any picture
can be measured and judged with `film/scripts/measure-look.mjs`.

It was written against *The Ultimate Pillager Invasion* trailer (`outputs/references/pillager-invasion/`, `NOTES.md`,
shots 1, 7, 9, 10, 11, 17, 24), after the user put it beside *The Age of Broken Blocks* episodes 1-2: "flat
single-source light, black interiors, faces in shadow, grey-brown palettes". The reference is the standard for craft
(light, colour, depth), never for content.

## Known limits (the skill is closed, 2026-11-27)

**The skill is closed**: the user, 2026-11-27, after watching round 04's test (`natural` and the Theater close-up fix):
"CINEMATIC_LOOK is good". Before that it had its three critic rounds (`SKILL_BUILDER_CRITIC.md` section 8), whose last
verdict was "not yet"; the limits below are what is still short.
Nothing in its test looks broken. What it reached: faces at the reference's exposure with a lit and a shade side, held
when the key is turned; no flooded planes; a blue night; a check that faults a flooded rim, a flash-lit face and a hot
cheek. These are open; the frames and numbers are in `outputs/skill-tests/cinematic-look/round-03/critic/REVIEW.md`.

**Start from the default look.** The
user, 2026-11-26: "add to the guideline that the default is natural, unless the story suggested a setup that matches
some mode in cinematic mode very well".
Light a scene with `natural` (section 4: it takes the scene's time of day and its real sources, and adds the lens, an
exposure for the face, a fill and haze, and no light the scene does not have); leave it for a named look only when
the scene answers that look's question with a clear yes. `natural` was built in round 04 and the user closed the skill on
its test (2026-11-27); its frames and numbers are in `outputs/skill-tests/cinematic-look/round-04/DELIVERY.md`.

**Which named look to use today.** Ready: `goldenHour`; `neutral` with `side: 'face'`; `overcastBattle` for wides and walks.
With care: `duskSmoke` (a red line on dark hair), `blueNight` (lamps behind the figures; it is cobalt), `backlitFire`
(wide and medium shots, Theater's Cinema preset only). Not yet in close and medium shots: `pinkDusk`.

1. **The rim is a thin line** (2-4% of a head) on the outline of every part, in the look's rim colour. On pale armour
   by day it reads as light. Under `pinkDusk` and `duskSmoke` it is a red line, and round dark hair or cloth a red
   line on black. Pass `rim: { edge: .3 }` there and point `rimSide` at the paler figure. The reference's is a glow
   over 6.5% of the face, +0.03 to +0.11 on the skin, with the side planes lit at 0.13-0.20.
2. **Dark hair and dark cloth on the shade side go black** (0.00-0.04). Turn the figure, or put the key on that side.
3. **The key comes from the lens's left unless the shot says otherwise.** Write `side: 'face'` in every close shot. In
   a medium or wide shot it moves the scene's sun and a sunlit wall can fall into shade: look at the background, or
   keep the side and add a bounce (4).
4. **Dark skins are under-exposed under every look** (0.03-0.2). Add
   `bounce: { color: '#f2c8a8', intensity: .9, az: 14, el: -10 }` (up to 1.2 with no pale face in the frame).
5. **Two faces turned to each other cannot both be lit by `side: 'face'`** (one is left at 14-35 of 255). Keep the key
   within 20° of the lens and add `bounce: { color: '#f2c8a8', intensity: 1, az: 20, el: -8 }`.
6. **`side: 'face'` is read at the first frame of a shot that is drawn.** A still from the middle of a shot can be lit
   from the other side than playback: judge faces in the Theater bundle.
7. **`pinkDusk` shades violet and `goldenHour` lights skin orange.** For close and medium dusk shots use `duskSmoke`,
   or pass `fill: { color: '#8fa8ff' }`.
8. **`blueNight` is cobalt and its mist is local.** One lamp lights about 6 blocks: put one behind every second
   figure. Legs go black, and in a close-up a helmet plane that faces the backlight is three times the face.
9. **`backlitFire` and gold close-ups are one temperature, and backlit close-ups have flat faces** (cheeks within
   1.0-1.2). A second temperature comes from the costume, not the look: the reference's steel is blue-grey where it is
   lit (`CHARACTER_SURFACE.md`, when it exists). Armour planes are still flatter than the reference's (a pauldron's top
   to its front 1.19 against 3.2), and the rim takes a third to a half of what modelling there is.
10. **A shot's look cannot change `key` and `fill` together** (it throws). Change one, or build the look with
    `withLook` first.
11. **Watch in Theater's Cinema preset.** In Fast the fire has no gold air, the fog is a third darker, and the rim's
    line is hard. Since round 04 (2026-11-27) Cinema draws a close-up's background and shadows smooth with one render,
    and a paused frame is refined to sixteen (section 8). What is still short there: a figure IN FRONT of the focus
    keeps a firm outline (it is blurred inside its own shape only). The export draws its background with the same
    gather blur since 2026-12-09 (`settings.lensGather` is on by default): with the eight-tap fill a rendered
    close-up's background was sixteen offset copies, a grid with streaks the user called "tainted glass" (it measured
    0.010-0.012 against Theater's 0.004 on the same patch, and 0.003 for the reference). The export keeps the look's
    full grain, which is made for a 1080p video.
12. **The check does not see** the rim's line, a black plane, a violet shade, any face but the subject's, or a hot
    cheek in a medium shot. Its `flat-face` in medium shots and `no-silhouette` on a large near figure cannot be
    believed. Nor can `shadow-teeth` on a medium shot whose face is wholly in the key's shade (round 04: it reported
    0.3-0.7 on three such shots whose faces show no sawtooth at 500%; it holds on close-ups, where it has its mutant):
    look at the frame. Unit tests do not hold the band's colour, place or strength.

## 1. What good looks like, in numbers

Every shot of the reference has a **colour idea**: one warm light against one cool one. A low sun or a fire as the key
with blue or magenta in the shadows; or the reverse at night, blue everywhere with a warm lamp behind. On top of it:

- an **edge light** on every figure, from behind and to one side, in the colour of the fire or the sky;
- a **sky that is a gradient** (pink to violet, teal to gold), with the glow on the side the light comes from;
- **haze**: ground beyond the subject fades into the sky's colour at the horizon, and the air itself glows toward a
  light that is in the frame;
- **shadows that are never black**: a face can always be read;
- **night that is blue and lit**, with warm or pink practical lights and long shadows;
- **bloom** on what glows (eyes, gems, lamps, fire), and nothing else burnt to white;
- **three depth layers**: something soft close to the lens, the subject sharp, the far ground soft and hazy.

Measured on 1920-wide frames of the reference (`node film/scripts/measure-look.mjs --rects=film/guides/tests/CINEMATIC_LOOK/reference-rects.json --judge`;
the rectangles for face, background, rim and body are in that file; brightness is Rec.709 luma of the display values,
0 to 1):

| Reference shot | mean | p05-p95 (contrast) | black | white | colourful | warm / cool | hues | face | behind it | ΔE | rim gain | focus ratio |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 two-shot, dusk, fire behind (3.0 s) | 0.34 | 0.10-0.64 (0.54) | 0% | 0% | 0.29 | 30% / 41% | 6 | 0.36 | 0.34 | 28 | 0.22 | 9.3 |
| 7 line-up, day, low sun (14.4 s) | 0.41 | 0.09-0.76 (0.66) | 1% | 0% | 0.22 | 30% / 47% | 8 | 0.45 | 0.49 | 47 | 0.10 | 1.0 |
| 9 rank against the fire (21.0 s) | 0.60 | 0.27-0.90 (0.64) | 0% | 2% | 0.27 | 75% / 21% | 4 | figures 0.56 | 0.75 | 23 | | |
| 10 night rank (23.5 s) | 0.21 | 0.03-0.58 (0.55) | 8% | 0% | 0.16 | 23% / 71% | 6 | 0.12 | 0.61 | 60 | | |
| 11 close-up, day (25.1 s) | 0.32 | 0.09-0.67 (0.59) | 2% | 0% | 0.24 | 61% / 34% | 7 | 0.33 | 0.33 | 28 | 0.34 | 5.5 |
| 17 run at the lens (36.2 s) | 0.54 | 0.15-0.80 (0.64) | 0% | 0% | 0.20 | 22% / 73% | 6 | figure 0.26 | 0.73 | 48 | | 7.5 |
| 24 dusk fog (46.6 s) | 0.25 | 0.07-0.34 (0.28) | 3% | 0% | 0.16 | 72% / 20% | 4 | figure 0.09 | 0.32 | 26 | | 2.6 |

The colours behind those numbers (mean colour of a region of the frame, `outputs/skill-tests/cinematic-look/round-01/ref-colours.txt`):

| Reference shot | sky / haze | lit skin | what else |
| --- | --- | --- | --- |
| 1 | magenta smoke `#7b3f69` (brightness 0.31) | `#994a59`, `#b95c84` | helmet body `#24345e`; its lit edge reaches 0.56 |
| 7 | sky `#aaafdc` (0.70) | `#d8675f` | rock `#7e7b70`, its shadow `#616f79`; grass `#525e48` |
| 9 | teal side `#879bb3`, gold side `#f6d184` (0.83) | | ground `#776665`; the fire's core `#fde39d` |
| 10 | sky `#1b2037` (0.13), mist `#586396` (0.39), lamp glow `#e198c6` (0.67) | | ground in the light `#5c4736`, in shadow `#252636`; figures `#1f1723` (0.10) |
| 11 | soft blobs of `#dc795f`, `#928457`, `#a99195` | lit `#b4503f`, shade side `#813b26` | helmet top (the rim) `#495263` against its front `#323743` |
| 17 | sky from pink `#d9b4de` to lavender `#a7aad2` (0.68-0.75) | | mountains in haze `#99b4cf`, `#b2b6c3`; ground `#74443a` |
| 24 | fog from rose `#744657` to blue-grey `#3d444f` (0.27-0.32) | | the far figures, in the fog, `#5d4141`; ground `#692b1b` |

And Broken Blocks episode 2, judged the same way (the picture inside the letterbox;
`--rects=outputs/skill-tests/cinematic-look/round-01/episode2-rects.json --judge`):

| Episode 2 frame | mean | contrast | black | colourful | warm / cool | hues | the judge says |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 95 s | 0.28 | 0.77 | **16%** | 0.23 | 86% / **1%** | 3 | crushed, one-note |
| 330 s (a close shot: the face **0.23**, its darkest twentieth 0.02) | 0.33 | 0.61 | 7% | 0.17 | 31% / 68% | **2** | narrow, face-dark |
| 365 s (an interior) | 0.20 | 0.53 | 12% | 0.19 | 100% / **0%** | 3 | one-note |
| 520 s (a sunlit court) | 0.46 | 0.71 | 0% | 0.30 | 82% / 16% | 5 | holds up: exposed and coloured. The check has no measure of how flat the modelling of a figure is |

What the numbers say:

- **The reference is not bright.** Its frames average 0.21 (night) to 0.60 (the fire); a day close-up is 0.32. It
  looks rich because nothing is black (at most 8% of a night frame is under 0.04; ours reached 16%) and nothing is
  burnt (2% at most, and that is the fire).
- **Every frame holds both temperatures.** Of the coloured pixels, the smaller of the warm and cool shares is never
  under 20%. Ours: 0-1% cool in firelit scenes. That is the "grey-brown" the user saw: one temperature only.
- **The colour sits in many hues**: 6 to 8 of twelve 30° bands by day, 4 in a fire or fog frame. Ours: 2 and 3.
- **A face sits at the brightness of its background and separates by colour.** Faces 0.33-0.45 against backgrounds
  0.33-0.49: the difference in brightness is nearly nothing, the difference in colour is ΔE 28-47 (a warm face on
  violet haze, on green). Do not try to separate a face by making it the brightest thing; give the background another
  hue. Silhouettes (fire, night, fog) separate the other way: 0.19-0.49 darker than a glowing ground, and 93-100% of
  the figure's pixels stand off the mean colour of what surrounds it.
- **A figure is modelled.** Across one face the lit cheek is 1.2 to 1.7 times the shade cheek (shot 1: 0.49 against
  0.39; shot 11: 0.50 against 0.30). On armour the lit edge faces are at 0.59-0.62 and the fronts and sides in shade
  at 0.13-0.16 and blue (`#242837`): 3.8 to 1 on screen, about 17 to 1 in light. A figure whose planes are all at one
  brightness is the fault the user named first, and round 1 of this skill still had it (cheeks 1.03 to 1, armour
  1.16 to 1) under a "look": a colour wash is not modelling.
- **Skin stays skin**: saturation 0.46-0.71 on the lit side and on the shade side, hue 0-20°. The shade side of a face
  is a darker skin colour, never grey and never blue; at night a face is a dark magenta-brown (`#492940`), not blue.
- **The rim** is a band 8-9% of a head wide, 0.18 (a saturated red strip on skin, shot 1) to 0.38 (a helmet's edge at
  0.62 beside 0.22-0.26, shot 11) brighter than the body next to it; 0.10 in the line-up. It peaks at 0.53-0.74 and
  differs from the body in colour. It reads because the body beside it is dark. **No figure has a burnt pixel.**
- **Depth of field**: in close shots the face is 5.5 and 9.3 times as sharp as the background (acutance: the mean
  absolute Laplacian of luma over the region's mean brightness, measured on the picture averaged over 3 x 3 pixels so
  one-pixel noise does not count); 7.5 in a medium with mountains in haze, 2.6 in fog; a line-up is sharp throughout
  (1.0).
- **Skies are pale and coloured**: 0.68-0.75 bright, saturation about 0.2, by day and dusk.
- **Night**: mean 0.215, **median 0.155** (half the frame is darker than that); a sky of 0.15 (its top 0.05-0.07) over
  a violet mist of 0.33-0.57; figures at 0.10, a fifth to a third of the mist behind them; a lamp whose halo reaches
  300 px each way; warm streaks and long shadows on the ground toward the lens.
- **Fog**: the brightest twentieth of the frame is 0.34; the near figure 0.10 on fog of 0.31, the far figures 0.23;
  the ground (0.23) darker than the fog; two fog colours across the frame (rose 337°, blue-grey 228°).

`LOOK_LIMITS` in `cineLookMetrics.js` puts a limit just outside each of the reference's ranges (every reference frame
passes: `measure-look.mjs --rects=... --judge`): mean 0.16-0.66, contrast at least 0.24, black at most 12%, white at
most 6%, colourfulness at least 0.12, at least 18% of the colour on the lesser side of warm/cool (the reference's
least is 20%), at least 4 hue bands, a night's median at most 0.17 (reference 0.155), a day face at least 0.28 (0.10
at night or against a light) with its darkest quarter at least 0.05, **a lit cheek at most 0.55** (140 of 255; the
reference exposes a lit cheek at 112-131 under three different lights: `face-hot`), cheeks at least 1.1 to 1 (the
reference's flattest face; under every look but a night; in a close shot with the face's paint divided out), a
face's saturation at least 0.4 (every look but a night) and its hue not blue (170-265°), under a backlit look a face
no brighter than what is behind it (`face-flash`), a face at least 0.10 off its background in brightness or ΔE 18
in colour, at least 60% of the figures of a wide shot standing off their surroundings, figures of a backlit or night
look at most the look's `figure` share of what surrounds them (0.35 at night and in fog: the reference is 0.19 and
0.28 by this measure) and their median at least 0.04 (`figure-black`), the rim adding at least 0.15 (0.08 in a wide
shot) on at least 8% of the outline unless the subject already stands 0.3 off its ground (reference shots 17 and 24
have no rim), **no more than 40% of what the rim adds on the outline left 15% of a head further in**
(`rim-floods`: the reference's rim is a band of 8-9% of the head), at most 2% of the subject burnt white, and in
close shots a focus ratio of at least 4.5. Round 2 had three of these between its own test and the reference
(`figure` 0.55, a night's median 0.22, cheeks 1.15), rated a flooded rim above an edge, and did not judge a face
under a backlit look for anything but darkness. Round 1 had
three of these at its own test's numbers (8% for the lesser temperature, 3 hue bands, a focus ratio of 2.5) and no
measure of modelling at all, and its check passed 19 of 30 day rows of the film drawn with no look.

## 2. The tools

```js
import { createLookRig, createLookProbe, LOOKS, withLook, mixLooks } from '../cineLook.js';

const rig = createLookRig(stage);                 // once, after addSkyAndHorizon(stage, ...); nothing else to call
const shots = rig.shots([
  { at: 0, scene: 'hill', name: 'Close', cam, look: { name: 'goldenHour', subject: hero, side: 'face' } },
  { at: 2, scene: 'hill', name: 'Wide',  cam, look: { name: 'goldenHour', subject: [hero, friend] } },
  { at: 4, scene: 'hall', name: 'As before', cam },          // no look: the film's own light() applies
]);
await D.mount({ shots, light, ... });
window.pilot.lookProbe = createLookProbe({ stage, rig, cast, render: t => window.pilot.renderFrame(t) });   // for the check
```

- **`createLookRig(stage)`** adds two lights to the stage (a fill and a rim, both without shadows; the stage's sun is
  the key and the one shadow caster) and a sky of its own, and from then on lights every shot that names a look, each
  frame, once the frame is posed and the camera placed (`stage.onFrame`, called by `claudeDirector.js`).
- **A shot's `look`** is a name (`'pinkDusk'`), a look object (`LOOKS.pinkDusk`, `withLook(...)`, `mixLooks(...)`), a
  function of `t` returning one of those, or `{ name | look, subject, size, side, keyDir, local, ...changes }`:
  - `subject`: an actor (lit and focused at the head), several (the middle of their heads), a point, or a function of
    `t`. Without one, the point the camera looks at.
  - `side`: `-1` the key from camera-left (default), `1` from camera-right, `'face'` from the side the subject's face
    is turned to (section 5); with several subjects, the face turned furthest from the lens. `'face'` is read once
    a shot (the first frame of it the rig lights) and kept: a head that turns inside a shot does not swing the key
    across the lens. Fill and rim go to the other side.
  - `rimSide`: `-1` or `1`, the side of the lens whose outline carries the rim's band. By default the side away from
    the key. Since round 03 the band is on the outline whichever side it is given (it no longer lights the side
    plane of a head), so `rimSide` is a choice of outline, not a way to keep a plane dark.
  - `size`: `'close' | 'medium' | 'wide'`; by default from how much height the frame shows at the subject (under 1.7
    blocks close, under 5 medium).
  - `keyDir`: a world direction toward the sun, for a scene whose sun must stay put from shot to shot (the fill and
    the rim still follow the camera).
  - anything else is a change to the look for this shot: `{ name: 'pinkDusk', rim: { edge: 1.2 }, exposure: .92 }`.
    A change that is a colour idea of its own (smoke close behind a two-shot) is a look in `LOOKS` (`duskSmoke`),
    not sixteen values in a film.
- **`rig.shots(list)`** gives each shot with a look the look's lens: focus on the subject, and the f-number that blurs
  the far background by the look's `blur[size]` pixels (40-52 close, about 15 medium, 4 wide, on a 1080-high frame). A
  shot or camera that sets its own `lens` keeps it.
- **`rig.practical({ at, color, intensity, distance, size, glow, unlit })`**: a lamp, a window or a fire: a box brighter
  than white (it blooms) with a point light; `.set(level)` dims or flickers it; `unlit` is its colour when out (null:
  nothing shows).
- **The figures' shading is the rig's.** Every figure in the scene (anything with a `head`) gets four things added
  to its standard materials the first time the rig sees it, and no film has to call anything: its own exposure (the
  key held at one strength on the plane of the head the lens sees), a ramp from light to shade across the figure that
  only darkens, cooler toward the shade, the rim as a band along its outline, and a cap on mirror highlights
  (section 3). The band needs to know where each vertex is in its part's box: the rig adds two attributes to every
  mesh of a figure it prepares (`lookBox(geometry)`).
  `rig.prepare(objects)` does the same for what is not a figure (an instanced army's template). With no look on, a
  figure draws exactly as before. `softenMetals` is still exported and no longer needed.
- **`halo`** on a practical (`rig.practical({ ..., halo: 6, haloStrength: .6, haloColor: '#8fa4f4' })`): the lamp's
  glow in the air round it, in blocks, in the lamp's colour unless `haloColor` says another (mist lit by a warm lamp
  in blue air is pale blue). A look can carry the lamp of its scene: `rig.practical({ ...LOOKS.blueNight.practical, at })`.
- **`rig.apply(look, { camera, subject, side })`** and **`rig.off()`** for a film that drives it by hand; `rig.current`
  says what the last frame used.
- **`withLook(look, changes)`**, **`mixLooks(a, b, k)`** (a sunset going to night inside a shot).
- **`createLookProbe({ stage, rig, cast, render })`** draws a frame (film grain off) and measures it; the page exposes
  it as `window.pilot.lookProbe` for the check.
- **Looks off and on.** `?look=off` on the page, or the **L** key while it plays (a Theater bundle too), turns every
  look off: the film's own `light()` then lights every shot, so call `rig.off()` at its top and light the shot there
  when `!rig.enabled` (see `src/cinema/skillTests/cinematicLookFilm.js`). It is the before-and-after of any shot.

## 3. How the lights are placed

Every angle is measured round the subject from the camera: 0° is at the lens, 90° to its side, 180° straight behind
the subject. So the lighting is set for the shot, as a film crew relights each set-up, and it follows the camera:

| Light | Where | How strong | Does |
| --- | --- | --- | --- |
| key (the sun, shadows) | 62-68° to one side, 30-38° up, by day and dusk; 128-158° (behind, to one side) in the backlit looks | 3.3-3.9 by day; 2.4-5 behind | the colour idea; lights one side of a head; throws the shadows |
| fill (no shadows) | 20-26° on the other side, low | **0.4-0.5: a tenth of the key** | a pale blue or violet in what the key misses: no black, and the shade stays dark |
| bounce (no shadows; backlit looks) | 14° on the key's side, from below | 0.45-0.9 | the fire's or the ground's warm light on a face whose key is behind (a blue fill alone on skin is grey) |
| rim (no shadows) | 116-122° round, on the side away from the key (`rimSide`), 34-36° up | **lamp 0.4** (a lamp lights whole planes), and the band the figures' shader draws on the outline: `rim.edge` 0.45-0.6 by day and dusk, `key.edge` 0.5-0.8 when the key is behind (and the lamp 0.2 there) | a strip 9% of a head wide along the outline of a head, a helmet, a shoulder, an arm, and their tops |
| ambient (hemisphere) | everywhere | **0.4-0.5** | the sky's colour from above, the ground's from below |
| environment (the sky reflected) | | 0.1-0.15 | what metal mirrors |

- **The ratio is the look, and it is read on screen.** On a helmet or a pauldron the shade side is at most 0.2 and the
  lit side at least 2.5 times it (the reference: 2.5 and 3.2, shade armour 0.15-0.18); across a face the shade cheek
  is 0.58-0.79 of the lit one. (Round 03 on the skill test's pale armour: 1.6 on the helmet and 2.3 on the pauldron,
  shade planes at a median of 0.19-0.27: short of it, see Known limits.) A unit test still holds the lamps (the plane toward the key at least 6 times the plane
  away from it in light, the plane toward the lens at most 0.62 of the key's plane), but lamps are not the picture:
  round 02 passed that test with armour at 0.87-1.4 between its lit and its shade side on screen, because the rim
  painted the shade side back up. Round 1 had ambient 0.9-1.3, an environment of 0.3 and a fill of 0.7-2.2 thirty
  degrees off the lens under a key of 2.4-3.4: three shadowless lights covered every plane the key missed. Raise the
  exposure, not the fill, when a face is dark.
- **Each figure is exposed for its face** (`key.face`, 0.56). What lights a face is the key's strength times the
  cosine between the key and the plane of the head the lens sees. A look's own key stands 62-68° to the side (that
  plane gets 0.3-0.4 of it); a shot that turns the key toward the lens for a box nose or for two faces lights it
  twice as hard, and of two faces the one turned to the key is far the brighter (measured on the faces film under
  round 02's looks: lit cheeks at 142-201 of 255, 114 beside 164 in a two-shot; the reference: 112-131 under three
  lights). The figures' shader scales each figure's own diffuse light (0.6 to 1.6 times) until that plane gets
  `key.face` of the key, so a lit cheek sits near 120 of 255 whatever the key's angle and however the head is
  turned, and the set keeps the key as written. **And it answers the tone of each figure's own skin**
  (`skinTone(head)`: the mean of the head's paint that is skin and at least 0.55 bright; a dark skin cannot be told
  from brown hair and gives no reading): at one light a pale cheek read 0.60 on screen and a
  ruddy one 0.37, so the gain goes three quarters of the way from the figure's tone to a middle one (0.7 to 1.35
  times). `key: { face: 0 }` switches the exposure off, `key: { tone: 0 }` the skin's part of it.
- **A gradient across one flat plane** (a cheek, a chest) comes from the figures' shader: each figure falls from
  light to shade across its own middle (the rig hands the shader the middles of up to twelve figures; a vertex
  belongs to the nearest), by `key.ramp` (1.1 in a close shot, 1 otherwise; 0 with the key behind). **It only
  darkens**: the side toward the key keeps the key's own exposure. (Round 02's ramp also lifted the lit side, by up
  to 1.8 times in a close-up: lit skin 0.376 without it, 0.530 with it, and the eye whites beside a cheek of 0.70
  burnt.) It is taken in two parts, across the lens and toward it. The part across the lens shades the plane that
  faces the lens from its key side to its far side at any key angle: the lit cheek at the key's exposure, the shade
  cheek at about 0.78 of it on screen under a key 60-68° round, 0.84 at 32°, 0.92 at 14° (a key at the lens models
  little). One ramp along the key, as round 02 had, put both cheeks past its end as soon as the key came near the
  lens: 1.00 between the cheeks at three moments of the faces film. A helmet, its cheek guards, a nose and a beard
  fall off together. No bevels are needed for it.
- **The shade side goes toward the fill's colour** (`key.shade`, 0.8 of the way to the fill's hue), so one figure
  carries the warm key and the cool fill, not only the frame.
- **The rim is a band on the outline, not a lit plane.** A rim lamp lights the whole side plane of a block head at
  once, and so does any weight that is constant over a plane. Round 02 drew its "edge" by how far a point is from the
  figure's middle toward the rim: on the side plane of a head every point is the same 0.25 from the middle, and the
  whole plane took nearly the full edge: a helmet's side red over 40% of the head (the reference: a strip of 9%),
  dark hair gone khaki, and armour's shade side painted back up to its lit side (lit to shade 0.87 and 1.38; 2.70
  and 3.48 with that rim taken off). Now the lamp is weak (0.4) and the figures' shader draws the rim as a band: on
  every part (a head, a helmet, a pauldron, an arm: a box), the strip beside an edge of its box **whose next face
  looks away from the lens** (so the edge is on the part's outline) **and toward the edge light**, 0.045 blocks wide
  as the lens sees it (9% of a head; 1.6 pixels at least, so a figure small in a wide shot keeps it), in the rim's
  colour times `rim.edge`, partly the light's own colour so it shows on dark hair. Side edges are drawn on the
  rim's half of the figure, top edges on head and shoulders; a part thinner than 4 cm (an eye, a brow, a mouth) gets
  none. What is left of the plane term (`rim.plane`, 0.5 of a weight that is itself small) is the fill of a head's
  side: the reference's side planes are dim, never black (0.2-0.66 of the cheek). Under a look whose key is behind
  (`backlitFire`, `blueNight`, `overcastBattle`) the band takes the key's colour (`key.edge`) and goes to both
  outlines, as a light from behind does, but not to undersides. The band is an accent: at 0.9-1.5 under the backlit
  looks every part of every figure was drawn round in orange. Numbers to hold: the band +0.15 to +0.38 over the plane beside it and no
  brighter than 1.1 times the lit cheek; the rest of that plane within +0.05.
- **The rim is a light from behind the subject's shoulder, not from behind its back.** A figure here is made of boxes,
  and a face of a box is lit only when the light is less than 90° from its normal. More than 95° round from the lens,
  the rim never lights a face turned to the lens. A head seen three-quarter shows a side whose normal is 30° to 60°
  round: a rim at 116° lights it (a rim at 150°, tried first, lit no face a lens below eye level could see, and the
  "rim" was only on helmet tops seen from above). `tests/cineLook.test.js` holds every look to 95-125° from 24 camera
  positions.
- **So shoot the edge.** The band shows on the outline of the rim's side: the far edge of a head's side plane in a
  three-quarter view, the outer edge of the face of a head square to the lens, the arm and shoulder of that side,
  and the top edges of head, helmet and shoulders from a lens at or below eye level. It reads because the plane
  beside it is dark: keep the fill and the ambient where they are.
- **A rank facing the lens** has every face on its shade side under a key 62-68° round: bring the key nearer the
  lens for that shot (`key: { az: 52 }`), not the fill up.
- **The fill and the rim are lamps, not suns.** They stand a little farther from the subject than the lens does (at
  least 9 blocks) and fall off with the square of the distance: the subject gets the look's full fill and rim, ground
  30 blocks behind gets under a fifth. That is what lets a figure stand off its background. A crowd spread across a
  field asks for suns: `look: { ..., local: false }`.
- **The key must reach the subject.** A low sun is easily hidden by a tree or a ridge, and the face is then lit only by
  the fill. The rig walks the ray from the subject toward the key through the world's blocks and raises or swings the
  key until it is clear, once per shot. `stage.lookPass = id => ...` says which blocks let light through (plants).
- **A backlight is a light near the scene.** The backlit looks say `key.from: 26`: the key's shadows begin 26 blocks
  behind the subject, so a mountain 40 blocks away does not put the whole scene in its shadow, while a tree or a wall
  near the figures still throws its shadow at the lens (and the rig raises the key over it).
- **The lit air** (`air: { strength, density, g, reach }`): the renderer's light shafts, set per look. Air beyond the
  subject scatters the key's light toward the lens, most when the lens looks toward the key and none where the key's
  shadows fall. With the key behind the figures it is the gold of a fire filling one side of the frame while the far
  side keeps the haze's teal; with the key in front it is nearly nothing. The air between the lens and the subject is
  left clear, so a face is never veiled.
- **Haze** (`haze: { color, start, close, reach }`) begins at `start` subject-distances from the lens (`close` in a
  close shot: `goldenHour` says 4.5, so the meadow's green and the trees' pink come through the blur behind a face
  instead of one lilac) and is full `reach` blocks later; `from` pins the start in blocks for a subject that walks
  away from the lens. Never nearer than the subject.
- **Sky.** `sky: { zenith, mid, horizon, glow, anti, glowWide, clouds, cloud, disc }`: `mid` is what most low-angle
  shots show; `glow` is added toward the key and `anti` mixed in away from it; `disc: 0` for a fire, a night or cloud
  (no sun in the sky). The colours are seen as written, a little paler: write them a little more saturated than the
  target (the reference's `#aaafdc` sky is `#8e9ee8` here). The stage's block clouds are hidden under a look (the sky
  paints its own); `boxClouds: true` keeps them.
- **Metal.** A look installs its sky as the scene's environment map, so helmets, blades and crowns carry the sky's
  colours instead of rendering black. A polished metal (roughness 0.26-0.35) answers a light behind it with a mirror
  highlight many times white: the figures' shader compresses a highlight toward `specCap` (0.55 of white in light,
  about 0.72 on screen; the reference's lit metal edges are 0.56-0.74, and at 0.8 a mirrored highlight was a flat
  cream card at 0.84-0.90), so the metal keeps its shine and cannot burn, in any film that uses the rig, whether its author thought of it or not.
  (Round 1 asked each film to call `softenMetals`: the film that called it had armour like matte stone, and the film
  that did not had a helmet burnt white with a bloom round it.)

## 4. The looks

### Start from `natural`

**The default look is `natural`. A named look is used only when the story's setup matches it very well.** The
user, 2026-11-26: "add to the guideline that the default is natural, unless the story suggested a setup that matches
some mode in cinematic mode very well".

Every named look invents its light: a key from a set angle round the lens, a sky, a band of light on the outline,
lamps. Each is one staging. The user on `blueNight` used for a night that is not its staging: "blueNight assumed
lighting coming from the back, but if the story is just night without lighting coming from the back, it creates a glow
around people's outline which looks weird because there is no light source around. Shouldn't there be a default mode
that has the cinematic effect such as blurred background when zoomed in, etc, and works for all kinds of settings? I
feel the cinematic look we have now are for special setups, but there should be a default setup which works for any
setup if the setup doesn't fit into any of the cinematic look mode".

`natural` films the scene's own light, and it comes from one of two places.

**A film that already lights its scenes keeps its light.** The user, to the session that will move episode 1 onto it:
`natural` "would be the default mode and it won't change the movie's original light setup". A shot under `natural`
that names no `time` and no `sun` is lit by what the film's own `light()` has put on the stage for it: the sun's
place, colour and strength, the sky, the ambient light, the haze, the exposure, the film's lamps, its bloom and its
grade are left exactly as the film set them (a unit test holds each). `natural` then adds the lens (the background soft
by the size of the shot), a weak fill near the lens in the stage's own sky and ground colours (a tenth of the sun, 0.3
at most; `fill: { intensity: 0 }` for none) and, in Theater Mode, the fine shadow map round the subject; where the
film's sun or a declared source stands behind the subject it draws a thin edge in that light's colour (`key: { edge: 0 }`
for none). Nothing of the figures' own shading is changed unless the shot asks for it: `expose: true` gives each
figure the exposure for its face that the named looks give.

How a film hands its light over: it does nothing new. Its `light()` goes on setting its sun, sky and lamps for the
shot, as it does for a shot with no look, and the rig reads the stage after it:

```js
const rig = createLookRig(stage, { default: 'natural' });      // every shot that names no look: the film's light, and the lens
function light(scene, t) {                                     // the film's own light, as it always was
  const shot = shotAt(t);
  if (shot.look && rig.enabled && !rig.keeps(shot, t)) return; // a named look lights the shot itself; natural with no time does not
  rig.off(); applyLook(stage, MY_LIGHT[scene]);
}
```

With `default:` a shot has no `look` of its own and an existing `light()` already does this; `rig.keeps(shot, t)` is for
a shot that names `natural` itself (`look: { name: 'natural', subject: hero }`). Name the subject where you can: it is
what the lens focuses on. The film's lamps go on lighting the scene as its own lights; list them in `sources` only so
that `natural` knows where they stand.

**`natural` draws no band of light on the outline unless the shot asks for it** (`look: { name: 'natural', edge: true }`,
or 0-1), and then only where a declared source stands behind the subject. It was on by default for a morning: in the
horse-riding test a low sun behind the rider put a pale band over the top of his dark hair, and the user wrote "the
rider has a weird glow and outline maybe from cinematic look. Just use natural cinematic look" (2026-11-27). A light
behind a figure still lights its edges as any light does; only the drawn band is off.

**A scene with no light of its own declares its setting**, as data, and `natural` supplies the light and adds only
what is true of any well-shot film:

```js
const rig = createLookRig(stage, { default: 'natural' });        // a shot that names no look: the film's own light, kept, and the lens
// or the setting of each scene: default: shot => ({ name: 'natural', ...SETTING[shot.scene] })
const SETTING = { yard: { time: 'day', sun: [-.4, .7, .5] }, cellar: { time: 'interior', sources: [lamp] }, road: { time: 'night' } };
// a shot may also say it itself, and name its subject (what the lens focuses on and the face it exposes for):
{ at: 12, scene: 'road', name: 'Close', cam, look: { name: 'natural', subject: hero, time: 'night', sources: [{ at: [4, 5, -2], kind: 'fire', color: '#ffa040', intensity: 9 }] } }
```

- **`time`**: `'day'`, `'overcast'`, `'dusk'`, `'night'`, `'interior'` (`NATURAL_TIMES` in `cineLook.js`; with none, and no `sun`,
  the film's own light is kept, above): the
  light of the sky at that hour (its colour, how dark and how soft its shadows are), the sky, the haze, the exposure.
  By day and at dusk it comes from the sun; under cloud, at night and indoors from overhead, because there is no one
  place it comes from.
- **`sun`**: the set's own sun, if it has a place in the world: `[x, y, z]` toward it, or `{ dir, color, intensity }`.
  A scene keeps its sun in one place for all its shots (a named look moves its key with the lens; `natural` never
  does).
- **`sources`**: the scene's real lights, the same data `rig.practical()` takes: `{ at, kind: 'fire' | 'lamp' |
  'window', color, intensity }` (candela: 1 lights one block away as a key of 1 does), or the practicals themselves
  (what `rig.practical()` returned: they have their own lamp and are only known about). A moon is
  `{ kind: 'moon', dir: [x, y, z] }`: it takes the night sky's place as the key and casts real shadows. The two
  strongest sources at the subject are lit by the rig's lamps from where they stand (no shadows from them: the
  stage has one shadow-casting light); a third needs a practical of the film's own.
- **What it adds, whatever the setting**: the lens (the background soft by the size of the shot: section 8 for how
  Theater Mode draws it), each figure's exposure for its own face, a weak fill near the lens in the colours of the
  scene's own sky and ground, haze by distance in the sky's colour, bloom over white only (things that give light), a
  mild grade.
- **What it never adds**: a light the scene does not have. **There is no band of light on a figure's outline unless
  the shot asks for one (`edge: true`) and a declared source stands behind the subject as the lens sees it** (100° or
  more round from the lens); then it is on
  that side only, in that source's colour, and stronger the further round the source is (nothing at 100°, all of it
  from 150°). A torch beside the subject lights its side and draws no band. A plain night with no source is lit as one
  is: a dim, nearly neutral light from the sky overhead (blue light on skin is grey: the night's blue is in the sky,
  the haze and the shadows' lift), nothing from behind, and the figures stand off the ground by focus, value and haze.
- No frame of the reference shows a plain night without a backlight (its night rank, shot 10, has a glow behind it),
  so that setting has no reference numbers: it is held to the limits a night frame has (a face over 0.10 and not blue,
  half the frame under 0.17, no black hole) and to its own rule, no edge without a source.

### What each named look assumes

A named look is a staging. Ask its question of the scene; **a clear yes, or `natural`**. (`LOOK_ASSUMES` in
`cineLook.js` holds this table for the check.)

| Look | It assumes | Ask of your scene | Its edge of light needs a source declared behind the subject |
| --- | --- | --- | --- |
| `natural` | nothing: the scene says its time and sources | (the default) | it draws one only where a source is |
| `neutral` | a clear day, the sun high to one side of the lens | is it a plain clear day outdoors, with nothing to say? | no (the open sky) |
| `goldenHour` | a low sun to one side of the lens, blue in the shade | does my scene have a low sun? | no (the open sky) |
| `pinkDusk` | the minutes after sunset under a pink sky | has the sun just gone down under a pink sky? | no (the open sky) |
| `duskSmoke` | dusk, a fire low behind two figures, its smoke close behind them | is there a fire, and smoke, close behind the figures at dusk? | **yes** |
| `backlitFire` | flames, an explosion or a burning sky behind the figures | are there flames behind the figures? | **yes** |
| `blueNight` | a night with a warm light low behind the figures (lamps, a fire) and mist round it | is there a warm light low behind the figures at night? | **yes** |
| `overcastBattle` | thick fog with a soft rose glow in it, behind and to one side | is the scene in thick fog that glows on one side? | no (the fog is the source) |

A shot under a look whose edge needs a source declares it: `look: { name: 'blueNight', subject: rank, sources: lamps }`
(the practicals that stand behind the figures: what `rig.practical()` returned; a practical that is out is no source).
The look test declares its lanterns to `blueNight` and its fires to `backlitFire` and `duskSmoke` this way. The check faults a rim with none: `unmotivated-rim` (section 10).

### The named looks

| Look | The idea | Key / fill / rim | Use it for | Reference |
| --- | --- | --- | --- | --- |
| `neutral` | a clear day | warm white 3.6 from 62° / sky blue 0.4, a weak warm bounce 0.15 / white, lamp 0.4, band 0.45 | plain daylight; the base to vary | |
| `goldenHour` | low sun, blue in the shade | orange 3.9 from 68°, 30° up / blue 0.4 / pale gold, lamp 0.4, band 0.45 | heroes, resolve, a line-up, a march out | shots 7, 11, 16 |
| `pinkDusk` | pink light, violet shadows, a red-orange edge | pale pink 3.3 / violet 0.4 / red-orange, lamp 0.4, band 0.6 | tender, uneasy or magical scenes; waking, a first sight | shots 1, 2, 15, 17 |
| `duskSmoke` | pinkDusk with smoke close behind, lit magenta | pinkDusk's key / blue 0.5, shade 0.9 of the way to it / red, band 0.6 | a close two-shot by a fire at dusk | shot 1 |
| `backlitFire` | the light is behind them | gold 5 from 152°, 8° up / blue 0.45 and a warm bounce 0.9 / the key's band 0.8 on both outlines; a cool grey ground light | arrivals, threats, a rank against flames | shot 9 |
| `blueNight` | a dark blue sky, a warm light low behind, the mist round its lamps | orange 3.4 from 158°, 9° up / blue 0.45 and a warm bounce 0.7 / the key's band 0.55 on both outlines | any night scene | shot 10 |
| `overcastBattle` | no sun, a blue-grey fog, rose in the air on one side | soft rose 2.4 from 128° / pale 0.5, grazing, and a bounce 0.5 / the key's band 0.5 on both outlines | battle, march, dread, fog | shots 24, 13 |

Each is one entry of `LOOKS` in `cineLook.js`: `key`, `fill`, `rim` (`color`, `intensity`, `az`, `el`), `ambient`,
`sky`, `haze`, `air`, `exposure`, `bloom`, `grade` (`saturation`, `contrast`, `lift` that tints the shadows, `gain`
that tints the lights, `grain`), `blur` per shot size (`far`: extra blur on what is well behind the focus), `env`,
`specCap`, `night` or `backlit` when faces are meant to be dark, `figure` (the most a figure may be of what
surrounds it: 0.35 at night and in fog, 0.85 in the fire's lit air), and for a look that has one, `practical`: the
lamp of its scene.

**A new look** is a new entry: pick the two temperatures first (a warm key, a cool fill), keep the fill between blue
and violet and pale (hue 200-270°, saturation under 0.45: a teal fill made a stone-grey face) and a sixth of the key or
less, the ambient under 0.6, light a face under a backlight with a warm `bounce`,
give the rim the key's family, take the haze from the sky near the horizon, and put the strong colours (teal, magenta,
gold) in the sky, the haze, the rim and the practicals. `tests/cineLook.test.js` holds every entry to those rules.

**One look, varied**: `duskSmoke` is `pinkDusk` with smoke close behind, a darker sky, a red band and a blue fill,
made with `withLook` in the table, so every film has it (round 02 passed its sixteen values in the test film).
A change for one shot goes in the shot; a colour idea goes in the table.

## 5. Lighting a face

- **The key goes where the face is turned** (`side: 'face'`): the face is lit, and the rim falls on the side of the
  head the lens sees. A day face reads at 0.33-0.45 with its lit cheek at 0.44-0.51 (112-131 of 255); under 0.28 it
  is in shadow (`face-dark`), with a lit cheek over 0.55 it is over-exposed (`face-hot`) and the whites of the eyes
  cannot stand 1.5 times over the skin. `side: 'face'` is read once a shot and kept. With two faces
  (`subject: [a, b], side: 'face'`) the key goes to the side of the face turned furthest from the lens, and each
  figure's own gain brings the two faces to the same exposure. With someone standing where the key would come from,
  `faceKey(actor, camera, { avoid })` in `src/cinema/cineFaceAct.js` (`FACIAL_ACTING.md`, "Light the eyes") works
  the side and the angle out: pass them as `side` and `key: { az }`; the exposure no longer depends on the angle.
- **Colour, not brightness, separates it.** Look at what is behind the head: if it is the face's own hue (brown planks
  behind a brown face, a tree trunk, another face), move the camera or the subject until sky, haze or foliage is
  behind it. The quickest way is the reference's: lower the lens to the chest or the knee and look up, and the head
  stands against sky and hazy mountain instead of ground and trunks.
- **In the backlit looks the bounce is the face's light.** `backlitFire`, `blueNight` and `overcastBattle` put the key
  behind; a weak warm `bounce` from low beside the lens keeps the face skin at 0.2-0.35 while the key edges both
  outlines. A blue fill alone on skin is grey (round 01's face in firelight: saturation 0.22-0.30), and a fill of 2.2
  is a flash photograph (the face brighter than the fog behind it): the fill stays at 0.5 or under, and the check
  now judges a backlit face for grey skin, for flat cheeks and for being brighter than what is behind it.
- **Nobody stands in the key's way.** The key is the one light with shadows: a figure between it and the subject puts
  the face in shadow (the dusk two-shot at first: the queen at camera-left, the key at camera-left). Put the key on
  the open side.
- **Helmets and hats shade the eyes** under a high key. Keep the key under about 45° of elevation for anyone with a
  brim, or use a look with a low key.
- **A flat face still has a lit cheek and a shade cheek**: the figures' shader ramps each box along the key
  (section 3). The check says `flat-face` when the two cheeks are within 1.1 of each other. It compares two
  rectangles either side of the nose; in a close shot it draws the frame once more under one flat light from the
  lens and divides that out, so a beard on one cheek or a patch over an eye is not read as light or shade (round 02
  read 1.02 with the modelling on and 1.21 with it off on a bearded face). In a medium shot the paint is still in
  the number: look at such a face yourself.
- **A box nose under a side key shades the mouth.** For a cast with a nose the size of its mouth, bring the key nearer
  the lens in the close-up (`key: { az: 32-44 }`; the skill test's own `az: 60` still leaves the nose's shadow on the
  mouth) or use `faceKey(...{ avoid })`. The face's exposure stays where it was (`key.face`); what changes is the
  modelling: the shade cheek goes from about 0.78 of the lit one to 0.84-0.92.
- **The lens focuses on the face**, a quarter of a block in front of the head's middle, when the subject is one
  figure: focused on the head's middle, the nose and mouth are the soft part of a close-up.

## 6. Night that reads

Night is dark, blue, and lit from behind. `blueNight`: a sky of 0.05-0.25 from zenith to horizon (`#050b1a`,
`#12264e`, `#28407a`) and a haze of the horizon's colour (`#263c72`) from the subject outward, full 26 blocks
later, so the far ground fades into the sky instead of standing in front of it as a lit wall; a warm key **behind**
the figures at 9° (3.4, hard-edged) so the ground toward the lens takes warm streaks and long shadows; a blue fill
of 0.45 and an ambient of 0.5 whose ground colour holds legs and skirts above black; a warm bounce of 0.7 from
below so a face is dark skin, not blue; no lit air; bloom at 0.5 over a radius of 0.8.

- **Every colour of the night is written with more green than red** (hue 215-228). The pipeline carries a blue some
  15-20° toward violet (tone mapping, a warm key in the air, pink lamps in a wide bloom, a lift with more blue than
  green): round 02's sky was written at hue 230-236 with a violet glow and came out at 273 on screen, where the
  reference's is 224.
- **The bright thing of a night is the mist round its lamps, and the figures stand in front of it.** Put the scene's
  lamps **behind** the rank, in the gaps between its figures as the lens sees them, not at the frame's edges:
  `rig.practical({ ...LOOKS.blueNight.practical, at })` is a warm lamp with a pale-blue halo 6 blocks in radius.
  The reference: mist at 0.41-0.61 behind figures of 0.08-0.10, and the brightest twentieth of the frame at 0.58.
  Round 02 had a wall at 0.24-0.28 behind the rank, lamps at the edges, and a brightest twentieth of 0.40.
- Targets (the check holds the first four): median at most 0.17 (reference 0.155), figures at most 0.35 of what
  surrounds them (reference 0.19) with a median of at least 0.04, no blue face; sky hue 220-230 at 0.13-0.19; about
  25% warm to 70% cool.

Round 1's night had a fill of 1.6 and an ambient of 1.3 under a key of 2.7: a median of 0.30, an ultramarine sky,
blue-violet faces, shadows that could not be seen. That is a blue day.

## 7. Depth: three layers

- **Foreground**: something within a metre or two of the lens, out of focus: grass, a flower, a post, a shoulder.
  5-20% of the frame; more than 30% within 2.2 m is a blocked lens (`check-film-crowdcam`).
- **Subject**: sharp. The look's lens focuses on the subject's head.
- **Far ground**: soft, and taken by haze. Keep 20 blocks or more of open ground behind the figures, then trees, then
  hills, then mountains with a gap for the sky: distance is what the haze and the lens work on. A wall of terraced
  hillside ten blocks behind the figures gives the lens nothing to blur and the haze nothing to take.

## 8. Theater Mode

The rig runs the same in Theater Mode (it is called from the same frame function). What each preset draws:

| | Fast | Cinema | Ultra | Export (16 samples) |
| --- | --- | --- | --- | --- |
| key, fill, rim, ambient, sky, haze, exposure, practicals, environment reflections | yes | yes | yes | yes |
| the lit air, bloom, the grade (saturation, contrast, lift, gain), film grain | no | yes (the air in 16 steps) | yes (28 steps) | yes (40 steps) |
| depth of field | no | one render: a gather blur at half size, twice (512 taps in effect), each tap counted only if its own blur reaches the pixel from the pixel's side of the focus | two renders, each with the gather blur | a real lens (16 positions) and an 8-tap fill |
| shadow edges | three's 5 turned taps on the stage's map | 16 fixed taps on a map fitted to the shot (5 mm wide on a close-up's face) | the same | the stage's map, softened by 16 positions of the sun (`key.soft`) |
| motion blur | no | no | slight | yes |
| ambient occlusion | no | no | yes | yes |
| film grain | no | 0.004 at most | 0.004 at most | the look's (0.012) |
| a PAUSED frame | as played | refined to 16 renders in about 0.9 s (motion blur, occlusion, the sun's soft shadows, the gather blur) | the same | |

### A close-up in Theater Mode (round 04)

The user watched the look test's bundle in the Cinema preset on 2026-11-26, paused at 0:05 on the golden-hour close-up,
and wrote: "the CINEMATIC_LOOK zoomed in view is not right. If you look at this screenshot, background is like look
through a semi transparent glass, not smooth at all. People's look is quite rough and has a lot of small triangular
spike patterns. If you look at the zoomed in view of the outputs\references\pillager-invasion, the background is
blurred but quite smooth, and the people's face is also very clear and smooth with no spiky patterns".

What was wrong, each verified by putting the old path back at run time in one page load
(`outputs/skill-tests/cinematic-look/round-04/`):

| What the user saw | What drew it | Measure, that frame | Now |
| --- | --- | --- | --- |
| a background "like semi transparent glass" | the whole blur was 28 taps on a spiral over up to 37 pixels: 28 copies of a pixel-noisy background, with the look's grain (made for a 1080p video) enlarged by the page on top | background roughness 0.0184 (the probe, without grain: 0.0140); the reference's blurred background 0.0030-0.0034 | the gather blur (`cineRender.js` `settings.lensGather`), grain capped at 0.004: 0.0036 (0.0030 without grain) |
| "small triangular spike patterns" on the face | the key's shadow map covered 48 x 48 blocks on 2048 texels: a face was 21 texels wide, so a brim's shadow edge was a sawtooth of 23 mm teeth; and three.js r186 filters a shadow with five taps on a disc turned by noise at every pixel, a dither that sixteen renders average away and one render shows | shadow raggedness (`edgeTeeth`) 0.71 | the map is fitted to the shot (10 blocks across for this close-up: 102 texels on the face) and filtered with sixteen fixed taps over 5 mm (`settings.shadowFit`, `softShadowKernel`): 0.10 |
| light under the brim | the stage's shadow biases: 5.6 cm of depth and 3 cm along the normal | (seen) | biases of a few texels: about 1 cm |
| rough skin and armour | the test's figures were the cast kit's noisy block textures and painted faces | (the surface skill's measures) | the test's figures are surfaced (`surfaceFigure`) and wear the facial-acting skill's faces |

How the Cinema preset draws a close-up now, in order: the scene once, with the key's shadow map fitted to the subject
(`shadowBox`: 5 blocks each way for a frame up to 1.5 blocks tall at the subject, 7, 10, 14, 19, then the stage's 24;
steps, so a lens that moves does not rescale the map; the light is moved by under a texel so the map's texels stay on
the same points of the world while the subject sways) and every shadow filtered with sixteen fixed taps; the lit air
into its own buffer; the picture to half size with each pixel's blur radius; two gather passes; the blurred picture
laid over the sharp one where a pixel is out of focus, with the lit air under the blur; bloom, the grade, grain of at
most 0.004. When the picture is paused, the same frame is drawn again with the export's sixteen renders and shown in
under a second (`THEATER_MODE.md`, "A paused frame is refined").

The check measures both faults in the picture a bundle plays:
`node film/scripts/heavy.mjs node film/scripts/check-film-look.mjs <page.html> --theater` (`bg-rough`, `shadow-teeth`;
section 10).

Seen in the bundle's own frames (round 1's critic): Cinema's light and colour are within 0.02 of the export's on
figures; its one-sample lens left a speckle on every blurred background (acutance 0.064-0.066 against the export's
0.023-0.028), for which a look now asks the renderer for 28 taps instead of 8 (`settings.lensTaps`) and adds the far
blur: measured after that on the bundle's Cinema frames, 0.021-0.025 against the export's 0.014-0.019 on the same
background (0.069-0.086 before); its shadows have hard edges, so ground that the export shows in soft half-light can fall in shadow. Fast draws
straight to the canvas without the renderer's pipeline: there is no lit air, so under a backlit look the rig mixes
the key's colour into the haze there, or the fire look would be flames on a teal night (the fire's wide shot in
Fast: 86% warm with it, 39% without; darker than Cinema, 0.31 against 0.45, with no glow in the air). A fog with no
sun in it, whose key is a weak coloured light (`overcastBattle`), takes a seventh of the key's colour at most and
keeps its own brightness: round 02 mixed it half way, and in Fast the violet fog was pink and a third brighter (0.58
against the export's 0.45; 92% warm against 36%). There is no lens at all. Build a look's test bundle with `--quality=cinema`; judge light and
depth of field on stills from the export renderer (`probe-film.mjs <page> "export" <times> <dir>`), and look at the
bundle's own frames too, since that is what is watched first.

## 9. Mistakes made, and how they were caught

- **A look that washed figures in colour and lit them flat** (round 1, found by the critic, not by the check): fill,
  ambient and environment together as strong as the key. See "The ratio is the look". The check now measures the two
  cheeks.
- **A rim measured by the figure's own paint**: the outline's bright end against the body's median scored the film
  with no look higher than the film with one (skin beside dark cloth is an "edge"). The rim is now measured as light:
  the frame drawn again without the rim, and the difference.
- **Limits set where the test was**: 8% of the lesser temperature, 3 hue bands, a focus ratio of 2.5, a night mean
  "0.21-0.30". A limit comes from the reference's measurement; when the test does not reach it, the check says so.
- **A blue day called night**, and **a fog whose ground was its brightest thing** with a face like a flash
  photograph: the fill as the main light. In a backlit look the fill is under a third of the key.
- **Burnt helmets in the film that forgot a call, stone armour in the film that made it**: protection that depends
  on a caller is not protection. The cap on mirror highlights is in the figures' shader now.

- **A dark shape hanging over the hills** (rounds 1 and 2: the fog and the night): the sky. The sky's shader raised
  its colours to the power 2.2 although three.js had already made them linear, so a pale sky only deepened and a dark
  one (`#4c5662`) went black, while the fog beside it did not. The sky now leaves its colours as given and lets
  three.js tone-map and encode them; what is written is what is seen.
- **A rim that lit nothing**: a light 150° round is behind every face a low lens can see on a figure of boxes. It is
  116° now, and close shots are three-quarter views (section 3).
- **Burnt crowns and helmets**: polished metal under a rim. The figures' shader caps the mirror highlight (`specCap`)
  for every figure, whether a film asks or not, and the check has `burnt-subject`.
- **A rim that floods**: a rim lamp of 2.4-4.5 lit the whole hair side of a block head as bright as the cheek; then
  (round 02) an "edge" weighted by the distance from the figure's middle did the same to every side plane, because
  that distance is one value across a side plane: a red helmet side over 40% of the head, armour of one tone. The
  check rated it above a real edge (0.81 against 0.55) because it had a floor for the rim and no ceiling. The rim is
  a band beside the outline edges of each part's own box now, and the check measures how far in it reaches
  (`rim-floods`).
- **A ramp that brightened** (round 02): light to shade was made by lifting the lit side as well as darkening the
  shade side. Faces came out at 142-201 of 255 on the lit cheek where the reference holds 112-131, and the eye whites
  beside them burnt or had to be capped. The ramp only darkens; each figure's exposure is its own (`key.face`).
- **A key swung to the lens lit the face twice as hard**, and a face turned to the key outshone the one turned from
  it (114 beside 164): exposure that depends on the angle a shot happens to need. The figures' gain holds it.
- **A violet night with nothing bright behind the rank** (round 02): colours written at hue 230-236 that the pipeline
  carried to 273, a haze that made the hills a lit wall, lanterns at the frame's edges. Section 6.
- **A check that rated faults as merits**: `flat-face` read a beard as a lit cheek (1.02 with the modelling on, 1.21
  with it off); faces under the three backlit looks were judged for nothing but darkness, so a grey face in firelight
  and a flash-lit face in fog passed. A measure is shown to rise on the reference and fall on the fault before a
  limit is put on it.
- **A stone-grey face in firelight**: a teal fill at 3.0 on skin. Fills are pale blue to violet; teal went to the haze.
- **Blue faces at golden hour**: a tree in the line of the low key. The rig clears the key's path.
- **A queen in her own guard's shadow**: the key on the side where another figure stood. The key goes to the open side.
- **A night washed white, then maroon**: the lit air at the strength of the fire's (the whole frame glowed), then at a
  fifth of it (the warm veil over a dark blue sky reads maroon). At night the air is nearly off.
- **Magenta night**: pink lamps at 42 behind the rank. Practicals are accents: keep them under the fill.
- **Flames as a white blob**: flame boxes at 4 times white under a bloom of 0.8. Keep emissives at 2-2.7 and the
  bloom of a fire look near 0.4; the core may clip, the body of the flame must keep its colour.
- **Purple mud at dusk**: a saturated pink key on green grass is dark red-brown (green times magenta). A coloured key
  is a tint (`#ffc4c0`), not a paint.
- **Shields held like trays**: a board fixed along the forearm goes flat when the elbow bends; a guard at rest keeps
  that arm nearly straight, or carries no shield in a shot about his face.
- **Close-ups that were a nose**: a 28° lens 1.6 m from a head shows 0.8 m of height. A close-up is head and
  shoulders: about 1.3 m of height at the subject (30° at 2.3 m).
- **A hillside as a backdrop**: terraces of grass and rock ten blocks behind the figures read as stripes and leave no
  sky. Mountains want rock faces in patches, 30 blocks of distance and a gap for the sky.
- **Sharpness measured at one pixel** called a blurred background sharp (the dither of 8 lens samples): it is measured
  on 3 x 3 cells now, and the reference's close shots moved from "2.7-3.1" to 5.5-9.3.

## 10. Checking

(2026-12-18: the look's bloom is relative to the frame in the export: a white set no longer gets a veil from it, and the lens focuses on the face the picture shows;
`CINEMA_RENDERING.md`, "Wash and focus". `node film/scripts/check-film-render.mjs` reads the export's own frames for both.)

```powershell
node film/scripts/heavy.mjs node film/scripts/check-film-look.mjs <page.html> [--from= --to=] [--stills=<dir>] [--json=<file>] [--query=look=off]
```

`unmotivated-rim`: a rim of light on the subject's outline (0.08 or more on 8% of it, measured as every rim is: the
frame against itself without the rim) under a look whose edge needs a source behind the subject (the table in section
4), in a shot that declares no source to the side of the subject or behind it. It is the user's case: a plain night
under `blueNight`. The same shot passes with the lamp behind the figures declared, and under `natural`, which draws
no edge there and is not asked for one (`no-rim` is not raised where a look says it draws no edge).

With `--theater` (or `--theater=ultra`) it draws every shot as a Theater bundle's Cinema (or Ultra) preset plays it,
one render a frame, and that is the picture two of its kinds are about: `bg-rough` (a close shot's far background
rougher than 0.0045 at the scale of a few pixels: column `rough`; the reference 0.003, the one-render blur before
round 04 0.005-0.015) and `shadow-teeth` (the edge of the key's shadow on the face ragged: column `teeth`, over 0.25;
0.66-0.71 before round 04, 0.05-0.20 after, on close-ups: in a medium shot believe it only where a shadow's edge
crosses the face, known limit 12; it is not measured under a key whose shadows are faint, an overcast or a night sky).
`bg-rough` is not raised where the background is darker than 0.15: a dark frame's roughness is relative to little.
Run it both ways before a film's bundle goes to the user.

It draws each shot at two moments with the cinematic renderer at the export's 16 samples, twice (once without the rim,
to measure what the rim adds on the outline and how much of it is still there 15% of a head further in), in a close
shot a third time under one flat light from the lens (the face's paint, divided out of the cheeks), reads the frame back, finds the subject's pixels (two depth renders: the subject alone
and everything), the face that looks at the lens and its two cheeks, the ring of background behind it and the
subject's outline, and prints one row per moment and a line for each limit broken. `clean` when none is. A shot
with `lookCheck: false` (a "before" example, a deliberate black-out) is printed but not counted. The page needs
`window.pilot.lookProbe` and `pilot.shotList()`. `--query=look=off` draws the same film without its looks: every
shot of it must fail for its light (no rim, flat faces), not only for its lens.

Then look, at full size: stills from the export renderer beside the reference frame at 1920 wide, for each paired
shot. The check cannot see a wrong colour idea, a rim on the wrong edge, or a frame with nothing in it.

`node film/scripts/measure-look.mjs <image | video> [--t=s] [--crop=x,y,w,h] [--rect=face:x,y,w,h --rect=behind:...] [--judge]`
measures any picture with the same code, and with `--judge` holds it to the same limits: a reference frame, a rendered
still, a frame of a finished film.

Unit tests: `node scripts/test.mjs --files tests/cineLook.test.js`.

The skill test: `skilltest-cinematic-look.html` (`src/cinema/skillTests/cinematicLookFilm.js`), built into
`film/guides/tests/CINEMATIC_LOOK/skilltest-cinematic-look-theater/`.
