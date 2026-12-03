// R04 · S10 `volleyLands` · plan 13.50-15.10 s · 48 frames · the volley comes down on five raiders under their boards.
// The boards go up over eight frames from f0-f8, the shafts are scripted and stay in the boards (the harness draws them
// from the moment they arrive), RF5 takes one in the chest at f26 and folds where he stands.
const PI = Math.PI;
const DOWN = PI / 4;
const WAY = [0.9994, 0.035];
const SMOOTH = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const ORDER = ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'];
const MARK = { RF9: [9.96, 28.51], RF8: [10.95, 29.75], RF7: [12.20, 30.70], RF6: [13.49, 31.60], RF5: [14.44, 32.89] };
const FUP = { RF9: 2, RF8: 6, RF7: 0, RF6: 4, RF5: 8 };
const BOARD_HITS = { RF9: [[14, 0], [31, 1]], RF8: [[21, 0]], RF7: [[10, 0], [24, 1]], RF6: [[17, 0], [34, 1]], RF5: [] };
const OFF = [[-.11, .19], [.13, -.16], [.02, .02]];

export default {
  id: 'R04',
  figs: ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'],
  focus: { behind: 8, keepBehind: 7.5 },
  arrows: { land: 'first' },
  look: { expose: true },

  hide() { return ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4']; },

  setup(ctx) {
    const st = { aimed: {}, bases: {}, high: {}, idles: {}, hitTimes: BOARD_HITS, chestAt: 26, impacts: [] };
    const bases = [], highs = [], arms = [], carries = [];
    const kinds = [['shiftFoot', 'glance'], ['hitch', 'chinUp'], ['adjust', 'lookDown'], ['glance', 'heft'], ['chinUp', 'shiftFoot']];
    ORDER.forEach((n, i) => {
      const fig = ctx.cast[n], P = ctx.A.posesFor(fig);
      const base = [
        ctx.A.blendPose(P.restStand, P.shieldBrace, .5),
        ctx.A.blendPose(P.crouchReady, P.shieldBrace, .55),
        ctx.A.blendPose(P.ready, P.shieldBrace, .6),
        ctx.A.blendPose(P.heroStand, P.shieldBrace, .45),
        P.shieldBrace,
      ][i];
      const high = [
        ctx.A.blendPose(P.ready, P.shieldHigh, .85),
        ctx.A.blendPose(P.heroStand, P.shieldHigh, .8),
        ctx.A.blendPose(P.crouchReady, P.shieldHigh, .75),
        P.shieldHigh,
        ctx.A.blendPose(P.shieldHigh, P.shieldCrush, .5),
      ][i];
      const aim = ctx.S.aimBoard(fig, ctx.A.addPose(high, { headPitch: .12, twist: .2, headYaw: .15 }), { side: 'L', normal: [0, .85, .52], up: [0, 1, 0] });
      bases.push(base); highs.push(high); arms.push([[.4, .8], [.5, .4], [.6, .7], [.3, .6], [.5, .5]][i]); carries.push({ L: 'board', R: 'rest' });
      st.aimed[n] = aim; st.bases[n] = base; st.high[n] = high;
    });
    const line = ctx.A.lineup(5, 3, { bases, kinds, arms, carry: carries });
    ORDER.forEach((n, i) => { st.idles[n] = line[i]; });

    const d = ctx.v(WAY[0] * Math.cos(DOWN), -Math.sin(DOWN), WAY[1] * Math.cos(DOWN)).normalize();

    // the scripted shafts, each aimed on the frame before it arrives, on the posed figure of that frame
    const defs = [
      { f: 10, n: 'RF7', board: 0 }, { f: 12, snow: [-1.6, -1.0] }, { f: 14, n: 'RF9', board: 0 },
      { f: 17, n: 'RF6', board: 0 }, { f: 19, snow: [0.6, -1.6] }, { f: 21, n: 'RF8', board: 0 },
      { f: 24, n: 'RF7', board: 1 }, { f: 26, n: 'RF5', chest: true }, { f: 29, snow: [1.9, -0.8] },
      { f: 31, n: 'RF9', board: 1 }, { f: 34, n: 'RF6', board: 1 }, { f: 38, snow: [-0.4, -2.0] },
      { f: 41, snow: [3.0, 0.9] },
    ];
    for (const o of defs) {
      if (o.n !== 'RF5') ctx.posedAt(o.f - 1, st);
      else ctx.posedAt(25, st);
      const th = 13.5 + o.f / 30;
      let tip, kind, part;
      if (o.snow) { const m = ctx.mark([12.2, 30.7], 222)(o.snow[0], o.snow[1]); tip = ctx.v(m[0], ctx.GY - .12, m[1]); kind = 'snow'; }
      else if (o.chest) {
        const chest = ctx.cast.RF5.chest; chest.updateMatrixWorld(true);
        tip = chest.localToWorld(ctx.v(.02, .3, -.1)).addScaledVector(d, .10); kind = 'body'; part = chest;
      } else {
        const board = ctx.cast[o.n].props.shield; board.updateMatrixWorld(true);
        const off = OFF[o.board];
        tip = board.localToWorld(ctx.v(off[0], -.185, off[1])).addScaledVector(d, .035); kind = 'board'; part = board;
      }
      const e = ctx.shaft({ th, tip, way: WAY, down: DOWN, kind, part });
      st.impacts.push({ t: th, weight: o.chest ? 2 : 1, at: [tip.x, tip.y, tip.z], dir: [WAY[0], -1, WAY[1]], res: o.chest ? 'hit' : 'block' });
      void e;
    }

    const FIVE = ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4'];
    ctx.skipArrows(a => a.t0 > 10.3 && a.t0 < 12.4 && (FIVE.includes(a.who) || (a.to && ORDER.some(n => Math.hypot(a.to[0] - MARK[n][0], a.to[2] - MARK[n][1]) < .8))));
    return st;
  },

  cam(ctx, f, t, st) {
    const base = (tt) => {
      const ff = (tt - ctx.shot.planAt) * 30, k = Math.min(1, Math.max(0, ff / 47));
      let x = 8.72 + (9.04 - 8.72) * k, z = 34.56 + (34.22 - 34.56) * k, y = ctx.GY + 1.0 + (1.24 - 1.0) * k;
      const lx = 12.20 + (11.97 - 12.20) * k, lz = 30.70 + (30.37 - 30.70) * k;
      let ly = ctx.GY + 1.3;
      const pull = SMOOTH(24, 40, ff); x += -.669 * pull; z += .743 * pull;
      const lift = SMOOTH(26, 40, ff); y += .3 * lift; ly -= .72 * lift;
      return { pos: ctx.v(x, y, z), look: ctx.v(lx, ly, lz), fov: 51.5, roll: 0 };
    };
    const b = ctx.CAM.impactCam(base, st.impacts);
    if (f >= 27) return ctx.fewLens(b, ['RF6', 'RF7', 'RF8', 'RF9'], { behind: 8 })(t);
    return b(t);
  },

  pose(ctx, f, s, st) {
    for (const n of ORDER) {
      const fig = ctx.cast[n];
      let q = st.idles[n](s);
      q = ctx.A.blendPose(q, st.aimed[n], SMOOTH(FUP[n], FUP[n] + 8, f), fig);
      // a board that takes a shaft jolts its man for 0.6 s
      for (const [h] of BOARD_HITS[n]) if (f >= h) { const e = Math.exp(-7 * ((f - h) / 30)); q = ctx.A.addPose(q, { lean: -.09 * e, headPitch: -.1 * e, hips: [0, -.03 * e, 0], elbowL: .12 * e }); }
      if (n === 'RF9') { /* holds, jaw set */ }
      if (n === 'RF8') {
        const back = SMOOTH(33, 40, f), m = MARK.RF8;
        const mark = { x: m[0] + .38 * back, z: m[1] + .1 * back, yaw: ctx.yawOf(270) };
        ctx.stand(n, mark, q, s); continue;
      }
      if (n === 'RF7') {
        const k = .9 * SMOOTH(40, 47, f), P = P7(ctx);
        const target = { ...q, ...pick(P.shieldCrush, ['legL', 'legR', 'kneeL', 'kneeR', 'legLz', 'legRz', 'crouch', 'lean', 'spine']), headPitch: (q.headPitch ?? 0) + .22 * SMOOTH(40, 47, f) };
        q = ctx.A.blendPose(q, target, k, fig); ctx.stand(n, { x: MARK.RF7[0], z: MARK.RF7[1], yaw: ctx.yawOf(270) }, q, s); continue;
      }
      if (n === 'RF6') {
        const turn = SMOOTH(30, 34, f);
        q = ctx.A.addPose(q, { headYaw: .75 * turn, twist: .2 * turn });
        const crouch = .8 * SMOOTH(33, 39, f), P = P6(ctx);
        const target = { ...q, ...pick(P.shieldCrush, ['legL', 'legR', 'kneeL', 'kneeR', 'legLz', 'legRz', 'crouch', 'lean', 'spine']), armL: P.shieldHigh.armL, elbowL: P.shieldHigh.elbowL, wristL: P.shieldHigh.wristL };
        q = ctx.A.blendPose(q, target, crouch, fig); ctx.stand(n, { x: MARK.RF6[0], z: MARK.RF6[1], yaw: ctx.yawOf(270) }, q, s); continue;
      }
      if (n === 'RF5') {
        const look = .35 * SMOOTH(18, 20, f) * (1 - SMOOTH(23, 25, f)), P = P5(ctx);
        if (look > 0) { const t = {}; for (const key of ['armL', 'elbowL', 'wristL']) t[key] = P.shieldBrace[key]; q = ctx.A.blendPose(q, { ...q, ...t }, look, fig); }
        if (f < st.chestAt) { ctx.stand(n, { x: MARK.RF5[0], z: MARK.RF5[1], yaw: ctx.yawOf(270) }, q, s); continue; }
        const from = (at) => { const ff = (at - 13.5) * 30, qq = ctx.A.blendPose(st.idles.RF5(at), st.aimed.RF5, SMOOTH(8, 16, ff), fig); const lk = .35 * SMOOTH(18, 20, ff) * (1 - SMOOTH(23, 25, ff)); if (lk > 0) { const t = {}; for (const key of ['armL', 'elbowL', 'wristL']) t[key] = P.shieldBrace[key]; return ctx.A.blendPose(qq, { ...qq, ...t }, lk, fig); } return qq; };
        const fall = st.fall ??= ctx.A.collapse(fig, { at: 14.3667, kind: 'fold', from: from(25), mark: { x: MARK.RF5[0], z: MARK.RF5[1], yaw: ctx.yawOf(270), y: ctx.GY }, dir: [.62, -.78], ground: ctx.GY });
        const fq = fall(s);
        ctx.act(n, fq, s, fq);
        continue;
      }
      ctx.stand(n, { x: MARK[n][0], z: MARK[n][1], yaw: ctx.yawOf(270) }, q, s);
    }
  },

  faces: [
    { f: 0, who: 'RF5', emotion: 'fear', snap: true, look: [2, 3 + 12, 30] },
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
    { f: 32, who: 'RF7', emotion: 'shout', look: [-30, 3 + 1.6, 30] },
    { f: 42, who: 'RF7', emotion: 'fury' },
    { f: 0, who: 'RF8', emotion: 'alarm', snap: true },
    { f: 27, who: 'RF8', emotion: 'fear', look: 'RF5' },
    { f: 40, who: 'RF8', emotion: 'alarm' },
    { f: 0, who: 'RF9', emotion: 'fury', snap: true, look: [2, 3 + 12, 30] },
    { f: 29, who: 'RF9', emotion: 'alarm', look: 'RF5' },
    { f: 40, who: 'RF9', emotion: 'fear' },
  ],
};

function pick(src, keys) { const o = {}; for (const k of keys) if (src[k] !== undefined) o[k] = src[k]; return o; }
function P5(ctx) { return ctx.A.posesFor(ctx.cast.RF5); }
function P6(ctx) { return ctx.A.posesFor(ctx.cast.RF6); }
function P7(ctx) { return ctx.A.posesFor(ctx.cast.RF7); }

