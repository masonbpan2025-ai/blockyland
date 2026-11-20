# Fight scenes

How to make a fight scene in a Blockyland film that reads as a battle and not as two figures bumping chests, and how
to check it before anyone watches it. Learned making the Saiyan fight of *Room 309: The Iron Door*
(`ironFight.js`) against a study of a professional blocky fight (Squared Media's "Nether vs Overworld", 10:00-11:45;
notes and frames, kept out of git, in `outputs/references/fight-reference/`). Read this before making or changing any fight;
`CINEMA_GUIDELINES.md` still applies.

The tools:

| What | Where |
| --- | --- |
| Choreography as data: paths, blows, reactions, hit-stop, the impacts list | `cineFight.js` |
| An example fight: two pairs, ground and air, a relay, its cameras and effects | `ironFight.js` |
| Power auras: flames on the outline, lightning, sparks | `cineAura.js` |
| Nothing goes through anything solid | `window.pilot.checkSolids()`, `node film/scripts/check-film-solids.mjs <page> --from= --to=` |
| Camera rules (lens in a block, the picture covered, the speaker hidden) | `node film/scripts/check-film-shots.mjs <page>` |
| A top-down map of the blocks round a set | `node film/scripts/film-set-map.mjs <page> --x=a..b --z=a..b` |
| Side and top views of two fighters at the moments of contact, auras hidden (is the body turned, does the fist land) | `node film/scripts/film-pose-study.mjs <page> a,b t1,t2 <dir>` |
| Stills of chosen moments | `node film/scripts/probe-film.mjs <page> "export&cine=off" t1,t2,... <dir>` |
| A preview clip, and re-rendering only what changed | `node scripts/render-film.mjs --movie=<film> --query=cine=off --from= --to=`, then `--redo=<from>-<to>` (`PARTIAL_RERENDER.md`) |

## 1. What makes a fight intense (measured)

From the reference, frame by frame (ffmpeg scene detection plus contact sheets; Gemini's breakdown agrees):

- **Accordion rhythm.** Bursts of 3-4 s cut every 0.4-1 s, then 1.5-3 s of stillness (a two-shot of the heroes, a
  villain posing, a face), then the next burst. Standoffs run 2 s shots; exchanges about 1 s; after a big blow, 2 s.
  Scene detection reports a median shot of 1.7 s, but it undercounts: motion blur and whip-pans hide half the cuts.
- **Exchanges, not queues.** A flurry is 3-5 blows at 2.5-3 a second, mixing blocked, ducked and landed blows, and
  ends with one heavy blow that resets the distance. Something happens every 1.2-1.8 s.
- **Binds.** Before the biggest knockbacks the two lock (fist on fist, weapon on weapon) and shake against each other
  for 0.8-1.0 s, then the stored force throws them apart.
- **Whole-body blows.** Every strike has a wind-up (5-9 frames), a strike of 1-2 frames, a held contact, and a
  recovery. The torso twists 35-60° and leans 20-45°; nothing is thrown at arm's length from a standing pose.
- **Real knockback.** A blocked heavy blow slides the defender 2-4 m with trenches under their feet; a clean hit
  launches them 3-7 body heights, tumbling; a slam leaves a crater. Fighters get up again on screen.
- **Hit-stop.** Light blows freeze 1-2 frames, heavy ones 3-5, with the camera shaking through the freeze.
- **Two on a side.** A relay with no idle partner: while one is knocked into the air, the other attacks; the one in
  the air dives back in from where the knock sent them. Partners stand together between bursts.
- **Camera.** Low, at grass height, with a wide lens close to the fighters; a foreground fighter filling a third of
  the frame while the other leaps against the sky; a tilt beside a fallen face; whip-pans and fast orbits between
  beats; a cut from a tight clash straight to an extreme wide shot of the shockwave; fighters flying past the lens.
- **Effects.** A white-gold flare over a third of the frame for 2-3 frames; blocky shockwave rings; bursts of block
  debris; damage that stays (grass turned to dirt, craters).

## 2. Plan the fight from the story

1. **Write the beats first**, one line each: who has the upper hand, what changes it. A fight is a story: the heroes
   strong one-on-one, the villains winning as a team, a mistake, a comeback. Put the story's point on screen (in
   Iron Door: "they don't fight as a team yet" is the relay that makes the heroes crash into each other).
