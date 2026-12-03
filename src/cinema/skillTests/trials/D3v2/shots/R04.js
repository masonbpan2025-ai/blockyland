// R04 · S10 `volleyLands` · 48 frames · the volley comes down on five raiders under their boards (model: ARCHERY S4 rain).
// Five boards go up over eight frames each; scripted shafts stand IN the boards and the snow, one in RF5's chest; he folds
// where he stood. The lens is the v2 one: pulled back 1 m, fov 51.5, and the few's own lens from f27 on the four standing.
const PI = Math.PI, FIVE = ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4'];
const MEN = ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'];
const MARK = { RF9: { x: 10.41, z: 28.95 }, RF8: { x: 11.20, z: 29.94 }, RF7: { x: 12.20, z: 30.70 }, RF6: { x: 13.23, z: 31.42 }, RF5: { x: 13.99, z: 32.45 } };
const UP_AT = { RF7: 0, RF9: 2, RF6: 4, RF8: 6, RF5: 8 };
// f, into: a man's board, 'RF5' (his chest) or null for the snow, and the snow's (along, off)
const SHAFTS = [
  [10, 'RF7', 0], [12, null, [-1.6, -1.0]], [14, 'RF9', 0], [17, 'RF6', 0], [19, null, [.6, -1.6]],
  [21, 'RF8', 0], [24, 'RF7', 1], [26, 'RF5', 0], [29, null, [1.9, -.8]], [31, 'RF9', 1],
  [34, 'RF6', 1], [38, null, [-.4, -2.0]], [41, null, [3.0, .9]],
];
const OFF = [[-.11, .19], [.13, -.16], [.02, .02]];

