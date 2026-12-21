# Creating an annotated story: from a plain story to a plan a builder can follow without guessing

A film is made in three steps:
1. **`STORY.md`:** a plain story. Who, where, what happens and in what order. No cameras, no skills, no code.
2. **`ANNOTATED_STORY.md`:** the implementation plan written from it. In time order, every shot gets:
   - its camera;
   - what is in view;
   - who is in focus, doing what, with what face;
   - which skill stages it, and with which calls;
   - what must be on the frames before it counts as done.
3. **The build:** a builder who reads the annotated story, and the guides and code it points to, and nothing else.

This guide is for whoever writes step 2.

The user, 2026-12-01: "based on the high level description like 'the archers start to shoot arrows at the enemies',
create detailed implementation plan regarding what would happen in time sequence, and in each time snapshot what camera
shot should be used, what should be in the view, who should be in focus with what kind of facial expression if
applicable, what skills should be applied here, etc. Basically all information that is necessary for the builder to
build the results accurately. This implementation plan can have pseudo code or any form of text structure if you think
that can help the implementation."

**The test of a good annotated story:** a builder who has never seen an earlier version of the film builds it shot by
shot, and never has to invent a place, a time, a camera, a face or a call. Where it had to, the plan failed. The builder
writes each such point in its delivery, and the next plan learns from it (section 9).

## Where this guide comes from

- **The first two annotated stories** (Fable 5.2 xhigh, 2026-12-01):
  - `film/guides/tests/MAGIC_VFX/ANNOTATED_STORY.md`: The Battle of Reedford, 49 shots, 66.9 s;
  - `film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md`: The Hammer and Anvil, 46 shots, 54 s.
  Both are models of the form. Read one before writing.
- **What the first builder of a plan found wrong or missing:** `outputs/skill-tests/magic-vfx/annotated/DELIVERY.md`,
  "Where I departed from the plan" and "What the plan lacked or got wrong".
- **The builds the user asked for next (2026-12-01):** Opus 5.5 xhigh builders who may not read the old film at all
  (`outputs/skill-tests/*/annotated-opus/DELIVERY.md`). They show what a plan must carry by itself. Add their findings
  to section 9 when they land.

---

## 1. Before you write: what to read

1. **`STORY.md`,** twice. List every beat it names: every action, every person, every object, every outcome. Each beat
   must end up in a shot, or in the decisions table (section 3.2) with the reason it was cut.
   - **Every line of dialogue gets a "shown" entry** (`STORY_CONSISTENCY.md` rule 15): the scene the picture cuts away
     to while the line tells of a deed, a place, a plan, a promise or a past event, and the test scene it is copied
     from; or "the speakers", with why the line is about them. Episode 2's clip 11 is the model: under the duke's "I
     share food and silk with my captains", the duke handing them out in the storehouse.
   - **Every important person and place on screen for the first time in the episode gets its caption** (rule 16): the
     text in both languages, and the shot and seconds it shows on (`labels`).
2. **The user's standing rules for films:**
   - `film/README.md`: the first rule, the general guidelines (with guideline 5, every check before a render) and the
     skill table, and the guides of the skills the story uses;
   - `film/guides/SKILL_BUILDER_CRITIC.md` section 6.4, the look-for list: every fault a critic or the user has found;
   - `film/guides/CAMERA_SHOTS.md` sections 17 (slow motion), 19 (a sword fight seen close), 20 and 20b (two hosts
     meeting, the big view) and 21 (five in focus, all sharp, five a ceiling, an attack shown by the camera);
   - `film/BUILDER_CRITIC.md` for a movie;
   - the user's notes on earlier versions of the same story (`film/guides/tests/<TEST>/user-notes/round-*.md`; their
     screenshots stay in `outputs/skill-tests/<test>/round-*/user/`).
   The plan carries every one of these rules into the shots where they can be broken (section 7).
3. **The skills,** each guide's "Known limits" first:
   - `SWORD_FIGHT.md`, `ARCHERY.md`, `HORSE_RIDING.md`, `BODY_ACTING.md`, `FACIAL_ACTING.md`, `CAMERA_SHOTS.md`,
     `CINEMATIC_LOOK.md`;
   - the scene skills (`ARMY_RUSH_BATTLE.md`, `MAGIC_VFX.md`);
   - `THEATER_MODE.md`, "Keeping the frame rate".
