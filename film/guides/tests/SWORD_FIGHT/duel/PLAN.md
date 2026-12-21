# The duel test: plan

`skilltest-sword-duel.html` · code `src/cinema/skillTests/swordDuel{Story,Moves,Film}.js` · bundle
`film/guides/tests/SWORD_FIGHT/skilltest-sword-duel-theater/` · what it is held to: `REFERENCE_STUDY.md` (this folder).

## The story (one place, one beat)

Evening, the paved yard of a border fort. **Tao, sword-champion of Wu**, bars the gate; **the Maiden of Yue** has come
to pass it. The bout is to the first blade on armour. They fight across the whole yard; she is thrown back and comes
again, he is kicked down and rolls up; each goes over the other's blade and over the other in the air; she dives away
from his spinning slash and rolls; once they stand apart and are still; her cut across his breastplate decides it: it
lifts him off his feet and throws him back across the yard. He is a hero: he lands in a wide crouch, facing her, skids on his heels, is hurt, stands
again, lowers his blade, and bows his head: the way is hers.

Both are heroes of the story (`userData.hero = true`): the one blade that reaches a body lands on armour, throws him
back (the user's direction, round 3: HS 1:09-1:11; no other blade in the film throws anybody), is shown as a wound for
29 frames (`cineActing.wounded`) and does not put him down. Nobody else is in it.

| | The Maiden of Yue (`yue`) | Tao of Wu (`tao`) |
| --- | --- | --- |
| Build | slight, 0.98 tall, narrow | broad, 1.10 tall, wide |
| Colours | jade green and white, a red sash; long black hair in a tail | crimson and black lamellar, bronze pauldrons and breastplate; a top-knot, a short beard |
| Blade | a long teal blade (the game's diamond sword, 1.12 m), right hand | a broad bronze blade (the game's golden sword, 1.05 m), left hand |
| Face | young, large dark eyes, thin brows: resolve, fury, a shout | stern, small eyes, full brows: contempt, fury, pain |

Neither is drawn from a game or show character: both are made with the series' cast kit (`CAST_KIT.person`, the acting
faces of `cineFaceAct.js`, the paint and plates of `cineFigureSurface.js`), as the sword-fight test's two are.

## How it is built

- **Bodies**: `swordKit` cuts in seven planes (`cineActing.swing`), parries solved onto the blade they meet
  (`standCut` ... `on: 'blade'`), dodges (`cineActing.dodge`), the kick (`cineActing.kick`), the thrown body
  (`throwDown`), the wounded hero (`cineActing.wounded`). Every pair is stood by `standCut`; nobody types a mark.
- **What is new** (kept in the test's own moves file, built from the kits' poses): a run of blows written as one
  table, each cut out of the last parry with a wind-up of 1-2 frames; bodies in the air as keys of the same phrase
  (a dash, a leap with the blow on landing, a spin); a skid on both feet.
