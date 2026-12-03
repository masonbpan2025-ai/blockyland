// R06 · S16 `champFall` · 30 frames · back over the croup; his horse runs on (model: HORSE_RIDING S10 fall6, on6).
// The same pass as R05, cut after the blow: the raider champion comes back over his horse's croup, lands on his back clear
// of the hooves, slides and lies still from about f23 while his horse gallops on west.
const TC = 19.3333;

export default {
  id: 'R06',
  figs: ['RC', 'QC'],
  focus: { behind: 20 },
  look: { expose: true },
  hide() { return ['qiChamp:0', 'rdChamp:0']; },
  setup(ctx) {
    const R = ctx.R;
    const PQ = R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => ctx.GY });
    const PR = R.ridePath(ctx.track('rdChamp:0', 14.93, 21.93).map(([t, x, z]) => [t, x + .55, z - .18]), { horse: ctx.horse.RC, groundAt: () => ctx.GY });
    const BRACE = { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };
    const fall = R.unseat(ctx.horse.RC, ctx.cast.RC, PR, { at: TC + 1 / 30, kind: 'back', side: -1, groundAt: () => ctx.GY, seat: { hands: 'none', extra: BRACE } });
    return { PQ, PR, fall };
  },
  cam(ctx, f, t) {
    const key = (a, b, k) => ({ pos: a.pos.clone().lerp(b.pos, k), look: a.look.clone().lerp(b.look, k) });
    const K = [
      { f: 0, pos: ctx.v(5.90, ctx.GY + .73, 60.54), look: ctx.v(5.90, ctx.GY + 1.10, 53.77) },
      { f: 9, pos: ctx.v(7.48, ctx.GY + .73, 60.54), look: ctx.v(7.38, ctx.GY + 1.10, 53.77) },
      { f: 22, pos: ctx.v(7.65, ctx.GY + .70, 59.69), look: ctx.v(7.55, ctx.GY + .94, 53.77) },
      { f: 29, pos: ctx.v(7.75, ctx.GY + .65, 58.65), look: ctx.v(7.77, ctx.GY + .74, 53.77) },
    ];
    let c = K[K.length - 1];
    if (f <= K[0].f) c = K[0];
    else for (let i = 1; i < K.length; i++) if (f <= K[i].f) { const k = (f - K[i - 1].f) / (K[i].f - K[i - 1].f); c = key(K[i - 1], K[i], k); break; }
    const base = () => ({ pos: c.pos, look: c.look, fov: 42, roll: 0 });
    return ctx.CAM.impactCam(base, [{ t: 20.025, weight: 2, at: [7.98, ctx.GY, 53.77], dir: [-1, -1, 0], res: 'hit' }])(t);
  },
  pose(ctx, f, s, st) {
    ctx.horse.RC.pose(st.PR.at(s)); ctx.horse.RC.visible = true;
    const q = st.fall(s); if (q) { ctx.poser('RC')(q); ctx.R.finishFall(ctx.cast.RC, q); }
    ctx.ride('QC', st.PQ.at(s), { path: st.PQ, hands: 'left', t: s });
  },
  faces: [
    { f: 0, who: 'RC', emotion: 'pain', snap: true, look: null, blink: false },
    { f: 12, who: 'RC', emotion: 'pain', blink: false },
    { f: 24, who: 'RC', emotion: 'asleep' },
  ],
};
