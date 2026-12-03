// A1b's helper for R05 and R06: the champions' paths, the Qi champion's cut, the raider's brace and fall (BENCH_ANNOTATED.md R05 setup).
export const TC = 19.3333;
// (v2: armL 1.3, not the plan's 1.0: the braced board stood inside his horse's neck on f0-f7, probe-cast)
export const BRACE = { armL: [1.3, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: .35 };   // (cycle 1: headYaw -.25 showed the lens the back of his head)

export function cutPoses(ctx, ty = -.467) {
  const A = ctx.A, fig = ctx.cast.QC, R = (body, o) => ({ ...body, ...A.reach(fig, body, { side: 'R', ...o }) });
  return {
    CARRY: R({ lean: 0 }, { toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] }),
    WIND: R({ lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] }),
    HIT: R({ lean: .142, twist: .12, tilt: -.32 }, { toward: [1.0, ty, 0], extend: 1, blade: 'arm' }),
    THRU: R({ lean: .172, twist: .37, tilt: -.192 }, { toward: [.3, .62, .15], extend: .96, blade: 'arm' }),
  };
}

/** The arm through the blow at battle time s (the horse test's cut keys). */
export function cutAt(ctx, C, s) {
  const A = ctx.A, fig = ctx.cast.QC, B = (a, b, k) => A.blendPose(a, b, ctx.clamp(k), fig, true), g = (s - TC) * 30;
  if (g < -13) return C.CARRY;
  if (g < -4) return B(C.CARRY, C.WIND, ctx.smooth(-13, -4, g));
  if (g < -3) return C.WIND;
  if (g < 0) return B(C.WIND, C.HIT, ((g + 3) / 3) ** 1.4);
  if (g < 5) return B(C.HIT, C.THRU, 1 - (1 - g / 5) ** 2);
  if (g < 9) return C.THRU;
  if (g < 25) return B(C.THRU, C.CARRY, ctx.smooth(9, 25, g));
  return C.CARRY;
}

export function makeJoust(ctx, { dx = 0, dz = 0, ty = -.467 } = {}) {
  const R = ctx.R, GY = ctx.GY;
  const PQ = R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => GY });
  const PR = R.ridePath(ctx.track('rdChamp:0', 14.93, 21.93).map(k => [k[0], k[1] + .55 + dx, k[2] - .18 + dz, ...k.slice(3)]), { horse: ctx.horse.RC, groundAt: () => GY });
  const fall = R.unseat(ctx.horse.RC, ctx.cast.RC, PR, { at: TC + 1 / 30, kind: 'back', side: -1, groundAt: () => GY, seat: { hands: 'none', extra: BRACE } });
  return { PQ, PR, fall, C: cutPoses(ctx, ty), dx, dz, ty };
}

/** RC: braced in his saddle to the blow, then his horse runs on and he falls. */
export function poseRC(ctx, s, J) {
  if (s < TC + 1 / 30) { ctx.ride('RC', J.PR.at(s), { path: J.PR, hands: 'none', extra: BRACE, t: s }); return; }
  ctx.horse.RC.visible = true; ctx.horse.RC.pose(J.PR.at(s));
  const q = J.fall(s); ctx.poser('RC')(q); ctx.R.finishFall(ctx.cast.RC, q);
}