2. **Budget the time.** A fight needs 12-20 s for two pairs. Films time everything from voiced lines: add silent
   action with the line's `pause` (seconds of action before it) in the story file, and let narration fall over the
   second half. Name the fight's start from a line (`FT0 = LEND('<line>') + .3`) and its moments as offsets from it.
3. **Lay out the accordion**: standoff, burst, breather, burst, turn of the story, finale. Give each burst one heavy
   blow and each breather a face.
4. **Hand over cleanly.** Write down where every fighter must be when the fight ends: the next scene's code expects
   them there (Iron Door: the heroes at the crash point, Nappa where he fires his blast). Let the fight's paths end
   there, and test it.

## 3. Solid things: nothing goes through anything

Something that passes through a wall, a prop or another body without breaking it reads as a mistake, and viewers
notice. **Do not let anything go through an object unless the story breaks it.** If it does break it:

- show it breaking at that moment (pieces, a hole, a crack), and
- keep it broken (its state is a function of time: broken from that moment on, every frame after),
- and if the story needs it whole later, show it being repaired (Iron Door's gate is punched in and stays down; the
  door between the worlds is cracked by a slam and stays cracked until the gems mend it on screen).

Otherwise stage the fight round it. In practice:

1. **Map the set before blocking.** Print a height map of the area (blocks above the ground, per metre) and list
   the solid props (doors, gates, statues, furniture) with their sizes from the set code:
   `node film/scripts/film-set-map.mjs iron-door.html --x=28..52 --z=44..68`; the set code (`ironSets.js`) gives props' sizes (the iron door: 2.4 × 3.4 m, 2.9 × 3.75 m
   with its frame).
2. **Keep bodies clear by their real width**, not their centre: a fighter with arms out is about 1 m either side of
   its centre, more when launched (the tumble). Give a prop at least 1.5 m from a fighter's centre at chest height.
3. **Clear lines** for everything that flies: beams, blasts, lasers, thrown things, and fighters knocked through the
   air. Check the line from the hand (or gun tip) to the target, not from the feet; a gun's tip is ahead of the body.
4. **Falls and launches arc over obstacles**: put a waypoint high enough on the far side. Tumbling stops when the
   body lands (`spin` only while airborne), or the rotated body sinks into the ground.
5. **Lying fighters lie on the surface**: lift them 0.1-0.2 m, set `crouch`, `lean` and `kneel` to 0, and lay the
   arms along the body (arms that swing "forward" go into the ground when face-down).
6. **Walk paths go round** pillars and rubble with a waypoint; a straight line between two marks is the usual way
   a character ends up inside a block.
7. **Test it two ways**: pure tests over the choreography (no fighter within body width of a prop, clear lines for
   blasts; `tests/ironFight.test.js`), and the rendered check over the whole scene, which also catches the scenes
   around the fight: `node film/scripts/check-film-solids.mjs iron-door.html --from=565 --to=700` must say `clean`.
   It tests every visible actor's opaque body and every beam against the solid props (`SOLID_PROPS` in the film,
   listed only while they stand) and the world's blocks, and names the block (`a block at 34,5,47`).

## 4. The choreography as data (cineFight.js)

```js
const fight = createFight({
  fighters: {
    superGolem: { height: 3.0, stance: GROUND, foe: 'nappa', path: path([[0, 38.4, 0, 53], [2.12, 36.4, 0, 55, 'in'], ...]) },
    nappa: { height: 2.5, stance: SAIYAN, foe: 'superGolem', path: path([...]), extra: s => s > 9.4 && s < 12.2 ? { lie: 'back', ... } : null },
  },
  moves: [
    { t: 2.2, by: 'superGolem', to: 'nappa', move: 'clash', react: 'meet', hold: .8 },   // a bind
    { t: 3.0, to: 'superGolem', react: 'hit', from: [36.4, 56.45] },                     // a blast, no attacker
    { t: 7.3, by: 'nappa', to: 'superGolem', move: 'jab', side: 'L', react: 'block' },
    { t: 8.2, by: 'superGolem', to: 'nappa', move: 'upper', react: 'launch', stop: .12 }, // hit-stop
  ],
  faces: [{ t: 10.6, name: 'nappa', foe: 'raditz' }],                                    // a look between partners
});
fight.pose(name, s)  // { x, h, z, face, pose, spin, speed, vel, striking, dir }
fight.impacts        // one per blow that lands: t, at, dir, weight, shake, flash, light, ball, sparks
fight.whooshes       // one per blow, landed or not
```

