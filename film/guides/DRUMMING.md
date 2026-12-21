# Drumming

How to put war drums in any film: a drummer whose sticks are in his fists and land on their sound, a corps that plays
together without being copies, drums that tire, a commander who beats a great drum himself, a cloth torn off a silenced
drum. The tools are in `src/cinema/cineDrum.js` (its own module: any film imports it), tested in
`tests/cineDrum.test.js`. The test film is `film/guides/tests/DRUMMING/`.

**State: closed and usable** (the user, 2026-12-09, on round 01's Theater bundle: "DRUMMING skill looks good"). It is
in "Skills you can use in a movie" of `film/README.md`. The test at 30 frames a second, scene by scene, with the calls
to copy and the critic's bars: `film/references/skill-tests/DRUMMING/NOTES.md` (16 scenes, `S1`-`S16`, and one
"before" never to copy; the frames are in `outputs/references/skill-tests/DRUMMING/`). One builder round made it; no
critic has read it and no page check has been run on it (limit 11).

## Known limits

Read these first. They are what the skill, as closed after round 01, does not do, or does only roughly.

1. **No reference footage.** There is no drum shot in `film/references/` or `outputs/references/` (searched
   2026-12-09). The stroke's numbers are this guide's own and physical reasoning, each with its source in "Where the
   numbers come from"; none is measured on film. A critic or the user who has footage of drummers should hold the test
   against it.
2. **The drum's skin must be at the drummer's hips** (0.86 m for a 2.1 m figure, 0.6 of his shoulder's height). On a
   higher skin the forearm comes up to the fist and the wrist cannot lay the stick down (it bends 58 degrees:
   `cineGesture.js`); the tip then stops 3-10 cm short and the check says `off-sound`. A drum at chest height, a drum
   carried on a strap and a great drum struck on a standing (vertical) skin are not built.
3. **The grip is a block fist with the stick through it**, on the forearm's line; the wrist does the cocking. There are
   no fingers, so no rebound in the fingers, no grip change, no rim shot, no stick click, no hand that damps the skin.
4. **One drum a drummer, strokes from above**, two sticks or one mallet. A hand's strokes are at least 0.13 s apart
   (about 7 a second a hand); a faster roll is not played, it is thinned.
5. **A leaning great drum** (`tilt`) is tested in the unit tests (0.5 rad) and is not in the test film, where the great
   drum is level so that the lens in front sees the skin.
6. **The cloth is not cloth.** `makeDrumCover` is a stiff top with a skirt of twelve hinged panels; pulled, it follows
   the hand and its panels fly out; thrown, it lands flat. It does not fold, drape over an edge or crumple.
7. **Crowd drummers** (instanced copies far behind the lens) still play by arm angles (`drumPose`, `drumPoseAt`): no
   wrist, no IK, a stick pitched on the grip. Right for a drum line 25 m away, wrong in a close shot. The test film
   does not show them.
8. **The skin's answer is small**: it dips 1.2 cm (1.7 at most: its hoop's face is 2 cm under it) and rings for a quarter
   second. No dust, no visible vibration.
9. **The face** follows the strikes coarsely (`drumFace`): set, a shout on an accent, strain and pain when spent. A
   film with a line of dialogue over the drums writes its own beats.
10. **The tip stays on the skin for 0.8 of a frame** so that a film frame shows the contact; a real stick is there for
   a few milliseconds.
11. **The page check** (`film/scripts/check-film-drums.mjs`) is written and has not been run on the test's page: the
   user approved the skill on 2026-12-09 and the page checks were left for later. The same check runs on box figures
   in `film/guides/tests/DRUMMING/study.mjs` and is clean there. A film that uses the skill runs it on its own page.

## 0. One list of strikes

A strike is `{ t, hand, power }`. **The arm is keyed by the list and the sound is placed by the same list**: a stick
cannot land off its sound, at any tempo, through a tempo change, or when the drummer is late on purpose.

