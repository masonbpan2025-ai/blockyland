// R12 · S46 `haldorEnd` · Haldor looks over the field; it is won (BENCH_ANNOTATED.md R12).
const G = { QF1: { m: [8.88, 14.77], f: 6, face: 96 }, QF2: { m: [9.81, 13.98], f: 10, face: 84 }, QF3: { m: [11.6, 11.25], f: 15, face: 115 }, QF4: { m: [12.4, 11.05], f: 20, face: 130 } };
// (QF3 and QF4 moved about 0.6 m to the north-east of the plan's marks: on cycle 1 the horse's head stood in front of both their faces)
const OFF = [.6, -.4, .5, -.7];
export default {
  id: 'R12', figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'], focus: { behind: 8 },
  setup(ctx) {
    const { A } = ctx, fig = ctx.cast.HALDOR;
    const LOW = A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] });
    const HANG = A.reach(fig, { lean: 0 }, { side: 'R', toward: [.3, -1, .08], extend: .98, blade: [.2, -.92, .25] });
    const runs = A.groupRun(4, 61), g = {};
    [1, 2, 3, 4].forEach(k => {
      const name = 'QF' + k, o = G[name], [mx, mz] = o.m, P = A.posesFor(ctx.cast[name]), f = ctx.cast[name], yaw = ctx.yawOf(o.face);
      const route = ctx.route([[51.4 - 1.6, mx - 4.6 - .5 * k, mz + OFF[k - 1]], [51.4 + o.f / 30, mx, mz, { yaw }], [55.4, mx, mz]], { leg: name });
      const B = { anticipation: 5, top: 1, strike: 3, settle: 12, show: false }, at = fr => ctx.shot.planAt + fr / 30;
      const UP = out => ({ ...P.heroStand, ...A.reach(f, P.heroStand, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
      let act;
      if (k === 1) { const then = A.addPose(P.cheer, { armR: [-.15, .05], lean: .04 }); act = A.act(f, { base: A.idle(51 + 5 * k, { base: P.heroStand, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' }), beats: [{ ...B, at: at(24), wind: P.cheerWind, hit: P.cheer, hold: 12, then }] }); }
      if (k === 2) act = A.idle(51 + 5 * k, { base: P.leanOnWeapon, kinds: ['lookDown', 'hitch'], energy: 1, alive: 2.2 });
      if (k === 3) act = A.idle(51 + 5 * k, { base: { ...P.restStand, headPitch: .26, headYaw: -.35 }, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' });
      if (k === 4) { const up = UP(.18); act = A.act(f, { base: A.idle(51 + 5 * k, { base: P.heroStand, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' }), beats: [{ ...B, at: at(40), wind: P.cheerWind, hit: up, hold: 14, then: up }] }); }
      g[name] = { route, act, run: runs[k - 1], yaw, mx, mz };
    });
    return { LOW, HANG, g };
  },
  hide(ctx) {
    return ctx.battle.downs.filter(d => d.t < 54).filter(d => { const w = ctx.battle.where(d.id, 51.4); return Math.hypot(w.x - 14.6, w.z - 16.4) < 8; }).map(d => d.id);
  },
  cam(ctx, f) {
    const k = Math.min(1, Math.max(0, f / 77));
    return { pos: ctx.v(14.79 + (14.33 - 14.79) * k, ctx.GY + 2.2, 16.6 + (16.21 - 16.6) * k), look: ctx.v(10.5, ctx.GY + 2.3, 13), fov: 40, roll: .157 };   // (look 0.2 m lower than the plan's: on cycle 2 the guards' heads sat on the bottom edge behind the horse's head)
  },
  pose(ctx, f, s, st) {
    const { A, smooth } = ctx, fig = ctx.cast.HALDOR;
    let arm = A.blendPose(st.LOW, st.HANG, smooth(30, 42, f), fig, true);
    if (f >= 48 && f <= 56) arm = { ...arm, spine: (arm.spine ?? 0) + .04 * Math.sin(Math.PI * (f - 48) / 8) };
    ctx.rideHaldor(s, arm);
    if (f >= 24 && f <= 32) ctx.horse.HALDOR.neck.rotation.x += -.12 * Math.sin(Math.PI * (f - 24) / 8);
    if (f >= 56 && f <= 64) ctx.horse.HALDOR.neck.rotation.x += -.12 * Math.sin(Math.PI * (f - 56) / 8);
    for (const [name, o] of Object.entries(st.g)) {
      const w = o.route(s);
      if (w.stride > .02) ctx.act(name, w, s, A.runStyle(w, { carry: 'shield', weight: 1, who: o.run }));
      else ctx.stand(name, { x: o.mx, z: o.mz, yaw: o.yaw }, o.act(s), s);
    }
  },
  faces(ctx) {
    const GY = ctx.GY;
    return [
      { f: 0, who: 'HALDOR', emotion: 'fury', snap: true, look: [40, GY + 1.6, 70] },
      { f: 20, who: 'HALDOR', emotion: 'resolve' },
      { f: 30, who: 'HALDOR', emotion: 'resolve', look: [45, GY + 1.6, 19] },
      { f: 48, who: 'HALDOR', emotion: 'calm' },
      { f: 0, who: 'QF1', emotion: 'fury', snap: true }, { f: 24, who: 'QF1', emotion: 'joy' },
      { f: 0, who: 'QF2', emotion: 'groggy', snap: true }, { f: 51, who: 'QF2', emotion: 'smile' },
      { f: 0, who: 'QF3', emotion: 'notice', snap: true, look: 'HALDOR' }, { f: 36, who: 'QF3', emotion: 'smile', look: [45, GY + 1.6, 19] },
      { f: 0, who: 'QF4', emotion: 'resolve', snap: true }, { f: 41, who: 'QF4', emotion: 'joy' },
    ];
  },
};
