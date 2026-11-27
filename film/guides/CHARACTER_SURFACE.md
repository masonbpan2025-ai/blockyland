# Character surface ("smooth skin")

What a film figure's surfaces are made of: the pixels its skin, cloth, hair, leather and metal are painted in, the
material each is, how armour, helmets, hoods, crowns and cuffs stand off the body as pieces with edges that catch light,
trims that glow, the floor under the darkest tones, and how a costume's colours are chosen against the set. For a cast
figure, for a figure of the cast kit that a series already has, and for every soldier of an army.

Building, gripping and moving a figure stay in `CHARACTER.md` (its "Clothing and armour with detail" and "Layers that do
not flicker" are the starting point of this guide and still hold); the light is `CINEMATIC_LOOK.md`; faces are
`FACIAL_ACTING.md`. The tools are `src/cinema/cineFigureSurface.js` (paint, pieces, materials, the audit, the probe) and
`src/cinema/cineFigureSurfaceMetrics.js` (the picture's measures); the check is `film/scripts/check-film-surface.mjs`.

Where `CHARACTER.md` "Clothing and armour with detail" and this guide differ, this guide is the newer: its rule that
nothing is one flat colour, that layers are parts of their own and that men of one side vary a little all stand, but
the paint it names for cloth (`pixels`, `worn`) is a block texture: on a figure use `mosaic` (section 2).

**State: closed 2026-11-26 after one review and one fix round (round 02, the last builder round); the user's notes come
next** (`SKILL_ROADMAP.md`). Read "Known limits" first.

It was written against *The Ultimate Pillager Invasion* trailer (`outputs/references/pillager-invasion/`, shots 1, 7,
10, 11, 16, 17, 20, 21), after the user put it beside *The Age of Broken Blocks*: "smooth skin". The reference has
"clean flat pixel colours, a smooth light-to-shadow gradient over a face, armour as real 3D pieces with thickness,
glowing trims"; ours had "noisy block textures on heads and bodies, flat-lit faces, layers that read as paint". The
reference is the standard for craft, never for content: no costume of it is copied.

## Known limits (2026-11-26: read before using the skill)

The skill had one review against the reference (round 01: not yet, 8 majors) and one fix round, which no critic reviewed
again (the user's rule of one review: the user's own look at the Theater bundle decides). The list below is the fix
round's own, kept as written. `check-film-surface` is not clean on the skill's own test film: 2 `steel-warm` problems
in the golden-hour armour close-up (item 1).

Ranked by what a viewer sees first. The numbers are the test film's on the final code
(`outputs/skill-tests/character-surface/round-02/DELIVERY.md` has each reading and its still).

1. **Steel under a warm key is still warm on its lit planes.** Under `goldenHour` the lit fifth of a close-up's steel
   reads blue over red 0.92-1.02 (round 01: 0.81-0.91; the reference 1.13 or more), and the check faults it at both
   moments of the test's golden close-up. Under `neutral` it reads 1.22-1.24, inside the reference's 1.15-1.28. No material setting
   holds both looks ("Steel under a warm key", section 4). Under `overcastBattle` a helmet's side reads maroon. Until
   the look lights metal with a paler key: film armour under `neutral` or a cool look, or accept the cast at golden hour.
2. **Armour is boxes painted in rows, not reliefs.** The reference's plates are designed shapes (a stair-step strap in
   three greys, a pad with a light row over a dark band); ours are 28 bevelled boxes whose rows are drawn by a seed.
   A plate's own planes stand about 1.3 apart (the reference 1.6-2.8): that is the look's modelling on small boxes.
3. **A cast-kit figure after the one call is clean, and still the kit's.** Its face keeps the kit's features on a grid
   twice as fine as the figure's pixel, and its box nose; its pieces keep their size (the check prints Haldor's
   pauldrons, 35% of the arm to each side, and his circlet, 5% proud, as notes and does not count them); lines thinner
   than a fifth of a pixel are gone; the hand inside the arm's end and the foot over the leg's end are as they were.
   What the series needs in the end is its kit's pieces rebuilt on `plate()`.
4. **One face template for everyone**: no age, no second nose, no beard as paint. Its steps are a fifth and more
   (the critic asked for 12-20%): at less, the check read a designed face under its own limit. The face is 0.90 of
   the skin's colour on average. Dark and pale skins have the same steps as paint and were not looked at under each look.
5. **Under `goldenHour` lit skin is one saturated orange** (the look's limit 7): the skin's steps are there, its hues
   are not.
6. **Kit-of-pieces gaps**: one hair shape (`hairShell`), no beard piece, no ready-made hat (two `plate()` calls, by
   section 3's numbers), armour pieces in steel only (gold or bronze by `plate`), no cape (the cast kit's hinged
   plank, repainted), a hood's gold edge is a smooth tube.
7. **A glow is a bright flat square**: two colours proven (azure, amber); no halo and no light on what is near, which
   the reference has at dusk and at night.
8. **An army**: its soldiers' pixels are not measured (the templates' build is); a crowd gets no rim or exposure from
   the look; three templates are three men, not fourteen.
