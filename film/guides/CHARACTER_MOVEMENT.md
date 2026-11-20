# Character movement

How people (and golems, and Saiyans) should move in a Blockyland film, and how to check that they do. Written after
*Room 309: The Iron Door*, where the user found the twins sliding to a door like ice skaters (0:43), Luxixi walking
one way while her body faced another (3:27), and a "run" that moved at walking pace with the two running into each
other (11:01). A check of the whole film then found 47 such places. Every one came from the same habit: moving a
body with `lerp` and setting its facing, step rhythm and step size by hand, separately from where it goes.

**The rule: the path drives the body.** Say where someone is and when; let `cineGait.js` work out the facing, the gait,
the steps and the rhythm from that. Then check the result with `film/scripts/check-film-motion.mjs`.

The reference for movement is the same video as for fights, *NETHER VS OVERWORLD - Alex & Steve Legends*
(`outputs/references/fight-reference/`, strips of its walks and sprints in `locomotion/`).

## 1. How a body moves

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
  half a second, slow down into the stop, and the last step brings the feet together.
- **Turning** on the spot takes small steps, about one for every 45°. The head turns first, then the body.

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

### Fighters

Fighters face their foe, so their footwork is not a walk:

- **towards the foe**: a run or a lunge (the blow's own stride);
- **away from it**: steps backwards;
- **round it**: a sideways shuffle, the legs opening and closing;
- **faster than anyone runs** (a blow's knockback): a skid, the feet planted and sliding, or off the ground;
- **a long reposition at super speed**: off the ground (a hop, a low flying lunge), not a glide.

`ironFilm.js`'s `fighter()` does this from the fight's paths; `cineFight.js` blows and reactions set their own legs.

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

## 2. How to make it so: `cineGait.js`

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

## 3. How to check it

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

## 4. Mistakes found in The Age of Broken Blocks (Gemini 4)

- Consort Selene shown 0.2 s after the cut, standing in the middle of the frame: her branch began at `X('n-selene', -.2)`
  while the shot began at `X('n-selene', -.4)`. The motion check had no test for this; it now reports `appears`.
- Warlord Ignis and four pillagers started their ride inside a mesa of banded terracotta, and came out of the rock.
  The solids check would have named the block, but it was run only on the siege, not on the whole film.
- Every soldier of the camps' crowd had its head 0.49 m above its torso (the head was placed at `1.4 × height + 0.7`,
  the torso ends at `1.36 × height`). No check looked at whether a body holds together; check-film-bodies.mjs does now.

## 5. Mistakes found in Room 309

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
