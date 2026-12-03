// R04 · S10 `volleyLands` · 13.50-15.10 s · 48 frames · the volley comes down on five raiders under their boards.
// Model: ARCHERY S4 `rain` (low and oblique to men under boards; shafts slam into the boards, others into the snow).
const MARKS = [[10.41, 28.95], [11.20, 29.94], [12.20, 30.70], [13.23, 31.42], [13.99, 32.45]];
const NAMES = ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'];
const FUP = [2, 6, 0, 4, 8];
const FIVE = ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4'];
const SHAFTS = [
  { f: 10, who: 2, ox: -.11, oz: .19 }, { f: 12, snow: [-1.6, -1.0] }, { f: 14, who: 0, ox: .13, oz: -.16 },
  { f: 17, who: 3, ox: .02, oz: .02 }, { f: 19, snow: [.6, -1.6] }, { f: 21, who: 1, ox: -.11, oz: .19 },
  { f: 24, who: 2, ox: .13, oz: -.16 }, { f: 26, who: 4, chest: true }, { f: 29, snow: [1.9, -.8] },
  { f: 31, who: 0, ox: .02, oz: .02 }, { f: 34, who: 3, ox: -.11, oz: .19 }, { f: 38, snow: [-.4, -2.0] },
  { f: 41, snow: [3.0, .9] },
];
const HITS = [[14, 31], [21], [10, 24], [17, 34], [26]];
export default {
  id: 'R04',
  figs: ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'],
  focus: { behind: 8, keepBehind: 7.5 },
  arrows: { land: 'first' },
  look: { expose: true },
  hide() { return FIVE; },
  setup(ctx) {
    const B = ctx.A, figs = NAMES.map(n => ctx.cast[n]);
    const bases = [
      B.blendPose(B.posesFor(figs[0]).restStand, B.posesFor(figs[0]).shieldBrace, .5, figs[0]),
      B.blendPose(B.posesFor(figs[1]).crouchReady, B.posesFor(figs[1]).shieldBrace, .55, figs[1]),
      B.blendPose(B.posesFor(figs[2]).ready, B.posesFor(figs[2]).shieldBrace, .6, figs[2]),
      B.blendPose(B.posesFor(figs[3]).heroStand, B.posesFor(figs[3]).shieldBrace, .45, figs[3]),
      B.posesFor(figs[4]).shieldBrace,
    ];
    const highs = [
      (() => { const P = B.posesFor(figs[0]); return B.blendPose(P.ready, P.shieldHigh, .85, figs[0]); })(),
      (() => { const P = B.posesFor(figs[1]); return B.blendPose(P.heroStand, P.shieldHigh, .8, figs[1]); })(),
      (() => { const P = B.posesFor(figs[2]); return B.blendPose(P.crouchReady, P.shieldHigh, .75, figs[2]); })(),
      B.posesFor(figs[3]).shieldHigh,
      (() => { const P = B.posesFor(figs[4]); return B.blendPose(P.shieldHigh, P.shieldCrush, .5, figs[4]); })(),
    ];
    const aimed = figs.map((fig, i) => ctx.S.aimBoard(fig, B.addPose(highs[i], { headPitch: .12, twist: .2, headYaw: .15 }), { side: 'L', normal: [0, .85, .52], up: [0, 1, 0] }));
    const idles = B.lineup(5, 3, { bases, kinds: [['shiftFoot', 'glance'], ['hitch', 'chinUp'], ['adjust', 'lookDown'], ['glance', 'heft'], ['chinUp', 'shiftFoot']],
      arms: [[.4, .8], [.5, .4], [.6, .7], [.3, .6], [.5, .5]], carry: [{ L: 'board', R: 'rest' }, { L: 'board', R: 'rest' }, { L: 'board', R: 'rest' }, { L: 'board', R: 'rest' }, { L: 'board', R: 'rest' }] });
    const builders = figs.map((fig, i) => (f, s) => {
      const P = B.posesFor(fig), up = ctx.smooth(FUP[i], FUP[i] + 8, f);
      let q = B.blendPose(idles[i](s), aimed[i], up, fig, true);
      for (const hf of HITS[i]) { const u = s - (13.5 + hf / 30); if (u >= 0 && u < .9) { const e = Math.exp(-7 * u);
        q = B.addPose(q, { lean: -.09 * e, headPitch: -.1 * e, hips: [0, -.03 * e, 0], elbowL: .12 * e }); } }
      if (i === 3) { // RF6: his head turns to the fallen, then he crouches deeper under his board
        const t = ctx.smooth(30, 34, f), k = ctx.smooth(33, 39, f) * .8;
        q = B.addPose(q, { headYaw: .75 * t, twist: .2 * t });
        q = B.blendPose(q, { ...q, legL: P.shieldCrush.legL, legR: P.shieldCrush.legR, kneeL: P.shieldCrush.kneeL, kneeR: P.shieldCrush.kneeR,
          crouch: P.shieldCrush.crouch, armL: P.shieldHigh.armL, elbowL: P.shieldHigh.elbowL, wristL: P.shieldHigh.wristL }, k, fig, true);
      }
      if (i === 2) { // RF7: steady under two shafts, then sinks into a crouch under his board
        const k = ctx.smooth(40, 47, f) * .9;
        q = B.blendPose(q, { ...q, legL: P.shieldCrush.legL, legR: P.shieldCrush.legR, kneeL: P.shieldCrush.kneeL, kneeR: P.shieldCrush.kneeR,
          crouch: P.shieldCrush.crouch, headPitch: (q.headPitch ?? 0) + .22 }, k, fig, true);
      }
      if (i === 4) { // RF5: lowers his board a hand to look; struck on f26
        const k = ctx.smooth(18, 24, f);
        q = B.blendPose(q, { ...q, armL: P.restStand.armL, elbowL: P.restStand.elbowL, wristL: P.restStand.wristL }, .92 * k, fig, true);
        q = B.addPose(q, { headPitch: .18 * k });
      }
      return q;
    });
    const st = { builders };
    // his pose on f25, for the fold to start from
    const q25 = builders[4](25, 13.5 + 25 / 30);
    st.fall5 = B.collapse(figs[4], { at: 14.3667, kind: 'back', from: q25, mark: { x: MARKS[4][0], z: MARKS[4][1], yaw: ctx.yawOf(270), y: ctx.GY }, dir: [.62, -.78], ground: ctx.GY });
    // the shafts: each posed a frame before, then written
    const mk = ctx.mark([12.2, 30.7], 222), impacts = [];
    const way = [.9994, .035];
    SHAFTS.forEach((sp, n) => {
      ctx.posedAt(sp.f - 1, st);
      const down = Math.PI / 4 + (((n * .37) % 1) - .5) * .1;
      const d3 = new ctx.T.Vector3(way[0] * Math.cos(down), -Math.sin(down), way[1] * Math.cos(down)).normalize();
      const th = 13.5 + sp.f / 30;
      if (sp.snow) {
        const [x, z] = mk(sp.snow[0], sp.snow[1]);
        ctx.shaft({ th, tip: ctx.v(x, ctx.GY - .12, z), way, down, kind: 'snow' });
        impacts.push({ t: th, weight: 1, at: [x, ctx.GY, z], dir: [way[0], -1, way[1]], res: 'block' });
      } else if (sp.chest) {
        const fig = figs[sp.who], part = fig.chest, depth = fig.spec.torso.size[2];
        const tip = part.localToWorld(ctx.v(.02, .3, -depth / 2)).addScaledVector(d3, .10);
        ctx.shaft({ th, tip, way, down, kind: 'body', part });
        impacts.push({ t: th, weight: 2, at: [tip.x, tip.y, tip.z], dir: [way[0], -1, way[1]], res: 'hit' });
      } else {
        const fig = figs[sp.who], part = fig.props.shield;
        const tip = part.localToWorld(ctx.v(sp.ox, -.185, sp.oz)).addScaledVector(d3, .035);
        ctx.shaft({ th, tip, way, down, kind: 'board', part });
        impacts.push({ t: th, weight: 1, at: [tip.x, tip.y, tip.z], dir: [way[0], -1, way[1]], res: 'block' });
      }
    });
    st.impacts = impacts;
    ctx.skipArrows(a => a.t0 > 10.3 && a.t0 < 12.4 && (FIVE.includes(a.who) || (a.to && MARKS.some(m => Math.hypot(a.to[0] - m[0], a.to[2] - m[1]) < .8))));
    return st;
  },
  cam(ctx, f, t, st) {
    const k = (t - 13.5) / 1.6;
    const base = ctx.CAM.impactCam(tt => ({ pos: ctx.v(ctx.lerp(8.72, 9.04, k), ctx.GY + ctx.lerp(1.00, 1.24, k), ctx.lerp(34.56, 34.22, k)),
      look: ctx.v(12.20, ctx.GY + 1.3, 30.70), fov: 42, roll: 0 }), st.impacts);
    if (f >= 26) return ctx.fewLens(base, ['RF6', 'RF7', 'RF8', 'RF9'], { behind: 8 })(t);
    return base(t);
  },
  pose(ctx, f, s, st) {
    for (let i = 0; i < 5; i++) {
      const name = NAMES[i];
      if (i === 4 && f >= 26) { const q = st.fall5(s); ctx.poser('RF5')(q); continue; }
      let x = MARKS[i][0], z = MARKS[i][1];
      if (i === 1) { const k = ctx.smooth(33, 40, f); x += .38 * k; z += .1 * k; }
      ctx.stand(name, { x, z, yaw: ctx.yawOf(270) }, st.builders[i](f, s), s);
    }
  },
  faces: [
    { f: 0, who: 'RF5', emotion: 'fear', snap: true, look: [2, 15, 30] },
    { f: 18, who: 'RF5', emotion: 'notice' },
    { f: 27, who: 'RF5', emotion: 'surprise', look: null, blink: false },
    { f: 29, who: 'RF5', emotion: 'pain' },
    { f: 42, who: 'RF5', emotion: 'asleep' },
    { f: 0, who: 'RF6', emotion: 'fear', snap: true },
    { f: 29, who: 'RF6', emotion: 'alarm', look: 'RF5' },
    { f: 38, who: 'RF6', emotion: 'fear' },
    { f: 0, who: 'RF7', emotion: 'fury', snap: true },
    { f: 32, who: 'RF7', emotion: 'shout', look: [-30, 4.6, 30] },
    { f: 0, who: 'RF8', emotion: 'alarm', snap: true },
    { f: 30, who: 'RF8', emotion: 'fear' },
    { f: 0, who: 'RF9', emotion: 'fury', snap: true, look: [2, 15, 30] },
    { f: 33, who: 'RF9', emotion: 'alarm', look: 'RF5' },
  ],
};

