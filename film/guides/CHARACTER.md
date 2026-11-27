# Characters

How to build a character for a Blockyland film, and how it should hold things and move, with how to check each. It
applies to **every** character on screen: the heroes, the extras, and every soldier of an army.

It began as the movement guide, written after *Room 309: The Iron Door*. There the user found the twins sliding to a
door like ice skaters (0:43), Luxixi walking one way while her body faced another (3:27), and a "run" that moved at
walking pace with the two running into each other (11:01). It grew after *The Age of Broken Blocks*, episode 1. There
the user found George's staff going through his own chest as he waved his arm ("objects are often held in weird ways
and go through character's body when swing", 5:16). Army camps were also made of plain boxes: a skin-coloured block
for a head, no face, no arms (6:07). ("You tend to build very simple characters for the soldiers in a big army and
that is not right.")

**The rules:**

1. Every character is a real figure: a rig that bends, a face that acts, and clothing and armour with detail. A
   soldier in the hundredth rank is a copy of such a figure, never a simpler one.
2. What a hand holds is gripped the way it would be, and stays out of the body whatever the arm does.
3. The path drives the body. Say where someone is and when, and let `cineGait.js` work out the facing, the gait, the
   steps and the rhythm.

The checks: `film/scripts/check-film-bodies.mjs` (bodies in one piece, nothing held through a body) and
`film/scripts/check-film-motion.mjs` (movement). The reference for movement is the same video as for fights, *NETHER VS
OVERWORLD - Alex & Steve Legends* (`outputs/references/fight-reference/`, strips of its walks and sprints in
`locomotion/`).

## 1. Building a character

### A rig, not a rigid body

- **Build every person with `makeFigure`** (`src/cinema/ironFigure.js`; a film's cast wraps it, like `person()` in
  `brokenCastGemini4.js`). Its limbs are skinned two-bone boxes, so the elbows, knees and waist bend. The head turns on
  the neck, the shoulders shrug, and the hands have grips. `poseFigure` drives all of it from pose keys
  (`film/guides/RIG_ANIMATION.md`). A body made of separate rigid boxes (a torso, a head, two sticks for legs) cannot
  bend a knee in a stride or an elbow in a blow, and reads as a toy.
- **Bend what a real body bends.** A walk folds the knee of the swinging leg; a run folds it hard and pumps bent arms.
  A blow cocks the elbow in the wind-up and straightens it in the strike, and an archer's string arm folds to the chin.
  Nothing stays locked straight for a whole shot.
- **Beasts and mounts too**: the game's horse (`cineHorse.js`), the cast's `beast()` with legs that swing in sequence
  and a head and tail that move (`film/guides/HORSE_RIDING.md`).

### A face that acts

- **Every human-like character has a painted face**: eyes with whites and pupils, brows, a mouth, and a nose where the
  design has one. The face is set every frame (`fig.face.set`), from the `EXPRESSIONS` table in `claudeFace.js`.
  The brows carry most of it: down and in for anger, up in the middle for fear or grief.
- **The face follows the scene and the line**: the mouth moves with the voice, the eyes dart before the head turns,
  a listener reacts. A face that stays neutral through a battle cry or a death is a mask.
- **Creatures** keep their kind's face but still act with it. An End-Walker's glowing eyes narrow and widen with its
  mood (`faceFn` reads `eyeOpen` and the gaze), and a beast has eyes that look.

### Clothing and armour with detail

- **Nothing is one flat colour.** Every face of every box is painted: woven or worn cloth (`pixels`, `worn`), with
  straps, belts with buckles, hems, trims and a realm's emblem. A body is not a coloured box.
- **Layers**: a tunic under a cuirass, a skirt of plates, bracers, pauldrons, a cowl or a helmet with a crest, cheek
  guards and a neck guard. Each is its own part, so the silhouette reads at a distance.
- **Each side looks like itself** (its colours, its helmet, its steel: `film/guides/FIGHT_SCENES.md` 7d), and men of
  one side vary a little (`i` picks the shade, the straps, a pauldron, a cowl), so a rank is not one man copied.
- **Weapons are forged, not sticks** (`FIGHT_SCENES.md` 7d): grip, guard, a bevelled blade. Only swords, axes and bows
  (`WAR_ANIMATION.md` "Three ways to fight"): no spears.

### Layers that do not flicker

The user, episode 2: "there is some general problem of people's clothing. Under layer is not properly covered and show
up and disappear just as the character moves the body slightly, causing flickering effect ... I saw this issue in the
game before too". When a layer's face lies in the plane of the face beneath it (pointing the same way, a millimetre or
two apart, or exactly flush), the two take turns in the depth buffer and the one beneath blinks through as the body
breathes, turns or the camera creeps. A hood the size of the head, a collar as wide as the chest, a bracer as thick as
the forearm, armour plates drawn on the torso's own faces: all flicker.

