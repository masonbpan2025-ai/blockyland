# ARMY_RUSH_BATTLE: the skill's two tests, indexed, and the 30 fps reference scenes

> **This file is in git; the frames it names are not.** Relative paths below (`frames30/`, `sheets/`, `shots/`) are under `outputs/references/skill-tests/ARMY_RUSH_BATTLE/` unless a full path is given.

## The tests (`film/guides/tests/ARMY_RUSH_BATTLE/`)

The folder holds **two tests** since the user's clean-up of 2026-12-12. Every file in it belongs to one of them, with
three exceptions:
- `user-notes/`: the user's notes from the skill's own rounds (below the table).
- `INVENTIONS.md` and `study.mjs`: these belong to the round-15 film. The Hammer and Anvil calls its parts.

| | **The Hammer and Anvil** (冲阵) | **The Alliance Rush** |
| --- | --- | --- |
| What it shows | Qi's hammer and anvil against the raiders on the snow at Yan: the hosts and their orders, the champions' pass, the volleys, the hammer's charge round the flank, single fights on the snow, the rout. 54.0 s, 46 shots in four acts. | Chu (the pillager side, with a dragon) against the Qi alliance (Qi, Luvale and Jin's piglins, with hoglins and cavalry), staged the way the pillager-invasion rush battle is: the rush, the meeting, the fights as the lines mix, animals in the fight. 59.4 s, 36 shots. |
| Theater bundle | `skilltest-hammer-anvil-theater/` (stamp `2026-12-02T03:18:26.748Z`; `watch-theater.cmd`) | `skilltest-alliance-rush-theater/` (round 02; `watch-theater.cmd`) |
| Page | `skilltest-hammer-anvil.html` | `skilltest-alliance-rush.html` |
| Story, then plan | `STORY.md`, then `ANNOTATED_STORY.md` (46 shots, each a set piece on a named skill scene) | `STORY-alliance-rush.md`, then `ANNOTATED_STORY-alliance-rush.md` (its decisions D1-D18) |
| Made by hand | `INVENTIONS-hammer-anvil.md`; `INVENTIONS.md` is the round-15 film's (below), whose parts it calls | `INVENTIONS-alliance-rush.md` |
| Code (`src/cinema/skillTests/`) | `hammerAnvil*.js`: Film, Story, Plan, Shots, Set, Riders, Joust, Chase, Duels, Clash, Faces, Focus. Forked from `armyRushBattleFilm.js` and re-timed: the battle engine, the copies, the set, the close fights, the champions' pass and the chase are that film's. | `allianceRush*.js`: Film, Story, Plan, Field, Cast, Crowds, Dragon, Backdrop, ActsA-C. Its Qi horses and cast come from episode 2 (`src/cinema/broken-blocks/episode-2/cast.js`, `warhorse`). |
| Without a browser | `study-hammer-anvil.mjs` (the plan played forward once) | none |
| Built | 2026-12-01 by one Fable 5.2 xhigh builder from the annotated story. It met its "done when" in 27 of 46 shots and in part in 19; 29 departures (`film/guides/SKILL_ROADMAP.md`, 2026-12-01 22:31). Record: `outputs/skill-tests/army-rush-battle/annotated/build/DELIVERY.md`. | 2026-12-11/12 by one Fable 5.2 xhigh builder under `film/guides/SKILL_BUILDER_CRITIC.md`: round 01, two critics, round 02. Record: `outputs/skill-tests/alliance-rush/round-02/DELIVERY.md`. |
| Its reference | the round-15 film's scenes `S1`-`S26` below | `PILLAGER_RUSH_NOTES.md` (beside this file): the pillager-invasion rush battle measured, with the critics' bars (§8) |
| 30 fps frames | `outputs/skill-tests/army-rush-battle/annotated/build/frames/`: `frames30/` (1,621 frames, `t000000`-`t054000`), `shots/` (46 sheets), `SHOTS.md` | `outputs/skill-tests/alliance-rush/round-02/frames/`: `frames30/` (1,783 frames, `t000000`-`t059400`), `shots/`, `SHOTS.md` |
| State | a finished test, no critic round of its own | round 02 delivered 2026-12-12, waiting for the user's review |

