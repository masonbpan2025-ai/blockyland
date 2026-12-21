# Cinematic rendering

How Blockyland films get soft shadows, depth of field, motion blur, ambient occlusion and bloom without a high-end
GPU or outside 3D software. Films are rendered offline (`scripts/render-film.mjs` waits for every frame), so a frame
can take a second instead of 16 ms. The renderer spends that time drawing the frame many times and averaging.

This is the renderer's manual. What to ask of it for each shot (the key, fill and rim lights, the sky, haze, exposure,
bloom, grade and lens as named looks, and the check of every shot's look) is `CINEMATIC_LOOK.md`
(`src/cinema/cineLook.js`). A look sets the renderer's bloom, saturation, contrast, `lift`/`gain` grade, film grain,
the sun's softness and the light shafts (its lit air: strength, density, forward scattering, reach, and a start beyond
the subject) per shot through `stage.cineRenderer`, and gives them back when a shot has no look. It also asks for a smoother lens:
`settings.lensFill` (how far the lens samples are melted together, 0.5), `settings.lensTaps` (the taps of the
one-render lens of Theater Mode's Cinema preset, 8) and `settings.farBlur` (extra blur in pixels on what is well
behind the focus, 0): all three keep their old values unless a look or a film sets them.

## The renderer (`cineRender.js`, optics in `cineLens.js`)

Each output frame is the average of N ordinary renders of the scene. Each render moves four things a little:

| Moved | By | Gives |
| --- | --- | --- |
| the projection | a fraction of a pixel | anti-aliasing (replaces the old 2× supersampling) |
| the camera, across the lens aperture, with the frustum sheared so the focus plane stays still | up to the aperture radius (focal length / f-number) | depth of field, with bokeh as a real lens gives it |
| the film clock | a moment inside a 180° shutter (half a frame) | motion blur on swings, falls and camera moves |
| the sun | a point on its disc (0.012 rad) | shadow edges that soften with distance from the caster |

Every render also gets ambient occlusion (three's GTAO, at half resolution, from the render's depth), and the average
smooths its noise. After the average: bloom on the HDR picture (anything brighter than white glows: torches, the sun
in the sky), then exposure, ACES tone mapping (the same curve the films used before), sRGB, a little chromatic
aberration at the edges, and film grain.

Where the lens blurs a pixel by more than the gaps between N lens positions, the pixel is pre-blurred by about one gap,
so strong background blur reads as blur, not as N ghost copies. Very fast motion (a sword cut crossing 100 px in one
shutter) can still show steps at 16 samples: raise `samples` for that shot's render.

### One render a frame (Theater Mode's Cinema and Ultra presets)

Everything above leans on the average. A frame of one render has none, so the pieces the average smooths must be drawn
smooth by themselves. Each is a setting that is off unless something turns it on; Theater Mode's presets do
(`THEATER_MODE.md`, "One render a frame"). One of them, `settings.lensGather`, is on by default for every frame, an
export's sixteen renders too (2026-12-09): an export that blurred each of its sixteen renders with the fill's eight taps
showed a close-up's background as sixteen offset copies, a grid with streaks ("like tainted glass", the user on a
rendered Broken Blocks clip), where Theater drew it smooth. On that frame the gather blur gave the same sharp subject and
a smooth background at no cost (2.3 s a frame against 2.7). `cine: { lensGather: false }` or `?cine.lensGather=0` asks
for the old fill.

