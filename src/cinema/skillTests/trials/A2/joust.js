// A2's helper for R05 and R06: the champions' pass (BENCH_ANNOTATED R05's setup, shared so both shots stand on the same riders).
const TC = 19.3333;
let CACHE = null;
export function joust(ctx) {
  const { A, R, S, GY, cast } = ctx, fig = cast.QC;
  const mk = (body, o) => ({ ...body, ...A.reach(fig, body, { side: 'R', ...o }) });
  const CARRY = mk({ lean: 0 }, { toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
  const WIND = mk({ lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] });
  let HIT = null; const setHit = u => { HIT = mk({ lean: .142, twist: .12, tilt: -.32 }, { toward: [1.0, u, 0], extend: 1, blade: 'arm' }); };
  setHit(-.467);
  const THRU = mk({ lean: .172, twist: .37, tilt: -.192 }, { toward: [.3, .62, .15], extend: .96, blade: 'arm' });
  const bl = (a, b, k) => A.blendPose(a, b, k, fig, true), sm = ctx.smooth;
  const cut = s => {
    const g = (s - TC) * 30;
    if (g < -13) return CARRY;
    if (g < -4) return bl(CARRY, WIND, sm(-13, -4, g));
    if (g < -3) return WIND;
    if (g < 0) return bl(WIND, HIT, ((g + 3) / 3) ** 1.4);
    if (g < 5) return bl(HIT, THRU, 1 - (1 - g / 5) ** 2);
    if (g < 9) return THRU;
    if (g < 25) return bl(THRU, CARRY, sm(9, 25, g));
    return CARRY;
  };
  const BRACE = { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };
  const PQ = R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => GY });
  const out = { TC, cut, BRACE, PQ, dz: 0 };
  const build = dz => {
    out.PR = R.ridePath(ctx.track('rdChamp:0', 14.93, 21.93).map(([s, x, z]) => [s, x + .55, z - .18 + dz]), { horse: ctx.horse.RC, groundAt: () => GY });
    out.fall = R.unseat(ctx.horse.RC, cast.RC, out.PR, { at: TC + 1 / 30, kind: 'back', side: -1, groundAt: () => GY, seat: { hands: 'none', extra: BRACE } });
  };
  const check = () => {
    ctx.ride('QC', out.PQ.at(TC), { path: out.PQ, hands: 'left', extra: cut(TC), t: TC });
    ctx.ride('RC', out.PR.at(TC), { path: out.PR, hands: 'none', extra: BRACE, t: TC });
    for (const f of [cast.QC, cast.RC, ctx.horse.QC, ctx.horse.RC]) f.updateMatrixWorld(true);
    return S.contact(cast.QC, cast.RC, { on: 'board' });
  };
  build(0);
  if (CACHE) { setHit(CACHE.u); out.dz = CACHE.dz; build(CACHE.dz); out.contact = check(); return out; }
  const cost = c => { const al = c.along ?? .5; return Math.max(0, -c.depth) * 4 + Math.max(0, c.depth - .03) * 4 + Math.max(0, .3 - al, al - .7); };
  let c = check(), best = { cost: cost(c), u: -.467, dz: 0, c };
  const tryAt = (u, dz) => { setHit(u); out.dz = dz; build(dz); const cc = check(), k = cost(cc); if (k < best.cost) best = { cost: k, u, dz, c: cc }; };
  // the plan's rule (move RC across QC's way) first, then, when the blade still misses the board, the arm's rise too
  for (const dz of [0, -.15, .15, -.3, .3]) tryAt(-.467, dz);
  if (best.cost > .02) for (let u = -.6; u <= 1.01; u += .1) for (const dz of [-.3, -.15, 0, .15, .3]) tryAt(+u.toFixed(2), dz);
  if (best.cost > .02) { const { u, dz } = best; for (let du = -.08; du <= .081; du += .02) for (let d2 = -.1; d2 <= .101; d2 += .02) tryAt(+(u + du).toFixed(2), +(dz + d2).toFixed(3)); }
  setHit(best.u); out.dz = best.dz; build(best.dz); c = check();
  out.contact = c;
  ctx.log('joust blow depth', +c.depth.toFixed(3), 'along', c.along, 'dz', +out.dz.toFixed(3), 'up', best.u);
  CACHE = { u: best.u, dz: best.dz };
  return out;
}
export const lerpKeys = (keys, f) => {
  let i = 0; while (i < keys.length - 2 && f >= keys[i + 1][0]) i++;
  const [f0, a] = keys[i], [f1, b] = keys[i + 1], k = Math.min(1, Math.max(0, (f - f0) / (f1 - f0)));
  return a.map((x, n) => x + (b[n] - x) * k);
};
