# CROWD_SHOTS: 30 fps Reference Scenes & Reuse Guide

> **This file is in git; the frames it names are not.** Relative paths below (`frames30/`, `sheets/` and the like) are under `outputs/references/skill-tests/CROWD_SHOTS/`. Moved here from there on 2026-12-03 (`film/README.md`, "Where files live").

The crowd-shots test of the **camera-shots** skill (`film/guides/CAMERA_SHOTS.md` §20b: "The big view of a large group, and the switch from it to a few"), drawn from `film/guides/tests/CAMERA_SHOTS/skilltest-crowd-shots-theater` (build `2026-12-01T04:35:34.411Z`) on 2026-12-01 (00:00 EST): **877 frames at 30 fps** (`0.00–29.23 s`, `t000000.jpg`–`t029200.jpg`), `1280×720`, `cinema` quality, with Theater act labels.

**What it is for.** The rule for every shot is at most five figures in focus (§21). The one exception is **the big view of a large group all doing one thing** (standing in its ranks, rushing, riding, running away, marching). This test shows how that big view is filmed in four situations, and **how the lens gets from it to a few** in each: twelve scenes, `S1`–`S12`, each a big view, a switch, or a zoomed-in view.

**State (2026-11-30):** one builder, no critic, and **no check was run on it** (the user's instruction for the round). The user's review of the Theater bundle: "looks reasonable". Read "Key Known Limits" before copying a scene.

**How builders and critics use this file** (`film/guides/SKILL_BUILDER_CRITIC.md` §7, `film/BUILDER_CRITIC.md` §1):
- **Builder:** when a film needs a view of many people, pick the case below that matches what the group is doing, copy its big view AND its switch AND its zoomed-in view as a set, and open the `frames30/t<ms>.jpg` named in each scene. A big view is never used alone: a view of one to five men comes straight after it.
- **Critic:** put the movie's wide of a crowd beside the matching big view here, frame against frame: is anybody readable, does the picture move on every frame, how long is it, and what follows it. A wide of many that fails those is not the exception, and §21's five-figure rule applies to it.

- **Frames:** `frames30/t<milliseconds>.jpg` (e.g. `t001000.jpg` = `1.000 s`). For the pass, the wipe, the whip and the crane, inspect every frame.
- **Sheets:** `shots/NN-<shot>.jpg` (one for each of the ten shots: 9 frames across it, listed in `SHOTS.md`) and `sheets/NN-<chapter>.jpg` (five, 12 frames across each caption's stretch). The index is at the end of this file.
- **Guide:** `film/guides/CAMERA_SHOTS.md` §20b (the references' numbers, the tools, staging rules, known limits), with §20 and §21.
- **Module:** `src/cinema/cineCrowdShots.js` (general: any film can import it).
- **Test code:** `src/cinema/skillTests/crowdShotsStory.js` (the cut list and captions), `src/cinema/skillTests/crowdShotsFilm.js` (the set, the people, the four stagings `A`–`D` and their lenses); page `skilltest-crowd-shots.html`. Build record: `outputs/skill-tests/camera-shots/crowds-round-01/DELIVERY.md`.
- **References** (read at 30 fps): **VP** `outputs/references/villager-vs-pillager-history/frames30/` (13:55.000–14:00.800: an army standing; a hard cut to one face); **FR** `outputs/references/fight-reference/frames30/` (9:40–9:59: hosts on the move, the cut to the grass, one man alone).
- **Redraw command:** `node film/scripts/heavy.mjs bash outputs/references/skill-tests/tools/crowd-samples.sh`

---

## When to Use a Big View, and When Not

**Use a big view only when all four are true** (`CAMERA_SHOTS.md` §21):

1. **Everyone does one thing.** The whole group stands, rushes, rides, runs away or marches. Nobody in it has a part of his own: no one is struck, no one gives an order, there is no face to read.
2. **Nobody is readable.** A man is 1/25 of the frame's height or less (a head under 40 px of 1080) wherever the picture is sharp. He is bigger only while the lens's own speed smears him, or while he slides out of an edge within a few frames.
3. **The picture moves on every frame.** The lens travels or turns from its first frame to its last, with no ease at either end.
4. **It is short, and a few men follow.** 1.5–2.7 s for one move (VP's 5.8 s is three moves in one shot); then a switch to one to five figures, each acting the moment.

**Do not use it:**
- while an attack lands (a blast, a bolt, a volley): that is `CAMERA_SHOTS` **S19**–**S23**;
- when two hosts are pressed front to front (§20): cut to the ground and the single fights;
- as a held, still establishing shot, or for longer than about 3 s for one move;
- where a viewer could pick one man out and watch him.

**Which case, which switch:**

| The group is... | Big view | Switch | Zoomed-in view |
| --- | --- | --- | --- |
| standing in its layout (before an order, a parley, a siege) | **S1** `passAndRise` | **a hard cut to one face** | **S2** one face, **S3** the three who lead |
| two hosts running at each other | **S4** `turningWide` | **a cut on action to the grass, then a runner crosses the lens** | **S5** a few runners in open ground, **S6** one man |
| horse chasing men who run in disorder | **S7** `overTheMass` | **a whip that lands on a face** | **S8** three who run, **S9** one rider |
| a column on the march | **S10** `flight` | **a crane down with no cut** (**S11**) | **S12** the three at its head |

The switches are not tied to their cases: a hard cut to a face works after any big view; the crane down needs the few to stand clear of the mass; the wipe needs someone who can cross the lens; the whip needs a face to land on.

---

## Core APIs & Key Known Limits

- **The big views' lenses** (`cineCrowdShots.js`; each a camera `t -> { pos, look, fov, roll }` on film time): `passAndRise` (`:139`), `turningWide` (`:166`), `overTheMass` (`:178`), `flight` (`:115`), `craneInto` (`:190`), with `deepLens` (`:82`: stopped down, soft nowhere).
- **The lens of the few:** `fewLens(c, focus, { behind, share, min })` (`:77`): focused on a head, opened until a head `behind` metres behind it is blurred by 18% of its own width. `blurAt`, `fstopFor`, `headPx`, `tooSmallBeyond` (`:63`–`:69`) are the optics it is found with.
- **The count:** `readableOf(c, { figures, copies })` (`:89`): a head 40 px or more of 1080, blurred by under 12% of its width; full figures and crowd copies. `flowOf(cam, t)` (`:101`): picture heights the picture moves in a frame.
- **A host doing one thing** (lists for `cineArmy.createModelArmy(...).draw`; units are `cineArmyBattle.makeUnit`): `standing` (`:207`), `advancing` with `echelon` (`:222`), `pathOf` and `marching` (`:232`, `:244`), `fleeing` (`:256`), `riding` (`:274`).
- **From the closed skills:** `frameFor`, `pushIn`, `truck`, `travelCam`, `whipIn`, `whipSmear`, `smearOf` (`cineShots.js`); `act`, `idle`, `groupRun`, `runStyle`, `reach` (`cineActing.js`); `route` (`cineGait.js`); `createRideHorse`, `ridePath`, `createMount` (`cineRide.js`); `faceScript` (`cineFaceAct.js`); the `natural` look; `createSurfacedArmy` copies of the series' figures; `compactCast`.
- **The page's own count** (not run in the round): `window.pilot.crowdReport()`: for each shot, the frame with the most in focus and the least the picture moves; `window.pilot.focusAt(t)` for one frame.
- **Key Known Limits** (`CAMERA_SHOTS.md` §20b, "Known limits"; the build record's "What is still short"):
  1. **Nothing was checked.** No `check-film-*`, no `check-theater-draws`, no frame-rate measure, no unit test, no critic. The builder looked at a frame every 0.1–0.2 s of the bundle.
  2. **The Theater frame rate is not known, and the wides are probably slow.** A headless browser drew the wides of A and B at 74–84 ms a frame (two or three crowds and the land), and the three-shot at 24 ms.
  3. **S1 and S7 show men at a readable size for about a second.** By the lenses' own numbers: in S1's pass and way out up to 55 heads over 40 px, from the front and smeared (VP's are seen from behind), and for ten frames after the smear ends (`t002267.jpg`–`t002600.jpg`) the nearest block is sharp at 35–39 px in a corner; over S7's riders up to 9 heads over 40 px, from behind.
  4. **S5 reads two men, from behind.** Five full figures run there; Chu's two are small until the last frames. The reference has about ten in view, each in his own room.
  5. **The riders' copies run `cineArmy`'s gallop**, not `cineRide`'s footfalls: only the two full mounts (S8's background, S9) are the horse-riding kit's. Seen from behind and above in S7 this passes; do not bring the lens beside a copy's legs.
  6. **The copies cast no shadow** (`cineCrowd`'s default); the plain is flat; what the rout throws down stands on edge in the grass (S9).
  7. **`fewLens`, `fstopFor` and `readableOf` are a second copy** of the optics and the count in `cameraShotsAttack.js` (`fstopFor`, `readable`), here in a module and counting copies too. Use this module's; one copy belongs in `cineShots.js`.

---

## Quick-Lookup Scene Inventory

### Reusable Scenes (`S1`–`S12` — Use These in Movies, as Sets)

| ID | Reusable Scene | Kind | Time (s) | Frame Range (`frames30/`) | In focus | Use This Scene When... | Primary API |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **S1** | A Host Standing: a Pass Along the Rank, Out and Up, an Arc That Never Stops (`standArc`, Act A) | **big view** | `0.00–6.23` | `t000000`–`t006200` | 0 (see limit 3) | Showing an army drawn up in its layout before an order, a parley or a siege | `passAndRise` + `deepLens` + `standing` + `smearOf` |
| **S2** | The Hard Cut Lands on One Face (`standFace`, Act A) | **switch** + zoomed | `6.23–7.57` | `t006233`–`t007533` | 1 | Leaving any big view for the one who leads the group | `frameFor(size 2.3)` + `pushIn` + `fewLens({ behind: 10 })` |
| **S3** | The Three Who Lead: the Order, Each Answers (`standThree`, Act A) | zoomed | `7.57–10.10` | `t007567`–`t010067` | 3 | An order given to a host, with the host a soft band behind those who give it | `frameFor(..., { also, weapon: 1 })` + `fewLens({ behind: 11 })` + `act` |
| **S4** | Two Hosts Closing: High Over the Open End of the Gap, Turning All the Way (`rushWide`, Act B) | **big view** | `10.10–12.83` | `t010100`–`t012800` | 0 | The one picture of two armies rushing at each other, before they touch | `turningWide` + `advancing({ echelon })` |
| **S5** | The Cut to the Grass; a Runner Crosses the Lens (`rushGrass`, Act B) | **switch** + zoomed | `12.83–14.77` | `t012833`–`t014733` | 2 | Straight after the wide of a charge: a few front runners in open ground, the other host a far band | a travelling low lens + `fewLens({ behind: 28 })` + a figure routed across the lens |
| **S6** | Behind the Wipe: One Man Alone (`rushOne`, Act B) | zoomed | `14.77–15.97` | `t014767`–`t015933` | 1 | Ending a charge on one face before the fights begin | `travelCam(route, { aim: 1 })` + `fewLens({ behind: 8.5 })` |
| **S7** | Horse After a Rout: Over the Riders From Behind, Overtaking (`chaseOver`, Act C) | **big view** | `15.97–18.50` | `t015967`–`t018467` | 0 (see limit 3) | Cavalry chasing men who run in disorder; any mass seen from behind as the lens passes over it | `overTheMass` + `riding` + `fleeing` |
| **S8** | A Whip That Lands on a Face; Three Who Run (`chaseFace`, Act C) | **switch** + zoomed | `18.50–21.10` | `t018500`–`t021067` | 3 | Going from the chasers to the chased: fear on a few faces, the danger soft and growing behind | `whipIn(travelCam(...), { from, hold: 2 })` + `whipSmear` + `fewLens({ behind: 7 })` |
| **S9** | One Rider (`chaseRider`, Act C) | zoomed | `21.10–22.43` | `t021100`–`t022400` | 1 | One rider of a charge or a chase, his troop soft behind him | `travelCam(ridePath sample, { aim: 1 })` + `fewLens({ behind: 8 })` |
| **S10** | A Column on the March: High and Off the Road, Drifting Round (`marchCrane`, first part, Act D) | **big view** | `22.43–25.23` | `t022433`–`t025200` | 0 | A host on the move in column: a march out, a relief force, a retreat in order | `flight` + `pathOf` + `marching` |
| **S11** | The Crane Down Into a Few, No Cut (`marchCrane`, middle, Act D) | **switch** | `25.23–26.83` | `t025233`–`t026800` | 0 → 3 | Going from a big view to a few in ONE shot, when the few stand clear of the mass | `craneInto(high, close, { from, to })` + `fewLens({ min: .12 })` |
| **S12** | The Three at the Head of the Column (`marchCrane`, last part, Act D) | zoomed | `26.83–29.23` | `t026833`–`t029200` | 3 | The men who lead a march, talking as they walk, the ranks soft behind | a lens backing before walkers + `fewLens({ behind: 8.5 })` + `route` |

### `BEFORE` / Anti-Pattern Controls

None in this test. The failure benchmarks are the big views of older tests made before the rule: `CAMERA_SHOTS` **S3** (a crane over a company with 6–8 readable heads), and the magic-vfx wides the user named on 2026-11-28 (men who walk and look away "as if they are completely oblivious to the battle").

---

## Reusable Scenes — Detailed Reference

### S1. A Host Standing: a Pass Along the Rank, Out and Up, an Arc That Never Stops (`standArc`, Act A)
- **Time & Frames:** `0.00–6.23 s` (187 fr: 12 of the film's fade-in, then VP's 175). Sheets: `shots/01-a1-a-host-standing-a-pass-along-the-rank.jpg`, `sheets/01-a-a-host-standing-the-big-view-along-the.jpg`. Key frames: `t000400.jpg`–`t001200.jpg` (**the pass**: 24 frames along the eastern block's front rank at head height, rolled 18°, every frame smeared; a head half the frame high), `t001400.jpg`–`t001833.jpg` (out of the rank and up; the fort and the curve of the host swing into the frame, still rolled), `t002267.jpg` (the smear ends; the lens is 6 m up and still rolled 10°; **the nearest block is sharp in the bottom-right corner, its heads 35–39 px of 1080**: see Known short), `t002733.jpg` (level), `t003000.jpg`–`t005000.jpg` (the arc back and round, slowing), `t006200.jpg` (its last frame: 24 m up, 99 m off, a man 24 px high; it is still moving).
- **What happens on screen:** **Nobody in focus.** 383 men (five blocks of foot on a crescent before a fort, archers behind the middle, horse on the wings, the three who lead out in front) stand; each has his own arm, board, weight and slow look about, and no one does anything of his own. The layout is read from the crescent, the road and the fort. The lens never stops: 0.015–0.30 picture heights a frame in the pass and the way out, 0.055–0.10 in the arc.
- **When to use in a movie:** An army drawn up before something begins: the first picture of a battle scene, a host before a wall, two lines facing each other across a field (film one, cut to a face, film the other). The pass through the nearest rank gives the viewer its people for a second; the arc gives the plan. Follow it with **S2**.
- **How to reuse in code:** `crowdShotsFilm.js:163–171` (the units), `:189–194` (`standCrowd`), `:312–316` (the lens), `:367` (the shutter):
  ```js
  const fly = CS.passAndRise({ at, rank: [a, b], out: unit.facing, ground: GY, centre: HOST_MID,
    wide: [[31, 9, -15], [30, 18, 20], [10, 24, 52]], lookUp: 7, fov: [46, 46] });   // wide: [x, metres up, z] 2.5 s in, 4 s in, at the end
  cams.standArc = t => CS.deepLens(fly(t), hostMiddle, t < fly.pass[1] ? 4 : 9);
  shot.smear = smearOf(cams.standArc, { from: at, to: fly.smear[1], flow: .6 });     // the pass and the way out: 56 frames
  crowd.draw(units.flatMap(u => CS.standing(u, t, { y: GY })));
  ```
  `rank` is the stretch of front rank the lens passes, in the order it travels; `out` the side it is on. The copies within 0.95 m of the lens are left out (`offLens`, `:153`). A first shot of a film starts its move 12 frames early: the film fades in over them (`LEAD_IN`).
- **What the critic checks:** the picture moves on every frame, including the last; no man sharp at a readable size after the smear ends (`t002267.jpg` on); the layout readable from the ground and the buildings; nobody in a rank a statue or in step with his neighbour; a cut to a few straight after.
- **Known short:** in the pass and the way out (`t001333.jpg`–`t002000.jpg`) up to 55 faces are over 40 px, from the FRONT and smeared; VP's lens leaves behind the rank and sees backs of heads. Then, for about ten frames after the smear ends (`t002267.jpg`–`t002600.jpg`), the nearest block slides out of the bottom-right corner SHARP with heads of 35–39 px: under the count's 40, but its faces can be made out as faces. A film that copies S1 takes the lens out behind the rank, or keeps the shutter's smear on until the nearest heads are under 30 px. The copies cast no shadow. The plain is flat (VP has terraces and a river).

### S2. The Hard Cut Lands on One Face (`standFace`, Act A)
- **Time & Frames:** `6.23–7.57 s` (40 fr). Sheets: `shots/02-a2-the-cut-lands-on-one-face.jpg`, `sheets/02-a-the-switch-a-hard-cut-to-one-face-then.jpg`. Key frames: `t006233.jpg` (the first frame: Galen's head over a frame high, from below his chin, calm), `t006633.jpg`–`t006900.jpg` (his brows come down as he looks over the field), `t007533.jpg` (last frame).
- **What happens on screen:** **1 in focus.** A hard cut from the wide to one head (`frameFor` size 2.3, from the chest on the side the sun is on, tilted 6°), pushing in 8% a second with a small arc. The host behind him is a soft blue band: the lens is opened for a host 10 m behind him.
- **When to use in a movie:** The plainest switch, after any big view: cut to the one the scene is about (VP 14:00.833; FR 9:45.300). His face must act within the shot: a change of feeling in 4–8 frames with the head (`FACIAL_ACTING.md`).
- **How to reuse in code:** `crowdShotsFilm.js:317–320`:
  ```js
  const c0 = frameFor(galen, { size: 2.3, height: 'chest', side: 'frontLeft', tilt: 6, fov: 30, x: .08 });
  const base = pushIn(() => ({ pos: c0.pos.clone(), look: c0.look.clone(), fov: c0.fov, roll: c0.roll }), { from: at, rate: .08, arc: 2 });
  cams.standFace = t => CS.fewLens(base(t), headOf(galen), { behind: 10 });   // behind: how far the host is behind him
  ```
- **What the critic checks:** one face; it changes inside the shot, not on the cut; the host soft enough that no copy's face is read; the push never stops.

### S3. The Three Who Lead: the Order, Each Answers (`standThree`, Act A)
- **Time & Frames:** `7.57–10.10 s` (76 fr). Sheets: `shots/03-a3-the-three-who-lead-it-the-order.jpg`, `sheets/02-a-the-switch-a-hard-cut-to-one-face-then.jpg`. Key frames: `t007567.jpg` (three from the knee, the host a soft band), `t008033.jpg`–`t008300.jpg` (Galen's sword from low to straight up: 3 frames of strike, **the order at `t008300.jpg`**), `t008600.jpg` (Balin answers, 9 frames after: sword up, board in), `t008800.jpg` (Tusker, 15 frames after: axe up), `t009000.jpg`–`t010067.jpg` (the order held; the host's weapons go up behind them, each on its own beat, soft).
- **What happens on screen:** **3 in focus**, each doing something different on his own frame: the order (`cineActing.act`: wind 8 frames, strike 3, hold 13), a shout and a raised sword, a raised axe that comes down to his side. The whole of the raised sword is inside the picture. The host answers too (`brandish`), but soft: the lens is opened for ranks 11 m behind.
- **When to use in a movie:** An order to a host: the few who give it sharp, the many who take it a soft band that moves. This is how a crowd "reacts" on screen without anyone in it having to act well.
- **How to reuse in code:** `crowdShotsFilm.js:171–188` (the three; `orderMan` is the army-rush-battle test's order), `:190–191` (the host's answer), `:321–324`:
  ```js
  const c0 = frameFor(galen, { size: .54, height: 'knee', side: 3, fov: 40, weapon: 1, also: [balin, tusker], margin: .1 });
  cams.standThree = t => CS.fewLens(pushIn(truck(hold(c0), { from: at, across: .12 }), { from: at, rate: .03, arc: 1.5 })(t), headOf(galen), { behind: 11 });
  // the host, soft: f.brandish = on * (.6 + .4 * |sin|), each man's `on` delayed by a hash of his place
  ```
- **What the critic checks:** three readable and no more; the three answer on different frames in different ways; the raised weapon whole inside the frame; the host soft and not frozen.
- **Known short:** Tusker's axe comes down across the bottom-right of the frame, large and soft, for the last second.

### S4. Two Hosts Closing: High Over the Open End of the Gap, Turning All the Way (`rushWide`, Act B)
- **Time & Frames:** `10.10–12.83 s` (82 fr: FR's 9:53.167–9:55.867). Sheets: `shots/04-b1-two-hosts-closing-high-far-turning-al.jpg`, `sheets/02-a-the-switch-a-hard-cut-to-one-face-then.jpg`. Key frames: `t010100.jpg` (first frame: the alliance in from the left, Chu from the right, their far ends 37 m apart), `t011467.jpg` (the middle: the gap half closed, the lens 13° round), `t012800.jpg` (last frame: the far ends 6 m apart, about to touch; five men out ahead in the open ground at the near end).
- **What happens on screen:** **Nobody in focus** (a man is 10–25 px). Two hosts of 336 run at 5.8 m/s. The lens is 31 m up over the open end of the gap, 80 m off, and turns 26° across it at an even rate, sinking 4 m; the fort and the road stay as landmarks. The fronts are oblique (each 29° off square), so they close like a zip: the far ends meet as the shot ends, the near ends still have open ground between them for the next shot.
- **When to use in a movie:** The ONE wide of two armies rushing at each other (§20), before they touch. Never after they have met, and never while a volley or a blast lands.
- **How to reuse in code:** `crowdShotsFilm.js:196–205` (the units and routes), `:218` (`rushCrowd`), `:325–329`:
  ```js
  const wide = CS.turningWide({ at, len: 82 / 30, centre: [0, GY, B_Z - 4], az: [-14, 12], r: [84, 76], h: [31, 27], drift: [0, -6], fov: 40, roll: [-2, 2] });
  cams.rushWide = t => CS.deepLens(wide(t), gapMiddle);
  qi.draw(CS.advancing(B_QI, K_QI, t, { y: GY, echelon: -.55 })); chu.draw(CS.advancing(B_CHU, K_CHU, t, { y: GY, echelon: .55 }));
  ```
  `az`: degrees round the centre (0: the lens south of it, 90: east). A unit's route begins and ends 8 s outside the shots (`runKeys`, `:160`): `routeAt` eases a unit in and out of its speed.
- **What the critic checks:** the two bodies read as CLOSING (the gap narrows on screen) and not as two blocks far apart; the lens turning on every frame; no man readable; under 3 s; the next shot is on the ground.
- **Known short:** FR's hosts are thousands and fill the frame's edges; ours are two bands of 336 on a wide green plain. The copies cast no shadow.

### S5. The Cut to the Grass; a Runner Crosses the Lens (`rushGrass`, Act B)
- **Time & Frames:** `12.83–14.77 s` (58 fr). Sheets: `shots/05-b2-the-cut-to-the-grass-five-each-in-his.jpg`, `sheets/03-b-the-switch-a-cut-to-the-grass-a-few-ru.jpg`. Key frames: `t012833.jpg` (**the cut**: at grass height behind two of the alliance's runners, Chu's host a thin band on the horizon), `t013400.jpg`–`t014000.jpg` (the lens travels with them and gains), `t014133.jpg`–`t014400.jpg` (Balin's sword goes low and back for the sprint), `t014033.jpg` (a soldier's board comes in at the right edge), `t014467.jpg`–`t014733.jpg` (**he crosses the lens**, big and smeared: on the last frame he covers the left two thirds of the picture).
- **What happens on screen:** **2 in focus**, from behind (Balin near, a soldier 5 m ahead of him), each in his own room on open ground 15 m ahead of their host; Chu's two runners are small ahead and growing. The lens is 0.75 m up, travelling faster than the runners. The third soldier cuts across to the leaders' line and is 1.1 m in front of the lens on the last frames: the cut to **S6** is behind him.
- **When to use in a movie:** Straight after the wide of a charge (FR 9:55.900): the fight is going to be between single men, so show single men, with the masses only as the background. Use the crossing figure whenever a cut between two framings of the same run would jump.
- **How to reuse in code:** `crowdShotsFilm.js:207–217` (the five runners' lanes on `cineGait.route`, `runStyle` each his own phase; the one who crosses is `ally2`, routed diagonally so he is in front of the lens on the cut), `:330–333`, `:368` (the shutter on the last 9 frames):
  ```js
  const grass = t => { const s = t - TG; return { pos: v(-23.4 + 6.7 * s, GY + .75 + .08 * s, 77.9 - .3 * s), look: v(bx(t) + 6, GY + 1.25, 74.5), fov: 40, roll: (-3 + 2 * s) * D2R }; };
  cams.rushGrass = t => CS.fewLens(grass(t), headOf(balin), { behind: 28, min: .6 });   // the other host 28 m and more beyond: f/1.2
  ally2: lane(ally2, x0, z0, 4.1, -4.1)                                                 // 1.1 m in front of the lens on the cut
  SMEAR.rushGrass = t => (t >= AT.rushOne - 9 * F ? 4 : 0);
  ```
- **What the critic checks:** at most five readable; each runner at his own phase; the masses soft and small; the crossing figure covers most of the frame for 2–4 frames on the cut and is smeared; nothing carried stands across a face.
- **Known short:** the two men are seen from BEHIND, and the enemy's two are too small to read until the last frames: FR has about ten in view, some toward the lens. Stage two of the few facing the lens (the far side's runners nearer) to do better.

### S6. Behind the Wipe: One Man Alone (`rushOne`, Act B)
- **Time & Frames:** `14.77–15.97 s` (36 fr: FR 9:58.000–9:59.167). Sheets: `shots/06-b3-behind-the-wipe-one-man-alone.jpg`, `sheets/03-b-the-switch-a-cut-to-the-grass-a-few-ru.jpg`. Key frames: `t014767.jpg`–`t015000.jpg` (the first frames after the wipe: Balin from ahead, low, his mouth already open; the soldier who crossed is big and soft at the left edge and leaves it in 8 frames), `t015067.jpg`–`t015200.jpg` (his face goes from set to a shout), `t015400.jpg` (alone, his host a soft band behind), `t015800.jpg`–`t015933.jpg` (a bog-warrior comes into the right edge: the two hosts are 1.2 m apart at the leaders).
- **What happens on screen:** **1 in focus** (and for the first 8 frames one big soft figure leaving the left edge). From ahead of him on his right, 1 m up, tilted 8°, on a lens that gives ground slower than he comes (he grows). His sword is low and back, clear of his face. His host is 8.5 m behind and soft.
- **When to use in a movie:** The last picture of a charge before the fights (hand over to the sword-fight kit from here), or any moment a mass on the move needs one face.
- **How to reuse in code:** `crowdShotsFilm.js:334–336`, `:214–217` (the sword carried low and back):
  ```js
  const one = travelCam(B_RUN.balin, { side: 1, dist: 2.2, height: 1.0, ground: GY, lookUp: 1.68, ahead: 4.0, gain: -1.3, aim: 1, lookAhead: .4, fov: 36, tilt: 8, from: at });
  cams.rushOne = t => CS.fewLens(one(t), headOf(balin), { behind: 8.5 });
  const B_RAISE = A.reach(balin, {}, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] });   // low and back
  ```
- **What the critic checks:** one face, unobstructed (a sword carried up before a runner, or raised, stands across his face from a lens on his sword side); the face changes with the head; the host behind soft.
- **Known short:** the act stops before any blow; his fist is large in the foreground on some frames.

### S7. Horse After a Rout: Over the Riders From Behind, Overtaking (`chaseOver`, Act C)
- **Time & Frames:** `15.97–18.50 s` (76 fr; FR's 9:46.933–9:48.933 is 61). Sheets: `shots/07-c1-horse-after-a-rout-over-the-riders-ov.jpg`, `sheets/03-b-the-switch-a-cut-to-the-grass-a-few-ru.jpg`. Key frames: `t015967.jpg` (first frame: 12 m up and 26 m behind 48 riders at the gallop, the rout a dark band far ahead), `t016500.jpg`–`t017300.jpg` (the lens gains 8 m/s on them; they slide down the frame), `t017833.jpg` (two or three riders' heads left at the bottom edge), `t018167.jpg` (the last one, in the corner), `t018300.jpg`–`t018467.jpg` (the rout alone, with what it threw down lying behind it).
- **What happens on screen:** **Nobody in focus.** The riders are seen from behind and above, their swords out; the men who run are 270, each on his own heading and speed (5.6–6.4 m/s), a third of them looking back, a third with nothing left in their hands. The lens overtakes the riders on every frame, sinks from 12 m to 9 m and rolls from +6° to −3°.
- **When to use in a movie:** A chase, a pursuit, a charge seen from behind: any mass on the move that the lens can pass over. The overtaking is the motion; the men who run are the target the picture is going to.
- **How to reuse in code:** `crowdShotsFilm.js:220–227` (the units; the rout's start), `:250–255` (`chaseCrowd`), `:337–339`:
  ```js
  const over = CS.overTheMass(t => ({ x: 0, z: cavZ(t), dir: [0, 1] }), { at, len, back: [26, 6], up: [12, 9], side: [-20, -4], ahead: [34, 40], fov: 46, roll: [6, -3], ground: GY });
  cams.chaseOver = t => CS.deepLens(over(t), v(0, GY + 1, cavZ(t) + 40), 6);
  horse.draw(CS.riding(C_CAV, K_CAV, t, { y: GY, size: 1.42 }));                       // 14.5 m/s: the gallop of horses of 1.42
  chu.draw(CS.fleeing(C_MOB, t, { from: MOB.from, at: MOB.at, speed: [5.6, 6.4], y: GY }));
  ```
  `back`: metres the lens is behind the mass's middle at the start and the end (negative: ahead of it).
- **What the critic checks:** the lens gains on the mass from the first frame; no rider readable and sharp; the men who run are not a formation (no two on one heading); no one of them stands.
- **Known short:** up to 9 riders' heads are over 40 px for half a second, from behind. The riders' copies run `cineArmy`'s gallop, not `cineRide`'s footfalls: keep this lens behind and above them.

### S8. A Whip That Lands on a Face; Three Who Run (`chaseFace`, Act C)
- **Time & Frames:** `18.50–21.10 s` (78 fr). Sheets: `shots/08-c2-a-whip-that-lands-on-a-face-three-who.jpg`, `sheets/04-c-the-switch-a-whip-that-lands-on-a-face.jpg`. Key frames: `t018500.jpg`–`t018533.jpg` (**the cut lands on the middle runner's face**: 2 frames, sharp, fear), `t018567.jpg`–`t018933.jpg` (the whip out, 11 frames, smeared), `t018967.jpg` (settled: three run at a lens on the ground ahead of them), `t019267.jpg`–`t019700.jpg` (the middle one looks back over his shoulder, once, then drives harder), `t020067.jpg`–`t020567.jpg` (the left one looks back, his second and longer look), `t020233.jpg`–`t020733.jpg` (the right one, head down until now, looks round to the riders), `t021067.jpg` (last frame: the riders 15 m behind).
- **What happens on screen:** **3 in focus**, each with his own fear on his own frame (a face of `faceScript`, a head that turns, a body that goes on running under it). The riders come from 39 m behind them to 15 m, soft and growing; two of those nearest are full mounts.
- **When to use in a movie:** Going from those who chase to those who are chased, or from any big view to the people it is about to reach. The whip gives the speed; the face it lands on gives the feeling. The danger stays soft behind them: it is read as a shape that grows.
- **How to reuse in code:** `crowdShotsFilm.js:229–240` (the three: routes, `runStyle`, each one's looks back laid over his run), `:340–343`, `:368`:
  ```js
  const ahead3 = travelCam(C_RUN[0].go, { side: 1, dist: .5, height: .55, ground: GY, lookUp: 1.3, ahead: 5.4, gain: -.8, aim: 1, fov: 40, tilt: -6, from: TF });
  const whip = whipIn(ahead3, { at: TF, frames: 11, hold: 2, from: () => frameFor(run0, { size: 2.5, height: 'chest', side: 'frontLeft', tilt: 9, fov: 30 }) });
  cams.chaseFace = Object.assign(t => CS.fewLens(whip(t), headOf(run0), { behind: 7 }), { whip: whip.whip });
  SMEAR.chaseFace = whipSmear(cams.chaseFace);
  ```
- **What the critic checks:** the first frames are a readable face, not an empty field; the smear on the whip's frames only; three readable, never alike, none calm; the chasers soft and bigger at the end than at the start; no copy readable between the three.
- **Known short:** a dropped sword and board lie upright in the grass between the runners for the first second.

### S9. One Rider (`chaseRider`, Act C)
- **Time & Frames:** `21.10–22.43 s` (40 fr). Sheets: `shots/09-c3-one-rider.jpg`, `sheets/04-c-the-switch-a-whip-that-lands-on-a-face.jpg`. Key frames: `t021100.jpg` (first frame: a rider from ahead on his right, his sword up and out to his side, a second rider soft behind), `t021800.jpg`–`t022400.jpg` (the men he is chasing come into the right edge as he reaches them).
- **What happens on screen:** **1 in focus**: a full mount of the horse-riding kit (the game's horse at 1.42, `ridePath` at 14.5 m/s, the reins in his left fist, a straight sword arm). The copies within 10 m of him are left out, so he is alone; the rest of the line is soft behind.
- **When to use in a movie:** One rider out of a charge or a chase. A rider seen this close is always a full mount (`HORSE_RIDING.md`), never a copy.
- **How to reuse in code:** `crowdShotsFilm.js:241–249` (the two full mounts on the copies' line, from the act's first frame), `:251–252` (the copies round them left out), `:344–346`:
  ```js
  const one = travelCam(t => MOUNTS[0].path.at(t), { side: 1, dist: 3.8, height: 1.4, ground: GY, lookUp: 2.15, ahead: 7, gain: -1.4, aim: 1, lookAhead: .5, fov: 42, tilt: -7, from: at });
  cams.chaseRider = t => CS.fewLens(one(t), headOf(rider0), { behind: 8 });
  m.mount.ride(m.path.at(t), { path: m.path, hands: 'left', extra: A.reach(rider, {}, { side: 'R', toward: [.5, .78, .38], extend: 1, blade: 'arm' }) });
  ```
- **What the critic checks:** one rider, his face clear of his own sword and his horse's head; the horse's gait the kit's (`check-film-horses.mjs`); no copy sharp beside him; a full mount has been there since a cut.
- **Known short:** what the rout threw down stands on edge in the grass behind him; no blow is struck (a cut from the saddle is `HORSE_RIDING` act VIII).

### S10. A Column on the March: High and Off the Road, Drifting Round (`marchCrane`, first part, Act D)
- **Time & Frames:** `22.43–25.23 s` (84 fr of one shot of 204). Sheets: `shots/10-d1-a-column-on-the-march-one-shot-from-t.jpg`, `sheets/04-c-the-switch-a-whip-that-lands-on-a-face.jpg`. Key frames: `t022433.jpg` (first frame: 26 m up and 45 m off the road, the column winding back to the fort's gate), `t023833.jpg` (the middle: the lens has drifted round and down), `t025200.jpg` (the last frame before the lens starts down).
- **What happens on screen:** **Nobody in focus** (a man is about 20 px). 216 men four abreast follow a bent road out of the gate at 1.5 m/s, rank by rank through the bend, each at his own step; three walk 9 m ahead of the first rank. The road and the fort give the layout. The picture moves 0.017–0.023 of its height a frame: the slowest of the big views, and still never still.
- **When to use in a movie:** A host on the march: setting out, coming to relieve a siege, withdrawing in order. A column is read by its road: lay the road first and look along its bend.
- **How to reuse in code:** `crowdShotsFilm.js:257–263` (the road as `pathOf`, the unit of 54 ranks of 4), `:276` (`marchCrowd`), `:347–348`:
  ```js
  const ROAD = CS.pathOf(points);                                             // [[x, z], ...] along the road
  qi.draw(CS.marching(ROAD, D_COL, sHead0 + 1.5 * (t - t0), t, { y: GY, speed: 1.5, t0 }));
  const high = CS.flight([{ t: TD, pos: [60, GY + 26, 94], look: [13, GY + 5, 14], fov: 34 }, { t: TD + 1.4, pos: [55, GY + 24.5, 87], look: [14, GY + 4.5, 20], fov: 34 }, { t: TD + 2.8, pos: [49, GY + 22.5, 80], look: [15, GY + 4, 27], fov: 34 }]);
  ```
  `flight` is already moving at its first key and still moving at its last: no two keys at one place.
- **What the critic checks:** the lens drifting on every frame; the ranks turning through the bend (no rank snapping at a corner); nobody in step with the man beside him; no man readable.
- **Known short:** the slowest picture motion of the set; a long lens (34°) flattens it. The copies cast no shadow.

### S11. The Crane Down Into a Few, No Cut (`marchCrane`, middle, Act D)
- **Time & Frames:** `25.23–26.83 s` (48 fr). Sheets: `shots/10-d1-a-column-on-the-march-one-shot-from-t.jpg`, `sheets/05-d-the-switch-a-crane-down-into-a-few-one.jpg`. Key frames: `t025233.jpg` (the lens starts down), `t025800.jpg` (the three at the column's head become figures; the ranks behind begin to soften), `t026200.jpg`–`t026433.jpg` (in over them; the ranks soft), `t026800.jpg` (it lands: three faces, the ranks a soft band).
- **What happens on screen:** **0, then 3 in focus.** One shot: the lens comes 21 m down and about 40 m across on a smooth step, its look arriving a quarter of the way ahead of its place (the operator finds the men, then comes down to them). The f-number opens with it, from f/9 to f/0.4, so the first rank behind the three is soft before it is big enough to read.
- **When to use in a movie:** When a cut would break a moment: the big view and the few in ONE shot. It needs the few to stand clear of the mass (9 m here): a lens coming down onto men inside a rank has readable copies all round them.
- **How to reuse in code:** `cineCrowdShots.js:190` (`craneInto`), `crowdShotsFilm.js:349–352`:
  ```js
  const crane = CS.craneInto(high, close, { from: MARCH.down, to: MARCH.with });        // `high` and `close` both move
  cams.marchCrane = t => { const c = crane(t), few = CS.fewLens(c, headOf(tusker), { behind: VAN_GAP - .5, min: .12 }),
    k = smooth(MARCH.down, MARCH.down + .5 * (MARCH.with - MARCH.down), t);             // the lens opens over the first half of the way down
    return { ...c, lens: { fstop: +Math.exp(lerp(Math.log(9), Math.log(few.lens.fstop), k)).toFixed(2), focus: few.lens.focus } }; };
  ```
- **What the critic checks:** no frame of the three stretches still; no copy readable on the way down (the lens open before the ranks are big); the few are acting by the frame the lens lands.
- **Known short:** on the way down (`t026133.jpg`–`t026400.jpg`) the first two ranks of the column are soft but their faces can still be made out, at the same size as the three's; by the lens's own numbers one copy counts as readable for a frame or two near `t026267.jpg`. Stand the few further clear of the mass than 9 m, or open the lens earlier. The move is long for a battle (1.6 s): it suits a march.

### S12. The Three at the Head of the Column (`marchCrane`, last part, Act D)
- **Time & Frames:** `26.83–29.23 s` (72 fr; the film's fade-out over the last 0.6 s). Sheets: `shots/10-d1-a-column-on-the-march-one-shot-from-t.jpg`, `sheets/05-d-the-switch-a-crane-down-into-a-few-one.jpg`. Key frames: `t026833.jpg` (three walking at a lens that backs away before them), `t027133.jpg`–`t027400.jpg` (**Tusker calls**: his head round to his men, his free fist up, his mouth open), `t027267.jpg`–`t027433.jpg` (the man on his right looks to him and lifts his board), `t027800.jpg`–`t028400.jpg` (the man on his left looks back down the column), `t028200.jpg` (Tusker's grin).
- **What happens on screen:** **3 in focus**, each doing his own thing on his own frame while he walks. The lens is 1.5 m up and 4.7 m ahead, closing a tenth of their size a second. The ranks 9 m behind them are soft.
- **When to use in a movie:** The men who lead a march: a line of talk, an order passed back, a look at what is ahead. The column behind them is the place, not the subject.
- **How to reuse in code:** `crowdShotsFilm.js:264–275` (the three on `cineGait.route` at 1.5 m/s; what each does, laid over his walk), `:349` (`close`), `:351`:
  ```js
  const close = t => { const z = vanZ(t), s = t - MARCH.with; return { pos: v(16.9 - .12 * s, GY + 1.45 + .03 * s, z + 4.7 - .45 * s), look: v(16, GY + 1.62, z), fov: 40, roll: -2 * D2R }; };
  CS.fewLens(c, headOf(tusker), { behind: VAN_GAP - .5, min: .12 });   // the first rank 8.5 m behind them: f/0.4
  ```
- **What the critic checks:** three readable, no more; each acts and no two alike; no face behind a board or a blade; the lens moving (at 0.25 m/s the picture moved under 0.005 of its height a frame: it closes at 0.45 m/s).
- **Known short:** the two soldiers carry their swords upright before them (a run's sword-and-board carry laid over a walk); the last 0.6 s is the film's fade.

---

## Contact Sheet Index

**One sheet a shot** (`shots/`, 9 frames spread over the shot, first and last included; `SHOTS.md` lists the frames on each):

| Sheet File | Time Covered (s) | Scenes Shown on Sheet | The shot, as the film names it |
| --- | --- | --- | --- |
| `shots/01-a1-a-host-standing-a-pass-along-the-rank.jpg` | `0.00-6.23` | **S1** | A1 A host standing: a pass along the rank, then up and back in an arc |
| `shots/02-a2-the-cut-lands-on-one-face.jpg` | `6.23-7.57` | **S2** | A2 The cut lands on one face |
| `shots/03-a3-the-three-who-lead-it-the-order.jpg` | `7.57-10.10` | **S3** | A3 The three who lead it: the order |
| `shots/04-b1-two-hosts-closing-high-far-turning-al.jpg` | `10.10-12.83` | **S4** | B1 Two hosts closing: high, far, turning all the way |
| `shots/05-b2-the-cut-to-the-grass-five-each-in-his.jpg` | `12.83-14.77` | **S5** | B2 The cut to the grass: five, each in his own room |
| `shots/06-b3-behind-the-wipe-one-man-alone.jpg` | `14.77-15.97` | **S6** | B3 Behind the wipe: one man alone |
| `shots/07-c1-horse-after-a-rout-over-the-riders-ov.jpg` | `15.97-18.50` | **S7** | C1 Horse after a rout: over the riders, overtaking |
| `shots/08-c2-a-whip-that-lands-on-a-face-three-who.jpg` | `18.50-21.10` | **S8** | C2 A whip that lands on a face; three who run |
| `shots/09-c3-one-rider.jpg` | `21.10-22.43` | **S9** | C3 One rider |
| `shots/10-d1-a-column-on-the-march-one-shot-from-t.jpg` | `22.43-29.23` | **S10**, **S11**, **S12** | D1 A column on the march: one shot from the big view down into three |

**One sheet a caption** (`sheets/`, 12 frames across each stretch; as `film/scripts/theater-samples.mjs` generated it: the Theater makes a chapter of a caption only when it starts a new stretch, so three of the eight captions have none):

| Time | Chapter | Sheet (12 frames across it) | Scenes Shown on Sheet |
| --- | --- | --- | --- |
| 0.03-6.26 | A · A host standing · THE BIG VIEW: along the nearest rank (smeared), out and up, an arc that never stops · VP 13:55.0-14:00.8 | `sheets/01-a-a-host-standing-the-big-view-along-the.jpg` | **S1** |
| 6.26-12.86 | A · THE SWITCH: a hard cut to ONE face · then three in focus, the host a soft band · VP 14:00.833 | `sheets/02-a-the-switch-a-hard-cut-to-one-face-then.jpg` | **S2**, **S3**, **S4** |
| 12.86-18.53 | B · THE SWITCH: a cut to the grass, a few runners in open ground; one crosses the lens, then ONE man · FR 9:55.9-9:59.2 | `sheets/03-b-the-switch-a-cut-to-the-grass-a-few-ru.jpg` | **S5**, **S6**, **S7** |
| 18.53-25.26 | C · THE SWITCH: a whip that lands on a face · three in focus, the riders soft behind · then one rider | `sheets/04-c-the-switch-a-whip-that-lands-on-a-face.jpg` | **S8**, **S9**, **S10** |
| 25.26-29.23 | D · THE SWITCH: a crane down into a few, one shot, no cut · three in focus, the ranks behind soft | `sheets/05-d-the-switch-a-crane-down-into-a-few-one.jpg` | **S11**, **S12** |

## Body contacts, 2026-12-16 (the scout's INTO / SUNK / WORN: `film/scripts/grip-sweep.mjs`)

Before: INTO 3 in view (the vanguard of three marching in a column: a shield and a sword arm in the next man's body). After: 0. The three walk wider (`crowdShotsFilm.js` `VAN`: the allies `-1.6 -> -2.1` and `1.65 -> 1.9` m from the tusker's line); every lens is framed on them, not on their marks. The far-or-brief notes left (balin's blade 9 cm into an ally's fist, a forearm 11 cm in an upper arm at 14.8 and 15.9 s) are hands and arms of men walking.
