# MAGIC_VFX: 30 fps Reference Scenes & Reuse Guide (the magic-vfx skill's test: the battle of Reedford, the Fire-and-Shock Penetration)

> **This file is in git; the frames it names are not.** Relative paths below (`frames30/`, `sheets/`, `shots/`) are under `outputs/references/skill-tests/MAGIC_VFX/`.

The magic-vfx skill's test, drawn from `film/guides/tests/MAGIC_VFX/skilltest-magic-vfx-theater` (build stamp `2026-12-02T02:46:08.684Z`) on 2026-12-08: **1,992 frames at 30 fps** (`0.00–66.40 s`, `t000000.jpg`–`t066367.jpg`), `1280×720`, `cinema` quality, the Theater's own picture with its act labels and controls. 48 shots in five acts (six chapters): `shots/NN-<label>.jpg` holds 9 frames of each shot (first and last included) and `SHOTS.md` lists them with their frames.

The user, 2026-12-08: "move army-rush-battle and magic-vfx to the usable skills table. sample them with 30fps and update the NOTES". The last review of the test, 2026-12-01 about 18:40: "both movie looks mostly good. No need to do further rounds of critics. Just some small issues to fix". For this film: boards held low against falling arrows (0:06) and simplified faces on figures in focus (0:22); and "it is preferred to show more people in focus whenever appropriate as long as it doesn't exceed the limit". About 19:30 the same day: a character who is not meant to show a face (a mask) is exempt from FACIAL_ACTING's detailed face when in focus. That covers Chu's masked shamans and witch.

> **State (2026-12-08, `film/guides/SKILL_ROADMAP.md`): usable in movies since 2026-12-08.**
>
> - **Last builder round:** builder round 16, the skill-parity loop's last, delivered 2026-12-01 19:18. Its own strict count was 43 of 43 shots at their skill test's level, or 40 if the masked casters count as faces. It answered the user's notes with boards over the heads in `glowhit`, acting faces on every full figure in focus, and three runners.
> - **Last critics:** round 16, on round 15's build. Opus said "ready for the user", 0 blockers, 0 majors. Gemini said not yet: 0 blockers, 0 majors, 11 minors, `horse` short; round 16 rebuilt `horse`.
> - **Page checks:** run on builder 16's build (`outputs/skill-tests/magic-vfx/checks-final/run.log`):
>   - camera 19, acting 61, archery 35, solids 29, faces 16, magic 12, outfits 11 actors;
>   - swords 5 blows, motion 4, grips 3, bodies 2, crowdcam 2, horses 2;
>   - draws: 21 shots over budget;
>   - story crashed; theater clean.
> - **Fix round:** paused at 22:55 that day (`checks-final/FIX-DELIVERY.md`):
>   - clean: horses, grips, bodies, solids;
>   - draws 21 → 2 shots over budget; camera 19 → 11;
>   - motion fixed in code, not run again; the rest not run again.
> - **This bundle** is that fix round's hold `h2` build, so these frames have part of the fixes. `magicVfxFilm.js` and `magicVfxMoves.js` changed after it: the code ranges below are the current source's, and the times and frames are the bundle's (`SHOTS.md`).

**How builders and critics use this file** (`film/guides/SKILL_BUILDER_CRITIC.md` §7, `film/BUILDER_CRITIC.md` §1):
- **Builder:** magic in a movie, and a battle with magic in it, starts as a **copy of one scene's calls below** (the Code column), with only the place, the cast and the times changed. Never a hand-made effect or moment that names the skill.
  - The effects are `src/cinema/cineMagicFx.js`.
  - The bolt and the fire are the camera-shots test's attack act (`cameraShotsAttack.createAttack`, `CAMERA_SHOTS/NOTES.md` S19–S23) staged on this field.
  - The rest is the closed skills as their tests use them: archery, horse-riding, sword-fight, crowd shots and the five-in-focus lenses.
  - The test's own parts (`magicVfx*.js`) are this film's staging.