9. **The check** cannot see a plate's pattern, an edge's halo, noise painted on the figure's own grid, a painted gem
   that was meant to glow, or whether a figure stands off its set. A skin's `step` reading moves by 0.03-0.05 from one
   moment of a shot to the next (the test's faces: 0.16-0.25 on a limit of 0.17), so `flat` is counted only when both
   moments of a shot read it; the reference reads 0.26-0.49, and our skin is still under that.
10. **Not tried**: `backlitFire`, `blueNight` and `pinkDusk` (the floor, the trims), a figure lying down (the form
    painted into a plate is then wrong), snow or sand behind skin, a figure seen from behind in a shot.
11. **Theater**: the test's bundle drew its second frame in 20 ms and in 37 ms in two checks on a loaded machine, where
    round 01's took 16 (every painted material now has a second small picture for its floor, and the test holds six
    more figures). Not measured on a quiet machine.

## 1. What the reference's surfaces measure

Full-size frames, rectangles and readings: `outputs/skill-tests/character-surface/round-01/REFERENCE.md` (the builder's)
and `round-01/critic/reference-notes.md` (the critic's, taken before the test was opened). The check judges the same
rectangles (`film/guides/tests/CHARACTER_SURFACE/reference-rects.json`) with the limits it holds a film to, and they
pass: `node film/scripts/check-film-surface.mjs --reference`.

| What | The reference | Ours before the skill |
| --- | --- | --- |
| Flat pixels across a head | **8** (a tile 58-62 px on a head of 470-500 px in a close-up); by the check's reading 4.1-7.7 | 16-64: `worn` paints 16 x 16 on every face, so an arm 0.23 wide has pixels of 1/70 block |
| A surface that is in no flat pixel ("speckle") | skin 2-12%, steel 5-19% | skin 17-24%, armour 29-39% |
| Neighbouring skin pixels, **every neighbour counted** | median 0.16 (shot 11), 0.08-0.25 by row; about four in ten neighbours the same tone; feature pixels 0.45-0.72 (a salmon cheek (217,98,77) beside a nose block (128,51,38)) | 0.023: one tone |
| Neighbouring flat pixels that differ (the check's `step`) | skin 0.26, 0.35, 0.37, 0.49; cloth 0.31, 0.40; steel 0.33-0.36 | skin 0.06-0.10 |
| Steps of 8% or more a line across a head's width crosses (`stepsToHead`) | skin 5.3, 6.3, 6.4, 8.1 | a one-tone face with two marks: under 2 |
| A piece off its body part (share of the part's width) | helmet 5-9% a side, plates on it to 14-15%, a pauldron 19% a side seen from the front, a cuff 10% | the kit's are in range (hood 8%, pauldron 22-35%, bracers 6.5%) but square and painted with rivets |
| A piece's edge | a bright line 2-4 px wide in a close-up (0.002-0.0044 block), 1.2-3.2 times its plane, nothing outside it | none |
| Steel | navy with a few light pixels: lit (145,158,171) L 156 at most, mid (69,77,89), dark (24,39,53); blue over red 1.15-1.28 lit, 2-3 in the dark pixels, in every light | `#d0cdca`, `#dcb8a4`: 0.64-0.99, its middle tone 0.59-0.66 |
| A highlight on metal | the brightest 1% is 2.3-3.2 times the plane, on 2-8% of it; the middle tone 0.25-0.36 | 1.25-1.48 times: the plane is the highlight (a card) |
| A trim that glows | 0.69-0.83 bright, saturation 0.72-0.98 in focus, 1.65-4 times its surface; by day no halo, at dusk and night a quarter to one gem-width | a crown gem 0.64, saturation 0.29, 1.12 times |
| The darkest tones | L 13-40 of 255 **with a hue** (saturation 0.4-0.9): brow (40,20,18), shaded skin (107,51,37), navy steel; the darkest 5% of a surface 0.046-0.13 | hair 0.027, a robe 0.015, legs 0.004 |
| A line of soldiers | six figures, six designs (shot 7); a night rank in one armour, two colourways, each man his own height and gem (shot 10) | fourteen copies of one man |

Three things carry "smooth skin":

1. **One pixel size, no noise.** Every surface of a figure is a mosaic of flat pixels 1/16 block wide (8 across a 0.5
   head, 4 across a limb). Detail is the *choice* of each pixel's tone, placed by hand where a viewer looks (a face),
   never a random speckle and never a finer grid on one part than on another.
2. **Light does the gradient.** The paint has no shading finer than a pixel; the smooth fall from light to shade over a
   face comes from the look (`CINEMATIC_LOOK.md`) laid over those flat pixels.
3. **Things have thickness and edges.** A helmet is boxes that stand 6-12% of the head off the skull with plates on
   them; what makes it read as an object is an edge that catches light, not the size of the gap.

## 2. Paint: `mosaic`, `faceTones`, `tone`, the figure's pixel

```js
import { mosaic, tone, cellsFor } from './cineFigureSurface.js';
person({ ..., front: mosaic('#2f6f72', 8, 12, { kind: 'cloth', seed: 3, pattern: 'plaid', accent: '#24525e', over: g => collar(g) }),
              sleeve: mosaic(skin, 4, 12, { kind: 'skin', pattern: 'limb' }) });
```

- `SURFACE_PIXEL` is 1/16 block. `cellsFor(metres)` gives the grid of a face: a chest 0.5 x 0.75 is 8 x 12, a limb
  0.23 x 0.75 is 4 x 12, a head 0.5 x 0.625 is 8 x 10. Paint every face on that grid, the face included.
- **A skirt** (the cast kit's `skirt: [colour, length, paint]`, a box 0.56 wide and 0.38 deep): `mosaic(colour, 9,
  cellsFor(length), ...)` (a length of 0.45 is 7 rows, 0.52 is 8, 0.72 is 12). The kit hands one painter to all four
  sides, so the two narrow sides come out 9 across where they are 6 pixels wide; `surfaceFigure` reads them back onto
  their own 6.
- `mosaic(colour, cols, rows, { kind, seed, mirror, form, k, pattern, accent, over })` paints flat pixels in the tones of
  the kind's ramp.
  - **Cloth, hair and leather in patches**: two or three neighbouring pixels share a tone and the next is a whole step
    away (between a third and four fifths of neighbours differ).
  - **Pale cloth (painted brighter than 0.5) takes no lowest tone** and no pixel against its patch: its largest step
    is 20% (the reference's cloth: 15-25% inside a colour). A patch 36-44% under linen read as a stain.
  - **Cloth can be designed**, as the reference's is: `pattern: 'plaid'` (a line every third pixel, darker where two
    cross), `'stripe'` (columns), `'band'` (rows), `'check'` (two-pixel squares), `'hem'` (the last row a step down,
    the one above it a step up). `accent: '#rrggbb'` draws a plaid's threads or a hem in a second colour.
  - **Metal in rows** on any face wider than 3 pixels: each row one of the two middle tones and never the tone of the
    row above, one row in five the light tone, its end stepping into the next row (mirrored, a chevron), one pixel in
    eight an accent. Every pixel unlike its neighbour, on a face 8 wide, was a chessboard. A strip 3 pixels wide or
    less is still a checker. A metal face keeps the mean brightness it was asked for, whatever rows it drew.
  - **A bare limb**: `pattern: 'limb'` (one edge column a step down, a lit patch on the upper third, a crease at the
    middle, a darker wrist).
  - `mirror: true` for anything symmetric. `form` (0.1) makes the top row a tenth lighter than the bottom one.
    `over(g)` draws marks on top (a belt, a collar, a seam): a mark is at least one pixel wide.
- **A face's skin is placed by hand: `faceTones(skin, 8, 10)`** (or 8 x 8 on a square head). Five tones: `deep` 0.58
  (the nose's underside, the jaw's corners), `shade` 0.77 (hairline, temples, sockets, the mouth's corners, the jaw),
  `base`, `light` 1.26 (a band over the brows, the bridge of the nose, the chin), `cheek` 1.26 and warmer (red +6%,
  blue -16%: the two pixels under each eye). Neighbours that differ are 17-25% apart (22% at the median), a cheek beside
  the nose's shade 52%; 46-48% of neighbours are one tone; the median over every neighbour is 0.17 (the reference: 0.16,
  0.08-0.25 by row, feature pixels 0.45-0.72). The face as a whole is 0.90 of the skin's colour. The same steps hold on
  a dark skin (`#754938`) and a pale one (`#cbb8ae`), as shares of the colour: in brightness a dark skin's steps are
  smaller. You do not call it: `surfaceFigure` lays it on the face (section 4). The rows follow the acting face's
  layout (the eye line at 0.45 of a tall face). **Why steps of a fifth and more**: painted 13-16% apart a face read
  0.12-0.14 between flat pixels on screen, and painted 14-21%, 0.15-0.24 from one moment to the next, either side of
  the check's 0.17; the reference reads 0.26-0.49.
- The ramps (`KINDS`), as multiples of the colour as seen: skin 0.62 / 0.80 / 1 / 1.20 (limbs and the head's sides);
  cloth 0.78 / 0.89 / 1 / 1.11; hair 0.74 / 0.87 / 1 / 1.18; leather 0.74 / 0.87 / 1 / 1.15; steel 0.62 / 0.80 / 1 /
  1.22; gold 0.64 / 0.82 / 1 / 1.2.
- `tone(colour, k, kind)`: **shade keeps a colour.** Darker skin, leather and gold go redder; darker steel and cloth
  keep their blue. A tone made by multiplying r, g and b alike goes grey-brown.
- **The paint floor** (`PAINT_FLOOR`, 0.1): no pixel of a figure is painted darker; a darker one is lifted and
  cooled. "Black" hair is `#2a1b15`-`#3a2218`, a black cloak `#1a1e2a`. The reference's blacks are navy and plum.
- Never on a figure: `worn()`, `plates()` with rivets, `pixels(c, 16, 16, ...)`, `painter.noise()`, a face painted at
  16 x 20. They are block textures; on a body they read as dirt ("noisy block textures on heads and bodies").

## 3. Pieces with thickness: `plate` and the kit

```js
helmet(fig, { nose: false, glow: GLOW });  pauldrons(fig);  breastplate(fig);  cuffs(fig, { glow: GLOW });  belt(fig);
hairShell(fig, '#3a2218', { len: .56 });   hood(fig, '#5c3a6a', { edge: GOLD.base });   circlet(fig);
plate(parent, [w, h, d], [x, y, z], { kind: 'steel', colour: STEEL.mid, name: 'greave' });   // anything else
```

- `plate()` is the one way to add a piece: a box with its twelve edges cut (`bevelBox`), each face a clean mosaic,
  **its top a step lighter (1.15 for steel), its sides a step darker (0.82), its underside two (0.5)**, and the cut
  edges 1.2 times the plate's colour (`EDGE_TONE`). **The cut is 7 mm or 15% of the piece's smallest side,
  whichever is less** (`BEVEL_MAX`, `BEVEL_SHARE`): the reference's edge is a line 2-4 px wide in a close-up. At 1.5 cm
  a horn 3 cm thick was a pill, a crown's edge a band 12-15 px wide, and at 1.32 times its colour the edge bloomed
  into a lilac halo 10-15 px beyond the helmet. The cut edges face between two planes, so one of them takes the
  key when neither plane does: the line of light that makes a plate an object. A piece is marked (`userData.surface`)
  so the audit can measure it.
- **How far a piece stands off**, as a share of its body part's width: 6-12.5%; a plate on a plate up to 15%; a
  pauldron 15-20% a side. Under 6% it reads as paint; over 26% to the side or the front the figure is a toy (what
  stands *above* a head is a hat, a crest or a crown and is not counted). `helmet()`: shell 7%, brow plate 12%.
  `cuffs()`: 10%, band 16.5%. `breastplate()`: shell 6.4%, plate and boss on it. `hood()`: 8%. `hairShell()`: 5%
  (hair is the one layer allowed under 6%).
- **Steel is three steels, most of it dark**: `STEEL.base` `#343c50` (painted 0.23), `STEEL.mid` `#48526a` (0.32) and
  `STEEL.plate` `#5e6a84` (0.41), with `STEEL.dark` `#232a3c` for a gem's setting; all painted blue over red 1.40-1.54
  ("Steel under a warm key", section 4, says why).
  The reference is navy with a few light pixels (lit L 100-156 of 255 on a body of 37-76). **On a whole armour only
  four pieces are the light steel: the helmet's brow, the breast's boss, the two pauldron rims.** Shells and lames are
  the base, plates on them the middle. Round 01 painted eleven pieces of 28 in `#788096` and the armour read as
  periwinkle tiles at L 182. Other colourways go in as `{ base, mid, plateC }` (the test's rank has a teal one,
  `#2c444e` / `#3d5c68` / `#587c88`).
- **A helmet covers the head**: its back and sides come down 0.72 of the head (`skirt`), so nothing of the skull shows
  under it from behind; no horns by default (`horns: true` adds two light points over the brow: with them and a short
  skirt the helmet read as a crown). Its front ends 0.1 block down the face (`brow`); the acting face's brows start at
  0.14. `nose: true` adds a nose guard: use it for soldiers of a rank, not for a face that acts in close-up.
- **A pauldron's trim crosses its front**: a glowing band on the dark lame, as wide as the lame less 3 cm, and round
  its outer side (the reference's band is 140 x 80 px on the pad's front in shot 11).
- **A hat** is two `plate()` calls on `fig.head` (head 0.5 wide and deep, `hh` tall): a crown
  `plate(fig.head, [.57, .2, .57], [0, hh + .09, 0], { kind: 'cloth', colour, bevel: .012, name: 'cap' })` (7% of the
  head to each side, sunk 1 cm into the head's top so no two faces share a plane) and a band
  `plate(fig.head, [.59, .06, .59], [0, hh + .03, 0], { kind: 'cloth', colour: band, name: 'cap band' })` (9%). A brim
  is a third, 2-3 cm thick. Only `hairShell` (one length of straight hair), `hood` and `circlet` are ready-made.
- **Armour in gold, bronze or leather** is made with `plate(..., { kind: 'gold' | 'leather', colour })`: `helmet`,
  `pauldrons` and `breastplate` are steel by kind, and gold colours handed to them are painted with steel's ramp and
  faulted by the check as beige steel.
- **No two faces of one garment in one plane.** Two boxes of a hood whose fronts are both at z = -0.27 take turns in
  the depth buffer exactly as a layer flush with the body does. Every piece of the kit is 4-8 mm inside or outside its
  neighbour; `tests/cineFigureSurface.test.js` holds the kit to `layerConflicts()` (the outfits check's own rule), and
  `check-film-outfits.mjs --all` must say `clean` on the film.
- `cuffs()` cover the 2 cm in which the rig's hand (0.22 wide) sits inside the arm's end (0.23): a sleeve and a hand
  of different colours flicker there. Any figure with bare forearms or sleeves of another colour than its hands wears
  cuffs, bracers or gloves.

## 4. The one call: `surfaceFigure(fig, { skin })`

**Once, last, after the figure is dressed.** It is the only line a film adds for a figure, whether the figure was
painted with `mosaic` and dressed with the pieces above or is a cast-kit figure a series already has:

```js
const fig = haldor();                    // src/cinema/brokenCastEp2.js, as the series builds him
surfaceFigure(fig, { skin: '#be8e6e' }); // SKIN.light: so bare faces are known as skin
```

What it does:

- **Paint.** Every painted face that is finer than the figure's pixel, or one tone with noise, is read back onto the
  figure's grid (`regridPixels`) and given the tones of its kind (`retoneGrid`). **Each cell takes its most common
  colour** (colours within 48 levels are one colour): never three separate medians, which made a pauldron's blue trim
  pink (181,138,141). **A contrasty line thinner than a pixel is kept one pixel wide**: a colour that fills 22-50% of a
  cell as a line through it and stands 0.34 or more from the cell's own colour (in brightness, or four times its
  distance in hue) stays, in the one cell it covers most: a robe's gold edge 3 cm wide, a cap's band, the shadow line
  between two plates. Spots (rivets, specks of wear) are dropped. A face that is already a clean mosaic is left alone.
- **The face.**
  - An acting face (`replacePaintedFace` of `cineFaceAct.js`): its skin plane is found on the head (`skinPlaneOf`; a
    film need not set `fig.userData.skinPlane`) and painted with `faceTones`, once; hair rows and a beard on it stay.
  - **The cast kit's painted face** (`fig.face.plane`: skin as noise on 16 x 20, with eyes, brows and mouth on the same
    plane, redrawn at every change of expression): after every redraw its skin pixels (within 16% of the skin's
    brightness, and its hue) are put on the head's 8 x 10 designed tones; eyes, brows, lips, beard, wrinkles and scars
    are left exactly as painted, at the kit's own half-pixel. On Haldor: 71 colours on the face before, 14 after.
- **Materials.** Each material gets its kind's roughness and metalness (`KINDS`): skin 0.92 / 0, cloth 0.95 / 0, hair
  0.82 / 0, leather 0.78 / 0, **steel 0.5 / 0.35**, gold 0.45 / 0.45. Polished kit metal (0.25-0.35 rough,
  0.7-0.92 metal) is softened; warm metal (red over 1.15 of blue) is gold, the rest steel.
- **The kit's plain metal boxes get cut edges** (`kitEdges: true`): a kit pauldron, cap or buckle becomes a bevelled
  box of the same size and paint, marked as a piece, and takes the sky as `plate()` does.
- **The floor**: every material is lit from within, faintly, **in its own colour** (`floorMaterials`, `FLOOR` 0.12 as
  a colour): a painted material by an emissive picture made from its own (every pixel its own hue at the floor's
  brightness, a pale pixel a little over it, cooled a twentieth), a plain colour by that colour. On screen the darkest
  5% of dark hair then reads 0.058-0.072 and of dark cloth 0.052 and more (the reference 0.046-0.13; at a floor of 0.085
  a knight's cloth read 0.037), and hair in shade is (37,21,18): brown, the reference's brow (40,20,18). The face's
  skin plane and the kit's face have it too. Round 01's floor was one cool grey: brown hair became a navy slab
  (30,30,41), shaded skin grey (saturation 0.17 against 0.42 without it), a grey hood navy.
- Plain-coloured faces painted darker than 0.1 are lifted to it.
- Options: `floor: false` (an army's template), `steel: STEEL.plate` (repaint the kit's neutral metal blue-grey: without
  it a neutral `#a4a8ae` stays and the check says `steel-warm`), `kitEdges: false`, `regrid: false`.
- Returns `{ faces, materials, face: 'acting' | 'kit' | null }`.

**What it cannot do on a cast-kit figure**: the kit's pieces keep their size and shape (Haldor's pauldrons are 35% of
the arm to each side, his circlet 5% proud: the check prints both as notes on the kit's own pieces and does not count
them, since the call cannot resize them); nothing becomes a relief; a face's features stay on the kit's half-pixel;
lines thinner than 22% of a pixel are gone. A figure whose costume carries its
drawing in such lines is better rebuilt with `mosaic` and the pieces.

`skyOn(mesh, 0.6)` (done by `plate()` for steel and gold): the look rig gives the scene its sky as an environment at
0.15; a plate with `skyOn` reflects it at 0.6, so its up-facing planes take the zenith's blue while its sides take the
horizon.

**Steel under a warm key** (round 02's trial; `outputs/skill-tests/character-surface/round-02/checks/a-steel-*.txt`
and `surface.txt`). A lit plate's blue over red on screen is a share of its paint's, and the share is the look's:

| Steel's material and paint (blue over red) | `goldenHour`, lit fifth | `neutral`, lit fifth |
| --- | --- | --- |
| round 01: metal 0.35, rough 0.5, `#788096` (1.25) | 0.81-0.91 | 1.15-1.28 |
| **now: metal 0.35, rough 0.5, paint 1.40-1.54** | **0.92-1.02** (two runs: 0.97, 1.02 and 0.92, 1.02); 1.11-1.17 in a medium shot | **1.22-1.25** |
| metal 0.6, rough 0.42, paint 1.40-1.47 | 0.92-1.03 | 1.24-1.28 |
| metal 0.6, rough 0.42, paint nearer neutral (1.18-1.29) | 0.81-0.91 | 1.12-1.15 |
| metal 0.35, rough 0.5, paint 1.62-1.70 | 0.98-1.08 | 1.30-1.34: blue armour, not steel (beside the reference's slate) |
| the reference | 1.13 and more | 1.15-1.28 |

More metal does not help: under `goldenHour` the sky a plate reflects is warm too. Bluer paint lifts both columns
together (the gap between the two looks is a factor of 1.2-1.3 whatever the paint) and buys 0.01-0.06 under gold for
armour that is plainly blue by day. The paint is set where `neutral` matches the reference, and the warm key still
wins on the planes that face it. This is the look's to solve (a paler key on
metal): no shader was written here.

### After it: the figure is made compact (Theater Mode)

A surfaced figure is 100-300 draw calls a frame, one for each face of each box, each with a material of its own: a
rank of thirteen played at 12 frames a second in the Theater. **After `surfaceFigure` (and after the figure is armed,
and `floorMaterials` if the film calls it itself), the film compacts its cast, once**:

```js
import { compactCast, compactPilot } from './cineCompact.js';
const compacted = compactCast(cast, { rig });          // before the first frame; before cineGI.applyGI
```

The figure's body, limbs, armour, hair and what it holds are then one skinned mesh with one atlas of the same pixels
and one material for each kind of surface (`KINDS`: a figure has six to ten), 12-55 draws. The order matters:
**surface first, compact last.** The atlas is made from the materials as they are at the call, so paint, floors
(`surfaceFigure`'s, `floorMaterials`), softened metals and cut edges must all be there already; a face repainted or a
material changed afterwards takes that piece back out of the compact mesh (it is drawn by its own mesh again, and the
console says which). `skyOn` and the layers' depth steps are carried. The checks of this guide
(`check-film-surface.mjs`, `auditFigure`) read the figure's own pieces, which stay in the scene, and their pages are
not Theater pages: they measure what they always measured. `film/guides/THEATER_MODE.md`, "Keeping the frame rate",
has what it does, the budget and how to measure.

## 5. Trims that glow

`glowTrim(parent, size, at, colour = GLOW, { strength: 1.3 })`: an unlit box brighter than white, which the renderer's
bloom spreads. Rules, from the reference's gems (0.69-0.83 bright, saturation 0.72-0.98):

- **A saturated colour with one channel at zero and a second no more than two thirds of the brightest** (`GLOW`
  `#0096f0`, an azure; an amber `#ff9a1a`). The azure reads 0.60-0.67 bright at saturation 0.60-0.79, the amber
  0.74-0.76 at 0.74-0.82. **Only these two are proven on the picture**: a green `#00e070` and a cyan `#00c8e6` read
  saturation 0.36-0.38 in the critic's trial and fail the check; a cyan with a fifth of red in it (`#39d1cb`) looked
  pale. Strength 1.3-1.5; at 4 a trim is a white square.
- **On dark steel, never on a light plate.** The reference's trims are 1.85-4 times their surface because the surface
  is navy. `helmet()` and `breastplate()` put theirs in a dark setting (`STEEL.dark`), `pauldrons()` on the dark lame,
  `cuffs()` on the dark cuff, `circlet()` in dark bronze.
- Small and few: a gem 5-7 cm, a strip 1.5-3.5 cm wide; one to four on a figure. Set it 1-2 mm into the plate it is
  on. A lit, painted "gem" (`part(...)` in a bright colour) does not glow: it is as dark as its plate in shade.
- **By day the reference's gems have no halo either. At dusk and at night they tint what is round them for a quarter
  to one gem-width and light the hand beside them: this skill has neither a halo nor a light.** A night scene that
  leans on a gem needs a point light of the trim's colour beside it (not built).

## 6. A palette against the set

- Write the set's ground colour and the look's sky down first, then choose the costume **off** them: blue-grey steel
  and teal or plum cloth on warm rock; warm leather and gold on snow or blue dusk. The reference: `#616271` steel on a
  `#ae6e61` field, `#483d47` plum on a `#968eaa` sky, a `#2b5965` helmet on `#abbfd3` mountains.
- **Skin cannot be chosen, so what is behind a head is.** Lit skin is the colour of warm rock, sandstone and
  terracotta: in round 01 a face stood 8% in brightness off the ridge behind it (one hue), and four faces merged with
  it in the look check. Behind heads the set is dark foliage, shade, sky or dark stone, as in the reference's
  close-ups. The test now has a hedge of leaves 7 blocks behind its figures.
- **Dark legs need a pale ground**: a rank's navy legs at L 25 on overcast grass at L 27 were gone. The test's figures
  stand on gravel. In a film: a road, sand, snow, stone, or lighter hose.
- Each figure has **two temperatures**: steel or cloth on the cool side, skin, leather or gold on the warm one.
- The check prints, for every figure, the share of it that stands off the ground just outside it. **It is printed
  only and never judged: the measure has no signal** (a figure painted in its ground's own colours read 68-86%).
  Whether a figure stands off its set is looked at on the frame.

## 7. An army

```js
const { army } = createSurfacedArmy(scene, createModelArmy, { n: 14, kind: 'foot', figures: [soldierA, soldierB, soldierC] });
// each maker: a figure built and dressed as above, then surfaceFigure(f, { skin, floor: false })
army.draw(slots);   // slot 0 is soldier A, 1 is B, 2 is C, 3 is A ...
```

- `createModelArmy` copies one figure. **`figures: [...]` makes one army per template and deals the slots handed to
  `draw()` in turn**, so a rank is not copies of one man: give the templates different skins (the reference's line-ups
  hold three families under one light: warm L 144-157, pale L 165-178, grey-olive L 120), two colourways of one armour,
  a nose guard or none, a crest or none, gems of two colours. `figure: f` still makes an army of one.
- A template is surfaced with `floor: false` (a material with a light of its own cannot be merged into the crowd's
  atlases, and every part would be its own draw call); `createSurfacedArmy` puts the floor on the crowd's merged
  materials and gives its metal the sky.
- It audits each template as it is made (the audit stands for all its copies) and the check's probe reports them with
  the crowd: the page needs no `pilot.surfaceTemplates()`. A crowd on screen that was not made by it, or a template
  that was not surfaced, is a problem `army`.
- A crowd gets no rim, no band and no exposure of its own from the look, and its soldiers' pixels are not measured.

## 8. Check

```powershell
node film/scripts/heavy.mjs node film/scripts/check-film-surface.mjs <page.html>      # must say clean
node film/scripts/check-film-surface.mjs --reference                                  # the reference's frames: clean
node film/scripts/heavy.mjs node film/scripts/check-film-outfits.mjs <page.html> --all
```

The page provides `pilot.surfaceProbe = createSurfaceProbe({ stage, cast, render, subjects: () => rig.current.actors })`.
For every shot, twice, every figure whose head is 40 px wide or more is measured kind by kind from depth masks (which
pixels are its skin, its cloth, its steel) and its meshes and paint are audited. A figure that is not the shot's subject
may be out of focus: its pixels are printed, and only its build is judged. **Every limit is the reference's reading,
written beside it** (`SURFACE_LIMITS`, `AUDIT_LIMITS`):

| Fault | From the picture | The reference | From the build |
| --- | --- | --- | --- |
| `noise` | over 9 flat pixels to a head, or over 25% of a surface in no flat pixel | 4.1-7.7; 2-19% | a painted face finer than 1/24 block (the kit's painted face included) |
| `flat` | flat pixels that differ under 17% apart; or a skin on which a line across a head crosses under 3.5 steps of 8% or more. Counted when **both** moments of a shot read it (the reading moves by 0.03-0.05 as a head turns) | 26-49%; 5.3-8.1 | |
| `black` | the darkest 5% of a cloth, hair or metal under 0.04 | 0.046-0.13 | a painted tone under 0.075 |
| `steel-warm` | all the steel under 1.1 blue over red, **or its lit fifth under 1.05** | 1.22-2.37; 1.13-2.03 | steel painted under 1.08 |
| `card` | a metal's middle tone over 0.45 with its brightest 1% under 1.6 times it | 0.25-0.36; 2.3-3.2 | metal left polished (metalness over 0.65 or roughness under 0.3) |
| `glow` | **every** trim in view: under 0.55 bright and under 1.6 times its surface, or saturation under 0.5 | 0.69-0.83; 1.65-4; 0.72-0.98 | |
| `paint`, `bulk`, `square` | | | a piece under 6% off its part; over 26% to the side or the front; armour with no cut edge. On a cast-kit figure after the one call, `paint` and `bulk` of its own metal pieces are printed as notes and not counted (the call cannot resize them) |
| `army` | | | a crowd not made by `createSurfacedArmy`, or a template that was not surfaced |

Not judged: meshes that are not drawn; anything under `fig.handL` or `fig.handR`, `fig.props.shield`, or marked
`userData.held` (a sword, a shield, a staff are props, not clothing); the share of a figure that stands off its ground
(printed). `surfaceCheck: false` on a shot leaves a "before" out of the count.
Unit tests: `node scripts/test.mjs --files src/cinema/cineFigureSurface.js`.

**What the check cannot see** (look at the frame): noise painted on the figure's own grid; a plate's pattern (a
chessboard passes); an edge line or a halo beyond it; a painted "gem" that was meant to glow; soldiers of an army in
the picture; whether a figure stands off its set.

Look at the frame as well: stills with the cinematic renderer on
(`probe-film.mjs <page> "export&samples=8" <times> <dir>`), side by side with the reference's at full size.

## 9. Mistakes made once

- **A cell's colour as three separate medians** is a colour that is nowhere on the picture: Haldor's blue pauldron
  trim came out pink and lilac, a belt green-grey. A cell is its most common colour.
- **One floor light for everything replaces the hue of everything dark**: navy hair on a brown fringe, grey skin in
  shade. The floor is each material's own colour.
- **"No pixel like its neighbour" on steel is a chessboard** on any face wider than three pixels, as it was on skin
  in round 01's first paint. Metal is rows; skin on a face is placed by hand; cloth is patches or a pattern.
- **A limit placed on the test's own reading flips**: skin's `stepMin` was 0.10, the test's faces read 0.079-0.110 from
  run to run, and changing the armour's colour moved a face's reading across it. Limits are the reference's readings,
  and a film has to clear them by a margin.
- **A measure that counts only what it has already told apart cannot see one tone**: `step` is taken between flat
  pixels that differ, so a face of one tone with a few marked pixels read 0.10-0.28. `stepsToHead` counts how many
  steps a line across the head crosses. (A "share of neighbours that differ" was tried first: two neighbours of one
  tone are one flat pixel to the measure, so it read 0.97-1.00 on everything.)
- **A hidden twin is not hidden.** The director shows every figure it poses: set `visible` after posing.
- **A measure of noise by the median run** failed the reference's own tilted face (shot 11): the check reads the
  length-weighted run.
- **A figure's mean colour against its ground's** has no signal, and neither has the share that stands off.
- **The probe measured from a camera that had moved.** The cinematic renderer leaves the camera at its last lens
  sample (20-30 px to one side in a close-up). The probe draws one more frame with a single sample before its masks.
  (`createLookProbe` still has this fault: 22 px in a close-up.)
- **A box 0.04 thick is one pixel**, not noise: the audit skips faces thinner than the figure's pixel. **A cut of a
  tenth of a thin plate is a cut**: the audit's `square` asks 6 mm or a tenth of the piece's smallest side.
- **A painter that rounds each pixel's place and size can leave a row of its canvas unpainted** (a black line) where
  the canvas is not a whole number of pixels: `mosaic` draws each pixel a pixel and a half too large and the next over it.
- **The picture cannot tell clean plates from noisy ones** (7-11 flat pixels to a head either way): what faults a block
  texture is the audit of the paint itself.
- **The face's own pieces are not clothing**: meshes named `face:...` and painted planes are left to the face skill by
  the paint and the audit; the floor is given to the skin plane only.
- From `CHARACTER.md` and the foundation skills, still true: a layer never lies flush with the one beneath it; a hood's
  brow strip is wider than the head (0.515, not 0.5); hair has thickness (2.5 cm) and its sides stand 1 mm in front of
  the face's skin plane.

## 10. Still short (round 02, the builder's own list, ranked by what a viewer sees first)

The same list as "Known limits" at the top, which is the one to read. What changed against round 01's list:

- Closed: skin flatter than the reference's on a face (a designed face; 0.02 to 0.14-0.17 between neighbours, every
  neighbour counted); faces merged with the set (a hedge behind heads: a face L 132 on L 57); pale cloth patched;
  `surfaceFigure` on a cast-kit figure not looked at (it is an act of the test film now); the floor one colour.
- Part closed: steel under gold (0.81-0.91 to 0.92-1.02); armour simpler than the reference's (rows, three steels,
  a helmet that covers the head; still boxes); an army of one soldier (three templates).
- Open as it was: a plate's planes; a glow without a halo; gold without reference numbers; the cape; night looks;
  dark skin on screen; the kit's hand and foot.
