# BUILD_TRIALS: the harness API (one shot module)

**Version 2 (2026-12-02).** Version 1 is kept as `HARNESS_API.v1.md` (and its code as `src/cinema/skillTests/trials/harness-v1/`,
a record nothing imports). What v2 does for every shot, with no call from a module, is in section 8; the module contract is
unchanged, so a v1 module runs on v2.

The contract between the frozen harness (`src/cinema/skillTests/trials/harness/`) and an arm's shot modules
(`src/cinema/skillTests/trials/<arm>/shots/R01.js` .. `R12.js`). A shot module is written from this sheet and ONE plan
block of `BENCH_ANNOTATED.md`. It holds the shot's own staging: its lens, its few, what they do, their faces. Everything
else (the snow field, the cast, the battle and its copies, the horses' table, the look, the cut list, the clocks, the
face-script machinery, the shafts in the sky, compactCast) is the harness's and is the same for every arm.

## 1. The module

```js
// src/cinema/skillTests/trials/<arm>/shots/R03.js
export default {
  id: 'R03',                                  // the reel id (BENCH_STORY.md)
  figs: ['CAP', 'AR1', 'AR2', 'AR3', 'AR4'],  // the full figures it draws (section 3); [] for a big view
  big: false,                                 // true: a big view (no few, no fewLens, no keepOut; cam() wraps itself in ctx.CS.deepLens)
  focus: { behind: 9, keepBehind: 5.5 },      // optional: fewLens `behind` (m from the few to the nearest copy kept) and keepOut's `keepBehind`
  arrows: { bows: true },                     // optional: { bows: true } a shot of the four archers loosing; { land: 'first' | 'second' } a volley onto boards
  // v2, optional, all on by default (section 8): letGo: false, sparks: false, cheat: false
  look: { expose: true },                     // optional: extras for the `natural` look (the harness sets name, sun, subject, side)
  setup(ctx) { return {}; },                  // optional, ONCE at build: solve acts, assign mounts, make arrows; returns `st`
  hide(ctx, st) { return ['qiArch2:6']; },    // optional: battle copies left out from the shot's first frame to its last
  cam(ctx, f, t, st) { return { pos, look, fov, roll }; },   // EVERY frame; THREE.Vector3 pos/look, world metres
  pose(ctx, f, s, st) { },                    // EVERY frame: pose every name in `figs` (a name not posed is hidden)
  faces: [ { f: 0, who: 'CAP', emotion: 'resolve', look: 'AR2', snap: true } ],   // or faces(ctx, st) -> [...]
};
```

**Clocks.** `f` is the frame from the shot's first frame (f0 = the plan block's "f0"; it can be fractional between
frames). `t` is the plan's film time in seconds (S07's f0 is 10.00 s: `t = ctx.shot.planAt + f / 30`). `s` is the
battle's time: the same as `t` in every shot except R10, whose slow motion runs `s` at a fifth (section 4). Lenses move
on `t`; bodies, horses and the battle are read at `s`. Plan times are `ctx.PT` (battle seconds).

**Places.** World metres: x east, z south, y up. The snow is at `ctx.GY` (3): a lens 1.5 m up is `y = ctx.GY + 1.5`.
Bearings are degrees clockwise from north (east 90, south 180). A figure's yaw for a bearing: `ctx.yawOf(bearing)`.

**What the harness does with it.** It loads the 12 modules, calls every `setup` once, then for each frame of the reel:
draws the battle's copies at `s` (less the shot's `hide` ids and its automatic keepOut), hides every full figure, calls
`pose`, draws the assigned mounts and the arrows, applies the face script, and films `cam`. A close shot's lens gets its
own lens from the harness (`ctx.fewLens` on the posed heads of `figs`), unless `cam` returns `lens` itself. A shot that
throws in `setup`, `cam` or `pose` is logged (`window.__trialErrors`, the console) and the reel goes on: the lens falls
back to a still wide view.

## 2. `ctx`

