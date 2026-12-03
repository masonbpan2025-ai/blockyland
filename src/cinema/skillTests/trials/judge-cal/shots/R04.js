// R04 · plan `volleyLands` · 48 frames · the volley comes down on five raiders under their boards (BENCH_ANNOTATED.md
// R04; model: ARCHERY S4 rain). The five stand in a line facing west with their boards up over their heads; the first
// volley lands in the boards, in the snow, and in RF5's chest; RF5 folds where he stands and the others answer.
const lerpKeys = (K, f) => { if (f <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (f <= K[i][0]) { const k = (f - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[i - 1][1].map((a, j) => a + (K[i][1][j] - a) * k); } return K[K.length - 1][1]; };

const T0 = 13.5;                                                     // the plan's clock at f0 (planAt)
const ORDER = ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'];                 // lineup index 0..4 (west to east along the line)
const MARKS = { RF9: [10.41, 28.95], RF8: [11.20, 29.94], RF7: [12.20, 30.70], RF6: [13.23, 31.42], RF5: [13.99, 32.45] };
const FIVE = ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4'];
const MARK_LIST = ORDER.map(n => MARKS[n]);
const FUP = { RF7: 0, RF9: 2, RF6: 4, RF8: 6, RF5: 8 };             // the frame each board starts to go up
const WAY = [0.9994, 0.035];
const JIT = [.03, -.02, .04, -.04, .01, .02, -.03, 0, .04, -.01, .03, -.02, .01];
const OFFS = [[-.11, .19], [.13, -.16]];                             // a man's first and second shaft in his board
const LEGS = p => ({ footL: p.footL, footR: p.footR, hips: p.hips });
// the volley, frame by frame: [f, into, s, d] (into: a raider's board, 'snow' with its place in the band, or 'chest')
const TABLE = [
  [10, 'RF7'], [12, 'snow', -1.6, -1.0], [14, 'RF9'], [17, 'RF6'], [19, 'snow', .6, -1.6], [21, 'RF8'], [24, 'RF7'],
  [26, 'chest'], [29, 'snow', 1.9, -.8], [31, 'RF9'], [34, 'RF6'], [38, 'snow', -.4, -2.0], [41, 'snow', 3.0, .9]];
// the frames at which each board takes a shaft (the jolts)
const HITS = {};
for (const [f, who] of TABLE) if (who !== 'snow' && who !== 'chest') (HITS[who] ??= []).push(T0 + f / 30);

export default {
  id: 'R04',
  figs: ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'],
  focus: { behind: 8, keepBehind: 7.5 },
  arrows: { land: 'first' },
  look: { expose: true },
  setup(ctx) {
    const { A, S, T, GY, v } = ctx, yaw = ctx.yawOf(270);
    // the lens: straight from f0 to f47, look fixed
    const K = [[0, [8.72, GY + 1.0, 34.56]], [47, [9.04, GY + 1.24, 34.22]]], LOOK = v(12.2, GY + 1.3, 30.7);
    const base = t => { const f = (t - ctx.shot.planAt) * 30, p = lerpKeys(K, f); return { pos: v(p[0], p[1], p[2]), look: LOOK, fov: 42, roll: 0 }; };

    // every man's idle and the board up over his head
    const P = {}, bases = {}, aimed = {};
    const SPEC = {
      RF9: p => [A.blendPose(p.restStand, p.shieldBrace, .5), A.blendPose(p.ready, p.shieldHigh, .85)],
      RF8: p => [A.blendPose(p.crouchReady, p.shieldBrace, .55), A.blendPose(p.heroStand, p.shieldHigh, .8)],
      RF7: p => [A.blendPose(p.ready, p.shieldBrace, .6), A.blendPose(p.crouchReady, p.shieldHigh, .75)],
      RF6: p => [A.blendPose(p.heroStand, p.shieldBrace, .45), p.shieldHigh],
      RF5: p => [p.shieldBrace, A.blendPose(p.shieldHigh, p.shieldCrush, .5)],
    };
    for (const n of ORDER) {
      const fig = ctx.cast[n]; P[n] = A.posesFor(fig);
      const [b, h] = SPEC[n](P[n]);
      bases[n] = b;
      aimed[n] = S.aimBoard(fig, A.addPose(h, { headPitch: .12, twist: .2, headYaw: .15 }), { side: 'L', normal: [0, .85, .52], up: [0, 1, 0] });
    }
    const idle = A.lineup(5, 3, {
      bases: ORDER.map(n => bases[n]),
      kinds: [['shiftFoot', 'glance'], ['hitch', 'chinUp'], ['adjust', 'lookDown'], ['glance', 'heft'], ['chinUp', 'shiftFoot']],
      arms: [[.4, .8], [.5, .4], [.6, .7], [.3, .6], [.5, .5]],
      carry: ORDER.map(() => ({ L: 'board', R: 'rest' })),
    });
    // JUDGE-CAL PLANT (board-low): RF7 keeps his board down at his left hip, its face out to his side, through the whole
    // volley (B1 raised it over his head from f0-f8)
    const f7 = ctx.cast.RF7, b7 = bases.RF7;
    const low7 = S.aimBoard(f7, { ...b7, ...A.reach(f7, b7, { side: 'L', toward: [-.32, -1, .18], extend: .95 }) }, { side: 'L', normal: [-1, 0, .4], up: [0, 1, 0] });
    const LOW7 = { armL: low7.armL, elbowL: low7.elbowL, wristL: low7.wristL };
    const boardQ = (n, s, f) => n === 'RF7' ? { ...idle[ORDER.indexOf(n)](s), ...LOW7 } : A.blendPose(idle[ORDER.indexOf(n)](s), aimed[n], ctx.smooth(FUP[n], FUP[n] + 8, f));
    const jolt = (q, n, s) => {
      let out = q;
      for (const h of HITS[n] ?? []) { const u = s - h; if (u >= 0 && u < .6) { const e = Math.exp(-7 * u); out = A.addPose(out, { lean: -.09 * e, headPitch: -.1 * e, hips: [0, -.03 * e, 0], elbowL: .12 * e }); } }
      return out;
    };
    // RF5 keeps his board up over his head (JUDGE-CAL: B1 lowered it to his chest at f18-f24, which two judges named
    // board-low; taken out so the planted RF7 is the only low board) and is struck at f26
    const pre5 = (s, f) => {
      const k = ctx.smooth(18, 24, f);
      const q = A.blendPose(idle[4](s), aimed.RF5, ctx.smooth(8, 16, f));
      return A.addPose(q, { headPitch: .18 * k });
    };
    const fall5 = A.collapse(ctx.cast.RF5, { at: 14.3667, kind: 'back', from: pre5(T0 + 25 / 30, 25), mark: { x: 13.99, z: 32.45, yaw, y: GY }, dir: [.62, -.78], ground: GY });
    const st = { P, aimed, idle, boardQ, jolt, pre5, fall5, cam: null, few: null, shafts: [] };

    // the shafts: each one posed the frame before, then placed on its board, its chest or the snow
    const counts = {};
    TABLE.forEach(([f, who, sa, sd], k) => {
      ctx.posedAt(f - 1, st);
      const th = T0 + f / 30, down = Math.PI / 4 + JIT[k];
      const d = new T.Vector3(WAY[0] * Math.cos(down), -Math.sin(down), WAY[1] * Math.cos(down));
      let tip, kind, part = null;
      if (who === 'chest') {
        const C = ctx.cast.RF5.chest, depth = ctx.cast.RF5.spec?.torso?.size?.[2] ?? .3;
        const a = C.localToWorld(v(.02, .3, -depth / 2)), b = C.localToWorld(v(.02, .3, depth / 2));
        const front = a.dot(d) < b.dot(d) ? a : b;
        tip = front.clone().addScaledVector(d, .10); kind = 'body'; part = C;
        ctx.log('chest tip x', +tip.x.toFixed(3), 'y', +tip.y.toFixed(3), 'z', +tip.z.toFixed(3));
      } else if (who === 'snow') {
        const [x, z] = ctx.mark([12.2, 30.7], 222)(sa, sd);
        tip = v(x, GY - .12, z); kind = 'snow';
      } else {
        const n = counts[who] ?? 0; counts[who] = n + 1; const [ox, oz] = OFFS[n];
        const B = ctx.cast[who].props.shield;
        const a = B.localToWorld(v(ox, -.185, oz)), b = B.localToWorld(v(ox, .185, oz));
        const side = a.dot(d) < b.dot(d) ? 'minus' : 'plus';
        tip = (side === 'minus' ? a : b).clone().addScaledVector(d, .035); kind = 'board'; part = B;
        ctx.log(`${who} shaft #${n} f${f} face ${side} .185`);
      }
      st.shafts.push(ctx.shaft({ th, tip, way: WAY, down, kind, part }));
    });
    // (JUDGE-CAL check: with RF5's board kept up, does the shaft into his chest pass through it? the leg's last 1.6 m)
    { const e = st.shafts.find(x => x.kind === 'body'); ctx.posedAt(25, st); const box = new T.Box3().setFromObject(ctx.cast.RF5.props.shield), d = new T.Vector3(WAY[0] * Math.cos(e.down), -Math.sin(e.down), WAY[1] * Math.cos(e.down));
      let hit = null; for (let u = .06; u < 1.6; u += .02) { const p = e.tip.clone().addScaledVector(d, -u); if (box.containsPoint(p)) { hit = u; break; } }
      ctx.log(`chest shaft vs RF5's board at f25: ${hit === null ? 'clear' : 'THROUGH at ' + hit.toFixed(2) + ' m before the tip'}`); }
    ctx.skipArrows(a => a.t0 > 10.3 && a.t0 < 12.4 && (FIVE.includes(a.who) || (a.to && MARK_LIST.some(([mx, mz]) => Math.hypot(mx - a.to[0], mz - a.to[2]) < .8))));

    // the lens: one impact per shaft, the chest's heavier; from f40 the few's own
    const IMP = st.shafts.map(e => ({ t: e.th, weight: e.kind === 'body' ? 2 : 1, at: [e.tip.x, e.tip.y, e.tip.z], dir: [WAY[0], -1, WAY[1]], res: e.kind === 'body' ? 'hit' : 'block' }));
    st.cam = ctx.CAM.impactCam(t => base(t), IMP);
    st.few = ctx.fewLens(st.cam, ['RF6', 'RF7', 'RF8', 'RF9'], { behind: 8 }); st.few5 = ctx.fewLens(st.cam, ['RF5', 'RF6', 'RF7', 'RF8', 'RF9'], { behind: 8 });
    return st;
  },
  hide: () => ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4'],
  cam(ctx, f, t, st) { return f >= 26 ? st.few(t) : st.cam(t); },
  pose(ctx, f, s, st) {
    const { A, GY } = ctx, yaw = ctx.yawOf(270), k = ctx.smooth;
    const { P, aimed, boardQ, jolt } = st, legs = LEGS;
    // RF9 holds his board; RF8 steps back 0.38 m east and 0.1 m south; RF7 sinks under his board; RF6 turns to the fallen
    const q9 = jolt(boardQ('RF9', s, f), 'RF9', s);
    const k8 = k(33, 40, f), m8 = { x: 11.20 + .38 * k8, z: 29.94 + .1 * k8 };
    const q8 = jolt(boardQ('RF8', s, f), 'RF8', s);
    let q7 = boardQ('RF7', s, f);
    q7 = A.blendPose(q7, A.addPose({ ...q7, ...legs(P.RF7.shieldCrush) }, { headPitch: .22 }), .9 * k(40, 47, f));   // (JUDGE-CAL: he sinks, the board stays at his hip)
    q7 = jolt(q7, 'RF7', s);
    let q6 = boardQ('RF6', s, f);
    q6 = A.blendPose(q6, { ...aimed.RF6, ...legs(P.RF6.shieldCrush) }, .8 * k(33, 39, f));
    const k6 = k(30, 34, f);
    q6 = A.addPose(q6, { headYaw: .75 * k6, twist: .2 * k6 });
    q6 = jolt(q6, 'RF6', s);
    ctx.stand('RF9', { x: MARKS.RF9[0], z: MARKS.RF9[1], yaw }, q9, s);
    ctx.stand('RF8', { x: m8.x, z: m8.z, yaw }, q8, s);
    ctx.stand('RF7', { x: MARKS.RF7[0], z: MARKS.RF7[1], yaw }, q7, s);
    ctx.stand('RF6', { x: MARKS.RF6[0], z: MARKS.RF6[1], yaw }, q6, s);
    // RF5: standing until the blow, then the fold where he stands
    if (s < 14.3667) ctx.stand('RF5', { x: MARKS.RF5[0], z: MARKS.RF5[1], yaw }, st.pre5(s, f), s);
    else { const p = st.fall5(s); ctx.act('RF5', { x: p.x, z: p.z, yaw: p.yaw, phase: 0, stride: 0 }, s, p); }
    ctx.cast.RF5.props.weapon.visible = true;
  },
  faces: [
    { f: 0, who: 'RF5', emotion: 'fear', look: [2, 15, 30], snap: true },
    { f: 18, who: 'RF5', emotion: 'notice' },
    { f: 27, who: 'RF5', emotion: 'surprise', look: null, blink: false },
    { f: 29, who: 'RF5', emotion: 'pain' },
    { f: 42, who: 'RF5', emotion: 'asleep' },
    { f: 0, who: 'RF6', emotion: 'fear', snap: true },
    { f: 29, who: 'RF6', emotion: 'alarm', look: 'RF5' },
    { f: 38, who: 'RF6', emotion: 'fear' },
    { f: 0, who: 'RF7', emotion: 'fury', snap: true },
    { f: 32, who: 'RF7', emotion: 'shout', look: [-30, 4.6, 30] },
    { f: 0, who: 'RF8', emotion: 'alarm', snap: true },
    { f: 30, who: 'RF8', emotion: 'fear' },
    { f: 0, who: 'RF9', emotion: 'fury', look: [2, 15, 30], snap: true },
    { f: 33, who: 'RF9', emotion: 'alarm', look: 'RF5' },
  ],
};
