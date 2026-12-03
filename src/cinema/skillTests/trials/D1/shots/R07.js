// R07 · S17 `hammerCharge` · 27 frames · four of the hammer at the gallop, at the lens (BENCH_ANNOTATED.md R07).
// Read 0.7 s ahead of the battle's clock so every one of the four gallops; the lens ahead of them, low, giving ground
// slower than they come. Four riders, each doing his own thing with his sword.
const IDS = ['qiCav2:4', 'qiCav2:3', 'qiCav2:2', 'qiCav2:1'];   // nearest the lens first

export default {
  id: 'R07',
  figs: ['QR1', 'QR2', 'QR3', 'QR4', 'QR5'],
  focus: { behind: 8 },

  hide() { return ['qiCav2:0']; },

  setup(ctx) {
    const A = ctx.A, names = [], extras = {};
    const carry = fig => A.reach(fig, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
    for (let i = 0; i < IDS.length; i++) {
      const id = IDS[i];
      const keys = ctx.track(id, 20.2, 23.1).map(([t, x, z, ...r]) => [t - .7, x, z, ...r]);
      const a = ctx.assign({ id, side: 'qi', from: 20.7, to: 21.6, hands: 'left', keys, extra: null });
      const fig = a.rider, CARRY = carry(fig);
      extras[a.name] = s => {
        const f = (s - 20.7) * 30;
        if (i === 0) {
          const out = { ...CARRY, lean: .14, ...A.reach(fig, { lean: .14 }, { side: 'R', toward: [.25, .1, 1], extend: 1, blade: 'arm' }) };
          return A.blendPose(CARRY, out, ctx.smooth(12, 16, f), fig, true);
        }
        if (i === 1) return { ...CARRY, ...ctx.R.duckKeys(.42, -1), tilt: 0, twist: 0, headRoll: 0 };
        if (i === 2) return { ...CARRY, ...A.reach(fig, {}, { side: 'R', toward: [.55, .45, .25], extend: .62, blade: [.25, .9, -.2] }) };
        return { ...CARRY, headYaw: .65 * (ctx.smooth(3, 6, f) - ctx.smooth(9, 12, f)) };
      };
      a.extra = extras[a.name];
      names.push(a.name);
    }
    return { names, H: ctx.MEASURE(1.42).head };
  },

  cam(ctx, f, s, st) {
    const h = ctx.battle.horseOf('qiCav2:4', s + .7);
    const a = ctx.battle.horseOf('qiCav2:4', s + .3), b = ctx.battle.horseOf('qiCav2:4', s + 1.1);
    let ux = b.x - a.x, uz = b.z - a.z; const n = Math.hypot(ux, uz) || 1; ux /= n; uz /= n;
    const rx = -uz, rz = ux, k = f / 30, H = st.H;
    return {
      pos: ctx.v(h.x + ux * (4.0 - .35 * k) * H + rx * .22 * H, ctx.GY + .80, h.z + uz * (4.0 - .35 * k) * H + rz * .22 * H),
      look: ctx.v(h.x - rx * 1.9 * H, ctx.GY + 1.68, h.z - rz * 1.9 * H),
      fov: 50, roll: 0,
    };
  },

  pose() { },

  faces(ctx, st) {
    const [n1, n2, n3, n4] = st.names;
    return [
      { f: 0, who: n1, emotion: 'fury', snap: true },
      { f: 11, who: n1, emotion: 'shout' },
      { f: 0, who: n2, emotion: 'fury', snap: true },
      { f: 0, who: n3, emotion: 'resolve', snap: true },
      { f: 15, who: n3, emotion: 'shout' },
      { f: 0, who: n4, emotion: 'notice', snap: true },
      { f: 9, who: n4, emotion: 'fury' },
    ];
  },
};