- **Every layer stands clear of the one beneath, at least 1 cm on every face it covers**, as Minecraft's second skin
  layer stands half a pixel outside the first (the game's player model: hat 3.5 cm, jacket 2.5 cm, sleeves 2 cm,
  trousers 2 and 2.25 cm so the two legs' layers do not meet in one plane either). Make a hood, a cowl or a helmet a
  shell 2-3 cm bigger than the head; a collar or a fur 2 cm wider and deeper than the chest; bracers and greaves 1-2 cm
  thicker than the limb.
- **Two layers of one thing never share a size**: two legs' trousers, two pauldrons that meet, a belt over a sash.
- **Paint what is flat** (a belt, a stripe, an emblem, a buckle) into the face's texture, not as a thin box on it.
- **The tool does it for you, and checks it** (`src/outfitLayers.js`). `layerConflicts` finds every pair of faces that
  lie flush: the same way, within 2 mm, overlapping, drawn at the same depth step, and not two plain faces of one colour
  (either may win those: the picture is the same). Two ways to settle them:
  - **Films: depth steps, nothing changes size.** `offsetOverBody(figure)` draws every piece that is not the skinned
    body a depth step over it, a step more for each bone deeper (a hand's shield over the chest, a hood over the
    collar), so pieces on different bones never tie in any pose. `layerOutfit(figure, { grow: false })` then orders the
    pieces flush on one bone: the one further out a step closer. Every pair ever found is kept as an edge and the steps
    are solved from all of them, so a ring of tilted panels (top over back, back over side, side over top) still gets
    three different steps instead of spiralling. The step is kept on the mesh and applied to its material only while
    that mesh draws (`setDepthStep`): materials shared by a shield's planks, by two figures, or held by a face rig are
    neither cloned nor changed. It settles pairs up to 6 mm apart, not only the 2 mm the check flags: a bendy rig's
    squash and stretch carries a pair 5 mm apart in the model to either side of 2 mm from frame to frame.
  - **The game: geometry.** `buildModel` grows the outer piece 12 mm clear (`layerOutfit(group, { offset: 0 })`): its
    materials are shared and take their textures later.
- **When to run it in a film: every frame, after the figure is posed and before it is drawn**, with
  `watchLayers(figure)`. It settles a figure whole when it is first seen (posed, armed, its face built: the director
  builds face rigs as it starts; props hidden then are included) and again whenever its pieces change: a shield made
  anew counts even when the number of pieces is the same. Every frame it also tests the pairs only a pose can bring
  flush (pieces on different bones at the same step: a horse's legs crossing in the gallop, two arms, two legs) and
  orders any that meet before the frame is drawn. It measures only those few pieces, so it is cheap enough for every
  figure on screen. `layerOutfitsSeen` in `brokenFilmEp2.js` calls it from the directors' wrapper; armies' templates
  are layered once, when they are built.
- **Check it**: `node film/scripts/check-film-outfits.mjs <page> [--from= --to=] [--all]` walks the shots in order, as
  the film plays them, and lists every flush pair left on any actor; it must say `clean` before a render.
  `tests/outfitLayers.test.js` pins the rules (flush collar, hood shell, hidden props, poses, squash, rings of panels,
  shared materials, one-colour panels, and the game's player model with none).
- **A step needs a slope term, and small ones.** A polygon offset pulls a piece toward the camera by `units` of the
  depth buffer's resolution plus `factor` times the face's own depth slope. Units alone separate two flush faces seen
  head-on, but not at a grazing angle, where depth changes fast across each pixel and two triangles drawn under
  different bone matrices disagree by more than a unit: the skill test's crown band, flush with the side of the head,
  showed diagonal stripes at 0:28 in Theater Mode with one unit a step ("there is clear flickering on the crown"). Each
  step now adds 0.25 of the slope and one unit (`DEPTH_STEP` in `src/outfitLayers.js`); 0.25 a step was clean on that
  frame, and is the least that was. Do not go large: a factor of -12 (a step used as the factor) pulled pieces through
  what stands in front of them at grazing angles.
- **Check it in pixels, not only in geometry**: `node film/scripts/check-film-flicker.mjs <page>` (the film exposes
  `window.pilot.flicker`, `src/cinema/cineFlicker.js`) draws each piece in an id colour from the film's camera and from
  close views round the figure at grazing angles, and lists the pieces whose pixels change hands. The geometry check
  (`check-film-outfits.mjs`) trusts the depth steps to hold; this one sees some of what they miss. **It is blind to
  stripes that stay put**: it moves figure and camera together, and three.js multiplies the two matrices in double
  precision, so the shift cancels and a fixed stripe pattern renders the same both times (it did not find the crown).
  So look: a close-up of every costume at a grazing angle in Theater Mode, the way the user found the crown.
- **A layer that spans a joint** (a hood over the head and the collar under it, a cape over both shoulders) is fitted
  for the joint's movement: it stays clear when the head turns or the arm lifts, not only at rest. Check a turned head
  and a raised arm, not only the pose it was built in (`layerOutfitPosed` settles a figure in a nod, a turn, raised
  arms).
- **Mistakes made once**: settling figures at load, before their faces and props existed (the hood's brow band, added
  with the face, was never seen); a root hidden at load skipping every piece; growing a shield's planks clear of its
  rim, which made each plank overlap the next; raising one piece a step at a time around a ring of panels until a cap,
  where they tied again; one material shared by six planks taking the first plank's offset for all six; telling a
  figure's pieces had changed by counting them (a shield made anew has as many pieces as the old one); settling only on
  the first frames, so a horse's legs that cross later in the gallop tied.

### A figure is made compact after it is dressed

- **Every figure of a cast is compacted, once, last**: `compactCast(cast, { rig })` of `src/cinema/cineCompact.js`,
  after the figures are built, dressed, surfaced and armed and before the first frame. A cast-kit figure is 100-300
  draw calls a frame as built (a material on every face of every box) and 12-55 after; thirteen figures in one shot
  played at 12-13 frames a second before and 26-28 after (`film/guides/THEATER_MODE.md`, "Keeping the frame rate").
- **Nothing about the figure changes for the film**: the same bones, joints, grips and props (`fig.hips`, `fig.handR`,
  `fig.props.weapon`), the same meshes with the same names and materials. They stay in the scene and carry the compact
  mesh as its bones; they are only not drawn themselves. Hide a piece, drop a weapon, turn a fist: the picture follows.
- **A piece whose picture or shape changes while the film plays** (a banner of baked cloth, a string rewritten every
  frame, a face repainted) is marked before the call, `mesh.userData.compact = false`; one that is not marked is taken
  back out on the frame it changes.
- It acts in Theater Mode (and with `?compact=1`); the checks' pages draw the figures' own pieces.
  `node film/scripts/check-theater-draws.mjs <page | bundle>` must say `clean`: no shot over 700 draw calls a frame,
  no figure over 60.

### Every character, soldiers too

- **An army is a polished soldier duplicated** (`createModelArmy` in `src/cinema/cineArmy.js`, on `modelCrowd` in
  `cineCrowd.js`). Each figure of the crowd is an instanced copy of a finished cast figure: its armour, weapons,
  helmet and painted face. It swings its arms and legs, and bends its elbows and knees, because the skinned limbs
  are cut at the joint and the lower piece rides the forearm or shin. It turns its head, and shows one of four
  expressions: stern at rest, fierce in a charge, a rally or the melee, afraid when he breaks, and eyes shut in death
  (`expressionOf`). Give each realm its own soldier figure.
- **Never a crowd of plain boxes** (`InstancedMesh` torsos with a box for a head). That is the mistake the user found
  in episode 1's camps: no face, no arms, no armour.
- **Nobody in the ranks is a statue**: a man waiting shifts, turns his head and looks about; a rally raises the
  weapons with a yell (`brandish`); see `film/guides/WAR_ANIMATION.md` for march, charge, melee and rout.
- **Check it by looking**: a still of the army close, in the scene's light, before anything else. You should see
  faces, helmets and hands holding weapons.

## 2. Holding things

### The grip

- **A prop sits in the fist.** `makeFigure` puts a grip `Object3D` (`fig.handL`, `fig.handR`) in each palm. A prop is
  built along the grip's +Y, with the grip at its handle: a sword's grip, a spear's shaft a third of the way up, a
  staff a little below the middle. Nothing floats a hand's breadth from the fingers, and nothing is held by its tip.
- **Each kind of thing is held its own way.**
  - A staff, a spear at rest, a trident, a torch or a lantern pole, a sceptre, a banner: **upright**, standing in the
    fist.
  - A sword: the blade forward and up from the fist, with the wrist turned for it (`SWORD_FIGHT.md` §3: a +Y blade
    needs a negative `wristR` pitch when the arm is forward).
  - A shield: on the forearm, its board ahead of the knuckles (`SWORD_FIGHT.md`, "How to hold a shield").
  - A bow: held out in front, the string drawn to the chin (`ARCHERY.md`).
  - A crossbow: shouldered, held in both hands.
  - A two-handed weapon (a ram, a lever, a great sword): the second hand on it by IK (`ikL`/`ikR` to a grip point on
    the prop: `RIG_ANIMATION.md`).
- **A lantern or a bucket hangs from the hand**: it points down, not along the arm.
- **A thing with a working side is held the right way round** (the user, 2026-11-27, on a champion who carried his axe with its edge turned up and back at his own face: "why the axe is hold is the reverse way? ... make sure that no such issue in any case").
  An axe, a single-edged blade, a hammer, a pick, a sickle: the handle is in the fist and the working side faces the
  work. Carried, the edge faces forward and down, away from the holder; raised, it faces the way the blow will go;
  through a blow it leads the head's travel. It never faces the holder's own forearm, chest or face, and nothing is
  struck with the back of an axe's head. What is right in the right hand is mirrored in the left.
  - **The rule in the rig's terms.** A forearm of this rig folds about its X and a wrist key's pitch turns the grip
    about the same X, so a held thing is swung in the prop's own Y-Z plane, the plane an item's picture is laid in.
    In that plane a real hand has the edge on the side the chop goes to: with the haft across the palm (wrist pitch
    near -1.5: the head ahead of a hanging arm) it faces away from the elbow, the way the knuckles face, forward and
    down; with the haft in the forearm's line (wrist pitch -3.14: a point, a thrust) it faces the little-finger side.
    Both are one side of the prop: **its -Z** (`LEAD_EDGE` in `src/cinema/minecraftWeapons.js`). The +Z side faces
    back up the holder's own forearm at his face, and that is where `createMinecraftSword` laid every axe's blade
    until 2026-11-27: the game's axe and hoe pictures have the head on the top-left of the haft, and the picture's
    top-left is the prop's +Z (a sword's picture is the same on both sides, so nobody saw it). A flat picture in the
    swing's plane is its own mirror image, so the same -Z leads in the left hand.
  - **Say which hand holds it.** `createMinecraftSword(fig.handR, 'iron_axe', { length, hand: 'R' })` reads the
    item's side off its picture (`workingSide`: every axe 1.08 px to +Z, every hoe 1.45 px; swords, pickaxes,
    shovels, the mace and the trident 0), notes it on the prop (`userData.kind`, `userData.edgeDir`) and turns the
    prop's geometry about its own length so the edge is on -Z. "Its own length" is the line its handle runs along
    (`handleLine`), not the grip's axis: a picture's handle is half a pixel off the diagonal the fist closes on, and
    the first build of this tool, which turned about the grip's axis, carried the champion's haft 4.6 cm sideways
    and 6.3 cm into his own forearm (the grip check's first pass found it). About its own line the haft stays
    where the fist has it and only the head changes sides. Without `hand` (or `edge: 'lead'`) the prop is built
    as it always was, and its `edgeDir` says so truthfully. Pass `hand` for every item, a sword too: it costs
    nothing, and the day the item is changed to an axe it is right.
  - **A prop built another way** (boxes, a model): `declareHeld(prop, { kind: 'axe' })` (`src/cinema/cineHeld.js`)
    notes the side its shape shows, and `faceHeld(prop, { hand })` turns it. The cast kit's own `axe()` has its head
    on -Z already. **A crowd's template is turned before it is copied** (an army copies its template's hand as it is
    built): `faceHeld(template.props.axe, { hand: 'R' })`, which leaves the tilt on the prop alone.
  - **A pose that turns the wrist another way** (the fight-scenes axe kit, `axeKit` in `src/cinema/cineMelee.js`,
    writes its guards and blows for an edge on +Z and turns the wrist for it) is right too if the edge faces the
    work in the world: the check below reads the world, not the convention. Do not add `hand` to such a film
    without rewriting its poses; say where the edge is (`markAxe`) and let the check read it.
  - **Things with a top** (a torch, a banner, a lantern, a cup): mark the prop `userData.hold = 'upright'` (the carry
    keeps it standing) or give it `userData.up`. A shield built by `createMinecraftShield` says its top rim is its
    -Z (`userData.up`); its board is the same either way up, so nothing holds it to that until a film paints a device
    on it and sets `userData.device = true`. (The side carry of `carryHeld` hangs the board top rim down today.)

### It stays out of the body

- **A prop is fixed to the hand, so it swings with the arm.** An arm raised in a gesture, swung in a stride or
  pointing ahead turns a long prop held along the forearm back toward the shoulder, through the chest, the head or
  a leg. This happened to George's staff at 5:16 in episode 1, and to the boatmen's tridents through their heads.
  Gestures come from the director (`gestureFor`), so the scene author never sees them coming.
- **Carry upright things upright.** Mark the prop `g.userData.hold = 'upright'` where it is built (`staff`, `spear`,
  `trident`, `sceptre`, `torch` and `lantern` in `brokenCastGemini4.js` do). Then `carryHeld` (`ironFigure.js`, run
  by `poseFigure`) turns it about the fist every frame, so it stands near vertical, tipped `userData.tilt` forward,
  whatever the arm does. A scene that sets that hand's wrist (`wristR` for a thrust, a chop, a parry), or passes
  `freeR: true`, owns the prop for that frame. The other carries:
  - `hold: 'level'`, for a crossbow (`redstoneCrossbow`): it points ahead and a little down. Pumping arms in a run
    swung the Qin crossbowmen's crossbows into their own faces (5:25).
  - `hold: 'shield'`, for a Minecraft shield on the hand (`createMinecraftShield`): at rest it is carried at the side,
    board upright and facing out, with the fist behind it. Left to the forearm, it lay flat under the fist like a tray
    and cut the thigh of every Praetorian in the opening.
- **The rig's last guard.** After every pose, `keepHeldClear` (`ironFigure.js`) tests each held prop against its
  holder's head, torso, legs and other arm (`propDepth` in `cineBodies.js`). If the prop is inside, it turns it about
  the fist by the smallest roll or pitch, up to 1.2 rad, that clears it, or the one that leaves it least deep. This
  covers a battle's sword drawn back past a helmet, or a crossbow over a rider's shin. A prop that is meant to touch
  the body (a sheathed blade) takes `keepIn: true`. The guard is a net, not a way of posing: set the carry and the
  wrist so the net has nothing to do.
- **A swing goes round the body, not through it.** The wind-up takes the weapon behind the shoulder, outside the
  torso, with the torso twisting away. The strike crosses in front of the body, ahead of the chest. The
  follow-through ends beside the hip, not inside the thigh. Set the wrist through the swing so the blade leads
  (`SWORD_FIGHT.md`, `FIGHT_SCENES.md` "Solve the weapon onto its target").
- **Crowds**: a soldier's weapon rides his forearm. Pose the crowd's arms so it is carried right: a bow held out in
  front, a blade ahead (`WAR_ANIMATION.md`). Look at stills of the ranks.
- **A crowd has no wrist to pose, so the grip's tilt goes on the weapon itself.** An army copies its template's hand as
  it is built. A sword built along the grip's +Y points up the forearm at rest, and the moment the arm comes forward (a
  rider's reins arm, a blow) it points back over the shoulder: episode 2's Qi riders all held their swords backwards
  ("Qi soldiers still hold sword in backward way"). Tilt the sword or axe on the grip so that with the arm down the
  blade points ahead (`bladeForward` and `gameAxe` in `brokenFilmEp2.js`: rotation x -1.42, the same pitch the cast get
  from `wristR`). `check-film-swords.mjs` reports an army whose blade at rest does not point ahead, and any blow whose
  blade points back past the striker.
- **A thing on a body moves with the bone, not with a copied position.** Episode 2's blanket over the general's head
  and the boot in the sentry's hand were placed at the head's and hand's world positions read in the director; the
  body was moved again later in the frame, and the blanket floated a metre above the general. Parent the thing to the
  bone while it is carried (`hang(obj, actor.head, offset, rotation)` in `brokenFilmEp2.js`), back to the room when it
  is put down, and put it back where it belongs in `reset()` so another scene never shows it on someone's head.
- **A dropped or thrown prop is a function of time** (the lantern the sentry drops, the jug off the table, the door
  that bursts open): before the moment it sits in the hand or in place, after it lies where it fell, so the film can be
  scrubbed backward.

### Check it

`node film/scripts/check-film-bodies.mjs <page>` (or `--at=t1,t2` for given moments) checks the held props of every
shown actor. `heldClashes` in `cineBodies.js` samples each held prop's boxes along their length and tests the points
against the holder's own torso, chest, head, legs and other arm. It leaves out the holding arm, since a staff lies
along it. It reports:

```
 5:15.0-5:18.0  george: staff (hand R) through the chest, 0.07 m deep (at 5:15.0 5:18.0)
```

It must say `clean` before a render. Then look at stills of every gesture and swing with something in the hand.

**Which way round**: `node film/scripts/check-film-grips.mjs <page>` (its second pass; `--only=facing` runs it
alone) reads every held thing on every frame, 30 a second because a blow is 3 frames (`auditHeld` in
`src/cinema/cineHeld.js`; the page needs nothing new):

```
 0:21.67-0:23.10  [edge-backward] gor's weapon (iron_axe), right hand: its working side faces back up the forearm that holds it (28 degrees off it), 44 frames  [V · He comes]
```

| It says | When |
| --- | --- |
| `edge-backward` | carried or held (the head under 3 m/s against the chest) for 3 frames or more, the working side is within 60 degrees of the line from the fist back to the elbow, or within 45 degrees of the line from the weapon's head to the holder's chest or face |
| `back-first`, `flat-first` | in a blow (the head over 6 m/s against the chest for two frames or more, travelling forward or down, or ending on a blow the film declares in `pilot.impacts()`; a wind-up, which goes back and is followed by a swing the other way, is not one), the edge is over 105 degrees from the head's travel, or 75-105 degrees |
| `wrong-end` | the fist is past the middle of a sword, an axe, a hoe, a pickaxe, a shovel, a mace, a hammer or a torch, toward its working end |
| `upside-down` | a torch, banner, cup or candle (or a shield with a device) whose top points more than 10 degrees below the horizon |
| `unmarked` | an axe, hoe, scythe or sabre (by its item's name or the key the film keeps it under: `props.axe`) with one head and no `userData.edgeDir`. Its side is read from its shape and it is checked all the same |
| `mismarked` | a declared side the prop's own shape contradicts (the mesh turned inside the prop after it was marked) |

It must say `clean: everything held is the right way round` before a bundle or a render. `--query=held=asbuilt`
loads the film with the builder's turn switched off: the fault on purpose, which the check must find (the archery
test: its champion's axe from the first frame he is on screen). What it does not see: the picture. It reads where a
declared edge faces, so a prop whose declaration and shape are both wrong in the same way, a thing with no kind in
its name, and how a hold looks through the lens are still for the eye: one still of every held thing, in each hand
that holds it. A crowd is read only through the templates a page lists (`window.__heldTemplates = [{ name, fig }]`).

## 3. How a body moves

This section is getting from one place to another. How a body stands, strikes, lands, waits in a rank and carries its
weight (poses, anticipation and hold, landings, idles) is `film/guides/BODY_ACTING.md` (`src/cinema/cineActing.js`).

### Walking

- **Feet do not slide.** Each step covers the ground it seems to: step length × steps a second = speed. A body
  that moves while its legs stand still, or whose legs cycle at a pace that does not match the ground going by,
  reads at once as wrong, even in a still frame with motion blur.
- **Rhythm.** An adult walks at about 2 steps a second (100-120 a minute). Small legs step faster, big legs slower:
  cadence scales with √(g / leg length), so a child's walk is quicker-stepped and a golem's slower and heavier.
- **Step size** grows with speed. The thighs swing about ±20-30° in an easy walk.
- **The arms swing against the legs** (left arm forward with the right leg), small and loose, the elbows a little
  bent. The shoulders turn a little against the hips.
- **The body bobs**, rising twice a cycle as the legs pass under it. It stays upright: no lean in a walk.
- **It faces the way it goes.** The body's facing is the direction of travel, give or take a few degrees on a curve.
  A look at something else is a turn of the head (`look`), not of the body. Walking sideways or crab-wise is
  something people do only for a step or two (a side-step), and walking backwards only a few paces.
- **Starting and stopping take a step or two.** Nobody reaches full speed at once or stops dead: speed up over about
  half a second, slow down into the stop, and the last step brings the feet together. On a sudden panic halt (spotting a
  charging monster, `villager-pillager` clip 4 `0:28`), the feet skid briefly while the upper torso pitches forward and
  snaps back into a trembling idle.
- **Turning** on the spot takes small steps, about one for every 45°. The **eyes dart first**, then the head turns, then
  the body follows (`villager-pillager` clip 3 `0:08`, `1:16`).

### Running

The reference's sprints (piglin at 10:00, Alex at 11:04) show the run clearly:

- **About 3-4 steps a second** for an adult (a sprint near 4), faster for a child.
- **The body leans forward**: 20-35° from the hips, the head up and looking ahead, not down.
- **The legs reach far**: thighs swing ±50-65°. The trailing knee folds to about 90° behind, the heel kicked up; the
  leading knee lifts. There is a moment with both feet off the ground, and the body bounds up and down.
- **The arms bend to about 90° and pump** from the hip up to the chin, against the legs. Holding something (a gun, a
  torch), that arm stays bent at the chest and the other one pumps.
- **Run means speed.** A run covers ground: a child runs at 2.5-4 m/s, an adult 3-7 m/s, a super-powered fighter
  faster. Running poses on a body moving at walking pace are the third mistake the user saw.
- **When people switch to a run.** At a Froude number (speed² / (g · leg length)) near 0.5, so a child with 0.55 m legs
  breaks into a run near 1.6 m/s, and an adult near 2 m/s. `gaitFor` blends walk into run around it.

### Moving with other people

- **Bodies keep out of each other.** Centres stay at least two body radii apart (a radius is about 0.22 × height for
  these block figures, from above). Two people walking side by side keep a shoulder's gap; one following another
  stays a pace behind.
- **Paths do not cross** unless one waits for the other. Plan who goes where before blocking: if A must end up on the
  left and B on the right, have them walk on those sides from the start (the tunnel's twins, 3:13).
- **A column moves front first.** In a file of people setting off, the one in front starts first; the ones behind
  follow when there is room (the golem crowd).
- **People go round obstacles and other people**, with a waypoint, not through them (Luxixi walking round the Iron
  King at the end).

### Fighters & kinetic transitions

Fighters face their foe, so their footwork is not a casual walk—and they never stand nailed to one coordinate for an
entire duel:

- **sprint → strike (no stop before swinging):** the last stride of a dash is the strike's front foot; chain straight
  from the run into the lunge (`fight-reference` 10:48, 11:04);
- **leap → land → counter:** crouch 4-6 frames before take-off, extend upward, land in a deep 0.3 s crouch (one hand or
  weapon to the turf, dust/crater) before springing directly into the next strike or pivot (`fight-reference` 10:11, 11:15);
- **engaged footwork & traversal:** step in (`press`), step back, circle sideways (`shuffle`), pivot through a downed
  enemy straight into the next threat (`6:51-6:53`), and traverse 3-8 m across the clearing instead of trading blows on
  one tile. In `ironFigure.js`, `crouch` lowers the hips without erasing explicit `legL`/`legR` lunges, and `turn` blades
  the hips under `twist`;
- **faster than anyone runs** (a blow's knockback): a skid, the feet planted and sliding, or off the ground;
- **a long reposition at super speed**: off the ground (a hop, a low flying lunge), not a glide.

`ironFilm.js`'s `fighter()` and `brokenBattle.js` drive this from paths and blows; `cineFight.js` and `brokenBattle.js`
set their own legs and counter-rotate `headYaw` onto the foe.

### Talking and listening

People are never statues. A speaker gestures with the words: a hand rising on stressed syllables, small nods, the
shoulders turning; a listener shifts weight and turns its head. With `gestures: true` in the story, the director does
this for every standing actor from the voice's loudness (`gestureFor` in claudeDirector.js): it poses the joints the
scene left free, and adds a smaller beat to the ones it set (a hand on a hip, a gun held), so a speaker never freezes
because the scene posed its arms. It leaves alone a body whose legs the scene set (a fighting stance, an aim): give such
a speaker a speaking pose of its own for the line (Pipilu lowers his gun to shout "We're the Special Squad!"). A
close-up shows only a head: frame a line that is acted with the body at least waist up. Gestures that mime the words (arms wide for "a world all of iron", a hand for each of two names,
hands together to plead) are the scene's to add. `check-film-story.mjs --still` reports lines told over a still
picture (STORY_CONSISTENCY.md).

### Continuity

- **No teleports inside a shot.** Between two frames of one shot nobody moves further than they could run. A jump in
  place is allowed only at a cut where the story skips time ("then came cave spiders..."), and the switch to the new
  place must happen exactly at the cut, not a moment after it (it was 0.2-0.4 s late in two places).
- **Hand-overs meet.** Where one piece of code hands a character to the next (one branch to another, the fight to the
  scene), the last position of one is the first of the next, or a walk joins them.
- **Getting up, sitting down, kneeling** happen where the body is; any move after that is a walk.

## 4. How to make it move: `cineGait.js`

```js
import { route, timed } from './cineGait.js';
// keys [t, x, z, opts?]: be at (x, z) at time t. opts: { yaw } at a stop (turn to face it), { back: true } on the
// key a leg starts from (walk it backwards)
const go = (a, keys, t, q) => act(a, walk(a, keys)(t), t, q);   // ironFilm.js: routes are built once and cached
go(kidP, [[1.5, -60.5, -55.2], [8.5, -53.7, -64, { yaw: N }]], t, { look: door, lookAmt: .5 });
go(kidP, timed(RUN0, RUN1, [[32.6, 42.4], [30.6, 41.4], [29.9, 38.4]], { yaw }), t, q);  // even pace through waypoints
```

- `route(keys, { leg })` returns a sample function: `{ x, z, yaw, phase, stride, run, speed, back }` for `act()`. It
  speeds up from a standstill and slows into a stop, faces the direction of travel (smoothed round corners), turns on
  the spot with small steps to a key's `yaw`, and integrates the steps (cadence from speed) so the feet keep pace.
- `timed(t0, t1, points, { yaw })` spreads the time over waypoints by distance; `paced` does it at a given speed.
- `gaitFor(speed, leg)` gives cadence, step, stride and run for any body size. `legOf(actor)` is an actor's leg in
  metres.
- The figure (`ironFigure.js`) turns `run` into the running pose (lean, folded trailing knee, bent pumping arms, bound)
  and counter-rotates the shoulders when walking. A pose that sets `crouch`, `legL` or `legR` locks the legs: drop
  those while the body travels (a crouch is for standing still).
- Keep your own pose keys for the upper body (`look`, arms holding something, `headYaw`): they layer on the gait.

Choose speeds on purpose: a stroll 0.8-1.2 m/s, a walk 1.2-1.5, a hurry 1.8-2.2, a child's run 2.5-4, an adult's run
3-7. A golem or a giant is slower-stepping at the same speed. Leave enough time in the timeline for the distance (a
6 m run needs about 2 s, not 0.5 s and not 8 s), adding a line's `pause` in the story file when it is short.

## 5. How to check movement

**Walking at the wrong pace**: `node film/scripts/check-film-pace.mjs <page>` poses the whole film every 1/12 s (with
`pilot.poseAt` where the film has it: no frames drawn, a few minutes for a 14-minute film) and lists everyone who walks
slower than 0.7 m/s for 1.5 s or more with legs swinging. The motion check passes a creep (the feet keep pace with the
slow ground), but at 0.2-0.5 m/s a walk reads as slow motion: episode 2's summit procession crept 3 m in 8.5 s, the
feast's three conspirators 1.5 m in 9 s, a drill 5.5 m in 10.5 s ("the 3 people in the episode end walks very
unnaturally"). Make it a walk at 0.8-1.5 m/s, or stop and stand; a long distance takes time, not a slower pace.

```
node film/scripts/check-film-motion.mjs <page> [--from=s] [--to=s]
```

`window.pilot.checkMotion` (claudeDirector.js, so every film has it) poses the bodies every 1/24 s, with no render,
and reports per actor and stretch of time where it:

| Kind | What it means | Usual cause |
| --- | --- | --- |
| `slides: … without stepping` | travels over the ground with its legs still | a `lerp` of x/z with `at()`/`still()`, or a `crouch` while moving |
| `slides: feet carry A at B` | the steps are far too slow or fast for the speed (outside 0.6-1.7×) | a phase of `progress × constant`; a "run" pose at walking pace |
| `crabs: walks N° off` | moves more than 50° away from where its body faces | a fixed `yaw` on a bending path; a look done with the body |
| `jumps: N m in one frame` | moves faster than any runner within one shot | a branch that switches position at a line, not at the cut |
| `A and B collide` | two bodies' centres closer than their radii allow | crossing paths, a file walking into itself, walking through someone |
| `appears` / `vanishes` | shows up or disappears out of thin air inside a shot, in the camera's view | a body made visible at `t > X(line)` while the cut is earlier; a route that starts inside the frame |
| `pops: N m in one frame, in view` | moves more than 2 m in one frame while in view (riders, fliers, props too) | a branch that places a body somewhere else mid-shot; a ride that starts in a new spot |

It measures speed and steps over a quarter of a second, so a tremble or a recoil that goes nowhere is not travel.
Off the ground (flying, thrown, riding, lying, sitting, kneeling) nothing is checked; a fighter's sideways shuffle and
a skid from a blow are footwork, not walking.

**Nobody comes or goes out of thin air.** Things may appear and disappear only off camera (at a cut, out of frame,
behind something), or as a shown effect: smoke, a blink, a portal. A body comes into a shot by walking into the frame
(its route starts outside the frame, or before the cut), and leaves the same way. The check poses each moment's camera
and reports a body (or a prop the film passes to `mount({ watch: [...] })`) that becomes visible or invisible, or
jumps more than 2 m, inside a shot and in view. A shown effect marks its moment with `a.userData.poof = true` in the
director, and the check lets it pass. The check tests the frame, not what stands in front, so a body stepping out
from behind a wall is reported too: look at the frame before changing anything.

**It must say `clean`** for the scenes you changed and their neighbours, **and for the whole film** before a render, alongside
`check-film-solids.mjs` (nothing through anything solid) and `check-film-shots.mjs`.

Then look: stills every 0.25 s of each walk and run (`node film/scripts/probe-film.mjs <page> "export&cine=off" t1,t2,...`),
tiled. Check in them that the feet are planted, the run leans and pumps, the faces point where the bodies go.

**Bodies in one piece.** Every body on screen, a cast actor or one figure of an instanced crowd, is one connected
piece: the head sits on the torso, the arms hang from the shoulders, a hat on the head, a sword in the hand. A crowd
drawn with instanced meshes places each part by hand (`torso at y, head at y'`), and one wrong number floats every
head in the army. Stack the parts from the ground up (legs 0-0.7, torso 0.7-1.36, head on the torso, all scaled by the
figure's height), and check:

```
node film/scripts/check-film-bodies.mjs <page>
```

It renders the middle of every shot and a frame every 2 s, and reports any part of an actor (`window.pilot.checkBodies`,
cineBodies.js) or of an instanced crowd (the film passes its crowds' meshes to `mount({ crowds: () => ({ name: {
partName: mesh } }) })`) that touches no other part, with the gap. It must say `clean` before a render.

## 6. Mistakes found in The Age of Broken Blocks (Gemini 4)

- Consort Selene shown 0.2 s after the cut, standing in the middle of the frame: her branch began at `X('n-selene', -.2)`
  while the shot began at `X('n-selene', -.4)`. The motion check had no test for this; it now reports `appears`.
- Warlord Ignis and four pillagers started their ride inside a mesa of banded terracotta, and came out of the rock.
  The solids check would have named the block, but it was run only on the siege, not on the whole film.
- Every soldier of the camps' crowd had its head 0.49 m above its torso (the head was placed at `1.4 × height + 0.7`,
  the torso ends at `1.36 × height`). No check looked at whether a body holds together; check-film-bodies.mjs does now.

- Episode 2 (2026-11-23), the instanced armies: raiders who stood still while Qi's ranks walked through them (the
  front ranks fought, the rest had no plan for being reached: `contactTimes()` in `cineArmy.js` now gives every man
  the time the enemy reaches him, and he breaks then); raiders who jumped back to the stockade gate and then vanished
  when they ran past x 121 (a crowd never teleports or disappears: it runs out of the picture); a flight route up a
  snow cliff (route a rout over open ground); cavalry that halted in the enemy camp after its charge (it rides on).
- Episode 2 (2026-11-24): every army rider held his sword backwards, the blade over his shoulder (7:27): the cast's
  swords were turned forward by the wrist pose, the armies' copies had no wrist pose. The rule above ("A crowd has no
  wrist to pose") and the check now cover it.
- George's staff through his chest (5:16) and the boatmen's tridents through their heads: props fixed along the
  forearm swung with the director's gestures. `carryHeld` now keeps upright props upright, and check-film-bodies.mjs
  reports anything held that goes into its holder's body.
- The camps' soldiers and the End-Walker horde were instanced boxes: a skin-coloured block for a head, no face, no
  arms, no armour (6:07). They are now copies of the realms' own cast soldiers (`createModelArmy`), with faces,
  armour, and elbows and knees that bend.

## 7. Mistakes found in Room 309

- Moving x/z with `lerp(…, ease(k))` and posing with `at()` (a standing pose): ice-skating. 13 places.
- `phase: k * 15` (progress times a constant): the legs cycle at a rate unrelated to the ground covered.
- `yaw: E` on a path that bends, or `facing(1, 1.2)` to look at the wall while walking east: crab-walking.
- A "run" across 5 m in 8.8 s, legs cycling fast: running on the spot while drifting forward.
- Two characters assigned to posts on the far sides of each other: their dash crossed (fixed by swapping which side
  of the rails each walked on beforehand).
- A column of golems where the back set off first and walked into the front.
- `crouch` kept while stepping out of cover: the legs locked, the body slid.
- Branch changes at `X(line)` while the cut was at `X(line, -.4)`: a visible teleport after the cut.
- Hand-overs off by half a metre (a golem's spot after the blast vs his mark for the next beat).
- A clash's knockback, a hop back and a closing charge driven at 7-13 m/s along the ground: now a skid, a hop and a
  low flying lunge.
- Inline `//` comments added in the middle of a long line of keys commented out the rest of the line: put comments on
  their own line.

