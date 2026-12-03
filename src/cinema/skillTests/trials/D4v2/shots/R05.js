// R05 · plan `champPass` · 18 frames · the Qi champion's blade ridden into the raider's board (BENCH_ANNOTATED.md R05).
// HORSE_RIDING S10 `pass6`: QC rides east at z 52, RC west at z 53.5-53.7 (his own track, moved x +0.55, z -0.18), the
// blade laid across the board's face on f7 (19.3333 s); RC comes off over the croup, his horse running on.
const TC = 19.3333;

function joust(ctx, st0 = {}) {
  const A = ctx.A, R = ctx.R, fig = ctx.cast.QC;
  const PQ = R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => ctx.GY });
  const rdKeys = ctx.track('rdChamp:0', 14.93, 21.93);
  let shift = 0;
  const mkPR = () => R.ridePath(rdKeys.map(([t, x, z]) => [t, x + .42, z + .125 + shift]), { horse: ctx.horse.RC, groundAt: () => ctx.GY });
  let PR = mkPR();
  // QC's arm through the blow (the horse test's cut poses; the view's diagonal cut across the board's face, never a thrust)
  const armPose = (body, o) => ({ ...body, ...A.reach(fig, body, { side: 'R', ...o }) });
  const CARRY = armPose({ lean: 0 }, { toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
  const WIND = armPose({ lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .66, -.3], extend: .78, blade: [.2, .35, -.92] });
  const HIT = armPose({ lean: .14, twist: .18, tilt: -.32 }, { toward: [.78, .28, .55], extend: .98, blade: [.52, -.84, .14], flat: [.20, .15, .97] });
  const THRU = armPose({ lean: .17, twist: .35, tilt: -.19 }, { toward: [.52, .48, .15], extend: .90, blade: [.35, .82, -.45], flat: [.20, .15, .97] });
  const cut = s => {
    const g = (s - TC) * 30, blend = (a, b, k) => A.blendPose(a, b, k, fig, true);
    if (g < -13) return CARRY;
    if (g < -4) return blend(CARRY, WIND, ctx.smooth(-13, -4, g));
    if (g < -3) return WIND;
    if (g < 0) return blend(WIND, HIT, Math.pow((g + 3) / 3, 1.4));
    if (g < 5) return blend(HIT, THRU, 1 - Math.pow(1 - g / 5, 2));
    if (g < 9) return THRU;
    if (g < 25) return blend(THRU, CARRY, ctx.smooth(9, 25, g));
    return CARRY;
  };
  // the board in his left fist, above his chestnut's neck: its wooden front face out toward oncoming QC and the lens
  const braceBase = { ...A.reach(ctx.cast.RC, { twist: -.32, lean: .08, headYaw: -.22 }, { side: 'L', toward: [.75, .05, .70], extend: .90, blade: null }), twist: -.32, lean: .08, headYaw: -.22 };
  const BRACE = ctx.S.aimBoard(ctx.cast.RC, braceBase, { side: 'L', normal: [-.18, .08, .98], up: [0, 1, 0] });
  const posePair = (f) => {
    const s = ctx.shot.planAt + f / 30;
    ctx.ride('QC', PQ.at(s), { path: PQ, hands: 'left', extra: cut(s), t: s });
    if (s < TC + 1 / 30) ctx.ride('RC', PR.at(s), { path: PR, hands: 'none', extra: BRACE, t: s });
  };
  // settle the blow's own contact (the block's check): search the pair's two offsets for depth 0-0.03 m at 0.3-0.7 of the blade
  let c = null, offX = .42, offZ = .125, best = null, near = null;
  const mkPR2 = () => R.ridePath(rdKeys.map(([t, x, z]) => [t, x + offX, z + offZ]), { horse: ctx.horse.RC, groundAt: () => ctx.GY });
  const tryAt = (dx, dz) => {
    offX = dx; offZ = dz; PR = mkPR2(); posePair(7);
    ctx.cast.QC.updateMatrixWorld(true); ctx.cast.RC.updateMatrixWorld(true);
    c = ctx.S.contact(ctx.cast.QC, ctx.cast.RC, { on: 'board' });
    const cost = Math.abs(c.depth - .015) + Math.abs(c.along - .5) * .6;
    if (!near || cost < near.cost) near = { offX, offZ, depth: c.depth, along: c.along, over: c.over, cost };
    if (!c.over || c.depth < .005 || c.depth > .025 || c.along < .33 || c.along > .60) return;
    if (!best || cost < best.cost) best = { offX, offZ, depth: c.depth, along: c.along, cost };
  };
  for (let dz = -0.05; dz <= 0.31; dz += 0.02) for (let dx = 0.60; dx <= 1.16; dx += 0.02) tryAt(dx, dz);
  if (best) {
    const b = { ...best };
    for (let dz = b.offZ - .04; dz <= b.offZ + .04 + 1e-9; dz += .01)
      for (let dx = b.offX - .04; dx <= b.offX + .04 + 1e-9; dx += .01) tryAt(dx, dz);
  }
  if (best) { offX = best.offX; offZ = best.offZ; PR = mkPR2(); posePair(7); ctx.cast.QC.updateMatrixWorld(true); ctx.cast.RC.updateMatrixWorld(true); c = ctx.S.contact(ctx.cast.QC, ctx.cast.RC, { on: 'board' }); }
  ctx.log(`R05 nearest ${JSON.stringify(near)}`);
  ctx.log(`R05 contact depth ${c?.depth?.toFixed(3)} along ${c?.along?.toFixed(2)} over ${c?.over} offX ${offX.toFixed(2)} offZ ${offZ.toFixed(2)}`);
  // the fall is built on the settled path, so the raider does not jump on the frame it starts
  const fall = R.unseat(ctx.horse.RC, ctx.cast.RC, PR, { at: TC + 1 / 30, kind: 'back', side: -1, groundAt: () => ctx.GY,
    seat: { hands: 'none', extra: BRACE } });
  return { PQ, PR, cut, BRACE, fall, shift, contact: c };
}

