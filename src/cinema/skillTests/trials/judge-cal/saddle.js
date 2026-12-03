// B1, crew 3: the blow from the saddle and the joust, shared by R05, R06 and R11. Helpers only: every engine call goes
// through the `ctx` the harness passes in. No imports.

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const D2R = Math.PI / 180;

/** Keyed values, straight between keys: K = [[f, [v0, v1, ...]], ...]; f in frames. */
export function lerpKeys(K, f) {
  if (f <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (f <= K[i][0]) { const k = (f - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[i - 1][1].map((a, j) => a + (K[i][1][j] - a) * k); }
  return K[K.length - 1][1];
}

// The cut's poses: body, the arm's aim (toward, extend, blade). CARRY and WIND are shared; the blow's HIT and THRU are
// given by each shot (R11's are the block's; the joust's come from its own solve).
const CARRY = { body: { lean: 0 }, toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] };
const WIND = { body: { lean: -.04, twist: -.38, tilt: .06 }, toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] };
export const CUT_R11 = {
  CARRY, WIND,
  HIT: { body: { lean: .2, twist: .3, tilt: -.35 }, toward: [.55, -.5, -.1], extend: 1, blade: 'arm' },
  THRU: { body: { lean: .23, twist: .55, tilt: -.21 }, toward: [.30, -.78, -.7], extend: .96, blade: 'arm' },
};

/**
 * The blow's arm: returns s => pose, the pose of a rider's sword arm at battle time s (tc is the blow's frame).
 * `fig` is a figure or a function that gives it (a rider assigned during setup exists only after assign).
 */
export function cutArm(ctx, fig, P, tc) {
  let K = null;
  const get = () => {
    if (K) return K;
    const f = typeof fig === 'function' ? fig() : fig;
    const mk = p => ({ ...p.body, ...ctx.A.reach(f, p.body, { side: 'R', toward: p.toward, extend: p.extend, blade: p.blade }) });
    return (K = { f, CARRY: mk(P.CARRY), WIND: mk(P.WIND), HIT: mk(P.HIT), THRU: mk(P.THRU) });
  };
  const B = (a, b, k, f) => ctx.A.blendPose(a, b, k, f, true);
  return s => {
    const { f, CARRY: C, WIND: W, HIT: H, THRU: T } = get(), g = (s - tc) * 30;
    if (g < -13) return C;
    if (g < -4) return B(C, W, ctx.smooth(-13, -4, g), f);
    if (g < -3) return W;
    if (g < 0) return B(W, H, ((g + 3) / 3) ** 1.4, f);
    if (g < 5) return B(H, T, 1 - (1 - g / 5) ** 2, f);
    if (g < 9) return T;
    if (g < 25) return B(T, C, ctx.smooth(9, 25, g), f);
    return C;
  };
}

/**
 * The joust of the two champions (R05 and R06 share it). QC's blow is aimed at the middle of RC's board face, and RC's
 * lane is moved across and along until the blade lies over the board (the horse test's solveBlow, horseRidingMoves.js
 * 447-475). Returns { tc, PQ, PR, fall, cut, BRACE, dx, dz, solve }: PR the raider's path, cut the blow's arm.
 */
