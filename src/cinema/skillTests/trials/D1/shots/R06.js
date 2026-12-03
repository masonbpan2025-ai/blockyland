// R06 · S16 `champFall` · 30 frames · back over the croup; his horse runs on (BENCH_ANNOTATED.md R06).
// RC goes back over his horse's croup from the blow on the board, lands on his back clear of the hoofs, slides and lies
// still from about f23 while his horse runs on west at the gallop.
const TC = 19.3333;
const BRACE = { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };

export default {
  id: 'R06',
  figs: ['RC', 'QC'],
  focus: { behind: 20 },
  look: { expose: true },

  hide() { return ['qiChamp:0', 'rdChamp:0']; },

  setup(ctx) {
    const PQ = ctx.R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => ctx.GY });
    const rcKeys = ctx.track('rdChamp:0', 14.93, 21.93).map(([t, x, z, ...r]) => [t, x + .55, z - .18, ...r]);
    const PR = ctx.R.ridePath(rcKeys, { horse: ctx.horse.RC, groundAt: () => ctx.GY });
    const fall = ctx.R.unseat(ctx.horse.RC, ctx.cast.RC, PR, { at: TC + 1 / 30, kind: 'back', side: -1, groundAt: () => ctx.GY, seat: { hands: 'none', extra: BRACE } });
    ctx.log('fall', { land: +fall.land.toFixed(3), rest: +fall.rest.toFixed(3), spot: fall.spot.map(x => +x.toFixed(2)) });
    return { PQ, PR, fall };
  },

  cam(ctx, f, t) {
    const K = [
      { f: 0, pos: [7.36, ctx.GY + .73, 60.54], look: [7.38, ctx.GY + 1.10, 53.77] },
      { f: 9, pos: [7.48, ctx.GY + .73, 60.54], look: [7.38, ctx.GY + 1.10, 53.77] },
      { f: 22, pos: [7.65, ctx.GY + .70, 59.69], look: [7.55, ctx.GY + .94, 53.77] },
      { f: 29, pos: [7.75, ctx.GY + .65, 58.65], look: [7.77, ctx.GY + .74, 53.77] },
    ];
    let i = 0; while (i < K.length - 2 && f > K[i + 1].f) i++;
    const a = K[i], b = K[i + 1], u = ctx.clamp((f - a.f) / (b.f - a.f));
    const base = () => ({ pos: ctx.v(ctx.lerp(a.pos[0], b.pos[0], u), ctx.lerp(a.pos[1], b.pos[1], u), ctx.lerp(a.pos[2], b.pos[2], u)),
      look: ctx.v(ctx.lerp(a.look[0], b.look[0], u), ctx.lerp(a.look[1], b.look[1], u), ctx.lerp(a.look[2], b.look[2], u)), fov: 42, roll: 0 });
    return ctx.CAM.impactCam(base, [{ t: 20.025, weight: 2, at: [7.98, ctx.GY, 53.77], dir: [-1, -1, 0], res: 'hit' }])(t);
  },

  pose(ctx, f, s, st) {
    ctx.horse.RC.pose(st.PR.at(s)); ctx.horse.RC.visible = true;
    const q = st.fall(s);
    ctx.poser('RC')(q);
    ctx.R.finishFall(ctx.cast.RC, q);
    ctx.ride('QC', st.PQ.at(s), { path: st.PQ, hands: 'left', t: s });
  },

  faces: [
    { f: 0, who: 'RC', emotion: 'pain', snap: true, look: null, blink: false },
    { f: 24, who: 'RC', emotion: 'asleep' },
    { f: 0, who: 'QC', emotion: 'shout', snap: true, blink: false },
  ],
};
