# BUILD_TRIALS benchmark: the hardened plan blocks of the 12-shot reel

The plan blocks of `BENCH_STORY.md`'s reel (R01-R12: 13 plan shots of `film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md`),
written in the terms of `HARNESS_API.md` (the contract of one shot module) and hardened once (2026-12-02):

- **Every place, lens, stop and frame below was measured in node, with no browser**, on the battle as the harness plays it
  (with its passes and scripted pairs) and on box figures. The probes and their outputs are in
  `outputs/build-trials/P0-harden/` (`probe-*.mjs`, `probe-*.txt`). Nothing here was seen on a rendered frame.
- **Each block stands alone.** A shot module is written from `HARNESS_API.md` and ONE block. The block says what, with
  which calls and which numbers; the module's code is yours.
- **Where a block and the code disagree on a signature, the code wins.** Say so in your report (`ctx.log`).
- **Import only `ctx`, the kits it carries, and the files a block names** (the closed sword-fight test's
  `swordFightMoves.js`). Never import `hammerAnvil*.js`, `armyRushBattle*.js` or another arm's files: they are other
  builds of this plan.
- **Changed from the plan's blocks, and why:** the section "What hardening changed".
- **Version 2 (2026-12-02):** the blocks below were changed where ten v1 arms broke the same rules on the same shots
  (`outputs/build-trials/v2/V2.md`). Every v2 number was measured on the REAL cast figures in node
  (`tools/probe-cast.mjs`, `outputs/build-trials/v2/probes/`), not on boxes. The changes are marked **(v2)** and listed in
  the last section, "What v2 changed". Version 1 is kept as `BENCH_ANNOTATED.v1.md`. The "Done when" lines are unchanged.

Every block repeats the few conventions it uses. They are the same everywhere:

| Sign | Meaning (measured: `probe-signs.txt`) |
| --- | --- |
| bearing | degrees clockwise from north (-z): 0 north, 90 east (+x), 180 south (+z), 270 west. A figure's yaw: `ctx.yawOf(bearing)` |
| `headPitch` + | the face turns UP |
| `headYaw` + | the face turns to the figure's LEFT (a man facing east, `headYaw` +0.6, looks north-east) |
| `twist` + | the chest turns to his LEFT |
| `lean` + | forward (the chest pitches down) |
| `tilt` + | the body leans to his LEFT; `tilt` - to his RIGHT |
| `A.reach` / `S.aimBoard` directions | `[right, up, forward]` in the figure's own frame |
| a horse's `neck.rotation.x` | + lowers the head, - raises it (a toss is a few frames of -0.12 to -0.15) |
| picture `x`, `y` | -1..1 across the frame, y up; the visible picture (letterbox) is `|y| <= 0.894` |
| head px | the width of a 0.5 m head at 1080 lines; "readable" is 40 px or more and blurred by under 12 % of it |

---

## R01 · S01 `plan` · plan 0.00-2.70 s · 81 frames · a big view

**Module:** `id: 'R01'`, `figs: []`, `big: true`. No `hide`, no `faces`.

**Model:** CROWD_SHOTS S4's lens over a host (`crowdShotsFilm.js:325-329`), S1's rules: nobody readable, the lens moves on
every frame, then a cut to a few.

**Lens (`cam`), exactly HARNESS_API.md section 6's example:**
`ctx.CS.turningWide({ at: 0, len: 2.7, centre: [-8, ctx.GY, 20], az: [-52, -30], r: [124, 116], h: [58, 52], drift: [3, -4], fov: 46, roll: [-1.5, 1.5] })`,
read at `t`, wrapped in `ctx.CS.deepLens(c, ctx.v(-8, ctx.GY + 1, 20), 9)`.
Measured: f0 lens (-105.7, 61.0, 96.3), f80 (-66.5, 55.1, 120.3), both looking at about (-6, 3, 18); the picture moves at
0.085 picture heights a frame or more on every frame; the largest head in it is 9.3 px.

**What the picture holds (f40, measured):** Qi's three foot blocks left of the middle (x -0.49 to -0.24), the two Qi archer
blocks beside them; the raiders' three blocks right of the middle and further (x -0.09 to +0.20, higher in the frame);
the raider horse on the right (x +0.49); the hammer (two Qi horse troops) low in the middle (x 0.0 to 0.1, y -0.56 to
-0.85). Haldor before his centre (x -0.28), a speck. Everyone stands in his rank; the copies are the harness's.

**Done when:**
- R01-1 The picture moves on every frame, with no ease at either end.
- R01-2 The two hosts read as blocks across the snow: blue on the left and near, brown on the right and far, the horse
  troops of each side on the near right of its foot.
- R01-3 Nobody can be read: no face, no head larger than a fingernail on the full-size frame (12 px or less).
- R01-4 Frame 0 is a picture, not black.

---

## R02 · S03 `order` · plan 3.70-5.70 s · 60 frames · Haldor's order; his four guards answer

**Module:** `id: 'R02'`, `figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4']`, `focus: { behind: 9 }`.
`hide`: none needed beyond the harness's keepOut (it leaves out about 9 copies of `qiInf2`'s front ranks:
`qiInf2:5-9, 19-20, 32-33`).

**Signs:** bearings clockwise from north; yaw = `ctx.yawOf(bearing)`; `A.reach` directions `[right, up, forward]`;
`headYaw` + = to his left; `neck.rotation.x` - raises a horse's head. y in world metres is `ctx.GY + h`.

**Model:** CROWD_SHOTS S3 (7.57-10.10 s: a sword from low to straight up in 3 frames of strike, held 13, each man answering
on his own frame) and BODY_ACTING S3 (9.07-11.80 s: the straight-arm levelled order, four answers at 7, 11, 16 and 22
frames; `bodyActingMoves.js:148-217`).

**Lens (settled by probe; the plan's 7.4 m put the raised sword's tip outside the picture, y 1.04):**
- `pos` from (-20.13, GY + 0.55, 5.16) on f0 to (-20.15, GY + 0.55, 4.86) on f59, straight, at an even rate (a 0.12 m/s
  truck to screen right and a 0.2 m push: the band's middle M (-27.5, 0), bearing 125, 9.0 m closing to 8.8);
- `look` from (-27.50, GY + 2.5, 0.00) on f0 to (-27.36, GY + 2.5, -0.19) on f59, straight;
- `fov` 40, `roll` 0. The harness's fewLens gives the stop: about f/0.22, focused at 8.8-9.1 m.
- Measured in the picture: QF1 x -0.44, QF2 -0.22, HALDOR 0.00 (y +0.33), QF3 +0.24, QF4 +0.44; heads 78-86 px; the raised
  sword's tip at y +0.80 on f19-f31 (inside the letterbox's 0.894 with 5 % to spare); the hooves at y -0.76 to -0.80. The
  soft band 9 m behind: 15 % blur, soft. Least gap between two heads: 2.2 head widths.

**Who, where, what (marks measured; everyone faces bearing 90, east, at the raiders):**

