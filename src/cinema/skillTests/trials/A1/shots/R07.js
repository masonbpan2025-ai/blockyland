// R07 · S17 `hammerCharge` · four of the hammer at the gallop, at the lens (BENCH_ANNOTATED.md R07).
const IDS = ['qiCav2:4', 'qiCav2:3', 'qiCav2:2', 'qiCav2:1'];
const H = 3.495;
export default {
  id: 'R07', figs: ['QR1', 'QR2', 'QR3', 'QR4', 'QR5'], focus: { behind: 8 },
  hide: () => ['qiCav2:0'],
  setup(ctx) {
    const { A, R } = ctx, planAt = ctx.shot.planAt, fOf = s => (s - planAt) * 30;
    const names = [];
    IDS.forEach((id, i) => {
      const keys = ctx.track(id, 20.2, 23.1).map(k => [k[0] - .7, ...k.slice(1)]);
      let arm = null;
      const armOf = fig => {
        const CARRY = A.reach(fig, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
        if (i === 0) { const OUT = { ...CARRY, lean: .14, ...A.reach(fig, { lean: .14 }, { side: 'R', toward: [.25, .1, 1], extend: 1, blade: 'arm' }) };
          return s => A.blendPose(CARRY, OUT, ctx.smooth(12, 16, fOf(s)), fig, true); }
        if (i === 1) { const LOW = { ...CARRY, ...R.duckKeys(.42, -1), tilt: 0, twist: 0, headRoll: 0 }; return () => LOW; }
        if (i === 2) { const SH = { ...CARRY, ...A.reach(fig, {}, { side: 'R', toward: [.55, .45, .25], extend: .62, blade: [.25, .9, -.2] }) }; return () => SH; }
        return s => { const f = fOf(s); return { ...CARRY, headYaw: .65 * (ctx.smooth(3, 6, f) - ctx.smooth(9, 12, f)) }; };
      };
      const a = ctx.assign({ id, side: 'qi', from: 20.7, to: 21.6, hands: 'left', keys, extra: s => (arm ??= armOf(a.rider))(s) });
      names.push(a.name);
    });
    ctx.log('riders', names);
    return { names };
  },
  cam(ctx, f, t) {
    const s = t, h0 = ctx.battle.horseOf('qiCav2:4', s + .7), a = ctx.battle.horseOf('qiCav2:4', s + .3), b = ctx.battle.horseOf('qiCav2:4', s + 1.1);
    let ux = b.x - a.x, uz = b.z - a.z; const n = Math.hypot(ux, uz) || 1; ux /= n; uz /= n;
    const rx = -uz, rz = ux, k = f / 30, ahead = (4.0 - .35 * k) * H;
    return { pos: ctx.v(h0.x + ux * ahead + rx * .22 * H, ctx.GY + .8, h0.z + uz * ahead + rz * .22 * H),
      look: ctx.v(h0.x - rx * 1.9 * H, ctx.GY + 1.68, h0.z - rz * 1.9 * H), fov: 50, roll: 0 };
  },
  pose() {},
  faces(ctx, st) {
    const [a, b, c, d] = st?.names ?? [];
    return [
      { f: 0, who: a, emotion: 'fury', snap: true }, { f: 11, who: a, emotion: 'shout' },
      { f: 0, who: b, emotion: 'fury', snap: true },
      { f: 0, who: c, emotion: 'resolve', snap: true }, { f: 15, who: c, emotion: 'shout' },
      { f: 0, who: d, emotion: 'notice', snap: true }, { f: 9, who: d, emotion: 'fury' },
    ].filter(x => x.who);
  },
};
