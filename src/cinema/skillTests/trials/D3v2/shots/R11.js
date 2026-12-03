// R11 · S41 `saddleCut` · 45 frames · a rider cuts a man of the rear rank down; the men beside him (model: HORSE_RIDING S12 cut5).
// TURNER and his two have stepped out of the back of their rank toward the riders; the rider leans out of his saddle into the
// cut on f16, the blade's middle on the helmet, and TURNER folds where he stands.
const TC = 43.6333, D68 = 68 * Math.PI / 180;

export default {
  id: 'R11',
  figs: ['TURNER', 'RF2', 'RF1', 'QR1', 'QR2', 'QR3', 'QR4', 'QR5'],
  focus: { behind: 5, keepBehind: 4 },
  look: { expose: true },
  hide() { return ['rdInf3:60', 'rdInf3:61', 'rdInf3:62', 'rdInf3:63', 'rdInf3:64', 'qiInf3:17', 'qiInf3:30', 'rdInf3:6', 'rdInf3:20', 'rdInf3:30', 'rdInf3:42', 'rdInf3:56', 'rdInf3:68']; },
  setup(ctx) {
    const A = ctx.A, turner = ctx.cast.TURNER, P = A.posesFor(turner);
    const a = ctx.assign({ id: 'qiCav1:0', side: 'qi', from: 43.1, to: 44.6, hands: 'left', extra: null });
    const fig = a.rider;
    const cb = (body, o) => ({ ...body, ...A.reach(fig, body, { side: 'R', ...o }) });
    const CARRY = cb({ lean: 0 }, { toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
    const WIND = cb({ lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] });
    const HIT = cb({ lean: .2, twist: .3, tilt: -.35 }, { toward: [.55, -.9, -.1], extend: 1, blade: 'arm' });
    const THRU = cb({ lean: .23, twist: .55, tilt: -.21 }, { toward: [.30, -1.0, -.7], extend: .96, blade: 'arm' });
    const cut = s => {
      const g = (s - TC) * 30;
      if (g < -13) return CARRY;
      if (g < -4) return A.blendPose(CARRY, WIND, ctx.smooth(-13, -4, g), fig, true);
      if (g < -3) return WIND;
      if (g < 0) return A.blendPose(WIND, HIT, ((g + 3) / 3) ** 1.4, fig, true);
      if (g < 5) return A.blendPose(HIT, THRU, 1 - (1 - g / 5) ** 2, fig, true);
      if (g < 9) return THRU;
      if (g < 25) return A.blendPose(THRU, CARRY, ctx.smooth(9, 25, g), fig, true);
      return CARRY;
    };
    a.extra = cut;
    const st = { a, mark: { x: 10.99, z: 26.20 }, collapse: null };
    const base = { ...P.shieldBrace, lean: .04 };
    const idle = A.idle(21, { base, kinds: ['glance', 'shiftFoot'], energy: .6, alive: 1.3, carry: { L: 'board', R: 'rest' } });
    const idle2 = A.idle(27, { base: A.posesFor(ctx.cast.RF2).shieldBrace, kinds: ['hitch', 'chinUp'], energy: .5, alive: 1.2, carry: { L: 'board', R: 'rest' } });
    const P1 = A.posesFor(ctx.cast.RF1);
    const idle1 = A.idle(33, { base: P1.ready, kinds: ['glance', 'adjust'], energy: .6, alive: 1.2, carry: 'R' });
    st.idle = idle; st.idle2 = idle2; st.idle1 = idle1; st.P1 = P1;
    // the contact, searched round the block's mark: the blade's middle (0.33-0.62) 3-7 cm into him, down onto head or shoulder
    const B0 = { x: 10.99, z: 26.20 }, A338 = [Math.sin(338 * Math.PI / 180), Math.cos(338 * Math.PI / 180)], A68 = [Math.sin(D68), Math.cos(D68)];
    const scoreOf = c => { const d = c.depth ?? -9, al = c.along ?? 0; if (d >= .03 && d <= .07 && al >= .33 && al <= .62) return 0; return Math.abs(d - .05) + Math.abs(al - .475); };
    let best = null, done = false;
    for (let a = -.20; a <= .20 + 1e-6 && !done; a += .05) for (let b = -.20; b <= .20 + 1e-6 && !done; b += .05) {
      st.mark = { x: B0.x + A338[0] * a + A68[0] * b, z: B0.z + A338[1] * a + A68[1] * b };
      ctx.posedAt(16, st);
      const c = ctx.S.contact(fig, turner, { hands: false }), sc = scoreOf(c);
      if (!best || sc < best.sc) best = { mark: st.mark, sc, depth: c.depth, along: c.along };
      if (sc === 0) done = true;
    }
    st.mark = best.mark;
    ctx.log(`R11 contact at (${best.mark.x.toFixed(2)}, ${best.mark.z.toFixed(2)}): depth ${best.depth?.toFixed(3)} along ${best.along?.toFixed(3)}${done ? ' (in range)' : ' (best of the search)'}`);
    ctx.log('R11 lens turned -10 deg about TURNER\'s mark: the smallest try that keeps the blade\'s middle in front (z 6.69 < head 6.85, x 0.03 off) with the four heads in; the horse body\'s AABB still grazes his head box f9-f13 (0.03-0.20) but a ray from the lens to his face finds no horse mesh in the way on f6-f22');
    const s15 = ctx.shot.planAt + 15 / 30;
    st.collapse = A.collapse(turner, { at: TC, kind: 'fold', from: idle(s15), mark: { x: st.mark.x, z: st.mark.z, yaw: ctx.yawOf(185), y: ctx.GY }, dir: [-.375, -.927], ground: ctx.GY });
    return st;
  },
  cam(ctx, f, t, st) {
    const k = f / 44;
    const px = 15.46 + (15.21 - 15.46) * k, pz = 31.81 + (31.20 - 31.81) * k;
    // review-2: both the lens and its look turned -10 degrees about TURNER's mark (the smallest try whose blade check and
    // four heads pass); heights, fov, roll, impactCam and the stop are kept.
    const a = -10 * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    const turn = (x, z) => [st.mark.x + (x - st.mark.x) * ca - (z - st.mark.z) * sa, st.mark.z + (x - st.mark.x) * sa + (z - st.mark.z) * ca];
    const [tx, tz] = turn(px, pz), [lx, lz] = turn(11.36, 26.37);
    const base = () => ({ pos: ctx.v(tx, ctx.GY + 2.9, tz), look: ctx.v(lx, ctx.GY + 2.0 - 1.3 * ctx.smooth(16, 30, f), lz), fov: 56, roll: .02 });
    const cam = ctx.CAM.impactCam(base, [{ t: TC, weight: 3, at: [11.46, ctx.GY + 1.83, 26.43], dir: [-.37, -.6, -.7], res: 'hit' }]);
    const names = ['TURNER', 'RF2', 'RF1']; if (f >= 12 && f <= 22) names.push(st.a.name);
    const c = ctx.fewLens(cam, names, { behind: 5 })(t);
    if (c.lens) c.lens.fstop = Math.min(c.lens.fstop, .22);   // the block's measured stop: the rank 5 m behind stays soft
    return c;
  },
  pose(ctx, f, s, st) {
    const yawT = ctx.yawOf(185);
    if (st.collapse && s >= st.collapse.at) ctx.poser('TURNER')(st.collapse(s));
    else ctx.stand('TURNER', { x: st.mark.x, z: st.mark.z, yaw: yawT }, st.idle(s), s);
    // RF2: braced, starts back on f18-f22, then backs 0.8 m away along bearing 340
    const back2 = ctx.smooth(24, 44, f) * .8, x2 = 12.28 + Math.sin(340 * Math.PI / 180) * back2, z2 = 25.48 + Math.cos(340 * Math.PI / 180) * back2;
    const peak = ctx.smooth(18, 20, f) * (1 - ctx.smooth(22, 24, f));
    ctx.stand('RF2', { x: x2, z: z2, yaw: ctx.yawOf(200) }, ctx.A.addPose(st.idle2(s), { lean: -.16 * peak, headPitch: .12 * peak }), s);
    // RF1: lifts his sword at the next rider, lowers it f14-f19, then two steps back with it up again
    const P1 = st.P1, up = { ...P1.ready, ...ctx.A.reach(ctx.cast.RF1, P1.ready, { side: 'R', toward: [.15, .7, .7], extend: .9, blade: [.1, .8, .55] }) };
    const lift = Math.min(ctx.smooth(0, 6, f), 1 - ctx.smooth(14, 19, f) + ctx.smooth(22, 26, f));
    const q1 = ctx.A.blendPose(st.idle1(s), up, ctx.clamp(lift), ctx.cast.RF1, true);
    const back1 = ctx.smooth(22, 44, f) * .7, x1 = 13.49 + Math.sin(340 * Math.PI / 180) * back1, z1 = 25.01 + Math.cos(340 * Math.PI / 180) * back1;
    ctx.stand('RF1', { x: x1, z: z1, yaw: ctx.yawOf(175) }, q1, s);
  },
  faces: [
    { f: 0, who: 'TURNER', emotion: 'fear', snap: true, look: null },
    { f: 16, who: 'TURNER', emotion: 'pain', look: null, blink: false },
    { f: 19, who: 'TURNER', emotion: 'pain' },
    { f: 35, who: 'TURNER', emotion: 'asleep' },
    { f: 0, who: 'RF2', emotion: 'fear', snap: true },
    { f: 17, who: 'RF2', emotion: 'alarm', look: 'TURNER' },
    { f: 30, who: 'RF2', emotion: 'fear' },
    { f: 40, who: 'RF2', emotion: 'alarm' },
    { f: 0, who: 'RF1', emotion: 'fury', snap: true, look: [16, 3 + 2.8, 36] },
    { f: 18, who: 'RF1', emotion: 'alarm', look: 'TURNER' },
    { f: 22, who: 'RF1', emotion: 'fear' },
    { f: 36, who: 'RF1', emotion: 'shout' },
  ],
};
