// R06 · S16 `champFall` · plan 19.70-20.70 s · 30 frames · back over the croup; his horse runs on.
// Model: HORSE_RIDING S10 `fall6` and `on6`. R06 block's numbers (the same solve as R05).
const GY = 3, F = 1 / 30;

export default {
  id: 'R06',
  figs: ['RC', 'QC'],
  focus: { behind: 20 },
  look: { expose: true },
  hide: () => ['qiChamp:0', 'rdChamp:0'],
  setup(ctx) {
    const R = ctx.R, A = ctx.A, GY = ctx.GY, tc = 19.3333;
    const PQ = R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => GY });
    const keysR = ctx.track('rdChamp:0', 14.93, 21.93).map(([t, x, z]) => [t, x + .55, z - .18]);
    const PR = R.ridePath(keysR, { horse: ctx.horse.RC, groundAt: () => GY });
    const BRACE = { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };
    const fall = R.unseat(ctx.horse.RC, ctx.cast.RC, PR, { at: tc + F, kind: 'back', side: -1, groundAt: () => GY, seat: { hands: 'none', extra: BRACE } });
    return { PQ, PR, fall };
  },
  cam(ctx, f, t) {
    const K = [
      [0, [7.36, GY + .73, 60.54], [7.38, GY + 1.10, 53.77]],
      [9, [7.48, GY + .73, 60.54], [7.38, GY + 1.10, 53.77]],
      [22, [7.65, GY + .70, 59.69], [7.55, GY + .94, 53.77]],
      [29, [7.75, GY + .65, 58.65], [7.77, GY + .74, 53.77]],
    ];
    let i = 0; while (i < K.length - 2 && f > K[i + 1][0]) i++;
    const [f0, p0, l0] = K[i], [f1, p1, l1] = K[i + 1], k = f1 > f0 ? Math.min(1, Math.max(0, (f - f0) / (f1 - f0))) : 0;
    const lerp3 = (a, b) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    const lens = () => ({ pos: ctx.v(...lerp3(p0, p1)), look: ctx.v(...lerp3(l0, l1)), fov: 42, roll: 0 });
    return ctx.CAM.impactCam(lens, [{ t: 20.025, weight: 2, at: [7.98, GY, 53.77], dir: [-1, -1, 0], res: 'hit' }])(t);
  },
  pose(ctx, f, s, st) {
    const figR = ctx.cast.RC;
    ctx.horse.RC.pose(st.PR.at(s)); ctx.horse.RC.visible = true;
    const q = st.fall(s); ctx.poser('RC')(q); ctx.R.finishFall(figR, q);
    ctx.ride('QC', st.PQ.at(s), { path: st.PQ, hands: 'left', t: s });
  },
  faces: [
    { f: 0, who: 'RC', emotion: 'pain', snap: true, look: null, blink: false },
    { f: 24, who: 'RC', emotion: 'asleep' },
  ],
};
