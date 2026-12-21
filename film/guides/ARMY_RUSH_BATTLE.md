# Army rush battle (`ARMY_RUSH_BATTLE`)

Two armies rushing at each other: the hosts shown and given their orders, the riders' charge and their meeting, the
foot charge in several views, the lines meeting, the mass breaking into single fights, the archers, the dead staying
on the ground. The tools are `src/cinema/cineArmyBattle.js` (the battle as data, played forward once; its lenses; its
check); the test is `skilltest-army-rush-battle.html` (Qi and the Mountain Raiders on the snow at Yan). The reference is
`outputs/references/fight-reference` 9:30-11:00, read at 30 fps in
`outputs/skill-tests/army-rush-battle/round-02/REFERENCE.md` (its 90 seconds as a timeline, each act paired with the
reference shots it is held against).

**Read "Known limits" first** (round 05's, then round 04's, round 03's and round 01's). The skill was rebuilt on 2026-11-27 (round
01-02), its test made to illustrate a tactical pattern on 2026-11-28 (round 03, the Hammer and Anvil), and on the same day
the user found the closed skills "not implemented properly" in it (round 04: critic 1's review, then this builder round;
a second critic and a last builder round follow). The user's review decides.

One blow between two men, a rider, an archer, a face, a light: the reviewed skills do those, and this guide uses them
as they stand:

| For | Read | Its tools |
| --- | --- | --- |
| a blow, a parry, a dodge, a man put down where he stands, a man thrown by a heavy blow on his board | `SWORD_FIGHT.md` | `cineSwordFight.js`: `swordKit`, `kit.cut`, `standCut`, `PARRIES`, `goDown`, `throwDown`, `whatBlowDoes`, `auditBlows({ swords: true })` |
| a pose, an order with the weapon up, an idle, a run, a fall | `BODY_ACTING.md` | `cineActing.js`: `act`, `reach`, `idle`, `dodge`, `collapse` |
| the lens: sizes, whips, slow motion | `CAMERA_SHOTS.md` | `cineShots.js`: `whipIn`, `whipSmear`, `frameFor`, `pushIn` |
| an archer and his arrows close | `ARCHERY.md` | `cineArchery.js` |
| a horse, a rider, a rider unseated | `HORSE_RIDING.md` | `cineRide.js`: `createRideHorse`, `ridePath`, `createMount`, `unseat`, `gaitSpeed`, `strideTime` |
| soldiers as copies of a polished figure | `film/README.md`, "Skills you cannot use in a movie", "Removed" (the character guide was removed on 2026-11-27; its rules stay there and in general guidelines 2 and 6) | `cineArmy.createModelArmy`, `cineCrowd.modelCrowd` |
| faces, paint, light | `FACIAL_ACTING.md`, `CHARACTER_SURFACE.md`, `CINEMATIC_LOOK.md` | `cineFaceAct.js`, `cineFigureSurface.js`, `cineLook.js` (`natural`) |
| the frame rate | `THEATER_MODE.md` | `cineCompact.compactCast`, `check-theater-draws` |

## The user's rule (2026-11-27): use the skills, invent as little as you can

The user's words, after another test's fronts met "more like start a wrestling": "after filming two armings rush to each
other, the camera immediately zoom in to show individual soldier battle and most other soldiers will be in the
background. When the camera switch to zoomed in view, you can use the SWORD_FIGHT and BODY_ACTING skill to show the battle.
same for the cavalry, you should use the skills in HORSE_RIDING. You need to use those skills as much as possible instead
of inventing new things", and for this skill: "You should invtent as little things as possible and use skill as much as you
can".

- **The meeting is filmed as the reference films it** (fight-reference 9:55.00-9:58.97). First, one wide of the two hosts
  closing and touching (the aerial). Then at once the ground: the lens at knee height 20-30 m from about ten men, each in
  his own room on open snow, the masses a thin soft band behind. Single men meet in that shot and one is thrown; the
  lens travels with the runners and closes, and a runner wipes it. Then the lens is among them (four or five at the middle
  distance), and then it is one fight or one figure at a time. **Never a shot of the fronts pressed together**, for the
  riders or for the foot. The test does it with two bands of five who run out wide of their lines and meet on the open
  snow. The close fights are theirs, so the lens can reach them over clear ground.
- **Every close fight is the sword kit and the body-acting moves** (`swordKit`, `kit.cut`, `standCut`, `phrase`, `keepBlade`,
  `footwork`, `goDown`, `throwDown`, `dodge`; `auditBlows({ swords: true })` clean). Each is filmed by the camera's fight
  tools (`twoSharp`, `impactCam` with `fightTier`, `whipIn`), as `skillTests/swordFightMoves.js` does.
- **Every horse, rider, pass, blow from the saddle and fall is the horse-riding kit** (`createRideHorse`, `ridePath`,
  `createMount` / `seatRider`, `passLane`, the act VI blow solve, `unseat`), as `skillTests/horseRidingMoves.js` does.
- **This skill adds only what no skill has**: the masses played forward as the background, the lenses that read their
  fronts, their check, and keeping them off the kits' fights. A builder lists each such addition and why no skill covers
  it; anything on that list that a skill already covers goes.

## The user's rule (2026-11-28): each closed skill as its own test uses it, and as well

The user's words, after watching round 03's bundle: "the skills are not implemented properly. A typical example is that in
this scene the Qi general is not even running, he is hopping without moving his legs ... Clearly the BODY_ACTING skill can
make it look much better. The cavalry rushing to each other scene is far less smooth and intense than the similar scene in
HORSE_RIDE test ... The way horses run seems too slow and shows far less momentum ... when cavalry rush to crush the
infantry, the horses are too slow and not showing enough momentum ... There are many other skills which could have been
used but not, for example, in the cavalry could shoot arrow as shown in HORSE_RIDING". The standard is each closed skill's
own test in Theater Mode: a battle's runner runs as body-acting's runners run, and its charge gallops, leans and travels
with a low lens as the horse-riding test's does. What round 04 learned from it (critic 1's review,
`outputs/skill-tests/army-rush-battle/round-04/REVIEW.md`):

- **A man who runs is `cineActing.runStyle` on his `cineGait` route**, his own phase from `groupRun` (body-acting III,
  camera-shots 6-9). Never a standing act's pose laid over a gait with its leg keys filtered out: the stance solve also
  sets `crouch`, which folds both legs alike, and round 03's general ran 11.7 m in a fixed squat bobbing along. Into and
  out of the run, only the arms blend from the stand's.
- **Every charge, pass, pursuit, wheel and strike is at the horse kit's gallop** (`cineRide.gaitSpeed('gallop', size)`:
  14.6 m/s for a horse of 1.42, band 11.9-17.7; 12.5 for 1.22, band 10.2-15.2). The study holds the median speed of the
  horses each such shot is about inside that band. A charge is ridden as act II rides one: a start that gathers (about a
  second at a canter) and then the gallop for the last 2 s or more (the plan's `charge()` and `wheel()`).
- **Where a rider is large in the frame, he is a full mount** (HORSE_RIDING section 7): the riders the lens sees largest
  in each cavalry shot are played by a pool of full mounts on their copies' own tracks from the battle's record
  (`armyRushBattleRiders.js`: `pick` scores each rider by his share of the frame over the shot; `assign` lays his track as
  a `ridePath` and hides his copy), so the turn's lean, the rider's lean and seat, the gait's footfalls and the reins are
  the kit's. Four or five a shot keep the draws inside 700 with the copies behind.
- **The horse test's lenses for the same moments**, placed from `cineRide.mountMeasure` (never metres typed for one
  size): beside a gait travelling with it (section 8), ahead of the troop backing away (act V `ahead4`), a long lens from
  behind one champion (act VI `closing6`), the other's face from ahead (`face6`), over the striker's shoulder at the blow
  (`pass6`), low at the fall (`fall6`), a still lens at a horse's knee as the troops pass through each other (act VII
  `clash7`; in a mass it stands 16-22 m off on a lens that holds three riders' heights: known limit 11), beside the horse-archer as he draws (act IV `draw3`), beside the man he shoots (`struck4`), low where he lies
  (`down4`), outside the wheel (act V `wheel4`), at the man cut down and the man bowled over (act VIII `cut5`, `bowl8`).
