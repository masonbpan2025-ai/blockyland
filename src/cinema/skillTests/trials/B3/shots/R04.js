// R04 · S10 `volleyLands` · plan 13.50-15.10 s · 48 frames · the volley comes down on five raiders under their boards
// (BENCH_ANNOTATED.md, R04). Five raiders hold their boards up at the volley; the scripted shafts land in the boards, in
// the chest of RF5 and in the snow; RF5 goes down where he stood; the four others answer. Straight dolly, impact shake.
const DOWN = Math.PI / 4, WAY = [0.9994, 0.035], YAW = 270;
const MEN = { RF9: [10.41, 28.95], RF8: [11.20, 29.94], RF7: [12.20, 30.70], RF6: [13.23, 31.42], RF5: [13.99, 32.45] };
const ORDER = ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'];
const FIVE = ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4'];
const LENS = { a: [8.72, 1.00, 34.56], b: [9.04, 1.24, 34.22], look: [12.20, 1.3, 30.70] };
const BOARD_OFF = [[-.11, .19], [.13, -.16], [.02, .02]];
// the volley, in plan order: frame, into (a man's board, RF5's chest, or the snow at [s, d] on the band)
const SHOTS = [
  [10, 'RF7'], [12, 'snow', [-1.6, -1.0]], [14, 'RF9'], [17, 'RF6'], [19, 'snow', [0.6, -1.6]], [21, 'RF8'], [24, 'RF7'],
  [26, 'RF5'], [29, 'snow', [1.9, -0.8]], [31, 'RF9'], [34, 'RF6'], [38, 'snow', [-0.4, -2.0]], [41, 'snow', [3.0, 0.9]],
];
// the frames each man's board (or RF5's chest) takes a shaft: the jolt of the board
const HITS = {};
for (const [f, into] of SHOTS) if (into !== 'snow') (HITS[into] ??= []).push({ f, th: 13.5 + f / 30 });

const smoothK = (a, b, x) => { const k = Math.min(Math.max((x - a) / (b - a), 0), 1); return k * k * (3 - 2 * k); };

/** One standing raider's mark and pose on frame f: his board up from fUp, the jolts of his hits, his own late moves. */
const LIFT = .3;
const AIM = { side: 'L', normal: [0, .85, .52], up: [0, 1, 0] };
function manPose(ctx, st, n, f, s) {
  const A = ctx.A, S = ctx.S, fig = ctx.cast[n], i = ORDER.indexOf(n), up = { RF7: 0, RF9: 2, RF6: 4, RF8: 6, RF5: 8 }[n];
  let q = A.blendPose(st.idle[i](s), st.aimed[n], smoothK(up, up + 8, f), fig, true);
  let mark = { x: MEN[n][0], z: MEN[n][1], yaw: ctx.yawOf(YAW) };
  if (n === 'RF5') { const k = smoothK(18, 24, f); if (k > 0) { q = A.blendPose(q, st.P.RF5.shieldBrace, .7 * k, fig, true); q = A.addPose(q, { headPitch: .18 * k }); } }
  if (n === 'RF6') { const k = smoothK(30, 34, f), c = smoothK(33, 39, f); if (c > 0) q = A.blendPose(q, st.crouch.RF6, c, fig, true); q = A.addPose(q, { headYaw: .75 * k, twist: .2 * k }); }
  if (n === 'RF7') { const c = smoothK(40, 47, f); if (c > 0) q = A.blendPose(q, st.crouch.RF7, c, fig, true); }
  if (n === 'RF8') { const k = smoothK(33, 40, f); mark = { ...mark, x: mark.x + .38 * k, z: mark.z + .1 * k }; }
  // after every change to the body, aim the board again (its face up and toward the arrows), then the jolts of the hits
  if (n !== 'RF5') { q = A.addPose(q, { armL: [LIFT * smoothK(up, up + 8, f), 0] }); q = A.blendPose(q, S.aimBoard(fig, q, AIM), smoothK(up, up + 8, f), fig, true); }
  for (const h of HITS[n] ?? []) if (s >= h.th) { const e = Math.exp(-7 * (s - h.th)); q = A.addPose(q, { lean: -.09 * e, headPitch: -.1 * e, hips: [0, -.03 * e, 0], elbowL: .12 * e }); }
  return { mark, q };
}

