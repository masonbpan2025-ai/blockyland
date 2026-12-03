# Builder and critic for a movie

How a movie is reviewed and improved by a critic and a builder, clip by clip. A movie here is one episode, built as
Theater clips (`README.md`, "Making a movie clip by clip").

This is the movie's version of `guides/SKILL_BUILDER_CRITIC.md`, which is the process for a skill and its test. The
roles, the review's form and the shared machine are the same; this file says what is different for a movie. The user
asked for it on 2026-11-28, after the first build-critic over all 16 clips of *The Age of Broken Blocks* episode 1:
"as you can see there are many places where skill could have been used but not, or not used properly ... look for
issues like weird posture, too dark, unnatural body movement, etc, and most importantly, apply skills whenever
possible. The skills are very high quality and we must use them whenever possible."

## 1. The rule above the others: use the skills

**Every action, pose, shot, face, light, fight, ride and shot of an arrow in a movie is made with a skill from
`guides/` wherever a skill covers it.** The skills are closed by the user and are of a quality nothing written for one
scene will reach. A builder writes nothing a skill already does. A critic's first question about every shot is "which
skill should have made this, and did it?".

| Skill (guide in `guides/`) | What it makes | Its module | Its test |
| --- | --- | --- | --- |
| `BODY_ACTING.md` | every pose and gesture as a beat (anticipation, strike, a hold that lives, a settle): `act`, `reach`, `pointArm`, `idle`, `lineup`, `POSES`; swings, dodges, kicks, a body that goes down | `src/cinema/cineActing.js` | `guides/tests/BODY_ACTING/` |
| `FACIAL_ACTING.md` | faces that act line by line, listeners that react (`faceScript`, `installActingFace`) | `src/cinema/cineFaceAct.js` | `guides/tests/FACIAL_ACTING/` |
| `CAMERA_SHOTS.md` | the lens found for the subject (`frameFor`, `framedShot`), a move on every hold (`pushIn`), shot lengths, two-shots (`twoSharp`), fight pace (`FIGHT_PACE`), whips, slow motion, the archer's shot (`archerShot`) | `src/cinema/cineShots.js`, `cineCamera.js`, `cineArcherShot.js` | `guides/tests/CAMERA_SHOTS/` |
| `CINEMATIC_LOOK.md` | the light of every shot: `natural` by default, a named look (`blueNight`, `backlitFire`...) only on a very good match, with its sources declared; `side: 'face'`, `bounce` | `src/cinema/cineLook.js` | `guides/tests/CINEMATIC_LOOK/` |
| `SWORD_FIGHT.md` | two figures fighting with swords or shields: `swordKit`, `standCut`, parries, `whatBlowDoes`, `goDown` | `src/cinema/cineSwordFight.js` | `guides/tests/SWORD_FIGHT/` |
| `ARCHERY.md` | archers, bows, volleys, arrows in what they hit: `createArcher`, `rankOrder`, `stick` | `src/cinema/cineArchery.js` | `guides/tests/ARCHERY/` |
| `HORSE_RIDING.md` | the game's horse, gaits from a route, riders, getting on and off, falls: `createRideHorse`, `rideHorse` | `src/cinema/cineRide.js` | `guides/tests/HORSE_RIDING/` |
| `CHARACTER_SURFACE.md` | skin, cloth, hair, armour as clean pixels and bevelled pieces: `surfaceFigure` | `src/cinema/cineFigureSurface.js` | `guides/tests/CHARACTER_SURFACE/` |
| `STORY_CONSISTENCY.md` (a guide, no test) | what a line says is on screen when it is said (`SHOWS` claims), montages for lists | `src/cinema/cineStory.js` | `check-film-story.mjs --still` |
| `CHARACTER_DESIGN.md` (a guide, no test) | hair, the carry with the game's items, the turning head, rulers | `src/cinema/ironFigure.js` `CARRY`, `src/cinema/cineBodies.js` | `tests/cineCarry.test.js`, `tests/cineNeck.test.js` |

- **Each skill's test is the standard of what that skill looks like when used well.** Both roles watch the tests' Theater bundles
  (`watch-theater.cmd` in each bundle folder) before they start, and the builder copies the way the test's code calls the kit.
