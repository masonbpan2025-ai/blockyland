// R07 · S17 `hammerCharge` · four of the hammer at the gallop, at the lens (BENCH_ANNOTATED.md R07).
const IDS = ['qiCav2:4', 'qiCav2:3', 'qiCav2:2', 'qiCav2:1'];   // nearest the lens first
const LEAD = .7;
export default {
  id: 'R07', figs: ['QR1', 'QR2', 'QR3', 'QR4', 'QR5'], focus: { behind: 8 },
  setup(ctx) {
    const { A, R } = ctx, f0 = ctx.shot.planAt, fr = s => (s - f0) * 30;
    const riders = IDS.map((id, k) => {
      const keys = ctx.track(id, 20.2, 23.1).map(q => [q[0] - LEAD, ...q.slice(1)]);
      let CARRY = null, fig = null;
      const arm = s => {
        if (!CARRY) return null;
        const f = fr(s);
        if (k === 0) { const OUT = { ...CARRY, lean: .14, ...A.reach(fig, { lean: .14 }, { side: 'R', toward: [.25, .1, 1], extend: 1, blade: 'arm' }) }; return A.blendPose(CARRY, OUT, ctx.smooth(12, 16, f), fig, true); }
        if (k === 1) return { ...CARRY, ...R.duckKeys(.42, -1), tilt: 0, twist: 0, headRoll: 0 };
        if (k === 2) return { ...CARRY, ...A.reach(fig, {}, { side: 'R', toward: [.55, .45, .25], extend: .62, blade: [.25, .9, -.2] }) };
        return { ...CARRY, headYaw: .65 * (ctx.smooth(3, 6, f) - ctx.smooth(9, 12, f)) };
      };
      const a = ctx.assign({ id, side: 'qi', from: 20.7, to: 21.6, hands: 'left', keys, extra: s => arm(s) });
      fig = a.rider; CARRY = A.reach(fig, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
      ctx.log(id, '->', a.name);
      return a;
    });
    return { names: riders.map(a => a.name) };
  },
  hide() { return ['qiCav2:0']; },
  cam(ctx, f, t) {
    const s = t, B = ctx.battle, id = IDS[0], h = B.horseOf(id, s + LEAD), a = B.horseOf(id, s + .3), b = B.horseOf(id, s + 1.1);
    let ux = b.x - a.x, uz = b.z - a.z; const n = Math.hypot(ux, uz) || 1; ux /= n; uz /= n;
    const rx = -uz, rz = ux, k = f / 30, H = 3.495;
    return { pos: ctx.v(h.x + ux * (4.0 - .35 * k) * H + rx * .22 * H, ctx.GY + .80, h.z + uz * (4.0 - .35 * k) * H + rz * .22 * H),
      look: ctx.v(h.x - rx * 1.9 * H, ctx.GY + 1.68, h.z - rz * 1.9 * H), fov: 50, roll: 0 };
  },
  pose() {},
  faces(ctx, st) {
    const [n0, n1, n2, n3] = st.names ?? [];
    return [
      { f: 0, who: n0, emotion: 'fury', snap: true }, { f: 11, who: n0, emotion: 'shout' },
      { f: 0, who: n1, emotion: 'fury', snap: true },
      { f: 0, who: n2, emotion: 'resolve', snap: true }, { f: 15, who: n2, emotion: 'shout' },
      { f: 0, who: n3, emotion: 'notice', snap: true }, { f: 9, who: n3, emotion: 'fury' },
    ].filter(b => b.who);
  },
};
