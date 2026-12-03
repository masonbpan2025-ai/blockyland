// R04 · S10 `volleyLands` · 48 frames · the volley comes down on five raiders under their boards (BENCH_ANNOTATED.md R04).
export default {
  id: 'R04',
  figs: ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'],
  focus: { behind: 8, keepBehind: 7.5 },
  arrows: { land: 'first' },
  look: { expose: true },
  hide(ctx) { const out = ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4'];
    for (let i = 21; i <= 68; i++) out.push(`rdInf3:${i}`);   // the two ranks behind read at f/0.48: hidden, the front rank stays
    return out; },
  setup(ctx) {
    const A = ctx.A, S = ctx.S, s0 = ctx.shot.planAt, GY = ctx.GY;
    const names = ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'];
    const marks = [[10.41, 28.95], [11.20, 29.94], [12.20, 30.70], [13.23, 31.42], [13.99, 32.45]];
    const yaw = ctx.yawOf(270);
    const st = { qOf: null, collapse: null, impact: null };
    const figOf = {}, P = {}, bases = [], highs = [], aimed = [], fUp = [2, 6, 0, 4, 8], idles = [];
    for (let i = 0; i < 5; i++) {
      const name = names[i], fig = ctx.cast[name], p = A.posesFor(fig);
      figOf[i] = fig; P[i] = p;
      bases[i] = [A.blendPose(p.restStand, p.shieldBrace, .5, fig), A.blendPose(p.crouchReady, p.shieldBrace, .55, fig), A.blendPose(p.ready, p.shieldBrace, .6, fig), A.blendPose(p.heroStand, p.shieldBrace, .45, fig), p.shieldBrace][i];
      highs[i] = [A.blendPose(p.ready, p.shieldHigh, .85, fig), A.blendPose(p.heroStand, p.shieldHigh, .8, fig), A.blendPose(p.crouchReady, p.shieldHigh, .75, fig), p.shieldHigh, p.shieldHigh][i];
      aimed[i] = S.aimBoard(fig, A.addPose(highs[i], { headPitch: .12, twist: .2, headYaw: .15 }), { side: 'L', normal: [0, .85, .52], up: [0, 1, 0] });
    }
    const kinds = [['shiftFoot', 'glance'], ['hitch', 'chinUp'], ['adjust', 'lookDown'], ['glance', 'heft'], ['chinUp', 'shiftFoot']];
    const arms = [[.4, .8], [.5, .4], [.6, .7], [.3, .6], [.5, .5]];
    const carry = names.map(n => ({ L: 'board', R: 'rest' }));
    idles.push(...A.lineup(5, 3, { bases, kinds, arms, carry }));
    // the hits, for the jolts of the boards and the lens
    const hits = [10, 14, 24, 31].map(f => ({ i: 0, t: 13.5 + f / 30 })).concat([10, 24].map(f => ({ i: 2, t: 13.5 + f / 30 })), [17, 34].map(f => ({ i: 3, t: 13.5 + f / 30 })), [21].map(f => ({ i: 1, t: 13.5 + f / 30 })));
    const box = new Set(['footL', 'footR', 'hips', 'lean', 'spine', 'headPitch']);
    const qOf = (i, f, s) => {
      let q = A.blendPose(idles[i](s), aimed[i], ctx.smooth(fUp[i], fUp[i] + 8, f));
      for (const h of hits) if (h.i === i) { const u = s - h.t; if (u >= 0 && u < .6) { const e = Math.exp(-7 * u); q = A.addPose(q, { lean: -.09 * e, headPitch: -.1 * e, hips: [0, -.03 * e, 0], elbowL: .12 * e }); } }
      if (i === 4) {
        const low = ctx.smooth(17, 19, f) * (1 - ctx.smooth(23, 25, f));
        if (low > 0) { const l = Object.fromEntries(Object.entries({ armL: P[i].shieldBrace.armL, elbowL: P[i].shieldBrace.elbowL, wristL: P[i].shieldBrace.wristL }).filter(([, v]) => v !== undefined)); q = A.blendPose(q, A.addPose({ ...q, ...l }, { headPitch: .18 }), .35 * low); }
      }
      if (i === 3) { // his head turns to the fallen, then down under the board
        q = A.addPose(q, { headYaw: .75 * (ctx.smooth(30, 34, f) - ctx.smooth(39, 44, f)), twist: .2 * (ctx.smooth(30, 34, f) - ctx.smooth(39, 44, f)) });
        const c = .8 * ctx.smooth(33, 39, f);
        if (c > 0) q = A.blendPose(q, { ...q, ...Object.fromEntries(Object.entries(P[i].shieldCrush).filter(([k]) => box.has(k))) }, c);
      }
      if (i === 2) { // steady under two shafts; then down into a crouch under the board
        const c = .9 * ctx.smooth(40, 47, f);
        if (c > 0) q = A.blendPose(q, { ...q, ...Object.fromEntries(Object.entries(P[i].shieldCrush).filter(([k]) => box.has(k))), headPitch: (q.headPitch ?? 0) + .22 }, c);
      }
      return q;
    };
    st.qOf = qOf;
    const from25 = qOf(4, 25, 13.5 + 25 / 30);
    st.collapse = A.collapse(figOf[4], { at: 14.3667, kind: 'fold', from: from25, mark: { x: marks[4][0], z: marks[4][1], yaw, y: GY }, dir: [.62, -.78], ground: GY });
    // the scripted shafts: each posed on the frame before it lands
    const WAY = [.9994, .035], dOf = down => ctx.v(WAY[0] * Math.cos(down), -Math.sin(down), WAY[1] * Math.cos(down)).normalize();
    const mk = ctx.mark([12.2, 30.7], 222);
    const impacts = [];
    const rows = [
      [10, { into: 'board', i: 2, k: 0 }], [12, { into: 'snow', at: [-1.6, -1.0] }], [14, { into: 'board', i: 0, k: 0 }],
      [17, { into: 'board', i: 3, k: 0 }], [19, { into: 'snow', at: [0.6, -1.6] }], [21, { into: 'board', i: 1, k: 0 }],
      [24, { into: 'board', i: 2, k: 1 }], [26, { into: 'chest', i: 4 }], [29, { into: 'snow', at: [1.9, -0.8] }],
      [31, { into: 'board', i: 0, k: 1 }], [34, { into: 'board', i: 3, k: 1 }], [38, { into: 'snow', at: [-0.4, -2.0] }],
      [41, { into: 'snow', at: [3.0, 0.9] }],
    ];
    const offs = [[-.11, .19], [.13, -.16], [.02, .02]];
    for (const [f, o] of rows) {
      ctx.posedAt(f - 1, st);
      const down = Math.PI / 4 + .05 * Math.sin(f * 2.3), d = dOf(down);
      let tip, part = null, kind = o.into;
      if (o.into === 'board') {
        const fig = figOf[o.i]; part = fig.props.shield; part.updateMatrixWorld(true);
        const [ox, oz] = offs[o.k]; tip = part.localToWorld(ctx.v(ox, -.185, oz)).addScaledVector(d, .035);
      } else if (o.into === 'chest') {
        const fig = figOf[o.i], depth = fig.spec?.torso?.size?.[2] ?? .3; part = fig.chest; part.updateMatrixWorld(true);
        tip = part.localToWorld(ctx.v(.02, .3, -depth / 2)).addScaledVector(d, .10);
      } else { const [x, z] = mk(o.at[0], o.at[1]); tip = ctx.v(x, GY - .12, z); kind = 'snow'; }
      ctx.shaft({ th: 13.5 + f / 30, tip, way: WAY, down, kind, part });
      impacts.push({ t: 13.5 + f / 30, weight: o.into === 'chest' ? 2 : 1, at: [tip.x, tip.y, tip.z], dir: [WAY[0], -1, WAY[1]], res: o.into === 'chest' ? 'hit' : 'block' });
    }
    const base = t => { const k = ctx.clamp((t - 13.5) / 1.6), f = (t - 13.5) * 30;
      const D = 5.2 - .48 * k + 1.0 * ctx.smooth(24, 40, f);
      return { pos: ctx.v(12.2 - .819 * D, GY + 1.00 + .24 * k, 30.7 + .574 * D), look: ctx.v(12.20, GY + 1.3, 30.70), fov: 46, roll: 0 }; };
    st.impact = ctx.CAM.impactCam(base, impacts);
    const FIVE = ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4'];
    ctx.skipArrows(a => a.t0 > 10.3 && a.t0 < 12.4 && (FIVE.includes(a.who) || (a.to && marks.some(m => Math.hypot(a.to[0] - m[0], a.to[2] - m[1]) < .8))));
    return st;
  },
  cam(ctx, f, t, st) {
    const base = st.impact(t);
    if (f < 27) return base;
    return ctx.fewLens(base, ['RF5', 'RF6', 'RF7', 'RF8', 'RF9'], { behind: 8 })(t);
  },
  pose(ctx, f, s, st) {
    const GY = ctx.GY, yaw = ctx.yawOf(270);
    for (let i = 0; i < 5; i++) {
      const name = ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'][i];
      if (i === 4 && s >= 14.3667) { const { x, z, yaw, phase = 0, stride = 0, run, ...rest } = st.collapse(s); ctx.act(name, { x, z, yaw, phase, stride, run }, s, rest); continue; }
      const x = i === 1 ? 11.20 + .38 * (ctx.smooth(33, 40, f) - 0) : [10.41, 0, 12.20, 13.23, 13.99][i];
      const z = i === 1 ? 29.94 + .10 * (ctx.smooth(33, 40, f) - 0) : [28.95, 0, 30.70, 31.42, 32.45][i];
      ctx.stand(name, { x, z, yaw }, st.qOf(i, f, s), s);
    }
  },
  faces: [
    { f: 0, who: 'RF5', emotion: 'fear', snap: true, look: [2, 3 + 12, 30] }, { f: 18, who: 'RF5', emotion: 'notice' },
    { f: 27, who: 'RF5', emotion: 'surprise', look: null, blink: false }, { f: 29, who: 'RF5', emotion: 'pain' }, { f: 42, who: 'RF5', emotion: 'asleep' },
    { f: 0, who: 'RF6', emotion: 'fear', snap: true }, { f: 29, who: 'RF6', emotion: 'alarm', look: 'RF5' }, { f: 38, who: 'RF6', emotion: 'fear' },
    { f: 0, who: 'RF7', emotion: 'fury', snap: true }, { f: 32, who: 'RF7', emotion: 'shout', look: [-30, 3 + 1.6, 30] },
    { f: 0, who: 'RF8', emotion: 'alarm', snap: true }, { f: 30, who: 'RF8', emotion: 'fear' },
    { f: 0, who: 'RF9', emotion: 'fury', snap: true, look: [2, 3 + 12, 30] }, { f: 33, who: 'RF9', emotion: 'alarm', look: 'RF5' },
  ],
};
