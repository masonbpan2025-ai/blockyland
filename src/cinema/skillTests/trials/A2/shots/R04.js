// R04 · S10 volleyLands · the volley comes down on five raiders under their boards (BENCH_ANNOTATED R04).
const PI = Math.PI;
const ORDER = ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'];
const MARKS = { RF9: [10.41, 28.95], RF8: [11.20, 29.94], RF7: [12.20, 30.70], RF6: [13.23, 31.42], RF5: [13.99, 32.45] };
const FUP = { RF7: 0, RF9: 2, RF6: 4, RF8: 6, RF5: 8 };
const FIVE = ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4'];
const WAY = [0.9994, 0.035];
// the shafts: [frame, who | 'snow', offset or (s, d)]
const SHAFTS = [[10, 'RF7', 0], [12, 'snow', [-1.6, -1.0]], [14, 'RF9', 0], [17, 'RF6', 0], [19, 'snow', [.6, -1.6]], [21, 'RF8', 0], [24, 'RF7', 1],
  [26, 'RF5', 'chest'], [29, 'snow', [1.9, -.8]], [31, 'RF9', 1], [34, 'RF6', 1], [38, 'snow', [-.4, -2.0]], [41, 'snow', [3.0, .9]]];
const OFFS = [[-.11, .19], [.13, -.16], [.02, .02]];
const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
export default {
  id: 'R04', figs: ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'], focus: { behind: 8, keepBehind: 7.5 },
  arrows: { land: 'first' }, look: { expose: true },
  hide: () => ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4'],
  setup(ctx) {
    const { A, S, GY, cast } = ctx, at = ctx.shot.planAt, F = 1 / 30, sm = ctx.smooth, yaw = ctx.yawOf(270);
    const bp = A.blendPose;
    const PP = {}, base = {}, high = {}, aimed = {};
    for (const n of ORDER) PP[n] = A.posesFor(cast[n]);
    base.RF9 = bp(PP.RF9.restStand, PP.RF9.shieldBrace, .5, cast.RF9); high.RF9 = bp(PP.RF9.ready, PP.RF9.shieldHigh, .85, cast.RF9);
    base.RF8 = bp(PP.RF8.crouchReady, PP.RF8.shieldBrace, .55, cast.RF8); high.RF8 = bp(PP.RF8.heroStand, PP.RF8.shieldHigh, .8, cast.RF8);
    base.RF7 = bp(PP.RF7.ready, PP.RF7.shieldBrace, .6, cast.RF7); high.RF7 = bp(PP.RF7.crouchReady, PP.RF7.shieldHigh, .75, cast.RF7);
    base.RF6 = bp(PP.RF6.heroStand, PP.RF6.shieldBrace, .45, cast.RF6); high.RF6 = PP.RF6.shieldHigh;
    base.RF5 = PP.RF5.shieldBrace; high.RF5 = bp(PP.RF5.shieldHigh, PP.RF5.shieldCrush, .5, cast.RF5);
    for (const n of ORDER) aimed[n] = S.aimBoard(cast[n], A.addPose(high[n], { headPitch: .12, twist: .2, headYaw: .15 }), { side: 'L', normal: [0, .85, .52], up: [0, 1, 0] });
    const idles = A.lineup(5, 3, { bases: ORDER.map(n => base[n]),
      kinds: [['shiftFoot', 'glance'], ['hitch', 'chinUp'], ['adjust', 'lookDown'], ['glance', 'heft'], ['chinUp', 'shiftFoot']],
      arms: [[.4, .8], [.5, .4], [.6, .7], [.3, .6], [.5, .5]], carry: ORDER.map(() => ({ L: 'board', R: 'rest' })) });
    const idle = Object.fromEntries(ORDER.map((n, i) => [n, idles[i]]));
    // the hits on each man's board (time of the shaft): they jolt him
    const hitsOn = {}; for (const [f, who] of SHAFTS) if (who !== 'snow' && who !== 'RF5') (hitsOn[who] ??= []).push(at + f * F);
    const crush = n => ({ ...aimed[n], footL: PP[n].shieldCrush.footL, footR: PP[n].shieldCrush.footR, hips: PP[n].shieldCrush.hips, lean: PP[n].shieldCrush.lean, spine: PP[n].shieldCrush.spine });
    const markOf = (n, f) => {
      const m = MARKS[n]; let [x, z] = m;
      if (n === 'RF8') { const k = sm(33, 40, f); x += .38 * k; z += .1 * k; }
      return { x, z, yaw };
    };
    const qAt = (n, f, s) => {
      let q = bp(idle[n](s), aimed[n], sm(FUP[n], FUP[n] + 8, f), cast[n]);
      if (n === 'RF5') {
        const L = sm(18, 24, f), P = PP.RF5;
        q = bp(q, { ...q, armL: P.shieldBrace.armL, elbowL: P.shieldBrace.elbowL, wristL: P.shieldBrace.wristL, headPitch: (q.headPitch ?? 0) + .18 }, .7 * L, cast.RF5);
      } else if (n === 'RF6') {
        const turn = sm(30, 34, f), cr = sm(33, 39, f);
        q = A.addPose(q, { headYaw: .75 * turn, twist: .2 * turn });
        q = bp(q, crush('RF6'), .8 * cr, cast.RF6);
      } else if (n === 'RF7') {
        const cr = sm(40, 47, f);
        q = bp(q, A.addPose(crush('RF7'), { headPitch: .22 }), .9 * cr, cast.RF7);
      }
      for (const th of hitsOn[n] ?? []) { if (s >= th) { const e = Math.exp(-7 * (s - th)); q = A.addPose(q, { lean: -.09 * e, headPitch: -.1 * e, hips: [0, -.03 * e, 0], elbowL: .12 * e }); } }
      return q;
    };
    // RF5's fall
    const tHit = at + 26 * F;
    const from = qAt('RF5', 25, at + 25 * F);
    const col = A.collapse(cast.RF5, { at: tHit, kind: 'fold', from, mark: { x: MARKS.RF5[0], z: MARKS.RF5[1], yaw, y: GY }, dir: [.62, -.78], ground: GY });
    // the lens
    const lerp = (a, b, k) => a + (b - a) * k;
    const baseCam = t => { const k = Math.min(1, Math.max(0, (t - at) / (47 * F))), dn = sm(26, 44, (t - at) * 30); return { pos: ctx.v(lerp(8.72, 9.04, k), GY + lerp(1.0, 1.24, k) - .45 * dn, lerp(34.56, 34.22, k)), look: ctx.v(12.2, GY + 1.3 - .62 * dn, 30.7), fov: 42, roll: 0 }; };
    const st = { qAt, markOf, col, tHit, yaw, PP, camFn: baseCam };
    // the shafts, solved on the posed shot
    const mk = ctx.mark([12.2, 30.7], 222), impacts = [], cnt = {};
    SHAFTS.forEach(([f, who, o], idx) => {
      const th = at + f * F, down = PI / 4 + (hash(idx, 3) - .5) * .1, d = new ctx.T.Vector3(WAY[0] * Math.cos(down), -Math.sin(down), WAY[1] * Math.cos(down)).normalize();
      if (who === 'snow') {
        const [x, z] = mk(o[0], o[1]);
        ctx.shaft({ th, tip: ctx.v(x, GY - .12, z), way: WAY, down, kind: 'snow' });
        impacts.push({ t: th, weight: .6, at: [x, GY, z], dir: [WAY[0], -1, WAY[1]], res: 'miss' });
        return;
      }
      ctx.posedAt(f - 1, st);
      if (who === 'RF5') {
        const fg = cast.RF5, chest = fg.chest; chest.updateMatrixWorld(true);
        const depth = (fg.spec?.torso?.size?.[2] ?? .3) * (fg.baseScale ?? fg.scale?.x ?? 1);
        const tip = chest.localToWorld(ctx.v(.02, .3, -depth / 2)).addScaledVector(d, .10);
        ctx.shaft({ th, tip, way: WAY, down, kind: 'body', part: chest });
        impacts.push({ t: th, weight: 2, at: [tip.x, tip.y, tip.z], dir: [WAY[0], -1, WAY[1]], res: 'hit' });
      } else {
        const board = cast[who].props.shield; board.updateMatrixWorld(true);
        const k = cnt[who] = (cnt[who] ?? -1) + 1, [ox, oz] = OFFS[k] ?? OFFS[2], face = board.userData.face ?? .185;
        const tip = board.localToWorld(ctx.v(ox, -face, oz)).addScaledVector(d, .035);
        ctx.shaft({ th, tip, way: WAY, down, kind: 'board', part: board });
        impacts.push({ t: th, weight: 1, at: [tip.x, tip.y, tip.z], dir: [WAY[0], -1, WAY[1]], res: 'block' });
      }
    });
    st.camFn = ctx.CAM.impactCam(baseCam, impacts);
    ctx.skipArrows(a => a.t0 > 10.3 && a.t0 < 12.4 && (FIVE.includes(a.who) || (a.to && ORDER.some(n => Math.hypot(MARKS[n][0] - a.to[0], MARKS[n][1] - a.to[2]) < .8))));
    return st;
  },
  cam(ctx, f, t, st) {
    if (f >= 26) return ctx.fewLens(st.camFn, ['RF6', 'RF7', 'RF8', 'RF9'], { behind: 8 })(t);
    return st.camFn(t);
  },
  pose(ctx, f, s, st) {
    const { cast } = ctx;
    for (const n of ORDER) {
      if (n === 'RF5' && s >= st.tHit - 1e-9) { ctx.poser('RF5')(st.col(s)); continue; }
      ctx.stand(n, st.markOf(n, f), st.qAt(n, f, s), s);
    }
    cast.RF5.props.weapon.visible = f < 30;
  },
  faces(ctx) {
    const G = ctx.GY, SKYL = [2, G + 12, 30];
    return [
      { f: 0, who: 'RF5', emotion: 'fear', snap: true, look: SKYL }, { f: 18, who: 'RF5', emotion: 'notice' }, { f: 27, who: 'RF5', emotion: 'surprise', look: null, blink: false },
      { f: 29, who: 'RF5', emotion: 'pain' }, { f: 42, who: 'RF5', emotion: 'asleep' },
      { f: 0, who: 'RF6', emotion: 'fear', snap: true }, { f: 29, who: 'RF6', emotion: 'alarm', look: 'RF5' }, { f: 38, who: 'RF6', emotion: 'fear' },
      { f: 0, who: 'RF7', emotion: 'fury', snap: true }, { f: 32, who: 'RF7', emotion: 'shout', look: [-30, G + 1.6, 30] },
      { f: 0, who: 'RF8', emotion: 'alarm', snap: true }, { f: 30, who: 'RF8', emotion: 'fear' },
      { f: 0, who: 'RF9', emotion: 'fury', snap: true, look: SKYL }, { f: 33, who: 'RF9', emotion: 'alarm', look: 'RF5' },
    ];
  },
};
