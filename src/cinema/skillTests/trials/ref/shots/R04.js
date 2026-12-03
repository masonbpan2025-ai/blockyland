// R04 · plan `volleyLands` · 48 frames · a volley onto boards (model: ARCHERY S4 rain).
// A STUB made by tools/new-arm.mjs: a still wide lens, nothing posed. Replace it with the shot of BENCH_ANNOTATED.md's
// block for volleyLands, written to film/guides/tests/BUILD_TRIALS/HARNESS_API.md.
export default {
  id: 'R04',
  figs: [],
  big: true,
  cam(ctx) { return { pos: ctx.v(-60, ctx.GY + 40, 70), look: ctx.v(-8, ctx.GY + 1, 20), fov: 46, roll: 0 }; },
  pose() {},
  faces: [],
};