- **Critic:** hold each effect and each battle moment beside `S1`–`S29` below, frame by frame through the effect (`frames30/`, not only the 9-frame `shots/` sheets); the bars are at the end of this file.

- **Frames:** `frames30/t<milliseconds>.jpg` (`t009567.jpg` = `9.567 s`). `shots/NN-*.jpg`: 9 frames of shot NN. The six chapter sheets in `sheets/` hold 12 frames across 6–20 s each: **read the frames**, not the sheets, for any effect (a fire's colours change every 2–3 frames).
- **Guide:** `film/guides/MAGIC_VFX.md` (the "Known limits" of rounds 09, 08, 07 and 05 first; "The user's words"; §1 the reference frame by frame; §2 the kit; §3 the skills in the battle; §8 the check; §8b at most five in focus).
- **Test code** (`src/cinema/skillTests/`):
  - `magicVfxStory.js`: `CUT` 36–111, the 48 shots. It also holds the film's clocks:
    - `ATTACK_FRAMES` 33;
    - `TM2` 123, the archer's shot;
    - `FINISH` / `SLOW` 136–138, the two finishers' slow motions;
    - `attackClock` 148;
    - `battle` 154 and `filmAt` 157.
  - `magicVfxPlan.js`: the battle as data. `TIMES` 85, `ARCHER_BLOCK` 103, `SHIELD_MEN` 107, `GALEN` 109, `EFFECTS` 116, `BLASTS` 132, `makePlans` 227, `FIGHTS` 269, `makeBattle` 282.
  - `magicVfxMoves.js`: `createMoves` 117, every move and lens:
    - the acts' staging 126–929;
    - the lenses `cams` 970–1177;
    - the five in focus `FOCUS` 1192 and `fewSharp` 1283.
  - `magicVfxFilm.js`: the cast, horses, crowds, copies, arrows, effects, faces, startle, the light (`natural` at dusk) and the checks.
  - `magicVfxDuels.js`: the sword test's acts as a duel inside the battle.
  - `cameraShotsAttack.js`: the attack act G/H, the witch, the bolt and the fire.
  - The page is `skilltest-magic-vfx.html`; `film/guides/tests/MAGIC_VFX/study.mjs` plays the battle without a browser.
  - `film/guides/tests/MAGIC_VFX/ANNOTATED_STORY.md` and its `reedford-battle*` bundles are the 2026-12-01 exercise, not this test.
- **Redraw** (a detached job; `--redraw` draws every frame again over the one on disk, without it the sampler skips a frame that is there), then the shot sheets:
  - `node film/scripts/theater-samples.mjs film/guides/tests/MAGIC_VFX/skilltest-magic-vfx-theater outputs/references/skill-tests/MAGIC_VFX --name=MAGIC_VFX --redraw`
  - `node film/scripts/shot-sheets.mjs outputs/references/skill-tests/MAGIC_VFX --title="MAGIC_VFX (the magic-vfx test)"`
  - Both are in `outputs/references/skill-tests/tools/army-magic-samples.sh`.

---

## Core APIs & Key Known Limits

- **The kit:** `src/cinema/cineMagicFx.js`.
  - `const fx = createMagicFx(scene, { ground })` (274) makes seven meshes and four pooled lights for the whole film.
  - Its effects (489–497): `fx.arrows({ id, shots: [{ release, flight, eyes, bow, target, seat }] })`, `fx.staff({ id, t0, burst, crystal, reach })`, `fx.bolt({ id, t, at, top, seed })`, `fx.fire({ id, t, at, from, flight, arc, size, show })` and `fx.burn({ id, at, from, until, size })`.
  - Every frame, after the bodies are posed: `fx.update(t, camera)` (499).
  - To each shot's look: `sources: fx.sourcesIn(shot.at, shot.end)` (517).
  - Pure helpers: `blastThrow(blast, man)` (107), `fireFlight(spec, s)` (123), `blastOnCrowd(f, slot, blasts, t)` (543), `twirlTurn`, `arrowBeats`.
  - The check: `auditMagicFx({ effects, shots, frames })` (576), called in `magicVfxFilm.js:730–775`.
- **In the test:**
  - `magicVfxFilm.js:80` (`createMagicFx`) and `:338–347`: `glowFx` from the shamans' shots, `EFFECTS`, the light each effect declares to the shots it falls in.
  - `magicVfxPlan.js:116–150` (`EFFECTS`, `BLASTS`): when and where each effect lands in the battle.
- **The attack act** (`cameraShotsAttack.createAttack(C, { GY, pose, at, places })`, 82):
  - the witch and her staff 137–154; the bolt among five archers 155–204; the thrower and the fire 205–222; the shield men 223–285; what leaves a hand 286–318;
  - its lenses 334–393 and faces 394–415;
  - it is called in `magicVfxMoves.js:180–205` and played by `strike()` / `attack()` (206–227).
- **Three clocks:** a lens reads film time, its subjects the battle's (`BT(t)` = `magicVfxStory.battle`). The archer's shot, the attack act and the two finishers hold the battle back; `filmAt(b)` turns a battle time into the film time that shows it. A copy that mixes the clocks puts an effect off its frame.
- **The battle and its crowd:**
  - the battle is `cineArmyBattle` (`magicVfxPlan.makeBattle`, 282), played forward once;
  - the crowds are `SF.createSurfacedArmy` copies (`magicVfxFilm.js:217–250`), posed with `copyPose` (251–282);
  - the arrows are one instanced mesh (283–335);
  - the answers to an attack are the engine's `startle` (608–665).
- **At most five in focus** (`MAGIC_VFX.md` §8b, `CAMERA_SHOTS.md` §21):
  - `FOCUS[id]` (`magicVfxMoves.js:1192–1258`): the few, in one depth band, sharp under 1 px, with `fewSharp` (1283);
  - a copy the count would read is not drawn in that shot (`cullOf`);
  - the five wides are `cineCrowdShots` (`flight`, `turningWide`, `overTheMass`) with nobody readable.
- **Key Known Limits** (`film/guides/MAGIC_VFX.md`, newest first):
  1. **The men right behind the few (within about 10 m) are still read, and so hidden**; the soft band begins beyond them. A shot with few men in it is emptier near them (round 09, round 07 item 3).
  2. **Not built:** the fights' clinch and bind, a blade smear (`createSweep`), arrows that stay lit, a rider shooting from the saddle, a rider brought down by a glowing arrow, the fire as a fluid (round 09; round 05 item 9).
  3. **The wides are dim at dusk** (round 07 item 2, round 08 item 2): `S15`, `S18`, `S24`, `S28` on these frames.
  4. **A startled copy changes face in one frame**, and a full figure answers with face, head and lean only: no board goes up, nobody crouches (round 05 item 3).
  5. **The crowd's horses are the old horse** (a copy's legs swing from the hip); only the hero horses are the riding kit's, as full figures where the lens needs them. A copy that falls tips over as a plank (round 05 items 2 and 4).
  6. **The fire is soft discs**, its column one stem of balls (`stem: 22`); **the bolt has no reference** (its shape is the kit's own); the trailer's yellow needs a little negative blue going in (round 05 item 5).
  7. **The check reads data and a few pixels**, not a glow that reads as plastic, an effect behind a man, or a face too small: look at every frame of every effect and of every answer to it (round 05 item 6).
  8. **The draw budget:** full figures among crowds are the dear shots; each face a crowd shows is one more draw per template (round 05 item 7; 2 shots over on the paused fix round).
  9. **The archer's slow motion kept a white puff by his face for about 1.5 s** (round 07 item 1, "not fixed" then). Look at `S12` before copying its release.

---

## Quick-Lookup Scene Inventory (`S1`–`S29`: every one reusable)

Shot numbers are `SHOTS.md`'s; the sheet is `shots/NN-*.jpg`. Code ranges are files of `src/cinema/skillTests/` unless a path is given; "Moves" is `magicVfxMoves.js`, "Film" `magicVfxFilm.js`, "Attack" `cameraShotsAttack.js`, "Duels" `magicVfxDuels.js`, "Story" `magicVfxStory.js`.

| ID | Reusable Scene | Act | Time (s) | Frame Range (`frames30/`) | Shot sheet | Use This Scene When... | Primary API | Code |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **S1** | Both hosts drawn up: a smeared pass along the backs of the archers, then up to a high view of both armies | I | `0.00–2.70` | `t000000`–`t002667` | `01` | A battle opens on its layout; nobody readable | `CS.flight(keys)` + `deepLens` | Moves `979–984` |
| **S2** | Masked shamans draw glowing arrows: a low tilted lens on four or five, the arrows and eyes lit; a star and a streak at each release | I | `2.70–3.90` | `t002700`–`t003867` | `02` | Casters or archers loose magic arrows | `createArcher` with a glowing arrow; `fx.arrows({ shots })` (`arrowBeats`) | Moves `126–134`, `166–178`, `985–987`; Film `338` |
| **S3** | The glowing volley high over the field | I | `3.90–5.40` | `t003900`–`t005367` | `03` | Magic arrows in flight, the lens with them | the lens on a flight of `glowSeqs` | Moves `988–995` |
| **S4** | Into the shield line: boards over the heads, glowing arrows strike the boards with sparks, one hits a man | I | `5.40–6.90` | `t005400`–`t006867` | `04` | Magic arrows land on men who shield themselves | `GLOW_MEN`; `impactCam` | Moves `135–165`, `996–997` |
| **S5** | The witch's staff: two turns, the crystal drawn as an arc, then a burst of thin rays | I | `6.90–8.37` | `t006900`–`t008333` | `05` | A caster before the spell; a staff, a wand, a charm | `fx.staff({ t0, burst, crystal, reach })` (`twirlTurn`); `camStaff` | Attack `120`, `137–154`, `341–344`; Moves `180–205` |
| **S6** | Lightning among five archers: they look up, the bolt, two thrown, clods, the scorched ground | I | `8.37–10.77` | `t008367`–`t010733` | `06` | A bolt, a sky-strike or any blast landing among a few men | `fx.bolt({ t, at, top })`; `blastThrow`; `camStrike` + `impactCam` | Attack `155–204`, `345–354`, `383` |
| **S7** | Fire thrown and followed: the thrower's wind-up and throw, the lens beside the fireball to the shield men, white on the flash | I | `10.77–12.57` | `t010767`–`t012533` | `07`–`08` | A fireball, a bomb, a potion thrown into a group | `fx.fire({ t, at, from, flight, arc, ball })`, `fireFlight`; `camThrow`, `camFollow` | Attack `205–222`, `355–364` |
| **S8** | One face in slow motion, then the landing: the leader thrown with his board up, afraid; he lands on his side, the fire's column behind, clods falling | I | `12.57–16.90` | `t012567`–`t016867` | `09`–`10` | The man caught by a blast: his face as it throws him, then where he lands | the attack act's clock (`attackClock`); `camSlow`, `camLand0`; `fx.burn` | Attack `223–318`, `365–382`; Story `146–154` |
| **S9** | Behind the boards: close behind a board with an arrow in it, men peering over | II | `16.90–18.40` | `t016900`–`t018367` | `11` | Men sheltering after a volley, looking out | a lens behind the shield men | Moves `1001–1003` |
| **S10** | Galen's order: the sword up, then pointed down; the archers drawing behind him | II | `18.40–19.80` | `t018400`–`t019767` | `12` | A commander orders the counter-volley | `galenAt`; `A.reach` for the sword | Moves `228–237`, `1004–1007` |
| **S11** | The rank looses: four or five archers, each at his own moment | II | `19.80–20.90` | `t019800`–`t020867` | `13` | A volley loosed on an order | `AR.rankOrder`, `AR.solveShots`, `archerSeqs` | Moves `238–249`, `282–331`, `1008–1012` |
| **S12** | The archer's shot: one archer draws, his arrow in slow motion, the lens rising with the arrows, the arrow into a man's chest | II | `20.90–26.37` | `t020900`–`t026333` | `14`–`16` | One arrow that matters, from the bow to the man | `archerShot({ archer, base, target, aim })` (`cineArcherShot`) | Moves `250–281`, `1013–1055`; Story `123` |
| **S13** | The volley comes down into their centre: a sky full of arrows, then men struck, the front man on his knees with arrows in him | II | `26.37–28.67` | `t026367`–`t028633` | `17`–`18` | A volley landing on the enemy's mass | the volley's arrows; `impactCam` on the struck | Moves `1056–1064` |
| **S14** | Volley after volley: archers loose again past the shield men, a fire burning behind | II | `28.67–30.47` | `t028667`–`t030433` | `19` | A barrage that goes on | the rank's later volleys | Moves `282–327`, `1065–1073` |
| **S15** | From above, the ranks loose again, the lens turning | II | `30.47–33.17` | `t030467`–`t033133` | `20` | A big view of archers shooting | `CS.turningWide` | Moves `1074–1076` |
| **S16** | The foot runs on past the scorch and the fire, five at the lens, then five more halt in the lanes | III | `33.17–38.90` | `t033167`–`t038867` | `21`–`22` | Infantry advancing through ground an attack has left | `foot()`; `runLens(id, file, { from, to, side, fov })` | Moves `347–351`, `963`, `1077–1088` |
| **S17** | The wedge goes: five riders push off, hooves throwing clods, a low lens | IV | `38.90–40.20` | `t038900`–`t040167` | `23` | A cavalry charge starts from standing | `R.ridePath`, `R.createMount` (`PATHS`, `MOUNTS`); the start keys | Moves `352–389`, `512–517`, `1089–1103` |
| **S18** | From above into the gallop | IV | `40.20–41.20` | `t040200`–`t041167` | `24` | A big view of a charge | `CS.overTheMass` | Moves `1112–1117` |
| **S19** | At the gallop at the lens | IV | `41.20–42.40` | `t041200`–`t042367` | `25` | The charge coming at the viewer | the lead rider's path | Moves `1104–1111` |
| **S20** | The shock: four men brace with boards, a rider in from the side cuts the nearest down | IV | `42.40–43.60` | `t042400`–`t043567` | `26` | Cavalry hits a braced line; a cut from the saddle | `riderCut(i, blow, victim)`; `BRACER`; `impactCam` | Moves `423–459`, `1118–1125` |
| **S21** | From the saddle among their foot: the cut | IV | `43.60–44.50` | `t043600`–`t044467` | `27` | Riders among broken foot | `CUT1`; `impactCam` | Moves `460–463`, `1126–1127` |
| **S22** | Bowled over by a horse | IV | `44.50–45.40` | `t044500`–`t045367` | `28` | A horse running a man down | `BOWLED` (`S.knockdown`) | Moves `464–477`, `1128–1130` |
| **S23** | Through the centre: the lead rider pulls up and rears, sword up | IV | `45.40–46.60` | `t045400`–`t046567` | `29` | The charge through; a victor's rear | `THROUGH_STOP` on the lead's path | Moves `505–511`, `1131–1141` |
| **S24** | The foot pours into the breach, from high and turning | V | `46.60–49.30` | `t046600`–`t049267` | `30` | A big view of a mass moving into a gap | `CS.turningWide` | Moves `1142–1145` |
| **S25** | With the runners into the breach: four at the knee; two pairs meet on the grass, a cut and a kick, one down; then close with the runners | V | `49.30–53.83` | `t049300`–`t053800` | `31`–`33` | The foot meets the enemy: a few men, each his own fight | `bout(...)`, `MEET`; `runLens`, `lensRun`; the grass finisher's slow motion (`FINISH.grass`, 11 frames at ¼) | Moves `678`, `815–829`, `862–904`, `1146–1163`; Story `136–138` |
| **S26** | One fight, the sword test inside the battle: a diagonal on an upright blade, a level cut and backhand, the overhead into a bind, thrown off, a cut ducked, the cut across the chest, he goes down in slow motion | V | `53.83–58.33` | `t053833`–`t058300` | `34`–`41` | A duel to the death inside a battle | `createDuel({ id, q, r, acts })` (the sword test's acts); `PD.cam(name)`; `FINISH.duel` (15 frames at ⅕) | Duels `25–73`; Moves `831`, `847`, `855–861`, `1164–1167`; Story `136–138` |
| **S27** | Sword on Balin's board: the cut across it, a level cut leant out of, a sweep at the legs, the bash, the kick throws him | V | `58.33–61.47` | `t058333`–`t061433` | `42`–`46` | Sword against shield inside a battle, ending in a man knocked down | `createDuel` (act III); `PB.cam(name)` | Duels `25–73`; Moves `832`, `848–850`, `1168–1173` |
| **S28** | From above: their army split in two, the lens turning | V | `61.47–64.17` | `t061467`–`t064133` | `47` | The result of a breakthrough, a big view | `CS.turningWide` | Moves `1174–1175` |
| **S29** | The hero at the end: Balin standing; fade to black | V | `64.17–66.40` | `t064167`–`t066367` | `48` | A survivor after the battle | `LAST_HOLD`; the `last` lens | Moves `858–861`, `1176–1177` |

---

## The scenes, frame by frame (what to read, where)

Times are film seconds; a frame is `frames30/t<ms>.jpg`. Effects are read frame by frame: the counts in "Critic Bars" are per frame.

- **S1 the opening** — the first frame is black (`t000000`). A smeared pass along the backs of the archers' ranks `0.33–1.00`, then the lens rises to a high view of both hosts and keeps moving to the cut. `CROWD_SHOTS` S1's pass and rise. **Weak:** the black first frame.
- **S2 the shamans** — a low, tilted lens on four or five masked shamans on a deck, drawing violet glowing arrows; their eyes glow; a star and a streak at the releases at `3.30` and `3.87` (`t003300`, `t003867`). The masks are the design (the user's 19:30 note).
- **S3 the glowing arc** — the glowing arrows high in the sky over the field. **Weak:** a heavy pink haze, everything soft; it reads as glow, not as arrows.
- **S4 into the shield line** — four or five shield men with their boards up over their heads; the glowing arrows strike the boards with sparks from `5.97` to `6.87` (`t005967`, `t006500`), one hits a man. This is the frame for the user's 0:06 note.
- **S5 the staff** — the witch twirls the staff; the crystal's arc at `7.80` (`t007800`); the burst of rays `7.97–8.33` (`t007967`, `t008333`), held to the cut. `CAMERA_SHOTS` S19 on this field.
- **S6 the bolt** — five archers look up, each his own way; the bolt at `9.57` (`t009567`); men thrown at `9.83` (`t009833`), clods in the air. **Weak:** the shot ends `10.40–10.70` on a blurred view of the scorched ground. `CAMERA_SHOTS` S20.
- **S7 the fire** — the thrower with the fire in his hand, a wind-up, the throw at `11.43` (`t011433`), the fireball out at `11.53`. Then the lens flies beside the fireball to the shield men and the shot ends on the white of the flash at `12.53` (`t012533`). `CAMERA_SHOTS` S21.
- **S8 the face and the landing** — in slow motion the Qi leader is in the air, thrown, his board up, his face afraid, the lens tilted and creeping in (`t013600`); the last frame is the smeared rush in to his face (`t014600`), as in `CAMERA_SHOTS` S22. Then he lands on his side at full speed, the fire's column behind him, clods falling (`t015467`). `CAMERA_SHOTS` S22–S23.
- **S9 behind the boards** — close behind one board with an arrow in it, men peering over (`t017467`). **Weak:** the arrow in the board looks oversized at this distance; and the boards here are upright, which is right after the volley but not a model for boards under falling arrows (that is `S4`).
- **S10 Galen's order** — the sword up at `18.90` (`t018900`), pointed down at `19.60` (`t019600`); archers drawing behind him.
- **S11 the rank looses** — four or five archers loose at different moments; the arrows leave (`t020333`).
- **S12 the archer's shot** — `20.90–22.13` in on one archer drawing (`t021500`). `22.13–25.37` the rank in slow motion; the lens pulls up to the arrows in flight with their spark trails. `25.37–26.37` a Chu man's face; the arrow arrives in his chest `25.50–25.70` (`t025600`), his eyes close, the men beside him behind their boards. **Weak:** in the draw a foreground archer's head fills half the frame (`t021067`). Also check the release frames for the white puff of known limit 9.
- **S13 the volley comes down** — a sky full of falling arrows over a hill (`t026667`). Then the struck: the front man sinks to his knees with arrows in him (`shots/18`). **Weak:** in the sky shot the men are tiny and soft at the bottom of the frame.
- **S14 volley after volley** — archers loose again past the shield men; a fire burns behind (`t029567`).
- **S15 the barrage from above** — a high turning wide on the archer blocks. **Weak:** dim, the arrows hard to see.
- **S16 the foot runs on** — five foot run at the lens past the scorch and the fire (`t034367`); then five more come on and halt in the lanes (`t037633`).
- **S17 the wedge goes** — five riders push off from standing, hooves throwing clods, a low lens (`t039533`). `HORSE_RIDING` S5's start.
- **S18 from above** — overhead on the wedge. **Weak:** dark; the riders are hard to find.
- **S19 at the gallop** — the riders gallop at the lens (`t041800`). `HORSE_RIDING` S5's "at the lens".
- **S20 the shock** — four Chu men brace behind boards; a rider comes in from the left and cuts the leftmost at `43.13` (`t043133`); he goes down `43.43–43.57`. `HORSE_RIDING` S12's cut.
- **S21 from the saddle** — riders among Chu foot; the cut's smear at `44.13` (`t044133`). **Weak:** two horses overlap at `44.27–44.47` (`t044367`).
- **S22 bowled over** — a rider from the right bowls a Chu man over at `45.17–45.37` (`t045267`). `HORSE_RIDING` S12's bowl.
- **S23 through** — the lead rider pulls up and rears, sword up (`t046000`); another rider behind.
- **S24 the pour** — a high wide as the blocks move into the gap. **Weak:** dim.
- **S25 into the breach** — four runners at the knee (`t049633`); two pairs fight on the grass, a cut and a kick, one down at `52.30` (`t052300`), the cut that decides in slow motion. Then with the runners, faces close. **Weak:** the last 0.4 s of shot 33 is a blurred foreground wipe (`t053633`), longer than a wipe usually is.
- **S26 the duel** — the diagonal onto an upright blade with the smear (`t053967`); a level cut and a backhand (`t054567`); then shot 36, labelled "Apart" (`54.90–55.30`): **weak**, they stand close with blades crossed (`t055100`). The overhead into a bind over his head (`t055600`); thrown off, the rising cut stepped back from; the cut at the head ducked at `56.97` (`t056967`); rising from the duck, the cut across the chest, the smear `57.27–57.30` (`t057267`). In slow motion he folds and is down by `58.17–58.30` (`t058300`), where he stood. `SWORD_FIGHT` S3, S4, S9, S10.
- **S27 the board fight** — Balin's board takes the cut (`t058733`); the level cut leant out of; the sweep at the legs (`59.67–60.20`); the bash; the kick at `60.97` (`t060967`) throws him onto his back by `61.07`. **Weak:** the sweep's shot (44) is an overhead close lens and can't be read (`t059867`), the same as `ARMY_RUSH_BATTLE` S17's. `SWORD_FIGHT` S6, S7.
- **S28 the split** — a high turning wide; Chu in two blocks with the gap between (`t062800`).
- **S29 Balin** — Balin standing (`t065000`); fade to black `65.80–66.37`. **Weak:** his face is dark, lit from behind.

---

## Critic Bars (numbers a frame can be held against)

From the guide's §1 (the reference: `outputs/references/pillager-invasion`, PI, at 30 fps), §2 (the kit), §8 and §8b, and the user's notes.

| What | Bar | Where measured |
| --- | --- | --- |
| A glowing arrow before its release | the arrow glows through a 16-frame aim; the archer's eyes come up (0.45 → 1) over the 3 frames before the release | `S2` |
| The release | a star at the bow for 2 frames; a streak for 3, about 13% of the frame wide; sparks hang 18 frames (14 squares); the next archers 3 and 7 frames later | `S2` |
| A glowing arrow in flight and its end | a train of 6–12 pixel-stars back toward the bow; the arrow ends IN what it hits (`arrow-not-in`) | `S3`, `S4` |
| The staff | two turns in 24 frames; the crystal an arc of 90–120° every 6–8 frames; then a white core and 60–80 thin rays reaching 15%, 25%, then 40–45% of the frame's height, each a different length on every frame, held to the cut | `S5` |
| A fire, by frame from the flash | 0–2 white (glare over 45% of the frame); 3 white to yellow; 5–11 a flat opaque yellow mass, a cap on a stem by 9; 12–14 orange in the cap; 15–19 dark smoke between the curls; 20–45 an orange column that stands a second and more (`fire-not-white`, `fire-not-yellow`) | `S7`, `S8` |
| An effect's light | on what is within a few metres, on the side toward it, in its colour: luminance +7–10% and warm for frames 1–8, gone by 9; never an edge of light with no source behind (`edge-without-source`); every effect declared to the shot's look (`no-source`) | `S2`–`S8` |
| A blast's reach | thrown inside 2.6 m (× √size), knocked down inside 4.2 m, nobody beyond (`thrown-out-of-reach`); nobody inside it stands there (`blast-throws-nobody`) | `S6`, `S8` |
| What stays | clods and the scorched scar stay; a burn burns until put out | `S6`, `S8`, `S14`, `S16` |
| Cost | the effects in 7 draws or fewer, four pooled lights, never a second draw of the scene (`over-budget`, `redraws-scene`); a frame under 700 draws | all |
| The attack among many | at most five in focus while it lands; never a wide while an attack lands; the one face in slow motion 56 frames at 1/16–1/10, never caught up | `S5`–`S8` (`CAMERA_SHOTS` §21) |
| In focus | at most five, as many as the moment has, in one depth band, each under 1 px of blur; a man is read from 18 px of head and blur under 0.2 of its width; a lone figure only when the story isolates him; each in focus acting with a FACIAL_ACTING face, masks excepted | all |
| Answers to an attack | the men beside it answer, each his own way in face and body, never calm or alike | `S4`, `S6`, `S12`, `S13` |
| Boards against falling arrows | over the head, not held low | `S4` |
| The finisher | 15 frames at ⅕ from the frame after the blow (the duel), 11 at ¼ (the grass); the man goes down where he stands | `S25`, `S26` |
| The big views | 2.7 s or less, turning on every frame, nobody readable (from 42 m and more every head under 18 px), no attack landing, a few in focus straight after | `S1`, `S15`, `S18`, `S24`, `S28` |
| The foot and the horse | the foot runs (5.8 m/s), never walks once joined; the wedge pushes off from standing to the gallop | `S16`, `S17`–`S23` |