```js
import * as DR from './cineDrum.js';
const beat = DR.drumBeats([{ from: 2, to: 6, bpm: 90 }, { from: 6, to: 10, bpm: 180 }]);   // a march, doubled at 6 s
const mine = DR.humanize(beat, { seed: 11 });                  // this drummer's own strikes: a few ms off the beat
const d = DR.drummer(fig, { drum, strikes: mine, seed: 11 });  // the stance, the mark, the sticks, both arms
// every frame:     d.play(t, (fig, r, t, q) => director.act(fig, r, t, q));
// the soundtrack:  DR.playDrums(E, mine, { gain: .3, pitch: 1.2, p: pan });
```

`drumBeats` gives two strikes a beat, the right stick on the beat and the left half a beat later (`beatTimes`);
`hands: 'R'` one strike a beat (a mallet); `power: [1.1, .6]` a stroke that fades; `accent: 4` a louder stroke every
fourth. A tempo doubled on an order is two sections, the second starting on a strike.

## 1. The drum

`makeDrum({ radius, height, head, tilt })`: a barrel of staves between two hoops, a skin, a cradle of two posts and an
axle. Its origin is on the ground; **the drummer stands on its +Z side and the drum has his yaw**
(`drum.rotation.y = yaw`). `head` is the skin's height: at the drummer's hips (limit 2). `standAt(fig, drum)` finds the
mark from the reach (the fist 0.8 of the arm's length from the shoulder at the contact); `drummer()` calls it. Never
type a mark: a drummer too near folds his arms into his chest, one too far cannot reach and the check says `off-sound`.

The game has no drum, so this one is built by hand, of boxes and twelve-sided rings, painted in flat pixels of one size
like the cast's surfaces. A film that needs another drum gives `makeDrum` its sizes and colours; it does not build a
second kind.

## 2. The stick in the fist

- `makeDrumStick(hand)` / `makeMallet(hand)`: gripped a quarter up from the butt, the tip at `userData.tip`.
- A drummer of `drummer()` holds it on the forearm's line (`pitch: Math.PI`) and the wrist cocks it. A crowd copy has no
  wrist: its stick is pitched 2.66 rad on the grip (the default) so that it points ahead and down at the strike.
- A stick is a child of the hand. One that is picked up in the film (a mallet taken off a drum) is a thing of the scene
  put in the hand each frame with `carry(stick, hand)`.
- Before a render, look at a still of every drummer at a strike and between strikes, each hand.

## 3. The stroke

One cycle, from a contact to the next contact of the same hand (`drumGestures` writes it as keys of
`cineGesture.js`: the hand's path solved by IK, the elbow and the wrist):

| Part | When | What |
| --- | --- | --- |
| contact | 0 | the fist a stick's length from the strike point, the stick laid on the line between them at 19 degrees to the skin; the tip is on the skin on the frame of the sound and stays 0.8 of a frame |
| rebound | to 0.12 of the cycle | the tip jumps 10-17 cm off the skin (the wrist first, the fist 3 cm) |
| lift | to 0.7 | slow, slowing at the top; the fist rises 18-33 cm and comes back toward the shoulder; at the top the stick stands 45 degrees above the skin at 180 a minute, 57 at 120, 76 at 90 (measured on the test) |
| downstroke | the last 0.3 (0.1 s at 180, 0.2 s at 90; never over 0.23 s) | a whip: the fist drops on a line, the stick trailing, most of the way in the last frames; the wrist snaps onto the skin |

- **The height is the tempo and the loudness.** A full stroke at 90 lifts the tip about 0.8 m, at 120 about 0.65 m, at
  180 about 0.5 m (measured in the test: 0.87, 0.67 and, with its harder strokes of power 1.1, 0.62 m); a weak stroke
  less (`power`); a tired arm half. `lift: 1.5` is a great drum's mallet, from over the shoulder.
- **A wait is not a cycle.** A gap over 1.1 s: the sticks wait low over the skin and lift late (9 frames of
  anticipation). A gap over 2 s: the arms go back to the body's own pose.
- **The elbow and the wrist do it**, never a straight arm swung from the shoulder (the check's `shoulder-swing`).

## 4. The body and the face

- **The stance** (`DRUM_STANCE`; each drummer his own by `seed`: which foot is forward, how wide, how far over the
  drum): feet apart, knees soft, the trunk over the skin. Stances are `cineActing.js` stances; never the rig's
  `crouch`.
- **The bob**: the hips sink 3.4% of the body's height into each strike and come up in a tenth of a second; the trunk
  winds back a little with the lifting arm and drives with the blow; the raised arm's shoulder comes up; the head nods.
  At 180 the body's share is smaller (a body cannot answer six strokes a second).
- **Tired** (`tired: 0..1`, the same number given to `humanize`): the strokes half as high, the trunk sunk over the
  drum, the weight on one leg, the head down, the shoulders heaving 1.25 times a second.
- **The face**: `drumFace(who, strikes, { tired })` gives beats for `cineFaceAct.js faceScript`.

## 5. A corps

- **Each drummer his own list**: `humanize(beat, { seed })`. Fresh drummers are 8 ms apart on average (12 at most):
  heard as one stroke, seen as four people. **Never give two drummers the same list** (the check's `in-step`).
- **The drums fading** (a first, second and third drum): the same section three times with `tired` 0, 0.5 and 1 and
  `power` falling. Measured on the test: strokes of one beat 9 ms apart, then 35, then 53 (83 at most); mean power
  1.20, 0.77, 0.48; in the third, strokes are dropped. A tired stroke is late, never early.
- **Unison after it**: `tired: 0` again, and everyone's stroke on the leader's.
- **At most five in focus**: a corps of three to five, the host behind them soft (`cineCrowdShots.fewSharp`).
- **The skin is one of the few.** In a close shot of a drummer give `fewSharp` his head and his drum's skin
  (`drumHead(drum).C`), with `soft: 2.5`: the stick lands a metre nearer the lens than his face, and a lens opened for
  the face alone leaves the stroke 10 px soft (measured on the test's first build).
- **A lens on a great drum looks down on its skin by 10 degrees or more**: at 5 degrees the hoop hides the skin and the
  mallet seems to land on the rim. Keep it under the drummer's eyes all the same.

## 6. A commander at a great drum; the cloth

- A great drum: `makeDrum({ radius: .8, height: .74, head: 1.02, sides: 16 })`; one mallet:
  `drummer(fig, { hands: 'R', mallet: true, lift: 1.5 })`. Strokes 0.8-0.9 s apart read as great blows; give each an
  `impactCam` shake in its own close shot only.
- **A silenced drum**: `makeDrumCover(drum)` (added to the scene) and `coverPull(cover, drum, { hand, grab, free,
  land })`; the arm is `pullCover(fig, { at: pull.grip })`: to the rim in 9 frames, closed in 2, torn away in 6. Call
  `pull.prime(poseTheFigureAt)` once so the film can be played from any time.
- **The cloth is 2.4 m across with its skirt flying, and it is thrown where people stand.** Choose `land` and `lift`
  (the arc's height) so it passes clear of the drums and drummers beside the great drum, and measure it: the test's
  unit test reads the cloth's own points on every frame of the flight (its first landing point put 405 of them through
  the next drum and its drummer; the film throws it forward on an arc 0.8 m high, 0.3 m clear).
- The arm goes from the tear into the next gesture without a rest (`rest: false`, then `pickUp({ from })`), and from
  the carry into the first stroke (`drummer({ perf, start: { R: { arm: CARRY } } })`).
- The cover and the drum are hand-made things (limits 6 and 1): each needs its row in a film's `INVENTIONS.md`.

## 7. The sound

`playDrums(E, strikes, { gain, pitch, p })` places `epicSound.js`'s war drum at each strike's own time; the loudness
goes with the power (`power^1.6`) and a weak stroke is a little flat. Give each drum its own pitch (the test: 1.16-1.3
for the corps, 0.72 and a sub-bass thump for the great drum) and its own pan. Never place a drum sound by typing a
time or a tempo a second time.

## 8. Shooting it

- **From the front**, never the drummers' backs (the check's `from-behind`); a line of drums also from one end, raking.
- **A close shot of the stick on the skin**, across the skin toward the drummer; a close shot of the face with the
  sticks coming up into it.
- **Cut on a strike** inside a stretch of drumming; in a pause, anywhere.
- **Every hold moves** (`pushIn`, `truck`); the light is `natural`.
- **The effect is in the picture**: the order to double is a shot of the one who gives it, and the doubled beat starts
  on the cut; the fading is three shots that each stay long enough to hear the drum and see the bodies after it.

## 9. Check it

1. `node scripts/test.mjs --files src/cinema/cineDrum.js,tests/cineDrum.test.js` (23 tests: the module, the check's own
   mutations, and the test film's whole performance on box figures).
2. The film hands its drummers over: `window.pilot.checkDrums = () => DR.auditDrumming({ drummers, pose })`, and
   `node film/scripts/check-film-drums.mjs <page.html>` must say `clean`. Kinds: `off-sound`, `through-skin`,
   `early-stick`, `no-rebound`, `floating-stick`, `no-whip`, `shoulder-swing`, `stiff-body`, `in-step`, `from-behind`.
   The limits are `DRUM_LIMITS`.
3. Without a browser: play the film's moves on box figures (`film/guides/tests/DRUMMING/study.mjs` is the model) and
   draw strips with `film/scripts/acting-strip.mjs`.
4. Stills of every drummer at a strike and between strikes, each hand; listen to the bundle with its sound.

## Where the numbers come from

| Number | Source |
| --- | --- |
| rebound to 0.12, lift to 0.7, downstroke the last 0.3 of a cycle | this guide's first version (written for crowd drummers, 2026-11); not measured on footage |
| downstroke 0.1 s at 180 bpm, 0.15 s at 120, 0.2 s at 90 | 0.3 of a hand's cycle (a hand strikes once a beat); the cap of 0.23 s is chosen: a longer fall reads as lowering, not striking |
| march 90-120, charge 170-180, doubling on an order | this guide's first version; a quick march of about 120 paces a minute is common drill, the rest is chosen for the story |
| the tip's height by tempo (0.8, 0.65, 0.5 m) | reasoning: the time there is to lift, and height is loudness; chosen large so the stroke reads in a medium shot; a real stick at 180 is lower |
| 19 degrees between stick and skin at the contact | chosen so the fist clears the rim (the fist's middle 13 cm over the skin) |
| the wrist's 58 degrees | `cineGesture.js limitWrist` |
| the skin at 0.86 m | measured 2026-12-09 on the rig: at 1.05 m the wrist would need 62-73 degrees and the tip was 3-10 cm short; at 0.85 m it needs 26-34 |
| fresh drummers 8 ms apart, tired up to 0.13 s late, power to 55%, up to 22% of strokes dropped | chosen by eye and ear at film speed (4 frames late is seen); not from a study of players |
| 0.8 of a frame on the skin | a film reason, not physics: a frame must show the contact |
| the hips sink 3.4% of the height on a strike | chosen; `BODY_ACTING.md`'s rule that a body answers what its arms do |

## The test

`film/guides/tests/DRUMMING/`: `STORY.md`, `ANNOTATED_STORY.md`, `study.mjs` (box figures, no browser), the Theater
bundle `skilltest-drumming-theater/` (double-click `watch-theater.cmd`), the round's build record `round-01/BUILD.md`.
Page `skilltest-drumming.html`; code `src/cinema/skillTests/drummingStory.js` (cuts, beats, labels),
`drummingMoves.js` (the performance and the lenses), `drummingCast.js`, `drummingFilm.js`. 44.4 s: one drummer close
(0-6.5 s), a before and after (6.5-11.5), a corps before its host at a march and doubled on an order (11.5-20.5), the
drums fading over three drums (20.5-31.5), the warden tearing the cloth off the great drum, taking the mallet and
beating it, and the drums answering (31.5-44.4).

**The test as a library of scenes:** `film/references/skill-tests/DRUMMING/NOTES.md` has every shot as a scene to
copy (`S1`-`S16`), with its `frames30/t<ms>.jpg` times, what it shows, its calls in `drummingMoves.js` and
`drummingFilm.js` by line, and when a movie should use it; the "before" (`B1`, 6.5-9.0 s) marked never to copy; the
critic's bars. The frames (1,333 at 30 fps, 1280x720) are in `outputs/references/skill-tests/DRUMMING/`; the master
index `film/references/skill-tests/NOTES.md` routes a movie's drum beats to them ("Drums & Signals by Drum").
