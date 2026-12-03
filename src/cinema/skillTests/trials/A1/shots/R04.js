// R04 · S10 `volleyLands` · the volley comes down on five raiders under their boards (BENCH_ANNOTATED.md R04).
const NAMES = ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'];
const MK = { RF9: [10.41, 28.95], RF8: [11.20, 29.94], RF7: [12.20, 30.70], RF6: [13.23, 31.42], RF5: [13.99, 32.45] };
const UPF = { RF7: 0, RF9: 2, RF6: 4, RF8: 6, RF5: 8 };
const FIVE = ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4'];
const WAY = [.9994, .035];
// the shafts: [f, into, snow offset (s, d)]
const SHAFTS = [[10, 'RF7'], [12, 'snow', [-1.6, -1.0]], [14, 'RF9'], [17, 'RF6'], [19, 'snow', [.6, -1.6]], [21, 'RF8'], [24, 'RF7'],
  [26, 'chest'], [29, 'snow', [1.9, -.8]], [31, 'RF9'], [34, 'RF6'], [38, 'snow', [-.4, -2.0]], [41, 'snow', [3.0, .9]]];
const OFFS = [[-.11, .19], [.13, -.16], [.02, .02]];
const LEGS = /^(leg|knee|crouch|hips|foot|ankle)/;
const legsOf = p => Object.fromEntries(Object.entries(p).filter(([k]) => LEGS.test(k)));
const leftOf = p => Object.fromEntries(Object.entries(p).filter(([k]) => /^(arm|elbow|wrist|shrug)L$/.test(k)));

/** a standing man's pose at frame f (scene s) */
function poseOf(ctx, st, n, f, s) {
  const { A, smooth } = ctx, fig = ctx.cast[n], P = st.P[n];
  let q = A.blendPose(st.idle[n](s), st.aimed[n], smooth(UPF[n], UPF[n] + 8, f), fig);
  if (n === 'RF5') { const k = .7 * smooth(18, 24, f); if (k > 0) { q = A.blendPose(q, { ...q, ...leftOf(P.shieldBrace) }, k, fig); q = A.addPose(q, { headPitch: .18 * smooth(18, 24, f) }); } }
  if (n === 'RF6') { q = A.addPose(q, { headYaw: .75 * smooth(30, 34, f), twist: .2 * smooth(30, 34, f) }); const k = .8 * smooth(33, 39, f); if (k > 0) q = A.blendPose(q, { ...q, ...legsOf(P.shieldCrush) }, k, fig); }
  if (n === 'RF7') { const k = .9 * smooth(40, 47, f); if (k > 0) { q = A.blendPose(q, { ...q, ...legsOf(P.shieldCrush) }, k, fig); q = A.addPose(q, { headPitch: .22 * smooth(40, 47, f) }); } }
  for (const th of st.hits[n] ?? []) { const u = s - th; if (u >= 0 && u < .6) { const e = Math.exp(-7 * u); q = A.addPose(q, { lean: -.09 * e, headPitch: -.1 * e, hips: [0, -.03 * e, 0], elbowL: .12 * e }); } }
  return q;
}

