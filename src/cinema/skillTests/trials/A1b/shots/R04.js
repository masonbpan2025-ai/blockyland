// R04 · S10 `volleyLands` · plan 13.50-15.10 s · 48 frames · the volley comes down on five raiders under their boards (BENCH_ANNOTATED.md R04).
const MEN = [
  { n: 'RF9', m: [10.41, 28.95], up: 2 },
  { n: 'RF8', m: [11.20, 29.94], up: 6 },
  { n: 'RF7', m: [12.20, 30.70], up: 0 },
  { n: 'RF6', m: [13.23, 31.42], up: 4 },
  { n: 'RF5', m: [13.99, 32.45], up: 8 },
];
const FIVE = ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4'];
const WAY = [0.9994, 0.035];
const OFF = [[-.11, .19], [.13, -.16], [.02, .02]];
// the scripted shafts: a board (its k-th shaft), RF5's chest, or the snow (s, d along the band)
const SHAFTS = [
  { f: 10, who: 'RF7', k: 0 }, { f: 12, snow: [-1.6, -1.0] }, { f: 14, who: 'RF9', k: 0 }, { f: 17, who: 'RF6', k: 0 },
  { f: 19, snow: [.6, -1.6] }, { f: 21, who: 'RF8', k: 0 }, { f: 24, who: 'RF7', k: 1 }, { f: 26, who: 'RF5', chest: true },
  { f: 29, snow: [1.9, -.8] }, { f: 31, who: 'RF9', k: 1 }, { f: 34, who: 'RF6', k: 1 }, { f: 38, snow: [-.4, -2.0] }, { f: 41, snow: [3.0, .9] },
];
const DOWNS = [0, .03, -.02, .04, -.04, .01, -.03, .02, .05, -.01, .03, -.05, .02];
const STRUCK = 14.3667;
// (cycle 2: facing the plan's bearing 270 the five showed the lens their profiles and hoods, faces dark under the boards; turned 25 degrees toward the lens, the boards still face the volley's side)
const FACE = 245;