export default {
  id: 'R04',
  figs: ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'],
  focus: { behind: 8, keepBehind: 7.5 },
  arrows: { land: 'first' },
  look: { expose: true },
  hide() { return ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4']; },
  setup(ctx) {
    const A = ctx.A, yaw = ctx.yawOf(270), st = { mark: MARK, up: UP_AT, hitAt: {}, collapse: null, shots: [] };
    const P = {}, base = {}, high = {}, aimed = {}, idle = {}, fig = {};
    for (const n of MEN) fig[n] = ctx.cast[n];
    for (const n of MEN) P[n] = A.posesFor(fig[n]);
    base.RF9 = A.blendPose(P.RF9.restStand, P.RF9.shieldBrace, .5, fig.RF9);
    base.RF8 = A.blendPose(P.RF8.crouchReady, P.RF8.shieldBrace, .55, fig.RF8);
    base.RF7 = A.blendPose(P.RF7.ready, P.RF7.shieldBrace, .6, fig.RF7);
    base.RF6 = A.blendPose(P.RF6.heroStand, P.RF6.shieldBrace, .45, fig.RF6);
    base.RF5 = { ...P.RF5.shieldBrace };
    high.RF9 = A.blendPose(P.RF9.ready, P.RF9.shieldHigh, .85, fig.RF9);
    high.RF8 = A.blendPose(P.RF8.heroStand, P.RF8.shieldHigh, .8, fig.RF8);
    high.RF7 = A.blendPose(P.RF7.crouchReady, P.RF7.shieldHigh, .75, fig.RF7);
    high.RF6 = { ...P.RF6.shieldHigh };
    high.RF5 = A.blendPose(P.RF5.shieldHigh, P.RF5.shieldCrush, .5, fig.RF5);
    for (const n of MEN) {
      aimed[n] = ctx.S.aimBoard(fig[n], A.addPose(high[n], { headPitch: .12, twist: .35, headYaw: .35 }), { side: 'L', normal: [0, .85, .52], up: [0, 1, 0] });
    }
    const kinds = [['shiftFoot', 'glance'], ['hitch', 'chinUp'], ['adjust', 'lookDown'], ['glance', 'heft'], ['chinUp', 'shiftFoot']];
    const arms = [[.4, .8], [.5, .4], [.6, .7], [.3, .6], [.5, .5]];
    const bases = MEN.map(n => base[n]), carry = MEN.map(() => ({ L: 'board', R: 'rest' }));
    const ids = A.lineup(5, 3, { bases, kinds, arms, carry });
    MEN.forEach((n, i) => { idle[n] = ids[i]; });

    function boardPose(n, f, s) {
      let q = A.blendPose(idle[n](s), aimed[n], ctx.smooth(UP_AT[n], UP_AT[n] + 8, f), fig[n]);
      if (n === 'RF5') {
        const k = .35 * ctx.smooth(18, 21, f) * (1 - ctx.smooth(24, 26, f));
        if (k > 0) {
          const low = { ...A.blendPose(aimed.RF5, P.RF5.shieldBrace, .35, fig.RF5), headPitch: (aimed.RF5.headPitch ?? 0) + .18 };
          q = A.blendPose(q, low, k, fig.RF5);
        }
      }
      const hits = st.hitAt[n] ?? [];
      for (const th of hits) { const u = s - th; if (u >= 0) { const e = Math.exp(-7 * u); q = A.addPose(q, { lean: -.09 * e, headPitch: -.1 * e, hips: [0, -.03 * e, 0], elbowL: .12 * e }); } }
      const keepBoard = (c) => { for (const k of ['armL', 'elbowL', 'wristL', 'shrugL']) if (q[k] !== undefined) c[k] = q[k]; return c; };
      // review-2: crouch the LEGS only, so the trunk, head and aimed board stay as they are (the full shieldCrush blend bowed
      // the men and brought their boards over their faces).
      if (n === 'RF6') { const k = .8 * ctx.smooth(33, 39, f); if (k > 0) q = keepBoard(A.blendPose(q, { ...q, footL: P.RF6.shieldCrush.footL, footR: P.RF6.shieldCrush.footR, hips: P.RF6.shieldCrush.hips }, k, fig.RF6)); q = A.addPose(q, { twist: .2 * ctx.smooth(30, 34, f) }); }
      if (n === 'RF7') { const k = .9 * ctx.smooth(40, 47, f); if (k > 0) q = keepBoard(A.blendPose(q, { ...q, footL: P.RF7.shieldCrush.footL, footR: P.RF7.shieldCrush.footR, hips: P.RF7.shieldCrush.hips }, k, fig.RF7)); q = A.addPose(q, { headPitch: .22 * ctx.smooth(40, 47, f) }); }
      return q;
    }
    st.boardPose = boardPose;

    // RF5 folds where he stood; the pose he is struck from is his own at f25
    const s25 = ctx.shot.planAt + 25 / 30;
    const q25 = boardPose('RF5', 25, s25);
    st.collapse = A.collapse(fig.RF5, { at: 14.3667, kind: 'back', from: q25, mark: { x: MARK.RF5.x, z: MARK.RF5.z, yaw, y: ctx.GY }, dir: [.62, -.78], ground: ctx.GY });

    const way = [.9994, .035], down = PI / 4, d3 = ctx.v(way[0] * Math.cos(down), -Math.sin(down), way[1] * Math.cos(down)).normalize();
    for (const [f, into, k] of SHAFTS) {
      ctx.posedAt(f - 1, st);
      let tip, kind = 'snow', part = null;
      if (into === 'RF5') {
        const depth = (fig.RF5.spec.torso.size[2]) * (fig.RF5.baseScale ?? 1);
        tip = fig.RF5.chest.localToWorld(ctx.v(.02, .3, -depth / 2)).addScaledVector(d3, .10);
        kind = 'body'; part = fig.RF5.chest;
      } else if (into) {
        const board = fig[into].props.shield, [ox, oz] = OFF[k];
        tip = board.localToWorld(ctx.v(ox, -.185, oz)).addScaledVector(d3, .035);
        kind = 'board'; part = board;
      } else {
        const [x, z] = ctx.mark([12.2, 30.7], 222)(k[0], k[1]);
        tip = ctx.v(x, ctx.GY - .12, z);
      }
      const th = ctx.shot.planAt + f / 30;
      ctx.shaft({ th, tip, way, down, kind, part });
      st.shots.push({ f, th, tip: [tip.x, tip.y, tip.z], kind });
      if (into && into !== 'RF5') (st.hitAt[into] ??= []).push(th);
      if (into === 'RF5') (st.hitAt.RF5 ??= []).push(th);
    }
    ctx.skipArrows(a => a.t0 > 10.3 && a.t0 < 12.4 && (FIVE.includes(a.who) || (a.to && Object.values(MARK).some(m => Math.hypot(a.to[0] - m.x, a.to[2] - m.z) < .8))));
    st.impacts = st.shots.map(o => ({ t: o.th, weight: o.f === 26 ? 2 : 1, at: o.tip, dir: [way[0], -1, way[1]], res: o.f === 26 ? 'hit' : 'block' }));
    return st;
  },
  cam(ctx, f, t, st) {
    const k = f / 47, out = ctx.smooth(24, 40, f);
    let px = 8.72 + (9.04 - 8.72) * k, py = ctx.GY + 1.00 + (1.24 - 1.00) * k, pz = 34.56 + (34.22 - 34.56) * k;
    const lx = 11.97, ly = ctx.GY + 1.3 - 1.05 * ctx.smooth(26, 40, f), lz = 30.37;
    // pulled back 1 m along the lens's outward bearing, 0.3 m higher from f26
    const dx = px - lx, dz = pz - lz, n = Math.hypot(dx, dz) || 1;
    px += dx / n * out; pz += dz / n * out; py += .3 * ctx.smooth(26, 40, f);
    const base = () => ({ pos: ctx.v(px, py, pz), look: ctx.v(lx, ly, lz), fov: 51.5, roll: 0 });
    const cam = ctx.CAM.impactCam(base, st.impacts);
    // review-2: from f40 the fallen RF5 is in the few's lens too, if the readable count stays at 5 or fewer.
    return f >= 40 ? ctx.fewLens(cam, ['RF5', 'RF6', 'RF7', 'RF8', 'RF9'], { behind: 8 })(t)
      : f >= 27 ? ctx.fewLens(cam, ['RF6', 'RF7', 'RF8', 'RF9'], { behind: 8 })(t) : cam(t);
  },
  pose(ctx, f, s, st) {
    for (const n of MEN) {
      const m = MARK[n];
      if (n === 'RF5' && s >= st.collapse.at) { ctx.poser('RF5')(st.collapse(s)); continue; }
      const yaw = n === 'RF5' ? ctx.yawOf(270) : ctx.yawOf(250);
      const back = n === 'RF8' ? ctx.smooth(33, 40, f) : 0;
      // review-2's step (x +.36, z -.13) still put RF8's board 0.10 and his head box 0.07 into RF7's at f45 (measured on
      // the cast); (.15, -.40) — further off the rank, less across it — clears both (0.01 head, 0.02 board).
      ctx.stand(n, { x: m.x + .15 * back, z: m.z - .40 * back, yaw }, st.boardPose(n, f, s), s);
    }
  },
  faces: [
    { f: 0, who: 'RF5', emotion: 'fear', snap: true, look: [2, 3 + 12, 30] },
    { f: 18, who: 'RF5', emotion: 'fear' },
    { f: 26, who: 'RF5', emotion: 'pain', look: null, blink: false },
    { f: 33, who: 'RF5', emotion: 'pain' },
    { f: 42, who: 'RF5', emotion: 'asleep' },
    { f: 0, who: 'RF6', emotion: 'fear', snap: true },
    { f: 27, who: 'RF6', emotion: 'alarm', look: [12.3, 3 + .3, 33.3] },
    { f: 38, who: 'RF6', emotion: 'fear' },
    { f: 44, who: 'RF6', emotion: 'shout' },
    { f: 0, who: 'RF7', emotion: 'fury', snap: true },
    { f: 28, who: 'RF7', emotion: 'alarm', look: [12.3, 3 + .3, 33.3] },
    { f: 32, who: 'RF7', emotion: 'shout', look: [-30, 3 + 1.6, 30] },
    { f: 42, who: 'RF7', emotion: 'fury' },
    { f: 0, who: 'RF8', emotion: 'alarm', snap: true },
    { f: 27, who: 'RF8', emotion: 'fear', look: [12.3, 3 + .3, 33.3] },
    { f: 40, who: 'RF8', emotion: 'alarm' },
    { f: 0, who: 'RF9', emotion: 'fury', snap: true, look: [2, 3 + 12, 30] },
    { f: 29, who: 'RF9', emotion: 'alarm', look: [12.3, 3 + .3, 33.3] },
    { f: 40, who: 'RF9', emotion: 'fear' },
  ],
};
