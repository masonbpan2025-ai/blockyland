// R06 · plan `champFall` · 30 frames · back over the croup; his horse runs on (BENCH_ANNOTATED.md R06).
// Model: HORSE_RIDING S10 fall6 and on6 (the full backward arc over the croup, the crash, the slide, stillness).
const TC = 19.3333;
export default {
  id: 'R06',
  figs: ['RC', 'QC'],
  focus: { behind: 20 },
  look: { expose: true },
  hide(ctx) {
    const out = ['qiChamp:0', 'rdChamp:0'];
    for (const m of ctx.battle.men) {
      if (m.kind !== 'horse' || out.includes(m.id)) continue;
      const h = ctx.battle.horseOf(m.idx, 20.1);
      if (Math.hypot(h.x - 8, h.z - 54) < 14) out.push(m.id);
    }
    return out;
  },
  setup(ctx) {
    const R = ctx.R, st = {};
    st.PQ = R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => ctx.GY });
    // the same staging as R05: the raider's lane moved across the Qi champion's way (solved in R05's setup)
    const [dx, dz] = ctx.battle._r05Shift ?? [0.603, 0.105];
    st.PR = R.ridePath(ctx.track('rdChamp:0', 14.93, 21.93).map(k => [k[0], k[1] + dx, k[2] + dz]), { horse: ctx.horse.RC, groundAt: () => ctx.GY });
    st.BRACE = { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };
    st.fall = R.unseat(ctx.horse.RC, ctx.cast.RC, st.PR, { at: TC + 1 / 30, kind: 'back', side: -1, groundAt: () => ctx.GY, seat: { hands: 'none', extra: st.BRACE } });
    ctx.log('R06 land', st.fall.land.toFixed(3), 'rest', st.fall.rest.toFixed(3), 'spot', st.fall.spot.map(x => x.toFixed(2)).join(','));
    const keys = [[0, 6.20, 0.85, 62.60, 5.75, 1.15, 53.77], [10, 7.50, 0.75, 60.20, 7.50, 0.95, 54.05], [22, 7.65, 0.70, 59.50, 7.60, 0.85, 54.10], [29, 7.72, 0.65, 58.65, 7.72, 0.74, 54.15]];
    const base = t => {
      const f = Math.min(29, Math.max(0, (t - 19.70) * 30));
      let i = 0; while (i < keys.length - 2 && f > keys[i + 1][0]) i++;
      const a = keys[i], b = keys[i + 1], u = Math.min(1, Math.max(0, (f - a[0]) / (b[0] - a[0]))), L = ctx.lerp;
      return { pos: ctx.v(L(a[1], b[1], u), ctx.GY + L(a[2], b[2], u), L(a[3], b[3], u)), look: ctx.v(L(a[4], b[4], u), ctx.GY + L(a[5], b[5], u), L(a[6], b[6], u)), fov: 44, roll: 0 };
    };
    st.cam = ctx.CAM.impactCam(base, [{ t: 20.025, weight: 2, at: [7.98, ctx.GY, 53.77], dir: [-1, -1, 0], res: 'hit' }]);
    return st;
  },
  cam(ctx, f, t, st) { return st.cam(t); },
  pose(ctx, f, s, st) {
    ctx.ride('QC', st.PQ.at(s), { path: st.PQ, hands: 'left', t: s });
    ctx.horse.RC.pose(st.PR.at(s)); ctx.horse.RC.visible = true;
    let q = st.fall(s);
    if (f >= 7) {
      const k = ctx.smooth(7, 11, f);
      q = { ...q, armL: [ctx.lerp(q.armL?.[0] ?? 0, -0.35, k), ctx.lerp(q.armL?.[1] ?? 0, -0.65, k)], elbowL: ctx.lerp(q.elbowL ?? 0.5, 0.4, k) };
    }
    ctx.poser('RC')(q); ctx.R.finishFall(ctx.cast.RC, q);
  },
  faces: [
    { f: 0, who: 'RC', emotion: 'pain', look: null, snap: true, blink: false },

  ],
};
