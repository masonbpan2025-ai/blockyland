// A0: the champions' pass, shared by R05 and R06 (BENCH_ANNOTATED.md R05 "setup", R06 "setup").
export const TC = 19.3333;
export const BRACE = { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };
/** The shared correction of RC's lane (z), found by R05's contact check; R06 reads it (setups run in reel order). */
export const SHARED = { dz: 0, hy: -.467 };

export function buildJoust(ctx, dz = SHARED.dz, hy = SHARED.hy) {
  const { A, R, GY } = ctx, fig = ctx.cast.QC;
  const PQ = R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => GY });
  const keys = ctx.track('rdChamp:0', 14.93, 21.93).map(k => [k[0], k[1] + .55, k[2] - .18 + dz, ...k.slice(3)]);
  const PR = R.ridePath(keys, { horse: ctx.horse.RC, groundAt: () => GY });
  const arm = (body, o) => ({ ...body, ...A.reach(fig, body, { side: 'R', ...o }) });
  const CARRY = arm({ lean: 0 }, { toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
  const WIND = arm({ lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] });
  const HIT = arm({ lean: .142, twist: .12, tilt: -.32 }, { toward: [1.0, hy, 0], extend: 1, blade: 'arm' });
  const THRU = arm({ lean: .172, twist: .37, tilt: -.192 }, { toward: [.3, .62, .15], extend: .96, blade: 'arm' });
  const bl = (a, b, k) => A.blendPose(a, b, k, fig, true);
  const cut = s => {
    const g = (s - TC) * 30;
    if (g < -13) return CARRY;
    if (g < -4) return bl(CARRY, WIND, ctx.smooth(-13, -4, g));
    if (g < -3) return WIND;
    if (g < 0) return bl(WIND, HIT, ((g + 3) / 3) ** 1.4);
    if (g < 5) return bl(HIT, THRU, 1 - (1 - g / 5) ** 2);
    if (g < 9) return THRU;
    if (g < 25) return bl(THRU, CARRY, ctx.smooth(9, 25, g));
    return CARRY;
  };
  const fall = R.unseat(ctx.horse.RC, ctx.cast.RC, PR, { at: TC + 1 / 30, kind: 'back', side: -1, groundAt: () => GY, seat: { hands: 'none', extra: BRACE } });
  return { PQ, PR, cut, fall, dz, hy };
}

/** Pose both champions at battle time s (R05's and R06's pose). */
export function poseJoust(ctx, s, J, { qcArm = true } = {}) {
  ctx.ride('QC', J.PQ.at(s), { path: J.PQ, hands: 'left', ...(qcArm ? { extra: J.cut(s) } : {}), t: s });
  if (s < TC + 1 / 30) {
    ctx.ride('RC', J.PR.at(s), { path: J.PR, hands: 'none', extra: BRACE, t: s });
  } else {
    const h = ctx.horse.RC; h.pose(J.PR.at(s)); h.visible = true;
    const q = J.fall(s); ctx.poser('RC')(q); ctx.R.finishFall(ctx.cast.RC, q);
  }
}

/** R06: RC's board leaves his fist as he lands and falls flat beside him (on the cast it stood up over him and hid him). */
export function makeBoardDrop(ctx, J, fLand) {
  const sh = ctx.cast.RC.props.shield; if (!sh) return null;
  ctx.posedAt(fLand, { J }); sh.updateMatrixWorld(true);
  const p0 = sh.getWorldPosition(ctx.v(0, 0, 0)), q0 = sh.getWorldQuaternion(new ctx.T.Quaternion()), sc = sh.getWorldScale(ctx.v(1, 1, 1));
  const ax = ctx.v(0, 1, 0).applyQuaternion(q0), to = ax.y >= 0 ? ctx.v(0, 1, 0) : ctx.v(0, -1, 0);
  const q1 = new ctx.T.Quaternion().setFromUnitVectors(ax, to).multiply(q0);
  const face = sh.userData?.board?.face ?? -.185, p1 = ctx.v(p0.x - .35, ctx.GY + .05 - face * to.y * sc.y, p0.z + .1);   // (the board's plane is face * ax from the grip)
  const clone = sh.clone(true); clone.visible = false; clone.traverse(o => { o.userData = { ...o.userData, compact: false }; });
  ctx.scene.add(clone); clone.scale.copy(sc);
  const at = J.fall.land;
  return { clone, at, pose(s) {
    const on = s >= at; sh.visible = !on; clone.visible = on; if (!on) return;
    const u = ctx.clamp((s - at) * 30 / 6); clone.position.copy(p0).lerp(p1, u); clone.position.y = ctx.lerp(p0.y, p1.y, u * u);
    clone.quaternion.copy(q0).slerp(q1, ctx.smooth(0, 1, u));
  } };
}
