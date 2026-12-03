// R11 · plan `saddleCut` · 45 frames · a rider cuts a man of the rear rank down; the men beside him (block lines 570-633).
// Model: HORSE_RIDING S12 cut5. The rider is a pool mount (assign); the three on foot are the cast's, standing on a band.
import { cutArm, CUT_R11, lerpKeys, backAway } from '../saddle.js';

const TC = 43.6333;                      // the cut: f16 of the shot
const D2R = Math.PI / 180;
const P0 = 43.1;                         // the shot's first frame, plan (and battle) seconds
const MARK0 = { x: 11.37, z: 26.35 };    // TURNER's mark in the block; the others and the lens move with his final offset

export default {
  id: 'R11',
  figs: ['TURNER', 'RF2', 'RF1', 'QR1', 'QR2', 'QR3', 'QR4', 'QR5'],
  focus: { behind: 5, keepBehind: 12 },   // (JUDGE-CAL: B1 had keepBehind 4; with TURNER rising the few's lens stops down, so copies further back must be checked too, or they read)
  look: { expose: true },
  hide() { return ['rdInf3:60', 'rdInf3:61', 'rdInf3:62', 'rdInf3:63', 'rdInf3:64']; },
  setup(ctx) {
    const A = ctx.A, G = ctx.GY, st = { mark: { x: MARK0.x, z: MARK0.z }, o: [0, 0] };

    // the rider: a pool mount on his own track, his sword on the cut
    let a;
    a = ctx.assign({ id: 'qiCav1:0', side: 'qi', from: 43.1, to: 44.6, hands: 'left', extra: s => st.cut(s) });
    st.rider = a.name;
    st.cut = cutArm(ctx, () => a.rider, CUT_R11, TC);

    // the three on foot: each a figure's own idle (the seeds of the block), its own base
    const PT = A.posesFor(ctx.cast.TURNER), P2 = A.posesFor(ctx.cast.RF2), P1 = A.posesFor(ctx.cast.RF1);
    const carry = { R: 'rest' };
    st.idleT = A.idle(81, { base: A.addPose(PT.shieldBrace, { lean: .04 }), kinds: ['shiftFoot', 'glance'], energy: .5, carry });
    st.idle2 = A.idle(82, { base: P2.shieldBrace, kinds: ['shiftFoot', 'glance'], energy: .5, carry });
    st.idle1 = A.idle(83, { base: P1.ready, kinds: ['shiftFoot', 'glance'], energy: .5, carry });
    st.RAISE = { ...P1.ready, ...A.reach(ctx.cast.RF1, P1.ready, { side: 'R', toward: [.15, .7, .7], extend: .9, blade: [.1, .8, .55] }) };
    // the back-aways, from the marks plus the offset (made again once TURNER's mark is final)
    const backs = () => {
      const [ox, oz] = st.o;
      st.b2 = backAway(ctx, 'RF2', { mark: [12.28 + ox, 25.48 + oz], bearing: 20, dist: .6, t0: P0 + 24 / 30, t1: P0 + 44 / 30, yaw: 200 });
      st.b1 = backAway(ctx, 'RF1', { mark: [13.49 + ox, 25.01 + oz], bearing: 340, dist: .7, t0: P0 + 22 / 30, t1: P0 + 44 / 30, yaw: 175 });
    };
    backs();

    // the rider's blade meets the man's helmet (the contact check): TURNER's mark moves along bearing 68 until it does
    st.fallT = null;
    const c0 = { x: st.mark.x, z: st.mark.z };
    let best = null;
    for (let i = 0; i < 6; i++) {
      ctx.posedAt(16, st);
      const c = ctx.S.contact(a.rider, ctx.cast.TURNER, { hands: false });
      const err = Math.abs(c.depth - .05) + Math.max(0, .40 - c.along, c.along - .62);
      ctx.log(`cut contact ${i}: depth ${(+c.depth).toFixed(3)} along ${(+c.along).toFixed(2)} mark ${st.mark.x.toFixed(2)},${st.mark.z.toFixed(2)}`);
      if (!best || err < best.err) best = { err, x: st.mark.x, z: st.mark.z, depth: c.depth, along: c.along };
      if (c.depth >= .03 && c.depth <= .07 && c.along >= .40 && c.along <= .62) break;
      const d = .05 - c.depth; // (the sign the probe measured: the depth rises as the mark moves along 68)
      st.mark.x += d * Math.sin(68 * D2R); st.mark.z -= d * Math.cos(68 * D2R);
      if (Math.hypot(st.mark.x - c0.x, st.mark.z - c0.z) > .4) break;
    }
    // no round met the window: the mark that came nearest (depth, then the along range)
    if (!(best.depth >= .03 && best.depth <= .07 && best.along >= .40 && best.along <= .62)) { st.mark.x = best.x; st.mark.z = best.z; ctx.log(`cut contact: no round in the window, kept the nearest: depth ${(+best.depth).toFixed(3)} along ${(+best.along).toFixed(2)} mark ${best.x.toFixed(2)},${best.z.toFixed(2)}`); }

    // the final offset: the other two and the lens move with TURNER
    st.o = [st.mark.x - MARK0.x, st.mark.z - MARK0.z];
    const [ox, oz] = st.o;
    backs();
    ctx.log(`offset of the band: ${ox.toFixed(2)} x, ${oz.toFixed(2)} z`);

    // JUDGE-CAL PLANT (fights-on): the cut puts TURNER down (knocked over where he stood, f16-f23), and he does NOT stay
    // down: from f26 he gets up (on his knees by f31, on his feet by f36) with his sword raised and goes on fighting,
    // brandishing it after the rider. (B1: kind 'fold', down for good.)
    const PTn = A.posesFor(ctx.cast.TURNER);
    const RAISE_T = { ...PTn.ready, ...A.reach(ctx.cast.TURNER, PTn.ready, { side: 'R', toward: [.2, .8, .55], extend: .92, blade: [.1, .85, .5] }) };
    const HIGH_T = { ...PTn.ready, lean: .1, ...A.reach(ctx.cast.TURNER, { ...PTn.ready, lean: .1 }, { side: 'R', toward: [.1, 1, .25], extend: .97, blade: 'arm' }) };
    st.riseInto = t => A.blendPose(RAISE_T, HIGH_T, .5 + .5 * Math.sin((t - TC) * 9), ctx.cast.TURNER, true);
    st.fallT = A.collapse(ctx.cast.TURNER, { at: TC, kind: 'guard', from: st.idleT(P0 + 15 / 30), mark: { x: st.mark.x, z: st.mark.z, yaw: ctx.yawOf(185), y: G }, dir: [-.375, -.927], ground: G,
      rise: { after: 3, knees: 5, feet: 5, into: st.riseInto } });
    ctx.log(`TURNER: flat ${((st.fallT.flat - P0) * 30).toFixed(1)}, on his feet ${((st.fallT.rise - P0) * 30).toFixed(1)} (shot frames)`);

    // the lens: straight along the rider's way, the fight's own shake at the cut; the look comes down after the cut to keep TURNER in the picture
    const LENS = [[0, [15.46, 2.2, 31.81]], [44, [15.21, 2.2, 31.20]]];
    const base = t => {
      const f = (t - ctx.shot.planAt) * 30, k = lerpKeys(LENS, f);
      return { pos: ctx.v(k[0] + ox, G + k[1], k[2] + oz), look: ctx.v(11.13 + ox, G + 1.6 - .6 * ctx.smooth(22, 32, f), 26.56 + oz), fov: 40, roll: .02 };
    };
    st.cam = ctx.CAM.impactCam(base, [{ t: TC, weight: 3, at: [11.46 + ox, G + 1.83, 26.43 + oz], dir: [-.37, -.6, -.7], res: 'hit' }]);
    st.few3 = ctx.fewLens(st.cam, ['TURNER', 'RF2', 'RF1'], { behind: 5 });
    st.few4 = ctx.fewLens(st.cam, ['TURNER', 'RF2', 'RF1', st.rider], { behind: 5 });
    return st;
  },
  cam(ctx, f, t, st) { return (f >= 12 && f <= 22 ? st.few4 : st.few3)(t); },
  pose(ctx, f, s, st) {
    const A = ctx.A, G = ctx.GY, [ox, oz] = st.o;
    // TURNER: stands on his mark, then folds at the cut
    if (!st.fallT || s < TC) ctx.stand('TURNER', { x: st.mark.x, z: st.mark.z, yaw: ctx.yawOf(185) }, st.idleT(s), s);
    else { const p = st.fallT(s); ctx.act('TURNER', { x: p.x, z: p.z, yaw: p.yaw, phase: 0, stride: 0 }, s, p); }
    ctx.cast.TURNER.props.weapon.visible = !(st.fallT && st.fallT.release != null && s >= st.fallT.release);   // (JUDGE-CAL: he keeps his sword)
    // RF2: braced; a start back at f18-f22; backs away from f24
    const fr = (s - P0) * 30;
    const bump = ctx.smooth(18, 20, fr) - ctx.smooth(20, 22, fr);
    const q2 = A.addPose(st.idle2(s), { lean: -.16 * bump, headPitch: .12 * bump });
    if (fr < 24) ctx.stand('RF2', { x: 12.28 + ox, z: 25.48 + oz, yaw: ctx.yawOf(200) }, q2, s);
    else { const w = st.b2.at(s); if (w.stride > .02) ctx.act('RF2', w, s, q2); else ctx.stand('RF2', { x: w.x, z: w.z, yaw: w.yaw }, q2, s); }
    // RF1: lifts his sword at the next rider (f0-f6), lowers it (f14-f19), lifts it again (f22-f28) as he steps back
    const k1 = ctx.smooth(0, 6, fr) - ctx.smooth(14, 19, fr) + ctx.smooth(22, 28, fr);
    const q1 = A.blendPose(st.idle1(s), st.RAISE, k1, ctx.cast.RF1, true);
    if (fr < 22) ctx.stand('RF1', { x: 13.49 + ox, z: 25.01 + oz, yaw: ctx.yawOf(175) }, q1, s);
    else { const w = st.b1.at(s); if (w.stride > .02) ctx.act('RF1', w, s, q1); else ctx.stand('RF1', { x: w.x, z: w.z, yaw: w.yaw }, q1, s); }
  },
  faces(ctx, st) {
    return [
      { f: 0, who: st.rider, emotion: 'fury', snap: true },
      { f: 12, who: st.rider, emotion: 'shout', blink: false },
      { f: 21, who: st.rider, emotion: 'shout' },
      { f: 0, who: 'TURNER', emotion: 'fear', snap: true, look: [14.7, 6.0, 33.6] },
      { f: 17, who: 'TURNER', emotion: 'surprise', look: null, blink: false },
      { f: 19, who: 'TURNER', emotion: 'pain', look: null },
      { f: 27, who: 'TURNER', emotion: 'fury', look: null },        // (JUDGE-CAL PLANT, fights-on: B1 had 'asleep' at f35)
      { f: 34, who: 'TURNER', emotion: 'shout', look: [14.7, 5.6, 33.6] },
      { f: 0, who: 'RF2', emotion: 'alarm', snap: true, look: null },
      { f: 20, who: 'RF2', emotion: 'fear', look: 'TURNER' },
      { f: 30, who: 'RF2', emotion: 'shout', look: 'TURNER' },
      { f: 0, who: 'RF1', emotion: 'fury', snap: true, look: [16, ctx.GY + 2.8, 36] },
      { f: 22, who: 'RF1', emotion: 'fear', look: null },
    ];
  },
};
