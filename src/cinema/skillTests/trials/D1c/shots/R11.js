// R11 · S41 `saddleCut` · 43.10-44.60 s · 45 frames · a rider cuts a man of the rear rank down; the men beside him.
// Model: HORSE_RIDING S12 `cut5` (past the rider's sword shoulder at the struck man's face, the rider leaning out).
const TC = 43.6333;
export default {
  id: 'R11',
  figs: ['TURNER', 'RF2', 'RF1', 'QR1', 'QR2', 'QR3', 'QR4', 'QR5'],
  focus: { behind: 5, keepBehind: 4 },
  look: { expose: true },
  hide() { return ['rdInf3:60', 'rdInf3:61', 'rdInf3:62', 'rdInf3:63', 'rdInf3:64']; },
  setup(ctx) {
    const B = ctx.A, T = ctx.cast.TURNER, F2 = ctx.cast.RF2, F1 = ctx.cast.RF1;
    const CUT = (fig, body, o) => ({ ...body, ...B.reach(fig, body, { side: 'R', ...o }) });
    const armOf = fig => {
      const CARRY = CUT(fig, { lean: 0 }, { toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
      const WIND = CUT(fig, { lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] });
      const HIT = CUT(fig, { lean: .2, twist: .3, tilt: -.35 }, { toward: [.55, -.5, -.1], extend: 1, blade: 'arm' });
      const THRU = CUT(fig, { lean: .23, twist: .55, tilt: -.21 }, { toward: [.30, -.78, -.7], extend: .96, blade: 'arm' });
      return s => { const g = (s - TC) * 30;
        if (g < -13) return CARRY;
        if (g < -4) return B.blendPose(CARRY, WIND, ctx.smooth(-13, -4, g), fig, true);
        if (g < -3) return WIND;
        if (g < 0) return B.blendPose(WIND, HIT, ((g + 3) / 3) ** 1.4, fig, true);
        if (g < 5) return B.blendPose(HIT, THRU, 1 - (1 - g / 5) ** 2, fig, true);
        if (g < 9) return THRU;
        if (g < 25) return B.blendPose(THRU, CARRY, ctx.smooth(9, 25, g), fig, true);
        return CARRY; };
    };
    const PA = B.posesFor(T), P2 = B.posesFor(F2), P1 = B.posesFor(F1);
    const bracedT = () => ({ ...PA.shieldBrace, lean: (PA.shieldBrace.lean ?? 0) + .04 });
    const tPose = () => ({ ...bracedT(), headYaw: -.05 });
    const st = { turner: { x: 11.37, z: 26.10 } };
    st.tPose = tPose;
    st.f2 = (f) => {
      const e = ctx.smooth(18, 21, f) * (1 - ctx.smooth(21, 25, f));
      return B.addPose(P2.shieldBrace, { lean: -.16 * e, headPitch: .12 * e });
    };
    st.f1 = (f) => {
      const up = { ...P1.ready, ...B.reach(F1, P1.ready, { side: 'R', toward: [.15, .7, .7], extend: .9, blade: [.1, .8, .55] }) };
      if (f < 6) return B.blendPose(P1.ready, up, ctx.smooth(0, 6, f), F1, true);
      if (f < 14) return up;
      if (f < 19) return B.blendPose(up, P1.ready, ctx.smooth(14, 19, f), F1, true);
      if (f < 22) return B.blendPose(P1.ready, up, ctx.smooth(19, 22, f), F1, true);
      return up;
    };
    const a = ctx.assign({ id: 'qiCav1:0', side: 'qi', from: 43.1, to: 44.6, hands: 'left', extra: s => st.cut(s) });
    st.riderName = a.name; st.rider = a.rider; st.cut = armOf(a.rider);
    let check = null;
    for (let n = 0; n < 4; n++) {
      st.collapse = B.collapse(T, { at: TC, kind: 'fold', from: tPose(), mark: { x: st.turner.x, z: st.turner.z, yaw: ctx.yawOf(185), y: ctx.GY }, dir: [-.375, -.927], ground: ctx.GY });
      ctx.posedAt(16, st);
      check = ctx.S.contact(a.rider, T, { hands: false }); ctx.log('R11 iter', n, check.depth, check.along, check.part);
      if (check.depth >= -.008 && check.depth <= .06) break;
      if (n < 5) { const d = Math.max(-.12, Math.min(.12, .6 * (check.depth - .05))), b = 68 * Math.PI / 180; st.turner.x += Math.sin(b) * d; st.turner.z += -Math.cos(b) * d; }
    }
    st.collapse = B.collapse(T, { at: TC, kind: 'fold', from: tPose(), mark: { x: st.turner.x, z: st.turner.z, yaw: ctx.yawOf(185), y: ctx.GY }, dir: [-.375, -.927], ground: ctx.GY });
    ctx.log('R11 contact depth', check.depth.toFixed(3), 'along', check.along, 'mark', st.turner.x.toFixed(2), st.turner.z.toFixed(2));
    st.lensNames = ['TURNER', 'RF2', 'RF1'];
    return st;
  },
  cam(ctx, f, t, st) {
    const k = Math.min(1, f / 44);
    const base = () => ({ pos: ctx.v(ctx.lerp(15.46, 15.21, k), ctx.GY + 1.75, ctx.lerp(31.81, 31.20, k)),
      look: ctx.v(11.13, ctx.GY + 1.6 - .6 * ctx.smooth(16, 30, f), 26.56), fov: 40, roll: .02 });
    const wrapped = ctx.CAM.impactCam(base, [{ t: TC, weight: 3, at: [11.46, ctx.GY + 1.83, 26.43], dir: [-.37, -.6, -.7], res: 'hit' }]);
    const names = [...st.lensNames];
    if (f >= 12 && f <= 22) names.push(st.riderName);
    return ctx.fewLens(wrapped, names, { behind: 5 })(t);
  },
  pose(ctx, f, s, st) {
    if (f <= 16) ctx.stand('TURNER', { x: st.turner.x, z: st.turner.z, yaw: ctx.yawOf(185) }, st.tPose(), s);
    else { const q = st.collapse(s); q.y = (q.y ?? ctx.GY) + .07; ctx.poser('TURNER')(q); if (f >= 17) ctx.cast.TURNER.props.weapon.visible = false; }
    { const k = ctx.smooth(24, 44, f), b = 340 * Math.PI / 180;
      ctx.stand('RF2', { x: 12.28 + Math.sin(b) * .8 * k, z: 25.48 - Math.cos(b) * .8 * k, yaw: ctx.yawOf(200) }, st.f2(f), s); }
    { const k = ctx.smooth(22, 44, f), b = 340 * Math.PI / 180;
      ctx.stand('RF1', { x: 13.49 + Math.sin(b) * .7 * k, z: 25.01 - Math.cos(b) * .7 * k, yaw: ctx.yawOf(175) }, st.f1(f), s); }
  },
  faces(ctx, st) { return [
    { f: 0, who: 'TURNER', emotion: 'fear', snap: true, look: st.riderName },
    { f: 17, who: 'TURNER', emotion: 'surprise', look: null, blink: false },
    { f: 19, who: 'TURNER', emotion: 'pain' },
    { f: 35, who: 'TURNER', emotion: 'asleep' },
    { f: 0, who: 'RF2', emotion: 'resolve', snap: true },
    { f: 20, who: 'RF2', emotion: 'alarm', look: 'TURNER' },
    { f: 30, who: 'RF2', emotion: 'fear' },
    { f: 0, who: 'RF1', emotion: 'fury', snap: true, look: [16, 5.8, 36] },
    { f: 22, who: 'RF1', emotion: 'fear' },
  ]; },
};