export default {
  id: 'R04', figs: ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'], focus: { behind: 8, keepBehind: 7.5 }, arrows: { land: 'first' }, look: { expose: true },
  hide: () => FIVE.slice(),
  setup(ctx) {
    const { A, S, GY, v } = ctx, T = ctx.T, planAt = ctx.shot.planAt, sOf = f => planAt + f / 30;
    ctx.skipArrows(a => a.t0 > 10.3 && a.t0 < 12.4 && (FIVE.includes(a.who) || (a.to && Object.values(MK).some(m => Math.hypot(m[0] - a.to[0], m[1] - a.to[2]) < .8))));
    const P = {}, idle = {}, aimed = {};
    for (const n of NAMES) P[n] = A.posesFor(ctx.cast[n]);
    const bl = (n, a, b, k) => A.blendPose(a, b, k, ctx.cast[n]);
    const base = { RF9: bl('RF9', P.RF9.restStand, P.RF9.shieldBrace, .5), RF8: bl('RF8', P.RF8.crouchReady, P.RF8.shieldBrace, .55), RF7: bl('RF7', P.RF7.ready, P.RF7.shieldBrace, .6), RF6: bl('RF6', P.RF6.heroStand, P.RF6.shieldBrace, .45), RF5: P.RF5.shieldBrace };
    const high = { RF9: bl('RF9', P.RF9.ready, P.RF9.shieldHigh, .85), RF8: bl('RF8', P.RF8.heroStand, P.RF8.shieldHigh, .8), RF7: bl('RF7', P.RF7.crouchReady, P.RF7.shieldHigh, .75), RF6: P.RF6.shieldHigh, RF5: bl('RF5', P.RF5.shieldHigh, P.RF5.shieldCrush, .5) };
    for (const n of NAMES) aimed[n] = S.aimBoard(ctx.cast[n], A.addPose(high[n], { headPitch: .12, twist: .2, headYaw: .15 }), { side: 'L', normal: [0, .85, .52], up: [0, 1, 0] });
    const ids = A.lineup(5, 3, { bases: NAMES.map(n => base[n]), kinds: [['shiftFoot', 'glance'], ['hitch', 'chinUp'], ['adjust', 'lookDown'], ['glance', 'heft'], ['chinUp', 'shiftFoot']],
      arms: [[.4, .8], [.5, .4], [.6, .7], [.3, .6], [.5, .5]], carry: NAMES.map(() => ({ L: 'board', R: 'rest' })) });
    NAMES.forEach((n, i) => { idle[n] = ids[i]; });
    const hits = Object.fromEntries(NAMES.map(n => [n, []]));
    for (const [f, into] of SHAFTS) if (hits[into]) hits[into].push(sOf(f));
    const st = { P, idle, aimed, hits, impacts: [], col: null };
    // RF5's fall: from his pose at f25
    const p25 = poseOf(ctx, st, 'RF5', 25, sOf(25));
    st.col = A.collapse(ctx.cast.RF5, { at: 14.3667, kind: 'fold', from: p25, mark: { x: MK.RF5[0], z: MK.RF5[1], yaw: ctx.yawOf(270), y: GY }, dir: [.62, -.78], ground: GY });
    // the shafts
    const count = {};
    SHAFTS.forEach(([f, into, off], i) => {
      const down = Math.PI / 4 + [.03, -.04, .02, -.02, .045, -.03, .01, 0, -.045, .035, -.01, .025, -.035][i];
      const d = new T.Vector3(WAY[0] * Math.cos(down), -Math.sin(down), WAY[1] * Math.cos(down)).normalize();
      ctx.posedAt(f - 1, st);
      let tip, part = null, kind = 'board';
      if (into === 'snow') { const [x, z] = ctx.mark([12.2, 30.7], 222)(off[0], off[1]); tip = v(x, GY - .12, z); kind = 'snow'; }
      else if (into === 'chest') { const fig = ctx.cast.RF5, depth = fig.spec?.torso?.size?.[2] ?? .3; fig.updateMatrixWorld(true); tip = fig.chest.localToWorld(v(.02, .3, -depth / 2)).addScaledVector(d, .10); part = fig.chest; kind = 'body'; }
      else { const k = count[into] = (count[into] ?? -1) + 1, [ox, oz] = OFFS[k % 3], board = ctx.cast[into].props.shield; board.updateMatrixWorld(true); tip = board.localToWorld(v(ox, -.185, oz)).addScaledVector(d, .035); part = board; }
      ctx.shaft({ th: planAt + f / 30, tip, way: WAY, down, kind, part });
      st.impacts.push({ t: planAt + f / 30, weight: into === 'chest' ? 2 : 1, at: [tip.x, tip.y, tip.z], dir: [WAY[0], -1, WAY[1]], res: into === 'chest' ? 'hit' : 'block' });
    });
    const base0 = tt => { const ff = (tt - planAt) * 30, k = Math.min(1, Math.max(0, ff / 47));
      return { pos: v(8.72 + .32 * k, GY + 1.0 + .24 * k, 34.56 - .34 * k), look: v(12.2, GY + 1.3, 30.7), fov: 42, roll: 0 }; };
    st.cam = ctx.CAM.impactCam(base0, st.impacts);
    st.few = ctx.fewLens(st.cam, ['RF6', 'RF7', 'RF8', 'RF9'], { behind: 8 });
    return st;
  },
  cam(ctx, f, t, st) { return f >= 27 ? st.few(t) : st.cam(t); },
  pose(ctx, f, s, st) {
    for (const n of NAMES) {
      if (n === 'RF5' && s >= st.col.at) { ctx.poser('RF5')(st.col(s)); ctx.cast.RF5.props.weapon.visible = f < 30; continue; }
      if (n === 'RF5') ctx.cast.RF5.props.weapon.visible = true;
      let m = { x: MK[n][0], z: MK[n][1], yaw: ctx.yawOf(270) };
      if (n === 'RF8') { const k = ctx.smooth(33, 40, f); m = { ...m, x: m.x + .38 * k, z: m.z + .1 * k }; }
      ctx.stand(n, m, poseOf(ctx, st, n, f, s), s);
    }
  },
  faces(ctx) {
    const SKY = [2, ctx.GY + 12, 30];
    return [
      { f: 0, who: 'RF5', emotion: 'fear', snap: true, look: SKY }, { f: 18, who: 'RF5', emotion: 'notice' }, { f: 27, who: 'RF5', emotion: 'surprise', look: null, blink: false },
      { f: 29, who: 'RF5', emotion: 'pain' }, { f: 42, who: 'RF5', emotion: 'asleep' },
      { f: 0, who: 'RF6', emotion: 'fear', snap: true }, { f: 29, who: 'RF6', emotion: 'alarm', look: 'RF5' }, { f: 38, who: 'RF6', emotion: 'fear' },
      { f: 0, who: 'RF7', emotion: 'fury', snap: true }, { f: 32, who: 'RF7', emotion: 'shout', look: [-30, ctx.GY + 1.6, 30] },
      { f: 0, who: 'RF8', emotion: 'alarm', snap: true }, { f: 30, who: 'RF8', emotion: 'fear' },
      { f: 0, who: 'RF9', emotion: 'fury', snap: true, look: SKY }, { f: 33, who: 'RF9', emotion: 'alarm', look: 'RF5' },
    ];
  },
};
