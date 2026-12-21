# From a story verb to the skill's call (the index builders open first)

Written 2026-12-12 after the user's notes on episode 2: clip 14's Luvale archers did not hold their bows as the archery
skill holds them; clip 13's rider hit by an arrow from the front did not fall backwards as the horse-riding skill's
scenes show; clip 12's cavalry held no weapons while clip 13's did. Every one of these was a moment the skills already
make. The guides are long and the routing table
(`film/references/skill-tests/NOTES.md`, "Find a Reusable Scene by Movie Situation") names the scenes by number, but no
step made a builder open the scene's code, and nothing failed when a builder posed a bow, a horse or a sword by hand.
This file is the short step between the two: the verb in the story, the call that makes it, the scene that shows it,
and the check that fails without it.

## The rule

0. **The menu pass, before the plan (the user, 2026-12-14: "use the scenes in the skill tests as much as possible").**
   Go through `film/guides/SCENE_MENU.md`'s groups for the clip's kinds (a fight, archers, riders, a host, drums, a
   death, an order, a dialogue, a court, a reaction, a meal, travel, magic, light) and look at their contact sheets
   (`film/references/skill-tests/menu/<TEST>.jpg`). In the clip's `ANNOTATED_STORY.md`, a table: the scene, the beat it
   fits, used or not, and why not. Default: use it, bending the story slightly to fit (the story and the plan are
   written for the skills). Every shot of the plan is then marked `copy of <scene>`, `crowd` or `invented`; in a
   battle, every moment one man does a skill's verb is a copy (6a).
   **The mark (2026-12-15).** The plan's shot table has a `Mark` column; its cell starts with one of `copy of <TEST>
   <S-id>` (the menu's id and, for a move, its backticked CUT key: `copy of HORSE_RIDING S8 \`struck4\``), `lens of
   <TEST> <S-id>` (only the lens is the test's), `crowd`, or `invented: <why>`; the file:line and notes come after it.
   A later round's table restates the marks it changes (`as Round 03` for the rest). `film/scripts/skill-share.mjs
   <clips dir>` reads these marks (and the older, looser forms) into the episode's share, its invented list and its
   "not made" menu rows; `film/scripts/parity-from-plan.mjs <page> <bundle> <ANNOTATED_STORY.md>` sets every `copy of`
   shot's frames beside its test scene's on one sheet. A mark the menu cannot find (no test name, no id or key) leaves
   the shot out of both. A copy keeps its guide's limits, it is not a recipe to put on every shot: CAMERA S14's Dutch
   tilt is for action and rage, "never in calm dialogue" (CAMERA_SHOTS, "low angles"), so a calm line's close-up takes
   S14's push and stays level (episode 2's parity round put the tilt on 40-odd talking faces; found 2026-12-15).
   **0b. Restage, never invent business (the user, 2026-12-14, on episode 2's clip 10: "holding the helmet is an
   invented thing and is buggy because the helmet looks like floating in the air. You don't need to invent this and
   this is not required by the story. If you change it to Haldor first wears the helmet, took it off and bang it on the
   table, and later put it on again, it doesn't change the essence of the story, and you didn't invent new things, and
   you maximated skill usage. You should follow such skill maximization rule strictly in future").** Before any
   hand-made act a figure does with a thing (carrying a prop about, a held object between beats, a pose the kits have
   no call for), ask: can the beat be staged with what the figure already wears or has on its cast page, and with the
   skill tests' moves (put on, take off, `putDown`, `pickUp`, `throwOver`, `give`/`take`), without changing what the
   story means? If yes, restage it that way, write the small change in STORY.md as a dated note, and mark the shot a
   copy. A held or carried thing the story does not ask for is a fault even when it looks right; one found means a sweep
   of every clip's INVENTIONS rows for its kind. A hand-made act that another clip copies is written in its INVENTIONS
   row as "copied by clip N", so a restaging reaches every copy (episode 2's clip 26 copied clip 10's floating helmet).
   **0c. A test scene is not "too dear" because the clip's world lacks its place or its cast (2026-12-15; the user:
   "further improve skill usage").** Episode 2's builders skipped fitting scenes as too costly when the scene needed a
   place or people the clip does not build: the rulers of Jin, Qin and Chu before their hosts (clip 21, "They are
   giants"), Jura sheltering the exiled prince (clip 10), flashes of Yan's keep in Goldport's war room (clip 25). The
   pocket kit holds such a scene in a cutaway, far from the clip's set: `src/cinema/cinePocket.js` (where: 1.5 km from
   every place, `placePocket`; when: 9-frame flash windows, `flashWindows`, `windowsOf`, `checkWindows`; what is drawn,
   the light and the game sky's sun per window, `createPockets().sync / light / sky / look`; the test's marks and lens
   copied in, `pocketFrame`, `pocketLens`; a host's ground, `hostLayout`, `fitLayout`) and `src/cinema/cineRealmHost.js`
   (a ruler before his host: the CROWD test's scene A and its lenses A2/A3; he holds what his cast page puts in his hand as
   the page does, and no lens has a held thing or an arm over his face: CAMERA_SHOTS.md section 13). A movie's places are named in its own index
   (episode 2: `src/cinema/broken-blocks/episode-2/places.js`, with `pockets.js` for its realms); the worked example is
   episode 2's `clips/flashes/v2/giants.js` (clip 21's three giants, demonstrated in `pockets/clip21giants.js`). So a
   scene is "dear" only when it needs a new KIND of thing that no place and no cast of the movie has (a set never built,
   a creature no cast page has); "the clip does not build that place" or "those people are not in this clip" is never a
   reason. The menu table's "why not" says which new kind of thing it would need; a reason of place or cast alone is a
   plan fault.
1. **Every row of the plan names the scene it is made from** (a third column, "Skill scene", in the plan's table:
   `ARCHERY S1 archer.shots` or `none: <why no skill makes this>`). A row with no entry is not a finished plan.
2. **Before writing the code, open each named scene's code in `src/cinema/skillTests/` and copy its calls.** Not the
   guide's prose: the test film's own lines. Change the names, not the calls.
3. **Whatever a figure holds or rides is posed by that skill's kit, never by hand and never by the cast page's prop**:
   a bow by `createArcher`, a horse and its rider by `cineRide.js`, a sword by `swordKit` / `armed`, a hand gesture by
   `cineGesture.js`. This holds for every figure in the shot, the extras and the ones in the background included: a
   man who only stands holding a bow is `archer.carry(...)`.
4. **The user's own words win over a guide's example.** If the story says "falls backwards" and the guide's example
   for an arrow is the side fall, take the scene whose fall is backwards (S11 below), or the call's other `kind`.
5. **In the speed process's quick check (not in a builder-critic round: `BUILDER_CRITIC.md` section 0) run `node film/scripts/check-film-skills.mjs <clipNN.js> --plan=<ANNOTATED_STORY.md>` (about 1 s, no page).**
   It fails on a plan row with no skill entry, and on a clip that shows bows, horses or swords without their kit's
   call anywhere in its code. It is in the quick check (`CLIP_SPEED_PROCESS.md`, step 4).
6. **In `BUILD.md`, one line "Skills used":** each skill, the scenes copied, and what was made by hand with its
   `INVENTIONS.md` row.

6a. **A crowd's army path is not the skill (added 2026-12-13, after the user's third note on the rider shot off his horse).** The army kit
   (`createBattle`, `createModelArmy`, `arrowUnseats`) draws the crowd. A beat in the story that is one man doing a skill's verb
   (a rider hit by an arrow and falling, a man cut down, a bow drawn at a face) is a **hero scene**: that man is a full figure,
   staged by the skill's own kit (`R.ridePath` + `createMount` + `R.unseat` + `R.finishFall`, `createArcher.shots` with a `bodyBox`
   stick, `makeFights.boardThenCut`) and filmed by the skill's own test lens (HORSE_RIDING `struck4` / `down4`: beside him, low,
   side-on, so he lands in the picture). The record keeps the numbers (where he is, when the arrow is loosed, when it arrives); the crowd skips him.
   Clip 13 made this mistake twice: the first fix only turned the crowd's fall backwards (`arrowFall: 'back'`), so the check read "horse-riding used",
   and the user saw the same crowd riders sliding off. Clip 13's `makeHero` (volley and breach) is the pattern. Also: a crowd rider who carries a
   weapon carries it **upright in the fist** (`swordUp` in clips 12-16: the template's sword turned for the arm pose the copies carry), and a horse
   that moves strides (stride never under .7 at a trot).

6b. **A crowd's men are drawn wherever the lens sees their place (the user, 2026-12-14: "why do you make it disappear instead of keeping it there?").** No thinning to N in focus (`fewSharp` does focus), no cull near the lens or a horse, no hero skip set wider than his own copy, no per-shot army table; a kit hero stays drawn where he fell in every later shot (`film/README.md`, "Nobody vanishes or pops in"; `find-popins.mjs` at the render).

7. **The critic works from the same list, by reading.** It reads the clip's story against this table, finds which verbs have a
   skill row and whether the clip's code calls its kit, and settles every one on frames, beside the scene's own frames
   (`film/BUILDER_CRITIC.md`, section 1). `skill-gaps.mjs` and `check-film-skills.mjs` are script checks: in a builder-critic round
   none runs (`BUILDER_CRITIC.md` section 0, the user, 2026-12-13); they run at the render pass, or in the speed process's quick check.

## The index

`NOTES.md` is the routing table (a movie situation to scenes and times); this table is its other side (a story verb
to the call). The calls are read from the exports of `src/cinema/` on 2026-12-12; the guide's recipe section has the
arguments.

| The story says | The call | The scene that shows it (`NOTES.md` numbers; code in `src/cinema/skillTests/`) | The guide, and its check |
| --- | --- | --- | --- |
| an archer draws and shoots | `AR.createArcher(fig, { hand: 'L', root, pose })`, `archer.shots([...])`, `AR.releaseAt`, `AR.solveShots([...])` (`cineArchery.js`) | `ARCHERY` S1 (`archeryFilm.js`, `archeryMoves.js`) | `ARCHERY.md` 3; `check-film-archery.mjs` |
| an archer **stands, walks, gives an order or waits holding a bow** | `archer.carry(poseKeys, { tilt })`: the bow stands up in the bow hand, string at rest. Never the cast's prop bow | `ARCHERY` S3 (the captain and the rank), S5 (walking), clip 7 `kit.carry` | `ARCHERY.md` 3 "The bow carried"; `check-film-grips.mjs` |
| a rank of archers, a volley | `AR.rankOrder`, `AR.stagger` per archer, then `solveShots` over all | `ARCHERY` S3, S4; `ARMY_RUSH_BATTLE` S4 | `ARCHERY.md` 5 |
| one arrow that matters, in slow motion | `archerShot` (`cineArcherShot.js`: the draw, the loose, the slow flight, the hit), `createArrowTrail` | `ARCHERY` S2 with `CAMERA_SHOTS` S13; `MAGIC_VFX` S12; clip 7 | `ARCHERY.md` 7; `CAMERA_SHOTS.md` 17 |
| a man struck by an arrow goes down | `AR.stagger` (a staggering step), `AR.fallBackward` / `AR.fallForward` (the fall to the ground, for a man on foot), `AR.woundedAdvance` | `ARCHERY` S7-S9 | `ARCHERY.md` 6 |
| a rider mounts, rides, halts | `createRideHorse`, `ridePath`, `getOn` / `getOff` (`{ quick: true }` in a hurry), `createMount`, `seatRider` (`cineRide.js`) | `HORSE_RIDING` S1-S5, S13-S14 (`horseRidingFilm.js`) | `HORSE_RIDING.md` 3; `check-film-horses.mjs` |
| a rider is struck and **falls from the saddle** | `unseat(horse, rider, path, { at, kind: 'back' \| 'side' })`, `finishFall`. `'back'`: over the croup, onto his back (a heavy blow, **or an arrow from the front**: `ARMY_RUSH_BATTLE` S11 shoots the rider off over the croup). `'side'`: an arrow from the side | `HORSE_RIDING` S10 (joust), S12; `ARMY_RUSH_BATTLE` S8, S11 | `HORSE_RIDING.md` 6 (the horse runs on riderless; he stays down; declare `fallen`) |
| a horse **slips, skids, rears, stops hard** | `ridePath` keys with `skids: [[t0, t1]]`, `rears: [{ at, up, hold, down }]`, `stop: true`; the rider's `seatRider` follows | `HORSE_RIDING` S5 (the sliding stop, the rear) | `HORSE_RIDING.md` 3 "A stop that sits back" |
| a troop, a wedge, a wheel | `wedge(n)`, `troopKeys`, `dustEvents` | `HORSE_RIDING` S9, S11; `MAGIC_VFX` S17 | `HORSE_RIDING.md` 7 |
| a rider shoots or cuts from the saddle | `armedCarry`, `duckKeys`; the archer's `carry` on a `seatRider` pose | `HORSE_RIDING` S6-S8, S12 | `HORSE_RIDING.md` 5 |
| a rider **carries a weapon at rest** (cavalry riding in column) | the weapon is the sword kit's, held by `seatRider`'s `extra` or `armedCarry`; not left out and not hand-posed | `ARMY_RUSH_BATTLE` S7, S9; `HORSE_RIDING` S14 | `HORSE_RIDING.md` 5; `check-film-grips.mjs` (held things) |
| a duel, a parry, a cut, a man cut down | `swordKit(fig, { hand, shield })`, `blowKeys`, `phrase`, `standCut`, `parryPose`, `goDown` / `throwDown` (`cineSwordFight.js`) | `SWORD_FIGHT` S2-S10 | `SWORD_FIGHT.md` 3-5; `check-film-swords.mjs` |
| a sword raised, an order given, a sword sheathed or drawn | `armed`, `grip`, `heldDir` (`cineSwordFight.js`); the order as `BODY_ACTING` S2-S3 | `BODY_ACTING` S2, S3, S7 | `BODY_ACTING.md`; `check-film-grips.mjs` |
| any named arm move: wave, point, give, take, drink, shade, pray, cheer, hand on a shoulder | `wave`, `point`, `give`, `take`, `drink`, `shade`, `pray`, `cheer`, `handOn`, `pickUp`, `putDown`, `throwOver` (`cineGesture.js`) | `ARM_ACTING` G1-G21 (`armActingFilm.js`) | `BODY_ACTING.md` "Arm gestures"; `check-film-motion.mjs` |
| nothing named: the arms | at rest (hanging, or carrying as on `cast.html`); no arm move the story does not name | none | `film/README.md` guideline 17 |
| a face: notice, alarm, resolve, fury, grief | `faceScript` with the 13 emotions (`cineFaceAct.js`) | `FACIAL_ACTING` S1-S8 | `FACIAL_ACTING.md`; `check-film-faces.mjs` |
| a rank, a line-up, men waiting | `lineup(n, seed)`, `idle(seed)` (`cineActing.js`) | `BODY_ACTING` S1 | `BODY_ACTING.md` 2 |
| a host, a charge, a column | `standing`, `advancing`, `marching`, `fleeing`, `riding`, `flight`, `passAndRise`, `fewSharp` (`cineCrowdShots.js`) | `CROWD_SHOTS` S1-S11 | `CAMERA_SHOTS.md` 20b, 21; `check-film-crowdcam.mjs` |
| a spell, a blast, a bolt | `MAGIC_VFX` scenes | `MAGIC_VFX` S2-S7 | `MAGIC_VFX.md`; `check-film-magic.mjs` |
| the lens of any shot | `frameFor`, `framedShot`, `pushIn`, `twoSharp`, `rackFocus` (`cineShots.js`), a move on every hold | `CAMERA_SHOTS` | `CAMERA_SHOTS.md`; `check-film-camera.mjs` |

A story verb that is not here: search `NOTES.md` by the situation, then `grep -n "^export" src/cinema/cine*.js`, and if
no skill makes it, say so in the plan row ("none: ...") and add an `INVENTIONS.md` row.

## Why a builder misses a skill, and what stops it

| What happened | What now stops it |
| --- | --- |
| The routing table names the scene by number and time; nobody opened its code | Rule 2, and the plan column that names the scene |
| The cast page's prop (a bow in a hand) looked right at a glance, so it was used | Rule 3; `check-film-skills.mjs` fails a clip that shows bows without `createArcher` / `archer.carry` |
| The extras and the background figures got no kit, only the hero did | Rule 3 names them; the plan row names the extras' scene |
| The guide's example (a side fall) did not match the story's words (backwards) | Rule 4 |
| The checks existed (`check-film-archery`, `check-film-horses`, `check-film-grips`) but ran only if a builder chose to | `CLIP_SPEED_PROCESS.md` step 4 runs the skills check, and the plan-by-skill column says which page check (`check-film-archery`, `check-film-horses`, `check-film-swords`, `check-film-grips`) the clip needs; a clip that shows the prop runs it before the user sees it |
| A brief or a note said what was wrong and the fix was local | A fix round re-opens the named scene first (`CLIP_SPEED_PROCESS.md` section 4) |
| A fitting scene was skipped as "too dear" because its place or its people are not in the clip's world | Rule 0c: the pocket kit (`cinePocket.js`, `cineRealmHost.js`) holds it in a cutaway; "dear" is only a new kind of thing no place or cast has |
