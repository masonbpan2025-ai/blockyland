// R01 · plan `plan` · 81 frames · a big view (model: CROWD_SHOTS S4).
// BENCH_ANNOTATED.md R01: the lens exactly HARNESS_API.md section 6's example: a turning wide over the two hosts, nobody
// near enough to read, wrapped in deepLens so the whole field is sharp; the copies are the harness's, in their ranks.
export default {
  id: 'R01', figs: [], big: true,
  cam(ctx, f, t) {
    const w = ctx.CS.turningWide({ at: 0, len: 2.7, centre: [-8, ctx.GY, 20], az: [-52, -30], r: [124, 116], h: [58, 52],
      drift: [3, -4], fov: 46, roll: [-1.5, 1.5] });
    return ctx.CS.deepLens(w(t), ctx.v(-8, ctx.GY + 1, 20), 9);
  },
  pose() {},       // nobody close: the copies stand in their ranks (the harness draws them)
  faces: [],
};