- **Every hoof throws snow** (`cineRide.dustEvents` for every full mount and for the copies in the shots where riders are
  large), in a spray that reads on snow (the grey of trodden snow in shadow, clods of the earth under it), drawn as one
  instanced mesh a pool (`cineActing.createDustInstanced`: a pool of single meshes is a draw call a puff).
- **A blow from the saddle stops the clock and kicks the lens** as acts VI and VIII do: `hitStop` on the joust's blow and
  on the cut (the scene drawn at the warped time, the lens's moves and the sound on the film's), `impactCam` on the lenses
  that see them.
- **The battle has a place for the rest of the horse test**: the shot from the saddle (act IV) as the enemy horse breaks
  (the plan's horse-archers ride its flank; `armyRushBattleChase.js`; the archer rides one even arc from 1.6 s before his
  release to 1.0 s after, through his track at its ends and middle, and his lenses follow the path he is ridden on: along the
  engine's weave the kit leans him into every turn and his bow arm swings off its line after the release; a straight chord
  left the track by 2.8 m), the champions' joust before the troops meet (act VI),
  a cut ducked beside the neck as the troops pass (act VII's duck: a passing pair of the battle's own, found in the lens's
  frame), the wheel at the gallop round the end of the line (act V), the strike on the backs as act VIII (a cut from the
  saddle solved onto the man who turned, a man bowled over by a horse's shoulder), and a rider pulled up to a rear among
  the broken raiders (act II's stop and rear: a full mount on a route of its own from his copy's track, `assign({ keys,
  skids, rears })`).
- **Men on foot see a charge coming** (the engine's opt-in `react`: the rear rows in a rider's lane turn and brace) and **the
  riders' copies cut from the saddle** (`swing`): the band behind the full mounts acts too.
- **A volley is loosed on an order** (ARCHERY's `rankOrder`): a captain's sword up and down on the volley's own time; the
  battle's archers loose 0.2-0.5 s after it (`volleys`' `ripple`).
- **The foot runs into the meeting** at 5-6 m/s for its last 15-20 m (the bands, the anvil's front), not a walk.
- **A close fight is cut as the sword test cuts one**: the exchange in a two-shot, the blow that decides it in a shot of its
  own from 10 frames before, past the striker's shoulder at the struck man's face (2.5-3.2 m behind him and 2.2-2.5 m aside, on whichever side no
  man of the battle comes within 2.6 m over the shot, else the clearest: check-film-crowdcam keeps 2.2 m from every body. Head
  and face must stand at least 10 degrees apart from the lens: at 1.5 m aside they stood 7 apart and his head covered the
  face; nearer than about 3 m behind, his wind-up put his head over half the frame), `impactCam` on it, and the kit's `fightWhip` (6 frames) between fights.
  The finisher's slow motion is not in yet (known limit 3).

## A battle's plan from a tactical pattern, filmed in a chosen order (round 03)

The user, 2026-11-28: "make this battle to illustrate the The Hammer and Anvil offensive pattern ... Look at the trajectory
... carefully ... Use good camera shot to show the calvary fight first, and then the infantry and archer going forward to
battle enemy, and finally cavalry gets to attach enemy infantry from the back."
`outputs/broken-blocks/combined_arms_tactical_simulator.html` holds eight patterns (`STRATEGIES`): units with keyframed tracks
in normalised coordinates (x across, y down the screen, the attacker at the bottom, t from 0 to 1, a smoothstep between
keys), the volleys (`arrows`: from, to, startT, endT) and the phases.

1. **Copy the pattern's data into the plan** (the test's `SIM` in `armyRushBattlePlan.js`) and lay it on the field with one
   map (`MAP`: the screen's up is the way the attacker goes, the screen's right is his right; the width and height in
   metres at the screen's 16:9, chosen so the armies fill the reference's frames) and one clock (`T(t)` = start + span x t).
   One unit of the battle stands for each unit of the pattern, a block of men (`makeUnit`); its anchor is its front.
2. **Every route is the pattern's keys** (`P(t, unit)`), with keys added only where a body must change pace; a front's
   last metres are set so the two lines meet instead of stopping as two squares 10 m apart; archers stand to loose and
   walk between their volleys. **The cavalry keeps the pattern's places and their order, not its pace** (round 04): a
   simulator's smoothstep moves cavalry at 2-5 m/s, and a battle's cavalry gallops. So the troop walks while the foot
   marches, gathers for a second and gallops the last 2 s into the meeting (`charge()`, 7-8 m beyond the pattern's square
   so the walk before it is a walk and not a crawl), rides through at the gallop, re-forms where the pattern re-forms it,
   and gallops again round the end of the line into the backs (`wheel()`). (Round 03 held the charge to the pattern's
   times and so to a canter, and the user saw it: "too slow ... far less momentum".) The timing of an event may move a
   little where the film's order needs it. In the test the champions pass at 17.4 s, the troops meet at 20.3 and the
   anvil locks at 20.9, so the cavalry fight can be shown first.
3. **Check the plan against the pattern before anything is filmed**. The study (`study.mjs`) holds every unit's middle (its
   living men) within `TRACK_LIMIT` (9 m) of its track: at its keys at their t, and along the track's shape between. A
   cavalry unit is held by its places instead: each key place passed within 9 m, the places in order, and its middle within
   `CAV_PATH_LIMIT` (20 m) of the track's path (a troop at the gallop runs on past a corner of the pattern's polyline: the
   battle's horses turn at 5 m/s2 at most, a radius of about 39 m at 14 m/s; the test's left troop runs 19 m wide of the
   corner at the meeting). And the median speed of the horses each cavalry shot is about inside the gallop band. It also
   holds each of the pattern's moments inside the shot that shows it: the cavalry's first blows, the champions' pass,
   the volley, the bands meeting, the hammer's strike, the hammer behind the line. Draw the battle from above with the
   pattern's tracks over it at the pattern's key t (`round-03/tools/plan-map.mjs`) and look at the pictures.
