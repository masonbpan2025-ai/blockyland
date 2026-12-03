// R07 · S17 `hammerCharge` · plan 20.70-21.60 s · 27 frames · four of the hammer at the gallop, at the lens.
// The rank's own track read 0.7 s ahead (so every horse gallops), four full mounts assigned; the lens reads the nearest
// rider's horse on every frame and travels backwards ahead of him, low.
const PI = Math.PI;

export default {
  id: 'R07',
  figs: ['QR1', 'QR2', 'QR3', 'QR4', 'QR5'],
  focus: { behind: 8 },
  hide() { return ['qiCav2:0']; },

  setup(ctx) {
    const carry = fig => ctx.A.reach(fig, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
    const rows = [
      { id: 'qiCav2:4', arm: (fig, s) => { const c = carry(fig), k = (() => { const f = (s - 20.7) * 30, a = Math.min(1, Math.max(0, (f - 12) / 4)); return a * a * (3 - 2 * a); })();
        const lv = { ...c, lean: .14, ...ctx.A.reach(fig, { lean: .14 }, { side: 'R', toward: [.25, .1, 1], extend: 1, blade: 'arm' }) };
        return ctx.A.blendPose(c, lv, k, fig, true); } },
      { id: 'qiCav2:3', arm: (fig) => ({ ...carry(fig), ...ctx.R.duckKeys(.42, -1), tilt: 0, twist: 0, headRoll: 0 }) },
      { id: 'qiCav2:2', arm: (fig) => ({ ...carry(fig), ...ctx.A.reach(fig, {}, { side: 'R', toward: [.55, .45, .25], extend: .62, blade: [.25, .9, -.2] }) }) },
      { id: 'qiCav2:1', arm: (fig, s) => { const f = (s - 20.7) * 30, k = Math.min(1, Math.max(0, (f - 3) / 3)) - Math.min(1, Math.max(0, (f - 9) / 3)); return { ...carry(fig), headYaw: .65 * k }; } },
    ];
    const mounts = [];
    const holders = {};
    for (const r of rows) {
      const a = ctx.assign({ id: r.id, side: 'qi', from: 20.7, to: 21.6, hands: 'left', keys: ctx.track(r.id, 20.2, 23.1).map(k => [k[0] - .7, k[1], k[2]]), extra: s => r.arm(holders[a.name].rider, s) });
      holders[a.name] = a;
      mounts.push(a);
    }
    return { mounts };
  },

  cam(ctx, f, t, st) {
    const H = ctx.MEASURE(1.42).head, k = f / 30;
    const h = ctx.battle.horseOf('qiCav2:4', t + .7);
    const a = ctx.battle.horseOf('qiCav2:4', t + .3), b = ctx.battle.horseOf('qiCav2:4', t + 1.1);
    const dx = b.x - a.x, dz = b.z - a.z, n = Math.hypot(dx, dz) || 1, ux = dx / n, uz = dz / n;
    const rx = -uz, rz = ux, back = 4.0 - .35 * k;
    return {
      pos: ctx.v(h.x + ux * back * H + rx * .22 * H, ctx.GY + .80, h.z + uz * back * H + rz * .22 * H),
      look: ctx.v(h.x - rx * 1.9 * H, ctx.GY + 1.68, h.z - rz * 1.9 * H),
      fov: 50, roll: 0,
    };
  },

  pose() { /* the four assigned mounts are drawn (and posed) by the harness */ },

  faces(ctx, st) {
    const names = st.mounts.map(a => a.name);
    const base = [{ f: 0, who: names[0], emotion: 'fury', snap: true }, { f: 11, who: names[0], emotion: 'shout' },
      { f: 0, who: names[1], emotion: 'fury', snap: true }, { f: 0, who: names[2], emotion: 'resolve', snap: true },
      { f: 15, who: names[2], emotion: 'shout' }, { f: 0, who: names[3], emotion: 'notice', snap: true },
      { f: 9, who: names[3], emotion: 'fury' }];
    return base.filter(b => b.who);
  },
};
