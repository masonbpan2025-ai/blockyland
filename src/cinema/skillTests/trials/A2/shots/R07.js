// R07 · S17 hammerCharge · four of the hammer at the gallop, at the lens (BENCH_ANNOTATED R07).
const IDS = ['qiCav2:4', 'qiCav2:3', 'qiCav2:2', 'qiCav2:1'];
export default {
  id: 'R07', figs: ['QR1', 'QR2', 'QR3', 'QR4', 'QR5'], focus: { behind: 8 },
  hide: () => ['qiCav2:0'],
  setup(ctx) {
    const { A, GY } = ctx, at = ctx.shot.planAt, sm = ctx.smooth, st = { as: [] };
    const arms = {};
    IDS.forEach((id, k) => {
      const keys = ctx.track(id, 20.2, 23.1).map(([s, x, z]) => [s - .7, x, z]);
      const hold = { a: null };
      const CARRY = () => A.reach(hold.a.rider, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
      const cache = {};
      const pose = s => {
        const f = (s - at) * 30, fig = hold.a.rider, C = cache.C ??= CARRY();
        if (k === 0) {
          const up = cache.up ??= { ...C, lean: .14, ...A.reach(fig, { lean: .14 }, { side: 'R', toward: [.25, .1, 1], extend: 1, blade: 'arm' }) };
          return A.blendPose(C, up, sm(12, 16, f), fig, true);
        }
        if (k === 1) return (cache.duck ??= { ...C, ...ctx.R.duckKeys(.42, -1), tilt: 0, twist: 0, headRoll: 0 });
        if (k === 2) return (cache.sh ??= { ...C, ...A.reach(fig, {}, { side: 'R', toward: [.55, .45, .25], extend: .62, blade: [.25, .9, -.2] }) });
        return { ...C, headYaw: .65 * (sm(3, 6, f) - sm(9, 12, f)) };
      };
      const a = ctx.assign({ id, side: 'qi', from: 20.7, to: 21.6, hands: 'left', keys, extra: s => pose(s) });
      hold.a = a; st.as.push(a);
    });
    ctx.log('mounts', st.as.map(a => a.name));
    return st;
  },
  cam(ctx, f, t) {
    const { GY, v } = ctx, s = t, k = f / 30, H = 3.495;
    const h = ctx.battle.horseOf('qiCav2:4', s + .7), a = ctx.battle.horseOf('qiCav2:4', s + .3), b = ctx.battle.horseOf('qiCav2:4', s + 1.1);
    let ux = b.x - a.x, uz = b.z - a.z; const n = Math.hypot(ux, uz) || 1; ux /= n; uz /= n;
    const rx = -uz, rz = ux, d = (4.0 - .35 * k) * H;
    return { pos: v(h.x + ux * d + rx * .22 * H, GY + .80, h.z + uz * d + rz * .22 * H), look: v(h.x - rx * 1.9 * H, GY + 1.68, h.z - rz * 1.9 * H), fov: 50, roll: 0 };
  },
  pose() {},
  faces(ctx, st) {
    const n = st.as.map(a => a.name);
    return [
      { f: 0, who: n[0], emotion: 'fury', snap: true }, { f: 11, who: n[0], emotion: 'shout' },
      { f: 0, who: n[1], emotion: 'fury', snap: true },
      { f: 0, who: n[2], emotion: 'resolve', snap: true }, { f: 15, who: n[2], emotion: 'shout' },
      { f: 0, who: n[3], emotion: 'notice', snap: true }, { f: 9, who: n[3], emotion: 'fury' },
    ];
  },
};
