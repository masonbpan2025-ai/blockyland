# Facial acting in Blockyland films

How a film figure's face is built so it reads at film distance, how it changes inside a shot (which part goes first
depends on the change: section 4), and how the faces of a scene are written from its story instead of posed by hand. In Claude Code, load the `facial-acting` skill;
any other agent reads this guide.

The gap this closes (`SKILL_ROADMAP.md`, against episodes 1-2 of *The Age of Broken Blocks*): "one expression held,
small features that vanish at film distance, faces that do not follow the story". In the reference "eyes, lids, brows
and mouths change inside a shot and lead with the eyes; the face says what the moment is".

It sits beside: `src/outfitLayers.js` (layers that do not flicker), `RIG_ANIMATION.md` (the rig's head and the older `gazeForTarget`), `STORY_CONSISTENCY.md`
(the picture shows what the words say: the face is part of the picture), `CAMERA_SHOTS.md` (shot sizes; section 6 here
gives the sizes a face needs), `CINEMATIC_LOOK.md` (the looks a shot is lit with; section 6 says where the key goes for
a face). The tools are in `src/cinema/cineFaceAct.js`; the older painted faces (`claudeFace.js`, `villagerFace`,
`animeFace`) still work and can be driven by the same tracks, but they cannot reach the sizes below.

## Known limits (after its third and last review, 2026-11-26)

The skill has had its three critic rounds (`SKILL_BUILDER_CRITIC.md` section 8) and its verdict is still "not yet".
Nothing in its test looks broken, and the speaking mouth, the feature colours and the faces at cuts were fixed and
seen on screen. These are open; the frames and numbers are in
`outputs/skill-tests/facial-acting/round-03/critic/REVIEW.md`.

1. **Faces come out bright and flat under the looks.** A lit cheek is 142-201 of 255 (the reference: 112-131 under
   three different lights), the far cheek is as bright as the near one (reference: 0.58-0.79 of it), and the whites are
   1.14-1.56 times the cheek (reference: 1.66-1.85). The exposure is the light's (`CINEMATIC_LOOK.md`). Until a film's
   looks expose a face at about 120, choose a skin of luma 125-140, and expect EXPOSURE notes from the check and its
   silence about dull whites over a cheek brighter than 165.
2. **The painted skin is nearly one tone**: its pixels are within 6 % of each other, the reference's 10-25 % apart.
   Paint more contrast into `skinPixels` for a hero's close-up.
3. **Teeth switch on at 0.3 px of opening**, which speech crosses: a speaker in `fear`, `joy` or `pain` flashes teeth
   for single frames. Give a spoken line `resolve`, `doubt`, `speaking` or `smile`, or read the mouth frame by frame.
4. **Speech has only been driven by a made-up syllable rhythm**, never by a recorded voice: every opening is the same
   size, five frames apart.
5. **A green or light iris washes out under a warm key when the eyes are wide** (0.64-0.72 of the cheek, the hue gone
   olive). Blues and violets hold. Draw a wide-eyed still of every eye colour under the film's look.
6. **Brows go black on a face in shade** (0.03-0.08 of the cheek; the floor is 0.10). Keep a listener's face in the
   key.
7. **A beat placed exactly on a cut is not guarded**: give it `snap: true`. A change near a cut is snapped, not moved:
   read `script.moved`, and move the cut if the change must be seen.
8. **A two-shot must ask for its cheat and its key by hand.** Cheated looks read as two people talking, not as eye
   contact, and the face turned further from the lens is the darker one. The listener should cheat about half what the
   speaker does.
9. **Every shot's key must be read once through `faceLook`.** A shot lit by hand gets no `rimSide`, and dark hair
   floods to khaki; with `rimSide` a dark-haired head's side is black (0.03-0.18 of the cheek; reference 0.2-0.66).
10. **Only two heads have acted in a film**: tall, bare-headed, dark-haired humans. The square head, the king and the
    hooded figure exist as a still sheet only. Hair is painted on the head's one box (`hairOnHead` in
    `src/cinema/skillTests/facialActingCast.js`; until 2026-12-04 a hair shell of boxes, which the user's note
    removed, section 2b). There is no path yet for a `makeActor` figure, a nose-guard helmet or a crowd. Run
    `auditFaceDesign`, `auditFaceClosed` and a face sheet on every new head.
11. **In a scowl a face with `lashes` shows the lash line and the brow as two crossed bars**, and the lower lid of
    `resolve` and `smile` is a band of another tone.
12. **The check judges contrast at one pixel, once per beat, and only when the film hands it a pixel sampler**;
    without one it skips contrast and can still say `clean`. It cannot see a feature outside the frame, two faces
    changing on one frame, or anything between beats.

### Known limits of round 04 (every face its own, 2026-12-03; no critic read it)

13. **`faceFor` is used in the test only.** Episode 1's faces are as they were (`tests/fixtures/actingFaces-before-round04.json`
    holds them), and its cast check still says its four are too alike. A cast-kit figure that adopts a face from
    `faceFor` must keep the painted nose, jaw and marks through `surfaceFigure`, which retones the skin plane: paint the
    face with `faceSkin` after the surface pass, or the new shape is painted over.
14. **The test's own Wren and Bram are too alike by the cast check** (3 features of shape). They were left as they are
    because the faces already in films must not change; a new film gives its two leads faces from `faceFor`.
15. **What the reference has that the module does not paint yet**: noses as a box standing off the face, brows 2 px
    thick over a deep socket, eyes of different sizes in one face, and hair that changes the head's outline (a top
    knot, a hood of hair). The ranges measured in section 2b are the target; the cast spans them but the shapes are
    still painted on the face's plane.
16. **A face from `faceFor` is chosen against the faces already made** (`apart`): the order a cast is made in changes
    who looks like what. Write the cast's faces once and keep them (as `COURT_FACES` does), never regenerate a cast
    that has been filmed.
17. **A scar painted through stubble reads as a light patch at film distance** (the veteran, act VII). Keep scars on
    a bare cheek or brow. `skinPixels` now stops a scar and the hollows of age where stubble or a beard starts.
