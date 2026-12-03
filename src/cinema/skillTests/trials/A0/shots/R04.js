// R04 · S10 `volleyLands` · the volley comes down on five raiders under their boards (BENCH_ANNOTATED.md R04).
import { line, leftArm } from '../util.js';
const MEN = [
  { name: 'RF9', m: [10.41, 28.95], up: 2 },
  { name: 'RF8', m: [11.20, 29.94], up: 6 },
  { name: 'RF7', m: [12.20, 30.70], up: 0 },
  { name: 'RF6', m: [13.23, 31.42], up: 4 },
  { name: 'RF5', m: [13.99, 32.45], up: 8 },
];
const FIVE = ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4'];
// the scripted shafts: [frame, into, snow mark (s, d)]
const SHAFTS = [[10, 'RF7'], [12, 'snow', [-1.6, -1.0]], [14, 'RF9'], [17, 'RF6'], [19, 'snow', [.6, -1.6]], [21, 'RF8'], [24, 'RF7'],
  [26, 'chest'], [29, 'snow', [1.9, -.8]], [31, 'RF9'], [34, 'RF6'], [38, 'snow', [-.4, -2.0]], [41, 'snow', [3.0, .9]]];
const OFFS = [[-.11, .19], [.13, -.16], [.02, .02]];
const WAY = [.9994, .035];
const LEGS = p => Object.fromEntries(Object.entries(p).filter(([k]) => /^(foot|hips|leg|knee|crouch|ankle)/.test(k) || k === 'lean' || k === 'spine'));
export default {
  id: 'R04', figs: ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'], focus: { behind: 8, keepBehind: 7.5 },
  arrows: { land: 'first' }, look: { expose: true },
  setup(ctx) {
    const { A, S, GY } = ctx, planAt = ctx.shot.planAt, sOf = f => planAt + f / 30;
    ctx.skipArrows(a => a.t0 > 10.3 && a.t0 < 12.4 && (FIVE.includes(a.who) || (a.to && MEN.some(m => Math.hypot(m.m[0] - a.to[0], m.m[1] - a.to[2]) < .8))));
    const P = {}, aimed = {}, crush = {}, hits = {};
    const spec = {
      RF9: p => [A.blendPose(p.restStand, p.shieldBrace, .5), A.blendPose(p.ready, p.shieldHigh, .85)],
      RF8: p => [A.blendPose(p.crouchReady, p.shieldBrace, .55), A.blendPose(p.heroStand, p.shieldHigh, .8)],
      RF7: p => [A.blendPose(p.ready, p.shieldBrace, .6), A.blendPose(p.crouchReady, p.shieldHigh, .75)],
      RF6: p => [A.blendPose(p.heroStand, p.shieldBrace, .45), p.shieldHigh],
      RF5: p => [p.shieldBrace, A.blendPose(p.shieldHigh, p.shieldCrush, .5)],
    };
    const bases = [];
    for (const m of MEN) {
      const fig = ctx.cast[m.name], p = A.posesFor(fig), [base, high] = spec[m.name](p);
      P[m.name] = p; bases.push(base);
      aimed[m.name] = S.aimBoard(fig, A.addPose(high, { headPitch: .12, twist: .2, headYaw: .4 }), { side: 'L', normal: [0, .85, .52], up: [0, 1, 0] });
      crush[m.name] = { ...aimed[m.name], ...LEGS(p.shieldCrush) };
      hits[m.name] = SHAFTS.filter(x => x[1] === m.name).map(x => sOf(x[0]));
    }
    const idles = A.lineup(5, 3, { bases, kinds: [['shiftFoot', 'glance'], ['hitch', 'chinUp'], ['adjust', 'lookDown'], ['glance', 'heft'], ['chinUp', 'shiftFoot']],
      arms: [[.4, .8], [.5, .4], [.6, .7], [.3, .6], [.5, .5]], carry: MEN.map(() => ({ L: 'board', R: 'rest' })) });
    const IDLE = Object.fromEntries(MEN.map((m, i) => [m.name, idles[i]]));
    const st = { aimed, crush, hits, IDLE, P };
    // RF5's standing pose (before the blow), then his collapse from his pose at f25
    const fig5 = ctx.cast.RF5, low5 = { ...aimed.RF5, ...leftArm(P.RF5.shieldBrace) };
    st.stand5 = (s, f) => {
      let q = A.blendPose(IDLE.RF5(s), aimed.RF5, ctx.smooth(8, 16, f)); const k = .7 * ctx.smooth(18, 24, f);
      if (k > 0) q = A.addPose(A.blendPose(q, low5, k), { headPitch: .18 * k / .7 });
      return q;
    };
    st.fall5 = A.collapse(fig5, { at: 14.3667, kind: 'back', from: st.stand5(sOf(25), 25), mark: { x: MEN[4].m[0], z: MEN[4].m[1], yaw: ctx.yawOf(270), y: GY }, dir: [.62, -.78], ground: GY, drop: false });
    // the shafts: each from the pose on the frame before its arrival
    const nb = {};
    for (const [f, into, mk] of SHAFTS) {
      const th = sOf(f), down = Math.PI / 4 + .05 * Math.sin(f * 2.3);
      const d = ctx.v(WAY[0] * Math.cos(down), -Math.sin(down), WAY[1] * Math.cos(down)).normalize();
      if (into === 'snow') {
        const [x, z] = ctx.mark([12.2, 30.7], 222)(mk[0], mk[1]);
        ctx.shaft({ th, tip: ctx.v(x, GY - .12, z), way: WAY, down, kind: 'snow' });
        continue;
      }
      ctx.posedAt(f - 1, st);
      if (into === 'chest') {
        const ch = ctx.cast.RF5.chest, depth = ctx.cast.RF5.spec?.torso?.size?.[2] ?? .3; ch.updateMatrixWorld(true);
        const tip = ch.localToWorld(ctx.v(.02, .3, -depth / 2)).addScaledVector(d, .10);
        ctx.shaft({ th, tip, way: WAY, down, kind: 'body', part: ch });
        continue;
      }
      const k = nb[into] = (nb[into] ?? -1) + 1, board = ctx.cast[into].props.shield; board.updateMatrixWorld(true);
      const tip = board.localToWorld(ctx.v(OFFS[k][0], -.185, OFFS[k][1])).addScaledVector(d, .035);
      ctx.shaft({ th, tip, way: WAY, down, kind: 'board', part: board });
    }
    // the lens
    const imp = SHAFTS.map(([f, into, mk]) => {
      if (into === 'snow') { const [x, z] = ctx.mark([12.2, 30.7], 222)(mk[0], mk[1]); return { t: sOf(f), weight: 1, at: [x, GY, z], dir: [WAY[0], -1, WAY[1]], res: 'block' }; }
      const nm = into === 'chest' ? 'RF5' : into, m = MEN.find(x => x.name === nm).m;
      return { t: sOf(f), weight: into === 'chest' ? 2 : 1, at: [m[0], GY + 1.7, m[1]], dir: [WAY[0], -1, WAY[1]], res: into === 'chest' ? 'hit' : 'block' };
    });
    const raw = t => { const f = (t - planAt) * 30; return { pos: line(ctx, [8.72, 1.0, 34.56], [9.04, 1.24, 34.22], 47, f), look: ctx.v(12.2, GY + 1.3, 30.7), fov: 42, roll: 0 }; };
    st.base = ctx.CAM.impactCam(raw, imp);
    return st;
  },
  hide() { return FIVE; },
  cam(ctx, f, t, st) {
    if (f >= 27) { st.late ??= ctx.fewLens(st.base, ['RF6', 'RF7', 'RF8', 'RF9'], { behind: 8 }); return st.late(t); }
    return st.base(t);
  },
  pose(ctx, f, s, st) {
    const { A } = ctx, yaw = ctx.yawOf(270);
    const jolt = (name, q) => {
      for (const h of st.hits[name]) { const u = s - h; if (u >= 0 && u < .6) { const e = Math.exp(-7 * u); q = A.addPose(q, { lean: -.09 * e, headPitch: -.1 * e, hips: [0, -.03 * e, 0], elbowL: .12 * e }); } }
      return q;
    };
    for (const m of MEN) {
      if (m.name === 'RF5') {
        if (s < 14.3667) ctx.stand('RF5', { x: m.m[0], z: m.m[1], yaw }, st.stand5(s, f), s);
        else ctx.poser('RF5')(st.fall5(s));
        const w = ctx.cast.RF5.props.weapon; if (w) w.visible = f < 30;
        continue;
      }
      let q = A.blendPose(st.IDLE[m.name](s), st.aimed[m.name], ctx.smooth(m.up, m.up + 8, f));
      let mark = { x: m.m[0], z: m.m[1], yaw };
      if (m.name === 'RF6') {
        q = A.blendPose(q, st.crush.RF6, .8 * ctx.smooth(33, 39, f));
        const k = ctx.smooth(30, 34, f); if (k > 0) q = A.addPose(q, { headYaw: .75 * k, twist: .2 * k });
      }
      if (m.name === 'RF7') { const k = ctx.smooth(40, 47, f); if (k > 0) q = A.addPose(A.blendPose(q, st.crush.RF7, .9 * k), { headPitch: .22 * k }); }
      if (m.name === 'RF8') {
        const k = ctx.smooth(33, 40, f); mark = { x: m.m[0] + .38 * k, z: m.m[1] + .1 * k, yaw };
        if (k > 0 && k < 1) q = A.addPose(q, { lean: -.05 * Math.sin(Math.PI * k) });
      }
      ctx.stand(m.name, mark, jolt(m.name, q), s);
    }
  },
  faces(ctx) {
    const G = ctx.GY, SKY = [3, G + 10, 37];   // (the plan's [2, GY + 12, 30] turned their faces from the lens: the arrows' sky toward the lens's side)
    return [
      { f: 0, who: 'RF5', emotion: 'fear', snap: true, look: SKY }, { f: 18, who: 'RF5', emotion: 'notice' }, { f: 27, who: 'RF5', emotion: 'surprise', look: null, blink: false },
      { f: 29, who: 'RF5', emotion: 'pain' }, { f: 42, who: 'RF5', emotion: 'asleep' },
      { f: 0, who: 'RF6', emotion: 'fear', snap: true, look: SKY }, { f: 29, who: 'RF6', emotion: 'alarm', look: 'RF5' }, { f: 38, who: 'RF6', emotion: 'fear' },
      { f: 0, who: 'RF7', emotion: 'fury', snap: true, look: SKY }, { f: 32, who: 'RF7', emotion: 'shout', look: [-30, G + 1.6, 30] },
      { f: 0, who: 'RF8', emotion: 'alarm', snap: true, look: SKY }, { f: 30, who: 'RF8', emotion: 'fear' },
      { f: 0, who: 'RF9', emotion: 'fury', snap: true, look: SKY }, { f: 33, who: 'RF9', emotion: 'alarm', look: 'RF5' },
    ];
  },
};
