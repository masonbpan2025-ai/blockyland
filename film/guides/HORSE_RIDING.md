# Horse riding

How horses and riders are built, moved and filmed in a Blockyland film, and how to check them. The tools are
`src/cinema/cineRide.js` (built 2026-11-27 against `outputs/references/horse-archery` read at 30 frames a second, and
rebuilt the same day on the game's own horse after the user's review, in round 02 made to take a horse of any size: "A horse of any size" below, and in round 03 given the soldier's quick mount and dismount: "In a hurry" below); the test is `skilltest-horse-riding.html`, its
Theater bundle `film/guides/tests/HORSE_RIDING/skilltest-horse-riding-theater`; the check is
`film/scripts/check-film-horses.mjs`.

## Known limits (the skill is closed, 2026-11-27)

**The skill is closed**: the user, 2026-11-27, after watching round 02's test (no white piece on the head, horses of
any size, getting on and off): "HORSE_RIDING is good". No AI critic read it; the user's reviews of round 01 and round 02
shaped it. The limits below are what is still short.

Read `outputs/skill-tests/horse-riding/round-01/DELIVERY.md`, "Still short", for the ranked list as it stood when the
round was handed over, with what was and was not looked at in a browser. Standing limits of the tools themselves:

- **The cast's rider sits ON a big horse, not round it.** From about 1.3 up the barrel is wider than his thighs reach:
  his shins hang out over its edge (22 degrees on 1.68, 28 on 1.9) on a saddle raised on a pad (19 and 25 cm), and his
  feet reach only the barrel's top. On round 01's horse (1.12) they hang straight down its sides. ("A horse of any size".)
- **The game's horse has short legs for a gallop** (0.82 m of leg under a body 1.4 m long, at the game's own size: times its size). A weight-bearing leg is
  straight and turns about the middle of the barrel, its top sliding inside it, so a hoof can stand as far ahead and
  behind as the stride needs; a carried leg hangs from the model's own pivot and folds, and its hoof is drawn up to
  39 cm from where the route says it is (the leg is too short to reach it). The planted hooves are exact; the carried
  ones are a picture of a carried leg.
- **The trot and the canter are a horse's own, not the reference's**: the reference shows neither as a readable gait.
  Only the gallop (77.60-78.57 s) and the walk's planted hooves (4.6-6.0 s) were read off it.
- **A walking hoof is carried 19 cm up; the reference's is 10-15.**
- **No jump in the module** (the reference has none in the seconds read). Getting on and off: "Getting on and off" below
  (from the near side; a horse over about 1.43 needs a step to be climbed); in a hurry, "In a hurry" below (round 03: a
  vault reaches a horse of about 1.47; getting off quickly works on every size).
- **A mounted archer shoots to his bow side.** For a target within about 35 degrees of the horse's line the archery
  kit turns his chest as far as it goes and brings the bow arm across to the other side of the horse's neck: the bow
  crosses the neck on the way up. Such a shot is given `waiting: 1` (he rides turned to his target with the bow low
  over the withers from his first frame, so nothing sweeps across the neck in the shot): the bow is then within
  4-15 cm of the neck for the whole ride. Shoot to the bow side between 40 and 150 degrees off the horse's line
  whenever the story allows. On a horse at the bottom of the size range (0.8) such a shot touches the neck for two
  frames (the study at 0.8: round 02).
