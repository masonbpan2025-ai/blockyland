// R12 · S46 haldorEnd · Haldor looks over the field; it is won (BENCH_ANNOTATED R12).
const PI = Math.PI;
const GUARD = { QF1: { m: [8.88, 14.77], stop: 6, face: 96 }, QF2: { m: [9.81, 13.98], stop: 10, face: 84 }, QF3: { m: [11.22, 11.91], stop: 15, face: 110 }, QF4: { m: [12.18, 11.15], stop: 20, face: 125 } };
const DZ = { QF1: .6, QF2: -.4, QF3: .5, QF4: -.7 };
export default {
  id: 'R12', figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'], focus: { behind: 8 }, look: { expose: true },
  hide(ctx) {
    const out = [];
    for (const d of ctx.battle.downs) { const w = ctx.battle.where(d.id, 51.4); if (Math.hypot(w.x - 14.6, w.z - 16.4) < 8) out.push(d.id); }
    return out;
  },
  setup(ctx) {
    const { A, GY, cast } = ctx, at = ctx.shot.planAt, F = 1 / 30, sm = ctx.smooth, ts = f => at + f * F;
    const fig = cast.HALDOR;
    const LOW = A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] });
    const HANG = A.reach(fig, { lean: 0 }, { side: 'R', toward: [.3, -1, .08], extend: .98, blade: [.2, -.92, .25] });
    const armAt = f => {
      const q = A.blendPose({ lean: 0, ...LOW }, { lean: 0, ...HANG }, sm(30, 42, f), fig, true);
      const breath = .04 * Math.max(0, Math.sin(PI * (f - 48) / 8)) * (f >= 48 && f <= 56 ? 1 : 0);
      return { ...q, spine: (q.spine ?? 0) + breath };
    };
    const routes = {}, acts = {};
    ['QF1', 'QF2', 'QF3', 'QF4'].forEach((n, i) => {
      const k = i + 1, g = GUARD[n], [mx, mz] = g.m, f = cast[n], P = A.posesFor(f), yaw = ctx.yawOf(g.face);
      routes[n] = ctx.route([[51.4 - 1.6, mx - 4.6 - .5 * k, mz + DZ[n]], [ts(g.stop), mx, mz, { yaw }], [55.4, mx, mz]], { leg: n });
      const UP = out => ({ ...P.heroStand, ...A.reach(f, P.heroStand, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
      let a;
      if (n === 'QF1') {
        const then = { ...P.cheer, armR: [-.15, .05], lean: .04 };
        a = A.act(f, { base: A.idle(56, { base: P.heroStand, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' }),
          beats: [{ at: ts(24), wind: P.cheerWind, hit: P.cheer, anticipation: 5, top: 1, strike: 4, hold: 12, settle: 8, then, show: false }] });
      } else if (n === 'QF2') {
        a = A.idle(51 + 10, { base: P.leanOnWeapon, kinds: ['lookDown', 'hitch'], energy: 1, alive: 2.2 });
      } else if (n === 'QF3') {
        a = A.idle(66, { base: { ...P.restStand, headPitch: .26, headYaw: -.35 }, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' });
      } else {
        const hit = UP(.18);
        a = A.act(f, { base: A.idle(71, { base: P.heroStand, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' }),
          beats: [{ at: ts(40), wind: P.heroStand, hit, anticipation: 5, top: 1, strike: 4, hold: 14, settle: 8, then: hit, show: false }] });
      }
      acts[n] = a;
    });
    return { armAt, routes, acts, GUARD };
  },
  cam(ctx, f) {
    const k = f / 77, L = (a, b) => a + (b - a) * k;
    return { pos: ctx.v(L(14.79, 14.33), ctx.GY + 2.2, L(16.60, 16.21)), look: ctx.v(10.5, ctx.GY + 2.5, 13), fov: 40, roll: .157 };
  },
  pose(ctx, f, s, st) {
    const { A } = ctx;
    ctx.rideHaldor(s, st.armAt(f));
    const hn = ctx.horse.HALDOR.neck.rotation;
    if (f >= 24 && f <= 32) hn.x += -.12 * Math.sin(PI * (f - 24) / 8);
    if (f >= 56 && f <= 64) hn.x += -.12 * Math.sin(PI * (f - 56) / 8);
    for (const n of ['QF1', 'QF2', 'QF3', 'QF4']) {
      const g = st.GUARD[n], w = st.routes[n](s), k = +n[2];
      if ((w.stride ?? 0) > .02) ctx.act(n, w, s, A.runStyle(w, { carry: 'shield', weight: 1, who: A.groupRun(4, 61)[k - 1] }));
      else { const a = st.acts[n]; ctx.stand(n, { x: g.m[0], z: g.m[1], yaw: ctx.yawOf(g.face) }, a(s), s); }
    }
  },
  faces(ctx) {
    const G = ctx.GY, ROUT = [40, G + 1.6, 70];   // (the guards watch the rout too, south-east: their faces turn to the lens and the sun)
    return [
      { f: 0, who: 'HALDOR', emotion: 'fury', snap: true, look: [40, G + 1.6, 70] }, { f: 20, who: 'HALDOR', emotion: 'resolve' },
      { f: 30, who: 'HALDOR', emotion: 'resolve', look: [45, G + 1.6, 19] }, { f: 48, who: 'HALDOR', emotion: 'calm' },
      { f: 0, who: 'QF1', emotion: 'fury', snap: true, look: ROUT }, { f: 24, who: 'QF1', emotion: 'joy', look: ROUT },
      { f: 0, who: 'QF2', emotion: 'groggy', snap: true, look: ROUT }, { f: 51, who: 'QF2', emotion: 'smile', look: ROUT },
      { f: 0, who: 'QF3', emotion: 'notice', snap: true, look: 'HALDOR' }, { f: 36, who: 'QF3', emotion: 'smile', look: ROUT },
      { f: 0, who: 'QF4', emotion: 'resolve', snap: true, look: ROUT }, { f: 41, who: 'QF4', emotion: 'joy', look: ROUT },
    ];
  },
};
