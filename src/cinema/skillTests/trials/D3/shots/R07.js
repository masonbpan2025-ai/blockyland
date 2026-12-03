// R07 · S17 `hammerCharge` · 27 frames · four of the hammer at the gallop, at the lens (BENCH_ANNOTATED.md R07).
export default {
  id: 'R07',
  figs: ['QR1', 'QR2', 'QR3', 'QR4', 'QR5'],
  focus: { behind: 8 },
  hide(ctx) { return ['qiCav2:0']; },
  setup(ctx) {
    const A = ctx.A, s0 = ctx.shot.planAt;
    const ids = ['qiCav2:4', 'qiCav2:3', 'qiCav2:2', 'qiCav2:1'];
    const names = [], assigns = [];
    for (let i = 0; i < 4; i++) {
      const id = ids[i];
      const keys = ctx.track(id, 20.2, 23.1).map(k => [k[0] - 0.7, k[1], k[2], ...k.slice(3)]);
      let a;
      a = ctx.assign({ id, side: 'qi', from: 20.7, to: 21.6, hands: 'left', keys, extra: s => arm(i, s, a.rider) });
      assigns.push(a); names.push(a.name);
    }
    function arm(i, s, fig) {
      const P = A.posesFor(fig), CARRY = { lean: 0, ...A.reach(fig, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] }) };
      const g = (s - s0) * 30;
      if (i === 0) {
        const OUT = { ...CARRY, lean: .14, ...A.reach(fig, { lean: .14 }, { side: 'R', toward: [.25, .1, 1], extend: 1, blade: 'arm' }) };
        return A.blendPose(CARRY, OUT, ctx.smooth(12, 16, g), fig, true);
      }
      if (i === 1) return { ...CARRY, ...ctx.R.duckKeys(.42, -1), tilt: 0, twist: 0, headRoll: 0 };
      if (i === 2) return { ...CARRY, ...A.reach(fig, {}, { side: 'R', toward: [.55, .45, .25], extend: .62, blade: [.25, .9, -.2] }) };
      return { ...CARRY, headYaw: .65 * (ctx.smooth(3, 6, g) - ctx.smooth(9, 12, g)) };
    }
    return { names, assigns, arm };
  },
  cam(ctx, f, s) {
    const h = ctx.battle.horseOf('qiCav2:4', s + 0.7);
    const a = ctx.battle.horseOf('qiCav2:4', s + 0.3), b = ctx.battle.horseOf('qiCav2:4', s + 1.1);
    let ux = b.x - a.x, uz = b.z - a.z; const n = Math.hypot(ux, uz) || 1; ux /= n; uz /= n;
    const rx = -uz, rz = ux, H = ctx.MEASURE(1.42).head, k = f / 30;
    const d = (4.0 - 0.35 * k) * H;
    return { pos: ctx.v(h.x + ux * d + rx * .22 * H, ctx.GY + .80, h.z + uz * d + rz * .22 * H),
      look: ctx.v(h.x - rx * 1.9 * H, ctx.GY + 1.68, h.z - rz * 1.9 * H), fov: 50, roll: 0 };
  },
  pose() {},
  faces(ctx, st) {
    const n = st.names;
    const out = [];
    if (n[0]) { out.push({ f: 0, who: n[0], emotion: 'fury', snap: true }, { f: 11, who: n[0], emotion: 'shout' }); }
    if (n[1]) out.push({ f: 0, who: n[1], emotion: 'fury', snap: true });
    if (n[2]) out.push({ f: 0, who: n[2], emotion: 'resolve', snap: true }, { f: 15, who: n[2], emotion: 'shout' });
    if (n[3]) out.push({ f: 0, who: n[3], emotion: 'notice', snap: true }, { f: 9, who: n[3], emotion: 'fury' });
    return out;
  },
};
