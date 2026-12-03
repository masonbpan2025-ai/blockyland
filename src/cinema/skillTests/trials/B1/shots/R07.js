// R07 · plan `hammerCharge` · 27 frames · four of the hammer at the gallop, at the lens (block lines 397-445).
// Four full mounts from the pool (the fifth rider of the rank is hidden). Model: HORSE_RIDING S9 ahead4.
// Riders' clocks: s === t in this shot.

const IDS = ['qiCav2:4', 'qiCav2:3', 'qiCav2:2', 'qiCav2:1']; // nearest the lens first

export default {
  id: 'R07',
  figs: ['QR1', 'QR2', 'QR3', 'QR4', 'QR5'],
  focus: { behind: 8 },
  hide() { return ['qiCav2:0']; },
  setup(ctx) {
    const st = { names: [], lensLog: null };
    const CARRY = [];
    // the arm of rider i at battle time s (the carry is cached per rider on his first frame)
    const armOf = (i, fig, s) => {
      const f = (s - 20.7) * 30, A = ctx.A;
      if (!CARRY[i]) CARRY[i] = A.reach(fig, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
      const C = CARRY[i];
      if (i === 0) return A.blendPose(C, { ...C, lean: .14, ...A.reach(fig, { lean: .14 }, { side: 'R', toward: [.25, .1, 1], extend: 1, blade: 'arm' }) }, ctx.smooth(12, 16, f), fig, true);
      if (i === 1) return { ...C, ...ctx.R.duckKeys(.42, -1), tilt: 0, twist: 0, headRoll: 0 };
      if (i === 2) return { ...C, ...A.reach(fig, {}, { side: 'R', toward: [.55, .45, .25], extend: .62, blade: [.25, .9, -.2] }) };
      return { ...C, headYaw: .65 * (ctx.smooth(3, 6, f) - ctx.smooth(9, 12, f)) };
    };
    IDS.forEach((id, i) => {
      const keys = ctx.track(id, 20.2, 23.1).map(k => [k[0] - .7, ...k.slice(1)]);
      let a;
      a = ctx.assign({ id, side: 'qi', from: 20.7, to: 21.6, hands: 'left', keys, extra: s => armOf(i, a.rider, s) });
      st.names[i] = a.name;
    });
    // the lens: low and ahead of the nearest rider, giving ground slower than they come
    st.lens = (f, t) => {
      const hb = ctx.battle.horseOf, h = hb('qiCav2:4', t + .7), h1 = hb('qiCav2:4', t + .3), h2 = hb('qiCav2:4', t + 1.1);
      let ux = h2.x - h1.x, uz = h2.z - h1.z; const n = Math.hypot(ux, uz); ux /= n; uz /= n;
      const rx = -uz, rz = ux, k = f / 30, H = 3.495, a = (4.0 - .35 * k) * H;
      return { pos: ctx.v(h.x + ux * a + rx * .22 * H, ctx.GY + .8, h.z + uz * a + rz * .22 * H), look: ctx.v(h.x - rx * 1.9 * H, ctx.GY + 1.68, h.z - rz * 1.9 * H), fov: 50, roll: 0 };
    };
    const at0 = st.lens(0, 20.7), at26 = st.lens(26, 20.7 + 26 / 30);
    ctx.log('lens f0 pos', [at0.pos.x, at0.pos.y, at0.pos.z].map(x => +x.toFixed(2)), 'look', [at0.look.x, at0.look.y, at0.look.z].map(x => +x.toFixed(2)));
    ctx.log('lens f26 pos', [at26.pos.x, at26.pos.y, at26.pos.z].map(x => +x.toFixed(2)), 'look', [at26.look.x, at26.look.y, at26.look.z].map(x => +x.toFixed(2)));
    return st;
  },
  cam(ctx, f, t, st) { return st.lens(f, t); },
  pose() {},
  faces(ctx, st) {
    const [a, b, c, d] = st.names;
    return [
      { f: 0, who: a, emotion: 'fury', snap: true },
      { f: 11, who: a, emotion: 'shout' },
      { f: 0, who: b, emotion: 'fury', snap: true },
      { f: 0, who: c, emotion: 'resolve', snap: true },
      { f: 15, who: c, emotion: 'shout' },
      { f: 0, who: d, emotion: 'notice', snap: true },
      { f: 9, who: d, emotion: 'fury' },
    ];
  },
};
