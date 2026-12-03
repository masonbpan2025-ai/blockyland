// R05 · S15 `champPass` · 19.10-19.70 s · 18 frames · the Qi champion's blade ridden into the raider's board.
// Model: HORSE_RIDING S10 `pass6` and CAMERA_SHOTS S18 `board3` (the board's face side, 40-60 degrees off it).
const TC = 19.3333;
const lerp2 = (a, b, k) => a + (b - a) * k;
export default {
  id: 'R05',
  figs: ['QC', 'RC'],
  focus: { behind: 6 },
  look: { expose: true },
  hide() { return ['qiChamp:0', 'rdChamp:0']; },
  setup(ctx) {
    const B = ctx.A, fig = ctx.cast.QC;
    const QCUT = (body, o) => ({ ...body, ...B.reach(fig, body, { side: 'R', ...o }) });
    const CARRY = QCUT({ lean: 0 }, { toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
    const WIND = QCUT({ lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] });
    const HIT = QCUT({ lean: .142, twist: .12, tilt: -.32 }, { toward: [1.0, .14, 0], extend: 1, blade: 'arm' });
    const THRU = QCUT({ lean: .172, twist: .37, tilt: -.192 }, { toward: [.3, .62, .15], extend: .96, blade: 'arm' });
    const cut = s => {
      const g = (s - TC) * 30;
      if (g < -13) return CARRY;
      if (g < -4) return B.blendPose(CARRY, WIND, ctx.smooth(-13, -4, g), fig, true);
      if (g < -3) return WIND;
      if (g < 0) return B.blendPose(WIND, HIT, ((g + 3) / 3) ** 1.4, fig, true);
      if (g < 5) return B.blendPose(HIT, THRU, 1 - (1 - g / 5) ** 2, fig, true);
      if (g < 9) return THRU;
      if (g < 25) return B.blendPose(THRU, CARRY, ctx.smooth(9, 25, g), fig, true);
      return CARRY;
    };
    const BRACE = { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };
    const PQ = ctx.R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => ctx.GY });
    const base = ctx.track('rdChamp:0', 14.93, 21.93);
    let dx = 0, PR = null, fall = null, check = null;
    const st = { PQ, BRACE, cut };
    for (let n = 0; n < 7; n++) {
      PR = ctx.R.ridePath(base.map(k => [k[0], k[1] + .25 + dx, k[2] - .28]), { horse: ctx.horse.RC, groundAt: () => ctx.GY });
      st.PR = PR;
      st.fall = fall = ctx.R.unseat(ctx.horse.RC, ctx.cast.RC, PR, { at: TC + 1 / 30, kind: 'back', side: -1, groundAt: () => ctx.GY, seat: { hands: 'none', extra: BRACE } });
      ctx.posedAt(7, st);
      check = ctx.S.contact(ctx.cast.QC, ctx.cast.RC, { on: 'board' });
      if (check.depth >= 0 && check.depth <= .03) break;
      dx += check.depth - .015;
    }
    ctx.log('R05 contact depth', check.depth.toFixed(3), 'along', check.along, 'dx', dx.toFixed(3));
    return st;
  },
  cam(ctx, f, t) {
    const keys = [[0, [5.49, 55.93], [8.46, 53.37]], [4, [4.40, 55.95], [6.94, 53.40]], [7, [3.38, 55.96], [5.92, 53.41]], [17, [3.34, 55.96], [5.92, 53.41]]];
    let a = keys[0], b = keys[keys.length - 1];
    for (let i = 0; i < keys.length - 1; i++) if (f >= keys[i][0] && f <= keys[i + 1][0]) { a = keys[i]; b = keys[i + 1]; break; }
    const k = b[0] === a[0] ? 0 : (f - a[0]) / (b[0] - a[0]);
    const base = () => ({ pos: ctx.v(lerp2(a[1][0], b[1][0], k), ctx.GY + 2.67, lerp2(a[1][1], b[1][1], k)),
      look: ctx.v(lerp2(a[2][0], b[2][0], k), ctx.GY + 2.17, lerp2(a[2][1], b[2][1], k)), fov: 40, roll: 0 });
    return ctx.CAM.impactCam(base, [{ t: TC, weight: 3, at: [5.92, ctx.GY + 2.17, 53.35], dir: [1, 0, .3], res: 'block' }])(t);
  },
  pose(ctx, f, s, st) {
    ctx.ride('QC', st.PQ.at(s), { path: st.PQ, hands: 'left', extra: st.cut(s), t: s });
    if (s < TC + 1 / 30) { ctx.cast.RC.props.shield.visible = true; ctx.cast.RC.props.weapon.visible = true; }
    if (s >= TC + 1 / 30) { ctx.cast.RC.props.weapon.visible = false; }   // (the blow knocks the sword from his hand as he comes off)
    if (s < TC + 1 / 30) ctx.ride('RC', st.PR.at(s), { path: st.PR, hands: 'none', extra: st.BRACE, t: s });
    else {
      ctx.horse.RC.visible = true;
      ctx.horse.RC.pose(st.PR.at(s));
      const q = st.fall(s); ctx.poser('RC')(q); ctx.R.finishFall(ctx.cast.RC, q);
    }
  },
  faces: [
    { f: 0, who: 'RC', emotion: 'alarm', snap: true, look: 'QC' },
    { f: 4, who: 'RC', emotion: 'alarm', look: [-1, 5.9, 53.6] },
    { f: 8, who: 'RC', emotion: 'surprise', blink: false },
    { f: 11, who: 'RC', emotion: 'pain', look: null },
    { f: 0, who: 'QC', emotion: 'shout', snap: true, look: 'RC', blink: false },
  ],
};