- **The tests at 30 frames a second: the samples and scene notes** (the user, 2026-11-28: "there are a lot of good materials in ARCHERY
  skill and they are very applicable, and I don't know why you don't use them. For example, there are archers marching
  and shooting, archers knee down and shooting, commander commanding group of archers, and arrow flying out ... create
  30fps sample for all skills in film\guides\tests\ ... and ask critic to look at them carefully and judge whether the
  movie actually used those skills as much as possible, especially those in the tests, and ask builder to use them as
  much as possible too"). Every closed skill's test is drawn at 30 fps in `outputs/references/skill-tests/<NAME>/`:
  `frames30/t<ms>.jpg`, contact sheets in `sheets/`, and a scene-by-scene reuse guide in
  **`outputs/references/skill-tests/<NAME>/NOTES.md`**, all indexed by movie situation in the master routing table
  **`outputs/references/skill-tests/NOTES.md`** (`film/scripts/theater-samples.mjs` draws the frames/sheets; the `NOTES.md`
  files break every test into separate reusable scenes `S1..Sn` / `N1..N7` with exact frame ranges, "when to use"
  triggers, code API calls, critic bars, and separated `BEFORE` anti-pattern controls never to copy). **Both builder and
  critic MUST consult `outputs/references/skill-tests/NOTES.md` and each applicable `<NAME>/NOTES.md` and use these
  skills and their reusable scenes whenever possible:**
  - **The builder**, before it builds, starts from `outputs/references/skill-tests/NOTES.md` ("Find a Reusable Scene by
    Movie Situation") and reads the `<NAME>/NOTES.md` + `frames30/` of every closed skill its clips have a place for,
    scene by scene, filling an **inventory** of every reusable scene (`ARCHERY` S1–S9: walking while aiming, the
    kneeling flank line, the captain's order, the arrows in the air, the shield wall & peek, the big target;
    `HORSE_RIDING` S1–S14: calm/quick mounts & dismounts, gaits, gallop at the lens, leaning turn, duck, abeam &
    Parthian shot from the saddle, troop wedge & wheel, joust, cavalry clash, cut from the saddle, bowled over, rear;
    `SWORD_FIGHT` S1–S10; `BODY_ACTING` S1–S17; `CAMERA_SHOTS` S1–S23 (S19–S23: an attack among many, at most five in focus: the caster alone, a bolt among five, a fireball followed to a white burst, one face in slow motion, the landing; S2, S3, S8 and S9 show 6–8 readable heads, over the five); `CROWD_SHOTS` S1–S12 (the camera-shots skill's second test, `CAMERA_SHOTS.md` 20b: the big view of a large group and the switch from it to at most five in focus, in four cases, each copied as a set: a host standing in its layout (S1–S3: a pass along the rank and an arc, a hard cut to one face, the three who lead), two hosts rushing (S4–S6: a turning wide along the gap, a cut to the grass and a runner across the lens, one man), horse after a rout (S7–S9: over the riders, a whip that lands on a face, one rider), a column on the march (S10–S12: high and off the road, a crane down with no cut, the three at its head)); `FACIAL_ACTING` S1–S4; `CINEMATIC_LOOK` N1–N7 &
    L1–L6; `CHARACTER_SURFACE` S1–S6) against the moment in its clips that could show it, and uses it there, called the
    way the test calls it (never copying any `BEFORE` control). A reusable scene with a place in the story and not used
    is a finding.
  - **The critic** reads `outputs/references/skill-tests/NOTES.md`, each relevant `<NAME>/NOTES.md`, and the 30 fps
    frames carefully before it looks at the clips, and judges whether the clips used the closed skills and their
    reusable scenes as much as possible: its review carries the same scene inventory (used as the test does / used below
    the test / not used though the story has a place / no place), holds each used scene's frames beside the sample's at
    30 fps, and uses the separated `BEFORE` controls as rejection baselines.
- **The game first** (`README.md`, "The first rule"): an item, a mob, a block or a horse the game has is the game's, never
  a look-alike.
- **What no skill and no game item has is written as little as it can be**, and gets a row in the movie's
  `INVENTIONS.md` saying why.

## 2. The roles and the round

**The annotated story and the code are one piece** (the user, 2026-12-01; `film/README.md`, "From a plain story to
code: the annotated story comes first"; how to write one: `film/guides/CREATE_ANNOTATED_STORY.md`).
- **The order:** a movie clip built from a plain story has its `STORY.md`, then its `ANNOTATED_STORY.md` (the implementation
  plan, shot by shot), then the code. A story told in several clips has the three for each clip.
- **The critic** reviews both. It says where the code is wrong (the picture does not do what the plan says), and also
  where the plan is wrong (a shot planned the wrong way, a beat of the story missing, a lens or a staging that cannot
  work, a rule the plan breaks).
- **The builder** fixes both in the same round, so they stay consistent. Every change to the code is written into the
  plan, and every change to the plan is built. The delivery names, for each fix, the plan's section and the code's
  file. A plan that describes code that no longer exists, or code that does what no plan says, is a finding.

- **The lead** splits the clips into groups (four groups of four clips for a 16-clip episode). It writes the brief
  (what is reviewed, the rules, the user's notes so far), starts the critics and builders, runs the heavy jobs, carries
  requests between groups, and shows the user each round.
- **The critics** review their group's clips and never edit code (section 3). **Each round has two, working apart**
  (the user, 2026-11-30: "each critic round should ask both Opus 5.5 xHigh and Gemini 4 Neon xHigh (called through
  antigravity subscription) to do two separate independent review and write their review output as REVIEW.md and
  GEMINI_REVIEW.md ... If Gemini ran out of usage limit then its review can be skipped"): Claude Opus 5.5 at `xhigh`
  writes `round-NN/REVIEW-<group>.md`; Gemini 4 Neon at `xhigh` (`gemini-4-neon-xhigh`, run by the lead with the
  Antigravity CLI `agy`) writes `round-NN/GEMINI_REVIEW-<group>.md`, its evidence in `gemini-critic/`. Both get the same
  brief (`round-NN/CRITIC-BRIEF-<group>.md`), neither reads the other's review before writing its own, and Gemini's is
  skipped when it is out of usage. How Gemini is started, and how the builder works from both reviews:
  `guides/SKILL_BUILDER_CRITIC.md` section 2 ("Two critics each round"). Example: `outputs/skill-tests/army-rush-battle/round-05/GEMINI_REVIEW.md`.
- **The builder** fixes its group's clips from the review (section 4).
- **One builder owns the shared kit**: the movie's cast, dressing, faces and sets, which every clip shows. It is normally
  the builder of the first group. Another group's need there is a request in its delivery, carried by the lead.
- **A round** is: the critics review (in parallel, one per group); then the builders build (in parallel); then the lead
  rebuilds every clip the kit changes reached. The user said how many rounds ("do 2 round of build-critic"); after the
  last builder round, the user reviews the clips.
- **Everything is recoverable from disk.** Each agent keeps "If I stop now" at the top of its review or delivery, current
  as it works, so another agent can take over when one stops (a usage limit, a closed window).

### Before the first round: the bars, the notes ledger, the hardest part

A model told only "make it better" improves fast and then stalls, turning the same knobs back and forth (section 7).
Before any critic or builder starts, the lead writes down what "good" means.

- **The bars** (`BARS.md`, beside the movie's clips):
  - For each part of a shot (bodies, faces, fights, held things, light, camera, story), the bar says what passes, the
    reference to beat, and how it is measured.
  - The reference is a skill's test bundle (the user closed it as good), a reference video's frames, or a still the user
    approved.
  - "Looks better" or "more realistic" is never a bar. A bar is a thing seen ("the speaker's face to the lens, 12-20% of
    the frame") or a number ("night mean at least 0.16, the reference's 0.21").
  - Then, clip by clip, the hardest part and its own bar.
- **The user's notes ledger** (`NOTES.md`, beside the movie's clips):
  - Every note the user gives on the movie gets a number (N-01, N-02 ...). It is kept verbatim, with its date, clip
    and film time.
  - A note is **closed only with a still that shows it fixed**, named in the ledger.
  - A change that goes against a note the user gave (a carry they chose, a look they rejected) is not made without
    asking them.
  - Every critic round checks every closed note again on current frames.
- **The user's notes become bars.** The lead never passes a note on as "make it better": each one becomes a bar, the
  skill that meets it, and the reference.
- **The hardest part first.** Each group proves its hardest part (most often what the user named) in one shot, seen in
  frames, before it polishes anything else. In episode 1 these were the melee on the sword kit and the night's light.
- **Models.** Every Claude agent runs on Opus 5.5 at `xhigh` (since 2026-11-27, `SKILL_BUILDER_CRITIC.md` section 2), and
  since 2026-11-30 each critic round also has Gemini 4 Neon at `xhigh` beside the Opus critic (section 2, "The critics").

## 3. The critic

### What it does

1. Reads the brief, this file, `README.md` (the first rule, the general guidelines), the guides of the skills its clips
   need ("Known limits" first), its clips' `story_brief.md`, the movie's `BARS.md` and `NOTES.md`, and the last round's
   deliveries. **It does not read the code of the scenes yet.**
2. Watches the skills' tests, to hold the clips to them: reads the master routing index
   `outputs/references/skill-tests/NOTES.md`, each relevant skill's scene-by-scene `outputs/references/skill-tests/<NAME>/NOTES.md`,
   and the 30 fps frames (`frames30/`, section 1) before it looks at a clip, checking that every applicable skill and
   reusable scene is used whenever possible.
3. **Watches first: frames only, as a viewer.** It draws frames of every clip (section 6): about every 1-1.5 s, and
   every 0.1-0.33 s through every action, blow, fall, ride, shot of an arrow and close dialogue. Then contact sheets,
   then full frames wherever something may be wrong.
   - It judges the clips as they are now built, never from older frames or from the code alone. A finding it could not
     see on current frames is marked "(confirm)".
   - It scores each shot 0-10 against its bars. The bar's reference counts as 8.5. The question for every frame is the
     user's: "would the user stop on this?".
4. **Reads the code second**, to name each fix: the skill, the function, the place. When it runs a check to settle a
   doubt, it runs it the fast way (`README.md`, "Running the checks fast": `--nodraw`, only the stretch in doubt).
5. Checks every note in `NOTES.md` on current frames: the open ones, and the closed ones again.
6. **Looks for a stall.** It compares this round with the last delivery's "Values changed". A finding that survived a
   builder round with only its numbers changed is a stall. So is a value moved back towards one it had before, and so
   is a shot whose score did not rise. It marks each one "stalled: change the method" (section 4).
7. Opens the cast and structure pages (`cast.html`, `structure.html`) for the figures every clip shows.
8. Writes its review (section 3, "The review").

### The patterns behind the user's notes

On 2026-11-28 the user watched the clips of *The Age of Broken Blocks* episode 1 and found thirty problems in one
evening (`theater_mode_clips/NOTES.md`, N-01 to N-30). Each is one case of a few patterns. The critic tests every shot
for every pattern. The builder fixes each by the method in its row, never by turning a number.

| # | The pattern | How it showed (episode 1) | What the critic asks of every shot | The method that fixes it |
| --- | --- | --- | --- | --- |
| 1 | **Typed by hand where a skill makes it.** A pose, a gesture, a walk, a crowd, a ride or a lens written as numbers in the film | The cocoa sip swung by a `sin()` (N-19); the horde moved by `lerp`, then standing (N-30); wolf riders on the film's own `ride()` (N-21); bows carried as poles (N-22); lenses typed into walls and heads | "Which skill's function moves this?" If the answer is numbers typed in the film, it is a finding | The skill's own call, as its test uses it (section 1) |
| 2 | **The action does not do what the words say.** The line names an act, and the picture shows something near it | "Sipping cocoa" with the arm over the head (N-19); "fell upon the walls" with the horde standing (N-30); "the burning sky" shown as an invented machine (N-28); "Jin rides!" on foot | Read the line, write down what bodies, hands, armies and things must physically do, then find each on screen | `STORY_CONSISTENCY.md`, and the action by the skill that makes it |
| 3 | **The face does not feel the moment.** The wrong emotion declared, a face at rest in action, a face that drops to rest after its line, a crowd that reacts alike | A smirk on a furious line (N-24); a calm archer as the horde arrives (N-27); a smile just after "will anyone come?" (N-29); calm soldiers beside a blast | For every face big enough to read: does it feel what this moment holds? Before, during and after each line, speakers and listeners alike | `FACIAL_ACTING.md`: the right emotion, an `after` for every line, a script for faces with no line, reactions that differ |
| 4 | **A figure's look drifts from its design.** A second outfit, a new prop, a lost weapon, or a crowd copy changing in view | Florin's nightshirt a flat cream (N-20); his carrot on a stick blown up (N-23); a guard's sword hidden for a lever (N-28); a soldier changing outfit in view | Compare each figure in each scene with its card on `cast.html` | The look kept, or a new look designed with the skills and added to the cast page (section 3, "A cast figure's look") |
| 5 | **The design itself is wrong for who the figure is**, in every scene at once | Lords "too cute" (N-02); people without hair (N-04); a villager's long nose on every human (N-26) | On the cast page: does each figure read as what it is (a lord, a guard, a person, a creature)? | `CHARACTER_DESIGN.md`, `CHARACTER_SURFACE.md`, `FACIAL_ACTING.md`; ask the user how far a change reaches when it touches the whole cast |
| 6 | **Not held as the game holds it.** The wrong item, the wrong size, the wrong grip, through the body or across the face | Invented axes (N-06); crossbows sideways and by the tip (N-05, N-09); a bow as a pole (N-22); the carrot at 1.3 m (N-23); weapons through legs and arms (N-03, N-07) | Hold the shot beside the game: how does the game's own mob or player hold this, at what size? | The game's item at the game's size; `CHARACTER_DESIGN.md` (the carry in between); the archery kit for bows |
| 7 | **One thing inside another, or too small for its user.** Nothing about it is checked against the figure that uses it | A scarf through the turning head (N-01); a lord's head in the bed board (N-25); a banner across a face (N-10); a lens inside a tent | Does every thing fit the body that uses it, and is nothing passing through a body, a set or the lens? | The thing sized to its user (a lord is 2.13 m); `neckClashes`, `carryClashes`, `faceClear`; the solids and crowdcam checks |
| 8 | **A body or a crowd that stops, or moves as no one does.** A head held at one angle, an army that halts, a walk in a battle, a bystander strolling | A head tilted through a scene (N-15); a rider's head fixed through a gallop (N-21); the horde standing (N-30); soldiers walking in battle | Is everyone in view doing what the story is doing, at the speed of the moment, with a head that is level and looks where it should? | `BODY_ACTING.md` (beats, runs, levelled heads); the horse-riding kit for every mount |
| 9 | **Not lit to be seen.** | The realms' night (N-12), the ram (N-13), the siege (N-17); a face burnt white by a lamp | `measure-look.mjs --judge` (and `--night`) on the frames | `CINEMATIC_LOOK.md`: a declared look with its sources, never another turn of exposure |
| 10 | **On screen for no story reason.** A leftover, a test, an invention with no row | A sample model from a rig test standing on the wall as a "ballista" (N-28) | "What is this, and which line needs it?" | Taken out, and the shot filled with what the line names; or the game's, a skill's, or a row in `INVENTIONS.md` |
| 11 | **Fixed by turning a number, again.** The same fault comes back | The siege's night brightened three times; the carry moved four times; the head tilt reopened (N-15) | Did this finding survive a round with only its values changed? | Section 4, "One failed fix, then change the method" |

The same evening the user watched two battle tests (army-rush-battle, magic-vfx) and gave thirteen notes
(`outputs/skill-tests/army-rush-battle/round-04/user/` and `round-05/user/`, `outputs/skill-tests/magic-vfx/round-04/user/`
and `round-05/user/`). They add six patterns; three of them (12, 13, 17) come down to one thing: **a skill's test
looks better than the film that uses the skill.**

| # | The pattern | How it showed (the battle tests) | What the critic asks of every shot | The method that fixes it |
| --- | --- | --- | --- | --- |
| 12 | **A skill used below its own test.** The call is there, but not as the test makes it: its speed, lens, beat or full figure is missing | The general "hopping without moving his legs" (an order pose laid over his run kept the legs folded); horses at 3-8 m/s where the horse test gallops at 15, "far less momentum"; a charge filmed 16 m off and still where the test's lens travels low beside it; two fighters board to chest "like they are wrestling" | Hold the action beside the same act of the skill's test, frame by frame at 30 fps (the samples): is it as fast, as close, as alive? | The test's own calls, numbers and lens for that act, copied; never a pose laid over a gait by hand |
| 13 | **A skill's acts left unused where the story has a place** | No rider shoots from his saddle; archers never walk while aiming, kneel to loose, take a captain's order, or are seen with their arrows in the air; no troop that wheels, no duck, no rear, no finisher in slow motion | The inventory (section 1, "the samples"): for each act of each test, is there a moment here that could show it, and does it? | The act put in its place, called as the test calls it |
| 14 | **A cause without its effect.** An attack is shown and nothing it did is | A volley and "it didn't show any raider got shot"; a charge into men "not even moving"; a raider "shot by an arrow and still his facial expression is very calm"; men beside a fireball looking on | For every attack: who is hit, what do his face and body do from the hit through the fall, and how does each man near him answer? | ARCHERY's `stick` (the arrow IN what it hits), `goDown`; the battle engine's `react` and `startle` (the struck man's pain, his neighbours' faces and bodies) |
| 15 | **Someone in view outside the story.** A readable figure doing nothing the moment asks: strolling, idling, looking away, walking where he would run | Men who "just walk and look away as if they are completely oblivious to the battle"; defenders standing while the enemy arrives; foot walking on through a volley; horses walking | For every readable figure in every frame, the far ones too: what is he doing, does it belong to this moment, and at its speed (men 5.6-6 m/s and horses 14.5-15.6 m/s once a battle is joined)? Both sides | Every man given a purpose for each phase (run, brace, fight, flee, react) on routes at the skills' speeds; a walk only with a reason the picture shows |
| 16 | **Everyone alike.** A crowd answering as one man | Copies standing as statues; neighbours with the same face and the same flinch; a rank in step | Do neighbours differ in face, body and timing? | Choices per man from a seed (the engine's `startle` never gives two neighbours one answer; idles and runs each at its own phase) |
| 17 | **More on screen than can be made right.** A wide of many readable men, or a close frame so full the blow cannot be found | "we should try not to use broad angle view which take a lot of character in the view"; the hammer's strike on a crush of backs; a shock with 150 bodies in the frame where the horse test has 10 | How many figures can a viewer read here, is each one in the story, and can the blow be found? | A few figures sharp and the rest soft (`CAMERA_SHOTS.md` section 20); a crowd culled once per shot; a wide kept short and moving all the way |

### Where the problems hide, and how to look there

Two of these problems had been found before the user saw them: the invented "ballista" and the wolf riders, both in round
01's review. The builder listed them as "will not fit" and the user found them anyway. The rest were missed because
nobody looked where they were. So:

- **What the user would stop on is never left for later.** A finding of pattern 1, 2, 3, 4, 7 or 10 that a viewer sees
  is fixed in the round it is found, ahead of polish. If it truly cannot be, the lead tells the user before they watch.
- **Look at the frames just after each line ends**, not only during it: faces fall back to rest there (N-29).
- **Look at every figure in the frame**, not only the subject: the listeners, the guards on the wall, the crowd's front
  rank, the riders beside the lord.
- **Follow each figure through all its scenes** with its cast card beside the frames, its second outfit included (N-20,
  N-23).
- **Look at every held thing as the game would hold it**, at the game's size, from the side it is seen (N-22, N-23).
- **Size every set piece against the figure that uses it**: a bed, a chair, a door, a mount (N-25).
- **Read each line, then list what must be seen**, and find each item on screen (N-19, N-30).
- **Check a design trait across the whole cast** when one figure has it wrong: the nose was on 29 figures, not one (N-26).
- **Put each action beside its sample**: the same act of the skill's test at 30 fps, frame against frame (pattern 12).
- **Follow every attack to its end**: the release or the blow, the flight, the hit, the struck man's face and fall, his
  neighbours' answers, each on screen (pattern 14).
- **Count the readable figures in every frame** and ask of each what he is doing (patterns 15-17); the edges of a wide
  and the men behind the subject are where the strollers were.

### What to look for, most important first

**A. A skill not used, or used badly.** This is the most important finding. For every shot, ask:

- Is the pose typed by hand (`armR: [...]`, `elbowR`) or switched on one frame, where `act`/`reach`/`pointArm` would
  make a beat?
- Is a waiting body a statue where `idle` or `lineup` would make it live?
- Is a walk moved by `lerp` where a route would carry it?
- Is a lens placed by hand where `frameFor` would find it?
- Is a face that should act a frozen one?
- Is a fight on an old table instead of the sword kit?
- Is an archer hand-posed instead of `createArcher`?
- Is a rider sat on a box beast instead of the game's horse?
- Does a night have no look?
- Name the skill, its guide section, its function, and the way its test uses it.

**B. What the user stops on.** The user's notes, in their words, each a finding wherever it is seen again:

- **Something goes into a body.** "the weapon can penetrate through their body as they walk", "the cross bow can go
  through his leg", "the spear can go through his arm", "End-Walker's sword is held in his arm", "Vex-Ahl's sword handle
  is still bumping into his leg". Also a scarf or a collar through the turning head: "when people turn the head the scarf
  looks like something stuck in the neck and penetrate throught the head". And a body through a wall, the ground or
  another body. A head in a bed's board: "Florin's head is stuck in the bed board. His bed is too small for a lord anyway.
  You need to make it much bigger to avoid this problem". What a figure lies in, sits on or passes through is sized to
  that figure (the lords are 2.13 m tall, the game's bed 2 m long): a set piece too small for its user is made bigger,
  never squeezed round him.
- **Too dark.** "this scene is too dark. You can use some cinematic look to make it much better", "this part is too
  dark", "the lighting is bad and things are hard to see". Also blown out: a face burnt white by a lamp.
  Measure it: `measure-look.mjs <frame> --judge` (and `--night`).
- **Weird posture.** "why is the commander's head tilted in a weird way". A head rolled on its neck, an arm at an angle
  no one holds, a knee or a boot under the ground, a rider beside the saddle. A rider whose head holds one odd angle
  through a gallop: "why this guy keeps looking at this angle while riding a fast running wolf? This doesn't look
  natural". A rider's head stays level and looks where he goes, with small glances; any mount, a wolf or a pig as much
  as a horse, is ridden with the horse-riding kit.
- **Unnatural movement.** Sliding feet, a walk too slow or too fast, gliding, turning like a statue, popping from one
  pose to the next on one frame, a stately entrance run, people in lockstep, a whole army raising its arms on one frame,
  "the 3 people in the episode end walks very unnaturally". An army that stops for no reason: "the End-Walker
  army were rushing in the beginning but they are just standing there in this scene" (episode 1, 8:05, while the line
  says it "fell upon the walls"). A host keeps doing what the story says it is doing until the story stops it, and it
  moves on routes, never by a straight `lerp` under a run pose.
- **Calm faces and one reaction after an attack.** "after getting attacked, for example, arrow flying over and
  knocked down nearby soldier, or got attacked by fireball, the other soldier's facial expression are too calm. Make
  different soldier show related but not exactly the same facial expression, some fear, some angry, etc, and make
  different soldiers have different reactions in body, some dodge, so lift up shield, etc." (the user, 2026-11-28, on
  the magic-vfx test at 0:11). Every man near a blow, a volley, a blast, a bolt, a charge or a comrade going down
  answers it in the beat after it, each in his own way: faces of the moment that differ (fear, anger, shock, grim
  resolve: `FACIAL_ACTING.md`) and bodies that differ (a dodge, a shield up, a flinch, a step back, a look at the
  fallen: `BODY_ACTING.md`). A calm face beside an attack, or men answering it alike, is a finding. **The man struck
  most of all**: "this raider got shot by an arrow and still his facial expression is very calm. Doesn't make sense"
  (the user, the same night, on the army-rush-battle test at 0:23). A man hit by an arrow, a blade, a horse or a blast
  shows it on his face from the frame of the hit through his fall (pain, shock), and the man who strikes shows the
  effort (a snarl, a shout).
- **An attack with no result on screen.** "Qi archer shoot a lot of arrows right before, but it didn't show any raider
  got shot by arrow and knocked down. Arrow shooting should show results" (the user, the same night, on the
  army-rush-battle test at 0:28). A volley, a charge, a blast or a blow is followed on screen by what it did: arrows
  standing in boards, the ground and men (`ARCHERY.md`), men hit going down where they stand, the men beside them
  reacting. A volley that lands in a cut nobody sees, or on men who stand on unharmed and calm, is a finding.
- **A figure whose look changes in view.** "this person suddenly changed outfit" (the user, 2026-11-28, on the
  magic-vfx test at 0:45): a full figure handing over to a crowd copy, or a copy changing template, while it is on
  screen. Hand-overs happen off screen or on a cut, and the copy wears what the figure wore.
- **Walking in a battle.** "during battle, soldiers should rush, not walk. Similarly horse need to run fast, not walk.
  It is clear in the reference video outputs\references\fight-reference and outputs\references\pillager-invasion" (the
  user, 2026-11-28, on the magic-vfx test at 0:29, the foot walking on). Once a battle is joined, men who move towards
  the enemy, into a gap, to a comrade or away run (the closed tests' runners: 5.6-6 m/s, leaning with the speed, each
  at his own phase), and horses that charge, chase, pass or ride off gallop (the horse test's 14.5-15.6 m/s). A walk
  in a battle is a finding unless the story gives it a reason the picture shows (a wounded man, a line holding on an
  order). Measure both: the film's speeds and the references'. **Both sides**: "not only the soliders on the offensive
  side should be rushing. Soldiers on the defensive side should be running and taking proper reactions too."
- **Anyone in view who is not in the story.** "In many scenes there are soliders who just walk and look away as if they
  are completely oblivious to the battle ... Both builder and critic should ensure that [every] character in the camera
  view are actively doing things that align with the story" (the user, 2026-11-28, on the magic-vfx test at 0:42).
  Every figure a viewer can read acts the moment: runs, braces, fights, reacts, looks at what matters. A man strolling,
  idling or looking away from a fight beside him is a finding.
- **The few in focus are blurred** (the user, 2026-11-30, about 23:55, on magic-vfx at 0:03 and 0:04): "the people
  are blurred when they should be in focus ... For the no more than 5 people in focus rule, the people who are actually
  in focus should be clear." Every figure a shot is about is sharp on every frame; only the others are soft
  (`film/guides/CAMERA_SHOTS.md` section 21, "The few in focus are sharp").
- **A few alone on an empty field** (the user, 2026-12-01, about 07:30, on magic-vfx at 0:21: "this archer is just
  shooting here by himself which doesn't make sense. You should maximize the people in focus rule ... 5 people can
  give a sense of a field full of people"). A close shot of a battle with one or two men on bare ground is a finding:
  use up to five acting figures, sharp, across the frame (BODY_ACTING S1), with the army a soft band behind
  (`CAMERA_SHOTS.md` section 21, "Use all five"). So is a man swinging at nobody, and an arrow from range flying
  flat at knee height.
- **A scene below its skill's test** (the same note: "use your skills much better so that the individual scenes ...
  can really reach the level of smoothness and details as those in the skills"). Put each close shot beside the skill
  scene it should match (`film/scripts/parity-sheets.mjs`); a close sword fight below SWORD_FIGHT's test, a rank
  below ARCHERY's or a charge below HORSE_RIDING's is a finding.
- **A single figure in focus where the story has a group** (the user, 2026-12-01, about 18:40, on army-rush-battle at
  0:39: "it doesn't make sense since the previous shot showed that there were groups of soliders standing together,
  but now you are showing just one soldier standing there in focus with no soldiers around"). Five in focus is a
  ceiling, not a target to stay under: **show as many in focus as the moment has, up to five, whenever it fits.** A
  lone figure in focus is right only when the story isolates him (the last man standing, a messenger, a duel's one
  face), and never right after a shot that showed his group around him.
- **A simplified face on a figure in focus** (the same note, on magic-vfx at 0:22: "All people in focus should have
  the more detailed face as in FACIAL_ACTING.md, but some people have this kind of not very good looking simplified
  face"). Every figure a viewer can read wears the acting face (`faceSkin` and `installActingFace`,
  `film/guides/FACIAL_ACTING.md` section 2: eyes with whites, irises and lids, brows of the hair's colour, a black
  mouth), driven by a track or a script that acts the moment. The cast kit's painted face (a block-pixel face, eyes as
  white squares) is for copies too small or too soft to read. Look at each of the few's faces on a full-size frame.
  A figure designed without a face is exempt (the user, 2026-12-01: "if the character is not intended to have face for
  reasons like wearing mask, then the requirement ... doesn't apply"): a mask, a visor or a helm that covers the face,
  such as Chu's bone-masked shamans and witch in magic-vfx, whose glowing eyes are the magic. It keeps its mask, built
  and lit as carefully as a face.
- **A shield held low against arrows from above** (the same note, on magic-vfx at 0:06: "soldier block the arrow
  falling so low with shield doesn't make sense. Soldier should hold shield leveled or up to block the arrows"). A
  man taking a volley that falls from the sky holds his board level over his head or tipped up toward the arrows
  (ARCHERY S4), never down at his knees with the arrow striking it from above.
- **More than five in focus when an attack lands** (the user, 2026-11-30): "limit the number of people that are in
  focus to no more than 5, and make everyone in focus have good reaction/body movement/facial expression ... use camera
  techniques like slow motion, zoom in, focus, etc to illustrate some core effects rather than getting a large number
  of people right". Count the readable figures on every frame of a blast, a bolt or a volley. The camera must show the
  effect: follow what flies, a white burst, slow motion on one face, the blast clearing the frame
  (`CAMERA_SHOTS.md` section 21, from *Tricky Trials* 1:37-1:41 and 1:57-1:59). Five in focus is the rule for every
  shot. The only exception is a short wide of a large group all doing one thing (rushing, running, standing), where no
  man can be picked out and the camera turns on every frame (`fight-reference` 9:53.167-9:55.867). The model, approved by the user: `CAMERA_SHOTS` S19–S23 (`outputs/references/skill-tests/CAMERA_SHOTS/NOTES.md`, the camera-shots test at 42.30–52.30 s). How the exception itself is filmed, and the ways from it to a few (a hard cut to a face, a cut to the grass, a whip that lands on a face, a crane down): `CROWD_SHOTS` S1–S12 (`outputs/references/skill-tests/CROWD_SHOTS/NOTES.md`; the user on its Theater bundle, 2026-11-30: "looks reasonable"; no critic has read it).
- **A wide shot of many.** "we should try not to use broad angle view which take a lot of character in the view ...
  because it would be very difficult to ensure every character has good reaction, body movement and facial expression
  that is consistent with the story. When we use such broad angle view which includes many characters, we need to try
  to cover the issue as much as possible, through solutions like zooming into only a few character and make all other
  character as blurred background, or we keep turning the angle of the broad view camera to show the overivew of the
  whole setup quickly to cover up the issue of the oblivious character, or use other related methods to cover such
  issue" (the same note, on 0:41). Prefer a few figures sharp and the rest a soft band; a wide of the whole field is
  short and keeps moving (an orbit, a crane, a fast pan: `CAMERA_SHOTS.md` section 20). A held wide with readable men
  in it is a finding, and every readable man in it is held to the item above.
- **What a hand holds is wrong.**
  - Not the game's item: "why not use the axe in the game?", "why are you inventing your sword again".
  - Held badly: "his arm should be more forward", "Qin characters need to hold the handle of the crossbow, not the side
    tip", "currently all characters in Qin hold the cross bow sideways which is weird", "make it like the way the spear
    is held".
  - Facing the wrong way: an axe with its edge turned back at its holder.
  - Across the holder's own face.
  - **Held as the game does not hold it.** "take a look at how skeleton hold bow in Minecraft. All archers are holding
    the bow in the wrong way". The game's own mob that carries an item is the reference for how a figure holds it.
    The skeleton holds the bow out in front, upright, at its middle, with its back away and the string toward the body.
    A bow is held by the archery skill (`createArcher`, and `archer.carry` between shots), never carried as a pole.
- **A face that does not feel what the words say.** "Here Florin's facial expression should be fury or pain, but he
  looks kinda happy" (episode 1, 7:00: the face script said `contempt`, a smirk, for "Another prank?! That's it—I'm
  going back to bed!"). The critic reads each line's declared emotion against its words, and looks at the face on its
  frame. `check-film-faces` checks that the declared emotion is shown; it cannot tell whether it is the right one. A
  lord's bearing must not turn anger into sleepiness or contempt into content. A face with no line acts its moment too: "the guard's
  facial expression is too calm. In this scene he needs to look much more intense, like shout or alarm" (episode 1, 7:59,
  an archer drawing as the horde reaches the walls). A face seen close in a fight, a siege or a fright is never at rest. And a face keeps its feeling after
  its line: "why this guy suddenly become happy" (episode 1, 8:25: the line's grief ended with nothing after it, and the
  face fell back to a smile while the shot was still on him). Every line in a face script says what the face holds
  afterwards (`after`), and the critic looks at the frames just after each line ends.
- **A face hidden or a back to the lens.** "the flag block the person's face", "the piglin's face is blocked". A speaker
  filmed from behind is a finding every time.
- **Characters that look wrong.** Lords that are "too cute" when "they should look authorative like lords". People with
  no hair, though "most characters should have hair like Steve". A figure that merges with its ground. A human with a
  villager's long box nose: "citadel guard shouldn't have this big nose". People have a short nose bridge; the long
  nose is for the game's villagers, pillagers and witches.
- **A cast figure's look does not change without a strong reason.** The user, 2026-11-28: "cast look shouldn't change
  without a strong reason". It is said twice of the same lord in one evening.
  - "lord Florin look like this in cast.html, but why he looks like wearing nothing in this scene" (5:45): his
    nightshirt was every body part's texture removed and painted one flat cream, hands included.
  - "why is Florin carrying a weird looking weapon in his other hand? This weapon looks broken and is not in the cast
    design" (6:57): the game's carrot on a stick, its flat picture blown up to 1.3 m and held upright.

  A figure in the clips looks as it does on the cast page: the same body, clothes, colours, hair and things in its
  hands. A change is made only when the story demands it, and then it is designed like the first look:
  - clothes with `CHARACTER_SURFACE.md`;
  - an item at the game's size, held as the game holds it;
  - shown on the cast page as a look of its own, with the line of the story that asks for it.

  The critic compares every figure in the clips with its card on the cast page. A difference the story does not ask
  for, or one the cast page does not show, is a finding.
- **The words not on screen.** A line that names an action, an object, a place, an order or an outcome is shown as it is
  said (`STORY_CONSISTENCY.md`): "Jin rides!" needs a rider; "polished" needs polishing.
- **The action shown the wrong way.** "they are drinking cocoa but their arms are flipped over their head instead of
  sending the drink to their mouth" (episode 1, 5:56). A drink goes to the mouth, food to the mouth, a wave and a point
  go where they mean to go: each one is a `BODY_ACTING` beat that reaches its target, never an arm angle swung by a
  `sin()` of the clock. A gesture typed as angles driven by a sine wave is a finding wherever it is found.
- **Fights that do not follow the user's rules** (`AGENTS.md`, "Fight scenes"):
  - The fight should be on the sword kit: "the battle part could use much more skill from SWORD_FIGHT to make the fight
    much more interesting".
  - Swings, not thrusts. A blade in a body puts a regular soldier down where he stands; a sword throws nobody; only a
    hero fights on wounded.
  - No mass of soldiers filmed fighting together.
  - No two men pressed together: "these two has very rigid body movement (looks like they are wrestling) and didn't
    properly use the BODY_ACTING and SWORD_FIGHT skill" (the user, 2026-11-28, on the army-rush-battle test at 0:31, a
    raider's board against a Qi man's chest, neither swinging). Fighters stand a sword's reach apart and trade swings,
    dodges and kicks with the whole body (`swing`, `dodge`, `kick` from `BODY_ACTING.md`; `standCut` from
    `SWORD_FIGHT.md`), as the sword-fight test does.
- **The camera.** Inside a wall, a body, a tree or a crowd. A frame filled by something within 2.2 m of the lens. A still
  shot held for 6-10 s. A subject cut by the frame.
- **Something that does not belong.** The wrong season, a prop from another set, a light the scene does not have.
- **Logic.** Would it happen like this? Do people do what the moment asks?

A movie keeps its own list of the user's notes on it (episode 2 of *The Age of Broken Blocks*: sections 4 and 9 of
`outputs/broken-blocks/CRITIC.md`). The critic checks every note on that list in every later round.

**C. Made by hand where the game or a skill has it** (`INVENTIONS.md`, "not yet checked"). And anything on screen that the story does not ask
for: "I don't get what this is. Is it an invented item, if so why is it invented?" (episode 1, 8:13: a sample model from
an old test of a rig feature, left on the battlements as a "ballista", firing nothing). Every object in a shot is there
for the story and is either the game's, a skill's, or a row in `INVENTIONS.md` with its reason. A leftover from a test
is taken out.

**D. The user's earlier notes on these clips** (`NOTES.md`): each confirmed fixed on screen with its still, or reopened.

**E. Removal is not enough.** A fix that deletes the faulty thing without putting the right thing in its place is not a
fix. A scarf taken off, beasts cut from a shot, or a lantern put out leaves a gap. Each such fix says what took the
thing's place.

### The review

`round-NN/REVIEW-<group>.md` (the Opus critic) and `round-NN/GEMINI_REVIEW-<group>.md` (the Gemini critic), the same
form:

- "If I stop now".
- A verdict, `satisfied` or `not yet`, with counts by severity. A blocker looks broken; a major is something the user
  would stop on, or a skill not used; a minor is polish.
- **A score for each shot** (0-10 against its bars), beside last round's score.
- **The stalls** (step 6), each with the method that must replace the one that stalled.
- Findings most severe first, grouped by clip. Each has:
  - an id, a severity, the film time and its pattern (1-11, "The patterns behind the user's notes");
  - what is seen, with numbers (a brightness, a distance, a duration, a count);
  - the still or the sheet that shows it;
  - a concrete fix: the skill, its guide section, its function, and how its test uses it.
- The user's earlier notes, confirmed or reopened.
- **The inventory of the skills' acts** (section 1): each act of each test with a place in these clips, marked used as
  the test does, used below the test, or not used, with the time and the sample's frames it is held against.
- A fix list sized for one builder round, most visible first, with the fixes for the shared kit marked. Then what will
  not fit in the round.

## 4. The builder

### What it does

1. Reads the brief, this file, both of its critics' reviews (`REVIEW-<group>.md` and, when there is one,
   `GEMINI_REVIEW-<group>.md`: a finding in either is a finding; where they disagree on a fact it measures it on frames
   and says which was right), the master skill-scene routing index
   (`outputs/references/skill-tests/NOTES.md`), and the guides, `<NAME>/NOTES.md`, 30 fps samples, and test code of
   every skill its clips can use, filling the reusable-scene inventory of section 1 (each reusable scene against the
   moment in its clips that could show it) and applying those skills wherever possible instead of hand-coding.
2. Works through the fix list in order. Every fix is made with the skill's own calls (section 1), by the method its
   pattern names (section 3, "The patterns behind the user's notes"). A fix of one case is checked for the pattern's
   other cases in its clips: a sine-driven gesture found once is looked for everywhere. Before any new
   motion, pose, lens or light, it looks for it in the skills.
3. Changes only its own clips' scenes. The movie's code is one file the builders share:
   - every edit is a small Edit of a place it has just read;
   - it never writes the whole file back from an earlier copy;
   - it runs `node --check` after every edit;
   - a shared table is edited row by row.
   The shared kit is the kit owner's. A skill's module changes only additively, with defaults that leave every other
   film and test as they are, and its unit tests are run (`node scripts/test.mjs --files <file>`), never the full
   suite.
4. Guards new code so that an error in it shows on the console and does not stop the page for the other clips.
   **It never changes a cast figure's look in a scene** (body, clothes, colours, hair, what it holds) unless the story
   demands it. When it must, it designs the new look as the first was designed, adds it to the cast page as a look of
   its own, and gives the story's reason in its delivery and in `INVENTIONS.md` if anything in it is made by hand.
5. Rebuilds its clips, draws frames of everything it changed, and looks at every frame through every changed action
   beside the critic's stills. It runs the checks the change can reach (section 6, speed-up 2), the fast way: `--nodraw`
   on every check proven for it, all of them in one detached hold (`README.md`, "Running the checks fast"). Then it fixes what the
   frames and checks show and looks again. "The check says clean" is not "done": the frames are.
   **It looks for the critic's list (section 3, B) on its own frames** before it hands over, the user's notes of
   2026-11-28 above all ("Both builder and critic should ensure ..."): every readable figure acting the story, both
   sides running and reacting, faces that answer an attack and differ, no look that changes in view, and few wide
   shots of many, short and moving.
6. Writes its delivery (below).

### One failed fix, then change the method

A finding that is still open after one builder round is not fixed again by turning the same values. The same goes for
a user's note that comes back, and for anything a critic marks "stalled". The builder:

- goes back to the skill's guide and test and does it the way the test does;
- or goes to the reference, or researches how the thing is really done;
- and says in its delivery which method replaced which.

Episode 1 of *The Age of Broken Blocks* shows why:

- The siege's night was brightened three times by turning its exposure and fill. The user's "this scene is too dark.
  You can use some cinematic look to make it much better" asked for a change of method: a named look with the scene's
  light sources declared.
- The carry was moved four times (the arm forward; the crossbow level, then upright, then by its stock). Each move was
  a nudge to numbers, until the game's items and the spear carry were taken as the method.

### Working fast without working blind

- **The hardest part first** (section 2), seen in frames before anything else is polished.
- **A still at least every 30 minutes of work.** When the queue holds a job back, the builder studies without a
  browser (`acting-strip.mjs`, box-figure studies) and says in its delivery how long its work went unseen.
- **Variants in one job.** When a value has to be found (a light's strength, a lens, an arm's angle), it draws two to
  four candidates side by side in one job, not one value per rebuild.
- **Batched changes.** One rebuild carries every change that is ready. A rebuild for each small edit costs a slot each
  time.

### The delivery

`round-NN/DELIVERY-<group>.md`:

- "If I stop now".
- What each finding became: fixed, partly, not done, or dropped as not seen. Each is measured the way the critic
  measured it, with the builder's still beside the critic's.
- The files and functions changed. For a kit change, which clips it changes.
- **Values changed**, one line each: the name, old → new, and why. The next critic reads it to find a value going back
  and forth.
- **Methods changed**: for each finding that survived a round, the method that replaced the old one.
- The user's notes it closed, each with the still that shows it (for `NOTES.md`).
- The checks and tests run, with their output, saying plainly which ran and which did not.
- "Invented here, and why no skill has it", one line each, each also in `INVENTIONS.md`.
- The inventory of the skills' acts (section 1), as the builder left it: each act used where, or why it has no place.
- "Asked of" the kit owner, the lead or another group.
- What is still short, ranked by what a viewer sees first.

A round is short. A delivery that says what is still short is worth more than another hour of polishing.

## 5. The shared machine

- **Every page load runs through `film/scripts/heavy.mjs`** (two jobs at a time machine-wide, each started only with
  enough free memory): a rebuild, frames, a check, a probe.
- **Heavy jobs run detached, with a progress log** (the user, 2026-11-28: "I ask all render jobs to be run as detached
  process ... and I ask detached process to generate progress logs and you should just monitor the progress log").
  - A job is a bash script that echoes a timestamped line for each step.
  - It is started outside Claude Code (PowerShell `Start-Process`, through a launcher whose path has no spaces, because
    `Start-Process` does not quote its arguments), with its output appended to its log.
  - The log is read from time to time with a foreground command, never by sleeping in a loop.
  - A background shell is not used for a page load: Claude Code stops those when memory is low.
- At most one heavy job per agent is queued or running at a time.
- **Every check is run the fast way, by the builder and by the critic alike: `README.md`, "Running the checks fast".**
  `--nodraw` on every check proven for it (the film poses its frames without drawing them: the same findings, 6-15 times
  faster); only the checks a change can reach while building; several checks in one hold, never one hold per check.
  Read that section before running any `check-film-*.mjs`.
- Never kill a process that is not your own. Never commit, push or deploy.
- Output goes under the movie's folder (`outputs/<theme>/<film>/...`).

## 6. Rebuilding, frames and checks, and how they are kept fast

**How to run the checks: `README.md`, "Running the checks fast".** It has the rules, the commands, a hold's script, and
the list of checks that take `--nodraw` (speed-up 3 below). This section says why, and what was measured.

**The commands.**

- Rebuild one or more clips:
  `node film/scripts/build-theater-clips.mjs <page> --out=<clips folder> --audio=<soundtrack.wav> --only=<n,...> --check`.
- Rebuild the cast and structure pages: `node film/scripts/build-inspectors.mjs <film> --out=<clips folder> --check`.
- Frames of a clip, at film times:
  `node outputs/skill-tests/body-acting/round-06/tools/theater-frames.mjs <clip folder> <out dir> <a-b:step,...> --quality=cinema`.

**Where the time goes** (episode 1, 2026-11-28, one group in a slot):

| Step | Time |
| --- | --- |
| Rebuild, per clip | about 15 s to build and 45-65 s for its check |
| Frames, per clip | 30-85 s (30-220 frames) |
| One film check on the whole film | 5.5-12 min, of which about 6 min is loading the page ("ready in 364 s") |
| A group's seven checks | about 60-65 min |

A group's rebuild and frames took 7-13 minutes; its checks took about an hour.

**Measured again on 2026-11-30**, part by part, on episode 1's clip 9 (`outputs/test-logs/check-speed-ep1/REPORT.md`):

| Part of one check | Time |
| --- | --- |
| Start: Vite and Edge | about 3 s |
| Page load from the dev server | 188-369 s (from a built copy: 56-72 s) |
| One frame of the sweep, as the checks called it | 264 ms, of which 254 ms was drawing it at 3840x2160 with soft shadows |
| The same frame, not drawn | 10 ms |

The whole-film checks of 2026-11-30 took about 5 h 15 min. Most of that was **drawing pictures no check looked at**,
not loading. That is speed-up 3.

### Speed-up 1: checks in clip mode

A film check given `--clip` asks the film to set up only the stretch the check sweeps, as a Theater clip does.

- **On the command line**: `--clip` uses the check's own `--from`/`--to` (or the first and last of `--at=`), with a second
  either side. `--clip=<a>-<b>` names the stretch. Without it, the check loads the whole film, as before.
  `film/scripts/clipQuery.mjs` reads the flag, and every `check-film-*.mjs` puts the result in its page's URL.
- **In the film**: the film reads `?clip=<a>-<b>` and builds only the scenes of that stretch (its `CLIP` mode). The film's
  light, surfaces and physics stay the export's, as a check's always are. Episode 1 of *The Age of Broken Blocks* reads
  it (`brokenFilmGemini4.js`, `CLIP_Q`). A film that does not read it ignores the flag and loads in full. A new film
  that has a clip mode reads `?clip=` the same way.
- **What it means**: a clip-mode check measures only its stretch. Never compare its result with a whole-film run outside
  that stretch. A check over a scene that its neighbours must also pass is given the neighbours' times too.
- **What it saves**: nothing measurable (below). It was meant to save 5 of every check's 6 minutes of loading.
- **First used** 2026-11-28 on groups A and B of episode 1's round 01, with one control: group B's motion check over
  142-324 s in clip mode beside the same check on the whole film (`builder-05-08/checks/motion.txt`, `motion-full.txt`).
  - **Accuracy: confirmed.** The 16 findings in 142-323 s were the same, line for line. The whole-film run found 2 more
    at 323.4-323.6 s, the first frame of a scene a builder changed between the two runs. The runs were 2.5 hours apart
    in a changing tree, so a control is run back to back, on the same code, in one job.
  - **Speed: none.** Timed back to back in one job on the same code (2026-11-29, `round-01/lead/clip-timing/`), the
    motion check over 534-571 s took 308 s in clip mode and 270 s on the whole film, with the same findings. Building
    the scenes is not what makes a check slow. The 6-minute "ready in 364 s" was one page load while the machine was
    swapping. Clip mode stays available, but saves no time: it is not counted on. The savings that are real are
    speed-ups 2 and 3. The ones still to build are one page load for all the checks and a built copy of the page
    (`README.md`, "Running the checks fast"; `guides/SKILL_BUILDER_CRITIC.md` section 9).

### Speed-up 2: only the checks a change can reach

While a builder works, it runs only the checks that what it changed can fail, and only over the times it changed and
their neighbours. In clip mode:

| What changed | The checks |
| --- | --- |
| A pose, a gesture, a beat, a walk, a route, a turn | `check-film-motion`, `check-film-solids`, `check-film-acting` |
| What a hand holds, or how it is carried | `check-film-grips --only=facing`, `check-film-bodies`, and the cast audits (`tests/cineCarry.test.js`, `tests/cineNeck.test.js`) |
| A blow, a fight, a fall | the film's `pilot.checkBlows()` (sword rules), `check-film-swords`, `check-film-camera`, `check-film-solids` |
| An archer, a bow, a volley | `check-film-archery` |
| A horse or a rider | `check-film-horses` |
| A face, a face beat, a close or medium shot | `check-film-faces` |
| A lens, a cut, a shot's length | `check-film-crowdcam`, `check-film-camera` (for a fight) |
| A look or a light | `measure-look.mjs --judge` on the frames; `check-film-look` (reported, not a gate) |
| A line, a claim, a montage | `check-film-story --still` |
| Clothing, armour, a kit figure | `check-film-outfits`, `check-film-bodies`, and the cast page's audits |

- A kit change reaches every clip that shows the figure. For such a change, the checks it can reach run over all of
  those clips.
- **A kit change also gets a whole-film run.** A check whose code or data every clip shares is run on the whole film once
  per round. An example is `check-film-bodies` after a change to the carry.
- **Before a render, nothing is skipped.** `README.md` general guideline 5 still holds: every check runs over the whole
  film, on the current sources. `scripts/render-film.mjs` refuses a render without them.

### Speed-up 3: no draw (`--nodraw`)

A check given `--nodraw` asks the film to pose every frame and place its lens, but not to draw it. The rules, the list
of checks it is proven on, and how to run it are in `README.md`, "Running the checks fast".

- **Why**: a check's sweep calls the film's `renderFrame`, which draws each frame at 3840x2160 with soft shadows. That
  is 254 of the frame's 264 ms, and only the faces check reads the picture, on a few frames.
- **What it saves**, on clip 9 (2026-11-30, the same findings both ways):

  | Check | Faster |
  | --- | --- |
  | solids | 15x |
  | faces | 15x (draws only the 5 frames of 4,547 that its contrast sampler reads) |
  | grips facing | 10x |
  | bodies | 6x |
  | story | 6x |
  | crowdcam | 6x |

  A whole-film run goes from about 5 h 15 min to about 1-1¼ h. With one page load and a built copy of the page as well
  (not built yet) it would be about 35-40 min.
- **Where**: `film/scripts/clipQuery.mjs` (`drawQuery`) adds `draw=off` to the page's URL; `src/cinema/claudeDirector.js`
  (`stageFrame`) honours it, for every film and skill test on the director.
- **Never on a check about the picture**: the look, surfaces, flicker, magic `--pixels`, story `--sheets`, frames and
  stills.
- **A check joins the list** after running both ways back to back, on the same code, with identical output.

## 7. Where the rules of bars, scores and methods come from

On 2026-11-28 the user asked for a study of an experiment: the same model, Claude Fable 5.2, from the same poor scene,
either told "make it more realistic" 100 times with no skills, or given one long task with a 3D skill pack and a human
director. The study is in `outputs/references/yt-L539v-9AzX8/STUDY.md`.

- **The plain run** improved in rounds 1 and 17, then turned knobs for 80 rounds. The ribs went wide, then thin, then
  wide again. Seven of the last nine rounds of a second test only made the light brighter, then darker, then brighter.
  No round from 59 to 78 changed more than 11% of the picture. Round 100 was the same shot with a new glare.
- **The skill run** wrote what "real" means part by part, with a reference to beat, before it built anything (its
  `BARS.md`). Two fresh critics scored every shot out of 10 against the reference at 8.5. Its main rule was that a
  problem which survives one fix means "stop guessing": research how it is really done and rebuild it that way. The
  director's notes were kept verbatim, numbered, and closed only with a still. It worked the hardest part first ("REAL
  GAS, MIST AND LIGHT IS PRIORITY ONE, above all design work"). It measured costs one setting at a time, drew a preview
  at least every 20-30 minutes, and tried variants of a value in one session.
- **The lesson its narrator drew**: do not use the model "as a wishing well". "More realistic", "more premium" and
  "optimise again" leave the standard for the model to guess. A ruler, a breakdown and the rule "if one fix fails,
  research" are what turn rounds into progress.
- **What this movie process takes from it**: the bars and the notes ledger (section 2), scores and stalls (section 3),
  "one failed fix, then change the method", a still every 30 minutes, and variants in one job (section 4).
- **What it already had**: the skills as the method, fresh critics, stills side by side, a ledger of the rounds, and
  measurements.
