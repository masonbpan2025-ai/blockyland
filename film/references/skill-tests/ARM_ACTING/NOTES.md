# ARM_ACTING: 30 fps Reference Scenes & Reuse Guide (the body-acting skill's second test: arm gestures)

> **This file is in git; the frames it names are not.** Relative paths below (`frames30/`, `sheets/`) are under `outputs/references/skill-tests/ARM_ACTING/`.

The arm-gestures test of the body-acting skill (round 09), drawn from `film/guides/tests/BODY_ACTING/skilltest-arm-acting-theater` on 2026-12-08: **1,588 frames at 30 fps** (`0.00–52.90 s`, `t000000.jpg`–`t052900.jpg`), `1280×720`, `cinema` quality, the Theater's own picture with its act labels and controls.

The user, 2026-12-08: "current arm movement in the movie are often weird and stiff. Create a new theater model test in @film/guides/tests/BODY_ACTING focus on all kinds of arm movement in a movie, such as pick a cup to drink, wave, put hand on other person's shoulder for encouragement, punch, pointing to objects, reaching for objects, throw objects, praying, hands on head because of fear, etc ... Make sure the arm movements used proper rig and the movements are natural".

> **State (2026-12-08): one builder round, one viewing by the user ("mostly good. Small issues: some arms are too detached from the body"), and the fix for that note (shoulder caps; frames drawn again the same day). No critic has read it, the user has not seen the fix, and no page check (`check-film-*`) has been run on it.** What has been run: the test's own arm check on every frame, on box figures (`study-arms.mjs`) and on the film's dressed figures in the built page (`window.pilot.checkArms()`, `checkSolids()`), both clean, an arm off its shoulder among what they read; `tests/cineGesture.test.js` (11 tests). There is no `BEFORE` control in this film: every scene is a model.

**How builders and critics use this file** (`film/guides/SKILL_BUILDER_CRITIC.md` §7, `film/BUILDER_CRITIC.md` §1):
- **Builder:** every arm move of a film that is not a weapon's (a wave, a point, a reach, a thing picked up, handed over, drunk from, thrown or caught, a punch, a hand on someone, a prayer, hands over the head, a hand over the eyes, a fist raised) is a recipe of `src/cinema/cineGesture.js`, called the way `armActingMoves.js` calls it. Weapons stay with `cineActing.js` (`BODY_ACTING/NOTES.md`).
- **Critic:** hold each arm move beside `G1`–`G21` below, frame by frame through the move; the bars are at the end of this file.

