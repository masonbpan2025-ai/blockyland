// R07 · S17 `hammerCharge` · 27 frames · four of the hammer at the gallop, at the lens
// (model: HORSE_RIDING S9 ahead4). The pool's full mounts play the rank's four riders (ctx.assign), read 0.7 s ahead on
// their own tracks so every one of them gallops; the lens travels with the nearest, low and ahead.
'use strict';

const IDS = ['qiCav2:4', 'qiCav2:3', 'qiCav2:2', 'qiCav2:1'];   // nearest the lens first
const AT = 20.7;                                                 // the shot's first plan second

export default {
  id: 'R07',
  figs: ['QR1', 'QR2', 'QR3', 'QR4', 'QR5'],   // pose() poses none of them: the harness draws the four assigned mounts
  focus: { behind: 8 },
  hide: () => ['qiCav2:0'],

  setup(ctx) {
    const assigned = [], cache = [];
    // each rider's own arm, built lazily once (its figure is on `assigned[j]`)
    const arm = (j, s) => {
      const fig = assigned[j].rider, f = (s - AT) * 30;
      let c = cache[j];
      if (!c) {
        const CARRY = ctx.A.reach(fig, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
        c = cache[j] = { CARRY };
        if (j === 0) c.LEVEL = { ...CARRY, lean: .14, ...ctx.A.reach(fig, { lean: .14 }, { side: 'R', toward: [.25, .1, 1], extend: 1, blade: 'arm' }) };
        if (j === 1) c.DUCK = { ...CARRY, ...ctx.R.duckKeys(.42, -1), tilt: 0, twist: 0, headRoll: 0 };
        if (j === 2) c.SHOULDER = { ...CARRY, ...ctx.A.reach(fig, {}, { side: 'R', toward: [.55, .45, .25], extend: .62, blade: [.25, .9, -.2] }) };
      }
      if (j === 0) return ctx.A.blendPose(c.CARRY, c.LEVEL, ctx.smooth(12, 16, f), fig, true);
      if (j === 1) return c.DUCK;
      if (j === 2) return c.SHOULDER;
      return { ...c.CARRY, headYaw: .65 * (ctx.smooth(3, 6, f) - ctx.smooth(9, 12, f)) };
    };
    IDS.forEach((id, j) => {
      const keys = ctx.track(id, 20.2, 23.1).map(k => [k[0] - .7, ...k.slice(1)]);
      assigned[j] = ctx.assign({ id, side: 'qi', from: AT, to: 21.6, hands: 'left', keys, extra: s => arm(j, s) });
    });
    return { names: assigned.map(a => a.name), arm };
  },

  pose() { },   // the harness draws the assigned mounts every frame

  cam(ctx, f, t) {
    const hp = x => ctx.battle.horseOf('qiCav2:4', x);
    const h = hp(t + .7), a = hp(t + .3), b = hp(t + 1.1);
    const dx = b.x - a.x, dz = b.z - a.z, n = Math.hypot(dx, dz) || 1, ux = dx / n, uz = dz / n;
    const rx = -uz, rz = ux;                       // the rank's right
    const k = f / 30, H = 3.495;
    const ahead = 4.0 - .35 * k;
    return {
      pos: ctx.v(h.x + ux * ahead * H + rx * .22 * H, ctx.GY + .80, h.z + uz * ahead * H + rz * .22 * H),
      look: ctx.v(h.x - rx * 1.9 * H, ctx.GY + 1.68, h.z - rz * 1.9 * H),
      fov: 50, roll: 0,
    };
  },

  faces(ctx, st) {
    const n = st.names;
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
