# Body acting

How a figure in a Blockyland film stands, strikes, lands, waits and runs so that it reads as a living body with weight,
and how to check it. The rig's controls (joints, wrists, IK) are `RIG_ANIMATION.md`; holding things is `film/README.md`
(general guideline 6) and walking along a path is `cineGait.js` (general guideline 2); the blows of a fight are `FIGHT_SCENES.md` and `SWORD_FIGHT.md`. This guide
is the layer between them: **poses, timing, weight and overlap**, in `src/cinema/cineActing.js`, and (round 09) **the
gestures of an empty hand** (a wave, a point, a reach, a drink, a throw, a punch, a hand on a shoulder, a prayer), in
`src/cinema/cineGesture.js`.

The standard is *The Ultimate Pillager Invasion* trailer (`outputs/references/pillager-invasion/`, `NOTES.md`), read
**at its full 30 fps** in `frames30/sec_NN.jpg`: a strike is 3 frames long and does not exist at 2 fps. Its shots 7, 16,
17, 18, 19 and 23 are this skill's.

The gap it closes (Broken Blocks episodes 1-2 against the reference): upright symmetric bodies, moves that start and
stop at one even speed, crowds in step, holds that are freeze frames.

## The user's note that reopened the skill (2026-11-26): arms and elbows

"one feedback I have is that the characters in BODY_ACTING is still stiff, especially the elbow part. If you look
carefully at outputs\references\pillager-invasion\frames30\sec_35.jpg and sec_36.jpg, you will see the character's arm
movemeng is much smoother and the elbow part is sometimes bent and sometimes straight. However in the BODY_ACTING test,
almost all character's elbow is always bent at the same degree all time. For example, in this posture when the soldier
lift up the arm and poit the sword to sky, his elbow should definitely be straight, but it is still bent, making his
posture look weird. Another example is when the soldier thrust out his sword, the sword is straight out but the elbow is
still bent. That looks really weird. Add some more tests to make sure the arm movements are more natural and the elbow
can straighten and bent at the right times, and study and compare with the outputs\references\pillager-invasion
carefully"

Round 04 answered the two examples (section 1 "Arms", `reach()` and its family in section 2, two kinds in the check).
The user watched it and asked for four more things (2026-11-26, 11:58: "fix these issue you mentioned"), which are
round 05:

1. **The order's framing**: "the top third of the blade is above the frame while the sword is up, and the men behind
   are cut by the bottom edge." Section 1, "The order's lens".
2. **The new act**: "it is one long side shot and reads as a chart more than a scene." The test's Act VI is now a
   scene of six shots with a "Before" of the user's two examples.
3. **Blade trail**: "the blade does not trail the arm on the way up as the reference's does." `act()`'s `trail`, and
   `give` for the arm it stops on (section 2, "Added in round 05").
4. **Carried weapons**: "a sword on the shoulder, the mace arm in the run and the shield arm still hold one angle for
   seconds." `idle`'s `carry` and the gesture `reseat`, `runStyle`'s low carry with `steady`, and the check's
   `frozen-elbow`.

Round 05 was the last builder round of that task (two critic rounds at most); `SKILL_ROADMAP.md` has its state.

## The user's second note (2026-11-26, 16:06): the sword in the hand

Watching round 05's Theater bundle, paused at 0:08 ("II: the order, from his knees", 20 fps; the screenshot is
`outputs/skill-tests/body-acting/round-06/user/user_0m08_sword_tilted.png`):

"looking at the BODY_ACTING theater mode, the sword didn't move very well with the body and the arm of the solider and
the physics didn't make good sense, as shown in the screenshot, the arm is pointing up but the sword is tilted side
ways as if the sword is going to fall out of the hand of the solider. Study carefully how the pillager swing his sword
in outputs\references\pillager-invasion\frames30\sec_3{5|6}.jpg and show a similar sword swing move in the
film\guides\tests\BODY_ACTING\skilltest-body-acting-theater"

That frame was round 05's `trail` doing what it was built to do: an arm 14 degrees from straight, the fist stopped,
and the blade 41 degrees off the forearm, closing on it 41, 25, 15, 8, 4 degrees over the next frames. The first
review had read "the blade arrives last" on the reference and asked for it; the reference does something else (the
last review of round 05, `outputs/skill-tests/body-acting/round-05/critic/REVIEW.md`, reads it frame by frame). Round
06 is the answer: **the rule for a held blade** (section 1, "The blade in the hand"), **a swing like the reference's**
in the test film at 7.8-9.3 s (section 2, "Added in round 06": the recipe by call), fists that turn with the wrist, a
sword held under its guard, and three kinds in the check so it cannot come back. No critic has read round 06: the
user reviews it.

## The user's third instruction (2026-11-27): what a sword fight teaches every body

