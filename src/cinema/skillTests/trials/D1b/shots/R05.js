// R05 · S15 `champPass` · plan 19.10-19.70 s · 18 frames · the Qi champion's blade ridden into the raider's board.
// Model: HORSE_RIDING S10 `pass6`; filmed from the board's face side (CAMERA_SHOTS S18). R05 block's numbers.
const GY = 3, F = 1 / 30;
const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

export default {
  id: 'R05',
  figs: ['QC', 'RC'],
  focus: { behind: 6 },
  look: { expose: true },
  hide: () => ['qiChamp:0', 'rdChamp:0'],
  setup(ctx) {
    const R = ctx.R, S = ctx.S, A = ctx.A, GY = ctx.GY, tc = 19.3333;
    const PQ = R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => GY });
    const figQ = ctx.cast.QC;
    const CARRY = A.reach(figQ, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
    const WIND = A.reach(figQ, { lean: -.04, twist: -.38, tilt: .06 }, { side: 'R', toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] });
    const HIT = A.reach(figQ, { lean: .142, twist: .12, tilt: -.32 }, { side: 'R', toward: [1.0, -.467, 0], extend: 1, blade: 'arm' });
    const THRU = A.reach(figQ, { lean: .172, twist: .37, tilt: -.192 }, { side: 'R', toward: [.3, .62, .15], extend: .96, blade: 'arm' });
    const cut = s => {
      const g = (s - tc) * 30;
      if (g < -13) return CARRY;
      if (g < -4) return A.blendPose(CARRY, WIND, smooth(-13, -4, g), figQ, true);
      if (g < -3) return WIND;
      if (g < 0) return A.blendPose(WIND, HIT, (1 + g / 3) ** 1.4, figQ, true);
      if (g < 5) return A.blendPose(HIT, THRU, 1 - (1 - g / 5) ** 2, figQ, true);
      if (g < 9) return THRU;
      if (g < 25) return A.blendPose(THRU, CARRY, smooth(9, 25, g), figQ, true);
      return CARRY;
    };
    const BRACE = { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };
    const st = { PQ, cut, BRACE, tc };
    const build = (dzz, dxx = 0) => {
      const keysR = ctx.track('rdChamp:0', 14.93, 21.93).map(([t, x, z]) => [t, x + .55 + dxx, z + dzz]);
      st.PR = R.ridePath(keysR, { horse: ctx.horse.RC, groundAt: () => GY });
      st.fall = R.unseat(ctx.horse.RC, ctx.cast.RC, st.PR, { at: tc + F, kind: 'back', side: -1, groundAt: () => GY, seat: { hands: 'none', extra: BRACE } });
      return st.PR;
    };
    // the contact: the middle of QC's blade on the board's face, 0 to 3 cm in, 0.3-0.7 along
    // (the module's numbers are the block's, measured on box riders: on the cast the blade fell 13 cm short, so RC's line is
    //  found again here, across QC's way, and logged)
    let dz = -.18, best = null;
    const score = (depth, along) => Math.abs((depth ?? 9) - .015) + (along !== null ? Math.max(0, .3 - along) * 2 + Math.max(0, along - .7) * 2 : 2);
    const trydz = (d, dxd = 0) => {
      build(d, dxd); ctx.posedAt(7, st);
      const c = S.contact(ctx.cast.QC, ctx.cast.RC, { on: 'board' });
      const depth = c?.depth ?? null, along = c?.along ?? null, sc = score(depth, along);
      if (!best || sc < best.sc) best = { d, dxd, depth, along, sc, plane: c?.plane?.depth };
      return sc;
    };
    // the gap is across the riders' way (the board's face looks along the road, not across it): RC's line is moved in x
    for (let dxd = .7; dxd >= -.7; dxd -= .1) trydz(-.18, +dxd.toFixed(2));
    let bc = best.dxd;
    for (let dxd = bc - .09; dxd <= bc + .09; dxd += .03) trydz(-.18, +dxd.toFixed(2));
    build(-.18, best.dxd);
    ctx.log(`contact depth ${best.depth?.toFixed?.(3) ?? best.depth} m (plane ${best.plane?.toFixed?.(3)}), along ${best.along?.toFixed?.(2) ?? best.along}, RC dx ${best.dxd.toFixed(2)}`);
    return st;
  },
  cam(ctx, f, t, st) {
    const K = [
      [0, [5.49, GY + 2.67, 55.93], [8.46, GY + 2.17, 53.37]],
      [4, [4.40, GY + 2.67, 55.95], [6.94, GY + 2.17, 53.40]],
      [7, [3.38, GY + 2.67, 55.96], [5.92, GY + 2.17, 53.41]],
      [17, [3.34, GY + 2.67, 55.96], [5.92, GY + 2.17, 53.41]],
    ];
    let i = 0; while (i < K.length - 2 && f > K[i + 1][0]) i++;
    const [f0, p0, l0] = K[i], [f1, p1, l1] = K[i + 1], k = f1 > f0 ? Math.min(1, Math.max(0, (f - f0) / (f1 - f0))) : 0;
    const lerp3 = (a, b) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    const lens = () => ({ pos: ctx.v(...lerp3(p0, p1)), look: ctx.v(...lerp3(l0, l1)), fov: 40, roll: 0 });
    return ctx.CAM.impactCam(lens, [{ t: 19.3333, weight: 3, at: [5.92, GY + 2.17, 53.35], dir: [1, 0, .3], res: 'block' }])(t);
  },
  pose(ctx, f, s, st) {
    const figR = ctx.cast.RC;
    ctx.ride('QC', st.PQ.at(s), { path: st.PQ, hands: 'left', extra: st.cut(s), t: s });
    if (s < st.tc + F) ctx.ride('RC', st.PR.at(s), { path: st.PR, hands: 'none', extra: st.BRACE, t: s });
    else {
      ctx.horse.RC.pose(st.PR.at(s)); ctx.horse.RC.visible = true;
      const q = st.fall(s); ctx.poser('RC')(q); ctx.R.finishFall(figR, q);
    }
  },
  faces: [
    { f: 0, who: 'RC', emotion: 'alarm', snap: true, look: 'QC' },
    { f: 4, who: 'RC', emotion: 'alarm', look: [-1, GY + 2.9, 53.6] },
    { f: 8, who: 'RC', emotion: 'surprise', blink: false },
    { f: 11, who: 'RC', emotion: 'pain', look: null },
    { f: 0, who: 'QC', emotion: 'shout', snap: true, look: 'RC', blink: false },
  ],
};
