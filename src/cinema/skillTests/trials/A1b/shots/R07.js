// R07 · S17 `hammerCharge` · plan 20.70-21.60 s · 27 frames · four of the hammer at the gallop, at the lens (BENCH_ANNOTATED.md R07).
const IDS = ['qiCav2:4', 'qiCav2:3', 'qiCav2:2', 'qiCav2:1'];   // nearest the lens first
const AHEAD = .7, H = 3.495;

export default {
  id: 'R07', figs: ['QR1', 'QR2', 'QR3', 'QR4', 'QR5'], focus: { behind: 8 },
  hide() { return ['qiCav2:0']; },
  setup(ctx) {
    const A = ctx.A, R = ctx.R, at0 = ctx.shot.planAt, out = { names: [] };
    IDS.forEach((id, k) => {
      let a = null, P = null;
      const poses = () => {
        if (P) return P; const fig = a.rider;
        const CARRY = A.reach(fig, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
        P = { CARRY };
        if (k === 0) P.OUT = { ...CARRY, lean: .14, ...A.reach(fig, { lean: .14 }, { side: 'R', toward: [.25, .1, 1], extend: 1, blade: 'arm' }) };
        if (k === 1) P.LOW = { ...CARRY, ...R.duckKeys(.42, -1), tilt: 0, twist: 0, headRoll: 0 };
        if (k === 2) P.SHOULDER = { ...CARRY, ...A.reach(fig, {}, { side: 'R', toward: [.55, .45, .25], extend: .62, blade: [.25, .9, -.2] }) };
        return P;
      };
      const arm = s => {
        const P = poses(), f = (s - at0) * 30;
        if (k === 0) return A.blendPose(P.CARRY, P.OUT, ctx.smooth(12, 16, f), a.rider, true);
        if (k === 1) return P.LOW;
        if (k === 2) return P.SHOULDER;
        return { ...P.CARRY, headYaw: .65 * (ctx.smooth(3, 6, f) - ctx.smooth(9, 12, f)) };
      };
      const keys = ctx.track(id, 20.2, 23.1).map(kk => [kk[0] - AHEAD, ...kk.slice(1)]);
      a = ctx.assign({ id, side: 'qi', from: 20.7, to: 21.6, hands: 'left', keys, extra: s => arm(s) });
      out.names.push(a.name);
    });
    ctx.log('riders', out.names);
    return out;
  },
  cam(ctx, f, t) {
    const s = t, B = ctx.battle, id = IDS[0], G = ctx.GY;
    const h = B.horseOf(id, s + AHEAD), h0 = B.horseOf(id, s + .3 + AHEAD - .7), h1 = B.horseOf(id, s + 1.1 + AHEAD - .7);
    let ux = h1.x - h0.x, uz = h1.z - h0.z; const n = Math.hypot(ux, uz) || 1; ux /= n; uz /= n;
    const rx = -uz, rz = ux, k = f / 30, a = (4.0 - .35 * k) * H;
    return { pos: ctx.v(h.x + ux * a + rx * .22 * H, G + .80, h.z + uz * a + rz * .22 * H), look: ctx.v(h.x - rx * 1.9 * H, G + 1.68, h.z - rz * 1.9 * H), fov: 50, roll: 0 };
  },
  pose() {},
  faces(ctx, st) {
    const [n1, n2, n3, n4] = st?.names ?? [];
    return [
      { f: 0, who: n1, emotion: 'fury', snap: true }, { f: 11, who: n1, emotion: 'shout' },
      { f: 0, who: n2, emotion: 'fury', snap: true },
      { f: 0, who: n3, emotion: 'resolve', snap: true }, { f: 15, who: n3, emotion: 'shout' },
      { f: 0, who: n4, emotion: 'notice', snap: true }, { f: 9, who: n4, emotion: 'fury' },
    ].filter(b => b.who);
  },
};
