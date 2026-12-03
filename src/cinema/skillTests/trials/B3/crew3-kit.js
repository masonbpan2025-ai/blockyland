// B3 crew-3 helpers: the riders' shots (R05, R06, R07, R11). Written from HARNESS_API.md and BENCH_ANNOTATED.md's blocks.
// Nothing here reads another arm's or a build's shots: only ctx and the kits it carries.

export const TC = 19.3333;                 // R05, R06: the blow (plan 19.10 + f7)
export const SS = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
/** A bearing (degrees clockwise from north, -z) as a ground direction [x, z]. */
export const dirOf = bearing => { const r = bearing * Math.PI / 180; return [Math.sin(r), -Math.cos(r)]; };

/** Keyed lens: rows [f, x, yAboveGY, z, lookX, lookYAboveGY, lookZ]; straight between keys, held past the last. */
export function keyedCam(ctx, rows) {
  return f => {
    let i = 0;
    while (i < rows.length - 2 && f > rows[i + 1][0]) i++;
    const a = rows[i], b = rows[Math.min(i + 1, rows.length - 1)];
    const k = b[0] === a[0] ? 0 : Math.min(1, Math.max(0, (f - a[0]) / (b[0] - a[0])));
    const L = (p, q) => p + (q - p) * k;
    return { pos: ctx.v(L(a[1], b[1]), ctx.GY + L(a[2], b[2]), L(a[3], b[3])), look: ctx.v(L(a[4], b[4]), ctx.GY + L(a[5], b[5]), L(a[6], b[6])) };
  };
}

/** The champions' blow-arm (R05/R06 QC, R11 the rider): CARRY -> WIND -> HIT -> THRU -> CARRY, by g = (s - tc) * 30. */
export function cutArm(ctx, fig, tc, { hit, thru, wind }) {
  const pose = (body, r) => ({ ...body, ...ctx.A.reach(fig, body, { side: 'R', toward: r.toward, extend: r.extend, blade: r.blade }) });
  const CARRY = pose({ lean: 0 }, { toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
  // `wind` (optional: { body, toward, extend, blade }) replaces the default wind-up for one shot (R11); the default is unchanged
  const WIND = wind ? pose(wind.body ?? { lean: -.04, twist: -.38, tilt: .06 }, wind) : pose({ lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] });
  const HIT = pose(hit.body, hit), THRU = pose(thru.body, thru);
  const bl = (a, b, k) => ctx.A.blendPose(a, b, k, fig, true);
  return s => {
    const g = (s - tc) * 30;
    if (g < -13) return CARRY;
    if (g < -4) return bl(CARRY, WIND, SS(-13, -4, g));
    if (g < -3) return WIND;
    if (g < 0) return bl(WIND, HIT, Math.pow((g + 3) / 3, 1.4));
    if (g < 5) return bl(HIT, THRU, 1 - (1 - g / 5) ** 2);
    if (g < 9) return THRU;
    if (g < 25) return bl(THRU, CARRY, SS(9, 25, g));
    return CARRY;
  };
}

/** RC's brace: his board across to his right, his eyes over its rim (R05, R06). */
export const BRACE = { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };

/** QC's blow (R05 and R06 share it): a cut out to his sword side, the blade rebounding up off the board. oy: the cut's height. */
export const qcCut = (oy = -.467) => ({
  hit: { body: { lean: .142, twist: .12, tilt: -.32 }, toward: [1.0, oy, 0], extend: 1, blade: 'arm' },
  thru: { body: { lean: .172, twist: .37, tilt: -.192 }, toward: [.3, .62, .15], extend: .96, blade: 'arm' },
});

/**
 * The champions' paths and RC's fall. The contact fit moves RC's track: dx along the riders' lanes (x), dz across (z),
 * and the cut's height oy (the blade's out-direction y).
 */
export function buildChamps(ctx, { dx = 0, dz = 0, oy = -.467 } = {}) {
  const PQ = ctx.R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => ctx.GY });
  const PR = ctx.R.ridePath(ctx.track('rdChamp:0', 14.93, 21.93).map(([s, x, z]) => [s, x + .55 + dx, z - .18 + dz]), { horse: ctx.horse.RC, groundAt: () => ctx.GY });
  const fall = ctx.R.unseat(ctx.horse.RC, ctx.cast.RC, PR, { at: TC + 1 / 30, kind: 'back', side: -1, groundAt: () => ctx.GY, seat: { hands: 'none', extra: BRACE } });
  const cut = cutArm(ctx, ctx.cast.QC, TC, qcCut(oy));
  return { PQ, PR, fall, cut, dx, dz, oy };
}

