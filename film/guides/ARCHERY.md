# Archery: bows, arrows, archers

How to animate a shot with a bow in a Blockyland film so that it is right on any paused frame: the bow firm in the bow
hand, the string from limb tip to limb tip through the drawing fingers, the arrow on the string and on the bow hand
until the frame it leaves, the bow arm straight at the full draw, the drawing arm folded with its elbow high and
behind, a release that snaps, an arrow at a real speed on a real arc, an arrival that stays and a struck body that
answers. The tools are `src/cinema/cineArchery.js`; the check is `film/scripts/check-film-archery.mjs`; the test is
`skilltest-archery.html` (`film/guides/tests/ARCHERY/skilltest-archery-theater`, and without a browser
`film/guides/tests/ARCHERY/study.mjs`).

**The skill is closed** (the user, 2026-11-27, after watching the test's Theater bundle with the axe the right way
round: "ARCHERY looks fine"). It had one review (2026-11-26, "not yet": 3 blockers, 6 majors;
`outputs/skill-tests/archery/round-01/critic/REVIEW.md`) and one fix round the same night
(`outputs/skill-tests/archery/round-02/DELIVERY.md`). Read "Known limits" first: they are what is still short.

## Known limits (after the one review and the fix round, 2026-11-26)

**Reviewed once** (round 01, "not yet": 3 blockers, 6 majors, 8 minors named;
`outputs/skill-tests/archery/round-01/critic/REVIEW.md`). **One fix round the same night, which no critic read**
(`outputs/skill-tests/archery/round-02/DELIVERY.md`: what each finding became, in numbers, and "Still short"). The builder looked at about 700 Theater frames of the fix round's two builds; the user watched the bundle and closed
the skill (2026-11-27).

What is right, by the review: **a single shot** passes the pause test on every frame it looked at (the bow firm, the
string through the hand, the arrow on string and fist until the release frame, the bow arm straight, a release in
one frame, no arrow early, none crawling). What shapes how the tools are used today:

1. **The far end of the flight is the weak part, and the check's `clean` covers it only where the film declares
   it.** An arrow is seated in the solid its `stick.box` names (section 4) and `not-in-target` reads where its point
   is against that box: a box that is not the thing drawn gives a wrong reading, and a `stick` without a box is not
   read at all. In the test every arrow reads 2.6-4.2 cm into its board and 9-11 cm into a body on the film's own figures (`window.pilot.arrowSeats()`), and nobody but the builder has looked at the crops. Before a render, crop every arrival at full size and look.
2. **A board in a hand is the hardest target.** It must face the archers when the arrow lands: an arrow that comes at
   more than 40 degrees from square is turned to 40 (`stuck.turned` says by how much), which is a cheat a viewer may
   see on a board that swings. Keep a running man's board steady (section 4) and aim where it will be.
3. **An arrow at 47 m/s crosses a medium shot between two frames.** The streak now lies behind it on the arrival
   frame and the next; before that it is still not in the picture on most of its frames in the air (Act I: 1 of 11),
   and in a close shot of the hands only the streak says where it went (`clear: .3`).
4. **Twelve full archers are expensive to draw, and most of the cost is not this module's.** A figure of the cast kit takes about 4.5 ms of a Theater frame (Cinema preset): thirteen in the rank's two shots play at 11-15 frames a second, as in round 01. Merging the bows and quivers and taking the shadow pass's draws away changed nothing: the browser's profile says the time is the picture pass's own draws, about 190 a figure (section 10, "What it costs"), and the change that acts on them (`atlasPiece` in the test, `?atlas=1`) has never drawn a figure. What did help is posing in a shot only who it shows: the other shots went from 18-20 frames a second to 19-39.
   A rank of forty needs a crowd, which has no arms to solve: nothing here makes one.
5. **A rank's cycle is spread only if it is asked for** (`rankOrder(n, { order, since })`). With it, three of twelve
   stand at the full draw for 2.8-3 s before the order: longer than a real draw is held, and their only life is the
   aim's breath.
6. **The big target slows, kneels once and falls; it falls as a plank** (`fallBackward`: a rigid body about its
   heels in 15 frames; no knee that gives first, no ragdoll). Getting up from the knees is `fallForward` played
   backwards, not a push off the ground. (`fallForward` was corrected after the test's bundle was built: the hips now
   come down only as far as the folding legs let them and the shins lie ON the ground; the bundle still shows his
   lower legs in the grass to the ankle, and the corrected kneel has been seen on box figures only.) Its weapon leaves its hand on a written arc (the test's `axeDrop`), not by
   physics. Which arrow goes into which part on which frame (`ARROWS5`, `PARTS`) is written per film, and
   `bodyBox` knows a rigged figure's parts only.
7. **The slow-motion wide is `archerShot`'s** (the camera skill's): its lens is nearly down the line of fire and
   the arrow is hidden behind the bow fist for its first 0.6 s. Not changed here; what this skill asks of it is in
   the round's delivery.
8. **Hands are blocks.** The string is drawn to the front face of the string fist and the arrow's tail is there: no
   fingers hook the string, and after the release nothing opens. A fist is 22 cm: the string fist stands 4 cm off the
   side of the head (`cheek`), so the anchor is beside the jaw and not under the eye, and the arrow's line passes
   0.4 m to the string side of the head's middle (from the chest side, where an archer is filmed, arm and arrow read
   as one line; from above or from the target they do not).
9. **The bow's string stretches about a fifth at the full draw** (`makeBow` `flex: .5`): limbs 0.58 m long cannot
   take a draw of 0.6 m on a string that keeps its length without curling to a half circle. The reference's bow does
   not bend at all.
10. **Arrows in the ground stand at 32 degrees** by choice (`plant`): off a low arc they came in at 7-12 and read
    as lying on the grass. No reference frame was found for either.
11. **A bow that is lowered after a shot cuts into the chest** of a kneeling archer and of one who walks (the resting
    pose: the bow low before the bow-side hip, canted 52 degrees; `check-film-bodies`: 0.13 m deep on the test's
    page). Cut away before the bow is down, or give the shot `then: 'hold'`.