4. **The anvil must hold**: the pattern fails if the front breaks before the hammer arrives (the simulator's own warning).
   The test's anvil fights only with its front ranks (`reach` 3.5, no `melee` until the hammer strikes) and its arrows
   strike one man in five. Played with a melee from the lock, the raider blocks were gone before the hammer came.
5. **The film's order is chosen; the clock is one.** Where the order the user wants is not the clock's (the cavalry fight
   and the infantry's advance happen together), the film cuts between them so that is plain (the test's "at the same
   time" shots: the archers' first volley and the anvil marching, cut into the cavalry's ride). High wides read the
   pattern at its key moments: the plan at t 0, the anvil locked with the archers over it, the hammer rounding the end
   of the line, and the hammer in the rear with the anvil holding.
6. **Each element is its skill's**: the cavalry's meeting is HORSE_RIDING act VI (two champions at each other) and act VII
   (two troops through each other); the hammer on the backs of foot is act VIII (a blade from the saddle, a horse's
   shoulder). The volleys are ARCHERY's (close archers `createArcher`, the mass's arrows ending in men or the ground).
   The anvil's contact is CAMERA_SHOTS section 20 with SWORD_FIGHT's fights. A man turning to riders at his back is
   FACIAL_ACTING and BODY_ACTING.

## Known limits (round 05, 2026-11-29)

Round 05 is the last builder round of this task (critic 2's review, then the lead's frames and the user's review). What it made, and what is left:

1. **Faces at a blow** (the user's note of 2026-11-28 23:15): every struck full figure shows it from the frame of the hit through his fall
   and goes slack when he lies still; every striker shows the effort from his wind-up through the blow (`armyRushBattleFaces.js`: names that
   are keys of `claudeFace.EXPRESSIONS`, a change in 3 frames with `D0.expressions(name, keys, fade)`; `tests/armyRushBattleFaces.test.js`).
   The copies' struck men wear the engine's `pain` (`startle.hurt`). A copy's face changes in one frame (the copies draw one of a few
   painted faces).
2. **Answers to an attack are the engine's `startle`** (magic-vfx's; the film's own `shaken` is gone): a block under a volley 0.8 s
   before its arrows land, the raiders' front ranks as the anvil comes on, the raider troop as its champion falls, and the engine's own
   arrows, downs and hurt. The copies draw `expressions: ['shock', 'angry', 'grim', 'pain']` and carry their man's `key`
   (`pilot.checkLooks`, so `check-film-looks.mjs` runs on the test). Riders do not answer (startle leaves horses out); a full figure
   answers with its acted face only.
3. **No host walks in its own shot** (the user's rule of 2026-11-28 20:00): the anvil holds at its place with its boards up until 15.4 and
   then runs in; the raider blocks hold and run to meet it; the horse-archers stand and then gallop the whole way; **the hammer still walks
   up the flank** (a longer gallop re-dealt the battle's meeting and the strike went 0.7 s late), so it is kept out of every lens: "The
   archers make ready" (6.9-9.0) and "The Qi champion rides out" (14.0-15.4) took its two shots. A standing horse copy shifts its weight (the
   first tenth of its walk, each its own beat); the pool's full mounts play only riders who move (the ride kit has no idle).
4. **The study's walking check is the lens's** (critic 2): every shot, every man over 8% of the frame's height moving under 3.5 m/s on foot
   or under 11 m/s on a horse (10.2 for a raider horse of 1.22), outside the plan's `WALKS` (each with the reason the picture shows), a man
   answering the hammer (`react`) or a horse in the press of the enemy's foot excepted. It still fails in the shots after the strike (the
   rear, 41.6-42.5: the anvil's men pressing in the line at 0.8 m/s; see the delivery's table).
5. **ARCHERY's acts**: the archers advance with their bows drawn (IV, "Walking, aiming"), their front row kneels to loose (V, a copy's
   `crouch`), the captain orders the first volley as well as the archers' shot's (III), the first volley is seen in the air over the
   anvil from below (III, "Under the arc"). Not yet: "The shields take them" with arrows stuck in the boards (a copy's board takes no
   arrow), "Over the rim".
6. **"Among them" is F2's full figures in a living guard** (from 30.9); their first exchange is still in "One fight at a time" (33.6).
7. **Not done**: the strike at a man's height with a few men (it is still from 5.8 m up over the rear rank); a finisher in slow motion
   (`finisherSlowMo` makes the film 0.4 s longer from the blow on, and every later shot would have to move); a riding crowd (gap A), an
   upper body over a gait (gap B), the archer's shot (gap C), the flash montage.
8. **What the final hold's checks still name** (`round-05/builder/checks/final`): check-film-looks, two riders handed from the seated riders'
   army to the fallen riders' in view as they go down, and the close archers standing in for their copies 0.6 s before their shot (inside the
   high wide); check-film-camera, three locked lenses ("the anvil holds", "Pulled up among them", Haldor's end) besides round 03's fight pace;
   check-film-bodies, the joust raider's board and sword through his legs (16.7 and 17.6); check-film-outfits, the kit's joust horses.
   Horses, archery, grips, motion, solids and crowdcam are clean.

## Known limits (round 04, 2026-11-28)

Round 04 (the builder after critic 1) adds these; critic 2 has not read it yet.

1. **The copies of the riders are still the film's own baked strides**, improved but not the kit's: each gait baked at 48
   samples and read between them, two gaits blended by the kit's own weights (`cineRide.gaitAt`), the horse rolled into
   its turn by the kit's formula, the rider leaned by the seat's numbers and the roll. A riding crowd belongs in
   `cineRide.js` (critic 1's gap A: `rideCrowd` with the copies' dust from their own footfalls); until it is there, the
   full mounts carry every shot where a rider is large, and the copies are the band behind.
2. **An upper body over a gait is a film's own blend** (gap B): Haldor's run is `runStyle`, and only his arms blend from the
   stand's at the start and the end. `cineActing` has no call that lays a pose's arms over a gait and drops every stance key.
3. **The archer's shot and the finisher in slow motion are still not in** (gap C): the hitStops on the joust and the cut
   warp the battle's clock (`WARP`), so the way is open (read the record at the warped time, the lens and the sound on the
   film's); the slow motions themselves are not built.
4. **The cut from the saddle lands on the rider's near side**: the battle's riders meet the rear rank at an angle and most
   men they cut are on their left, so the arm goes across the neck to that side (`cutPoses` with the side's sign); the
   horse test's act VIII cuts only to the sword side. Its depth and its line are the solve's; look at its frames.
5. **The cavalry's turn round the end of the line is 25-35 degrees**, not act V's 90: the pattern's track from the
   re-forming square to the strike is nearly straight. The lean in it is up to about 20 degrees.
6. **The far ranks' riders swing as copies do** (the engine's `swing`, `copyPose`'s cut from the saddle): only the cut and the
   shove in the strike's two shots are full mounts.
7. **The archers' captain is not a man of the battle** (a full figure that stands only in the archers' shot, on the free
   ground nearest a place behind them); the archer's shot itself (`archerShot`) is not in yet.
8. **The cut and the man bowled over are filmed from above** (the cut: 4.2-5.8 m up, 6-7 m off, at -60 to 60 degrees from
   his facing where no head comes within 0.95 m of the lens's line to his head over the shot, nor a rider within 0.7 m or a
   horse within 1 m; the bowl: along his rank, 5 m up): at a man's height every spot round a man of a rear rank the hammer
   strikes is in the rank or under the riders (clearSpot found 0.75-1.25 m), so act VIII's cut5 and bowl8 (a lens at a
   man's height on clear ground) cannot be had in a mass; the viewer sees the blade come down on him over the heads of his
   rank. Along the rank, the man beside him stood on the line and hid the blade (hold b3); from the
   place the search finds, the rider's own head, leaning out to the man, stands in front of the contact on the frame of the cut (hold b4).
9. **What the checks still name** (the final hold, `round-04/builder/checks/final`, every check over the whole film): check-film-camera
   (18) on the fights (one shot of 4.8 s with whips inside, the fight rules' 1-frame hit-stop on steel against the battle window's 2-3), on the
   film's share of low and tilted shots, on Haldor's held end and on heads hidden or out of frame for 3-14 frames in the pass, the shot from the
   horse and the wheel; check-film-bodies on the joust raider's board and sword through his shins as he goes back over the croup (one frame,
   act VI's fall as ported); check-film-outfits on the kit's horse and on a close raider's game shield (its own layers). Horses, archery, grips,
   solids and crowdcam are clean. The motion and bodies findings on the turner and F1's winner were changed after it (hold b5).
10. **The near runners on the snow are still copies** (the bands now run in at 5.5 m/s, but no full figure runs with
   `runStyle` among them; critic 1's F10 asked for that and for the camera kit's charge lenses: round 05).
11. **Through each other is a far lens on a crossing at about 90 degrees**: the pattern's cavalries meet at right angles,
   not head-on in lanes as act VII's do, and a lens at a horse's knee among them is a wall of horses 3.5 m off. It stands
   16-22 m off and holds three riders' heights; the rider who ducks (20.9 s) is too small in it to read.
12. **Walks in the battle are declared, not gone** (the user's rule of 2026-11-28 20:00: "during battle, soldiers should rush, not walk"):
   men going for an enemy run at 5.8 m/s (`huntSpeed`), broken blocks at 5.2-5.8, horses gallop to where they then stand; every walk left is
   in the plan's `WALKS` with its reason and the study prints a man under 3.5 m/s or a horse under 11 m/s moving without one (37 of 2425
   moving man-seconds on round 04's record). The biggest declared walks are the hammer re-forming after its ride through and the locked lines
   shoving; before the battle is joined the hosts walk.
13. **Wides**: the aerials are short and crane in; "Among them" pushes in and "The field" travels; no wide is yet cut to a few men sharp with
   the masses soft (the user's rule of 2026-11-28 21:00).

## Known limits (round 03, 2026-11-28)

Round 03 (the Hammer and Anvil) adds these to round 01's list below; nobody but the builder has looked at it.

1. **No archer's shot yet** (CAMERA_SHOTS section 17, `archerShot`): the archers' close shot is three `createArcher` figures
   loosing on the battle's own releases at full speed. The sequence (the lens going in on the draw, the release again in
   slow motion, the arrow arriving) needs the battle's scene clock to run behind the film's clock from that shot on; the
   test's director, its lenses and its study all read one clock today.
2. **The hammer on the backs of foot is copies** (HORSE_RIDING act VIII on full mounts is not used): the riders' blows
   are the copies' parametric blows, the raiders go down as copies. Only the joust (act VI) is played on full mounts.
3. **The cavalry's meeting after the joust is copies passing through each other** (act VII on copies of a baked stride).
4. **No slow motion on the blow that decides** (`finisherSlowMo`): the same one-clock limit as 1.
5. **The raiders in the mass keep the kit's painted face** (a band of warpaint over a dark beard, lifted by the surface
   skill's floor); the raiders seen close (the turner, the close fights', the joust's) have acting faces.
6. **Every lens is the builder's, placed from the battle's record**: the study measures each against every man, but the
   frames are the only proof that a shot shows what it is for.

## Known limits (round 01, 2026-11-27)

1. **Nobody but the builder has looked at it, and he looked at stills** (from the page and from the Theater bundle).
2. **The soldiers in the mass swing a parametric blow** (`copyPose`: each blow one of three planes, overhead, diagonal
   or level, the arm wound up on the sword side and swept down or across through the strike, back to the guard; the
   board up when a blow comes at him): at 10 m and more it reads as a cut; a copy has no wrist, no blade turned in its
   plane, no parry and no dodge. Only the four close fights are played by the sword kit.
3. **A copy falls as one plank** (`createModelArmy`'s `dead`: the whole figure tipped back or forward about its feet);
   lying, each has his own arms and head (`copyPose`). Full figures fall with `goDown` (fold, back, side) and
   `throwDown`.
4. **Riders in the mass are copies of one baked stride per gait** (the game's horse, posed by `cineRide` once per gait
   and size, played at each rider's own phase): the gait changes from one stride to the next at a speed's band, with
   no blend; the rider's seat is the same in every copy; a blow at the pass is not drawn on a copy (the rider is
   unseated, or not). One pass is played close on full mounts (the joust, `armyRushBattleJoust.js`, the horse test's
   solve, with the arm 3 degrees ahead of square so the blade lies across the board: 0.66 along it, 2.3 cm in, on box
   riders; at the horse test's 10 degrees it met this board point first).
5. **A few men still touch in the thick of the clash**: `auditArmy` names about half a dozen moments of two men
   under 0.45 m apart for 2-3 frames, and five of two neighbours at one moment of one blow (the battle sets men apart
   each frame to 0.56 m and moves a blow a frame when two within 6 m would strike together; a few slip through).
   The lenses in the mass stand 1-1.5 m from the nearest passing man at their closest (`clearSpot`), inside the ring
   of open ground the battle keeps round a close fight (`scripted[].room`).
6. **The aerial is cut late**: the gap between the bulk of the lines falls from 47% to 17% of the frame's width over
   the shot (the reference: 25% to 12%); the foremost men are 0.2 m apart on its last frame.
7. **The archers in the mass draw with the copy's two arm angles** (`createModelArmy`'s `draw`); no arrow is on a
   string. The three the lens is close to are full `createArcher` figures loosing on the battle's own releases.
8. **Snow kicked up is the dust of `cineActing.createDust`** (white puffs); nothing is trodden or churned: the
   battle keeps where men ran (`battle.ground(t).trampled`), but flat prints drawn there read as blue tiles under the
   dawn sky and the test leaves them out.
9. **The page is slow to open**: about 110 s in a headless browser (vite's compile, the set, the battle played forward
   in 2-5 s, the riders' strides baked).

## 1. What the reference shows, in numbers

(round-02/REFERENCE.md has the 90 seconds as a timeline and every number's frame.)

| What | Reference | Where |
| --- | --- | --- |
| Pace | 41 shots in 89 s, median 1.83 s, mean 2.17 s; nothing locked off; a take over 3 s has a whip or a wipe every 0.4-1.2 s | 9:30.87-10:59.97 |
| The side the film is with | a travelling roll-call at 0.3 m (2.5 s, a man past the edge every 10-12 frames) that ends in a push-in on the leader (3.3 s); his order: the weapon up in 3 frames, held 13, mouth open | 9:30.87-9:37.43 |
| The enemy | its leader's face (45% of the frame), his order (6 frames up, 17 held); the line at grass height, 28-30 across, the lens backing at nearly their speed; the mass from 6-8 m up, 300 and more | 9:41.50-9:48.93 |
| The charge | 13 s of running in 19 s of film, seven views, none twice, none over 4.2 s; lean 25-30 degrees; a step in 10-11 frames; weapons low; the front ragged (knots of 4-6 men 2-5 m ahead) | 9:37.47-9:56.27 |
| The aerial | 30 m up, 40 degrees down; the ground between the masses a quarter of the frame's width, an eighth at the cut; cut before they touch | 9:53.17-9:55.87 |
| The meeting | side-on at 0.3 m; contact 11 frames after the cut, made by men 2-3 lengths ahead of their lines | 9:55.90-9:57.93 |
| After it | pairs and single men spread over the ground, not a wall on a wall; earth in the air | 9:57.97-10:01.97 |
| A blow in the mass | 2-5 frames; held 9-17; contacts 18 and 35 frames apart; the struck man down in 9-12 frames; nobody who falls gets up | 10:04-10:09 |
| A volley | two shots: those who shoot (1.2 s, releases 2-7 frames apart), those who are shot (0.8 s, the arrows already over them); the arrows stay in the man | 10:11.63-10:13.60 |
| What stays | bodies in the foreground of later shots; a whip of 8 frames across 12 and more bodies; the wide of the field with the marks of earlier blows | 10:04.6, 10:13.63, 10:44.23 |

## 2. The rules, by what a viewer sees

1. **One battle, one clock.** Every man's place, blow and fall in every shot comes from one battle played forward
   once (`createBattle`); a man down in one shot is down in every later one; a lens that travels with a charge
   travels with that battle's front.
2. **A plan from above first.** Write the units and their routes as data (`makeUnit`, `plans`), play it in plain node,
   and look at it from above (`study.mjs --map`) with every lens on the map, before a page is loaded.
3. **The order of the reference.** The side the film is with, standing; its order; the enemy's answer; the charge in
   several views, none twice; the aerial cut before the lines touch; the meeting at ground height with its first
   contact 11 frames after the cut; the mass breaking up; ranged shots after the meeting; the dead on the ground.
4. **The front is ragged and nobody is in step**: knots run ahead (`makeUnit` `knots`); every man has his own phase,
   cadence and speed (`auditArmy`: `in-step`, `slide`).
5. **The mass breaks into pairs** (`plans.melee`): after the meeting a free man makes for the nearest free enemy; two
   who meet stand 2 m apart and trade blows 18-35 frames apart; the last blow ends one of them.
6. **What a blow does is the sword kit's rule**: a blade or an arrow in a body puts a man down where he stands and he
   never strikes again (`fights-on`, `blade-throw`); only a heavy blow on the board, a kick or a horse's shoulder
   throws a man (1-2 body heights); a rider struck from his saddle falls and his horse runs on.
7. **No two neighbours at one moment of one blow** (`same-pose`): the battle moves a blow a frame when two men within
   6 m would strike on the same frame (never a blow that throws: its body's flight is played from the blow's frame, and
   a throw moved later flew up to 6 frames before the blow that threw it); **no two men in one place**: each frame it sets apart two men on their feet
   nearer than 0.56 m (and their feet step the ground they are moved); **a volley is a ripple**: each archer looses on
   his own frame, the ripple running out from the middle of the rank with each man at his own moment, neighbours in
   the order 2-7 frames apart (FR 10:12.30-10:12.37); an arrow goes to a man not already the mark of one in the air.
8. **The lens never stands in the crowd**: every lens in the mass is laid where no man comes within reach of it over
   the shot (`clearSpot`); the study measures every lens against every man (a lens under 0.3 m from a body is inside
   it), and `check-film-crowdcam` is run on the page.
9. **Close fights are full figures played by the sword kit**, told to the battle as scripts on the same frames; their
   copies are hidden while the lens is close (`scripted`, `hidden`).
10. **The cost of a frame**: soldiers are instanced copies (a crowd is a dozen draws whatever its size); only the
    leaders and the men of a close fight are full figures, compacted (`compactCast`). **A crowd is culled by the lens**:
    `modelCrowd` makes one instanced mesh a segment with `frustumCulled` off, so a crowd behind the lens, or with nobody
    in it (the fallen riders before anyone falls, a face no copy wears), still costs its 12-20 draws; with eight crowds of
    horses, two of riders and five of men the test's first bundle drew 600-950 a frame before a single full figure (the
    budget is 700). Note each crowd's meshes as it is made and give them each frame a bounding sphere round the men or
    horses drawn (the test's `noted` / `cullAll`: three then culls them by the lens and the shadow camera), and leave a
    mesh with no copy in it undrawn.
11. **The armies stand in a place** (the lead, beside the reference's strips: "the field is an empty flat white plane";
    in every reference frame the ground has depth: growth at several distances, raised ground, a horizon with shapes on
    it). What the battle walks on stays flat, because the battle draws every man at the ground's one height, and
    everything else is land. `keepOut(battle, { lenses })` (the test's `armyRushBattleSet.js`) measures how far each
    place is from anything the film puts there over the whole film (every man and horse, padded 9 m, and every lens
    position, padded 5 m). The relief rises from 2 m beyond that over 18 m: a long rise on one army's side, hills under
    the far mountains, swells, a hollow. Boulders under snow and stands of spruce go where the land is clear by 3.5-6 m,
    so some stand close enough to a lens to pass before it. All of that is blocks in the stage's chunks, laid after
    the lenses are known and before the world is meshed. Beyond the chunks are one merged mesh each: the far land in
    blocky steps, the mountains, the city's keep as a silhouette (unlit, its colour hazed by distance), and the far
    spruce as one instanced mesh. Trodden snow is an instanced patch over each cell the battle marks trodden
    (`battle.ground().trampled`), shown from the frame it was trodden. Falling snow is one `Points` laid round the camera
    that draws it. The stage's own mountain ranges and clouds are not used: they are about 670 meshes, and they read as a
    pale wall.

## 3. The recipe, by call

```js
import * as AB from './cineArmyBattle.js';
// units: a body of men each, its slots laid behind the anchor (the middle of its front rank), facing a way
const qi = AB.makeUnit({ id: 'qiFoot', side: 'qi', rows: 7, cols: 20, anchor: [-60, 2], facing: [1, 0], seed: 21, strength: 1.08 });
const rd = AB.makeUnit({ id: 'rdFoot', side: 'rd', rows: 8, cols: 20, anchor: [60, 2], facing: [-1, 0], seed: 31 });
const riders = AB.makeUnit({ id: 'qiRiders', side: 'qi', kind: 'horse', rows: 2, cols: 8, anchor: [-66, -36], facing: [1, 0], spacing: 3, rowGap: 4.4 });
// the battle, played once (2-4 s for 350 men over 54 s)
const battle = AB.createBattle({ units: [qi, rd, riders, ...], from: 0, to: 54, plans: {
  qiFoot: { route: [[8.4, -60, 2], [21.1, -43.5, 2], [30.7, -3, 2]],   // the anchor: walk, then the charge
            charge: [21.1, 28.1],            // the knots run ahead
            engage: [25, 99], reach: 6,      // when its men may meet the enemy, and from how far
            press: [31, 36, .7],             // the ranks behind close up
            melee: 31.6 },                   // after it a free man makes for the nearest free enemy
  rdFoot: { ..., strength: t => (t < 40 ? 1 : .8), rout: { at: 47.5, to: [95, 30], speed: 5.4 } },
  qiRiders: { route: [...], pass: true, strikes: ['rdFoot'] },          // riders ride through riders; they cut at foot in passing
  qiArchers: { hold: true, volleys: [{ t: 40.1, at: 'rdFoot', hit: .42, flight: .75, ripple: [.2, .5] }] },
}, scripted: [{ a: 'qiFoot:49', b: 'rdFoot:50', from: 33.5, room: 6.5, blows: [{ t: 35.9, by: 'b', on: 'board' }, { t: 36.7, by: 'a', on: 'body' }] }],
   passes: [{ a: 'qiRiders:13', b: 'rdRiders:8', t: 15.033, falls: 'b', kind: 'back' }],   // a riders' pass the film shows close
   hidden: [{ id: 'qiFoot:49', from: 35.3, to: 36.8 }] });                                   // the copies a full figure stands in for
```

| Call | What it gives |
| --- | --- |
| `scripted[].room` | a ring of open ground (m) the others give a close fight, opened over 0.8 s, for the lens to stand in |
| `passes` | a pass between two riders on its frame: the one strikes, the other comes off back or side; nobody else passes them first |
| `battle.list(unit, t)` | every man's state in `createModelArmy`'s names (`x, z, yaw, phase, stride, attack, guard, dead, fallDir, lift`); hidden men left out |
| `AB.copyPose(state, { i, t })` | that state as a copy draws it: the blow's arc, the board up, the sway of a man in a fight, the idle of a man in a rank, the weapon dropped beside the dead |
| `battle.horseOf(id, t)` | a rider's horse: where it goes, and after he is unseated, running on |
| `battle.state(id, t)`, `battle.where(id, t)` | one man |
| `battle.pairs`, `.blows`, `.downs`, `.arrows`, `.events` | what happened: for the sound, the dust, the lens and the check |
| `battle.ground(t)` | bodies, dropped weapons, arrows standing in the ground, trodden snow (cells and when each was trodden) |
| `AB.arrowAt(arrow, t, { battle, ground })` | an arrow on its arc, or IN the man (riding his chest as he falls) or the ground |
| `AB.frontOf(battle, unit, t)`, `AB.gapBetween(battle, a, b, t, { bulk })`, `AB.firstContact(battle, a, b)` | a front's middle, width, lead man and speed; the gap between two fronts (bulk: the tongues left out); the first blow between two units |
| `AB.travelCam`, `AB.atTheLens`, `AB.alongFront`, `AB.aboveFront`, `AB.aerialCam`, `AB.meetingCam` | lenses that travel with a front (each with the reference's numbers as defaults); `alongFront`'s side is from the front's own end |
| `AB.clearSpot(battle, { look, from, to, dists, prefer, spread })` | where a lens in the mass can stand with nobody coming near it over the shot |
| `AB.auditArmy(battle, { clashes, step })` | the check (section 5) |

**Copies.** `createModelArmy(scene, { n, figure: () => template, weapon, faceSets })` for each foot unit; each frame
`army.draw(battle.list(unit, t).map((s, i) => ({ ...AB.copyPose(s, { i, t }), y: GROUND, face })))`. Riders: bake one
stride of each gait from the game's horse and a seated rider (`createRideHorse` at each army's own size: the test's
Qi 1.42, the most every northern soldier can vault onto at war, the raiders' mountain horses 1.22; `ridePath`, `createMount.ride`; every
segment's matrix relative to the horse's root, 24 samples a stride) and draw copies with `modelCrowd(..., { segments
})`'s `world` option at each rider's phase (`battle.state(id, t).phase` is the ground a horse has covered).
(`armyRushBattleFilm.js` `bakeStride` and `drawRiders`.)

**Close fights.** Write each as a script for the battle (`armyRushBattleFights.js` `FIGHTS`, `scriptedOf`, `hiddenOf`),
play the battle, then stand each pair with the sword kit at the place the battle has them on the first contact
(`standCut` for every contact, `goDown` for a blade in a body, `throwDown` for a heavy blow on a board) and lens it with
`clearSpot` round its middle. `auditBlows({ swords: true })` and `measureCut` on them.

**Men who see a charge, riders who cut, men beside an attack** (opt-in, built by magic-vfx rounds 04-05; a battle that asks for
none of them gives every man the state it always had: `tests/cineArmyBattle.test.js`):
- `plan.react = { to: [horse units], see: 2, lane: 1.3, side: 3.2, brace: [rows], fleeShare: 0, step: 1.4, flee: { at: 1, speed: 5,
  run: 2 } }` on a foot unit: a man who sees an enemy horse coming at him (`see` s out, inside `lane` m of its line) puts his board
  up and turns his body to it (the rows in `brace`), a man up to `side` m off the lane steps off it, the rows behind turn and run
  AWAY from it at `flee.speed` with their boards down; nobody answers his own side's horses. HORSE_RIDING act VIII's numbers: the
  boards up about 2 s before the riders pass; a braced man within 30 degrees of the horse's bearing 1 s before it reaches him. State:
  `react: { kind, k, lean, running }`.
- `plan.swing: true` (with `strikeEvery`, 0.7 s by default, and `accel`, 5 m/s a second for horses) on a horse unit: a rider's copy
  cuts from the saddle at each strike: wound up over his shoulder (`SADDLE_CUT.wind`, the arm at 2.85), struck in 3 frames, on
  through behind, out to the side the struck man is on (`saddleCut(f, side)`; state `cut`, in frames from the contact, and
  `cutSide`; `copyPose` draws it).
- `createBattle({ startle: { events: [{ t, at: [x, z], r: 6, kind, side }], boards: man => true, downs: true, downReach: 3,
  arrows: true, seed: 1 } })`, or `battle.startle(o)` after the battle is made (it changes poses and faces, never where anyone goes):
  every man within reach of an attack (the film's events; a man of his own side going down within 3 m; a volley's arrow in the
  ground within 1.6 m or in a man within 2.5 m) who stands, lives, is not in a fight and is not answering a charge answers it 1-6
  frames after it (2 more for a man going down: he has to see it), over 4-8 frames, holds 0.8-1.6 s and settles over 0.45 s: a face of
  `STARTLE_FACES` (fear, shock, angry, grim) and a body of `STARTLE_BODIES` (his board up, only for a man `boards` says carries one;
  a duck aside; a flinch away with the arm up; a step back; his head turned to it), chosen by his seed and never the face nor the
  body of his nearest neighbour within 1.8 m who answered, nor both of anyone within 2.6 m (the user, 2026-11-28: "different soldier
  show related but not exactly the same facial expression ... some dodge, so lift up shield"). State: `startle: { face, body, k, dir,
  kind }`, `expr`, `guard`, `lean`, `roll`, `crouch`, `headYaw`, `headPitch` and a step's `x, z, phase, stride`. A copy wears the face
  only when its army is made with `faceSets` and `expressions: ['shock', 'angry', 'grim']` (`createModelArmy`: without face sets
  every copy wears one calm face whatever it does); `crouch` and `headYaw` are a copy's opt-in fields. Full figures take the same
  picking (`AB.startleAnswers(near, event, i, seed)`) and pose (`AB.startlePose(record, yaw)`): `magicVfxFilm.js` `startleQ`.
- `startle.hurt` (on with `startle` unless `false`): a man struck wears `pain` from the frame of the hit until he lies still, then
  `dead`; a man who cuts or swings, on foot or from the saddle, wears `fierce` from his wind-up through the blow (the user, 2026-11-28:
  "this raider got shot by an arrow and still his facial expression is very calm"). A copy shows `pain` when its army is given
  `expressions: [..., 'pain']` (else the nearest face it has, dread).
- Limits: a copy's face changes in one frame (it draws one of a few painted faces, never a blend); a copy's step back is 0.38 m
  with one step of the legs; a full figure answers with its face, its head and its lean (the overlay moves no arm and no hip, so no
  board goes up on a full figure); an event's reach is a circle, not what a man can see.
- `plan.huntSpeed` (m/s, 3.6 by default): how fast a free man of the unit makes for the nearest free enemy after `melee`; 5.6-5.8 is
  a run (the user, 2026-11-28, magic-vfx at 0:29: "during battle, soldiers should rush, not walk"). `plan.catchUp` (m/s, 1.2 by
  default): how fast a man left behind his place on the unit's route may go to it; 5.6-5.8 makes him run to it and settle, not walk
  for seconds after a run.
- **A copy keeps its look** (the user, 2026-11-28, magic-vfx at 0:45: "this person suddenly changed outfit"): give each copy a `key`
  (the man's id) and its template is chosen by it (`cineFigureSurface.templateOf`, a horse's coat by `cineArmy.coatOf`), not by its
  place in the list, which changes whenever a man before it dies or is culled. `node film/scripts/check-film-looks.mjs <page>`
  finds a copy whose look changes in view and a hand-over between a full figure and a copy inside a shot.

## 4. The test's acts as recipes

`src/cinema/skillTests/armyRushBattlePlan.js` (the plan), `armyRushBattleStory.js` (the shot list, each shot with its
reference time), `armyRushBattleMoves.js` (the lenses), `armyRushBattleFights.js` (the close fights),
`armyRushBattleFilm.js` (the set, the cast, the copies, the riders, the arrows, the ground, the sound).
`film/guides/tests/ARMY_RUSH_BATTLE/study.mjs` plays it without a browser.

(Round 04's test, the Hammer and Anvil in the user's order; the closed tests' acts each shot takes are named.)

| Act | What | By | Reference |
| --- | --- | --- | --- |
| I · The plan | the high wide of both hosts; Haldor's order (sword up in 3 frames, held 13); the chief's; the anvil steps off with Haldor running before it (`runStyle`) | `highWide`, `act` beats, `faceScript`, `cineGait.route` + `cineActing.runStyle` | the simulator t 0; FR 9:30.87-9:45.27; body-acting III |
| II · The hammer meets their horse | beside the hammer at its walk; the champions gallop at each other (closing6), his board comes up (face6), the blade ridden into it with a hitStop (pass6), back over the croup (fall6); the troops' charge at the gallop from ahead (ahead4); through each other at a horse's knee with a cut ducked (clash7, duck7b); their horse breaks, the horse-archers on its flank, one draws over the gallop and shoots a raider out of his saddle (act IV) | `charge()`, `armyRushBattleJoust.js`, `armyRushBattleRiders.js`, `armyRushBattleChase.js`, `hitStop`, `impactCam`, `dustEvents` | HORSE_RIDING acts II, IV, V, VI, VII |
| III · The anvil | the anvil from above with the archers over it; the archers draw, their captain's sword comes down and they loose; the struck block; the bands run in and meet on the snow; among them; three fights, each its exchange in a two-shot and its decider over the striker's shoulder, `fightWhip` between | `volleys` (the order's time), `createArcher`, `clearSpot`, `createFights`, `twoSharp`, `fightWhip`, `fightTier` | ARCHERY III; CAMERA_SHOTS section 20; SWORD_FIGHT |
| IV · The hammer | the high wide as it rounds the line; a raider at the back turns (the man the cut will strike); the wheel at the gallop from outside the turn (wheel4); the cut from the saddle onto him with a hitStop; a man bowled over by a horse's shoulder; a rider pulled up to a rear; the hammer and anvil from above; the break; the field; Haldor | `wheel()`, `strikeBlows`, `cutPoses`/`cutAt` + act VIII's solve, `collapse`, `knockdown`, `react`, `swing`, `rearOf` | HORSE_RIDING acts V, VIII, II; the simulator t .65-1 |

## 5. The check

`AB.auditArmy(battle, { clashes: [{ a, b, from, to }], step })` (the film's `window.pilot.checkArmy()`), each kind found
on a mutant in `tests/cineArmyBattle.test.js` and not on the battle as played:

| Kind | Finds | The reference |
| --- | --- | --- |
| `risen` | a man who is down and on his feet again, or a body that moves once it has come to rest | nobody who falls gets up (10 of 10) |
| `fights-on` | a blow struck by (or at) a man after a blade or an arrow put him down | a blade in a body ends a regular soldier (the user) |
| `blade-throw` | a body carried over 0.35 m by a blade or an arrow | only a heavy blow on a board, a kick or a horse throws a man (the user) |
| `same-pose` | two neighbours (within 3 m) at one moment of one blow for over 3 frames | no two fighters in one pose in any frame read |
| `in-step` | running neighbours in step (over 35% of pairs within 0.25 rad; at random 8%) | each at his own stride |
| `gap` | 8 m and more of a declared clash front with nobody fighting, for 30 frames | a band of fights the width of the frame |
| `slide` | a man who moves on still feet, or whose step is under 0.3 m or over 2.3 m | a step in 10-11 frames at a run |
| `overlap` | two living men on their feet under 0.45 m apart for 2 frames | |
| `arrow-air` | an arrow that ends in neither a man nor the ground | the arrows stay in what they hit |
| `waiting` | two men in a fight with over 54 frames between blows | contacts 18 and 35 frames apart |

**Without a browser**: `node film/guides/tests/ARMY_RUSH_BATTLE/study.mjs [--map=<png>]`: the meetings against their
cuts, the aerial's gap, what each shot of Act V holds, every lens against every man, the close fights on box figures
(each contact's place on the blade and depth, `auditBlows`), `auditArmy`, and the map from above.

**On the page**: `pilot.checkArmy()`, `pilot.checkBlows()`, `pilot.cutReport()`, `pilot.battleReport()`; the film checks
of `film/README.md` (general guideline 5) through `film/scripts/heavy.mjs`.

## 6. Mistakes made once (rounds 01-03)

| Mistake | How it showed | Now |
| --- | --- | --- |
| Units that keep to their formation after the meeting | every fight stood on one line, 6 m wide; the reference's field is pairs spread over the ground | `melee`: a free man makes for the nearest free enemy, one hunter to a man |
| A lens laid by hand in the mass | in three of the first draft's shots the lens stood inside a soldier | `clearSpot`; the study measures every lens against every man |
| `alongFront` measured from the front's middle | a lens 8 m from the middle of a 26 m front stood inside the line | the side is from the front's own end |
| The gap of the aerial read between the foremost men | 0 m on the last frame while the masses were 10 m apart | `gapBetween(..., { bulk: .1 })` |
| A leader left where he gave his first order | his men walked 16 m past him before his second | he walks with his line (`cineGait.route`) |
| A man of a close fight struck by an arrow before his fight | a dead man fought | scripted men are kept for their fight |
| Trodden snow as 1.5 m squares | blue tiles on the snow | prints the size of two feet, a little greyer |
| A lens that asked a close fight's performance after the figures were drawn (round 03) | on the frames inside a strike the two fighters were drawn at the world's origin, 55 m off: the sword audit read 40-57 m "jumps" and the fight shots showed one man or none | `keepBlade` (cineSwordFight.js) poses its figure in the mark's own frame each time its performance is asked inside a strike; the test's fights keep what they drew and `place()` answers from it |
| Each close archer given his first arrow, not the one loosed in his shot (round 03) | the archers' shot drew three idle figures and was black | the arrow is the one whose release falls inside the shot |
| A turn filmed from behind the middle of a block (round 03) | a wall of backs; the face never seen | the man at the block's end, the lens where he will look, at his face's height |
| A lens beside a block's flank (round 03) | a man 1.6 m off the lens, a dark wedge over a third of the frame | every close-fight lens keeps 2.2 m from every man |
| The land's chunks as meshWorld draws them (round 03) | a few hundred draws for snow alone in a wide shot | `mergeLand`: the chunks of each 64 m one mesh of each kind |

## 7. Beasts that charge (the alliance-rush test, 2026-12-11)

A second test of this skill, `skilltest-alliance-rush.html` (Chu and its dragon against the alliance of Qi, Luvale and
Jin's piglins), is held to another reference: `outputs/references/pillager-invasion-rush-battle`, read frame by frame in
`film/references/skill-tests/ARMY_RUSH_BATTLE/PILLAGER_RUSH_NOTES.md`. Its story, plan and inventions are
`film/guides/tests/ARMY_RUSH_BATTLE/STORY-alliance-rush.md`, `ANNOTATED_STORY-alliance-rush.md` and
`INVENTIONS-alliance-rush.md`. It adds beasts to a rush: hoglins and horses that run with a host and hit the other one.

The beast is the game's own model on legs that step (`cineRide.createRideBeast({ kind: 'hoglin' })`, on a
`cineRide.ridePath`, as a horse is). What it does to the men it reaches is `src/cinema/cineBeastCharge.js`:

| For | Call | The rule it keeps |
| --- | --- | --- |
| the game's tusk attack, for a lens | `tuskToss({ at, wind, strike, hold, back })` gives k(t); `applyTusk(beast, k)` after `beast.pose(state)` | the head dips to wind up, is thrown up through the strike, and comes back: the game's own two head angles |
| the frame its tusks reach a man | `tuskTime(pathAt, mark, { reach, from, to })` gives `{ t, miss, ahead }` | plan the hit from the path, never from a typed second; `miss` under 0.15 m |
| a man tossed on the tusks | `beastToss(fig, { at, from, dir, speed, ground, yaw })` | it IS `cineSwordFight.knockdown`: off his feet on the contact frame, on his back, a slide, and he stays. One to two body heights, from the beast's speed (`tossNumbers`) |
| a man caught by a shoulder | `shoulderBowl(fig, { at, from, way, side, ground, yaw })` | knocked aside and down, shorter and lower than a toss |

- **A beast's hit is a heavy blow**: a hit-stop of 3 frames and a shake (`impactCam`, weight 3) on the contact frame; dust
  where the man lands; the lens stays on him on the ground (the reference holds 0.8 s on the men a mount has left).
- **Men answer a beast**: the man it runs at sees it (a head turn 0.2 s before), the men beside him dive, brace or run,
  each differently. Nobody near a thrown man is calm.
- **The beast runs on.** It does not stop at the man it hit; its path goes through him and beyond.
- A hoglin in a host is a riderless horse to the battle engine (`kind: 'horse'`, `pass: true`): it runs in a lane level
  with the front rank, leaves it behind for the last 20 m, and whoever is in its way is thrown.

Round 02 of the test (2026-12-11, after two critics) added these:

- **Room beside a beast's way is measured.** `laneGaps(pathAt, bodies, { half })` gives, for every man beside the
  path, the least room between his body and the beast's box over the pass. Everybody the beast does not hit keeps
  `LANE_ROOM` (0.25 m) for the whole pass; the man its shoulder takes touches it on the contact frame and not before.
  Round 01 set the lanes by eye, and a hoglin ran through two men and a horse through the man it bowled over.
- **A thrown man lets go.** His sword and board leave his hands on the contact frame, fall from where the hand was (in
  the world's frame, not the figure's), and lie where they land.
- **A beast over the lens is the cut** (reference shot 19). The lens comes down onto the beast's own lane, and the cut
  is the frame its body fills the picture.
- **The herd is the cast's own mount.** The crowd's horse template is built by the same builder as the heroes' mounts
  (barding, tack and coat), so a rider in the crowd and a rider in focus match.
- **A left-hander's run is the mirror of a right-hander's** (`A.mirrorPose(A.runStyle(...))`): the weapon arm trails
  and the free arm pumps. A board is carried on the arm at the side until the meeting and comes up for the first
  blow. Light men lean 40-50 degrees, heavy men 20-30.
- **The fights around the ones in focus are the fight-scenes skill's**: real exchanges baked once and played by
  instanced copies, each slot at its own frame (`cineMelee.createBackdrop`). A slot opens and shuts on a cut. No slot
  stands within 1.4 m of a scripted man's way, 2.8 m of a beast's, 3.2 m of a lens or 10 m of the dragon: a pass over
  the page measures it, and the crowd's own copies give way to a pair (`draw(s, { drop })`).
- **Nobody comes into a shot from nowhere.** A man who joins a fight enters on a cut, already running.
- **A lane is cleared against what earlier shots left on it.** A body lies where it fell for the rest of the film, and
  a fight stands on its marks while it lasts. Every scripted man's lane keeps 0.9 m from a body's line and 1.1 m from
  a fighting pair's. A pass over the page lists every two figures in view whose heads, hips, knees or feet come
  within 0.3 m (the test's `round-02/tools/clear.js`): it found a runner over a bowled man in the last shot, and a
  runner 0.45 m past the first pair as their blades met. Neither showed in a still of the shot's middle.

## 8. A dragon (the alliance-rush test, 2026-12-11)

`src/cinema/cineDragon.js` is the game's ender dragon on joints: the game's boxes and the game's sheet, hung on a neck
and a tail of five links, a jaw, two wing bones a side and four legs laid by two-bone IK.

| For | Call | The rule it keeps |
| --- | --- | --- |
| the figure | `createFilmDragon({ size })`; `fig.pose(state)`; `fig.mouthWorld()`, `fig.jawsWorld()` | the hide has a floor (`HIDE_FLOOR`): the game's sheet is 1.5% albedo, a black cut-out at a film's exposure |
| walking and running with a host | `stride(keys, { size, ground, body })` | a foot that bears weight stays on its spot (the horse skill's first rule); `body` lets the body ride a ramp while the feet take a step |
| flying | `flight(keys, { size })` | banked into its turns, pitched with its climb, the wing tips late |
| a take-off, a landing | `mixState(a, b, k)` between a stride and a flight | the feet reach the ground before the weight does |
| its breath | `createBreath(scene)`, `.show(streams, t)`; `breathPuffs` | a pure function of time: a stream from the mouth to an aimed ground point, a cloud that thins, scorched ground that stays. Half-clear cubes, never added light (a lens inside a cloud of added light sees white) |
| a thing it throws | `flung({ from, vel, at, ground, spin, slide })` | a real arc; it lies where it lands |

- **Show it four ways** (the reference does): behind its host's front rank on the ground, in the air over the gap, over
  the meeting, on the ground among men at the end.
- **Everything it does shows what it did**: the men its breath falls on go down or come out from under their boards
  singed and shaken; the ground is scorched; a beast it throws lands and lies there.
- **Boards up against what falls** (CAMERA_SHOTS section 21): each man lifts his board over his head on his own frame,
  0.4 s before the fire is on him.
- **Nobody under it.** Plan its landing from where its body, legs and tail will be: the men it lands beside stand 5 m
  from its line and 10 m from where it stops (its tail sweeps 9 m when it rears). Check with the boxes of its parts
  against everyone on the ground, not by eye.
- **Against the sun it is a silhouette.** A lens that looks toward the sun shows its outline and its eyes; its hide is
  read with the sun behind the lens or at its side.

Round 02 of the test added these:

- **In flight the legs are tucked** (`TUCK`): the feet trail behind the hips and hang little. Round 01's hung
  straight down, as if it stood in the air.
- **The breath is bright and washes nothing.** No colour of `BREATH` is over 1 and no cube is over 1.1 m; a denser
  stream comes from the material's opacity (0.55 in the test), never from brightness. Its cloud stays under a
  standing man's head.
- **The hide's floor is 13-17%** of white and the wing bones under 36%: darker is a cut-out, lighter is white sticks.
- **What it bites, it holds ahead of its jaws.** A beast in its mouth is placed a body length ahead of the jaw line and
  below it, and its legs go on running.
- **A lens under a bank does not see over it.** To show the dragon behind its host's leader, the lens stands at the
  terrace's own height.