18. **Hair with thickness is gone with the hair shell** (the user's notes of 2026-12-04, section 2b): a head is one box,
    so long hair is paint on its sides and on the face's edge columns (`fringe`), and a top knot or a hood of hair (the
    reference's) cannot be made. A thing worn (a crown, a band, a cap) may still stand off the head.
19. **The face check's BLOCKED and TURN** were added after the user saw a head over Wren's face and turning wildly
    (act IV, 0:30-0:31). BLOCKED reads the face once per beat, TURN every frame of a head with any of it in the frame;
    neither sees a figure that is drawn but not in the script's cast unless the film passes it as an `occluder`.

## 1. What the reference does (measured)

`outputs/references/pillager-invasion/` (`NOTES.md`), read at its full 30 fps (`frames30/sec_02.jpg`, `sec_03.jpg`,
`sec_26.jpg`) and on full-size 1920-wide frames. Lengths are in **face pixels (px)**: one eighth of the face's width,
one pixel of a Minecraft skin's face (56 screen pixels in its close-ups).

**How the face is built.** A skin drawn in flat pixels that differ by about 15 % from their neighbours (a darker nose
two pixels wide under the eyes, a darker patch round the mouth, lighter cheeks), and on it the features, flat in the
face like paint that moves; only the brows stand off it:

| Feature | Measured on its square 8 x 8 px face | Of the face | What it does |
| --- | --- | --- | --- |
| Eye (white) | 1.9 px wide; 1.0 px tall at rest, 1.5 px wide open (shot 1 at 2.50 s), 0.5 px half-lidded | a quarter of the width; wide open, 19 % of the height | the lids set its height; it is never a single dark pixel |
| Iris | 1.05 x 1.1 px, one flat saturated colour, no pupil and no glint | half the eye's width | slides inside the white, up to 0.4 px sideways; wide open, white shows above and below it |
| Upper lid | skin, with a darker edge | | comes down over the white: half-lidded (groggy), shut for 2 frames in a blink |
| Brow | 1.8-2 px wide, 0.4 px thick, dark, a bar with thickness | as wide as the eye | sits on the eye at rest; lifts about 0.6 px; drops until it hoods the top third of the eye; tilts 15-25 degrees for a scowl, a few the other way for worry; one can be cocked 0.5 px higher |
| Mouth | a near-black line 2.1-2.6 px wide and 0.1 px thick; open, a black box 1.5-2 px wide and 0.4-0.7 px tall | a quarter to a third of the width | tilts and bends (a frown, one corner up), opens and closes |

**How dark the features are, and how the face is lit** (luma 0-255 on the frames; shots 1 and 11):

| | Luma | Against the skin |
| --- | --- | --- |
| Skin | lit cheek 114-116, far cheek 93 (shot 1) or 66 (shot 11), the nose and mouth patch 65 | the far cheek is 0.57-0.82 of the lit one |
| Brow | 19-22 and coloured: a dark plum (40,16,36), a dark brown (31,18,7) | 0.17-0.19 of the lit cheek. The second face's brows are her hair's orange, (191,78,37): 0.78 of her skin, read by hue |
| Mouth line, open mouth | core 2; 12-14 with its soft edge | 0.02: the only black in the face |
| Iris | (83,0,153), (68,0,78) under the brow's shade, (20,82,27): saturation 1.0, 1.0, 0.75 | 0.24, 0.18 and 0.51 of the cheek: the most saturated thing in the face |
| White of the eye | 200-211 | 1.85 x the skin |
| Background behind the head | 71-88 (shot 1), 109-132 and grey-green (shot 11) | the face is 1.3-1.6 x brighter, or parted from it by hue and by focus |

Only the mouth is black. Brows and irises are dark and coloured: a brow or an iris at 0.05 of the skin (round 02 of
this skill) is three times darker than the reference's and has lost its hue. Measured again in round 03 on the full
frames (`outputs/skill-tests/facial-acting/round-03/reference-check.mjs`).

**How much of the frame.** In the two close-ups the face is 23-26 % of the frame's width (450-500 px at 1920 x 1080):
an eye is 107 px wide, a brow 22 px thick. In shot 1 the second face, out of focus, is 12 % of the width and still
reads (eyes, brows, an open mouth). In its medium shots (the line-up, the crowd) faces are 100-160 px wide and an eye
25-40 px: the brows and the eye's white still read; the mouth barely.

**Shot 1 (0.67-4.5 s): groggy, notices, alarm.** Frames of 30 fps:

| Time | What moves |
| --- | --- |
| 0.93-1.33 | she, lying across the frame on an arm: half-lidded, brows low and level; her mouth hangs open for 12 frames and closes (a groggy face is not still) |
| 1.53-1.70 (frames 46-51) | his head comes up 45 degrees in 6 frames, and his chest with it (8 % of the frame's height); she blinks as it lifts |
| 1.73-1.83 (52-55) | a beat of 4 frames: eyes half-lidded, brows flat on the lids, the mouth a slanted line; the head still drifting up |
| 1.87 (56) | **his mouth goes first**: the line thickens 0.2, 0.3, 0.4, 0.55 px over 4 frames |
| 1.90 (57) | the brows begin to lift, a frame after the mouth |
| 2.00-2.07 (60-62) | **a blink** of 3 frames: slit, shut, slit |
| 2.13 (64) | the eyes are **wide** (1.35-1.5 px), the brows at their highest and arched: 8 frames (0.27 s) after the mouth began |
| 2.00-2.40 (60-72) | the mouth held open 5 frames, then eased shut over 8 to a thin frown line: 0.4 px or more open for 8 frames |
| 2.17-2.5 | her mouth opens again, after his eyes: the second face never changes on the same frame as the first |
| 2.4-4.5 (72-134) | held 2.1 s: the eyes stay wide, the brows ease down a third, **the head never stops** (a slow turn and rise), the camera pushes in and pans to him: his face 23 % of the frame's width at 1.9 s, 31 % at 4.47 s (a third larger in 2.6 s); she slides out of the frame |

From the first change to the wide eyes: **8 frames (0.27 s)**; to the settled face, 16 (0.53 s).

**Shot 11 (24.73-25.27 s): the scowl.** A close-up of 17 frames. Frames 0-8: an open face, one brow cocked 0.5 px
higher, a slanted smirk line, the head drifting. Frames 9-12: **the brows drop into a V, the lids squint to half the
eye and the head dips 8-12 degrees, all in the same 4 frames** (0.13 s), each frame about a quarter of the way, nothing
past its mark; the brows' inner ends hood the top inner half of the eyes. Held 4 frames while the head and the shield
arm keep moving, then the camera whips out. Dutch tilt of 10-12 degrees, shallow focus, the face 27 % of the frame's
width, blurred foreground on both sides.

**Shots 20-21.** A head that acts with a prop and an effect: at 42.0-42.8 he watches the ice form on his fist with
his brows low (the eyes are on the fist); then the head turns away over 10 frames, the eyes first.

**So there are three orders, not one.** A face that *sets* (the scowl) moves brows, lids and head together. A *jolt*
(the alarm) opens the mouth, lifts the brows, blinks, and opens the eyes wide, in that order. Only a *look* is led by
the eyes, with the head after them. Round 01 of this skill wrote "the eyes lead every change and the head comes last"
from the third case alone, and its faces changed while the heads sat still.

What ours did (episode 2 close-ups, `outputs/skill-tests/facial-acting/round-01/ours-before/`): a 16 x 20 painted face
on which an eye is 4 x 1-2 texels, brows one texel thick, the features drawn in the head's own noisy texture; one
expression per scene, blended over 0.35 s as a whole, a blink every 2.6-4.8 s; no eyes leading anything.

## 2. The face: `faceSkin`, `installActingFace`

Two parts: a **skin plane** painted in clean pixels, and on it the **pieces** (whites, irises, pupils, glints, lids,
lash lines, brows, a lip line, a mouth cavity, teeth, a tongue, blush, tears), each its own flat colour.

```js
import { installActingFace, faceSkin } from './cineFaceAct.js';

const look = { skin: '#cf9670', iris: '#00468c', hair: ['#2a1b15', 1], fringe: [7, 2, 1, 1, 1, 1, 2, 7], lashes: true };
auditFaceDesign(look, { size: [.5, .625], hairline: 1.45 });   // [] when the face can act (rules below)
const fig = person({ name: 'wren', nose: false, faceFn: faceSkin(look), ... });   // skin, hair and beard only
installActingFace(fig, look);
```

- **`faceSkin(look)`** paints the plane under the pieces as a skin is drawn (`skinPixels(look)(rows)` gives the grid):
  8 columns by 10 rows on the cast's tall heads (8 on a square head), every pixel one flat colour, placed by rule and
  mirrored left to right, never noise: the sides and the jaw a tenth darker, the forehead and the bridge of the nose
  lighter, warm cheeks, a nose two pixels wide a shade down with its underside, a darker patch round the mouth so a
  thin lip line reads. `look`: `skin`, `hair: [colour, rows]`, `fringe: [n0..n7]` (rows of hair in each column: a
  parting, tufts, locks down the sides), `sideburns`, `beard` (the jaw only: the bottom row and the corners of the
  row above; cheeks and mouth stay skin, and the colour is moved 35 of luma off the skin if it is nearer:
  `beardColour`), `goatee`, `age` (hollows under the eyes), `nose: false`.
- **`installActingFace(fig, look)`** works on any `ironFigure.js` figure (`fig.head`, `fig.spec.head.size`): the cast's
  tall heads, a square head, a head under a crown or a hood (face sheet below). `look`: `skin`, `iris`, `pupil`,
  `brow`, `sclera`, `lip`, `mouth` (the open mouth), `lashes`, `glint: false`, `glowEyes` (emissive irises), and the
  layout if a head needs another: `eyeW`, `eyeH`, `eyeDX`, `browW`, `browThick`, `irisW`, `irisH` (px), `mouthScale`,
  `eyeY`, `mouthY` (fractions of the face's height from its top). Defaults: an eye 2 px wide and, wide open, **2 px
  tall on a tall head, 1.5 px on a square one** (a fifth of the face's height either way, the reference's 1.35-1.5 of
  8), 70 % of that at rest; iris 1 x 1.5 (1.15 on a square head) with a darker pupil; brow 2.1 x 0.42 px (0.5 at
  most); lip line 2 px wide (2.4 on a tall head), 0.2 thick, and the open mouth as wide as the line. **Only the mouth
  is black** (lip `#120608`, open mouth `#0a0405`: fully rough, no reflection of the sky). **The brow is the hair's
  colour** (`browColour(hair, skin)`: a third darker than the hair and 0.22-0.28 of the skin's luma; hair of another
  hue than the skin keeps its own brightness), takes light as the skin does, and takes no cast shadow (under a
  fringe or a hair shell it sat in their shadow and read black); **the iris is saturated** (default
  `#1b348f`) and gives a fifth of its own colour as light, so it keeps its hue under a brow's shade. A glint shows
  only in a wide-open eye (under a lid it is a white dash); a shut eye is a dark line 0.15 px thick on every face; a
  lid is the skin's own pixel at the eye; a tear is the cheek's colour a quarter toward a cool white, a third of a
  pixel wide, never a white bar.
- `fig.face.set(e)` still takes a `claudeFace.js` expression (the director's own track, blink and lip sync), so a film
  can install the faces first and write its tracks later. `fig.face.pose(p)` takes a pose of this module.
- `fig.face.metrics()` reads the built pieces back (eye opening, brow height and tilt, mouth opening and curve, iris
  offset, in px and degrees): what a viewer could measure on a frame. Tests and the check use it.

**How the pieces are built, and why** (three builds; the first two failed on screen):

- The eyes and the mouth are **flat pieces 0.2 mm apart**, 1.2 mm of relief in all, each drawn a depth step in front of
  the one beneath (`outfitLayers.js` `setDepthStep`): as flat as the reference's faces. Only the **brow is a solid
  ridge**, 4 mm deep (at 12 mm its side wall took the key as a pale line along a dark brow). **A raised brow arches**: its outer half drops, up to 0.3 px at
  the end in surprise (the reference's raised brows bend; a straight bar lifted is a plank). A scowl's brow is straight.
- Their depth steps count **from the step of the surface under them**. A film settles every figure's layers each frame
  (`watchLayers`): a plane on the head ends at step -7 or lower. Pieces left at steps of their own (-1 to -7) lost to
  that plane from every camera that was not head-on: the whites of the eyes vanished in a three-quarter view.
  `installActingFace` reads the surface's step whenever it poses.
- A **lid reaches 0.06 px past the eye** on every side, more than the stack's height can shift it at 70 degrees, so no
  white shows round a lid from a low or a side camera.
- The **mouth is smooth bands, not steps**: the lip line is one strip of 14 quads that follows the lip's curve (a
  smile or a frown bends it, a smirk slants the whole line and hooks the lifted corner), and the open mouth, the teeth
  and the tongue are strips hung from it: open, a box sheared to the lip's slant with a straight top and no hook (the
  reference's open mouths). Round 02 drew 8 axis-aligned steps: a staircase at close-up size, and a speaking smirk was
  a black box with three loose squares climbing off its corner.
- **A speaking mouth is the reference's size**: 0.6 px tall at its loudest (`FACE_TIMING.talkOpen`; the reference's
  open mouths are 0.4-0.7 px tall and 1.5-2.1 px wide of a face of 8), and it narrows as it opens. A jolt's open
  mouth is never added to a mouth that is open already (a start in mid-word); a tongue shows only past 0.85 px.

**Designing a face that can act** (look at it with the face sheet, below, before filming it):

`auditFaceDesign(look, { size, hairline })` checks the first three with no browser (`DESIGN_RULES`); put it in the
cast's unit test. `hairline`: how far down the face (px) a hair shell, cap, hood or brim reaches.

- **A black mouth, brows of the hair's colour, irises with a colour** (reported as `CONTRAST`; the limits are the
  reference's two faces, section 1):
  - lip and open mouth: 15 % of the skin's luma or less. Round 01 had a lip of `#5e2a24` on `#cf9670` (57 %): no
    mouth at 3 m.
  - brows: between 15 % and 35 % of the skin as given (0.10-0.30 on screen; the reference 0.17-0.19), or lighter when
    their hue stands 25 degrees or more off the skin's (the reference's fair face: orange brows at 0.78). Under the
    floor they are strips of black tape (round 02: 0.06). Leave `brow` out and `browColour` takes it from the hair.
    No thicker than 0.5 px.
  - irises: judged by colour, not darkness: saturation 0.6 or more, strongest channel 70 or more, no brighter than
    55 % of the skin (on screen 0.10-0.60 of the cheek; the reference's are 0.18-0.51). A dark green that passes on
    luma alone (`#0a3f1e`) is a black square on screen; `#0b4a20` is green; `#146a33` came out at 0.66-0.8 of the
    cheek, a pale green button (green carries most of luma: a green iris is the hardest to place).
  - whites: 1.3 x the skin or more, as given and on screen. The default is `#e2ddd5`, not the brightest white: the
    ratio on screen is set by the two albedos (the reference's 1.8 is on a skin of luma 117; on a light skin of 159 a
    white is 1.35-1.45), and under a look's key, with a cheek at 160-186, a white of `#f4f0ea` is over the look's
    bloom threshold: the eyes glow like lamps and wash the irises out (round 03's first stills).
- **Bare skin above the brows, in every emotion.** They rise 0.7 px in surprise. No more than 15 % of a brow may lie
  on fringe pixels or under the hairline in any emotion of the catalogue (`BROW`): on a tall face the fringe is
  1 row over the eyes (`[7, 2, 1, 1, 1, 1, 2, 7]`) and a shell, band, hood or brim stops 1.5 px from the top.
- **Hair and beard 40 and 35 of luma from the skin**, or the face is a patch of skin with eyes on a block of one
  brightness (round 01: skin 135, beard 133). Darker than the skin frames the face as the reference's helmets do.
  And not the colour of the wall the head will stand against.
- **No bare skin beside the face**: sleeves to the wrist and gloves (the kit's `hand: colour`). A forearm raised next
  to a face is a slab of the face's own colour as large as the face, and a talking hand in a two-shot is a block of
  it two thirds the face's size. Give both of a speaker's arms a place in the pose: the director's talking gesture
  takes a free arm up beside the face.
- **A cuff over the wrist** when the sleeve and the hand differ in colour: the rig's hand sits 2 cm inside the end of
  the arm, half a millimetre under its faces, and that overlap flickers (`check-film-flicker.mjs`; section 7).
- **Nothing at the neck that a lifting chin sinks into**: a rolled cowl covered the mouth of a face looking up.
- **No box nose** in front of the mouth: from a low camera its underside reads as a second mouth. `nose: false` and the
  painted nose of `faceSkin`.
- **One pixel size over the whole figure**: the face is 8 px wide, so the chest is 8 x 12, a limb 4 x 12. A face of
  clean large pixels on a body of fine noisy grain looks pasted on (`skillTests/facialActingCast.js` `cloth`).
- **Hair with thickness** stands 2.5 cm proud of the skull as its own pieces (`src/outfitLayers.js`: layers that do
  not flicker): a crown in two heights, a back and sides that meet flush at the corners and end at one length, and
  sides that end level with the face's front (a side panel proud of the face shows its inner wall as a bright line
  beside the eye; a back panel wider than the sides shows as ears).

**The face sheet**: the cast's heads, close, in every emotion and from the angles a film shoots them, under a warm
key, a cool fill and a rim (the key placed by `faceKey`). It loads the cast only, not a film, and is ready in seconds:

```powershell
node film/scripts/heavy.mjs node film/scripts/face-sheet.mjs src/cinema/skillTests/facialActingCast.js out/sheet.png --views=front,three,low,graze --emotions=neutral,groggy,alarm,resolve,smile,shout
node film/scripts/heavy.mjs node film/scripts/face-sheet.mjs <module.js> out/change.png --who=wren --strip="neutral>alarm"   # 16 frames through one change
```

`<module.js>` exports `buildCast()` (or `--make=<name>`): a figure with an acting face, or `{ name: figure }`. Views:
`front`, `three`, `threeL`, `low`, `high`, `graze` (74 degrees off the face), `side`, `under`, or `yaw:pitch`.
A figure of the series built with a painted face takes an acting one in four lines (hide `fig.face.plane` and the box
nose, add a `faceSkin` plane, `installActingFace`): `outputs/skill-tests/facial-acting/round-02/other-heads.js` does it
for a square head, the crowned king of episode 2 and a hooded figure.

**A pose** (`FACE_REST`): `lidU`, `lidL` (how much of the eye each lid covers: 0.3 and 0 at rest; 0 and 0 wide open),
`browY` (px up), `browTilt` (degrees; > 0 inner ends down), `browAsym` (px the figure's left brow is higher), `gazeX`,
`gazeY` (-1..1 in the head's frame), `mouthOpen` (px), `mouthW` (px), `smile` (-1..1), `smirk` (-1..1, one corner),
`teeth`, `blush`, `tears`, and `headPitch`, `headYaw`, `headRoll` (radians the expression adds to the rig's head).

## 2b. Every face its own, fitted to the character

The user, 2026-12-04, on episode 1: "The faces of different people are too similar ... the emperor and the person
next to him has almost the same face ... Selene and Queen Maren, they are the same face just with a different
outfit. You need to have more variations in faces and the faces should fit the setup of the character." And on the
reference: "there are clearly a lot of variations in the character's face, in terms of eye shape/size/position, nose
shape/size/position, skin tone, etc."

**What was wrong, measured** (`outputs/skill-tests/facial-acting/round-04/lead-check.json`). Until round 04 every
acting face was built on one layout: an eye 2 x 2 px, 2 px from the middle, at 0.45 of the face; a brow 2.1 x 0.42;
a mouth at 0.765. Episode 1's faces (`actingLookOf`) keep only a skin, an iris, the hair, lashes, a beard or a
goatee and age, so Selene and Maren have the same layout, the same skin (`#cfa894`) and the same metrics in every
emotion: they differ in the iris and the hair. The emperor and Vesper differ in 12 of 80 skin pixels (his age
hollows, a goatee). The cast check below gives every pair of the four 0 or 1 features of shape.

**The reference's variety, measured** in face pixels (px, an eighth of the face) on full frames
(`outputs/skill-tests/facial-acting/round-04/ref-frames/`; the frames named):

| Face (frame) | Eyes (white, at rest) | Spacing, eye line | Iris | Brows | Nose | Mouth | Skin (luma in the frame) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Steve (shot 1, 2.40 s; shot 8, 17.20 s) | 1.8 x 1.0-1.2 | centres 1.9 out, 0.6 down under a helmet | 1 x 1, toward the nose | 1.9 x 0.4 | painted, 2 x 1, a fifth darker | a line of 2 px in a darker patch; stubble | tan, 123 |
| Alex (shots 1 and 8) | 2.2 x 1.6 | 2.1 out, 0.55 down | 1.3 x 1.6, toward the nose | her orange hair's, 2 x 0.3 | none | 1-1.5 px | fair, 180 (1.46 x his) |
| The blond (shot 8, 17.20 s) | 2 x 2, white and iris side by side | 1.55 out (a gap of 1.4), 0.64 down under a 4-row fringe | half the eye | thin | none | none | 140 |
| The ruddy man (shot 7, 14.00 s) | 2 x 1 | 2.2 out (a gap of 2.7), 0.42 down | dark, at the inner side | thin | a box 2 x 2.3 | an open grin 3 px wide | 80 |
| The goggled man (shot 7, 14.00 s) | 2 x 0.8 | 2.0 out | blue | under the goggles | a box 2 x 2 | a short line | 140 |
| The pillager (shot 8, 17.20 s) | 2 x 1, iris centred | 2.5 out (a gap of 3) | 1 x 1 | 2.5-3 x 1, stepped down at the inner end | a box 2 x 4 | none | grey, 92 |

So within one frame: eye heights 0.8-2.0, eye centres 1.55-2.5 from the middle, eye lines 0.42-0.64 of the face,
noses none, painted 2 x 1, boxes 2 x 2 to 2 x 4, mouths none to a 3-px grin, brows none to 1 px, skins of luma 80-180
(1.5-1.75 x between neighbours). The crowd's pillagers are copies of one face: the variety is between people the
story names. Two rules of this skill are kept against the reference: brows stay 0.5 px at most (`DESIGN_RULES`) and
noses are painted (a box nose's underside reads as a second mouth from a low camera, section 7).

**The axes a face varies on** (each a field of `look`; a look with none of them builds the face it built before):

1. **Proportions** (px, fractions of the face's height for lines): `eyeW` (1.6-2.4), `eyeH` (wide open; 1.4-2.4 on
   a tall head), `eyeDX` (the centres from the middle), `eyeY` (the eye line), `irisW`, `irisH`, `irisIn` (the iris at
   rest toward the nose, as the reference's are; it still travels the whole eye with the gaze), `browW`, `browThick`,
   `browGap` (how far the brow sits above the eye: 0.02 is a brow on the lid, 0.2 a high one), `browArch` (a raised
   middle, or a flat one when negative), `mouthScale`, `mouthY`.
2. **The face's shape, painted in `skinPixels`**: `nose: { w: 2 | 4, len: 1-3, at: rows lower, bridge: a lit bridge,
   tone, under, tip }` (painted, never a box; it ends above the mouth's row: `auditFaceDesign` says `NOSE`), `jaw`
   (-1 narrow: the corners in shade; +1 heavy), `cheekbones` (lit over a hollow), `chin` (a lit point), `soft` (the
   lower face's shading halved and warm: a narrow jaw shaded as plain shade reads as stubble on a light face).
3. **Marks**: `age` 1-3 (hollows under the eyes; crow's feet and lines beside the mouth; a line across the forehead and
   jowls), `weathered` 0-1 (darker and warmer, the sun on the cheeks and the nose), `scar` ('L', 'R': down a cheek;
   'brow': through a brow), `mole: [x, y]`, `freckles` (3-8).
4. **Hair and facial hair**: `fringe` (`FRINGES`: straight, parted, a peak, tufts, long, receding, bald), `beard` with
   `beardStyle` ('jaw', 'full', 'chops', 'chin'), `moustache`, `goatee`, `stubble`. The hair on the head's top, back
   and sides is painted on the head's own box (see "One head, one box" below). A cap, a band or a crown is the film's,
   worn over the head (`userData.worn`); give its edge to `auditFaceDesign` and `faceFor` as `hairline`.
5. **A resting bearing** (`bearing`, `BEARINGS`): how the person carries the face under every expression: `superior`
   (lids low, chin up), `stern` (the lords of episode 1), `thinSmile`, `wary` (lower lids up), `grim` (a squint), `open`
   (a recruit), `weary` (heavy lids, the brows' inner ends up), `kind`, `composed`. It is added to every pose, so a
   proud man's surprise is still a proud man's.
6. **Colour, last**: skin, hair, iris (`ORIGINS`: where a people come from). Colour alone never makes two people: the
   cast check does not count it.

**From a setup to a face**: `faceFor(setup, { seed, apart, hairline, size })`. `setup`: `{ role, rank, age, sex,
temperament, life, origin }`. It returns a look to finish by hand.

| Who | What it does to the face | Why |
| --- | --- | --- |
| ruler (emperor, king, queen, prince) | eyes 18 % less open, irises 18 % smaller, brows heavier (half that for a woman), no glint, bearing `superior` (chin up 0.06), groomed, a full beard past 36, a long lit-bridged nose | rulers look like rulers (`film/README.md` guideline 9): smaller eyes, full brows, no glint, never cute |
| court (consort, courtier, schemer, spy) | eyes 10 % less open and 0.12 closer, brows finer and flat, the mouth 12 % smaller, bearing `thinSmile`; clean-shaven or a moustache or a goatee | a face that lives by favour: guarded, pleased with what it knows |
| counsel (chancellor, adviser, scholar, priest) | eyes narrower (15 %) and set 0.2 closer, a long nose (3 rows: the mouth comes down to make room), lower lids up (`wary`), the mouth smaller | eyes that weigh you |
| lord (lord, duke, general) | eyes 16 % less open, brows heavier, a heavy jaw, a broad nose (4 px), bearing `stern`, a beard | authority |
| soldier (veteran, recruit, guard, captain) | brows set low on the eyes, bearing `grim`, the weather of a life outdoors; a veteran (36 or older) weathered 0.85 with a scar and stubble or a beard; a recruit (under 22) eyes 8 % taller, brows higher, bearing `open`, 0.25 of the weather | the life is in the face |
| elder (regent, sage) | bearing `weary` | years of office |
| age | under 22: eyes and irises bigger, the jaw narrower, no cheekbones, freckles if ungroomed; 36, 50, 65: age 1, 2, 3; 46, 56, 70: the hair a fifth, half, most of the way to grey; 56: eyes 10 % smaller, the hairline receding; 50: no glint | |
| sex | a woman: brows 0.36 px, arched 0.08, lashes, eyes 5 % taller, the mouth 8 % narrower, the jaw narrower and soft, no facial hair; a man: brows 0.45, the jaw heavier, facial hair by age, rank and life | |
| life | court or study: the skin a little paler; war, field, sea: weathered | |
| temperament | its bearing over the role's (the role's at 0.4) | the person, not only the post |
| origin | the skin, hair and iris lists to draw from; hair 44 or more of luma off the skin; an iris that passes `DESIGN_RULES` | |

**Two people of one setup** are two seeds, and differ by construction: every axis takes a seeded choice from a few
steps a viewer can see (an eye 0.2 px wider, a nose 2 or 4 wide, a jaw narrow or heavy), and the setup itself is
part of the seed, so a chancellor and an emperor of one seed do not get the same choices. Pass the cast so far as
`apart`: `faceFor` tries other seeds until the new face differs from each of them in `VARIETY_RULES.minShape` (4)
features of shape. Twelve soldiers of one setup by seed alone: 1 pair of 66 too alike; with `apart`, none.

```js
import { faceFor, auditCastVariety, auditFaceDesign } from './cineFaceAct.js';
const cast = {};
for (const [name, setup] of Object.entries(SETUPS)) cast[name] = faceFor(setup, { seed: 1, hairline: 1.45, apart: Object.values(cast) });
cast.chancellor = { ...cast.chancellor, nose: { w: 2, len: 3, bridge: 1 }, eyeY: .425, mouthY: .83 };   // then by hand
auditCastVariety(cast);                       // [] when every face is its own
auditFaceDesign(cast.chancellor, { hairline: 1.45 });
```

**The cast check** (no browser): `auditCastVariety(cast)` names every pair that differs in fewer than 4 features of
shape; `faceDistance(a, b)` says which. Each feature is the smallest difference a viewer sees side by side at a
medium shot (an eye 25-50 screen pixels wide: a face pixel is 12-25 screen pixels, `VARIETY_RULES`): eye width 0.25
px, eye opening at rest 0.2, eye spacing 0.3, eye line 0.3, iris 0.2, brow weight (0.07 thick or 0.3 wide), brow set
(0.2 higher, 5 degrees, an arch of 0.1), mouth width 0.3, mouth set (curve or skew 0.08), mouth line 0.3, head
carriage 0.04 rad, the hairline (2 cells), facial hair (2 cells), and the light and shade of the bare skin, region by
region (nose, cheeks, jaw and chin, forehead and eye corners: 2 pixels 4.5 % apart against each face's own skin).
Colour (skin, hair, iris) is reported, never counted. Its signal, on the faces themselves:

| Cast | Pairs too alike | Features of shape per pair |
| --- | --- | --- |
| Episode 1: emperor, Vesper, Selene, Maren (as `actingLookOf` builds them) | 6 of 6 | 0-1 |
| The reference's six people (above, as looks) | 0 of 15 | 9-13 |
| The test's court on today's one layout | 21 of 28 | 0-5, median 2 |
| The same court, each face its own (`faceFor` and by hand) | 0 of 28 | 6-12, median 9 (skins of luma 115-174) |
| Round 03's Wren and Bram | 1 of 1 | 3 (hairline, facial hair, cheeks): one layout |

**A varied face stays closed: no gap, notch or see-through pixel.** The user, 2026-12-04, on the queen at 0:47 of
the test: "for the new face variantion, some people's face has noticeable gap in there face like this one. This needs
to be avoided". Every axis above is paint on one opaque plane, and no setup or variation may leave a hole, a notch, a
step or a see-through pixel in it: when a variation narrows the jaw or the chin, the corner it gives up is filled with
skin in shade (at least `CLOSED.keep`, 0.91, of the pixel inside it), or with hair where the design puts hair, never
with nothing.

**One head, one box** (the user, the same day: "I think it is caused by the head is made using more than one piece.
If that is the case let's make sure we don't make the head using more than one piece"). The cause was what they
thought: the test's hair shell stood four boxes round the head, and its side pieces stood 0.38 px outside the face and
ended at row 7.9 of 10, beside the queen's mouth, so the face's outline stepped in there. **A head is one box, as the
game's is.** Its hair (top, back, sides, the fringe and locks down the face's edge columns), its jaw, cheeks and chin
are painted into that box's faces and the skin plane, never made with extra, offset or resized boxes. The acting face's
eyes, brows and mouth lie flush on the plane. What is **worn** may stand off the head (a crown, a band, a cap, a
helmet): mark it `userData.worn = true`; it ends above the brows or below the jaw, never on a cheek.

`auditFaceClosed(look, { size, pieces })` (no browser) checks it, and `auditCastVariety` runs it on every entry:

| Finding | What it is |
| --- | --- |
| `PIECES` | the head is built from more than its one box: anything on it that is not its box, its skin plane, the acting face or a thing worn |
| `NOTCH` | a piece standing more than 0.1 px outside the face's side that ends on the cheek (between the brow line and the jaw): the face's outline steps there |
| `CORNER` | a pixel at the face's edge under 0.86 of its neighbour inside (a corner cut away by shade) |
| `HOLE` | a pixel of the skin that is not opaque |

`headPieces(fig)` reads the pieces off a built figure; the test's page reports every head with `window.pilot.headCheck()`
(each list empty). On the 03:53 bundle's court the check names a `NOTCH` on all eight (the queen's at row 7.88); on
the one-box heads it finds nothing, and over 2160 faces from `faceFor` it finds nothing.

**Mistakes made once** (round 04):

- **Hair built as boxes round the head** (the hair shell): its side pieces ended beside the queen's mouth and cut a
  step in her face's outline that the user saw twice. Hair is paint on the head's one box.
- **Colour as the difference.** Another skin, iris and hair on one layout is one face in another paint: the user saw
  it through two outfits. Change the shape first.
- **A narrow jaw shaded as plain shade** read as a grey beard on a light woman's face: a woman's lower face is `soft`.
- **A role's bearing at full strength under the person's own temperament**: a recruit made `grim` by being a
  soldier. The role's bearing is 0.4 under a temperament; a recruit is `eager` unless told otherwise.
- **One seed, two setups, the same choices**: the setup is now part of the seed.
- **A long nose painted into the mouth's row** (the mouth line drawn over the nose): a long nose brings the mouth
  down (`NOSE` in `auditFaceDesign`).
- **A hairline lowered to clear the brows on the painted fringe, while a hair shell covers 1.45 px**: give `faceFor`
  the shell's `hairline` and it lowers the eye line instead.

## 3. The catalogue (`EMOTIONS`)

Each is a pose plus how it arrives (`tempo`, a covering blink, a stare, a flash) and what it asks of the body (`body`,
-1..1). Eye opening is given as a share of the wide-open eye; lengths in px. **The head moves in every one that is
more than a mood**: a face that changes on a head that does not is a mask being repainted.

| Emotion | Eyes | Brows | Mouth | Head | Arrives | Body |
| --- | --- | --- | --- | --- | --- | --- |
| `neutral` | open 70 % | level | a closed line | | | |
| `calm`, `listening`, `speaking` | as neutral, a touch wider when listening | 0.05-0.15 px up | a trace of a smile | listening: tipped 3 degrees to one side | | |
| `groggy` | lids over 60 % of the eye, looking down | 0.3 px low, inner ends a little up | hanging open 0.3 px, corners down | drooped 9 degrees, rolled 6 | slowly (2.2 x), blinks often | |
| `asleep` | shut: a dark line | low | slack | down 11 degrees | slowly; no blinks | |
| `notice` | open 86 % | up 0.4 px, one a little higher | parted 0.1 px | up 4 degrees | a jolt; then a stare of 0.8 s | +0.4 |
| `surprise` | wide open | up 0.7 px, level | drops open 0.68 px for 8 frames, narrow, then parted 0.18 px (the reference never holds an open mouth past 8 frames) | back 8 degrees | a jolt: brows and head 2 frames before the blink; stare 1.2 s | +1 |
| `alarm` | wide open | up 0.5 px, inner ends up 9 degrees | drops open 0.7 px and 2.1 px wide 3 frames before the blink, open 8 frames, then a frown line | back 6 degrees | a jolt; stare 1.6 s (reference shot 1) | +0.8 |
| `fear` | wide open | up 0.5 px, inner ends up 19 degrees | open 0.4 px, wide, corners down, teeth | back 8 degrees | a jolt; blinks often after | +0.8 |
| `resolve` | narrowed from above and below, looking up from under the brows | down 0.8 px, tilted 22 degrees: they hood the top third of the eyes | closed, one corner up (a half-smile) | chin down 10 degrees | brows, lids and head in the same 4-5 frames; stare 1 s (reference shot 11) | -0.8 |
| `fury` | narrowed | down 0.75 px, tilted 26 degrees | open 1 px, wide, teeth, corners down | forward 6 degrees | as resolve | -1 |
| `shout` | open | down 0.25 px, tilted 12 | open 1.15 px, teeth, the tongue | up 6 degrees | | -0.6 |
| `contempt` | half-lidded, looking aside | one brow 0.45 px higher | one corner down | chin up 5 degrees, tipped away | | |
| `doubt` | half-lidded | one brow 0.5 px higher | short, pressed, skewed | turned 11 degrees away while the eyes stay on the target: a side-eye | a little slowly | |
| `thinking` | looking up and aside | one brow up | pushed to one side | tipped | | |
| `smile` | lower lids pushed up | up 0.2 px | wide (2.5 px), corners up; no blush pieces, no glint | up 2 degrees | | |
| `joy` | squeezed by the cheeks | up 0.4 px | open 0.55 px, 2.7 px wide, corners up, teeth; a faint blush (a 2 x 1 px tint) | up 4 degrees, tipped | | +0.5 |
| `grief` | half shut, looking down, a wet line down each cheek | inner ends up 24 degrees | corners down, parted | down 11 degrees | slowly (1.8 x) | -0.5 |
| `pain` | squeezed from both lids | down, tilted 14 | open, teeth, corners down | tipped | no blinks | |

A beat may also give its own pose object (a cocked brow and a smirk for one moment), or `amount: 0.5` for half an
emotion. Add an emotion to the table when a film needs one more than once. **Give the face somewhere to come from**: a
scowl out of a half-lidded sneer travels a third as far as one out of an open, amused face with a cocked brow
(`lidU: .12, browY: .35, browAsym: .6, browTilt: -4`: the reference's face before its scowl).

## 4. Timing: the expression track (`faceTrack`)

The rules, from the reference's frame counts (`FACE_TIMING` holds the numbers; times at 24 fps):

- **A face that sets** (`resolve`, `fury`, `doubt`, a smile: any change that is not a jolt): **brows, lids and the
  emotion's own head move start on the same frame** and take 4-5 frames (0.19 s); the mouth is a frame behind. Eased
  in and out, so **no frame carries more than 45 % of the way** (the reference: a quarter a frame over four), and no
  more than 4 % past the mark. However fast the `tempo`, never under 0.15 s: an ease that is 80 % done after a third
  of its time puts the whole change into one frame, and it reads as a pop, not a move.
- **A jolt** (`notice`, `surprise`, `alarm`, `fear`: the catalogue's `blinkIn`): the beat's `t` is when its **blink**
  begins. The alarm's **mouth** opens 3 frames before it, the **brows and the head** start 2 frames before it, the
  blink takes 4 frames (0.165 s) and the eyes open into their new width as it lifts: wide 4 frames after `t`, 7 after
  the mouth began (the reference: 8 at 30 fps = 6.4). The mouth is open 8 frames and eases shut. `order: 'eyes'` on
  a beat puts the mouth after the blink instead.
- **A look**: the eyes reach a new target in 2 frames (up to 35 degrees to the side, 25 up or down), under a covering
  blink or as a dart (`blink: false`); **the head starts 4-5 frames later** (0.19 s), takes 10 frames and 60 % of the
  turn; as it arrives the eyes come back toward the centre. A target more than 70 degrees off needs the body to turn
  too (the check reports GAZE).
- **Then it holds, alive**: blinks every 2.2-4.6 s (0.2-0.45 a second; people: 0.2-0.5), each 4 frames; darts of the
  eyes every 0.7-1.9 s (smaller while they hold a target); the brows drift 0.1 px, the lids and mouth corners give a
  little, and **the head never stops**: one slow round every 5 s, 3-4 degrees of travel in any 1.5 s (round 01 had
  0.1 degree and every hold was a still). No blink for the first second or so of a stare (`stare`).
- **The body answers the face.** `track.impulse(t)` (`script.impulse(name, t)`) is the emotion's `body` as a bump that
  rises in 3-4 frames with the brows and lets go over 0.6 s: above 0 the chest comes up and back and the shoulders
  rise (a start), below 0 the body sets down and forward (a scowl). Add it to the pose:
  `lean: -.07 * i, spine: -.05 * i, shrugL: .028 * Math.max(0, i)`. Larger actions (a hand, a step) are staged with
  the beat by hand (`BODY_ACTING.md`).
- **Slow emotions are slow**: `tempo` stretches the brows, mouth and head (a groggy or grieving face takes 2 x as long).
- **Two faces never change on the same frame.** Stagger beats by 6-10 frames (the reference: 1-7). And one jolt, one
  blink: two covering blinks half a second apart are a flutter (`blink: false` on the first).
- **After a cut the face is already there**: the first beat of a new scene has `snap: true`.
- **The faces know where the cuts are.** Give the film's cut times: `faceScript({ ..., cuts })` (`faceTrack(beats,
  { cuts })`). The reference has no blink in a shot's first or last 4 frames, and holds a face 4 frames or more after
  it arrives before the camera leaves. So: no blink starts from 6 frames before a cut to 4 after it (it comes later);
  a change that would still be arriving, or not yet held 4 frames, when the camera leaves, or that would begin in a
  shot's first 4 frames (0.3 s for a jolt, which leads its beat), is **snapped at the cut**: the new shot opens with
  the face there. `script.moved` lists what was snapped. When the change itself should be seen, move the cut, not the
  face: cut to a listener 0.3-0.45 s before the reaction, to a speaker 0.25 s before the scowl that comes before the
  line. A speaker's face comes 0.25 s before the word, and the commonest cut in a dialogue is on the word: without
  the cuts every such cut has a face twitching in its first two frames (round 02: three of five in act III).

```js
const track = faceTrack([
  { t: 0, emotion: 'groggy' },
  { t: 4.05, emotion: 'notice', look: skyPoint, blink: false, tempo: .7 },   // the eyes dart up, the head follows
  { t: 4.65, emotion: 'alarm' },                                             // t: when the blink begins
], { seed: 2.3 });
applyFace(fig, track, t);   // after the body is posed, before the frame is drawn
```

`track(t)` is a pure function of time (a film can seek anywhere). `look` is a `Vector3`, `[x, y, z]`, an `Object3D`, a
figure (its eyes), or `t => ...`; left out, the last target stays; `eyes: [gx, gy]` adds a glance in the head's frame.
`applyFace` adds the head's share of each look and the emotion's own tilt to the rig's head rotation of that frame, then
sets the irises from what is left of the angle.

## 5. Writing the faces from the story (`faceScript`)

Do not key faces shot by shot. Give every line its emotion and whom it is said to, and every wordless beat its emotion
and what the eyes go to; the script makes the tracks, the lip movement, the looks and the listeners.

```js
const script = faceScript({
  cast: { wren, bram },
  cuts: CUTS,           // the film's cut times: the same constants the shots are placed with
  opening: { wren: 'groggy', bram: 'calm' },
  lines: story.lines,   // { id, face, start, duration, emotion, to, react: [{ who, emotion, at }], after }
  beats: [
    { t: 4.05, who: 'bram', emotion: 'notice', look: skyPoint, blink: false },
    { t: 4.5, who: 'bram', emotion: 'alarm' },
  ],
});
// in the scene's director, after every body is posed:
script.apply(t);
// build it after createDirector(...): the director reads each line's duration from the voice manifest
```

A line: `{ id: 'L1', face: 'wren', start: 12.9, duration: 2.3, emotion: 'fear', to: 'bram', react: [{ who: 'bram',
emotion: 'surprise', at: 1.0 }, { who: 'bram', emotion: 'doubt', at: 2.25 }] }`.

- **The speaker** takes the line's `emotion` 0.25 s before the first word (the face arrives before the voice), looks at
  `to`, and the mouth opens with the voice's loudness (`line.envelope`; a line not yet voiced gets a syllable rhythm).
  After the line it goes to `after` (default `listening`).
- **Listeners** (everyone in `to` and `react`) turn their eyes, then head, to the speaker 3-5 frames into the line with a
  `listening` face, each a little apart. Two who look at each other are aimed twice in `script.apply` (each head's
  turn moves the eyes the other is looking at): their eye lines meet within a degree.
- **Reactions**: `react: [{ who, emotion, at }]`, `at` seconds into the line (default 55 %): on the word that causes it,
  not at the end of the sentence. A reaction is a beat like any other (section 4).
- **Stage by shot, not by time.** Give each staging its own director (`directors: { act1, act2, ... }`, the shot's
  `scene`), with `script.apply(t)` at its end. One director that switches staging on `t` poses the last scene under
  the next shot's camera in the frames at a cut (the renderer draws a frame at several moments inside its shutter):
  see-through heads on the first frame of a shot.
- **Choosing the emotion**: ask what the character wants at that line, not what the words mean. A list that helps:
  bad news heard: `surprise` then `doubt` or `fear`; a decision: `resolve`; an order: `shout` or `resolve`; a boast:
  `contempt`; a loss: `grief`; relief: `smile`; waking or wounded: `groggy`; a sound off screen: `notice` with a look.
- **In a two-shot, cheat the faces out.** Two people square to each other are two profiles: half a face each, the
  far eye gone. Turn the bodies 30 degrees in from square to the lens and let the heads take less of each look:
  `script.apply(t, undefined, { headShare: .45, cheat: { toward: lensPosition, by: .45 } })` (0.6 and no cheat by
  default). **The cheat**: each looks 0.45 m past the other's eyes toward the lens (26 degrees at 1.4 m apart), as an actor looks past the
  partner's downstage ear; the heads end about 25 degrees off the lens instead of 35 and the eyes still go across. The
  check judges a cheated look at the point it aims at, and reports a cheat of more than 30 degrees. Two who look
  squarely at each other side by side cannot both show more face than side: the eyes reach 35 degrees, so the head
  must take the other 40. The eyes go across; both faces stay open to the
  lens. The eyes reach 35 degrees: past that the check reports GAZE. No head should show more of its side than of
  its face.
- **The reaction is on screen.** Cut to the listener before `at`, or frame both faces. A reaction behind the camera is
  lost (the check reports HIDDEN when the face is turned away at its beat).
- Battles: `brokenBattle.js` `combatExpression` names an old expression per fighter state; with acting faces map the
  state to an emotion instead (`fury` on a strike, `pain` on a hit, `resolve` in guard, `fear` when thrown).

## 6. Framing and lighting a face so it reads

| Shot | Face in the frame | An eye at 1080p | What reads |
| --- | --- | --- | --- |
| Close-up (the reference's shots 1, 11) | 35-45 % of the height | 90-125 px | everything: the iris moving, a lid, a corner of the mouth |
| Medium (waist up) | 12-20 % | 25-50 px | brows, eye width, an open mouth |
| Wide | under 10 % | under 14 px | nothing: do not put a change of expression here |

- A change of expression goes in a close-up or a medium shot. **An eye under 14 px wide cannot show it** (SMALL).
- **The face that acts a beat is seen whole.** A soft listener may sit at the edge of the frame, never over the eyes,
  the brows or the mouth (the user, 2026-12-04, on act IV: "this person's head is blocking the other person's facial
  expression test"). Only the figures a staging poses are in the picture: a figure left visible from an earlier scene
  stands where that scene left it, and the face script still turns its head every frame, on top of the turn of the
  frame before ("turning crazy": the check's `TURN`).
- **Lens and angle**: fov 26-30, 2.5-3.5 m from a 0.5 m head; a **three-quarter view**, the face turned 15-25 degrees
  from the lens: at 40 degrees the far eye is a sliver and the side of the head fills a third of the frame (the first
  act II of the skill test). A low camera for a hero looks up under the brows: keep it under 20 degrees or the brows
  hide the eyes. A Dutch tilt of 10-15 degrees for resolve or menace (`roll` of the shot's camera), none in calm
  dialogue (`CAMERA_SHOTS.md` §2).
- **Head room**: a head whose brows are at the frame's edge is cropped, not close. Leave the hairline in, from the
  shot's first frame to its last (a push-in and a rising head both eat it).
- **Nothing between the lens and the face**: a fist, a prop or a shoulder that crosses an eye, a brow or the mouth for
  half a second hides the acting (`OCCLUDED`). A hand that comes up with a scowl comes up on the side away from the
  lens and stops under the chin line.
- **The face against what is behind it**: 1.3-1.6 x brighter than the background, or parted from it by hue and focus.
  A warm skin in front of warm stone under a warm key is one colour: a dark, cold wall, or sky.
- **Depth of field**: the look's lens (or `lens: { fstop: 1.6-2.0, focus: actor }`) holds the face sharp and melts the
  background; in a two-shot focus on the face that changes. Keep the nearest wall 8 m or more behind a close-up.
- **Light the eyes: the key past the face, on the side it is turned to.** The front of a blocky head is one flat
  plane. Lit from the other side it is a dark slab beside a bright ear (acts II and III of the first skill test: a
  mauve face, an orange side of the head); lit from between the lens and the face's own direction, the ear is as
  bright as the face (a listener turned 27 degrees to his partner, keyed 38 degrees from the lens). The look rig has
  the side (`side: 'face'` on a shot's look, `CINEMATIC_LOOK.md`); `faceLook(actor, camera)` gives that and the angle:
  30 degrees beyond the face's own direction, so the face takes the light at cos 0.87 and the side of the head toward
  the lens takes none. On the lit cheek against the far one the reference shows 0.57-0.82:

  ```js
  const l = faceLook(bram, cameraPosition, { avoid: [wren] });   // { side: 'face', key: { az, el: 24 } }, the shot posed at its main moment
  { look: { name: 'goldenHour', subject: bram, air: { start: 1.15 }, ...l } }
  ```

  It also gives `rimSide`: the rim lamp behind the head on the side the face is turned to. By the rig's default the
  rim is on the other side, where the lens sees the head's side plane, and on a block head that plane is as large as
  the face and faces the rim almost squarely: a tan slab beside the face (`rim: false` keeps the rig's default).
  `avoid`: figures whose shadow must not fall on this face; a key that would come from behind one of them is moved to
  the nearest clear angle that still lights the face (then `side` is a number: the key had to cross). `faceKey` is the
  same reading as `{ side: ±1, az }`. In a two-shot, key by the face turned further from the lens. Work it out **once
  per shot**, at the moment the face matters most (`facialActingFilm.js` `lit`): a key that moves inside a shot is a
  jump in the light. A cool fill keeps the shadow
  side from going black, and a rim from behind edges the head; a hood or helmet brim shades the brows: light from
  lower, or lift the brim. The whites carry a trace of their own light (6 %) so they read in shade. If the look puts
  lit haze in the air, start it behind the face (`air: { start: 1.15 }` on the shot's look): haze in front of a face
  greys it.
- **Hold long enough, and no longer**: a change takes 4-8 frames; give it 8-12 frames before. After a scowl the
  reference cuts in 4 frames; after its alarm it holds 2.1 s, and only because the camera and both heads keep moving.
  A hold of 3 s on an arrived face is a still. In the test: 1.6 s after the alarm, 0.75 s after the scowl.
- **A push-in on every held face, large enough to see**: the face a quarter to a third larger over 2-3 s (the
  reference: 23 % to 31 % of the frame's width in 2.6 s), with a pan to the face that acts. 2-5 % is not seen. The
  check reports `STILL` when, for 1.5 s after a change in a close-up, the head turns under 2 degrees and the face
  grows under 10 % (the reference's hold: 19 % in 1.5 s).

## 7. Mistakes made once

- A nose box 5 cm deep in front of the mouth: from a low camera its dark underside read as an open mouth. Paint the
  nose on the skin plane.
- **Pieces as sheets floating 2.5-10 mm off the face**: from a low camera the white of the eye showed under the lower
  lid as a dotted line (act II). The eye is now 1.2 mm of relief and a lid reaches past the eye's edge.
- **Pieces as boxes with side walls**: bright slivers at the corners of a glint hidden under a lid. A depth step's
  slope term drags a wall seen edge-on far toward the lens. One flat face per piece.
- **Depth steps of the pieces' own**: after the film's layer settling the skin plane was drawn at step -7 and the whites
  (-1) vanished in every three-quarter view; head-on they were fine, so close-ups from the front hid it. Steps count
  from the surface under the face. Look at every new face from `three`, `low` and `graze` in the face sheet.
- **A face of one flat colour** read as a paper mask on a head whose other sides were pixels, and noise read as dirt.
  A skin is pixels placed by hand.
- **A cap like a block of dirt and a hood like a block of moss** on the heads, in the body's fine noisy grain: the
  first thing seen in every close-up. One pixel size over the whole figure; hair as its own pieces.
- **A bright metal shoulder plate** beside a face bloomed under the rim light and took the eye from the face. Nothing
  brighter than the face next to it in a close-up.
- **A fringe 2.5 px down the face**: raised brows went under it and the face of surprise had no brows. Keep 0.6 px of
  bare skin above the highest brow (section 2).
- A lower lid 0.1 px tall at rest drew a line under every eye. A lid is hidden until it covers 1 % of the eye; at rest
  the lower lid is 0.
- A smirk's last step hung clear of the lip line as a loose dot. The steps now reach each other.
- A beat placed 0.2 s before a cut changed the face in the last frames of the outgoing shot. The first beat of a scene
  is at the cut, with `snap: true`.
- A reaction timed while the camera was on the speaker. Move the cut or the `at`.
- The script built before the director had read the lines' lengths: every beat after a line had no time, and a
  listener's smile never came (`check-film-faces` reported EMOTION: "the face shows doubt"). `faceScript` now refuses a
  line without `duration` or `est`; build it after `createDirector`.
- The key on the default side for every shot: half the close-ups had the face in shade. Then the key on the right
  side but 38 degrees from the lens whatever the face did: a listener turned to his partner had a brighter ear than
  face. `faceKey` puts it past the face (section 6).
- A listener standing where the key came from threw a shadow across the speaker's face. `faceKey(..., { avoid })`.
- A two-shot framed 3.5 m back so the taller head fitted: the shot became a medium one, the look's lens blurred the
  wall half as much and the faces were a sixth of the frame. Bring the heads together (lean the taller figure in)
  and stay close.
- Brown irises on a warm skin under a warm key: the eyes sank into the face. An iris of a cool colour (the
  reference's are violet and green) against warm skin, a dark pupil in it.
- A head cropped at the brows in a two-shot: the taller figure's hair was out of frame. Frame for the taller head.
- The check's FROZEN compared positions in screen pixels: under a push-in a still face "moved" a pixel every few
  frames and was never frozen. It is measured on the face now.
- Two blinks half a second apart (a covering blink on `notice`, another on `alarm`) read as a flutter. One jolt, one
  blink: give the first beat `blink: false` (the eyes dart) and let the second carry the blink.
- The last two-shot with both bodies square to each other: two profiles, her smile behind her own hair. Bodies
  cheated 30 degrees out, a head share of 0.4, and a last look past the lens for both.
- A two-shot "on the ground" framed as two busts: she read as standing beside him (round 01). A face tells what the
  moment is only with the body under it in the frame. Work the pose and the frame out with
  `film/scripts/acting-strip.mjs` before any render (the body lying across the frame, the lens 0.3 m off the ground),
  then check head room for the taller head and that nothing at the neck covers a chin that lifts.
- A unit test that read the face three frames in and then checked "the eyes end on the target" without posing the end.
  Pose the time you measure. And a test of "the brows overshoot" on `surprise`, which has a jump of its own: it passed
  with the overshoot removed. Break the behaviour in a scratch copy and see the test fail
  (`outputs/skill-tests/facial-acting/round-02/mutate.mjs` does it for 48 behaviours).

Found by the critic of round 01:

- **Staging switched by time in one director**: at each cut the frame's shutter samples before the cut posed the old
  staging under the new camera: see-through double heads on the first frame of every act. Stage by shot (section 5);
  the engine now also keeps every sample inside the frame's own shot (`cineLens.js` `shutterTime`).
- **"The eyes lead every change, the head comes last"**, written from one shot and applied to all. In the reference
  the scowl moves brows, lids and head together, and the alarm starts in the mouth (section 1). The faces changed on
  heads that sat still for 0.2 s and then nodded.
- **An ease that is nearly done after a third of its time** (`1 - (1 - k)^3` over 4 frames, with a fast `tempo`): 82 %
  of a scowl's brow travel landed in one frame. A change is eased in and out and never shorter than 0.15 s (`POP`).
- **Mid-brown features**: a lip a third darker than the skin, brows of the hair's grey, an iris as bright as the
  cheek. From 3 m the faces had eyes and nothing else. Near black, and rough (section 2).
- **A beard the brightness of the skin**, painted up the cheeks: a small orange patch with a face on it in a grey
  block. The beard is the jaw row and is 35 of luma off the skin.
- **The guide's own example fringe broke the guide's rule** (2 rows over the eyes; raised brows went under it). The
  rule is a function now (`auditFaceDesign`) and the example is tested.
- **A fist raised across the face** on the lens's side at the moment of the scowl: the shot's one change happened
  behind a forearm of the face's own colour.
- **A glint in every eye**: under a half-closed lid it is a white dash on the lid's edge. And **blush as two pink
  rectangles** in every smile. A glint only in a wide eye; a blush only in `joy`, as a tint.
- **A hold of 3-5 s on an arrived face with a push-in of 3 %**: a still. Shorter holds, a push-in of a quarter, a head
  that keeps moving (section 6).
- **A red tongue in the open mouth of a start**: at 0.6-0.7 px open it was a red strip in a face whose whole point is
  the black box of the mouth (the reference's alarm). A tongue shows only past 0.85 px (a shout, a roar).
- **An over-shoulder lens level with the speaker's shoulder**, to thin her out of the frame: her talking hand swung
  across half the picture. The lens stands 1.8 m behind the near figure and 0.2 m to its side: its head is just out
  of the frame and its hands are small.
- **Head room measured on box figures**: the hair shell and a head that tips back add 6-8 % of the frame; the taller
  head was cut by the frame's top through the very change the shot was for. Tilt with the head that rises, and check
  the rendered frames.
- **The check's POP window cut at the next beat**, while that beat's mouth starts 3 frames before its time: half an
  opening was measured and called "64 % in one frame". A beat's window stops before the next beat's lead.
- **Every feature pushed to black** (round 02): rules with a ceiling and no floor ("brows 20 % of the skin at most",
  "iris 40 % at most" on luma alone) and a material that took no fill. Brows at 0.06 of the skin were black tape; a
  green iris that passed was (17, 21, 9) on screen. The reference's own second face would have failed the rules. A
  limit is taken from the reference on both sides, and an iris is judged by its colour.
- **A check that never judged what it claimed to**: GAZE compared `tt - b.t >= settle` and 5.6 - 5 is under 0.6: no
  new look was judged in two rounds, and no test had ever seen a GAZE finding. Every rule of a check gets a test in
  which it fires.
- **A blink on a cut, a face that changes in a shot's first two frames, a scowl that lands one frame before the
  camera leaves**: the faces did not know where the cuts were (section 4).
- **A tear as a white bar**: a material that was never defined fell back to white. The blush stickers again.
- **A sleeve and a hand of different colours** made a hidden fault of the rig visible: the hand sits 2 cm inside the
  arm's end, 0.5 mm under its faces, and flickered (up to 62 px). With the bare wrists of round 01 both were skin
  and nothing showed. A cuff over the wrist covers it.
- **Two people looking at each other, each aimed once**: each pair of eyes pointed at where the other's eyes were
  before that head turned, 12 degrees off. `script.apply` aims the eyes again after both heads have moved.

## 8. How to check

```powershell
node scripts/test.mjs --files tests/cineFaceAct.test.js
node film/scripts/heavy.mjs node film/scripts/check-film-faces.mjs <page.html> [--from=s --to=s] [--stats] [--query=a=b]
```

The film page provides the report:

```js
// what a pixel of the frame just drawn is (NDC x, y -> [r, g, b]): the check reads brows, lips, whites and skin
const px = new Uint8Array(4);
const sample = (x, y) => { const gl = stage.renderer.getContext(); gl.readPixels(Math.round((x * .5 + .5) * (gl.drawingBufferWidth - 1)), Math.round((y * .5 + .5) * (gl.drawingBufferHeight - 1)), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return [px[0], px[1], px[2]]; };
window.pilot.faceReport = (o = {}) => auditFaces({ script, renderFrame: t => window.pilot.renderFrame(t),
  camera: stage.camera, duration: story.duration, fps: story.fps, shotAt: t => shots.findLast(s => t >= s.at)?.at, sample, ...o });
```

`check-film-faces.mjs` must say `clean`. It walks every frame and reports, for each actor with an acting face that is
readable (its face a tenth of the frame's height or more, turned to the camera):

| Finding | Rule (`FACE_RULES`) |
| --- | --- |
| `FROZEN` | no feature moved a screen pixel on the face for 1.5 s in a close-up (the face 30 % of the frame's height or more), 5 s for a smaller readable face; measured on the face, so a push-in does not count as movement |
| `BLINK` | under 0.1 or over 0.6 blinks a second over 6 s on screen; none for 8 s; eyes shut longer than a blink |
| `EMOTION` | 0.6 s after a beat or a line, the built face is nearer another emotion of the catalogue than the declared one |
| `GAZE` | the eyes' line is more than 8 degrees off the declared target, 0.6 s after the beat (a rounding fault kept every new look from being judged in rounds 01-02) |
| `SMALL` | the face changes while an eye is under 14 px wide at 1080p |
| `HIDDEN` | the face changes while it is turned from the camera |
| `POP` | at a beat, the brows, the lids or the mouth make more than 45 % of their change between two frames |
| `STILL` | in a close-up (the face a quarter of the frame's height or more), for 1.5 s after a change arrives the head turns under 2 degrees and the face grows under 10 % in the frame (the reference's hold: 19 %): only the features move |
| `OCCLUDED` | an eye, a brow or the mouth is behind something (a hand, a prop, hair, another figure: any mesh of the cast between it and the lens) for 0.5 s or more; the finding names what covers it |
| `CONTRAST` | on the drawn frame (needs `sample`), with an eye 30 px wide or more, against the lit cheek: a brow outside 0.10-0.30 (the reference 0.17-0.19) unless its hue is 25 degrees off the skin's (0.78 on the reference's fair face); a lip line over 0.25 (0.02); whites under 1.3 x the cheek (the reference: 1.8) and under half the way from the cheek to the frame's white (the reference: 0.67-0.72; the second test is for a cheek too bright to leave room for 1.3 x); a face whose lit cheek is under 96 of 255 is in shade and is not judged, and over a cheek brighter than 165 the whites are not judged (nothing can stand 1.3 x over it): the check prints an `EXPOSURE` note with the cheek's number, to be held against the reference's 112-120. It is the look's exposure, not the face; and, with an eye 60 px wide or more, an iris with no colour: saturation under 0.45, strongest channel under 55, or luma outside 0.10-0.60 of the cheek (the reference: 1.0, 78-153, 0.18-0.51) |
| `BLOCKED` | when a beat with an emotion arrives (0.6 s after it), an eye, a brow or the mouth of the face that acts it is behind anything (another figure's head, a prop): however short the cover, the beat is lost. The user, 2026-12-04: "this person's head is blocking the other person's facial expression test" |
| `TURN` | a head with any of it in the frame turns faster than 360 degrees a second for two frames running (a person's quick look round: 150-300), wherever it is in the frame and however soft. The user, 2026-12-04: "this person's head is still in the view and is turning crazy" |
| `CUT` | at every cut (needs `shotAt`): eyes under half open on a shot's first 2 frames or its last 2 (a blink on the cut); a brow, lid or mouth-corner channel that makes more than 20 % of its change in a shot's first 4 frames (a twitch on the cut) or in the last 4 before the cut (not held before the camera leaves) |

- **Its limits are the reference's.** `outputs/skill-tests/facial-acting/round-03/reference-check.mjs` runs the
  contrast rules on the reference's own frames (its three faces pass; round 02's black brows and iris, round 01's
  pale lip and grey whites fail), and STILL's 10 % against the reference's 19 %.
- **It has been seen to fail.** The skill test holds every face still with `--query=faces=held`; the check then lists
  FROZEN, BLINK, EMOTION, GAZE and STILL for both actors and exits 1. Each rule has a stand-in film in the unit tests
  that it must report (a change between two frames, a fist before a mouth, a head with no drift, the pixels of round
  01), and `round-02/mutate.mjs` shows each test fail with the rule switched off.
- **The design of a face** is checked without a browser: `auditFaceDesign(look, { size, hairline })` (section 2), in
  the cast's unit test, and that it is closed on one head: `auditFaceClosed` (section 2b).
- **A film with no `faceScript`** (the painted faces of the older films) is still read, from `window.pilot.debug.cast`:
  `HELD` (one expression for a whole shot of 3 s or more: the brows and the corners of the mouth never change; blinks
  and a talking mouth do not count), `FROZEN` and `BLINK` (`auditPaintedFaces`). It then exits 2 and never says
  `clean`: nothing was declared for those faces to be held to.

Then look:

- the **face sheet** of every new face (section 2), from `three`, `low` and `graze` as well as the front;
- **stills at the film's full frame rate** through each change
  (`node film/scripts/heavy.mjs node film/scripts/probe-film.mjs <page> "export" <times> <dir>`), beside the reference's
  frames at their own full rate. The numbers to compare: the frame each part starts on (mouth, brows, lids, head) and
  the share of the change each frame carries; the eye's height before and after; how far the brows and the head
  travel; the luma of brow, lip and white against the skin; the face's share of the frame at the shot's start and end;
- the **first frame of every shot** through the cinematic renderer (a cut is where two stagings can mix);
- `check-film-outfits.mjs` (the pieces are layers) and the other film checks.

## 9. The test

`skilltest-facial-acting.html` (`src/cinema/skillTests/facialActingFilm.js`, `facialActingStory.js`, the cast in
`facialActingCast.js`; cuts at 3.2, 7.2, 9.5, 10.55, 14.5, 16.3, 17.1, 19.5, 33.5, 37.5, 41.5, 45.5, 49.5 and 53.5 s), 57.5 s, built into `film/guides/tests/FACIAL_ACTING/skilltest-facial-acting-theater/`: the
same two-shot before (painted faces, 0-3.2 s) and after; act I (3.2-7.2 s) on the ground, groggy, notices, alarm
(reference shot 1); act II (7.2-9.5 s) the scowl with a Dutch tilt (shot 11); act III (9.5-19.5 s) a line, a
listener's surprise, doubt and smile (shots 20-21); act IV (19.5-33.5 s) the catalogue in motion. Round 04 added a
court of eight in a hall lit by two braziers (`natural`, `time: 'interior'`, the braziers as its sources): act V
(33.5-37.5 s) the eight on today's one layout, a dolly along the line, the names under the faces (the "before": one
face in eight colours); act VI (37.5-41.5 s) the same people with faces of their own from `faceFor`; act VII
(41.5-57.5 s) the hardest pairs side by side at one size, each acting one line that fits its faces (`COURT_PAIRS`: the
emperor and the chancellor at his shoulder, contempt / doubt; the queen and the consort, composure / a thin smile; the
veteran and the recruit, a grim squint / open fear; the regent and the lord, weary / resolve). The cast is
`buildCourt()` with `COURT_FACES` and `BEFORE_FACES` in `facialActingCast.js`; each figure wears both faces and
`userData.faceMode` picks one. Each act is its own director. Unit tests: `tests/cineFaceAct.test.js` (the court
passes `auditCastVariety`, the "before" faces fail it).
