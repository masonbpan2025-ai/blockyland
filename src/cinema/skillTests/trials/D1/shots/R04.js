// R04 · S10 `volleyLands` · 48 frames · the volley comes down on five raiders under their boards (BENCH_ANNOTATED.md R04).
// Five boards go up over eight frames; shafts slam into boards and snow (RF5's chest on f26); each man answers on his own
// frame and RF5 folds where he stands.
const NAMES = ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'];
const MARK = { RF9: [10.41, 28.95], RF8: [11.20, 29.94], RF7: [12.20, 30.70], RF6: [13.23, 31.42], RF5: [13.99, 32.45] };
const FUP = { RF7: 0, RF9: 2, RF6: 4, RF8: 6, RF5: 8 };
const OFFS = [[-.11, .19], [.13, -.16], [.02, .02]];
const SHAFTS = [
  { f: 10, who: 'RF7', board: 0 }, { f: 12, snow: [-1.6, -1.0] },
  { f: 14, who: 'RF9', board: 0 }, { f: 17, who: 'RF6', board: 0 },
  { f: 19, snow: [.6, -1.6] }, { f: 21, who: 'RF8', board: 0 },
  { f: 24, who: 'RF7', board: 1 }, { f: 26, who: 'RF5', chest: true },
  { f: 29, snow: [1.9, -.8] }, { f: 31, who: 'RF9', board: 1 },
  { f: 34, who: 'RF6', board: 1 }, { f: 38, snow: [-.4, -2.0] },
  { f: 41, snow: [3.0, .9] },
];
const FIVE = ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4'];

