# Drumming: war drums played like drums

How to animate soldiers beating war drums in a Blockyland film. Written after *The Age of Broken Blocks*, episode 2
("Drums of eight realms"), where the user found the sticks floating beside the drummers' hands ("the drum stick are not
even held in the drummer's hand"), the arms swinging at the shoulder only, the stick landing a sixth of a beat after
the sound, and the camera on the drummers' backs.

The tools are `src/cinema/cineDrum.js` (`drumStroke`, `drumPose`, `makeDrumStick`) and its test
`tests/cineDrum.test.js`. Episode 2 plays every drum corps through `playDrums` in `brokenFilmEp2.js`.

## 1. The stick in the fist

- **A stick is gripped**, a quarter of the way up from its butt, in the fist (`makeDrumStick(hand)`), like every prop
  (`film/README.md`, general guideline 6). Never a stick placed near the hand, never one floating above the drum.
- **It points ahead and down onto the head at the strike.** On the `ironFigure` rig the grip's +Y points back up the
  forearm when the arm is raised forward, so the stick is pitched 2.66 rad on the grip (measured in the test). An army
  copies its template's hand as built, with no wrist to pose, so the pitch lives on the stick, for the cast and the
  crowd alike. `keepIn` keeps the held-prop guard from turning it.

## 2. The stroke

Each hand, as a pure function of time and tempo (`drumStroke(t, bpm, hand)`):

| Beat | Share of the stroke | What the arm does |
| --- | --- | --- |
| contact | the frame of the sound | the arm at its lowest (about 1.05 rad forward), the elbow nearly open, the stick tip on the skin |
| rebound | 0-0.12 | the stick bounces off the skin: the forearm comes up fast, the elbow bends |
| lift | 0.12-0.7 | the arm rises high (about 2.35 rad), the elbow cocked (about 1.45), slowing at the top |
| down | the last 0.3 | the whip: the arm drops and the elbow snaps open, faster and faster into the head |

- **Two strikes a beat**: the right stick on the beat, the left half a beat later. These are the times `beatTimes()`
  gives the soundtrack, so every stick lands on its sound. The film may offset one drummer a few milliseconds from
  another, never a sixth of a beat.
- **The body plays too** (`drumPose`): a lean over the drum, a small bob down into each strike, the head nodding the
  beat, a fierce face. Feet apart, knees soft. Nobody drums standing straight.
- **The tempo tells the story**: a march at 110-120 bpm, waiting at 90, the charge and the battle at 170-180, the
  drums doubling on an order ("when the drums double, cavalry—charge!") are heard and seen to double.

## 3. Shooting it

- **In front of the drums**, the drummers' faces and the sticks over the heads, the drum skins catching the light.
  Never their backs.
- A close-up of a stick hitting the skin on the beat; a wide of the corps with the army marching behind them.
- Cut on a strike.

## 4. Check it

- `node --test tests/cineDrum.test.js` (group `render` of `scripts/test.mjs`): the sticks land on the sound at 90,
  120 and 170 bpm, the strike is a whip and the lift slow, the stick rebounds, and a stick in a drummer's fist points
  ahead of him and down at the strike.
- Stills of the drum shots at a strike and between strikes: the stick in the fist, its tip on the skin at the strike.
