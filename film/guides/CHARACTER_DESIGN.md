# Character design

How a film's figures are designed so they look right in every shot: their hair, how they carry what they hold, what
they wear at the neck, and how a ruler looks. These rules hold for every Blockyland movie, whatever its story. Each
comes from the user's review of a film, and each has a check that measures it.

A figure is boxes on a rig (`src/cinema/ironFigure.js`): legs and arms that bend at the knee and the elbow, a torso that
bends at the waist, a head on a pivot just above the shoulders, and props fixed to the hands' grips. Its painting and
armour are `CHARACTER_SURFACE.md`; its face is `FACIAL_ACTING.md`; how it poses and moves is `BODY_ACTING.md`. This guide
covers what those leave out: the design of the figure itself.

Every person's face is their own and fits the character (the user, 2026-12-04: "the faces should fit the setup of the
character"): make it from the setup with `faceFor` and check the cast with `auditCastVariety` (`FACIAL_ACTING.md`, section 2b).

Before you build or change a figure, read the four sections below. When it is built, look at it on the film's cast page
(`cast.html` beside the film's clips: `film/README.md`, "Every film has a cast page and a structure page"). Turn its head,
make it walk, and play its face through every emotion. Do this before any clip it is in is rebuilt.

## 1. Hair, like Steve's

The user, 2026-11-27: "most characters should have hair like Steve in the reference video, unless the story suggested
that the character should not (like a pillager or a bald man). For example, currently characters like Wei warden
doesn't have hair which looks weird."

A bare block head reads as a skull, not as a bald man: it looks unfinished. Steve's hair (the reference: *Alex & Steve
Legends*, 9:28) is painted on the head box itself, in flat pixels of one colour with a few darker ones:

- **On the top of the head**, all of it.
- **On the back of the head**, all of it.
- **On each side**, a band across the top and the back part down to the ear, so the face's side shows skin at the front.
- **On the face**, a fringe across the top row (Steve's also drops a pixel at each temple; the kit's fringe is whole rows).

The hair is painted, not built from pieces: it lies on the head's faces as Steve's does, so it cannot flicker or float.
Hats, crowns and helmets sit on top of it, and the hair shows below them at the sides and the back. A hood covers it.

**Who has no hair**: only those the story makes so, and the reason is written down:

- the game's illagers (pillagers, vindicators), piglins, endermen and wither skeletons, which have none in the game;
- a man the story calls bald, or a monk with a shaved head;
- a head that is covered: a hood, a full helmet, a cap.

Old men get white or grey hair, not a bare head. Give each person a hair colour that belongs to them: black, browns,
auburn, fair for northerners, grey and white with age. Never use one colour for a whole crowd: vary it by the figure's
index.