export default {
  id: 'R05', figs: ['QC', 'RC'], focus: { behind: 6 }, look: { expose: true },
  hide() { return ['qiChamp:0', 'rdChamp:0']; },

  setup(ctx) { return joust(ctx); },

  cam(ctx, f, t, st) {
    const key = [[0, [5.75, 2.70, 56.75], [8.46, 2.45, 53.37]], [4, [4.65, 2.70, 56.80], [6.94, 2.45, 53.40]],
      [7, [3.65, 2.70, 56.85], [6.05, 2.45, 53.41]], [17, [3.76, 2.70, 56.38], [6.20, 2.40, 53.45]]];
    let a = key[0], b = key[key.length - 1];
    for (let i = 0; i < key.length - 1; i++) if (f >= key[i][0] && f <= key[i + 1][0]) { a = key[i]; b = key[i + 1]; break; }
    const k = a === b ? 0 : (f - a[0]) / (b[0] - a[0]);
    const pos = ctx.v(ctx.lerp(a[1][0], b[1][0], k), ctx.GY + ctx.lerp(a[1][1], b[1][1], k), ctx.lerp(a[1][2], b[1][2], k));
    const look = ctx.v(ctx.lerp(a[2][0], b[2][0], k), ctx.GY + ctx.lerp(a[2][1], b[2][1], k), ctx.lerp(a[2][2], b[2][2], k));
    const raw = { pos, look, fov: 48, roll: 0 };
    return ctx.CAM.impactCam(() => raw, [{ t: TC, weight: 1.2, at: [5.92, ctx.GY + 2.17, 53.35], dir: [1, 0, .3], res: 'block' }])(t);
  },

  pose(ctx, f, s, st) {
    ctx.ride('QC', st.PQ.at(s), { path: st.PQ, hands: 'left', extra: st.cut(s), t: s });
    if (s < TC + 1 / 30) ctx.ride('RC', st.PR.at(s), { path: st.PR, hands: 'none', extra: st.BRACE, t: s });
    else { ctx.horse.RC.visible = true; ctx.horse.RC.pose(st.PR.at(s)); const q = st.fall(s); ctx.poser('RC')(q); ctx.R.finishFall(ctx.cast.RC, q); }
  },

  faces: [
    { f: 0, who: 'RC', emotion: 'alarm', snap: true, look: 'QC' },
    { f: 4, who: 'RC', emotion: 'fear', blink: false, look: [-1, 3 + 2.7, 55.5] },
    { f: 7, who: 'RC', emotion: 'surprise', blink: false, look: null },
    { f: 10, who: 'RC', emotion: 'pain', blink: false, look: null },
    { f: 0, who: 'QC', emotion: 'shout', snap: true, look: 'RC', blink: false },
    { f: 12, who: 'QC', emotion: 'shout', blink: false, look: 'RC' },
  ],
};




