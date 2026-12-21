# Blockyland Movies

How the Blockyland films are made, which engine a new film is built on, how to keep what the audience
hears and what it sees in agreement (a character who says "push!" has their hands on the door), and how to
find the places where they disagree before a 40-minute render does.

The general rules for story, voices, faces, sets, cameras, light and sound are in
[CINEMA_GUIDELINES.md](./CINEMA_GUIDELINES.md). The renderer, the bendy rig and the baked physics are documented
module by module in [CINEMA_RENDERING.md](./CINEMA_RENDERING.md). This file is the working guide that ties them
together.

---

## 1. The Movies page

The start screen's **Movies** link opens `movies.html`, a plain link that works before the game engine loads.
Each card plays its film in place from YouTube, with a deep link (`?watch=volume-layers`), the prompt that could
produce it, and a link to its live 3D preview.

- The films are hosted on YouTube. Each film's YouTube id is in `movieCatalog.js`.
- Rendered MP4s and posters go to `public/movies/`, which git ignores. Builds leave the MP4s out, and a card uses
  YouTube's thumbnail when its poster is missing.
- **The page changes only when the user asks and gives the YouTube link.** Never commit, push or deploy a video, a
  poster, voices or anything under `outputs/` or `public/cinema-*/` (see *Commit, push and deploy* in `docs/SHIPPING.md`).
- The catalogue uses Vite's base URL, so project-site deployments work too.

## 2. The films

| # | Film | Length | Engine | Files (`src/cinema/`) | Voices |
| --- | --- | --- | --- | --- | --- |
| 01 | 守株待兔 · Waiting by the Stump | 127 s | classic | `stumpLines.js`, `stumpStory.js`, `stumpSets.js`, `stumpFilm.js`, `stumpScore.js` | `public/cinema-stump/audio/` |
| 02 | 塞翁失马 · We'll See | 178 s | classic | `claudeLines.js`, `claudeStory.js`, `claudeSets.js`, `claudeFilm.js`, `claudeScore.js` | `public/cinema-claude/audio/` |
| 03 | 一层一层数体积 · Count Volume Layer by Layer | 338 s | classic, math overlay | `volumeLines.js`, `volumeStory.js`, `volumeSets.js`, `volumeBlocks.js`, `volumeFilm.js`, `volumeScore.js` | `public/cinema-volume/audio/` |
| 04 | The Agent Expedition (replication films) | 162–240 s | replay of real runs | `replicationFilm.js`, `replicationEdit*.js` | commentary |
| 05 | 309暗室续集 · Room 309: The Iron Door (in production) | 11:47 | **cinematic** | `ironStory.js`, `ironSets.js`, `ironCast.js`, `ironFigure.js`, `ironFilm.js`, storyline `IRON_DOOR_STORY.md` | `public/cinema-iron/audio/` |

- **01:** a farmer sees a rabbit knock itself out on a stump, drops his hoe and waits all season for another,
  while Auntie Li's wheat turns gold. At harvest he walks back to his hoe.
- **02:** on moving day Grandpa tells Mei the frontier-horse parable as a sepia storybook. A wagon wheel breaks,
  bad luck for little Bo and quietly good luck for Mei: "Bad luck? Maybe. We'll see."
- **03:** for ages 9 to 14. Counting blocks layer by layer, from 1 + 2 + … + N to ½·B·H, ⅓·S·H, ⅔πR³ and the volume
  of any pointy shape, ending at about 905 buckets for Bo's glass fish ball.
- **04:** a replication of arXiv:2610.22319 as a live esports broadcast. Squads of AI players (Sonnet, Haiku and
  Gemini in Blockyland; Gemini in Horizon, real Minecraft Java rewritten in Rust) survive a shared world. Pages:
  `replication-film-*.html`; run data in `replication/runs/` and `public/cinema-replication/`; the Horizon playbook
  is `replication/horizon/HORIZON_FILMING.md`. Agent Arena films follow `ARENA_FILM_GUIDELINES.md` instead of this
  file.
- **05:** Pipilu and Luxixi push open the fourth door of Room 309 and are pulled into the Iron Block World. The
  Iron King blames them for a theft, the portal is slammed and cracked, and with Old Vine, the Diamond Golem, Bull
  Demon King and his golden-eyed beast they find out it was Nappa and Raditz, train in the gravity room, and win the
  iron world back. Mandarin voices, Chinese and English subtitles. Page: `iron-door.html`. It is the first film on
  the cinematic engine and the reference for everything below.

