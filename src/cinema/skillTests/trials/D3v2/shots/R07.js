// R07 · S17 `hammerCharge` · 27 frames · four of the hammer at the gallop, at the lens (model: HORSE_RIDING S9 ahead4).
// The rank read 0.7 s ahead on its own tracks so every horse gallops; four full mounts, the nearest two horses whole in the
// picture, the lens low and ahead giving ground slower than they come.
const IDS = ['qiCav2:4', 'qiCav2:3', 'qiCav2:2', 'qiCav2:1'];   // nearest the lens first

export default {
  id: 'R07',
  figs: ['QR1', 'QR2', 'QR3', 'QR4', 'QR5'],
  focus: { behind: 8 },
  hide() { return ['qiCav2:0']; },
  setup(ctx) {
    const A = ctx.A, st = { names: [] };
    const carry = (fig) => ({ lean: 0, ...A.reach(fig, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] }) });
    const armOf = {};
    for (const id of IDS) {
      const keys = ctx.track(id, 20.2, 23.1).map(([t, x, z]) => [t - .7, x, z]);
      const a = ctx.assign({ id, side: 'qi', from: 20.7, to: 21.6, hands: 'left', keys, extra: null });
      const fig = a.rider;
      const CARRY = carry(fig);
      if (id === 'qiCav2:4') armOf[id] = s => { const f = (s - ctx.shot.planAt) * 30; const OUT = { ...CARRY, lean: .14, ...A.reach(fig, { lean: .14 }, { side: 'R', toward: [.25, .1, 1], extend: 1, blade: 'arm' }) }; return ctx.smooth(12, 16, f) > .999 ? OUT : A.blendPose(CARRY, OUT, ctx.smooth(12, 16, f), fig, true); };
      else if (id === 'qiCav2:3') armOf[id] = () => ({ ...CARRY, ...ctx.R.duckKeys(.42, -1), tilt: 0, twist: 0, headRoll: 0 });
      else if (id === 'qiCav2:2') armOf[id] = () => ({ ...CARRY, ...A.reach(fig, {}, { side: 'R', toward: [.55, .45, .25], extend: .62, blade: [.25, .9, -.2] }) });
      else armOf[id] = s => { const f = (s - ctx.shot.planAt) * 30; return { ...CARRY, headYaw: .65 * (ctx.smooth(3, 6, f) - ctx.smooth(9, 12, f)) }; };
      // the arm the assign calls every frame
      a.extra = s => armOf[id](s);
      st.names.push(a.name);
    }
    return st;
  },
  cam(ctx, f, t, st) {
    const s = t;
    const h = ctx.battle.horseOf('qiCav2:4', s + .7), a = ctx.battle.horseOf('qiCav2:4', s + .3), b = ctx.battle.horseOf('qiCav2:4', s + 1.1);
    const dx = b.x - a.x, dz = b.z - a.z, n = Math.hypot(dx, dz) || 1, ux = dx / n, uz = dz / n, rx = -uz, rz = ux;
    const k = f / 30, H = 3.495;
    return {
      pos: ctx.v(h.x + ux * (4.0 - .35 * k) * H + rx * .22 * H, ctx.GY + .80, h.z + uz * (4.0 - .35 * k) * H + rz * .22 * H),
      look: ctx.v(h.x - rx * 1.9 * H, ctx.GY + 1.68, h.z - rz * 1.9 * H),
      fov: 50, roll: 0,
    };
  },
  pose() {},
  faces(ctx, st) {
    const [n1, n2, n3, n4] = st.names;
    return [
      { f: 0, who: n1, emotion: 'fury', snap: true }, { f: 11, who: n1, emotion: 'shout' },
      { f: 0, who: n2, emotion: 'fury', snap: true },
      { f: 0, who: n3, emotion: 'resolve', snap: true }, { f: 15, who: n3, emotion: 'shout' },
      { f: 0, who: n4, emotion: 'notice', snap: true }, { f: 9, who: n4, emotion: 'fury' },
    ];
  },
};