**In code** (a cast kit built on `person()`, like *The Age of Broken Blocks*' `src/cinema/brokenCastGemini4.js`):
`person({ hair: '#5a3a22', ... })` paints the head's top, back and sides. The face's fringe follows by default
(`face.hair = [colour, 2]`: 2 rows of the kit's 20, one row of the acting face's 10) unless the figure paints its own.
Long hair (Alex's, a side fringe and hair down the back) is a figure's own design: its back piece is fixed to the head
and ends at the head's bottom (section 3).

**The check**: `tests/cineCarry.test.js` ("every person ... has hair") lists episode 1's cast. Every figure has hair
unless it is in the test's `HAIRLESS` table, each entry with its reason. A new person added without hair fails it.

### A person's nose

The user, 2026-11-28, of episode 1's citadel guards: "citadel guard shouldn't have this big nose". Asked how far, the
answer was every human: "All humans: short nose only". A person has a short nose bridge between the eyes and the mouth
(0.10 m on a 0.625 m head). The villager's long box nose (0.27 m) is for the game's villagers, pillagers and witches.
In the cast kit: `FACE_STYLE.shortNose` in `src/cinema/brokenCastGemini4.js` (the nose alone), or `FACE_STYLE.human`
(episode 2's whole human face: the nose, two brows, closed lips). A film sets it before it builds its cast.

## 2. Carrying what a hand holds

The user, 2026-11-27: "all character design has one big problem: they didn't hold their weapons in a natural way, for
example End-Walker's sword is held in his arm. The weapon can penetrate through their body as they walk. For example,
when Ignis walk, the cross bow can go through his leg, as the Qin soldier walk the spear can go through his arm."

### Why it goes wrong

A prop is fixed to the hand's grip, at the end of the forearm. With the arm hanging, the hand's own up (+Y) points back
up the forearm, so a weapon built "pointing up" lies inside the arm that holds it:

- **A sword** built along +Y has its blade inside the forearm.
- **A spear or staff** stood upright in a hanging fist has its shaft running up through the arm and shoulder, because
  the fist hangs directly under them.
- **A crossbow** carried level at the hip is walked into by the thigh.
- **Anything long swings with the arm** as the walk swings it, sweeping through the legs and the body.

A figure standing still in one shot can hide this. The cast page, and any shot of a walk, cannot.

### What is held: the game's own

A weapon or a tool in a hand is the game's item (`createMinecraftSword(hand, 'iron_axe', { hand: 'R' })`: any item
picture of the game, extruded and gripped, its one working side turned to lead). That means a sword, an axe (golden for
a piglin, as the game's piglin brutes carry), a spear, the trident, a bow, a crossbow, the mace, a shield, or a carrot on
a stick. Something the game does not have is made by hand only with a row in the movie's `INVENTIONS.md` saying why
(`film/README.md`, "The first rule").

**Hold each item where a hand holds it.** The item builder grips every picture at its bottom-left corner and stands it
along the bottom-left to top-right diagonal, the way a sword is drawn. That is right for swords, axes, spears and the
trident, but not for every picture:

- **The crossbow**'s stock runs the other way, from the top-left (the front) to the bottom-right (the butt). Its
  bottom-left corner is the tip of a limb, and the user saw a Qin soldier holding it there ("Qin characters need to
  hold the handle of the crossbow, not the side tip").
- **The bow**'s handle is at the middle of its arc, off the string.

Episode 1's `GRIP` table (`brokenDressGemini4.js`) names the picture's pixel to hold for each, and turns the crossbow
so its stock is its length, front up. Before a new item goes in a hand, look at its picture and say where the hand goes.

### In the fist, never beside it

The user, 2026-12-15, on episode 2's clip 20, where two envoys rode in with their banner poles standing in the air a
hand's width and more beside their fists: "there are multiple scenes where flags are floating instead of being held in
hand. this kind of issue should never happen" (B-36). Some part of what a hand holds goes through the hand's own box
(the cast kit's 0.22 x 0.12 x 0.22 m; the grip a prop hangs on is inside it):

- **Hang a prop on the grip at its handle**, with no offset of its own along the grip. The carries (`carryHeld`) turn a
  prop about its own origin: a banner hung 0.5 m down the grip (`g.position.y = -.5`) stands 0.5 m from the fist the
  moment the forearm is level, as a rider's on the reins is. To carry a pole lower, build its geometry lower in its own
  group (the pole's foot further below the origin), so the origin, and the fist, stay on the pole.
- **Hold it as the cast page holds it**, by the kit's own hold (`castHold` keeps the figure's carry).
- **A thing of the world moved to the hand** each frame (deeds, a letter) says whose fist it is in while it is there:
  `prop.userData.heldBy = { fig, hand: 'L' | 'R' }`, null when it is put down. One that floats over the palm by the
  story (a spell's light) says so: `userData.floats = '<why>'`.
- **The scout's GRIP** (`src/cinema/cineGrip.js`: no part of the thing within 3 cm of the fist's box) and the grips
  check's `not-in-fist` find a thing beside the fist; `film/scripts/grip-sweep.mjs` sweeps an episode.
- **What is worn stays out of the floor and the seat.** A sword sheathed at the hip is shorter than the leg under it or
  rides tilted back from the belt; a quiver, a shield on the back or a horn clears the bench a figure sits on. The
  scout's WORN (`src/cinema/cineInto.js` wornInSolid: a prop on the body, not in a hand, 3 cm or more in a block or a
  seat) found two swords hanging straight down through the floor all through episode 2's clips 23 and 26.

### One carry: the spear's

The user, 2026-11-27, after Vex-Ahl's sword, carried point down at his side, still struck his leg: "For all characters
holding something in his/her hand, make it like the way the spear is held, then you won't have the bump into body
problem." So everything in a hand is carried as a spear is:

- **Upright in front of the shoulder**, its butt clear of the ground and its head up. A sword's blade points up, an
  axe's edge faces forward (away from its holder: `film/README.md`, general guideline 6), and a bow, a crossbow, a
  staff, a torch or a scroll stands.
- **The arm**: the upper arm 0.55 rad forward and the forearm level, so the fist is about 0.6 m ahead of the shoulder
  at the waist and what it holds stands well in front of the arm and the face, never in their line. (The user,
  2026-11-28, of a piglin whose axe, held closer, hid his face: "His arm should be more forward".)
- **It keeps little of the walk's swing**, about a tenth, and the other arm swings freely.
- **A shield is the one exception**: it stays at the side, its board upright and facing out, the fist behind it. It is
  worn on the arm and does not swing into the body.

What the other carries did, before this rule:

- **A blade pointed forward and down at the side**: its handle still met the thigh of a long-armed figure.
- **A crossbow carried level**: the thigh walked into it, and its stock ran back along the forearm.
- **A crossbow across the body**: it read as held sideways ("Why not hold the crossbow up like how other character hold
  the spears").

`CARRY` in `ironFigure.js` keeps the other kinds (`blade`, `level`) for films that have not adopted this rule.

A scene that poses the arm owns it: a fight, an order, a raised torch, a bow drawn. The carry is for the moments in
between, when a figure stands, walks or runs holding something the scene does not mention, and those are most moments.

### The carry in between: in front, but beside the face

The spear carry, with the fist 0.6 m ahead inside the shoulder's line, put the held thing across the face. From a
three-quarter lens on the holder's side it stands in line with the face, at about atan(out / ahead) off the front. In
episode 1, 24 of 29 armed figures hid part of their face that way. Round 01's builder tried a carry beside the head
(`CARRY_BESIDE`: the fist at the belt, 0.35 m ahead and far out), which kept every face clear but no longer held the
weapon in front. The user, 2026-11-28, chose **"In between": the weapon in front, as the spear carry holds it, but
further out, so it passes beside the face rather than across it.**

- **The arm**: the upper arm 0.45 rad forward and 0.42 rad out, the forearm 1.1 rad up and turned 0.4 rad out from the
  body. Standing, the fist is 0.48 m ahead of the shoulder (the spear carry's 0.65 m, beside the head's 0.35 m) and
  0.75 m out from the body's middle.
- **The pole leans out** 0.22 rad (13 degrees) away from the head, in the torso's frame, so its upper half stands
  clear of the face. An axe's wide head leans 0.3 rad (17 degrees).
- **Measured** over episode 1's 29 armed figures with the game's items, standing, walking and running, from 0, 30 and
  45 degrees each side: no face hidden by more than 10%, nothing in the body (`faceClear` and `carryClashes`,
  `tests/cineCarry.test.js`).
- **In code**: `CARRY_BETWEEN` and `CARRY_BETWEEN_AXE_CANT` in `src/cinema/ironFigure.js`, put on a figure as
  `fig.userData.carry`. Episode 1's `carryAsDesigned` gives an axe-holder the axe's lean, found by the kit's name
  (`a.props.axe`).
- **How it was found**: six candidates, then seven more, and then the axes' lean alone, each scored over the whole
  armed cast in one run without a browser
  (`outputs/broken-blocks/episode 1 - Ashes of the Oath/skills-pass/build-critic/round-01/lead/carry-between/study.mjs`).
  This is the "variants in one job" of `film/BUILDER_CRITIC.md` section 4.

### In code

- **Each prop says how it is carried**: `userData.hold` on the object in the hand: `'upright'` (the spear's carry,
  for everything) or `'shield'`; `'level'` and `'blade'` are kept for films that have not adopted the one carry.
  - `carryHeld` in `src/cinema/ironFigure.js` turns the prop in the fist to its carry each frame the scene leaves the
    wrist free.
  - The cast kit's spears, staffs, torches, lanterns, sceptres and crossbows say so when they are built.
  - A film marks the rest in its dressing: episode 1's `carryAsDesigned` in
    `src/cinema/broken-blocks/episode-1/brokenDressGemini4.js` marks everything the figure was built holding as
    upright (a shield excepted). Its `gameItems` first swaps the cast kit's hand-built weapons for the game's.
  - An upright item that declares its one working side (`userData.edgeDir`, which the game's axes do) is turned
    about its own length so that side faces forward.
- **The figure asks for the arm's carry**: `fig.userData.carryArms = true`. `poseFigure` then gives the carrying arm
  the pose in the table (`CARRY` in `ironFigure.js`) instead of the walk's swing, unless the scene set that arm, its
  elbow, its wrist, an IK target or `free<side>`.
- **It is opt-in, and on in episode 1 of *The Age of Broken Blocks***. It changes every figure that holds something, so
  each film turns it on in its own dressing when it is next worked on, and looks at its clips again.

### The check

`carryClashes(fig, pose)` in `src/cinema/cineBodies.js` poses the figure standing, through a walk (stride 0.9) and
through a run (stride 1.1, run 0.8), at 12 points of each cycle. At each pose it tests every held thing against every
part of the body.

- **The holding arm is counted.** The older `heldClashes` (`check-film-bodies.mjs`) leaves it out, which is exactly
  where the sword and the spear were.
- **Only the fist is left out**: the handle in it, within 0.25 m of the grip.
- It returns each clash with how deep it goes, and in which gait and at which point of the cycle.

`tests/cineCarry.test.js` holds episode 1's whole cast to it: before this guide, 26 of its 38 kinds of figure carried
something into their own body; now none does. It measures boxes, not the picture, so walk every armed figure on the
cast page too.

## 3. The head turns above what the shoulders wear

The user, 2026-11-27, on a northern lord's fur collar: "You should never have a scarf like this because when people turn
the head the scarf looks like something stuck in the neck and penetrate throught the head."

A block figure has no neck. Its head is a box on a pivot 1 cm above the shoulder line, and as it turns its corners
sweep a circle: 0.354 m from the centre for a 0.5 m head, about 0.45 m in a hood. Anything fixed to the chest that
rises into that space is cut by the head the moment it turns or nods.

- **A collar, a scarf, a fur, an ermine or a cowl is a mantle on the shoulders**, its top 4 cm under the shoulder line
  (a nod of the faces' range takes the chin 4 cm down at the mantle's front). Never build a box round the bottom of
  the head. In a `person()` cast kit, use `mantle(f, paint, { w, h, d })`.
- **A cape hangs from under the shoulder line**, not from behind the head.
- **What stands up beside the head** (a quiver's arrows, a banner pole, the points of a raised collar) **stands
  outside the circle the head's corners sweep.**
- **What the head wears is fixed to the head and ends at its bottom**: a hood, a helmet, long hair. It turns with the
  head, and nothing of it hangs below the head into what the shoulders wear.

**The check**: `neckClashes(fig)` in `src/cinema/cineBodies.js` turns the head ±60 degrees and nods it from -0.2 to
+0.15. It names every piece fixed to the chest that the head passes through, and how deep. `tests/cineNeck.test.js`
holds episode 1's cast to it (20 kinds of figure failed it before the fix), and the cast page shows it for each figure
("Turn the head"). A chin that dips into a fur in a deep nod (a blow's recoil) reads as a chin in the fur. A head
turning through a collar is the fault.

## 4. Rulers look like rulers

The user, 2026-11-27, on episode 1's lords of the five realms: "the lords of the five realms looks too cute. They
should look authorative like lords."

A face reads as young and soft when its eyes are wide, round and bright. A ruler (a king, the lord of a realm, a
warlord, a general) is designed with authority:

- **Narrower, smaller eyes**: on a tall acting face, an eye 1.6 px high instead of 2 and an iris 1.2 instead of 1.5.
- **Full brows** of 0.5 px, and **no glint** in the eye.
- **A bearing**: how the face carries itself under every expression (`look.bearing` in `src/cinema/cineFaceAct.js`):
  heavier lids, brows lower and drawn in, the corners of the mouth set. He still widens in surprise and shuts his eyes
  in a blink. The face check reads his expressions against faces with the same bearing.
- **Rank in what he wears** (a mantle, a chain of office, a crown, a helm), an upright stance, and a slow head.

A comic beat in a ruler's story is played by what he does, not by a childish face. Episode 1's rulers and their face are
`LORDS` and `LORD_BEARING` in `src/cinema/broken-blocks/episode-1/brokenDressGemini4.js`. A ruler whose face is the
game's own (a pillager, a piglin, a witch) keeps it, and carries his rank in his dress.

## Known limits

- **The arm's carry is opt-in.** Only *The Age of Broken Blocks* episode 1 turns it on. Every other film's figures
  still swing what they hold through the walk until it turns it on and checks its clips.
- **The node test cannot build the game's items** (they load their pictures). `tests/cineCarry.test.js` checks the
  cast kit's props on the same carry, and the game's items are checked on the cast page, whose card runs
  `carryClashes` for every figure.
- **No two-handed carry** (a great sword or a pike in both hands, a crossbow held to the shoulder) and no carry on the
  back or the shoulder are built yet.
- **Not yet measured**: whether an army's instanced copies take the carry from their template. Look at a marching army
  in stills.
- **Hair is flat paint**, like Steve's: no locks, no volume. **A head is one box** (the user, 2026-12-04, on a queen
  whose hair was built as boxes round her head: "let's make sure we don't make the head using more than one piece"):
  long hair is paint on the head's sides and down the face's edge columns, never pieces standing off the head
  (FACIAL_ACTING.md, section 2b; `auditFaceClosed` says `PIECES` and `NOTCH`). Only what is worn stands off it.