- **Bodies that turn over** (round 2, the user's note: more of RH's dodging and attacking body moves):
  `src/cinema/cineAcrobatics.js`, a shared module any film can call. `flip` (a somersault in the air, backwards or
  forwards), `barrel` (flat in the air and turning about the body's own length), `roll` (a dive into a shoulder roll,
  or a thrown body's roll backwards, on the ground), `backbend` (from the knees, the trunk laid back level), with
  `tumble` (turns a posed figure about a point just above its hips and keeps it off, or on, the ground). Each move is a
  function of time: `move.pose(t)` gives the joints, the place, the heading and the turn. The moves file's `acro()`
  puts one between two stance poses with planted feet (the take-off and the landing).
- **Clock**: one scene clock on a `timeRamp` with six slow stretches; no hit-stop on steel (`fightTier`).
  Bodies, smears, sparks and dust read the scene clock; the lens, the cuts and the sound keep film time.
- **Frame rate**: `story.fps = 60`. Poses are functions of time, so the Theater draws a new pose on every displayed
  frame; keys stay in 30 fps frame numbers (the kits' unit).
- **Look**: `natural` (the yard's own low evening sun). **Sound**: `epicSound.js`, a cue for every blow at its film time.

## The fight (scene frames at 30 fps; `FR` in `swordDuelStory.js` and the rows of `swordDuelMoves.js` are the truth, printed by `study.mjs --blows`)

The film opens 36 frames before the scene's frame 0 (`FR.open`), so film time = (frame + 36) / 30 until the first
slow stretch.

| # | Frame | By | Cut | Lands on | What the other does / what follows | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| | -36 to 62 | | | | they stand 8 m apart; his blade high; she brings hers up (40) and runs (62) | HS 1:01.2 |
| 1 | 78 | Yue | diagonal, on arrival of a running lunge | air | he spins off the line | HS 1:02.30 |
| 2 | 90 | Tao | backhand out of the spin | her upright blade | | RH 1.77 |
| 3 | 96 | Yue | level | his low blade | | HS 1:03.67 |
| 4 | 102 | Tao | diagonal | her hanging blade | | HS 1:03.73 |
| 5 | 109 | Yue | overhead | his blade | a bind of 8 frames; he throws it off (117) | HS 1:04.00 |
| 6 | 127 | Tao | a low sweep from a crouch (its strike starts at 123) | air | **she turns over backwards, over it**: a back somersault, off the ground at 124, head down at the top, on her feet at 134, 2.3 m back (`cineAcrobatics.flip`) | RH 2.87-3.20 |
| | 134-148 | | | | a stare over his shoulder | HS 1:04.2 |
| 7 | 156 | Tao | level at the head, off a dash | air | she ducks; the duck is her wind-up | HS 1:04.53 |
| 8 | 164 | Yue | rising, out of the duck | his low blade | | |
| 9 | 171 | Tao | overhead | her high blade | she gives ground (0.25 m) | HS 1:05.33 |
| 10 | 177 | Yue | backhand | his upright blade | | |
| 11 | 184 | Tao | diagonal | her upright blade | she gives ground | HS 1:07.37 |
| 12 | 190 | Tao | backhand | her low blade | she gives ground | HS 1:07.72 |
| 13 | 197 | Tao | level | air | she leans back out of it | |
| 14-16 | 208, 214, 221 | Yue | diagonal, level, backhand | his hanging, low, upright blade | she drives him back the other way | RH 2.0-3.0 |
| 17 | 233 | Yue | **level, at his thighs** (its strike starts at 229) | air | **he leaps over it** (off the ground at 230, knees tucked, 1.15 m up); **slow motion: her blade under him** | RH 13.03 |
| 18 | 242 | Tao | overhead, coming down out of that leap | her blade | a bind, **slow motion on the locked blades** | RH 13.08-13.97 |
| 19 | 251 | Tao | a shove off the bind | her body | she is thrown back (3.4 m in 10 frames, 4.4 m at rest) and **turns the flight into a back somersault**, lands on three points with her blade trailing (261), skids low | RH 14.03-14.60 |
| | 270-290 | | | | she looks up from her crouch; he whirls his blade back to his shoulder (274) | RH 14.65 |
| 20 | 296 | Yue | diagonal off a dash | his upright blade | | RH 12.6 |
| 21 | 302 | Yue | backhand | his hanging blade | | |
| 22 | 309 | Tao | level at the head | air | she ducks under and spins | RH 16.28 |
| 23 | 319 | Yue | level, out of the spin | his low blade | he gives ground | RH 19.08 |
| 24 | 325 | Yue | overhead | his high blade | he gives ground (0.3 m) | |
| 25 | 332 | Tao | diagonal | her upright blade | a bind | |
| 26 | 339 | Yue | a front kick to the middle | his body | **slow motion on the sole**; he is thrown (2.8 m in 15 frames), **rolls backwards over his shoulders** on the ground (`cineAcrobatics.roll`), comes up on three points (354), and is up (366) | RH 16.78 |
| 27-33 | 368, 374, 381, 389, 395, 401, 407 | both | her diagonal off a run, his backhand, **her sweep at his legs (29: he jumps it, off the ground at 378)**, **his overhead coming down out of the jump (30)**, his level cut, her rising cut, her backhand | blades; air for the sweep | one moving take; ends in a bind of 8 frames, thrown off (415) | HS 1:07-1:08.7 |
| 34 | 427 | Yue | **level, at his body, out of the throw-off** (its strike starts at 423) | air | **he goes over her blade and over her, flat in the air, turning about his own length** (424-442; `cineAcrobatics.barrel`, up first and over her late), **slow motion as he is over her**; he lands on three points 3.3 m beyond her and skids to 4.2 m | RH 10.43-11.63 (the user's first picture) |
| 35 | 433 | Tao | his blade sweeps over her as he turns in the air | air | **Yue follows through to her left and ducks forward** by 430. She keeps the sword on that side through 440, then rises and turns left to face him. | RH 10.43-11.17 (aerial pass) |
| 36 | 466 | Tao | **a low spinning slash out of the landing**: a whole turn, made by 462; the blade round at knee height | air | **she turns from it and dives away**: off her feet at 463, head first, a hand down, over a shoulder (`cineAcrobatics.roll`), 2.6 m, up on a hand and a knee at 478 | RH 17.53-18.67 (the user's third picture) |
| 37 | 490 | Tao | **level, at her as she kneels**, off a run in (its strike starts at 486) | air | **she springs over it and over his head** in a forward somersault (487-505, hips 2.2 m up; `cineAcrobatics.flip`, up first), **slow motion at the top**; he looks up; she lands 2.3 m behind him, turned to him; he comes round | RH 8.50-9.40 |
| 38 | 520 | Tao | overhead off a long step (feet on the ground; its strike starts at 516) | air | **she dives aside** (off her feet at 517), **rolls over a shoulder** and is up (529); his blade comes down where she stood | RH 16.83-17.33 |
| 39 | 540 | Tao | back-diagonal, as she rises | air | she spins away, two metres | RH 19.08 |
| | 550-596 | | | | they stand apart: his blade goes back to his shoulder, she sinks with her blade low: the one stillness of the fight | HS 1:01.2 |
| 40 | 606 | Tao | level at the head, off a charge | air | she ducks under it and winds her blade back high as she comes up out of the duck (slow motion begins) | HS 1:09.00-9.35 |
| 41 | 614 | Yue | level, across his breastplate | his body (a hero, on armour) | **slow motion, through two shots**; her cut goes on through and carries her into a deep lunge, her blade trailing; **he is lifted off his feet and thrown back**: 3.6 m through the air in 11 frames, arched, legs ahead of him, his free arm wide and his sword arm thrown up behind his head, 0.8 m up; lands in a wide crouch that faces her, his weight back, his head up (625), **skids 1.8 m more on his heels** (636); hurt, a hand to the breastplate (645); stands again (668) | HS 1:09.40-1:11.18 (the user's fourth picture) |
| | 668-796 | | | | she levels her blade at him across the yard; he lowers his (694), she lowers hers; he bows his head (738) | |

Counts: 41 blows in 17.9 s of fighting (one every 0.44 s); 39 blade blows, no thrust; 24 on a blade, 14 dodged (a spin
off the line, a back somersault, a duck, a lean, a leap over a level cut, a duck into a spin, a jump over a sweep, a
flat pass over a cut, a duck through the follow-through, a dive away over a shoulder, a somersault over a cut, a dive and a
roll, a spin away, a duck held), 1 in a body (a hero's, on armour); a shove, a kick and that one cut are the only
things that throw anybody. Inside the runs the blows are 6-12 frames apart, median 7 (the references: 5-10).

### Why a body leaves the ground (round 3; REFERENCE_STUDY.md section 10; `study.mjs` prints it under "jumps")

The user: "a jump is done to dodge an attack". Every flight of 0.25 m or more is a dodge of a cut that starts before
the take-off, or a thrown body:

| Film time | Who | Off the ground | The swing it answers | What the jumper's own blade does |
| --- | --- | --- | --- | --- |
| 5.33-5.67 s | Yue | a back somersault, 0.85 m | 6: his low sweep from a crouch; the strike starts 1 frame before her take-off, the blade arrives 3 frames into the flight | |
| 8.87-9.95 s | Tao | a leap, knees tucked, 1.15 m | 17: her level cut at his thighs; the same timing | 18: his overhead comes down out of it, onto her blade |
| 10.71-11.04 s | Yue | thrown, a back somersault, 0.8 m | thrown by 19, the shove | |
| 13.78-14.62 s | Tao | thrown, over his shoulders, 0.42 m | thrown by 26, the kick | |
| 15.42-15.78 s | Tao | a jump, 0.8 m | 29: her sweep at his legs; the same timing | 30: his overhead comes down out of it, onto her high blade |
| 16.95-18.23 s | Tao | flat in the air, turning, 1.35 m | 34: her level cut at his body; the same timing | 35: she ducks under his blade as her cut carries her left |
| 18.93-19.43 s | Yue | a dive away and a roll, 0.32 m | 36: his low spinning slash; the same timing | |
| 19.73-20.70 s | Yue | a forward somersault over his head, 2.2 m | 37: his level cut at her as she kneels; the same timing | |
| 21.10-21.50 s | Yue | a dive and a roll, 0.3 m | 38: his overhead; the same timing | |
| 24.81-26.11 s | Tao | thrown back, 0.8 m | thrown by 41, the cut on his breastplate | |

The shot before each take-off shows the swing: the blade wound back or coming, beside its owner and not behind his
body (the vault's first shot is from behind Tao for that reason: side-on, his own body hid his blade).

What build 12 had and round 3 changed: Tao's flat pass followed his own cut, with nothing swung at him (now her cut
comes first and his is carried over her); Tao's leap into the overhead followed her step back (now her level cut at
his thighs); Yue's leap and overhead onto his blade, and Tao's jump straight up, answered nothing (both went: she
springs over his level cut instead, and his overhead is made off a long step with his feet on the ground).

### What throws a body, and how far (`study.mjs`, "thrown by")

| Blow | Through the air | At rest | Against the reference |
| --- | --- | --- | --- |
| 19, the shove off the bind | 3.4 m (1.63 of her height), 0.8 m up, 10 frames | 4.4 m (2.11) | RH 14.05-14.63: 4-5 m in 9 frames, a skid of 8 more |
| 26, the kick | 2.8 m (1.18 of his height), 0.42 m up, 15 frames | 3.4 m (1.44) | RH 16.78-17.20: 3 m in 12 frames |
| 41, the cut across his breastplate | 3.6 m (1.53), 0.8 m up (0.34), 11 frames | 5.4 m (2.29) | HS 1:10.00-1:11.18: 1 to 1.5 of his height in the air, feet a third of it up, 2 or more at rest |

A heavy blow on a blade sends the one who takes it back a step (9: 0.25 m; 24: 0.3 to 0.7 m; 30: 0.3 m) or locks in
a bind (5, 18, 25, 33). Nothing sends a struck body toward the one who struck it. Where a fighter comes forward after
taking a blow on his blade, it is his own next cut, 6-7 frames later, inside a run.

### The bodies that turn over (`src/cinema/cineAcrobatics.js`, each a function of time)

| # | Film time | Who | The move | Copies |
| --- | --- | --- | --- | --- |
| 1 | 5.33-5.67 s | Yue | a back somersault over his low sweep | RH 2.87-3.20 |
| 2 | 10.71-11.04 s | Yue | thrown by the shove, she turns the flight into a back somersault, lands on three points, skids | RH 14.03-14.60 |
| 3 | 13.78-14.62 s | Tao | kicked, he rolls backwards over his shoulders and comes up on three points (a fall; round 2 built it from a reading of RH 17.97 that round 3 corrected) | - |
| 4 | 16.95-18.23 s | Tao | over her level cut and over her, flat in the air, turning about his own length, his blade swept over her (slow motion 17.22-17.96) | RH 10.43-11.17 (the user's first picture) |
| 5 | 17.1-18.3 s | Yue | bent back from the knees under his blade, face up, her blade laid level beside her | RH 10.43-11.17 |
| 6 | 18.23-18.6 s | Tao | lands on three points, his blade trailing, and skids | RH 11.17-11.63 |
| 7 | 18.93-19.43 s | Yue | from his low spinning slash: a dive away, head first, a hand down, over a shoulder, up on a hand and a knee | RH 17.53-18.67 (the user's third picture) |
| 8 | 19.73-20.70 s | Yue | a forward somersault over his level cut and over his head; she lands behind him (slow motion 20.00-20.40) | RH 8.50-9.40 |
| 9 | 21.10-21.50 s | Yue | from under his overhead: a dive aside, a roll over a shoulder, up | RH 16.83-17.33 |
| 10 | 24.81-26.5 s | Tao | thrown back by the cut on his breastplate: arched in the air, a wide crouched landing that faces her, a long skid on his heels (slow motion to 25.85) | HS 1:10.00-1:11.18 (the user's fourth picture) |

Each starts with the blow it answers (the take-off 3 frames before the blade arrives, one frame after its strike
starts; Yue is low by the time Tao passes overhead); take-off and landing are stance poses with planted feet; through
a turn the hips ride the arc and the body turns about a point just above them; the blade is out to its own side, level
(a somersault), along the body (the flat pass), across to her left (the duck) or trailing behind the hip (a
three-point landing). `flip` and `barrel` take `drift` (round 3): over 1, the body goes up first and makes most of its
way over the ground late, so it is over the other's head when it is highest and not through him on the way up.

## The slow motion (film frames at 30 fps; `SLOW` in `swordDuelStory.js`)

| Moment | Film time | Rate | Film frames | The lens (slow, nearly still: REFERENCE_STUDY.md section 10) |
| --- | --- | --- | --- | --- |
| Her blade under his leap | 8.95-9.68 s | 1/8 | 22 | from the ground beside her: 5 degrees round, the tilt 4 degrees on |
| The locked blades | 10.03-10.56 s | 1/5 | 16 | the blow landing, then close on the crossing with his face behind it: 5 degrees round, a tenth nearer |
| Her sole on him | 13.62-14.12 s | 1/8 | 15 | low and close beside the kick: 6 degrees round, the tilt 4 degrees on |
| He is over her | 17.22-17.96 s | 1/8 | 22 | low behind her left shoulder, looking across her crouch as he turns overhead, 6 degrees round |
| She is over his head | 20.00-20.40 s | 1/6 | 12 | from the ground beside him, looking up: her tucked body head-down over his raised face; 6 degrees round |
| The cut that decides, and he is thrown back | 24.25-25.85 s | 1/7 | 48 | the last quarter second of the charge shot (her blade wound back high out of the duck, the lens all but standing); close over her sword shoulder on the blade across the breastplate, 5 degrees round and a hand's breadth nearer (0.54 s); low and wide across the line he is thrown along, from the side away from the sun, a lens fixed in the world that drifts 0.2 m: her deep lunge at the left, her back to the lens, his body in the air at the right, against the wall and the sky (1.05 s, the last fifth of a second at full speed) |

Each ends hard: back to full speed in 2 frames. The stillness at 22.2-23.7 s is slow by acting, not by the clock.

## The shots

46 shots in 31.8 s: median 0.57 s, shortest 0.28 s, longest 2.22 s (the last, with the fade). Inside the fighting:
moving takes of 1.0-1.8 s that carry a whole run (an orbit, the lens between the ground and the knee, the Dutch tilt
changing), and inserts of 0.3-0.8 s: over a shoulder (from both ends), a face low and tilted, the blades close, a body
thrown at the lens, two shots from over them. Cuts are on a blow, on a bind or in the air. Whips (`fightWhip`, 6
frames) open three of the shots; none is inside a slow stretch. `node film/guides/tests/SWORD_FIGHT/duel/study.mjs
--shots` prints the list with times.

The moves that turn a body over are filmed as RH films them (REFERENCE_STUDY.md section 9): low, from beside the body
that turns, the sky behind it; the landing in a new shot with the body coming at the lens. A shot that looks up is
taken from the side away from the low sun (its pale glow behind a body is a wash over the picture: builds 09-10). The
fan of a cut ends when its blade starts to turn with a body that takes off. A body thrown BACK lands facing the one
who struck it and is filmed from before it (HS 1:10.63-1:11.07): from behind, a crouched landing is a bent back, and
reads as a fall forward (builds 13-14).

The fight starts 7 m nearer the gate than in round 1 (Yue at x 3, Tao at x 11; the gate is at x 20): each pass over the
other carries it about the yard, and it ends with Yue near x 8 and Tao, thrown, at x 14, before the gate.

| Move | Shots (scene frames) |
| --- | --- |
| the back somersault over the sweep | low beside him: his blade wound behind him, then round; her whole turn against the sky (121-134); then over his shoulder at her landing |
| his leap over her level cut | from the ground beside her: her cut winds and comes, he is still on the ground (226-230); he is over it (slow motion); the blow lands; the locked blades |
| the thrown back somersault | low behind her, the flight coming at the lens (248-270) |
| the backward roll | beyond him, low: he rolls at the lens and comes up (341-360) |
| her level cut and his pass over her | Stay side-on through the wind-up, take-off and sweep across her body (419-429.5). Cut to her left once the blade is there, 4.65-4.8 m off with a 50 degree lens (429.5-437, slow motion). |
| the three-point landing | beyond him, low: he skids at the lens, she comes up behind him (437-455) |
| his spinning slash and her dive away | beside him: he whirls, his blade comes round low at her (455-463.5); on the ground before her, a lens fixed in the world: she dives at it, his blade reaching behind her, over a shoulder, and up (463.5-480) |
| his level cut and her somersault over him | low behind him, off his shoulder: his blade out wide beside him, coming round at her as she kneels (480-491); from the ground beside him, 5 m off, on the side away from the evening sun, looking up (491-502, slow motion at the top); her landing from beyond her (502-512) |
| his overhead and her dive | low, from her side: his blade up, then down where she stood (512-523); closer as she rolls and rises (523-534) |
| the cut that decides | his charge and her duck (596-612.6); close over her sword shoulder (612.6-614.9); low and wide across the line, from the side away from the sun (614.9-624); his landing and skid from before him, low: he comes down facing the lens and slides away from it (624-641); his face, hurt (641-656); over her shoulder across the yard as he stands again |