export default {
  id: 'R04',
  figs: NAMES,
  focus: { behind: 8, keepBehind: 7.5 },
  arrows: { land: 'first' },
  look: { expose: true },

  hide() { return [...FIVE]; },

  setup(ctx) {
    const A = ctx.A, P = {}, aimed = {}, bases = {}, idles = {}, fUp = { ...FUP };
    const baseSpec = {
      RF9: (p) => A.blendPose(p.restStand, p.shieldBrace, .5, ctx.cast.RF9),
      RF8: (p) => A.blendPose(p.crouchReady, p.shieldBrace, .55, ctx.cast.RF8),
      RF7: (p) => A.blendPose(p.ready, p.shieldBrace, .6, ctx.cast.RF7),
      RF6: (p) => A.blendPose(p.heroStand, p.shieldBrace, .45, ctx.cast.RF6),
      RF5: (p) => p.shieldBrace,
    };
    const highSpec = {
      RF9: (p) => A.blendPose(p.ready, p.shieldHigh, .85, ctx.cast.RF9),
      RF8: (p) => A.blendPose(p.heroStand, p.shieldHigh, .8, ctx.cast.RF8),
      RF7: (p) => A.blendPose(p.crouchReady, p.shieldHigh, .75, ctx.cast.RF7),
      RF6: (p) => p.shieldHigh,
      RF5: (p) => A.blendPose(p.shieldHigh, p.shieldCrush, .5, ctx.cast.RF5),
    };
    const kinds = [['shiftFoot', 'glance'], ['hitch', 'chinUp'], ['adjust', 'lookDown'], ['glance', 'heft'], ['chinUp', 'shiftFoot']];
    const arms = [[.4, .8], [.5, .4], [.6, .7], [.3, .6], [.5, .5]];
    for (let i = 0; i < NAMES.length; i++) {
      const name = NAMES[i], fig = ctx.cast[name], poses = A.posesFor(fig);
      P[name] = poses;
      bases[name] = baseSpec[name](poses);
      const high = highSpec[name](poses);
      aimed[name] = ctx.S.aimBoard(fig, A.addPose(high, { headPitch: .12, twist: .2, headYaw: .15 }), { side: 'L', normal: [0, .85, .52], up: [0, 1, 0] });
    }
    const line = A.lineup(5, 3, { bases: NAMES.map(n => bases[n]), kinds, arms, carry: NAMES.map(() => ({ L: 'board', R: 'rest' })) });
    NAMES.forEach((n, i) => { idles[n] = line[i]; });
    const st = { P, aimed, idles, fUp, hits: [], collapse: null, mark: { ...MARK }, q };

    function q(i, f, s, st) {
      const name = NAMES[i], fig = ctx.cast[name], poses = P[name];
      let q = A.blendPose(st.idles[name](s), st.aimed[name], ctx.smooth(st.fUp[name], st.fUp[name] + 8, f), fig);
      if (name === 'RF5' && f >= 18) q = A.blendPose(q, A.addPose(q, { armL: poses.shieldBrace.armL, elbowL: poses.shieldBrace.elbowL, wristL: poses.shieldBrace.wristL, headPitch: .18 }), .7 * ctx.smooth(18, 24, f), fig);
      if (name === 'RF6') {
        q = A.addPose(q, { headYaw: .75 * ctx.smooth(30, 34, f), twist: .2 * ctx.smooth(30, 34, f) });
        const cr = { ...poses.shieldCrush, armL: poses.shieldHigh.armL, elbowL: poses.shieldHigh.elbowL, wristL: poses.shieldHigh.wristL };
        q = A.blendPose(q, cr, .8 * ctx.smooth(33, 39, f), fig);
      }
      if (name === 'RF7') q = A.blendPose(q, { ...poses.shieldCrush, armL: poses.shieldHigh.armL, elbowL: poses.shieldHigh.elbowL, wristL: poses.shieldHigh.wristL, headPitch: (q.headPitch ?? 0) + .22 }, .9 * ctx.smooth(40, 47, f), fig);
      if (name === 'RF8') { const k = ctx.smooth(33, 40, f); st.mark.RF8 = [MARK.RF8[0] + .38 * k, MARK.RF8[1] + .1 * k]; }
      for (const h of st.hits) if (h.who === name && h.board) { const u = s - h.t; if (u >= 0) { const e = Math.exp(-7 * u); q = A.addPose(q, { lean: -.09 * e, headPitch: -.1 * e, hips: [0, -.03 * e, 0], elbowL: .12 * e }); } }
      return q;
    }
    st.q = q;

    // --- the shafts: pose the frame before each, so the tip is in the part as it is on the arrival
    const impacts = [];
    for (const sp of SHAFTS) {
      ctx.posedAt(sp.f - 1, st);
      const way = [.9994, .035], down = Math.PI / 4 + (((sp.f * 7) % 3) - 1) * .02;
      const d = ctx.v(way[0] * Math.cos(down), -Math.sin(down), way[1] * Math.cos(down)).normalize();
      let tip, part = null, kind = 'snow', res = 'block', weight = 1;
      if (sp.who && sp.board !== undefined) {
        const fig = ctx.cast[sp.who], n = (st.hitN?.[sp.who] ?? 0); st.hitN = { ...(st.hitN ?? {}), [sp.who]: n + 1 };
        const [ox, oz] = OFFS[n % OFFS.length], board = fig.props.shield;
        board.updateMatrixWorld(true);
        tip = board.localToWorld(ctx.v(ox, -.185, oz)).addScaledVector(d, .035);
        part = board; kind = 'board';
      } else if (sp.chest) {
        const fig = ctx.cast[sp.who], depth = fig.spec?.torso?.size?.[2] ?? .3;
        const chest = fig.chest; chest.updateMatrixWorld(true);
        tip = chest.localToWorld(ctx.v(.02, .3, -depth / 2)).addScaledVector(d, .10);
        part = chest; kind = 'body'; res = 'hit'; weight = 2;
      } else {
        const [x, z] = ctx.mark([12.2, 30.7], 222)(sp.snow[0], sp.snow[1]);
        tip = ctx.v(x, ctx.GY - .12, z);
      }
      ctx.shaft({ th: ctx.shot.planAt + sp.f / 30, tip, way, down, kind, part, until: 99 });
      const hit = { t: ctx.shot.planAt + sp.f / 30, who: sp.who, board: !!part && !!sp.board, chest: !!sp.chest };
      st.hits.push(hit);
      impacts.push({ t: hit.t, weight, at: [tip.x, tip.y, tip.z], dir: [way[0], -1, way[1]], res });
    }
    // --- RF5 goes down where he stands (from his own pose at f25)
    const s25 = ctx.shot.planAt + 25 / 30;
    const from = q(NAMES.indexOf('RF5'), 25, s25, { ...st, hits: st.hits.filter(h => h.t <= s25) });
    const fig5 = ctx.cast.RF5;
    const cf = A.collapse(fig5, { at: 14.3667, kind: 'fold', from, mark: { x: MARK.RF5[0], z: MARK.RF5[1], yaw: ctx.yawOf(270), y: ctx.GY }, dir: [.62, -.78], ground: ctx.GY });
    st.fall = cf; ctx.log('collapse', typeof cf, typeof st.q);

    ctx.skipArrows(a => a.t0 > 10.3 && a.t0 < 12.4 && (FIVE.includes(a.who) || (a.to && NAMES.some(n => Math.hypot(a.to[0] - MARK[n][0], a.to[2] - MARK[n][1]) < .8))));
    st.impacts = impacts;
    return st;
  },

  cam(ctx, f, t, st) {
    const k = f / 47;
    const base = () => ({ pos: ctx.v(8.72 + .32 * k, ctx.GY + 1.00 + .24 * k, 34.56 - .34 * k), look: ctx.v(12.20, ctx.GY + 1.3, 30.70), fov: 42, roll: 0 });
    const cam = ctx.CAM.impactCam(base, st.impacts);
    if (f < 27) return cam(t);
    return ctx.fewLens(cam, ['RF6', 'RF7', 'RF8', 'RF9'], { behind: 8 })(t);
  },

  pose(ctx, f, s, st) {
    for (let i = 0; i < NAMES.length; i++) {
      const name = NAMES[i];
      if (name !== 'RF5') ctx.stand(name, { x: st.mark[name][0], z: st.mark[name][1], yaw: ctx.yawOf(270) }, st.q(i, f, s, st), s);
    }
    const q5 = s >= 14.3667 && st.fall ? st.fall(s) : { ...st.q(4, f, s, st), x: MARK.RF5[0], z: MARK.RF5[1], yaw: ctx.yawOf(270), y: ctx.GY };
    ctx.poser('RF5')(q5);
    if (f >= 30) { const w = ctx.cast.RF5.props.weapon; if (w) w.visible = false; }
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
