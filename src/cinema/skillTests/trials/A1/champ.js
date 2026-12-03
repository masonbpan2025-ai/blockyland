// A1: the champions' pass, shared by R05 and R06 (BENCH_ANNOTATED.md R05 "setup (the same for R05 and R06)").
export const TC = 19.3333;
let SOLVED = null;
export const BRACE = { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };

export function champSetup(ctx, { check = false } = {}) {
  const { A, R, GY } = ctx, fig = ctx.cast.QC;
  const PQ = R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => GY });
  const rdKeys = ctx.track('rdChamp:0', 14.93, 21.93);
  const arm = (body, o) => ({ ...body, ...A.reach(fig, body, { side: 'R', ...o }) });
  const CARRY = arm({ lean: 0 }, { toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
  const WIND = arm({ lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] });
  const hitOf = hd => arm({ lean: .142, twist: .12, tilt: -.32 }, { toward: [1.0, -hd, 0], extend: 1, blade: 'arm' });
  let HIT = hitOf(SOLVED?.hd ?? .467);
  const THRU = arm({ lean: .172, twist: .37, tilt: -.192 }, { toward: [.3, .62, .15], extend: .96, blade: 'arm' });
  const bl = (a, b, k) => A.blendPose(a, b, k, fig, true), sm = x => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
  const cut = s => { const g = (s - TC) * 30;
    if (g < -13) return CARRY; if (g < -4) return bl(CARRY, WIND, sm((g + 13) / 9)); if (g < -3) return WIND;
    if (g < 0) return bl(WIND, HIT, Math.pow((g + 3) / 3, 1.4)); if (g < 5) return bl(HIT, THRU, 1 - (1 - g / 5) ** 2);
    if (g < 9) return THRU; if (g < 25) return bl(THRU, CARRY, sm((g - 9) / 16)); return CARRY; };
  const st = { PQ, cut, dx: 0, dz: 0 };
  const build = () => {
    st.PR = R.ridePath(rdKeys.map(k => [k[0], k[1] + .55 + st.dx, k[2] - .18 + st.dz, ...k.slice(3)]), { horse: ctx.horse.RC, groundAt: () => GY });
    st.fall = R.unseat(ctx.horse.RC, ctx.cast.RC, st.PR, { at: TC + 1 / 30, kind: 'back', side: -1, groundAt: () => GY, seat: { hands: 'none', extra: BRACE } });
  };
  build();
  if (check && !SOLVED) {
    // the blow's check (the plan's 1-D correction along z did not converge on this harness: the board stood 0.4 m east of the blade on f7),
    // so a small search of RC's track offset in x and z for depth 0-0.03 m and along 0.3-0.7 on f7
    let best = null;
    for (const hd of [.467, .38, .3, .22, .14]) for (let dx = -.1; dx >= -.41; dx -= .1) for (let dz = 0; dz <= .61; dz += .15) {
      HIT = hitOf(hd); st.dx = dx; st.dz = dz; build(); ctx.posedAt(7, st); const c = ctx.S.contact(ctx.cast.QC, ctx.cast.RC, { on: 'board' });
      if (!c || !Number.isFinite(c.depth)) continue;
      const score = Math.abs(c.depth - .015) * 10 + Math.max(0, Math.abs(c.along - .5) - .2) * 5 + Math.abs(dx) * .02 + Math.abs(dz) * .02 + Math.abs(hd - .467) * .05;
            if (!best || score < best.score) best = { score, hd, dx, dz, depth: c.depth, along: c.along, part: c.part };
    }
    SOLVED = best ?? { dx: 0, dz: 0 };
    ctx.log('blow check', { depth: best && +best.depth.toFixed(3), along: best?.along, part: best?.part, hd: SOLVED.hd, dx: +SOLVED.dx.toFixed(2), dz: +SOLVED.dz.toFixed(2) });
  }
  if (SOLVED) { HIT = hitOf(SOLVED.hd ?? .467); st.dx = SOLVED.dx; st.dz = SOLVED.dz; build(); }
  return st;
}

export function champPose(ctx, s, st, { qcArm = true } = {}) {
  ctx.ride('QC', st.PQ.at(s), { path: st.PQ, hands: 'left', ...(qcArm ? { extra: st.cut(s) } : {}), t: s });
  if (s < TC + 1 / 30) ctx.ride('RC', st.PR.at(s), { path: st.PR, hands: 'none', extra: BRACE, t: s });
  else { ctx.horse.RC.pose(st.PR.at(s)); ctx.horse.RC.visible = true; const q = st.fall(s); ctx.poser('RC')(q); ctx.R.finishFall(ctx.cast.RC, q); }
}
