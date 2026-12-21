# Sword duel skill test: take-over record

The task: a new Theater Mode test in `film/guides/tests/SWORD_FIGHT/` whose sword fight matches the pace and
smoothness of two references (`outputs/references/rescue-of-herobrine`, `outputs/references/herobrine-vs-steve`).
The study of them is `REFERENCE_STUDY.md`, the plan `PLAN.md` (both beside this file).

Round 2 (2026-12-19, the user's note on the first bundle): "not bad, but there is not enough body movement in
outputs\references\rescue-of-herobrine\frames60 being incorporate. There are a lot of cool dodging and attacking body
movements, like this one [the picture at RH 0:11: the attacker flat in the air, turning, over a defender bent back
from the knees]. Add more of those body movements". Their picture:
`outputs/skill-tests/sword-duel/user-notes/img01_rescue_0m11_aerial-spin-over-backbend-dodge.png`.

Round 3 (2026-12-19, three notes on build 12; pictures `img02`, `img03`, `img04` in the same folder):
- "this jump here doesn't make sense since a jump is done to dodge an attack but there was no sword swing toward the
  person before he jumped" (0:17, Tao flat in the air over her bend).
- "I also want this rolling on the ground move to be included for dodging an attack" (RH 17.95-18.67).
- "if you compare with outputs\references\herobrine-vs-steve\frames60\01m{09|10}s.jpg and see how slow the camera is
  and how much knock back there is when a significant hit happened on the armor, the knock back is clearly not enough
  and the person even fall forward instead of fall multiple steps back" (0:25, the deciding cut).
What each means for the test is REFERENCE_STUDY.md section 10 and PLAN.md ("Why a body leaves the ground", "What
throws a body, and how far").

## Files

| What | Where |
| --- | --- |
| the page | `skilltest-sword-duel.html` |
| the clock: scene frames of every moment, the six slow stretches, 60 fps | `src/cinema/skillTests/swordDuelStory.js` |
| the fight as one table of blows, the bodies, the cameras | `src/cinema/skillTests/swordDuelMoves.js` |
| set, cast, effects (smears, sparks, dust), faces, sound, the page's checks | `src/cinema/skillTests/swordDuelFilm.js` |
| **the moves that turn a body over (round 2; shared, any film may call it)** | `src/cinema/cineAcrobatics.js`, unit test `tests/cineAcrobatics.test.js` |
| the fight on box figures without a browser: checks and strips | `film/guides/tests/SWORD_FIGHT/duel/study.mjs` |
| the bundle | `film/guides/tests/SWORD_FIGHT/skilltest-sword-duel-theater/` |
| run output (strips, logs, frames) | `outputs/skill-tests/sword-duel/` |

Shared files touched: none of `cineActing.js`, `cineSwordFight.js`, `cineCamera.js`. Two additive lines elsewhere:
the name `cineAcrobatics` in the `render` group of `scripts/test.mjs`, and the test's entry in `film/README.md`
("sword-fight"). The existing sword-fight test's files were not touched.

## How to work on it

- `node film/guides/tests/SWORD_FIGHT/duel/study.mjs [--blows] [--shots] [--slides] [--debug]` prints, in seconds:
  the stands, `auditBlows({ swords: true })` on the scene clock, the tempo, the shots, feet that slide, blades in
  bodies, and (round 2) at every HALF scene frame, which is what a 60 fps film draws: a body through the other body
  (`cineInto.bodiesInto`), a blade under the ground, a blade in the other body off a blow.
- `node film/scripts/acting-strip.mjs film/guides/tests/SWORD_FIGHT/duel/study.mjs <names> --out=outputs/skill-tests/sword-duel/strips [--30]`
  draws box figures (names comma-separated, one argument): the film's own cameras by part (`f1_opening` ...
  `f10_end`), a square-on side view (`s1` ... `s7`), and for the moves that turn a body over: `a1_flip`,
  `a2_thrown`, `a3_kicked`, `a4_over`, `a5_vault`, `a6_dive`, `a7_leap`, `a8_roll`, `a9_knock`, `a9_fly` (every
  scene frame, square-on, no slow motion) and `c1_flip` ... `c9_knock`, `c9w`, `c9s` (the film's own cameras and
  clock). The box figures' limbs are coloured by side (right blue, left red), not by fighter: tell the two apart by
  the blade (silver is hers, gold his) and by size.
- A row of the fight is one `cut(n, frame, by, plane, { on, parry, dodge, air, bind, give })` in `swordDuelMoves.js`;
  its frame is in `FR` of `swordDuelStory.js`. The pairs that the kit can stand for these two bodies were found by
  trying every cut against every parry (Tao's overhead at `tall: .8` for her high parry; a diagonal at `tall: .6` for a
  hanging one; a level cut onto a low blade met `gap: .78` from him).
- **Jumps and thrown bodies** (round 3): the study prints, under "jumps", every flight of 0.25 m or more with its
  film time, the cut it answers (when that cut's strike starts against the take-off), the cut the jumper carries, or
  the blow that threw the body, and for each throwing blow the distance back in metres and in body heights. A flight
  with no cut behind it is printed "NO SWING AT THE JUMPER". A cut that a jump answers has `strike: 4` and the jump
  leaves 3 frames before the contact (`lead: 3`, `air.n`): one frame after the strike starts. The strips `c1a`,
  `c7_leap`, `c10a`, `c4_over`, `c8_roll`, `c5a`, `c6a` are the film's own shots over each take-off: the
  blade that is coming has to be in the picture in the frames before it.
- New in a `cut` row (round 3): the dodge kinds `leap`, `over`, `vault` (the row's own code keys the jumper),
  `diveAway` (a turn from the cut and a dive away from the attacker, `cineAcrobatics.roll`); `whirl: n` (whole
  turns of the attacker's body made by the frame the strike starts); `strike` is kept in the blow's record;
  `extra.throws` (metres: the one blade that throws, row 41) and `extra.smearFrom` (frames before the contact from
  which the blade's fan is drawn). `worldCam(f0, f1, pos0, pos1, look, { fov, roll })` is a lens fixed in the world
  that drifts from one point to another (the ground lens of the dive, the wide of the knock-back, his landing).
  `flip` and `barrel` take `drift` (over 1: up first, over the other late).
- A move that turns a body over is `acro(k, f0, f1, p0, p1, to, make, { name, way })` in `swordDuelMoves.js`: the
  figure stands in stance `p0` at `f0` (the take-off), in `p1` at `f1` (the landing, at `to`), and between them its
  pose, place and turn come from `make(...)`, one of `cineAcrobatics`' `flip`, `barrel`, `roll`. As dodges they are the
  kinds `backflip`, `backbend`, `diveRoll` of a `cut` row. `holds.Y` / `holds.T` keep the other's heading while a
  body passes over it.

## Exchange VI follow-through (2026-12-20)

At 17.05 s, row 34 ended at contact. The backbend then sent Yue's sword back to her right. She now finishes the
cut to her left, dropping forward into a duck with her feet planted. The lens stays on the sweep until frame 429.5
and then looks over her left side. Tao springs to 1.35 m and travels across her later. The take-off, slow motion,
landing and sound cues keep their times.

Run `duel/study.mjs` to check the signed blade angle against the original line of attack. The check also watches
for Yue rising into the countercut or leaning back. Her blade continues 137 degrees left after contact.
The Theater audit includes Tao's aerial pass in its arm-swing checks. The study excludes that pass because the
whole body carries the blade. Check the pass visually and with the collision checks.

## Previous state (2026-12-20, round 3)

Done in round 3 (the three notes on build 12):

**A jump answers a swing at the jumper.** Every flight of the film was re-staged or re-checked so that the cut it
answers starts before the take-off (its strike starts 1 frame before; the blade arrives 3 frames into the flight, in
the space the body has just left) and is in the picture in the frames before it. `study.mjs` prints the list:

| Film time | Who, how high | The swing it answers | What changed from build 12 |
| --- | --- | --- | --- |
| 5.33-5.67 s | Yue, a back somersault, 0.85 m | 6: his low sweep from a crouch | as round 2 (his blade is wound behind him at 5.27-5.33, in the shot) |
| 8.87-9.95 s | Tao, a leap, 1.15 m | 17: her level cut at his thighs (slow motion as he is over it); he carries 18, his overhead out of the leap, a bind | build 12: a leap to attack, nothing at him. Row 17 is new |
| 15.42-15.78 s | Tao, 0.8 m | 29: her sweep at his legs; he carries 30 | as round 1 (her blade wound back at 15.40) |
| 16.95-18.23 s | Tao, flat in the air and turning, 1.15 m | 34: her level cut at his body off the throw-off; he goes over it and over her; he carries 35 | **the user's picture (0:17)**: build 12 had her bend back from HIS blade and no cut of hers; her cut is new, winds at 16.92-16.98 in the shot, and passes under him |
| 18.93-19.43 s | Yue, a dive away and a roll over a shoulder, 0.32 m | 36: his low spinning slash out of his landing | **new: the ground roll as a dodge** (RH 17.73-18.67); two shots: low behind him as he spins, then from the ground before her, she comes at the lens and his blade reaches behind her |
| 19.73-20.70 s | Yue, a forward somersault over his head, 2.2 m | 37: his level cut at her as she kneels | build 12: her leap with an overhead of her own, nothing at her. His cut is new; the shot before her take-off is from behind him, his blade out wide beside him (side-on, his body hid it) |
| 21.10-21.50 s | Yue, a dive aside and a roll, 0.3 m | 38: his overhead off a long step | build 12: he jumped straight up for the overhead; he now stays on the ground |
| 10.71-11.04, 13.78-14.62, 24.81-26.11 s | thrown bodies (the shove 19, the kick 26, the cut 41) | not jumps | |

**The deciding cut throws him back** (HS 1:09.00-1:11.18): Tao is lifted off his feet and thrown 3.6 m through the
air (1.53 of his height; the reference 1 to 1.5), 0.8 m up (0.34; the reference a third), in 11 frames, arched back,
legs ahead of him, free arm wide, sword arm up behind his head; he lands in a wide crouch that faces her and skids
1.8 m more on his heels: 5.4 m at rest (2.29; the reference 2 or more). Build 12: a stagger of 1.6 m and a hunch
forward. Four shots: the last quarter second of the charge shot (slow, the lens all but standing); close over her
sword shoulder on the blade across the breastplate (0.54 s, a star and sparks on the armour); low and wide across the
line (1.05 s, a lens fixed in the world that drifts 0.2 m, a trail of sparks behind him); from before him, low, as he
lands and slides away (0.57 s); then his face, hurt. Sound: a drum under the body cut. `cineSwordFight`'s rule "a
blade never throws a man" is kept for every other blow; the audit's `blade-throw` finding on row 41 is expected.

**Every other heavy blow sends a body back, never forward** (`node outputs/skill-tests/sword-duel/tools/back.mjs`,
not in git: for all 41 rows, the struck body's place along the attacker's line 4, 8 and 14 frames after the blow): the shove +4.15 m, the kick +2.64 m, the cut
41 +4.43 m; a heavy blow on a blade 0.25-0.7 m back (rows 9, 24, 30) or a bind (5, 18, 33). The rows that read
"forward" are weight-2 parries after which the struck fighter's own next cut steps in 6-7 frames later.

**The camera in a slow stretch** is slow and nearly still: 4-6 degrees of turn, 3-4 of roll, 0.1-0.2 m nearer, or a
lens fixed in the world; the charge shot finishes its move before the slow motion begins.

Also in round 3: `cineAcrobatics.flip` and `barrel` take `drift` (a test for it: 15 of 15); the face beats of parts
VI-X follow the new moves; 41 blows (14 dodged, 24 on a blade, a shove, a kick, 1 in a body), 46 shots (median 0.57 s),
31.83 s; the soundtrack was exported again for build 13 (`duel.wav`, 31.8 s).

Builds, each in place (`film/guides/tests/SWORD_FIGHT/skilltest-sword-duel-theater/`), each followed by all 1910
frames at 60 fps (`outputs/skill-tests/sword-duel/samples/frames60/`) and sheets of them
(`outputs/skill-tests/sword-duel/review/r13-*.jpg`, `r14-*.jpg`, `r15-*.jpg`):
- **13**: all three notes. Read on the frames: every take-off shows its swing (sheets `r13-j1` ... `r13-j7`); the roll
  reads as the reference's (the roller at the lens, the blade behind). The wide of the knock-back looked straight into
  the evening sun (a pale wash; the near-white measure does not see it); his landing was filmed from behind him.
- **14**: the wide from the other side of the line (the wall and blue sky behind him); in the flight his sword arm is
  thrown up behind his head (out to his side it pointed at this lens, over his head); his face shot turned from the
  pale sky. Read on the frames: the wide reads; the landing, a three-point crouch seen from behind, is a bent back,
  which reads as the fall forward the user named.
- **15**: the landing re-staged (`braced` in `swordDuelMoves.js`: a wide crouch facing her, weight back, head up) and
  filmed from before him; the fan of the deciding cut drawn only from the start of its close shot and fainter
  (`smearFrom`, `smearStrength`: through the slow motion its first frames were a pale wedge behind her); his face
  shot turned further, the pale sky out of it. Read on the frames (`r15-knock-a`, `r15-knock-c`, `r15-big`,
  `r15-takeoffs`): the cut, the flight, the landing and the skid read as the reference's; every take-off still shows
  its swing.
- **16, the one there now** (9.71 MB, 31.83 s, with sound): the same picture as 15, built again after the last edit
  to the sources (a comment), so that its stamp is the newest; the frames were not drawn again.
- Chains: `powershell -File <scratch>\chain09.ps1 <n>` (sound, build, frames) for 13; `chain10.ps1 <n>` (build, frames)
  for 14-15, which changed no time of the film; the build alone for 16. Each started detached (`Start-Process`), its
  log read with `film/scripts/wait-job.mjs`. Sheets of drawn frames:
  `node outputs/skill-tests/sword-duel/tools/sheet.mjs <t0> <t1> <every nth> <cols> <out.jpg> [cell width]`, or
  `--at t1,t2,... <cols> <out.jpg> [cell width]`, or `--glare <t0> <t1>` (not in git).

Measured on build 15's frames: no frame over 14% flat near-white (worst 6.0%, a spark at 16.45 s). That measure does
not see the sun's pale glow: look at any shot that is re-aimed.

Tests (after the last code edit): `node scripts/test.mjs --files` over the eight files of the test: 17 test files,
620 of 620 pass; `tests/cineAcrobatics.test.js` 15 of 15; `tests/agentsMap.test.js` 3 of 3
(`outputs/skill-tests/sword-duel/tests-16.log`).

Known and left:
- `auditBlows({ swords: true })`: 10 findings: `no-wind` 78; `jump` 102, 242, 296, 302 (a fist arriving with a dash or
  a leap); `early-answer` 164, 177, 368, 389; `blade-throw` 614 (expected, above).
- Blades in the other body: frame 105, 1 cm (round 1). At half frames: 89.5, 176.5 (2 cm), 189.5, 301.5, 309.5-310,
  335, 373.5 (17 cm), and 606 (her head 9 cm in his forearm's box as she ducks under his charge). Not addressed.
- 74 frames on which a standing fighter's soles both move over 1 cm (worst 37 cm, at a dash's start).
- The references also jump to attack (RH 10.43, HS 1:06); the user's rule is stricter than they are, and the test now
  has no jump that is only an attack.
- The reference's "roll on the ground" (RH 17.73-18.67) is, frame by frame, a dive AWAY from the attacker, head
  first, over a shoulder, coming at the lens (REFERENCE_STUDY.md section 10), not a roll backwards; the test copies
  what the frames show. The roll backwards from the kick (13.78-14.62 s) is kept: a fall, not a dodge.
- RH moves not built: two whole-turn spin cuts in a row (1.83-2.23; one whole-turn spinning slash is in, row 36), the
  flat spin slash at arm's length (4.03-4.67), a twist about the body's length as a dodge (3.30-3.57), the knee drop
  under a jumping cut (19.57-19.90).
- Nobody but the builder has seen round 3. No AI critic round was run (the brief).

If the fight's frames change: re-run `study.mjs` (all 25 stood blows must land; "every jump answers a swing at the
jumper"), export the soundtrack again when a film time moved (its cues are film times), rebuild with `--audio`, and
`--redraw` the frames. A change to `FR` moves every stand after it (the idles are functions of time).

## Round 2 record (2026-12-19)

Done in round 2:
- RH read again for body moves: 26 rows with times, frame lengths and body orientation in `REFERENCE_STUDY.md`
  section 9 ("Body moves, round 2").
- `src/cinema/cineAcrobatics.js` and its unit test (14 tests; four planted bugs are caught).
- Ten moves that turn a body over, spread through the duel in both fighters (PLAN.md, "The bodies that turn over"),
  three rows added to the fight (34 the level cut and the pass over her bend, 35 her leap, bind and somersault over his
  head, 36 his jump and her dive roll), rows 6, 19 and 26 re-made (a back somersault over the sweep; the thrown flight
  as a back somersault; the kicked body rolling backwards), ten shots added or re-aimed, two slow stretches added.
- The last pass (row 39) re-made: the half-frame check found her head through his head as she went by him (round 1
  had not measured bodies against each other); she now goes out to her side and round the point of his blade.
- Sound re-exported (take-offs, skids): `outputs/skill-tests/sword-duel/duel.wav`, 31 s.
- Builds 09-12 in place (`film/guides/tests/SWORD_FIGHT/skilltest-sword-duel-theater/`); build 12 was the last of round 2
  (11.4 s to build, 9.7 MB). After each, all 1861 frames were drawn at 60 fps
  (`outputs/skill-tests/sword-duel/samples/frames60/`) and the new moves read frame by frame on sheets
  (`outputs/skill-tests/sword-duel/review/r2-*.jpg`, `r3-*.jpg`), the pass over her beside the user's picture.
  What the frames showed, and what was changed for it:
  - build 09: the shot from the ground under her somersault looked into the evening sun's pale glow (a wash over the
    picture; the near-white measure did not catch it, a pale lilac is not white) -> build 10: that shot is taken from
    the other side, 5 m off, her body against the blue of the sky. The fight had drifted 7 m from the gate into the
    yard's far end, so the ending no longer stood before the gate -> the fight starts 7 m nearer the gate (Yue x 3,
    Tao x 11, both z 1.5) and the light's focus moved with it (`BASE.focus` in `swordDuelFilm.js`).
  - build 10: in the pass over her his body was a closed bundle beside the picture's spread limbs -> build 11: legs
    split, the free arm out (`flat` of the barrel in row 34).
  - build 11: for four frames after his level cut its fan went on with the blade as he took off (a pale sheet through
    his body) -> build 12: a blow may give its own `smear` (frames its fan lasts past it); row 34 gives 2.
- Measured on the drawn frames: no frame over 14% flat near-white (worst 3.0%, the spark at 16.37 s).
- Tests: `node scripts/test.mjs --files` over the eight files of the test: 619 of 619 pass;
  `tests/cineAcrobatics.test.js` 14 of 14; `tests/agentsMap.test.js` 3 of 3
  (`outputs/skill-tests/sword-duel/tests-03.log`).

Known and left:
- `auditBlows({ swords: true })` on the scene clock: 15 findings, all of the first round's kinds: two `no-wind` (a blow
  struck on arrival of a flying lunge or a leap), seven `jump` of 1.20-1.45 m a frame (a fist arriving with a dash, a
  leap or a jump), six `early-answer` of 6-13 cm (a parry that is the recovery from the defender's own cut).
- One frame (105) on which his blade is 1 cm inside her head's box; frame 609, his point 2 cm under the ground as he
  hunches; at half frame 600.5 (the deciding cut) their fists are 7-10 cm inside each other's forearms' boxes.
- At half frames in the first round's part of the fight (the new check measures them; round 1 did not): 89.5 his
  blade 3 cm in her head's box, 189.5 9 cm, 373.5 17 cm (each a cut she leans or ducks out of: at the whole frames
  either side it is clear); 301.5 her blade 5 cm in his chest's box; 309.5-310 her head 7-8 cm in his forearm; 335
  their forearms 10 cm in each other (the bind before the kick). Not addressed in round 2.
- 589.5: her blade 8 cm under the ground as she holds the wind-up low.
- About 48 frames on which a standing fighter's soles both move over 1 cm (worst 36 cm, at a dash's start).
- RH moves not built: the two whole-turn spin cuts (1.83-2.23), the flat spin slash at arm's length (4.03-4.67), a
  twist about the body's length as a dodge (3.30-3.57), the knee drop under a jumping cut (19.57-19.90).
- Nobody but the builder has seen round 2. No AI critic round was run (the brief).