---

## 3. Build every new film on the cinematic engine

The first three films use the classic stage: flat-lit, rigid Minecraft-style actors that slide between poses. New
films use the cinematic engine. It is opt-in, and each part is a separate module, so use all of them unless there
is a reason not to.

| What | How to opt in | What it gives | Iron Door uses it |
| --- | --- | --- | --- |
| Path-traced-style renderer (`cineRender.js`, `cineLens.js`) | `createStage({ cine: true })` | soft sun shadows, depth of field, motion blur, AO, bloom, grain, light shafts | yes |
| Physical lens | `story.lens = { fstop }`, `shot.lens = { focus }` | focus on the speaker's head, background falls off; rack focus with a function of `t` | yes (`fstop 2.8`, `focus: kidP` …) |
| Surfaces (`cineSurfaces.js`) | `meshWorld(stage, { surfaces: { pbr: true } })` | normal maps; iron and gold shine, dirt is matt | yes (the iron world is metal) |
| Bounce light (`cineGI.js`) | `bakeStageGI`, then `D.mount({ gi })` | caves and rooms go dark by themselves; sunlit walls tint what is near them | not yet |
| Bendy actors (`cineRig.js`, or the film's own rig like `ironFigure.js`) | `makeActor({ bendy: true })`, or a custom figure with `actor.poseFn` | elbows, knees, spine, IK; crouch keeps the soles planted | yes (`ironFigure.js`) |
| Baked physics (`cineBake.js`) | `createBake({ duration, from })`, `D.mount({ physics: bake })` | cloth with self-collision, spring-bone hair, debris that settles, ragdolls | the fight's debris and sparks (only the fight is simulated, and debris from fixed points needs no posing, so it bakes in under a second); hair and capes not yet |

### Why physics is baked

A frame must be a pure function of `t`: the exporter renders frames out of order, in batches, in fresh browsers, and
the studio scrubs backwards. A live simulation would give a different film each time. So `cineBake.js` poses the
whole film at 120 steps a second when the page loads, steps every simulation between those poses and records it.
Every frame, every motion-blur sample and every scrub then reads the record. The bake is deterministic.

This has consequences for how you direct:

- **Everything a simulation touches must be posed by `t` alone.** If a director reads state left over from the last
  frame (a "has the door opened yet?" flag), the bake and the render disagree. Derive every state from `t` in
  `reset(t)` or the director.
- **Give the simulation real colliders and the real ground.** Cloth and ragdolls take `colliders` (boxes on the
  body) and `ground: stage.groundAt`. A cape without the body as a collider passes through the back; a ragdoll with
  the wrong ground falls through the floor or hangs in the air.
- **Use physics where the eye expects it:** hair and capes that swing when a character turns or runs, debris when
  something breaks, a body that falls when it is hit. Anything that is supposed to be heavy and is animated by hand
  (a slammed door, a falling golem) should at least keep the timing of gravity: it starts slow and lands fast.
- **A ragdoll that gets up must get up on screen** (`until`). A body that pops upright between shots is a
  continuity error.

### The bendy figure

`ironFigure.js` shows what a film-specific rig needs, and `poseFigure(fig, q)` is the vocabulary a director poses
with: `x y z yaw`, `phase stride` (walk cycle), `lean spine twist`, `headYaw/Pitch/Roll`, `armL/armR [forward, out]`,
`elbowL/R`, `legL/R`, `kneeL/R`, `crouch kneel sit sitFloor lie fly squash breathe`. Positive arm `x` is forward;
positive knee folds back. Whatever rig you use:

- **Test the rig against geometry, not against itself.** `tests/ironFigure.test.js` measures where the hand ends up
  when the arm is raised forward, and that a crouch keeps the soles on the floor (read from the shin bones' world
  positions). Expected values are hand calculations in the test.
- **Learn its reach.** The kids' arm with the elbow at `.35` reaches about 0.6 m in front of the chest. That number
  is what decides where they must stand to touch something (see 4.2).

---

## 4. Consistent physics: what is heard and said must be what is seen

A film is two tracks that never check each other: the **soundtrack and subtitles** (the story's claims) and the
**picture** (positions, contacts, states of props). Every bug below was in *The Iron Door*'s first cut, and every
one of them was invisible in the code and obvious on screen:

| The line said | The picture showed | Root cause | The fix |
| --- | --- | --- | --- |
| "推！" (Push!) | the twins 3.6 m from the door; the camera in the back of Luxixi's head | marks chosen by eye; camera placed for the door, not for the actors | the twins stop 1.75 m from the door to talk, then step to 0.72 m with hands on it; the door swings away from them |
| the door opens, the light pulls them in | the door halves swung *toward* the pushers | hinge sign | `-open * 1.3` on the left half |
| a guard spots them | the guard appeared beside them | `at()` (stand) used where a walk was needed | the guard walks over, bends, and after Pipilu's answer walks back to the palace |
| "they ran back and the guards slammed the door" | the door was never open | the slam was only in the narration | the portal stands ajar first; the twins run for it from x 33; two guards shove it shut and it cracks |
| a chase through the town | the twins ran straight through the fight, then on top of an iron tree | path drawn through other blocking; `groundAt` returned the canopy | own path (x 35–36.4, z 47→39 over 11 s); `groundAt` climbs from below the ground to the first open block |
| "一大群铁傀儡来到人类世界" (a big crowd of golems) | three golems | the crowd was dressed for the camera of an earlier shot | more golems walk in up the street |
| the gems mend the portal | guards still standing around it | guards' exit not timed to the story | they leave before `n-gems` |
| skeletons shoot arrows | arrows vanished in mid-air | arrows never landed | they stick in the tunnel wall until the monster montage |
| Old Vine explains the two worlds | his face hidden behind Pipilu for the whole talk | the twins stood between him and the lens | the twins stand apart; the shot sees him between them |
| about 30 lines | spoken by someone out of the picture | wide shots held through dialogue | 33 singles on the speaker |
| no voice at all, only hiss | the film was rendered with no voices | `--tts=openai` given to the render script, which ignores options it does not know | `render-film.mjs` refuses a film whose lines are not all voiced |

The rules that follow from them.

### 4.1 Every claim has a picture

Read the script line by line. For each line, and each narration line, write down **what in the picture proves it**:
who must be where, touching what, facing whom, which prop is in which state. A verb of contact (push, hold, give,
hit, sit on, climb, open, slam, pick up) needs contact. A verb of motion (run, come, leave, follow, chase) needs
the motion on screen, at a believable speed, not a cut that teleports. A number ("a big crowd", "two gems", "the
fourth door") needs that number on screen. If the picture can't prove the line, change the picture or change the
line (`IRON_DOOR_STORY.md` lists the ten story changes made this way).

### 4.2 Contact is computed from the prop, not chosen by eye

Put every mark that has to touch something in terms of that thing's position:

```js
const DOOR_Z = -65.75, stand = DOOR_Z + 1.75, push = DOOR_Z + .72;   // directRoom in ironFilm.js
```

- **Reach:** the hands land where the rig puts them. With the arms raised forward (`armL: [1.5, ±.08]`, elbows
  `.35`) and a slight lean, a kid's palms are about 0.6–0.7 m in front of their feet. So `push` is 0.72 m from the
  door's face, not "about there". Check it once with a still from the side.
- **Talking distance and acting distance are different marks.** People stop, look and talk at 1.5–2 m, then step in
  to act. Two marks, and a short step between them timed to the line (`stepP` starts 1.1 s before `p-push`).
- **Facing:** derive yaw from the target (`yawTo(x, z, tx, tz)`, or `look: door309.group`), never a constant.
- **Feet on the ground:** every actor's `y` is `G(x, z)` (the set's `groundAt`), plus a deliberate lift for a jump,
  a fly or a pull. When you add a tree, a roof or an overhang, check that `groundAt` under it still returns the
  floor: the first version scanned down from the sky and stood Pipilu on a canopy.
- **The prop reacts the right way.** A door opens away from whoever pushes it; a lid lifts from its hinge side; a
  thing that is hit moves away from the hit. Write the sign down in a comment, because the camera rarely shows both
  sides at once.

### 4.3 Nobody teleports

- **An actor who is somewhere in one shot and somewhere else in the next walked there**, on screen or in time that
  the edit allows (walking is about 1.3–1.5 m/s; running 3–4 m/s; `stride` and `phase` must advance with the
  distance covered, or the feet skate).
- **`at()` / `still()` stands an actor; it does not move them.** Use it only when the actor has been there since
  the scene began, or arrived on screen. Arrivals and exits are `act()` with a `lerp` along a path and a walk cycle,
  as the guard in `directIron` does: come, bend, leave.
- **Exits are filmed or timed.** A character who must be gone (the guards before `n-gems`) leaves before the shot
  that shows the place without them, not at the cut.
- **Paths are planned against the other blocking.** Draw each moving actor's path on the set map with its time span
  and make sure two paths that overlap in space do not overlap in time (the chase and the fight did).

### 4.4 Cause comes before effect, and effects last

- **One event time drives everything about an event** (see *Physical continuity* in `CINEMA_GUIDELINES.md`):
  `const slam = t > X('n-slam', 3.2)` sets the door's state, the crack, the faces and the sound.
- **Anchor event times to lines, not to absolute seconds.** `X('n-slam', 3.2)` is "3.2 s after the slam line
  starts". Voices change length when they are re-recorded (the Mandarin ones are 0.23–0.55 s per character); a film
  timed in seconds drifts out of sync, a film timed to lines does not.
- **The precondition is on screen before the event.** A door can only be slammed if it was open (`ajar` from 1.5 s
  before the line); a gate can only be smashed if it was whole; a gem can only be placed if someone carried it there.
- **One list of impacts drives a fight.** In *The Iron Door* every hit is an entry in `IMPACTS` (time, place, strength):
  the baked chunks and sparks, the light at the hit, the shockwave ring, the camera shake, the screen flash and the boom
  in the soundtrack all read it, and the choreography is timed by the same constants, so a blow, its sparks and its
  sound cannot land at different moments.
- **The result holds.** Set every prop's state in `reset(t)`, which runs for every frame of every shot, so a later
  shot, a dissolve or a scrub back never shows the old state: `debris.visible = t > X('n-smash', -.5)`; arrows stay
  until the montage clears the tunnel; the crack stays until the gems mend it.
- **What flies lands.** Arrows, thrown things and broken pieces end somewhere visible and stay there (baked
  `debris` with a long `life`, or a hand-placed resting pose).

### 4.5 The camera is part of the physics

The camera is a body in the set too. It can be inside a wall, behind a head, or so close to an actor that a blurred
cheek fills half the frame, which is what the user saw in the push shot.

- **Place the camera after the blocking, from the speaker's head outward.** `fx(pos, look, fov)` with `{ focus:
  speaker }`, at least 1.5 m from anything that is not the subject.
- **Every line has its speaker in the picture,** unless the story wants them unseen (a voice from the dark, someone
  pulled into the light: exempt them by line id, as `both-whoa` is).
- **A wide shot that holds through dialogue needs singles.** Cut to the speaker for each exchange (*The Iron Door*
  gained 33).
- **Lighting follows the lens:** the key light is a child of the camera, scaled by the shot's distance (`keyed()` in
  `ironFilm.js`), so a close-up is not blown out and a wide is not dark.

### 4.6 The soundtrack is real before the picture is final

- Voice every line before blocking is final, because the layout comes from the measured durations. While lines are
  unvoiced, the story is a draft laid out from estimates (`story.draft`, each line's `est`).
- `node scripts/narrate-claude.mjs <film> --tts=openai` records the voices (`--tts` belongs to this script, not to
  the renderer). The film's `VOICES`, `STYLE` and `SPEAK` (`ironStory.js`) choose the voice and the acting per
  character.
- `render-film.mjs` refuses to render a draft (any line unvoiced) unless given `--draft` or `--preview`.
- Music and sound effects belong to the event times above: a slam's sound is at the slam's `t`.

---

## 5. Finding physics bugs

Three layers, cheapest first. Run all three after any change to blocking, sets or shots, and always before giving
the render command.

### 5.1 The automatic shot check

```powershell
node film/scripts/check-film-shots.mjs iron-door.html
```

It loads the film page headless and calls `window.pilot.checkShots()`, which samples every shot at five moments
(8, 30, 50, 70 and 92 % of its length) and reports:

| Problem | How it is measured |
| --- | --- |
| **the lens is covered** | an 11 × 7 grid of rays from the lens, 1.5 m long, against actors, prop groups and blocks; more than 12 % hits is a problem, and it names what is in the way (`luxixi 9, a block 3`) |
| **the lens is inside a block** | the voxel at the camera is solid |
| **the speaker is out of the picture** | the speaking actor's head, projected, is outside the frame (`|x| > .95`, `y` outside −.75….95, or behind the camera) |
| **the speaker is hidden** | a ray from the lens to their head hits another visible, opaque actor or prop, or a block, more than 0.3 m before the head |
| **an actor stands inside a block** | the voxel at hip height is solid (lying actors excepted) |
| **an actor floats** | their feet are more than 0.35 m above `groundAt` (declared flyers excepted: `nappa`, `raditz`, `bullSuper`, and rotated bodies) |

It ignores hidden objects (the raycaster does not, so `shown()` walks up the parents) and particles. It prints
`clean` and exits 0, or one line per problem with the shot name and time. *The Iron Door*'s first run found 51.

**Give every new film this check.** Copy `window.pilot.checkShots` from `ironFilm.js`; it needs the film's
`shots`, `cast`, `story`, `stage`, `groundAt` and the director's `headPos`. Name every actor (`actor.name`), so the
report says who is in the way, and keep the exemption lists short and explained.

### 5.2 What the check can't see, and how to see it

The check knows geometry, not meaning. It would have passed the first push shot once the camera moved: nothing
in it knows that "推" requires hands on the door. For contact, motion and counts:

- **Ask where everyone is.** `window.pilot.renderFrame(t)` then `window.pilot.where()` returns the camera and every
  visible actor's position as JSON. In the browser console on `iron-door.html`, or from a small Playwright script,
  print it at the start and end of every contact line and compare the distance with the reach (4.2): a pusher more
  than 0.8 m from the door, a giver more than an arm's length from the receiver, is a bug.
- **Look for jumps.** Sample `where()` every 0.25 s across a scene: any actor who moves more than 1 m between
  samples without a walk cycle (or more than 4 m/s with one) teleported or skated.
- **Stills at the line.** `node film/scripts/probe-film.mjs iron-door.html "samples=4" <t1,t2,…> <outDir>` saves frames
  at exact times without a render. Take the start, middle and end of each line you are unsure of, and look at them
  with the line beside them.
- **For a new kind of contact, add it to the check.** If a film has many pushes, gives or sits, give its lines a
  `touch: ['pipilu', 'door309']` field and make `checkShots` measure the hand-to-prop distance during those lines.
  A rule that broke once will break again.

### 5.3 Review the key frames against the script

```powershell
node film/scripts/film-keyframes.mjs iron-door.html irondoor --samples=12
```

It renders the film's `window.pilot.keyframes` (`[id, t, title]`, 30 for *The Iron Door*) to
`outputs/iron-door/civ-irondoor-keyframes/`, and `story-review.html?set=irondoor` shows them beside the storyline. Choose key
frames at the **moments of contact and change** (the push, the light, the slam, the gems, the transformation), not
at the establishing shots: that is where the picture and the line disagree. Read each title against the frame and
ask the question from 4.1: what in this picture proves the line?

### 5.4 Review the whole film as a comic

```powershell
node film/scripts/film-comic.mjs iron-door.html irondoor              # all panels (--only=<line id>,... to redo a few)
```

One full-quality still for every line (and for every shot with no line), taken in the middle of the line, with the
speaker, the Chinese and English text and the shot check's problems beside it, plus the film's own soundtrack. It
writes `outputs/iron-door/irondoor-comic/index.html`, which opens by double-click (no server). **▶ Play animatic** plays the
soundtrack and holds each picture until the next one, so the whole film can be heard and seen in its real timing;
each panel's ▶ plays that moment. Notes typed on a panel stay in the browser, and **Copy notes** puts them all on the
clipboard, by time and line id, to paste back to the agent. It takes a fraction of a render (stills only), so run it
after every round of fixes, and judge voices, framing and blocking there before rendering video.

### 5.5 Before giving the render command

1. Every line voiced (`narrate-claude.mjs … --tts=openai`); the story is not a draft.
2. `check-film-shots.mjs` says `clean`.
3. Contact lines and chase scenes checked with `where()` or stills.
4. Key frames re-rendered and read against the script, and the comic watched as an animatic.
5. The film's tests pass: `node scripts/test.mjs --files src/cinema/ironFigure.js` (or the film's rig).

---

## 6. Making a film, step by step

1. **Story.** Write the storyline as a file next to the film (`IRON_DOOR_STORY.md`): the plot, the cast and voices,
   the bilingual script by chapter, the changes made to the source and why. Show the user the script and key frames
   before any render.
2. **Lines** (`<film>Story.js`): `[id, scene, who, zh, en, pause]`, with voice personas, moods per scene and acting
   notes. Line ids are the film's clock (`X(id, k)`).
3. **Voices:** `node scripts/narrate-claude.mjs <film> --tts=openai`. They land in `public/cinema-<film>/audio/` with
   a `manifest.json` of measured durations, and the story lays itself out from them.
4. **Sets** (`<film>Sets.js`): build the world with `G0`, return `groundAt`, and keep each site's key coordinates in
   one table (`SITES`) that the director reads.
5. **Cast** (`<film>Cast.js` on a bendy rig): new characters built for the film, matched to reference images when
   they are based on known ones. Name each actor.
6. **Direction** (`<film>Film.js`): one director per scene, everything a function of `t`, marks derived from the
   props (section 4), prop states in `reset(t)`, faces with `D.expressions`.
7. **Shots:** `shot(at, scene, name, cam, lens)`, a single on every speaker, sorted by time.
8. **Physics:** bake cloth, hair, debris and ragdolls (`cineBake.js`) for whatever should move by itself.
9. **Check** (section 5): shot check clean, contacts measured, key frames reviewed.
10. **Render** (in the user's terminal; a long render does not survive as an agent's background job).

## 7. Commands

```powershell
node scripts/narrate-claude.mjs iron-door --tts=openai          # voices (stump-claude, well-see-claude, volume-layers too)
node film/scripts/check-film-shots.mjs iron-door.html                # the shot check
node film/scripts/film-keyframes.mjs iron-door.html irondoor          # key frames → story-review.html?set=irondoor
node film/scripts/film-comic.mjs iron-door.html irondoor             # the whole film as a comic and animatic
node film/scripts/probe-film.mjs iron-door.html "samples=4" 12.5,40 outputs/iron-door/probe   # a few stills
node scripts/render-film.mjs --movie=iron-door --from=0 --to=60 # a clip (outputs/iron-door/iron-door/iron-door-clip.mp4)
node scripts/render-film.mjs --movie=iron-door                  # the whole film
node scripts/render-film.mjs --movie=stump-claude --preview     # quick low-quality pass
node scripts/render-film.mjs --movie=stump-claude --publish     # copy video and poster into public/movies/ (local only)
node scripts/check-movies.mjs
```

- The exporter uses its own Vite server, headless Edge and FFmpeg, on a fixed 24 fps clock however fast the machine
  is. It renders in batches of 1,200 frames, each in a fresh browser, and keeps finished segments, so the same command
  resumes a stopped render; `--fresh` throws the cached segments away.
- `--query=` passes page switches (`cine=off`, `samples=N`, `gi=off`, `physics=off`) and writes to a separate output
  folder, so a before-and-after pair never overwrites itself.
- Review frames, the storyboard, the soundtrack and the edit report go to `outputs/<theme>/<film>/`. Browser journey checks
  and screenshots go to `test-results/movies/`.

## 8. Shared toolkit

| Module | Role |
| --- | --- |
| `claudeStage.js` | Renderer setup, lights, block-textured props, authored voxel world, sky, mountains, clouds, path decals, looks |
| `claudeActors.js` | Player-model actors, pose rig, walk blocking, blinks, horse gaits; hands posing to `actor.poseFn` for custom rigs |
| `claudeFace.js` | 32×32 expressive faces and expression presets |
| `claudeDirector.js` | Voice validation, lip-sync, acting helpers (`act`, `still`, `headPos`), camera grammar, compositor, playback and export API (`window.pilot`) |
| `claudeSound.js` | Offline mixer: voices with ducking, instruments, derived foley, ambience |
| `cineRender.js`, `cineLens.js` | Cinematic renderer: soft shadows, depth of field, motion blur, AO, bloom, light shafts |
| `cineRig.js` | Bendy actors: elbows, knees, IK, squash |
| `cineBake.js`, `cineRagdoll.js` | Baked physics: cloth with self-collision, spring bones, debris, ragdolls |
| `cineGI.js`, `cineSurfaces.js` | Bounce light and sky occlusion; normal, roughness and metalness maps for blocks |
| `cineTracks.js`, `cineStudio.js` | The edit as data; the studio and free camera (`?studio` on any film page) |
| `cineMocap.js`, `mocapPage.js` | Motion capture from video (`mocap.html`) |
| `ironFigure.js` | *The Iron Door*'s figure rig and face painters; a model for a film's own cast |
