// R12 · S46 `haldorEnd` · 78 frames · Haldor looks over the field; it is won (BENCH_ANNOTATED.md R12).
// A tilted close shot that pushes in: his fury sets, then calms, his head turning from the rout to the field; the four
// guards come up at a jog, stop on four frames, and each does his own thing.
const STOP = [6, 10, 15, 20];          // the frame each guard stops on
const MARKS = [[8.88, 14.77], [9.81, 13.98], [11.22, 11.91], [12.18, 11.15]];
const FACING = [96, 84, 110, 125];
const KINDS = [['glance', 'shiftFoot'], ['lookDown', 'hitch'], ['glance', 'shiftFoot'], ['glance', 'shiftFoot']];

export default {
  id: 'R12',
  figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'],
  focus: { behind: 8 },

  setup(ctx) {
    const fig = ctx.cast.HALDOR, P = ctx.A.posesFor(fig);
    const LOW = { ...P.heroStand, ...ctx.A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }) };
    const HANG = { ...P.heroStand, ...ctx.A.reach(fig, { lean: 0 }, { side: 'R', toward: [.3, -1, .08], extend: .98, blade: [.2, -.92, .25] }) };
    const routes = {}, beats = {};
    for (let k = 1; k <= 4; k++) {
      const name = `QF${k}`, mx = MARKS[k - 1][0], mz = MARKS[k - 1][1], stop = ctx.shot.planAt + STOP[k - 1] / 30;
      routes[name] = ctx.route([[ctx.shot.planAt - 1.6, mx - 4.6 - .5 * k, mz + [.6, -.4, .5, -.7][k - 1]],
        [stop, mx, mz, { yaw: ctx.yawOf(FACING[k - 1]) }], [55.4, mx, mz]], { leg: name });
      const gf = ctx.cast[name], GP = ctx.A.posesFor(gf), base = k === 2 ? GP.leanOnWeapon : k === 3 ? ctx.A.addPose(GP.restStand, { headPitch: .26, headYaw: -.35 }) : (k === 1 ? GP.heroStand : GP.heroStand);
      const idle = ctx.A.idle(51 + 5 * k, { base, kinds: KINDS[k - 1], energy: k === 2 ? 1 : .7, alive: k === 2 ? 2.2 : 1.2, carry: 'R' });
      const up = out => ({ ...GP.heroStand, ...ctx.A.reach(gf, GP.heroStand, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
      const then = ctx.A.addPose(GP.cheer, { armR: [-.15, .05], lean: .04 });
      if (k === 1) beats[name] = [{ at: ctx.shot.planAt + 24 / 30, wind: GP.cheerWind, hit: GP.cheer, anticipation: 5, top: 1, strike: 3, hold: 12, settle: 12, then, show: false }];
      if (k === 4) beats[name] = [{ at: ctx.shot.planAt + 40 / 30, wind: GP.cheerWind, hit: up(.18), anticipation: 5, top: 1, strike: 3, hold: 14, settle: 12, then, show: false }];
      routes[name].idle = idle; routes[name].act = ctx.A.act(gf, { base: idle, beats: beats[name] ?? [] });
    }
    const downIds = ctx.battle.downs.filter(d => {
      const w = ctx.battle.where(d.id, 51.4);
      return Math.hypot(w.x - 14.6, w.z - 16.4) < 8;
    }).map(d => d.id);
    return { LOW, HANG, routes, downIds };
  },

  hide(ctx, st) { return st.downIds; },

  cam(ctx, f) {
    const k = f / 77;
    return {
      pos: ctx.v(14.79 - .46 * k, ctx.GY + 2.2, 16.60 - .39 * k),
      look: ctx.v(10.50, ctx.GY + 2.5, 13.00),
      fov: 40, roll: .157,
    };
  },

  pose(ctx, f, s, st) {
    const A = ctx.A, fig = ctx.cast.HALDOR;
    const arm = f < 30 ? st.LOW : A.blendPose(st.LOW, st.HANG, ctx.smooth(30, 42, f), fig, true);
    ctx.rideHaldor(s, arm);
    if (f >= 24 && f <= 32) ctx.horse.HALDOR.neck.rotation.x -= .12 * Math.sin(Math.PI * (f - 24) / 8);
    if (f >= 56 && f <= 64) ctx.horse.HALDOR.neck.rotation.x -= .12 * Math.sin(Math.PI * (f - 56) / 8);
    for (let k = 1; k <= 4; k++) {
      const name = `QF${k}`, r = st.routes[name], w = r(s);
      if ((w.stride ?? 0) > .02) ctx.act(name, w, s, A.runStyle(w, { carry: 'shield', weight: 1, who: A.groupRun(4, 61)[k - 1] }));
      else ctx.stand(name, { x: MARKS[k - 1][0], z: MARKS[k - 1][1], yaw: ctx.yawOf(FACING[k - 1]) }, r.act(s), s);
    }
    // (the harness's haldor path puts him at (10.5, 13) by f14; his ride is its own)
  },

  faces: [
    { f: 0, who: 'HALDOR', emotion: 'fury', snap: true, look: [40, 3 + 1.6, 70] },
    { f: 20, who: 'HALDOR', emotion: 'resolve' },
    { f: 30, who: 'HALDOR', emotion: 'resolve', look: [45, 3 + 1.6, 19] },
    { f: 48, who: 'HALDOR', emotion: 'calm' },
    { f: 0, who: 'QF1', emotion: 'fury', snap: true },
    { f: 24, who: 'QF1', emotion: 'joy' },
    { f: 0, who: 'QF2', emotion: 'groggy', snap: true },
    { f: 51, who: 'QF2', emotion: 'smile' },
    { f: 0, who: 'QF3', emotion: 'notice', snap: true, look: 'HALDOR' },
    { f: 36, who: 'QF3', emotion: 'smile', look: [45, 3 + 1.6, 19] },
    { f: 0, who: 'QF4', emotion: 'resolve', snap: true },
    { f: 41, who: 'QF4', emotion: 'joy' },
  ],
};