| Who | Mark (x, z) | Base and idle | What he does, by frame | Faces |
| --- | --- | --- | --- | --- |
| `HALDOR` | on his white horse at (-27.5, 0): `ctx.rideHaldor(s, arm(f))` every frame | mounted, reins left | his right arm, `arm(f)`, keys blended with `A.blendPose(a, b, k, fig, true)`: f0-f7 LOW; f7-f15 to WIND; f15-f18 to UP (ease out, fast then slow); f18-f31 UP held, the point circling 3 cm (`armR` + [0.02 sin(14u), 0.02 cos(14u)], u = s since f19); f31-f39 to ROUND; f39-f44 ROUND; f44-f47 to LEVEL (ease out); f47-f59 LEVEL. **f20 = 4.367 s: the order (straight up). f45-f47 = 5.20 s: levelled.** **(v2) The horse stands from f44 to the end: `ctx.rideHaldor(Math.min(s, ctx.shot.planAt + 44 / 30), arm(f))`** (v1's two steps carried its head over QF3) | f0 `resolve` (snap); f12 `fury`; f18 `shout`, blink false to f31; f35 `fury`; f44 `shout`, look [12, GY + 1.6, 0] |
| `QF1` | (-28.77, 2.16) | `heroStand` + `hips [0, 0, -0.02]`; idle kinds `glance`, `shiftFoot` | f30: board and sword up together (beat: wind `ready`, hit UP(0.16) with the left arm of `shieldHigh`; hold 30) | f0 `notice` (snap), look `HALDOR`; f26 `fury`; f31 `shout`; f45 `resolve`, look [12, GY + 1.6, 0] |
| `QF2` | **(v2) (-27.25, 1.72)** | `shieldBrace` (low); idle `hitch`, `shiftFoot` | eyes on the raiders; f24 his head to Haldor (the face script); f35 he rises, sword up (beat: wind `shieldBrace`, hit UP from `heroStand` (0.16), anticipation 7, hold 9, then `A.carryArm(fig, P.ready, 'guard')`) | f0 `resolve` (snap), look [12, GY + 1.6, 0]; f24 look `HALDOR`; f35 `shout`; f50 `fury`, look [12, GY + 1.6, 0] |
| `QF3` | **(v2) (-25.72, 0.64)** | `shoulderArms`; idle `reseat`, `glance` | the first to answer: f26 sword straight up (beat: wind `shoulderArms`, hit UP(0.28), hold 12, then `challenge` + `headYaw -0.1`) | f0 `notice` (snap), look `HALDOR`; f22 look [12, GY + 1.6, 0]; f24 `shout`; f39 `fury` |
| `QF4` | **(v2) (-25.33, -3.02)** | `crouchReady` (low); idle `lookDown`, `adjust` | the youngest: f41 rises, sword up (beat: wind `crouchReady`, hit UP from `heroStand` (0.2), anticipation 7, hold 8, settle 6, then `heroStand`) | f0 `doubt` (snap); f27 `notice`, look `HALDOR`; f41 `resolve`, look [12, GY + 1.6, 0]; f48 `shout` |

- **Haldor's arm poses** (`P = ctx.A.posesFor(ctx.cast.HALDOR)`, `fig = ctx.cast.HALDOR`):
  LOW = `A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] })`;
  WIND = `A.cockArm(fig, { lean: .03, twist: -.12 }, [.25, .85, .35], { from: [.5, -.72, -.5], extend: .72 })`;
  UP = `A.reach(fig, { lean: -.05, twist: .06 }, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' })`;
  ROUND = `A.reach(fig, { lean: 0, twist: .1 }, { side: 'R', toward: [.8, .3, .35], extend: .96, blade: 'arm' })`;
  LEVEL **(v2)** = `A.pointArm(fig, { lean: .06, twist: -.1 }, [-.75, -.27, .6])` (v1 `{ lean: .12, twist: .08 }, [.04, .03, 1]`:
  level in the world, but from this low lens at his right front it rose 28 degrees in the picture and his fist and forearm
  sat on his face on every frame f48-f59, measured on the cast, `probes/r02level.mjs`; the judges' "forearm across his face,
  tilted up" in every arm. This one points at the raiders' line 14 degrees below level in the picture, bearing 39, and
  leaves his face clear on every frame). Each is spread over its base (`{ ...base, ...reach }`).
- **The guards' beats** (`A.act(fig, { base: A.idle(31 + 7k, { base, kinds, energy: .7, carry: 'R' }), beats })`, k = 1-4):
  each beat `{ at: planAt + f/30, wind, hit, anticipation: 5, top: 1, strike: 3, hold: 10, settle: 12, show: false }`
  with the overrides above. UP(out) = `{ ...P.commandRaise, ...A.reach(fig, P.commandRaise, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) }`;
  "UP from heroStand" is the same reach on `P.heroStand`. Stand each with `ctx.stand(name, { x, z, yaw: ctx.yawOf(90) }, act(s), s)`.
- **The horse lives:** after `ctx.rideHaldor` on f22-f30, add `-0.15 * sin(PI * (f - 22) / 8)` to
  `ctx.horse.HALDOR.neck.rotation.x` (a toss of the head; the ride sets the neck each frame, so this does not build up).
- The block of foot 9 m behind is the harness's soft band.
- **(v2) Measured on the cast** (`probes/marks-held.mjs`), f0-f59: QF1 x -0.45, QF2 -0.22, HALDOR 0.00 (y +0.33), QF3
  +0.12, QF4 +0.76 (y -0.36); heads 78-112 px; no guard's head behind the horse's head or another head, no board in the
  horse (v1's marks: QF3's head behind the horse's head on 21 of 60 frames, QF2's board in the horse on 18). Left: the horse's
  raised head touches the bottom of Haldor's head box from this low lens on f12 and f47-f59 (his chin; his face reads).

**Done when:**
- R02-1 The whole raised sword, tip included, is inside the picture on f19-f31, and Haldor's forearm never crosses his face.
- R02-2 The sword goes from low to straight up in 3 frames (f15-f18), is held alive, then comes down and levels dead
  straight at the raiders (f45-f47) and holds.
- R02-3 The four guards answer on four different frames (f26, f30, f35, f41) and end in four different poses; no two
  are in one pose at any frame.
- R02-4 Five heads sharp, at three heights (the rider, two standing, two low), apart in the picture; the horse whole.
- R02-5 The block behind is soft; nobody in it can be read.
- R02-6 Five acting faces (eyes with whites, brows, a mouth), each changing on its own frame; every face lit (none black).

---

## R03 · S07 `firstVolley` · plan 10.00-11.40 s · 42 frames · the captain's arm comes down; four archers loose

**Module:** `id: 'R03'`, `figs: ['CAP', 'AR1', 'AR2', 'AR3', 'AR4']`, `focus: { behind: 9, keepBehind: 5.5 }`,
`arrows: { bows: true }`, `look: { expose: true }`.
`hide`: `['qiArch2:4', 'qiArch2:5', 'qiArch2:6', 'qiArch2:7', 'qiArch2:12', 'qiArch2:13', 'qiArch2:14', 'qiArch2:15']`
(the four archers' copies and their nearest neighbours; measured: these four files are what keepOut finds readable).

**Signs:** bearings clockwise from north; yaw = `ctx.yawOf(bearing)`; `A.reach` directions `[right, up, forward]`;
`lean` + forward, `tilt` + to his left. y in world metres is `ctx.GY + h`.

**Model:** ARCHERY S3 `order` (13.53-14.93 s; `archeryMoves.js:92-96, 118-124, 230-236, 268-269`): the arm snaps down at
14.000 s, the arrows streak out 0.2-0.5 s later in a ripple, nobody together.

**Lens (settled by probe; the plan's bearing 142 put AR4's bow out of the picture and his face 76 degrees from the lens):**
- `pos` from (-45.32, GY + 1.45, 29.56) on f0 to (-45.43, GY + 1.45, 29.48) on f41, straight (band M (-49.5, 26.3), bearing
  128, 5.3 m closing to 5.16: a push);
- `look` (-49.38, GY + 1.6, 26.14), fixed; `fov` 44 **(v2: 50**: at 44 the captain's raised sword left the picture's top left
  on f0-f11, cut-by-edge in three arms; D2's and D3's builders both widened it); `roll` -0.02 rad.
- **(v2) Measured on the cast** (`probes/r03.mjs`): with the bow in the right hand every drawing hand is behind its archer's
  head from this lens (24 of 24 samples: the draw reads by the string running back to the head, never by a hand across a
  face); a left-hand bow puts the hand in front of the face on 21 of 24. The faces stand 15-51 degrees from the lens. The
  v1 marks put AR1's bow into AR2 (3 samples); the v2 marks, the rank spread 12 % about its middle, put no bow in a
  neighbour. The v1 judges' "strings slack, hands at the hips" is this lens: on v2check's f12 (`probes/r03screen.mjs` against
  the frame) each string runs from its upper tip to the drawing hand at the far cheek, hidden by the head, and its lower run
  goes down past the hip to the lower tip. A lens in front of the rank would show the draw; it is left for v3 (its light
  is behind the rank from there).
- Measured: CAP x -0.74, AR1 -0.40, AR2 -0.09, AR3 +0.20, AR4 +0.46; heads 122-139 px; with the bows and the captain's
  levelled sword the five span x -0.77 to +0.66 (inside). Stop about f/0.30; the rank 9 m behind blurred 18 % (soft).
  Faces from the lens: CAP 2, AR1 26, AR2 37, AR3 48, AR4 57 degrees (all read).

**Who, where, what (marks measured):**

| Who | Mark (x, z) | Body | What, by frame | Faces |
| --- | --- | --- | --- | --- |
| `CAP` | (-50.81, 28.38), facing bearing 104 | `heroStand` | f0-f10 his sword arm straight up (UP, held from the shot before, alive). The order: one `A.act` beat at f14 (`at` = 10.4667 s): wind UP, hit FWD, anticipation 2, top 0, strike 3, hold 10, settle 18, then REST: the arm comes down and out at the raiders on f11-f14. **f12 = 10.40 s: the order.** From f32 he watches the volley go | f0 `fury` (snap); f9 `shout`, blink false to f16; f26 `notice`, look [-15, GY + 32, 26] |
| `AR1` | **(v2) (-50.42, 27.50)**, kneels | hips facing bearing 359 (side-on, the bow hand east) | at the full draw from f0, holding; **looses on f22** | f0 `fury` (snap), look [-15, GY + 32, 26], blink false to f30; f30 `notice` |
| `AR2` | **(v2) (-49.76, 26.39)**, stands | hips facing bearing 0 | raises and draws on f0-f8, holds; **looses on f20** | f0 `notice` (snap), look [-15, GY + 32, 26]; f6 `fury`, blink false to f28; f28 `notice` |
| `AR3` | **(v2) (-48.83, 25.55)**, kneels | hips facing bearing 0 | at the full draw from f0; **looses on f21** | f0 `fury` (snap), look [-15, GY + 32, 26], blink false to f29; f29 `notice`; f36 `resolve` |
| `AR4` | **(v2) (-47.90, 23.94)**, stands | hips facing bearing 1 | at the full draw from f0; **looses on f26** | f0 `fury` (snap), look [-15, GY + 32, 26], blink false to f34; f27 `shout`; f34 `notice` |

- **The bow is in the RIGHT hand** (`hand: 'R'`). The lens stands south of archers who shoot east: a left-hand bow puts the
  string hand at the jaw on the lens's side and hides every face (the Fable build's finding). With the bow in the right
  hand they show the lens their backs and the right side of their faces, open.
- **setup:** for each archer `ARk`: `archer = ctx.AR.createArcher(ctx.cast.ARk, { hand: 'R', root: ctx.cast.ARk.parent, cheek: .05, pose: ctx.poser('ARk') })`
  (`root` must be the scene, which is every figure's parent: without it the arrows are never drawn). The releases:
  `R1 = ctx.AR.rankOrder(4, { order: 10.40, react: [.2, .5], since: 8.40, seed: 11 })`; sort R1 by `release` and give the
  four slots, earliest first, to AR2, AR3, AR1, AR4 (their releases are then 10.650, 10.683, 10.717, 10.850 s: frames
  20, 21, 22, 26). Each archer: `seq = archer.shots([{ release: slot.release, speed: 50, arc: 'low', target: SKY_k, beats: { ...slot.beats }, bodyAt: body_k, then: 'lower' }])`;
  then `ctx.AR.solveShots([seq1, seq2, seq3, seq4])` once.
- **SKY_k** (the leg "out of the bow": the arrow one length out on its release frame, a streak 3 frames, out of the picture
  by the 4th): 45 m from the archer along his bearing to the raiders' south block (12.15, 25.92), at (40 + 1.1 k) degrees up
  for k = 0..3 (AR1..AR4), from GY + 1.5: about AR1 (-15.8, GY + 30.4, 26.5), AR2 (-15.8, GY + 31.1, 26.1), AR3 (-15.5, GY
  + 31.7, 25.8), AR4 (-15.6, GY + 32.4, 25.3).
- **body_k(s)**: `ctx.A.resolve(fig, { x, z, yaw, y: GY }, stance)` once per archer, with stance standing
  `{ footL: [-.2, -.03, 0], footR: [.2, .03, 0], hips: [0, 0, .04] }` or kneeling
  `{ footL: [-.17, -.2, 0], footR: [.19, .12, 0], hips: [0, -.03, .44] }`; each frame return `{ ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: GY, lean, tilt, spine }`
  with lean = (kneeling .05) + [.05, -.07, .1, -.03][k] + .012 sin(1.7 s + k), tilt = [.03, -.05, -.02, .06][k] + .01 sin(1.3 s + 2k),
  spine = -.012 sin(2.3 s + 3.3k): no two archers in one pose.
- **pose:** `seq.at(s, body_k(s))` for each; hide each shot's arrow mesh and streak from 0.5 s after its release (the sky's
  arrows are the engine's). In setup, `ctx.skipArrows(a => ['qiArch2:6', 'qiArch2:14', 'qiArch2:7', 'qiArch2:15'].includes(a.by) && a.t0 < 12.4)`:
  the four's own arrows are the kit's, not the engine's.
- **The captain's poses** (`P = ctx.A.posesFor(ctx.cast.CAP)`, `fig = ctx.cast.CAP`): UP = `{ ...P.commandRaise, ...A.reach(fig, P.commandRaise, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) }`;
  FWD = `{ ...A.pointArm(fig, P.heroStand, [-.2, -.14, .97]), lean: .12, twist: .22, headYaw: -.1 }` (his sword out at the
  raiders, across the picture); REST = `{ ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .97, blade: [.4, -.35, .85] }) }`.
  `A.act(fig, { base: s => (s < 10.37 ? UP : idle(s)), beats: [the beat above] })`, idle = `A.idle(13, { base: P.heroStand, kinds: ['glance'], energy: .5, alive: 1.2, arms: .3, carry: 'R' })`;
  stand him with `ctx.stand('CAP', { x, z, yaw: ctx.yawOf(104) }, q, s)`.
- **Events in the shot** (measured): the four releases f20, f21, f22, f26; the rank's copies loose 10.64-11.72 s (the
  harness draws them, nothing before the order).

**Done when:**
- R03-1 Nothing leaves a bow before f12; the captain's arm comes down at f11-f14.
- R03-2 Four releases on four different frames, each in one frame: the string hand back past the ear, the bow tipped
  forward, the arrow a length out and a streak.
- R03-3 Every bow upright in its fist, the string through the drawing fingers, the arrow on the string until its release;
  the bow arm straight at the full draw.
- R03-4 The arrows leave 38 degrees or more above level, fast (a streak, not a drifting stick).
- R03-5 Five sharp, five acting faces, none cut by the frame's edge at his release; no string hand across a face.
- R03-6 The rank behind is a soft band, its men at their own moments, never one pose.

---

## R04 · S10 `volleyLands` · plan 13.50-15.10 s · 48 frames · the volley comes down on five raiders under their boards

**Module:** `id: 'R04'`, `figs: ['RF9', 'RF8', 'RF7', 'RF6', 'RF5']`, `focus: { behind: 8, keepBehind: 7.5 }`,
`arrows: { land: 'first' }`, `look: { expose: true }`.
`hide`: `['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4']` (the five's copies, the south end of the south block's
front rank; `rdInf3:0` dies here, so to the end of the reel). The harness's keepOut adds about 27 copies of the ranks
behind (measured).

**Signs:** bearings clockwise from north; yaw = `ctx.yawOf(bearing)`; `S.aimBoard` normal `[right, up, forward]`;
`headYaw` + = to his LEFT; `lean` + forward. The five face bearing 270 (west, toward the Qi); their LEFT is south.

**Model:** ARCHERY S4 `rain` (15.63-17.43 s; `archeryMoves.js:98-116, 231-235, 271`): low and oblique to men under boards;
shafts slam into the boards in 0.4 s, others into the ground; the men crouch deeper.

**Lens:** `pos` from (8.72, GY + 1.00, 34.56) on f0 to (9.04, GY + 1.24, 34.22) on f47, straight (band M (12.2, 30.7),
bearing 222, 5.2 m closing to 4.72, rising 1.0 to 1.25 m); `look` (12.20, GY + 1.3, 30.70), fixed; `fov` 42; `roll` 0.
Wrap it in `ctx.CAM.impactCam(base, impacts)`, one impact per scripted shaft below (`{ t: its s, weight: 1, at: its tip
as [x, y, z], dir: [way x, -1, way z], res: 'block' }`, the one into RF5 weight 2, `res: 'hit'`).
**From f40 return the lens yourself:** `ctx.fewLens(base, ['RF6', 'RF7', 'RF8', 'RF9'], { behind: 8 })(t)`. With the fallen
man's head and hips among the few the stop goes from f/0.3 to f/0.5 and about 36 copies of the block behind become
readable (the Fable build's count at 14.72 s); without him he is still blurred only 2 % (measured).
Measured: RF9 x -0.69, RF8 -0.36, RF7 0.00, RF6 +0.34, RF5 +0.72 (y +0.10, heads 131-152 px); stop about f/0.27-0.30.
**(v2) On the cast** (`probes/lens.mjs R04`) that lens cut RF9's head and blade at the left edge on f0-f4 and RF5 lying at
the bottom from f38 (cut-by-edge 10). The lens is now: the plan's keys, **pulled back 1.0 m along its bearing by
`smooth(f24, f40)`** (D3's), **`fov` 51.5**, the **look 0.4 m to the lens's left** (12.20, GY + 1.3, 30.70) -> (11.97, GY + 1.3,
30.37), and from f26 to f40 (`smooth`) **the lens 0.3 m higher and the look 0.5 m lower**: no head, no standing man's
blade and no fallen man cut by the edge on any frame; heads 99 px or more. Return the few's own lens from **f27**, not
f40, on the four standing (v1's arms all found it: RF5's falling head drags the stop open and 12-42 copies become readable).

**Who, where (all face bearing 270):** RF9 (10.41, 28.95) · RF8 (11.20, 29.94) · RF7 (12.20, 30.70) · RF6 (13.23, 31.42) ·
RF5 (13.99, 32.45). Faces from the lens: RF5 22, RF6 35, RF7 48, RF8 62, RF9 73 degrees; the sun is 102 degrees from a
face looking west, so the faces are in their boards' shade: `expose: true`, and the face script turns them up and toward
the lens as written.

**The boards over the heads.** For each man, `P = ctx.A.posesFor(fig)`: idle base and the raised board are
- RF9: base `blendPose(P.restStand, P.shieldBrace, .5)`, high `blendPose(P.ready, P.shieldHigh, .85)`;
- RF8: base `blendPose(P.crouchReady, P.shieldBrace, .55)`, high `blendPose(P.heroStand, P.shieldHigh, .8)`;
- RF7: base `blendPose(P.ready, P.shieldBrace, .6)`, high `blendPose(P.crouchReady, P.shieldHigh, .75)`;
- RF6: base `blendPose(P.heroStand, P.shieldBrace, .45)`, high `P.shieldHigh`;
- RF5: base `P.shieldBrace`, high `blendPose(P.shieldHigh, P.shieldCrush, .5)`.
The aimed board: `S.aimBoard(fig, A.addPose(high, { headPitch: .12, twist: .2, headYaw: .15 }), { side: 'L', normal: [0, .85, .52], up: [0, 1, 0] })`
(the board's face up 58 degrees and toward the arrows' source in the west). Idles: `A.lineup(5, 3, { bases, kinds: [['shiftFoot', 'glance'], ['hitch', 'chinUp'], ['adjust', 'lookDown'], ['glance', 'heft'], ['chinUp', 'shiftFoot']], arms: [[.4, .8], [.5, .4], [.6, .7], [.3, .6], [.5, .5]], carry: each { L: 'board', R: 'rest' } })`.
Each board goes up over 8 frames (`A.blendPose(idle, aimed, smooth(fUp, fUp + 8))`) from fUp: **RF7 f0, RF9 f2, RF6 f4, RF8
f6, RF5 f8**: all up by f16. A board that takes a shaft jolts its man for 0.6 s from that frame:
`A.addPose(q, { lean: -.09 e, headPitch: -.1 e, hips: [0, -.03 e, 0], elbowL: .12 e })`, e = exp(-7 u), u = s since the hit.

**The shafts (the leg "onto the boards": 45 m/s, 45 degrees down, from the west; `way` = [0.9994, 0.035]).** In setup, for
each, pose the shot at the frame before (`ctx.posedAt(f - 1, st)`), then `ctx.shaft({ th: 13.50 + f/30, tip, way, down, kind, part })`:
- into a board: tip = `board.localToWorld(v(ox, -0.185, oz)) + d * 0.035` (3.5 cm in along the arrow's way d), part = the
  man's `props.shield`; the k-th shaft into one man's board takes offset (ox, oz) = (-.11, .19), (.13, -.16), (.02, .02);
- into RF5's chest: tip = `chest.localToWorld(v(.02, .3, -depth/2)) + d * 0.10`, part = `ctx.cast.RF5.chest`;
- into the snow: tip = `ctx.mark([12.2, 30.7], 222)(s_, d_)` at y GY - 0.12, kind `'snow'`.

| f | Into | | f | Into |
| --- | --- | --- | --- | --- |
| f10 | RF7's board | | f26 | **RF5's chest** (he had let his board down a hand to look; **(v2) measured on the cast: by f25 his board is back up and this shaft's last 1.2 m clears it at 45 degrees and at every angle to 70**) |
| f12 | snow (-1.6, -1.0) | | f29 | snow (1.9, -0.8) |
| f14 | RF9's board | | f31 | RF9's board |
| f17 | RF6's board | | f34 | RF6's board |
| f19 | snow (0.6, -1.6) | | f38 | snow (-0.4, -2.0) |
| f21 | RF8's board | | f41 | snow (3.0, 0.9), beside RF5 where he lies |
| f24 | RF7's board | | | |

`down` = 45 degrees (pi/4) give or take 0.05 a shaft; a shaft that would meet a board's edge is turned onto its face.
In setup, skip the engine's first-volley arrows that a scripted shaft replaces: `ctx.skipArrows(a => a.t0 > 10.3 && a.t0 < 12.4 && (FIVE.includes(a.who) || (a.to && any of the five marks is within 0.8 m of [a.to[0], a.to[2]])))`,
FIVE = `['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4']`:
the engine's arrow into `rdInf3:0` at 14.37 s (f26) is replaced by the scripted one; two of the engine's ground arrows
would land on RF7's and RF6's feet (f19, f21).

**What each man does:**

| Who | Does, by frame | Faces |
| --- | --- | --- |
| `RF5` | **(v2)** f18-f24: lowers his board a hand to look, **never below his shoulder**: `blendPose` of his aimed board toward `shieldBrace`'s left arm by **0.35** at most (v1 0.7). Measured on the cast (`probes/r04rf5.mjs`), f21: v1's 0.7 put the board's lower edge 0.25 m under his shoulder (board-low on 17 of 20 judge files); 0.35 keeps it 0.05 m over it, its top 0.92 m over it; `headPitch` +0.18, his eyes over the rim. **f26: struck.** He goes down where he stands: `A.collapse(fig, { at: 14.3667, kind: 'fold', from: his pose at f25, mark: { x, z, yaw: yawOf(270), y: GY }, dir: [.62, -.78], ground: GY })`, eased in over 5 frames; flat by f40, still; his sword stays in his fist (hide it from f30 if it shows through his body) | **(v2)** f0 `fear` (snap), look [2, GY + 12, 30]; f18 `fear`; **f26 `pain`** (the hit frame), look null, blink false; f33 `pain`; f42 `asleep` |
| `RF6` | f30-f34: his head turns to the fallen: `headYaw` **+0.75** (to his LEFT, where RF5 lies) with `twist` +0.2; f33-f39 down into a crouch under his board (`shieldCrush` legs, `shieldHigh` arm, 0.8) | f0 `fear` (snap); f27 `alarm`, look `RF5`; f38 `fear`; **(v2)** f44 `shout` |
| `RF7` | steady under two shafts; f40-f47 sinks into a crouch under his board (0.9 of `shieldCrush`, `headPitch` +0.22) | f0 `fury` (snap); **(v2)** f28 `alarm`, look `RF5`; f32 `shout`, look [-30, GY + 1.6, 30]; f42 `fury` |
| `RF8` | f33-f40: a step back (his mark +0.38 m east, +0.1 m south), his board still up | f0 `alarm` (snap); **(v2)** f27 `fear`, look `RF5`; f40 `alarm` |
| `RF9` | holds, his jaw set | f0 `fury` (snap), look [2, GY + 12, 30]; **(v2)** f29 `alarm`, look `RF5`; f40 `fear` |

**Events in the shot** (measured): the engine's first volley lands f10-f43, all inside; it strikes `rdInf3:0` at f26 (RF5),
`rdInf3:8` at f24 and `rdInf3:17` at f38 (copies in the block behind, soft).

**Done when:**
- R04-1 From f16 every board is over its man's head, level or tipped up toward the arrows; none below a shoulder.
- R04-2 The arrows come down steep (40 degrees or more below level) and fast (streaks), from the upper left.
- R04-3 On f45 six or more shafts stand IN boards and three or more in the snow; none floats short of a board or passes
  through one; each shaft rides its board through the jolts.
- R04-4 The shaft is seen in RF5's chest from f26, and it stays there as he folds.
- R04-5 RF5 goes down where he stood, with no frame in the air, and does not move again.
- R04-6 Each neighbour answers on his own frame and in his own way (a head turned, a crouch, a step back, a shout); no calm
  face after f26.
- R04-7 The four standing are sharp on every frame; three or more faces read beside and under the boards.

---

## R05 · S15 `champPass` · plan 19.10-19.70 s · 18 frames · the Qi champion's blade ridden into the raider's board

**Module:** `id: 'R05'`, `figs: ['QC', 'RC']`, `focus: { behind: 6 }`, `look: { expose: true }`.
`hide`: `['qiChamp:0', 'rdChamp:0']` (the champions' copies).

**Signs:** bearings clockwise from north; `A.reach` directions `[right, up, forward]`; `tilt` - leans him to his RIGHT;
`headYaw` + to his left. QC rides east (bearing 90) along z 52; RC rides west (bearing 270) along z 53.5-53.7, so each
passes the other on his own right (the sword side for QC, the board side for RC: his board is in his LEFT fist, carried
across his chest to the right).

**Model:** HORSE_RIDING S10 `pass6` (53.13-53.93 s; the blade laid ACROSS the board's face at 53.567 s; the lane 1.57 m;
`horseRidingMoves.js:65-77` for the cut poses and the brace, `:246-260, 447-475` for the solve) and CAMERA_SHOTS S18
`board3`: a blade on a board is filmed from the board's face side, 40-60 degrees off the face.

**setup (the same for R05 and R06; settled by probe on box riders, `probe-joust.txt`, `probe-joust2.txt`):**
- tc = **19.3333 s (f7): the blow.**
- QC's path: `PQ = ctx.R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => ctx.GY })`.
- RC's path: the same with `ctx.track('rdChamp:0', 14.93, 21.93)`, **every key moved x + 0.55, z - 0.18**, `horse: ctx.horse.RC`.
- QC's arm through the blow (the horse test's cut poses), `fig = ctx.cast.QC`, each `{ ...body, ...A.reach(fig, body, { side: 'R', ... }) }`:
  CARRY body `{ lean: 0 }`, toward [.6, -.22, .55], extend .55, blade [.42, .82, .38];
  WIND body `{ lean: -.04, twist: -.38, tilt: .06 }`, toward [.55, .8, -.3], extend .78, blade [.2, .55, -.8];
  HIT body `{ lean: .142, twist: .12, tilt: -.32 }`, toward **[1.0, -.467, 0]** (straight out to his sword side and down:
  he leans out to his right), extend 1, blade 'arm';
  THRU body `{ lean: .172, twist: .37, tilt: -.192 }`, toward [.3, .62, .15] (the blade rebounds up off the board), extend .96, blade 'arm'.
  By g = (s - tc) * 30: g < -13 CARRY; -13 to -4 CARRY to WIND (smooth); -4 to -3 WIND; -3 to 0 WIND to HIT with
  k = ((g + 3) / 3)^1.4; 0 to 5 HIT to THRU with k = 1 - (1 - g/5)^2; 5 to 9 THRU; 9 to 25 THRU to CARRY (smooth over 16);
  then CARRY. Blend with `A.blendPose(a, b, k, fig, true)`.
- RC's brace (his board across to his right, his eyes over its rim): BRACE = `{ armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 }`.
- RC's fall: `fall = ctx.R.unseat(ctx.horse.RC, ctx.cast.RC, PR, { at: tc + 1/30, kind: 'back', side: -1, groundAt: () => ctx.GY, seat: { hands: 'none', extra: BRACE } })`.
- **Check the blow** once, in setup: pose f7, then `ctx.S.contact(ctx.cast.QC, ctx.cast.RC, { on: 'board' })` must give
  depth 0 to 0.03 m and `along` 0.3 to 0.7 (measured on box riders: 0.015 m at 0.38). If not, move RC's track across QC's
  way (z) by (depth - 0.015) m and check again, up to 6 times; `ctx.log` the final depth and along.

**pose (every frame):** QC: `ctx.ride('QC', PQ.at(s), { path: PQ, hands: 'left', extra: cut(s), t: s })`. RC: until
tc + 1/30, `ctx.ride('RC', PR.at(s), { path: PR, hands: 'none', extra: BRACE, t: s })`; from then on the horse runs on
(`ctx.horse.RC.pose(PR.at(s))`, visible) and the man falls: `q = fall(s)`, `ctx.poser('RC')(q)`, `ctx.R.finishFall(ctx.cast.RC, q)`.

**Lens (the board lens, settled by probe; the plan's over-the-shoulder lens saw the blade end-on):** keyed, straight
between keys:

| f | pos | look |
| --- | --- | --- |
| f0 | (5.49, GY + 2.67, 55.93) | (8.46, GY + 2.17, 53.37) |
| f4 | (4.40, GY + 2.67, 55.95) | (6.94, GY + 2.17, 53.40) |
| f7 to f17 | (3.38, GY + 2.67, 55.96) to (3.34, GY + 2.67, 55.96) | (5.92, GY + 2.17, 53.41) |

`fov` 40, `roll` 0. It rides with the raider's horse to the blow (3.4 m from the board, on its face side, 41 degrees off
the face toward the blade's point) and stops on it. Wrap in `ctx.CAM.impactCam(base, [{ t: 19.3333, weight: 3, at: [5.92, GY + 2.17, 53.35], dir: [1, 0, .3], res: 'block' }])`.
Measured at f7: RC's head x +0.25 y +0.28 (177 px), QC's head x -0.33 y +0.38 (155 px), the board's face x +0.08 y -0.06,
the blade's tip x +0.18 y -0.20; QC is outside the picture until about f5 (he rides in from the left). Stop at the blow
about f/0.4 (the harness's fewLens counts only heads in the picture).

**Faces (v2: a beat on the blow and after it, so the struck face never rests):** RC f0 `alarm` (snap), look `QC`; f4 look [-1, GY + 2.9, 53.6] (ahead along his lane, over his rim: his face
turns from 306 to about 270 degrees, 36 degrees from the lens; looking at QC it is 72 degrees away); f7 `fear`; f8 `surprise`,
blink false; f11 `pain`, look null; **(v2)** f15 `pain`. QC f0 `shout` (snap), look `RC`, blink false to f12.

**Events:** the champions' nearest pass 19.37 s (f8), 1.72 m apart (the battle's own; the blow is staged on f7).

**Done when:**
- R05-1 On the blow's frame (f7) the blade lies ACROSS the board's face with its middle (never its point first), into it 0
  to 3 cm, the board's face toward the lens.
- R05-2 The raider's head and face are in the picture on the blow's frame, and his face reads (three-quarter at worst).
- R05-3 The horses pass apart (a gap between them); no horse passes through the other.
- R05-4 From f8 the blade rebounds up and the raider starts back out of his saddle.
- R05-5 Both riders sharp when in the picture; both faces acting (strain, shock).

---

## R06 · S16 `champFall` · plan 19.70-20.70 s · 30 frames · back over the croup; his horse runs on

**Module:** `id: 'R06'`, `figs: ['RC', 'QC']`, `focus: { behind: 20 }`, `look: { expose: true }`.
`hide`: `['qiChamp:0', 'rdChamp:0']`.

**Signs:** bearings clockwise from north. RC's horse runs west (bearing 270); QC rides on east.

**Model:** HORSE_RIDING S10 `fall6` and `on6` (53.93-56.33 s: the full backward arc over the croup, the crash, the slide,
stillness; `R.unseat(horse, rider, path, { at, kind: 'back' })`).

**setup:** exactly R05's: QC's path from `ctx.track('qiChamp:0', 14.93, 21.93)`; RC's from `ctx.track('rdChamp:0', 14.93, 21.93)`
with every key moved x + 0.55, z - 0.18; tc = 19.3333;
`fall = ctx.R.unseat(ctx.horse.RC, ctx.cast.RC, PR, { at: tc + 1/30, kind: 'back', side: -1, groundAt: () => ctx.GY, seat: { hands: 'none', extra: { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 } } })`.
Measured (box riders): he lands at 20.025 s (**f10**), lies still from 20.475 s (**f23**), at about (7.98, 53.77).

**pose:** RC's horse: `ctx.horse.RC.pose(PR.at(s))`, visible: it runs on west at 12 m/s, its saddle empty, and is out of
the picture by f29. RC: `q = fall(s)`, `ctx.poser('RC')(q)`, `ctx.R.finishFall(ctx.cast.RC, q)`. QC rides on along PQ
(`ctx.ride('QC', PQ.at(s), { path: PQ, hands: 'left', t: s })`): he leaves the picture on the right by about f8.

**Lens (settled by probe):** keyed, straight between keys, `fov` 42, `roll` 0:

| f | pos | look |
| --- | --- | --- |
| f0 | (7.36, GY + 0.73, 60.54) | (7.38, GY + 1.10, 53.77) |
| f9 | (7.48, GY + 0.73, 60.54) | (7.38, GY + 1.10, 53.77) |
| f22 | (7.65, GY + 0.70, 59.69) | (7.55, GY + 0.94, 53.77) |
| f29 | (7.75, GY + 0.65, 58.65) | (7.77, GY + 0.74, 53.77) |

Low, square to his lane on its south side, the sun behind it; it closes from 6.8 to 4.9 m once he is down. Wrap in
`ctx.CAM.impactCam(base, [{ t: 20.025, weight: 2, at: [7.98, GY, 53.77], dir: [-1, -1, 0], res: 'hit' }])`.
Measured: his head x +0.12 y +0.27 (101 px) on f0, x +0.29 y -0.34 (119-144 px) once down; his horse from x -0.98 (f0) to
off the left edge; stop f/0.5-0.7. The south raider block is 20 m and more beyond him: soft.

**Optional (allowed, small):** his sword leaves his hand as he lands: hide `ctx.cast.RC.props.weapon` from f10, and draw a
clone added to `ctx.cast.RC.parent` along `ctx.A.dropPath({ from: { pos, quat } of the weapon at s = 20.00, at: 20.00, ground: ctx.GY, dir: [-1, 0], frames: 8, far: .45 })`.
Not judged.

**Faces:** RC f0 `pain` (snap), look null, blink false to f12; f24 `asleep`.

**Done when:**
- R06-1 He goes back over his horse's croup (a heavy blow on a board may throw a rider) and lands on his back clear of
  every hoof.
- R06-2 He slides, then lies still from about f23 and does not rise.
- R06-3 His horse runs on at the gallop, its saddle empty; it never slows.
- R06-4 He is sharp from the landing on; the block beyond him is soft.
- R06-5 His face shows the blow (pain), never calm.

---

## R07 · S17 `hammerCharge` · plan 20.70-21.60 s · 27 frames · four of the hammer at the gallop, at the lens

**Module:** `id: 'R07'`, `figs: ['QR1', 'QR2', 'QR3', 'QR4', 'QR5']` (the pool: `pose` poses none of them; the harness draws the
four you assign, and its fewLens reads the visible ones), `focus: { behind: 8 }`. `hide`: `['qiCav2:0']` (the fifth rider of the rank: see below).

**Signs:** bearings clockwise from north; `A.reach` directions `[right, up, forward]`; `headYaw` + to his LEFT. The rank
rides at bearing about 108 (east-south-east); its south end is nearest the lens.

**Model:** HORSE_RIDING S9 `ahead4` (46.33-47.53 s): low, head-on, retreating ahead of the front of a troop at 14.6 m/s.

**Four, not five (settled by probe):** the rank's five span 12 m. A lens that holds all five whole sees the far ones at
37 px (unreadable); a lens close enough to read them cuts the far muzzles. Four full mounts read at 44-54 px, whole.
"Five is a ceiling, not a target."

**Read 0.7 s ahead (settled by probe):** on the shot's own clock the south end of the rank is at 9-10 m/s on f0, a canter
(a horse of 1.42 gallops from 11.9 m/s). Read 0.7 s later on their own tracks every one of the four gallops (12.5 to 17.9
m/s over the shot). So: in setup, for each of `qiCav2:4`, `qiCav2:3`, `qiCav2:2`, `qiCav2:1` (nearest the lens first),
`keys = ctx.track(id, 20.2, 23.1)` with 0.7 subtracted from every key's time, and
`a = ctx.assign({ id, side: 'qi', from: 20.7, to: 21.6, hands: 'left', keys, extra: (s) => arm_k(s) })`. Keep each `a.name`
(QR1-QR5) for the faces. The second rank (copies) is then 9 m behind the four: soft, below them. The fifth rider
(`qiCav2:0`) would stand 9 m behind his rank as a copy: hide him.

**The riders' arms** (`fig = a.rider`; CARRY = `A.reach(fig, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] })`):
- `qiCav2:4` (nearest): f12-f16 his sword from the carry to straight out before him: blend CARRY to
  `{ ...CARRY, lean: .14, ...A.reach(fig, { lean: .14 }, { side: 'R', toward: [.25, .1, 1], extend: 1, blade: 'arm' }) }` by smooth(f12, f16);
- `qiCav2:3`: low over his horse's neck: `{ ...CARRY, ...ctx.R.duckKeys(.42, -1), tilt: 0, twist: 0, headRoll: 0 }`;
- `qiCav2:2`: his sword at his shoulder: `{ ...CARRY, ...A.reach(fig, {}, { side: 'R', toward: [.55, .45, .25], extend: .62, blade: [.25, .9, -.2] }) }`;
- `qiCav2:1`: CARRY, his head turning to his left along the rank and back: `headYaw` +0.65 x (smooth(f3, f6) - smooth(f9, f12)).

**Lens (settled by probe):** each frame read the nearest rider's horse h = `ctx.battle.horseOf('qiCav2:4', s + 0.7)` and its
way u (from his horse at s + 0.3 to s + 1.1, level, unit); r = his right = (-u.z, u.x); k = f/30; H = 3.495 (a rider's height
on a 1.42 horse, `ctx.MEASURE(1.42).head`):
`pos = h + u (4.0 - 0.35 k) H + r 0.22 H`, y = GY + 0.80; `look = h - r 1.9 H`, y = GY + 1.68; `fov` 50, `roll` 0.
Measured: f0 pos (-15.89, GY + 0.80, 87.66) look (-26.89, GY + 1.68, 76.29); f26 pos (-4.69, GY + 0.80, 91.20) look (-14.73,
GY + 1.68, 80.20). Heads x -0.59, -0.24, +0.14, +0.51 (44-54 px, y +0.27 to +0.35); every muzzle and croup inside (x -0.61
to +0.81); the hooves at y -0.3. Stop f/0.22, focus 11-13 m.

**Faces** (`faces(ctx, st)`, names from the assigns): nearest `fury` f0 (snap), `shout` f11; second `fury` f0 (snap);
third `resolve` f0 (snap), `shout` f15; fourth `notice` f0 (snap), `fury` f9. All lit (the sun is 60 degrees from their
faces) and turned to the lens (3 degrees).

**Done when:**
- R07-1 Every horse gallops (the hinds, the fores, then frames in the air), none in step with its neighbour.
- R07-2 Four horses whole in the picture, no muzzle or croup cut by an edge; snow thrown from the hooves.
- R07-3 Four riders readable and sharp, each doing his own thing (a sword levelled, a rider low on the neck, a sword at
  the shoulder, a head turning), four acting faces.
- R07-4 The lens travels with them low and ahead, giving ground slower than they come: they grow.
- R07-5 Behind them only soft riders; nobody else can be read.

---

## R08 · S29 `f1a` · plan 34.50-35.03 s · 16 frames · a diagonal on an upright blade

**Module:** `id: 'R08'`, `figs: ['D1q', 'D1r']`, `focus: { behind: 4 }`.
`hide`: `['qiSkirm:1', 'rdSkirm:3']` (the pair's copies).

**Signs:** angles in radians; a turn th is counter-clockwise seen from above (the test's +x goes to bearing 90 - th in degrees).

**Model:** SWORD_FIGHT S3 `clashA` (6.27-6.83 s; `swordFightMoves.js:113-125, 140-152, 381`): the raider's diagonal on
Balin's upright parry at 6.667 s, the blades meeting at their middles, edge first, sparks, no hit-stop.

**The pair plays the closed sword-fight test's act II, by its own moves:**
- setup: `import { createMoves } from '../../../swordFightMoves.js'` (from `src/cinema/skillTests/trials/<arm>/shots/`).
  `MV = createMoves({ balin: ctx.cast.D1q, raider: ctx.cast.D1r }, { GY: ctx.GY, pose })`.
- `pose(fig, w, t, k)`: **while `createMoves` runs, put the figure at the test's own place** (`ctx.act(name, w, t, k)`, w as
  given): the test solves its stands and contacts at its origin. **After it returns, move every pose to the field:**
  x' = -0.76 + w.x cos th + w.z sin th, z' = 46.9 - w.x sin th + w.z cos th, yaw' = w.yaw + th, with **th = 0.17628**
  (10.1 degrees); name = `'D1q'` for `ctx.cast.D1q`, `'D1r'` for `ctx.cast.D1r`.
- The clock: the test's time = s - **28.2333**. pose: `MV.direct.duel(MV.warp.film(s - 28.2333))`.
- Balin has no board in act II: `ctx.cast.D1q.props.shield.visible = false` every frame.
- Lens: `MV.cams.clashA(t - 28.2333)`, its `pos` and `look` moved to the field by the same x', z' (y kept), its `lens`
  dropped (the harness gives the few's own). **(v2) Then its `fov` times 1.12 and its `look` 0.5 m higher** (measured on the
  cast, `probes/lens-r08plan.mjs`: the raider's raised blade's tip was at x +0.91, y +1.03 on f10, out of the top right
  corner, in every arm: cut-by-edge 14; now inside on every frame, heads 126 px or more). Measured: f0 pos (1.27, GY + 0.58, 51.62) look (-1.02, GY + 1.18, 46.95), fov 38,
  roll -0.04; f15 pos (0.29, GY + 0.59, 51.65), fov 37.3. Heads: D1q x -0.41 to -0.30 (137-151 px), D1r x +0.32 to +0.47
  (159-165 px); stop f/0.28-0.45.

**Events:** the raider's diagonal meets the upright parry on **f12** (34.900 s), 2.7 cm on the blade, at 0.49 of its length.
The next blow (the level riposte) falls after the shot (f19).

**Faces** (the test's beats on this clock): D1q f0 `fury` (snap), look `D1r`, blink false; D1r f0 `fury` (snap), look
`D1q`; D1r f8 `shout`, blink false.

**Done when:**
- R08-1 The two blades meet at their middles on f12, edge first, with sparks where they meet; no freeze.
- R08-2 The cut is a swing that goes on through (not a thrust, not a point), and the parry is an upright blade.
- R08-3 Both fighters sharp, a sword's reach apart, feet set, faces acting.
- R08-4 At the level of the sword-fight test's frames beside it (the parity sheet).

---

## R09 · S31 `f2a` · plan 35.57-36.23 s · 20 frames · his cut laid across the board

**Module:** `id: 'R09'`, `figs: ['D2q', 'D2r']`, `focus: { behind: 4 }`.
`hide`: `['qiSkirm:2', 'rdSkirm:2']`.

**Signs:** angles in radians; a turn th is counter-clockwise seen from above.

**Model:** SWORD_FIGHT S6 `block` (11.20-12.00 s): the raider's diagonal laid across Balin's braced board at 11.667 s,
chips, Balin skids 0.35 m back; filmed as CAMERA_SHOTS S18 `board3` (the board's face side, 40-60 degrees off it).

**The pair plays the closed test's act III:**
- setup: `MV = createMoves({ balin: ctx.cast.D2q, raider: ctx.cast.D2r }, { GY: ctx.GY, pose })` from
  `'../../../swordFightMoves.js'`, the same `pose` rule as R08 (the test's own place while it solves, then the field):
  x' = 10.06 + w.x cos th + w.z sin th, z' = 40.04 - w.x sin th + w.z cos th, yaw' = w.yaw + th, **th = -0.031416** (-1.8
  degrees).
- The clock: the test's time = s - **24.3**. pose: `MV.direct.shield(MV.warp.film(s - 24.3))`. Balin's board is shown.
- **Lens (the board lens, settled by probe; the test's own `block` lens, turned, stood behind the cutter's back):**
  `pos` from (13.41, GY + 1.78, 36.89) on f0 through (13.47, GY + 1.78, 37.00) on f10 to (13.53, GY + 1.78, 37.10) on f19,
  straight; `look` (9.99, GY + 1.55, 40.08), fixed; `fov` 40; `roll` 0. It stands 4.8 m from the board's face (its middle
  at (9.68, GY + 1.13, 39.92) on the blow), on its face side, 41 degrees off it toward the blade's point, 0.65 m over it.
  Wrap in `ctx.SH.fightWhip(base, { at: 35.5667, pan: 28 })` (a whip of 6 frames into the new pair).
  Measured: D2q (behind his board) x +0.30, D2r (the cutter) x -0.33, heads 124-180 px; the board x +0.11 y -0.24; the
  raised blade's tip at x -0.40 y +0.58 on f10 (inside); stop f/0.65-1.0.

**Events:** the cut lands across the board on **f12** (35.967 s), 1.5 cm into its face, at 0.62 of the blade.

**Faces:** D2q f0 `fury` (snap), look `D2r`; f12 `pain`, blink false (the weight of the blow on his arm); f18 `fury`.
D2r f0 `fury` (snap), look `D2q`; f8 `shout`, blink false.

**Done when:**
- R09-1 On f12 the blade lies ACROSS the board's face (its middle on the face, its point past the edge), seen 40-60
  degrees off the face, never edge-on and never hidden by the cutter's back.
- R09-2 Chips fly; Balin is driven back a step on his feet (not thrown).
- R09-3 The whole raised sword is in the picture through the wind-up.
- R09-4 Both sharp, both faces acting; the battle behind soft.

---

## R10 · S37 `f3b` + S38 `f3c` · plan 39.20-40.40 s · 36 frames · the cut across his chest; slow: he goes down where he stands

**Module:** `id: 'R10'`, `figs: ['D3q', 'D3r']`, `focus: { behind: 4 }`.
`hide`: `['qiSkirm:3', 'rdSkirm:1']` (the raider's copy dies here: to the end).

**Signs:** angles in radians; a turn th is counter-clockwise seen from above.

**Clock:** the harness's slow motion starts on **f8** (`ctx.shot.slow.at` = 39.4667, the frame after the cut): s runs at a
fifth for 15 frames (f8-f22), then at full speed. Bodies on s, the lens on t.

**Model:** SWORD_FIGHT S10 `cut5` (22.17-22.43 s: the long broadside cut across his chest at 22.400 s, 3 cm deep, 0.44 of
the blade) and `slow5` (22.43-23.41 s: 15 frames at a fifth; his sword leaves his hand at 22.600 s; one grounded step
back; flat on his back at 23.280 s; `swordFightMoves.js:290-341, 419-427`).

**The pair plays the closed test's act V:**
- setup: `MV = createMoves({ balin: ctx.cast.D3q, raider: ctx.cast.D3r }, { GY: ctx.GY, pose, act5Step: true })` from
  `'../../../swordFightMoves.js'`, the same `pose` rule as R08: x' = 4.72 + w.x cos th + w.z sin th, z' = 42.46 - w.x sin th
  + w.z cos th, yaw' = w.yaw + th, **th = 1.04370** (59.8 degrees). `act5Step: true` is required (without it his feet
  stay planted and his hips drop 50 cm for a frame).
- The clock: the test's time = s - **17.0333**. pose: `MV.direct.down(MV.warp.film(s - 17.0333))`. Balin has no board in
  act V: `ctx.cast.D3q.props.shield.visible = false`.
- Lens: f0-f7 `MV.cams.cut5(t - 17.0333)`, f8-f35 `MV.cams.slow5(t - 17.0333)` (the cut between S37 and S38), each moved to
  the field as in R08, its `lens` dropped. Measured: f0 pos (8.83, GY + 0.65, 43.95) look (4.32, GY + 1.10, 42.64) fov 38;
  f8 pos (9.25, GY + 0.50, 44.37) look (4.69, GY + 0.90, 42.32) fov 40; f35 pos (10.96, GY + 0.50, 42.96) look (5.25, GY +
  0.90, 41.02). Heads 109-193 px, x -0.34 to +0.39.
- **His sword leaves his hand** (the test's own drop): `d = MV.drops[0]` (scene time `d.at`, way `d.dir` [x, z]); at
  s = d.at + 17.0333 (about f13) hide `ctx.cast.D3r.props.weapon` and draw a clone of it added to `ctx.cast.D3r.parent`
  along `ctx.A.dropPath({ from: { pos, quat } of the weapon on that frame, at: that s, ground: ctx.GY, dir: d.dir turned by th ([dx cos th + dz sin th, -dx sin th + dz cos th]), frames: 8, far: .45 })`.

**Events:** the cut across his chest on **f7** (39.433 s), 2.0 cm deep at 0.43 of the blade; slow from f8; the sword
leaves his hand about f13; flat on his back about f33.

**Faces:** D3q f0 `alarm` (snap), look `D3r`; f3 `shout`, blink false. D3r f0 `fury` (snap), look `D3q`; f7 `surprise`,
look null, blink false; f27 `pain`, blink false; f34 `asleep`. (Beats inside the slow motion are on the shot's frames, as
written: the slowed body under them.)

**Done when:**
- R10-1 The long blade crosses his chest with its middle on f7 and goes on through; nobody is thrown.
- R10-2 From f8 the picture is in slow motion (a fifth) for about half a second, never frozen.
- R10-3 His sword leaves his hand and falls; he steps back with no frame in the air and goes down on his back where he
  stood, and does not rise.
- R10-4 The winner stays on his feet, his blade carried through; both sharp; both faces acting (the struck man's shock and
  pain from the frame after the cut).

---

## R11 · S41 `saddleCut` · plan 43.10-44.60 s · 45 frames · a rider cuts a man of the rear rank down; the men beside him

**Module:** `id: 'R11'`, `figs: ['TURNER', 'RF2', 'RF1', 'QR1', 'QR2', 'QR3', 'QR4', 'QR5']` (the pool's riders: the harness
draws the one you assign), `focus: { behind: 5, keepBehind: 4 }`,
`look: { expose: true }`. `hide`: `['rdInf3:60', 'rdInf3:61', 'rdInf3:62', 'rdInf3:63', 'rdInf3:64']` (the rear rank's south
end; `rdInf3:62` dies here: to the end). The harness's keepOut adds about 20 copies (measured).

**Signs:** bearings clockwise from north; `A.reach` directions `[right, up, forward]`; `tilt` - leans him to his RIGHT.
The rider rides bearing 338 (north-north-west); his right is bearing 68.

**Model:** HORSE_RIDING S12 `cut5` (64.33-65.73 s: past the rider's sword shoulder at the struck man's face, the rider
leaning out of his saddle, the cut down onto the man's helmet at 64.900 s, he drops where he stands with no air under him;
`horseRidingMoves.js:65-77, 296-369, 553`).

**Who and where (settled by probe):** the battle's first blade from a saddle into the rear ranks in this shot is
`qiCav1:0` on `rdInf3:62` at **43.633 s (f16)**. The engine has the man 2 m to the rider's LEFT; a right-hand sword cuts to
the right, so the man stands **1.24 m to the rider's right** of the rider's line at the cut: he and his two have stepped
out of the back of their rank toward the riders. The rank is 3-7 m beyond them (the soft band).
- `TURNER`: **(v2) (10.99, 26.20)** (v1 (11.37, 26.35)), facing bearing 185 (toward the riders coming), braced behind his board (`P.shieldBrace` + `lean`
  +0.04); his face 42 degrees from the lens, the sun 17 degrees from it: lit.
- `RF2`: (12.28, 25.48), facing 200, his board set beside him (`P.shieldBrace`).
- `RF1`: (13.49, 25.01), facing 175, his sword lifted at the next rider: `{ ...P.ready, ...A.reach(fig, P.ready, { side: 'R', toward: [.15, .7, .7], extend: .9, blade: [.1, .8, .55] }) }`.
  All three on one band square to the lens (measured: x +0.07, +0.36, +0.69; heads 107-128 px; the horse never nearer
  than 2.4 m to RF1 or RF2).
- The rider: in setup `a = ctx.assign({ id: 'qiCav1:0', side: 'qi', from: 43.1, to: 44.6, hands: 'left', extra: (s) => cut(s) })`
  on his own track (not moved).

**The cut (settled by probe on box figures):** tc = **43.6333 s (f16)**. The rider's arm (`fig = a.rider`), each
`{ ...body, ...A.reach(fig, body, { side: 'R', ... }) }`: CARRY body `{ lean: 0 }`, toward [.6, -.22, .55], extend .55, blade
[.42, .82, .38]; WIND body `{ lean: -.04, twist: -.38, tilt: .06 }`, toward [.55, .8, -.3], extend .78, blade [.2, .55, -.8];
HIT body **`{ lean: .2, twist: .3, tilt: -.35 }`** (leaning out to his right), toward **[.55, -.5, -.1]**, extend 1, blade
'arm'; THRU body `{ lean: .23, twist: .55, tilt: -.21 }`, toward [.30, -.78, -.7], extend .96, blade 'arm'. By g = (s - tc) *
30: g < -13 CARRY; -13 to -4 CARRY to WIND (smooth); -4 to -3 WIND; -3 to 0 WIND to HIT, k = ((g + 3) / 3)^1.4; 0 to 5 HIT to
THRU, k = 1 - (1 - g/5)^2; 5 to 9 THRU; 9 to 25 THRU to CARRY (smooth); then CARRY. Measured: the blade meets his helmet
4.7 cm deep at 0.56 of its length (the middle), at about (11.46, GY + 1.83, 26.43). **(v2) Settled on the cast** (D3's solve in the page, 0.054 m at 0.35, reproduced by `probe-cast.mjs` in node, 0.049 m at 0.35):
**TURNER's mark (10.99, 26.20)**, HIT toward **[.55, -.9, -.1]**, THRU toward **[.30, -1.0, -.7]** (on the box figures' numbers
above the blade passed 0.2 m over his helmet on the cast, and the 1-D correction ran him 2-7 m away in four arms). **Check it in setup** (pose f16, then
`ctx.S.contact(a.rider, ctx.cast.TURNER, { hands: false })`): depth 0.03-0.07 and along 0.33-0.62; if not, move TURNER's mark
across the rider's line (along bearing 68 or 248) by (depth - 0.05) m and check again, up to 6 times; `ctx.log` the result.

**What each does:**

| Who | Does, by frame | Faces |
| --- | --- | --- |
| rider (`a.name`) | f0-f6 rides in past the lens from the left, his sword carried; f3-f12 winds up over his shoulder; **f16 the cut** down onto the man's helmet; f17-f21 the blade goes on through; he rides on and away (out of focus after f22) | f0 `fury` (snap); f12 `shout`, blink false to f20 |
| `TURNER` | braced, his head on the rider (the face script); **f16 struck**: `A.collapse(fig, { at: 43.6333, kind: 'fold', from: his pose at f15, mark: { x: 11.37, z: 26.35, yaw: yawOf(185), y: GY }, dir: [-.375, -.927], ground: GY })` (he folds along the rider's way, where he stands); his sword out of his hand from the collapse's `release` (hide it); down by f30; still | **(v2)** f0 `fear` (snap), look the rider; **f16 `pain`** (the cut's frame), look null, blink false; f19 `pain`; f35 `asleep` |
| `RF2` | f0-f17 braced beside him; f18-f22 a start back (`lean` -0.16, `headPitch` +0.12 at its peak); f24-f44 backs away 0.8 m behind his board (his mark moves along bearing 340, away from the riders coming) | **(v2)** f0 `fear` (snap); f17 `alarm`, look `TURNER`; f30 `fear`; f40 `alarm` |
| `RF1` | f0-f6 lifts his sword at the next rider; f14-f19 lowers it; f22-f44 two steps back (0.7 m along bearing 340), his sword up again | f0 `fury` (snap), look [16, GY + 2.8, 36]; **(v2)** f18 `alarm`, look `TURNER`; f22 `fear`; f36 `shout` |

**Lens (HORSE S12 cut5's, settled by probe):** `pos` from (15.46, GY + 1.75, 31.81) on f0 to (15.21, GY + 1.75, 31.20) on f44,
straight (6.6 m back along the rider's way from TURNER, closing 0.45 m/s, 1.74 m out beyond him from the rider's lane);
`look` (11.13, GY + 1.6, 26.56), fixed; `fov` 40; `roll` 0.02. **(v2: `fov` 49; `look` (11.36, GY + 1.6, 26.37), going down 0.9 m
by `smooth(f16, f30)` so the man lying stays in the picture** (D3's); measured on the cast, `probes/lens.mjs R11`: the
rider's head and raised blade were cut by the top edge on f6-f14 and the blade's tip on f12-f14 (cut-by-edge 15 in v1);
now only f6-f10, while he passes 2-3 m from the lens (his head 180-300 px), and the three on foot 90 px or more.) Wrap in `ctx.CAM.impactCam(base, [{ t: 43.6333, weight: 3,
at: [11.46, GY + 1.83, 26.43], dir: [-.37, -.6, -.7], res: 'hit' }])`. The horse passes beside him, never between him and
the lens: the rider's head is at x -0.81 (f8, large, passing), -0.19 (f16, y +0.64), +0.10 (f30, going away). On f16 the
blade's hilt, middle and tip are at x -0.02, +0.07, +0.16 (over TURNER's head, x +0.07): blade and face in one picture.
**Return the lens yourself:** `ctx.fewLens(base, names, { behind: 5 })(t)` with names `['TURNER', 'RF2', 'RF1']`, plus the
rider's `a.name` on f12-f22 only: while he passes the lens (f5-f11, 3-6 m off) his head would stop it to f/1.9 and every
rank behind would become readable. Measured with this rule: f/0.22 on every frame, the rank 5 m behind blurred 12 %.

**Done when:**
- R11-1 The blade meets the man with its middle, down onto his helmet or shoulder, and goes on through.
- R11-2 The rider's blade and the man's face are both in the picture on f16.
- R11-3 He goes down where he stood, with no frame in the air, and stays down.
- R11-4 The rider leans out of his saddle into the cut; the horse passes beside the man, never between him and the lens.
- R11-5 Three on foot and the rider readable at the cut, sharp; the two beside him answer, each his own way; the rank a
  soft band behind (not empty snow).

---

## R12 · S46 `haldorEnd` · plan 51.40-54.00 s · 78 frames · Haldor looks over the field; it is won

**Module:** `id: 'R12'`, `figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4']`, `focus: { behind: 8 }`.
`hide`: every copy dead (down) within 8 m of the lens: in setup, the ids of `ctx.battle.downs` whose place at 51.4 s is
within 8 m of (14.6, 16.4) (one lay dark at the frame's left edge in the Fable build). The harness's keepOut adds about 1.

**Signs:** bearings clockwise from north; yaw = `ctx.yawOf(bearing)`; `A.reach` directions `[right, up, forward]`;
`roll` + drops the horizon's right end; `neck.rotation.x` - raises a horse's head.

**Model:** CAMERA_SHOTS S14 (26.63-28.63 s: a tilted close shot that pushes in, the face easing from a scowl) and CROWD_SHOTS
S3's five.

**Lens (settled by probe; the plan's `frameFor` size and band disagreed, and its push cut his face at the eyes):**
`pos` from (14.79, GY + 2.2, 16.60) on f0 to (14.33, GY + 2.2, 16.21) on f77, straight (band M (10.5, 13), bearing 130, 5.6 m
closing to 5.0); `look` (10.50, GY + 2.5, 13.00), fixed; `fov` 40; `roll` +0.157 (9 degrees). Measured: QF1 x -0.68 to
-0.76, QF2 -0.38 to -0.43, HALDOR -0.13 (f0, riding in) to +0.06 (y +0.51 to +0.62), QF3 +0.31 to +0.35, QF4 +0.66 to +0.74;
heads 113-153 px; stop f/0.28-0.43; the anvil's line 8 m behind blurred 19 %: soft.

**Who, where, what:**

| Who | Mark (x, z), facing | Does, by frame | Faces |
| --- | --- | --- | --- |
| `HALDOR` | rides in at a walk along the harness's path and halts at (10.5, 13) on **f14**, facing 90: `ctx.rideHaldor(s, arm(f))` | f0-f14 the last steps, the halt. f30-f42 his sword comes down from his thigh to hang at his side (arm LOW to f30, then to HANG by f42; **(v2) HANG hangs out from his leg**, below). f48-f56 a breath out (`spine` +0.04 and back). The horse: after the ride, `-0.12 * sin(PI (f - 24) / 8)` on f24-f32 and again on f56-f64 added to `ctx.horse.HALDOR.neck.rotation.x` (two tosses: it is not a statue) | f0 `fury` (snap), look [40, GY + 1.6, 70] (the rout, bearing 153: 23 degrees from the lens, 15 from the sun); f20 `resolve`; f30 look [45, GY + 1.6, 19] (over the field, bearing 100: 30 degrees from the lens); f48 `calm` |
| `QF1` | stops at (8.88, 14.77) on f6, facing 96 | comes up at a jog; f24 his sword up, a shout (beat: wind `P.cheerWind`, hit `P.cheer`, hold 12, then `P.cheer` + `armR [-.15, .05]`, `lean .04`) | f0 `fury` (snap); f24 `joy` |
| `QF2` | **(v2)** stops at **(8.61, 12.38)** on f10, facing 84 | breathing hard, his board at his side (**(v2)** base `A.blendPose(P.restStand, P.shieldBrace, .5)`: v1's `P.leanOnWeapon` put his board through his own chest, arm and head; idle kinds `lookDown`, `hitch`, energy 1, alive 2.2) | f0 `groggy` (snap); f51 `smile` |
| `QF3` | **(v2)** stops at **(8.80, 16.00)** on f15, facing 110 | looks up at Haldor, then where he looks (`P.restStand` + `headPitch .26`, `headYaw -.35`) | f0 `notice` (snap), look `HALDOR`; f36 `smile`, look [45, GY + 1.6, 19] |
| `QF4` | **(v2)** stops at **(12.40, 10.00)** on f20, facing 125 | f40 his sword up (beat: wind `P.cheerWind`, hit UP from `heroStand` (0.18), hold 14, then the same) | f0 `resolve` (snap); f41 `joy` |

- Haldor's arm: LOW = `A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] })`;
  HANG **(v2)** = `A.reach(fig, { lean: 0 }, { side: 'R', toward: [.5, -.86, .1], extend: .98, blade: [.55, -.7, .35] })` (v1's
  `toward [.3, -1, .08]`, `blade [.2, -.92, .25]` put the golden blade 7-8 cm into his shin and into the horse on f40-f77,
  measured on the cast; this one is clear on every frame); blend with
  `A.blendPose(LOW, HANG, smooth(f30, f42), fig, true)`.
- The guards' runs: `ctx.route([[51.4 - 1.6, mx - 4.6 - 0.5k, mz + [.6, -.4, .5, -.7][k-1]], [stop s, mx, mz, { yaw: ctx.yawOf(facing) }], [55.4, mx, mz]], { leg: name })`;
  while the route's `stride` is over 0.02 run them with `ctx.act(name, w, s, A.runStyle(w, { carry: 'shield', weight: 1, who: A.groupRun(4, 61)[k-1] }))`,
  then `ctx.stand(name, { x: mx, z: mz, yaw }, act(s), s)` with each one's `A.act` (idle `A.idle(51 + 5k, { base, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' })`
  for QF1, QF3, QF4). UP(out) = `{ ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) }`.
- The film ends on this shot's last frame (the harness's: no fade).
- **(v2) Measured on the cast** (`probes/r12b.mjs`, `r12d.mjs`), f10-f77: QF3 x -0.77 to -0.90, QF1 -0.50 to -0.54, QF2 -0.07 to
  -0.11 (under Haldor's head, 0.6 picture heights lower), HALDOR +0.03 to +0.05 (y +0.38 to +0.43), QF4 +0.62 to +0.68; heads
  77-131 px; no head behind the horse's head or another head, no blade or board in a body or the horse. The right of the
  picture past the horse's head has room for ONE guard (every clean mark there is at x +0.58 or more); v1's marks put QF3 and
  QF4 behind the horse's head on every frame. On f0-f9 the guards are still running in, and QF4 passes behind the muzzle.

**Done when:**
- R12-1 His face changes twice (fury to set to calm), each change with his head; it ends on his calm face, still pushing in.
- R12-2 His head turns from the rout (south-east) to over the field (east) while his face stays readable to the lens.
- R12-3 The four guards come up at a jog and stop on four different frames, then do four different things.
- R12-4 The horse stands alive (its head moves); his sword comes down to hang at his side.
- R12-5 Five sharp; the line behind soft; nothing in the frame still for more than 8 frames; the last frame is a picture.

---

## What hardening changed, and why

| Block | The plan said | Now | Why (measured) |
| --- | --- | --- | --- |
| all | positions as bands and `frameFor` sizes | every lens as world keys and every mark as world (x, z) | a small model types numbers; the Fable build found `frameFor` sizes and band widths disagreeing in three shots |
| all | signs as the code's | one table of signs, probed on a box figure | the first builder of a plan turned every head pitch and yaw round (`CREATE_ANNOTATED_STORY.md` 5.1) |
| R02 | D 7.4 m, fov 40, `frameFor` size .46 | D 9.0 to 8.8 m, look 2.5 m up | at 7.4 m the raised sword's tip was at y 1.04, outside the picture; at 9.0 m it is at 0.80 and the hooves at -0.80 |
| R02 | QF3 looks at Haldor to 5.00 s | to f22, then the raiders | looking at Haldor his face is 89 degrees from the lens |
| R03 | bearing 142, D 5.0, fov 34; marks to s 2.35; bow in the left hand | bearing 128, D 5.3, fov 44, marks to s 2.0; bow in the RIGHT hand | AR4's bow at x 1.06 (out) and his face 76 degrees off; a left-hand bow's string hand hid every face (the Fable build) |
| R03 | releases f18, f21, f24, f27 | f20, f21, f22, f26 | what `rankOrder(4, { order: 10.40, since: 8.40, seed: 11 })` really gives |
| R04 | boards up "from f8" | from f16 | five boards each raised over 8 frames from f0-f8 |
| R04 | the few's lens on all five | on the four standing from f40 | RF5 lying among the few stops the lens to f/0.5 and 36 copies behind become readable |
| R04 | RF6's head to the fallen (the Fable build: `headYaw` -0.75) | +0.75 | the fallen man is on his LEFT; -0.75 turns his head away from him |
| R04 | the f41 shaft into RF5's board | into the snow beside him | his board lies under him (the Fable build) |
| R05 | the over-the-shoulder lens; RC looks at QC | the board lens (keys); RC looks along his lane from f4 | the blade was end-on to the old lens; looking at QC his face is 72 degrees from the lens, along his lane 36 |
| R05 | "the solve" | the solved numbers: RC's track x + 0.55, z - 0.18; the arm [1.0, -0.467, 0]; tilt -0.32 | a small model should check a contact, not search for one |
| R06 | "his sword lies in the picture" (judged) | optional, not judged | the horse kit's unseat keeps it in his fist and the harness has no drop for it |
| R07 | five riders, the lens 3.3 heights ahead | four full mounts read 0.7 s ahead; the fifth hidden | five abreast: the far ones at 37 px or cut by the edge; on the shot's own clock the near end canters |
| R07 | "20 fps on the badge" | not a judge's line | drawn frames do not measure a frame rate |
| R09 | the test's `block` lens turned 28 | the board lens (keys), 41 degrees off the board's face | the turned lens stood behind the cutter: the blade hidden by his back |
| R10 | the slow motion from the cut | from f8 (39.4667 s), 15 frames at a fifth | the test's own: one frame after the contact |
| R11 | the man within a step of his S39 mark (on the rider's left) | 1.24 m to the rider's RIGHT, his two beside him on one band | a right-hand sword cuts right; the Fable build's blade met him with its tip (0.91); here 0.56, 4.7 cm |
| R11 | five of the rear rank; RF3 runs | three on foot and the rider | RF3's run crossed behind the others' heads; four in focus is the moment's number |
| R11 | the rider leans `tilt` -0.35 to -0.5 | -0.35 with the arm [.55, -.5, -.1] | the best contact found |
| R12 | `frameFor` size .7, push 8 % from it; his last look (30, -20) | lens keys (5.6 to 5.0 m, 2.2 m up); last look (45, 19) | the push cut his face at the eyes; (30, -20) is 99 degrees from the lens (the back of his head) |
| R12 | QF4 faces 78 | 125 | at 78 his face is 79 degrees from the lens |
| R12 | the horse "alive" | two head tosses (an invention: no skill gives a halted horse an idle) | the Fable build's horse stood as a statue |
| all | hit-stops of 3 frames (R05, R11) | none; `impactCam`'s kick and punch-in only | the harness's battle clock has no hit-stop outside R10 |

## Still risky

- **R11** is the hardest: the cut is settled on box figures; the cast's rider and helmet differ by centimetres. The check
  and its 1-D correction are in the block; if the blade still meets with its tip, `ctx.log` it rather than search wider.
- **R05**: the raider's face is in the shade of a south sun whatever the lens (he faces north-west at the pass);
  `expose: true` and the look along his lane are what keep it readable.
- **R08-R10** stand on the closed sword-fight test's code (`createMoves`); the transform to the field and the clock offset
  must be exact, and `createMoves` must solve at the origin before the move to the field.
- **R07** reads its riders 0.7 s ahead of the battle's clock; the second rank's copies are then 9 m behind the four.

## What v2 changed, and why (2026-12-02)

Every number measured on the real cast in node (`tools/probe-cast.mjs`; the scripts in `outputs/build-trials/v2/probes/`).
The rule breaks are those the v1 judges named (`outputs/build-trials/v2/BREAKS.json`).

| Block | v1 | v2 | Rule breaks it answers |
| --- | --- | --- | --- |
| R02 | QF2 (-28.45, 0.92), QF3 (-26.52, -0.96), QF4 (-26.13, -2.22); the horse walks two steps from f44 | QF2 (-27.25, 1.72), QF3 (-25.72, 0.64), QF4 (-25.33, -3.02); the horse stands from f44 | heads-stacked (8), through-solid (10: QF2's board, QF3's sword in the horse), face-dark (8: QF3 in the horse's shade) |
| R04 | RF5 lowers his board to his chest (0.7 toward `shieldBrace`) | 0.35 at most: its lower edge stays over his shoulder (measured: -0.25 m in v1, +0.05 m in v2); the f26 shaft clears the board, measured | board-low (17) |
| R04 | RF5 `notice` at f18, `surprise` from f27; the four's last beats f29-f38 | RF5 `fear` f18, `pain` on the hit frame f26; every standing man has a beat after f38 | calm-face (15) |
| R05 | RC's last beat `pain` f11 | `fear` f7 and `pain` f15 added | calm-face (4) |
| R11 | TURNER `surprise` f17; RF2 `resolve` to f20; RF1 to f22 | TURNER `pain` on the cut's frame f16; RF2 `fear` from f0, `alarm` f17; RF1 `alarm` f18, `shout` f36 | calm-face (5) |
| R12 | HANG `toward [.3, -1, .08]`; QF2 `leanOnWeapon` at (9.81, 13.98); QF3 (11.22, 11.91), QF4 (12.18, 11.15) | HANG `toward [.5, -.86, .1]`, blade `[.55, -.7, .35]`; QF2 board at his side at (8.61, 12.38); QF3 (8.80, 16.00), QF4 (12.40, 10.00) | heads-stacked (11), through-solid (8: the golden blade in his shin, the horse and QF2's face; QF2's board in himself), face-dark (12: the guards behind the horse's head) |
| R02 | LEVEL `pointArm({ lean: .12, twist: .08 }, [.04, .03, 1])` | `pointArm({ lean: .06, twist: -.1 }, [-.75, -.27, .6])` | other: forearm across his face (2), below-skill (11) |
| R03 | marks AR1 (-50.30, 27.32) .. AR4 (-48.35, 24.66); fov 44 | the rank spread 12 %: AR1 (-50.42, 27.50), AR2 (-49.76, 26.39), AR3 (-48.83, 25.55), AR4 (-47.90, 23.94); fov 50 | through-solid (10: bows in neighbours), cut-by-edge (3) |
| R04 | fov 42, look fixed, the few's lens from f40 | pulled back 1 m from f24, fov 51.5, look 0.4 m left; from f26 the lens 0.3 m up and the look 0.5 m down; the few's lens from f27 | cut-by-edge (10) |
| R08 | the test's clashA lens moved to the field | fov x 1.12, look 0.5 m up | cut-by-edge (14) |
| R11 | TURNER (11.37, 26.35), HIT [.55, -.5, -.1] (settled on boxes) | (10.99, 26.20), HIT [.55, -.9, -.1], THRU [.30, -1.0, -.7] (on the cast) | point-cut, below-skill (14: the blade hidden behind his head or over it) |
| R11 | fov 40, look (11.13, GY + 1.6, 26.56) fixed | fov 49, look (11.36, GY + 1.6, 26.37), down 0.9 m from f16 to f30 | cut-by-edge (15) |

**Not changed in v2, and why** (see `outputs/build-trials/v2/V2.md`): the contacts of R05 and R11 were not re-settled in the time box; `probe-cast.mjs` now measures both on the cast (a blade's tip
out of the frame, a head box cut by the edge, `S.contact` on the real figures), and D3's page-measured contacts are in
`outputs/build-trials/D3/load.json` (R05: RC's track dx +0.42, dz +0.125, HIT toward [1.0, .16, 0], depth 0.015 at 0.65;
R11: TURNER at (10.99, 26.20), HIT toward [.55, -.9, -.1], depth 0.054 at 0.35). R03's archers show the lens their backs by
design (a right-hand bow; v1's "Done when" R03-3 asks for the string through the drawing fingers, which this lens hides):
measured on the cast, every drawing hand IS at the head at the full draw (`probes/archers.mjs`), so the judges' "hands at
the hips" is the lower run of the string seen past the body, a plan matter for a lens in front of the rank.
