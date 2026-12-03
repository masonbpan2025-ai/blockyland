// R12 · S46 `haldorEnd` · plan 51.40-54.00 s · 78 frames · Haldor looks over the field; it is won (BENCH_ANNOTATED.md R12).
const GUARDS = [
  { n: 'QF1', m: [8.88, 14.77], stop: 6, face: 96 },
  { n: 'QF2', m: [8.61, 12.38], stop: 10, face: 84 },
  { n: 'QF3', m: [8.80, 16.00], stop: 15, face: 110 },
  { n: 'QF4', m: [12.40, 10.00], stop: 20, face: 125 },
];
const lerp3 = (ctx, a, b, k) => ctx.v(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);

export default {
  id: 'R12', figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'], focus: { behind: 8 },
  setup(ctx) {
    const A = ctx.A, fig = ctx.cast.HALDOR, at = f => ctx.shot.planAt + f / 30;
    const LOW = { lean: 0, ...A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }) };
    const HANG = { lean: 0, ...A.reach(fig, { lean: 0 }, { side: 'R', toward: [.5, -.86, .1], extend: .98, blade: [.55, -.7, .35] }) };
    const runs = A.groupRun(4, 61), G = {};
    GUARDS.forEach((g, i) => {
      const k = i + 1, fg = ctx.cast[g.n], P = A.posesFor(fg), yaw = ctx.yawOf(g.face), [mx, mz] = g.m;
      const rt = ctx.route([[51.4 - 1.6, mx - 4.6 - .5 * k, mz + [.6, -.4, .5, -.7][i]], [at(g.stop), mx, mz, { yaw }], [55.4, mx, mz]], { leg: g.n });
      const UP = out => ({ ...P.heroStand, ...A.reach(fg, P.heroStand, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
      let act;
      if (g.n === 'QF1') {
        const idle = A.idle(51 + 5 * k, { base: P.heroStand, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' });
        act = A.act(fg, { base: idle, beats: [{ at: at(24), wind: P.cheerWind, hit: P.cheer, anticipation: 5, top: 1, strike: 3, hold: 12, settle: 12, then: A.addPose(P.cheer, { armR: [-.15, .05], lean: .04 }) }] });
      } else if (g.n === 'QF2') {
        act = A.idle(51 + 5 * k, { base: A.blendPose(P.restStand, P.shieldBrace, .5), kinds: ['lookDown', 'hitch'], energy: 1, alive: 2.2, carry: 'R' });
      } else if (g.n === 'QF3') {
        act = A.idle(51 + 5 * k, { base: A.addPose(P.restStand, { headPitch: .26, headYaw: -.35 }), kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' });
      } else {
        const idle = A.idle(51 + 5 * k, { base: P.heroStand, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' });
        const up = UP(.18);
        act = A.act(fg, { base: idle, beats: [{ at: at(40), wind: P.cheerWind, hit: up, anticipation: 5, top: 1, strike: 3, hold: 14, settle: 12, then: A.addPose(up, { armR: [-.15, .05], lean: .04 }) }] });
      }
      G[g.n] = { rt, act, yaw, mx, mz, who: runs[i] };
    });
    return { LOW, HANG, G };
  },
  hide(ctx) {
    const ids = [];
    for (const d of ctx.battle.downs) {
      if (d.t > 51.4) continue;
      const w = ctx.battle.where(d.id, 51.4);
      if (Math.hypot(w.x - 14.6, w.z - 16.4) < 8) ids.push(d.id);
    }
    ctx.log('hidden dead near the lens', ids.length);
    return ids;
  },
  cam(ctx, f) {
    const k = ctx.clamp(f / 77), G = ctx.GY;
    return { pos: lerp3(ctx, [14.79, G + 2.2, 16.60], [14.33, G + 2.2, 16.21], k), look: ctx.v(10.5, G + 2.3, 13.0), fov: 55, roll: .157 };   // (v2 marks need a wider lens than the block's fov 40: settled on probe-cast)
  },
  pose(ctx, f, s, st) {
    const A = ctx.A, fig = ctx.cast.HALDOR;
    let arm = A.blendPose(st.LOW, st.HANG, ctx.smooth(30, 42, f), fig, true);
    if (f >= 48 && f <= 56) arm = A.addPose(arm, { spine: .04 * Math.sin(Math.PI * (f - 48) / 8) });
    ctx.rideHaldor(s, arm);
    const neck = ctx.horse.HALDOR.neck;
    if (neck) { if (f >= 24 && f <= 32) neck.rotation.x += -.12 * Math.sin(Math.PI * (f - 24) / 8); if (f >= 56 && f <= 64) neck.rotation.x += -.12 * Math.sin(Math.PI * (f - 56) / 8); }
    for (const g of GUARDS) {
      const o = st.G[g.n], w = o.rt(s);
      if (w.stride > .02) ctx.act(g.n, w, s, A.runStyle(w, { carry: 'shield', weight: 1, who: o.who }));
      else ctx.stand(g.n, { x: o.mx, z: o.mz, yaw: o.yaw }, o.act(s), s);
    }
  },
  faces(ctx) {
    const G = ctx.GY;
    return [
      { f: 0, who: 'HALDOR', emotion: 'fury', snap: true, look: [40, G + 1.6, 70] },
      { f: 20, who: 'HALDOR', emotion: 'resolve' },
      { f: 30, who: 'HALDOR', emotion: 'resolve', look: [45, G + 1.6, 19] },
      { f: 48, who: 'HALDOR', emotion: 'calm' },
      { f: 0, who: 'QF1', emotion: 'fury', snap: true },
      { f: 24, who: 'QF1', emotion: 'joy' },
      { f: 0, who: 'QF2', emotion: 'groggy', snap: true },
      { f: 51, who: 'QF2', emotion: 'smile' },
      { f: 0, who: 'QF3', emotion: 'notice', snap: true, look: 'HALDOR' },
      { f: 36, who: 'QF3', emotion: 'smile', look: [45, G + 1.6, 19] },
      { f: 0, who: 'QF4', emotion: 'resolve', snap: true },
      { f: 41, who: 'QF4', emotion: 'joy' },
    ];
  },
};