Neither of these is built by `skilltest-army-rush-battle.html`. That page builds the round-15 film, "Two Hosts on the
Snow" (`armyRushBattle*.js`), whose bundle `skilltest-army-rush-battle-theater/` was taken out of the folder in the
clean-up. Everything below this table is that film's: the skill became usable in movies on it (2026-12-08); its frames
stay in `outputs/references/skill-tests/ARMY_RUSH_BATTLE/`; its code and page stay. The Hammer and Anvil calls the same
parts, so its scenes and code ranges are the ones a builder copies.

`user-notes/` holds the user's notes on that film's rounds, 2026-11-27 to 12-01: `round-02`, `03`, `04`, `05`, `08` and
`15` (`round-15` is on both films of that day). `round-06` is a note on magic-vfx round 07's build.

---

## The round-15 film ("Two Hosts on the Snow"): what the scenes below are drawn from

The army-rush-battle skill's test, drawn from `film/guides/tests/ARMY_RUSH_BATTLE/skilltest-army-rush-battle-theater` (build stamp `2026-12-02T00:30:54.609Z`, builder round 15; the bundle has been out of the folder since 2026-12-12) on 2026-12-08: **1,543 frames at 30 fps** (`0.00–51.43 s`, `t000000.jpg`–`t051400.jpg`), `1280×720`, `cinema` quality, the Theater's own picture with its act labels and controls. 42 shots in four chapters: `shots/NN-<label>.jpg` holds 9 frames of each shot (first and last included) and `SHOTS.md` lists them with their frames.

The user, 2026-12-08: "move army-rush-battle and magic-vfx to the usable skills table. sample them with 30fps and update the NOTES". The last review of the test, 2026-12-01 about 18:40: "both movie looks mostly good. No need to do further rounds of critics. Just some small issues to fix" (for this film: one raider alone in focus after a shot of his block, at 0:39; and "it is preferred to show more people in focus whenever appropriate as long as it doesn't exceed the limit").

> **State (2026-12-08, `film/guides/SKILL_ROADMAP.md`): usable in movies since 2026-12-08.** The bundle is builder round 15's, the skill-parity loop's last (delivered 2026-12-01 19:39; its own strict count 37 of 38 shots at their skill test's level, the close fights 11 of 11; the user's 0:39 note answered with four raiders braced before the rider's cut, acting faces on the champion, the pool riders and the horse-archer, boards over the heads in shots 9 and 22). The last critic round was 15 (Opus: not yet, 0 blockers, 2 majors, 10 minors, on round 14's build); no critic read round 15. The page checks ran on this bundle (`outputs/skill-tests/army-rush-battle/checks-final/run.log`: camera 28, acting 56, archery 10, motion 2, bodies 1, outfits 3 actors, faces not judged (exit 2), one shot over the draw budget; solids, crowdcam, grips, horses, swords and theater clean). Their fix round was paused at 22:55 that day with camera 28 → 8 and faces judged, 55 → 42 (`checks-final/FIX-DELIVERY.md`). **Those fixes are in the source and not in this bundle or these frames.** So the code ranges below are the current source's, and the times and frames are the bundle's (`SHOTS.md`). One place where they differ: the board fight's shots `f2a`–`f2d` run 20/18/14/16 frames here, 22/16/16/14 in `armyRushBattleStory.js`.

**How builders and critics use this file** (`film/guides/SKILL_BUILDER_CRITIC.md` §7, `film/BUILDER_CRITIC.md` §1):
- **Builder:** a battle moment in a movie starts as a **copy of one scene's calls below** (the Code column), with only the place, the cast and the times changed; never a hand-made moment that names the skill. The test's own parts (`armyRushBattle*.js`) are this film's staging. The kits they call are general: `cineArmyBattle`, `cineCrowdShots`, `cineArchery`, `cineRide`, `cineSwordFight` with `swordFightMoves`, `cineActing`, `cineCamera`, `cineShots`, `cineFaceAct`.
- **Critic:** hold each battle moment beside `S1`–`S26` below, frame by frame through the move (`frames30/`, not only the 9-frame `shots/` sheets); the bars are at the end of this file.

