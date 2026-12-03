// R12 · S46 `haldorEnd` · 78 frames · Haldor looks over the field; it is won (BENCH_ANNOTATED.md R12).
export default {
  id: 'R12',
  figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'],
  focus: { behind: 8 },
  look: { expose: true },
  hide(ctx) {
    return ctx.battle.downs.filter(d => { const w = ctx.battle.where(d.id, 51.4); return Math.hypot(w.x - 14.6, w.z - 16.4) < 8; }).map(d => d.id);
  },
  setup(ctx) {
    const A = ctx.A, s0 = ctx.shot.planAt;
    const fig = ctx.cast.HALDOR, P = A.posesFor(fig);
    const LOW = { ...P.heroStand, ...A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }) };
    const HANG = { ...P.heroStand, ...A.reach(fig, { lean: 0 }, { side: 'R', toward: [.3, -1, .08], extend: .98, blade: [.2, -.92, .25] }) };
    const hs = { LOW, HANG };
    const arm = f => A.blendPose(LOW, HANG, ctx.smooth(30, 42, f), fig, true);
    // the guards: a jog to a mark, then their own pose
    const runs = {
      QF1: { stop: 6, mx: 8.88, mz: 14.77, facing: 96, k: 1 },
      QF2: { stop: 10, mx: 9.81, mz: 13.98, facing: 84, k: 2 },
      QF3: { stop: 15, mx: 12.03, mz: 11.33, facing: 110, k: 3 },
      QF4: { stop: 20, mx: 12.96, mz: 9.44, facing: 125, k: 4 },
    };
    const routes = {}, acts = {};
    const off = [.6, -.4, .5, -.7];
    for (const [name, r] of Object.entries(runs)) {
      const stopS = s0 + r.stop / 30;
      routes[name] = ctx.route([[s0 - 1.6, r.mx - 4.6 - .5 * r.k, r.mz + off[r.k - 1]], [stopS, r.mx, r.mz, { yaw: ctx.yawOf(r.facing) }], [55.4, r.mx, r.mz]], { leg: name });
      const f = ctx.cast[name], p = A.posesFor(f);
      const idleBase = name === 'QF2' ? p.leanOnWeapon : name === 'QF3' ? A.addPose(p.restStand, { headPitch: .26, headYaw: -.35 }) : p.heroStand;
      const opts = { base: idleBase, kinds: name === 'QF2' ? ['lookDown', 'hitch'] : ['glance', 'shiftFoot'], energy: name === 'QF2' ? 1 : .7, alive: name === 'QF2' ? 2.2 : 1.2, carry: 'R' };
      const base = A.idle(51 + 5 * r.k, opts);
      if (name === 'QF1') acts.QF1 = A.act(f, { base, beats: [{ at: s0 + 24 / 30, wind: p.cheerWind, hit: p.cheer, hold: 12, anticipation: 5, top: 1, strike: 3, settle: 8, show: false, to: A.addPose(p.cheer, { armR: [-.15, .05], lean: .04 }) }] });
      else if (name === 'QF3') acts.QF3 = base;
      else if (name === 'QF4') {
        const UP = { ...p.heroStand, ...A.reach(f, p.heroStand, { side: 'R', toward: [.18, 1, .14], extend: 1, blade: 'arm' }) };
        acts.QF4 = A.act(f, { base, beats: [{ at: s0 + 40 / 30, wind: p.cheerWind, hit: UP, hold: 14, anticipation: 5, top: 1, strike: 3, settle: 8, show: false, to: UP }] });
      }
      else acts.QF2 = base;
    }
    return { arm, routes, acts, runs, stopS: Object.fromEntries(Object.entries(runs).map(([n, r]) => [n, s0 + r.stop / 30])) };
  },
  cam(ctx, f) {
    const k = f / 77;
    return { pos: ctx.v(14.79 + (14.33 - 14.79) * k, ctx.GY + 2.2, 16.60 + (16.21 - 16.60) * k),
      look: ctx.v(10.50, ctx.GY + 2.5, 13.00), fov: 54, roll: 0.157 };
  },
  pose(ctx, f, s, st) {
    ctx.rideHaldor(s, st.arm(f));
    for (const [a, b] of [[24, 32], [56, 64]]) if (f >= a && f <= b) ctx.horse.HALDOR.neck.rotation.x += -.12 * Math.sin(Math.PI * (f - a) / 8);
    for (const name of ['QF1', 'QF2', 'QF3', 'QF4']) {
      const r = st.runs[name];
      if (s < st.stopS[name]) {
        const w = st.routes[name](s);
        ctx.act(name, w, s, ctx.A.runStyle(w, { carry: 'shield', weight: 1, who: ctx.A.groupRun(4, 61)[r.k - 1] }));
      } else ctx.stand(name, { x: r.mx, z: r.mz, yaw: ctx.yawOf(r.facing) }, st.acts[name](s), s);
    }
  },
  faces: [
    { f: 0, who: 'HALDOR', emotion: 'fury', snap: true, look: [40, 3 + 1.6, 70] },
    { f: 20, who: 'HALDOR', emotion: 'resolve' },
    { f: 30, who: 'HALDOR', emotion: 'resolve', look: [45, 3 + 1.6, 19] },
    { f: 48, who: 'HALDOR', emotion: 'calm' },
    { f: 0, who: 'QF1', emotion: 'fury', snap: true }, { f: 24, who: 'QF1', emotion: 'joy' },
    { f: 0, who: 'QF2', emotion: 'groggy', snap: true }, { f: 51, who: 'QF2', emotion: 'smile' },
    { f: 0, who: 'QF3', emotion: 'notice', snap: true, look: 'HALDOR' },
    { f: 36, who: 'QF3', emotion: 'smile', look: [45, 3 + 1.6, 19] },
    { f: 0, who: 'QF4', emotion: 'resolve', snap: true }, { f: 41, who: 'QF4', emotion: 'joy' },
  ],
};