- **Paths** are keys `[t, x, h, z, ease]`, h above the ground. Eases: `in` for dives and falls, `out` for launches,
  `kick` for knockbacks (most of the distance at once, then a slide), `io` otherwise. A path holds before its first
  and after its last key.
- **Moves**: `jab cross hook upper kick round knee elbow hammer headbutt clash`, each with wind, hit, timings, lunge,
  contact height and weight; `side: 'L'` mirrors. **Reactions**: `block duck sway dodge hit gut launch slam meet`.
  Blocks come up before the blow; dodged, ducked and swayed blows make no impact but still whoosh.
- **Poses layer**: a blow or reaction moves only the joints it names; the stance keeps the rest.
- **The body delivers the blow.** A punch is thrown by the hips and shoulders, not the arm: Steve at 11:08.4 of the
  reference and Goku in every exchange are nearly side-on at contact, the punching shoulder leading, the other arm
  pulled back behind, the legs in a long stride, the body leaning in. In poses, `turn` swings the whole body (hips
  and legs; the film adds it to the fighter's facing) and `twist` the shoulders on top; both > 0 bring the right
  shoulder forward and turn the chest to the fighter's left (figures face −z, right is +x). Guards are bladed (turn
  about −0.5: lead shoulder to the foe). A right cross winds up with the shoulders about 55° right of the target and
  lands about 25° past square, a swing of about 85°; the arm then angles out by as much as the body turned (`armR`'s
  second number), so the fist still points at the target. A right side kick turns the right hip to lead (turn > 0)
  and drives the leg out sideways (`legRz`), the body tilting away. Striding poses set `crouch: 0`: crouch sets both
  legs alike and would undo the stride.
- **Fists land on bodies, bodies never bump.** Each blow's step is worked out from the distance (`lungeOf`): the
  striker steps in until the striking limb's reach (`REACH`, a share of the striker's height: 0.62 for a straight
  punch, 0.7 for a kick, 0.22 for a headbutt) meets the target's front (`BODY`, 0.16 of its height), measured
  between the bodies' centres, height included. Place fighters so every blow needs a step forward of 0.2-0.8 m
  (about reach + body + 0.4 m apart; a clash about both reaches + 0.8 m): closer, and the fist would sink into the
  body and the two torsos collide, which reads as bumping, not fighting. The staging test checks every blow's step.
- **Reach (old rule, kept for the vertical).** At contact the attacker's centre must be within about 1.8 m (flat) and 1.8 m (height) of the target's,
  for fighters of 2.3-3 m; most blows land at 1.3-1.7 m. A hammer from above needs the attacker no more than a body
  height higher. Test it (`throws every blow from within reach`).
- **Spacing.** Two lunges together close about 1.2-1.4 m: start a clash 2.8-3 m apart. Outside a blow's ±0.3 s,
  no two fighters' centres closer than 0.7 m (test it).
- **Contact height** is measured on the one hit (a punch at the face, a kick at the waist), not the attacker.
- **The film poses each fighter** from `fight.pose`: `still(actor, x, z, yawTo(face), t, { ...pose, y: ground + h })`,
  adds the dash lean when the fighter moves faster than 4 m/s, tumble (`spin`) only while airborne, and the dazed sway
  after the finale. `ironFight.js` `pose()` shows it.

## 5. Cameras

- **Distance.** These fighters are 2.3-3 m tall. A two-shot needs both across the frame's width and 1.5 body heights
  in its height: `D = max((separation + 2.5) / (2 tan(fov/2) · 16/9), 1.5 · height / (2 tan(fov/2)))`, about 7 m at
  a 34° lens. Our first cameras sat at 3 m and showed only torsos (`pair()` in `ironFight.js` does the sum).
- **Kinds of shot**: a side-on pair that keeps both in frame (and can orbit), a chase behind a flyer looking at whom
  it chases, a low fixed wide for rushes and crashes, a low angle under an uppercut so the one launched flies out of
  the top, a fixed camera on the ground where someone will land, close-ups for looks between partners.
- **Aim where they will be.** A fixed camera on a fall must look up where the fighter is when the shot starts and
  tilt down to the landing (`C.move` with the look moving); otherwise the picture is empty sky or empty ground.
- **Nothing between lens and action**: map the props, keep doors and pillars out of the line; move the action
  rather than accept a prop in the middle of the frame.