12. **Kneeling is a stance, not an action**: an archer is knelt from the first frame. Nobody turns his feet to a new
    target. No shot from a leap. **No rider yet** (section 9), and a walking archer's chest is 17-25 degrees short of
    side-on (the waist turns 1.15 rad), so his draw is 0.68 m where a standing one's is 0.80.
13. **In a shield line nobody is struck in the body and nobody goes down**: boards take every arrow that is not in the
    ground. The walkers of Act IV are 1.6 m apart where the reference's are shoulder to shoulder, and the nearest
    one's bow is cut by the frame.
14. **No sound has been heard**: the bundle has none; the cues are placed by the moves' times.
15. **The check reads joints, props and declared boxes, not the picture**: it cannot see an arrow hidden by an arm, a
    string too thin to read, a bow that crosses a face, a shot whose lens shows nothing of what its title says
    (round 01's "The line looses"), or a frame rate.

## The user's notes (the standard; kept as they were given)

Written first after *The Age of Broken Blocks*, episode 2 (1:56), where the user found:

- **Too early.** The arrow was out while Galen was still saying "let me borrow a bow" and before Haldor had come into
  the scene. It then crawled about 11 m through Haldor's whole boast, several seconds for a shot that takes 0.2 s.
- **Thrown, not shot.** Galen "throws out an arrow with waving arm rather than shooting". He held a fixed pose with
  both arms straight out and the arrow slid away from his hands.
- The prop was a crossbow while the words said "a bow".
- **An army "holding bows in a weird way"** (episode 2, "Archers, loose!": "the archers are holding bows is a weird
  way"): the bows' limbs lay along the forearms, so a rank that raised its bow arms held its bows out like sticks.
- 2026-11-26, for the camera: "the zoomed in/out slow motion camera shot ... where it zoomed in to the archer and the
  bow as the archer pulls the bow, and show the slow motion of how the arrow shoot out, and then zoom out to show where
  the arrow is going. This is especially useful for shooting how Galen shoot the arrow to Haldor in episode 2 of broken
  blocks" (`CAMERA_SHOTS.md` section 17, `archerShot`; section 7 here is how this skill's archer plays inside it).
- 2026-11-26, for the last battle: "there should be a lot of achers shooting arrows to knockdown Chu's ravager"
  (section 6: a big target that takes many arrows).
- The same day, on other skills, and the eye this one is held to: elbows "always bent at the same degree"; a sword
  that looked "as if the sword is going to fall out of the hand". The user pauses on single frames.

## 1. The references, read at 30 frames a second

`outputs/skill-tests/archery/round-01/REFERENCE.md` has the full tables and how they were cut. HA =
`outputs/references/horse-archery`, PI = `outputs/references/pillager-invasion`, FR = `outputs/references/fight-reference`.
They teach craft only: no figure, costume or prop of theirs is used.

**One shot (HA 7.533-8.433 s; frame = round(t x 30)):**

| Frames | Beat | The bow and the string | The bow arm | The string hand | Head and chest |
| --- | --- | --- | --- | --- | --- |
| 226-233 (8) | carried, nocked | low across the body, canted 45 degrees, the arrow on the string | folded, the fist at the belt | on the string, by the bow hand | the head already on the target |
| 234-237 (4) | raise | up to upright with a cant of 20-25 degrees; a shallow V from the second frame | opens to straight in these 4 frames | rides up with the string | the head tips toward the arrow |
| 238-241 (4) | draw | the V deepens each frame; the limbs bend; two straight runs to the hand | straight, still | straight back along the arrow to the jaw under the eye; the forearm level, the elbow behind it | the head rolled 10 degrees onto the arrow; the chest open |
| 241-250 (10) | hold | nothing changes | straight | at the jaw; the arrow lies on the bow fist | a breath; not a statue |
| 251 | release | one straight run again; the limbs straight; the bow tipped forward 20 degrees in the fist | where it was | gone from the face | stays on the target |
| 251 | the arrow | whole, sharp, **one length ahead of the bow** | | | |
| 252-253 | | 1.5 lengths more each frame; out of the picture | stays | | |

**The archer's shot (PI 55.23-57.47 s)**: the close-up opens at the full draw and holds it 10 frames; on the release
frame the bolt is a smear between the hands and the string hand a blur; a frame later the string hand is low and back
and stays there to the cut 5 frames after the release; the bow moves under 5% of the frame. In the wide the archer
kneels. (The lenses and the slow motion: `CAMERA_SHOTS.md` section 17.)

**Archers together**: PI 33.17-34.30: four on a wagon, all aiming on the first frame, the first release 16 frames in,
the second 3 frames after it, nobody lowers a bow for 18 frames. FR 10:11.63-10:12.80: three walk at a backing lens,
the bowman's bow drawn from the first frame and held 20, three releases inside 6 frames, none together. FR
10:12.83-10:13.60: the volley lands 0.7 s after the release, two arrows a frame apart in one chest, each stays, he
rocks back 10 degrees, the second man is over backwards 6 frames after his arrow. FR 10:21.93-10:23.87: 8 frames up,
20 sighting, loosed, the pose held 14 frames. FR 1:11.5-1:16: a big target keeps walking with arrows bristling; a
shield takes three and its bearer ducks and peeks over the rim.

## 2. Right on a paused frame: the rules, with their numbers

These are what `check-film-archery.mjs` reads (section 9) and what `cineArchery.js` does by construction.

| On any frame | The number |
| --- | --- |
| **The bow sits in the bow hand**: its grip is inside the fist and the fist turns with it | `createArcher` turns the fist (`ironFigure.wristFists`); never a bow lying along the forearm (`archer.carry` stands it up when the archer does something else) |
| **The string runs from tip to tip through the fingers**: two straight runs to the string fist while it is drawn, one at rest | its corner within 16 cm of the string fist's middle (the fist is 22 cm); at the full draw at least 20 cm back from its rest |
| **The arrow is on the string**: its tail on the string's corner | within 5 cm, from the nock to the release |
| **... and on the bow hand**: its shaft over the top of the bow fist | its line within 7.5 cm of the fist's top |
| **The bow arm is straight at the full draw** | the elbow under 15 degrees (the tools: 4) |
| **The string hand is beside the jaw** | its nearest face within 14 cm of the head and no more than 4 cm ahead of the face's plane |
| **The drawing arm is folded, its elbow high and behind** | folded 55 degrees or more; the elbow 12 cm or more behind the hand along the arrow, no more than 22 cm under it |
| **The hold is alive** | the aim breathes a fifth of a degree; the body's own breath goes on (the caller's `body`) |
| **The release is one frame** | on the frame after it the string is straight, the limbs have straightened, the arrow is a length out |
| **The string hand flies back** | 12 cm or more in 3 frames (the tools: 30 cm with a time constant of 1.5 frames) |
| **The bow tips forward in the hand** | about 20 degrees within 2 frames, back over 10 |
| **The bow arm stays out** | within 20 cm of its place 7 frames after, read from its own shoulder; held 12 frames before it comes down |
| **The arrow leaves on the release frame, never before** | off the string by 35 cm before it: `early-arrow` |
| **... at a real speed** | 38-95 m/s as drawn (a war bow 45-60; a lobbed heavy arrow down to 38) |
| **... on a real arc**, nose along its path | `flightArc`: gravity 9.8; 70 m at 45 m/s leaves 9.9 degrees up and takes 1.58 s |
| **It stays in what it hits** | still there a second later and at the end of the scene, in the struck part's own frame |
| **It is IN what it hits** | its point 2-12 cm past the surface it went in by, measured square to it (a board: 3.5 cm, and never nearer the board's back than 1 cm; a body: 10 cm); 2 cm or more inside that face's outline (the tools put it 5 cm inside); within 40 degrees of square. Never short of it in the air, never beyond its rim, never out of its back, never lying along it |
| **The struck body waits for the blow** | chest and head no more than 3 cm off the path they were on in the two frames BEFORE the arrival |
| **The struck body answers on the hit frame** | chest or head 3.5 cm off the path it was on within 4 frames; a soldier rocks back 10 degrees, a body of weight 3 a third of that |
| **A rank is not one pose** | its releases spread over 5 frames or more and not more than a third on one frame; its draws begin at different moments |

## 3. The recipe, by call

```js
import * as AR from './cineArchery.js';

// 1. an archer: any rigged figure (the cast kit's person(), ironFigure.makeFigure). hand: the BOW hand
//    ('L': right-handed). pose: however this film poses a figure with pose keys. root: where arrows in the world go.
const archer = AR.createArcher(fig, { hand: 'L', root: scene, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, ...rest } = q; director.act(fig, { x, z, yaw, phase, stride, run }, tNow, rest); } });
// createArcher's readyCant (2026-12-12): the bow's lean while it is held low, nocked or being nocked, 52 degrees by default. A figure with a
// wide sleeve may need less so the string at rest stands clear of its forearm (episode 2 clip 7: Galen at 40 degrees; check-film-grips says).

// 2. the body: everything but the arms and the aim, as pose keys, WITH the hips' yaw in the world.
//    Standing: legs from a stance, solved once (side-on, feet a shoulder apart on the line of fire) ...
const R = A.resolve(fig, { x, z, yaw: sideOnYaw, y: ground }, { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] });
const body = s => ({ ...R.q, x: R.x, z: R.z, yaw: R.yaw, y: ground, lean: .012 * Math.sin(s * 1.7) });   // ... with a breath
//    Walking: the route's own keys and nothing else: the legs walk, the chest is turned to the shot and kept steady
const walking = s => { const g = route(s); return { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase, stride: g.stride, run: g.run }; };

// 3. the shots, as beats (frames in AR.SHOT, from the reference). release: AR.releaseAt(t) puts it half a frame
//    before a frame, so that frame shows the arrow a length out. target: a point, or s => point for what moves.
const seq = archer.shots([
  { release: AR.releaseAt(tLoose), target: s => (poseTarget(s), shield.localToWorld(v(-.1, -.185, .1))), speed: 52,
    // the arrow stays in the shield, wherever the shield goes, and it is IN its planks: `box` is the solid, in the part's own
    // frame (here a board 0.62 x 0.94 m, 6 cm thick, its outer face 0.185 m ahead of the grip); for a figure, spread
    // AR.bodyBox(fig, 'chest' | 'hips' | 'head' | 'armL' | 'legR' ..., { armour: .035 }) instead of `part` and `box`
    stick: { part: shield, poseAt: poseTarget, box: { min: [-.31, -.185, -.47], max: [.31, -.125, .47] }, sink: .035 },
    bodyAt: body, beats: { hold: 10 }, onSolved: sh => hits.push({ t: sh.flight.hit, dir: [1, 0], w: 1 }) },
]);
AR.solveShots([seq /*, every other archer's */]);         // flights in the order they are loosed, then where each arrow stays

// 4. every frame: what is struck FIRST (the arrows are laid in it), then the archers
function direct(t) { poseTarget(t); seq.at(t, body(t)); }

// 5. the struck body: add to its own pose, and to its place
const st = AR.stagger(hits, s, { mass: 1, facing: yaw });   // { lean, twist, spine, headPitch, tilt, push: [dx, dz] }
```

What the solver does each frame (`archer.apply(body, ctl)`), on the body as it is posed: the chest turns side-on to
the target as far as the waist allows (1.15 rad from the hips), the head turns onto the target, the string fist's place
at the full draw is beside the jaw on the string side, the arrow's line runs from its fingers along the aim, and the
bow hand is put under that line where a STRAIGHT arm reaches it. Both hands go there by IK (poseFigure's `ikL` / `ikR`)
with the drawing elbow's pole high and behind. Then the bow, the string and the arrow are laid on the hands as they
really are, so nothing floats when an arm cannot reach. The body is posed twice a frame (once to read the chest, once
with the arms).

The beats (`AR.SHOT`, frames at 30 a second; override per shot with `beats`):

| Beat | Frames | From |
| --- | --- | --- |
| `take` 6, `grasp` 3, `nock` 8 | the string hand up to the quiver, closed on an arrow, down onto the string and the bow hand | ours (the references' arrows are nocked at the cut). `take: false`: already nocked |
| `set` 4 | nocked, low, the eyes on the target | HA: 8 frames before the raise |
| `raise` 5, `draw` 6, `overlap` 2 | the bow up and the arm straight; the string back to the jaw, begun 2 frames before the raise ends: 9 | HA: 4 + 4 = 8. For a draw the lens goes in on: 12-18 |
| `hold` 10 | at the full draw | HA and PI: 10; FR walking: 20 |
| release | one frame | HA 8.367 |
| `back` 2, `follow` 12, `recover` 10 | the string hand back; the bow arm out; the bow down (or the next arrow) | PI f1668; FR: held 14 |

`then: 'hold'` keeps the bow up after the follow-through. Two shots of one archer need 1.6 s between their releases
with the default beats (`shots` throws when they are nearer).

**Either hand, standing, kneeling, walking, turning, aiming high**: `hand: 'R'` is a left-handed archer (the tests
mirror every rule). Kneeling is a stance in `body`. Walking is a route in `body`. An archer turns to a new target
between two shots (the eyes go over in the 16 frames round the next `take`). Aiming high is a `target` far off or
`arc: 'high'`: the whole draw tips up with the arrow and the chest leans back under it.

**The bow carried**: when an archer gives an order, runs or waits with an arm of his own, pose him with
`archer.carry(poseKeys)`: the pose is the film's, and the bow stands up in the bow hand, string at rest.

## 4. The arrow in flight, and where it lands

- **Speed**: a bow sends an arrow at 50-60 m/s. Flight time = distance / speed: 10 m about 0.2 s, 30 m about 0.5 s,
  100 m about 2 s. A short shot that takes seconds is never right. Give a shot `speed`, or `time` to land it on a cue
  (the check reads the speed that takes: 38-95 m/s).
- **Path**: `flightArc` is a real arc under gravity. Aimed shots under about 40 m fly almost flat; a volley at 70 m
  leaves 10 degrees up and tops out 3 m over the bow. The arrow points along its velocity: nose up on the rise, level
  at the top, nose down coming in.
- **It leaves from the string**, at the release, never earlier, never from the hands of someone not shooting, never
  into existence in mid-air.
- **Seen at 30 frames a second** a real arrow moves 1.7 m a frame: `archer.shots` lays an additive streak behind it for
  as far as it went in that frame (nothing in slow motion: there it is sharp). The arrow itself (`makeWarArrow`) is
  0.98 m with white vanes a fist wide, so it reads in a wide. (`createBoltStreaks` in `cineBattleFx.js` is the older
  pool for films that fly their own arrows.)
- **Long flights get screen time only with a moving camera** (`arrowCam` + `whipCam` in `claudeDirector.js`). In the
  reference a long canyon shot gets about 3.4 s in four linked beats: release, then a fast 120 degree whip through
  blurred spires to catch the arrow (8.4-8.6 s); `arrowCam(posFn, velFn, { mode: 'side' })` beside the sharp arrow
  while the ground whips past (8.6-10.4 s); a hard cut to `mode: 'pov'` with the vanes at the lower left and the
  target growing (10.4-11.9 s); near-misses thudding into the ground round the target before the hit that counts
  (11.9-13.5 s). That stretches screen time, not the arrow's speed. **A slow arrow crossing a still wide shot is always
  wrong.** A volley's flight is not followed at all (FR: two shots, those who shoot and those who are shot); one short
  shot from under the arc is the most it gets.
- **Arrival**: the arrow stops dead and stays. Give the shot `stick: { part, poseAt, box, sink }` and it is kept in
  that part's own frame from then on (a shield that is raised, lowered, run with; a chest that falls), quivering for a
  quarter of a second about its point. **It is seated, not left where its flight ended** (round 01's arrows hung under
  a shield's rim, stopped 6 cm short of a board in the air, came 3 cm out of its back, or lay along it): the flight is
  solved against a body that then answers the hit, so when the flights are all known the part is posed as it is ON the
  arrival and the arrow is put into its `box` (`seatArrow`): where the film aimed it on the part as it now stands,
  moved 5 cm inside the outline if the mark is outside it, turned toward square if it comes at more than 40 degrees,
  its point `sink` past the surface (0.035 for a board, 0.1 for a body). `AR.arrowSeat(shot)` reads it back from the
  arrow as drawn; a film prints it for every arrow (the test: `window.pilot.arrowSeats()`). A board on a running arm
  must be held still enough to be a target: take the stride's shoulder swing out of the runner's `twist` (the test's
  `swordAt`) or the board and the arrows in it wag 25 degrees twice a stride.
- With no `stick` it stays **in the ground, standing** 32 degrees from it about its point (`plant`; an arrow off a low
  arc comes in 7-12 degrees from flat and read as an arrow lying on the grass).
- **The arrival is seen**: at 47 m/s an arrow crosses a medium shot between two frames and simply appears in its
  target. On the arrival frame and the one after, the streak lies behind the stuck arrow along the way it came,
  fading. In a close shot of the hands the arrow is out of the picture on the release frame: give that shot
  `clear: .3` and the streak starts 0.3 m from the bow (default 0.85: never back across the archer).
- An arrow whose part is not in the scene is not drawn. (A film that
  flies its own arrows: `attachStuckArrow` in `cineBattleFx.js`, as `fight-reference` 1:12-1:18 has them bristling
  through later close-ups.) On heavy armour it may glance off with a spark and a clank (a comic deflation beat, as in
  `villager-pillager` clip 4 at 0:47, where a whole volley plinks off a beast's helm); on sand, snow or stone it kicks
  a puff of dust. Shake the camera (`impactCam`) and
  add a hit-stop only for a hit that matters to the story.
- **The answer**: `stagger(hits, s, { mass, facing })` on the hit frame: the chest already going back (a third of it on
  the hit frame, all of it on the next), the head the other way, back over 12 frames, and a step along the arrow's way
  that stays. A shield arm takes it and its bearer ducks (the test: `shieldBrace` blended to `shieldCrush`).
- **Nobody answers a blow that has not landed.** `stagger` is nothing before its hit. A struck beat written with
  `cineActing.act` begins ON the arrival (`at: hit + (anticipation + strike) frames`) and takes `leads: { root: 0,
  torso: 0, arm: -.6, fore: -1, wrist: -1, head: -1.5 }`: act's own leads start the hips 1.5 frames before a beat,
  which is right for a blow a man gives and 16 cm early for one he takes (round 01's sentry).

## 5. A rank, and archers inside a battle

- **An order, then a ripple.** A captain's arm goes straight up (`A.pointArm`) and comes down straight at the enemy;
  `AR.rankOrder(n, { order })` gives every archer a release 0.2-0.5 s after it and a hold of his own (8-26 frames).
- **A rank that is seen before the order: `rankOrder(n, { order, since })`**, `since` being the scene time the
  rank is first in the picture. Holds of 8-26 frames fill half a second: a rank seen for two seconds stood in one
  pose for the first and then went through the cycle as two blocks (round 01). With `since` the cycle is spread over
  the whole wait: a quarter are at the full draw from the first frame and breathe there, a third are at the quiver in
  the first frames and nock at paces of their own (8-24 frames), the rest stand nocked with the bow low and raise one
  after another, slowly at first; no more than five of twelve are in one phase at any moment until the last second,
  nobody is at rest ten frames in, and all are at the full draw on the order. Never a row in one pose on one frame.
- **The captain stands clear of the rank in its lens**: beyond its end, not in front of it (round 01: an archer's
  arrow read as sticking out of his hip).
- **Bows upright.** A rank of `createArcher` figures cannot hold a bow along the forearm. A CROWD copied from a template
  (`cineArmy.js`) has no wrist to pose: turn the bow a quarter about the grip's x on the template (`bowUpright` in
  `brokenFilmEp2.js`, rotation x of minus a quarter turn) so that with the arm raised the limbs stand upright;
  `check-film-archery.mjs` reports an archer army whose limbs run along the forearm. For a battle of hundreds: the
  front dozen as `createArcher` figures, the mass behind them as the crowd with its bows upright, and the volley's
  arrows from `flightArc` for all of them.
- **A volley is two shots** (FR): the rank (1.2 s), then those who are shot with the arrows already over them
  (0.8 s). They arrive one after another, each stays, a shield takes several and its bearer ducks and then looks over
  the rim.
- **The advancing line** (FR 10:11.63, 6:46.6): archers walk toward a backing lens at their waists while they aim.
  The legs walk; the upper body is steady on the aim (the solver takes the stride's shoulder swing out again); each is
  at a different moment. Give each a `route` at a slow walk and `beats: { take: false, hold: 12-20 }`.
- **The shot from a leap** (FR 1:08.6-1:11.5, older study): the archer jumps, the bow comes up at the top, the apex is
  held about 0.8 s for the aim, then the release with a streak; he drops out of frame; cut to the hit. Not built in
  round 01.
- **A shot poses only who it shows.** A figure a shot does not show is not posed, so it is not drawn and casts no
  shadow; its arrows still fly and land (`seq.arrowsAt(t)` in place of `seq.at(t, body)`; the test's `volley`,
  `advance`, `champion`). Round 01 drew the rank's twelve in every shot of their scenes, the sky included
  (section 10, "What it costs").
- **Keep archers active during the melee** (combined arms): never let them vanish or all draw swords when the lines
  meet. Staggered lines advance or flank behind the duels so arrows cross the frame and make fighters duck, raise
  shields or run onto them (FR 6:46, 10:12).
- **An archer is covered**: a shield or a sword at his side, a fallen friend at his feet (FR 10:22).
- Only three ways to fight exist in this project's battles: horse, bow, sword or axe with shield. No spears, lances or
  crossbows (`check-film-weapons.mjs`).

## 6. The big target: many arrows, and it goes down

The tool the last battle needs against its beast (FR 1:11.5-1:16; "about 12 small hits" bring the reference's flyer
down).

```js
// every arrow by the time it ARRIVES; releases are worked back from the cue (time: hit - release lands it there)
const hits = arrows.map(a => ({ t: a.hit, dir: [1, 0], w: a.w }));
const WA = AR.woundedAdvance({ from: [x0, z0], to: [x1, z1], speed: 1.75, start, hits, mass: 3, slow: .33, kneelAt: tKnee, fallAt: tFall });
const walk = route(WA.keys, { leg: giant });                           // its legs come from the ground it covers (cineGait)
const knee = s => clamp((s - tKnee) * 30 / 9) * (1 - smooth(tKnee + 19 / 30, tKnee + 31 / 30, s));   // down in 9 frames, there 10, up in 12
function giantAt(s, t) {
  const g = walk(s), wa = WA.at(s), st = AR.stagger(hits, s, { mass: 3 / (1 + .12 * wa.wounds), facing });   // it rocks further as it weakens
  const k = (s - tFall) * 30 / 15;
  if (k > 0) { const { yLift, down, ...keys } = AR.fallBackward(k, giant); return pose(giant, { ...g, stride: 0 }, t, { ...keys, y: ground + yLift }); }
  const ff = knee(s) > 0 ? AR.fallForward(knee(s), 0, giant) : null;   // to its knees: legs, knees and the hips' drop from fallForward
  pose(giant, { ...g, x: g.x + st.push[0] }, t, { ...(ff ? { legL: ff.legL, legR: ff.legR, kneeL: ff.kneeL, kneeR: ff.kneeR, crouch: ff.crouch } : {}),
    lean: .1 + .14 * wa.wounds / 10 + st.lean + (ff?.lean ?? 0) * .7, spine: st.spine, twist: st.twist, headPitch: st.headPitch });
}
// each arrow: target: s => (giantAt(s), giant.chest.localToWorld(point)), stick: { ...AR.bodyBox(giant, 'chest', { armour: .035 }), poseAt: giantAt, sink: .1 }
```

- It **keeps coming**: each arrow takes `slow / mass` (11%) off its pace for good and stalls it for a few frames; it
  never steps back more than the stall.
- It **bristles**: arrows in the chest, the hips, an upper arm, a thigh, each in its own part, so they go with the
  body as it walks and falls. A third of the volley goes into the ground round it and stays there.
- It **goes to its knees before it goes down** (`kneelAt`: the walk ends there; `fallForward(k, 0, fig)` for the
  knees, taken off again if it gets up: the test's ninth arrow). The lens changes at least once while it comes on (the
  test: a low hero ahead of it, down the rank that shoots it, beside it, low before it for the knee): one side view
  for two seconds with more arrows in each frame escalates nothing.
- It **goes down** on the last cue: `fallBackward` (onto its back, the arrows standing up out of it) or `fallForward`
  (to its knees, then its face). It lies there for the rest of the scene.
- **What it carries stays out of the ground, and leaves its hand when it falls.** A long weapon in a low carry
  (`A.carryArm(fig, {}, 'low')`) had its head under the grass on 194 of 200 frames: write the carry with the point
  ahead and up (the test's `CARRY`: `blade: [.2, .3, .93]` fresh, `[.28, .2, .94]` hurt, up before him on his knees)
  and read its lowest point every frame. In the fall pose no wrist is set and a held weapon lies back along the
  forearm, unseen (round 01: "the axe vanishes"): take it out of the hand on the fall's first frame, into the world,
  on an arc of ten frames with one turn, and lay it flat where the lens sees it (the test's `axeDrop`: the reference,
  FR 10:13.3, the struck man's sword flies up out of his hand and is in every frame).
- A beast: the same calls with its own parts as `stick` (a `box` for each, written by hand: `bodyBox` knows a
  rigged figure's parts only) and its own gait in place of `route`; `mass` 6-10.

## 7. Inside the camera's archer's shot (`CAMERA_SHOTS.md` section 17)

`archerShot` (`cineArcherShot.js`) makes the sequence the user asked for. By default its archer is `cineBow.js`'s
(right-handed, standing, a bow arm that `solveBow` folds on a figure of the cast's size). Pass this skill's archer as
its `shooter` and the body, the bow and the arrow are this guide's, inside the same lenses and the same clock:

```js
const SEQ = archerShot({ archer: fig, base: { x, z }, target: enemy, aim: pointOnHim, times: TM, side: 1,
  shooter: archer.shooter({ body, stick: { ...AR.bodyBox(enemy, 'chest', { armour: .03 }), poseAt: sc => poseEnemy(sc), sink: .1 }, clear: .3 }) });
SEQ.loose.shots.solveAll();   // where the arrow stays is taken now (taken on the first frame drawn after the arrival, it posed the enemy at the arrival for that frame)
// every frame: const sc = SEQ.clock(t); poseEnemy(sc, t); SEQ.directAt(t);
```

The string is let go half a frame before the frame the sequence calls the release (the arrow still lands on its cue),
so that frame shows the arrow a length out. `side: -1` puts the lenses on the other side of the line of fire for a
left-handed archer. Without `shooter`, `archerShot` is exactly as it was.

## 8. Story order, cameras, sound

**The shot obeys the words:**

- **The setup line ends before the release.** "Let me borrow a bow" is followed by the borrowing and the draw, not by
  an arrow.
- **The target is on screen before the release.** We have seen it in the shot, or in the shot just before, and know
  where it is relative to the archer.
- **The impact lands on the reaction cue.** In episode 2 that is the "URK!" that cuts off Haldor's boast. Work
  backwards from the cue: impact time minus flight time is the release; the release minus the hold is the anchor; the
  anchor minus the draw is the raise.
- **Cut to the result**: who was hit, where, how they react. It is shown, not left to narration.
- **The weapon the words name.** "Borrow a bow" means a bow, and the borrowing happens on screen. A crossbow is
  shouldered in both hands, the stock against the cheek; there is no draw on screen, the release is a trigger squeeze
  and a kick; reloading is 2-3 s. This project's battles have none (section 5).

**One hero shot** (the test's Act I): archer and target with the line between them clear, while he takes the arrow;
the shot itself from his chest side, whole figure or hips up, the arrow leaving to one side of the frame; the target
struck, cut 2-3 frames before the arrival; back on the archer for the bow coming down. Cut every 0.4-1.2 s; the hold
is the place for a longer shot. An extreme close-up of the eye, or `archerShot`, when the story wants the moment held.

**A volley**: the rank drawing at their own moments, low from in front, the lens moving along them; the captain; one
short shot under the arc; the arrows coming down on the target and staying there.

**Sound** (`check-film-sound`):
- **Draw (`bowCreak`)**: short dry wooden stress ticks (600-1100 Hz pink bursts) and quiet rubbing cord tension, 0.4 s.
- **Release (`bowRelease`)**: a tight, dry leather-and-cord snap (35 ms), a damped wood stave knock (about 230 Hz,
  48 ms), a brief arrow-shelf brush (2900 Hz). **Never** a long Karplus-Strong `pluck()` bass-guitar string or a
  synthetic twang.
- **Pass-by (`arrowBy`)**: a brief (0.14-0.22 s) broadband pink air cut (q 0.75 or less) and light feather flutter
  (about 3600 Hz) panned across the stereo field. **Never** a high-Q (2 or more) bandpass swept up and down: that
  reads at once as a video-game laser or a cartoon whistle.
- **Impact (`arrowHit`)**: dry earth thud, wood knock, iron armour ring or flesh slap on the exact impact frame.

## 9. What belongs to `horse-riding`

A rider's archery is this skill's archer on a body the horse moves. From the reference at 36-42 s: the rider's upper
body turns to the target and **stays steady while the horse moves under it**; the hips ride the saddle; shoot from the
gather of the gallop stride, when the horse is smoothest; release over the horse's neck or to the side, never back
through the horse's head; the arrow leaves at the horse's speed plus its own.

How `horse-riding` calls this skill:

```js
const archer = AR.createArcher(rider, { hand: 'L', root: scene, pose: q => poseRider(q) });   // poseRider: the saddle's own posing
const body = s => ({ ...seatKeys(s), x, z, y, yaw: horseYaw(s) });   // the seat (sit, legs, the stride's bounce) and where the HIPS face
seq = archer.shots([{ release, target: s => enemyAt(s), bodyAt: body, beats: { take: false, hold: 12 } }]);
// every frame, after the horse: seq.at(s, body(s))
```

- `body` must carry `yaw` (the hips' yaw in the world: the horse's, plus the seat's own turn) and whatever the seat
  sets (`sit`, legs, lean, the bounce in `y`). The solver reads the chest as posed, so the bounce and the lean are in
  the aim's frame already.
- The waist turns 1.15 rad: a target more than about 65 degrees off the side-on line is out of the draw. Turn the
  hips in the saddle (a `turn` key) or shoot to the bow side.
- `speed`: the arrow's own; add the horse's velocity to the flight by giving `target` where the enemy will be and
  `time` from the cue.
- Not done in round 01: the horse's neck is not kept out of the arrow's line, and nothing times the release to the
  stride. Both are `horse-riding`'s.

## 10. Check it

**`node film/scripts/heavy.mjs node film/scripts/check-film-archery.mjs <page>`** must say `clean` before a render. It
reads three things:

1. the film's own story checker over every declared arrow (`window.pilot.checkArchery`; `archeryChecker` in
   `src/cinema/cineStory.js`, episode 2's `ARROW_SHOTS`): on the string until the release, released after its setup
   line with the target on screen in the second before, the archer at anchor, the flight within a bow's speed, the
   impact on its cue. A film that shoots and declares none fails;
2. every archer army's bow is carried so that it stands upright when the arm is raised (`window.__armyTemplates`);
3. for a film whose archers are `cineArchery.js` archers (`window.pilot.checkArcheryForm`: `AR.auditArchery` over the
   film's declared shots): what a viewer would name on a paused frame, by kind:

| Kind | What it found | Limit (`ARCHERY_LIMITS`) |
| --- | --- | --- |
| `off-string` | the arrow's tail off the string's corner while nocked | 5 cm |
| `off-hand` | the arrow not lying on the bow hand | 7.5 cm clear of the fist |
| `string-off-fingers` | the string's corner not at the string hand while drawn | 16 cm from the fist's middle |
| `slack-string` | at the full draw the string still straight | under 20 cm back |
| `bent-bow-arm` | the bow arm's elbow bent at the full draw | over 15 degrees |
| `no-anchor` | the string hand not beside the jaw | over 14 cm off the head, or 4 cm ahead of the face |
| `loose-elbow` | the drawing arm not folded with its elbow behind and level | under 55 degrees; under 12 cm behind; over 22 cm low |
| `no-follow-through` | the string hand does not fly back | under 12 cm in 3 frames |
| `bow-arm-drops` | the bow arm does not stay out | over 20 cm from its place 7 frames after |
| `early-arrow` | the arrow off the string before the release | 35 cm |
| `never-leaves` | the arrow still where it was nocked on the frame after | under 15 cm |
| `slow-arrow` | the flight as drawn outside a bow's speed | 38-95 m/s |
| `in-unison` | a rank that looses or draws as one | all inside 5 frames, or over a third on one; draws within 4 frames |
| `vanished-arrow` | the arrow gone or moved after it arrived | a second later, and at the scene's end; 30 cm |
| `no-answer` | the struck body does not move | under 3.5 cm off its path in 4 frames |
| `not-in-target` | a stuck arrow's point short of the surface (in the air), under 2 cm or over 12 cm past it, within 0.5 cm of the solid's back or through it, under 2 cm from the edge of the face or beyond it, or over 42 degrees from square; read on the frame after the arrival and at the scene's end, for a shot whose `stick` has a `box` | `sink`, `through`, `outline`, `square` |
| `answers-early` | the struck body's chest or head off the path it was on in the two frames before the arrival, over what it was off it four frames earlier (a body already answering an arrow of the last 10 frames is not read) | 3 cm |

Frames in which the archer is not in the scene are not read (a film may cut away), and an archer a shot does not
draw is not read on that shot's frames. An arrow that flies on a slowed
clock (`archerShot`) is declared with `clock` and `film` so the audit can find its frames.

**The mutants** (the check's proof; `?fault=<name>` on the test page, `--fault=<name>` on the study): `bent-arm`,
`short-draw`, `no-follow`, `string-off`, `slack-string`, `off-string`, `off-hand`, `early`, `never`, `slow`,
`vanish`, `unison`, `no-answer`, and from round 02 `short` (every stuck arrow 16 cm back along its shaft:
`not-in-target`) and `answers-early` (everybody who is struck starts back two frames early). Each breaks every
archer in one way and the audit names it (`outputs/skill-tests/archery/round-02/tools/mutants.mjs`: 15 of 15 on box
figures).

**Without a browser**: `node film/guides/tests/ARCHERY/study.mjs` runs the audit on the test's own moves played by box
figures (seconds, no heavy slot), and `node film/scripts/acting-strip.mjs film/guides/tests/ARCHERY/study.mjs
one_loose,one_front --out=<dir>` draws every frame of a shot from the film's lens and from the front. Write a new
film's archery there first.

**Unit tests**: `node scripts/test.mjs --files src/cinema/cineArchery.js` (`tests/cineArchery.test.js`, 51 tests: the
bow, the beats, the full draw for either hand and over walking hips, the release, the arcs worked by hand, the rank
and its spread before the order, the stagger, the heavy target, arrows that stay, an arrow IN a board that is knocked
back, turned or aimed at beyond its end, in a chest, in the ground, the quiver about the point, the arrival's streak,
the knees that stay on the ground, every mutant, how few meshes a rank's gear is, and the archer inside `archerShot`).

**What it costs** (round 01's review: the rank and order shots played at 12-17 frames a second in the Theater's
Cinema preset, the champion's at 18-20). Measured in round 02 on the test's bundle (headless Edge; the delivery's
section 3 has every shot): a frame takes about 4.5 ms for each figure in the picture (nobody: 8 ms; one: 10-12; four:
23; thirteen: 62-70).

1. **A shot poses only who it shows** (section 5): a figure that is not posed is not drawn and throws no shadow.
   This is where the gain was: the sky, the shield line and every shot of the champion went from 32-47 ms a still to
   8-28, and the champion's shots play at 19-39 frames a second where they played at 18-20.
2. **This module's own props are few meshes**: a bow is two (the wood, rewritten in place as the limbs bend; the
   string) where it was 15, a quiver one (13), an arrow one (6), and every bow, quiver and arrow of a kind shares one
   material; the string, the vanes and the arrows throw no shadow.
3. **A rank of twelve in one picture is still 11-15 frames a second.** With the bows and quivers merged and no
   shadow from small pieces a frame of the rank was 5000 draw calls; with the archers' shadows from body, head and bow
   alone it was 3423, and it played no faster, because those were the shadow pass's draws. The browser's CPU profile
   of the rank's frames (`outputs/skill-tests/archery/round-02/tools/profile.mjs`, `checks/profile-rank.txt`): of
   132 ms under the Theater's render, 113 are three.js's `setProgram`, the uniforms refreshed and uploaded for each
   draw of the PICTURE pass; the shadow pass is 9 ms and posing 25. A figure of the cast kit is about 190 such draws,
   one for each face of each box.
4. **One material a box piece** is the change that acts on it: `atlasPiece` in
   `src/cinema/skillTests/archeryFilm.js` (the faces' canvases side by side on one canvas, each face's uv moved into
   its cell, the surface floor's emissive picture carried the same way; `?atlas=1` on the test's page turns it on).
   **It is off and unproven**: tested on its uv without a browser, never looked at on a figure, never timed. Until
   someone has, keep a shot of many full figures short, or show the rank three or four at a time (the test's "The
   line looses" plays at 19-27).

Read a frame's cost with `window.pilot.frameCost(t)` and play every shot
(`outputs/skill-tests/archery/round-02/tools/capture.mjs --shots`) before a render: no check reads a frame rate, and
one run differs from the next by a quarter on a shared machine.

**Also, as for every film**: `check-film-story --still` and its line sheets (the setup line, the target on screen),
`check-film-motion`, `check-film-bodies`, `check-film-solids`, `check-film-grips`, `check-film-weapons`,
`check-film-camera`, `check-film-crowdcam`, `check-film-outfits`. And every frame of every draw, release and arrival
drawn and looked at, in the Theater bundle too (it has no motion blur and may play at 20 frames a second).

## 11. The older tools, and the episodes

`src/cinema/cineBow.js` (`attachBowWithStrings`, `solveBow`, `bowHandsPose`, `aimBowRig`) and `drawAndLoose` in
`cineArcherShot.js` are the tools before this round; episode 2 and the camera-shots and horse-archery tests still play
on them, unchanged. Episode 2 builds its shot with `archerSolve()`, `archerPose(t)` and `aimBow()` in
`brokenFilmEp2.js` and declares it in `ARROW_SHOTS`. **Both episodes are untouched until every skill is finished.**
What Galen's shot at Haldor needs when its turn comes: `createArcher(galen, ...)` in place of `attachBowWithStrings`,
the borrowing as a `take` from a quiver the lender wears, and `archerShot({ ..., shooter: archer.shooter({ body, stick:
{ part: haldor.chest, poseAt } }) })` in place of its three calls; its `ARROW_SHOTS` entry stays, and
`window.pilot.checkArcheryForm` is added beside it. The army's "Archers, loose!": a front rank of `createArcher`
figures on `rankOrder`, the crowd behind with `bowUpright`.

## 12. Mistakes made once

- **The arrow before its line** (episode 2): time a shot backwards from its cue.
- **A fixed pose with both arms out** ("throws"): a shot is beats, each on screen, in order.
- **A bow along the forearm** (the army): a bow is turned in the hand, and a crowd's on its template.
- **A bow hand 0.68 m from the anchor** (`cineBow.solveBow`): on a figure whose arm is 0.80 m the bow arm folded 90
  degrees. The bow hand is placed where a straight arm reaches the arrow's line; the draw's length follows.
- **The string drawn to the middle of the fist** put its corner 6 cm inside the head (camera-shots round 02): it is
  drawn to the fist's front face, and the fist stands off the cheek.
- **A release exactly on a frame** shows a straight string with the arrow still on it: let go half a frame earlier
  (`releaseAt`).
- **Measuring "it left" against the string**: the string itself springs forward to where the arrow's tail is half a
  frame later. Measure against where the arrow was nocked.
- **Measuring a walking target's answer by how far it moved**: it was moving anyway. Measure how far it leaves the
  path it was on.
- **A chest that breathes by scaling** (the first run in a browser, 2026-11-26): the director breathes a figure by
  scaling its chest 1.5% along its depth, the arms hang on the chest, and near full reach 1% of an arm's length is 12
  degrees of elbow: a walking archer's bow arm read 16 degrees in the film where the same moves on box figures read 4.
  `archer.apply` poses with `breathe: 0`; an archer's breath is the sway in his `body`.
- **Posing what is struck after the archers**: a stuck arrow is laid in its part as that part is posed NOW. Targets
  first, archers second, and the target function is called only when the flights are solved.
- **An arrow fixed where its flight ended** (round 01, the review's B3): the flight is solved against a target that
  then answers the hit (`stagger` is at 58% of its peak at the instant of the hit, and a hit is added to its target's
  list after its flight is solved), so the arrow ended beside, short of or through a board that had moved. An arrow is
  seated in the part as it stands on the arrival (`stick.box`), and the audit reads where its point is.
- **A struck beat that leads with the hips** (`act`'s default `leads`): the sentry was 10-17 cm off his path a frame
  before the arrow. And an idle's `shiftFoot` in the frames before a hit reads as flinching in slow motion.
- **A route that ends on a cut**: the run slows to a stand in its last frames and the whole pose changes in one
  frame, six frames before the cut (the review's B2). Let a route run 0.4 s past the cut.
- **A fall pose with no wrist for the weapon hand**: what it holds lies back along the forearm and is gone from the
  picture (the review's B1).
- **One mesh, one box**: `check-film-outfits` reads two meshes whose boxes share a face as layers that flicker. The
  bow's wood and its string keep boxes of their own that share none.
- **Baking a stuck arrow on the first frame that needs it**: the bake poses its target at the arrival, and that frame
  was drawn with the target there. Bake ahead (`solveShots`, `seq.solveAll()`).
