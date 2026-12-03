// R06 · S16 `champFall` · 19.70-20.70 s · 30 frames · back over the croup; his horse runs on.
// Model: HORSE_RIDING S10 `fall6` and `on6` (the full backward arc, the crash, the slide, stillness).
const TC = 19.3333;
const lerp2 = (a, b, k) => a + (b - a) * k;
export default {
  id: 'R06',
  figs: ['RC', 'QC'],
  focus: { behind: 20 },
  look: { expose: true },
  hide() { return ['qiChamp:0', 'rdChamp:0']; },
  setup(ctx) {
    const B = ctx.A, fig = ctx.cast.QC;
    const QCUT = (body, o) => ({ ...body, ...B.reach(fig, body, { side: 'R', ...o }) });
    const CARRY = QCUT({ lean: 0 }, { toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
    const WIND = QCUT({ lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] });
    const HIT = QCUT({ lean: .142, twist: .12, tilt: -.32 }, { toward: [1.0, -.12, 0], extend: 1, blade: 'arm' });
    const THRU = QCUT({ lean: .172, twist: .37, tilt: -.192 }, { toward: [.3, .62, .15], extend: .96, blade: 'arm' });
    const cut = s => { const g = (s - TC) * 30;
      if (g < -13) return CARRY;
      if (g < -4) return B.blendPose(CARRY, WIND, ctx.smooth(-13, -4, g), fig, true);
      if (g < -3) return WIND;
      if (g < 0) return B.blendPose(WIND, HIT, ((g + 3) / 3) ** 1.4, fig, true);
      if (g < 5) return B.blendPose(HIT, THRU, 1 - (1 - g / 5) ** 2, fig, true);
      if (g < 9) return THRU;
      if (g < 25) return B.blendPose(THRU, CARRY, ctx.smooth(9, 25, g), fig, true);
      return CARRY; };
    const BRACE = { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };
    const PQ = ctx.R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => ctx.GY });
    const base = ctx.track('rdChamp:0', 14.93, 21.93);
    const st = { PQ, BRACE, cut };
    st.PR = ctx.R.ridePath(base.map(k => [k[0], k[1] + .61, k[2] - .28]), { horse: ctx.horse.RC, groundAt: () => ctx.GY });
    st.fall = ctx.R.unseat(ctx.horse.RC, ctx.cast.RC, st.PR, { at: TC + 1 / 30, kind: 'back', side: -1, groundAt: () => ctx.GY, seat: { hands: 'none', extra: BRACE } });
    return st;
  },
  cam(ctx, f, t) {
    const keys = [[0, [7.36, .73, 60.54], [7.38, 1.10, 53.77]], [9, [7.48, .73, 60.54], [7.38, 1.10, 53.77]],
      [22, [7.65, .70, 59.69], [7.55, .94, 53.77]], [29, [7.75, .65, 58.65], [7.77, .74, 53.77]]];
    let a = keys[0], b = keys[keys.length - 1];
    for (let i = 0; i < keys.length - 1; i++) if (f >= keys[i][0] && f <= keys[i + 1][0]) { a = keys[i]; b = keys[i + 1]; break; }
    const k = b[0] === a[0] ? 0 : (f - a[0]) / (b[0] - a[0]);
    const base = () => ({ pos: ctx.v(lerp2(a[1][0], b[1][0], k), ctx.GY + lerp2(a[1][1], b[1][1], k), lerp2(a[1][2], b[1][2], k)),
      look: ctx.v(lerp2(a[2][0], b[2][0], k), ctx.GY + lerp2(a[2][1], b[2][1], k), lerp2(a[2][2], b[2][2], k)), fov: 42, roll: 0 });
    return ctx.CAM.impactCam(base, [{ t: 20.025, weight: 2, at: [7.98, ctx.GY, 53.77], dir: [-1, -1, 0], res: 'hit' }])(t);
  },
  pose(ctx, f, s, st) {
    ctx.cast.RC.props.shield.visible = false;   // (the board is struck from his arm: it is not a wall beside him on the snow)
    if (s < TC + 1 / 30) { ctx.ride('RC', st.PR.at(s), { path: st.PR, hands: 'none', extra: st.BRACE, t: s }); }
    else {
      ctx.horse.RC.visible = true;
      ctx.horse.RC.pose(st.PR.at(s));
      const q = st.fall(s); ctx.poser('RC')(q); ctx.R.finishFall(ctx.cast.RC, q);
    }
    if (s < 21.0) ctx.ride('QC', st.PQ.at(s), { path: st.PQ, hands: 'left', extra: st.cut(s), t: s });
  },
  faces: [
    { f: 0, who: 'RC', emotion: 'pain', snap: true, look: null, blink: false },
    { f: 24, who: 'RC', emotion: 'asleep' },
  ],
};

