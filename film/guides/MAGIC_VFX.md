# Magic in a battle: glowing arrows, a staff's burst, lightning and fire (`magic-vfx`)

Magic inside a battle, as one grammar: a wind-up on the body, a release frame, a body in flight with a trail that
fits its speed, light cast on the caster, the men and the ground, an arrival, and what it leaves. The test is the
battle of Reedford (*The Age of Broken Blocks*, episode 2, section VII), the eight realms under Qi against Chu, fought as
a tactical simulator's Fire-and-Shock Penetration (section 4): Chu's shamans and witch strike first, the alliance's
archers take it behind their boards and answer on Chu's centre, the foot moves on, a cavalry wedge punches through and
the foot pours in behind it. The magic is this skill's; everything else is another skill's, done as its own test does it.

| For | Read | Its tools |
| --- | --- | --- |
| the effects, their light, their check | this guide | `src/cinema/cineMagicFx.js` |
| a battlefield at the reference's scale | section 5 | `src/cinema/reedfordField.js` |
| Chu's shamans, witch and bog-warriors; both armies' soldiers | section 6 | `src/cinema/reedfordCast.js` |
| a battle's plan from a tactical pattern; the armies played forward | section 4, `ARMY_RUSH_BATTLE.md` | `cineArmyBattle.js`: `makeUnit`, `createBattle` (routes, volleys, strikes, rout, scripted fights); `film/guides/tests/MAGIC_VFX/tracks.mjs` |
| one archer's shot in slow motion | `CAMERA_SHOTS.md` section 17 | `cineArcherShot.js`: `archerShot`, `archerShotTimes`, `createArrowTrail` |
| archers, glowing or not; a shield line that takes a volley | `ARCHERY.md` | `cineArchery.js`: `createArcher`, `rankOrder`, `shooter`, `bodyBox`, `stagger` |
| a blade in a body, a man thrown | `SWORD_FIGHT.md` | `cineSwordFight.js`: `standCut`, `goDown`, `knockdown` |
| the cavalry | `HORSE_RIDING.md` | `cineRide.js`: `createRideHorse`, `ridePath` (the heroes on their copies' tracks), `createMount`; act VIII's cut and the man bowled over |
| the light of a shot | `CINEMATIC_LOOK.md` | `cineLook.js`: `natural` with `sources` |
| crowds | `ARMY_RUSH_BATTLE.md`, `CHARACTER_SURFACE.md` (the character guide was removed on 2026-11-27; its rules are in `film/README.md`, "Removed" and general guidelines 2 and 6) | `cineArmy.createModelArmy` (with `faceSets` and `expressions`), `cineFigureSurface.createSurfacedArmy` (a copy's `key`) |
| the frame rate | `THEATER_MODE.md` | `cineCompact.compactCast`, `check-theater-draws` |
| a bolt or a fireball that lands among many, filmed so that at most five people are read (a lens that goes with the fire, the burst white, slow motion on one face) | `CAMERA_SHOTS.md` section 21 | the attack act of the camera-shots test, 42.3-52.3 s (`skillTests/cameraShotsAttack.js`); `fireFlight`, and for a lens within a few metres of an effect `fx.fire({ ball, cast, show })`, `fx.bolt({ flash, cast })` |

## Known limits (round 09, 2026-12-01: the last builder round before the page checks)

Round 09 (`round-09/DELIVERY.md`):
- **The few stay sharp, and the field stays.** The few of a shot are the men in ONE depth band, at a low stop, so the battle behind them
  stays a soft band (section 8b). Round 08 stopped down to f/1.3-7.8 for few spread along the lens, and the cull emptied 9-11 shots.
- **A man is soft, not read, from 0.2 of his head.** This is the crowd-shots skill's `fewLens` bar (0.18); round 07's 0.4 hid a soft band
  as if it were read.
- **The big views:**
  - `thin`, `pour` and `split` are at S4's oblique height (about 27 m up, 60-75 m off), along the valley's open ends;
  - `open` passes along the backs of the archers;
  - `above` is 33 m over the wedge and counted.

What is short:
1. The men right behind the few (within about 10 m) are still read and hidden; the band begins beyond them.
2. The fights' clinch and bind, no blade smear (`createSweep`), the horse's still start, arrows that stay lit.

## Round 08's limits (as it stood)

Round 08 (`round-08/DELIVERY.md`):
- **The few of every shot are sharp.** The lens is found from the few (section 8b), and the test holds each of them under 1 px of 1080.
- **The five big views are the crowd-shots skill's** (`CAMERA_SHOTS.md` 20b, `cineCrowdShots.js`), each with `deepLens` and smeared where
  it moves fast:
  - `open`: a pass and a rise;
  - `thin`, `pour` and `split`: turning wides from about 60 m;
  - `above`: over the mass of the wedge.

What is short:
1. **A sharp few behind deep staging costs the background.** A few spread 4-11 m deep needs f/1.3-6. The battle behind them is then sharp
   enough to read, so the count hides it, and those shots stand in open ground (`grass`, `runners`, `galen`, `files`). Stage the few
   at one depth to keep the battle a soft band.
2. **The big views are still at dusk on a field of red blocks**: brighter and flatter than before, not the crowd test's daylight.
3. The clinch in `duel2` and the held bind in `grass`; no blade smear (`createSweep`).

## Round 07's limits (as it stood)

Round 07 (`round-07/DELIVERY.md`): the count now reads what both critics read (section 8b: a head of 18 px, soft by under 0.4 of its
width, with the blur the frame is drawn with), and every shot hides for the whole shot the copies it would read; the wides were restaged
(`thin` is the archers loosing, from 43 m; `pour` from 42 m; `above` a crane over the point; `sky` side-on to the volley, its crowd hidden for the shot). What is
short, above round 06's list:

1. **The archer's slow motion keeps a white puff by his face** for about 1.5 s: the release streak, three frames of the scene's clock, at
   1/18 speed (Opus M3). Not fixed.
2. **The wides are still dim at dusk** (Opus M5): exposed as round 06 had them.
3. **A shot with few men in it is emptier**: the copies a shot would read are not drawn in it, so the near ground round a fight or a rider is
   empty and the battle is a soft band beyond (the reference's "each in his own room"); `through` is one rider on an open field.

Round 06's list, as it stood:

Round 06 (`round-06/DELIVERY.md` has the per-shot table and the ranked "Still short"): at most five in focus on every frame of every shot
(section 8b); the bolt and the fire are the camera-shots test's attack act on this field; the wides are 2.7 s and turning; the faces on film
time. What is short:

1. **The slow motion's leader is green for its first ~0.7 s**: the fire's yellow, 1.5 m behind his legs, bleeds over his blue in the lens's
   gather blur at f/0.15. The shot's bloom held down (`bloom: { strength: .05 }`) took it off his arms and chest; a lens less open took it
   off his legs too but made the four men behind him readable, which the act's recipe has small and soft.
2. **"Among many" is a soft band**: a shot's clearing is about twice its focus distance at 40 degrees (6-33 m here), so the few stand in
   open ground and the battle is a blur beyond them; the whole field is seen only in the five wides. A lens far from its few (a rider down a
   lane, a fight filmed from 4-5 m) clears more: the axe's and the board fight's clear 21-33 m.
3. **The count measures heads** (round 07: 18 pixels wide, blurred under 40% of that, 20% from round 09; round 06's 40 px and 12% passed crowds the critics read):
   a man crossing in a few frames, a body lying, a figure seen only to the waist are counted like any other; the burst's white frames are
   left out.
4. Round 05's limits 2-9 below stand, except the fire's column (now one column: the kit's `stem: 22`), the faces' clock (fixed) and the
   charge's full close shots (now cleared).

## Known limits (round 05, the last builder round, 2026-11-28 18:40-, after critic 2's review of round 04 and the user's notes of 19:00 and 19:15; no critic reads it: the user's review decides)

**Round 05 keeps round 04's battle and answers three notes of the user's first** (`round-05/DELIVERY.md` has the ranked "Still
short"): a copy keeps its look while it is in view (0:45, "this person suddenly changed outfit": a copy's template by its
id, never by its place in the list; `check-film-looks.mjs`), and every attack is answered by the men beside it, each his
own way (0:11, "the other soldier's facial expression are too calm": `cineArmyBattle`'s `startle`, the copies' faces from
EXPRESSIONS), and once the battle is joined nobody walks (0:29, "soldiers should rush, not walk ... horse need to run
fast": the foot stands and runs at 5.8 m/s, the rout runs, the wedge stands gathered and pushes off to the gallop). Then critic 2's list: the charge's close shots culled once a shot and "The shock" as HORSE_RIDING VIII's
`line5`, the push-off as II's start and "At the gallop" as its "At the lens", the two fights' boards held apart and their
blows filmed side-on, the crane to the knee while the foot runs, the axes' chops stopped in the body. What is short:

1. **The charge's close shots are full of the battle behind** (critic 2's R1): nobody stands within 6 m of their lenses
   now, but "The shock" still draws about 100 bodies (Chu's front and the other troops beyond the braced men), "From the
   saddle" 81-87 and "Bowled over" about 40, where HORSE_RIDING VIII's open field has 6-11.
2. **The crowd's horses are the old horse** (the army builder's skill gap): a copy's legs swing from the hip, no fold at
   the knee and the hock. Only the three hero horses are the riding kit's, each a full figure only in the shots that need
   him close (`HEROES`).
3. **A startled copy changes face in one frame, and four faces answer** (a copy draws one of six painted faces: the battle cry,
   the set jaw, dread, the dead, shock and pain; the film asks for shock and pain, anger is drawn as the battle cry and grim resolve as
   the set jaw, two more draws a template; a blend needs a copy's brows, lids and mouth as their own instanced pieces), and **a full figure answers with its face, its head and its lean only** (the
   overlay on its pose moves no arm and no hip: no board goes up, nobody crouches); its face eases over the director's
   0.35 s. The reach of an attack is a circle, not what a man can see.
4. **A copy that falls tips over as a plank** (skill gap 3): BODY_ACTING's falls have no copy form yet.
   **Some steps in the battle still read as a walk**: men closing on their fight marks (the engine's pairs, 3.2 m/s), a man
   stepping off a horse's lane (`react`, 1.2 m/s), a front catching up with its place after a run: footwork, not travel, but
   a speed table counts them as walking.
5. **The fire is soft discs, not a fluid**, its column a stack of balls; **the bolt has no reference** (its shape is the
   kit's own); **the trailer's yellow needs a little negative blue going in** to come out of exposure, ACES and sRGB.
6. **The check reads data and a few pixels**, not a glow that reads as plastic, an effect hidden behind a man, or a face
   too small to read: look at every frame of every effect and of every answer to it.
7. **The draw budget** (section 7): the shots with full figures among crowds are the dear ones; every extra face a crowd
   shows in a picture is one more draw for each of its templates.
8. **Three slow motions hold the battle back** (the archer's shot; the blow that decides each of the two fights cut
   close): the battle has its own clock (`magicVfxStory.battle`, `SLOW`); a lens reads film time and its subjects the
   battle's.
9. **The breach's other three fights** (the grass's two pairs, the axe) are round 03's: one long shot each, one shape.
   Not built: a rider shooting from the saddle, a rider brought down by a glowing arrow, the fire's column as a fluid,
   "Under the arc"'s dozen arrows.

## Known limits (round 04, superseded by round 05's above; kept as the record)

(Round 04: built 2026-11-28 09:18-, after critic 1's review of round 03 and the user's note of 08:27; critic 2 read it in round 05)

**Round 04 is the same battle, with the skills used as their own tests use them** (the user: "there are many place where
skill could have been used and the skill's test looked much better. For example, cavalry already rush to enemy infantry
and the infantry soldiers are not even moving"). The wedge is ridden at the riding kit's gallop; Chu's men see it coming
and brace, step off its lanes or run (`cineArmyBattle`'s `react`); every crowd copy is posed by `copyPose`; the shock, the
cut from the saddle and the man bowled over are act VIII's on the battle's own strikes; two of the breach's fights are cut
as SWORD_FIGHT's (a duck, a kick, the blow that decides in slow motion). What is short (`round-04/DELIVERY.md`, "Still
short", has the ranked list):

1. **The crowd's horses are the old horse** (the critic's skill gap 5, the army builder's): a copy's legs swing from the
   hip as sines, no fold at the knee and the hock, no hoof planted. Only the three hero horses are the riding kit's, and
   each is a full figure only in the shots that need him close (`HEROES`); the lens among the hooves stands off the hero's
   side so he is the nearest horse.
2. **A copy that falls tips over as a plank** (skill gap 3): the shock puts 12-15 copies down; BODY_ACTING's falls have no
   copy form yet.
3. **The wedge keeps the simulator's places and order, not its pace** (section 4, step 5): inside `SHOCK_WINDOW` the
   cavalry are measured against their track's shape; at the riding kit's pace they are 17-23 m from the simulator's square
   of the same t at most (reported, not failed).
4. **A charge's answer is a plan option, not a body**: a copy that braces raises its board and leans into it, one that
   runs runs at 5 m/s, one that steps off slides 1.4 m in 0.4 s on its own steps; none ducks, crouches or throws its
   weapon down, and a full figure acts it only where the film puts one (act VIII's `lineAct`).
5. **The fire is soft discs, not a fluid**, and its column a stack of balls (the lead's round-03 item 2): timing and
   colours are the reference's frame by frame (section 2), the surface lumpy.
6. **The trailer's yellow needs a little negative blue going in** to come out of exposure, ACES and sRGB; the glows are
   kept at zero or over. **The bolt has no reference**: its shape is the kit's own.
7. **The check reads data and a few pixels**, not a glow that reads as plastic or an effect hidden behind a man: look
   at every frame of every effect.
8. **The draw budget** (section 7): the shots with full figures among crowds are the dear ones (the shock, the rank's
   shots). Round 04 holds them by not drawing an army whose nearest man in the picture is over 20-32 m off in six close
   shots (`magicVfxFilm.CUTOFF`): out of focus in the haze it is a few soft pixels, and every army is 25-60 draws wherever
   any of it is seen. The round's `check-theater-draws` is in its delivery; frames a second were not measured.
9. **Three slow motions hold the battle back** (the archer's shot, CAMERA_SHOTS.md 17; the blow that decides each of the
   two fights cut close, 15 frames at a fifth): the battle has its own clock (`magicVfxStory.battle`, `SLOW`), 3.8 s
   behind the film at the end; a lens reads film time and its subjects at the battle's.
10. **The breach's other three fights** (the grass's two pairs, the axe) are still round 03's: one long shot each, one
   shape (a cut on a board, then the cut that ends it).

## The user's words (the standard)

> "change the magic-vfx task to be using the setup of the Chu army and Qi alliance arm battle in episode 2 of broken
> blocks, closely study the outputs\references\pillager-invasion, and let Chu be the pillager side, and Qi alliance be
> the Steve's side, and their battle scene should closely resemble that in the pillager invasion: the army rush to each
> other, and Chu army has some mythical creature like the ravager in ...sec_32.jpg, and witch-like archer shooting arrow
> with magic glows as shown in sec_34.jpg, and fireball explosion can reference that in sec_5{1|2}.jpg, lightning can
> reference that in sec_4{7|8}.jpg. ... Qi alliance should be good at swords and archery, and there should be a lot of
> achers shooting arrows to knockdown Chu's ravager and brave soliders knockdown Chu's solider and archer with swords
> and axes but rushing into Chu's army" (2026-11-26)

> "the terrain for the existing episode 2's Reedford battle is too simple. Make the terrian make larger and match the
> scale of the pillager-invasion reference video" (2026-11-26) · "own design which match the story of Chu - Qi battle
> is good" (2026-11-26)

> "for magic-vfx, also show that the Alliance has a lot more archer shooting many more arrows, and large groups of
> calvary rush to defeat the enemies after the alliance's archer do a lot of damage to the enemies" (2026-11-27)

> "for magic-vfx, do the Fire-and-Shock Penetration pattern in outputs\broken-blocks\combined_arms_tactical_simulator.html,
> where Qi alliance army is the offensive side and Chu army is the defensive side. At beginning Chu army archer shoot
> and the witch use lightning to attack, then Qi alliance archer block with shield and shoot back, and then infantry
> move on, and cavalry rush to smash the enemy. Again you must use all our skills to do it like in army-rush-battle"
> (2026-11-28, round 03: `film/guides/tests/MAGIC_VFX/user-notes/round-03.md`)

> "currently in magic-vfx, when the two armies meet, they don't start battle but more like start a wrestling. It is hard to
> film how so many soldiers battle. look at the camera of the reference video outputs\references\fight-reference\frames30\9m5{5|6|7}s.jpg,
> after filming two armings rush to each other, the camera immediately zoom in to show individual soldier battle and most
> other soldiers will be in the background. When the camera switch to zoomed in view, you can use the SWORD_FIGHT and
> BODY_ACTING skill to show the battle. same for the cavalry, you should use the skills in HORSE_RIDING. You need to use
> those skills as much as possible instead of inventing new things. You can remove the ravanger completely from magic-vfx
> since that's something new not in the skill" · "You should invtent as little things as possible and use skill as much
> as you can" (2026-11-27, the review of round 02: `film/guides/tests/MAGIC_VFX/user-notes/round-02.md`)

## 1. The reference, frame by frame (PI = pillager-invasion, 30 fps)

The whole study is `outputs/skill-tests/magic-vfx/round-02/REFERENCE.md` (and round 01's for the battle's shots and
the ground). What the kit is built on:

**The glowing shot (PI 1005-1029, 33.50-34.30 s)**

| Frame | What | The kit |
| --- | --- | --- |
| aim, 16 frames | the loaded bolt already glows; eyes dim | `ARROW_GLOW.aim`; makeWarArrow `glow` |
| release - 3 | the eyes come up | `arrowBeats().eyes`: eyes 0.45 to 1 over 3 frames |
| release | a magenta star at the bow | 2 frames (`star`) |
| + 1 to + 3 | a violet streak 13% of the frame's width | `streak` 3 frames |
| + 1 to + 18 | magenta pixel-squares hang by the bow and drift | `sparks` 18 frames, 14 squares |
| in flight (PI 55-57) | an indigo bolt, a train of 6-12 pixel-stars back toward the bow | `train` 9 squares |
| others | next archers 3 and 7 frames later | the film's releases |

Colours: eye (254, 92, 166); sparks (227, 57, 242); bolt body (72, 88, 156) with lavender lights; burst (255, 180, 231).

**The staff (PI 1380-1415, 46.00-47.17 s)**: two turns of the body in 24 frames, the staff across the shoulders;
the crystal in the crook drawn as a lit arc of 90-120° every 6-8 frames (a smear of the crystal, not a separate
light); the lens goes in and under; then a white core (1407), thin rays to 15% of the frame's height (1408), 25%
(1409), 40-45% (1410-1414), 60-80 of them, each a different length on every frame, held to the cut.

**Fire (PI 1500-1540, 50.00-51.33 s)**, the right half of the frame, median and share of pixels:

| Frame from the flash | Colour | What |
| --- | --- | --- |
| 0-2 | 252, 252, 212 (white 29-35%) | a glare over 45% of the frame, the sky burnt white |
| 3 | 252, 253, 165 | white turns yellow |
| 5-11 | 252, 251, 101 to 252, 207, 83 (yellow 50-64%) | a flat opaque yellow mass, lifting into a cap on a stem by 9 |
| 12-14 | 252, 191, 83 to 240, 149, 78 | orange comes into the cap, curls |
| 15-19 | smoke 4% to 28% | dark grey-blue smoke between the curls |
| 20-45 | smoke 28-37% then thinning | a clean orange column, pale at its core, that stands a second and more |

Its light on what is near it: luminance +7-10% and warm (red +30) for frames 1-8, gone by 9 (the ground +10% at frame
4). A second fire exactly a second later on the other side of the runner. In the reference nobody is thrown, nothing
is left: this film's blasts land among men, so they throw them and leave clods and a scar (the fight reference, FR
10:04.1).

**Light from effects on figures** (seven reference shots): an effect lights what is within a few metres of it, on the
side toward it, in its own colour, as long as it is bright; it draws no outline on a figure with nothing behind.

## 2. The kit (`src/cinema/cineMagicFx.js`)

```js
import { createMagicFx, auditMagicFx } from './cineMagicFx.js';
const fx = createMagicFx(scene, { ground: (x, z) => y });               // seven meshes and four lights for the whole film
fx.fire({ id, t, at: [x, y, z], from: [x, y, z], flight: .95, arc: 3.5, size: 1, show: 1.35 }); // thrown flight s before t, goes off at t; size: its reach and light, show: drawn that much bigger (a far lens)
fx.bolt({ id, t, at, top, seed });                                       // a bolt from the sky: its first stroke at t
fx.staff({ id, t0, burst, crystal: s => Vector3, reach });               // the twirl's arc from t0, the burst at `burst`
fx.arrows({ id, shots: [{ release, flight, eyes, bow: s => Vector3, target, seat }] });  // cineArchery shots that glow
fx.burn({ id, at, from, until, size });                                  // left burning; put out (steam) at `until`
// every frame, after the bodies are posed:
fx.update(t, camera);
// to each shot's look:
look: { name: 'natural', subject, time: 'dusk', sun, haze: { start: 4, reach: 240 }, sources: fx.sourcesIn(shot.at, shot.end) }
```

- **Pure functions** (unit-tested in `tests/cineMagicFx.test.js`): `fireColour(f)`, `fireStage(f)`, `blastLight(f)`,
  `boltLight(f)`, `blastThrow(blast, man)`, `blastOnCrowd(state, slot, blasts, t)`, `burstRays(f)`, `twirlTurn(s)`,
  `boltPath(top, at)`, `arrowBeats(release)`, `lightSpan(effect)`, `linearFor(srgb)` / `finishOf(linear)`.
- **Colours through the finish**: an effect's colours are given in sRGB as the reference shows them and turned by
  `linearFor` into the linear value that the film's finish (exposure, ACES, sRGB: `cineRender.js`) makes that colour;
  each effect's shader divides by the shot's exposure, so a fire is the same yellow under every look.
- **Six meshes**: a soft additive glow layer (discs and pixel-squares), an opaque fire layer (sorted back to front),
  a smoke layer, one mesh of camera-facing strips (bolts, the staff's arc, streaks, the burst's rays), the clods and
  the scars (lit instanced boxes that stay). `fx.draws()` says how many are shown; `FX_BUDGET.draws` is 7.
- **Four lights, a fixed pool**: a light count that changes recompiles every material; the pool goes to the
  brightest effects nearest the lens each frame (`fx.lastLit` names them).
- **Every effect has a `source`**, a lit source for `cineLook`'s natural look (`{ kind, at, light }`, its `light` a
  light, so the rig adds no lamp of its own for it): declare it with `fx.sourcesIn(from, to)`.
- **For a lens within a few metres of an effect** (opt-in, 2026-11-30; an effect that asks for none is drawn as before; `tests/cineMagicFx.test.js`):
  `fireFlight(spec, s)` is where a thrown fire is at time `s` (a lens that travels with it reads it); `fx.fire({ ball: .5 })` draws the
  fire in flight at that size (beside it at 3 m it is a ball, not a glare); `fx.fire({ cast: .18 })` and `fx.bolt({ cast: .5 })` are the
  share of its 45 candela it casts (made for men 6 m off; 1.5 m from a face it is a white-out); `fx.bolt({ flash: .15 })` is how strong
  its flash's two glow discs are drawn (at 1, from 4 m, they fill the frame and hide the bolt); and `show` below 1 draws a blast smaller
  (at 1 its billow reaches 2-3 m from its middle: a man 1.5 m from it is inside it). How to film an attack with them: `CAMERA_SHOTS.md` section 21.
- **A blast's reach** (`BLAST_REACH`, per unit of size): thrown inside 2.6 m, knocked down inside 4.2 m, nothing
  beyond. Thrown: `dist = (1.6 + 2.6 k) * sqrt(size)`, `apex = .35 + .75 k`, `air = 8 + 6 k` frames (k = 1 at the
  centre, 0 at 2.6 m).

## 3. What each existing skill does in the battle

| Moment | Skill | Call |
| --- | --- | --- |
| the battle: four blocks of Chu, the alliance's foot, archers, shield lines and three troops of horse, played forward once | army-rush-battle | `makeUnit` (files kept on a lattice), `createBattle({ units, plans, scripted, hidden })`: routes, `volleys` (every archer each volley, a ripple, arrows IN a man or in the ground), `pass` / `strikes` (riders cut at and bowl over the men they ride into), `rout` (the centre back and apart), `melee` (the free men hunt), `scripted` (the close fights, each in its `room`), `hidden` (the copies the full figures stand in for); `arrowAt` draws its arrows. Round 04: `react` on Chu's centre (a man in a horse's lane braces, beside it steps off, in the ranks behind runs: seen 2.1 s out, HORSE_RIDING act VIII's timing), `swing` on the riders (their copies cut from the saddle: `saddleCut`), `strikeEvery` .45 s, `accel` 7.5 for the wedge's pull-up |
| the shamans' glowing volley into a shield line | archery | `createArcher(fig, { arrow: { glow: 3.6, shaft: '#a47cff' } })`, `shots`, `stick` on the boards (`boardOf`) and one chest (`bodyBox`), `stagger`, `collapse`; the shield men's boards up as they see it (`act`, `shieldBrace`), as archeryMoves.js's shield line |
| the alliance's answer | archery | Galen's order (`pointArm` up, then down), `rankOrder(n, { order, since })`, three volleys of the hero rank (into the ground, into two men, into Chu's centre), men down where they stand (`collapse`); the masses are the battle's archers |
| one archer's shot | camera-shots 17, archery | `archerShot({ archer, target, aim, times, shooter: kit.shooter({ body, stick }) })`: the lens in on the draw, the release again in slow motion, the arrival in a man's chest; `createArrowTrail` |
| a man thrown by a blast | sword-fight | `knockdown(fig, { at, from, dir, dist, apex, air, ground })` with `blastThrow`'s numbers; the battle's men under it `blastOnCrowd` |
| the staff, the bolt among the archers, the fire among the shield men (round 06) | camera-shots (section 21) | the camera-shots test's attack act as the user approved it: `createAttack({ witch, thrower, archers, shields }, { GY, pose, at, root, frames, places: { bolt, fire, witch: [x, z, y], thrower } })` (`cameraShotsAttack.js`): its six shots, lenses, clock, bodies, droppers and faces; the kit's `stem: 22` on its fire (one column); section 8b |
| at most five in focus on every frame (round 06) | camera-shots (sections 20, 21) | each shot focused on its few at f/0.22, a clearing round its lens (`magicVfxMoves`: `FOCUS`, `cullOf`, `inFocus`), the wides 2.7 s and turning; section 8b |
| a blade in a body | sword-fight | `swordKit`, `kit.cut`, `standCut(..., { on: 'body' })`, `goDown(fig, { kind: 'cut', on: 'body', weight: 3 })` |
| the wedge | horse-riding | `createRideHorse({ size: 1.42 })`; the troops pushed off one after another and galloped at the kit's speed (`gaitSpeed('gallop', 1.42)` 14.6 m/s) over the last 25 m and through the block, then pulled up; each hero rider on his copy's track in the battle (sampled every 0.2 s, `ridePath`), a full figure only in the shots that need him (`HEROES`), `createMount`, the reins in the left fist; the closed test's lenses: act II's "At the lens" (ahead at 10.5 m, 0.85 m up, closing 1.3 m a second), from above over the point at 9 m, act V's `under4` (still, on the ground off the hero's side) |
| horse against foot | horse-riding | act VIII on the battle's own strikes by the hero riders (one in each of its three shots: the troops reach the block 0.7 and 1.7 s after the point): the line (`lineAct`: "the board up" when the battle's man saw them, "they come through" as the horse passes), its lenses `line5`, `cut5`, `bowl8`; the cut from the saddle (`cutPoses` / `cutAt`, the arm aimed until the blade's last tenth is 8 cm under the top of the man's head, the man put so the blade is 3-7 cm in him, `collapse` back); a man bowled over by a horse's shoulder (`knockdown`, beside the lane at the barrel's half-width) |
| the breach's single fights | sword-fight, body-acting, camera-shots 20 | one wide as the foot pours in, then the grass at knee height (two pairs in their rooms, runners past them, one across the lens), then one fight at a time; each fight the test's `cutDown` (`swordKit`, `standCut` on the board then the body, `blowKeys`, `phrase`, `keepBlade`, `footwork`, `goDown`), stood where the battle stands its scripted pair. Round 04: two of them cut as SWORD_FIGHT's are (four shots each by `FIGHT_PACE`: a `twoSharp` two-shot at the knee, a duck (`dodge`, act V: the duck is the wind-up) or a kick (`kick`: it drives him back 0.85 m), the cut that decides past the attacker's shoulder in slow motion on the battle's clock, the man down) |
| the crowds | character, army-rush-battle | `createSurfacedArmy(scene, createModelArmy, { figures })`; every copy posed by `cineArmyBattle.copyPose` (round 04: none a statue), the men within 6 m of the bolt or a fire flinching from its flash; crowd horses `gameHorse({ scale: 1.42 })` copies, their gait's phase integrated over the battle's record, their riders' cuts `saddleCut`; a hero a shot does not pose stands as a copy where he is |
| men beside an attack (round 05, the user's note at 0:11) | body-acting, facial-acting | `cineArmyBattle` `startle`: the battle's copies by `battle.startle({ events, boards })` (a face of four, a body of five, by each man's seed, never his neighbour's); the full figures by `startleAnswers` at where their scene has them, the face on the director's track and the head and lean on the pose (`magicVfxFilm.js` `startleQ`) |
| the heroes' faces | facial-acting | Galen, Tusker, Balin: one `faceScript` on film time; the rest one expression a beat on the battle's clock |
| the lenses | camera-shots | four high wides where the pattern must be read (the start, the barrage thinning the centre, the wedge going in, Chu split); `impactCam` on film time; lenses that travel with the foot's front and with the wedge |
| the light | cinematic-look | `natural`, `time: 'dusk'`, the sun low behind Chu, a haze that takes only the far distance, every effect a declared source |

## 4. From a tactical pattern to a battle, and its film in a chosen order

The test's battle is the tactical simulator's Fire-and-Shock Penetration
(`outputs/broken-blocks/combined_arms_tactical_simulator.html`, `STRATEGIES[1]`). The way to take any such pattern:

1. **Copy its tracks as data** (`magicVfxPlan.SIM`: each unit's keys `[t, x, y, alpha]`, its volleys, its phases) and
   its interpolation (the simulator's `samplePath`: a smoothstep between keys), as they are on the day.
2. **Lay the screen on the field** (`MAP`): which way the attacker goes (here west), which side is its right (north),
   the metres a screen across and down, and the battle's clock (`T(t)`: 12.8 + 40 t s). A schematic screen is not a
   map: pick the depth so a volley flies a bow's range and the width so the blocks fit the valley, and say so.
3. **Make the units at the simulator's squares** (`makeUnit`: a unit's anchor is the middle of its front, the square its
   middle), with what the film needs inside them: the front ranks that will stand in the breach a unit of their own;
   the men a blast reaches split into a unit that never looses (`splitBlasted`); the hero figures' places left empty.
4. **Write each route from the keys** (`P(t, unit)`), with keys added only where a body changes its pace or must keep
   clear (the foot steps onto lanes between the archers' files and passes through them; the archers stand where they
   loose). Keep every unit's KEYS on time. **But a schematic's pace is not a body's**: the simulator's wedge never goes
   faster than about 6 m/s, and round 03's, kept to it, walked and trotted into Chu's centre and stopped in it. Ride a
   charge at its skill's speeds (the wedge: pushed off and at the gallop, 14.6 m/s at size 1.42, over the last 25 m and
   through), run a foot charge at BODY_ACTING's (5-5.8 m/s), and keep the pattern's places and its order.
5. **Check it against the tracks before anything is filmed**: `film/guides/tests/MAGIC_VFX/tracks.mjs` (every unit's
   middle at the simulator's keys and against its path between them, within `TRACK_LIMIT` 9 m; inside `SHOCK_WINDOW`
   (t .36-.8) the cavalry against their path's shape only, their distance from the square of the same t reported; the centre's men
   standing against the simulator's alpha; run by `study.mjs`, which fails on a stray), and the picture from above with
   the tracks laid over at t 0, .35, .5, .75 and 1 (`plan-map.mjs`; round 03's in
   `outputs/skill-tests/magic-vfx/round-03/plan/`). Look at it.
6. **Film it in the order the story wants, on one clock.** The simulator's phases overlap (the wedge goes at t .35
   while the foot is still passing the archers): the shots follow the battle forward and show one thread at a time (the
   barrage, then the foot, then the wedge, then the breach), with a high wide wherever the pattern must be read. What
   comes before the simulator's t 0 (here Chu's magic) is a prologue on the same clock.
7. **Then the heroes** (`magicVfxMoves.js`): full figures where the battle has its men (the riders on their copies'
   tracks; each close fight where the engine stands its scripted pair), every move from its skill, played on box
   figures by `study.mjs` in seconds; the crowd men they stand in for `hidden` while they are on.

| The test's files | What |
| --- | --- |
| `magicVfxPlan.js` | `SIM`, `MAP`, `T`, `simAt`, the units, the plans, `FIGHTS`, `makeBattle`, the effects' places |
| `magicVfxStory.js` | the shots (film time), `battle(t)` and `filmAt(b)`: the archer's shot's slow motion holds the battle back |
| `magicVfxMoves.js` | the heroes, the lenses, the stand-ins for the wides, what the checks read |
| `magicVfxFilm.js` | the field, the cast, the battle's men as copies, its arrows, the effects, the light, the sound, the checks' hooks |
| `film/guides/tests/MAGIC_VFX/` | `study.mjs` (box figures; the track check), `tracks.mjs`, `plan-map.mjs`, the Theater bundle |

## 5. The field (`src/cinema/reedfordField.js`)

A valley floor of 122 m by 78 m between terraced cliffs of stone and terracotta strata (36 m on the north, 26 on the
south, 30 behind the rise), the river and Chu's mangrove swamp at the west end, a rise 3 m high with
the eight banners at the east end (behind the alliance's start; round 02's archers stood on it, round 03's on the floor), a ruined wall on the north side of the lane, the shamans' deck 2 m up at the reed
bank (round 03: the wall moved to the plain's north edge, z -35, off the alliance's archers); trodden earth under the charge, red-brown under Chu's half. `createStage({ chunks: 6 })`; pure functions
(`reedfordLand`, `reedfordRelief`, `reedfordGround`, `reedfordMap`) for a plan. Not named `broken*`: episode 2 can move
onto it later (what it would need: its armies' slots on this floor, its barges in the river, its shot list re-blocked).

## 6. The cast (`src/cinema/reedfordCast.js`)

- **No beast, no champion.** Round 02 had a horned war-beast of the bogs (the user's review took it out: "something new
  not in the skill") and then a champion brought down by arrows; round 03's pattern has neither.
- **Shamans** (`chuShaman`), **the witch** (`chuWitch`, `chuStaff`): hooded, plum and black lacquer with vermilion,
  bone masks, `glowEyes`. **Bog-warriors** (`bogWarrior`), **the alliance** (`allianceSoldier(i, realm)`,
  `jinAxeman`, `allianceArcher`, `allianceRider`), **Galen, Balin, Tusker** (acting faces: `HERO_LOOKS`, put on after
  the figure is surfaced). Every builder takes `{ floor: false }` for a crowd's template (`createSurfacedArmy`).
- **The riders carry their swords up** at the charge (the reins in the left fist, `hands: 'left'`, the right arm folded
  with the fist before the shoulder and the blade up: `reach(..., { toward: [.3, .3, .9], extend: .6, blade: [.08, 1, .35] })`):
  with the reins in both fists the blade lay 5-7 cm inside the chest (the bodies check).

## 7. Frame rate

The kit is at most 7 draws whatever its number of effects and draws the scene once. The figures and the horses the lens
follows are compacted (`compactCast([...people, ...horses], { rig, skipHidden: true })`); the crowds are instanced. Where
the draws go (`outputs/skill-tests/magic-vfx/round-02/tools/breakdown.mjs`, the frame drawn again with each group hidden):

| What | Draws (scene and shadow map) |
| --- | --- |
| a template of a crowd of men (a surfaced figure, merged by segment and surface) | 24-35 wherever any man of it is seen |
| a coat of the crowd's horses (`gameHorse`) with its riders | about 57 |
| a compacted hero figure | 22-48 (Galen 45, Balin with his board 57, Tusker 48) |
| a compacted ride horse | about 11-18 |
| the kit | 1-7 |
| the field, the sky, the dust and the battle's arrows | about 250-400 (the field's chunks in the picture) |

What the test does (round 03: from 10 of 33 shots over 700 on its first bundle): Chu on two templates, each of the
alliance's crowds on one (the north foot on the Qi crowd, its front the Jin axes), the archers on one, the horses on one
coat; an army none of whose men the lens sees is not drawn, nor one whose nearest man in the picture is over 90 m off in
a shot from the ground; a crowd casts a shadow only within 30 m of the lens (40 in a wide); the acting faces' own pieces
cast none; in the wides every full figure gives way to its copy; three hero riders, not five; the hero rank's shots framed
off the alliance's rear (the measure is in the round's DELIVERY.md).

## 8. The check (`auditMagicFx`, `film/scripts/check-film-magic.mjs`)

```powershell
node film/scripts/heavy.mjs node film/scripts/check-film-magic.mjs skilltest-magic-vfx.html --pixels --mutants   # every mutant in one load; the page with ?compact=1, so a frame costs what Theater Mode draws
node film/scripts/heavy.mjs node film/scripts/check-film-magic.mjs skilltest-magic-vfx.html --query=fault=no-source   # a mutant: must find it
```

| Kind | What a viewer would name | Its mutant |
| --- | --- | --- |
| `no-source` | an effect lights a shot whose look does not know it is there | `?fault=no-source` |
| `edge-without-source` | an edge of light on an outline with nothing behind | (unit test) |
| `arrow-not-in` | a glowing arrow beside, short of or through what it hits | `?fault=loose-arrow` |
| `blast-throws-nobody` | a man beside a blast who stands there | `?fault=no-throw` |
| `thrown-out-of-reach` | a man thrown from beyond its reach | `?fault=far-throw` |
| `fire-not-white` | a fire whose first frames are not white-yellow | `?fault=grey-fire` |
| `fire-not-yellow` | a billow that is pale or orange, not saturated yellow | (unit test; `--pixels`) |
| `redraws-scene` | an effect that draws the scene a second time | `?fault=redraw` |
| `over-budget` | the effects over 7 draws, or a frame over 700 | (unit test) |

## 8b. At most five in focus, in a battle of hundreds (round 06, the user, 2026-11-30; `CAMERA_SHOTS.md` section 21)

The test's every shot holds the rule, counted on every frame (`tests/magicVfxFocus.test.js` on box figures; the page's
`window.pilot.checkFocus()` on the real picture). How a battle filmed from an engine does it (`magicVfxMoves.js`, "at most five in focus"):

- **The bolt and the fire are the camera-shots test's attack act** (`cameraShotsAttack.createAttack`), staged on this field with its opt-in
  `places: { bolt, fire, witch: [x, z, y], thrower }`: its twelve men are full figures, the battle's men inside each blast's reach are not drawn
  all film long (they are these men), and the twelve stand in as copies where they stood and, after their blast, where they lie. Its clock is
  the battle's for the act (`magicVfxStory.attackClock`; the moves throw if the two disagree on any frame), and the simulator's clock and the
  plan's fixed moments after it move by `ACT_II_SHIFT`, so every later shot shows what it showed.
- **Every other shot is focused on its few** (round 09: section 8b's "The few are sharp" below; f/0.22, `FOCUS_F`, is only the floor):
  - **Stage the few across the frame, in one depth band.** Then a low stop holds them all, and the battle behind is a soft band, drawn.
    Spread along the lens, they need f/1.3-7.8, the battle behind is read, and the cull hides it: the shot is an empty field.
  - **A few is the band, not everyone the shot shows.** Others of the shot in front or behind are soft (`FOCUS[id].few` names the band).
  - **A rack** goes from one band to the next where the shot is one man after another (`FOCUS[id].rack`).
  - **What is held sharp is the face's front, not the head's middle.** In a close-up the two are 0.25 m apart, 8-11 px of blur.
- **The few are sharp** (round 08, the user: "the people who are actually in focus should be clear"):
  - **The lens:** each shot's lens is found from its few (`FOCUS[id].few`, else its drawn `figs`, else `SUBJECT[id]`, with the men it
    keeps). The sum is `cineShots.twoSharp`'s for N heads: focused at the harmonic mean of the nearest and farthest heads in the picture,
    and opened until those two are blurred by 0.7 px of 1080, never under the shot's floor.
  - **The far blur:** the focus is no nearer than the farthest head over 1.55, because the look's far blur rises from 1.6 times the focus.
  - **A rack:** `FOCUS[id].rack` moves the lens from one few to another (`slow`: the archer, then the man struck).
  - **The test:** `tests/magicVfxFocus.test.js` holds every one of the few under 1 px, measured with the blur the frame is drawn with.
- **Who is read** (round 07, `magicVfxMoves.inFocus`, set on round 06's frames against what both critics read): a head 18 px or more of a
  1080-line frame, blurred by less than 0.2 of its own width (round 09: was 0.4, see Known limits). Round 06's 40 px and 12% passed the follow shot's 25 calm men (heads 24-38 px,
  soft by 0.16-0.24) and the sky shot's 30 sharp ones; the split's nearest men, 17 px from 37 m up, were read by neither critic. The blur is
  the one the frame is drawn with (cineRender's gather blur: 0.9 of `blurAt`; plus the look's far blur beyond 3.2 times the focus, 18 px on
  a close shot and 7 on a medium one), from the shot's own lens or else the look's (`cineLook.lookLens`, focused on the shot's subject):
  round 06 counted a shot with no lens of its own as having none, and the sky shot's ranks passed.
- **each shot hides what it would read** (round 07): a copy the count reads on any frame of the shot is not drawn in that shot (decided once
  a shot, so nobody comes or goes in view; `cullOf`, `standInCull`, computed before the film plays), except the few it keeps
  (`FOCUS[id].keep`, `keepNear`), and the full figures it draws are named (`FOCUS[id].figs`). Beyond it the battle is a soft band, the
  reference's "a few men each in his own room, the masses only as the background" (FR 9:55.9). The wides (`ring: 0`) hide nobody: they
  are staged so that nobody in them is read (a hole cut in a mass seen from above would show).
- **A lens of the closed skills that keeps both of a pair sharp** (`twoSharp`) is given `{ min: FOCUS_F }`: its floor was f/2, and the battle
  behind a fight was as sharp as the fight. The archer's shot keeps its own lenses, opened (`FOCUS[id].open`), its slow motion held on the
  archer (the arrow's far end soft; its arrival sharp in the next shot).
- **The wides are the one exception**: the opening, the barrage, the wedge from above, the pour and the split are 2.7 s or less, their lenses
  turn on every frame (`turning`), nobody in them is read (round 07: from 42 m and more every head is under 18 px), no attack lands in them
  (round 07: `thin` is the archers loosing, not the volley landing), and the shot after each is a few men in focus (the test holds all four).
- **Keep the few in the shot by name**: a lens 11 m from a rider far down a lane reads the troop round him, which is then hidden, so the
  shots of the wedge keep up to three of its riders (`keepNear`) or draw the hero riders; never keep a copy between the lens and the blow
  (round 07: the charge's kept copies were frozen backs over it).

## 9. Mistakes made once (rounds 02 and 03)

- **Two pairs a fight's room apart push each other off** (cineArmyBattle's `room`): the breach's two first pairs,
  matched across each other (the north man of one side with the south man of the other), never met. Match a scripted
  pair by side, and give two pairs in one shot rooms that do not overlap.
- **A blade aimed at the top of a head from a saddle goes in 2-3 cm**: aim its last tenth 8 cm under the top.
- **A runner on the lens's side of the fights fills the frame** at 2.6 m: in the grass shot the runners pass beyond the
  pairs; the one that wipes the lens is the runners' shot's, on its last frames.
- **The archer's shot's own archer cannot loose in the volley before it**: its draw starts 1.2 s after the order; he
  carries his bow until then (an archer needs 1.6 s between releases).
- **A high wide at 35-40 degrees reads as confetti** over a field of mixed earth: the wides that must read a pattern
  look down at 50-60 degrees, from the attacker's side, the low sun out of the frame.

- **The fronts pressed together read as wrestling, not battle** (the user, 2026-11-27: "when the two armies meet, they
  don't start battle but more like start a wrestling"). The reference (FR 9:55-9:59) shows the masses touching ONCE, in
  a high wide; then it cuts at once to the grass at knee height, a few men each in his own room with the masses a soft
  band behind, and from there one fight or one figure at a time. Never film the fronts pressed together.
- **Something no skill has is not invented for a test** (the user: "invent as little things as possible and use skill
  as much as you can"): round 02's war-beast went; every close fight is the sword-fight kit, every cut from the saddle
  the horse-riding kit, a big man brought down by arrows the archery kit's heavy target.

- **A dirt path block leaves a hole**: the films' mesher draws no `DIRT_PATH`; the first field had a checkerboard of
  pits in the lane. Trodden ground is coarse dirt, podzol and dirt in patches.
- **An archer needs 1.63 s between releases** (take, nock, raise, draw, hold, follow): a volley and a second arrow
  half a second apart threw; plan the hero rank's shots on that.
- **The camera stood inside the crowd** in the press and among the horses: the crowd now leaves
  2.6 m round the lens and 1.25 m round each hero of the shot.
- **A fire meant to land beside a runner landed on him by the rule**: he stands 4.4 m from it (beyond its reach) and
  the lens's side angle puts it close behind him; his two companions inside it are thrown.
- **A horse on a field's whole-block steps drops a metre in one frame** (the motion check: `lurches`): the rise's sides
  were one block a step and the troops started on them. The troops' lanes are on level ground (the rise narrowed to
  z ±28) and go round the shamans' deck; `round-02/tools/ridecheck.mjs` reads the ground under every horse of both
  troops every frame (0 steps).
- **An instanced mesh of no copies, or of copies off the frame, still costs its draw call** (three.js draws it with
  zero instances): an army the shot's lens does not see has its meshes hidden for that frame (the film's
  `drawCrowds`, a frustum built from the shot's own camera at t).
- **A man cut down must have time to be reached**: Balin, driven back 0.35 m by the cut on his board, had 2 frames to
  step back in for his own cut and the motion check saw him jump 0.7 m; his cut is 26 frames after the board's.
- **Magic against a white overcast sky adds up to white**: the first bundles were `overcast`, and the staff's burst and the
  bolt read as one white blob (the fire's billow as lemon-white). At dusk, against a violet sky, the same effects read;
  the burst's rays and the bolt's channel are opaque strokes besides.
- **A crowd copy between the lens and the shot's subject hides it**: in round 02 the subject of a low shot stood behind the copies of
  the front ranks; no copy is drawn within 1.3 m of the line from the lens to a subject.
- **A part an arrow rides on is posed before the arrow is placed**: the heroes' arrows in a big target were placed before
  it was posed that frame, and an arrow in a part not shown is hidden (the archery check: `vanished-arrow`).
- **An axe carried low at a run puts its head in the ground at the bottom of the stride** (`carry: 'heavy'`); on the
  shoulder its edge faced the runner's own head; carried up before him (`carry: 'weapon'`) it does neither.
- **A tree on the troops' route puts riders' heads in its leaves** (the solids check): the plain's oaks stay out of the
  lanes the cavalry rides.

### Round 04 (critic 1's review and the user's note of 2026-11-28 08:27)

- **Men who do not see a charge coming are statues in its way** (the user's frame at 0:38: "cavalry already rush to enemy
  infantry and the infantry soldiers are not even moving"). Give the foot that a charge rides at `react` (cineArmyBattle):
  in a horse's lane the front ranks brace from about 2 s out, the ranks behind turn and run from about 1 s out, the men
  beside a lane step off it; the riders' strikes then take whoever is still in the lane. Put act VIII's line (two full
  figures, `lineAct`) in the shot's middle ground.
- **A copy the film does not pose with `copyPose` stands with no motion at all** (cineArmy has no idle): every copy, every
  frame, through `cineArmyBattle.copyPose`; an archer drawing keeps the arms of his draw.
- **A lens locked to a rider at one distance never lets him grow**: a charge is filmed by the closed test's lenses (one
  that closes on the lead, one on the ground that the troop passes, one behind the braced line that the riders come at).
- **Three close shots of horse against foot need three riders in the block at three times**: the troops push off one
  after another (`WEDGE_GO`), and each shot takes its rider's own strike from the battle's record (`blowIn`); the full
  figures stand where the battle's struck men were.
- **A lens 45 degrees up over a volley at 38 m sees empty sky**: at that range an arrow at 48 m/s leaves about 5 degrees up
  and peaks at 2 m; the lens goes under the arrows: (round 04) on the ground half way to Chu, looking back at the archers about 10
  degrees up, so the arrows come at it and go over.
- **A shield man 1.2 m in front of a lens is an out-of-focus arm and blade over a third of the frame**: among the archers'
  files the lens stands between the two ranks, looking along them.

### Round 05 (the user's notes of 2026-11-28 at 0:45 and 0:11, and critic 2's review)

- **A figure keeps its look for as long as it is on screen** (the user at 0:45: "this person suddenly changed outfit"): a copy is
  drawn by one template for as long as it is drawn, chosen by the man's id (`key`, or a `template` asked for), never by its place
  in the army's list, which changes whenever a man before it dies or is culled (`cineFigureSurface.templateOf`, `cineArmy.coatOf`
  for a horse's coat); a hand-over between a full figure and its copy happens on a cut, and the copy wears what the figure wore.
  `node film/scripts/check-film-looks.mjs <page>` must say `clean` (`changes look`, `hand-over in view`).
- **Nobody beside an attack stays calm, and no two neighbours answer it alike** (the user at 0:11): every attack (a volley
  striking, a bolt, a fire, a blow from the saddle, a man going down) is answered by the men beside it within the beat after it, a
  face of fear, shock, anger or grim resolve and a body that puts its board up, ducks, flinches, steps back or turns its head to
  it, each man his own by his seed and never his neighbour's (`cineArmyBattle` `startle`, `startleAnswers`); copies wear the faces
  only when their army is given `faceSets` (without them every copy wears one calm face whatever it does).
- **Once the battle is joined, nobody walks** (the user at 0:29: "during battle, soldiers should rush, not walk. Similarly horse
  need to run fast, not walk"): from the first volley a man who moves runs (BODY_ACTING's runners, 5.6-6 m/s: a route's keys are
  stood still and then run, `footRoute`'s `run()`, never spread into a walk; a broken block's rout at 5.4 m/s; a man who hunts a
  foe in the melee at `huntSpeed` 5.6-5.8) and a horse that moves gallops (14.5-15.6 m/s; a troop stands gathered, then pushes off
  to the gallop in 1.8 s, HORSE_RIDING's start, and stands when pulled up). A line holding behind its boards stands; a pattern's
  pace is then kept by its places and order, not its speed (`PACE_WINDOWS`, measured by its track's shape).
- **The defenders run and answer too, and a wide of many is short and turning** (the user at 0:41-0:42: Chu's men "just walk and look
  away as if they are completely oblivious to the battle"; "try not to use broad angle view which take a lot of character in the
  view"): the side that is hit runs back, aside or into a gap at a run (`catchUp`, `huntSpeed`), braces facing the breach, and
  answers the blow that reaches it (a startle event for each wave of the charge); a wide over many men is one of the few the
  pattern needs, and its lens turns all the way (`turning(id, cam, { deg, up })`: an orbit of 30-50 degrees at an even rate, a crane
  of 2-6 m), or goes down to a few men at once (the pour's crane from its first frame). CAMERA_SHOTS section 20.
- **A man struck shows it, the man who strikes shows the effort** (the user, on army-rush-battle: "this raider got shot by an arrow and
  still his facial expression is very calm"): pain from the frame of the hit through the fall, then the dead face (`startle.hurt`, on
  with `startle`: the copies' `pain` face; a full figure's track keyed at the hit), the battle cry on the man who cuts or swings, from
  his wind-up through the blow (a rider's copy too); the men a blast throws, the man bowled over and the men fire A throws included.
