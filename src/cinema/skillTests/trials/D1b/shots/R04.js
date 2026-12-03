// R04 · S10 `volleyLands` · plan 13.50-15.10 s · 48 frames · the volley comes down on five raiders under their boards.
// Model: ARCHERY S4 `rain`. Marks, lens, boards, shafts and beats: BENCH_ANNOTATED.md's R04 block.
const GY = 3, F = 1 / 30;
const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const L = (a, b, k) => a + (b - a) * k;
const FIVE = ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4'];

export default {
  id: 'R04',
  figs: ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'],
  focus: { behind: 8, keepBehind: 7.5 },
  arrows: { land: 'first' },
  look: { expose: true },
  hide: () => FIVE,
  setup(ctx) {
    const A = ctx.A, S = ctx.S, v = ctx.v, T = ctx.T;
    const names = ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'];
    const mark = { RF9: [10.41, 28.95, 2], RF8: [11.20, 29.94, 6], RF7: [12.20, 30.70, 0], RF6: [13.23, 31.42, 4], RF5: [13.99, 32.45, 8] };
    const kinds = [['shiftFoot', 'glance'], ['hitch', 'chinUp'], ['adjust', 'lookDown'], ['glance', 'heft'], ['chinUp', 'shiftFoot']];
    const arms = [[.4, .8], [.5, .4], [.6, .7], [.3, .6], [.5, .5]];
    const bases = [], highs = [], P = {};
    for (const name of names) {
      const f1 = ctx.cast[name], p = A.posesFor(f1); P[name] = p;
      const base = name === 'RF9' ? A.blendPose(p.restStand, p.shieldBrace, .5, f1)
        : name === 'RF8' ? A.blendPose(p.crouchReady, p.shieldBrace, .55, f1)
        : name === 'RF7' ? A.blendPose(p.ready, p.shieldBrace, .6, f1)
        : name === 'RF6' ? A.blendPose(p.heroStand, p.shieldBrace, .45, f1)
        : p.shieldBrace;
      const high = name === 'RF9' ? A.blendPose(p.ready, p.shieldHigh, .85, f1)
        : name === 'RF8' ? A.blendPose(p.heroStand, p.shieldHigh, .8, f1)
        : name === 'RF7' ? A.blendPose(p.crouchReady, p.shieldHigh, .75, f1)
        : name === 'RF6' ? p.shieldHigh
        : A.blendPose(p.shieldHigh, p.shieldCrush, .5, f1);
      bases.push(base); highs.push(high);
    }
    const lin = A.lineup(5, 3, { bases, kinds, arms, carry: names.map(() => ({ L: 'board', R: 'rest' })) });
    const men = {};
    names.forEach((name, i) => {
      const f1 = ctx.cast[name], aimed = S.aimBoard(f1, A.addPose(highs[i], { headPitch: .12, twist: .2, headYaw: .15 }), { side: 'L', normal: [0, .85, .52], up: [0, 1, 0] });
      men[name] = { f1, P: P[name], aimed, idle: lin[i], up: mark[name][2], x: mark[name][0], z: mark[name][1] };
    });
    // the shafts (frame, into, which of that board's shafts, snow offsets)
    const HITS = [
      { f: 10, who: 'RF7', kind: 'board' }, { f: 12, snow: [-1.6, -1.0] }, { f: 14, who: 'RF9', kind: 'board' },
      { f: 17, who: 'RF6', kind: 'board' }, { f: 19, snow: [.6, -1.6] }, { f: 21, who: 'RF8', kind: 'board' },
      { f: 24, who: 'RF7', kind: 'board' }, { f: 26, who: 'RF5', kind: 'body' }, { f: 29, snow: [1.9, -.8] },
      { f: 31, who: 'RF9', kind: 'board' }, { f: 34, who: 'RF6', kind: 'board' }, { f: 38, snow: [-.4, -2.0] },
      { f: 41, snow: [3.0, .9] },
    ];
    const OFF = [[-.11, .19], [.13, -.16], [.02, .02]];
    const JOLTS = {};
    for (const h of HITS) if (h.kind === 'board') (JOLTS[h.who] ??= []).push(h.f);
    // RF5 lets his board down a hand to look, and is struck on f26
    const qAt = (name, f, s) => {
      const m = men[name];
      let q = f < m.up ? m.idle(s) : A.blendPose(m.idle(s), m.aimed, smooth(m.up, m.up + 8, f));
      let e = 0;
      for (const hf of JOLTS[name] ?? []) { const u = s - (13.5 + hf / 30); if (u >= 0) e = Math.max(e, Math.exp(-7 * u)); }
      if (e > 0) q = A.addPose(q, { lean: -.09 * e, headPitch: -.1 * e, hips: [0, -.03 * e, 0], elbowL: .12 * e });
      if (name === 'RF6') {
        const k = smooth(30, 34, f);
        if (k > 0) q = A.addPose(q, { headYaw: .75 * k, twist: .2 * k });
        const c = smooth(33, 39, f);
        if (c > 0) q = A.blendPose(q, A.blendPose(m.P.shieldCrush, m.P.shieldHigh, .8, m.f1), c * .8);
      }
      if (name === 'RF7' && f >= 40) q = A.blendPose(q, A.addPose(A.blendPose(m.P.crouchReady, m.P.shieldCrush, .9, m.f1), { headPitch: .22 }), smooth(40, 47, f));
      if (name === 'RF5' && f >= 18 && f < 26) {
        const look = { ...q, armL: m.P.shieldBrace.armL, elbowL: m.P.shieldBrace.elbowL, wristL: m.P.shieldBrace.wristL, headPitch: (q.headPitch ?? 0) + .18 };
        q = A.blendPose(q, look, smooth(18, 24, f) * .7);
      }
      return q;
    };
    const fall5 = A.collapse(ctx.cast.RF5, { at: 14.3667, kind: 'fold', from: qAt('RF5', 25, 13.5 + 25 / 30),
      mark: { x: mark.RF5[0], z: mark.RF5[1], yaw: ctx.yawOf(270), y: GY }, dir: [.62, -.78], ground: GY });
    const st = { men, qAt, fall5, HITS, impacts: [], shafts: [], shotShafts: [] };
    // the lens's impacts and the shafts themselves, each measured on the body as it stands the frame before
    const way = [.9994, .035], dirOf = d => v(way[0] * Math.cos(d), -Math.sin(d), way[1] * Math.cos(d)).normalize();
    HITS.forEach((h, i) => {
      const down = Math.PI / 4 + (((i * 37) % 11) / 11 - .5) * .1, d = dirOf(down);
      ctx.posedAt(h.f - 1, st);
      let tip, kind = 'snow', part = null;
      if (h.kind === 'board') {
        const n = (HITS.filter((g, j) => g.who === h.who && g.kind === 'board' && j < i)).length;
        const [ox, oz] = OFF[n % OFF.length], board = ctx.cast[h.who].props.shield;
        board.updateMatrixWorld(true);
        tip = board.localToWorld(v(ox, -.185, oz)).addScaledVector(d, .035);
        kind = 'board'; part = board;
      } else if (h.kind === 'body') {
        const fig = ctx.cast.RF5, depth = fig.spec.torso.size[2], chest = fig.chest;
        chest.updateMatrixWorld(true);
        tip = chest.localToWorld(v(.02, .3, -depth / 2)).addScaledVector(d, .10);
        kind = 'body'; part = chest;
      } else {
        const [x, z] = ctx.mark([12.2, 30.7], 222)(h.snow[0], h.snow[1]);
        tip = v(x, GY - .12, z);
      }
      ctx.shaft({ th: 13.5 + h.f / 30, tip, way, down, kind, part });
      st.shotShafts.push({ f: h.f, tip: [tip.x, tip.y, tip.z] });
      st.impacts.push({ t: 13.5 + h.f / 30, weight: h.kind === 'body' ? 2 : 1, at: [tip.x, tip.y, tip.z], dir: [way[0], -1, way[1]], res: h.kind === 'body' ? 'hit' : 'block' });
    });
    ctx.skipArrows(a => a.t0 > 10.3 && a.t0 < 12.4 && (FIVE.includes(a.who) || (a.to && [mark.RF5, mark.RF6, mark.RF7, mark.RF8, mark.RF9].some(mm => Math.hypot(a.to[0] - mm[0], a.to[2] - mm[1]) < .8))));
    return st;
  },
  cam(ctx, f, t, st) {
    const k = f / 47;
    const lens = () => ({
      pos: ctx.v(L(8.72, 9.04, k), ctx.GY + L(1.00, 1.24, k), L(34.56, 34.22, k)),
      look: ctx.v(12.20, ctx.GY + 1.3, 30.70), fov: 42, roll: 0,
    });
    const base = ctx.CAM.impactCam(lens, st.impacts ?? []);
    if (f >= 26) return ctx.fewLens(base, ['RF6', 'RF7', 'RF8', 'RF9'], { behind: 8 })(t);
    return base(t);
  },
  pose(ctx, f, s, st) {
    const draw = (name, q, at) => { const { x, z, yaw, ...rest } = q; ctx.act(name, { x: x ?? at[0], z: z ?? at[1], yaw: yaw ?? ctx.yawOf(270), phase: 0, stride: 0 }, s, rest); };
    for (const name of ['RF9', 'RF8', 'RF7', 'RF6']) {
      const m = st.men[name];
      let x = m.x, z = m.z;
      if (name === 'RF8') { const k = smooth(33, 40, f); x += .38 * k; z += .1 * k; }
      draw(name, { ...st.qAt(name, f, s), x, z, yaw: ctx.yawOf(270) }, [x, z]);
    }
    if (f < 26) draw('RF5', { ...st.qAt('RF5', f, s), x: st.men.RF5.x, z: st.men.RF5.z, yaw: ctx.yawOf(270) }, [st.men.RF5.x, st.men.RF5.z]);
    else draw('RF5', st.fall5(s), [st.men.RF5.x, st.men.RF5.z]);
  },
  faces: [
    { f: 0, who: 'RF5', emotion: 'fear', snap: true, look: [2, 3 + 12, 30] },
    { f: 18, who: 'RF5', emotion: 'notice' },
    { f: 27, who: 'RF5', emotion: 'surprise', look: null, blink: false },
    { f: 29, who: 'RF5', emotion: 'pain' },
    { f: 42, who: 'RF5', emotion: 'asleep' },
    { f: 0, who: 'RF6', emotion: 'fear', snap: true },
    { f: 29, who: 'RF6', emotion: 'alarm', look: 'RF5' },
    { f: 38, who: 'RF6', emotion: 'fear' },
    { f: 0, who: 'RF7', emotion: 'fury', snap: true },
    { f: 32, who: 'RF7', emotion: 'shout', look: [-30, 3 + 1.6, 30] },
    { f: 0, who: 'RF8', emotion: 'alarm', snap: true },
    { f: 30, who: 'RF8', emotion: 'fear' },
    { f: 0, who: 'RF9', emotion: 'fury', snap: true, look: [2, 3 + 12, 30] },
    { f: 33, who: 'RF9', emotion: 'alarm', look: 'RF5' },
  ],
};
