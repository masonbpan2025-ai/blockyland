// R01 · S01 `plan` · 81 frames · a big view (model: CROWD_SHOTS S4).
// HARNESS_API.md section 6's worked example, with the numbers of BENCH_ANNOTATED.md's block: a high lens turning round the
// gap between the two hosts, every part at an even rate, so no frame is still and nobody is readable.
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
