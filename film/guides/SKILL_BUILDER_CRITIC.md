# Building film skills: builder and critic

How a film skill is made here: one agent builds it and its tests, another holds the tests against a reference video and
sends back what falls short, once (section 8: one critic round at most, then the user's own review decides). A film is
only as good as the skills under it ("whenever you don't have the skill and try to invent something on the spot, it
looks bad"), so a skill is built and proven on a small test before any episode uses it.

This file is the process. `SKILL_ROADMAP.md` is the list of skills, their state and their reference shots.
The critic of a whole episode works from `outputs/broken-blocks/CRITIC.md`; this is the same idea one level down.

## 1. What a skill is

Four things, all of them, with the same name:

| Part | Where | What it holds |
| --- | --- | --- |
| The guide | `film/guides/<NAME>.md` | what good looks like and why, measured from the reference (frames, seconds, degrees, metres); the tools and how to call them; the mistakes made and how they were caught; how to check |
| The skill | `.claude/skills/<name>/SKILL.md` | a short checklist that points to the guide (frontmatter `name`, `description` that says when to use it). `.claude/` is not in git, so the guide must stand on its own |
| The tools | `src/cinema/*.js` | the reusable code a film calls. A skill that is only advice gets ignored; put the knowledge in a function with good defaults |
| The tests | `film/guides/tests/<NAME>/` and `tests/*.test.js` | section 3 |

A skill is **reusable**: its tools take any actor, any set, any story. Nothing in a tool names a character or a place
of the test film.

## 2. The two roles

**The builder** writes the guide, the skill, the tools and the tests, runs the checks, looks at its own frames before
handing over, and delivers a round (section 5). It fixes what the critic finds, in the tool or the guide first and the
test film second, so the fix is there for the next film.

**The critic** does not edit the skill's code or guide. It watches the test, puts it beside the reference frame by
frame, measures both, and writes a review (section 6). It is the last eye before the user's: a fault the user finds
that the critic could have found is the critic's failure. "It is a draft", "the check says clean" and "good enough" are
not verdicts. The critic is a fresh agent each round where it can be, so it sees the test as a viewer does and not as
the builder explained it.

**The lead** (the session that started the work) picks the skills, starts builders and critics, carries the review to
the builder, shows the user each round, and brings the user's notes back in. A note from the user outranks both roles
and is added to the guide in the user's words.

**Effort and model.** Builders and critics are started at the effort the user set for this work: `xhigh`
(2026-11-25). **A critic is started on Opus 5.5 at `xhigh`** (the user, 2026-11-26, about 21:30: "use Opus 5.5 xhigh
for critic. This is for future critic work. Already started critic can stay as it is"); a builder runs on the lead's
own model. An agent's effort and model are fixed when it starts. **Since 2026-11-27, 14:45, every agent (builders, critics, takeovers) runs on Opus 5.5 at `xhigh`** (the user: "switch all work to use Opus 5.5 xHigh", after the Fable 5.2 usage limit stopped two builders mid-task; it resets 2026-11-30, 2pm New York time). Before that, Since 2026-11-27, 13:10 (the user: "switch all the tasks not related to sword fight (and its related body actiong and camera shot changes) to use Opus 5.5 xhigh. Also keep good records on the progress so that if usage limit for Fable ran out, Opus can take over the work and continue work on sword fight"): only the sword-fight work and the body-acting and camera acts that show its basics stay on the lead's model; every other builder is started on Opus 5.5 at `xhigh`; a running agent on the wrong model writes a "HANDED OVER" section at the top of its delivery and is replaced; every running agent keeps an "If I stop now" section there; the lead keeps "TAKE-OVER RECORD" at the top of `SKILL_ROADMAP.md` current. When the user changes it, agents already running are stopped at a safe point
and replaced by new ones that take over from the files, so a round's state must always be recoverable from disk: the
guide, the tools, the tests, and the round's evidence folder with its delivery note.

## 3. The tests

Every skill has both kinds, in `film/guides/tests/<NAME>/` (the folder name is the guide's name).

**A skill-test film in Theater Mode**: `skilltest-<name>.html` at the repository root, its code in
`src/cinema/skillTests/<name>Film.js` and `<name>Story.js`, built into
`film/guides/tests/<NAME>/skilltest-<name>-theater/` (`THEATER_MODE.md`):

```powershell
node film/scripts/heavy.mjs node film/scripts/build-theater.mjs skilltest-<name>.html --out=film/guides/tests/<NAME>/skilltest-<name>-theater
```

- 15 to 45 seconds. Each act of it is **paired with named reference shots** (file, shot number, seconds), and the
  story file says which in its header and in on-screen labels, so a viewer knows what each part is trying to match.
- It stages the same *kind* of moment as the reference shot with our own characters and sets: the same shot size,
  angle, timing and energy, never the reference's characters, costumes or story (`AGENTS.md`: no recreation of an
  existing work).
- A test of one skill uses the other skills at their best (section 7). A blow filmed by a dead camera in flat light
  cannot be compared with the reference, and proves nothing about the blow.
- **Every held thing the right way round** (`film/README.md`, general guideline 6): every item put in a hand says
  which hand (`createMinecraftSword(hand, item, { hand: 'R' })`: the builder turns an axe's edge to lead), and
  `node film/scripts/check-film-grips.mjs skilltest-<name>.html --only=facing` must say `clean: everything held is
  the right way round` (it reads every held thing on every frame: `edge-backward`, `back-first`, `flat-first`,
  `wrong-end`, `upside-down`, `unmarked`, `mismarked`). The check reads where an edge faces, not the picture, so
  before a bundle is handed over the builder still looks at one still of every figure that holds something, in each
  hand it is held in, and says so in the delivery. An axe carried edge-backward went through a builder, a critic and
  a fix round unseen (the user found it on 2026-11-27).
- Where it helps, a **before and after**: the same moment without the skill, then with it. **A "before" stretch must
  say so on the picture**: its label carries `kind: 'before'` and the act that answers it `kind: 'after'`, which
  Theater Mode draws as a red "BEFORE THE FIX: a fault shown on purpose" badge and a green "AFTER THE FIX" one, and no
  label is still on screen when the next begins (`tests/skillTestLabels.test.js`). The user's note, 2026-11-26, on a
  "before" shot of the body-acting test that stood under the previous act's caption: "is this shot an example of the
  problem before fixing? ... If so make it clear".
- Rebuild the bundle **in place** after every change; never a new folder per round.

**Unit tests** in `tests/<name>Skill.test.js` (or the tool's own test file), added to the `films` group in
`scripts/test.mjs` (or the group that fits). `AGENTS.md` "Write tests with signal" applies: they test what a viewer
would see (a brow's angle at a time, a strike's frames, a rim light's direction against the camera, a streak's length
at a speed), their expected values come from the reference's measurements or from physics, never from the code under
test, and they fail on the behaviour before the skill. Run them with `node scripts/test.mjs --files <files>`; never
the full suite.

**Where a fault can be measured, a check**: a `film/scripts/check-film-*.mjs` (or a `pilot` probe an existing check
reads) that any film can be put through, so the skill is enforced on episodes and not only shown on its test.

What the first reviews found in every skill (2026-11-25), so now rules for every builder:

- **A check's limits are the reference's numbers**, measured and written down beside the limit. A limit placed where
  it separates the test's "before" clip from its "after" passes anything a little better than nothing: the look check
  passed 19 of 30 flat-lit day shots, the acting check called a landing good at knees 60 degrees. Run the check on the
  reference's own frames where it can read them (it must pass them) and on the film with the skill switched off (it
  must fail it, for the fault the skill is about).
- **A measure must have signal**: the look check's rim score was higher with the looks off than on. Before a limit is
  set on a number, show that the number is high on the reference, low on the fault, and moves when the fault is made.
- **Break it before the critic does.** The builder runs its own mutation probe before delivering: about a dozen
  behaviours broken one at a time in a scratch copy (a white sun, a hold of 24 frames, a black iris, no squash), each
  of which a unit test or the check must catch. The delivery lists the ones that got through. The critics' probes
  found 5 of 12, 9 of 20 and 5 of 17 uncaught.
- **What the tool does by hand in the test belongs in the tool.** Poses re-aimed in the test film's own file, a call
  every film must remember to make (`softenMetals`), a value tuned for this cast: another film gets none of it.
- **A section in `AGENTS.md` comes after the critic's `satisfied`**, not before. Until then the most a builder adds is
  a pointer to the guide marked "in review"; a check is "run and reported", not a gate.

**The evidence folder**, `outputs/skill-tests/<name>/round-NN/` (never committed): the review video, stills, side-by-side
sheets and the review itself.

## 4. The reference is the standard

A skill is judged against named shots of a reference video in `outputs/references/` (each has a `NOTES.md`, a cut list,
and frame sheets). The roadmap names the shots for each skill.

- **Sample at the speed of the action.** A strike is 3 frames; a visor lifts in 6. Stills at 2 fps miss both. For
  anything that moves, read the reference at its full frame rate (`frames30/sec_NN.jpg` in `pillager-invasion/`) and
  cut the test at its own full frame rate over the same moment. Use 2 fps sheets only to find a moment.
- **Measure both sides and give both numbers**: frames of anticipation, strike and hold; degrees of lean, tilt and
  Dutch angle; shot length; how far a body travels a frame; how much of the frame the subject fills; the brightness of
  a face against its background; the length of a streak. "Feels slow" is not a finding until it has numbers.
- **Full-size frames for surface and light.** Cut the reference frame at 1920 wide and the test frame at the same
  size, and put them side by side. A thumbnail hides noise, banding, flat shading and missing rim light.
- **No number off a thumbnail.** One critic's first five readings of the reference, taken from frame sheets, were
  wrong (a leap's height, a runner's growth in the frame); two findings changed when they were re-measured. Find the
  moment on a sheet, then measure it on a full-size frame before a rule or a finding rests on it.
- **A pose the lens does not see was not acted.** Half a raised sword in frame, a leap in front of a tree's crown, a
  face behind an arm: the camera is part of every skill's test, and a key pose is framed whole, against a background
  it stands off, from the side that shows its line.
- **Craft, not content.**

## 5. A round: what the builder delivers

In `outputs/skill-tests/<name>/round-NN/DELIVERY.md`:

1. What the skill covers, and the reference shots each act of the test is paired with.
2. What changed this round (files, functions, test times).
3. The checks and unit tests run, with their output. Failures said plainly, with which were there before.
4. **Its own side-by-sides**: the builder looks before the critic does. For each paired moment, a sheet with the
   reference's frames above and the test's below at the same sampling. A builder that has not looked at its frames
   has not finished the round.
5. What it knows is still short of the reference, and why.

**Before it builds, the builder of a scene skill goes through the closed skills' 30 fps samples** (section 7) act by
act and fills the inventory: every act with a place in its scene is used there, called as the test calls it. The
delivery carries the inventory.

**The builder looks for the critic's list on its own frames before it hands over**: everything in section 6.4 (the
user's notes of 2026-11-28 among them: calm faces after an attack, a look that changes in view, walking in a battle,
anyone in view not in the story, wide shots of many). The user: "Both builder and critic should ensure" it. A builder
that hands over a frame the user would stop on for one of these has not finished the round.

Before handing over, on the skill-test page as it is handed over (once, in one hold, at the end of the round; between
fixes a hold is the rebuild and its frames, section 9): `check-film-motion`, `check-film-bodies`, `check-film-solids`,
`check-film-crowdcam`, `check-film-outfits`, the facing pass of `check-film-grips` (`--only=facing`: every held thing
the right way round) and any check of the skill's own must say `clean` (each through `film/scripts/heavy.mjs`), and
the Theater bundle passes `check-theater.mjs`.

## 6. A round: what the critic does

1. **Reads** the guide, the skill, the unit tests (what they pin and what they leave open) and the delivery.
2. **Studies the reference shots** for this skill at full frame rate, and writes down its own measurements before
   looking at the test, so the test is held to the reference and not the other way round. For a scene skill (a
   battle, magic, anything made of other skills), it also studies **the closed skills' 30 fps samples** act by act
   (section 7) and judges whether the test used those skills as much as it could, the tests' acts above all.
3. **Watches the test as a viewer**: a review video and stills of the whole test
   (`node film/scripts/heavy.mjs node film/scripts/review-video.mjs skilltest-<name>.html <round dir>/review --fps=24 --seg=30`,
   which draws without the cinematic renderer; for light, surfaces and depth of field also take stills with it on:
   `probe-film.mjs <page> "export" <times> <dir>`), then every frame through each action. It builds its own
   side-by-sides; it does not trust the builder's choice of frames.
4. **Looks for what the user would stop on**: pause on any frame; a frame that would make the user stop is a finding.
   The standing lists apply: `outputs/broken-blocks/CRITIC.md` sections 4 and 9, and `film/BUILDER_CRITIC.md` section 3.
   **The patterns behind the user's notes** (the full table, with how each showed and the method that fixes it, is
   `film/BUILDER_CRITIC.md` section 3, "The patterns behind the user's notes", rows 1-17). Every shot is asked:
   - **Is each skill used as well as its own test uses it?** The action beside the same act of the test's 30 fps
     sample, frame against frame: as fast, as close, as alive (pattern 12: the general's legs, the horses' speed, the
     fighters "like they are wrestling").
   - **Is every act of the closed tests that the story has a place for used?** The inventory of section 7 (pattern 13:
     no shot from the saddle, no archers walking while aiming, kneeling, taking an order, no arrows seen in the air).
   - **Does every attack show what it did?** The hit, the struck man's face and fall, his neighbours' answers (pattern
     14).
   - **Is every readable figure in the story, at the moment's speed, on both sides?** (pattern 15: strollers, men
     looking away, foot walking through a volley.)
   - **Do neighbours differ?** In face, body and timing (pattern 16).
   - **Can every readable figure be made right, and the blow be found?** Few wides of many, short and moving; a few
     men sharp and the rest soft (pattern 17).
   - And the patterns of the episode's notes: made by hand where a skill makes it, the action not what the words say,
     a face that does not feel the moment, a look that drifts or changes in view, held as the game does not hold it,
     one thing inside another, a body that stops, not lit to be seen, on screen for no reason, a fix by turning a
     number again (patterns 1-11).

   The user's notes behind them, word for word:
   - **Calm faces and one reaction after an attack** (the user, 2026-11-28, on magic-vfx at 0:11, men beside a
     fireball looking on as if nothing happened: "after getting attacked, for example, arrow flying over and knocked
     down nearby soldier, or got attacked by fireball, the other soldier's facial expression are too calm. Make different
     soldier show related but not exactly the same facial expression, some fear, some angry, etc, and make different
     soldiers have different reactions in body, some dodge, so lift up shield, etc."). Every man near a blow, a volley,
     a blast, a bolt, a charge or a comrade going down answers it, each in his own way: faces that belong to the moment
     but differ (fear, anger, shock, grim resolve: `FACIAL_ACTING.md`), and bodies that differ (a dodge, a board up, a
     flinch, a step back, a turn of the head to the fallen: `BODY_ACTING.md`), within the beat after it. A calm face
     beside an attack, or a row of men answering it alike, is a finding. **The man struck most of all** (the user, the
     same night, on army-rush-battle at 0:23, a raider shot from his saddle: "this raider got shot by an arrow and
     still his facial expression is very calm. Doesn't make sense"): a man hit by an arrow, a blade, a horse or a blast
     shows it on his face from the frame of the hit through his fall (pain, shock: the eyes squeezed or wide, the mouth
     open), and the man who strikes shows the effort (a snarl, a shout).
   - **Two fighters pressed together, stiff** (the user, the same night, on army-rush-battle at 0:31: "these two has
     very rigid body movement (looks like they are wrestling) and didn't properly use the BODY_ACTING and SWORD_FIGHT
     skill"). Fighters stand a sword's reach apart and trade swings, dodges and kicks with the whole body, as the
     sword-fight test does; a board pressed to a chest with no blade moving is a finding.
   - **An attack with no result on screen** (the user, the same night, on army-rush-battle at 0:28, right after a Qi
     volley: "Qi archer shoot a lot of arrows right before, but it didn't show any raider got shot by arrow and knocked
     down. Arrow shooting should show results"). A volley, a charge, a blast or a blow the film shows is followed on
     screen by what it did: arrows standing in boards, in the ground and in men (`ARCHERY.md`: an arrow is IN what it
     hits), men hit going down where they stand (`goDown`, `collapse`), the men beside them reacting. A volley that
     lands in a cut nobody sees, or on men who stand on unharmed and calm, is a finding.
   - **A figure whose look changes in view** (the user, the same day, on magic-vfx at 0:45: "this person suddenly
     changed outfit"): a full figure and a crowd copy hand over off screen or on a cut, the copy wearing what the figure
     wore.
   - **Walking in a battle** (the user, the same day, on magic-vfx at 0:29, the alliance foot walking on through the
     archers' files: "during battle, soldiers should rush, not walk. Similarly horse need to run fast, not walk. It is
     clear in the reference video outputs\references\fight-reference and outputs\references\pillager-invasion").
     Once a battle is joined, men who move towards the enemy, into a gap, to a comrade or away run (the closed tests'
     runners: 5.6-6 m/s, the body leaning with the speed, each at his own phase), and horses that charge, chase, pass
     or ride off gallop (the horse test's 14.5-15.6 m/s). A walk in a battle is a finding unless the story gives it a
     reason the picture shows (a wounded man, a line holding its ground on an order). The critic measures the speeds
     on both sides: the film's, and the references' (`fight-reference`, `pillager-invasion`). **Both sides**: the
     defenders run and react too (the user: "not only the soliders on the offensive side should be rushing. Soldiers
     on the defensive side should be running and taking proper reactions too").
   - **Anyone in view who is not in the story** (the user, the same day, on magic-vfx at 0:42, men who "just walk and
     look away as if they are completely oblivious to the battle"): "Both builder and critic should ensure that [every]
     character in the camera view are actively doing things that align with the story." Every figure a viewer can
     read acts the moment: runs, braces, fights, reacts, looks at what matters. A man strolling, idling or looking
     away from a battle beside him is a finding.
   - **A wide shot of many** (the same note, on 0:41): "we should try not to use broad angle view which take a lot of
     character in the view ... because it would be very difficult to ensure every character has good reaction, body
     movement and facial expression that is consistent with the story." Prefer a few figures sharp with the rest a
     soft band; where the whole field must be seen, a wide is short and keeps moving (an orbit, a crane, a fast pan),
     "or use other related methods to cover such issue" (`CAMERA_SHOTS.md` section 20). A held wide with readable men
     in it is a finding, and every readable man in it is checked against the item above.
5. **Tests the skill, not only the film**: Is the tool reusable or written for this one scene? Would another agent,
   reading only the guide, produce this quality? Do the unit tests fail when the behaviour is broken (change a number
   in a scratch copy and see)? Does the guide give numbers or adjectives?
6. **Writes `REVIEW.md`** in the round's folder:
   - **Verdict**: `satisfied` or `not yet`, with counts by severity.
   - **Findings**, most severe first: id, severity (blocker: looks broken; major: the user would stop on it or it is
     clearly below the reference; minor: polish), test time, reference shot and time, what is seen in each (with
     numbers), the still or sheet that shows it, and a concrete fix (the function, the value, the shot to use).
   - **The skill itself**: gaps in the guide, the tools and the tests.
   - **Confirmed fixed** from the last round, each seen on screen, or reopened.

## 7. Skills work together

A scene is never one skill. The roadmap splits skills into **foundations** (the look, surfaces, faces, bodies, the
camera) and **scenes** (a melee, a charge, magic, archery, riding), and scene skills are built on the foundations:

- A scene skill's test uses the current foundations: the look preset, the character surfaces, acting faces, posed
  bodies, a moving camera. When a foundation improves, the scene tests are rebuilt and looked at again.
- When a builder needs something from another skill that is missing or weak, it says so in its delivery and the lead
  passes it on; it does not write a private copy.
- **What a scene skill learns that is basic goes into the foundation, not the scene skill** (the user, 2026-11-27, on
  the sword-fight rework: "if you find something from your learning in sword fight that is more basic/fundamental
  that should be added to the BODY_ACTING and CAMERA_SHOTS, you should change them accordingly too"). True of any
  body doing any action (how a swing is made with the whole body, a dodge, a kick, going down where one stands, a
  struck body that waits for the blow): `BODY_ACTING.md` and `cineActing.js`. True of filming any fast action
  between figures (where the lens stands for a contact, both figures sharp, how it follows and cuts): `CAMERA_SHOTS.md`
  and `cineShots.js`. The scene skill keeps only what is its own (blades, shields, a fight's rules) and calls the
  foundation. A study of a reference sorts its findings this way, and a rework changes the foundations first.
- **A scene skill is made of the closed skills; it invents as little as it can** (the user, 2026-11-27, on the
  magic-vfx and army-rush-battle tests: "You need to use those skills as much as possible instead of inventing new
  things", and "You should invtent as little things as possible and use skill as much as you can"). A close fight is
  the sword-fight kit and the body-acting moves as the sword-fight test uses them; a rider, a charge, a pass, a blow
  from the saddle and a fall from it are the horse-riding kit as its test uses it; a volley is the archery kit; lenses,
  cuts and pace are the camera-shots tools. Before writing any new motion, pose, lens or crowd behaviour, the builder
  looks for it in the closed skills and copies the closed test's way of using it. What no skill has is listed in the
  delivery ("Invented here, and why no skill has it", one line each) and kept as short as it can be; a thing a skill
  already covers does not go on it. Nothing the reference or the user did not ask for is added to a scene (the user
  had magic-vfx's war-beast removed: "that's something new not in the skill").
- **The closed skills' tests at 30 frames a second: the samples** (the user, 2026-11-28, after a battle test left
  most of ARCHERY's acts unused: "there are a lot of good materials in ARCHERY skill and they are very applicable, and
  I don't know why you don't use them. For example, there are archers marching and shooting, archers knee down and
  shooting, commander commanding group of archers, and arrow flying out ... create 30fps sample for all skills in
  film\guides\tests\ ... and ask critic to look at them carefully and judge whether the movie actually used those
  skills as much as possible, especially those in the tests, and ask builder to use them as much as possible too").
  Each closed skill's test is drawn at 30 fps in `outputs/references/skill-tests/<NAME>/` (`frames30/t<ms>.jpg`, a
  sheet for each chapter in `sheets/`, `NOTES.md` with the chapters and where the test's code is), by
  `film/scripts/theater-samples.mjs`, and redrawn when the test's bundle is rebuilt. They are the standard a scene is
  held to:
  - **The inventory.** The builder of a scene, before building, lists every act of every closed test (ARCHERY: a rank
    on an order, walking while aiming, the kneeling line, the arrows in the air, the shield line that takes a volley,
    the big target; HORSE_RIDING: the gaits, the gallop at the lens, the turn that leans, the duck, the shot from the
    saddle, the troop that wheels, riders through each other, the cut from the saddle, the man bowled over, the rear;
    SWORD_FIGHT: the exchanges, the parries, the finisher; BODY_ACTING: runs, dodges, kicks, falls, orders; CAMERA_SHOTS:
    the charge's lenses, whips, slow motion, the archer's shot; FACIAL_ACTING, CINEMATIC_LOOK, CHARACTER_SURFACE) against
    the moment of its scene that could show it, uses it there as the test's code calls it, and puts the list in its
    delivery: used as the test does, or no place in the story, and why.
  - **The critic** checks that list against the frames: each used act beside its sample, frame against frame; each act
    the story had a place for and the scene left out is a finding.
- The last test of a group of skills is a **combined scene**: a short sequence that needs all of them, paired with a
  run of reference shots. It is reviewed like any skill.

## 8. One critic round, then the user

The user's review decides. The user's rule of 2026-11-26, about 16:15: "cut review round limit from 2 round to 1.
The seems that AI review doesn't help that much. human review is more important." (The limit was three, then two,
earlier the same day; the three skills of wave 1 had three rounds, and the arms part of `body-acting` two.)

A critic's verdict is still `satisfied` or `not yet` (`satisfied`: no blockers, no majors, and the critic would put
the test beside the reference in front of the user without a note it could have made itself), but it is given once.

**At most one critic round on one task** (a skill, a combined scene, a skill reopened by a note of the user's),
unless the user asks for more on that task. On 2026-11-28, about 08:20, the user asked for two on army-rush-battle
round 04 ("do 2 rounds of builder-critic"): critic, builder, critic, builder. The second critic reviews the first
builder's round as section 6 says, and the last builder round is reviewed by no critic, as below.

The default, one round:

- Round 01: the builder delivers nearly the whole skill. The critic reviews it once and names what one more round
  can reach: its list is sized for one round, with what will not fit said.
- The fix round after that review is the last builder round, and no critic reviews it. Its delivery says what each
  finding became, measured the way the critic measured it, and lists what is still short, ranked by what a viewer
  sees first. A builder who finds in round 01 that the tools cannot do something says so in that delivery, and the
  lead decides whether the fix round builds the missing tool or changes the approach.
- The lead looks at the frames of the fix round, writes a "Known limits" list at the top of the skill's guide from
  that delivery and from what the review left open, marks the skill's row in the roadmap `moved on after its review`
  (not `satisfied`), and tells the user where the Theater bundle is.
- **The user watches it, and the user's notes decide what happens next.** A note reopens the skill as a new task;
  each note also becomes a line in the guide and, where it can be measured, a test or a check. When the note itself
  says what is wrong (a screenshot, a reference frame to match), the fix goes straight to a builder and the user is
  its reviewer: a critic is used only when a reading of the reference is needed before building.
- An open finding is taken up again when the user asks, or when a later scene's test shows that it matters. A blocker
  still open (something that looks broken) is named to the user.

## 9. Working on a shared machine

- Several builders and critics, other agents and film renders share this machine and this working tree.
- **Every job that loads a film page** (a check, a probe, a review video, a Theater build) runs through
  `node film/scripts/heavy.mjs <command...>`: it waits for one of the machine-wide slots (two jobs at a time since
  2026-11-28 14:45, the user: "let's allow 2 jobs at once"; one before) and for 3 GB of free memory. Never start one
  beside it, and never kill a process that is not your own.
- **Slots are shared in turns between tasks** (the user, 2026-11-28 16:10; by task rather than by session since
  18:55, the lead's choice when the user left it open). A job's owner is `BLOCKYLAND_HEAVY_OWNER`, else the last task
  folder its command names, `outputs/<theme>/<task>` (`outputs/skill-tests/army-rush-battle`,
  `outputs/broken-blocks/episode 1 - Ashes of the Oath`, ...; the last, because a tool kept in another task's folder
  comes before the folder the job writes to). A free slot goes to the task with the fewest jobs running, and within a
  task to its oldest ticket, so one task's four builders no longer keep another task's jobs waiting behind all of
  theirs (one hold waited 71 minutes that way, 13:35-14:46 that day), and two tasks of one session do not wait for each
  other. `heavy.mjs` has no status flag (any arguments are run as a
  command); see the slots in `%TEMP%\blockyland-heavy-slots\slot-*\` (`cmd`, `pid`, `owner`) and the waiters in
  `queue\` (a ticket names its arrival, its process and its version; its first line is its owner).
- **A hold runs as a detached process that writes its own progress log** (a timestamped line as each step starts and
  ends), and the agent reads the log from time to time (the user, 2026-11-28 14:45). Claude Code can stop an agent's
  background shell when memory is low (it did at about 10:28 that day); a detached process goes on, and a stopped wait
  is only the log read again. One script for each hold; nothing appended to a script that is running. Git Bash has no
  `setsid`; start it from PowerShell:
  `Start-Process -FilePath 'C:\Program Files\Git\bin\bash.exe' -ArgumentList @('-c', '"cd /c/<repo> && exec node film/scripts/heavy.mjs bash <script> >> <log> 2>&1"') -WindowStyle Hidden -PassThru`.
- **A hold is short: the rebuild and its frames first, every check once, at the end** (the user, 2026-11-28 16:10,
  after a round in which 3 h 20 min went to a rebuild of 9 s, frames of 2-4 minutes, checks of 36-49 minutes after every
  rebuild and 95 minutes in the queue). A hold between fixes is the rebuild in place, its draws and its frames (about
  5 minutes), so the frames are looked at and the next fix starts at once; it runs only the checks that read what was
  changed since the last hold, each limited with `--from/--to` to the acts touched. The full set (section 5's list and
  the skill's own) runs once, in its own hold, on the build that is handed over.
- **No source edits while your own hold's pages are loading.** A check loads the page from the source as it is when it
  starts, so a line broken half way through a hold breaks every check after it (two checks, 18 minutes, lost that way
  on 2026-11-28). Edit after the hold ends, or in a scratch copy written over the file in one step when it has ended.
- **Planned, not built yet: one page load for all the checks.** Each check now starts its own browser and builds the
  film again (about 1-2 minutes each, 11 checks a full run); one runner that loads the page once and runs every check's
  probe in turn would save about a third of a full run.
- **The user's usage limit is shared by every agent.** Three builders at `xhigh` in parallel used about half of a
  5-hour limit in two hours (2026-11-25). The lead runs **one agent at a time** by default (a builder or a critic), in
  parallel only when the user says the budget allows it, and stops starting agents when the limit is near, leaving the
  rest for after the reset. A builder keeps its rounds short: a delivery note that says what is still short is worth
  more than another silent hour of polishing.
- **Shared engine files** (`claudeDirector.js`, `claudeStage.js`, `claudeActors.js`, `claudeFace.js`, `ironFigure.js`,
  `cineRig.js`, `cineRender.js`, `cineCamera.js`): prefer a new module for the skill. When a shared file must change,
  make the change small and additive with defaults that leave existing films as they are, re-read the place just
  before editing (someone else may have changed it), and run that file's tests (`node scripts/test.mjs --files <file>`).
- **A shared file is never left unparsable**, not for a minute: other builders' pages and studies import it, and a
  page load that fails costs them their turn in the queue. Make a change of several steps in a scratch copy under
  the round's folder, run `node --check` and the file's tests on the copy, write it over the shared file in one step,
  and run `node --check <file>` on the shared file at once. (`cineActing.js` did not parse for five minutes on
  2026-11-27 while four agents were working: an option was added under a name the function already used.)
- Never the full test suite. Nothing is committed, pushed or deployed by a builder or a critic. Output goes under
  `outputs/skill-tests/<name>/`. The Theater bundles under `film/guides/tests/` are for watching and are not committed.