export default {
  id: 'R04', figs: ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'], focus: { behind: 8, keepBehind: 7.5 },
  arrows: { land: 'first' }, look: { expose: true, fill: { intensity: 1.6 } },
  hide() { return FIVE.slice(); },
  setup(ctx) {
    const A = ctx.A, S = ctx.S, v = ctx.v, GY = ctx.GY, at = f => ctx.shot.planAt + f / 30;
    const near = (x, z) => MEN.some(m => Math.hypot(m.m[0] - x, m.m[1] - z) < .8);
    ctx.skipArrows(a => a.t0 > 10.3 && a.t0 < 12.4 && (FIVE.includes(a.who) || (a.to && near(a.to[0], a.to[2]))));
    const P = {}, base = {}, high = {}, aimed = {};
    for (const m of MEN) P[m.n] = A.posesFor(ctx.cast[m.n]);
    const bp = (a, b, k) => A.blendPose(a, b, k);
    base.RF9 = bp(P.RF9.restStand, P.RF9.shieldBrace, .5); high.RF9 = bp(P.RF9.ready, P.RF9.shieldHigh, .85);
    base.RF8 = bp(P.RF8.crouchReady, P.RF8.shieldBrace, .55); high.RF8 = bp(P.RF8.heroStand, P.RF8.shieldHigh, .8);
    base.RF7 = bp(P.RF7.ready, P.RF7.shieldBrace, .6); high.RF7 = bp(P.RF7.crouchReady, P.RF7.shieldHigh, .75);
    base.RF6 = bp(P.RF6.heroStand, P.RF6.shieldBrace, .45); high.RF6 = P.RF6.shieldHigh;
    base.RF5 = P.RF5.shieldBrace; high.RF5 = bp(P.RF5.shieldHigh, P.RF5.shieldCrush, .5);
    for (const m of MEN) aimed[m.n] = S.aimBoard(ctx.cast[m.n], A.addPose(high[m.n], { headPitch: .12, twist: .2, headYaw: .15 }), { side: 'L', normal: [0, .85, .52], up: [0, 1, 0] });
    const idles = A.lineup(5, 3, { bases: MEN.map(m => base[m.n]),
      kinds: [['shiftFoot', 'glance'], ['hitch', 'chinUp'], ['adjust', 'lookDown'], ['glance', 'heft'], ['chinUp', 'shiftFoot']],
      arms: [[.4, .8], [.5, .4], [.6, .7], [.3, .6], [.5, .5]], carry: MEN.map(() => ({ L: 'board', R: 'rest' })) });
    const idle = Object.fromEntries(MEN.map((m, i) => [m.n, idles[i]]));
    // a crouch under the board: the legs and trunk of shieldCrush, the board arm kept where it was aimed
    const crouchOf = (n, k) => { const c = { ...P[n].shieldCrush }; for (const key of ['armL', 'elbowL', 'wristL']) if (aimed[n][key] !== undefined) c[key] = aimed[n][key]; return A.blendPose(aimed[n], c, k); };
    const crouch = { RF6: crouchOf('RF6', .8), RF7: A.addPose(crouchOf('RF7', .9), { headPitch: .22 }) };
    const hits = { RF5: [], RF6: [], RF7: [], RF8: [], RF9: [] };
    for (const sh of SHAFTS) if (sh.who) hits[sh.who].push(at(sh.f));
    const st = { idle, aimed, crouch, hits, P };
    // RF5 before the blow: board up from f8, lowered a hand to look on f18-f24
    { const B5 = P.RF5.shieldBrace, low = { ...aimed.RF5, armL: B5.armL, elbowL: B5.elbowL, ...(B5.wristL !== undefined ? { wristL: B5.wristL } : {}) };
      st.peek5 = S.aimBoard(ctx.cast.RF5, A.addPose(A.blendPose(aimed.RF5, low, .35), { headPitch: .18 }), { side: 'L', normal: [0, .55, .83], up: [0, 1, 0] }); }
    st.rf5 = (f, s) => {
      let q = A.blendPose(idle.RF5(s), aimed.RF5, ctx.smooth(8, 16, f));
      const look = ctx.smooth(18, 24, f);
      if (look > 0) q = A.blendPose(q, st.peek5, look);   // (v2) the rim at his eye level, never below his shoulder
      return q;
    };
    const m5 = MEN[4].m;
    st.fall5 = A.collapse(ctx.cast.RF5, { at: STRUCK, kind: 'fold', from: st.rf5(25, at(25)), mark: { x: m5[0], z: m5[1], yaw: ctx.yawOf(270), y: GY }, dir: [.62, -.78], ground: GY, drop: false });
    // the scripted shafts, each laid on the man as he stands the frame before
    st.impacts = [];
    const markOf = ctx.mark([12.2, 30.7], 222);
    SHAFTS.forEach((sh, i) => {
      const down = sh.chest ? 62 * Math.PI / 180 : Math.PI / 4 + DOWNS[i], d = v(WAY[0] * Math.cos(down), -Math.sin(down), WAY[1] * Math.cos(down)).normalize(), th = at(sh.f);
      let tip, kind = 'snow', part = null;
      if (sh.snow) { const [x, z] = markOf(sh.snow[0], sh.snow[1]); tip = v(x, GY - .12, z); }
      else {
        ctx.posedAt(sh.f - 1, st);
        const fig = ctx.cast[sh.who];
        if (sh.chest) { const depth = (fig.spec?.torso?.size?.[2] ?? .3); tip = fig.chest.localToWorld(v(.02, .3, -depth / 2)).addScaledVector(d, .10); part = fig.chest; kind = 'body'; }
        if (sh.chest) { const box = new ctx.T.Box3().setFromObject(fig.props.shield); let n = 0; for (let k = 0; k <= 12; k++) if (box.containsPoint(tip.clone().addScaledVector(d, -.1 * k))) n++; ctx.log('RF5 shaft: points of its last 1.2 m inside his board box', n, 'of 13'); }
        else { const b = fig.props.shield, [ox, oz] = OFF[sh.k]; tip = b.localToWorld(v(ox, -.185, oz)).addScaledVector(d, .035); part = b; kind = 'board'; }
      }
      ctx.shaft({ th, tip, way: WAY, down, kind, part });
      st.impacts.push({ t: th, weight: sh.chest ? 2 : 1, at: [tip.x, tip.y, tip.z], dir: [WAY[0], -1, WAY[1]], res: sh.chest ? 'hit' : 'block' });
    });
    return st;
  },
  cam(ctx, f, t, st) {
    const G = ctx.GY;
    // (v2) the plan's keys pulled back 1 m along their bearing from f24, fov 51.5, the look 0.4 m left; from f26 the lens 0.3 m up, the look 0.5 m down
    const base = tt => { const ff = (tt - ctx.shot.planAt) * 30, k = ctx.clamp(ff / 47), back = ctx.smooth(24, 40, ff), up = ctx.smooth(26, 40, ff);
      return { pos: ctx.v(8.72 + .32 * k - .669 * back, G + 1.0 + .24 * k + .3 * up, 34.56 - .34 * k + .742 * back), look: ctx.v(11.97, G + 1.3 - .9 * up, 30.37), fov: 51.5, roll: 0 }; };
    const shaken = ctx.CAM.impactCam(base, st?.impacts ?? []);
    if (f >= 27) return ctx.fewLens(shaken, ['RF6', 'RF7', 'RF8', 'RF9'], { behind: 8 })(t);
    return shaken(t);
  },
  pose(ctx, f, s, st) {
    const A = ctx.A, yaw = ctx.yawOf(FACE);
    const jolt = (n, q) => { for (const th of st.hits[n]) { const u = s - th; if (u < 0 || u > .6) continue; const e = Math.exp(-7 * u);
      q = A.addPose(q, { lean: -.09 * e, headPitch: -.1 * e, hips: [0, -.03 * e, 0], elbowL: .12 * e }); } return q; };
    for (const m of MEN) {
      if (m.n === 'RF5') {
        if (s < STRUCK) ctx.stand('RF5', { x: m.m[0], z: m.m[1], yaw: ctx.yawOf(270) }, st.rf5(f, s), s);   // (RF5 keeps 270: turned, he folded toward the lens and out of the frame)
        else ctx.poser('RF5')(st.fall5(s));
        continue;
      }
      let q = A.blendPose(st.idle[m.n](s), st.aimed[m.n], ctx.smooth(m.up, m.up + 8, f));
      let x = m.m[0], z = m.m[1];
      if (m.n === 'RF6') { const k = ctx.smooth(30, 34, f), c = ctx.smooth(33, 39, f); if (c > 0) q = A.blendPose(q, st.crouch.RF6, c); q = A.addPose(q, { headYaw: .75 * k, twist: .2 * k }); }
      if (m.n === 'RF7') { const c = ctx.smooth(40, 47, f); if (c > 0) q = A.blendPose(q, st.crouch.RF7, c); }
      if (m.n === 'RF8') { const k = ctx.smooth(33, 40, f); x += .38 * k; z += .1 * k; }
      ctx.stand(m.n, { x, z, yaw }, jolt(m.n, q), s);
    }
  },
  faces(ctx) {
    const SKY = [4, ctx.GY + 9, 38];   // (cycle 1: looking at the plan's [2, GY + 12, 30] the faces turned away from the lens and read as hoods; this point is up and toward the lens's side, where the volley comes over)
    return [
      { f: 0, who: 'RF5', emotion: 'fear', snap: true, look: SKY },
      { f: 18, who: 'RF5', emotion: 'fear' },
      { f: 26, who: 'RF5', emotion: 'pain', look: null, blink: false },
      { f: 33, who: 'RF5', emotion: 'pain' },
      { f: 42, who: 'RF5', emotion: 'asleep' },
      { f: 0, who: 'RF6', emotion: 'fear', snap: true },
      { f: 27, who: 'RF6', emotion: 'alarm', look: 'RF5' },
      { f: 38, who: 'RF6', emotion: 'fear' },
      { f: 44, who: 'RF6', emotion: 'shout' },
      { f: 0, who: 'RF7', emotion: 'fury', snap: true },
      { f: 28, who: 'RF7', emotion: 'alarm', look: 'RF5' },
      { f: 32, who: 'RF7', emotion: 'shout', look: [-30, ctx.GY + 1.6, 30] },
      { f: 42, who: 'RF7', emotion: 'fury' },
      { f: 0, who: 'RF8', emotion: 'alarm', snap: true },
      { f: 27, who: 'RF8', emotion: 'fear', look: 'RF5' },
      { f: 40, who: 'RF8', emotion: 'alarm' },
      { f: 0, who: 'RF9', emotion: 'fury', snap: true, look: SKY },
      { f: 29, who: 'RF9', emotion: 'alarm', look: 'RF5' },
      { f: 40, who: 'RF9', emotion: 'fear' },
    ];
  },
};
