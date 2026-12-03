// R06 · S16 `champFall` · 30 frames · back over the croup; his horse runs on (BENCH_ANNOTATED.md R06).
export default {
  id: 'R06',
  figs: ['RC', 'QC'],
  focus: { behind: 20 },
  look: { expose: true },
  hide(ctx) { return ['qiChamp:0', 'rdChamp:0']; },
  setup(ctx) {
    const R = ctx.R, GY = ctx.GY, tc = 19.3333;
    const BRACE = { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };
    const PQ = R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => GY, yaw0: ctx.yawOf(90) });
    const PR = R.ridePath(ctx.track('rdChamp:0', 14.93, 21.93).map(k => [k[0], k[1] + .55, k[2] - .18, ...k.slice(3)]), { horse: ctx.horse.RC, groundAt: () => GY, yaw0: ctx.yawOf(270) });
    const fall = R.unseat(ctx.horse.RC, ctx.cast.RC, PR, { at: tc + 1 / 30, kind: 'back', side: -1, groundAt: () => GY, seat: { hands: 'none', extra: BRACE } });
    return { PQ, PR, fall };
  },
  cam(ctx, f, t) {
    const keys = [
      { f: 0, pos: [7.36, ctx.GY + .73, 60.54], look: [7.38, ctx.GY + 1.10, 53.77] },
      { f: 9, pos: [7.48, ctx.GY + .73, 60.54], look: [7.38, ctx.GY + 1.10, 53.77] },
      { f: 22, pos: [7.65, ctx.GY + .70, 59.69], look: [7.55, ctx.GY + .94, 53.77] },
      { f: 29, pos: [7.75, ctx.GY + .65, 58.65], look: [7.77, ctx.GY + .74, 53.77] },
    ];
    let a = keys[0], b = keys[keys.length - 1];
    for (let i = 0; i < keys.length - 1; i++) if (f >= keys[i].f && f <= keys[i + 1].f) { a = keys[i]; b = keys[i + 1]; break; }
    const k = b.f === a.f ? 0 : ctx.clamp((f - a.f) / (b.f - a.f));
    const L = (p, q) => ctx.v(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k);
    const base = () => ({ pos: L(a.pos, b.pos), look: L(a.look, b.look), fov: 42, roll: 0 });
    return ctx.CAM.impactCam(base, [{ t: 20.025, weight: 2, at: [7.98, ctx.GY, 53.77], dir: [-1, -1, 0], res: 'hit' }])(t);
  },
  pose(ctx, f, s, st) {
    ctx.horse.RC.visible = true; ctx.horse.RC.pose(st.PR.at(s));
    const q = st.fall(s); ctx.poser('RC')(q); ctx.R.finishFall(ctx.cast.RC, q);
    ctx.ride('QC', st.PQ.at(s), { path: st.PQ, hands: 'left', t: s });
  },
  faces: [
    { f: 0, who: 'RC', emotion: 'pain', snap: true, look: null, blink: false },
    { f: 24, who: 'RC', emotion: 'asleep' },
  ],
};
