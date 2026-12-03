// R07 · plan `hammerCharge` · 27 frames · four of the hammer at the gallop, at the lens (BENCH_ANNOTATED.md R07).
// Model: HORSE_RIDING S9 ahead4: low, head-on, retreating ahead of the front of a troop at 14.6 m/s.
const IDS = ['qiCav2:4', 'qiCav2:3', 'qiCav2:2', 'qiCav2:1'];
export default {
  id: 'R07',
  figs: ['QR1', 'QR2', 'QR3', 'QR4', 'QR5'],
  focus: { behind: 8 },
  hide() { return ['qiCav2:0']; },
  setup(ctx) {
    const A = ctx.A, R = ctx.R, st = { arm: {}, name: {}, rider: {} };
    const smooth = ctx.smooth;
    const makeArm = (id, name) => {
      const fig = st.rider[id];
      const CARRY = { ...A.reach(fig, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] }) };
      if (id === 'qiCav2:4') {
        const LEVEL = { ...CARRY, lean: .14, ...A.reach(fig, { lean: .14 }, { side: 'R', toward: [.25, .1, 1], extend: 1, blade: 'arm' }) };
        return s => A.blendPose(CARRY, LEVEL, smooth(20.7 + 12 / 30, 20.7 + 16 / 30, s), fig, true);
      }
      if (id === 'qiCav2:3') return () => ({ ...CARRY, ...R.duckKeys(.42, -1), tilt: 0, twist: 0, headRoll: 0 });
      if (id === 'qiCav2:2') return () => ({ ...CARRY, ...A.reach(fig, {}, { side: 'R', toward: [.55, .45, .25], extend: .62, blade: [.25, .9, -.2] }) });
      const f0 = 20.7;
      return s => { const f = (s - f0) * 30; return { ...CARRY, headYaw: .65 * (smooth(3, 6, f) - smooth(9, 12, f)) }; };
    };
    for (const id of IDS) {
      const keys = ctx.track(id, 20.2, 23.1).map(k => [k[0] - .7, k[1], k[2]]);
      const a = ctx.assign({ id, side: 'qi', from: 20.7, to: 21.6, hands: 'left', keys });
      st.rider[id] = a.rider; st.name[id] = a.name;
      a.extra = makeArm(id, a.name);
    }
    st.M = ctx.MEASURE(1.42);
    return st;
  },
  cam(ctx, f, s, st) {
    const h = ctx.battle.horseOf('qiCav2:4', s + .7);
    const a = ctx.battle.horseOf('qiCav2:4', s + .3), b = ctx.battle.horseOf('qiCav2:4', s + 1.1);
    let ux = b.x - a.x, uz = b.z - a.z; const n = Math.hypot(ux, uz) || 1; ux /= n; uz /= n;
    const rx = -uz, rz = ux, k = f / 30, H = st.M.head;
    return { pos: ctx.v(h.x + ux * (4.0 - .35 * k) * H + rx * .22 * H, ctx.GY + .80, h.z + uz * (4.0 - .35 * k) * H + rz * .22 * H),
      look: ctx.v(h.x - rx * 1.9 * H, ctx.GY + 1.68, h.z - rz * 1.9 * H), fov: 50, roll: 0 };
  },
  pose() {},   // the harness draws the four assigned mounts
  faces(ctx, st) {
    return [
      { f: 0, who: st.name['qiCav2:4'], emotion: 'fury', snap: true },
      { f: 11, who: st.name['qiCav2:4'], emotion: 'shout' },
      { f: 0, who: st.name['qiCav2:3'], emotion: 'fury', snap: true },
      { f: 0, who: st.name['qiCav2:2'], emotion: 'resolve', snap: true },
      { f: 15, who: st.name['qiCav2:2'], emotion: 'shout' },
      { f: 0, who: st.name['qiCav2:1'], emotion: 'notice', snap: true },
      { f: 9, who: st.name['qiCav2:1'], emotion: 'fury' },
    ];
  },
};