| Setting | What it draws | Notes |
| --- | --- | --- |
| `settings.lensGather` | the depth of field as a gather blur. The picture goes to half size with each pixel's blur radius in its alpha (the four pixels under each one, weighted toward the blurred ones, so a pixel on the subject's outline is background); it is blurred there twice (a disc of up to 32 taps, then one 0.3 as wide of up to 16: 512 taps in effect, each bilinear); and it is laid back over the sharp picture where a pixel is out of focus. A tap counts only if its own blur reaches the pixel and it is on the pixel's side of the focus: the subject is not smeared outward and the background is not pulled over it. An out-of-focus pixel beside a sharp one stays sharp (it is the subject's anti-aliased edge). The lit air is added before the blur | the radius is the fill's own (`lensFill`, `farBlur`): a look's blur is the same amount, drawn smooth. `settings.gatherTaps: [32, 16]` (48 and 24, and 64 and 32, measured no smoother on the look test's close-up). What is in FRONT of the focus is blurred inside its own outline only: a foreground shoulder keeps a firm edge |
| `settings.grainMax` | caps `settings.grain` | 0.004 is one step of an 8-bit display |
| `softShadowKernel()` (an export of `cineRender.js`, called once before the first frame) | where a light's `shadow.radius` is negative: sixteen shadow taps on a fixed disc of that radius (texels) instead of three.js r186's five taps on a disc turned by noise at every pixel | a positive radius is drawn exactly as before. It replaces lines of three's `shadowmap_pars_fragment` chunk and returns false (changing nothing) if three no longer has them: `tests/cineLook.test.js` holds that |
| `settings.shadowFit` | read by the look rig (`cineLook.js`): the key's shadow map covers `shadowBox()` blocks round the subject instead of the stage's 24 each way | `CINEMATIC_LOOK.md` section 8 |
| `cine.still(poseAt, { seed, samples = 16, gather })` | the frame `render()` would draw with `samples` renders, a few at a time: `s.step(count)` draws up to `count` more and returns true when the frame is finished and on the canvas | Theater Mode refines a paused frame with it. Nothing else may be drawn with the renderer between two steps |

## Using it in a film

- A film opts in with `createStage({ cine: true })`. Any film built on `claudeDirector.js` can be tried with it
  by adding `?cine` to its page; `?cine=off` draws the old way.
- The lens: `story.lens` is the film's default (`{ fstop: 4 }`), `shot.lens` overrides it per shot.
  `fstop` is the f-number (smaller is blurrier; 0 = everything sharp). `focus` is a distance in blocks, an actor (their
  head stays sharp), a point, or a function of `t` returning one of those (a rack focus). Without `focus`, the
  camera focuses on the point it looks at.
- `story.cine` sets defaults for the renderer: `samples`, `shutter`, `sunAngle`, `ao: { intensity, radius }`,
  `bloom: { strength, radius, threshold }`, `grain`, `aberration`, `saturation`, `contrast`.
- An emissive prop that should glow needs a colour brighter than 1: `new MeshBasicMaterial({ color: new Color(2.4, 1.35, .5) })`.
- `meshWorld(stage, { lights: true })` draws torches and other light blocks, and returns their positions so the film can
  put a point light at each.

## Switches (page query, or `--query=` on `render-film.mjs`)

| Query | Effect |
| --- | --- |
| `?cine` / `?cine=off` | force the cinematic renderer on or off |
| `?samples=N` | renders averaged per frame (default 16 for an export, 1 for the live preview) |
| `?cine.<setting>=<number>` | override one setting, e.g. `cine.aoIntensity=0`, `cine.grain=0`, `cine.debugAO=1` (shows the AO buffer), `cine.lensGather=0` (the fill's eight taps instead of the gather blur, which is on by default) |

`node scripts/render-film.mjs --movie=test-reel --query=cine=off` renders to `outputs/cinema-lab/test-reel--cine=off/`, so a
before-and-after pair never overwrites itself. `node film/scripts/probe-film.mjs <page> "<query>" <t1,t2> <outDir>` saves a
few stills and prints how long each frame took, without a full render.

## The test reel (`test-reel.html`, `reelFilm.js`)

Fifteen seconds that exercise each effect: a walk and a jump (motion, contact shadows), a sword cut (motion blur), a
close two-shot with a rack focus at f/1.8 (depth of field, faces), and a torch-lit cave with daylight behind (bloom, AO
in corners, mixed light). Render it before and after any change to the renderer and compare.

Measured on this machine (1920×1080, 16 samples): about 0.9 s per frame, so a 2-minute film at 24 fps takes about
45 minutes. The old renderer: about 0.2–0.4 s per frame.

## Bendy actors (`cineRig.js`)

`makeActor({ bendy: true, ... })` gives an actor elbows, knees and a waist that bend. Each arm, leg and the torso is
one skinned box cut into 12 slices and bound to two bones, so a bend is a smooth fold (as in Mine-imator's bendable
parts), and the painted 64×64 skin still fits. Props hung on an arm below the elbow (a sword at y −0.66) move onto
the forearm by themselves. `pose()` takes these extra keys for a bendy actor (the rigid ones ignore them):

| Key | Does |
| --- | --- |
| `elbowL`, `elbowR`, `kneeL`, `kneeR` | bend in radians. Defaults: a relaxed elbow, and knees that fold as each leg swings through a stride |
| `spine` | curl the upper body at the waist (> 0 bows forward); head and arms swing with it. `lean` still bends at the hips |
| `crouch` | drop the hips by this many blocks with the feet kept planted (two-bone IK folds the knees) |
| `handL`, `handR`, `footL`, `footR` | a world point (Vector3 or Object3D) for the hand's grip or the sole to reach (two-bone IK) |
| `squash` | 1 is none; 0.85 squashes, 1.1 stretches, keeping the volume, about the feet |

## Physics (`cineBake.js`)

A frame must be a pure function of `t`, and physics is not, so it is baked: `createBake({ duration })`, add
simulations, and pass it to `D.mount({ physics })`. When the page loads, the director poses the film at 120 steps a
second, steps every simulation between those poses (4 substeps each) and records it; each frame, each motion-blur
sample and each scrub then reads the record, interpolated. The bake is deterministic, so every load gives the same film.

- `bake.cloth({ object, top: [a, b], cols, rows, length, colliders, ground, wind, ... })`: a cape or banner hung
  from a line on `object`. Verlet particles with stretch, shear and bend links; air pushes on each face.
- `bake.chain({ object, root, dir, count, length, shape, ... })`: a ponytail or tassel; `shape` (0..1) pulls it
  back toward its rest shape, which makes it a spring bone.
- `bake.debris({ events: [{ t, at, count, speed, dir, spread, size, colors, life }], ground })`: chips that burst,
  tumble, bounce and settle. `at` can be a function, read from the posed film at `t` (e.g. a sword tip).
- `bake.ragdoll({ actor, at, until, push, hit, ground, colliders })` (`cineRagdoll.js`): from film time `at` the
  actor goes limp and falls as a body of 15 points with fixed lengths (a rigid torso, the head, two-bone arms and legs;
  knees fold only forward, no limb folds shut). It leaves with the speed the film gave it, plus `push` (m/s, the whole
  body: a shove) and `hit` (`{ point: 'neck' | 'head' | …, velocity }`, one point: a blow that also spins it). Each
  frame the points are turned back into the actor's pose (torso, head, and each limb by IK through its elbow or knee),
  so a bendy actor falls with bending limbs. Ragdolls are stepped first, so a cape or a ponytail on the actor falls with
  them. With `until` the film's own animation takes the actor back (get them up on screen before then: a body that
  pops up is a continuity error).
- `selfCollide: true` on a cloth (or a distance) keeps any two parts of it at least that far apart (0.8 of its grid
  spacing by default), so a fold lies on itself instead of passing through. The reel's cape has it on.
- `colliders` are boxes on the body (`{ object, center, half }` in the object's frame); `ground(x, z)` is the
  stage's `groundAt`.

Cloth and chains are recorded in the frame of the object they hang from, so they stay on it across a cut or a
dissolve; a jump of the object larger than `jump` in one step (a cut) carries the cloth along without a whip.
The test reel's bake (a 77-particle cape, a ponytail, 30 chips over 15 s) takes about 9 s of the page load.

The reel takes `?bendy=off` and `?physics=off` to show the rigid actors and the board cape, for comparison, and
`?ragdoll` to have the cut knock the partner off the ledge, limp, for good (off by default: the reel's partner laughs
the cut off, and the rack-focus shot needs them standing).

Debris pieces can be long and turned (`shape: [.06, .06, .45]`, `orient: () => quaternion`): the test reel's stick
snaps at `BREAK`, its top half leaves the hand as a debris piece, falls, lands on a corner and settles flat, and stays
on the ground. A break must hold for the rest of the film: see *Physical continuity* in `CINEMA_GUIDELINES.md`.

## Light (`cineGI.js`, `cineSurfaces.js`, light shafts in `cineRender.js`)

- **Bounce light and sky occlusion**, baked from the set's blocks when the page loads (`bakeStageGI`, about 0.5–2 s
  for the reel's 49 × 17 × 51 box). From every air cell, 48 rays go out through the voxels: those that escape see the
  sky, those that meet a block pick up the light that face gives off (its texture's average colour × the sun on it, if
  the sun reaches it, + the sky on it). Each cell keeps the upper and the lower half separately. Pass the result to
  `D.mount({ gi: { volume, sky, bounce } })`: every lit material (blocks, actors, cloth) then has its sky light dimmed
  where the sky is hidden (a cave goes dark by itself, so the film no longer has to dim the daylight everywhere to make
  it) and gets the colour bounced off nearby sunlit surfaces. Light blocks and point lights are not part of the bake.
- **Surface maps for blocks**: `meshWorld(stage, { surfaces: { pbr: true } })` makes a normal map from the atlas
  (brightness as height, each tile wrapping onto itself) and a roughness/metalness map (iron and gold shine, ice and
  glass are smooth, dirt is matt), and draws solid blocks with three's MeshStandardMaterial. Without `pbr` they keep
  the Lambert look and only gain the normal map. Leaves and plants stay matt.
- **Light shafts**: after the last render of a frame, each pixel's view ray is marched through the sun's shadow map:
  air in sunlight scatters light toward the camera (most when looking toward the sun), air in shadow does not. Shafts
  appear through leaves, a doorway or a cave mouth. `story.cine.shafts = { strength, density, g, maxDistance, start }`
  (defaults 1, 0.005 per block, 0.6, 60, 0); the reel uses strength 2.5. `start` leaves the air nearer than that many
  blocks clear (a look keeps its lit air behind the subject, so a face is never veiled).
- **Battle lighting, bloom control & combat DOF** (from `fight-reference` and `villager-pillager` clip 1):
  - **Silhouette separation in dark/night fights:** pair cool moonlit fill with warm amber torch/fire rim lights and
    layered drifting smoke between foreground fighters and rear walls so dark armor/mobs never merge into black.
  - **Tame combat bloom:** high-intensity contact lights (`FLASH.intensity` 40) + screen flares hitting bright snow,
    quartz, or polished armor blow out weapon contact into an unreadable white-yellow orb. Cap ordinary melee contact
    lights at `<= 12`, render 2-4 frame **3D curved blade smears** (`createBladeSmears` in `cineBattleFx.js`) instead,
    and reserve brighter flashes (`<= 22`) and `drawFlares` strictly for `weight >= 3` finishers.
  - **Per-shot battle DOF & rack focus:** set `shot.lens = { fstop: 2.2-2.8, focus: hero }` on close/medium duels and
    face breathers so foreground fighters pop sharply against the blurred army behind them, and use rack-focus pulls
    (`focus: { pull: [prop, actor], from, to }`) on fallen/broken weapons.

The reel takes `?gi=off`, `?surfaces=off` and `?cine.shafts=0` to compare. (A look rig rewrites `cine.shafts`, the bloom and the grade every frame:
a query that sets one of them is overwritten. To compare, freeze the value in the page after the rig has set it.)

## Wash and focus: the two faults the export has and the Fast frames never show (2026-12-18)

The export (the cinematic renderer on) can draw what Theater Mode's Fast preset and its scout do not. Two faults reached the user in episode 2's
full-movie render (NOTES B-47, B-49, B-50); both are now fixed in the shared code, and checked by `film/scripts/check-film-render.mjs`.
- **A milky wash over a white set** (clip 3's hall: black point 0.23-0.30, 10% of the picture over 0.44). Cause: UnrealBloomPass's high-pass keeps the
  whole colour of every pixel over the threshold, and in a white quartz hall under a noon sun nearly every pixel is over 1.05 (HDR). The blur of the
  picture itself was laid over the picture. Not the light shafts, not GI: freezing the bloom at 0 gave the crisp picture. Fix (`cineBloom.js`, in
  `present` of `cineRender.js`): the threshold is never under 1.6 times the frame's median luminance (read back from a 48x27 block pass), and
  the bloom strength is scaled down where what passes the threshold has a mean over 0.2 of the frame. A frame with a dark middle and a few lamps
  blooms exactly as before. `?cine.bloomAdaptive=0` turns it off to compare. A film needs to do nothing.
- **One face shown, out of focus** (clip 4's `bors2`: Bors's head, between the lens and the subject Haldor, filled the frame soft; the lens was focused
  on Haldor's eyes behind it). Fix (`cineFocus.js`, `shots` of `cineLook.js`): the lens focuses on the subject's eyes unless another figure's head covers
  them, and then on that head's face: the face the picture shows is sharp. Better framed in the first place: an over-the-shoulder single puts the other
  head at the picture's edge (13 degrees or more off the line to the subject), not on it.
- **A single face soft all over (B-51)**: the focus was on the eyes, but the lens was opened for a 40-52 px background blur, so at 1-3 m the near side of the head (nose, cheek, crown) was 4-8 px out of focus. Fix (`lookLens` `depth`, cineLook.js): for one figure the background blur is capped where the head's near side (0.25 block nearer than the eyes) would be blurred by more than 2.5 px; the far background keeps its softness from the look's `far` blur.
- **The check** (`check-film-render.mjs`, `deliver.sh` step `render`): draws the middle of every shot with the cinematic renderer and reports WASH (luma 2nd
  percentile >= 0.20 and 10th >= 0.40, off the letterbox and the subtitle band) and SOFT (the edge sharpness at the lens's focus point under 0.43, or over the whole picture where there is no focus point: "nothing in the picture is sharp"). The sharpness is contrast-relative (`cineFrameLook.js` `edgeSharpness`: a pixel's gradient over the step across it, so a dark sharp face in a night hall passes; the plain gradient flagged 15 of them): blurred frames 0.34-0.40, the sharp ones 0.46-0.98. Keep `--png` frames
  and look at the findings: a bright white wall behind a face is not a veil.

## The edit as data, and the studio (`cineTracks.js`, `cineStudio.js`)

A film can keep its shot list and keyframed animation in a JSON file (the reel: `reelEdit.json`) and pass it to
`D.mount({ edit })`. Shots have a `cam` that moves `from` one set-up `to` another across the shot, or passes through
`keys` at film times; `look` and `focus` can name an actor; `focus: { pull: [a, b], from, to }` is a rack focus.
`tracks` hold keys `[t, value, ease]` per actor and pose key (any key `pose()` takes, bendy ones included), and
override the film's code between their first and last key. The director checks the edit when the page loads and
refuses one that names an unknown actor, has keys out of order or an unknown ease.

**The studio**: open a film page with `?studio` (`test-reel.html?studio`). Below the picture: a timeline with the
shots and one lane per animated key; click to move the playhead, `,` and `.` step a frame, drag a key to retime it.
Select a key to change its time, value and ease, or a shot to edit its JSON; add keys at the playhead. Changes show at
once and are saved in the browser; **Download JSON** or **Copy JSON**, then replace the film's file (renders read the
file, not the browser's copy). **Re-bake physics** after changing a move the cape or debris depend on. **Revert to
file** drops the browser's copy.

**The free camera**: press **Fly the camera** and fly over the set: drag on the picture to look around, W A S D to
move, Q and E for down and up, Shift to go faster, the wheel to dolly, `[` and `]` to zoom. While flying, the
picture is drawn with 2 lens samples, and with the full count when you stop for half a second. Then put the view into
the shot under the playhead: **Set as the shot's start** or **end** (a `from`/`to` camera), or **Add a camera key at
the playhead** (`placeCamera` in `cineTracks.js`). A from/to shot that gets a key becomes a keyed one, its start and
end its first and last keys; its move is then even in time rather than eased. **Back to the shot's camera** lands.

## Video into motion (`mocap.html`, `cineMocap.js`, `mocapPage.js`)

Film a person with any camera (whole body in the picture, the camera still and level, about 3 m away), open
`mocap.html` with `npm run dev`, choose the video and press **Capture**. MediaPipe's pose landmarker runs in the
browser on each frame (24 a second by default) and finds 33 body points in metres; `cineMocap.js` turns them into the
actor's pose keys: `yaw`, `lean`, `twist`, `armL/armR`, `elbowL/elbowR`, `legL/legR`, `kneeL/kneeR`,
`headYaw/headPitch`, and with *travel* `x`, `z` and `y` (steps across the picture and jumps, scaled from the
performer's legs to the actor's). Given the ground's height, `y` keeps the lower foot on it when the knees bend. Keys
are smoothed and thinned to the fewest within the tolerance. A preview shows a bendy actor doing it next to the video.
**Send to the studio**, then **Import the last capture** in any film's studio (or **Import motion…** with the
downloaded JSON). The video never leaves the page; the detector's code (jsDelivr) and model (Google's model store) are
downloaded on first use. Limits: legs swing only forward and back (`pose()` has no sideways leg), a forearm always
folds in front of its upper arm, the spine bends as one piece, and travel toward the camera depends on the distance
you give.

## Plan

1. **Done:** the accumulation renderer, GTAO, bloom, the lens, and the test reel.
2. **Done:** the bendy skinned rig: elbows, knees and waist that bend, IK hands and feet, crouch, squash and stretch.
3. **Done:** the physics bake: cloth (colliding with itself), spring-bone chains, debris, ragdolls.
4. **Done:** voxel bounce light and sky occlusion, normal/roughness/metalness maps for blocks, light shafts.
5. **Done:** shot lists and animation tracks as JSON, the studio with its free camera, and motion capture from video.
