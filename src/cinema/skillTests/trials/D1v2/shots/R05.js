// R05 · S15 `champPass` · plan 19.10-19.70 s · 18 frames · the Qi champion's blade ridden into the raider's board.
// The board lens (keys) at 41 degrees off the board's face, QC leaning out to his right; the blade is checked on the
// cast at setup and RC's lane is nudged until its middle lies across the face (0-3 cm in).
const PI = Math.PI;

function cutFun(ctx, fig, tc) {
  const reach = (body, o) => ({ ...body, ...ctx.A.reach(fig, body, o) });
  const CARRY = reach({ lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
  const WIND = reach({ lean: -.04, twist: -.38, tilt: .06 }, { side: 'R', toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] });
  const HIT = reach({ lean: .142, twist: .12, tilt: -.32 }, { side: 'R', toward: [1.0, -.21, 0], extend: 1, blade: 'arm' });
  const THRU = reach({ lean: .172, twist: .37, tilt: -.192 }, { side: 'R', toward: [.3, .62, .15], extend: .96, blade: 'arm' });
  const K = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  return s => {
    const g = (s - tc) * 30;
    if (g < -13) return CARRY;
    if (g < -4) return ctx.A.blendPose(CARRY, WIND, K(-13, -4, g), fig, true);
    if (g < -3) return WIND;
    if (g < 0) return ctx.A.blendPose(WIND, HIT, ((g + 3) / 3) ** 1.4, fig, true);
    if (g < 5) return ctx.A.blendPose(HIT, THRU, 1 - (1 - g / 5) ** 2, fig, true);
    if (g < 9) return THRU;
    if (g < 25) return ctx.A.blendPose(THRU, CARRY, K(9, 25, g), fig, true);
    return CARRY;
  };
}

function build(ctx, withCheck) {
  const tc = 19.3333;
  const qk = ctx.track('qiChamp:0', 14.93, 21.93);
  let rk = ctx.track('rdChamp:0', 14.93, 21.93).map(k => [k[0], k[1] + .42, k[2] + .125]);
  const PQ = ctx.R.ridePath(qk, { horse: ctx.horse.QC, groundAt: () => ctx.GY });
  let PR = ctx.R.ridePath(rk, { horse: ctx.horse.RC, groundAt: () => ctx.GY });
  const cut = cutFun(ctx, ctx.cast.QC, tc);
  const BRACE = { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };
  const mkFall = () => ctx.R.unseat(ctx.horse.RC, ctx.cast.RC, PR, { at: tc + 1 / 30, kind: 'back', side: -1, groundAt: () => ctx.GY,
    seat: { hands: 'none', extra: BRACE } });
  const st = { PQ, PR, tc, cut, BRACE, fall: mkFall() };
  const realCast = !!ctx.cast.QC?.userData?.skin;   // (the boxes of probe.mjs do not predict arms: the contact is settled on the real cast)
  if (withCheck && realCast) {
    let last = null;
    for (let i = 0; i < 7; i++) {
      ctx.posedAt(7, st);
      const c = ctx.S.contact(ctx.cast.QC, ctx.cast.RC, { on: 'board' });
      last = c;
      if (c.depth >= 0 && c.depth <= .03 && c.along >= .3 && c.along <= .7) break;
      if (i === 6) break;
      const dz = Math.max(-.4, Math.min(.4, c.depth - .015));
      rk = rk.map(k => [k[0], k[1], k[2] + dz]);
      PR = ctx.R.ridePath(rk, { horse: ctx.horse.RC, groundAt: () => ctx.GY });
      st.PR = PR; st.fall = mkFall();
    }
    ctx.log('R05 contact', { depth: last?.depth, along: last?.along, over: last?.over });
  }
  return st;
}

export default {
  id: 'R05',
  figs: ['QC', 'RC'],
  focus: { behind: 6 },
  look: { expose: true },
  hide() { return ['qiChamp:0', 'rdChamp:0']; },

  setup(ctx) { return build(ctx, true); },

  cam(ctx, f, t, st) {
    const keys = [
      { f: 0, p: [5.49, ctx.GY + 2.67, 55.93], l: [8.46, ctx.GY + 2.17, 53.37] },
      { f: 4, p: [4.40, ctx.GY + 2.67, 55.95], l: [6.94, ctx.GY + 2.17, 53.40] },
      { f: 7, p: [3.38, ctx.GY + 2.67, 55.96], l: [5.92, ctx.GY + 2.17, 53.41] },
      { f: 17, p: [3.34, ctx.GY + 2.67, 55.96], l: [5.92, ctx.GY + 2.17, 53.41] },
    ];
    const base = () => {
      let a = keys[0], b = keys[1];
      for (let i = 1; i < keys.length; i++) if (f >= keys[i].f) { a = keys[i]; b = keys[Math.min(i + 1, keys.length - 1)]; }
      const k = b.f === a.f ? 0 : Math.min(1, Math.max(0, (f - a.f) / (b.f - a.f)));
      const p = a.p.map((v, i) => v + (b.p[i] - v) * k), l = a.l.map((v, i) => v + (b.l[i] - v) * k);
      return { pos: ctx.v(...p), look: ctx.v(...l), fov: 40, roll: 0 };
    };
    const cam = ctx.CAM.impactCam(base, [{ t: 19.3333, weight: 3, at: [5.92, ctx.GY + 2.17, 53.35], dir: [1, 0, .3], res: 'block' }]);
    return cam(t);
  },

  pose(ctx, f, s, st) {
    ctx.ride('QC', st.PQ.at(s), { path: st.PQ, hands: 'left', extra: st.cut(s), t: s });
    if (s < st.tc + 1 / 30) ctx.ride('RC', st.PR.at(s), { path: st.PR, hands: 'none', extra: st.BRACE, t: s });
    else { ctx.horse.RC.pose(st.PR.at(s)); const q = st.fall(s); ctx.poser('RC')(q); ctx.R.finishFall(ctx.cast.RC, q); }
  },

  faces: [
    { f: 0, who: 'RC', emotion: 'alarm', snap: true, look: 'QC' },
    { f: 4, who: 'RC', emotion: 'alarm', look: [-1, 3 + 2.9, 53.6] },
    { f: 7, who: 'RC', emotion: 'fear' },
    { f: 8, who: 'RC', emotion: 'surprise', blink: false },
    { f: 11, who: 'RC', emotion: 'pain', look: null },
    { f: 15, who: 'RC', emotion: 'pain' },
    { f: 0, who: 'QC', emotion: 'shout', snap: true, look: 'RC', blink: false },
  ],
};




