// R06 · S16 `champFall` · plan 19.70-20.70 s · 30 frames · back over the croup; his horse runs on.
// R05's fall, watched from the low lens on the south side of his lane: he lands about f10, is still from about f23,
// and the horse gallops on west with its saddle empty.
const PI = Math.PI;

function cutFun(ctx, fig, tc) {
  const reach = (body, o) => ({ ...body, ...ctx.A.reach(fig, body, o) });
  const CARRY = reach({ lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
  const WIND = reach({ lean: -.04, twist: -.38, tilt: .06 }, { side: 'R', toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] });
  const HIT = reach({ lean: .142, twist: .12, tilt: -.32 }, { side: 'R', toward: [1.0, .16, 0], extend: 1, blade: 'arm' });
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

export default {
  id: 'R06',
  figs: ['RC', 'QC'],
  focus: { behind: 20 },
  look: { expose: true },
  hide() { return ['qiChamp:0', 'rdChamp:0']; },

  setup(ctx) {
    const tc = 19.3333;
    const qk = ctx.track('qiChamp:0', 14.93, 21.93);
    let rk = ctx.track('rdChamp:0', 14.93, 21.93).map(k => [k[0], k[1] + .42, k[2] + .125]);
    const PQ = ctx.R.ridePath(qk, { horse: ctx.horse.QC, groundAt: () => ctx.GY });
    let PR = ctx.R.ridePath(rk, { horse: ctx.horse.RC, groundAt: () => ctx.GY });
    const cut = cutFun(ctx, ctx.cast.QC, tc);
    const BRACE = { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };
    const mkFall = () => ctx.R.unseat(ctx.horse.RC, ctx.cast.RC, PR, { at: tc + 1 / 30, kind: 'back', side: -1, groundAt: () => ctx.GY, seat: { hands: 'none', extra: BRACE } });
    const st = { PQ, PR, tc, cut, BRACE, fall: mkFall() };
    let last = null;
    if (!!ctx.cast.RC?.userData?.skin) for (let i = 0; i < 7; i++) {
      ctx.posedAt(7, st);
      const c = ctx.S.contact(ctx.cast.QC, ctx.cast.RC, { on: 'board' });
      last = c;
      if (c.depth >= 0 && c.depth <= .03 && c.along >= .3 && c.along <= .7) break;
      if (i === 6) break;
      rk = rk.map(k => [k[0], k[1], k[2] + Math.max(-.4, Math.min(.4, c.depth - .015))]);
      PR = ctx.R.ridePath(rk, { horse: ctx.horse.RC, groundAt: () => ctx.GY });
      st.PR = PR; st.fall = mkFall();
    }
    ctx.log('R06 contact', { depth: last?.depth, along: last?.along });
    return st;
  },

  cam(ctx, f, t, st) {
    const keys = [
      { f: 0, p: [7.36, ctx.GY + .73, 60.54], l: [7.38, ctx.GY + 1.10, 53.77] },
      { f: 9, p: [7.48, ctx.GY + .73, 60.54], l: [7.38, ctx.GY + 1.10, 53.77] },
      { f: 22, p: [7.65, ctx.GY + .70, 59.69], l: [7.55, ctx.GY + .94, 53.77] },
      { f: 29, p: [7.75, ctx.GY + .65, 58.65], l: [7.77, ctx.GY + .74, 53.77] },
    ];
    let a = keys[0], b = keys[1];
    for (let i = 1; i < keys.length; i++) if (f >= keys[i].f) { a = keys[i]; b = keys[Math.min(i + 1, keys.length - 1)]; }
    const k = b.f === a.f ? 0 : Math.min(1, Math.max(0, (f - a.f) / (b.f - a.f)));
    const p = a.p.map((v, i) => v + (b.p[i] - v) * k), l = a.l.map((v, i) => v + (b.l[i] - v) * k);
    const base = () => ({ pos: ctx.v(...p), look: ctx.v(...l), fov: 42, roll: 0 });
    const cam = ctx.CAM.impactCam(base, [{ t: 20.025, weight: 2, at: [7.98, ctx.GY, 53.77], dir: [-1, -1, 0], res: 'hit' }]);
    return cam(t);
  },

  pose(ctx, f, s, st) {
    ctx.ride('QC', st.PQ.at(s), { path: st.PQ, hands: 'left', t: s });
    ctx.horse.RC.pose(st.PR.at(s));
    const q = st.fall(s);
    ctx.poser('RC')(q);
    ctx.R.finishFall(ctx.cast.RC, q);
  },

  faces: [
    { f: 0, who: 'RC', emotion: 'pain', snap: true, look: null, blink: false },
    { f: 24, who: 'RC', emotion: 'asleep' },
  ],
};