- **A blow from the saddle is a blade held out on a straight arm and ridden into what it meets** (four arm poses
  through `cineActing.reach`). It lies across the board or the body, edge on, and is never pointed at it, but it is
  not yet a cut made with the whole body: `cineActing.swing` (the sword rework, 2026-11-27) is that, and a rider's
  arm should move to it. The film finds where the two riders meet (`solveBlow` in the test's moves);
  `cineSwordFight.standFor` stands a man on the ground, not a rider.
- **A fall from a horse is one body shape for each kind** (`unseat`: back over the croup, or off the side and rolled
  once over). It is a fall under gravity that ends lying still; it is not a ragdoll, the hands do not reach for the
  ground, and nothing of him is caught in a stirrup. What he held is dropped by the film (a copy falls from his fist).
- **Two riders of a troop drift into step and out again** where the troop wheels (the inside horses stride slower):
  the check reports a pair only when it lasts a second and a half.
- **The game's horse armour is not used** (never drawn in a film; not looked at).
- **Other mounts** (`createRideBeast`, 2026-11-28 and 2026-12-03): the game's wolf, pig, ravager, hoglin and frog, each
  its model in `src/mobs.js` (or `src/frogBehavior.js`) at a size of its own, walking from a route as a horse does. The
  ravager's and the hoglin's backs are wider than a rider's thighs reach: they seat him in the game's own riding pose
  (`seatPlan`'s `'forward'` seat, `FORWARD_SEAT`: the legs forward over the back, splayed 18 degrees, the boots resting on
  it), not astride. Getting on and off them, and a rider's fall from them, are not built. The frog does not walk: it hops
  along its route (`planHops`, `hopAt`; the state's `hop`), and nobody rides it. Its hind feet stay 6 cm (at 2.4) over
  the ground as it sits: the game's model cannot put them down; it sits on its hands and the backs of its hind legs.

## The user's notes (the standard; kept as they were given)

- Episode 2, 1:43: Haldor's horse was "looking so weird", and ran like "some weird animal doing awkward hopping".
  Two causes: the wrong model (untextured boxes on stick legs from `beast({ kind: 'horse' })`) and the wrong gait
  (both fore legs together and both hind legs together: a bound, the frog's hop with longer legs).
- Episode 2's first mount (the rider slid straight up from beside the horse into the saddle, legs folded): "very
  unnatural". (Section 10.)
- Episode 2's riders west of Yan rode 39 m up, on the invisible roofs of towns the scene's winter version had
  cleared: a scene with its own ground must give its own height to everything that stands on it.
- 2026-11-26, the order of the scene skills: "horse-ride closely referencing outputs\references\horse-archery (do
  30fps sample on this one too)".
- From the same two days, on other skills, and the eye this one is held to: elbows "always bent at the same degree";
  a sword "as if ... going to fall out of the hand" on one paused frame; a "before" shot that must say so on the
  picture. **On any paused frame**: a horse stands on its hooves on the ground, its legs are in a moment of a real
  gait, the rider sits the saddle with the hands on the reins (or on a weapon held right), nothing floats, slides or
  passes through anything, and the film plays smoothly.
- **2026-11-27, on the first bundle of this skill's test** (word for word): "the HORSE_RIDING/skilltest-horse-riding-theater
  is too simple. I want you to change the test so that it contains all the key scenes in outputs\references\horse-archery,
  including dodging arrow on a horse, cavalry groups run toward each other and fight and some were knocked down from
  horse, two cavalries run toward each other and fight with weapon and one was knocked down, arrow shoot another cavalry
  down, etc. The horse in the horse riding test is also problematic. There is a weird piece sticking out, and the horse
  seem to have no eyes. Why you didn't build the horse from the game mob? The rider has a weird glow and outline maybe
  from cinematic look. Just use natural cinematic look." What it set: **the horse is the game's horse** (never a design
  of this module's own); **the look is `natural` and nothing glows** (section 8); **riding is filmed as the reference
  films it: riders dodge, strike and are knocked from their horses** (section 6).
- **2026-11-27, on round 01's third bundle** (word for word): "horse riding looks mostly good. I don't want this white
  piece on the horse head, and the horse should be about 50% bigger." The white piece is the stripe the game's model
  draws down the face for marking 1 (`src/horseModel.js`, `blaze`): `createRideHorse` leaves it off unless
  `blaze: true` (the marking's white stockings stay). Then: "change the code in a way that makes future horse size
  adjustment easier because different armies may have different size of horse and we want horse size to be
  adjustable", and "Make the horses have a few different sizes in the horse riding test". What it set: **a horse's size
  is a parameter everything follows** (the next section); the test rides three sizes.

## A horse of any size

The user, 2026-11-27, on round 01's bundle: "I don't want this white piece on the horse head, and the horse should be
about 50% bigger"; then "change the code in a way that makes future horse size adjustment easier because different
armies may have different size of horse and we want horse size to be adjustable"; then "Make the horses have a few
different sizes in the horse riding test".

**The call.** A horse's size is the scale of the game's model (`src/horseModel.js`: 1 is the horse as the game draws
it; round 01 rode 1.12; the module's default, `HORSE_SIZE`, is 1.68, the user's "about 50% bigger"; **a horse soldiers
must get onto in a hurry is 1.42 or smaller**, below):

```js
const big = R.createRideHorse({ name: 'horseYul', coat: 'brown', marking: 1, size: 1.9 });   // each horse its own size
const route = R.ridePath(keys, { horse: big, groundAt });          // the route takes its horse's size (a mismatch throws)
const v = R.sharedSpeed([big, small], 'gallop');                     // one speed at which both gallop (or it throws)
const lane = R.passLane(big, small);                                 // how far apart two riders' lines must be to pass
const slots = R.wedge(10, { horses });                               // a troop spaced in its biggest horse's lengths
const m = R.mountMeasure(big, rider);                                // heights for a lens: ears, saddle, chest, eyes, head
```

**The range**: 0.8 to 1.95 of the game's horse for the cast's riders (legs 0.75 m, 2.1 m tall; `SIZE_RANGE`). Under it
his feet hang at the horse's knees; over it his thighs end inside the barrel's width and no pad lets his shins hang
clear of it. Outside the range `createRideHorse` and `ridePath` throw and say which; `seatPlan` throws for a rider of
other proportions on a horse too wide for him; `sharedSpeed` throws for horses too far apart in size to take one gait
at one speed (0.8 and 1.9 cannot gallop together).

**What follows the size by itself** (each worked in one place in `cineRide.js`):

| What | How | 1.4 | 1.68 | 1.9 |
| --- | --- | --- | --- | --- |
| The horse | the game's model scaled; legs, reach, hoof planting, `clear`, `lift`, the sit of a start and a stop | saddle top 1.96 m (round 01: 1.59) | 2.53 m | 2.88 m |
| Each gait | the reference's frames a stride at every size; speed and stride `size / 1.12` times the table's (`gaitSpeed`, `strideLength`, `gaitBand`) | gallop 14.4 m/s, 5.75 m | 17.25 m/s, 6.9 m | 19.5 m/s, 7.8 m |
| A turn's lean, a stop's sit, the neck's carry | read from the speed over `size / 1.12` (`paceOf`): the reference's 30 degrees at every size | | | |
| The saddle | the game's, at the size it fits the cast's rider (`SADDLE_SIZE`, 1.12) | no pad | pad 19 cm | pad 25 cm |
| The seat (`seatPlan`) | the thigh out from the hip 8 degrees under level, 12-29 forward; the shin hangs out from the vertical just enough to clear the barrel's edge (a boot may press 4 cm on it); over 30 degrees, the saddle goes up on a pad | shins out 13 deg | 22 deg | 28 deg |
| Reins, stirrups | from the bits to the fists (where the rider's hands are is his: 0.34 m over the saddle); the stirrups under his feet | | | |
| Lanes, troops | `passLane` (barrels, riders' feet and a hand between), `wedge` in lengths of the biggest horse | two of 1.4: 1.64 m | two of 1.68: 1.78 m | two of 1.9: 1.88 m; a 1.9 and a 1.4: 1.72 m |
| Dust | puff size and height times `size / 1.12` | | | |
| A fall | from wherever this saddle is: gravity decides | 19-21 frames | 22 frames | (none falls from one in the test) |
| The audit, `check-film-horses` | speeds (a gallop, a trot), a hoof on a man on the ground, a troop's spacing in the horse's own; a rider's seat, hands, reins and feet in his | | | |

**What a film-maker must still look at**:

- **Lenses.** A lens typed in metres for one size crops another. Place each from `mountMeasure` (the test's moves do:
  a close shot on a rider looks at `m.eyes`; a shot of a gait travels 2.2-2.6 times `m.head` off the line and looks at 0.53 of it; a group is framed in
  lengths of its biggest horse) and look at the frames.
- **The seat of the cast's rider on a big horse.** On round 01's horse his legs hang down the barrel's sides; from
  about 1.3 up the barrel is wider than his thighs reach and his shins hang out over its edge, more the bigger the
  horse (22 degrees on 1.68, 28 on 1.9), on a pad that raises him (19 and 25 cm). From the side his feet reach only to
  the barrel's top: he sits ON a big horse, not round it. This is the cost of a blocky rider on a wide blocky barrel.
- **A blow from a high saddle at a man on foot.** From a horse of 1.9 a level arm passes over a standing man's head; the
  rider leans out of the saddle and cuts down onto the man's helmet (the test's Act VIII). Aim it at what it meets.
- **A blow between riders on different horses**: the blade goes down or up to the other's board (the test's
  `solveBlow`), and never closer than `passLane`: where the blade cannot reach across it, the rider leans out.
- **Horses of different sizes side by side** at one speed take different gaits or different strides: the module
  keeps each horse's own frames a stride, so the bigger one covers more ground each stride; at a speed where the small
  one gallops, the big one may still canter (the test's first beat). Choose the speed with `sharedSpeed`.
- **The set**: horses half as big again gallop half as fast again; the test's field grew from 96 to 144 m across.

## 1. The reference, read at 30 frames a second

`outputs/references/horse-archery/` (*Mounts of Mayhem*; `frames30/<mm>m<ss>s.jpg`, one sheet a second). The whole
reading, with how each number was taken and what was not read: `outputs/skill-tests/horse-riding/round-01/REFERENCE.md`.
Craft only: every horse, rider and piece of tack in a film is this project's own design.

**The gallop, frame by frame** (77.60-78.57 s, a still wide lens, the horse side-on; frame n is 77.600 + n/30):

| Frame | Hind legs | Fore legs | Body |
| --- | --- | --- | --- |
| 5 | carried, folded under the belly | carried, folded | level, highest |
| 6 | **both on the ground**, near vertical, 10-15 degrees apart | lifted, folded at the knee | nose up 5-8 degrees, the croup low |
| 7-8 | on the ground, going back to 35-40 degrees, pushing | reaching forward, the leader 20-30 degrees ahead of the other | long and level |
| 9-10 | leaving, trailing straight behind | **the first, then both on the ground** | turning nose down |
| 11-13 | swinging forward, folded | on the ground, vertical, then leaning back, pushing off | nose down 10-15 degrees, the croup high |
| 14-17 | **all four off the ground**, folded and gathered under the belly | the same | level, **highest: 4 frames** |
| 18 | on the ground again | folded | nose up |

| Measure | The reference |
| --- | --- |
| One stride | **12 frames (0.40 s)**, about 5.1 m, 2.2 horse lengths, at about 12.7 m/s |
| Order | the two hinds 1-2 frames apart, then the two fores 1-2 frames apart, then the air |
| On the ground | a hind 3-4 frames, a fore 4-5 |
| In the air | **4 frames**, gathered (a real horse: about 2.5) |
| The legs | **two pieces**: they fold at the knee and the hock when carried, and are straight when they bear weight |
| The body | nose up 5-8 degrees as the hinds land, nose down 10-15 as the fores leave, 15-20 cm higher in the air |
| Neck, head, tail | the neck about 45 degrees forward, giving against the pitch; the tail straight out behind as one bar |
| The rider | seated the whole stride, 10-20 degrees forward, fists low before the belly, **the reins two straight lines from the bit to the fists on every frame**, the knee bent about 90 degrees |
| In the frame | horse and rider 27% of the frame's height in the wide; 60-80% from ahead; a rider's head and shoulders 70% in a close shot |

Elsewhere in it: a walking hoof stays on its spot 6-10 frames or more while the leg turns over it (4.6-6.0 s); a
rider's head in a close shot rises and falls once a stride, about 0.2 m, the lens riding with half of it (13.0-14.0 s);
a turn at speed leans horse and rider as one line about 30 degrees, 180 degrees round in about 17 frames
(17.20-17.77 s); a rear is 55-60 degrees, held 14 frames or more, down in 6-7, the rider's back near upright
(24.0-25.0 s); a rider who shoots keeps the upper body still while the seat rides the stride (38.8-39.8 s); a charge is
eight to ten riders 1-2 lengths apart, staggered in depth, nobody in step, in shots of 0.7-1.7 s (29.1-34.1 s).

## 2. The gaits (`GAITS`, `gaitAt`, `strideTime`)

The speed picks the gait; nobody sets a gait, a phase or a yaw by hand. Phase is a share of one stride, 0 = the left
hind lands. Walk, trot and canter are a horse's own (any riding manual); the gallop is the reference's.

| Gait | At home at | A stride | Each leg lands at (LH, LF, RH, RF) | On the ground | No hoof down | A stride's length |
| --- | --- | --- | --- | --- | --- | --- |
| walk | 1.7 m/s | 1.05 s, 31 frames | 0, 0.25, 0.5, 0.75: four even beats | 0.62 of the stride: never fewer than two hooves down | never | 1.8 m |
| trot | 3.8 | 0.68 s, 20 | 0, 0.5, 0.5, 0: diagonal pairs | 0.40 | twice, 2 frames each | 2.6 m |
| canter (right lead) | 6.5 | 0.50 s, 15 | 0, 0.30, 0.30, 0.55: three beats | 0.34 | once, 2 frames | 3.25 m |
| gallop | 11.5 | 0.40 s, 12 | 0, 0.30, 0.10, 0.42: hinds, fores | fore 0.31, hind 0.26 | once, 3 frames, gathered | 4.6 m |

The table is for a horse of 1.12 (`GAIT_SIZE`, the reference's beside its rider). **A horse of size k takes each gait in
the same frames a stride, k / 1.12 times as fast, with strides k / 1.12 times as long** (`gaitSpeed`, `strideLength`):
on the module's default 1.68 the walk is 2.55 m/s and 2.7 m a stride, the trot 5.7 and 3.9, the canter 9.75 and 4.9,
the gallop 17.25 m/s and 6.9 m. One gait becomes the next as the speed passes 0.12-0.9, 2.3-2.9, 4.9-5.6 and 8.2-9.4
m/s times k / 1.12 (`GAIT_BANDS`, `gaitBand`): a change of speed over 0.6 s changes the gait inside two strides. Keep a
gallop under 14 m/s times k / 1.12 (the table's end) and a troop's inside riders over 9.4 times k / 1.12 in a wheel, or
they fall to a canter. Horses of different sizes keep one gait at one speed only where their bands overlap
(`sharedSpeed`).

**A stride is as long as the speed times its time, and a planted hoof does not move.** Every footfall is a record
(`path.stances[leg]`: when it lands, when it lifts, where it stands), and the hoof is at that place on every frame
between. On the drawn horse at every gait: 0.0 cm of slide a frame, 0.0 cm off the ground.

**The body is carried by the legs**, never by a sine. Each end rides as high as the legs under it reach: low when a
hoof lands far ahead and when it leaves far behind, eased down to that and up from it while the leg is carried. So the
croup is low as the hinds land (nose up), the shoulders low as the fores leave (nose down), and the body is highest
with no hoof down, which is what the reference's horse does. `lift` adds only 3-8 cm on top.

## 3. The recipe, by call

```js
import * as R from './cineRide.js';

// 1. a horse: THE GAME'S HORSE (createHorseModel, src/horseModel.js): its head, eyes, ears, mane, tail, body, saddle,
//    bridle and textures as the game draws them. Seven coats (R.HORSE_COATS) and the game's five markings (0-4).
//    Its legs are the model's own boxes cut in two at a knee or a hock (the same texture): nothing else is added but
//    stirrups on leathers and reins that run to the rider's fists.
const horse = R.createRideHorse({ name: 'horseYul', coat: 'brown', marking: 1, size: 1.68 });   // size: "A horse of any size"
scene.add(horse);                       // not in the director's cast: hide every horse in the film's reset(t)

// 2. a route: be there then. The curve is smooth (a turn is an arc); two keys at one place are a halt.
//    stop: true = the horse is still at that key. A route runs on 1.2 s past its ends by itself.
//    { horse }: the route takes the horse's size, and the speed picks the gait for that size (a gallop on 1.68 is 17 m/s).
const path = R.ridePath([[0, -24, 24, { stop: true }], [.5, -24, 24], [2.1, -6, 24], [3.1, 9, 18], [3.7, 12, 9],
  [4.4, 6, 1.5], [5.2, -7.5, .75], [6.3, -18, .9, { stop: true }], [8.7, -18, .9]],
  { horse, groundAt, skids: [[5.5, 6.3]], rears: [{ at: 7.0, up: 9, hold: 16, down: 7 }] });

// 3. a rider on it: any rigged figure (the cast kit's person(), ironFigure.makeFigure)
const mount = R.createMount(horse, rider, q => { const { x, z, yaw, ...rest } = q; director.act(rider, { x, z, yaw, phase: 0, stride: 0 }, tNow, rest); });

// 4. every frame
mount.ride(path.at(t), { path });                                   // reins in both fists; rises to the trot; sits the rest
mount.ride(path.at(t), { path, hands: 'left', extra: swordArm });   // both reins in the left fist, the right arm the film's
```

What `path.at(t)` holds is on the function (`ridePath`): place, heading, speed, turn, lean, every hoof, the height of
the shoulders and of the hips, the pitch, the neck, head, ears, mane and tail (each a frame or two behind the body).

| Wanted | Call |
| --- | --- |
| A start that gathers and pushes off | a key with `stop: true`, held 0.5 s, then keys that reach the gallop in 1.5-2 s (on 1.12: 11 m/s, 12 m in 1.6 s; on a horse of size k, k / 1.12 of both). The croup sinks 6 frames before the first stride |
| A turn that leans in | keys on an arc; on 1.12 at 10 m/s on a 6 m circle the lean is the limit, 30 degrees (on size k: k / 1.12 the speed and the circle). The inside legs are shorter by themselves |
| A stop that sits back | a last key with `stop: true` about 7 m (times k / 1.12) and 1.1 s after the gallop, `skids: [[t0, t1]]` for the last 0.8 s: the hinds slide under the body, the forelegs brace a hand ahead, the croup is 25 cm (times k / 1.12) down, the rider leans back |
| A rear | `rears: [{ at, up: 9, hold: 16, down: 7 }]` (frames) on a horse that stands: 52-57 degrees on its hind hooves, the forelegs folded and pawing, down onto the same spots |
| The seat by hand | `style: 'seat' | 'rise'`; `steady: 0..1` stands the rider in the stirrups (section 5); `stand: 0-.2` (m, 2026-12-11) raises his hips that far over the sitting seat, the legs straightening in the stirrups: a man standing in them on a horse that stands, looking far (the audit allows +20 cm) |
| Hands | `hands: 'reins'` (a rein in each fist), `'left'` (both in the left: a weapon in the right), `'knot'` (the reins knotted on the neck, the right hand on the knot: a horse-archer between shots), `'none'` (both hands busy: reins on the knot) |
| A horse with nobody on it | `horse.pose(path.at(t))`: the reins lie on the neck, the stirrups hang |
| Each horse its own stride | `tempo: 0.96-1.04` on a troop's routes; `phase` for where in the stride it starts; `lead: 'L'` for the other lead |
| The stride as a table | `R.strideTable(path, t)`: frames each hoof is down, frames in the air, the stride's length |

**The rider** (`seatRider`, `finishSeat`, which `mount` calls): the hips are on the saddle's top (the thighs'
underside on it), over its middle, and turn and lean with the horse; each leg is solved from the hip to the ankle that
`seatPlan` puts beside the barrel for this horse's size and this rider's legs, with the knee where the plan has it (out
and forward), so the legs are round the barrel when the horse pitches, leans or rears; the shins hang down the sides
(on a horse too wide for them, out over its edge: "A horse of any size"); the stirrups are under the feet on their leathers; the fists are low before the belly and the reins
run straight from the bit rings to them; the back leans 2 degrees at the walk, 6 at the trot, 9 at the canter, 17 at
the gallop, back in a stop, and stays near upright in a rear; the head stays level.

## 4. Dust (`dustEvents`)

`R.dustEvents(path, { from, to, amount })` gives `cineActing.createDust` a puff where each hoof comes down (none at
the walk's pace to speak of, 6 pieces at the gallop) and a spray ahead of the hinds while they slide. Make the dust
in the ground's own colours: the test has a pale one for dry earth and a second, darker and smaller, for clods.

## 5. Shooting and striking from the saddle

A rider's archery is `cineArchery.js`'s archer on a body the horse moves (`ARCHERY.md` section 9):

```js
const archer = AR.createArcher(rider, { hand: 'L', root: scene, cant: 46 * Math.PI / 180, pose: q => mount.put(q) });
const steadyAt = s => smooth(tDraw - .4, tDraw - .07, s) * (1 - smooth(tLoose + .13, tLoose + .47, s));
const body = s => { const st = path.at(s); horse.pose(st); return mount.keys(st, { hands: 'none', steady: steadyAt(s), path, extra: { twist: .5 } }); };
const tLoose = AR.releaseAt(R.smoothMoment(path, tWanted));          // the top of the stride: no hoof down
const seq = archer.shots([{ release: tLoose, target, speed: R.looseSpeed(path.at(tLoose), from, to), bodyAt: body, waiting: 0,
  stick: { part: mark, box, poseAt: () => {}, sink: .09 }, beats: { take: false, set: 10, hold: 12 } }]);
// every frame: seq.at(t, body(t))        between shots in another scene: archer.carry({ ...mount.keys(st, { hands: 'knot' }), armL: [.25, -.12], elbowL: 1.15 })
```

- **The draw is steady over the moving horse**: `steady` stands the rider in the stirrups, the hips six tenths of the
  way up to where the saddle is highest in the stride, never under the saddle.
- **Loose at the top of the stride** (`smoothMoment`): the middle of the time in the air. To put a release on a
  wanted frame, give the route the `phase` that puts 0.87 of a stride there (the test does).
- **The bow hand's side**: a bow in the left hand shoots to the left, 40 to 150 degrees off the horse's line: abeam,
  ahead of abeam, and **the shot to the rear** (the test: 75 and 150 degrees). A target nearer the line than that:
  "Known limits". `R.clearOfHorse(horse, a, b)` says how near a line comes to the neck and the head.
- **The arrow leaves at the horse's speed plus its own** (`looseSpeed`): 52 m/s to the side, 63 ahead, 41 behind.
- **An arrow into a rider** is a shot whose `stick` is his body (`...AR.bodyBox(him, 'chest', { armour: .03 })`) and
  whose `target` and `poseAt` pose him and his horse at the time they are asked for: the arrow is 10 cm in his chest
  on the frame it arrives and stays in him as he falls (section 6).
- **A blow from the saddle**: reins in the left fist (`hands: 'left'`), the right arm from four poses made once with
  `cineActing.reach` (carried upright; wound up over the shoulder in 9 frames; out to the sword side on a straight arm
  in 3, the blade on the arm's line; carried through behind), laid over the seat as `extra`. **The blade is held out
  across what it meets and ridden into it; it is never pointed at a board or a man.** Where it lands is solved, not
  typed: on the frame of the blow the other man (on foot, or a rider on his own route) is moved until
  `cineSwordFight.contact` reads 0-3 cm past a board's face or 3-7 cm in a body, with what is struck two thirds of the
  way along the blade (the test's `solveBlow`: two riders close at 23 m/s on horses of 1.12, 0.77 m a frame, and at 33 m/s, 1.1 m a frame, on a 1.9 and a 1.4: so the frame alone cannot
  place them). Riders pass a lane apart (`passLane`: 1.38 m for two horses of 1.12, 1.78 for two of 1.68, 1.72 for a 1.9
  and a 1.4), each with the other on his sword side: a horse does not pass through a horse, and the solver never brings
  them nearer than that; where the blade cannot reach across it (two saddles at different heights) the rider leans out.
- **What a blow does** (`SWORD_FIGHT.md`, "What a blow does"): a blade that reaches a body ends a regular soldier. On foot he
  goes down where he stands (`cineActing.collapse`, kind `'back'`: no frame of it in the air); in a saddle he comes
  off his horse (section 6, `'side'`). A sword does not throw a man through the air. A heavy blow on a shield at the
  speed two riders close can knock a rider out of his saddle (section 6, `'back'`), and so can a horse's shoulder a
  man on foot (`cineSwordFight.knockdown`: a shove throws, a blade does not).
- **Dodging**: `mount.ride(st, { path, extra: R.duckKeys(k, side) })` takes a rider's head and shoulders down beside
  his horse's neck (k 0..1: down in 6 frames, lowest 3-4, up in 8-10, as the reference's rider at 13.30-13.97 s), his
  hips still in the saddle. The arrow is a real shot aimed where his head was; give it a target beyond him (the
  ground 20 m ahead) and look at the frames it passes on.

**The size soldiers can vault onto.** Round 03 gave the module a soldier's quick mount ("In a hurry", below); a vault
reaches a saddle no higher than a horse of about 1.47's for the cast's figure, less for a shorter one. The user, 2026-11-27
(about 19:05, through the lead): **"you can make the northern horses a bit smaller"**. So the test film's table is now
north 1.42 (every trooper's horse: the largest every northern soldier, 0.97-1.03 tall, vaults onto with a margin; a 0.97 is
refused from 1.45, the cast's 1.0 from 1.48; the calm mount, slower, reaches less: 1.41 for a 0.97, 1.435 for a 1.0), the
captain's 1.65 (a
commander's tall horse nobody vaults onto: he gets off it, calmly and in a hurry) and south 1.22. The module's default
stays 1.68 (other films call it without a size); an army whose soldiers mount in a hurry names 1.42 or less.

## Getting on and off (`getOn`, `getOff`, `mountPlan`)

The user, 2026-11-27, on the bundle with three sizes of horse: "add getting on and off the horse to the horse riding
test theater mode. Otherwise horse riding looks good." **The trailer shows neither** (it was read at 2 frames a second
over its whole length, 0-116 s, and frame by frame where it rides: every rider is already mounted; scene 23 is a line
of mounted riders). So they are judged by a real mount and dismount: from the foot in the stirrup to seated about 2-3 s,
the leg swung over the croup, down the near side with a hand on the saddle, the knees giving on landing.

```js
const on = R.getOn(horse, rider, path, { at, groundAt, step: 0 });   // path: the horse's route, standing while he climbs
// walk him to on.spot (turned to on.yaw) with a cineGait route that ends at `at`; then every frame until on.seated:
const q = on(t); if (q) { pose(rider, q); on.finish(q); } else mount.ride(path.at(t), { path });   // (on(t) poses the horse too, under his weight)
const off = R.getOff(horse, rider, path, { at, groundAt });            // from `at` on: off(t) -> keys, off.finish(q)
```

- **How he gets up is worked from the horse's size and his legs** (`mountPlan`): his foot goes 0.7 m up into the near
  stirrup let down for it (times his legs / 0.75); standing in it his hips are 1.49 m up; to swing the leg over he needs
  them 5 cm over the saddle's top, and his arms lift him the rest, 0.6 m at most. A horse of 1.12 asks 0.15 m of them, a
  horse of 1.4 0.52 m (a press-up on the saddle).
- **The module refuses a mount onto a horse bigger than about 1.43 without a step** (for the cast's rider, legs 0.75 m;
  shorter legs, a smaller horse). `getOn` throws and names the step it needs ("needs a step of 0.49 m" for a 1.68, 0.84 m
  for a 1.9); it never floats a man up. A film that puts a rider on a bigger horse does one of these, on screen: a
  **mounting block or a rock** beside the horse, put in the set and passed as `step` (its height over the ground; he
  walks up onto it first; `getOn` takes it, but no film or test has climbed from one yet: look at every frame); **a leg up from another man** (a second figure, hands cupped under his bent knee, lifting him
  the rest: not in the module yet, so it is staged by hand and looked at frame by frame); or **a smaller horse** (the test
  mounts a southern 1.22 and dismounts the captain's 1.65; round 02: a 1.4 and a 1.9). Getting off needs no step: he hangs from the saddle's edge and drops the rest.
- **Getting on, in frames**: the near hand to the saddle's front (the reins in it), the other to its near side (8); the
  near foot up into the stirrup (8); a crouch on the far leg, the anticipation (6); the spring off it that stands him in
  the stirrup (10); his arms lift him over the saddle, the stirrup coming up with his foot (6-20, by the lift); the far
  leg back and over the croup, nearly straight, knee up, while he turns to face the way the horse faces (14); down into
  the saddle, the far foot to its stirrup, the reins gathered (8). He faces the horse's tail as he starts (his knees
  bend along its side, never into it). The horse takes his weight: a dip and a lean toward him, its head up, an ear
  back (`on.horse`).
- **Getting off**: leaning forward, both hands to the saddle's front, the far foot out (8); the far leg back over the
  croup as he turns to the horse's side (14); out from the saddle's edge, then down its side on straight arms, his feet
  out from the barrel (10 frames and 16 a metre); if his soles are still over the ground when his arms are straight (a
  horse of 1.68: 0.34 m, 1.9: 0.73 m; `off.drop`) he pushes off and drops in gravity's time; the knees give, he comes up,
  turns to the horse's head with the reins in his near hand at its shoulder.
- **What he carries** is put away first (the test hides a board and a sword over the cut: slung, not in his hands).
- **Where the lens stands.** He faces the tail as he climbs, so a lens ahead of the horse sees only his back (the test's
  first build). The climb is filmed from the near side a little behind the saddle at about his chest height (a
  three-quarter of his face, about 43 degrees off it), wide enough to hold his feet on the ground and his head pressed up
  over the saddle (0-3.9 m for a 1.4: the test's `onSeat`); if one lens cannot hold both the foot at the stirrup and the
  leg over the croup, cut once inside the action, on the spring. Getting off is filmed from the near side ahead of the
  saddle, wide enough to hold his head while he still sits a big horse (the picture's top 0.8 m over it) and while he
  hangs from its saddle (his hands at its top). Look at the frames on the page's own figures: the box figures' strips let
  a head out of the picture twice.
- **Coats near the lens** (the lead, 2026-11-27, on the third build: "the black-coated horses are flat black shapes with no eye,
  no joint and no saddle to be read"). On its shaded side a black, dark-brown or brown horse close to the lens is a cut-out,
  and a rider's hands on its saddle are lost against it. A film gives the horses it films close on their shaded side a coat
  that holds detail in shade (the game's chestnut, creamy, gray or white) and keeps black for horses in the sun or far off;
  the coats go in the film's one table beside the sizes (the test: `HORSES.coats`). Never a light the scene does not have.
- **The audit reads it** (`auditRide`, the rider's `userData.onoff`): `hand-in-air` (a fist 12 cm from what it holds),
  `foot-off-stirrup` (10 cm while it bears his weight), `through-horse` (hips, chest, knees, feet 4 cm in the barrel),
  `hips-jump` (25 cm in one frame). A rider walking up (`userData.afoot`) is not read as riding.
- **Known limits**: from the near (left) side only; no step, block or leg up in the module's test (so no mount onto the
  captain's 1.65);
  the horse shifts its weight but does not take a step; the far stirrup hangs at rest until his far foot finds it;
  the box figures' study and the unit tests read joints, not the picture.

## In a hurry: the quick mount and dismount (`getOn` / `getOff` with `{ quick: true }`, `quickPlan`, `QUICK`)

The user, 2026-11-27 (about 17:45), word for word: "horse riding is mostly good. add a quick version of getting on and
off the horse. Currently the getting on and off horse is fine but it is how people do it when there is nothing urgent.
Have a fast hop on and off the horse version to represent the way soldiers do it at war time". The calm mount and
dismount above stay as they are; these are the soldier's who has no time. **The trailer shows no mount at all**, so they
are built on how cavalry and vaulters do it: the cavalry manual's vault (1860s: "seize the mane with the left hand ...
raise yourself lightly on the two wrists, the body straight; pass the right leg extended over the croup of the horse,
without touching him"; off the same way, landing "lightly on the toes, bending the knees a little"), the vaulter's
vault-on (run in beside the horse's shoulder, the hands on the grips, a jump off both feet, the right leg swung up at
once, down erect in the seat), and gravity: a real running mount takes about 0.6-1.2 s from the hand on the saddle to
seated on a horse whose saddle is at a man's chest; on the film's horses, whose saddles are higher against the cast's
figure, it takes as long as his spring and his arms need (below).

```js
const on = R.getOn(horse, rider, path, { at, quick: true, from, back, out, groundAt });   // at: his hands on the saddle; from: he is running in
const q = on(t); if (q) { pose(rider, q); on.finish(q); } else if (t >= on.seated) mount.ride(path.at(t), { path }); else rider.visible = false;
const off = R.getOff(horse, rider, path, { at, quick: true, armed: true, run: { speed: 4.6 }, groundAt });   // from `at` on, for ever: off.track(t)
// riding in with his sword out before `at`: q = mount.keys(st, { hands: 'left', path }); q.ikR = R.armedCarry(rider, q._seat.hipsW, st.yaw).toArray(); mount.put(q)
```

- **Getting on** (`quickOn`): he runs in beside the horse from behind its shoulder and out from it (his own steps: each
  foot still on its spot while it bears weight; `back`, `out`), his hands go to the saddle's front (the reins in that
  hand) and its near back corner as his last step gathers him, both feet come down together (1 frame), a crouch (3: the
  anticipation), the push off both feet (3), and **he rises on his arms at the rate gravity allows**: his legs' spring
  lifts his hips 0.55 m (a fit man's jump from a run; `QUICK.spring`, for legs of 0.75 m), his arms carry at most 60% of
  his weight (`QUICK.arms`), so the rise slows by at least 40% of gravity and reaches 1.375 m over standing at most. The
  right leg swings up behind him as he rises, outside the horse, and over the croup as he turns to face forward (9), and
  he is down in the seat (3). No foot in a stirrup. The horse leans and dips under his pull, its head up, an ear back
  (`on.horse`), and goes the moment he is seated: lay its route so it starts at `on.seated`.
- **The sizes it takes** (`quickPlan`; the cast's rider): a vault reaches a saddle no higher than about 1.47's. His hips
  must rise from 0.78 m (standing) to 5 cm over the saddle:

  | Horse | Saddle top | His hips rise | His arms carry | From the ground to the top | Hands on the saddle to seated |
  | --- | --- | --- | --- | --- | --- |
  | 1.12 | 1.59 m | 0.86 m | 36% | 15.7 frames | 35 frames (1.17 s) |
  | 1.22 (the test's south) | 1.72 m | 0.99 m | 45% | 18.1 frames | 37 frames (1.24 s) |
  | 1.4 | 1.96 m | 1.23 m | 55% | 22.5 frames | 41 frames (1.37 s; the calm mount: 2.6 s) |
  | 1.42 (the test's north) | 2.00 m | 1.26 m | 56% | 23.1 frames | 42 frames (1.40 s) |
  | 1.45 | 2.07 m | 1.33 m | 59% | 24.4 frames | (the calm mount refuses it) |
  | 1.68 | 2.53 m | 1.79 m | refused: "needs a step of 0.42 m" | | |
  | 1.9 | 2.88 m | 2.15 m | refused: a step of 0.77 m | | |

  So the vault takes a slightly bigger horse than the calm climb does (1.47 against 1.43), and nothing over it: a 1.68 or
  a 1.9 needs a step (a bank, a block: `step`), the calm mount with its step, or a smaller horse. It never floats a man up.
  **A shorter soldier reaches less** (his legs give the spring): 0.97 tall, 1.44 at most; 1.03 tall, 1.49. The test film's
  north was 1.68 and could not be vaulted onto; the user: "you can make the northern horses a bit smaller": it is now 1.42,
  the largest every northern soldier vaults onto with a margin ("A horse of any size").
- **Onto a moving horse**: he runs beside it at its speed; the horse may walk (the test's second rider: 1.9 m/s), not
  trot: his feet are down for 6 frames and his hips may pass 0.3 m each way over them (`QUICK.takeoff`): at a trot of
  4.75 m/s it throws ("as he springs").
- **Getting off** (`quickOff`): both hands to the saddle's front and the feet out of the stirrups (3 frames), up on his
  arms (4), the right leg back over the croup as he half turns (7); his hips are carried with the saddle all that time
  (a horse that pulls up hard skids, and the saddle with it). From a horse whose saddle is high he **slides down its side
  on his near hand** (his arm carries half of him) until his soles are within 1.5 m of the ground (`QUICK.drop`): 0.29 m
  from a 1.68, 0.17 m from the captain's 1.65 pulling up in the test (its quarters lower), 0.65 m from a 1.9; then he lets go and **drops in gravity's time** at the speed the horse gave
  him and a push out from it, **lands with his knees giving** (his hips go on down at the speed he lands with and stop in
  10-26 cm), and **runs on**: his own steps from the first frame, easing in half a second to `run.speed` along `run.yaw`
  (by default the horse's way, turned 0.22 rad out from it). The reins are left on the horse's neck; the horse stops, or
  goes on, by its own route.
- **He lets go only at a speed he can land and run at**: 6.5 m/s at most (`QUICK.run`); faster, it throws ("would land
  at"). The test lets its riders go at the first frame of the pull-up the horse is under 5.4 m/s (a hard run, not a
  sprint): 1.0-1.15 s from his first move to his feet on the ground (a 1.42; the captain's 1.65), the horse stopping
  0.9-1.15 s after he lands.
- **Armed** (`{ armed: true }`): his sword hand never takes the saddle; it is carried up before his right shoulder, clear
  of the horse, from the first frame, and held out ready as he runs (`armedCarry`, which a film also uses to ride him in
  with the blade up, so nothing pops at `at`). The left hand does the work on the pommel.
- **The audit reads them** (`auditRide`, the rider's `userData.onoff` with `quick`): as for the calm ones, `hand-in-air`
  and `through-horse`; and `foot-slide` (a foot that bears his weight 5 cm from where it was put, or moving 3 cm in a
  frame), `no-gravity` (his hips through the air speeding up or slowing at a rate gravity and his arms cannot make:
  within 20%), `stiff-landing` (knees that give less than 6 cm in the 6 frames after he lands), `too-fast` (on foot faster
  than 7.2 m/s), and `hips-jump` read as a change of speed (3 m/s in one frame; against the saddle while he holds it).
- **Filming them**: from the near side, wide enough for the run in, the spring and the leg over at once (the test's
  first mount: the standing man's feet to the seated man's head, 8.2 m off); the second, nearer (6.8 m), travels with
  the walking horse. A dismount from a horse that comes in at a gallop: the lens travels with the horse, settles where
  he will let go, then turns with him as he runs. Hold his feet in the picture through the landing.
- **Known limits**: from the near (left) side only; over the croup only (not the neck); no foot used as a step in a
  stirrup in passing (a stirrup step would reach a little higher: about 1.5 on these numbers); not onto a trotting or
  cantering horse; the numbers of `QUICK` are a fit man's, estimated, not measured on anyone; his run on foot is the
  module's own simple steps (no arm swing of cineGait's, no turn), and the film decides where he goes after.

## 6. Knocked from a horse (`unseat`, `finishFall`)

```js
const fall = R.unseat(horse, rider, path, { at: tStruck, kind: 'back' | 'side', side: -1, groundAt, seat: { hands: 'none', extra: guard } });
// every frame:
horse.pose(path.at(t));                                             // the horse runs on with nobody on it
if (t < fall.at) mount.ride(path.at(t), { path, ...seat }); else { const q = fall(t); poseRider(q); R.finishFall(rider, q); }
```

- **It is a fall, not a throw.** He leaves the saddle on the frame he is struck, drops under gravity (18-20 frames
  from a saddle 1.6 m up, round 01's 1.12; 19-21 from 2.0 m, a horse of 1.4; 22 from 2.5 m, 1.68), turns as he drops, lands, slides or rolls, and lies still: `fall.at`, `fall.land`,
  `fall.rest`, `fall.spot`, `fall.vel`, and `fall.events` for dust and sound at the landing.
- `'back'`: a heavy blow on his shield or his guard. Back over the croup, onto his back, a slide of half a second; he
  keeps none of the horse's speed, so the horse is 6 m on by the time he lands.
- `'side'`: an arrow, or a blade that reached him. He tips off the side he is given, keeps most of the horse's speed,
  rolls once over along the ground with his arms folded in, and lies on his back with his arms out flat, 1-2 m to the
  side of the line the horse ran on, clear of its hooves.
- **He stays down.** Nobody who is knocked off gets up in the reference, and a body is still lying there 1.5 s later.
- **What he held leaves his hand**: hide the prop in the fist from 2-3 frames after the blow and let a copy fall from
  where the fist was, turning flat as it drops, and lie where it lands (`dropProp` in the test's moves). A shield is
  strapped to the arm and stays.
- **Declare the fall to the audit**: `fallen: [{ name, fig, from: fall.at, until }]` and, on his horse's mount,
  `riderUntil: fall.at` (section 9: `up-again`, `dead-stop`, `under-hooves`).
- **Film it so the fall is on screen**: cut to a lens that stands at the place 6-10 frames after the blow, low and
  side-on, so he lands in the picture 10 frames later, slides, and lies while both horses leave it; then the ground
  with him on it and his horse far off (the reference's scene 18).

## 7. A troop (`wedge`, `troopKeys`)

```js
const slots = R.wedge(10, { horses });   // rows of 1, 2, 3, 4; gap and depth in lengths of the biggest horse (1.08 and 1.41 by default: 2.6 and 3.4 m on 1.12); each slot has a phase
const paths = R.troopKeys(leadKeys, slots, { groundAt, size }).map((keys, i) => R.ridePath(keys, { horse: horses[i], groundAt, phase: slots[i].phase, tempo: ... }));
```

Each rider rides the leader's curve at its own place, so the troop turns as a body and the outside riders go faster
(on a 22 m circle with riders 3.75 m either side: 9.6 to 13.6 m/s for a leader at 11.6, on horses of 1.12; on size k, k / 1.12 the circle, the spacing and the speeds). Neighbours start a quarter of
a stride apart or more. **A charge for `army-rush-battle`**: the front rank as real riders from `troopKeys` with a
line of slots (`{ right: i * 2.2, back: jitter }`), `dustEvents` for each, the far ranks as cheaper copies (below).

**What a frame costs.** The game's horse is about 40 draw calls (its model's boxes, the split legs, the tack). A
cast-kit rider is about 190 (one for each face of each box). The test gives the troop's riders one draw call a piece (`cheapen` in
`horseRidingFilm.js`: each face keeps its mean colour as a vertex colour and loses its pixels; the head and the face
stay); pose and draw only who a shot shows.

## 8. Light and cameras for riding

**The look is `natural`, and nothing glows.** `look: { name: 'natural', time: 'day', sun, subject }` on every shot: the
scene's own light, a face exposed to be read, a soft background, and no light the scene does not have. What the
user's review of the first bundle called "a weird glow and outline" on a rider was the band of light `natural` then
drew along a figure's outline whenever the sun stood behind it for the lens: a riding scene is filmed from both sides
of the riders, so half its shots had it, and on dark hair the band covered the whole top of the head. Since
2026-11-27 `natural` draws no band unless a shot asks for one (`edge: true`): do not ask for one on a rider.
**Say where the sun is** (`sun: [x, y, z]`, the same on every shot of a scene): the test declares a clear day near
noon, `[-.25, .95, .2]`, 72 degrees up, so the shadows lie under the horses and the time a gallop spends in the air
can be read off the ground. A lower sun gives longer shadows and more shape on the figures; no build of the test has
been looked at with one since the look changed.

| Shot | Call | The reference |
| --- | --- | --- |
| Beside a gait, travelling with it | `travelCam(t => path.sample(t), { side: 1, dist: 7-9, height: 1.0-1.2, lookUp: 1.5, fov: 33 })`: the lens at the height of the horse's back so every hoof is over the ground line | 77.47-78.50 s (27% of the frame; ours travels, theirs stands) |
| Low at the hooves | `travelCam(..., { dist: 3.3, height: .2, lookUp: .55, fov: 44, ahead: 2.2, gain: -2.6 })`, or a lens on the ground that the horses pass | 4.60-6.00 s |
| Ahead of a charge, backing away | the lens 7-9 m ahead of the leader, 0.65 m up, looking back at him, losing a metre a second to him | 12.63-14.57 s |
| Through a turn | a lens that stands outside the turn and pans with the horse | 16.93-18.23 s |
| From above | 17 m over the leader, 10 m to the side: where everyone is. Not for two groups 60 m apart: they are dots | 15.63-16.93 s |
| A rear | low, 3-4 m off, ahead and to one side, looking up | 24.0-25.3 s |
| Two riders at each other | a long lens (17-21 degrees) from behind one, 14 m back and 3.4 m up: his back large, the other small ahead of him and growing; then the other's face from ahead; then the blow over the striker's shoulder | 25.4-29.1 s, 36.0-36.97 s |
| Two groups riding through each other | **one still lens at a horse's knee (0.55 m), side-on, 34 degrees**, 13-18 m from the lanes the pairs meet on, one lane 4.7 m from the lens for a horse that passes so near it fills the frame and ends the shot; a body already on the ground is the fixed thing the speed is read against | 32.37-34.10 s, one shot of 1.73 s |
| A blow or an arrow arriving | `impactCam(cam, impacts)`; cut to the mark two frames before the arrow lands | `CAMERA_SHOTS.md` |

Shot lengths in the reference: 0.7-1.9 s. The test's gait shots are 1.5-2.4 s on purpose (a stride has to be read).

## 9. Check it: `film/scripts/check-film-horses.mjs`

`node film/scripts/heavy.mjs node film/scripts/check-film-horses.mjs <page> [--from= --to= --scene=]` must say `clean`
before a render. For every horse of the cast it reads, three times a shot: `floats` / `sinks` (0.4 m off the scene's
own ground), `slides` (moving with its legs still), `unseated` (a rider 0.4 m off the saddle). For a film on
`cineRide.js` (it provides `window.pilot.checkRiding = o => R.auditRide({ render, mounts, troops, fallen, groundAt, ...o })`) it
also reads **every frame, off the drawn figures**:

| Kind | What a viewer would name | Limit (`RIDE_LIMITS`), and where it is from |
| --- | --- | --- |
| `hoof-slide` | a hoof that bears weight moves over the ground | 3 cm in a frame (the reference's walk: it stays on its spot) |
| `floats`, `sinks` | a hoof that bears weight off the ground; any hoof under it | 3.5 cm; 3 cm |
| `hop` | the two fores, or the two hinds, come down on one frame | the reference: 1-2 frames apart. The fault of episode 2 |
| `no-suspension` | a gallop stride with a hoof always down | under 2 frames in the air (the reference: 4; a horse: 2.5) |
| `unseated` | hips over or under the saddle, or off its middle | sitting: 5 cm; rising or standing in the stirrups: -3 to +20 cm; 8 cm to the side |
| `through-horse` | a knee, a shin or a foot in the barrel | 4 cm |
| `hands-off` | a hand with nothing in it away from the reins | 9 cm |
| `loose-rein` | a rein that ends in the air | 6 cm from any fist and from the knot |
| `in-step` | two riders of a troop within 1.86 of their horses' lengths (4.5 m on 1.12) at one moment of the stride | 4.5% of a stride (half a frame at the gallop) for 1.5 s |
| `bow-through-horse` | a bow's limb or the nocked arrow in the horse's neck or head | 1 cm |
| `bouncing-aim` | an archer's chest going up and down with the saddle while the bow is drawn | over 60% of what the saddle moves |
| `up-again` | a rider who came off his horse with his chest over the ground again (on his feet, or in a saddle) | 0.9 m (the reference: nobody who is knocked off gets up) |
| `dead-stop` | a riderless horse that stops in its tracks | it loses a quarter of its speed in 5 frames (the reference's never break stride) |
| `under-hooves` | a hoof of a moving horse on a rider who lies on the ground | 0.45 m from his chest or his hips, times size / 1.12 |

`?fault=hop` on the test page breaks every horse (the legs of a pair land together); `--fault=hop` passes it to the
page. The same audit runs without a browser on the film's own moves:
`node film/guides/tests/HORSE_RIDING/study.mjs [--fault=hop]`, and
`node film/scripts/acting-strip.mjs film/guides/tests/HORSE_RIDING/study.mjs <shot id> --out=<dir>` draws any shot as a
strip in seconds (studies: `actI`..`actVIII` and every shot's id). Unit tests: `tests/cineRide.test.js` (48; 46 of 46
mutants caught: `outputs/skill-tests/horse-riding/round-01/tools/mutants.mjs`).

What the check does not see: the picture. A horse whose legs are right can still be filmed too small to read (the
shot at 1:43 of episode 2), behind dust, or with the rider's face away from the lens: draw the frames of two strides
of every gait and look at them.

## 10. Mounting and dismounting (the older wrapper; not rebuilt)

Mounting and dismounting are actions on screen. A rider never appears on a horse or on the ground between two frames
of the same shot. A mount has four beats, from the horse's left (near) side:

| Beat | Share of the mount | The body |
| --- | --- | --- |
| Grip | 0-22% | Step in close to the flank. Left hand on the pommel (or a fistful of mane), right hand on the cantle. Left foot up into the stirrup (thigh raised, knee bent hard). A small crouch to load the spring |
| Spring | 22-55% | The stirrup leg straightens and the body rises beside the saddle, hips above the seat, chest leaning over the horse's back. The right leg hangs straight |
| Swing | 55-85% | The right leg sweeps back and up over the rump in an arc (never through the horse), while the body slides across onto the saddle |
| Settle | 85-100% | Down into the seat: legs down both sides, hands to the reins, a little nod as the weight lands; the horse shifts a hoof |

About 1.2 s for an ordinary mount, 0.6 s for a quick soldier's; a vault for a hero in a hurry (two running strides,
both hands on the saddle, over the back without the stirrup). The horse stands still while the rider mounts. A
dismount is the same beats backwards. Code: `mount(horse, rider, k, t, side)` in `brokenFilmEp2.js`, on the older
horse; stills at 10%, 35%, 70% and 95% of every mount and `check-film-heights.mjs`.

## 11. The older wrapper, and the episodes

`src/cinema/cineHorse.js` (`gameHorse`, `horseGait`) wraps the same game model (`src/horseModel.js`) for a film: legs
of one piece that swing from the hip, three leg patterns blended by the route's stride, the gallop's pairs 0.75 rad
apart. Episode 2 of *The Age of Broken Blocks* rides it and is unchanged: `cineRide.js` is a module beside it and
imports nothing from it (only `three` and `src/horseModel.js`). An episode moves to the new riding by replacing
`gameHorse` with `createRideHorse` (the same horse on screen, with legs that fold and hooves that stay planted), its
`route` with `ridePath` and its seat with `createMount` (not done: both episodes are untouched until the skills are
finished).

No sudden height changes: a horse at a gallop must not jump a block high over a low rise, a crate or a plant that the
ground height counts (`check-film-heights.mjs`: nothing rises or drops more than 0.3 m in one frame without being
thrown or flying). `ridePath` takes `groundAt(x, z)` and puts every hoof on it; level the ground along a riding route.

## 12. Story

- A riding line ("spurred hard", "raced", "rode through the night") is a gallop on screen, with the race readable:
  the two parties, the distance between them, the goal. A walk under "spurred hard" is a still-picture line
  (`film/guides/STORY_CONSISTENCY.md`).
- The right rider on the right horse: the line names who rides, and the close-up shows their face. Give each
  character their horse and keep it; contrasting coats for riders who share a shot.
- Only three ways to fight in this project's battles: horse, bow, sword or axe with shield. No spears or lances.

## 13. Mistakes made once

- A gallop as two locked pairs of legs: a hop (episode 2). The check's `hop`.
- Riders 39 m up on cleared towns' roofs: `floats`.
- A footfall that ran on where one gait became the next, or a route that ended while the horse was moving: the hoof
  was out of the leg's reach and slid 5-28 cm. A footfall is now bounded by the leg's reach and a route runs on past
  its ends.
- A hit-stop given `stop: 3` (seconds, not frames) froze the charge for three seconds: `weight: 3` is three frames.
- An archer riding with his chest turned to a target ahead of him, the bow across the horse's neck: `waiting: 0`.
- A troop wheeling in a wide wedge: the outside riders at 24 m/s. Rows of one to four, a circle of 22 m.
- **A horse of the module's own design** (flat boxes, a mane of tufts standing off the neck, no eyes): the user's
  "weird piece sticking out" and "no eyes". The horse is the game's model; a film adds legs that fold and tack, nothing
  else.
- **A band of light on the riders' outlines** (the first build: `natural` with the sun behind them in half the shots):
  the user's "weird glow and outline". `natural` no longer draws one unless asked; a riding film does not ask (section 8).
- **A lying man's arms posed as if he stood** (raised forward 57 degrees): flat on his back they pointed at the sky, a
  bow still in the fist. Arms lie in the plane of the back; what was held is dropped.
- **A dropped prop read off the figure after the frame was posed**: reading it posed him as he was when it left his
  hand, and the horse with him: one frame of horse and rider 0.4 s back. Read it before the frame is posed.
- **A blade pointed at a board** (the arm aimed at where the board was): a thrust, 8 cm short or 30 cm through it
  depending on the frame, because two riders close 0.77 m a frame. The blade is held across and the riders are moved.
- **A wide from above for two groups 60 m apart, and a wide side-on for two riders 67 m apart**: dots at the edges of
  the frame for the whole shot. Show each side coming on, or one from behind the other on a long lens.
- **A lens placed outside the set** (64 m down the riders' line, past the last block): keep every lens inside the
  ground the set has, and clear of the trees at its edge.