4. **The skills' tests, as films and as code:**
   - the routing table `film/references/skill-tests/NOTES.md`, "Find a Reusable Scene by Movie Situation";
   - each skill's `NOTES.md`: scenes S1, S2, ..., with their time windows in `frames30/t<ms>.jpg`;
   - the code that stages them: `src/cinema/skillTests/swordFight*.js`, `archery*.js`, `horseRiding*.js`,
     `horseArchery*.js`, `bodyActing*.js`, `cameraShots*.js` (with `cameraShotsAttack.js`), `crowdShots*.js`,
     `facialActing*.js`.
   You cite these by file and line (section 4).
5. **The engine's signatures,** read in the code, not from memory:
   - `cineArmyBattle.js`, `cineArchery.js`, `cineArcherShot.js`, `cineSwordFight.js`, `cineActing.js`, `cineRide.js`;
   - `cineMagicFx.js`, `cineCamera.js`, `cineShots.js`, `cineCrowdShots.js`, `cineLook.js`, `cineFaceAct.js`;
   - `cineCompact.js`, `claudeDirector.js`, `claudeStage.js`.
   Where a plan gives a number to a parameter, it must be that parameter's real name and sense (section 5.1).
6. **The stage and the cast** the film uses (a field module, a cast module): their coordinates, ground heights, who can be
   built and how.

