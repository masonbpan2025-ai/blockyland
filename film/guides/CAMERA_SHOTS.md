# Camera shots in Blockyland films

How to choose, move, cut and shake the camera so a scene reads clearly and a fight hits hard. In Claude Code, load the
`camera-shots` skill; any other agent reads this guide.

Our figures are block rigs: they cannot act a blow with the whole body the way a hand-animated character can. The
camera and the edit make up for it. After episode 1 of *The Age of Broken Blocks* a reviewer wrote:

> Upgrade combat feel without full manual keyframing: camera shake on impacts, hit-stop (2-3 frame freeze on sword
> strikes), knockback arcs, and faster cuts (1.5-2.5 seconds per shot) during battles. Dynamic editing and camera
> recoil hide stiff character rigs dramatically well.

That was the fights. The shots themselves are held to a reference trailer, `outputs/references/pillager-invasion/`
(35 shots in 57 s). The user's words on the gap between it and our episodes: "camera shot skills", among "lighting,
smooth skin, how natural characters move, facial expression, smooth and intense battle". The roadmap's line: the
reference has "low angles, Dutch tilts, a camera travelling with the action, whip-pans, orbits, a push-in on every held
shot, shallow focus, median shot 1.2 s"; our episodes are "eye-level or high, level, often still, everything sharp or a
hat filling the frame". Sections 10-16 are that reference measured, the tools that make each of its shots a call, and
the check that holds a film to its numbers. Section 17 is the archer's shot the user asked for by name: the lens going
in on the draw, the release in slow motion, the pull-out to where the arrow is going, the arrow arriving.

This guide turns both into numbers, code and a check. It sits beside the guides it draws on: blow-by-blow choreography
is `FIGHT_SCENES.md` (§5 cameras, §7e intensity),
the sound that lands with each blow is `SOUND_EFFECTS.md`, lens optics are `CINEMA_RENDERING.md`, and the general camera
rules (guards, 180° line, nothing in the lens) are `src/cinema/CINEMA_GUIDELINES.md` §5. Where they give numbers for
the same thing, this guide's numbers are the ones the check measures.

## The user's instruction of 2026-11-27: what a sword fight teaches the camera

The user rejected how swords were used in a melee test, named two reference fights (`outputs/references/herobrine-revenge`
1:55-2:20, HR, a group fight; `outputs/references/herobrine-vs-steve` 1:00-1:15, HS, a duel), and added: **"if you
find something from your learning in sword fight that is more basic/fundamental that should be added to the
BODY_ACTING and CAMERA_SHOTS, you should change them accordingly too"**. A critic read both at 30 fps
(`outputs/skill-tests/sword-fight/round-03/critic/REFERENCE-STUDY.md`, sections 1.9, 2.7 and 6.3). What is true of
filming any fast action between two figures is here; one builder, no critic.

**Which numbers come from where.** This guide's numbers were measured on *The Ultimate Pillager Invasion* trailer (PI).
The two fights differ from it in four places, and both stand, each for its own case:

| | PI (this guide until now) | HR / HS | Which applies |
| --- | --- | --- | --- |
| Shot length in a fight | "Battle: 1.5-2.5 s average"; "shorter than 0.4 s reads as a glitch" (section 3) | **0.3-0.8 s** (8-25 frames) inside the fighting, about 32 shots in 25 s and 22 in 15 s; 8-11 frames is common and does not read as a glitch, because each shot holds ONE action; one wide of 64 frames first | the battle row for a battle seen whole; `FIGHT_PACE` for **a sword fight seen close** (one pair, blow by blow): 2 to 5 times faster |
| Hit-stop | a parry 1 frame, a landed blow 2-3, a heavy one 3-4 (section 4) | **none** on any of 29 contacts of steel on steel (a single held frame could hide in the smears: the critic saw none); the blow that decides is in **slow motion, about 15 frames at 1/4 to 1/6** (HS 1:10.067-.567) | `impactTier` as it was for the older films; `fightTier` for a sword fight: no stop on steel, a board or a dodge; `finisher: true` asks for slow motion |
| Slow motion | 53 frames at 1/18 to 1/12, never back to speed in the shot (the archer's, section 17) | 15 frames at 1/4 to 1/6, then on at full speed | section 17's for an arrow; `finisherSlowMo` for a blow |
| A whip between two subjects | 11 frames (section 13) | **5 frames** (HR 2:05.800-.967) to 8 (2:10.000-.233, riding an axe's swing) | `whipIn`'s 11 for the trailer's cut; `fightWhip` (6) between two fights |

And what they agree on: no shot is still; low angles; a face close-up on a bind or a held anticipation; Dutch tilts of
15-20 degrees on a knockdown and a leap; speed is drawn as a solid smear of the moving thing for 3-7 frames.

## Known limits (2026-11-26: read before using the skill)

The skill had one review against the reference (round 01: not yet, 6 majors) and one fix round, which no critic
reviewed again (the user's rule of one review: the user's own look at the Theater bundle decides). What is still short,
by what a viewer sees first; the fix round's own account is `outputs/skill-tests/camera-shots/round-02/DELIVERY.md`.

- **The archer's shot** (section 17, `archerShot`) does what the user asked (the lens goes in on the draw, the release
  again in slow motion, the pull-out to where the arrow is going, the arrival), with these limits:
  - The pull-out's wide of an archer and a target 18 m apart is two small figures on a field for 8 frames. Stage the
    target nearer or on higher ground, or follow the arrow (`arrowCam`) instead of the wide.
  - In the slow motion the lens is nearly on the line of fire (a real arrow at 1/15 speed travels 6 m in 53 frames),
    so the archer is seen down his bow arm and the arrow grows 2.4 times where the reference's grows 3.6. A
    three-quarter angle needs a slower arrow or a shorter slow motion.
  - The trail is faint (pale sparks 3-7 cm across) and the arrow does not glow as the reference's bolt does; the
    release at full speed is two frames of streak.
  - The archer stands and is right-handed; the lenses are solved once at the full draw; the target is framed where it
    stands when struck (a target that rides in is not followed); no crossbow; nothing checks what stands between the
    lenses and the figures.
  - The close-up is only as good as the face and the light: in the test Galen's face is turned 50 degrees from the key
    and reads dark, the string hand is hidden, and the target stands waiting until it is struck.
- **Slow motion** (`slowMo`, `timeRamp`): everything in the scene is posed with the scene's time. Baked cloth and
  debris do not slow, a blink inside it lasts 15 times as long (keep blinks out), and sound is by cue times only.
- **A whip-pan in Theater Mode** needs a smear on its shot and shows as 5 ghosts on its fastest frames, not a blur.
  **Give the shot `smear: whipSmear(cam)`, not a bare `smearOf(cam)`** (2026-11-27): a bare one answers on EVERY
  fast frame of the shot, and a kick of the lens on a blow, or a lens that goes with a struck man, was drawn as five
  ghosts on the contact frame itself (sword-fight round 02). `whipSmear` keeps to the whip's own frames (section 13).
  `smearOf` itself is unchanged, so films that carry it bare are drawn as before. The test's whip rests on the face for 4-5 frames and crosses in 4; the reference's smears from its
  second frame.
- **One shot through a blow** (`blowOrbit` with `side`): after the strike the view is from over the attacker's head and
  is only as good as the ground and light under it (in the test, a dark head over dark ground with the defender half
  hidden); a two-handed raise hides the head in the profile wide.
- **`frameFor`** sizes a standing figure, feet to head: a crouch, a landing or a figure on the ground comes back
  `short`. With a raised weapon's tip and the men behind (`also`) both inside the picture, a hero reaches about 70% of
  the frame's height, not the reference's 105%.
- **The flash montage** in the test: the second flash opens on gauntlets over a face (clear from its third frame), and
  the sizes run wide, medium, close, medium-close where the reference runs wide, close, medium, close.
- **Round 2026-11-27's additions** (`FIGHT_PACE`, `fightTier`, `finisherSlowMo`, `fightWhip`, `whipSmear`,
  `twoSharp`) have been used in one film, the sword-fight test, and read by nobody but their builder.
  **Where this skill's own test shows them (round 03, 2026-11-27; no critic has read it):** the fight act, 28.6-42.3 s of
  `skilltest-camera-shots` (`src/cinema/skillTests/cameraShotsFight.js`; `tests/skillTestBasics.test.js`), each beside the
  older way under a BEFORE badge: a three-quarter two-shot with the look's own lens, then under `twoSharp` (28.6-30.8 s); a
  `fightWhip` smeared by `whipSmear` (30.8-32.1 s); one exchange at the battle pace with a 2-frame stop on every contact,
  then at `FIGHT_PACE` with `fightTier` and one `finisherSlowMo` (32.1-38.6 s); a blade laid across a board from the side,
  over the sword shoulder, and from the side it points to (38.6-42.3 s). Not built: a
  `twoShot` helper (the test writes its two-shots by hand), a whip that rides a weapon's swing, and a check that a
  fight's exchanges are in two-shots with both faces within 60 degrees of the lens.
- **Not tools yet**: a run at the lens (`travelCam` with numbers found by trial for this film), a crowd shot, an
  aerial, a night. Round 01's ten minor findings on the test's other shots (CS-07 to CS-16 in
  `outputs/skill-tests/camera-shots/round-01/critic/REVIEW.md`) were not touched.
- **The check reads the lens and boxes, not the picture**: it cannot see whether a whip is smeared, a streak, a trail
  or a dark frame, and it measures only the first figure of a `subject`. Look at every shot, in the bundle too.
- **The test film's carries** were changed by the lead after the fix round (seven lines, from the pose library's last
  arms round) so that held swords, a shield and a mace no longer pass into their holders' arms: by that round's run on
  an identical copy, `check-film-grips` goes from 30 stretches to 2 (the mace for one sample at 0:15.5 and once in the
  slam) and `check-film-acting` from 9 findings to 1 (the archer standing still inside the slow motion). The bundle was
  rebuilt on that film (16:00) and `check-theater` says `clean`; camera, crowdcam, motion, solids and bodies were clean
  on the film before those seven lines and have not been run again since.

## 1. The tools