- **Not inside an aura or a body**: a camera within about 2 m of a fighter with an aura sees only glow.
- **Cut on contact**, and cut from a tight clash to an extreme wide for the shockwave.
- Run `node film/scripts/check-film-shots.mjs <page>` after moving cameras.

## 6. Effects

- **Every blow is one impact** (film's IMPACTS from `fight.impacts`): flash on screen, light, ball of light, sparks
  (baked by `cineBake.js`), camera shake and a thump in the soundtrack, so they cannot drift apart. Big moments that
  are not one blow (a bind's blast, take-offs, landings, craters) are extra impacts with debris (`chunks`).
- **Shockwave rings** face along the blow, about 1 m across for a medium blow and 2 m for a heavy one, gone in 0.3 s,
  at 0.6 opacity. Our first rings were 4.5 m and opaque white: a giant octagon framed every shot.
- **Impact frame**: radial lines from the point of contact for 3 frames on heavy blows, faint (0.3).
- **Smears** behind the striking fist, foot or head during the strike; **speed lines** behind anyone over 7 m/s.
- **Damage that stays**: craters (dark ground, tilted slabs) and skid trenches appear at the moment and stay.
- **Whooshes** for every blow, landed or not.

## 7. Power auras (cineAura.js)

`powerAura(actor, { color, lightning, height, radius, seed })`, then `aura.userData.update(t, flare)` every frame.

- What it should look like: flames hugging the outline and licking upward with sharp tips, saturated colour with a
  thin white-hot core, the body clearly visible inside; short jagged lightning bolts crackling and flickering; sparks
  rising. Not a cone of translucent spikes around the figure.
- `height` and `radius` are the body's own (before the actor's scale), not bigger: the aura is a child of the actor.
- Brightness is set for the cinematic renderer's bloom: flames about 1.5× the colour at 0.24-0.34 opacity, bolts 5×.
  Brighter, and bloom turns the fighter into a white blob; check with `cine` on, not only `cine=off`.
- Tongues between the camera and the body fade, so close-ups show the face.
- `flare` (0..1) for power-ups and beams.

## 7b. Small and comic fights

Not every fight is a battle. A king swinging a sword at two children, skeletons shooting at them in a tunnel, a cart
bowling them over: these can be quick and funny, but they obey the same physics. Examples in `ironFilm.js`:
`directThrone` (the King's sword) and `directTunnel` (the skeleton archers and the minecart).

- **Make the threat real, then let it miss in a funny way.** The King's chop is a full overhead blow; the twins dive
  apart in a heap; the blade bites the floor and sticks, and the King heaves at it, bracing a foot, through his whole
  line. The joke is in the reaction, not in breaking the physics.
- **A weapon that meets the set damages it.** A blade that goes into the floor cracks it (a crack decal that appears
  at the blow and stays, chips of stone); an arrow sticks a hand's breadth into a post or the floor, with a puff of
  splinters. Nothing passes through and leaves the surface whole.
- **Solve the weapon onto its target.** A held prop is fixed to the hand, so aim the arm: search the arm angle until
  the tip is where it must be (`chopAngle`: the tip 25 cm into the floor), then, while it is stuck, move the body by
  however much the tip drifted, so it stays exactly where it bit. Breathing and bracing move a body by 10-20 cm.
  A weapon fixed along the forearm points up when the arm swings down: turn the wrist for a chop.
- **Projectiles fly.** Every arrow, bullet or thrown thing has a start (the bow, the hand), a flight (about 18 m/s
  for an arrow: a few frames, so give it a shot that shows where it lands), and an end where it stops or breaks.
  Things do not appear already stuck in a wall.
- **Vehicles and their victims.** Put the victims in the vehicle's path (on the rails, within its width), work out
  when its front reaches each one from its motion (`SKEL_HIT`), and throw each one from that moment: an arc over
  the vehicle, a tumble while airborne, a landing and a slide, beyond where the vehicle stops. A victim off the
  rails, or beyond where the cart stops, cannot be hit by it.
- **Cover is a real object.** Characters taking cover crouch behind something solid between them and the shooter
  (the tunnel's posts), and the shots land in it.
- **No teleporting.** A character who must be somewhere else by a line gets there on screen: the twins sprint to the
  posts between "Skeleton archers!" and the first arrows, instead of jumping 7 m in one frame.

## 7c. Props look the same all the way through

A prop the story returns to (a door, a gate, a statue) must look the same each time, apart from what the story does
to it on screen (cracked, mended, opened).

- **A picture painted across two boxes**: each box's face is seen with its own left and right. On a box's front
  (−z) face, +x is on the viewer's left, so the box on the −x side shows on the viewer's right from the front: it
  must carry the right half of the picture there and the left half on its back (`ironDoor`: the golem was split
  in two, its halves swapped, on the door's front, and whole on its back).
- **Lights a prop carries** (glowing gems) must not recolour the whole prop at night: a glint, not a wash.
- Render the prop straight on from every side it is seen from, in each scene's light, and compare.

## 8. Workflow and checks

1. Study a reference when the user gives one (section 9). Write the beats; budget the time (`pause`).
2. Map the set; list solid props.
3. Write the fighters' paths and blows; run the choreography tests (reach, spacing, props, clear lines, the end
   positions, shot lengths): `node scripts/test.mjs --files tests/<fight>.test.js`.
4. Wire it into the film: impacts, poses, auras, effects, sound, shots. Keep the scenes around it consistent (the
   heroes' and villains' positions handed over, beams aimed at the new places).
5. A pose study of every heavy blow and clash (`film-pose-study.mjs`): side and top views at the wind-up and at
   contact. The wind-up shows the striking shoulder drawn back; the contact shows it driven through, the fist on the
   target's front, the other arm back, the legs in a stride, and the two bodies apart.
   Stills of every second with `probe-film.mjs` (cine off), tiled into one sheet with ffmpeg `xstack`; look at every
   frame. Then stills with `cine` on for auras and lighting.
6. `check-film-solids.mjs` over the scene and its neighbours: `clean`. `check-film-shots.mjs`: no new problems.
7. A preview clip (`--query=cine=off --from --to`), a contact sheet of it at 3 frames a second, then watch it.
8. Fix, and re-render only what changed with `--redo`.

## 9. Studying a reference video

- The user may download it (`yt-dlp`); keep it under `outputs/references/` (never commit or deploy video).
- `ffmpeg -vf "select='gt(scene,0.12)',showinfo"` for cuts (it undercounts under motion blur; check with sheets),
  `fps=2,scale=320:-1,drawtext=...,tile=6x7` for contact sheets (give `drawtext` a `fontfile` on Windows), full-size
  key frames with `-ss <t> -frames:v 1`.
- Without a file: a YouTube tab in Chrome can be read frame by frame by drawing the `<video>` to a canvas from the
  page (seek, wait for `seeked`, `drawImage`), tiled into sheets and shown in the page for screenshots.
- Gemini can watch a local clip through Antigravity: cut a 720p clip into an empty folder and run
  `agy -p "<what to describe>" --model gemini-4-argon-high --sandbox` there; it reads the file with its own tools and
  needs no command permission. Ask it to say first whether it saw the frames: without the file it only reads the
  page and will describe generic technique instead.
- Take the craft, not the content: no characters, designs or shots copied.

## 10. Mistakes made once (do not repeat)

- The first fight was three identical dash-punches at one spot: no wind-up, no reaction, no knockback, no rhythm.
- Cameras at 3 m from 3 m fighters: torsos filling the frame.
- Punches thrown with the shoulders turning the wrong way (the twist's sign reversed), no whole-body turn, and fixed
  lunges that left the fighters inside each other's reach: two bodies bumping chests instead of a fight.
- Shockwave rings 4.5 m wide and opaque.
- The fight staged next to a free-standing door: fighters and a blast went through it while it stayed whole.
- A laser fired through a rubble pile; a villain standing with an arm in a block; a villain lying face-down with
  his arms in the ground; the blown-away villains flying through the palace on a shallow arc; a child walking
  through a pillar on the way to the King. All found by `check-film-solids`, none visible in a handful of stills.
- Auras far too bright under bloom.
- The iron door's golem painted with its halves swapped on the door's front, and its gems' lights turning it teal.
- A king's sword chopping beside a child instead of between the two; its tip sliding 60 cm along the floor while
  "stuck"; skeletons standing off the rails yet bowled over by the cart; arrows found already in the wall; children
  jumping 7 m in a frame to take cover.
- A helper named like an imported constant (`S` is the director's "facing south").
- `ffmpeg` not on the shell's PATH: renders fail at the encode; set `FFMPEG_PATH`.
