// R12 · plan `haldorEnd` · 78 frames · a face at the end (model: CAMERA_SHOTS S14; CROWD_SHOTS S3; FACIAL_ACTING).
// A STUB made by tools/new-arm.mjs: a still wide lens, nothing posed. Replace it with the shot of BENCH_ANNOTATED.md's
// block for haldorEnd, written to film/guides/tests/BUILD_TRIALS/HARNESS_API.md.
export default {
  id: 'R12',
  figs: [],
  big: true,
  cam(ctx) { return { pos: ctx.v(-60, ctx.GY + 40, 70), look: ctx.v(-8, ctx.GY + 1, 20), fov: 46, roll: 0 }; },
  pose() {},
  faces: [],
};
