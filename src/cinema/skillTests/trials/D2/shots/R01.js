// R01 · plan `plan` · 81 frames · a big view (model: CROWD_SHOTS S4).
// HARNESS_API.md section 6's worked example, exactly: the turning wide over the two hosts, deep-focused, nobody readable.
export default {
  id: 'R01',
  figs: [],
  big: true,
  setup(ctx) {
    // build the lens once, read it every frame
    const w = ctx.CS.turningWide({ at: 0, len: 2.7, centre: [-8, ctx.GY, 20], az: [-52, -30], r: [124, 116], h: [58, 52],
      drift: [3, -4], fov: 46, roll: [-1.5, 1.5] });
    const deep = (c) => ctx.CS.deepLens(c, ctx.v(-8, ctx.GY + 1, 20), 9);
    return { w, deep };
  },
  cam(ctx, f, t, st) {
    return st.deep(st.w(t));
  },
  pose() {},       // nobody close: the copies stand in their ranks (the harness draws them)
  faces: [],
};
