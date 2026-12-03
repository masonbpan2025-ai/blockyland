// c2-joust.js · the champions' pass, ridden by R05 and R06 on the SAME paths
// (BENCH_ANNOTATED.md "R05 · S15", "R06 · S16"; model HORSE_RIDING S10 pass6). One function joust(ctx) gives the pass, the
// raider's unseating fall and the Qi champion's cut. DZ (the lateral correction R05's contact check finds) is module-level so
// R05's setup can move the raider's track and R06's setup rides the corrected path. R05's setup runs first (REEL order).
let DZ = 0;
/** The lateral correction R05's contact check has found (metres along z; positive moves the raider south, away from QC). */
export const setDZ = z => { DZ = z; };
export const getDZ = () => DZ;

/**
 * joust(ctx) -> { tc, PQ, PR, fall, BRACE, cut, buildRC }
 *   tc: the blow, 19.3333 s (R05's f7)
 *   PQ: the Qi champion's ride path; PR: the raider's, corrected by DZ at the time of the call
 *   fall: unseat(...) for the raider at tc + 1/30 (back over the croup, off his left)
 *   BRACE: his board carried across to his right, his eyes over its rim
 *   cut(s): QC's arm through the blow (CARRY, WIND, HIT, THRU, built once; blended by the frame g = (s - tc) * 30)
 *   buildRC(dz): the raider's path and fall rebuilt with a lateral correction dz
 */
export function joust(ctx) {
  const tc = 19.3333;
  const BRACE = { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };
  const PQ = ctx.R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => ctx.GY });
  const buildRC = dz => {
    const keys = ctx.track('rdChamp:0', 14.93, 21.93).map(k => [k[0], k[1] + .55, k[2] - .18 + dz, ...k.slice(3)]);
    const PR = ctx.R.ridePath(keys, { horse: ctx.horse.RC, groundAt: () => ctx.GY });
    const fall = ctx.R.unseat(ctx.horse.RC, ctx.cast.RC, PR, { at: tc + 1 / 30, kind: 'back', side: -1, groundAt: () => ctx.GY, seat: { hands: 'none', extra: BRACE } });
    return { PR, fall };
  };
  const { PR, fall } = buildRC(DZ);

  // QC's arm through the blow: the four poses, each body plus the reach that puts the fist there (built once)
  const fig = ctx.cast.QC;
  const poseOf = (body, o) => ({ ...body, ...ctx.A.reach(fig, body, { side: 'R', ...o }) });
  const CARRY = poseOf({ lean: 0 }, { toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
  const WIND = poseOf({ lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] });
  const THRU = poseOf({ lean: .172, twist: .37, tilt: -.192 }, { toward: [.3, .62, .15], extend: .96, blade: 'arm' });
  const HIT_BODY = { lean: .142, twist: .12, tilt: -.32 };
  // The HIT arm's aim: the block's -0.467 (the blade down to his sword side) is re-solved by R05's setup against the board
  // it has to lie on (the hardened numbers were measured on the solve's own seat, ~0.4 m away from A.reach's on a rider this
  // harness seats). At the block's -0.467 the blade passes under the board's lower edge on the box figures.
  const blend = (a, b, k) => ctx.A.blendPose(a, b, k, fig, true);
  const buildCut = (hitAim = -.467) => {
    const HIT = poseOf(HIT_BODY, { toward: [1.0, hitAim, 0], extend: 1, blade: 'arm' });
    return s => {
      const g = (s - tc) * 30;
      if (g < -13) return CARRY;
      if (g < -4) return blend(CARRY, WIND, ctx.smooth(-13, -4, g));
      if (g < -3) return WIND;
      if (g < 0) return blend(WIND, HIT, ((g + 3) / 3) ** 1.4);
      if (g < 5) return blend(HIT, THRU, 1 - (1 - g / 5) ** 2);
      if (g < 9) return THRU;
      if (g < 25) return blend(THRU, CARRY, ctx.smooth(9, 25, g));
      return CARRY;
    };
  };
  const cut = buildCut();
  return { tc, PQ, PR, fall, BRACE, cut, buildRC, buildCut };
}