The user watched a melee built on the sword skills and rejected how its swords were used ("There is too many thrust in
sword fight and many posture doesn't make sense ... In a sword fight it is much more common to swing a sword and hit a
shield or enemy's sword blocking the swing, rather than using thrust. The body movement of the sword fighters also
lacks variety"), named two reference fights, and added: **"if you find something from your learning in sword fight that
is more basic/fundamental that should be added to the BODY_ACTING and CAMERA_SHOTS, you should change them accordingly
too"**.

A critic read both fights frame by frame (`outputs/skill-tests/sword-fight/round-03/critic/REFERENCE-STUDY.md`: HR =
`outputs/references/herobrine-revenge` 1:55-2:20, HS = `outputs/references/herobrine-vs-steve` 1:00-1:15, both at 30
fps). What it found that is true of any body, not only of one that holds a sword, is here (round 07; one builder, no
critic: the user's review decides):

| What | Where in this guide | The call |
| --- | --- | --- |
| **A cut is not a point** | section 1, "A cut is not a point" | `swing()`, `reach({ blade: 'across' })` |
| The whole body makes a swing: the trunk turns, the step lands with the blow, the free arm goes the other way | "A swing is the whole body" | `swing()` |
| Two tempos: a blow inside a run of blows has no hold, and its follow-through is the next one's wind-up | "Every action is anticipation, strike, hold" | `TEMPO`, `chain()`, a beat's `tempo`, `chain`, `through` |
| Changes of level, and the deep lunge | "Level and width" | `POSES.deepLunge`, `swing({ level: 'deep' })` |
| Getting out of the way | "Getting out of the way" | `dodge()` |
| A kick | "A kick" | `kick()` |
| Going down where one stands, against being thrown | "Going down where one stands" | `collapse()`, `dropPath()`, `wounded()` |
| A struck body waits for the blow | "An answer waits for the blow" | a beat's `answer` |

**Which numbers come from where.** Everything in this guide before today was measured on *The Ultimate Pillager
Invasion* trailer (PI). Where the two fights differ from it, both stand, each for its own case:

| | PI (the trailer) | HR / HS (the two fights) | Which applies |
| --- | --- | --- | --- |
| A blow's frames | raise 8-9, held 5, strike 3, pose held 10-12 (shot 19) | wind-up 2-4, strike 2-3, **no hold**, the next wind-up on the frame after (HR 1:57.2-1:58.5) | PI's for the ONE blow a scene is about (`TEMPO.showcase`, the default); the fights' for a blow inside an exchange (`tempo: 'exchange'`). The strike is 3 frames in both |
| The arm when a blow lands | straight, the weapon within 15 degrees of it, pressed on the shield 8 frames (shot 19) | a cut meets with the middle of the blade, edge-first; straight-and-in-line is one of two ways it meets, and belongs to its finish | the POINT column or the CUT column of "A cut is not a point" |
| The one a leap lands on | "thrown back half a body's height and off his feet" (shot 18, one reading) | a leaping overhead onto a guard leaves her on her feet (HR 2:17.500); a heavy blow on a raised guard knocks her onto her back where she stood (2:03.967) | the fights': the leap row below is corrected |
| A lunge's width | 0.55-0.6 of the height | 0.8 and more, the head at 0.5-0.6 (HR 1:57.400, 2:02.533) | the rig's legs are 0.35 of its height: `deepLunge` is 0.6 wide with the head at 0.55 (see "Level and width") |

## The user's fourth note (2026-12-08): arm gestures

"current arm movement in the movie are often weird and stiff. Create a new theater model test in
@film/guides/tests/BODY_ACTING focus on all kinds of arm movement in a movie, such as pick a cup to drink, wave, put
hand on other person's shoulder for encouragement, punch, pointing to objects, reaching for objects, throw objects,
praying, hands on head because of fear, etc, and update @film/guides/BODY_ACTING.md, sample the theater mode test and
update the corresponding NOTES properly when finished. Make sure the arm movements used proper rig and the movements
are natural"

Round 09 is the answer: a second test film of this skill, *Arms That Act* (`skilltest-arm-acting.html`, bundle
`film/guides/tests/BODY_ACTING/skilltest-arm-acting-theater`: 52.9 s, twelve acts, three people round a camp table, no
weapon in it), and the kit it is made with, `src/cinema/cineGesture.js`. Rounds 04-07 made a WEAPON arm right (a
point, a thrust, a cut). What a film's people do with empty hands was still written as shoulder and elbow angles
blended from one pose to the next, and that is where "weird and stiff" comes from: the hand goes wherever the angles
take it (through the chest, short of the cup, past the shoulder it should lie on), the elbow keeps one plane for the
whole move, a contact drifts while it is held, and the trunk and the head do nothing. In the kit a gesture is the path
of the HAND, solved on every frame onto the rig's own arm IK (`RIG_ANIMATION.md`: `ikL/ikR`, `poleL/poleR`,
`wristL/wristR`, the shoulders' `shrug` and `lift`), with the trunk's, the shoulder's and the head's share on keys of
their own.

Where it is in this guide: section 1 "Arm gestures"; section 2 "Added in round 09"; section 4 "Round 09"; section 5
"Round 09's calls". The test at 30 frames a second, scene by scene: `film/references/skill-tests/ARM_ACTING/NOTES.md`.

## The user's fifth note (2026-12-08, on the arm-gestures test): arms off the body

"mostly good. Small issues: some arms are too detached from the body" (with a still of the wave from far at 0:04,
the root end of the raised arm circled: it stood in the air beside the jaw, with nothing between it and the trunk).

**Cause.** The rig hangs an arm box from a pivot that stands half an arm's width (11.5 cm) outside the trunk's side
and half a width under its top. Hanging, the box lies against the trunk. Turned out to the side, its root end turns
away from the trunk, and the gestures carried the pivot up as well (`shrug` + `lift`: 0.11 in that wave, 0.20 in the
hand over the eyes, 0.28 in the raised fist). Measured on every frame of the film, the root of the arm was 8-11 cm
off the trunk in the waves, the throw and the hand over the eyes, and 19-21 cm in the three raised fists. Section 2
already said "a lift of 0.2 opens a gap at a bare shoulder"; round 09's builder did not hold its own recipes to it,
and its arm check read arms INSIDE a body, never an arm OFF one.

**What it became** (the same day, after the note):

1. **Shoulder caps** (`ironFigure.js` `shoulderCaps(fig)`; `perform(fig)` calls it): the arm's own box carried on back
   past the pivot into the trunk, by what the pose opens the joint. Half a width as the arm goes out sideways (from
   12 to 40 degrees out), plus the shrug and the lift as far as the arm points up. Nothing with the arm hanging or
   swinging in a walk or a run: a figure at rest looks as it did.
2. **No recipe carries a shoulder up more than 0.12** (shrug and lift together; the raised fist was 0.28, the hand
   over the eyes 0.20, fear 0.17, the throw 0.14). An arm on a shoulder lifted further reads long even when it is
   attached.
3. **A check for it**: `shoulderGap(fig)` (metres between the arm's root end and the trunk), in `study-arms.mjs`, in
   the page's `checkArms()` and in `tests/cineGesture.test.js` (every recipe, two sizes of figure, under 1 cm).
4. The bundle was rebuilt in place and the 30 fps frames drawn again (`theater-samples.mjs --redraw`).

Section 1 rule 14; section 2 "Added in round 09"; section 4 "Round 09".

## Known limits: round 09 (2026-12-08; the user has watched it once: "mostly good", one note, answered above; no critic has read it, no page check has been run)

1. **Since the fix for the user's fifth note, nobody but its builder has looked at it.** One builder round, one
   viewing by the user, one fix. What was run: the kit's own arm check on every one
   of the film's 1,588 frames, on box figures (`film/guides/tests/BODY_ACTING/study-arms.mjs`) and on the dressed
   figures in the built page (`window.pilot.checkArms()`, `checkSolids()`), both clean, and `tests/cineGesture.test.js`.
   **Not run**: `check-film-acting`, `-motion`, `-bodies`, `-solids`, `-grips`, `-heights`, the look's check, a
   critic (`SKILL_BUILDER_CRITIC.md`: page checks wait for the user's word). `check-film-acting.mjs` knows nothing of
   gestures: the film declares no `checkActing`, so it would read only stiff stands and matching poses.
2. **A hand is a block.** A "palm on a shoulder" is a fist laid on it, "palms together" are two fists side by side,
   a point is a fist on a straight arm, a cup is pinned beside a fist and not gripped. `hand: { palm, fingers }`
   turns the block; it shows no fingers.
3. **The crown of the head is out of the arm's reach** on this rig (at scale 1 the arm is 0.80 m, and the head is
   0.5 m wide and 0.63 m tall above the shoulders): hands "on the head" in fear are beside it above the jaw, the elbows in by the face; the hand
   that shades the eyes is at the brow on its own side. A hand flat on top of the head cannot be made.
4. **A hand on someone's shoulder sits beside that person's jaw**: a block figure's shoulder is under the edge of its
   head. From in front of both people it reads (the test's Act X); from behind the one who is touched it reads as a
   hand at the neck.
5. **A block head in profile shows no face.** Two people who turn to each other lose their faces to a lens at their
   side. The test stages them three-quarters to the lens or side by side, and turns a gesture's own look down
   (`lookAmt`, `amt` 0.4-0.75) where the lens is on the face. That is staging by hand; nothing checks it.
6. **The kit moves the arms, the trunk's share and the head. The legs are the body pose's.** A throw's weight (the
   back foot with the wind-up, the front foot with the release), a punch's stance and a crouch in fear are stances
   the scene blends under the gesture on the same frames (`THROW_BACK` / `THROW_FWD`, `FIGHT`, `COWER` in
   `src/cinema/skillTests/armActingMoves.js`). A film that calls `throwOver` on a figure standing square gets an
   arm that throws and a body that does not.
7. **Things in hands are moved by the film**, not by the kit: from a gesture's `grab` mark to its `release`, `taken`
   or `down` mark the film puts the thing at the hand each frame (`things(t)` in `armActingMoves.js`; a cup by
   `cupPose`), and a thrown thing flies by `flight()` from where the hand is on the release frame. Nothing checks that
   a film did so.
8. **One gesture per arm at a time**: `P.add` throws when two overlap. A run of gestures of one hand is chained by
   the next recipe's `from:` key (the test's loaf: `pickUp`, `give`; the other's `take`, `putDown`), or ended with
   `toRest`.
9. **`P.pose` turns the head itself** and hands the point looked at on as `q.gazeAt`. A film whose director turns a
   head toward `q.look` (`claudeDirector.js` `act` does, fully, after posing) must not also give it the gesture's
   target: the head turns twice (section 4, round 09).
10. **Tried on three plain figures 0.94-1.08 tall, 0.50-0.56 wide.** `armThrough` reads the rig's trunk and head
    boxes: pauldrons, a helmet's brim, a pack, a wide mantle or a body of another build are not read and were not
    tried. Neither was a gesture on a rider, a kneeling or a walking figure (the hand is solved in the world from the
    posed body, so it should follow; it has not been looked at).
11. **Five acts needed a bounce light on a face turned from the sun** (a man who looks down at a cup, at a loaf held
    out to him, at a bale he hits has no sun on his face: measured, the face's own direction against the sun's was
    -0.16 to 0.36). `armActingFilm.js` `BOUNCE` is this film's light, set by hand per act, and outside the `natural`
    look's own fill; the look's check was not run on it.
12. **The sound is a placeholder** (wind, strings, swishes of cloth, knocks, a thunderclap, a choir pad, three
    cheers, all synthesised): the test is of arms.
13. **A shoulder cap is a block, and it is opt-in.** It is the arm's box carried into the trunk, in the sleeve's own
    painting: a raised arm leaves the trunk's top corner as a square shoulder, with no round joint. A hem painted
    along a sleeve's top edge shows as one line where the cap begins. Only a figure that `perform()` or
    `shoulderCaps()` was called on has caps: a film's cast that raises an arm by typed angles (`armR` out to the
    side, `liftR`) is as it was, with the gap. Tried on the test's three plain figures; not under a pauldron, a
    mantle or a cape at the shoulder (`perform(fig, { caps: false })` leaves a covered shoulder alone). `shoulderGap`
    reads the rig's trunk box only. The legs have no such joint and were not looked at.

## Known limits: the sword in the hand, and arms (after round 06, 2026-11-26; the last review's draft, corrected for what round 06 changed; not yet read by a critic)

1. **A sword on a straight arm is in line on the frame the fist stops.** A point, a thrust, a sword at the sky:
   `pointArm` or `thrustArm`, `over: .03-.06`, `give: .2`, and **no `trail`** if the picture is close. `trail` can no
   longer leave a blade behind a stopped fist (it fades out over the last two frames of the strike), and the check
   names one that is (`bent-wrist`, `loose-blade`). Still look at the four frames after the fist stops: nothing may
   turn in the fist.
2. **A fist turns with the wrist only where the film asks** (`wristFists(fig)`, `ironFigure.js`): as built, a hand is a
   block fixed on the forearm and a wrist key turns only what it holds. With it the fist is a cube that turns with
   the sword: it is not a hand (no fingers, no palm), and a wrist key is still a free ball (nothing stops 150 degrees).
   Without it, change a wrist only inside frames in which the fist travels 20 cm or more. **The two episodes have
   neither `wristFists` nor `gripAtGuard`**: their swords are held by the end of the handle in fists that do not turn.
3. **The swing of the reference is in the test film, not in the pose library**: it is a recipe of five calls (section
   2, "Added in round 06"), written for one figure and one lens. Its key poses are in `bodyActingMoves.js` (Act II),
   not in `POSES`. It has been looked at by its builder only.
4. **The swing's picture is the whole figure at 62-78% of the frame, not the reference's 105%**: the blade that hangs by
   his thigh in the stand, the point of the cocked sword and his men's feet are all inside one picture that does not
   tilt, and that picture ends at his feet. His head is 27-33% of the frame's height (round 05's order: 16%; the
   reference: 37%). The stand's blade is carried 33 degrees below level, not the reference's 65: steeper, it is under
   the frame.
5. **`fold` and `cock` write arm keys by IK and read them back** (a rolled upper arm). Between two such poses that are
   NOT in a beat with `swing` or `cock` (a `then:` settle of a plain beat, an `addPose` of your own) the shoulder is
   still mixed as three numbers and can go the long way round: keep every transition of a swing inside a beat that
   says `swing: true`.
6. **A sword held under its guard has 25 cm of handle behind the fist and a guard 0.3 m wide each side of it**
   (the game's sprite). Folded up by the shoulder (`POSES.ready` on a figure with pauldrons) the guard stands in the
   pauldron: carry it ahead of the belt (`carryArm(fig, pose, 'guard')`). With the blade more than about 95 degrees
   back from the arm's line the guard touches the bracer for a frame (the swing: 8.33 and 8.90 s on box figures).
7. **A long hafted weapon at a run comes up in front of the face** with `runStyle` `carry: 'heavy'`, with or without
   `steady` (the test: the mace over his brow at 12.13-12.27 and 12.57-12.70 s). Not touched in round 06. Today: use
   it for a short weapon or a weight on the fist; carry a mace or an axe low with your own arm keys (`carry: { armR,
   elbowR, wristR }`, `weight: 1`) and draw every frame of one stride from the front.
8. **`frozen-elbow` counts frames, not life.** A carry that gives 10-12 degrees passes it and so does a tremor. Give
   every carried weapon one gesture a viewer can name inside 3 s (`reseat`, `hitch`, `heft`) and look at it at size.
9. **What the check reads of the thing in the hand** (round 06): `loose-blade`, `bent-wrist` for a one-handed weapon
   on a straight arm, `off-plane` only where the film asked for lag (a beat with `trail` or `cock`). It does not read
   a blade ahead of its arm in a plain raise (the test's salute was so until round 06: its wind-up now hangs the blade
   along the forearm), a two-handed weapon, or a fist that does not turn. `snap` reads the fist about the chest, up
   to 3 frames after the arrival: a body that pops, or an arm that drops in one frame after its hold, is not a `snap`.
10. **Two people in one shot**: swing a weapon in a plane that does not cross the other figure in the picture, and
    keep a blade off the other's face (the test's grab does not; its thrust's point touches the breastplate).
11. **Hands are blocks**: a beckon, a shove and a grab read from the arm alone; a grabbing fist is drawn inside the arm
    it takes.
12. **`act()` has no defaults for a reach**: `over`, the elbow's lead, `give` and `lead` are each asked for by the film.
13. Still as they were: the leap's arms-up pole, cheers held on straight arms for a second, the hero pose's folded
    free arm.

## Known limits: round 07 (2026-11-27; no critic has read it)

1. **Nobody but its builder has looked at it.** It was built in one round beside the sword kit and shown in the
   sword-fight test (`film/guides/tests/SWORD_FIGHT/skilltest-sword-fight-theater`), not in this skill's own test
   film, which had no swing(), dodge, kick or collapse in it until round 08.
   **Where this skill's own test shows them (round 08, 2026-11-27; no critic has read it):** Act VII, 36.1-49.2 s of
   `skilltest-body-acting` (`src/cinema/skillTests/bodyActingBasics.js`; `tests/skillTestBasics.test.js`): a point beside a
   cut on one cane (36.8 s; 37.8 s, shown at a fifth), four chained cuts (39.2-39.9 s), a lean, a turn and a step out of the way
   of a mace (41.0, 41.7, 42.4 s), a duck, a step in and a kick with the kicked man's answer (43.2, 43.6 s), a body thrown by a
   blade as a badged BEFORE (44.6-45.6 s), and down where he stands, folded and over backwards (45.6-49.2 s).
   **What that act found in these calls** (worked round in the act, NOT fixed here): `collapse()` on a man struck in a wide
   stance puts a knee up to 21 cm under the ground on the way down; lying on his face his toes are 6 cm in it, and on his back
   (`kind: 'back'`) his bent knee puts a heel 12 cm in it; the last pitched frame before he is flat reads as `sunk` to
   `auditActing` (it measures the boots against the body's root); `kick()`'s keys leave the standing sole 2-7 cm off the ground
   on a tall figure; a man who goes to his knees (`kind: 'knees'`) bows into the lunge of whoever cut him; lying on his face
   (`kind: 'fold'`) his arms, still forward from the fold, are 35-60 cm in the ground; over backwards, what he holds up is
   flung at the man who cut him by his arms going over, so it leaves his hand ON the blow there, not two frames after. And
   the `guard` carry's point is in the face of a man a pace away: before a cut at that range the sword is held upright. The
   act's `grounded`, `lain`, `downed`, `bare`, `FACE_ARMS` and `HIGH` are the work-rounds to copy.
   **Update 2026-12-16 (the scout's SUNK, `cineInto.js bodiesSunk`):** `lowestOf` reads the legs and boots only, so a man laid
   on his face by `grounded` had his feet on the ground and his head 40-50 cm under it (on his back 12-20 cm; `collapse`'s
   `fold` ends with `lean .2, spine .1, headPitch .15`, which tips the head end of a face-down man 22 cm down). The skill tests
   now ground a fallen body by the whole of it: `src/cinema/skillTests/bodyGround.js` `lowestBody(fig, { headSink })` reads
   every part the scout reads (pelvis, chest, head, thighs, shins, upper arms, forearms) in the world; `headSink` is what the
   rig's own lie lets the head be under the trunk's line (`'rig'`: half of how much deeper the head box is than the trunk,
   about 9-10 cm). `lain` lays a man on his face or back with the lean, spine and head pitch level; `grounded` lifts a
   down body (`y`, not `crouch`, which slides a lying body along its axis) by what is under. Copy these, not `lowestOf`, for
   anyone who lies. `cineActing.js` itself is unchanged (episodes 1-3 use it).
2. **A close cut is written for two planes** (`'diagonalR'`, `'level'`); the others throw. It is driven in by the fist
   and the body: it does not sweep in its last frame (a sweep of 55-110 degrees is in the two frames before). **Played
   by `act()` a close diagonal arrives 41 degrees off its own length** (a level one 64): the limit of 60 is met only as
   the sword kit plays it, as a phrase of key poses (66-85). Nothing tests a close cut as `act()` plays it.
3. **`dodge()` has four kinds** (step, lean, turn, duck). The drop and roll, the jump over a sweep and the hop back of
   the references are not written; nor a tackle or a low charge beside `kick()`.
4. **A kick is bare leg angles, and out of a deep stance its standing foot goes into the ground.** Between a stance
   and the chambered knee the standing foot slides (5-14 cm a frame for 3 frames in the sword test) unless the film
   moves the mark onto that foot first; and blended straight out of a crouch (hips dropped 0.29) the standing foot was
   **7 cm under the ground for two frames** (a bent leg straightens faster than the hips rise: `check-film-solids`
   found it in the sword test's first bundle). Until `kick()` plants that foot itself: key a tall stance on the
   standing foot 3 frames before the contact (`hips: [0, .02, .05]`) and play the kick's keys with `crouch: -.015`, as
   the sword test does (its sole is then within 2 cm of the ground on every frame).
4b. **A close cut's own follow-through (`swing({ close: true }).through`) wraps the blade into the cutter's chest and
   arm** (10 cm in on the sword test's last cut: `check-film-grips`; in its slow motion the winner's sword could not be
   seen). The rule's own table says a cut FINISHES long, pointing away: after a close cut on a body give the beat a
   finish of its own, the arm out and the blade in its line (the sword test: `S.armed(fig, cut.through, { toward:
   [-.9, .35, .3], extend: 1, blade: 'arm' })`), until `swing()` writes that finish itself.
4c. **A body that folds forward folds toward whoever stands in front of it.** In the sword test the man who was cut
   folded INTO the man who cut him and came on: the two were one mass for the whole slow motion. A fall that must be
   seen goes away from the other figure (`kind: 'back'`: a stumbled step back, 0.42 of the height, then over), or the
   other figure passes beside. And **`collapse` gives a time for letting go of what is held (`fn.release`) for a fold
   only**: for any other kind the film says when (the sword test took "nothing minus two frames" and its raider had no
   sword in his hand from the film's first frame).
5. **`collapse({ kind: 'fold' })` folds a body over whatever it holds**: held for the reference's 4 frames, a sword's
   point is 5-8 cm in the ground under it. The sword test lets go 2 frames after the blow instead.
6. **The deep lunge is 0.6 of the height wide, not the references' 0.8-1.1**: this rig's legs are 0.35 of its height
   and a boot cannot leave the ground behind; the head is at 0.55.
7. **`chain()` and `swing()` want `leads: SWING_LEAD`** (nothing ahead of the beat). Under the default `LEAD` a
   swing's trunk is a quarter of the way into its follow-through on the contact frame and the blade's middle is
   20-55 cm from where it was solved.
8. **`auditActing` does not name a late dodge or two neighbouring actions in one shape.** The sword audit does, for
   blades (`cineSwordFight.auditSwords`: `late-dodge`, and `same-shape` as a report).
9. **A wounded hero (`wounded()`) has never been filmed**: no test has a hero in it.

## Known limits (the rest: round 05's list, items 2, 4 and 8 brought up to round 06)

The verdict of the review of round 04 was "not yet" (0 blockers, 6 majors: `outputs/skill-tests/body-acting/round-04/
critic/REVIEW.md`); round 05 worked on its four majors on the screen and on the check. What is still short, by what
a viewer sees first (the delivery's list, `outputs/skill-tests/body-acting/round-05/DELIVERY.md`, has the frames):

1. **`check-film-acting.mjs` saying `clean` does not mean the action is in the picture.** It reads joints. It does
   not see a weapon outside the frame, a head hidden by the body's own back, a figure bigger than the frame, a body in
   front of the actor before the blow, or a picture that does not change. Draw every frame of each key action with the
   renderer on and look. (Round 04 passed every check twice and then found a sword out of the picture by looking.)
2. **An order with the whole blade and the men inside the picture is not the reference's 105%.** The reference loses
   the top of its own blade through the hold and shows only the heads of its soldiers; the user asked for both to be
   whole, and tip, men and 105% do not fit one lens (section 1, "The order's lens"). Round 05's raise to a straight
   point was 69%; round 06's swing (a cocked sword tops out a metre above the head, not 1.9 m above the shoulder) is
   62-78% with his whole figure, the stand's blade and his men inside (item 4 of the list above).
3. **Hands are blocks.** A beckon, a shove and a grab are read from the arm alone: there is no palm, no fingers and no
   closing of a hand on what it takes. The test's grab is a fist laid on a forearm by IK.
4. **A trail is a smooth lag, not cloth or a chain**: it follows where the forearm has been, as one rigid blade, while
   the arm travels, and is gone on the frame the fist stops (round 06). A flail, a banner or a whip needs
   `cineBake.js`. It starts with the strike at zero (10-24 degrees behind on the first frames of a swing where the
   reference is 60-90): for a blade that hangs far behind a travelling arm write the wind-up's blade hanging
   (`holdBlade`) and use `swing` or `cock`. A long weapon pumped at a run (`carry: 'heavy'`, `steady`) still swings up
   beside the head on the forward swing.
5. **No episode uses any of this yet** (section 3, "Bringing an episode's arms to it"), and the fight tables
   (`cineFight.js`, `brokenBattle.js`) still type their elbows.
6. **Do not copy the test film's landing camera** (`cams.fall` in `bodyActingMoves.js`: 2 m off, behind him, so the
   landing is a block of tunic and a fan of cape). Film the crouch from the side of the hand that goes down, about 30°
   to the front, level with the crouched head, 2.7-3.2 m off at a 36° lens, so the whole figure is 65-90% of the
   frame's height. The reference's crouch is 52% high and 25% wide, with almost no dust.
7. **The leap's "arms up" is still a pole** (two straight arms over a straight body for 3 frames, where the reference
   folds: fists over the shoulders at 60-90°), the men's cheers hold straight arms up for a second, and the hero pose's
   free arm stays folded where the reference throws both arms wide. None of the three was touched in round 05.
8. **The elbow's lead in a raise is the film's to ask for** (`leads: { ...A.LEAD, elbowR: 2.5 }`), and so are
   `over: .03-.06`, `give` and `lead`: `act()` has no default for a beat that ends on a straight arm. The
   check names an overshoot and a snap; nothing names a missing lead. A blade cut by the frame and
   men cut by its edge are named only where the action declares `inside` and `with`.
9. **The letterbox takes 5.3% at the top and the bottom**; every size and position in this guide is a share of the
   full frame. **Size is measured two ways**: the size table is in `seen().size`; the check's `small` uses
   `framed().size`, which reads 10-18 points more close to the lens. Both read joints: put a ruler on the frame.
10. **A two-handed overhead blow with an item-sprite sword** is a thin bar from behind and is not seen through the
    strike. Use a hafted weapon or put the lens where the blade's flat faces it.
11. **A cape is hinged planks**, not cloth: keep it away from a close lens or bake cloth (`cineBake.js`).
12. **Bodies that wait under a locked camera are a still**, whatever `still`, `dead-hold` and `frozen-elbow` say.
    Move the lens 0.3 m a second or more, and give each figure a readable gesture every 2-3 s.
13. **A landing's dust and a crowd's places are set by hand in the test film.** Pass `low`, `back` and `away` on
    every dust event yourself. Put the men an order is given to on ground as high as his.
14. **No visible squash and stretch, weapon smear or impact ring** (asked of `melee-combat` and `magic-vfx`), and
    **Theater mode has no motion blur**: a fist that moves more than about 0.6 m in a frame is a jump there (the check's
    `snap` names one over an arm's length).

## 1. What good looks like, with numbers

Counted frame by frame on the reference (30 fps; frame = seconds x 30), angles and proportions on full-size frames
(about ±5°, ±0.05 of a body height).

### Nobody stands straight

| Measure | Reference | Where |
| --- | --- | --- |
| Torso off the vertical, standing | 8-15° back or sideways in a hero stance, 20-30° forward in a slouch or a lean-in | shot 16 at 34.40 and 34.90, shot 7 (the figure leaning at the lens), shot 23 at 45.03 |
| Head off the body's axis | 8-15° of tilt or turn, always | every held frame of shots 7, 16, 23 |
| Stance width (between the feet, against standing height) | 0.25-0.35 at rest, 0.4-0.45 in a hero pose, 0.55-0.6 in a lunge | shot 7; shot 23 at 45.03; shot 19 at 38.90 |
| Knees | never both locked; in every wide stance both bend (25-45°), in a lunge the front one 70-90° | shots 7, 19, 23 |
| Heights along a line-up | not one line of heads: one of five crouches with its head at about 0.7 of its neighbours', one leans in | shot 7 at 13.5 |
| Arms | never the same: one holds or rests the weapon, the other is on a hip, flung out with an open hand, or forward as a guard | shot 16 at 34.90: sword arm straight up, free arm out at the side with the elbow near 90° |

### Every action is anticipation, strike, hold

| Action | Before it | Anticipation | Held at the top | Strike | Pose held | Where (frames) |
| --- | --- | --- | --- | --- | --- | --- |
| Two-handed overhead blow | a turn away and back | 8-9 frames up (1180-1188) | 5, still drifting back (1188-1192) | **3** (1193-1195) | 10, then the next move (1196-1205) | shot 19 |
| Leap and slam | a sprint | arms flung wide in 4 (1134-1138), up over the head in 3 (1138-1141) | 5-6, while the body arches and hangs (1141-1146) | 4 (1147-1150) | cut 3 frames later | shot 18: 16 frames in the air |
| Sword raised in command | a slouch held 8+ frames | a dip of 3 (1039-1041) | none | 4-5 up (1041-1045) | 7-8, the sword still tipping back (1047-1054), then the next move | shot 16 |
| Weapon whipped round after a landing | the rise itself, turning (6-7) | - | none | 4 (1344-1347) | over a second, the weapon still travelling for 6 | shot 23 |

- **The anticipation goes the other way first**, eases off and slows into its top (half the way at about half the time).
- **The strike accelerates all the way** and is over in 3-5 frames: the weapon is a smear in every one of them.
- **The body leads by about a frame**: in shot 19 the hips have dropped and the chest has pitched by the second of the
  three strike frames, a frame before the weapon lands; the head settles after it. In shot 16 the free arm opens
  **5 frames after** the sword arm.
- **It runs past the pose and springs back** (about a tenth of the strike), then the pose is **held**. The hold is
  where the audience reads what happened; without it a blow is a wave of the arm.
- **A hold is never a freeze.** In every held pose of the reference something goes on moving: the weapon tips further
  back for 6-8 frames, the body goes on pressing into the pose, a head turns, a cape arrives. A hold of 20 identical
  frames reads as a paused film.

**Two tempos (round 07).** The table above is a SHOWCASE blow: the one a scene is about. Inside a run of blows the two
sword references play something else (HR 1:57.233-.400 and 1:58.133-.300: 3 + 3; HS 1:03.400-1:04.000: three
contacts in half a second; contacts 4-16 frames apart, three a second in a run):

| | Wind-up | Top | Strike | Hold | Then |
| --- | --- | --- | --- | --- | --- |
| A showcase blow (`TEMPO.showcase`, the default `TIMING`) | 9 | 5 | 3 | 12 | settles 8 |
| An exchange blow (`tempo: 'exchange'`) | 2-4 (3) | 0 | 2-3 (3) | **0** | the next blow's wind-up starts on the frame after the contact |

**One action's follow-through or landing is the next one's wind-up**: a landing crouch is the wind-up of a rising cut
(HR 2:00.000-.600), a cut's far side becomes the cocked arm of the next (2:02.533-.867: two level cuts there and back),
a dodging turn becomes a sweep (2:09.333-.700), a duck is a wind-up (HS 1:09.167). Nobody goes back to a guard between
two blows of a run. `chain(beats)` strings beats that way, 7 frames from contact to contact; give neighbouring beats
different planes.

### Overhead: two straight arms and a level weapon, not height (shots 18 and 19)

Measured with a ruler on full-size frames (the critic, round 02: `outputs/skill-tests/body-acting/round-02/critic/
reference-notes.md`, `sheets/ref19_ruler.jpg`, `ref18_ruler.jpg`). Rounds 01 and 02 of this guide said "a head above
the head (0.3 H)" for both: that was read off frames 960 wide and is wrong, and the pose built to reach it (both fists
on one hilt over the middle of the head, the shoulders carried 0.2 m up) was one dark column.

| Measure | Reference | Rule |
| --- | --- | --- |
| The fists at the top of a two-handed raise (shot 19, frame 1191) | centres **0.085 H** above the top of the head, the top of the higher fist 0.15 H; shoulder to fist 0.35 H: the arms are simply straight | `POSES.overheadWind`: fists 0.1 H above the head with `liftR` / `liftL` at 0.1 (not 0.2) |
| The arms | two, one from each shoulder, both straight, the hands **0.45 H apart** on the shaft | the second hand a third of the body's height along the weapon (`grip2`), both elbows under 15° |
| The weapon | **level** across the top of the pose (a T with a long bar), swinging about 35° in the 5 frames of the top | within 20° of level; `wind: overheadLift, topTo: overheadWind` turns it 25° and more while the fists stay put |
| The head | bowed between the arms | `headPitch` -0.3 |
| The lens at the top | low and behind her, orbiting; she is 45% of the frame, the shield-man her size beside her, nothing in front | from her side of the pair; arms and weapon against the sky |
| The gauntlets at the top of a leap (shot 18, frame 1142) | centres **0.1 H** above the helmet (tops 0.2 H), 0.5 H apart in a V: not "a full head", and not together | - |

### Landings squash low, hold, and recover with a turn (shot 23)

| Phase | Frames | What the body does |
| --- | --- | --- |
| Fall | 7 visible (1321-1327) | an X that does not change shape: arms about 150° apart and unequal, legs about 60° apart, the body rolled 30° off the vertical in the picture, seen from below and in front; the camera tilts down with it and closes from 70% of the frame to over 100%. Drops about 2.7 m in the last 8 frames (13 m/s at the ground: film gravity is about twice real gravity) |
| Contact to lowest | **1-2** (1328-1330) | the contact frame is already bent (knees about 40°), never a body set down on straight legs; then a ball: knees past 100° and up at the chest, the back rounded 45-55° forward, the chin tucked, the head at about half its standing height, a hand to the ground |
| Low skid | to **10** from contact (1337) | stays that low, sliding to a stop, dust behind; the head comes up in the last 3 |
| Rise | **6-7** (1338-1343) | stands up *turning* (more than half a turn in the reference: his back is to the lens at 1340) into the wind-up of the next move |
| Next move, hold | 4, then 30+ | the weapon whipped round into a wide pose that is held, and the weapon goes on moving |

### A line-up is five people, not one copied (shot 7)

Each has its own stance, its own height and its own idle: a weight shift every 2-4 s that takes about 0.6 s and is then
held, a weapon tapped in the hand, a look to the side, a foot re-placed, shoulders rolled. No two share a pose or a
rhythm. They stand staggered in depth and overlap from the camera; the camera is at ground level, travelling sideways,
and the figures fill about 65% of the frame's height.

### Runs lean, and every runner is at its own phase (shots 12, 17, 18)

A run leans 20° (easy run) to 30° (sprint); the head stays level; a weapon is carried (on the shoulder, or cocked at
the hip), not pumped; a heavy body rolls its chest against its hips with the free arm low and wide. A stride cycle of
the heavy in shot 17 is 12-14 frames (4.3-5 steps a second). In a group no two neighbours' feet fall together.

### A hold is short, alive, and ends in a move

Measured on the reference frame by frame (the critic's `outputs/skill-tests/body-acting/round-01/critic/reference-notes.md`);
round 01 of this skill held its poses three to six times as long and they went dead (under 2/255 of picture change a
frame: a paused film).

| Measure | Reference | Rule |
| --- | --- | --- |
| A pose after a blow or an order | **10 frames** (shots 16, 19), then the next move starts | `hold` 10-14 (the default is 12), and every beat has a `then`: a new stance, a step back, a guard, the next beat |
| The longest hold | 31 frames (the hero pose of shot 23) | 31 at most, and only with something still travelling through all of it |
| What moves in a hold | the weapon's chain for the whole 31 frames, the cape, the camera arcing from 84% to 60% | `follow()` on everything hinged (a cape as wide as the shoulders in 4-5 lengths, a plume, a tail of hair), the hold's breath (`act` carries arms, head and chest on it), `life`, and a camera that pushes in or arcs: never a locked camera on a held pose |
| Dead frames | none: no principal is still for a third of a second | weapon, head or free hand moves 0.5 cm a frame, in every 8 frames |

### A pose the lens does not see was not acted

| Measure | Reference | Rule |
| --- | --- | --- |
| A raised or levelled weapon | its whole length across the frame | the lens sees **0.85** of its length and more (`seen(fig, camera).weapon`); a blade that points at the lens or away from it is a dot, and a vertical one seen from knee height is half its length: turn it across the view (`showToLens`) or move the camera |
| A spread of arms (a fall, a leap) | an X across the frame | the lens sees 0.85 of the line from hand to hand (`seen().arms`): turn the chest to the lens (`twist`) or put the camera square to the back or the front. And the X must be an X **in the picture**: arms unequal (one well above level, one below), the legs spread across the view and not fore and aft, the body rolled 25-30° (`landing({ roll })`). Level arms and legs spread toward the lens are a T, however wide (round 02) |
| Behind a pose in the air | sky | nothing behind a leap's hang but sky: a low camera, and no tree, tent or wall on the line |
| How big the subject is (feet to the top of the head, share of the frame's height; over 100% means the frame cuts the body) | an order **105%** (helmet at 12% of the height, belt at 72%, cut at mid-thigh; the lens 1.5-2 m off at his knees); a landing **85% on the frame after contact, 54-56% through the skid** (the lens 2-3 m off at the height of his crouched head; rounds 01-02 said 35-45%: wrong by a third); its hero pose 83% falling to 67%; the top of a blow 45%, 60% pressed; a leap 40%; a run at the lens 59% growing to over 90% in 0.93 s | `SIZES` (`order` 1, `hero` .75, `landing` .5, `blow` .45, `leap` .4) and `framed(fig, camera).size`; the check reports `small` under 0.8 of the beat's size. The camera gives ground at half a runner's speed, drops IN with a body that lands (the crouch is less than half his height: a lens that stays where it was shows a quarter of a frame), pushes in through a rise, arcs out through a hold |
| **Frame the body, not the weapon** | the order's sword is whole in the picture only on the 2 frames it arrives (lying 35° across the upper corner); through the hold its point is out of the top and a third of the blade is seen; the fist is at 25% of the height | a raised weapon may leave the frame; the fist and the head may not (the check: `unseen`). Keeping a third of the frame empty so a sword can stand up in it halves the figure (round 02: 51%) |
| What is between the lens and the subject | nothing: the reference goes over a shoulder only when it is the striker's own | `framed(fig, camera, others).covered`: under 0.35 (the check: `unseen`). Film a blow from the striker's side of the pair. Dust is born behind the heels and stays under the bent knees for its first 6 frames (`createDust` events: `low`, `back`, `away`): a cloud as high as the body hides the squash it is there to mark |
| Others in the shot (the men an order is given to) | waist-up or whole at the lower left, 15-20% of the frame high, from the first frame | on ground the lens sees (a lens at his knees looks over anyone standing lower than he does), clear of his body in the picture |

### A leap is long and flat

| Measure | Reference (shot 18) | Rule |
| --- | --- | --- |
| Height under the feet | 0.2-0.35 of the body's height | `leap({ apexH: .3 })` (the default; a share of the figure's own height, so a giant does not hop) |
| Length | 2 body heights and more | `from` / `to` |
| In the air (16 frames) | arms flung wide 6 (a stride with a T of arms), the gauntlets up in a V 0.1 H above the helmet 4, cocked back behind it with the knees tucked to about 80° 4, down in 3-4 | three beats on the arms, chained: the hang never repeats a frame (the tuck is still short in the test film: 1 frame) |
| The one it lands on | guard up 9 frames before the blow; **knocked down where he stands, or driven a step** (corrected 2026-11-27: until then this row said "thrown back half a body's height and off his feet". In the two sword fights a leaping overhead onto a guard leaves her on her feet, HR 2:17.500, and a heavy blow on a raised guard puts her on her back where she stood in 7 frames, 2:03.967) | his guard is a beat that is up before the blow lands; what follows is an `answer` (it starts on the contact frame): `collapse({ kind: 'guard' })` or a step. **Thrown through the air is for a kick, a tackle or a power** (and, in a shield fight, a heavy blow on the board: `SWORD_FIGHT.md`) |
| The landing | out of a fall: knees past 100°, hips at 0.4 of standing, the head at 0.45-0.5. A landing that ends in a blow struck into the ground folds less (the test film's: 92° and 0.52); the reference's fold there (frames 1151-1153) is not measured yet | `landing` / `leap` with `crouch` and `low` poses; `auditActing` reports `no-squash` under 100° or over 0.45 (`blow: true` on the landing: 70° and 0.6, a floor) |

### An idle gesture is one a lens can read

In 2.8 s of the reference's line-up every figure does something a viewer can name. A gesture counts when, inside half a
second, **a hand travels a tenth of the body's height or the head turns 20 degrees**; breath and sway alone do not. One
every 2-3 s for each figure, each on its own clock, and between gestures nobody is parked: head, hands, hips and chest
never all under 0.1 cm a frame for more than 8 frames. Ranks stand shoulder to shoulder (0.8 of a shoulder's width
apart and staggered in depth, so they overlap from a low dolly), and a pass along them lasts 2.5-3 s.

### Arms: folded or straight, never a bracket (round 04, the user's note)

The reference's elbows, read frame by frame at full size (`outputs/skill-tests/body-acting/round-04/ref/ELBOW_CURVES.md`
has every frame and the tiles they were read on; degrees of bend, 0 = straight; a bent elbow is read to about ±15):

| Action (shot, frames) | Elbow | Which joint leads |
| --- | --- | --- |
| The order's sword arm (16: 1030-1065) | 45 at the hip (1030-1038); 40, 20, 10 (1039-1041); **straight, 5-15, for 16 frames (1041-1056)** while the shoulder swings it 150° out through the side, up to 68° above level and down again; 60, 90 (1057-1058); 100-110 carried across the chest | the elbow opens first (12-15° a frame, straight before the arm is level), the shoulder swings the straight arm (35° a frame), the blade hangs 50-90° behind the travelling arm (the grip, not a wrist on a straight arm); **then the elbow folds again** (35-45°) as the fist comes in beside the top of the helmet (1045), and the hand turns the sword over, through the arm's line, to a cock 25-35° past it (1046-1050: "The blade in the hand") |
| The order's free arm (16) | 20-30 hanging; **thrown out wide and straight 1046-1053**; 90 across the chest by 1057 | 5 frames after the sword arm |
| A punch, the reference's thrust (22: 1295-1320) | cocked 40-60 (1295-1298), 90 as the fist comes through (1299), **0-5 for 15 frames (1301-1316)** with the body in line behind it | body and shoulder first, the elbow last and fastest (45° a frame) |
| The leap (18: 1134-1150) | wide and straight 0-10 (1136-1138); fists over the shoulders 60-90, changing every frame (1140-1146); **straight at the slam (1150)** | folds 35° a frame, opens 27 |
| A two-handed raise and blow (19: 1188-1203) | two straight arms overhead (1188-1192); **pressed on the shield at full stretch, the weapon within 15° of the arms (1196-1203)** | |
| A run (17) | each elbow about 15 behind the body, 50-70 in front, every stride | |
| Waiting (7) | hanging long, 5-20, or folded about 90 on a thing carried in both hands | not measured over time |

What it adds up to:

- **An elbow has four states** (the round-04 review corrected "two"): **hanging**, 10-20°, drifting 3-5° over 85
  frames (shot 7); **carried high**, long but never locked, 10-35° (the order's raised arm through its hold, shot 16
  frames 1046-1052); **folded** for a carry, a guard or a cocked wind-up, 45-110°; **straight**, 0-15°, at the extreme
  of a point, a thrust, a punch, an arm thrown wide, a slam, a blow landed (for a blow that SWINGS, "landed" has its own rule: "A cut is not a point", below). It goes from one to another in 2-4 frames
  (12-45° a frame).
- **"Definitely straight" is the user's rule for a pose that points**, and the check's 25° is the user's limit, not
  the reference's: read at native size the reference's own raised arm kinks 13-25° at the elbow through the hold (the
  review of round 04, "the two disputed readings"). So a point or a sword put up at the sky arrives straight **with its
  blade in the arm's line**, and then the ARM gives: 5° as it arrives, 10-15° three frames later, about 10° with the
  breath (`give`). What lives in the hold is the arm and the body, never the blade against the arm. (The reference's
  own order is not a straight raise at all: its fist stops beside the helmet on a folded arm. See the next heading.)
- **The blade belongs to the forearm** (round 06; until then this line said "the blade arrives last ... 6-7 frames
  from the fist's stop to the blade's", round 05 built it, and the user read it as a sword falling out of the hand).
  The rule is under the next heading, "The blade in the hand". A thrust's point is on its line before the fist moves
  and stays on it (`cockArm` and `lead`).
- **An arm comes down from overhead by folding**: the fist passes the chest into a guard (`then:` a guard), as a
  thrust recovers. A straight arm turned through 160° is a clock hand, and a folded one swung the same way is a
  bracket (`locked-elbow`).
- **A bent arm does not swing.** The longest stretch at one bent angle is 7-9 frames, in a carry, with the fist
  staying by the body. An arm that travels is straight, or its elbow is opening or shutting.
- **A reach is written from the shoulder**: how far the fist is from it, as a share of the arm's length, is the elbow
  (1: straight; 0.97: 28°; 0.87: 60°; 0.71: 90°; 0.5: 120°). Until round 04 every weapon pose was a fist near the
  shoulder with the blade aimed by the wrist: the order held 62°, a thrust ended at 83° with the blade 45° off the
  forearm, a waiting arm hung at 100°.
- **A point and a thrust are one line**: shoulder, elbow, fist and blade. A raise may tip its blade (the reference's
  is 55° off the arm at the hold); the arm under it is straight.
- **A straight arm with a blade is a long lever.** `over: .12` on a beat swings its point 20° past the pose and back:
  use `over: .03-.06` for a point, a thrust or an order.
- **Which joint leads is per action.** Raising: give the elbow a lead (`leads: { ...A.LEAD, elbowR: 2.5 }`), so it is
  open before the arm is level. Thrusting: the defaults, which leave the elbow to the last frames of the strike.
- **The sword stays in the picture by framing**, never by folding the arm ("The order's lens", below).

**What a carrying arm does** (the review of round 04, R4; the reference's shots and frames):

| | The reference | Frames |
| --- | --- | --- |
| A weapon in the fist at a run | the arm pumps like the other one: the elbow 10-30° behind the body, 60-90° in front, once every 8 frames (a sprint) to 16 (at the lens); the weapon within 15° of its angle to the forearm | shot 17: 1068-1099; shot 18: 1100-1128 |
| A shield carried in a charge | rocks 35-40° and back once a cycle of about 20 frames | shot 14: 962-992 |
| A sword at the hip, standing, in an action shot | 9-18 frames within 5°, then it goes | shot 16: 1030-1038; shot 12: 766-784 |
| A hanging sword arm in a rank | 10-20°, drifting 3-5° over 85 frames | shot 7 |
| A thing carried in both hands in a rank | elbows 70-90°, a bob of about 5°; one arm leaves it for a gesture inside 2.8 s (a fist up over 12 frames) | shot 7: 390-474 |
| A weapon resting on a shoulder | not in the reference at all: at a run its weapons are carried low | |

So: a carry stays folded **and goes on living**: the elbow under it opens and closes about 10° every couple of
seconds while the blade keeps its line (`idle`'s `carry`), it is lifted and laid down again (`reseat`), and at a run
a weapon low in the fist pumps with the arm (`runStyle` `carry: 'heavy'` with `steady`). Nothing holds one elbow
angle for seconds (`frozen-elbow`).

**The order's lens** (the user's first item of round 05). Seen from his knees at under 2 m, the tip of a blade on a
straight raised arm stands about 55° above the lens, and men 11-15 m beyond him on his own level stand between 3°
below and 7° above it: close to 60° of height, more than a 54° lens shows at any aim. A wider lens gains almost
nothing (the figure is 59% of the picture's height at 54° and 63% at 66°: the lens only backs off less). What gains is
the lens's **height**: at mid-thigh (0.8 m above his feet instead of 0.55) the tip stands 7° lower and he is 69%, cut
at the shins. Ask `frameFor` for all of it, and do not tilt for the sword: be on that frame before the wind-up
starts and let the blade come up into a picture that is already there.

```js
const lens = frameFor(captain, { size: 1, side: 'front', height: .8, fov: 54, weapon: 1, x: .25, also: hisMen, margin: .03, tilt: -3.4 });
const RAISE = A.showToLens(captain, UP, { mark, eye: lens.pos.toArray(), arm: true });   // then find the lens again for RAISE
```

The reference's own captain is 105% of the frame, loses the top third of his blade through the hold and has only the
heads of his soldiers in the corner: **tip, men and 105% do not fit one lens.**

### The blade in the hand (round 06, the user's second note)

Read on the reference's swing at 30 fps and full size (shot 16, frames 1030-1067; angles in the picture, 0 level out to
the sword's side, 90 up, over 90 tipped back over his head; good to about 10 degrees):

| Frames | The sword arm | The blade | Trunk, head, free arm |
| --- | --- | --- | --- |
| 1030-1040: the stand | hangs at his side, elbow 35-45, the fist at his belt | hangs past his hip (-65), near the forearm's line | bowed 20-25° over the lens, head down at it; the free hand out at the lens |
| 1041 | the whole arm out to the side to level in this one frame, the elbow open | has not started: it hangs straight down from the fist, 90° behind the arm | the trunk starts up |
| 1042-1044 | 5, 45, 60° above level | -52, -5, +3: 50-57° behind the arm, a smear | the head lifting |
| 1045: **the fist stops** | beside the top of the helmet, a hand's width out: the elbow has folded to bring it in | +32: still 35° behind | **the free arm is thrown out on this frame**; upright, going back |
| 1046-1050: **the cock** | the fist stays; the end of the hand turns with the sword | +47, +60, +72, +87, +105: **12-18° a frame, even, through the arm's line** | leans back 10°, chin up; the free arm rising |
| 1050-1053: held | the elbow sinks out to the side | 105-115, under 5° a frame | |
| 1054-1057: out and down | out to the side, long; then down and in to the belt in one frame | 80, 62, 45, 50: still pointing up, the hand leads | the free hand comes to the hilt |
| 1058-1061: the crouch | both hands on the hilt at his belly | across his chest at 55 | bowed over it, eyes on the lens |

The rule it gives, and the user's two notes with it:

1. **The blade belongs to the forearm.** While the fist is still (under 5 cm a frame), what it holds does not change
   its angle to the forearm by more than 3° a frame, unless the move is a turn of the hand written as one (3).
2. **Lag is for travel.** While the fist travels more than 20 cm a frame the blade may hang behind the arm, up to 60°
   (90 on the frame the arm starts), in the plane of the swing, behind the travel and never ahead of it. It is under
   15° on the frame the fist stops if the pose that follows is a line (4).
3. **A turn of the hand is a move.** It has a start pose and an end pose, goes at an even rate (10-20° a frame, no
   step under half the largest), does not ease into the forearm's line, and ends on a pose a hand holds: a cock
   (20-40° past the forearm, back over the shoulder) or a hammer grip (80-90° to a forearm that is level or low).
   Then it is still.
4. **A point, a thrust and a sword at the sky on a straight arm are a line**: the blade within 10° of the forearm on
   the frame the fist stops and after. It arrives with the arm.
5. **Never**: an elbow under 20°, a fist that has stopped, and a blade more than 15° off the arm and still closing on
   it. That is the user's screenshot.
6. **The sword is held under its guard and the hand turns with it.** Held by the end of its handle a sword swings out
   from the fist like a flag; in a fist that stays square on the forearm every turn of the wrist is a sword swivelling
   in the hand. `gripAtGuard(prop)` and `wristFists(fig)` (section 2).
7. **Look at it as the user does**: every frame from the fist's stop to the end of the turn, in the Theater bundle,
   at 30 a second and at 20 (the Theater has no motion blur, and at 20 fps a move of 5 frames is 3 pictures).

### A cut is not a point (round 07, the user's third instruction)

The two rules above ("an elbow is straight at the end of every reach ... a blow landed", round 04; "on a straight arm
the blade is in the arm's line on the frame the fist stops", round 06) were written for a sword held still, and they
are right for one. Applied to a blow that swings they made every cut the picture of a thrust: a straight arm aimed at
the man, the POINT stood in his body or on his board, and held there. The critic measured eleven cuts of the two
fights on native frames (REFERENCE-STUDY 6.2 F0; angles read to 15 degrees). **In none of them is the point on what the
cut strikes.** Both rules stand, side by side:

| | A POINT: a thrust, a levelled blade, a salute, a sword raised to the sky, a point at someone | A CUT: any blow that swings (overhead, diagonal, level, low, rising, backhand; an axe, a club, a fist) |
| --- | --- | --- |
| The arm at the end | straight, the blade in the forearm's line (0-5 degrees) on the frame the fist stops; nothing turns in the fist after (the notes of 2026-11-26 stand as written) | at the **contact**: straight with the blade in its line (a LONG cut), or bent 45-70 with the blade 30-60 off the forearm while the trunk turns (a CLOSE cut); at the **finish**, 2-4 frames after: long, pointing AWAY from the man |
| What meets | the point, on the aim | the **middle third** of the blade (0.3-0.7 from the guard); the point 0.3-0.6 of a blade's length beyond what it meets |
| How it arrives | along the blade's own line | **edge-first**: across the blade's length, after a sweep of 45-150 degrees in the two frames before |
| What it aims at | the target's centre | the line through the target and past it: over the head, beside the shoulder, through the far side; or the blade that parries |
| After | held on the aim 8-10 frames | on a body: on through 90-180 degrees to the far side, never held in him; on a blade or a haft: stopped, slid into a bind or carried past; on a board: it lies across the face, then comes off |
| The call | `reach({ blade: 'arm' })`, `pointArm`, `thrustArm`, `cockArm`, a beat's `lead` | `swing()`; `reach({ blade: 'across', lay, bladeOff })` for a blade laid 30-60 degrees off the forearm |

Measured on `swing()` as `act()` plays it (`tests/cineActingFight.test.js`; `outputs/skill-tests/sword-fight/round-03/tools/probe-acting.mjs`):
the meeting place half a blade from the fist in every plane; a long cut's blade travelling 71-88 degrees off its own
length on the contact frame (a thrust of the sword kit: 27-31; the older sword kit's cut met at 0.85-1.0 of its blade);
a sweep of 91-125 degrees in the two frames before; 124-131 degrees further round four frames after; the trunk turning
81-83 degrees; the front sole down on the contact frame and 9 cm in the air on the frame before.

**How a cut gets there edge-first** (two mistakes of this round, kept as rules):
- **A long cut: the arm is out a frame early.** By the frame before the contact (`mid`) the arm is already long, 45
  degrees short of the contact in the swing's own plane, the blade 25 degrees behind it; arm and blade then sweep
  onto the contact as one line about the shoulder. A fist driven out along the blade's line while the blade turns
  arrives point-first. The fist travels under 1.2 m in that frame (Theater Mode has no motion blur).
- **A close cut is laid across and DRIVEN in.** By `mid` the blade already lies as it will land, the fist a forearm
  short; the last frame is the fist's and the body's drive, straight in. A blade turned about the fist from pointing
  at the man to lying across him is travelling BACK toward its holder when it gets there: its outer half has been
  through what it "lands" on. Its wind-up holds the blade up over the sword shoulder, so the way to lying across goes
  over the top.

### A swing is the whole body (round 07)

Seven blows of the fights, frame by frame (REFERENCE-STUDY 1.4), share five things. `swing(fig, { plane })` is round
06's recipe ("the swing, as a recipe", below) made a call with them in it:

| | The fights | `swing()` |
| --- | --- | --- |
| The trunk | turns 60-120 degrees through a cut; never an arm swung from a still chest | `turn: 1.4` (80 degrees) from the wind-up to the far side |
| The step | the front foot lands on the strike frame or one before; 0.3-0.5 of the height | `step: .4`: in the air on the frame before, down on the contact frame; the other foot set back during the wind-up |
| The free arm | goes the other way (flung back for balance, HR 1:59.867) | forward in the wind-up, thrown back through the strike (`free: false` keeps a board arm) |
| Level | the head drops 0.3-0.5 of the height into a lunge or a crouch and is back up in 3-4 frames | the hit sinks into a lunge; `level: 'deep'`; the `rising` plane comes up out of a crouch |
| One blow into the next | the follow-through or the landing IS the next wind-up | `chain()`; `through` on a beat |

The planes (`SWING_PLANES`), with the frames the fights give each (wind-up / strike):

| Plane | Travels | Frames | Seen at |
| --- | --- | --- | --- |
| `overhead` | down over the head | 3 / 3 | HR 1:57.200-.400 |
| `diagonalR` (`diagonalL`) | from the sword shoulder (the other) down to the far hip | 2-8 / 2-4 | HR 2:02.200-.400, 2:09.200-.433 |
| `level` | across, at the waist to the head | 1-5 / 1-3 | HR 1:59.833-.900, HS 1:09.367-.433 |
| `backhand` | the same arc back; no wind-up of its own | 0 / 3 | HR 2:08.133-.233 |
| `low` | a sweep at the legs, from a deep lunge | 2-4 / 2-3 | HR 2:07.267, HS 1:06.000 |
| `rising` | up out of a crouch or a follow-through | 0-3 / 3 | HR 2:00.600, 2:12.033 |

### Level and width (round 07)

A fighter's head goes between 0.5 and 1.0 of the body's height at least once a second in an exchange (HR: 0.6 landing,
1.0, in the air, 0.5 lunging, 0.9, all in 1.3 s). The fights' lunges are 0.8 of the height wide and more, the rear leg
straight far behind. **This rig cannot be that wide**: its legs are 0.35 of its height and `solveStance` keeps both
boots on the ground, so `POSES.deepLunge` is 0.6 wide with the hips at 0.28 of standing and the middle of the head at
0.55 of the height (the lunge: 0.55 wide, the head at 0.66). It is what the rig has for "low and long".

### Getting out of the way (round 07)

Nine dodges in the two fights (REFERENCE-STUDY 1.3, 2.3). **Every one starts on or before the first frame of the strike
it avoids** (none after it), takes the body 0.2-0.5 of its height off the blade's path, and ends in a guard or a
wind-up 3-6 frames later. `dodge(fig, { kind })` gives key poses from the threat's contact frame and how the mark
moves:

| Kind | The body | Frames | Against | Seen at |
| --- | --- | --- | --- | --- |
| `step` | a pace back, 0.4 of the height, the weapon low | starts 5 before the contact, set 2 before | a cut, any height | HR 1:57.800 |
| `lean` | the shoulders back 30 degrees over hips that stay | 2 | a level swing at the chest or the head | HR 2:08.033 |
| `turn` | a half turn off the line with a step to the side; on round to face him in 12 | 6 | a cut or a thrust along the line | HR 2:09.333, 2:18.500 |
| `duck` | the head to 0.6 of the height, the weapon drawn back level: **the same pose is a wind-up** | 2 | a cut at the head | HS 1:09.100 |

### A kick (round 07)

HR 2:19.100-.300: the knee to the chest for 3 frames (in the air), the leg straight in 1, the sole ON the target for 2,
back in 3; the one kicked is in the air 6 frames after the contact and thrown about 2 body heights. `kick(fig, { side,
tall, air })`: `tall` 0.5 is a belly from the ground; a chest (0.62) is a flying kick (`air: true`); `sole` says how
far ahead of the mark the sole is, to stand him by.

### Going down where one stands, and being thrown (round 07)

What follows a blade in a body, in both fights: **4 of 4 regular fighters go down where they stand, within 3-14 frames;
none is thrown and none fights on.** What throws a fighter is a kick (2 heights), a tackle (1), a power. `collapse(fig,
{ at, kind, from, mark, dir })` has no frame in the air and moves the mark under one body's height:

| Kind | The body | Flat by | Seen at |
| --- | --- | --- | --- |
| `fold` | folded forward at once (the head from full height to the waist's in 2-3 frames), what he holds dropped, over onto his face | 14 frames | HR 2:00.000-.567 |
| `knees` | onto both knees, the head bowed; 8 frames later forward onto his face (`stay: true` keeps him kneeling) | 4 (on his knees) | HR 2:02.400-.533 |
| `side` | tipped over sideways, sliding at most one height on the floor | 3 | HR 1:58.967-1:59.067 |
| `back` | a stumbled step back on one leg, then over backwards | 13 | HR 2:14.400-.833 |
| `guard` | knocked onto his back where he stood by a heavy blow on his raised guard, what he holds still up; `rise` gets him up | 7 | HR 2:03.967-2:04.200 |

`fn.release` is the frame what he holds leaves his hand (`fold`: 4 after the blow); `dropPath()` is where it falls,
for a twin of it. `wounded(fig, { side })` is for a HERO only (the user, 2026-11-27: "Fighting can only continue if
the figure is a hero in the story and is supposed to be especially strong based on the story setup"): hunched over the
wound, the arm on that side hanging, for 20 frames at least before he comes back to a guard (HS 1:10.600-1:11.167).

### An answer waits for the blow (round 07)

Dodges start by the strike's first frame; **a struck body does not move before the contact frame** (the fights: the
eyes drop within 2 frames of the contact, HR 1:59.867-.933). A beat's default leads start the hips 1.5 frames before
the beat, which is right for a body that acts and wrong for one that is acted on: the archery skill found a struck man
moving before the arrow. A beat that says `answer: true` has `at` as the CONTACT frame: nothing of it shows before
that frame (no part is read ahead of time), it is thrown fastest on the frame after and has arrived `react` (3) frames
later.

### No two neighbouring actions in one shape (round 07)

18 distinct body shapes at a contact in 28 swings of the group fight, 12 in the duel; no two exchanges alike. A shape
is the attacker's level, the trunk's turn, the plane of what is swung and the feet. "A line-up is five people, not one
copied" is about figures side by side; this is about one figure's actions in a row: change the plane, the level or the
side with every blow.

### Arm gestures: the hand's path, not the arm's angles (round 09, the user's fourth note)

For every arm move that is not a weapon's: a wave, a point, a reach, a thing picked up, handed over, drunk from,
thrown or caught, a punch, a hand laid on someone, a prayer, hands over the head, a hand over the eyes, a fist raised.
Each rule has a frame of the test that shows it (`film/references/skill-tests/ARM_ACTING/NOTES.md`, `G1`-`G21`).

1. **Write where the hand is; let the rig find the arm.** A key says where the hand IS (on a spot of a body, at a
   point of the world, on another figure, or by the shoulder in shares of the arm's length), which way the elbow
   points and how the hand is turned. The rig's two-bone arm IK finds the shoulder and the elbow on every frame. An
   arm typed as `armR` and `elbowR` per pose is for a carry and an idle, never for a hand that touches or aims at
   something.
2. **A contact is exact, and stays exact.** A hand on a thing, a shoulder, a mouth or another hand is within 2 cm on
   every frame of its hold, while both bodies breathe and shift: the target is read again each frame (a spot of a
   figure, an object, a function). "Near" reads as a hand floating by a shoulder.
3. **Head, trunk, hand, in that order.** The eyes go to the thing 4-7 frames before the hand starts; the trunk's
   lean and turn arrive a frame before the hand; the shoulder rises with an arm that rises (`shrug`, `lift`); the
   trunk answers each swing of a wave a frame behind the arm. An arm that moves on a still trunk under a still head is
   the stiffness the user named.
4. **Speed has a shape.** A reach leaves slowly, is fastest in the middle and comes onto the thing at under a third
   of its top speed, then WAITS on it 3-5 frames before the thing moves. A hand laid on a person slows over its last
   4 frames. A blow and a throw do the opposite: they are still speeding up at their end and fastest on the last
   frame. Nothing travels at one even speed from key to key.
5. **The path bows.** A hand goes on a line with a bow of 5-15% of its length, on an arc about the shoulder (a throw,
   a toss), or through a named point round the body (hands coming up the front for a prayer). It never passes through
   its own trunk or head: it is pushed round them.
6. **The elbow points somewhere, and that changes.** It hangs down and a little out at rest, goes out to the side as
   the hand rises past the shoulder, is high and behind in a throw's wind-up, in beside the face in fear, in by the
   ribs in a guard. The elbow's direction and the wrist turn as rotations between keys, not as three angles each
   blended on its own.
7. **Straight for a far thing, bent for a near one.** A point at something across a field is a straight arm on the
   line from the shoulder to the thing (under 18 degrees at the elbow through the hold: rounds 04-06's rule). A thing
   within a pace is pointed at on a bent arm whose FOREARM lies on the line to it (within 6 degrees), the hand at
   about 0.72 of the arm's length; an elbow hung off that line points somewhere else.
8. **The wrist keeps what is held.** A cup is level (within 1 degree) from the table to the mouth, whatever the
   forearm does; then cup and head tip back together (40 degrees of cup, 11-14 of head, over 7 frames). A fist that
   stays square on the forearm carries a cup that spills.
9. **Fast is 3-5 frames, never 1.** A jab is drawn in 2 frames, out in 3, on the thing 2, back in 5; a cross winds 3
   and is out in 4; a throw is 5 frames from the top of its wind-up to the release; hands are at the head 7 frames
   after a fright; a fist is driven up in 4. No hand moves more than 0.6 m in one frame: past that it is in one place
   and then in another.
10. **A hold lives.** Arrived, the hand settles back a little (a point gives 0.5% of the arm, a prayer's hands rise
    2.5 cm in 6 frames), wobbles 4 mm, or trembles 6 mm in fear; and the body's own idle goes on underneath, because
    a gesture is added to the body's pose and does not replace it.
11. **It comes home folded and slower.** An arm returns by folding, the elbow leading, in 13-22 frames: slower than it
    went out.
12. **Nobody together, and the answer is smaller.** Three people who pray start 0.65 and 1.55 s apart with their own
    lengths of hold and depths of bow; three fists go up 0.16-0.2 s apart; a wave is answered by a small one from the
    elbow.
13. **The other body answers.** A shoulder drops under a hand as it lands (the trunk tips 2 degrees toward it over 2
    frames) and comes most of the way back in 6; a catcher's
    hands are up 9 frames before the thing arrives and give with it toward the chest; a taker's hand comes beside the
    giver's and both are on the thing for 5 frames before the giver lets go.
14. **The arm stays on its shoulder** (the user's fifth note). The root end of a raised arm is in or on the trunk on
    every frame (`shoulderGap` under 1 cm): the figure has shoulder caps (`perform()` gives them), and the shoulder is
    carried up by no more than 0.12 of a metre, shrug and lift together. A bare arm turned level out to the side
    stands half its width (11.5 cm) off the trunk, and one lifted 0.2 floats beside the jaw. With caps, a lift past
    0.12 no longer opens a gap; it makes a long arm (the cap is as long as the lift).

The frames of each recipe at its own tempo (`tempo: 1`; marks in frames from the gesture's start):

| Recipe | Marks | In words |
| --- | --- | --- |
| `wave` | up 9, down 38.5, end 51.5 | up in 9; three swings of 5.5 frames, 33 degrees out and 18 in from the elbow; down in 13 |
| `wave({ high: 0 })` | up 7, down 34, end 44 | the small answer: the forearm only, by the ribs |
| `point` | out 10, back 40, end 53 | out in 10, a settle of 4, held 26, home in 13; `jab: true` pulls back a fifth and thrusts again inside the hold |
| `shade` | up 11, down 51, end 65 | the head turns 0.2 rad each way under the hand |
| `pickUp` | on 17, grab 20, carried 32 | over the thing from above, 3 frames on it, then to a carry |
| `give` / `take` | out 11, taken 19 / on 11, taken 16 | set the taker's `on` 3-6 frames after the giver's `out`, and the two `taken` marks on one frame |
| `putDown` | down 15, end 32 | slow onto the surface |
| `drink` | grab 17, lifted 24, mouth 36, tipped 43, lowered 72, down 96, end 113 | 10 cm straight up first; level to the mouth; tipped 18 frames; a pause at the chest; set down where it stood |
| `wipe` | on 9, off 15, end 30 | the back of the hand across the mouth, the head turning against it |
| `toss` / `catchIt` | back 8, release 14 / caught 9 | the catch starts 9 frames before the thing arrives |
| `throwOver` | wound 12, release 17, through 24, end 40 | hips, trunk, elbow, hand; the arm goes on down across the body |
| `punch` (`jab: true`) | guard 9, (jab 19,) hit 21 (36), back 23 (38) | the trunk turns 0.84 rad through the cross |
| `handOn` | on 17, pat1 44, pat2 53, off 69, end 86 | over the shoulder at 13, 9 cm above it, down in 4; a pat is 5.5 cm up in 4 frames and down in 3 |
| `pray` | met 14.5, bowed 21, up 71, parted 85 | the left hand a frame and a half behind the right; the head comes up before the hands part |
| `cower` | covered 8, peek 47, down 55, end 77 | the shoulders first; a look out before the hands come down |
| `cheer` | up 10, down 52, end 69 | drawn in 6, up in 4, two pumps, down folded |

## 2. The tools (`src/cinema/cineActing.js`)

Everything is a pure function of the film clock. Frame counts are at 30 fps and converted to seconds, so a 24 fps film
plays the same durations.

### Poses: `POSES`, `mirrorPose`, `blendPose`, `addPose`, `resolve`

A pose is rig keys (`RIG_ANIMATION.md`) plus a **stance**, in shares of the figure's standing height so any figure can
take it:

```js
footL: [right, forward, lift], footR: [...]   // where each sole stands, from the figure's mark
hips:  [right, forward, drop]                 // where the hips hang over the feet; drop 0 standing, 0.5 a deep crouch
twoHand: 1                                    // the second hand on the weapon's hilt, by IK (0..1: it blends)
```

`resolve(fig, mark, pose)` solves the stance onto the legs (two-bone IK per leg), so **both feet are on the ground in
every pose and through every blend**, the hips sit over one foot when the pose says so, and a stance too wide for the
legs lowers the hips instead of floating a foot. It returns `{ x, z, yaw, phase: 0, stride: 0, q }`:

```js
import * as A from './cineActing.js';
const play = (fig, mark, pose, t) => { const r = A.resolve(fig, mark, pose); D.act(fig, r, t, r.q); };
play(rook, { x: 31, z: 1, yaw }, A.POSES.heroStand, t);
```

What each pose measures on a standard figure (`A.measure`: chest off the vertical, knee bends left/right, hip height
against standing, stance width against height):

| Pose | Line of action | Lean | Knees | Hips | Stance |
| --- | --- | --- | --- | --- | --- |
| `heroStand` | weight on the right leg, hip out, shoulders tipped back over it, head the other way; blade low and out, fist on the hip | 7° | 15/49° | 0.90 | 0.24 |
| `restStand` | weight on the left leg, the right foot resting ahead, the chest sunk | 10° | 56/15° | 0.88 | 0.26 |
| `shoulderArms` | the weapon laid back on the shoulder beside the head, fist on the hip, feet wide | 6° | 15/43° | 0.90 | 0.34 |
| `leanOnWeapon` | both hands on a weapon stood point-down in front (a weapon of about half the body's height) | 22° | 40/25° | 0.92 | 0.27 |
| `crouchReady` | low behind the leading hand: a bow, a scout | 34° | 84/77° | 0.50 | 0.48 |
| `hunch` | a heavy body leaning in over its feet, chin up, arms hanging apart | 30° | 15/21° | 0.89 | 0.41 |
| `challenge` | side-on behind a levelled blade | 4° | 15/18° | 0.86 | 0.42 |
| `ready` | fighting stance: left foot and shoulder lead, weapon cocked at the hip | 9° | 33/15° | 0.85 | 0.42 |
| `commandSlouch` → `commandDip` → `commandRaise` | a C curve forward opening into a reverse C: the weapon straight up, the free hand flung out | 38° → 45° → 18° back | | 0.86 → 0.78 → 0.90 | 0.39 |
| `commandPoint` | the whole body on the line from the back heel to the point | 14° | 15/78° | 0.67 | 0.48 |
| `cheerWind` → `cheer` | a dip, then the weapon punched up and the body stretched after it | 16° → 12° back | 67/66° → 15/19° | 0.80 → 0.96 | 0.28 |
| `overheadWind` → `overheadHit` | a drawn bow, both hands on the hilt above the brow, into a fold over a deep front knee | 20° back → 34° | 15/61° → 60/15° | 0.74 → 0.54 | 0.47 → 0.59 |
| `thrustWind` → `lunge` | wound back, then one line from the back heel to the point | 6° → 22° | 29/50° → 15/82° | 0.81 → 0.48 | 0.41 → 0.55 |
| `slamWind` → `slamHit` | the weapon cocked up in both hands, chest open, into a deep wide squat | 29° back → 45° | → 74/47° | 0.81 → 0.56 | 0.47 → 0.55 |
| `whipWind` → `heroPose` | wound back low at the side, into a wide pose tipped over one leg, the weapon up and out, the other fist punched out | 17° → 10° | 66/34° → 15/88° | 0.76 → 0.64 | 0.43 → 0.49 |
| `recoil`, `shieldBrace`, `shieldHigh`, `shieldCrush` | taking a blow: bent back; behind the board; the board overhead; driven down onto a knee under it | 37° back, 17°, 6°, 34° | | 0.77, 0.67, 0.78, 0.48 | 0.43-0.52 |
| `lookUp`, `kneelBeside` | story poses | 18° back, 24° | | 0.94, 0.50 | |
| `crouchLand` → `slideLow` | the landing: a ball, chin tucked, the weapon arm thrown back; then lower and wider, the eyes coming up | 41° → 43° | 108/89° → 64/70° | 0.38 → 0.37 | 0.45 → 0.59 |
| `takeOff`, `fall`, `leapTuck`, `leapArch`, `reach`, `runStride` | leaving the ground and in the air (the last five are bare leg angles, no stance) | | | | |

`STANDS` are the four that carry the weight on one leg; `LINEUP` orders seven so that neighbours differ in height and
outline. All are for a right-handed figure; `mirrorPose(p)` gives the other hand. `blendPose(a, b, k, fig)` mixes two
(stances as stances; a stance with an airborne pose needs `fig`). `addPose(p, delta)` lays a change on top.

**Writing a new pose**: a stance, a lean, a twist, a head off the axis, two different arms. Then **aim the weapon arm
instead of guessing its angles**:

```js
const keys = A.aimArm(fig, pose, { hand: [right, up, forward], blade: [right, up, forward], flat: [0, 0, 1] });  // shares of height from the mark
// -> { armR, elbowR, wristR } to paste into the pose; keys.miss is how far the fist ended from the target (m)
// flat: the way the broad face of the blade looks. The game's item sprites are flat: a sword held up for the lens
// with its edge to the lens is a line. A blow seen from the side shows its flat by itself.
```

A pose's angles are for a body half a metre wide holding a metre of blade. For a figure with wide shoulders, big
pauldrons or a long weapon, aim the same pose for that figure once, at set-up:
`{ ...A.POSES.slamWind, ...A.aimArm(brakk, A.POSES.slamWind, { hand, blade }) }` (the heavy and the duellist of the test
film do).

**A block figure's hands do not reach over its own head** (the head is 0.29 of its height, an arm 0.35). A weapon
"raised overhead in two hands" is held with the hilt in front of the brow and the blade rising back over the head; a
hilt above or behind the head puts the hands, and then the blade on its way down, through the head.

### Timing: `act(fig, { base, beats, leads, parts, life })`

```js
const blow = A.act(kes, { base: A.idle(5, { base: A.POSES.ready }), beats: [
  { at: T_THRUST, wind: A.POSES.thrustWind, hit: A.POSES.lunge, anticipation: 7, top: 2, strike: 3, hold: 5, settle: 8, to: A.POSES.ready },
  { at: T_BLOW, wind: A.POSES.overheadWind, hit: A.POSES.overheadHit },   // defaults: 9, 5, 3, hold 12, settle 8
] });
play(kes, mark, blow(t), t);
```

- `at` is the time the weapon **arrives**. Time the beat backwards from the cue (the sound, the reaction, the cut).
- `wind` and `hit` are poses; `from` defaults to wherever the body is, `to` to the base. `hold: Infinity` keeps the pose.
- Defaults are `TIMING` (9 / 5 / 3 / 12 / 8). With the body's lead, a `top` of 5 shows the weapon still for 4 frames,
  as the reference's. Change them per beat, not globally.
- `over` (0.12): how far the arrival runs past the pose before it springs back. `sink` (0.03): how much further the
  held pose goes on pressing over about 10 frames, and `breath`: **the hold lives** (a raised sword that goes on
  tipping back: `sink: .09`). The feet do not move in a hold. A blow the ground stops takes `over: 0, sink: 0`.
- `leads` (default `LEAD`: hips 1.5 frames ahead of the weapon hand, chest 1.2, upper arm 0.6, forearm 0.3, head 1.5
  behind) is the overlap. Longer leads stretch the strike: keep the sum under the strike's own length. A lead for one key delays one limb: `leads: { ...A.LEAD, armL: -5, elbowL: -5 }`.
- `parts: ['torso', 'arm', 'fore', 'wrist', 'head']` plays the beats on the upper body only and leaves the legs and the
  place to the base: a slam on the arms while `leap()` carries the body. Beats chain: a second beat starts from
  wherever the first has brought the body (arms flung wide, then up, then down).
- `life: t => pose` is laid over everything, holds too: a head that goes on looking about.
- A crowd answers a leader with the same beat on a different delay each (7, 11, 16, 22 frames), never one delay, and
  goes on (a pump of the weapon every 11-15 frames, each on his own count).
- `perf.actions(fig, tip, name)` lists the beats for the check.

### Landings and leaps: `landing(fig, o)`, `leap(fig, o)`

```js
const fallIn = A.landing(rook, { at: T_LAND, to: [x, z], heading, speed: 5.4, height: 4, ground: GY,
  yaw0, yaw1, into: A.POSES.whipWind, hand: 'L', pivot: 'L' });   // squashIn 2, slide 10, rise 7 by default
const perf = A.act(rook, { base: fallIn, beats: [{ at: fallIn.end + 4 / 30, wind: A.POSES.whipWind, hit: A.POSES.heroPose, anticipation: 1, top: 0, strike: 4, hold: Infinity }] });
play(rook, {}, perf(t), t);                                    // the pose carries its own place
for (const e of fallIn.events) dust.burst(e);                  // A.createDust(scene)
```

The fall is a parabola (gravity 21.6 m/s² by default), the skid covers `speed × slide time / 2`, the body turns from
`yaw0` to `yaw1` in the rise, one hand comes to the ground and leaves it over a few frames, and `resolve` marks the
figure airborne for the motion check while it is off the ground. **`pivot: 'L' | 'R'`** turns the rise about that foot:
it stays where the skid left it and the other swings round with a small lift. Without it both feet circle the middle
of the body, which is a turn on ice.

`leap` adds a take-off (`at`, `from`, `to`, `air` frames, `apex`): until the take-off the place is the caller's route,
so a sprint goes straight into it. `airPose: A.POSES.leapArch` and `pitch: [.3, -.28, .2]` lean the body into the
jump, arch it back at the top and throw it forward onto the blow; the legs go on swinging through the hang.

### Idles: `idle(seed, o)`, `lineup(n, seed, o)`

`lineup(5, seed, { bases, kinds, looks })` returns five functions of time, on `LINEUP`'s poses unless `bases` gives
each figure the stance that fits what it holds. Gestures: `glance`, `tap`, `adjust`, `lookDown`, `shiftFoot`, `chinUp`.
An idle is also the right `base` for `act`, so a figure waiting for its beat is alive. Give a look a side that suits
what is carried (a head does not turn into the blade on its own shoulder).

### Runs: `runStyle(w, o)`, `groupRun(n, seed)`

```js
const w = route(t), who = RUNNERS[i];                           // cineGait route; RUNNERS = A.groupRun(4, seed)
D.act(fig, w, t, A.runStyle(w, { carry: 'weapon', who }));      // carry: 'pump' | 'weapon' | 'shoulder' | 'shield' | 'heavy'
D.act(brakk, w, t, A.runStyle(w, { carry: 'shoulder', heavy: 1 }));   // a heavy: the mace on the shoulder, the chest rolling
```

The path still drives the body (`cineGait.js`); `runStyle` adds the lean for the speed (`runLean`: 20° at 3.5 m/s to
29° at 7 m/s), the roll from foot to foot, the carried weapon, and the runner's own phase and cadence. `carry` may be
arm keys of your own (`aimArm` for the figure).

### What hangs on the body: `follow(fig, place, t, { part })`

A cape (or a plume, a tabard) hinged on the body swings back by the speed the body had 4 frames ago, so it keeps flying
after the body stops and then drops; it lifts in a fall and never swings into the back. **Build a cape in hinged
lengths** (`part.userData.chain = [second, third]`, each a child of the one above): each length then follows the one
above a lag later, a wave runs down it, and it drapes off a bowed back. One rigid board swung 60° reads as a plank.
`place(t)` must pose the figure. For cloth that folds, bake it (`cineBake.js`).

### Small things

`gripAtMiddle(prop)` moves an item built from its end (the game's bow sprite) so the fist holds it at the middle.
`createDust(scene)`, `soleOf(fig, side)`, `measure(fig)`, `strikeProfile(points, at)`.

### Added in round 02: the lens, the ground, the build of a body

| Tool | What it is for |
| --- | --- |
| `seen(fig, camera)` → `{ size, inFrame, headIn, arms, weapon }` | what the lens has of a posed figure: its height as a share of the frame, whether head and feet are in it, and how much of the hand-to-hand line and of the weapon's length lies across the view (1: all of it, 0: end-on). Measure a key pose before filming it |
| `showToLens(fig, pose, { mark, eye, keep, lift })` | the pose with its weapon arm aimed again so the blade lies across the view from `eye` (the camera's place), its flat to the lens, the fist where it was. For an order, a hero pose, the top of a blow |
| `posesFor(fig, { aims })` | the library fitted to one body: every aimed pose solved again for this figure's shoulders and weapon (`AIMS`), tipped clear of its own body (`cineBodies.heldClashes`). A body that carries a thing its own way (a mace over a big pauldron) passes `aims` once. Use `posesFor(fig).overheadWind`, not `POSES.overheadWind`, for any figure that is not the plain rig |
| ankles: `levelBoots(fig, ankles)`, `lowestOf(fig)`, `measure(fig).sunk` | the rig has no ankle: a boot is a box on the shin and tilts with it, 0.2 m into the ground in any crouch. Every pose with a stance now levels the boots on the ground under the shins (the pose key `ankles`, set by `solveStance`; a hook on the figure's `onPose` applies it) and lifts whatever is still under the ground. `sunk` is how far the lowest boot vertex, shin corner or knee corner is under the figure's ground. **Do not use the rig's own `crouch`, `kneel` or `sitFloor` keys for a body in shot**: they have no ankle (0.19-0.27 m under) |
| `liftL` / `liftR` (pose keys, `ironFigure.js`) | the shoulder carried up to 0.22 m for an arm raised overhead (0 by default: no existing pose changes). `overheadWind` uses 0.1 (fists 0.1 of the body's height above the top of the head, the reference's 0.085); `slamWind` still 0.2. Without it a block figure's fists stay under the top of its head. A lift of 0.2 opens a gap at a bare shoulder: cover it (a pauldron) or use 0.1. On a figure with `shoulderCaps` (round 09; `cineGesture`'s `perform` gives them) the arm's root follows the lift into the trunk and there is no gap; the arm then reads longer by the lift, so the gesture recipes keep shrug and lift together under 0.12 |
| `follow(fig, place, t, { parts })` | several hinged things at once, each `{ part, gain, max, period, damping }`: a damped spring that starts late, swings back by the body's speed and, when the body stops, swings on past its rest and back for about 20 frames. A cape is as wide as the shoulders and in 4-5 lengths (`userData.chain`) |
| `leap({ apexH })` | the height under the feet as a share of the figure's height (default 0.3) |
| `idle(seed, { alive, energy, rate })` | an always-on layer (breath, sway, the hips a quarter of a breath behind the chest) so that nothing is ever parked; the gestures `glance`, `tap`, `adjust`, `lookDown`, `shiftFoot`, `chinUp`, `hitch` (what is on the left arm lifted), `heft` (the weapon swung off its rest) |

### Added in round 03: size in frame, hands apart, a top that travels, a fall that is an X

| Tool | What it is for |
| --- | --- |
| `framed(fig, camera, others)` → `{ size, head, facing, headIn, handIn, covered, by }`, `SIZES` | how a figure sits in the frame, built on `cineFraming.js` `framing()` (the head, headgear included): its size feet to head top as a share of the frame's height, whether the head and the weapon hand are in the picture, and how much of its body is behind a nearer figure. `SIZES` is the size each kind of beat is filmed at. There is no `frameFor(fig, { size })` yet (the camera distance for a size): that is `camera-shots`' to own |
| `grip2: [along, under]` (pose key) | where the second hand holds the weapon when not on the hilt: shares of the body's height along the weapon from the first fist, and under its line (a palm under a blade held level). Poses that differ in it blend: the hand slides along the weapon |
| `POSES.overheadLift`, `POSES.overheadWind`; a beat's `topTo` | the top of an overhead raise: `{ wind: P.overheadLift, topTo: P.overheadWind, hit: P.overheadHit, top: 5 }`. The top travels from `wind` to `topTo` at an even rate (the blade swings 25-30° while the fists stay overhead), in place of the old `drift`, which could only carry the arms a little further the way they came (a 7-frame freeze in round 02, and a blade into the head when it was made larger) |
| `POSES.fall`, `landing({ roll })` | the fall as an X in the body's own plane (one arm 45° above level, the other 18° below, the legs 61° apart with the knees under 30°) and the whole body rolled in that plane about its middle (`roll`, rad; choose the sign so the high arm goes higher), upright again for the ground |
| `POSES.reach` | the frame of contact: knees 40°, not straight |
| `carry` (a key `landing` returns, `resolve` applies) | what is left of a leap's pitch after contact goes to the chest (4 frames), whatever beat plays on the torso; the legs stand on the ground. Before, the whole body stayed pitched about its feet: toes 8-11 cm under the ground |
| `createDust` events: `low`, `back`, `away`, `size` | a landing's dust kept under `low` m for its first 6 frames (twice that later), born `back` m behind the feet, not thrown toward `away` (the lens) |
| `auditActing` | new kind `small`; `unseen` at 0.85 and for a head or a weapon hand out of the picture or a body in front; `no-squash` at the reference's 100° and 0.45; `long-hold` at 16 (a declared `hero: true`: 31); a body pitched by `fly` skipped only while it is in the air; what a film switches off (`show: false`, no `size`) is returned as a note (`kind: 'not-checked', note: true`) and printed. Actions take `size`, `hero`, `show`, `idle`; landings `blow`, `size`, `spread` |

### Added in round 04: arms that reach

| Tool | What it is for |
| --- | --- |
| `reach(fig, pose, { side, toward \| at, extend, blade, flat, via })` → `{ armR, elbowR, wristR }` | the arm keys for a fist placed from the shoulder: `toward` a direction (in the mark's frame) at `extend` of the arm's length, or `at` a point (shares of height from the mark; a point out of reach is reached for with a straight arm and `.short` says by how much). The elbow is whatever the distance asks. `blade: 'arm'` lays what the fist holds along the forearm; a direction turns the wrist to it; `flat` turns its broad face. `via: 'side' \| 'front'` chooses the way round the shoulder a blend from a hanging arm will take (the reference's order goes out through the side). It never rolls the upper arm: a folded arm with its fist far out to its own side is outside it (`.off` says so; use `aimArm`) |
| `pointArm(fig, pose, toward)`, `thrustArm(fig, pose, to)`, `cockArm(fig, pose, aim)`, `carryArm(fig, pose, where)` | "point the sword at the sky", "thrust to there", the cock before it, "carry at the hip" (`CARRIES`: `hip`, `low`, `chest`, `guard`, or your own reach): each returns the pose with the right elbow |
| `REACHES` | the library's reaching arms written as reaches: the order, the cheer, the hero pose, the point, the challenge, the lunge, the blows landed, the hanging arms of the stands. `posesFor(fig)` fits them with `reach()`, so an elbow is as straight on a giant as on a child; `posesFor(fig, { reaches })` gives a figure its own. `POSES` holds them solved for the library's body. The poses with their fists near (a guard, a blade on the shoulder, a cocked wind-up) are still `AIMS` |
| `armOf(fig, side)` → `{ elbow, extend, lift, line, along }` | what a viewer could measure on an arm: the elbow's bend, the fist's distance from the shoulder as a share of the arm, how far the upper arm is up, the blade against the forearm (`line`) and against the line from shoulder to fist (`along`) |
| `showToLens(..., { arm: true })` | turns the whole arm about the shoulder, not the blade about the fist: a straight arm stays straight and in line with its blade, and that line lies across the view |
| `idle(seed, { arms })`, `lineup(n, seed, { arms })` | an idle's elbows give with the weight and the breath (8° and more in 8 s); `arms` scales it (0.3 for a fist on a hip, a blade on a shoulder, a guard) |
| `runStyle` | the elbows pump: 15° behind the body, 65° in front, a little behind the shoulder's swing; each runner folds its own amount (`groupRun`'s `pump`); a sword carried at a run stays folded and gives 30° |
| `resolve` | an elbow never folds backwards: a beat's overshoot past a straight arm stops at straight |
| `auditActing` | two new kinds: `bent-reach` and `locked-elbow` (section 5) |

```js
const P = A.posesFor(fig);
const SKY = A.pointArm(fig, P.cheer, [.1, 1, .08]);                    // the sword at the sky: arm and blade one line
const COCK = P.thrustWind, LUNGE = P.lunge;                             // cocked 120°, then straight with the blade in line
const JAB = A.thrustArm(fig, P.lunge, [.05, .6, 1.02]);                 // ... or to a point: [right, up, forward] in shares of height
const REST = A.carryArm(fig, P.restStand, 'hip');                       // a carry stays folded
A.act(fig, { base: A.idle(7, { base: REST, arms: [1, .4] }), beats: [
  { at: 2, wind: A.addPose(REST, { hips: [0, 0, .1], lean: .14 }), hit: SKY, anticipation: 5, top: 0, strike: 5, hold: 10, over: .05, then: P.restStand },
  { at: 4, wind: COCK, hit: LUNGE, anticipation: 7, top: 2, strike: 3, hold: 8, over: .03, thrust: true, then: A.carryArm(fig, P.ready, 'guard') },
], leads: { ...A.LEAD, elbowR: 2.5 } });                                 // the elbow open before the arm is up
```

### Added in round 05: the blade that trails, the arm that gives, the carry that lives

Every one is opt-in: a film that does not ask keeps the picture it had.

| Tool | What it is for |
| --- | --- |
| `act()` beat option `trail` (frames; 2.5) | **(cut back in round 06: lag is for travel)** while the arm travels, what the fist holds hangs behind it: the blade points where the forearm has been pointing (an average weighted `exp(-age / trail)`), at most `trailMax` (45) degrees behind; it fades over the last two frames of the strike and is gone on the frame the fist stops. Made in the world, on the wrist, after everything else: the fist arrives on the frame it did. The wind-up's own blade must lie along the arm or hang in the plane of the swing. Not on a point, a thrust or a sword at the sky if the picture is close (there the blade arrives with the arm); not for a thrust (its point leads) |
| `act()` beat option `give` (rad; .2 for an arm held at full reach) | the straight arm gives through the hold: about 5° a frame after the arrival, 10° at three frames, then it rides the breath. Only an elbow the hit pose has under 20° |
| `act()` beat option `lead: true` (a thrust) | the point leads: through the strike the blade keeps to the line from where the wind-up has it to where the hit has it. Cock the arm with `cockArm(fig, pose, aim)`: the blade is then on the line the thrust travels before the fist moves. Without `lead` the wrist's keys are blended and the blade swings up to 50° off the line in the middle of the strike |
| `idle(seed, { carry })`, `lineup(n, seed, { carry: [...] })` | `carry: 'R' \| 'L' \| { R: 'rest' \| 'board', L: ... }`: that arm carries something. `'rest'` (a blade on a shoulder, a sword in a guard, a fist on a hip): the elbow opens and closes 10-12° on a rhythm of about two seconds whatever `arms` says, and the wrist turns against it, so the blade keeps its line. `'board'` (a shield): no counter-turn, the board tips 8-10° with each shift of the weight |
| the idle gesture `'reseat'` (by name: it is not among the kinds an idle draws by its seed) | what rests on the body is lifted and laid down again: the fist up 0.04 of the body's height and the elbow open 23° in about 5 frames, settled in 8 |
| `runStyle(w, { carry: 'heavy', steady, wrist })` | a weapon low in the fist at a run: the arm pumps 14-63° like the other. `steady: 1` turns the wrist against the arm as it comes forward, so a long weapon keeps its line instead of swinging 120° a stride past the face; `wrist: [x, y, z]` is how the fist holds it (the test's mace: `[-1.6, 0, -.8]`, out wide of the body). `weight: 1` makes the shoulder carry and the shield carry bob with the stride (by default they hold one angle, and `frozen-elbow` names them) |
| `auditActing` | new kinds `frozen-elbow`, `snap` and `overshoot`; `bent-reach` also for an empty hand the film did not declare; an action whose `tip` is an empty hand is not asked to show the weapon's length (section 5) |

```js
const P = A.posesFor(fig);
const DIP = A.carryArm(fig, P.cheerWind, { toward: [.35, -1, -.12], extend: .9, blade: [.3, -.42, .86] });   // the fist low by the hip, the blade hanging along the forearm: it comes up WITH the arm
const SKY = A.pointArm(fig, P.cheer, [.1, 1, .08], { via: 'front' });
const guard = A.idle(59, { base: A.carryArm(fig, P.ready, 'guard'), kinds: ['reseat', 'glance'], period: 1.2, carry: 'R' });   // a guard that lives
const COCK = A.cockArm(fig, P.thrustWind, [0, .04, 1]);                 // the point on the line it will travel
A.act(fig, { base: guard, beats: [
  { at: 2, wind: DIP, hit: SKY, anticipation: 5, top: 0, strike: 5, hold: 10, settle: 8, over: .04, give: .2, then: guard },   // (round 06: NO trail on a sword that ends on a straight arm) lowered by folding into the guard
  { at: 4, wind: COCK, hit: A.thrustArm(fig, P.lunge, [.04, .62, 9]), anticipation: 7, top: 2, strike: 3, hold: 8, settle: 8, over: .02, thrust: true, lead: true, then: guard },
], leads: { ...A.LEAD, elbowR: 2.5 } });
const run = A.runStyle(w, { carry: 'heavy', heavy: 1, steady: 1, wrist: [-1.6, 0, -.8] });   // a mace low in the fist, pumped
```

### Added in round 06: the sword in the hand, and a swing like the reference's

Every one is asked for by a call or a beat option. `poseFigure` draws a figure that never calls `wristFists` exactly as
before, and `act()`, `blendPose`, `reach`, `idle` and `runStyle` give the same numbers for the same calls as before
(570 sets of numbers compared against the files as they were: `outputs/skill-tests/body-acting/round-06/tools/
optin-probe.mjs`). Two things changed for a film that already asked: `trail` no longer acts after the fist stops, and
its cap is 45 degrees (only the test film used it).

| Tool | What it is for |
| --- | --- |
| `wristFists(fig, { cube: true, sides })` (`ironFigure.js`) | the fist block follows its grip from then on: it turns with the wrist key (and with what `carryHeld` or `keepHeldClear` do to the prop), about its own middle, as a cube. A cocked wrist is seen as a wrist |
| `gripAtGuard(prop, { fist, gap })` | a sword built from the end of its handle is moved down through the fist until the fist is under the guard, the pommel showing behind it; a tip marker hung on the prop moves with it. Once, after the prop is built. Not for a hafted weapon |
| `holdBlade(fig, pose, { blade, flat })` | the wrist that points the blade exactly where it is told, in the world, with its flat where it is told. No search, no limits. Every pose written with the same `flat` holds the blade the same way round. Reach first |
| `reach(fig, pose, { ..., elbow: [right, up, forward] })` | a folded arm whose elbow points to a side of its own: out to the side for a sword cocked beside the head, down and back for a fist at the belt. The upper arm is rolled for it (IK, the keys read back) |
| `act()` beat option `swing: true` | the shoulders and wrists turn from one key pose to the next by the shortest way in every blend of the beat, and through the strike the blade goes from the wind-up's direction to the hit's in the world. For any beat whose poses were written with `holdBlade` or `elbow` |
| `act()` beat option `fold: true` (with `swing`) | through the strike the fist is carried about the shoulder the shortest way with its distance from the shoulder changing evenly: the elbow folds or opens steadily. For a fist brought in to the body or driven out to a point |
| `act()` beat option `cock: { to, frames: 5, pin: true }` | the written turn of the hand: the fist arrives on `hit` with the blade still behind the arm; then, with the fist held where it arrived, the blade turns at an even rate for `frames` frames to the way the pose `to` holds it, while the body goes on from `hit` to `to`. Through the strike the blade slows into that rate. `to` is the pose the beat then holds |
| `sameFlat(fig, ref, pose)` | a pose that holds a flat blade the other way round than `ref` (the same picture, but a turn from one to the other rolls it over) comes back with its wrist turned to match. `act(...).flips` counts the times a swing met one: 0 is right |
| `blendPose(a, b, k, fig, true)` | the same mix with shoulders and wrists as turns (what `swing` uses) |
| `auditActing` | new kinds `loose-blade`, `bent-wrist`, `off-plane`; an action may declare `cock: frames`, `lag: true`, `across: true` (section 5) |

**The swing, as a recipe.** The lens is in front of him, so the plane of the swing is the plane of his shoulders:
`bl(deg)` is a blade's direction in it (0: level out to his sword side, 90: up, over 90: tipped back over his head).

```js
wristFists(fig); A.gripAtGuard(fig.props.weapon);                       // once, when the figure is built
const P = A.posesFor(fig), body = ({ armL, armR, elbowL, elbowR, wristL, wristR, ...b }) => b;
const bl = (deg, fwd = 0) => [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180), fwd];
const sw = (b, R, blade, L) => { let p = { ...b, ...A.reach(fig, b, { blade: null, ...R }) }; if (L) p = { ...p, ...A.reach(fig, p, { side: 'L', blade: null, ...L }) }; return A.holdBlade(fig, p, { blade, flat: [0, 0, 1] }); };
const LOW = body(P.commandSlouch), HIGH = body(P.commandRaise);
const STAND   = sw({ ...LOW, lean: .42 },                { toward: [.36, -1, .2], extend: .78 },                    bl(-33), { toward: [-.14, -.34, 1], extend: 1 });   // bowed over the lens, the sword low, the free hand out
const OUT_LOW = sw(A.blendPose(LOW, HIGH, .28, fig),     { toward: [1, .03, .06], extend: .99, via: 'side' },      bl(-82));                                          // the arm out, the blade hanging behind it
const UP      = sw({ ...HIGH, lean: -.03 },              { toward: [.3, 1, .02], extend: .94, elbow: [1, -.3, -.1] }, bl(34), { toward: [-1, .04, .22], extend: .985 });   // the fist beside the helmet, the blade 45 behind; the free arm thrown out
const fist = (() => { /* where UP has the fist, in shares of height from the mark */ })();
const COCKED  = sw({ ...HIGH, lean: -.17, headPitch: .26 }, { at: fist, elbow: [1, -.42, -.12] },                   bl(116, .25));                                    // the same fist, the blade 30 past the forearm, the trunk 10 back
const OUT     = sw({ ...HIGH, twist: .3 },               { toward: [1, -.1, .16], extend: .975, via: 'side' },     bl(50));                                           // out to the side, the blade still up
const HANDS   = { ...sw({ ...LOW, lean: .2 },            { at: [.09, .5, .3], elbow: [.8, -.6, -.3] },              bl(46, .22)), twoHand: 1 };                        // both hands at the belt, the point up and out
A.act(fig, { base: STAND, leads: { ...A.LEAD, fore: .6, wrist: .6 }, life: () => ({ keepIn: true }), beats: [
  { at: t,            wind: OUT_LOW, hit: UP,    anticipation: 5, top: 0, strike: 4, hold: 7, over: 0, cock: { to: COCKED, frames: 5 } },   // up, and the hand turns the sword over
  { at: t + 13 / 30,  wind: OUT,     hit: HANDS, anticipation: 4, top: 0, strike: 2, hold: 0, settle: 4, over: 0, swing: true, fold: true, reach: false, then: crouch },
] });
```

Declare the first beat's action `cock: 5, lag: true, inside: 1` and the second `reach: false`. `keepIn` stops the
rig's last guard from turning the sword 17 or 34 degrees for a frame as two hands close on its hilt: the blades of a
swing are written where they are meant to be, so look at them (`study.mjs --grips`). Find the lens for the cocked
pose with `frameFor(fig, { weapon: 1, also: [...the men, the points of the other blades of the swing] })` and do not
tilt for the sword. The test film's is `bodyActingMoves.js`, Act II.

### Added in round 07: a swing, a run of blows, a dodge, a kick, going down

All opt-in: no pose, timing or default of an older film changes (`outputs/skill-tests/sword-fight/round-03/tools/unchanged.mjs`
runs the older calls on the module as it was before the round and as it is: 198 comparisons, 0 different).

| Call | What it gives |
| --- | --- |
| `swing(fig, { plane, close, tall, turn = 1.4, step = .4, at = .5, side, base, free, level, lead = 45, lag = 25, across = 25, meetX })` | `{ kind: 'cut', plane, hand, wind, mid, hit, through, frames, turn, step, along, meet, flat, beat(at, o) }`. `meet`: where the MIDDLE of what is swung is on the contact frame, [right, up, forward] in metres from the mark: stand the pair by it. `close: true` (planes `diagonalR`, `level`): laid across and driven in; `meetX`: to one side of the line (a cut made in passing). `beat(at, { stopped })`: the beat for `act()` |
| `SWING_PLANES`, `SWING_LEAD` | the seven planes; the leads to play a swing with (nothing ahead of the beat: the swing's own poses carry the body's lead) |
| `TEMPO`, a beat's `tempo: 'exchange'` | 3 / 0 / 3 / 0 / 0 in place of 9 / 5 / 3 / 12 / 8 |
| `chain(beats, { at, every = 7 })` | the beats with their times, each held only until the next one's wind-up takes it; the last held 6 and settled 6 |
| a beat's `through` + `follow`, `mid` + `midAt`, `chain`, `answer` + `react` | the far side a cut goes on to (in `follow` frames; what the hold then holds); a pose the strike passes through `midAt` frames before `at`; held until the next beat; an answer to a blow |
| `reach(fig, pose, { blade: 'across', lay, bladeOff = 50 })` | the blade `bladeOff` degrees off the forearm, turned toward `lay` |
| `dodge(fig, { kind, base, then, strike = 3, dir, turns })` | `{ keys: [{ f, pose, ease, name }], mark: [{ f, back, side, turn }], start, set, pose }`, frames from the threat's contact |
| `kick(fig, { side, tall = .5, air })` | `{ keys, pose: { chamber, out }, sole: { ahead, up, side } }`, frames from the contact |
| `collapse(fig, { at, kind, from, mark, dir, ground, stay, rise })` | `t => pose` with its own place; `.flat`, `.release`, `.spot`, `.rise`, `.events` |
| `dropPath({ from: { pos, quat }, at, ground, dir })` | `t => null | { pos, quat, lying }` for what has left a hand |
| `wounded(fig, { side, base, into, held = 20 })` | `{ keys, pose }` for a hero |
| `POSES.deepLunge`, `heldLength(fig)` | the deep lunge; how long what a figure holds is |

```js
import * as A from './cineActing.js';
const cuts = ['diagonalR', 'backhand', 'overhead', 'level'].map(plane => A.swing(fig, { plane }));
const perf = A.act(fig, { base: A.POSES.ready, leads: A.SWING_LEAD,
  beats: A.chain(cuts.map(c => c.beat(0)), { at: 4 }) });           // four blows, 7 frames apart, no guard between
// a man a blow reaches: his answer starts on the contact frame
const struck = A.act(him, { base: guard, beats: [{ at: tContact, answer: true, hit: A.POSES.recoil, hold: 6 }] });
// ... or he goes down where he stands (resolve(him, {}, fall(t)), as a landing's pose is used)
const fall = A.collapse(him, { at: tContact, kind: 'fold', from: guardAt, mark, dir: [1, 0], ground });
```

### Added in round 09: arm gestures, `src/cinema/cineGesture.js`

A module of its own beside `cineActing.js`: `act()` plays POSES (a stance, a blow, a landing); `cineGesture` plays the
PATH OF A HAND over whatever pose the body is in. They are used together: the body's pose first, the gesture on it.

```js
import * as G from '../cineGesture.js';
import { wristFists, shoulderCaps } from '../ironFigure.js';

wristFists(fig);                                   // once per figure: the fist is what the wrist turns
shoulderCaps(fig);                                 // once per figure, before compactCast: a raised arm's root stays in the trunk
const P = G.perform(fig);                          // one performer per figure: its two arms (it calls shoulderCaps itself; { caps: false } not to)
const m = P.add(2.0, G.pickUp(fig, { side: 'R', at: loaf }));   // at 2.0 s; m: the marks in film seconds { on, grab, carried, end }
// every frame:
const r = A.resolve(fig, mark, body(t));           // the body's own pose (cineActing.js: a stance, an idle); mark = { x, z, yaw, y: the ground }
director.act(fig, r, t, P.pose(t, r, r.q));        // + the arm's IK keys and the body's share of every gesture
// the thing itself, from m.grab on:  loaf.position.copy(fig.handR.getWorldPosition(v))
```

- **`P.pose(t, mark, q)`** returns `q` with, for an arm in a gesture, `ikL/ikR` (the hand's point), `poleL/poleR` (the
  elbow's way) and `wristL/wristR`, and with the gesture's share of `lean`, `spine`, `twist`, `tilt`, `shrug`, `lift`
  and the head added to the pose's own. Outside a gesture it returns `q` untouched. While a gesture plays, the pose's
  own glances are all but stilled (the head is the gesture's). It poses the figure once itself, to read where the
  chest is; pose the figure with what it returns.
- **`P.add(seconds, gesture)`** returns the gesture's marks in seconds; it throws if that arm's last gesture has not
  ended. **`P.busy(t, side)`**; **`P.last.R.short`** (after `pose`: the metres a contact is out of the arm's reach).
- **The recipes** (each returns `{ L?, R?, body, marks, frames }`; all take `side` and `tempo`): `wave` (`to`,
  `swings`, `high`: 0 from the elbow, 1 beside the head, 1.6 over it; `size`), `point` (`at`, `hold`, `jab`,
  `extend`: 0.997 straight, 0.72 a near thing), `shade` (`at`, `hold`, `scan`), `pickUp` (`at`, `carry`, `wait`),
  `give` (`to`, `from`, `wait`), `take` (`at`, `carry`), `putDown` (`at`, `from`), `toRest` (`from`), `drink` (`cup`,
  `tip`, `sip`, `pause`), `wipe`, `toss` (`at`), `catchIt` (`at`, `from`: where the thing is seen in the air,
  `arrive`), `throwOver` (`at`), `punch` (`at`, `jab`), `handOn` (`of`: the other figure, `spot`, `spotSide`, `hold`,
  `pats`), `pressed` (the other's answer: `side`, `at`: the frames the hand lands), `pray` (`hold`, `bow`, `high`),
  `cower` (`hold`, `peek`, `tremble`), `cheer` (`pumps`, `hold`), `look` (`at`, `hold`, `amt`: a head that turns with
  no arm). `hold(P, t, side, key)` and `release` pin and free a hand outside a recipe.
- **A recipe of one's own** is two lists of keys and a body track. A key is `{ f, where, how }`: where is `rest: true`
  (the pose's own arm), `arm: [out, up, forward]` (from the shoulder, in shares of the arm, in the chest's frame),
  `body: [...]` (the same, upright), `toward: point, extend`, `aim: point, extend` (a bent arm whose forearm is on the
  line), `world: point | Object3D | function` (+ `off`), or `spot: 'mouth', of: figure, side, gap, off`; how is
  `ease` (`inout` a reach, `soft` a swing, `in` a blow or a throw, `out` an arrival, `land` onto a person, `snap`,
  `linear`), `path: 'line' | 'arc'`, `bow`, `via`, `elbow` (`'down' | 'out' | 'back' | 'up' | 'fwd' | 'in'` or a
  direction), `hand` (`{ palm, fingers }` or `{ square }` for a held thing), `drag`, `live`, `shake`, `through`,
  `max`. The module's header has the whole list.
- **Places on a body**: `spot(fig, name, { side, by, gap, off })` gives the world point where the middle of `by`'s
  fist is when it lies on that spot (`SPOT_NAMES`: `mouth chin nose brow forehead crown top temple ear cheek nape
  sternum heart belly shoulder back hip belt`). `armDims(fig)`: `{ L1, L2, R, s, fist }`.
- **Things**: `cupFrame(fig, side, tilt)` and `cupPose(cup, fig, side, gesture, t, table)` (a cup that is the table's,
  then the hand's, level, tipped by the drink, then the table's again); `flight(from, to, { time | speed })` for a
  thrown thing (`.at(seconds)`, a real arc: `g t^2 / 8` above the chord half-way).
- **Checks**: `armThrough(fig, { others, slack })` lists each arm that is inside its own or another's trunk or head
  (the fist and four points down the forearm, as balls). `shoulderGap(fig, { caps })` gives `{ L, R }`: the metres
  between the root end of each arm (of its cap) and the trunk; 0 is attached, and `caps: false` measures the bare arm.
- **Shoulders** (`ironFigure.js`): `shoulderCaps(fig, { sides, skip })` gives each arm a cap, a box of the arm's own
  section and painting that runs from the pivot back into the trunk. Its length is set on every pose: half the arm's
  width times how far the upper arm is turned out to the side (0 under 12 degrees, all of it from 40), plus the
  shrug and lift times how far the arm points up. `fig.userData.caps.R.len` is that length. `skip` (0.06) is the share
  of the sleeve's painting under its top edge that the cap leaves out (a hem). Call it before `compactCast`: the caps
  stay meshes of their own, one draw each while they show. A figure that never asks is drawn as before.
- **With the look of the head**: the gesture turns the head toward its `look` by `lookAmt` and leaves the point in
  `q.gazeAt`; give a face on camera less (`lookAmt` 0.5-0.75 in `give`, `pickUp`, `punch`, `handOn`).

## 3. With the other skills


- **cineGait**: routes move bodies; acting poses are for bodies that stand, strike, fall and land. Leave a pose's
  stance out while a route moves the figure (`runStyle` only).
- **cineFight / brokenBattle**: their blows have their own timing tables; use `POSES`, `landing` and `idle` round them
  (the stance between exchanges, the leap in, the pose after), and `act` for single dramatic blows. Their arms are
  typed, not reached: see "Bringing an episode's arms to it" below.
- **Camera** (`CAMERA_SHOTS.md`): low for a held pose (the lens under the hip line, the figure at the size its beat
  needs: the table in "A pose the lens does not see was not acted"), travelling with a run, orbiting through a blow (fast through the 3 strike frames), `hitStop` of 2-3 frames on the
  arrival (pass the warped time to the performances) and `impactCam` for the kick. Hold the shot through the hold. A
  body that steps toward the lens needs the lens to give ground, or its head leaves the frame.
- **Faces** (`FACIAL_ACTING.md`): the eyes go first, then the head (`glance` does the head), then the body.
- **Light** (`CINEMATIC_LOOK.md`): a strong pose is a silhouette; give it a rim.

### Bringing an episode's arms to it

**Today an episode gets nothing from this skill's arms**: no film but the skill tests imports `cineActing.js`. The
soldiers' elbows of *The Age of Broken Blocks* are typed by hand, for one build of body: 74 elbow values in
`brokenFilm.js`, 136 in `brokenFilmEp2.js` (its `CHEER` is `{ armR: [2.7, .25], elbowR: .15 }`, its raised axes
`elbowR: .5`), and tables of the same kind in the fight modules (`brokenBattle.js`: `GUARD` at `elbowR: .95`, strikes
from `wind` 0.6-1.95 to `hit` 0-0.1; `cineFight.js` likewise). For an episode's arms to straighten and fold at the
right times a film-maker has to:

1. **Replace every typed arm key with a reach**, per figure: `const P = A.posesFor(fig)` once, then `P.cheer`,
   `P.commandRaise`, `P.challenge`, `P.lunge`, or `A.pointArm(fig, pose, toward)`, `A.thrustArm`, `A.cockArm`,
   `A.carryArm`. `grep -c "elbow[LR]" src/cinema/broken*.js` is the work list: every `elbowR:` in an episode is a
   pose to find and write from the shoulder.
2. **Play them through `act()`** (anticipation, strike, hold, `over: .03-.06` on a straight arm, no `trail` on a
   blade that ends on a straight arm, `give` on a held reach, `lead` on a thrust, `then:` a guard) instead of a `lerp` between two poses, or accept that
   the timing stays even and the arm arrives as one piece.
3. **Give what waits and what runs a living carry**: `idle({ carry })` with `'reseat'` for a blade on a shoulder, a
   guard or a shield; `runStyle` with `carry: 'heavy'` or `'weapon'` (or `weight: 1`) for a weapon at a run.
4. **Declare the actions** (`window.pilot.checkActing`, section 5), or the check reads only stiff stands,
   `locked-elbow` and `frozen-elbow`: an episode that declares nothing is not asked whether a raised sword is on a
   straight arm.

**The fight tables are future work for `sword-fight` / `fight-scenes`**, not this skill's: their strikes already go
from a folded `wind` to a `hit` at 0-6°, so the blows straighten; what they lack is a fit to the body, a blade in line
on a thrust and a guard that is not one angle (and, since round 06, a sword held under its guard in a fist that turns: `gripAtGuard`, `wristFists`; an episode has neither). One function would give them the same reach: a
`fitStrike(fig, strike)` in `cineActing.js` that re-solves a table's `wind` and `hit` arm keys with `reach()` (the
fist's direction and `extend` read from the typed pose on the library's body, `blade: 'arm'` for a thrust), called once
per fighter where the tables are read. It touches two other skills' modules and has not been written.

## 4. Mistakes made (and how each was caught)

- A stance blended as leg angles: a foot lifts off the ground or sinks mid-blend. Blend stances (`blendPose`).
- **Poses written as angles by eye**: a sword on the shoulder went behind the head, a landing crouch read as a bow with
  the face on the ground, a raised weapon lay flat behind the helmet. Look at every pose from three sides before using
  it (`acting-strip.mjs`), and aim weapon arms (`aimArm`).
- **Leads longer than the strike**: with the hips 2.5 frames ahead, a 3-frame strike took 6 on screen. The lead is
  1.5 frames; the strike's 3 fast frames are measured on the weapon's tip.
- **An anticipation that reaches its top early** (most of the travel in the first half) and then sits: 9 frames of
  raise and 4 of hold read as 6 and 7. The rise now passes half-way at about half its time.
- **A hold that froze**: 20 identical frames after the captain's sword went up. `sink`, `breath` and `life`.
- **A hang that froze**: the heavy held one pose for 6 frames at the top of his leap. The legs now swing through and
  the body's pitch goes on changing.
- **Two consecutive poses with wrists solved differently**: the blade swung through a full turn in the 10 frames of the
  skid. Poses that follow each other keep the same wrist; `aimArm` stays near the pose's own angles.
- **A turn in place on two feet a metre apart**: both feet skate an arc. `pivot`.
- A beat with `top: 0` and a long anticipation reads as a slow swing; keep the strike at 3-5 frames whatever else changes.
- No hold because the next beat starts at once: leave at least 6 frames, 12-18 for a heavy blow.
- The same idle seed, or the same delay, for a whole rank; a rank that answers once and then stands with its weapons
  up for a second and a half.
- A base read ahead of time: a landing used as a base must not be shifted by the beat's leads (`act` reads the base at `t`).
- A weapon pointing down from a hanging arm goes into the ground (a metre of blade from a hand 0.8 m up): the "before"
  stretches of the first test had every sword under the turf.
- A hit pose that swings the weapon through the target or into the ground: aim the hit so the blade stops on the thing
  struck; a slam's head stops 10 cm over the ground, and takes `over: 0`.
- **A slam timed to the feet**: the mace arrived on the frame of contact, the hit-stop froze the body there, and for
  three frames the heavy stood on straight legs with his weapon already on the ground. The weapon of a leaping blow
  lands **2 frames after the feet**, as the body reaches its lowest point (`at: contact + 2 frames`; the hit-stop, the
  ring and the camera kick go there too).
- A sword raised for the lens seen edge-on: a thin line where the reference shows a blade (`aimArm`'s `flat`).
- A long weapon in a line-up levelled at the lens covers its holder's face; side-on it pokes the neighbour.
- A rigid cape swung 60° reads as a plank: lengths (`chain`).
- The camera pushed in on a pose, and the next beat stepped toward it: the head left the frame.

### Round 02: what the critic found in round 01, and what each became

- **Holds went dead.** The order stood 29 frames, the hero pose 49, the blow 63 (the reference: 10, 31, 10), with under
  2/255 of picture change a frame. A hold is now 10-14 frames and ends in a `then`; `act`'s breath carries the arms and
  the head; `auditActing` reports `dead-hold` (nothing of weapon, head or free hand above 0.5 cm a frame for 8 frames)
  and `long-hold` (a pose standing over 31 frames).
- **Idles were statues.** Runs of 23-45 frames with nothing above 0.1 cm a frame. `idle` now has a layer that never
  parks and gestures a lens can read; the check reports `still`.
- **Key poses were lost to the lens.** A raised sword at 0.48 of its length, a fall's X at 0.38 of its width, a leap in
  front of a tree. `seen` measures it, `showToLens` turns the blade, the check reports `unseen`.
- **Boots cut 0.2 m into the ground** in every low stance. The solver lifted the sole centre and left the tilted box's
  toe under the ground: test every vertex, never one point. Ankles (`levelBoots`), and the check reports `sunk`.
- **The overhead blow was not overhead** (fists 0.06-0.10 H under the top of the head). The shoulder lift, and the hilt
  over the middle of the head so the second hand reaches it: a hilt over the weapon-side shoulder left the second hand
  0.33 m short, which a unit test found.
- **A check that passes its own film is not yet a check.** Five of the critic's twelve mutations got through. Each is
  now a unit test: a heavy runner with no roll, no hand to the ground in a landing, a default hold of 24 frames, no
  overshoot on a strike, a fall with no stretch.
- **How long a pose stands is not how slow the tip is.** `strikeProfile().holdFrames` counted frames under a quarter of
  the strike's top speed, so a whip at 60 m/s "held" through anything. It now counts the frames the tip stays within
  0.1-0.25 m of where it came to rest.
- **A swinging foot is a foot too.** A foot lifted 2 cm in a pivot was "in the air", so nothing kept its boot out of the
  ground (0.13 m under for three frames of the rise). Every foot of a standing body is kept above the ground.

### Round 03: what the critic found in round 02, and what each became

Its summary: "the acting is right in space and the lens does not get it". Three majors had come back once, each for
the same reason: the round answered the number measured (the blade's seen length, the fists' height, a pump's travel)
and paid for it with the framing.

- **A third of the frame kept empty so a sword could stand up in it.** The order was filmed from 3.47 m at 51% of the
  frame; the reference is 105% with the blade leaving the top. Frame the body; the lens went to 1.85 m at his knees.
- **The men an order is given to stood lower than the man giving it**: from a lens at his knees they were a row of
  heads along the bottom edge. They stand on a bank as high as his rock, in a row that recedes to one side of him.
  The first restaging put two of them behind his thigh: measure `framed(man, camera, [captain]).covered`.
- **A camera that pulls back from a landing**: the crouch is under half the body's height, so the same lens shows a
  quarter of a frame; and round 01's review had asked for three times the dust. The lens now drops in to 2.4 m and
  the dust is a third, low and behind him.
- **A blow filmed over the victim's shoulder**: his back was 58-100% of the frame's width for 2.3 s. From her side:
  side-on through the thrust and the strike, round behind her weapon-side hip for the raise.
- **An X that was a T.** The spread was fore and aft and the lean away from the lens; `seen().arms` said 0.9 and was
  right about the arms and blind to the rest. The pose is spread in its own plane and rolled; the unit test reads the
  arms' angles, the legs' spread and the roll.
- **Two fists on one hilt for height.** See "Overhead". The weapon's item sprite matters too: this long sword has
  0.5 m of hilt and a guard 0.8 m wide, so a hand "on the forte" is on the blade above the guard, and the blade lies
  with its broad face up so that its width does not pass through the wrist that carries it (from behind it is a bar).
- **Two men turned to their captain are not turned to the lens that films them**: a sword thrown out to the side
  pointed at it (0.32 seen). In a shot of their own, answers are turned for that shot's lens (`turn`, `showToLens`).
- **A check that skipped what it should have looked at.** A body with a `fly` pitch was skipped on the ground as in
  the air; every action of the four men was `show: false`, silently. The check now reads the lens only while the pose
  stands (to the end of the hold, not through the next wind-up), and an actor who leaves the picture is not judged
  for a hold nobody sees.
- **Limits that any gross fault passes.** Each limit of the check has a unit test with a case just inside it and one
  just outside (a hold of 16 against 17 frames, a blade 0.82 against 0.88 seen, knees 95 against 105, a crouch 37%
  against 43% of the frame).
- **A comment in the middle of a one-line list of beats** swallowed the rest of the line. Use `/* */` there.

### Round 04: the user's note, and what it became

- **"The elbow is always bent at the same degree"**: the pose table placed fists near the shoulder and aimed blades by
  the wrist. Became `reach()`, `REACHES`, `posesFor` fitting by reach, the idle's and the run's elbows, the check's
  `bent-reach` and `locked-elbow`, eight unit tests.
- **The lead's first reading of the reference and the round-03 review both had the order's arm folded at the
  top.** Read on native-size crops it is straight; a short arm at 68° puts the fist beside the
  helmet. A reading off a reduced sheet is a place to look, not a number (`SKILL_BUILDER_CRITIC.md` section 4).
- **A limit for the search that took a seed outside it** (so a reach carried up through the side could be refined)
  also widened the limit for seeds just inside it: three fitted poses moved by a degree and an axe went 2 cm into a
  pauldron for one frame. Found by `study.mjs --grips`. The limits now widen only for a seed that is outside them.
- **An overshoot of 12% on a straight arm** swung a levelled sword 20° past its mark; one of 16% on a cheer broke its
  hold. `over` is a share of the travel, and a reach travels far.
- **A straight arm is 0.2 m longer than the bent one was**: the thrust's point went through the board until the stance
  was stood back by that much (`thrustAt` in the test film's moves: it slides the stance until the point is where it
  was).
- **A blade swung from a hip carry passes through straight down**: the new act's draw put its point 5 cm into the
  ground for one sample (`check-film-solids.mjs`, 12 samples a second). The study's own check, at 30 frames a second,
  missed it: the lowest point was between two frames. The draw now pulls the hilt up to the chest first, and the blade
  swings forward from there. A blade's sweep is checked at 60 samples a second before it is believed
  (`outputs/skill-tests/body-acting/round-04/tools/tip-low.mjs` is the probe).
- **A straight arm with a sword on it is 1.9 m of line, and a lens found for the folded arm cuts it off.** The hero
  pose's sword was out of the picture for the first 10 frames of its hold, and the acting check said `clean`: `unseen`
  reads how much of the blade lies across the view, not whether the blade is inside the frame (Known limit 1). Found by
  drawing the frames. The arm was lowered to 28 degrees above level and the lens pans to the sword's side. When an arm
  is straightened, find its lens again (`frameFor(..., { weapon })`).
- **Clamping an elbow at straight** changed frames that had been passing with the elbow bent backwards 20° in an
  overshoot (nobody had seen it: a block arm bent backwards 20° looks like a bent arm).

### Round 05: the user's four items, and what each became

- **"The top third of the blade is above the frame ... and the men behind are cut by the bottom edge"**: a lens found
  for two thirds of the blade, at his knees, tilting up with the sword. Became `frameFor(..., { weapon: 1, also: men })`
  at mid-thigh, fixed from before the wind-up (section 1, "The order's lens"); 69% of the frame, not 105%.
- **The levelling was a pop**: the arm went from the sky to level in one frame (the fist stepped 116 cm) because the
  levelled pose was across his body on a body turned 72°, and a blend of arm keys took the long way round. The sword is
  now levelled out to its own side (65° of arc, the fist's longest step 28 cm), and the check's `snap` names a fist
  that travels more than an arm's length in a frame. A pose is not only where it ends: look at the way there.
- **"It is one long side shot and reads as a chart"**: Act VI became a drill in six shots (a Before of the user's two
  examples, a salute, a beckon, a thrust, a two-handed lift, a shove and a grab), each lens found by `frameFor` for the
  pose the shot is about.
- **"The blade does not trail the arm"**: a wrist that arrived 0.6 of a frame after the arm. Became `trail` (made in
  the world: a wrist that is only late still brings the blade in from the side) and `give`. **Round 06: the user
  rejected that trail on sight** (below).
- **"Still hold one angle for seconds"**: an idle's `arms` had been cut to 0.1 so a blade stayed out of a bracer, and
  the run carried a mace on the shoulder. Became `carry` (the wrist turns against the elbow), `reseat`, the low
  carry at a run, and `frozen-elbow`.
- **A wrist steadied against the arm folded a mace back into the forearm that held it** (behind the body the
  counter-turn bent the haft toward the elbow). `steady` now counters only as the arm comes forward. Found by
  `study.mjs --grips`.
- **A carry written for one body's pose does not carry over to another pose**: the library's blade-on-the-shoulder
  keys, put on a lunging body, laid the blade through the head. Carries on a body that moves are `carryArm` reaches,
  solved for that body.
- **A new gesture in the idle's table changed which gestures every seeded idle drew**, in every film (one unit test
  caught it). `reseat` is asked for by name and is not among `IDLE_KINDS`.
- **Round 04 told the camera-shots builder that a slam placed with `aimArm` "will be reported as `bent-reach`". It
  is not**: a mace lies more than 60° off the arm that drives it, so the check does not take it for a reach by itself
  (the critic's probe 12 found it only as `slow` and `long-hold`). Declare such a blow `reach: 'R'` (the test film
  now does for its slam) and the check asks for a long arm.
- **One of the men's answers had been swallowed by a comment since round 04** (`bodyActingMoves.js`: a line comment
  in the middle of an array of beats hides the beat after it: the "second shout"). Left as it was, because the film
  was reviewed without it; said in the delivery.

### Round 06: the user's second note, and what it became

- **"The arm is pointing up but the sword is tilted side ways as if the sword is going to fall out of the hand."**
  Round 05 had built a specification nobody had seen move: a number read on the reference (the blade 40° behind as the
  fist stops, then 20, 15, 12...) with a mechanism the reference does not use (a wrist at the end of a straight arm,
  closing on it). The reference's arm at the top is folded in beside the head, and the hand turns the sword at an even
  rate THROUGH the arm's line. Became: `trail` for travel only; `cock` (the written turn of the hand), `swing`,
  `fold`, `holdBlade`, `reach`'s `elbow`; the rule "The blade in the hand" in section 1.
- **Six things made it read as a sword falling out of the hand** (the last review of round 05): the fist did not turn
  with the wrist; the sword was held by the end of its handle; the blade moved alone after everything else had
  stopped; it slowed into the arm's line; it was at the far end of a locked arm; nothing blurred it. Became
  `wristFists` and `gripAtGuard`, and the swing itself (the fist beside the head, the trunk still arriving while the
  hand turns the blade).
- **A check that said `clean` on the film the user rejected.** Nothing read the blade against the forearm. Became
  `loose-blade`, `bent-wrist` and `off-plane` (section 5), each shown to bite by a mutant
  (`outputs/skill-tests/body-acting/round-06/tools/mutate.mjs`).
- **Mixed as numbers, a wrist or a rolled shoulder goes the long way round.** The first draft of the swing blended the
  poses' angles: the blade pointed at the ground for a frame between two poses that both pointed it up, and the rig's
  last guard (`keepHeldClear`) turned the sword 34° for two frames as the second hand closed on the hilt. Became
  `blendPose`'s turns (`swing`), the blade's direction written in the world through a strike, and `keepIn` for a
  swing whose blades are written.
- **A blade written "in the picture" by its angle, a lens found for one pose.** The stand's blade hung under the
  frame the cocked sword needed. Became: the lens found for the cocked pose with the points of the swing's other
  blades given to `frameFor` as `also`, and a stand that carries the point at 33° below level.

### Round 07: what the duel showed while it was built, and what each became

| What was seen (measured in `film/guides/tests/SWORD_FIGHT/study.mjs`) | Cause | What it became |
| --- | --- | --- |
| A swing played with the default `LEAD` had the blade's middle 20-55 cm from where it was solved on the contact frame | the hips and chest are read 1.2-1.5 frames ahead, so with a follow-through the trunk is already unwinding when the arm arrives | `SWING_LEAD`: a swing's own key poses carry the trunk's lead |
| A close cut "lay across" a board with its outer half 20 cm through it, and measured as travelling back toward its holder | the blade was turned about the fist in the last frame, from pointing at the man to lying across him | a close cut lies as it will land a frame early and is driven in (the rule in "A cut is not a point") |
| The fist travelled 1.2-1.5 m in the last frame of a long cut | the arm was 55 degrees out and the hips still half a stride back a frame before | `lead: 45`; the hips are over the stride by `mid` |
| A rising cut's point passed 46 cm under the ground between two key poses that were clear of it | a plane that stands upright takes a blade a metre long through "straight down" under a fist at knee height | the `rising` plane is on a slant (35 degrees above level) |
| A man knocked onto his back rose with his sword through the ground; a folding man's point went into it | the arms hung slack while the body rolled up; the trunk folds over what it holds | a rise carries the arms of the pose it rises into, 40 degrees higher; Known limits 5 |
| A struck man had moved 56 cm by the contact frame | the default leads read the hips ahead of the beat | `answer: true` |
| The front foot of a strike "landed" while both soles slid 17-27 cm | the mark was still travelling in during the strike | the film has him on his mark 5 frames before the contact (`SWORD_FIGHT.md`) |

### Round 09: what the gestures showed while they were built, and what each became

| What was seen (box strips, `study-arms.mjs`, the film's stills) | Cause | What it became |
| --- | --- | --- |
| A hand "on a shoulder" was inside the other man's head | the shoulder's spot was the top corner of the trunk, which on a block figure is under the head's edge | `spot('shoulder')` is the outer top edge of the shoulder, the fist lying on it from outside; Known limits 4 |
| A bent point at a loaf an arm's length away looked like a point at the far end of the table | the HAND was on the line from the shoulder to the loaf and the elbow hung off it, so the forearm pointed elsewhere | `aim:` keys: the forearm lies on the line (rule 7); `tests/cineGesture.test.js` holds it within 6 degrees |
| A far point held its arm bent 27 degrees | the settle after the thrust pulled the hand back 2.2% of the arm's length, and on a two-bone arm that little is that much elbow | the settle is 0.5% (under 18 degrees through the hold); found by the unit test, not by eye |
| The head twitched under every gesture | the idle's own glances went on under the gesture's look | while a gesture plays the pose's head keys are scaled to 15% |
| A throw went over the top on a straight arm and read as a windmill | the keys were a hand behind the head and a hand out in front, with a line between | the hand passes the head on a bent arm with the elbow leading (`via`), is let go in front at full reach and goes on down across the body |
| Heads were turned to the side and tipped on the film's figures, not on the box strips | the kit left its target in `q.look`, and the director turned the head toward it again, fully, after posing | the kit hands it on as `q.gazeAt`; Known limits 9 |
| An arm passed through the trunk coming home from a point; the throw's follow-through and a catch's elbows were 3 cm in a wide trunk; a punch's fist 7 cm in a small figure's jaw on the way to the guard; a wiping forearm 3 cm in a bearded head | lines between keys that were each clear; a guard too near the chin | bows forward on the way home, the follow-through and the guard moved out; each found by `armThrough` on a figure of another size (the unit test runs every recipe at 0.94 and 1.08) |
| A fist stood in the table for one frame of a toss | the man stood half a pace from it | he stands a pace back; found only on the page (`checkSolids`), the box study has no table edge check |
| A hand 58 cm short of a shoulder through a whole hold was reported out of reach on one frame only | `short` was set only on the frame a hand arrived | it is reported through the whole hold |
| A catcher stared at his own hands while the apple was still in the air | the catch looked at where it would be caught | `catchIt({ from })`: the eyes are on the thing in the air, then on the hands |
| Caught, the apple looked laid on the table | the catch was 16 cm above the table's edge | the catch is at chest height, clear of the table |
| Pale sleeves burned white in the sun; an arm the trunk's colour vanished against it | cream cloth under bloom; one colour for robe and sleeve | sleeves a mid tone of another hue than the robe, a cuff of a third: an arm is read by its outline against the body |
| Faces of villagers, one face grey | the cast kit's default face; a skin tone under a blue fill | `FACE_STYLE.human`, another skin; `FACIAL_ACTING.md` |
| A man's face near black in five acts | he looked down or away from the sun; nothing was between him and it (a ray test on the page) | a warm bounce for those acts (Known limits 11) |
| **Found by the user, not by the builder**: "some arms are too detached from the body". A raised arm's root end stood in the air beside the jaw: 8-11 cm off the trunk in the waves, the throw and the hand over the eyes, 19-21 cm in the raised fists | the rig's arm is a box hung from a pivot half its width outside the trunk, so it leaves the trunk when it turns out; and the recipes lifted the pivot 0.11-0.28 so that a short block arm would reach (this guide's own table said a lift of 0.2 opens a gap). The builder looked at where the HAND was in every still and never at the shoulder; `armThrough` reads an arm inside a body, and nothing read an arm off one | `shoulderCaps` (the arm carried on into the trunk), no recipe over 0.12 of shrug and lift, `shoulderGap` in the study, the page check and the unit tests (the user's fifth note; rule 14) |
| The first shoulder cap showed a pale band across the arm at the joint | the cap wore the sleeve's painting mirrored from its top edge, and the cast kit paints a hem along that edge: the hem was drawn twice, side by side | the cap's painting starts 6% of the sleeve under the edge (`skip`); seen on the page's stills, not on box figures |

## 5. How to check

**Look at every frame, without a browser**: `film/scripts/acting-strip.mjs` draws box figures (the same rig, the game's
real item sprites in their hands) through a study's cameras with a software rasteriser and tiles the frames, in
seconds, with no page to load and no slot of `heavy.mjs` to wait for. Put a film's moves and cameras in a module of
their own (no set, no costumes: `src/cinema/skillTests/bodyActingMoves.js`), and both the film and a study can play
them (`film/guides/tests/BODY_ACTING/study.mjs`):

```powershell
node film/scripts/acting-strip.mjs film/guides/tests/BODY_ACTING/study.mjs fall,blow_side --out=outputs/skill-tests/body-acting/strips
node film/guides/tests/BODY_ACTING/study.mjs            # held things through their holder, weapons under the ground, at every frame
node film/guides/tests/BODY_ACTING/study.mjs --grips    # ... and what check-film-grips.mjs tests
node film/guides/tests/BODY_ACTING/study.mjs --report   # every beat as a viewer counts it: frames of rise, held at the top, strike, held after
node film/guides/tests/BODY_ACTING/study.mjs --audit    # the film's own acting check (auditActing) on the box figures, through the film's cameras, in seconds; and what the lens has of each key pose (seen)
```

It shows blocking only. Light, faces, costumes, motion blur and the lens need the film's own stills
(`probe-film.mjs <page> "export&cine=off" t1,t2,...` at every frame of an action, and `"export"` for the look), beside
the reference's frames at the same sampling.

**The check any film can be put through**:

```powershell
node film/scripts/heavy.mjs node film/scripts/check-film-acting.mjs <page.html> --report
```

A film that declares its acting exposes `window.pilot.checkActing = o => A.auditActing({ render, camera, duration,
cast, groups, actions, landings, cuts, ...o })` (`cuts`: the times of its cuts, so a hold is followed only to the end of its shot) (`skilltest-body-acting.html` is the example). A film that does not is still
checked for stiff stands and matching poses among its named cast (`window.pilot.cast`). It reports:

| Kind | Meaning |
| --- | --- |
| `stiff` | a named actor in view upright (< 8°), arms and legs symmetric, knees straight, head square for over 2 s |
| `still` | a named actor in view with nothing moving (head, hands, hips, chest, weapon all under 0.1 cm a frame) for more than 8 frames: a statue. The reference has no principal frozen for a third of a second |
| `sunk` | a standing actor in view whose boot (any vertex), shin or knee is more than 0.05 m under its own ground |
| `in-step` | two of a group whose strides stay locked within 17° of a cycle (the gap not changing: two cadences that cross for a moment are not in step), or whose standing poses match, for over 1 s |
| `no-wind` | a declared action with under 5 frames of anticipation, or whose anticipation is neither drawn back against the strike (10% of its length) nor a move of its own in another direction |
| `slow` | a declared action whose strike takes more than 5 frames |
| `no-hold` | a declared action with no held pose after the strike |
| `dead-hold` | a declared action whose held pose goes dead: weapon, head and free hand all under 0.5 cm a frame for more than 8 frames |
| `long-hold` | a declared action whose pose stands more than 16 frames (the reference's blows and orders hold 10, then move); one declared `hero: true`, 31 (the reference's one long hold) |
| `unseen` | a declared action whose weapon the lens sees under 0.85 of its length while the pose stands, whose actor's head or weapon hand is out of the picture, or more than 35% of whose body is behind another figure; a declared landing whose spread arms the lens sees under 0.85 of in the fall (`spread: false` on a landing with no X to show) |
| `small` | a declared action filmed under 0.8 of the size it declares (`size: 'order' \| 'hero' \| 'blow' \| 'leap'` or a number: `SIZES`); a declared landing whose crouch is under 40% of the frame's height through its skid (the reference: 54-56%; `size: false` to switch it off) |
| `no-squash` | a declared landing out of a fall whose knees bend under 100° or whose hips stay above 45% of standing (the reference: past 100°, hips 0.4). One declared `blow: true` (it ends in a blow into the ground): 70° and 60%, a floor until the reference's fold there is measured |
| `bent-reach` | (round 04) a declared action that presents its weapon along the arm (the weapon within 60° of the line from shoulder to fist: a point, a raise, a thrust, a blow landed) and ends with that elbow bent more than 25° through its hold (the reference: within 10-15°); a thrust (the fist driven away from the shoulder along the blade, or `thrust: true`) whose forearm ends more than 25° off the blade (the reference's press: under 15°). Declare `reach: 'L' \| 'R' \| 'both'` for an empty hand that points, pushes or grabs, `reach: false` for a guard (printed, not counted) |
| `locked-elbow` | (round 04) a named actor in view whose elbow, bent more than 30°, stays within 12° while that fist travels more than a whole arm's length about the chest inside 12 frames: an arm swung from the shoulder like a bracket. The reference's long swings are on a straight arm (1.7 arm's lengths in 6 frames in shot 16) or the elbow is opening or shutting at 12-45° a frame |
| `frozen-elbow` | (round 05, the user: "almost all character's elbow is always bent at the same degree all time") a named actor in view whose elbow stays within 8° for more than 60 frames while it is bent over 30°, for more than 90 at any angle, or for more than 20 while it runs. The reference: a bent carry holds 9-18 frames within 5° in an action shot and about 50 in the line-up; a hanging arm drifts 3-5° over 85 frames; a running arm pumps every stride. A hand held by IK, a body lying, sitting, kneeling, riding or in the air is not read |
| `snap` | (round 05) a declared action in which the elbow of the arm that acts goes more than 70° in one frame, or that fist travels more than an arm's length about the chest in one frame: the arm is in one place and then in another (the reference's fastest elbow: about 45° a frame; its order swings the fist 1.7 arm's lengths in 6 frames) |
| `overshoot` | (round 05) a declared action that presents its weapon along the arm, or is a reach, whose arm swings more than 12° past where it is four frames after it arrives: a point that whips past its mark is not a point (`over: .03-.06`). A blade that trails in behind the arm is not an overshoot |
| `loose-blade` | (round 06, the user: "as if the sword is going to fall out of the hand") for a declared action whose actor holds a weapon in the acting hand, on every frame from 8 before the arrival to 12 after: over 3 frames or more in which the fist moves under 5 cm a frame, the blade turns more than 12° against the forearm, each frame's turn under 0.75 of the one before, and ends within 10° of the forearm's line. Round 05's order: 16, 10, 7, 4. The reference's turn of the hand is even (15, 13, 12, 15, 18) and ends 25-35° past the line: not found. Also a declared cock (`cock: frames` on the action) whose turn is not even |
| `bent-wrist` | (round 06) an action on a straight elbow (under 20° through the hold) that is a line (a thrust, or a weapon one hand presents along the arm) whose blade is more than 15° off the forearm on the frame the fist stops, or more than 10° on a later frame of the hold. Not asked of a weapon two hands steer, of a declared cock, of `reach: false`, nor of `across: true` (a blade held across a straight arm on purpose: printed) |
| `off-plane` | (round 06) where the film asked for lag (`lag: true` on the action: a beat with `trail` or `cock`): while the fist travels more than 20 cm a frame with the blade more than 15° off the forearm, more than 30% of what it is off by lies out of the plane the forearm turns in, or the blade is ahead of the fist's travel, for 2 frames running |
| `unseen`, also | (round 05, the user: "the top third of the blade is above the frame while the sword is up, and the men behind are cut by the bottom edge") a declared action that says `inside: 1` (the share of its weapon's length that must be inside the picture, the frame less its letterbox bars, through the hold) or `with: [figures]` (whole in the picture with it, head to feet) and does not have them. The order of the test film declares both |
| `bent-reach`, also | (round 05) an EMPTY hand the film did not declare, thrown out from the body in the strike (its reach grows 0.2 of the arm in the 5 frames to the arrival and ends over 0.8 of the arm from the shoulder) and left bent more than 25°. `reach: false` says it is a guard or a gesture. A blow whose weapon lies across the arm (a mace slammed down) is not taken for a reach by itself: declare it `reach: 'R'` |
| (not checked) | not a fault: the actions a film declared `show: false` (a figure in the background of someone else's shot), without a `size`, or `reach: false`. Printed with their names, never silent, and not counted |

`--report` prints each action's frames as a viewer counts them. `--before` checks the stretches a film shows *without*
the skill (its before-and-after), which the normal run skips; there it must find faults, and exits 1 if it finds none.
In the test film `--before` must name the user's two examples (the sword at the sky on an elbow bent 62°, the thrust
on an elbow bent 83°) as `bent-reach`, and it does. **What no check reads unless the film declares it**: whether the blade
and the men are inside the picture (`inside: 1`, `with: [...]` on the action; without them `unseen` reads only how much
of a weapon lies across the view, not the frame's edge). **What no check reads at all**: whether a held arm gives,
whether a raise's elbow leads, whether a fist turns with what it holds, a blade ahead of its arm in a beat that did
not ask for lag, and anything about a weapon two hands hold.
It must say `clean` before a render, with `check-film-motion`, `check-film-bodies`, `check-film-solids`,
`check-film-grips` (tightened in round 02: plain boxes are sampled every 10 cm, bent joints have no gap, and it samples every 0.1 s; round 03: the handle below the fist is allowed its own length against the arm that holds it (forearm and upper arm) and what is worn on that arm (`--arm=fore`: the forearm only, the critic's first wording), 0.16 m against every other part, and anything above the fist 0.16 m against any part; a second fist closed on the weapon anywhere along it is a grip too; each finding names the part, the depth and the place along the weapon) and `check-film-heights`. Unit tests: `tests/cineActing.test.js`
(`node scripts/test.mjs --files tests/cineActing.test.js`).

The test film is `skilltest-body-acting.html` (`film/guides/tests/BODY_ACTING/skilltest-body-acting-theater`).

### Round 07's calls

`node scripts/test.mjs --files src/cinema/cineActing.js` runs `tests/cineActingFight.test.js` with the rest (15 tests:
every plane's trunk turn, step and free arm; the cut's four numbers; a close cut; the chain's 28 frames; an answer that
waits; each dodge against a blade swung through where he stood; each collapse; a kick's sole). Numbers on a box figure:
`node outputs/skill-tests/sword-fight/round-03/tools/probe-acting.mjs`; every frame of each call as a strip, in seconds:
`node film/scripts/acting-strip.mjs outputs/skill-tests/sword-fight/round-03/tools/acting-study.mjs --out=<dir>`.

### Round 09's calls

```powershell
node film/guides/tests/BODY_ACTING/study-arms.mjs        # every frame of the arm-gestures film on box figures: an arm inside a body or off its shoulder, a contact out of reach, a hand that jumps
node film/scripts/acting-strip.mjs film/guides/tests/BODY_ACTING/study-arms.mjs wave,point --out=<dir>    # every frame as a sheet, no browser (names comma-separated)
node scripts/test.mjs --files src/cinema/cineGesture.js   # tests/cineGesture.test.js: 11 tests
```

- `study-arms.mjs` must print `clean`. It reads, on every frame: `armThrough` of each figure in view against itself and
  the others (3 cm slack), `shoulderGap` over 1 cm (an arm whose root end is off the trunk) and a shoulder cap longer
  than the arm is wide (a shoulder lifted so far that the arm reads long), `P.last[side].short` over 1.5 cm (a contact
  the arm cannot reach: move the mark), and a hand that travels more than 0.6 m in one frame inside a shot.
- **Look at the shoulder, not only the hand.** In a still of any raised arm, find where the arm's root end is: on the
  trunk's top corner, or in the air beside the head. The builder's stills of round 09 showed the gap in six acts and
  it was not seen, because each still was read for the hand.
- The page reads the same on its own dressed figures, and that nobody and no lens is in a block:
  `window.pilot.checkArms()` and `window.pilot.checkSolids()` (`armActingFilm.js`). Run them on the built bundle with
  frames posed and not drawn (`?export&draw=off`), through `film/scripts/on-bundle.mjs` with a script that calls them,
  as a detached job. The box study and the page disagreed twice (a wiping arm in a bearded head, a fist in the table):
  run both.
- `tests/cineGesture.test.js`: a far point straight and on its line through the hold; a near point's forearm on the
  line; a hand that stays on a shoulder which moves; a cup level to the mouth with the fist square on it; no recipe
  with an arm in its own body, on two sizes of figure; no recipe with an arm's root off the trunk or a cap longer than
  the arm is wide, on the same two (and 5 cm and more of air without the caps: the measure sees what the user saw); a
  cap that is nothing on a figure that stands, walks or runs; the pose untouched outside a gesture and one gesture per arm;
  a blow fastest as it lands and under 0.6 m a frame, a reach that arrives at under a third of its top speed; prayer
  and fear hands where they belong; a thrown thing's arc.
- **What no check reads**: whether a gesture is in the picture and its face toward the lens, whether a thing moves
  with the hand that holds it, whether the legs carry a throw or a punch, whether two people start together, and
  anything about armour on an arm or a body.

The arm-gestures test film is `skilltest-arm-acting.html` (`film/guides/tests/BODY_ACTING/skilltest-arm-acting-theater`;
`src/cinema/skillTests/armActingStory.js`, `armActingMoves.js`, `armActingFilm.js`).
