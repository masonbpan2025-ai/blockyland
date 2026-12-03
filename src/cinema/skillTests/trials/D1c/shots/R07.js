// R07 · S17 `hammerCharge` · 20.70-21.60 s · 27 frames · four of the hammer at the gallop, at the lens.
// Model: HORSE_RIDING S9 `ahead4` (low, head-on, retreating ahead of a troop at 14.6 m/s). Four, not five.
const ORDER = ['qiCav2:4', 'qiCav2:3', 'qiCav2:2', 'qiCav2:1'];
export default {
  id: 'R07',
  figs: ['QR1', 'QR2', 'QR3', 'QR4', 'QR5'],
  focus: { behind: 8 },
  hide() { return ['qiCav2:0']; },
  setup(ctx) {
    const B = ctx.A;
    const CARRY = fig => B.reach(fig, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
    const arms = [
      (fig, s) => { const k = ctx.smooth(21.1, 21.2333, s);
        const out = { ...CARRY(fig), lean: .14, ...B.reach(fig, { lean: .14 }, { side: 'R', toward: [.25, .1, 1], extend: 1, blade: 'arm' }) };
        return B.blendPose(CARRY(fig), out, k, fig, true); },
      (fig) => ({ ...CARRY(fig), ...ctx.R.duckKeys(.42, -1), tilt: 0, twist: 0, headRoll: 0 }),
      (fig) => ({ ...CARRY(fig), ...B.reach(fig, {}, { side: 'R', toward: [.55, .45, .25], extend: .62, blade: [.25, .9, -.2] }) }),
      (fig, s) => ({ ...CARRY(fig), headYaw: .65 * (ctx.smooth(20.8, 20.9, s) - ctx.smooth(21.0, 21.1, s)) }),
    ];
    const names = [];
    ORDER.forEach((id, k) => {
      const keys = ctx.track(id, 20.2, 23.1).map(key => [key[0] - .7, key[1], key[2]]);
      const a = ctx.assign({ id, side: 'qi', from: 20.7, to: 21.6, hands: 'left', keys, extra: s => arms[k](a.rider, s) });
      names.push(a.name);
    });
    return { names };
  },
  cam(ctx, f, s) {
    const h = ctx.battle.horseOf('qiCav2:4', s + .7);
    const a = ctx.battle.horseOf('qiCav2:4', s + .3), b = ctx.battle.horseOf('qiCav2:4', s + 1.1);
    const dx = b.x - a.x, dz = b.z - a.z, n = Math.hypot(dx, dz) || 1, ux = dx / n, uz = dz / n;
    const rx = -uz, rz = ux, k = f / 30, H = ctx.MEASURE(1.42).head;
    return { pos: ctx.v(h.x + ux * (4.0 - .35 * k) * H + rx * .22 * H, ctx.GY + .80, h.z + uz * (4.0 - .35 * k) * H + rz * .22 * H),
      look: ctx.v(h.x - rx * 1.9 * H, ctx.GY + 1.68, h.z - rz * 1.9 * H), fov: 50, roll: 0 };
  },
  pose() {},
  faces(ctx, st) {
    const n = st.names;
    return [
      { f: 0, who: n[0], emotion: 'fury', snap: true }, { f: 11, who: n[0], emotion: 'shout' },
      { f: 0, who: n[1], emotion: 'fury', snap: true },
      { f: 0, who: n[2], emotion: 'resolve', snap: true }, { f: 15, who: n[2], emotion: 'shout' },
      { f: 0, who: n[3], emotion: 'notice', snap: true }, { f: 9, who: n[3], emotion: 'fury' },
    ];
  },
};