export default {
  id: 'R04',
  figs: ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'],
  focus: { behind: 8, keepBehind: 7.5 },
  arrows: { land: 'first' },
  look: { expose: true },
  hide: () => [...FIVE],
  setup(ctx) {
    const A = ctx.A, S = ctx.S, Y = ctx.GY;
    const st = { P: {}, base: {}, high: {}, aimed: {}, impacts: [] };
    for (const n of ORDER) st.P[n] = A.posesFor(ctx.cast[n]);
    const P = st.P;
    st.base = { RF9: A.blendPose(P.RF9.restStand, P.RF9.shieldBrace, .5), RF8: A.blendPose(P.RF8.crouchReady, P.RF8.shieldBrace, .55), RF7: A.blendPose(P.RF7.ready, P.RF7.shieldBrace, .6), RF6: A.blendPose(P.RF6.heroStand, P.RF6.shieldBrace, .45), RF5: P.RF5.shieldBrace };
    st.high = { RF9: A.blendPose(P.RF9.ready, P.RF9.shieldHigh, .85), RF8: A.blendPose(P.RF8.heroStand, P.RF8.shieldHigh, .8), RF7: A.blendPose(P.RF7.crouchReady, P.RF7.shieldHigh, .75), RF6: P.RF6.shieldHigh, RF5: A.blendPose(P.RF5.shieldHigh, P.RF5.shieldCrush, .5) };
    for (const n of ORDER) st.aimed[n] = S.aimBoard(ctx.cast[n], A.addPose(st.high[n], { headPitch: .12, twist: .2, headYaw: .15 }), { side: 'L', normal: [0, .85, .52], up: [0, 1, 0] });
    // the crouches under a board that stays up (never toward the raw shieldCrush: its board drops vertical)
    const aim = (n, q) => S.aimBoard(ctx.cast[n], A.addPose(q, { headPitch: .12, twist: .2, headYaw: .15 }), { side: 'L', normal: [0, .85, .52], up: [0, 1, 0] });
    st.crouch = {
      RF6: aim('RF6', A.blendPose(st.high.RF6, P.RF6.shieldCrush, .8)),
      RF7: aim('RF7', A.addPose(A.blendPose(st.high.RF7, P.RF7.shieldCrush, .9), { headPitch: .22 })),
    };
    st.idle = A.lineup(5, 3, {
      bases: ORDER.map(n => st.base[n]), kinds: [['shiftFoot', 'glance'], ['hitch', 'chinUp'], ['adjust', 'lookDown'], ['glance', 'heft'], ['chinUp', 'shiftFoot']],
      arms: [[.4, .8], [.5, .4], [.6, .7], [.3, .6], [.5, .5]], carry: ORDER.map(() => ({ L: 'board', R: 'rest' })),
    });
    // RF5's fall: from his pose on f25, at the shaft into his chest (f26 = 14.3667 s)
    st.tHit5 = 13.5 + 26 / 30;
    st.from5 = manPose(ctx, st, 'RF5', 25, 13.5 + 25 / 30).q;
    st.col5 = A.collapse(ctx.cast.RF5, { at: st.tHit5, kind: 'back', from: st.from5, mark: { x: MEN.RF5[0], z: MEN.RF5[1], yaw: ctx.yawOf(YAW), y: Y }, dir: [.62, -.78], ground: Y });
    // the shafts: into a board, the chest or the snow, each posed the frame before its hit
    const dv = [WAY[0] * Math.cos(DOWN), -Math.sin(DOWN), WAY[1] * Math.cos(DOWN)], dl = Math.hypot(...dv), d = ctx.v(...dv.map(x => x / dl));
    const boardSeen = {};
    for (const [f, into, band] of SHOTS) {
      const th = 13.5 + f / 30;
      if (into === 'snow') {
        const xz = ctx.mark([12.2, 30.7], 222)(band[0], band[1]), tip = ctx.v(xz[0], Y - .12, xz[1]);
        st.impacts.push({ t: th, weight: 1, at: [tip.x, tip.y, tip.z], dir: [WAY[0], -1, WAY[1]], res: 'block' });
        ctx.shaft({ th, tip, way: WAY, kind: 'snow' });
        continue;
      }
      ctx.posedAt(f - 1, st);
      const fig = ctx.cast[into];
      if (into === 'RF5') {
        fig.updateMatrixWorld(true);
        const depth = (fig.spec?.torso?.size?.[2] ?? .3) * (fig.scale?.x ?? 1);
        const tip = fig.chest.localToWorld(ctx.v(.02, .3, -depth / 2)).addScaledVector(d, .10);
        st.impacts.push({ t: th, weight: 2, at: [tip.x, tip.y, tip.z], dir: [WAY[0], -1, WAY[1]], res: 'hit' });
        ctx.shaft({ th, tip, way: WAY, down: DOWN, kind: 'body', part: fig.chest });
        continue;
      }
      const k = boardSeen[into] = (boardSeen[into] ?? -1) + 1, [ox, oz] = BOARD_OFF[Math.min(k, 2)], board = fig.props.shield;
      const tip = board.localToWorld(ctx.v(ox, -.185, oz)).addScaledVector(d, .035);
      st.impacts.push({ t: th, weight: 1, at: [tip.x, tip.y, tip.z], dir: [WAY[0], -1, WAY[1]], res: 'block' });
      ctx.shaft({ th, tip, way: WAY, down: DOWN, kind: 'board', part: board });
    }
    // the engine's first-volley arrows that a scripted shaft replaces (into the five, or onto their feet)
    const marks = ORDER.map(n => MEN[n]);
    ctx.skipArrows(a => a.t0 > 10.3 && a.t0 < 12.4 && (FIVE.includes(a.who) || (a.to && marks.some(m => Math.hypot(m[0] - a.to[0], m[1] - a.to[2]) < .8))));
    // the boards stay over the heads, tipped up toward the arrows (the shield's face normal is its local -y)
    const nrm = new ctx.T.Vector3(), cen = new ctx.T.Vector3(), o = new ctx.T.Vector3();
    for (let f = 16; f <= 47; f += 4) {
      ctx.posedAt(f, st);
      for (const n of ['RF6', 'RF7', 'RF8', 'RF9']) {
        const sh = ctx.cast[n].props.shield; sh.updateMatrixWorld(true);
        sh.getWorldPosition(cen); nrm.set(0, -1, 0); sh.localToWorld(nrm); nrm.sub(cen).normalize();
        const hy = ctx.headOf(n).y;
        if (nrm.y < .45 || cen.y < hy - .05) ctx.log('R04 board low/vertical: ' + n + ' f' + f + ' n.y ' + nrm.y.toFixed(2) + ' board y ' + cen.y.toFixed(2) + ' head y ' + hy.toFixed(2));
      }
    }
    return st;
  },
  cam(ctx, f, t, st) {
    const base = tt => {
      const k = Math.min(Math.max((tt - ctx.shot.planAt) * ctx.FPS, 0), 47) / 47, Y = ctx.GY;
      const p = LENS.a.map((c, i) => c + (LENS.b[i] - c) * k);
      return { pos: ctx.v(p[0], Y + p[1], p[2]), look: ctx.v(LENS.look[0], Y + LENS.look[1], LENS.look[2]), fov: 45, roll: 0 };
    };
    if (f >= 40) return ctx.fewLens(base, ['RF6', 'RF7', 'RF8', 'RF9'], { behind: 8 })(t);
    return ctx.CAM.impactCam(ctx.fewLens(base, ['RF6', 'RF7', 'RF8', 'RF9'], { behind: 8 }), st.impacts)(t, f);
  },
  pose(ctx, f, s, st) {
    for (const n of ORDER) {
      if (n === 'RF5' && s >= st.tHit5) { ctx.poser('RF5')(st.col5(s)); continue; }
      const m = manPose(ctx, st, n, f, s);
      ctx.stand(n, m.mark, m.q, s);
    }
  },
  faces: ctx => [
    { f: 0, who: 'RF5', emotion: 'fear', snap: true, look: [2, ctx.GY + 12, 30] },
    { f: 18, who: 'RF5', emotion: 'notice' },
    { f: 27, who: 'RF5', emotion: 'surprise', look: null, blink: false },
    { f: 29, who: 'RF5', emotion: 'pain' },
    { f: 42, who: 'RF5', emotion: 'asleep' },
    { f: 0, who: 'RF6', emotion: 'fear', snap: true },
    { f: 29, who: 'RF6', emotion: 'alarm', look: 'RF5' },
    { f: 38, who: 'RF6', emotion: 'fear' },
    { f: 0, who: 'RF7', emotion: 'fury', snap: true },
    { f: 32, who: 'RF7', emotion: 'shout', look: [-30, ctx.GY + 1.6, 30] },
    { f: 0, who: 'RF8', emotion: 'alarm', snap: true },
    { f: 30, who: 'RF8', emotion: 'fear' },
    { f: 0, who: 'RF9', emotion: 'fury', snap: true, look: [2, ctx.GY + 12, 30] },
    { f: 33, who: 'RF9', emotion: 'alarm', look: 'RF5' },
  ],
};
