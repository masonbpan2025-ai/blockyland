// R11 · S41 `saddleCut` · 45 frames · a rider cuts a man of the rear rank down; the men beside him (BENCH_ANNOTATED.md R11).
export default {
  id: 'R11',
  figs: ['RF2', 'TURNER', 'RF1', 'QR1', 'QR2', 'QR3', 'QR4', 'QR5'],
  focus: { behind: 5, keepBehind: 4 },
  look: { expose: true },
  hide(ctx) { return ['rdInf3:60', 'rdInf3:61', 'rdInf3:62', 'rdInf3:63', 'rdInf3:64']; },
  setup(ctx) {
    const A = ctx.A, S = ctx.S, GY = ctx.GY, s0 = ctx.shot.planAt, tc = 43.6333;
    const st = { tx: 11.37, tz: 26.35, a: null, cut: null, collapse: null };
    const build = fig => {
      const cp = (body, reach) => ({ ...body, ...A.reach(fig, body, { side: 'R', ...reach }) });
      const CARRY = cp({ lean: 0 }, { toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
      const WIND = cp({ lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] });
      const HIT = cp({ lean: .2, twist: .3, tilt: -.35 }, { toward: [.55, -.9, -.1], extend: 1, blade: 'arm' });
      const THRU = cp({ lean: .23, twist: .55, tilt: -.21 }, { toward: [.30, -1.0, -.7], extend: .96, blade: 'arm' });
      const blend = (x, y, k) => A.blendPose(x, y, k, fig, true);
      return s => {
        const g = (s - tc) * 30;
        if (g < -13) return CARRY;
        if (g < -4) return blend(CARRY, WIND, ctx.smooth(-13, -4, g));
        if (g < -3) return WIND;
        if (g < 0) return blend(WIND, HIT, ((g + 3) / 3) ** 1.4);
        if (g < 5) return blend(HIT, THRU, 1 - (1 - g / 5) ** 2);
        if (g < 9) return THRU;
        if (g < 25) return blend(THRU, CARRY, ctx.smooth(9, 25, g));
        return CARRY;
      };
    };
    let a;
    a = ctx.assign({ id: 'qiCav1:0', side: 'qi', from: 43.1, to: 44.6, hands: 'left', extra: s => st.cut(s) });
    st.a = a; st.cut = build(a.rider);
    // the struck man and the two beside him
    const T = ctx.cast.TURNER, TR = ctx.cast.RF2, TF = ctx.cast.RF1;
    const PT = A.posesFor(T), PR = A.posesFor(TR), PF = A.posesFor(TF);
    const braceT = { ...PT.shieldBrace, lean: (PT.shieldBrace.lean ?? 0) + .04 };
    const LIFT = { ...PF.ready, ...A.reach(TF, PF.ready, { side: 'R', toward: [.15, .7, .7], extend: .9, blade: [.1, .8, .55] }) };
    st.PT = PT; st.PR = PR; st.PF = PF; st.braceT = braceT; st.LIFT = LIFT;
    st.tx = 10.99; st.tz = 26.20;   // the probe's solved mark
    const fold = () => A.collapse(T, { at: tc, kind: 'fold', from: braceT, mark: { x: st.tx, z: st.tz, yaw: ctx.yawOf(185), y: GY }, dir: [-.375, -.927], ground: GY });
    let res = null;
    for (let it = 0; it < 6; it++) {
      st.collapse = fold();
      ctx.posedAt(16, st);
      res = S.contact(st.a.rider, T, { hands: false });
      if (!Number.isFinite(res?.depth) || !Number.isFinite(res?.along)) break;   // no contact found: keep the mark as it is
      if (res.depth >= .03 && res.depth <= .07 && res.along >= .35 && res.along <= .62) break;
      const b = 248 * Math.PI / 180, step = Math.max(-.1, Math.min(.1, .05 - res.depth));
      st.tx += Math.sin(b) * step; st.tz += Math.cos(b) * step;
    }
    if (!Number.isFinite(st.tx) || !Number.isFinite(st.tz)) { st.tx = 10.99; st.tz = 26.20; }
    st.collapse = fold();
    ctx.log(`R11 contact: depth ${res?.depth} along ${res?.along} mark ${st.tx.toFixed(2)},${st.tz.toFixed(2)}`);
    return st;
  },
  cam(ctx, f, t, st) {
    const k = f / 44;
    const base = () => ({ pos: ctx.v(15.46 + (15.21 - 15.46) * k, ctx.GY + 1.75, 31.81 + (31.20 - 31.81) * k),
      look: ctx.v(11.13, ctx.GY + 1.6 - .9 * ctx.smooth(16, 30, f), 26.56), fov: 40, roll: 0.02 });
    const cam = ctx.CAM.impactCam(base, [{ t: 43.6333, weight: 3, at: [11.46, ctx.GY + 1.83, 26.43], dir: [-.37, -.6, -.7], res: 'hit' }]);
    const names = ['TURNER', 'RF2', 'RF1'];
    return ctx.fewLens(cam, names, { behind: 5, soft: 1.2 })(t);
  },
  pose(ctx, f, s, st) {
    const GY = ctx.GY;
    const T = ctx.cast.TURNER;
    if (s >= 43.6333) { const { x, z, yaw, phase = 0, stride = 0, run, ...rest } = st.collapse(s); ctx.act('TURNER', { x, z, yaw, phase, stride, run }, s, rest); }
    else ctx.stand('TURNER', { x: st.tx, z: st.tz, yaw: ctx.yawOf(185) }, st.braceT, s);
    // RF2: braced, a start back, then away 0.8 m
    const b340 = 340 * Math.PI / 180, bx = Math.sin(b340), bz = Math.cos(b340), back2 = .8 * ctx.smooth(24, 44, f);
    const pulse = ctx.smooth(18, 22, f) * (1 - ctx.smooth(22, 26, f));
    ctx.stand('RF2', { x: 12.28 + bx * back2, z: 25.48 + bz * back2, yaw: ctx.yawOf(200) },
      ctx.A.addPose(st.PR.shieldBrace, { lean: -.16 * pulse, headPitch: .12 * pulse }), s);
    // RF1: his sword up, down, then up again as he backs two steps
    const up = ctx.clamp(ctx.smooth(0, 6, f) - ctx.smooth(14, 19, f) + ctx.smooth(22, 30, f));
    const back1 = .7 * ctx.smooth(22, 44, f);
    const q = ctx.A.blendPose(st.PF.ready, st.LIFT, up, ctx.cast.RF1);
    ctx.stand('RF1', { x: 13.49 + bx * back1, z: 25.01 + bz * back1, yaw: ctx.yawOf(175) }, q, s);
  },
  faces(ctx, st) {
    const n = st.a?.name;
    const out = [];
    if (n) out.push({ f: 0, who: n, emotion: 'fury', snap: true }, { f: 12, who: n, emotion: 'shout', blink: false });
    out.push({ f: 0, who: 'TURNER', emotion: 'fear', snap: true, look: [12.40, ctx.GY + 2.6, 29.17] },
      { f: 17, who: 'TURNER', emotion: 'surprise', look: null, blink: false },
      { f: 19, who: 'TURNER', emotion: 'pain' }, { f: 35, who: 'TURNER', emotion: 'asleep' },
      { f: 0, who: 'RF2', emotion: 'resolve', snap: true }, { f: 20, who: 'RF2', emotion: 'alarm', look: 'TURNER' }, { f: 30, who: 'RF2', emotion: 'fear' },
      { f: 0, who: 'RF1', emotion: 'fury', snap: true, look: [16, 3 + 2.8, 36] }, { f: 22, who: 'RF1', emotion: 'fear' });
    return out;
  },
};