/** The blow as R05 poses it: QC's arm through the cut; RC rides his brace to the blow, then falls and the horse runs on. */
export function poseBlowRiders(ctx, J, s) {
  ctx.ride('QC', J.PQ.at(s), { path: J.PQ, hands: 'left', extra: J.cut(s), t: s });
  if (s < TC + 1 / 30) { ctx.ride('RC', J.PR.at(s), { path: J.PR, hands: 'none', extra: BRACE, t: s }); return; }
  ctx.horse.RC.visible = true; ctx.horse.RC.pose(J.PR.at(s));
  const q = J.fall(s); ctx.poser('RC')(q); ctx.R.finishFall(ctx.cast.RC, q);
}

/** The blow's residuals: the depth into the board less 0.015 m; the board's centre across the blade (z); and the board's
 *  height from the blade's middle. The blade's middle is halfway between its hilt and its tip (gate G1, R05-1). */
function blowAt(ctx, p) {
  const J = buildChamps(ctx, { dx: p[0], dz: p[1], oy: -.467 + p[2] });
  poseBlowRiders(ctx, J, TC);
  const QC = ctx.cast.QC, RC = ctx.cast.RC;
  const c = ctx.S.contact(QC, RC, { on: 'board' });
  const hilt = QC.props.weapon.getWorldPosition(ctx.v(0, 0, 0)), tip = QC.props.tip.getWorldPosition(ctx.v(0, 0, 0));
  const mid = hilt.clone().lerp(tip, .5);
  const tgt = RC.props.shield.localToWorld(ctx.v(0, -(RC.props.shield.userData.face ?? .185), 0));
  return { J, c, r: [c.depth - .015, (c.along ?? .5) - .5, tgt.y - mid.y], z: tgt.z - mid.z };
}

/**
 * The contact fit (BENCH_ANNOTATED.md, R05 setup): a damped Newton on (dx, dz, oy) until the blade lies 0-3 cm into the
 * board's face, the blow lands at the blade's middle (along 0.35-0.65), and the board is level with the blade's middle.
 * dz is clamped to [-0.6, 0.15] (RC never comes toward the lens). If 8 steps do not reach it, the step with the least
 * |along - 0.5| among those with depth 0-0.03 is kept. Logged to the build report.
 */
export function fitChampions(ctx, tag) {
  const eps = .02, N = 3, clampP = q => [q[0], Math.max(-.6, Math.min(.15, q[1])), q[2]];
  const ok = r => Math.abs(r[0]) <= .012 && Math.abs(r[1]) <= .1 && Math.abs(r[2]) <= .05;
  let p = [0, 0, 0], keep = null;
  const note = (base, q) => {
    const c = base.c;
    if (c.depth >= 0 && c.depth <= .03 && (!keep || Math.abs((c.along ?? .5) - .5) < Math.abs((keep.c.along ?? .5) - .5))) keep = { ...base, p: q };
  };
  for (let it = 0; it < 8; it++) {
    const base = blowAt(ctx, p);
    ctx.log(`${tag} fit ${it}: dx ${p[0].toFixed(3)} dz ${p[1].toFixed(3)} oy ${(-.467 + p[2]).toFixed(3)} depth ${base.c.depth.toFixed(4)} along ${base.c.along} high ${base.r[2].toFixed(3)}`);
    note(base, p);
    if (ok(base.r)) { keep = { ...base, p }; break; }
    const Jm = Array.from({ length: N }, () => new Array(N).fill(0));
    for (let j = 0; j < N; j++) { const q = [...p]; q[j] += eps * 2; const b = blowAt(ctx, q); for (let i = 0; i < N; i++) Jm[i][j] = (b.r[i] - base.r[i]) / (eps * 2); }
    // Levenberg-Marquardt: the along column is a step function (sampled every 2 cm), so JtJ can be singular
    const JtJ = Array.from({ length: N }, (_, a) => Array.from({ length: N }, (_, b) => Jm.reduce((t, row) => t + row[a] * row[b], 0) + (a === b ? .01 : 0)));
    const Jtr = Array.from({ length: N }, (_, a) => Jm.reduce((t, row, i) => t + row[a] * base.r[i], 0));
    const d = solveN(JtJ, Jtr.map(x => -x));
    if (!d) { ctx.log(`${tag} fit: singular`); break; }
    const n = Math.hypot(...d) || 1, cap = Math.min(1, .3 / n);
    p = clampP(p.map((x, j) => x + d[j] * cap));
  }
  const fin = keep ? blowAt(ctx, keep.p) : blowAt(ctx, p);
  ctx.log(`${tag} blow fit: depth ${fin.c.depth.toFixed(4)} along ${fin.c.along} high ${fin.r[2].toFixed(3)} at dx ${(keep?.p ?? p)[0].toFixed(3)} dz ${(keep?.p ?? p)[1].toFixed(3)} oy ${(-.467 + (keep?.p ?? p)[2]).toFixed(3)}`);
  return fin.J;
}

/** Gaussian elimination (null if singular). */
function solveN(M, b) {
  const n = b.length, A = M.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let piv = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
    if (Math.abs(A[piv][c]) < 1e-9) return null;
    [A[c], A[piv]] = [A[piv], A[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; }
  }
  return A.map((row, i) => row[n] / row[i]);
}
