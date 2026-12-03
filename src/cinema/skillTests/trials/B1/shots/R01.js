// R01 · plan `plan` · 81 frames · a big view (model: CROWD_SHOTS S4).
// Written from BENCH_ANNOTATED.md R01 and HARNESS_API.md section 6.
export default {
  id: 'R01',
  figs: [],
  big: true,
  cam(ctx, f, t) {
    const w = ctx.CS.turningWide({ at: 0, len: 2.7, centre: [-8, ctx.GY, 20], az: [-52, -30], r: [124, 116], h: [58, 52],
      drift: [3, -4], fov: 46, roll: [-1.5, 1.5] });
    return ctx.CS.deepLens(w(t), ctx.v(-8, ctx.GY + 1, 20), 9);
  },
  pose() {},
  faces: [],
};
