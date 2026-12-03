// R06 · plan `champFall` · 30 frames · a fall from the saddle (model: HORSE_RIDING S10 fall6, on6).
// A STUB made by tools/new-arm.mjs: a still wide lens, nothing posed. Replace it with the shot of BENCH_ANNOTATED.md's
// block for champFall, written to film/guides/tests/BUILD_TRIALS/HARNESS_API.md.
export default {
  id: 'R06',
  figs: [],
  big: true,
  cam(ctx) { return { pos: ctx.v(-60, ctx.GY + 40, 70), look: ctx.v(-8, ctx.GY + 1, 20), fov: 46, roll: 0 }; },
  pose() {},
  faces: [],
};
