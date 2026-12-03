// R01 · plan `plan` (S01) · 81 frames · a big view (model: CROWD_SHOTS S4, S1's rules). The reference arm's proof shot
// (BUILD_TRIALS P0), written from ANNOTATED_STORY.md's S01 block: the lens high behind Qi's right rear, swinging 22 degrees
// toward the south and sinking 6 m, never easing; nobody in focus (CS.deepLens over the middle of the field); the copies
// stand in their ranks (the harness draws them); Haldor on his white horse before his centre, a speck at 95 m.
export default {
  id: 'R01',
  figs: ['HALDOR'],
  big: true,
  setup(ctx) {
    const wide = ctx.CS.turningWide({ at: 0, len: 2.7, centre: [-8, ctx.GY, 20], az: [-52, -30], r: [124, 116], h: [58, 52], drift: [3, -4], fov: 46, roll: [-1.5, 1.5] });
    return { wide, focus: ctx.v(-8, ctx.GY + 1, 20) };
  },
  cam(ctx, f, t, st) { return ctx.CS.deepLens(st.wide(t), st.focus, 9); },
  pose(ctx, f, s) { ctx.rideHaldor(s); },
  faces: [{ f: 0, who: 'HALDOR', emotion: 'calm', snap: true }],
};