- **Frames:** `frames30/t<milliseconds>.jpg` (`t017367.jpg` = `17.367 s`). `shots/NN-*.jpg`: 9 frames of shot NN. The four chapter sheets in `sheets/` hold 12 frames across 7–18 s each: **read the frames**, not the sheets, for anything that moves.
- **Guide:** `film/guides/ARMY_RUSH_BATTLE.md` ("Known limits (round 05)" first; the user's two rules at its top; §1 the reference in numbers, §3 the recipe by call, §4 the acts, §5 the check).
- **Test code** (`src/cinema/skillTests/`):
  - `armyRushBattleStory.js`: `CUT` (27–95), the 42 shots, their labels and times.
  - `armyRushBattlePlan.js`: the battle as data: `FIELD` 68, `wheel` 107, `GALLOP` 140, `charge` 147, `WALKS` 162, `makePlans` 178–246, `makeBattle` 248.
  - `armyRushBattleMoves.js`: every lens, `createCams` 82–436.
  - `armyRushBattleFilm.js`: the set, cast, copies, riders, arrows, the captain, the cut's solve, stand-ins, the few in focus, faces, sound and the page's checks.
  - `armyRushBattleDuels.js`: the three close fights, on the sword test's own moves.
  - `armyRushBattleJoust.js`, `armyRushBattleChase.js`, `armyRushBattleRiders.js`, `armyRushBattleStandIns.js`, `armyRushBattleFocus.js`, `armyRushBattleFaces.js`, `armyRushBattleSet.js`.
  - Not used by the film: `armyRushBattleFights.js` (the guide's §4 still names it; the close fights are `armyRushBattleDuels.js`).
  - The page is `skilltest-army-rush-battle.html`; `film/guides/tests/ARMY_RUSH_BATTLE/study.mjs` plays the battle without a browser.
  - `film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md` is the Hammer and Anvil's plan (the table at the top), not this film's.
- **Rebuild its bundle** first if it is wanted again (it was taken out of the test folder on 2026-12-12), from `skilltest-army-rush-battle.html`, as a detached job.
- **Redraw** (a detached job; `--redraw` draws every frame again over the one on disk, without it the sampler skips a frame that is there), then the shot sheets: `node film/scripts/theater-samples.mjs film/guides/tests/ARMY_RUSH_BATTLE/skilltest-army-rush-battle-theater outputs/references/skill-tests/ARMY_RUSH_BATTLE --name=ARMY_RUSH_BATTLE --redraw` and `node film/scripts/shot-sheets.mjs outputs/references/skill-tests/ARMY_RUSH_BATTLE --title="ARMY_RUSH_BATTLE (the army-rush-battle test)"` (both in `outputs/references/skill-tests/tools/army-magic-samples.sh`).

---

## Core APIs & Key Known Limits

- **The battle, played forward once:** `src/cinema/cineArmyBattle.js` (`makeUnit`, `createBattle`; the test's `makeBattle({ scripted, hidden, passes })` wraps it). Then read it: `BATTLE.where(id, t)`, `.state(id, t)`, `.list(unit, t)`, `.horseOf(id, t)`, `.arrows`, `.blowsBy(id)`, `.startle({ events, boards, seed })`. Plan it from a tactical pattern and check it from above first (guide, "A battle's plan from a tactical pattern").
- **Its crowd:** instanced copies of polished cast figures (`cineArmy.createModelArmy`, `armyRushBattleFilm.js:250–269`), each frame `AB.copyPose(s, { i, t })` (`drawCopies`, 566). Faces are the copies' painted `['shock', 'angry', 'grim', 'pain']`, each copy with its man's `key`.
- **Full figures where the lens is close:**
  - stand-ins for copies, per shot (`createStandIns`, `armyRushBattleFilm.js:1078–1131`);
  - a pool of full mounts on their copies' tracks (`createRiders`, its `pick` and `assign`: `armyRushBattleFilm.js:307`, `872–874`);
  - the kits' own scenes: the joust (`createJoust`, 300), the chase (`createChase`, 304), the close fights (`createDuels`, 298).
- **At most five in focus** (`CAMERA_SHOTS.md` §21): `fewLensOf` / `keepOut` / `focusOf` (`armyRushBattleFocus.js`), used through `few(id, heads, { behind })` (`armyRushBattleFilm.js:1014–1067`). The lens spots are kept clear of every man of the battle (`LENS_SPOTS`, 987–993).
- **Big views** only as `cineCrowdShots`'s `turningWide` / `overTheMass` with `deepLens` (`CROWD_SHOTS/NOTES.md` S4, S7), or this test's `highWide` (`armyRushBattleMoves.js:103`).
- **Faces:** `faceScript` (`armyRushBattleFilm.js:652–675`) with `strikerKeys` / `struckKeys` (`armyRushBattleFaces.js`). The engine's `startle` answers an attack (549–563).
- **Checks:** `AB.auditArmy` (`window.pilot.checkArmy()`: `risen`, `fights-on`, `blade-throw`, `same-pose`, `in-step`, `gap`, `slide`, `overlap`, `arrow-air`, `waiting`), `pilot.checkBlows()`, `study.mjs`; then the film checks of `film/README.md`, as detached jobs.
- **Key Known Limits** (`film/guides/ARMY_RUSH_BATTLE.md`, "Known limits (round 05)"; the later rounds are in the roadmap and the round folders):
  1. **A copy's face changes in one frame** (it draws one of a few painted faces). Full figures change in 3 frames (`D0.expressions`). Riders do not answer a startle.
  2. **The hammer still walks up the flank** (a longer gallop moved the strike 0.7 s late), so it is kept out of every lens. A standing horse copy only shifts its weight; the full mounts play only riders who move (the ride kit has no idle).
  3. **The walking check fails after the strike** (`S23`, 41.6–42.5: the anvil's men pressing at 0.8 m/s).
  4. **A copy's board takes no arrow** of its own. The boards with arrows in them (`S6`, `S13`) are stand-ins (`armyRushBattleFilm.js:1122–1129`). Not built: ARCHERY's "Over the rim".
  5. **Not built:** a riding crowd (gap A), an upper body over a gait (gap B), the flash montage. The strike was moved down to a man's height and the finisher put in slow motion after round 05 (`S21`, `S18`).
  6. **What the checks still named on round 05:**
     - check-film-bodies: the joust raider's board and sword through his legs at 16.7 and 17.6 (`S8`);
     - check-film-camera: locked lenses on "the anvil holds", "Pulled up among them" and Haldor's end;
     - check-film-outfits: the kit's joust horses.
     Round 15's own run is in the State above.

---

## Quick-Lookup Scene Inventory (`S1`–`S26`: every one reusable)

Shot numbers are `SHOTS.md`'s; the sheet is `shots/NN-*.jpg`. Code ranges are files of `src/cinema/skillTests/` unless a path is given; "Film" is `armyRushBattleFilm.js`, "Moves" `armyRushBattleMoves.js`, "Duels" `armyRushBattleDuels.js`.

| ID | Reusable Scene | Act | Time (s) | Frame Range (`frames30/`) | Shot sheet | Use This Scene When... | Primary API | Code |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **S1** | Both hosts from high up, the lens turning: the blocks and the two lines of attack on the snow, nobody readable | I | `0.00–3.00` | `t000000`–`t002967` | `01` | A battle opens on the layout of both armies, before they move | `highWide(id, from, to, lookFrom, lookTo, { fov, turn })` over `makeBattle()` | Moves `103`, `114`; `armyRushBattlePlan.js:178–250` |
| **S2** | Two leaders' orders, one face each: Haldor's sword up in 3 frames and held, the raider chief's axe up and down | I | `3.00–5.90` | `t003000`–`t005867` | `02`–`03` | Each side's commander gives his order, the host a soft band behind | `leaderCam(at, facing, { d, h, up, side, fov, rate })`; `leaders(t)`; `faceScript` | Moves `89`, `117–118`; Film `606–635`, `647–675` |
| **S3** | The foot steps off: beside the general as he goes, four men behind him raising their swords, each at his own moment | I | `5.90–6.90` | `t005900`–`t006867` | `04` | A leader leads his men off; the men answer the order behind him | `besideTrack(at, { side, dist, height, lookUp, ahead })`; `STAND.assign` for the answer | Moves `122`; Film `1082` |
| **S4** | A captain and his rank make ready: four archers drawing at their own phases, the captain's sword up, then down level on the order | II | `6.90–10.40` | `t006900`–`t010367` | `05`–`06` | A volley on an order: the captain and the rank before it | `createArcher`, `AR.rankOrder`, `AR.solveShots`; the captain's `commandRaise` + `A.reach` | Film `288–292`, `376–390`, `393–414`, `902–908`, `933`; Moves `127`, `135` |
| **S5** | Boards up: five shield men lift their boards over their heads, each to his own height, faces readable | II | `10.40–12.00` | `t010400`–`t011967` | `07` | A shield line braces for arrows coming down: boards over the head, not held low | `few()` + stand-ins holding boards up | Moves `140`; Film `919–926`, `1077` |
| **S6** | The volley in the sky, then down on their line: boards tipped up, arrows in the boards, one man falls | II | `12.00–14.00` | `t012000`–`t013967` | `08`–`09` | Arrows fall on a line of men who see them coming | the arrow lens; `rainHit`; stand-ins with arrows in boards and chests | Moves `272–284`; Film `947–964`, `1084`, `1111–1129` |
| **S7** | A champion rides out at the gallop, sword up, his riders behind | II | `14.00–15.40` | `t014000`–`t015367` | `10` | A hero leads a cavalry charge; the first sight of a rider coming | `besideTrack` on the joust's `ridePath`; `RIDERS.pick` | Moves `153`; Film `872–874` |
| **S8** | The joust: the enemy champion rides at him, his board comes up, a blade ridden into the board (hit-stop), thrown back over the croup, his horse runs on | II | `15.40–18.80` | `t015400`–`t018767` | `11`–`14` | Two champions meet at the gallop; a rider is struck from the saddle | `createJoust({ q, r, battle, t })`, `cutPoses`, `cutAt`; `impactCam` | `armyRushBattleJoust.js:21–97`; Moves `226–264`; Film `300`, `786–800`, `813–818` |
| **S9** | The hammer charges: a line of five riders at a low lens | II | `18.80–19.70` | `t018800`–`t019667` | `15` | A cavalry charge comes at the viewer | `createRiders` (`pick`, `assign`), `drawRiders` | Moves `156–158`; Film `302`, `482`, `872–874` |
| **S10** | The two cavalries ride through each other, seen high and turning | II | `19.70–21.40` | `t019700`–`t021367` | `16` | A big view of two horse forces passing through each other | `CS.turningWide` + `CS.deepLens` | Moves `166` |
| **S11** | The horse-archer's shot: alongside two galloping riders, the archer draws at the gallop, the other is shot off over the croup, his horse runs on | II | `21.40–25.00` | `t021400`–`t024967` | `17`–`20` | A mounted archer brings down a rider; a pursuit on horseback | `createChase({ archer, victim, battle, from, to })`; `besideTrack`; `impactCam`; `clearCam` | `armyRushBattleChase.js:22–94`; Moves `169–186`, `353–355`; Film `304`, `801` |
| **S12** | The rank looses on the order: four archers and the captain, the sword up at 26.0; each looses at his own moment | III | `25.00–27.70` | `t025000`–`t027667` | `21` | A rank shoots on a captain's order (the second volley of a battle) | `FILES_AT`, `ARCHERS`, the captain; `rankOrder` | Moves `332`; Film `343–375`, `393–414`, `939–940` |
| **S13** | The struck block: arrows over their own foot, then men crouched under boards as the arrows strike, one goes down | III | `27.70–29.40` | `t027700`–`t029367` | `22` | Those who are shot: a volley lands in a block | `rainHit`; stand-ins; arrows that stay in chests and boards | Moves `338–345`; Film `965–971`, `1084`, `1111–1129` |
| **S14** | Single men meet on the snow: side-on, two runners against three raiders with boards | III | `29.40–30.20` | `t029400`–`t030167` | `23` | The two lines meet: the cut to the ground with a few men, each in his own room | the meeting bands (`MEET`); a side lens travelling with them | Moves `197–201`; Film `977–981` |
| **S15** | Among them: two men circling, guards low | III | `30.20–30.80` | `t030200`–`t030767` | `24` | A fight about to start inside a battle | `DUEL_SHOTS.mass` (`D1`, `circle`) | Duels `68`; Film `829–833` |
| **S16** | Fight 1: a diagonal cut onto an upright blade with sparks, then a level cut and a backhand | III | `30.80–31.87` | `t030800`–`t031833` | `25`–`26` | A fast sword exchange inside a battle, in a two-shot | `createDuels(figs, { GY, pose })` (the sword test's `createMoves`); `fightCam`; `DU.camOf` | Duels `43–58`, `68`, `77–149`; Moves `292–325`; Film `298`, `805`, `834–846` |
| **S17** | Fight 2, sword on board: a whip in; his cut across the board with splinters; a level cut leant out of; a sweep at the legs; the bash; the kick throws him | III | `31.87–34.93` | `t031867`–`t034900` | `27`–`31` | Sword against shield inside a battle, ending in a man knocked down | as `S16`; `DUEL_WHIPS`; the board lens | Duels `68–70`; Film `820–825` (+ `S16`'s) |
| **S18** | Fight 3, the finisher: a cut at the head ducked, the cut across the chest from the duck, then in slow motion he goes down where he stands, the sword let go | III | `34.93–36.70` | `t034933`–`t036667` | `32`–`34` | A regular soldier killed by a blade: down where he stands, for good | `DUEL_SHOTS` `f3a`–`f3c`; `DUCK`; `timeRamp(DU.slow.keys)` | Duels `68`; Film `774–776`, `856–871` |
| **S19** | A raider at the back turns: one worried face coming round, his board | IV | `36.70–37.70` | `t036700`–`t037667` | `35` | One man sees the cavalry coming at his back (the man the next cut strikes) | the turner (head leads, 3 frames ahead of the shoulders) | Moves `350–351`; Film `1184–1205` |
| **S20** | The hammer wheels round the end of their line, seen from above | IV | `37.70–39.30` | `t037700`–`t039267` | `36` | Cavalry going round a flank, a big view | `wheel(from, places, { v })`; the overhead lens | Moves `360–366`; `armyRushBattlePlan.js:107` |
| **S21** | The cut from the saddle: four raiders braced with boards, the rider in from the side, sword up, the cut; one down where he stands | IV | `39.30–40.90` | `t039300`–`t040867` | `37` | A rider strikes a man on foot; cavalry on an infantry's back | `strikeBlows`, the cut's solve (`CUTTER`, `A.collapse('knees')`); `impactCam` | Moves `24–28`, `371–405`; Film `314–319`, `680–700`, `1090–1109` |
| **S22** | Bowled over: a braced raider, a white horse's shoulder throws him, he lies | IV | `40.90–41.90` | `t040900`–`t041867` | `38` | A horse running a man down | `SB.bowl`; `drawBowled` | Moves `406–419`; Film `701–710`, `1206` |
| **S23** | Pulled up to a rear among them, sword up, the melee soft behind | IV | `41.90–43.10` | `t041900`–`t043067` | `39` | A rider reins in among broken enemies; a victor's rear | `rearOf`; `RIDERS.assign({ keys, skids, rears })` | Moves `49–55`, `422–430`; Film `848–850` |
| **S24** | Their blocks break, seen steeply from above: the mass scattering, a rider among them | IV | `43.10–45.70` | `t043100`–`t045667` | `40` | A rout, a big view | `routOf`; `CS.overTheMass` | Moves `41–48`, `215–220` |
| **S25** | The last of the rout: a whip lands on a frightened face, then three run at the lens, each afraid his own way, riders behind | IV | `45.70–48.60` | `t045700`–`t048567` | `41` | Men running for their lives, the riders after them | `whipIn`; `RUNNERS`; `PURSUE` | Moves `221`; Film `716–730`, `878–900`, `984–986` |
| **S26** | The general at the end: Haldor raises his sword and holds it; fade to black | IV | `48.60–51.43` | `t048600`–`t051400` | `42` | The victor at the end of a battle | `leaderCam` | Moves `434`; Film `606–635` |

---

## The scenes, frame by frame (what to read, where)

Times are film seconds; a frame is `frames30/t<ms>.jpg`.

- **S1 the plan** — a high lens about 55 m over the snow turns slowly over the whole shot (`highWide`'s `turn`): the two hosts' blocks, the raiders' blocks across the snow, nothing readable, the lens never still. Read it beside `CROWD_SHOTS` S4.
- **S2 the orders** — Haldor's sword is up at `3.60` (`t003600`) and stays up while the other arm is out; the host's boards are a soft band behind. The chief's axe goes up `4.63` (`t004633`), is held to `5.47` and comes down. Each order gets one shot of the leader's face, the reference's "weapon up in 3 frames, held 13".
- **S3 the step-off** — Haldor large on the right, striding; behind him four men raise their swords one after another between `6.13` and `6.50`, never together (`t006133`–`t006500`), boards on their arms. Five in focus.
- **S4 the captain and the rank** — four archers in a rank drawing at different phases (`t007433`); the captain's sword up at the right edge. In the next shot his sword is up and comes down level at `9.70` (`t009700`): the order. Copy the captain from `Film 393–414` (his place: free ground at least 1.2 m from every man of the battle over the shot, 2.5 m behind the rank).
- **S5 boards up** — five men lift their boards over their heads, each to his own height and at his own moment (`t010800`, `t011367`); faces readable, the battle behind a soft band. This is the frame to hold a film's "shields up against arrows" against (the user's note of 2026-12-01: boards over the head, not low).
- **S6 the volley comes down** — `12.00–12.60` is the arrow lens in the sky, soft, a short bridge. Then `12.60–14.00`: raiders with their boards tipped up, arrows landing in the boards, one man struck going down from `13.10` to `13.97` (`t013100`, `t013967`).
- **S7 the champion** — he comes at the lens at the gallop with his sword up (`t014500`), riders behind him.
- **S8 the joust** — `15.40–16.40` behind the raider champion as he rides at the Qi line; his board comes up `16.70–17.20` (`t016700`–`t017200`); the Qi blade into the board `17.37–17.53` with the hit-stop (`t017367`); he is thrown back `17.60–17.73`, over the croup, and lands on his back with the board on him while his horse runs on, snow puffs (`t017767`–`t018767`). **Weak:** the known limit on these frames: his board and sword pass through his legs at `16.7` and `17.6`.
- **S9 the charge** — five or more riders galloping at a low lens (`t019233`). The Theater's own counter reads 4–10 fps in this shot: the dearest in the film to play live.
- **S10 through each other** — a high wide that turns as the two cavalries pass; nobody readable.
- **S11 the horse-archer** — `21.40–22.10` alongside, a Qi horse-archer on a white horse and a raider on a chestnut, both at the gallop; `22.10–22.80` close on the archer as he draws, the other rider soft behind; the arrow hits at `23.0` (`t023000`) and he goes back off over the croup; `23.60–25.00` his horse runs on riderless, the dead man down with the arrow in him (`t023933`).
- **S12 the second volley** — four archers and the captain; his sword up at `26.0` (`t026000`); they draw and loose each at his own moment, never together.
- **S13 the struck block** — the arrows go over the lens's own foot, then the raiders crouch under their boards as the arrows strike (`t028533`), one of them going down.
- **S14 the meeting** — side-on: two Qi runners and three raiders with boards running at each other over open snow (`t029700`), the masses a band behind. The reference's "single men meet" after the aerial.
- **S15 among them** — a Qi soldier and a raider circling, guards low (`t030500`).
- **S16 fight 1** — a diagonal onto an upright blade with sparks (`t031000`), then a level cut and a backhand. **Weak:** a white smear crosses the swordsman's face at `31.40` (`t031400`).
- **S17 fight 2** — a whip in (`31.87–31.93`, blurred on purpose); the raider's cut lands on the Qi board with splinters (`t032100`); a level cut leant away from (`32.53–33.13`); the sweep at the legs on the board (`33.13–33.60`); the bash pushes him back and he raises his sword (`33.60–34.13`); the kick at `34.43` throws him onto his back by `34.60` (`t034433`–`t034600`). **Weak:** the sweep's shot is an overhead close lens and can't be read on the frames (`t033300`). Copy the others; film a sweep as `SWORD_FIGHT` does.
- **S18 fight 3** — a whip in (`34.93–35.00`); the cut at the head ducked at `35.40–35.47`; the Qi man comes up out of the duck and cuts across the chest, the smear at `35.70–35.73` (`t035700`); in slow motion the raider goes to his knees, lets the sword go at `36.43` and is down by `36.67` (`t036433`, `t036667`). He goes down where he stands and is never thrown.
- **S19 the turn** — one raider's face, worried, coming round, his board on his arm (`t037200`). **Weak / check before copying:** one man alone in focus. The story isolates him (he is the man the next cut strikes), but the user's 2026-12-01 note asks for more people in focus whenever it fits under five; `S21` after it is the shot that was fixed for that note.
- **S20 the wheel** — from above, the cavalry wheeling round the end of the raider blocks. **Weak:** a "refining" label of the Theater shows over some frames.
- **S21 the cut from the saddle** — four raiders braced with boards at the lens (stand-ins of the rear rank); the rider comes in from the right at `40.1`, sword up at `40.27` (`t040267`), the cut; a raider is down by `40.67` (`t040667`), folded where he stood. This is the user's 0:39 note answered: four in focus, not one.
- **S22 bowled over** — a raider braced; the white horse's shoulder takes him at `41.27–41.50` (`t041267`, `t041500`); he lies.
- **S23 the rear** — a Qi rider on a cream horse rears from `42.5` to `43.07`, sword up (`t042767`); the melee soft behind. The walking check's known failure is here (41.6–42.5: the anvil's men pressing at 0.8 m/s).
- **S24 the break** — steep overhead; the raider mass scattering, a Qi rider among them. **Weak:** from this height the rout reads as men drifting apart more than running, and the Theater's counter reads 5–7 fps. For a rout's big view prefer `CROWD_SHOTS` S7 (above and behind the riders, gaining on them).
- **S25 the last of the rout** — a whip lands on a frightened raider's face at `45.7` (`t045700`), then three raiders run at the lens, each afraid his own way, the riders growing behind (`t047133`). `CROWD_SHOTS` S8 in a battle.
- **S26 the end** — Haldor raises his sword at `49.3` (`t049300`) and holds it; fade to black `51.07–51.40`. The round-05 check named this lens as locked.

---

## Critic Bars (numbers a frame can be held against)

From the guide's §1 (the fight reference, `outputs/references/fight-reference`, 9:30.87–10:59.97), its user's rules and §5, and the user's notes of 2026-11-28 and 2026-12-01.

| What | Bar | Where measured |
| --- | --- | --- |
| Pace | median shot 1.83 s; nothing locked off; a take over 3 s has a whip or a wipe every 0.4–1.2 s | all; `S26`'s lens was named locked |
| A leader's order | the weapon up in 3 frames, held 13 (the enemy's: 6 up, 17 held), the mouth open | `S2` |
| The foot running in | 5–6 m/s for the last 15–20 m; `runStyle` on a `cineGait` route, each runner his own phase; lean 25–30°; a step in 10–11 frames; nobody walks once the battle is joined | `S3`, `S14`, `S25`; `in-step`, `slide` |
| A charge, pass, wheel or strike on horseback | the ride kit's gallop: 14.6 m/s for a horse of 1.42 (band 11.9–17.7), 12.5 for 1.22 (10.2–15.2); a start that gathers about a second | `S7`–`S11`, `S20`–`S23` |
| The big view | 30 m up and 40° down at the aerial; cut before the masses touch; the lens moving every frame; nobody readable | `S1`, `S10`, `S20`, `S24` |
| The meeting | contact 11 frames after the cut, by men 2–3 lengths ahead of their lines; never a shot of the fronts pressed together | `S14` |
| A blow in the mass | 2–5 frames, held 9–17; contacts 18–35 frames apart (`waiting`: never over 54); the struck man down in 9–12 frames | `S16`–`S18`, `S21` |
| A blade in a body | a regular soldier goes down where he stands and stays down; never thrown (`blade-throw`: over 0.35 m), never up again (`risen`), never fighting on (`fights-on`) | `S18`, `S21`; `auditArmy` |
| What throws a man | only a heavy blow on a board, a kick or a horse | `S8`, `S17` (the kick), `S22` |
| A volley | the shooters' shot 1.2 s with releases 2–7 frames apart, 0.2–0.5 s after the captain's order; the shot men's 0.8 s with the arrows already over them; every arrow ends IN a man, a board or the ground (`arrow-air`) | `S4`, `S6`, `S12`, `S13` |
| Boards against a falling volley | raised over the head, each man to his own height | `S5`, `S6`, `S13` |
| A close fight | the exchange in a two-shot; the deciding blow in its own shot from 10 frames before, past the striker's shoulder at the struck man's face (2.5–3.2 m behind, 2.2–2.5 m aside, head and face 10° apart); `fightWhip` of 6 frames between fights | `S16`–`S18` |
| In focus | at most five; as many as the moment has; a lone figure only when the story isolates him; each in focus acting, sharp, with a FACIAL_ACTING face (masks excepted) | all; `S19` |
| Faces at an attack | every struck full figure shows it from the hit frame through his fall and goes slack when still; every striker shows effort from the wind-up; men beside an attack answer it, each differently | `S6`, `S13`, `S18`, `S21`, `S25` |
| Neighbours | never two within 3 m in one pose for over 3 frames (`same-pose`); never two living men under 0.45 m apart (`overlap`) | `auditArmy` |
| Snow | every hoof throws it; the dead stay on the field in later shots | `S7`–`S11`, `S20`–`S25` |
