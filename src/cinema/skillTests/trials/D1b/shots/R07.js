// R07 · S17 `hammerCharge` · plan 20.70-21.60 s · 27 frames · four of the hammer at the gallop, at the lens.
// Model: HORSE_RIDING S9 `ahead4`. Four mounts of the rank read 0.7 s ahead of the battle's clock (R07 block).
const GY = 3, F = 1 / 30;
const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

export default {
  id: 'R07',
  figs: ['QR1', 'QR2', 'QR3', 'QR4', 'QR5'],
  focus: { behind: 8 },
  hide: () => ['qiCav2:0'],
  setup(ctx) {
    const R = ctx.R, A = ctx.A;
    const ids = ['qiCav2:4', 'qiCav2:3', 'qiCav2:2', 'qiCav2:1'];
    const made = [];
    ids.forEach((id, i) => {
      const keys = ctx.track(id, 20.2, 23.1).map(([t, x, z]) => [t - .7, x, z]);
      const a = ctx.assign({ id, side: 'qi', from: 20.7, to: 21.6, hands: 'left', keys, extra: null });
      if (!a) throw new Error(`R07: no mount for ${id}`);
      const fig = a.rider;
      const CARRY = A.reach(fig, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
      a.carry = false;
      a.extra = s => {
        if (i === 0) {
          const k = smooth(s - 20.7, s - 20.7 + 4 / 30, 12 / 30);
          const outArm = { ...CARRY, lean: .14, ...A.reach(fig, { lean: .14 }, { side: 'R', toward: [.25, .1, 1], extend: 1, blade: 'arm' }) };
          return A.blendPose(CARRY, outArm, smooth(12 / 30, 16 / 30, s - 20.7), fig, true);
        }
        if (i === 1) return { ...CARRY, ...R.duckKeys(.42, -1), tilt: 0, twist: 0, headRoll: 0 };
        if (i === 2) return { ...CARRY, ...A.reach(fig, {}, { side: 'R', toward: [.55, .45, .25], extend: .62, blade: [.25, .9, -.2] }) };
        const turn = smooth(3 / 30, 6 / 30, s - 20.7) - smooth(9 / 30, 12 / 30, s - 20.7);
        return { ...CARRY, headYaw: .65 * turn };
      };
      made.push(a);
    });
    return { made };
  },
  cam(ctx, f, s) {
    const h = ctx.battle.horseOf('qiCav2:4', s + .7);
    const a = ctx.battle.horseOf('qiCav2:4', s + .3), b = ctx.battle.horseOf('qiCav2:4', s + 1.1);
    const dx = b.x - a.x, dz = b.z - a.z, n = Math.hypot(dx, dz) || 1, u = [dx / n, dz / n], r = [-u[1], u[0]];
    const H = ctx.MEASURE(1.42).head, k = f / 30;
    return {
      pos: ctx.v(h.x + u[0] * (4.0 - .35 * k) * H + r[0] * .22 * H, ctx.GY + .80, h.z + u[1] * (4.0 - .35 * k) * H + r[1] * .22 * H),
      look: ctx.v(h.x - r[0] * 1.9 * H, ctx.GY + 1.68, h.z - r[1] * 1.9 * H),
      fov: 50, roll: 0,
    };
  },
  pose() { },
  faces(ctx, st) {
    const n = st.made.map(a => a.name);
    return [
      { f: 0, who: n[0], emotion: 'fury', snap: true },
      { f: 11, who: n[0], emotion: 'shout' },
      { f: 0, who: n[1], emotion: 'fury', snap: true },
      { f: 0, who: n[2], emotion: 'resolve', snap: true },
      { f: 15, who: n[2], emotion: 'shout' },
      { f: 0, who: n[3], emotion: 'notice', snap: true },
      { f: 9, who: n[3], emotion: 'fury' },
    ];
  },
};