| Key | What |
| --- | --- |
| `GY`, `FPS` (30), `F` (1/30), `v(x, y, z)`, `T` (three) | basics |
| `scene` | the THREE.Scene: add your own meshes here (a dropped sword's clone, a prop). `ctx.cast.X.parent` is the same scene, in the page and in the probe; either is right |
| `shot` | `{ id, plan: ['f3b', 'f3c'], at, planAt, planEnd, frames, len }`: `at` reel seconds; `planAt`, `planEnd` plan seconds |
| `PT`, `FIELD`, `BANDS`, `HALDOR_KEYS` | the plan's times, places, R5 bands and Haldor's ride (`hammerAnvilPlan.js`, `hammerAnvilShots.js`) |
| `battle` | the battle played once (`cineArmyBattle`): `where(id, s)`, `state(id, s)`, `horseOf(id, s)`, `men`, `arrows`, `downs`, `blows`, `byId(id)` |
| `cast[NAME]` | the full figures (section 3); `horse.HALDOR`, `horse.QC`, `horse.RC`; `seat.HALDOR`, `seat.QC`, `seat.RC` (cineRide mounts: `seat.QC.ride(state, { path, hands: 'left', extra })`) |
| `A`, `S`, `AR`, `R`, `CS`, `SH`, `CAM`, `AB` | the kits: cineActing, cineSwordFight, cineArchery, cineRide, cineCrowdShots, cineShots, cineCamera, cineArmyBattle |
| `lensAt(M, beta, D)` | R5: a lens D m from the band's middle M [x, z] on bearing beta -> [x, z] |
| `mark(M, beta)(s, d)` | R5: a mark s m along the band (+ screen right), d m off it (+ away from the lens) -> [x, z] |
| `bandMarks(band, k)`, `bandCam(band, { at, len, look, dolly, D, up, fov, roll })` | a plan band's marks `{ NAME: { x, z, yaw } }`; its lens (t -> cam) |
| `yawOf(bearing)`, `bearingTo([x, z], [x, z])`, `smooth(a, b, x)`, `clamp`, `lerp` | |
| `stand(name, { x, z, yaw }, q, s)` | stand a figure on a mark in pose `q` (cineActing.resolve: the feet where the stance puts them) |
| `act(name, { x, z, yaw, phase, stride, run }, s, q)` | pose a figure where a route puts it (a `route(...)` sample). **v2:** `phase` and `stride` default to 0 and a `y` in the sample is kept, so an `A.collapse` or `R.unseat` sample can be passed as it is (v1 sent NaN: D3's R11 went black) |
| `route(keys, { leg })` | cineGait.route: `[[s, x, z, { yaw }], ...]` -> s -> `{ x, z, yaw, phase, stride, run }` |
| `poser(name)` | `q => ...`: the pose callback the kits take (`AR.createArcher(fig, { pose })`, `R.createMount`) |
| `rideHaldor(s, extra)` | Haldor on his white horse (1.65) along `HALDOR_KEYS`, his sword arm `extra` (default: carried up before his sword shoulder, the blade up) |
| `assign({ id, side: 'qi' \| 'rd', from, to, hands, extra, keys })` | SETUP ONLY: a battle rider (copy id, e.g. `'qiCav2:3'`) played by a full mount of the pool (QR1-QR5 / RR1-RR3) over [from, to) battle s; its copy is left out; returns `{ rider, horse, path, mount, name }`; drawn every frame by the harness |
| `track(id, a, b)` | a copy's ride keys `[[s, x, z], ...]` from the battle's record |
| `frameFor(name, o)` | cineShots.frameFor on a posed figure (call `posedAt(f)` first in setup) |
| `posedAt(f, st)` | SETUP: pose this shot at frame f (runs your `pose` with the `st` you pass) so a lens can be solved on the figures. **v2:** f is clamped to the shot (v1 ran the next shot's `pose` past the last frame) |
| `fewLens(cam, names, o)` | the few's own lens: `cam` a lens function of plan time t (or one cam); returns t -> the cam with `lens` (fewSharp on the posed faces of `names`; a name not posed is left out). Done for you on `figs`; call it yourself to choose the names or `behind`: `return ctx.fewLens(base, ['RF6', 'RF7'], { behind: 8 })(t)` |
| `headOf(name)` | a posed figure's face point (Vector3) |
| `landingAt(tip, way, tau, down)` | the leg "onto the boards": where a shaft's point is tau s before it reaches `tip` |
| `shaft({ th, tip, way, down, kind: 'board' \| 'body' \| 'snow', part, until })` | SETUP: a scripted shaft: flies on the landing leg, then stands in `part` (a board or chest Object3D) or the snow |
| `skipArrows(fn)` | SETUP: leave out the engine's arrows `fn(a)` says (a shaft of yours takes its place) |
| `burst(at, o)` | snow thrown up at [x, y, z] (a fall, an arrow in the snow) |
| `log(...)` | a line in the build report (`window.__trialReport`) |

## 3. The cast (every arm has the same)

| Names | Who | Holds |
| --- | --- | --- |
| `HALDOR` | Qi's commander, ALWAYS mounted (`rideHaldor`) | golden sword, right hand |
| `QF1`-`QF4` | his guards, on foot | sword right, board left |
| `CAP`, `AR1`-`AR4` | the archers' captain, four archers (hoods trimmed) | CAP a sword only; the archers nothing until `AR.createArcher` gives a bow |
| `RF1`-`RF9`, `TURNER` | raiders on foot | sword right, the game's shield left (`props.shield.userData.face` = 0.185) |
| `QC`, `RC` | the champions, with `horse.QC` (1.42, gray) and `horse.RC` (1.22, chestnut) | QC sword right; RC sword right and board in his left fist |
| `QR1`-`QR5`, `RR1`-`RR3` | the pool of full mounts (`assign`) | sword right, reins left |
| `D1q`/`D1r`, `D2q`/`D2r`, `D3q`/`D3r` | the close fights' pairs (Qi: sword right, board left; raider: sword LEFT hand, no board) | |

Every figure has `props.weapon`, `props.tip` (the blade's tip), `props.shield` where it has one, and an acting face.

## 4. The reel and its clocks

| Reel | Plan | Plan s | Frames | Note |
| --- | --- | --- | --- | --- |
| R01 | S01 `plan` | 0.00-2.70 | 81 | big view |
| R02 | S03 `order` | 3.70-5.70 | 60 | |
| R03 | S07 `firstVolley` | 10.00-11.40 | 42 | `arrows: { bows: true }` |
| R04 | S10 `volleyLands` | 13.50-15.10 | 48 | `arrows: { land: 'first' }` |
| R05 | S15 `champPass` | 19.10-19.70 | 18 | |
| R06 | S16 `champFall` | 19.70-20.70 | 30 | |
| R07 | S17 `hammerCharge` | 20.70-21.60 | 27 | |
| R08 | S29 `f1a` | 34.50-35.03 | 16 | |
| R09 | S31 `f2a` | 35.57-36.23 | 20 | |
| R10 | S37 + S38 `f3b`, `f3c` | 39.20-40.40 | 36 | slow motion: `s` at 1/5 for 15 frames from `ctx.shot.slow.at` |
| R11 | S41 `saddleCut` | 43.10-44.60 | 45 | |
| R12 | S46 `haldorEnd` | 51.40-54.00 | 78 | |

The battle is played forward once with the plan's script (the champions' pass, the troops' pass, the chase, the five
pairs of the south wing): the copies leave room for every scripted pair and pass, and the shot poses the full figures.

## 5. Faces

`faces` is a list of beats `{ f, who, emotion, look, snap, blink }` (FACIAL_ACTING): `f` the shot's frame; `who` a cast
name; `emotion` one of `calm notice surprise alarm fear resolve fury shout contempt doubt pain smile joy groggy asleep`;
`look` a cast name, `[x, y, z]` (world, y with GY) or `null`; `snap: true` on a cut (f0); `blink: false` inside a blow or
a draw. The harness builds one `faceScript` from every shot's beats and moves the blinks off the close shots.

## 6. A worked example: R01, the big view (S01)

```js
export default {
  id: 'R01', figs: [], big: true,
  cam(ctx, f, t) {
    const w = ctx.CS.turningWide({ at: 0, len: 2.7, centre: [-8, ctx.GY, 20], az: [-52, -30], r: [124, 116], h: [58, 52],
      drift: [3, -4], fov: 46, roll: [-1.5, 1.5] });
    return ctx.CS.deepLens(w(t), ctx.v(-8, ctx.GY + 1, 20), 9);
  },
  pose() {},       // nobody close: the copies stand in their ranks (the harness draws them)
  faces: [],
};
```

A close shot (R5's band) in outline:

```js
const B = { M: [-27.5, 0], beta: 125, D: 7.4 };                 // the plan block's band
export default {
  id: 'R02', figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'], focus: { behind: 9 },
  setup(ctx) { const mk = ctx.mark(B.M, B.beta); return { m: { QF1: mk(-2.5, -.2), QF2: mk(-1.3, .25) /* ... */ } }; },
  cam(ctx, f, t) { const [x, z] = ctx.lensAt(B.M, B.beta, B.D - .03 * f);
    return { pos: ctx.v(x, ctx.GY + .55, z), look: ctx.v(B.M[0], ctx.GY + 1.6, B.M[1]), fov: 40, roll: 0 }; },
  pose(ctx, f, s, st) {
    ctx.rideHaldor(s, {});
    const P = ctx.A.posesFor(ctx.cast.QF1);
    ctx.stand('QF1', { x: st.m.QF1[0], z: st.m.QF1[1], yaw: ctx.yawOf(90) }, P.heroStand, s);   // ... QF2-QF4
  },
  faces: [{ f: 0, who: 'HALDOR', emotion: 'resolve', snap: true, look: [12, 4.6, 6] }],
};
```

## 7. Tools (film/guides/tests/BUILD_TRIALS/tools/)

- **v2:** `node .../tools/probe-cast.mjs <arm> [R02,R12] [--every=3] [--frames=7,16]`: the same shot modules on the REAL cast
  figures (`harness/cast.js`, the page's own) and the game's horses, in node, in about 5 s, no browser. Per frame: each
  figure's face on the picture and its head px; **a head box cut by the frame's edge; a held blade's tip out of the frame
  while its hilt is in; two head boxes overlapping; a horse's head in front of a man's head; a blade or a board inside its
  holder's body (`cineBodies.heldClashes`) or inside a visible horse's body, neck or head; a board's top against its
  holder's shoulder.** As a module, `castProbe({ arm, only, mods })` gives `measure(sh, f)`, `poseAt`, `camAt` and the
  cast, to settle a number in a script of your own (`outputs/build-trials/v2/probes/`). The box probe below is still the
  fast check of runtime errors, the focus count and the events; **a pose, a mark, a contact or a lens is settled on
  probe-cast**, never on the boxes (v1: "the probe's box figures do not predict the cast", every arm).

- `node .../tools/new-arm.mjs <arm>`: the arm's folder, 12 stub shots (a still wide lens), its page.
- `node .../tools/probe.mjs <arm> [R03,R04] [--every=3]`: in node, 5-10 s, no browser, nothing spawned (it runs inside the
  DeepSeek sandbox): runtime errors (with the line in your module), where each of `figs` lands in the frame (x and y from
  -1 to 1, its head in px of 1080), heads overlapping, figures outside the frame or not posed, the lens (where, fov,
  f-number) and each one's blur, the readable count after keepOut (at most 5; 0 in a big view), the plan's events in the
  shot (downs, blows, arrows loosed and landing, `PT` times, R10's slow motion), and three sketches on box figures
  (`outputs/build-trials/<arm>/probe/<id>-fNN.png`: look at them). Run it after every edit. Its figures are boxes: a pose
  that reads on a box can still fail on a cast figure, so the frames of a cycle are the judge.
- `bash .../tools/cycle.sh <arm> [--checks]`: one page hold (about 4 minutes without the checks, 15 with them): bundle,
  load check (`outputs/build-trials/<arm>/load.json`: each shot's runtime errors, draw calls), every frame
  (`frames/frames30/t<ms>.jpg`, reel time), shot sheets (`frames/shots/`, `frames/SHOTS.md`), parity sheets (`parity/`),
  and with `--checks` the fast checks and the focus count (`checks/`). Log: `outputs/build-trials/<arm>/cycle.log`.
- **An agent in the DeepSeek sandbox never runs cycle.sh** (it cannot take a page slot): it deletes `cycle.done`, writes
  `outputs/build-trials/<arm>/cycle.request` (`{}` or `{ "checks": true }`) and waits for `cycle.done` (JSON: `exit`, the
  log, the frames, sheets, parity and checks folders), which `tools/cycle-runner.sh <arm>` writes; the lead runs it.
- `node .../tools/score.mjs <arm>` / `--all`: Q, T and C (`PLAN.md` sections 1 and 7).

## 8. What v2 does for every shot (no call needed)

Each is the answer to a rule break the v1 judges named again and again (`outputs/build-trials/v2/V2.md`).

| What | How | Off |
| --- | --- | --- |
| **A shot's state stays in the shot** | a prop's visibility is put back to what the shot's own `setup` left before each `pose`; a mesh a shot adds to the scene (in `setup` or `pose`) is hidden in every other shot | - |
| **A man who goes down lets go** | from the first frame a figure of `figs` is put down (`harness/cast.js` `downOf`: his chest past 60 degrees AND his hips under 0.65 m, or both feet 0.25 m off the snow: a rider thrown over his croup lets go in the air; a man leaning deep into a cut on his feet keeps his blade; `probe-cast.mjs` prints `DOWN` where it applies), what is still in his hands falls out (`A.dropPath`): a sword along the snow, a board flat. A prop the shot hides itself (its own drop) is left to the shot | `letGo: false` |
| **A fallen man lies on the snow, not in it** | a figure of `figs` whose chest lies past 60 degrees is raised until his head's middle is 0.2 m and his chest's 0.15 m over the snow (v1: the collapse kit put RF5's and TURNER's heads into the ground in every arm: check-film-solids) | - |
| **Nobody's blade in a body or a horse** | after every pose, a figure of `figs` (and every mounted one) whose blade is inside his own legs or body, his own horse (a rider) or any full horse within 3 m (a man on foot: body, neck, head and legs) has his sword arm swung out from the shoulder, 0.07 rad a step, up to 0.7, the first side that clears (his body measured as check-film-bodies does, `cineBodies.heldClashes`; the horses by `propDepth`). Blades only: a braced board is the shot's contact. A figure lying is left to "lets go" | - |
| **What a shot adds to a figure moves** | every piece a shot's `setup` adds under a figure (the archery kit's bow and quiver, a shaft in a board) is kept out of `compactCast` (the kit rewrites a bow's wood and string in place each frame: `cineCompact.js` asks for these to be marked). A precaution: v2check's strings were drawn before it too | - |
| **No copy inside the cast** | every copy within 0.9 m of a full figure on foot, 1.7 m where a horse is one of the two (three points along each horse), 1.5 m of a copy lying dead, is left out of the shot with the keepOut copies | `keepOut: false` |
| **Sparks and chips** | every meeting of a foe's blade with a blade (within 4 cm, both past the first fifth of the blade) or with a board's face, found on the posed figures frame by frame, throws sparks (a flash and white-gold streaks) or wood chips (`harness/sparks.js`, from arm B3's). `load.json`'s report lines name each | `sparks: false` |
| **The faces open to the lens** | in a close shot a look at a figure is cheated 0.7 m toward the lens (FACIAL_ACTING's two-shot cheat, `faceScript.apply`'s `cheat`) | `cheat: false` |
| **Every face of the few exposed** | the look's subject is every figure of `figs` in the picture (v1: `figs[0]` only), and a close shot's fill is the snow's bounce (2.0; natural's dusk 0.65) | `look: { fill: { intensity: x } }` |
| **The copies answer a fall** | the battle's startle reaches 5 m from a man going down (the kit's default 3) | - |
| **The cast in its own module** | `harness/cast.js`: the page and `probe-cast.mjs` build the same figures | - |