- **Frames:** `frames30/t<milliseconds>.jpg` (`t014867.jpg` = `14.867 s`). The sampler's 10 sheets hold 12 frames across about 5 s each and span two or three scenes: **read the frames**, not the sheets, for anything that moves.
- **Guide:** `film/guides/BODY_ACTING.md` ("Known limits: round 09" first; "Arm gestures" in section 1; "Added in round 09" in section 2).
- **Test code:** `src/cinema/skillTests/armActingStory.js` (the acts, 21 labels, times), `armActingMoves.js` (the marks, stances, every gesture call, the things in the hands, the lenses: no set, no costumes), `armActingFilm.js` (set, cast, light, sound, the page's own checks); `film/guides/tests/BODY_ACTING/study-arms.mjs` (the same moves on box figures, without a browser). Page: `skilltest-arm-acting.html`.
- **Redraw** (a detached job; `--redraw` draws every frame again over the one on disk, without it the sampler skips a frame that is there): `node film/scripts/theater-samples.mjs film/guides/tests/BODY_ACTING/skilltest-arm-acting-theater outputs/references/skill-tests/ARM_ACTING --name=ARM_ACTING --redraw`

---

## Core APIs & Key Known Limits

- **Core module:** `src/cinema/cineGesture.js`. A gesture is the PATH OF THE HAND (on a spot of a body, at a point of the world, or by the shoulder in shares of the arm), the way the elbow points and how the hand is turned, solved on every frame onto the rig's own arm IK (`ikL/ikR`, `poleL/poleR`, `wristL/wristR` of `poseFigure`), with the trunk's, the shoulder's and the head's share on their own keys.
- **Playing it:** `const P = G.perform(fig)`; `const m = P.add(seconds, G.wave(fig, {...}))` (returns the gesture's marks in seconds); every frame `const r = A.resolve(fig, mark, body(t)); director.act(fig, r, t, P.pose(t, r, r.q))`. The mark carries its ground height (`y`). Once per figure, before `compactCast`: `wristFists(fig)` and `shoulderCaps(fig)` (`ironFigure.js`; `perform` calls the second itself).
- **Recipes:** `wave`, `point`, `shade`, `pickUp`, `give`, `take`, `putDown`, `toRest`, `drink` (+ `cupPose`, `cupFrame`), `wipe`, `toss`, `catchIt`, `throwOver`, `flight`, `punch`, `handOn` (+ `pressed` for the one it lands on), `pray`, `cower`, `cheer`, `look`, `hold`, `release`. Places: `spot(fig, 'shoulder' | 'mouth' | 'brow' | 'chest' ..., { side, by })` (`SPOT_NAMES`). Sizes: `armDims(fig)`.
- **Shoulders:** a raised arm's root end is IN the trunk: `shoulderCaps` carries the arm's box on from its pivot into the trunk by what the pose opens the joint, and no recipe lifts a shoulder more than 0.12 (shrug and lift together). The user's note of 2026-12-08: before it, the arm's root stood 8–21 cm off the trunk, beside the jaw, in `G1`, `G2`, `G5`, `G12`, `G13`, `G16` and `G21`.
- **Checks:** `G.armThrough(fig, { others })` (an arm inside its own or another's trunk or head), `G.shoulderGap(fig)` (metres of air between an arm's root and the trunk), `P.last.R.short` (a contact out of reach, metres); the test's `node film/guides/tests/BODY_ACTING/study-arms.mjs` and the page's `window.pilot.checkArms()`.
- **Key Known Limits (`film/guides/BODY_ACTING.md`, "Known limits: round 09"):**
  1. **A hand is a block.** A "palm on a shoulder" is a fist laid on it, "palms together" are two fists side by side, a point is a fist on a straight arm, a cup is pinned beside a fist. Nothing here shows fingers.
  2. **The crown of the head is out of reach** of this rig's arm: hands "on the head" are beside it above the jaw (`cower`), the shading hand is at the brow on its own side (`shade`).
  3. **A hand on a shoulder sits beside the other's jaw** (a block figure's shoulder is under the edge of its head). Film it from in front of both, as `G17`/`G18` do; from behind it reads as a hand at the neck.
  4. **A block head in profile shows no face.** Two people who look at each other are staged three-quarters to the lens or side by side; a gesture's own look is turned down (`lookAmt` / `amt` 0.4–0.75) where the lens is on the face. Copy the marks of `G7`, `G17`, `G19`.
  5. **The kit moves arms, trunk and head; the legs are the body pose's.** A throw's weight (back foot, then front foot) and a punch's stance are stances blended by the scene (`THROW_BACK` / `THROW_FWD`, `FIGHT` in `armActingMoves.js`); copy them with the gesture.
  6. **Things are moved by the film, not by the kit:** between a gesture's `grab` and `release` / `taken` / `down` marks the thing is put at the hand each frame (`things(t)` in `armActingMoves.js`; a cup with `cupPose`); a thrown thing is `flight(from the hand on the release frame, to, { time })`.
  7. **One gesture per arm at a time** (`P.add` throws on an overlap): chain with the next recipe's `from:` key (`pickUp` → `give` → ...) or `toRest`.
  8. **`P.pose` turns the head itself** and hands its target on as `q.gazeAt`. Never also pass that target as `q.look` to `claudeDirector`'s `act`: the head turns twice.
  9. **Checked on three plain figures 0.94–1.08 tall.** `armThrough` reads the rig's trunk and head boxes: pauldrons, a helmet's brim, a wide mantle or a much bigger body are not read and not tried.
  10. **A shoulder cap is a block, and only a figure that `perform()` or `shoulderCaps()` was called on has one.** The trunk's top corner stays a square shoulder above a raised arm; a hem painted along a sleeve's top shows as one line where the cap begins. Not tried under a pauldron, a mantle or a cape (`perform(fig, { caps: false })` leaves a covered shoulder alone).
  11. **Faces turned from the sun needed a bounce** in five acts (a man looking down at a cup has no sun on his face): `armActingFilm.js` `BOUNCE`. That is this film's light, not the kit's.

---

## Quick-Lookup Scene Inventory (`G1`–`G21`: every one reusable)

| ID | Reusable Scene | Act | Time (s) | Frame Range (`frames30/`) | Sheet | Use This Scene When... | Primary API |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **G1** | Friendly wave beside the head + a small answering wave from the elbow | I | `0.00–3.05` | `t000000`–`t003033` | `sheets/01` *(tiles 1–7)* | Someone greets, someone answers without making much of it | `wave(fig, { side, to })`, `wave({ high: 0, swings: 2 })` |
| **G2** | Big wave over the head from far off | I | `3.05–5.50` | `t003067`–`t005467` | `sheets/01` *(tiles 8–12)* | Hailing someone at a distance, calling a group over | `wave(fig, { high: 1.6, size: 1.15, tempo: 1.2 })` |
| **G3** | Point at a far thing on a straight arm, thrust out again | II | `5.50–8.20` | `t005500`–`t008167` | `sheets/02` *(tiles 1–6)* | "There": a target, a rider on the ridge, the way to go; over the pointer's shoulder so the line to the thing is seen | `point(fig, { at, jab: true })` |
| **G4** | Point at a near thing on a bent arm | II | `8.20–10.50` | `t008200`–`t010467` | `sheets/02` *(tiles 7–12)* | "This one", a thing on a table within a pace | `point(fig, { at, extend: .72 })` |
| **G5** | Hand over the eyes, looking far | III | `10.50–14.00` | `t010500`–`t013967` | `sheets/03` *(tiles 1–8)* | A lookout, someone searching the horizon into the sun | `shade(fig, { side, at })` |
| **G6** | Reach across a table and pick a thing up | IV | `14.00–15.75` | `t014000`–`t015733` | `sheets/03` *(tiles 9–12)* | Taking bread, a letter, a key from a surface | `pickUp(fig, { at, carry })` |
| **G7** | Thing handed over, taken in the other's hand, set down | IV | `15.75–18.80` | `t015767`–`t018767` | `sheets/04` *(tiles 1–8)* | Passing anything from one person to another; putting a thing down | `give({ to, from })`, `take({ at })`, `putDown({ at })` |
| **G8** | Cup taken off the table | V | `18.80–20.25` | `t018800`–`t020233` | `sheets/04` *(tiles 9–12)* | The start of any drink | `drink(fig, { cup })` to its `lifted` mark |
| **G9** | The drink: cup level to the mouth, cup and head tipped back together | V | `20.25–21.85` | `t020267`–`t021833` | `sheets/05` *(tiles 1–5)* | Drinking from a cup, a flask, a bowl (side view) | `drink` `mouth` → `tipped` → `lowered`; `cupPose`, `cupFrame` |
| **G10** | Mouth wiped with the back of the other hand, cup set down slowly | V | `21.85–24.30` | `t021867`–`t024267` | `sheets/05` *(tiles 6–12)* | After a drink or a bite; a man done with something | `wipe(fig, { side })`, `drink`'s `down` |
| **G11** | Underarm toss across a table, caught in two hands | VI | `24.30–27.30` | `t024300`–`t027267` | `sheets/06` *(tiles 1–7)* | Tossing an apple, a purse, a key to a friend | `toss({ at })`, `catchIt({ at, from })`, `flight` |
| **G12** | Overarm throw at a target, from the side | VII | `27.30–29.25` | `t027300`–`t029233` | `sheets/06` *(tiles 8–12)* | Throwing a stone, a snowball, a torch: the order hips, trunk, elbow, hand | `throwOver(fig, { at })` + the throw stances |
| **G13** | The same throw from the front | VII | `29.25–31.50` | `t029267`–`t031467` | `sheets/07` *(tiles 1–5)* | A throw at the lens side: the free arm points, then is pulled in | `throwOver` |
| **G14** | Guard and jab | VIII | `31.50–32.65` | `t031500`–`t032633` | `sheets/07` *(tiles 6–8)* | A fist fight's opening, a brawler testing his man, training at a bale | `punch(fig, { at, jab: true })` to its `jab` mark |
| **G15** | The cross | VIII | `32.65–34.70` | `t032667`–`t034667` | `sheets/07` *(tiles 9–12)* | The blow that lands with the hip behind it | `punch` `hit` mark |
| **G16** | Hands over the head in fear at a thunderclap, a look out, slowly down | IX | `34.70–38.50` | `t034700`–`t038467` | `sheets/08` *(tiles 1–8)* | A bolt, an explosion, a roar, arrows overhead: the unarmed answer | `cower(fig, { hold, peek })` + a crouching stance |
| **G17** | Hand laid on a frightened man's shoulder | X | `38.50–40.40` | `t038500`–`t040367` | `sheets/08` *(tiles 9–12)* | Comfort, encouragement, "steady", a captain and a recruit | `handOn(fig, { of, spotSide })`, `pressed(other, ...)` |
| **G18** | Two pats, the hand staying on the shoulder as it moves | X | `40.40–43.50` | `t040400`–`t043467` | `sheets/09` *(tiles 1–7)* | The same, closer; "well done" | `handOn({ pats: 2 })` `pat1`, `pat2`, `off` |
| **G19** | Prayer: one person, hands together before the breastbone, the head bowed | XI | `43.50–46.00` | `t043500`–`t045967` | `sheets/09` *(tiles 8–12)* | A prayer, grace before a meal, a vow, a plea | `pray(fig, { hold, bow })` |
| **G20** | Three praying, no two starting together | XI | `46.00–49.70` | `t046000`–`t049667` | `sheets/10` *(tiles 1–7)* | A group at a shrine, a grave, before a battle | three `pray` calls 1.55 and 0.65 s apart, each its own `hold` (56–110 frames) and `bow` (0.24–0.36 rad) |
| **G21** | Three fists raised, no two together | XII | `49.70–52.90` | `t049700`–`t052900` | `sheets/10` *(tiles 8–12)* | A cheer, "aye!", a victory | `cheer(fig, { side, pumps })`, starts 0.16–0.2 s apart |

---

## The scenes, frame by frame (what to read, where)

Marks are the gesture's own, in film seconds (`armActingMoves.js` `times`); a frame is `frames30/t<ms>.jpg`.

- **G1 the wave** — arm up at `0.85` (`t000867`): the upper arm goes out to the side and STAYS; the forearm swings from the elbow 33° out and 18° in, 5.5 frames a swing, the fist trailing it; three swings, the last ones 18% smaller each; the trunk tips toward the waving side and answers each swing a frame behind the arm, the head tilts the other way. Tam's answer is up at `1.73` (`t001733`): low, from the elbow, two swings, and he goes on looking at her. Wrong would be: the whole arm sawing from the shoulder, or a hand that stops dead at each end.
- **G2 from far** — up at `3.66` (`t003667`), down from `4.84`: the arm nearly straight overhead, bigger and slower swings (the same recipe at `high: 1.6, size: 1.15, tempo: 1.2`), the shoulder lifted 11 cm, the trunk rocking a frame behind the arm. **Read the shoulder** (`t004200`, the frame of the user's note "some arms are too detached from the body"): the upper arm comes out of the trunk's top corner; before the fix its root end stood in the air beside the jaw. Wrong would be: any air between the arm's root and the trunk.
- **G3 the far point** — out at `6.28` (`t006267`): the head goes to the target first (6 frames), the fist comes up folded by the chest and runs out along the line from shoulder to target; straight (under 18° at the elbow) through the hold; pulled back a fifth and thrust out again by about `7.12`; back from `7.55`. The lens is behind his shoulder: fist, arm and target on one line.
- **G4 the near point** — out at `8.88` (`t008867`): the hand stops at 0.72 of the arm's length, the elbow bent, the FOREARM on the line to the loaf (within 6°); back from `9.95`.
- **G5 the hand over the eyes** — up at `11.22` (`t011233`), down from `13.02`: the hand flat at the brow on its own side, the elbow out and up, the shoulder lifted 11 cm (it was 20, with the arm's root off the trunk behind the head), the upper arm running from the trunk's top corner to the elbow, the head turning 10° each way under the hand, the body leaning a little forward.
- **G6 the reach** — on the loaf at `14.87` (`t014867`), taken at `14.97`, carried by `15.37`: eyes first, then the trunk leans, then the hand comes over the loaf from above, fastest in the middle of the way and slow onto it; it waits on it 3–5 frames before the loaf moves.
- **G7 handed over** — held out at `15.92` (`t015933`), Tam's hand beside it at `16.02`, his from `16.18` (`t016167`); set down at `17.58` (`t017567`): the giver waits with the arm out and looks at the taker; the two hands are on the loaf together for 5 frames; the giver's hand opens away only then.
- **G8 the cup taken** — hand on the cup at `19.72` (`t019733`), lifted at `19.95`: the hand comes over the cup from 6 cm above, waits on it 4 frames, and lifts it 10 cm straight up (5 frames) before it travels.
- **G9 the drink** — at the mouth at `20.35` (`t020367`), tipped at `20.58` (`t020567`), lowered at `21.55`: the cup is level all the way up (the wrist turns against the forearm to keep it so); the head comes down 7° to meet it; then cup and head tip back TOGETHER over 7 frames (40° of cup, 11–14° of head, the trunk leaning back a little), held 18 frames while the cup rocks 3° (the swallows).
- **G10 wiped, set down** — the back of the left hand across the mouth `21.92–22.12` (`t021933`, `t022133`), the head turning against the hand; the cup set down where it stood at `23.08` (`t023067`), slow onto the table.
- **G11 toss and catch** — arm back at `25.07`, let go at `25.27` (`t025267`), caught at `25.89` (`t025900`): the arm swings back past the hip and forward underarm, lets go at waist height and follows the apple up; the catcher's eyes are on the apple, both hands come up 9 frames before it arrives, close on it and give 10 cm toward the chest.
- **G12/G13 the throw** — wound at `28.15` (`t028167`), let go at `28.32` (`t028333`), snowball on the board at `28.62`; again `29.95`, `30.12` (`t030133`), `30.42`: the trunk turns away and the hand goes back behind the ear with the elbow high (10 frames); the hips come round first, then the trunk, the elbow leads the hand, and the hand passes the head on a bent arm and is let go at full reach in front (5 frames from the top); the arm goes on down across the body (7 frames) while the weight goes onto the front foot.
- **G14 guard and jab** — guard at `32.10` (`t032100`), jab on the bale at `32.43` (`t032433`): both fists by the jaw, elbows in, the chin down; the front fist is drawn in 2 frames, out straight in 3, on the bale 2, back in 5.
- **G15 the cross** — on the bale at `33.00` (`t033000`): the shoulder goes back 3 frames, the fist goes out straight in 4 with the hip and the trunk turning behind it (the trunk turns 0.84 rad through the blow), stays on the bale 2 frames, is back at the guard in 5; the other fist stays at the jaw.
- **G16 fear** — thunder at `35.25`, he starts at `35.32` (`t035333`), covered at `35.58` (`t035567`), looks out at `36.95` (`t036967`), hands down from `37.28`: the shoulders jump first (2 frames), the hands fly up the front of the body and are at the head by frame 7, the left a frame behind, and clutch the head above the jaw with the elbows in beside the face; the body drops into a crouch; it trembles (6 mm) through the hold.
- **G17/G18 the hand on the shoulder** — on at `39.52` (`t039533`), pats at `40.75` and `41.05` (`t040767`, `t041067`), off at `42.05` (`t042067`): the hand comes over the shoulder from 9 cm above and lands softly (the last 4 frames), the shoulder dips under it; it stays ON the shoulder while both men breathe and the small one straightens; a pat lifts the hand 5.5 cm in 4 frames and lands it again in 3, the two pats 9 frames apart; it lifts off 7 cm before it goes home; Tam's head comes up and round to him from `40.20`.
- **G19/G20 the prayer** — Ilsa's hands meet at `44.38` (`t044367`), her head bows by `44.60`; Tam's meet at `45.93`, Bram's at `46.58` (`t046567`); heads up `48.27`–`48.67`, hands part `48.73`–`49.13`: both hands come up the front and meet before the breastbone, the left a frame and a half behind the right; the head bows after the hands meet; the hands settle 2.5 cm higher over the next 6 frames and are held, moving only with the body's breath; the head comes up first (7 frames), then the hands part.
- **G21 the fist raised** — up at `50.33` (Bram, `t050333`), `50.53` (Ilsa), `50.69` (Tam): drawn in by the shoulder 6 frames, driven up straight in 4 with the shoulder carried up 12 cm (it was 28: the arms began at the ear), pumped twice, brought down folded; Tam raises his left. The raised arm stands on the shoulder, beside the head, from the trunk's side up.

---

## Critic Bars (numbers a frame can be held against)

| What | Bar | Where measured |
| --- | --- | --- |
| A contact (a hand on a thing, a shoulder, a mouth, the other's hand) | within 2 cm on every frame of its hold; never "near" | `G6`, `G7`, `G17`–`G18`; `P.last[side].short` 0 |
| An arm inside its own trunk or head, or another's | never (3 cm slack) | `armThrough`; all 1,588 frames clean |
| The root end of a raised arm | in or on the trunk (under 1 cm of air) on every frame; the shoulder carried up no more than 0.12, so the cap is never longer than the arm is wide | `shoulderGap`; `G2` (`t004200`), `G5`, `G21`; all 1,588 frames clean |
| A far point's elbow through its hold | under 18° | `G3` |
| A near point | elbow bent 25–110°, the forearm within 6° of the line to the thing | `G4` |
| A reach onto a thing | the last frame under a third of the reach's top speed; the hand waits 3–5 frames before the thing moves | `G6`, `G8` |
| A cup on its way to the mouth | level within 1°; the fist square on it | `G9` |
| A blow of the fist | out in 3–4 frames, fastest on the frame it lands, on the thing 2 frames; never over 0.6 m in a frame | `G14`, `G15` |
| A throw | wind-up 10 frames, 5 from the top to the release, 7 of follow-through; the release in front of the head at full reach | `G12`, `G13` |
| Fear | hands at the head within 7 frames of the start; the shoulders first | `G16` |
| A hand laid on someone | the last 4 frames slow; the shoulder answers (dips 1–2 cm) on the frame it lands | `G17` |
| Several people, one gesture | no two start within 0.15 s of each other or run at one tempo | `G20`, `G21` |
| The head | goes to the thing before the hand does (4–6 frames), except where the lens is on the face and the look is turned down | all |
| An arm between gestures | never still: the body pose's idle carries it | all |

## Body contacts, 2026-12-16 (the scout's INTO / SUNK / WORN: `film/scripts/grip-sweep.mjs`)

The sweep had one INTO in view: the give and take at 15.9-16.3 s, Ilsa's forearm R in Tam's fist L, 7 cm (`armActingMoves.js` give/take `off: [.15, 0, -.03]`). Nothing was moved: the user's ruling (2026-12-16) is that two hands overlapping at the thing given is fine, and the scout now counts a hand on a hand, or a fist up to 10 cm in a forearm or upper arm, as a note, not a finding. Re-swept on the unchanged scene: GRIP, WORN, INTO, SUNK 0 in view (the same moment is a 5 cm forearm-on-forearm note, brief). If a clip copies this hand-over, keep the two fists at the loaf, and the forearms clear.
