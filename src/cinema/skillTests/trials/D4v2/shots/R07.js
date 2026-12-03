// R07 · plan `hammerCharge` · 27 frames · four of the hammer at the gallop, at the lens (BENCH_ANNOTATED.md R07).
// HORSE_RIDING S9 `ahead4`: the four nearest riders of qiCav2, read 0.7 s ahead of the battle's clock so every one gallops
// (12.5-17.9 m/s); the lens low and ahead, giving ground slower than they come. The fifth rider is hidden.
const IDS = ['qiCav2:4', 'qiCav2:3', 'qiCav2:2', 'qiCav2:1'];

export default {
  id: 'R07', figs: ['QR1', 'QR2', 'QR3', 'QR4', 'QR5'], focus: { behind: 8 },
  hide() { return ['qiCav2:0']; },

  setup(ctx) {
    const A = ctx.A, R = ctx.R;
    const arms = [
      (rider, f) => { // nearest: his sword from the carry out before him on f8-f13, angled across the view
        const CARRY = A.reach(rider, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
        const OUT = { ...CARRY, lean: .14, ...A.reach(rider, { lean: .14 }, { side: 'R', toward: [.50, .06, .86], extend: 1, blade: 'arm' }) };
        return A.blendPose(CARRY, OUT, ctx.smooth(8, 13, f), rider, true);
      },
      (rider) => { // low over his horse's neck
        const CARRY = A.reach(rider, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
        return { ...CARRY, ...R.duckKeys(.42, -1), tilt: 0, twist: 0, headRoll: 0 };
      },
      (rider) => { // his sword at his shoulder
        const CARRY = A.reach(rider, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
        return { ...CARRY, ...A.reach(rider, {}, { side: 'R', toward: [.55, .45, .25], extend: .62, blade: [.25, .9, -.2] }) };
      },
      (rider, f) => { // his head turning TOWARD the rank on his left and back, across mid-shot
        const CARRY4 = A.reach(rider, { lean: 0 }, { side: 'R', toward: [.70, -.25, .45], extend: .62, blade: [.55, .45, .70] });
        const x = ctx.smooth(6, 11, f) - ctx.smooth(17, 22, f);
        return A.addPose(CARRY4, { headYaw: -.52 * x });
      },
    ];
    const assigns = IDS.map((id, k) => {
      const keys = ctx.track(id, 20.2, 23.1).map(([t, x, z]) => [t - .7, x, z]);
      const a = ctx.assign({ id, side: 'qi', from: 20.7, to: 21.6, hands: 'left', keys,
        extra: s => arms[k](a.rider, (s - 20.7) * 30) });
      return a;
    });
    return { assigns };
  },

  cam(ctx, f, s) {
    const H = ctx.MEASURE(1.42).head, k = f / 30;
    const h0 = ctx.battle.horseOf('qiCav2:4', s + .3), h1 = ctx.battle.horseOf('qiCav2:4', s + 1.1), h = ctx.battle.horseOf('qiCav2:4', s + .7);
    let ux = h1.x - h0.x, uz = h1.z - h0.z; const n = Math.hypot(ux, uz) || 1; ux /= n; uz /= n;
    const rx = -uz, rz = ux;
    const ahead = (4.0 - .35 * k) * H, side = .22 * H;
    return { pos: ctx.v(h.x + ux * ahead + rx * side, ctx.GY + .80, h.z + uz * ahead + rz * side),
      look: ctx.v(h.x - rx * 1.9 * H, ctx.GY + 1.68, h.z - rz * 1.9 * H), fov: 50, roll: 0 };
  },

  pose() { },

  faces(ctx, st) {
    const n = st.assigns.map(a => a.name);
    return [
      { f: 0, who: n[0], emotion: 'fury', snap: true, look: null },
      { f: 11, who: n[0], emotion: 'shout', blink: false, look: null },
      { f: 0, who: n[1], emotion: 'fury', snap: true, look: null },
      { f: 0, who: n[2], emotion: 'resolve', snap: true, look: null },
      { f: 15, who: n[2], emotion: 'shout', blink: false, look: null },
      { f: 0, who: n[3], emotion: 'notice', snap: true, look: null },
      { f: 9, who: n[3], emotion: 'fury', blink: false, look: null },
    ];
  },
};