**Whether the plan may lean on an earlier film of the same story.** Decide it at the start, and say it in the plan's
first lines.
- **A standalone plan** (the default, and what the user asked for on 2026-12-01: "tell the agent explicitly to not look
  at existing theater mode implementation and do the implementation just follow the annotated story"):
  - it never says "copy file X" or "as the current film does";
  - it carries the content itself: the places, the routes, the times, the lens numbers, the beats;
  - it may point to the engine, the closed skills' tests, the stage and the cast, which are general.
  The first two plans said "start from a copy of the current film's files". The builders then copied, and the build
  measured the old film, not the plan.
- **A plan written as changes to an earlier build** is allowed only when the user asks for one. It names each change (C1,
  C2, ...) and says which files the builder copies. It is not a test of the plan.

---

## 2. Scratch tools: numbers come from probes, not from guesses

A plan is written without a browser, but not without measuring.
- **Write small node scripts** under `outputs/<theme>/<test>/annotated/`. They:
  - lay out the cut list and the clocks;
  - run the battle plan forward;
  - compute where each figure stands at each beat;
  - project points through a lens to see where they land in the frame.
  The army plan's `hammerAnvilPlan.draft.mjs`, `probe.mjs` and `probe2.mjs` are the model; so is the magic plan's
  `newcut.mjs`.
- **Every number in the plan is either measured** (by a probe, or read from a closed test's code or frames), **or marked
  NEW**, with the rule the builder uses to settle it on box figures (section 5.3).
- **Say in the header** which tools produced the numbers, and that nothing was seen on a rendered frame.

---

## 3. The document's shape

The two first plans share this order. Keep it: a builder finds things where it expects them.

### 3.0 Header

- What the file is, and what it was written from (`STORY.md`, the rules, the dates).
- **What was seen and what was not.** For example: "Nothing below was built or seen; every lens number is measured or
  marked NEW."
- **The notation**, once:
  - `f12` is the 12th frame of a shot, counted from `f0`;
  - `F642` is a film frame at 30 fps;
  - `B 17.77` is battle time, where the battle has its own clock;
  - coordinates are `(x, z)` with their directions (metres east, metres south), and heights above the floor (`G0`);
  - bearings are measured from a stated axis and turn a stated way.

### 3.1 Read-first rules

- **The files to make:** each name, the page, the bundle folder, the output folder.
- **What is imported read-only** (the engine, the closed tests), and what must not be touched (another builder's
  files, the episodes).
- **The process rules:**
  - every page load through `heavy.mjs`;
  - no page checks before the user has seen the bundle (`SKILL_BUILDER_CRITIC.md` section 5);
  - "where this plan and the code disagree on a signature, the code wins; say so in the delivery" (the army plan's rule
    7).

### 3.2 Decisions and interpretations

A table: what the story says, what the plan does, and why. Every gap in the story is closed here, once:
- where someone stands;
- what the light is;
- how long the film is;
- what a vague verb means ("marches" is a 3 m/s run behind boards, then a hold, then a charge);
- how a physical limit is met (a volley in three legs, section 4.4).

The builder never has to read the story to settle a doubt.

### 3.3 Globals

One subsection each:

| Subsection | What it holds |
| --- | --- |
| Film | length, fps, the story's options (`noTitle`, `fadeIn`, `fadeOut`, `lens`, `posterTime`), captions and lines |
| The field | its module, the floor height, the directions, a map in words or ASCII, where every unit and every named figure stands at the start |
| The light | the sun as a vector and in degrees (bearing and height), the look and its numbers, every source an effect adds, and **a table: whose faces, which way they face, where the lens must stand, what lights the face, which shots.** The lens's side for every close shot follows from this table (section 4.6) |
| The clocks | film time and scene or battle time; every slow motion (its frames and rate); the function from one to the other; what runs on which clock (the camera and the sound on film time, everything in the scene on scene time) |
| The armies | units, counts, formations, routes with keys, speeds (a run is 5.6-6 m/s, a gallop at the horse kit's speed), the key events with their battle times, and who is alive at each hand-over (section 4.5) |
| The cast | every figure the camera reads: its builder function, its costume, its acting face (the `look` parameters), what it holds and in which hand, its horse (one table of sizes and coats: `HORSE_RIDING.md`) |
| Faces | the rule (every figure in focus wears the acting face of `FACIAL_ACTING.md` unless designed without one) and how the faces are driven (a `faceScript`, section 6) |
| Arrows | for each volley and each single shot: launch speed and angle, arrival speed and angle, what each arrow sticks in, and where (section 4.4) |
| Effects | each effect, its time, its place, the light it gives as a declared source |
| Focus | what "readable" and "sharp" mean in numbers (a head of 40 px or more at 1080; the few blurred by 1 px or less); how the soft band is kept soft (distance behind the band, the stop, `keepOut`); five a ceiling, not a target |
| The draw budget | how many full figures a shot may hold (`THEATER_MODE.md`: 700 draws a shot, 60 a figure), and what is compacted |
| Sound and captions | what each act's caption says; the lines and their speakers |

### 3.4 The shot list

One table:

| # | id | Frames | Film s | Story beat | Model scene (skill, S-number, its time in its test) | In focus | keep / restage / NEW |
| --- | --- | --- | --- | --- | --- | --- | --- |

- Every beat of `STORY.md` appears in the "Story beat" column. Number the beats in `STORY.md` (I.1, I.2, ...) and cite
  them.
- Lengths follow the skills: battle shots 1.5-2.5 s, a sword fight seen close 0.3-0.8 s a shot, a big view about 2.7 s.

### 3.5 One block per shot

This is the heart of the plan. Section 4 says what goes in each field.

```
#### 11 · `behind` · 16.900-18.900 · F507-567 · behind the boards; a comrade is hit (NEW)
- Model:       ARCHERY S4 `rain` and `peek` (frames30/t016133-t018567); staged across the frame as BODY_ACTING S1's five
- Camera:      the helper, its position, look-at, fov, roll, the move by frame, the stop, the light's side; NEW: the search rule
- In view:     foreground, the few, the band, the edges; what must stay out of the frame
- In focus (n): a table (who | where | in the picture | what he does, frame by frame | face)
- The band:    who is behind, doing what, soft by what
- Effects and arrows: each one's launch, flight, arrival, what it sticks in, on which frame
- Done when:   what must be on the frames
```

### 3.6 Data and pseudo-code

- **The cut list as code.**
- **The events and the shot each must fall in** (a table of windows: an engine event and the frames of the shot it must
  land in). A study checks it without a browser.
- **The faces as data** (section 6).
- **The set pieces at a glance:** for each close shot, its few and their marks.
- **One frame, in order:** what is posed first and what last. Bodies, then held things, then mounts, then arrows, then
  faces, then the lens.

### 3.7 The side-by-side sheets

For every close shot, the film's frames and the model scene's frames at the same moment of the action: the draw, the
release, the contact, the fall. `film/scripts/parity-sheets.mjs` makes them.

### 3.8 The build order

- What the builder makes first, what it probes on box figures before the first bundle, and when it loads a page.
- **One `heavy.mjs` hold for a whole cycle** (the build, its frames, its sheets): three separate jobs waited 46 minutes
  for slots on 2026-12-01.
- If time is short, which acts come first. A shot left out is better than a shot below its skill.

### 3.9 The user's list against this film

A table: each of the user's notes, word for word, and the shots where it could come back in this film (the army plan's
section 6 is the model). The builder walks it before delivering.

### 3.10 Inventions and risks

- **Inventions:** everything no skill has, each with why, and kept as small as written. The builder copies them into the
  film's `INVENTIONS.md`.
- **Risks:** each with what to do if it happens, so the builder has a fallback, not a guess.

---

## 4. What goes into each shot

### 4.1 The model scene, and its code

- **Route the beat through the routing table** (`film/references/skill-tests/NOTES.md`) to a model scene. Give:
  - the skill and the S-number;
  - its time window in `frames30/`;
  - the lines of the test's code that stage it.
- **"Stage from the model, by the model's own calls"** (the army plan's rule 4):
  - keep the model's lens, fov, timing and choreography;
  - change only the place, the people and who wins.
- **Where a closed test has a function that stages the whole scene, name the function.** For example:
  - `swordFightMoves.createMoves` for a sword fight's acts;
  - `cameraShotsAttack.createAttack` for the bolt and the fire;
  - `archerShot` for the hero's shot;
  - a `cineCrowdShots` case for a big view.
  Don't re-describe the scene in prose.
- **Common beats and their models:**

| A beat of the story | Model scene | The calls |
| --- | --- | --- |
| a line-up, a group waiting, five filling the frame | BODY_ACTING S1 | `A.lineup(5, seed, { bases, kinds, looks, arms, carry })` (`bodyActingMoves.js`) |
| an order given with a weapon | BODY_ACTING S2, S3, S7; CAMERA_SHOTS S4, S5 | `reach`, `pointArm`; a low hero lens |
| a rank of archers ordered and loosing | ARCHERY S3 | `createArcher`, `rankOrder(n, { order, since })`, the rank's lens |
| arrows from the sky onto a shield line; a man peeks over his rim | ARCHERY S4 (`sky`, `rain`, `peek`) | `flightArc`, `stick` with `bodyBox` or a board's box |
| one archer's shot in slow motion | ARCHERY S2; CAMERA_SHOTS S13 | `archerShot` (`cineArcherShot.js`) |
| a kneeling line seen in profile | ARCHERY S7 `line` | a long lens with a rack |
| two swordsmen sizing each other up | SWORD_FIGHT S2 | the test's circling guards and its lens |
| an exchange of cuts and parries; a bind | SWORD_FIGHT S3, S4 | `standCut(attacker, cut, target, { on, parry })`; `twoSharp`; `FIGHT_PACE` |
| a cut on a board; a bash; a kick | SWORD_FIGHT S6, S7; CAMERA_SHOTS S18 | `standCut(..., { on: 'board' })`; the board lens, 40-60 degrees off the board's face |
| a duck under a cut; the blow that decides | SWORD_FIGHT S9, S10 | the test's `duck5`, `cut5`, `slow5`; `finisherSlowMo`; `collapse` |
| riders starting, galloping at the lens | HORSE_RIDING S5, S9 | the test's `start`, `ahead4` lenses; gaits from routes |
| two riders meeting; a blow from the saddle; a man thrown from his horse | HORSE_RIDING S10, S11, S12 | `closing6`, `face6`, `pass6`, `fall6`, `on6`; `unseat` |
| a horse-archer drawing over the gallop | HORSE_RIDING S7 | `draw3` |
| a blast, a bolt, a volley landing among many | CAMERA_SHOTS S19-S23 | `createAttack`; one face in slow motion; the landing |
| a big view of a host doing one thing | CROWD_SHOTS S1-S12 | `CS.passAndRise`, `turningWide`, `overTheMass`, `flight`, `craneInto`, `fleeing`, `advancing`; then the switch to five |
| a face reacting, an order shouted | FACIAL_ACTING S1-S4 | `faceScript` beats (section 6) |

- **Where no skill has what a beat needs,** say so, invent as little as possible, and list it under inventions (3.10).

### 4.2 The camera

- **Name the helper,** with every number:
  - `frameFor`, `twoSharp`, `impactCam`, `fewSharp`, `whipIn`, `fightWhip` with `whipSmear`;
  - a crowd case, `archerShot`, `pushIn`.
  Give the position, the look-at point, fov, roll, how it moves (keys at frames), and how the stop is found.
- **Write reusable lens recipes once in the globals** and cite them by name. The army plan's R5 ("five on one band"), R1
  ("one face"), RB ("a big view") and RF ("a fight seen close") are the model.
- **The light decides the side.** Every close shot's lens stands where the light falls on the faces it shows (the light
  table, 3.3). Never behind a striker; a board is filmed from its face's side; nothing stands between the lens and a face.
- **Never still:** a push, a truck, a travel, a crane. A big view moves on every frame, with no ease at either end.

### 4.3 Who is in focus, and what each one does

- **The rule:** at most five figures readable, all sharp. As many as the moment has, up to five ("five is a ceiling, not
  a target": the user, 2026-12-01).
  - A lone figure is right only where the story isolates him, and the shot block says why.
  - Never a few alone on an empty field: the soft band of their own side is always behind them, moving.
- **For each of the few, one row:**
  - who;
  - where: coordinates, facing, standing, kneeling or mounted;
  - where in the picture: left, middle or right, and the distance from the lens;
  - **what he does, frame by frame:** `f6-f14 rises to look over his rim (anticipation 4, strike 8)`, with the call that
    does it (`A.swing` and its plane, `standCut`, `A.collapse(kind)`, `A.dodge(kind)`, a `rankOrder` slot, `unseat`);
  - his face (section 6).
- **Every figure the shot draws gets a row,** even one who only waits. In the first build a man in the frame whom the plan
  gave nothing did the wrong thing at the worst moment.
- **No two of the few on one line of sight:** state their spacing in the picture (more than 1.2 head-widths apart on
  every frame).
- **Nobody calm after an attack, nobody idle,** and every swing meets a blade, a board or a body, or a man seen to dodge
  it.
- **Each figure in one place in one act:** a man braced in one line cannot stand in another line 1.2 s later. Give the
  second role to another man.

### 4.4 Arrows and effects: physics that holds

- **Real speed:** 45-60 m/s out of the bow.
- **Real angles:** 38 degrees up or more out of the bow; 40 degrees down or more onto a shield line.
- **One arc cannot do both over a short range.** Falling 45 degrees at 48 m/s needs about 235 m of range. Plan the volley
  as legs across cuts:
  1. out of the bow, steep;
  2. small in the sky;
  3. down onto the boards, steep;
  each a real arc in its own shot. Say which leg each shot shows.
- **Every arrow ends IN something:**
  - a board's box;
  - a `bodyBox` part: low in the chest or the belly, never high, so that a steep shaft does not stand before the face.
    Set the seat on the side away from the lens;
  - the ground.
  Give the frame it lands on.
- **Boards under a falling volley are held level over the head, or tipped up toward the arrows.**
- **Effects:** each one's time, place, colour and light. The light is declared as a source of the shots it falls in.

### 4.5 The battle engine's outcomes

- **Run the plan forward in a probe and read what really happens:**
  - who is alive at each hand-over;
  - where each unit really is;
  - which events fall in which shot.
  The first magic plan planned "Chu's two halves breaking" from a broken centre. On the engine, the centre's rear ranks
  were two clumps of 10 and 8, and the outer blocks had not lost a man.
- **Give the event windows as a table** (3.6). The builder's study fails when an event leaves its shot.

### 4.6 Done when

A short list of what must be on the frames, each item something a person can see:
- "the five are sharp and apart";
- "one arrow 10 cm in the front of his chest, and it stays there through his fall";
- "he goes down where he stands, no frame in the air";
- "the four others answer on four different frames, with four different bodies and faces";
- "nobody but the struck man has his board down".

Avoid "looks good". Every user rule this shot could break is a line here.

---

## 5. Numbers a builder can trust

### 5.1 State every sign convention once

The first plan copied sign errors from the code as facts. `headPitch -.38` "looking up" bows the head, and
`headYaw -.42` "along the line" looks away. The builder found both on the frames and turned every one round.

In the globals, state the sense of every number the plan gives:
- positive `headPitch` is up, positive `headYaw` is to the figure's left, positive `lean` is forward;
- a bearing is measured from which axis, and which way it turns;
- a yaw of 0 faces which way.

If you are not sure, probe it (`tools/headpitch.mjs` in the magic build is the model).

### 5.2 Plan by picture, not by position

**Every NEW place typed without a picture was wrong in the picture** (the first build):
- a staff planted "behind her shoulder" stood behind her back from the lens;
- a lens put two heads one over the other;
- a closing lens showed only a fallen man's boots;
- a look meant for the field looked behind the man;
- a second arrow landed on top of the first.

The shots taken from a film that had been looked at were right.

For every new place:
- project it through the shot's lens (a probe) and say where it lands in the frame (left, middle or right, and its size
  in pixels);
- say what could hide it;
- for a figure, say which way its face is turned relative to the lens. A face turned more than about 45 degrees away
  hardly reads.

### 5.3 Mark what is NEW, and give the search rule

A NEW lens or place is a starting value. Give the rule the builder settles it by, on box figures, before the first
bundle. For example: "search within 1 m and 6 degrees until no two of the five heads are nearer than 1.2 head-widths in
the picture on any frame, no face is behind a hand, a board, a bow or another head, and nothing is cut by the frame."

### 5.4 Times in three clocks

- Give each beat as a frame of its shot (`f20`), the film frame where needed (`F567`), and the battle time where the
  battle runs on its own clock.
- Give the conversion, and say which clock each thing runs on. Lines and sounds are on film time.
- Mind the director's own limits. `claudeDirector` refuses two lines closer than 0.12 s, and fades out over 1.2 s unless
  told otherwise (the first build lost its last shot's ending to the default fade).

### 5.5 What the kits already decide

A plan must know what each kit owns, or it plans something the kit overrides. Found in the first build:

| The kit | What it owns |
| --- | --- |
| the archery kit | both of an archer's hands whenever his shot's beats play |
| `A.collapse('knees')` | ends face down, on an arrow in the chest; the kit bows the head 60 degrees, so a face that must read needs its head raised after |
| `A.dodge` | a swordsman's dodge, not an archer's |
| the effects kit | sets a shot's eyes every frame, and the last shot in a shaman's list wins, so a second shot overwrites his first eyes |
| the effects kit's glowing train | its arc is chosen by a variable only one director set |
| a new shot id | must be added to every list that names shots: the cut list, the lenses, the subjects, the focus table, the directors' shot lists, the live-camera list. Name them all, as the magic plan's 2.10 does |

Read the kit's code for what it holds before giving it a beat. When in doubt, write the interaction down as a decision.

---

## 6. Faces, as data

- **Every figure in focus wears the acting face** (`faceSkin` + `installActingFace`, `FACIAL_ACTING.md` section 2),
  unless designed without one (a mask, a visor, a covering helm: the user, 2026-12-01). The kit's simplified painted face
  is for copies too small or soft to read.
- **Write the faces as one `faceScript`:**
  - the cast;
  - the lines, with speaker, emotion, to whom, and the reactions at a time inside the line;
  - the wordless beats: time, who, emotion, look target, `snap: true` on the first beat after a cut.
  The magic plan's section 5.3 is the model.
- **Choose each emotion from what the character wants at that moment** (`FACIAL_ACTING.md` section 5):
  - `resolve` in guard;
  - `fury` on a strike;
  - `pain` when hit;
  - `fear` when thrown;
  - `alarm` or `surprise` at an attack seen.
  A pose object of its own is allowed for one moment (the magic plan's `STRAIN` for a full draw).
- **Look targets are points, given once** as named constants: the enemy line, the sky over the volley, the fire.
- **The face reads only where it is lit and turned to the lens:** the light table (3.3) and section 5.2 decide that, not
  the face.

---

## 7. The rules every plan carries

Each must appear in the shots where it can be broken, and in the user's list (3.9):

1. **At most five readable,** all sharp (1 px or less at 1080). Five is a ceiling, not a target. Never a few alone on an
   empty field. The army is a soft band behind, moving.
2. **Every figure in focus wears the acting face** (masked figures exempt).
3. **Nobody fights air.** Swings, not thrusts:
   - a blade on a body drops a man where he stands;
   - only a kick, a bash or a heavy blow on a board throws a man;
   - only a hero fights on wounded.
4. **Arrows come down from the sky at real speed, IN what they hit.** Boards are held level or up under a falling volley.
5. **The close sword fights at the sword-fight test's level,** by its own calls and lenses: `FIGHT_PACE`, `twoSharp`,
   `fightWhip`, the finisher in slow motion.
6. **An attack among many is shown by the camera** (CAMERA_SHOTS S19-S23). The big view is only the crowd-shots exception:
   moving, no face readable, about 2.7 s, then the switch.
7. **The `natural` look,** faces lit, the sun not in the lens; no rim without a source behind.
8. **Riders at the horse kit's gallop;** soldiers run 5.6-6 m/s.
9. **What a hand holds is the right way round**; nothing passes through a body or a solid.
10. **Every scene at the level of the skill test it uses** (`film/scripts/parity-sheets.mjs`).

---

## 8. Process

- **Who writes it:** an agent at the strongest effort (the first two: Fable 5.2 xhigh, 30-50 minutes each), or the lead.
- **Where:** the plan next to `STORY.md` in the test's folder; its scratch tools in `outputs/<theme>/<test>/annotated/`.
- **What it may do:**
  - read everything in section 1;
  - run node scripts with no browser.
- **What it may not do:**
  - load a page;
  - edit `src/`.
- **The builder of the plan** builds in new files and its own bundle folder, follows the plan, and writes a delivery
  with:
  - every shot against its "Done when";
  - every departure from the plan, and why;
  - **what the plan lacked or got wrong.**
  That list is how this guide improves: add each new lesson to section 9.

---

## 8b. The plan lives with its code

The rule (the user, 2026-12-01; `film/README.md`, "From a plain story to code: the annotated story comes first"):
- **The annotated story comes before any code.** This holds for every movie, clip or test film built from a plain story.
  A story told in several clips has a `STORY.md`, an `ANNOTATED_STORY.md` and its code for each clip.
- **The plan and the code are one piece, always in sync.** In builder and critic rounds (`film/BUILDER_CRITIC.md`,
  `film/guides/SKILL_BUILDER_CRITIC.md` section 2):
  - the critic reviews both the code against the plan and the plan against the story and the rules;
  - the builder changes both in the same round.
  After a round the plan still says exactly what the code does.

## 9. Mistakes made once

From the first two plans and their first builder (2026-12-01):

- **A plan that says "copy the current film's files"** made the build a copy with changes, not a test of the plan
  (section 1).
- **Sign errors copied from the code as facts** (section 5.1).
- **New places and lenses typed without a picture** (section 5.2).
- **Kits' ownership unknown:** the archer's hands, the fall's face down, the dodge, the effects' eyes, the director's line
  gap and fade-out (section 5.5).
- **A figure in the frame with no row in the plan:** he did the wrong thing at the worst moment (section 4.3).
- **One man in two places in one act:** a bog-warrior braced in one line stood in another 1.2 s later (section 4.3).
- **The engine's outcome assumed, not read:** the planned rout was of a centre that was not broken (section 4.5).
- **A study that imports a module the plan forgot:** the copy's study read the old plan through a fourth import. List
  every import a copied tool has.
- **A fifth figure dropped by a list:** the fifth shaman's shot was never given to the effects kit. When the plan counts
  five, every list that should hold five is named.
- **Three `heavy.mjs` jobs for one build cycle,** 46 minutes queued: one hold for the build, the frames and the sheets.

From the first builder of the army plan (`outputs/skill-tests/army-rush-battle/annotated/build/DELIVERY.md`,
2026-12-01; 27 of 46 shots met their "done when", 19 in part):

- **Numbers measured on a battle the plan then changed.** Its event times came from a run without the passes the plan
  itself prescribes: once the passes were in, the events moved. Measure on the battle as planned (with every `scripted`,
  `passes` and `hidden` the plan adds), and say so.
- **Looks and lenses never held against the plan's own sun and bearings.** Several faces planned as lit were dark. For
  every close shot, compute the angle between the face, the lens and the sun (section 4.2), not only the lens's side.
- **Helper sizes that contradict the plan's own layout.** `frameFor` sizes were too tight for the band widths the
  same shot gave. Check that the frame holds the whole band.
- **Arrows planned where the lens cannot see them** (S08, S25). Project each arrow's leg through the lens that shows it.
- **One shot's marks standing in another shot's lane** (S39 in S41's). Check every mark against the routes of the shots
  around it.
- **Inventions under-counted:** six listed, thirteen needed. List an invention wherever the plan asks for something no
  kit and no test does, however small.