| What | Where |
| --- | --- |
| A shot | `{ at, scene, name, cam, lens? }` in the film's shot list; `cam(t, k)` returns `{ pos, look, fov, roll?, lens? }`, `k` runs 0 to 1 over the shot. Films wrap `C.fixed`, `C.move`, `C.front` as `fx`, `mv`, `fr` |
| Whip-pan stitch between two cameras | `whipCam(camA, camB, t0, dur)` in `src/cinema/claudeDirector.js` |
| Orbit or flanking chase round a moving fighter | `orbitCam(target, { r, h, a0, a1, fov })` |
| Arrow follow-cam and tail POV | `arrowCam(posFn, velFn, { mode })` |
| One hand-placed kick | `kickCam(cam, [{ t, dir, amp, punch, roll }])` |
| Shake, roll and punch-in for every blow, from the impacts | `impactCam(cam, impacts)` in `src/cinema/cineCamera.js` |
| Hit-stop with catch-up, from the impacts | `hitStop(impacts)` in `cineCamera.js` (a `cineFight.js` fight has its own: the move's `stop`) |
| Shot pace of a battle, battle windows from the blows | `cutPace(shots, windows)`, `combatWindows(impacts)` in `cineCamera.js` |
| A lens for a figure at a size, from a side and a height, its weapon and head inside the picture, others inside too | `frameFor(subject, { size, side, height, tilt, whole, weapon, also })`, `shotKind(name)`, `framedShot({ pose, subject, keys })` (`cineCamera.js`; section 11) |
| The move every hold has | `pushIn(cam, { from, rate })`, `truck(cam, { from, across, up, along, pan })`, `snapZoom(cam, { at, by })` (section 12) |
| Travelling beside a charge, ahead of it, a run at the lens | `travelCam(subjectAt, { side, dist, height, ahead, gain, aim, tilt })` (section 14) |
| A whip-pan cut that lands on a face | `whipIn(cam, { at, frames, from })` on the incoming shot; `from` is what the cut lands on (section 13) |
| The shutter a whip needs where a frame is one sample (Theater Mode) | `smear: smearOf(cam)` on the shot (section 13) |
| One shot through a blow, from her face side and over her head on the strike | `blowOrbit(center, { at, side, swing, h1, target })` (section 14) |
| The side a face is clear from (an arm over it) | `bestSide(fig, options, { sides, poses })` (section 11) |
| Slow motion: the scene's clock on a ramp, never caught up | `slowMo({ from, to, rate, rate1, back })`, `timeRamp(keys)` (section 17) |
| The archer's shot, whole: three shots, the clock, the body, the arrow, the impact | `archerShot({ archer, rig, pose, base, target, aim, at })`, `archerShotTimes`, `drawAndLoose`, `arrowFlight`, `createArrowTrail` in `src/cinema/cineArcherShot.js` (section 17) |
| A rack focus | `rackFocus(cam, { from, to, at, frames, fstop })` (section 15) |
| A foreground wipe | `wipeAcross(cam, { at, frames, dist })` gives the place; posts beside a travelling lens (section 13) |
| A cut list at the reference's pace, a flash montage | `sequence(start, parts)`, `flashMontage(start, flashes)`, `paceOf(shots)` (section 13) |
| How a figure sits in the visible picture (the letterbox counted) | `inPicture(c, subject)`, `headSeen(camera, fig, others)` (section 16) |
| The check | `node film/scripts/check-film-camera.mjs <page> [--from= --to=] [--table]` |

An impact is `{ t, weight, res?, by?, to?, at?, dir?, hero?, felt? }`: `weight` 1 light, 2 medium, 3+ heavy (a
`brokenBattle.js` or `cineFight.js` impact already has `t`, `weight`, `res`, `by`, `to`); `at` where it lands; `dir`
the way the one struck goes; `hero` a blow the hero gives or takes; `felt` an event the whole shot feels even off
screen (a ram on the gate, an explosion).

## 2. Shot vocabulary

Figures here are 1.8-3 m tall. Sizes at a 16:9 frame:

| Shot | Frames | Lens | Use |
| --- | --- | --- | --- |
| Extreme wide | the army, the city, the whole field | fov 46-56, deep focus | geography, scale; who is where before the clash |
| Wide | a group or a whole duel with ground round it | fov 40-50 | the shape of a fight, knockback arcs, a charge |
| Medium two-shot | two fighters head to knee | fov 34-42, `D ≈ 7 m` for 2.3-3 m figures (`FIGHT_SCENES.md` §5) | exchanges of blows |
| Close-up | a face, shoulders | fov 22-30, `fstop 2.2-2.8` focused on the head | reactions, decisions, pain, the breather |
| Insert | a hand, a blade, a crack, a dropped weapon | fov 20-30, rack focus | the detail the story turns on |

Angles: **low** for power (a giant, a king, the hero rising), **high or overhead** for the small, the beaten, and
for the geography of a collision, **ground level** for feet, hooves, a body landing. A roll (Dutch angle) of 3-8° in
the chaos of a battle, never in calm dialogue. Measured on the reference (section 10): the tilt on an action shot is
**10-14°** (a close-up 10-13°, a run at the lens 11°, the start of a duel 14°), a hold is level, and nothing passes 25°.
The eye's height is not a default: the reference films a line-up and a run from below the knee, a charge from the
knee, a hero from under the waist, a close-up from the chest, and at least 14 of its 35 shots from below the waist.

Moves: every shot moves a little (a creep of 2-5% over the shot), a **track** alongside a run or
a charge at its speed, an **orbit** round a bind or a standoff, a **crane** to calm the pace after a run of cuts, and
the **whip-pan** to stitch two angles in 4-6 frames.

Composition: leave room in front of a face and in front of a body's motion (lead room); 15-20% headroom over tall
helmets and crowns; three-quarter views, never the back of a head; nothing within 1.6 m of the lens; the 180° line
held through an exchange, crossed only on a whip-pan or a cut to a neutral shot (a straight-on, an overhead).

## 3. Pace: how long a shot runs

| Kind of scene | Shot length |
| --- | --- |
| Dialogue, court, quiet | 2.5-4.5 s; a single face rarely past 3 s |
| Establishing a place | 3-4.5 s, slowly moving |
| **Battle (any window with blows in it)** | **1.5-2.5 s average, none over 2.5 s** |
| A burst round the heaviest blow | 0.4-1.2 s, three or four shots |
| **A sword fight seen close** (one pair, blow by blow; 2026-11-27, HR and HS) | **0.3-0.8 s a shot, ONE action a shot, 8 frames the least; one wide of 1.5-2.5 s to place everyone; a hold over 1.5 s only for an entrance, the slow motion on the blow that decides and the man on the ground** (`FIGHT_PACE`) |
| A breather inside a battle (a face, the wide of the whole field) | up to 3.5 s, declared as a hold, at most one per 10 s |
| **A trailer, a montage, a cold open, any scene cut like the reference** (section 13) | **median 1.2 s** (0.8-1.4); action 0.5-1.2 s; holds of 2.4-3.8 s at most a quarter of the shots; nothing over 4 s; a flash montage of 9-frame shots |

- **Shorter than 0.4 s** reads as a glitch, not a cut, except the white flash cuts of a cold open and a flash montage:
  three or more shots of exactly 9 frames at 30 fps in a row, one action each (section 13). **And except in a sword
  fight seen close**, where a shot of 8-11 frames that holds one whole action (a parry, a dodge, a cut and its
  contact) is the pace: `paceOf(shots, { pace: FIGHT_PACE })` asks for a median of 0.3-0.8 s and refuses a shot under
  8 frames. Run it on the shots that have fighting in them, not on the faces before and the man on the ground after.
- **Where the lens stands in a fight** (2026-11-27). The exchanges are in a **two-shot at knee height, in profile or
  three-quarter, both fighters whole and both faces within 60 degrees of the lens** (HR 2:06.267-2:09.900: a run of
  ten blows in two-shots). The shot **past the attacker's shoulder at the struck man's face is for the blow that
  decides** (HS 1:09.333, HR 2:03.200), not for every blow: over a shoulder the attacker is a back. A **close face** is
  for a bind or a held anticipation (HR 2:05.400, 2:11.133). Both figures of a two-shot must be sharp: `twoSharp`
  (section 15); when only one of the two is in the picture (the other behind the lens or off its edge), `twoSharp`
  focuses on that one, its face sharp front to back (B-52, 2026-12-18: a close-up on a runner, the man he ran to behind
  the lens, was focused between them at f/22 and soft).
  **A blade laid ACROSS a board or a body lies across the line between the two, and at a metre apart almost no lens
  sees it** (the sword test, 2026-11-27: of three such blows none was plain in its first two builds, and 14 lenses
  were then drawn on the film page for the two on a board). A side two-shot sees that blade end-on, and the nearer man's own sword
  and leg are in front of it; past the attacker's SWORD shoulder his back and arm are in front of it; from above his
  head is over it, unless the blade is low (a sweep on a lowered board IS seen from a high lens over the board). The
  one lens that sees it stands **on the side the blade points to, behind the attacker and 30-50 degrees off the line**,
  which for a left-hander, or for a right-hander who passes on the lens's side, is the far side of the fight: it jumps
  the line and has the other background. So: **a blow that must be SEEN is a LONG cut**, whose blade is broadside to a
  side two-shot on the paused frame (the sword test's last cut was restaged as one), and a blade laid across is for a
  blow whose bearer and board carry the picture. Say in the delivery which blows cannot be seen rather than call them
  shown.
  **Draw a lens on the film's own figures before it is built, and look at EVERY frame of its shot** (the sword test's
  `window.pilot.tryLens` and its round's `tools/lens-probe.mjs`: one page load, a still for every lens and time of a
  plan). Twice in that test a lens that was right on the contact frame cut off a head elsewhere in its shot (the
  winner's for 1.3 s, the attacker's and his raised sword through the wind-up), and lenses tried only on the study's
  box figures filmed a huddle.
- A battle that is only wides is a documentary; one that is only close-ups loses where everyone is. Alternate: a wide
  of the field (2-2.5 s), two or three medium or close shots of one duel (1.5-2 s each), back to a wide.
- **Cut on action**: on the contact frame of a blow or one or two frames before it, at the top of a swing, mid-stride,
  at the apex of a jump. Never cut on a body standing still.
- **Match direction across a cut**: a body thrown screen-right leaves the first shot moving right and enters the next
  moving right.
- **Keep a hit-stop inside one shot.** Cut into the contact on its first frame or cut after the catch-up; a cut in the
  middle of a freeze makes it look like a dropped frame.
- Declare a hold in the film's `pilot.combat()` (section 7); anything else over 2.5 s in a battle fails the check.

## 4. The impact: hit-stop, shake, punch-in

Three layers land on the same frame. The bodies stop; the camera does not.

| Blow | Hit-stop (bodies frozen) | Shake (first-frame kick, metres at ~7 m) | Roll | Punch-in (fov narrower) |
| --- | --- | --- | --- | --- |
| light, blocked, dodged (weight 1 or `res: block`) | none | 0.04 | none | none |
| parry (steel on steel) | 1 frame | 0.08 | 0.01 rad | none |
| medium, landed (weight 2) | **2-3 frames** (`stop` 2/24 s) | 0.10 | 0.012 rad | 3% |
| heavy: launch, shatter, finisher (weight 3+) | **3-4 frames** (`stop` 3/24 s) | 0.22 | 0.03 rad | 5-8% |
| the hero's blows given or taken | as above | ×1.25 | as above | +1% |
| ram on a gate, explosion, a giant's stamp (`felt`) | none or 3 frames | 0.22-0.45 | 0.03 | 5-8% |

**In a sword fight** (2026-11-27) the table changes in two rows, and `fightTier` is the table with them changed. Pass it
to both calls: `hitStop(impacts, { tier: fightTier })`, `impactCam(cam, impacts, { tier: fightTier })`.

| Blow | `impactTier` (the table above) | `fightTier` |
| --- | --- | --- |
| met by a blade, a haft, a board or the air (`res: 'parry' | 'block' | 'bind' | 'dodge' | 'miss'`, or `on: 'blade' | 'board' | 'air'`), whatever its weight | 1 frame on a parry, 3 on a heavy blow | **no stop**: the references show sparks, a smear and a flash on a contact of steel, never a frozen frame. Shake and punch-in stay |
| the blow that decides (`finisher: true`) | 3-4 frames | **no stop; slow motion**: `{ slow: { rate: 1/5, frames: 15 } }`. `finisherSlowMo(impacts)` is the scene's clock for it (a `timeRamp`: from the frame after the contact, 15 film frames at a fifth, back to speed over 3; the film is 0.45 s longer). Pose the scene with `warp(t)`, put a cut or a sound for a scene event at `warp.film(event)` |
| a blow that lands on a body and is not the finisher | 2-3 frames | as `impactTier` (in the two fights no blade in a body is frozen either; the sword-fight test gives its bash and its kick `stop: 0`) |

`impactTier` itself is unchanged: the older films' parries keep their frame.

These are `impactTier` in `cineCamera.js`; give an impact `stop`, `shake` or `punch` to override one.

**Hit-stop.**
- The bodies hold the contact pose: the blade in the body, the shield bent back. Everything else keeps running: the
  camera kick, sparks, the flash, dust, embers, the sound's transient on the first frame. That contrast is what reads
  as weight; freezing the whole picture reads as a dropped frame.
- **After the freeze the bodies catch up over 0.1-0.15 s**: they run faster until they are back on time. They never
  jump to where they would have been (`hitStop` and `cineFight.js` both do this). Episode 1's hand-written `hitstop`
  returned `t` straight after the freeze, so every heavy blow ended with a 0.1 s jump of every body in the melee.
- Two blows inside one freeze and its catch-up are one freeze.
- **In a melee, freeze each pair, not the whole crowd**: give every fighter his own `hitStop` of the blows he gives
  or takes, and pose him at that time. One freeze for everyone merged blows of neighbouring duels into one stop and left
  most of them at a single frame (episode 1's first test, 2026-11-22).
- Frames held: `stop / (1/24)` or one more, depending on where the contact falls between frames. Two frames is the
  least the eye reads as a stop; more than four on anything but the climax is slow motion.

**Shake.**
- A **directional kick** on the impact frame, along the blow (the way the one struck is thrown), then a damped rebound,
  settled within 0.5 s. A random jitter with no direction reads as an earthquake.
- A small **handheld tremor** rides on the kick (several unrelated frequencies, never a clean sine) and a little roll.
- Scaled for distance: calibrated at ~7 m. A wide 30 m away needs more metres to move the picture the same amount
  (`impactCam` scales it 0.6-2.5×). What matters is what the viewer sees: 1-3% of the frame width for a heavy blow in a
  medium shot, 0.5-1% for the rumble of a wide.
- **Only for what the shot sees or feels.** A blow out of the picture shakes the lens at a quarter (`impactCam` checks
  the impact's `at` against the frame); a ram on the gate behind the defenders shakes it fully (`felt`). Episode 1 shook
  every shot of the siege on every heavy blow, wherever it was.
- **Stack sensibly**: a melee with a blow every 0.3 s must not turn into continuous shaking. Keep heavy shakes for the
  heavy blows, so the light ones leave the lens nearly steady and the next heavy one has something to break.

**Tracking stability (zero unintended ground/camera shake at start of motion).**
- **Never fight an actor's `route(accel)` curve with an independent `k = ease(...)` pan:** at the start of movement (`t = 0` or right after a stationary pause), `route()` accelerates smoothly while a fixed-eased `pos.x + dx * k` moves on its own curve—causing rubber-banding and apparent ground shudder across foreground blocks. Derive tracking cameras directly from the moving subject's smoothed position/velocity (`heroAt(t)`) or lock off (`fixed`) cleanly as hooves pass.
- **Never pipe raw gait bounce (`g.lift`, ~3 Hz gallop bounce) directly into close-up camera Y:** riding shoulder close-ups keep the rider's head and horizon steady (`<= 0.12×` low-pass damping at most), letting canyon cliffs/pillars streak horizontally behind instead of shaking vertically every stride.
- **Ground-level hoof shots (`HORSE_RIDING.md` §4):** keep at least `0.45 m` vertical clearance above ground tiles or use a locked/matched camera so foreground floor texels never swim or tremble near `camera.near`.

**Punch-in.** The lens narrows 5-8% on the heaviest blows in a frame and eases back over half a second. It reads as the
camera flinching toward the blow. Never on a blow out of the picture.

## 5. Knockback on camera

The arc itself is physics: ballistic, out of `knockbackVector` and `flightTime` (`FIGHT_SCENES.md`, `src/mobMotion.js`);
3-7 body heights for a heavy blow. The camera's job is to let it be seen:

- **The one thrown stays in the picture for most of the flight**: frame wide enough for the whole arc, or pan with the
  body, or cut on the launch to a fixed camera at the landing that looks up where the body is and tilts down to the
  ground (`C.move` with a moving look).
- **Lead room in the direction of flight**: the striker on one side of the frame, the empty space the body will cross
  on the other.
- **The landing gets its own small impact**: a 0.08-0.12 shake, dust, a scar in the ground that stays
  (`createTerrainScars`).
- A low angle under an upward blow lets the body fly out of the top of the frame; an overhead shows a body skidding
  along the ground.

## 6. Hiding stiff rigs

What the camera does for a body that cannot bend like a drawn one:

- **Cut before a pose holds.** A block figure looks stiff after about a second in the same pose; cut at 0.8-1.2 s in a
  melee, or move the camera across it.
- **Shoot the contact, not the whole body**, when the swing is a simple arc: a close shot of the blade meeting the
  shield, then the reaction on the face.
- **Motion blur sells speed** the rig does not have: the whip-pan, the fast strike (2-3 frames), the cinematic
  renderer's shutter (`createStage({ cine: true })`).
- **Foreground wipes**: a body, a banner, a blade crossing the lens hides a cut and adds depth.
- **Reaction shots carry weight**: the face of the one struck, a comrade's face, after the blow.
- **The background fights too**: a wide with nothing moving behind the duel shows every stiff figure at once.

## 7. Building it into a film

Make the impacts once, from the choreography, and drive the time, the camera and the sound from the same list:

```js
import { hitStop, impactCam } from './cineCamera.js';

const BAT = createBattle(BLOWS);                       // brokenBattle.js (or createFight in cineFight.js)
const IMPACTS = BAT.impacts.map(i => ({ ...i, at: contactPoint(i), dir: throwDir(i), hero: i.by === HERO || i.to === HERO }));
const bodyTime = hitStop(IMPACTS);                     // pose every fighter at bodyTime(t), not t
for (const sh of shots) if (sh.scene === 'battle') sh.cam = impactCam(sh.cam, IMPACTS);

// for the check
window.pilot.impacts = () => IMPACTS.map(({ t, weight, res, by, to, at, felt, hero }) => ({ t, weight, res, by, to, at, felt, hero }));
window.pilot.combat = () => [{ name: 'the siege', from: SIEGE0, to: SIEGE1, holds: ['The whole field'] }];
```

- Pose the fighters at `bodyTime(t)`; keep particles, sparks, the camera, the light and the sound on `t`.
- Wrap each battle shot's camera **after** any handheld drift wrapper, so the kick sits on top of the drift.
- `pilot.combat()` is optional: without it the check takes the battle windows from the impacts (blows less than 3 s
  apart are one fight). Name long shots you mean as holds there.
- Tie each impact's sound to `t` (`SOUND_EFFECTS.md` §3): the transient on the kick frame.

## 8. Checks

`node film/scripts/check-film-camera.mjs <page> [--from=s --to=s] [--pace-only] [--json]` reads `pilot.impacts()`,
renders the frames round every medium and heavy blow, and reports:

| Kind | Problem |
| --- | --- |
| `pace` | a battle window averaging outside 1.2-2.5 s a shot; a battle shot over 2.5 s (3.5 s if a declared hold); a shot under 0.4 s |
| `shake` | a blow in the picture (or `felt`) where the lens does not move off a straight line (1% of the frame for heavy, 0.4% for medium) and does not punch in 3% |
| `punch` | a heavy blow in the picture with no punch-in of 3% or more |
| `hit-stop` | the two bodies of a landed heavy blow holding the contact fewer than 3 frames, of a medium fewer than 2, of a parry fewer than 1 |
| `knockback` | a body thrown by a blow in the picture for less than half its flight |
| `jitter` | uncommanded alternating vertical/pitch camera oscillation (`>= 4` sign flips at `>= 0.035 m` per 24 fps step) outside any `impactCam` shake window. A reversal counts when both of its sides are a real step (0.02 m a frame squared): one commanded move, a crane down to the ground in 4 frames, is one reversal and not jitter |

The same script then measures every shot against the shot grammar (section 16: a locked camera, a face, a weapon or
a whole figure out of the picture, sizes, lens heights, tilts, whips, the pace of the film). Frames are counted at the
film's own rate when the page gives it (`window.pilot.fps`), else at 24: a stop of 3 frames at 30 fps is 2.4 frames of a
24 fps grid and was reported as 2.

Notes (not failures): a heavy blow out of the picture; a blow with a cut within 4 frames (shake not measured); bodies
not in `pilot.cast`. It must say `clean` for the battle before a render, next to the other film checks
(`check-film-shots`, `check-film-motion` and the rest). Unit tests of the module: `tests/cineCamera.test.js` (the
fights) and `tests/cineShots.test.js` (the shot grammar).

**The lens in the crowd and the blocked frame**: `node film/scripts/check-film-crowdcam.mjs <page> [--from= --to=]
[--step=.25]` renders every shot every quarter second and reports a camera inside a figure (an instanced soldier,
rider or beast from `cineArmy.js`, or an actor), a crowd figure filling the frame from under 1.4 m, and a frame more
than 30% covered by anything (a wall, a pillar, a banner, a table, a body) closer than 2.2 m, measured on a depth
render, unless the shot is a close-up on an actor. It must say `clean` for the whole film before a render.

**Quickly, while placing cameras**: `node film/scripts/check-film-occlusion.mjs <page> [--from= --to=]` measures the
start, middle and end of every shot only (the film exposes `pilot.nearCover`, `src/cinema/cineOcclusion.js`): how much
of the frame's middle band is covered by anything within 1.4 m of the lens. It runs in minutes where the crowd check
takes an hour; run the crowd check before a render all the same.

**Heads whole, faces to the lens**: `node film/scripts/check-film-framing.mjs <page> [--from= --to=]` checks every
spoken line at three moments (the film exposes `pilot.framing`, `src/cinema/cineFraming.js`): the speaker's head cut by
the top of the frame, a crown, a hat or a helm included, and the speaker's back to the lens for the whole line; and any
head big enough to read cut by the top in the middle of a shot. Episode 2's critics found a crown or a witch's hat cut
off, and a speaker filmed from behind, in every round, and no check saw either. Tall headgear needs room above it: aim
higher or widen the lens, never cut the crown.

**Scout a camera before you place it** (episode 2: of the cameras moved blind to clear a blocked frame, half were
blocked again, by slabs, posts or eaves the author could not see from the code): `node film/scripts/scout-camera.mjs
<page> <candidates.json> <outDir>` takes candidate cameras `{ t, pos, look, fov, rel }` (`rel`: an actor's name, the
positions then offsets from where it stands at t), and for each prints how much of the frame is blocked within 1.4 m
and saves a still. Choose from the stills, not the numbers alone: 0% blocked can still be a frame of the tops of heads.

Then watch it. A clean check says the numbers are there; whether it reads is the viewer's call. Render a clip of the
battle (`scripts/render-film.mjs --movie=<film> --from= --to=`) and look at the heaviest three blows frame by frame.

## 9. Mistakes made once (do not repeat)

Measured on episode 1 of *The Age of Broken Blocks* (`broken-blocks-gemini4.html`) with `check-film-camera.mjs` on
2026-11-22, when this guide was written: 33 blows in three battle windows, 40 problems.

- **The pace was mostly right; two shots were not.** The siege averaged 1.51 s a shot, but "Run!" ran 3.54 s and
  "The second walker" 2.6 s with fighting in them. A good average does not excuse one long shot.
- **A one-frame hit-stop on a medium blow.** Medium blows froze for 0.04 s, under one frame at 24 fps: every one of
  them held its contact 1 frame, which the eye does not read as a stop.
- **Heavy blows held 1-2 frames.** A stop of 0.1 s held only 1-2 frames depending on where the contact fell; heavy
  blows need `stop` 3/24 s.
- **A jump after the freeze.** The hand-written `hitstop` returned the real time straight after the freeze, so the
  bodies jumped 0.1 s ahead. Catch up instead (`hitStop` in `cineCamera.js`).
- **The ram shook the lens too little to see.** The five ram blows on the gate moved the picture 0.3-0.9% of the frame
  with no punch-in. A `felt` event that big is a heavy impact.
- **Shake by the clock, not by the shot.** The film's `shaken()` wrapped every shot and shook on every blow's time,
  seen or not. Shake for what the shot sees or feels (`impactCam`).
- **A launched body out of frame.** Vex-Ahl's blow on a Praetorian at 551.8 s threw him out of the picture for more
  than half the flight.
- **A clash flash that whited out the duel.** Bram vs Vex-Ahl's parries blew the middle of the frame into a
  yellow-white orb. It took three fixes: the flash point light moved 0.9 m off the contact toward the lens (at the
  contact it lit armour centimetres away, so even intensity 20 burned white) and dropped to 4-6 over 0.12 s; the 2D
  contact glow shrunk to ≤ 60 px with no white centre; spark materials from 4× to under 2× HDR. Check the contact
  frame itself with bloom on.
- **Ground/horizon trembling at the start of riding movement.** Driven by feeding un-damped `horseGait.lift` (~3 Hz gallop bounce) directly into close-up `cam.pos.y` / `cam.look.y`, and mixing fixed `k = ease(...)` low-angle pan against an accelerating `route()` at floor height (`0.36 m`). Lock close-ups steadily to the subject and keep impact shakes strictly inside `impactCam` windows.
- **Cameras placed blind in an army** (episode 2, 2026-11-23). Shots written as coordinates beside new instanced
  armies, never looked at: one sat in the Wuzhong cavalry ("why does the camera zoom into the horse butt?"), one in
  the marching ranks (giant heads), one behind the raiders (the backs of their shields), and when the battle moved
  4 m north the cameras stayed where they were, looking at grass. Look at a still of every shot, run
  `check-film-crowdcam.mjs`, and when the action moves, move its cameras with it. A camera low in a crowd: the crowd
  parts round the lens (episode 2's `placeY` pocket of 2.6 m), or go up on a crane.
- **Frames blocked by the set**: a banner over half the summit, the feast camera ending inside the table, a stone
  block in front of a fleeing prince, the dark Qin wall filling a Westmarch shot. The depth check finds them now.
- **A face shot placed by guesswork** (episode 2's raider chief, 2026-11-24). Three cameras aimed at the chief's
  position showed his back, his shoulder, then only his men: none was on the line he faced. Read the actor's position
  and yaw at the moment (the film's `pilot.cast`), put the camera on his facing line (forward = (-sin yaw, -cos yaw)),
  2.4-3 m out at eye height, and bring the actor clear of his crowd for his line.
- **Cameras inside towers and tower tops**: a wall's towers stand 5 m above the walk and 1 m out from its face; a
  camera "over the wall" near a tower sees only stone or sky. Look for the towers on the top-down before placing.
- **A camera left inside a wall** (episode 2, "They run, and the horse goes after them", 2026-11-24; the user: "why
  would you ever let the camera focusing on the wall like this"). The shot was placed before the city's towers were
  built and ended inside tower 72; the frame was one grey wall. `check-film-crowdcam.mjs` passed it: a depth render
  from inside a block sees through the block's back faces. `node film/scripts/check-film-scenery.mjs <page>` now finds
  the lens inside a block and any frame that is more than 45% wall closer than 3 m (and leaves across the view, and
  things the scene's season forbids: `SCENE_CONSISTENCY.md`). Run it, and `check-film-shots.mjs`, after every set change.
- **Cameras left behind by a set change** (episode 2, 2026-11-23/24). The Yan and Westmarch battles were rebuilt with
  towers, a pine grove and houses round cameras that were already placed: shots ended inside a tower, a pine trunk,
  a house's timber wall, a guard (0.48 m) and a mariner (0.26 m). Moving one camera out of a man put it into the next.
  Rerun stills and `check-film-crowdcam.mjs --from= --to=` after any change to the set or the crowd, and move the camera
  until the check is clean, not one step. A camera 1 m above a spear rank (G0 + 3) gets raised arms across the lens:
  put it at least 2.4 m above the heads, or behind the last rank.
- **Every battle ends on its defeat**: the moment the enemy breaks (weapons thrown down, the turn to run, the fear on
  their faces) and a shot of the flight with the dropped weapons in the foreground. The user: "the battle should end
  up with camera showing how the enemies are defeated, throwing their weapons on the floor and ran for their life".

Made on the camera-shots skill test (`skilltest-camera-shots.html`, 2026-11-26), each found by looking at the first
stills or by the check, before the critic saw it:

- **A lens typed by hand for a close-up of a runner showed the top of her head and her sword.** The first cut placed
  the close-up with distances and heights typed into `travelCam`: a runner leans 25°, so a lens at the height of her
  head looked down on her hair, and the sword she carried in front of her was across her face. The check said her face
  was out of the picture for 10 frames. A close-up of a moving figure is `framedShot` with a key every 7 frames
  (`ease: false`), from below the chin, on the side away from the weapon hand.
- **A sword on the shoulder hid the head for the whole of a travelling wide** (`head-hidden`, 56 frames): from the
  sword-hand side a blade carried on that shoulder lies across the head. Film a figure that carries something from its
  other side, and choose that side for every shot of the run so the direction on screen holds.
- **A sword laid across a face in a close-up**: `shoulderArms` filmed from `frontRight`. From `frontLeft` the blade is
  behind the head. The check does not see this (the head is "seen" round a thin blade); a still does.
- **A low hero showed the underside of a chin.** The pose leans back; the lens was at the knee. Lean the pose over the
  lens and pitch the head down at it (section 11).
- **The sword left the picture for 3 frames inside a raise**, though both ends of the move were framed with the weapon
  floor: the lens was still travelling between its two keys while the sword was already up. Give the second key an
  `at` a few frames before the pose it frames (the lens arrives first).
- **A push-in took the weapon back out**: framed with a third of the blade inside, 8% a second left less than a third
  after half a second. Frame at half under a push.
- **A crane that kept its subject centred measured as a still** (1.1% a second at the subject). The picture did move:
  the ground behind slid past. The check now measures the flow at the subject and 8 m behind it and takes the larger;
  and the crane was slow all the same: 0.3 m a second at 9 m is under the reference's 2.5%.
- **Two flashes framed on their last pose lost the face on their first frames** (a lunge travels half a metre in 6
  frames). Two keys, the wind-up and the hit: the lens goes with the action.
- **A two-handed wind-up over the head hid the face for 5 of a flash's 9 frames** (`head-hidden`): the arms and the
  haft are in front of the head from any lens in front of it. The hit was moved from the 7th frame to the 5th, so 3
  frames are the wind-up and 5 are the blow landed and pressed. An action whose wind-up covers the face gets fewer
  frames of wind-up, or a lens from the side.
- **The last shot faded with the film**: the director fades the last 0.8 s, so a final shot of 1.2 s was a third of a
  second of picture. Give the last shot 0.8 s more than it needs.
- **The film's last shot was the back of a head, and the check said `clean`.** The scout looked at a point on her
  right; the close-up was framed from her front left; the head turned away. The face's four corners were inside the
  picture and nothing hid the head, which was all the check asked. It now reads which way the face looks
  (`face-away`), and a look target is put on the lens's side of a face that a close-up is about.
- **A crane down to a ground-level wide was reported as jitter** by the old vertical-oscillation rule (section 8): it
  counted every reversal of the handheld drift once one large step was in the window. Fixed in the check.
- **A test of the limits found one of them loose**: an eye-level lens (0.9 of the height) passed as a close-up, whose
  range ran to 0.95. The reference's is from the chest (0.66); the range now ends at 0.8.

## 10. The reference's shot grammar, measured

`outputs/references/pillager-invasion/` at 30 fps, 2026-11-26. Moments were found on `frames30/sec_NN.jpg`; every
number was read on a full-size frame (1920 wide) or a full-resolution crop. Sizes are the subject's share of the
frame's height, feet to the top of the head (over 100%: the frame cuts the legs). The reference has no letterbox;
ours takes 5.3% at the top and at the bottom, and every size below is given to our tools as a share of the **visible
picture** (`LETTERBOX` in `cineCamera.js`).

| Kind of shot (`SHOT_KINDS`) | Ref shot | Subject size | Lens height | Dutch tilt | The camera's move | Length |
| --- | --- | --- | --- | --- | --- | --- |
| `twoShot`: a held two-shot | 1 (0.67-4.5 s) | heads a quarter to a third of the width | under the chins, looking up | 0 | push-in: a head grows 41% in 3.73 s, **9% a second**; a rack focus of 12-15 frames | 3.8 s |
| `lineUp`: a line of figures | 7 (12.97-15.8) | whole figures **67-68%**, feet 7% above the bottom edge, 25% clear above the heads | **below the knee** (the far ground 88-93% down the frame) | **0** | a dolly along the line: **11.6% of the frame's width a second**; no push | 2.8 s |
| `crowdHold`: a company from the front | 8 (15.8-19.6) | front rank's heads 22-23%, cut at the thigh | above the heads | 0 | a crane: the front rank moves **2.5% of the height a second**, the back rank a third of that | 3.8 s |
| `closeUp`: a face deciding | 11 (24.73-25.27) | helmet to chin **52%**, the head 36% of the width, 3% clear above it | the chest, looking up 10° | **10-13°** | push-in **8% a second** | 16 frames, then a 5-frame whip out |
| `travel`: beside a charge | 12 (25.4-28.9) | runners **30-37%** (60% close in) | **the knee** (the horizon through the runners' shins) | 0 in the wide, 8-10° close in | the lens runs with them a little faster than they do: the background passes at **53% of the width a second**, the runners slip back 3-12% a second | 3.4 s |
| `lowHero`: an order, a raised weapon | 16 (34.33-35.6) | the body **1.10 to 1.55 frames high** (1.43 times in 24 frames), cut at the thigh, helmet 12% under the top, at 65% across; **the whole sword inside for the 12 frames it is up**, the tip 3% under the edge; three or four of his men whole along the bottom, 12-15% of the height | **the knee to the hip**, looking up 25-30° | 0-5° | a push of 40% a second through the raise | 1.3 s |
| `runAtLens` | 17 (35.6-36.67) | grows to **86%** | **the ground** (0.2-0.3 m), flowers at the lens | **10-12°** | the runner comes faster than the lens gives ground | 1.07 s |
| `blow`: one shot through a blow | 19 (38.47-40.53) | 46% in the leap; 120% in the orbit; **40% at the top of the raise, the whole weapon inside with 27% of the height clear above it**, the one struck in the frame | the ground (horizon 83% down) | **14° on the cut, 10.6° half a second in, 0° from the raise** | round the fighter **66° in 10 frames (200° a second)**; a whip out of 4-5 frames to the wide; a whip in over the 3 frames of the strike; the lens drifts through the hold | 2.07 s |
| `flash`: a flash montage | 31-34 (54.03-55.23) | heads 40-50% | varies | varies | each has a move of its own | **9 frames each**, four of them |

And between shots:

| Cut | Ref | Measured |
| --- | --- | --- |
| Whip-pan cut | 8.10 s | **the cut is on the first frame of the whip**: the outgoing shot is sharp to its last frame (8.067), the incoming one opens smeared, is smeared for **11 frames** and has settled 12 frames after the cut. It is a pull-back and a drop as well as a pan |
| Whip inside a shot | 25.27, 39.43, 39.77 s | 4-5 frames out of the close-up (7 by the review's count). With the strike of shot 19 it is not a whip in: the lens goes **65-75° round her and 45° up in 5 frames** (f1193-1198), to look down on the blade. One shot can hold two set-ups; the aerial at 29.03 s is a hard cut (round 01's review: 36 shots, the longest 4.30 s) |
| Snap zoom | 48.73 s | a hard cut, 10 sharp frames, then 1-2 smeared frames and the group 15% larger |
| Foreground wipe | 38.47-38.63 s, 8.33-8.5 s | a body covers 25-30% of the frame within 1-2 m of the lens for **6 frames** on the cut; a beast and a wagon pass the lens inside the first 15 frames |
| Rack focus | 0.80-1.30 s | the near face sharp, then soft in **12-15 frames**; over 2-6 frames **before** the far figure acts (the visor lifts at 1.50) |
| Pace | cuts.txt | 35 shots, **median 1.2 s**, mean 1.6; 51% are 1.2 s or shorter; 17% are holds of 2.4 s or more; the longest single set-up 3.83 s; the shortest shot outside the montage 0.47 s |

Round 01's review corrected five readings of this table (its `reference-notes.md`): the blow's raise is in profile and
her face is to the lens before it, not "filmed from behind"; the strike's move is a swing round and over her, not a
whip in; the aerial is a cut; shot 16 grows 1.43 times with the whole sword in; and **shots 13 and 14 are filmed from
head height and above, level** (the test film's shots 5 and 8 are paired with them and filmed from the shin: good
shots, not those shots). The rows above carry the corrected numbers.

What may leave the frame: the top of a helmet in a close-up (never brows, eyes or mouth); a banner on a back; a
weapon's far end through a long hold, never the whole of it (the whole weapon is in the picture on the frames it
arrives and for as long as it is up: 12 frames in shot 16; the hilt, the guard and a third of the blade stay through a
hold that goes on after); legs below the thigh in a low hero shot and a
crowd hold, never the feet of a line-up or a landing.

What the reference never does: a locked camera (its slowest move is the 2.5% a second of shot 8); an eye-level, level
shot of a standing figure; a whip that starts on the outgoing shot.

Not measured this round: the straight-down aerial (29.0-30.9 s), shots 2, 9, 10 and 23; shot 18's tilt and the
flashes' sizes are from sheet tiles and are descriptions, not limits. The orbit's 66° rests on two estimated distances
(the lens 2.5 m from her, him 3 m beyond); the bearing between them changes 36° in 10 frames, which is measured.

## 11. A lens from a size: `frameFor`

Until now a camera for a size was found by trial: coordinates typed, a still drawn, moved, drawn again. The body-acting
test's four re-shot cameras took a whole round, and two of them were its last two majors: a landing filmed from behind
at 2 m ("a block of tunic") and an order framed at 100% on a straight arm with the whole sword outside the frame for 11
frames. `frameFor` is the call instead:

```js
import { frameFor, framedShot, shotKind, pushIn } from './cineCamera.js';

// one frame: the figure as it stands now
const c = frameFor(captain, { ...shotKind('lowHero'), side: 'frontLeft', x: .2 });   // { pos, look, fov, roll, fit }
// a shot: pose(t) is the scene's director; each key is solved once, when the film is built
const hero = pushIn(framedShot({ pose: t => order(t), subject: captain, keys: [
  { t: T0 + 2 / 30, ...shotKind('lowHero'), side: 'frontLeft', x: .2, weapon: .5 },      // the slouch, the sword low
  { t: T_RAISE + 2 / 30, ...shotKind('lowHero'), side: 'frontLeft', x: .2, weapon: .5 }, // the raise: the lens tilts up with it
] }), { from: T0, rate: .08 });
```

- **`size`** is the figure's share of the visible picture's height, feet to the top of the head (the letterbox is
  counted: a fist "at 18% of the frame" was 13% under the visible edge). `shotKind(name)` gives a kind's size, lens
  height, tilt and lens from the table above. Over about 0.94 the frame cuts the legs: the head is then put 12% under
  the top, as the reference's captain is.
- **`side`**: `front`, `frontLeft`, `frontRight`, `left`, `right`, `back`, `backLeft`, `backRight`, or degrees round
  the figure from the way it faces (positive toward its sword hand). The camera is placed from the figure's own
  facing, so the face-shot mistake of section 9 (three cameras aimed at a chief's position, none on the line he faced)
  cannot be made. **A crouch, a landing: from the side of the hand that goes down and 30° to the front**
  (`side: 'frontLeft'` or `'frontRight'`), level with the crouched head, never from behind.
- **`height`**: `ground` (0.18 m), `shin` (0.15 of the figure), `knee` (0.28), `waist` (0.5), `chest` (0.7), `eye`,
  `over` (above the heads), `high`, or metres above the feet. There is no default at the eye's height on purpose.
- **`tilt`**: degrees of Dutch.
- **`whole: true`**: every corner of the figure is inside the picture: weapon, cape, crest, plume. The lens backs off
  until it is, and `fit.short` says the size gave way. For a landing, a line-up, the top of a raise in a wide.
- **`weapon: 1/3`**: that share of each weapon, from the hand, is inside the picture (the reference's floor through a
  hold). The lens re-aims first and backs off only if it must. **Ask for more than the floor when the shot pushes in**:
  a push of 8% a second takes a 2 m blade from half inside to a third inside in a second (`weapon: .5` under a push).
- **`x`** puts the subject's middle across the frame (-1..1; the reference's captain is at 0.3), **`headroom`** the
  clear picture above the head.
- **`also: [figures or points]`**: others that must be inside the picture too, head to feet, without being sized or
  centred (the men behind a hero). A straight raised arm with a sword tilts a knee-high lens up until the men 10 m
  beyond are cut by the bottom edge; with `also` the lens backs off until they are in, and `fit.short` says what
  that cost. It costs a lot: with the tip of a raised blade and the men both inside, a hero reaches about 70% of the
  height, not the reference's 105% (its men stand on lower ground). Choose: the men in the shot before, or a smaller hero.
- `fit` holds what was reached: `{ size, dist, weapon, headOut, out, short }`. Read it; do not assume.
- A subject can be several figures (the size is the tallest's; all their heads are kept in) or plain points.
- `frameFor` reads the figure in the pose it is in. `framedShot` poses it for you at each key's time and travels
  between keys on a smooth step; outside the keys it holds, so wrap it in a move (section 12). A key may have an `at`:
  the lens is there at `at` and frames the pose of `t` (it arrives before a fast move, as an operator who knows what
  is coming does). `ease: false` travels at an even speed between keys: for a subject that itself moves evenly, or
  that the lens must stay on through a fast move, give a key every 2-7 frames (a close-up of a runner: every 7; a
  sword going up in 9 frames: every 2).
- **The side is found by looking when an arm is in the way**: `bestSide(fig, { size, height, fov }, { sides: [-28, 28,
  -55, 55, 0], poses: [() => scene(t0), () => scene(tHit)] })` tries each side, measures how much of the head a lens
  there sees past the figure's own arms (`headSeen`) in each pose, and returns the first of the best with its score
  (`{ side, seen, facing, all }`). A two-handed wind-up, a shield arm, the hand that goes down in a landing: which side
  is clear depends on the pose. Read `seen`: under 0.6 no side shows the face (the test film's mace: 0.4 from the best),
  and the shot is then about the fists, or the action starts later.
- What it does not do: it does not look for walls or bodies between the lens and the subject (run
  `scout-camera.mjs` or the crowd check), it does not turn the pose toward the lens (`cineActing.showToLens`), and it
  does not know a face from the back of a head beyond the side you name.

**A low lens under a body that leans back shows the underside of a chin.** The reference's captain leans over the lens
at his knee and looks down into it. With the lens at the knee, give the pose 15° of lean toward the lens and pitch the
head down at it (the test film's order: `lean: .26, headPitch: -.42` added to `commandRaise`).

## 12. Every shot moves

The reference has no locked shot. Its slowest camera, a crane over a waiting crowd, moves the picture 2.5% of its
height a second; a hold on faces pushes in 8-9% a second; a line-up is passed at 11.6% of the width a second.

- **`pushIn(cam, { from, rate })`**: the subject grows `rate` of its size a second from the shot's first frame, with an
  optional `arc` (degrees a second round the subject) and `rise`. 0.08-0.09 on a face, 0.05 on a group.
- **`truck(cam, { from, across, up, along, pan })`**: metres a second to the lens's right, up, forward. `pan: 1` is a
  dolly (the look travels too), `pan: 0` a crane or an arc (the lens keeps its subject). Give `from` the middle of the
  shot to centre the move on the framing you solved.
- **A move starts on the first frame of the shot and is still going on the last.** The director hands a camera `k`
  already eased, so a move written on `k` stands still at each cut: the body-acting critic measured a lens moving 0.0 cm
  a frame at the top of a raise and a dolly that "eases to rest at each cut". Every move here is a straight function
  of `t`.
- **Bodies that wait need the lens to travel**: 0.3 m a second or more, or a push of 4% a second or more. Idles move
  a body 0.1-0.5 cm a frame, which under a locked camera is a still.
- The director's own handheld drift (about a centimetre) is not a move: it measures 0.2% of the height a second.

## 13. The cuts

- **Pace.** `sequence(start, [{ frames | len, ...shot }])` lays a cut list on whole frames; `paceOf(shots)` says its
  median and what is wrong with it against the reference (`TRAILER_PACE`: median 0.8-1.4 s, holds of 2.4 s or more at
  most a quarter of the shots, no set-up over 4 s, nothing under 0.4 s but a run of flashes). Write the cut list first,
  as lengths in frames beside the reference shot each is paired with, then stage for it. A scene that is to feel like
  the reference is cut like it: sixteen shots in 22 s, not six.
- **A whip-pan cut**: `whipIn(cam, { at, frames: 11, pan, pull, up, roll })` on the **incoming** shot. The cut is the
  first frame of the whip; the outgoing shot is left sharp. `pan` 45-60°, `pull` 0.2-0.3 to arrive from closer in and
  drop back as the reference does.
  **A whip-pan cut lands on something.** The reference's (8.10 s) lands on a face that fills the frame, head 90% of
  the height, readable on the first frame, and whips OUT from it for 12 frames. Without a subject the cut is 3-4 frames
  of smeared field (round 01). Give `from`: a figure (it is framed as a close-up, its head 60-70% of the picture's
  height) or a camera of your own (`from: () => frameFor(sergeant, { size: 2.6, height: 'chest', side: -32, tilt: 12,
  fov: 30 })`); the lens is on it for `hold` frames (1), then whips to the shot in `frames` (11). `pan`, `pull`, `up`
  and `roll` are not read then. In the plan: `whip: true, whipOn: true`.
  **A whip is a smear, and Theater Mode's Cinema preset draws one sample a frame**, so there a whip was a run of sharp
  frames. A shot that carries `smear: smearOf(cam)` is drawn with 5 shutter samples on the frames in which its own
  lens moves the picture more than its height a second, and as before on every other frame (`cineTheater.js` reads
  `shot.smear`: any function `t => samples`; the export renderer has its own shutter and does not read it). Put it on
  every shot with a whip, a snap or a fast pull: `{ at, scene, name, cam, smear: smearOf(cam) }`. Those frames cost 5
  renders each: 10-12 frames a whip.
- **A whip inside a shot**: `whipCam(camA, camB, t0, 5 / 30)` (`claudeDirector.js`): a close-up, 16 frames, then out
  to a wide of the same staging with no cut. One shot can hold two or three set-ups this way; `paceOf` counts it as
  one shot, so a shot over 4 s is allowed only when it is cut up like this (say so in the film).
- **A snap zoom**: `snapZoom(cam, { at: cut + 10 / 30, by: .15, frames: 2 })`: ten sharp frames, then 15% tighter.
- **A foreground wipe.** Two ways. Something that crosses the lens on a cut: `wipeAcross(cam, { at, frames: 6, dist:
  1.3 })` gives the place for it frame by frame (a runner, a banner, a shield; 1-2 m from the lens it is a blur;
  under 9 frames). And things a travelling lens passes: thin posts, pennant poles, planted spears 1.3 m from its track
  cross the frame in 8 frames each and cover under a tenth of it (the test film's poles). Nothing thicker: at 1.3 m a
  block is half the frame's width and the crowd check calls it blocked.
- **A flash montage**: `flashMontage(start, [shot, shot, shot, shot])`: exactly 9 frames each, three or more.
  One action each, **timed to end on the cut** (the blow lands on the 7th frame; the reference's bolt leaves 2 frames
  before its cut); the subject on the other side of the frame each time; a different ground and light behind each;
  each with a push (`rate: .3`) so that even 9 frames move. **Four sizes, not one**: the reference's are a wide, a
  close-up, a medium and a close-up (about 0.5, 2.1, 1.0, 1.8 of the height); no two neighbours within 30% of each
  other. **Each is read on its first frame**: the face within 72° of the lens and 0.6 of the head seen on frame 1
  (`bestSide`); a close-up is two keys framed on the head (start and blow) so the lens goes with it.
  **A flash whose place or people the clip's world does not have** (a far realm, another city, a past event) is held
  in a pocket by `src/cinema/cinePocket.js` (2026-12-15; `SKILL_CALLS.md` rule 0c): `flashWindows` / `windowsOf` give
  the 9-frame windows and `checkWindows` finds a window edge that is not a cut; `createPockets()` shows each pocket's
  people only in its windows (`sync(t)` in the director), puts on its own light through the clip's light function
  (`light(base)`) and the game sky's sun on its frames (`sky()`: a clip with a night `sunDirection` gives it its own),
  and gives each flash shot its look (`look(name)`); `pocketFrame` / `pocketLens` copy a test scene's marks and lens
  into the pocket; `flashSizes` gives the four sizes. A ruler before his host is `src/cinema/cineRealmHost.js` (the
  CROWD test's scene A, its lenses A2 `face`, A3 `lead` and a `mid`; give each `flash: true`). The pocket is a real place of the movie, on the
  game's land, never a plane at y 200. Worked example: episode 2's `clips/flashes/v2/giants.js`.
  In a flash to a place the close is `FLASH_CLOSE` (1.5, not 2.1) from the eyes' height, so the place and the people behind read in
  9 frames: `flashSizes(3, [.54, FLASH_CLOSE, 1.0])`. A ruler holds what his cast page puts in his hand, as the page holds it
  (`castHold`: no pose key on that hand, his own carry stands a staff head up; an archer by his `castPose`), and each lens takes
  the first side where nothing held and no forearm, fist or shoulder piece covers his face in the picture (`heldOverHead`;
  the side it took is in the console as `pocket lens`). The lead's notes on the demo, 2026-12-15: George's staff hung point
  down and Ignis's armoured shoulder rose over his jaw from a low lens; every ruler of episode 2's `REALMS` is checked by
  `src/cinema/broken-blocks/episode-2/pockets/rulers.mjs`.
- **Cut on action, into movement**: a shot opens with the lens and the subject already moving. Faces are another
  matter: no blink and no change of expression in the frames round a cut (`FACIAL_ACTING.md`; give the face script the
  cut list).

### A whip between two fights, and the smear of a whip (2026-11-27)

- **`fightWhip(cam, { at, from, pan })`** is `whipIn` at 6 frames (`FIGHT_WHIP`): the two fights go from one pair to
  the next in 5 frames after a held parry (HR 2:05.800-.967) and in 8 riding an axe's swing (2:10.000-.233), against the
  trailer's 11. (A whip that rides a weapon, panning the way it travels at its speed, is not built.)
- **`whipSmear(cam, { from, to, pad = 1 })`** is the shot's `smear` for a whip: `smearOf` held to the whip's own
  frames. `whipIn` and `fightWhip` mark those frames on the camera they return (`cam.whip`), `impactCam` and
  `twoSharp` pass the mark on, and `whipSmear(cam)` reads it; a camera wrapped by anything else (`pushIn`, a function of
  your own) loses it, and `whipSmear` then throws until it is told the window: `whipSmear(cam, { from: at, to: at + 7 /
  30 })`. **The safe behaviour could not be made `smearOf`'s default**: `smearOf(cam)` is carried bare by the camera
  test film, and limiting it to a window would change that film's picture (its travelling shot is smeared on purpose).
  So the rule is: `smearOf` for a shot whose every fast frame should be smeared; `whipSmear` for a shot that also has
  a blow, a kick of the lens or a struck man in it.

## 14. Travelling, a run at the lens, one shot through a blow

- **Beside a charge**: `travelCam(route, { side, dist: 7.6, height: .5, ground, ahead: -1.5, gain: .5 })`. The lens is
  at the knee, level, square to the way they run, a little behind the leader so there is room in front of him, and
  gains half a metre a second on them. The ground streams at over half the frame's width a second; the runners hold
  their place. It reads the heading from the path and averages the subject's place over half a second, so no stride
  reaches the lens (section 4, tracking stability). Put the runners on lanes 1.2-1.5 m apart and at different lags, and
  know which lanes the lens is between: a lens 0.4 m from a lane is inside the man who runs on it.
- **Close on a runner**: frame it on the runner, not from typed distances: `framedShot({ pose, subject: her, ease:
  false, keys: [0, 7, 14, 21, 28].map(n => ({ t: T0 + n / 30, ...shotKind('closeUp'), height: 1.0, side: -28 })) })`:
  a key every 7 frames, even travel between them, from in front of her and a little to the side, a metre up (below
  her chin). A runner leans 25°: from the height of her own head the lens sees the top of it (the test film's first
  cut, typed into `travelCam`, showed her hair). What she carries must not be between the lens and her face: a sword
  carried in front of the body is across the face from her sword-hand side, and on the shoulder it is across the head
  from that side. Film her from the other side (`side` negative) **and keep that side for every shot of the run and
  through the whip that follows** (crossing her line flips the way she runs on screen). The whole charge is then laid
  out for that side: the lanes, the lens's track, the posts it passes.
- **Ahead of the front rank**: `aim: 1, ahead: 7, gain: -1.6, dist: .7, height: .3`: on the ground, looking back at
  them, letting them close.
- **A run at the lens**: `aim: 1, ahead: 9.4, gain: -4.3, dist: .5, height: .22, tilt: 11, fov: 34`: he gains 4.3 m a
  second on a lens on the ground and ends 86% of the height.
- **One shot through a blow**: `blowOrbit(center, { at: contact, side: 'frontLeft', swing: 70, into: [4, -1], h1: 2.5,
  tight: 3, near, wide, target })` wrapped in `impactCam`. **Her face first, the blow on screen.** The reference
  (shot 19) has her face to the lens through the leap and the landing, her profile at the top of the raise, and on
  the strike the lens goes 65-75° round her in 5 frames and up over her head, to look down 35-40° at the blade on the
  shield; it is behind her only after that. So: `side` is where the lens STARTS, measured from the line to the one she
  strikes (`'frontLeft'`: three-quarter front, on the side away from a right-hander's weapon), whichever way the fight
  faces in the world; the orbit ends `square` degrees round (90: a pure profile; 76 for a two-handed raise); it whips
  out in 4 frames to a wide at ground level for the top of the raise; `swing` degrees more go round her WITH the
  strike, over `into` (frames before and after the contact), rising to `h1` (2.2-2.6 m: 1.3 of her height and more);
  it drifts 10-14° a second through every hold. The lens is never within `clear` (1 m) of the one struck. In the plan:
  `contact: T, over: true`, and `wholeAt` for the top of the raise (section 16). `wide` of 6.8 m at a 42° lens makes
  her 40% of the height. Without `side`, `a0` and `sweep` are world degrees as before, and the lens goes wherever the
  fight happens to face (round 01: the back of her head for 62 frames).

## 15. Focus

Every close and medium shot of the reference has a soft background, and what is in front of the subject is soft too.
The look rig gives each shot that names a look and a subject its lens (`CINEMATIC_LOOK.md`); the camera's part:

- **A rack focus**: `rackFocus(cam, { from: near, to: far, at, frames: 12, fstop: 1.6 })`. The pull is over a few
  frames before the far figure does anything; the near figure stays in the frame, soft, and slides toward its edge
  as the push-in goes on. `fstop` 1.4-2.2 on a close two-shot, or the near face does not soften enough to read.
  **The lens travels to the one the focus goes to.** The reference's sharp face goes from 28% of the height to 38%
  while the soft one slides out to a sliver 10% of the width wide. A push that grows both alike ends on a large soft
  face (round 01: soft 28% of the width, sharp 16%). Give the shot a second key framed on the far figure alone:
  `framedShot({ pose, ease: false, subject: t => (t > T0 + 1 ? him : [her, him]), keys: [{ t: T0, ...shotKind('twoShot'),
  size: 1.3 }, { t: T1, ...shotKind('twoShot'), size: 1.4, facing, x: .5 }] })` (`facing` the same in both, so the lens
  does not swing), and in the plan `soft: her`.
- Focus on the face, not on the point the camera looks at, whenever the two differ (the rig does this for a subject).
- **One face shown is sharp (B-49).** If another figure's head stands between the lens and the subject's, the picture shows THAT face; the rig now focuses on it
  (`cineFocus.js`), but a shot is better framed so the subject's eyes are clear: in an over-the-shoulder single, the other head sits at the picture's edge
  (13 degrees or more off the lens-to-subject line), as clip 4's `bors2` now (`otsCam` with `a: 55`). `check-film-render.mjs` reads the edges at the focus point.
- A whip, a snap zoom and a 9-frame flash need no pull: the shutter is the blur.

## 16. The check for the shot grammar

`check-film-camera.mjs` draws **every frame of every shot** and reads the lens from the camera itself, so a wrapper
nobody declared is still measured. The film provides it with one line and a plan:

```js
import { auditCamera } from './cineCamera.js';
// what each shot is, and the figure whose box, head and weapon must be in the picture
const plan = { 'II: the order': { kind: 'lowHero', subject: captain }, 'V: the blow': { kind: 'blow', subject: kes, wholeAt: [T_TOP0, T_TOP1] } };
window.pilot.checkCamera = (o = {}) => auditCamera({ render: t => window.pilot.renderFrame(t), camera: stage.camera, shots: window.pilot.shotList(), plan, cast, fps: 30, ...o });
```

A plan entry: `kind` (a name of `SHOT_KINDS`, or `free`), `subject` (a figure, several with the measured one first, or
`false`), `weapon: true` (its weapon must be in the picture; `lowHero` asks already), `whole: true` or `wholeAt: [from,
to]` (the whole figure inside, all through or for a stretch), `whip: true` (it opens with a whip-in), `back: true` (it
is filmed from behind on purpose), `lets: [kinds]` (faults this shot is allowed; say why beside it). Since round 02:
`weaponAt: [from, to]` (the frames the shot is about the weapon: 0.95 of it inside), `soft: figure` (the one a rack
focus leaves), `whipOn: true` (the whip lands on a face), `contact: t` and `over: true` (a blow: her face before the
contact, the lens over her head after it), `size: [min, max]` and `lens: [min, max]` (a shot's own range: the only
limits a `free` shot has, so state them), and beside the plan `arrows: [...]` for `auditCamera` (section 17:
`archerShot` returns it).

| Kind | Problem | The reference's number |
| --- | --- | --- |
| `still` | the picture moves under 2% of its height a second, at the subject or 8 m behind it, whichever moves more (the median over the shot; the lens's travel, turn and zoom, not the subject's own motion) | the slowest camera, shot 8: 2.5% |
| `dead` | 8 frames in a row under 0.5% a second: a move eased to rest | none |
| `face-out` | the subject's brows-to-chin outside the visible picture for more than 2 frames | never |
| `crown` | more than 12% of the head past the picture in a shot that is not a close-up (headgear and the letterbox counted) | 25% clear above a line-up; a close-up may cut a helmet |
| `weapon-out` | under a third of the weapon's length in the picture for more than 2 frames, in a shot that shows it | hilt, guard and a third of the blade through a hold |
| `head-hidden` | under half the subject's head seen past its own body and the others, for more than 4 frames | - |
| `face-away` | the subject's face turned from the lens over the shot (the median): past 110° in any shot (the back of a head: `check-film-framing.mjs`'s limit), past 72° in a `closeUp`, a `twoShot` or a `lowHero`. A `blow` is held by its own rule below and may be filmed from behind, as the reference's raise is; any other shot says `back: true` | faces to the lens in shots 1, 7, 8, 11, 16, 17 |
| `box-out` | the whole figure (weapon, cape, crest) more than 2% past the picture for more than 2 frames, in a shot or a stretch that shows it whole | the top of shot 19's raise: 27% clear above the tip |
| `size`, `height`, `tilt` | outside the kind's range: the table of section 10 with room either side (`SHOT_KINDS[kind].limits`) | section 10 |
| `tilt` | any tilt over 25° | NOTES.md: 10-25° |
| `whip` | a whip-in whose first frames move the picture under its own height a second, or that has not settled 14 frames after the cut | smeared 11 frames, settled at 12 |
| `weapon-cut` | under 0.95 of the weapon inside the picture on any frame of `weaponAt` | shot 16: the whole sword for the 12 frames it is up, the tip 3% under the edge |
| `first-frame` | a shot of 12 frames or fewer that opens with the face more than 72° from the lens, or under 0.6 of the head seen | the four flashes: each readable on frame 1 |
| `montage` | two flashes side by side within 30% of each other's size | a wide, a close-up, a medium, a close-up |
| `whip-empty` | a whip that lands on a face (`whipOn`) with no head 60% of the picture's height on frame 1 or 2 | 8.10 s: a head 90% of the height |
| `face-away` (a blow) | with `contact`: her face on the lens's side on under 60% of the frames before it | shot 19: all of the leap and the landing, profile at the raise |
| `blow-low` | with `over`: the lens never above 1.3 of her height in the 8 frames after the contact | over her head, 35-40° down |
| `soft-larger` | on the last frame the head the focus left is wider in the picture than the sharp one, or over 15% of the width | shot 1: sharp 30% of the width, soft a sliver of 10% |
| `release` | an arrow's release outside a close-up (kind `archerDraw`), under 8 frames into it or under 3 before its cut | shot 35: 10 frames held, the cut 5 after |
| `arrow-out` | the arrow out of the picture on any frame of its slow motion | in the picture on 52 of 52 |
| `slow-rate` | a slow motion outside 1/20 to 1/11 of full speed, or under 30 frames long | 1/18 at first, 1/12 at the end, 52-53 frames |
| `target-out` | what the arrow was shot at out of the picture on the frames round its arrival | (the user's rule; the reference never shows the target) |
| `pace` | the median outside 0.8-1.4 s; holds of 2.4 s or more over a quarter of the shots; a shot over 4 s; a shot under 0.4 s that is not one of three or more flashes | median 1.2; 17%; 3.83 s; 0.47 s |
| `eye-level` | under 40% of the shots filmed from below 0.35 of the subject's height (round 01's limit, 0.5, let a lens at the waist count as low) | the low shots are at the ground, the shin or the knee: 0.05-0.3 |
| `level` | under 15% of the shots with 8° of tilt or more | 6 of 35 at least |

`--table` prints each shot's numbers; `--grammar-only` and `--no-grammar` run one half. The pace and the two counts are
for a scene cut at the reference's pace: a dialogue scene passes `pace: null` to `auditCamera`.

What it cannot see: whether a whip is smeared in the picture a viewer gets (it reads the lens, not pixels: look at the
Theater bundle's own frames), a streak or a trail, a thin thing across a face (a sword on a shoulder in a close-up passes: the head is "seen" round
it), the underside of a chin from a low lens, what stands between the lens and the subject other than figures (`check-film-crowdcam.mjs`, `check-film-scenery.mjs`), whether a pose reads
from this side (`check-film-acting.mjs`), focus, and whether the shot is worth looking at. Draw every shot and look.

The limits were tried both ways before they were set (`tests/cineShots.test.js`): the reference's own measured numbers
pass as each kind, its cut list passes, and the same shots filmed plainly (the lens at 0.9 of the height, level,
locked) fail. The test film's control, `skilltest-camera-shots.html?camera=plain` (one eye-level, level, locked shot
per staging), must fail it.

## 17. The archer's shot: the draw, the release in slow motion, where the arrow goes, the hit

The user's words (2026-11-26): "the zoomed in/out slow motion camera shot ... where it zoomed in to the archer and the
bow as the archer pulls the bow, and show the slow motion of how the arrow shoot out, and then zoom out to show where
the arrow is going. This is especially useful for shooting how Galen shoot the arrow to Haldor in episode 2 of broken
blocks." The reference is shot 35 (55.23-57.47 s; `frames30/sec_56.jpg` to `sec_58.jpg`). It has two of the four beats:
it opens at full draw and never shows the target. Measured on every frame
(`outputs/skill-tests/camera-shots/round-02/REFERENCE-02.md`):

| Beat | The reference | The option of `archerShot` (its default) |
| --- | --- | --- |
| The close-up, full speed | 15 frames: 10 held at full draw, the release on the 11th, the arrow gone on the 14th, the cut 5 frames after the release | `hold: 10`, `after: 5` |
| What is in it | the drawn arrow 44% of the width across the middle; the bow fist a third of the height at 66% across; one eye over the arrow at 26-38% across; the bow out of the top and the bottom; level with the arrow, square to it, from the bow-hand side | `arrowShare: .42` (string hand to bow hand); the lens on the chest side, 16° toward the target |
| Its move | a creep in of 15-20% a second, the picture sliding 6% of the width; **no kick and no whip on the release**: the release is the body's | `creep: .15` |
| The release | the arrow a smear over its own length on the release frame, a streak half the width long on the next, its tail on the third | the arrow at a bow's speed (1.7 m a frame) with a drawn streak as long as it went in the frame (`makeStreak`, laid by `drawAndLoose`; none in slow motion), under the shutter; `smear` for Theater |
| The cut | hard; **the wide takes the action back to the release**: the arrow is at the bow again | the clock's `back` |
| The slow motion | 52-53 frames in which the arrow moves 1/18 of its release speed at first and 1/12 at the end; never back to full speed | `slow: 53`, `rate: [1 / 18, 1 / 12]` |
| The wide | from ahead of the archer on the side the arrow goes; the archer 63% of the height growing to 72% (5-6% a second), his head 23% across; the arrow from the bow to 62-68% across, growing 3.6 times as it comes; space still open ahead of it | `size: .62`, `push: .055`, `x: -.5`, `lead: .36` |
| Focus | on the archer for two thirds of it, then on the arrow | `rack: 2 / 3` |
| The trail | sparks left in the air between the bow and the arrow: a gap of 4% of the width at first, 30% at the end, 6-9 sprites | `createArrowTrail` |
| The archer's body | nearly still: a follow-through of a tenth of a second stretched over 1.7 s | the scene's clock |

**The four beats as built** (`archerShot`: three shots; add your own establishing shot before it so the target has been
on screen: ARCHERY.md section 3):

1. **`draw`, the lens goes in while he pulls** (kind `archerDraw`). From a medium (the archer 0.95 of the height) to
   the close-up over the 18 frames of the pull, fastest as the pull begins, arriving with the anchor; then the creep
   through 10 frames at full draw; the release; 5 frames more. The bow arm is straight along the arrow and the string
   hand at the chin, its elbow folded and level (`drawAndLoose` lays the bow arm straight: `solveBow` alone folded a
   long-armed figure's 94°).
2. **`loose`, the release again, slowly** (kind `arrowSlow`). The cut takes the scene's clock back to the release
   and runs it at 1/18 rising to 1/12 for 53 frames. A real arrow at 55 m/s goes 6 m in those frames, so the lens is a
   long one a long way off (it stands 1.5 times as far from the archer as the arrow gets: 20° of view at this speed),
   nearly on the line of fire, and the bearing is solved so that the arrow is 68% across when the slow motion ends.
   Level with the arrow, so it keeps one height in the picture as it comes.
3. **... and the lens pulls out to where it is going** (the same shot). Over 18 frames the lens opens and travels to a
   wide that holds archer, arrow and target, from the target's end of the line (he is the nearer and the larger; both
   the archer and the arrow stay in the picture all through the move), while the clock comes up to 1/8; then up to
   full speed as the arrow closes.
4. **`hit`, the arrow arrives.** A cut 2 frames before it lands (on the action) to a three-quarter front of the one
   struck, from the archer's side of him, the arrow coming in from the side it has flown from in every shot (all four
   lenses are on one side of the line of fire). **Full speed and a hit-stop of 3 frames, not slow motion again**: the
   slow motion was for the release, which nobody can see at speed; an arrival is a blow, and a blow lands hard
   (section 4). The scene holds 3 frames and is NOT caught up (the film is already longer than the action);
   `impactCam` kicks the lens along the arrow.

```js
import { archerShot, archerShotTimes, archerYaw, createArrowTrail } from './cineArcherShot.js';
import { attachBowWithStrings } from './cineBow.js';

// in the story file, for the cut list (numbers only): the three shots' lengths in frames
const ARCH = archerShotTimes({ at: 0, distance: 18, speed: 55 }).shots;      // [{ id: 'draw', frames: 37 }, { id: 'loose', frames: 79 }, { id: 'hit', frames: 28 }]

// in the film: the archer side-on, the target posed where it is when it is struck, then one call
const rig = attachBowWithStrings(galen);
const seq = archerShot({ archer: galen, rig, pose: q => poseGalen(q), base: { x, z, yaw: archerYaw([x, 0, z], mark), twist: .3, headYaw: .9 },
  target: haldor, aim: haldor.props.buckle, times: archerShotTimes({ at: AT.draw, distance: 18, speed: 55 }) });
scene.add(seq.arrow, seq.streak); const trail = createArrowTrail(scene);       // hide arrow, streak and trail in the film's reset
// the scene's director: everything in the scene is posed with the scene's time, never the film's
function archer(t) { const s = seq.directAt(t); poseHaldor(s); trail.update(seq.flight, s); }   // s = seq.clock(t)
// the shots: seq.shots = [{ id, at, frames, kind, cam, smear }]; the arrival's camera takes the impact
const cams = { draw: seq.cams.draw, loose: seq.cams.loose, hit: impactCam(seq.cams.hit, [seq.impact]) };
// the check: auditCamera({ ..., plan: { ...seq.plan by shot name }, arrows: seq.arrows }); the film's impacts: [..., seq.impact]
```

**Slow motion** (`slowMo`, `timeRamp`) is the scene's clock on a ramp of rates. It is not `hitStop`: a hit-stop
freezes 2-4 frames and catches up; slow motion is never made up, so everything after it in the scene is later on the
film's clock by `warp.lost(t)`.

- **What reads the scene's clock**: every body (pose it with `warp(t)`), what flies, particles and trails that are
  functions of time, a hit-stop, and the beats of an acting face inside the slow stretch (no blink in it: it would
  last 15 times as long).
- **What stays on the film's clock**: the camera's own move (the reference's lens pushes 5-6% a FILM second through
  its slow motion), the cut list, the look, and the sound.
- **Sound**: a cue goes at `warp.film(event)`, the film time at which the scene reaches the event. The release sounds
  once, at full speed, in the close-up. Through the slow motion: one long low breath of air (the pass-by 15 times as
  long, an octave or two down), never the full-speed effect again. The arrival sounds at `seq.times.hit`.
- **A cloth or debris bake** (`cineBake.js`) is simulated over film time and does not slow: a cape keeps flapping at
  full speed. Keep baked cloth out of a slow shot.
- A ramp is geometric (halfway through a ramp from 1/16 to 1 the rate is 1/4): a linear one sits near full speed for
  most of its length.

**For episode 2** (Galen on the ledge, Haldor galloping in; `brokenFilmEp2.js`). Its shot is 7 m: 0.13 s of flight.
`archerShotTimes({ distance: 7 })` keeps 30 slow frames (the slow stretch takes at most 0.55 of the flight) and the
arrow is still in the air when the lens has pulled out. The lines it takes:

```js
const RIG = { bowG: GA.props.longbow, staticStr: BOW_STRING, drawn: DRAWN };          // episode 2's own bow and string halves
const SEQ = archerShot({ archer: GA, rig: RIG, pose: q => GA.poseFn(GA, { ...q, y: G(...ARCHER) }),
  base: { x: ARCHER[0], z: ARCHER[1], yaw: yawAim, twist: .3, headYaw: .9, headPitch: .05 },
  target: HA, aim: HA.props.buckle, at: X('ha-hit', 1.6) });                         // HA posed first where he is at the hit
scene.add(SEQ.arrow, SEQ.streak);
// canyon director: const s = SEQ.directAt(t); and Haldor, his horse and Balin from s, not t
// shot list, in place of 'Galen waits behind the slabs' and 'The arrow strikes the buckle':
...SEQ.shots.map(sh => shot(sh.at, 'canyon', sh.id, sh.id === 'hit' ? impactCam(sh.cam, [SEQ.impact]) : sh.cam, { smear: sh.smear })),
```

and three things to do by hand there: (1) every cue after the shot moves later by `SEQ.warp.lost(SEQ.times.end)`
(about 2 s: the "URK!" goes at `SEQ.times.hit`); (2) Haldor is riding: the lenses are placed for where he is when he
is struck, so pose him and his horse at the hit before the call, and expect him to ride INTO the pull-out's wide;
(3) `ARROW_SHOTS` for `check-film-archery.mjs` takes `release: SEQ.times.release`, `impact: SEQ.times.hit` and a speed
range read against the scene's clock, not the film's (that check reads film time: in slow motion it will call the
flight too long; say so beside it).

**What it does not do**: a moving archer (the lenses are solved once, at the full draw); a target that moves far in the
flight; a crossbow (no draw: use `slowMo` and `arrowFlight` with your own shots); a left-handed archer; anything
between the lens and the archer (the wide's lens is 10 m down the line of fire: scout it); a streak painted on the
release frame for a renderer with no shutter other than `smear`.

Mistakes made building it (round 02): a real arrow at 1/15 leaves a 30° frame in 40 frames (the lens must be far and
long: the fault the check now names `arrow-out`); a wide framed at a size over `1 - 2 * margin` is hung from its
figures' heads, with the ground filling the picture (ask for 0.7 or less when you want it centred); a pull-out to the
archer's end of the line loses him from the frame half-way (go to the target's end); a glow of 0.9 on the arrow burns
to a white bar under a look's bloom (0.22); `solveBow`'s bow hand at 0.68 m folds a long arm 94°; a string drawn to the
middle of the string hand, which sits by the chin, ends 6 cm inside the head (`check-film-bodies`): it is drawn to the
fingers, 9 cm ahead along the arrow, and the arrow's tail is there too.

## 18. Both sharp: a lens for two (2026-11-27)

A look's own lens (`cineLook.js`) is focused on ONE subject and opens until the background is soft, by the shot's size.
In a two-shot seen three-quarter one face is a metre nearer than the other: focused on one, the other is soft; focused
half-way, "the sword between them is sharp and both men are soft" (sword-fight round 01). A look has no setting for
two subjects, and a shot that carries a lens of its own is left alone by it, so:

```js
import { twoSharp } from './cineCamera.js';
cam: twoSharp(myTwoShot, balin, raider)          // figures (their heads), points, or t => Vector3
```

`twoSharp(cam, a, b, { soft = .7, min = 2, max = 22 })` focuses where the two are equally out of focus (1 / distance =
the mean of 1 / their depths: 2.1 m for faces at 1.5 and 3.5 m, not the half-way 2.5) and stops down until neither is
blurred by more than `soft` pixels of radius at 1080 lines, by the renderer's own lens (a 24 mm sensor height, an
aperture of focal / fstop: `cineLens.js`). That pair asks for f/6.6 (round 01 found f/3.6 soft and f/7 sharp by eye);
two faces at 4 and 5 m for f/2. The background is as soft as that f-stop leaves it: a profile two-shot, where both are
at one depth, keeps the softest background. Use it for every exchange of a fight and for any dialogue two-shot.

## 19. A sword fight seen close: the calls (2026-11-27)

| Call | What it is |
| --- | --- |
| `FIGHT_PACE`, `paceOf(shots, { pace: FIGHT_PACE })` | median 0.3-0.8 s, 8 frames the least, a quarter of the shots at most held 1.5 s or more, nothing over 2.5 s |
| `fightTier(i)` | `impactTier` with no stop on steel, a board or a dodge, and slow motion for `finisher: true` |
| `finisherSlowMo(impacts, { fps, after = 1, out = 3 })` | the scene's clock for the finisher (a `timeRamp`), or `null` |
| `fightWhip(cam, o)`, `FIGHT_WHIP` | `whipIn` at 6 frames |
| `whipSmear(cam, { from, to, pad })`, `smearOf(cam, { from, to })` | a whip's smear on the whip's own frames |
| `twoSharp(cam, a, b, { soft })` | both figures of a two-shot sharp |

The sword-fight test (`src/cinema/skillTests/swordFightMoves.js`) uses all but the whip: 17 shots with fighting in
them at a median of 0.60 s; no hit-stop anywhere (0 stops); 15 frames of slow motion on the one blade that reaches a
body, in a two-shot with both whole; the over-the-shoulder shot three times (a bind's face, the cut across the board,
the cut that decides), two-shots for the rest.

## 20. Two masses meet: one wide, then the single fights (2026-11-27)

The user, on a magic-vfx test whose two fronts met pressed together, "more like start a wrestling": "It is hard to film
how so many soldiers battle. look at the camera of the reference video outputs\references\fight-reference\frames30\
9m5{5|6|7}s.jpg, after filming two armings rush to each other, the camera immediately zoom in to show individual
soldier battle and most other soldiers will be in the background. When the camera switch to zoomed in view, you can use
the SWORD_FIGHT and BODY_ACTING skill to show the battle." (Note and screenshot:
`film/guides/tests/MAGIC_VFX/user-notes/round-02.md`.) The reference, read at 30 frames a second
(`outputs/references/fight-reference/frames30/`, FR):

| FR | The shot |
| --- | --- |
| 9:53.167-9:55.867 | **one wide** (82 frames, 2.7 s, after 5 frames among the front runners at the grass), high and far, the camera turning all the way (section 21's one exception): the two masses closing and touching along a slope, no single man readable. The only picture of the masses together |
| 9:55.900 | **the cut in, at once, to the grass**: the lens at knee height, level, 20-30 m from the nearest men; about ten figures, each in his own room on open ground; the two masses a thin soft band on the horizon behind |
| 9:56.267-9:56.767 | single men meet inside that shot; one thrown (a smear, a body in the air); the others still running in; the lens moves with them |
| 9:57.000-9:57.900 | the lens travels with the runners and closes; figures to half the frame's height; a runner wipes the lens (9:57.867-9:57.967) |
| 9:58.000-9:58.967 | behind the wipe, among the fighters: four or five at the middle distance, then **one figure alone**, sharp, the battle soft and small behind |

So a meeting of two hosts is filmed as **one wide of the masses, then the ground with a few men in their own room and
the masses only as the background, then one fight or one figure at a time**. The masses are never filmed pressed
front to front, and no lens stands where a viewer would have to read a crowd's bodies. From the cut in, every fight
the lens shows is made with the sword-fight kit and the body-acting moves (and a rider's with the horse-riding kit),
and filmed with section 19's calls; the masses behind are copies whose bodies nobody has to read.

**Few wide shots of many, and those short and moving** (the user, 2026-11-28, on magic-vfx at 0:41-0:42, high wides in
which some men walked and looked away "as if they are completely oblivious to the battle"): "we should try not to use
broad angle view which take a lot of character in the view ... because it would be very difficult to ensure every
character has good reaction, body movement and facial expression that is consistent with the story. When we use such
broad angle view ... we need to try to cover the issue as much as possible, through solutions like zooming into only
a few character and make all other character as blurred background, or we keep turning the angle of the broad view
camera to show the overivew of the whole setup quickly to cover up the issue of the oblivious character, or use other
related methods". So: every figure a viewer can read in a shot acts the story (it runs, braces, fights, reacts); the
lens prefers a few figures sharp with the rest a soft band (section 20's cut in, `twoSharp`, depth of field); a wide of
many is used only where the story needs the whole field, kept short (the reference's 2.7 s, FR 9:53.167-9:55.867) and moving all the way
(an orbit, a crane, a fast pan: `orbitCam`, `travelCam`), so no single man stays readable long enough to be seen idle.
When an attack lands among many (a blast, a bolt, a volley), section 21.

### 20b. The big view of a large group, and the switch from it to a few (2026-11-30)

The user, with a second reference: "outputs\references\villager-vs-pillager-history\frames30 ... shows how the camera
shot works to film a large group of people/army who are standing and it can be used to film large group of people who
are doing more or less the same thing in general, like rushing, running, etc. The key is to not show details on the
people and move the camera to create the sense of motion to avoid the feeling that some people are idle/oblivious to
the surroundings ... Show how you switch from large group people view to zoomed in view ... following the no more than
5 people in focus rule." This section is that pair of shots: **the big view** (section 21's one exception) and **the
switch to a few**. Its tools are `src/cinema/cineCrowdShots.js`; its test is `skilltest-crowd-shots`.
**Built 2026-11-30 by one builder; no check and no critic was run on it (the user's instruction). The user on its
Theater bundle the same night: "looks reasonable".** Its scenes at 30 frames a second, with when and how to reuse
each (S1-S12): `film/references/skill-tests/CROWD_SHOTS/NOTES.md`. Read "Known limits" at the end of the section
first.

**The references, read at 30 frames a second.** VP: `outputs/references/villager-vs-pillager-history/frames30/`
(13:55.000-14:00.800, one shot of 175 frames, then a hard cut). FR: `outputs/references/fight-reference/frames30/`.

| Reference | Frames | What the lens does | How big a man is | What follows |
| --- | --- | --- | --- | --- |
| VP 13:55.000-13:55.767 | 24 | at head height along the nearest rank, rolled 15-20 degrees, every frame smeared | a head half the frame's height and more, gone in 3-5 frames | the same shot goes on |
| VP 13:55.800-13:57.300 | 46 | out of the rank and up, the roll coming level; the far curve of the host and the castle come into the frame | a head from a third of the height to a twelfth (seen from behind) | the same shot goes on |
| VP 13:57.333-14:00.800 | 105 | an arc back and up that slows and never stops; a tree comes into the foreground at the end (parallax) | a whole figure 1/25 of the height, then 1/30 (36 px of 1080) | **a hard cut to one face** (14:00.833: a head 1.2 frames high, from below the chin) |
| FR 9:43.800-9:45.267 | 45 | at grass height ahead of a charge, backing away before its front rank | a figure 1/8-1/6 of the height, the host a band across the frame | a hard cut to one face |
| FR 9:46.933-9:48.933 | 61 | over the mass from behind, 3-4 m up, travelling with it and overtaking | the nearest heads cross the bottom edge big and smeared; the rest go to the haze | a hard cut to three leaders at the lens |
| FR 9:53.167-9:55.867 | 82 | high and far, turning and drifting all the way | a man 4-12 px; the far host in haze | **a hard cut to the grass**: about ten men each in his own room, the masses a thin band (9:55.900) |
| FR 9:55.900-9:59.167 | 63 + 36 | the grass: the lens travels with the runners and closes; a runner covers the lens for 4 frames (9:57.867) and behind him the shot is **one figure alone**, the battle small and soft | a tenth of the height to a half; then one man 60% of it | a whip of 6 frames to the next fight |

What the two references agree on:

- **A big view is 1.5-2.7 s** (45, 61 and 82 frames). VP's 5.8 s is three moves in one shot (through the rank, out,
  the arc), and a man is unreadable in all but its first second and a half.
- **The lens travels or turns from its first frame to its last.** No ease at either end: a move that starts from rest
  is a locked frame on the cut.
- **A man is 1/25 of the frame's height or less** (a head under 40 px of 1080) wherever the picture is sharp. He is
  bigger only while he is smeared by the lens's own speed, or sliding out of an edge within a few frames.
- **The layout is read from the ground and the buildings**, not from the men: a road, a wall, a gap of grass between
  two hosts.
- **What follows is a hard cut to one to five figures**, or one of the other switches below.

**The four cases, and a switch for each.**

| Case | The big view | The switch | The few |
| --- | --- | --- | --- |
| a host standing in its layout | `passAndRise`: along the nearest rank at head height (24 frames, smeared), out and up by frame 43, level by 70, then an arc that slows and does not stop (VP) | **a hard cut to one face** (VP 14:00.833) | the leader's face (`frameFor` size 2.3, from the chest, `pushIn` 8% a second); then the three who lead, from the knee: the order, each answering his own way |
| two hosts rush at each other | `turningWide`: high over the open end of the gap between them, 26 degrees across it in 82 frames; the two fronts are oblique (`advancing`'s `echelon`), so they come in from the left and the right and close like a zip, touching far off while the near ends still have open ground (FR 9:53) | **a cut on action to the grass** (FR 9:55.900), then **a runner who crosses the lens** hides the cut to one man (FR 9:57.9) | a few front runners 15 m ahead of their hosts, each in his own room, the other host a far band; then one man from ahead of him (`travelCam`, aim 1) |
| horse chases, the enemy runs | `overTheMass`: above and behind the riders, gaining on them from the first frame; they slide out under the lens and the rout grows ahead (FR 9:46.9) | **a whip that lands on a face** (`whipIn` with `from`: 2 frames on the face, 11 of whip) | the three last men, each his own fear, the riders soft and growing behind; then one rider from ahead |
| a column on the march | `flight`: high and off the road, drifting round; the road and the fort give the layout (VP's arc) | **a crane down into a few, one shot, no cut** (`craneInto`) | the three at the column's head, 9 m ahead of its first rank |

Other switches the same tools make: a push-in through the ranks into the depth of field (`craneInto` from a low lens
ahead of a rank to a face inside it, with `fewLens` opening as it goes), and a rack of focus from the mass to a face
in front of it (`rackFocus`, section 15). Neither is in the test.

**The tools** (`src/cinema/cineCrowdShots.js`; each lens is a camera `t -> { pos, look, fov, roll }` on film time).

```js
import * as CS from '../cineCrowdShots.js';
// a host standing: the pass, the way out, the arc. rank: the stretch of front rank the lens passes; out: the side it is on
const fly = CS.passAndRise({ at, rank: [[x0, z0], [x1, z1]], out: unit.facing, ground: GY, centre: [hostX, hostZ],
  wide: [[x, h, z], [x, h, z], [x, h, z]], lookUp: 7 }); // where the lens is 2.5 s in, 4 s in and at the end
const cam = t => CS.deepLens(fly(t), hostMiddle);       // the big view's lens: stopped down, soft nowhere
shot.smear = smearOf(cam, { from: fly.smear[0], to: fly.smear[1], flow: .6 });   // 56 frames: until the nearest men are small
// two hosts closing: az 0 is the lens south of the centre, 90 east; every part goes at an even rate
CS.turningWide({ at, len: 82 / 30, centre: [0, GY, z], az: [-14, 12], r: [84, 76], h: [31, 27], drift: [0, -6] });
CS.advancing(unitA, keysA, t, { y: GY, echelon: -.55 }); CS.advancing(unitB, keysB, t, { y: GY, echelon: .55 });   // oblique fronts
// over a mass that moves: back is metres behind its middle (negative: ahead of it)
CS.overTheMass(t => ({ x, z: massZ(t), dir: [0, 1] }), { at, len, back: [26, 6], up: [12, 9], side: [-20, -4], ahead: [34, 40] });
// one shot from the big view down into a few
CS.craneInto(CS.flight([{ t, pos, look, fov }, ...]), close, { from, to });
// the lens of the few: focused on a head, opened until what is `behind` metres behind it is too soft to read
const few = t => CS.fewLens(base(t), headOf(leader), { behind: 10 });
```

- **`flight(keys)`** flies a lens through keys on a smooth curve; it is already moving at the first key and still
  moving at the last. Two keys at one place would be a stop.
- **`fewLens(c, focus, { behind, share, min })`**: `behind` is how far the nearest man who must NOT be read stands
  behind the ones who are. The f-number is found so his head is blurred by 18% of its own width (a face stops being
  read at 12%). From 2 m, a host 10 m behind a face is soft at f/1.4-2; from 4.5 m with a lens of 40 degrees, a rank
  9 m behind three men needs f/0.4; while a lens comes down onto them it needs f/0.12-0.2 for a few frames (`min`).
- **`readableOf(c, { figures, copies })`** counts who a viewer can read on a frame, full figures and crowd copies: a
  head 40 px or more of 1080, blurred by under 12% of its width. A head is under 40 px beyond 18.5 m with a lens of
  40 degrees (`tooSmallBeyond(fov)`): past that distance nobody is read whatever the focus.
- **`flowOf(cam, t)`**: how fast the picture moves, in picture heights a frame. The test's big views (computed from
  the lenses, `outputs/skill-tests/camera-shots/crowds-round-01/tools/lens-study.mjs`): 0.015-0.30 in the pass and the
  way out, 0.055-0.10 in the arc, 0.074-0.080 in the turning wide, 0.067-0.077 over the riders, 0.017-0.023 high over
  the column. Under 0.005 for eight frames a shot reads as still (`CAMERA_LIMITS.dead`).

**A host doing one thing** (the lists are what `cineArmy.createModelArmy(...).draw` takes; units are
`cineArmyBattle.makeUnit`; every man keeps his key, so a crowd of several templates gives him the same one each frame):

| Call | What the host does | Its numbers |
| --- | --- | --- |
| `standing(unit, t)` | stands in its ranks: each man his own arm, board, weight and head (`copyPose`), a slow look about | nobody a statue; nobody in step |
| `advancing(unit, keys, t, { echelon })` | goes along a route at a walk or a run, its front ragged (the unit's knots), each man gaining and losing 0.35 m on his place; `echelon`: an oblique front | a run of 5.8 m/s; the route begins and ends 8 s outside the shots (a unit eases in and out of its speed) |
| `marching(path, unit, sHead, t)` | a column that follows a bent road rank by rank (`pathOf`), boards carried up | 1.5 m/s, four abreast, ranks 1.6 m apart |
| `fleeing(unit, t, { from })` | a rout: each man his own heading (the body fans out), speed and weave; a share with nothing in their hands, a share looking back | 5.6-6.4 m/s; 30% have thrown down what they held (it lies where they stood), 30% look back, each on his own beat |
| `riding(unit, keys, t)` | horse at the speed of its route, the stride's time from `cineRide.strideTime`, each horse at its own place in its stride | a gallop of 14.5 m/s on horses of 1.42 |

Staging rules the test found:

- **The few stand apart from the many.** The men of the zoomed-in view are full figures 9-15 m ahead of (or behind)
  the mass they belong to. Nearer than that, the first ranks of copies are at the size a face is read and no lens
  blurs them enough.
- **Two hosts that close are filmed along the gap, with oblique fronts.** From over one host's corner the two bodies
  read as two blocks far apart, however fast they run (the test's first try). From over the open end of the gap,
  looking along it, with each front 29 degrees off square (`echelon` 0.55), they come in from the left and the right
  and meet at the far end as the shot ends, and the men who run ahead at the near end still have 37 m between them
  for the cut to the grass.
- **Nobody of a crowd stands in the lens.** The copies within 2.6 m of it are left out of the frame (0.95 m in the
  pass along a rank, which goes 1.25 m from its faces).
- **A full figure takes the place of its copy on a cut**, never inside a shot: the two riders the lens comes close to
  are full mounts from the first frame of their act, and the copies that would stand in them are left out.
- **A film fades in over its first 12 frames.** A first shot whose opening is its point (the pass along the rank)
  starts its move 12 frames before the reference's first frame.
- **What a runner carries is kept off his face.** A sword carried up before him, or raised, stands across his face
  from a lens ahead of him on his sword side: he carries it low and back (`reach` toward behind the hip), or the lens
  is on his other side.
- **The big view needs no light of its own.** `natural` with the scene's time and sun; the lens stopped down
  (`deepLens`), so nothing is lost to it but size, haze and the lens's own motion.

**In the test** (`skilltest-crowd-shots.html`: `src/cinema/skillTests/crowdShotsFilm.js`, `crowdShotsStory.js`; bundle
`film/guides/tests/CAMERA_SHOTS/skilltest-crowd-shots-theater`; 29.23 s). The people are the series' own
(`reedfordCast.js`): the alliance's foot, archers and horse, Chu's bog-warriors; Galen, Balin and Tusker lead.

| Theater | Act | The big view | The switch | In focus after it |
| --- | --- | --- | --- | --- |
| 0.00-10.10 | A: a host standing (383 men, 36 of them mounted: five blocks of foot on a crescent before a fort, archers behind, horse on the wings) | 0.00-6.23: `passAndRise` along the eastern block's front rank (0.40-1.20), out and up, and back in an arc to the south, 24 m up and 99 m off | 6.23: a hard cut to Galen's face | 6.23-7.57: 1 (Galen: calm, then his brows come down); 7.57-10.10: 3 (Galen gives the order, Balin answers 9 frames after, Tusker 15), the host behind them soft, its weapons going up each on its own beat |
| 10.10-15.97 | B: two hosts rush at each other (2 x 336) | 10.10-12.83: `turningWide` over the southern end of the gap; the fronts 37 m apart at the far end on the first frame, 6 m on the last | 12.83: a cut to the grass, behind the alliance's two as Chu's two come on; 14.77: a soldier crosses the lens and the cut is behind him | 12.83-14.77: 2 (Balin and a soldier, from behind; Chu's two are small ahead and growing), Chu's host a far band; 14.77-15.97: 1 (Balin, from ahead: his face goes to a shout), his host soft behind |
| 15.97-22.43 | C: horse chases, the enemy runs (48 riders, 270 men) | 15.97-18.50: `overTheMass`, gaining 8 m/s on the riders | 18.50: a whip that lands on the middle runner's face | 18.50-21.10: 3 (one looks back once, one twice, one keeps his head down and looks up late), the riders 39 to 15 m behind and soft; 21.10-22.43: 1 (a rider, his sword up), the three coming into the frame as he reaches them |
| 22.43-29.23 | D: a column on the march (216 men, four abreast, out of the fort's gate) | 22.43-25.23: `flight`, 26 m up and off the road, on a lens of 34 degrees | 25.23-26.83: `craneInto`, 21 m down in 48 frames, no cut | 26.83-29.23: 3 (Tusker calls to his men, one looks to him and lifts his board, one looks back down the column), the ranks behind them soft |

**Known limits** (2026-11-30; `outputs/skill-tests/camera-shots/crowds-round-01/DELIVERY.md` has the list):

- **Nothing was checked.** No `check-film-*`, no `check-theater-draws`, no frame-rate measure, no unit test, no critic:
  the builder looked at a frame every 0.1-0.2 s of the bundle. The page's own count is there and was not run
  (`window.pilot.crowdReport()`: for each shot the most in focus and the least the picture moves).
- **Two big views have men at a readable size for about a second, smeared.** By `readableOf` on the lenses alone: in
  A's pass and way out, frames 28-48, up to 55 heads over 40 px (faces, seen from the front: VP's are seen from
  behind); over the riders in C, up to 9 (from behind and above, sliding out of the bottom edge). Both are inside the
  window the shutter smears. And at 30 frames a second (`outputs/references/skill-tests/CROWD_SHOTS/frames30/`): for about
  ten frames after A's smear ends (2.27-2.60 s) the nearest block slides out of the bottom-right corner sharp, with heads
  of 35-39 px (under the count's 40, but its faces can be made out); and on D's way down (26.13-26.40 s) the first two
  ranks of the column are soft but their faces can still be made out.
- **The crowd's horses run cineArmy's own gallop** (the copies' legs by `cineHorse.horseGait`), not cineRide's
  footfalls; only the two full mounts are the horse-riding kit's. The army-rush-battle test bakes cineRide's stride for
  its copies inside its own film file: that baker is not a module yet.
- **The copies cast no shadow** (cineCrowd's default): in the wides the hosts lie a little flat on the grass.
- **The ground is one flat plain.** The layout is read from a road and a fort; VP's is read from terraces and a river
  too.
- **B's cut to the grass reads two men, from behind**: five full figures run there, but Chu's two are small until the
  last frames. The reference has about ten in view, each in his own room.
- **B stops before the two hosts meet** (the leaders 1.2 m apart on the last frame): the meeting is section 20's and
  the sword-fight kit's.
- **The frame rate in the Theater is not known.** The headless browser that drew the builder's frames showed 74-84 ms
  a frame in the wides of A and B.

## 21. At most five in focus (one exception), and an attack shown by the camera (2026-11-30)

The user, after two builder-critic rounds on the magic-vfx and army-rush-battle tests:

> It is proven hard to create a scene with a lot of people in it and they have have natural and expected reactions,
> body movement and facial expressions to events like explosions/attacks. We must 1. limit the number of people that
> are in focus to no more than 5, and make everyone in focus have good reaction/body movement/facial expression that
> goes well with the scene/story; 2. use camera techniques like slow motion, zoom in, focus, etc to illustrate some
> core effects rather than getting a large number of people right.

**The few in focus are sharp** (the user, 2026-11-30, about 23:55, on the magic-vfx test's round-07 build):

> one issue I see is that the people are blurred when they should be in focus. For example, here [0:03, "Chu's shamans
> draw": the nearest Chu archer, soft] the Chu archer should be in focus and clear, and here [0:04, "Into the shield
> line": the nearest Qi shield man, soft] this Qi soldier holding shield should also be in focus and clear. For the no
> more than 5 people in focus rule, the people who are actually in focus should be clear. Be sure to address this issue
> in your next iterations with both magic-vfx and army-rush-battle

- **Who must be sharp:** every figure the shot is about (the five or fewer who act the moment) is sharp on every frame
  they are in. Only the others are soft.
- **The fault behind the note:** a very shallow depth of field (f/0.22) focused on the middle of the group. The nearest
  of the few, the biggest and the first the eye goes to, fell outside the sharp zone.
- **How to fix it:**
  - Set the focus distance and the aperture so the near and far edges of the few are both inside the depth of field.
  - Bring the few closer together in depth: stage them across the frame, not along the lens.
  - Where they cannot all be sharp, rack the focus to the one acting now, and keep the others out of the frame or small.
  - The blur belongs to the crowd behind the few, never to the few themselves.
- **Check it:** a builder's own count of "in focus" also checks that every figure the shot is about has a blur circle
  smaller than a fraction of its head on every frame (a "story figure soft" finding). A critic looks at the face of
  each of the few on a full-size frame: soft on any of them is a finding.

**Use all five, and never a few alone on an empty field** (the user, 2026-12-01, about 07:30, on the magic-vfx test's
round-09 build, where stopping down to keep the few sharp had emptied the field):

> the "few men on an empty field" problem is indeed obvious. For example, this archer is just shooting here by himself
> which doesn't make sense. You should maximize the people in focus rule becaues the rule currently allow up to 5
> people, and if you look at your body acting test, you did a good job there and 5 people can give a sense of a field
> full of people.

- **The model is BODY_ACTING S1** (the line-up at 0:03, `outputs/references/skill-tests/BODY_ACTING/`): five figures
  fill the frame, each with his own stance, height and idle, all sharp.
- **A close shot of a battle uses up to five acting figures in focus,** spread across the frame at different heights
  and depths, in one depth band so a shallow aperture keeps them all sharp, with the army a soft moving band behind and
  soft figures crossing the foreground.
- **An archer shoots in his rank** (ARCHERY S3), a fighter fights among other pairs (two pairs and a fifth man make
  five), and a shot about one face keeps the others around him, soft or among the five.
- **Nobody fights air** (a swing meets a blade, a board or a body, or a man the viewer sees dodging it), and **arrows
  from range come down from the sky** onto shields tipped up to take them (ARCHERY S3, S4), never flat at knee height.

**Five is a ceiling, not a target to stay under** (the user, 2026-12-01, about 18:40, on army-rush-battle at 0:39, a raider
standing alone after a shot of his block): "although there should not be more than 5 people in focus, it is preferred to
show more people in focus whenever appropriate as long as it doesn't exceed the limit". One figure alone in focus is
right only when the story isolates him, and never right after a shot that showed his group around him. Every figure in
focus wears the acting face of `FACIAL_ACTING.md`, unless the figure is designed without one (a mask, a visor, a
helm that covers the face: the user, 2026-12-01), and a man under a falling volley holds his board level or up.

The user's example is *Tricky Trials*, `outputs/references/tricky-trials/frames30/` (TT; each file is one second as a
sheet of 30 frames, its time on every frame). The two moments the user named, read frame by frame:

**TT 1:37.733-1:41.967: a charge thrown among many, followed by the lens, with one face in the blast.**

| TT | The shot |
| --- | --- |
| 1:37.733-1:37.800 | the thrower alone; the charge leaves it with a flash on its body |
| 1:37.833-1:39.067 | **the lens travels with the charge** (37 frames) at its speed and height; a zombie and a slime cross the frame big and soft and are gone in a few frames, so nobody stays readable |
| 1:39.100-1:39.200 | **the burst fills the frame white** for 4 frames (the one frame between shows a body inside the white) |
| 1:39.233-1:41.267 | **slow motion, almost still, for 61 frames**. **One man is close**, his face to the lens with eyes wide and mouth open, in the air, his sword and shield leaving his hands. The lens is low, rolled about 30 degrees, and creeping in. The three or four others behind him are small, soft and in the air too, with the blast's white rings round them |
| 1:41.300-1:41.467 | back to speed: the lens rushes in on him, smeared (6 frames) |
| 1:41.500-1:41.967 | a cut to the floor at full speed: he lands on his back and rolls, his sword and shield land beside him, and one zombie lands behind |

The user: "there were a lot of character in the scene but when explosion happens only one person is in focus as shown
in 01m39s.jpg."

**TT 1:57.633-1:59.433: a bottle thrown onto the floor among five mobs, and the blast clears the frame.**

| TT | The shot |
| --- | --- |
| 1:57.633-1:58.467 | a low lens among about five mobs (the nearest big and soft at the frame's edge), two players small on a ledge above; one throws, and the bottle tumbles down through the frame (26 frames) |
| 1:58.500-1:58.567 | it breaks on the floor between them: a magenta flash lights the floor and the mobs from below, with red specks |
| 1:58.600-1:58.967 | **every mob near it is thrown and leaves the frame** (12 frames): the nearest out of the bottom edge, the middle one back onto the floor, the right one tumbling, limbs flung |
| 1:59.000-1:59.433 | **the lens holds on the emptied floor** (14 frames): specks settling, a dropped bow falling, the throwers small on the ledge, one with his arms up |

The user: "the focus is on the explosion and most people are knocked out of the scene which showed the effect of the
explosive and also avoided showing a lot of people in the camera and make sure they have good reaction/body
movement/facial expression to the reaction."

**The rule for every shot, not only attacks: at most five figures in focus.**

**The only exception is a wide of a large group all doing the same thing, with the camera turning all the time.** The
user, 2026-11-30: "the only except is that when you show a big view of a large group of people rushing, running,
standing, etc, basically doing the same thing, and in this case your camera view need to keep rotating to give the
sense of motion to cover that some people may not be reacting well, similar to how the camera works in
outputs\references\fight-reference\frames30\09m5{3|4|5}.jpg". That reference, read at 30 frames a second (FR):

| FR | The shot |
| --- | --- |
| 9:53.000-9:53.133 | 5 frames at the grass among the front runners, smeared by their speed |
| 9:53.167-9:55.867 | **one wide, 82 frames (2.7 s), high above the field.** Two hosts of thousands, every man a few pixels, all run at each other across a green gap. **The camera turns and drifts all the way and is never still**: the near host's edge sweeps across the frame, the tree at the lower left leaves it by 9:54.4, and the far host swings round towards the lens. Haze softens the far host. No one man can be picked out, and nothing in the frame stands still |
| 9:55.900 | the cut in to the grass, a few men each in his own room (section 20) |

A wide of many is the exception only when it has all four of these:
- **one action for everyone:** the whole group rushes, runs, marches or stands in its ranks. Nobody in it has a part
  of his own to act: no one is struck, no one gives an order, and there is no face to read.
- **no single figure readable:** every man is small (a few pixels) or soft, so the eye reads the mass, not the men.
- **the camera moving on every frame:** an orbit, a turning crane, or a drift with a pan (`orbitCam`, `travelCam`).
  The picture's own motion covers any man who does not act well.
- **short:** about the reference's 2.7 s, then section 20's cut in to a few men.

A wide of many that is held still, or in which one man can be picked out, or in which an attack lands, is not the
exception: the five-figure rule applies to it.

How the exception is filmed in four situations (a host standing, two hosts rushing, horse after a rout, a column on
the march), the lenses that do it, and the ways from it to a few: section 20b and the `skilltest-crowd-shots` test.

And for every attack that lands among many people (the exception never applies while it lands):

1. **At most five figures in focus in any shot of it.** A figure is in focus when a viewer can read his face or his
   body: he is sharp, big enough and on screen long enough to be looked at. Everyone else is one of these:
   - soft behind the depth of field;
   - outside the frame, or thrown out of it;
   - too small to read;
   - crossing the frame in a few frames;
   - inside the flash.

   Count the figures in focus on every frame of the shot, not only on its first frame.
2. **Each of those five acts the attack, and each differently.**
   - **The face:** it has the feeling the moment gives him, changed in 4-8 frames with the head (`FACIAL_ACTING.md`).
     That is pain on the struck man, and shock, fear or anger on those near him.
   - **The body:** it answers on the frame the effect reaches him (`BODY_ACTING.md`). He is thrown, ducks, raises a
     board, flinches, steps back or falls. Never two alike, and never late.
   - **What he holds** leaves his hands when he is thrown.
3. **The effect is the subject, and the camera shows it.** Use one or more of these:
   - **Follow what flies.** The lens travels with what is thrown or falls (the charge, the fireball on its lob, the
     bolt's stroke) at its speed. Figures it passes go by big, soft and quick (TT 1:37.833; `travelCam`, `arrowCam`).
   - **Let the burst fill the frame.** Show a few frames of white, then the flash lighting the few figures near it.
     The effect's own light falls on them and on the ground (`MAGIC_VFX.md`).
   - **Slow motion just after the burst, with one face close** (TT 1:39.233).
     - The scene's clock is slowed (`slowMo`, `timeRamp`, section 17).
     - The lens is low, rolled 20-35 degrees (a Dutch tilt), and creeps in.
     - The face is close enough for its feeling to read, and what he held is leaving his hands.
     - The others behind him are small and soft, and all do the same thing the blast gives them reason to do (they
       are in the air).
     - It goes back to speed with a smeared push-in (`whipIn`, section 13).
   - **Let the blast clear the frame** (TT 1:58.600).
     - The few figures near it are thrown out of the shot, and the lens holds on what is left: the scar, the specks,
       the smoke.
     - The empty ground is the result.
   - **Show the landing at full speed:** one man down on the ground, and what he held landing beside him
     (TT 1:41.500).
4. **The whole field only by the exception above:** a short wide of everyone doing one thing, with the camera turning,
   before or after the attack and never while it lands.
5. **Make the few, not the many.** The figures outside the five are kept out of the lens for the shot:
   - hidden for the shot;
   - moved behind the depth of field;
   - thrown out of the frame by the blast.

   They are not posed one by one, and a crowd's copies are never what the viewer reads.

The tools are:
- `frameFor` with `also` naming only the figures in focus (section 11);
- depth of field and `twoSharp` (sections 15 and 18);
- `slowMo` and `timeRamp` (section 17);
- the Dutch tilt by degrees (section 2);
- `whipIn` and the smear (section 13);
- `travelCam` and `arrowCam` for what flies (section 14);
- the bolt and the blast of `src/cinema/cineMagicFx.js` and the fireball of `src/cinema/cineFireball.js`
  (`film/guides/MAGIC_VFX.md`).

**In the camera-shots test** (2026-11-30: one builder and no critic, because the user reviews the Theater bundle
itself): the magic-vfx test's lightning attack and its fireball attack, each staged again this way. It is **the
attack act, 42.30-52.30 s of `skilltest-camera-shots`** (`src/cinema/skillTests/cameraShotsAttack.js`, after the fight
act; `tests/cameraShotsAttack.test.js`; captions G and H). Twelve people are in it (Chu's witch and a fire-thrower,
five archers and five shield men of the alliance: the magic-vfx test's own designs), and no shot has more than five
in focus on any frame, counted in the bundle itself (`outputs/skill-tests/camera-shots/round-04/checks/focus-fix.txt`).
No shot of it is a view of a host: the exception above is not used, before the attacks or after them.

| Theater | Shot | What the lens does | In focus |
| --- | --- | --- | --- |
| 42.30-43.77 | G: the witch's staff | from her knee, in and under as she turns twice in 24 frames; the raised crystal and its burst inside the picture | 1: the witch |
| 43.77-46.17 | G: lightning among the archers | low among them, looking up over their heads; **the bolt's first stroke at a quarter speed with the lens still up** (8 frames of the channel against the sky); **down with it in 5 frames** (smeared); the second stroke a flash of 2-3 frames at full speed; the two nearest thrown, two knocked down, the fifth ducks out of the bottom of the frame; the lens rises over **the scorched ground** and holds: smoke, clods, a bow that has left a hand | at most 5: the archers (pain on the man it lands beside, fear and surprise on the others, each on his own frame); the nearest is soft at the frame's edge |
| 46.17-46.97 | H: fire thrown | from his knee on his throwing side; the release on its 20th frame, the cut 4 after | 1: the thrower |
| 46.97-47.97 | H: with the fireball | **beside the fire at its speed and height** (`arrowCam` on `cineMagicFx.fireFlight`); the shield men it comes down among grow from small and soft to big in its last 8 frames; **the burst white for 3 frames** | 0 for most of it; up to 4 for the last frames |
| 47.97-50.03 | H: one face, in slow motion | **56 frames at 1/16 to 1/10** on the one man the blast throws TOWARD the lens: low, tilted 28 degrees, looking under his head by a drop that shrinks as he nears (his head keeps its height in the picture), his face to it (shock from the first frame, fear slowly), his sword and his board leaving his hands, the fire under and behind him, the four others small and soft behind; **6 frames back to speed as the lens rushes in on his face**, smeared (`whipSmear`) | 1: the leader |
| 50.03-52.30 | H: the landing | from the ground beside where he comes down, at full speed: he lands on his front and slides, his board lands in the foreground and his sword behind him, the fire's column stands behind; he pushes up, his face (pain, then dazed) round to the lens | 1: the leader |

What the act added for any film that stages an attack this way:
- **`readable(cam, figures)`** (`cameraShotsAttack.js`): who a viewer can read on a frame: his head inside the visible
  picture, 40 pixels wide or more (of a 1080-line frame), and blurred by less than 12% of its own width by the shot's
  lens. The film counts with it (`window.pilot.checkFocus()`), and the unit test holds every frame of the act to five.
- **A lens of its own on every shot** (`fstopFor(fov, focus, off, px)` there, with `blurAt`): the f-number that
  blurs what is `off` metres behind the plane of focus by `px` pixels. A wide lens close to a face has a deep field:
  the others 3 m behind go soft only below f/0.3, which a renderer's lens can do.
- **The scene on its own clock** (`timeRamp`): the bodies, what flies and the effects are posed at `clock(t)`; the
  lens, the faces and the cuts keep film time. A face in slow motion changes slowly (`tempo: 3.5` on its beat).
- **Three opt-in options of the effects kit for a lens within a few metres of an effect** (`cineMagicFx.js`; an effect
  that asks for none is drawn exactly as before): `fx.fire({ ball })`, the fire in flight drawn at its own size (0.5:
  beside it at 3 m it is a ball with a trail, not a glare); `fx.fire({ cast })` and `fx.bolt({ cast })`, the share of
  its light it casts (45 candela 1.5 m from a face is a white-out); `fx.bolt({ flash })`, how strong its flash's glow
  is drawn (at 1, from 4 m, sixteen frames of the slow motion were a white screen and no bolt was seen). And the
  kit's own `show` below 1 for a blast filmed from 3 m: at its full size its billow reaches 2-3 m from its middle,
  and a man 1.5 m from it is inside it.
- **A man thrown forward** (`blown()` there): `cineSwordFight.knockdown` throws a man backwards, face to the blast;
  the man whose face the slow motion is on must come AT the lens, so the blast goes off behind him.

**Known limits of the act** (2026-11-30; `outputs/skill-tests/camera-shots/round-04/DELIVERY.md` has the list):
- The twelve are all there are: no host stands behind them, so "among many" is two groups of five. A view of the
  hosts before the bolt or the fire would have to be the exception's shot (everyone doing one thing, nobody readable,
  the camera turning on every frame, about 2.7 s, a cut in to a few men after it, never while the attack lands): it
  is not built.
- The men behind the leader in the slow motion are thrown by `knockdown` and wear the director's faces: they are
  soft, and they would not bear being sharp. The reference's are in the air as high as its hero; ours fly 0.4-0.7 m.
- The bolt in its slow motion is one frozen channel for 8 frames (the kit draws a stroke as one shape), in a pink
  haze of its own glow; the kit's fire is soft discs and its column a stack of balls, seen from 3-5 m.
- The leader is green for the slow motion's first second: the yellow of the fire under him over his blue. Lowering
  the kit's light on him (`cast` 0.3 to 0.18) did not change it, so it is the billow's own glow spread over him in
  the picture (probably the renderer's bloom) and not the lamp. Not solved.
- `check-film-camera` knows none of this section's rules, and reports four things in the act that are the staging:
  the slow motion's tilt of 28 degrees (its own range is 10-25; this section asks for 20-35), a `whip` on each of the
  two shots that smear a move of their own in the middle or at the end of the shot (it takes a shot with a smear for a
  whip-in at its cut), and the lens's shake on the bolt as `jitter` (the bolt is not in `pilot.impacts()`, which the
  grip and sword checks read as sword blows). Its fifth finding was a fault and is fixed: the slow motion's face out
  of the top of the picture for 11 frames.
- The other acts of the test are older than the rule and were not changed: by a count that does not know softness,
  four of their shots (the line and the company at 2.6-7.7 s, the front rank and the run at the lens at 13.9-16.2 s)
  have six to eight heads big enough to read (`outputs/skill-tests/camera-shots/round-04/checks/focus-all.txt`).