export function joust(ctx) {
  const tc = 19.3333;
  const QC = ctx.cast.QC, RC = ctx.cast.RC;
  const BRACE = { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };
  const PQ = ctx.R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => ctx.GY });
  const pathRC = (dx, dz = 0) => ctx.R.ridePath(ctx.track('rdChamp:0', 14.93, 21.93).map(k => [k[0], k[1] + .55 + dx, k[2] - .18 + dz, ...k.slice(3)]), { horse: ctx.horse.RC, groundAt: () => ctx.GY });

  let out = [1.0, -.1, 0], dx = 0, dz = 0, res = null;
  const body = { lean: .08, twist: .12, tilt: -.04 };
  const poses = () => ({
    CARRY, WIND,
    HIT: { body, toward: out, extend: 1, blade: 'arm' },
    THRU: { body: { lean: body.lean + .03, twist: body.twist + .25, tilt: body.tilt * .6 }, toward: [.5, .55, -.66], extend: .96, blade: 'arm' },
  });
  for (let n = 0; n < 16; n++) {
    const PR = pathRC(dx, dz), cut = cutArm(ctx, QC, poses(), tc);
    ctx.ride('RC', PR.at(tc), { path: PR, hands: 'none', extra: BRACE, t: tc }); RC.updateMatrixWorld(true);
    ctx.ride('QC', PQ.at(tc), { path: PQ, hands: 'left', extra: cut(tc), t: tc }); QC.updateMatrixWorld(true);
    const A0 = PQ.sample(tc), fx = -Math.sin(A0.yaw), fz = -Math.cos(A0.yaw), rx = Math.cos(A0.yaw), rz = -Math.sin(A0.yaw);
    const len = QC.props.tip.position.y, mid = QC.props.weapon.localToWorld(ctx.v(0, len * .55, 0));
    const target = RC.props.shield.localToWorld(ctx.v(0, -(RC.props.shield.userData.face ?? .185), 0));
    const c = ctx.S.contact(QC, RC, { on: 'board' });
    const side = (target.x - mid.x) * rx + (target.z - mid.z) * rz, fore = (target.x - mid.x) * fx + (target.z - mid.z) * fz, high = target.y - mid.y;
    res = { PR, cut, n, dx, dz, depth: c.depth, over: c.over, along: c.along, side, high };
    ctx.log(`joust ${n}: dx ${dx.toFixed(3)} dz ${dz.toFixed(3)} depth ${(+c.depth).toFixed(3)} over ${c.over} along ${(+c.along).toFixed(2)} side ${side.toFixed(3)} high ${high.toFixed(3)}`);
    if (Math.abs(side) < .05 && Math.abs(high) < .06 && c.depth >= 0 && c.depth <= .03 && c.over) break;
    if (Math.abs(high) >= .06 && n < 9) { out = [out[0], out[1] + high / 1.5, out[2]]; continue; }
    const along = c.over && c.depth > -.3 ? c.depth - .015 : -(fore + .015);
    const ndz = dz + (-side * rz + along * fz), ndx = dx + (-side * rx + along * fx);
    if (Math.hypot(ndx, ndz) > .8) { ctx.log(`joust: the lane would move more than 0.8 m (dx ${ndx.toFixed(2)} dz ${ndz.toFixed(2)}); stopped at round ${n}`); break; }
    dz = ndz; dx = ndx;
  }
  const fall = ctx.R.unseat(ctx.horse.RC, RC, res.PR, { at: tc + 1 / 30, kind: 'back', side: -1, groundAt: () => ctx.GY, seat: { hands: 'none', extra: BRACE } });
  return { tc, PQ, PR: res.PR, fall, cut: res.cut, BRACE, dx: res.dx, dz: res.dz };
}

/**
 * A man backs away from his mark: at(s) gives where he is at battle time s, with the route's stride when he moves.
 * If the route would turn him more than 0.6 rad off his facing, the route is dropped for an eased slide to the far mark,
 * standing (stride 0). `mark` is [x, z]; `bearing` in degrees; `yaw` is the bearing he faces.
 */
export function backAway(ctx, name, { mark, bearing, dist, t0, t1, yaw }) {
  const [x0, z0] = mark, x1 = x0 + dist * Math.sin(bearing * D2R), z1 = z0 - dist * Math.cos(bearing * D2R);
  const yawWant = ctx.yawOf(yaw);
  const route = ctx.route([[t0, x0, z0, { back: true }], [t1, x1, z1, { yaw: yawWant }]], { leg: name });
  const turn = a => Math.abs(Math.atan2(Math.sin(a - yawWant), Math.cos(a - yawWant)));
  let ok = true;
  // (the last tenth of a second is the settle: the body turns to its end yaw as the feet stop, so it is not judged)
  for (let i = 0; i < 10; i++) { const w = route(t0 + (t1 - t0) * i / 10); if (turn(w.yaw) > .6) ok = false; }
  ctx.log(`backAway ${name}: route ${ok ? 'kept' : 'dropped (yaw turns more than 0.6 rad)'}`);
  return {
    x1, z1,
    at(s) {
      if (ok && s > t0) return route(s);
      const k = ctx.smooth(t0, t1, s);
      return { x: x0 + (x1 - x0) * k, z: z0 + (z1 - z0) * k, yaw: yawWant, stride: 0, phase: 0 };
    },
  };
}
