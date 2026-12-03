// R12 · S46 `haldorEnd` · plan 51.40-54.00 s · 78 frames · Haldor looks over the field; it is won.
// The tilted push-in of BENCH_ANNOTATED.md's block: the halt on f14, his sword down to hang, the two head tosses, the four
// guards jogging in and stopping on four frames, two of them raising their swords.
const PI = Math.PI;
const K = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

export default {
  id: 'R12',
  figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'],
  focus: { behind: 8 },

  hide(ctx) {
    const out = [];
    for (const d of ctx.battle.downs) { const w = ctx.battle.where(d.id, 51.4); if (Math.hypot(w.x - 14.6, w.z - 16.4) < 8) out.push(d.id); }
    return out;
  },

  setup(ctx) {
    const P = {};
    for (const n of ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4']) P[n] = ctx.A.posesFor(ctx.cast[n]);
    const hf = ctx.cast.HALDOR;
    const reach = (base, o) => ({ ...base, ...ctx.A.reach(hf, base, o) });
    const LOW = reach({ lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] });
    const HANG = reach({ lean: 0 }, { side: 'R', toward: [.5, -.86, .1], extend: .98, blade: [.55, -.7, .35] });
    const arm = f => (f < 30 ? LOW : f < 42 ? ctx.A.blendPose(LOW, HANG, K(30, 42, f), hf, true) : HANG);

    const marks = [
      { n: 'QF1', m: [9.22, 14.45], face: 96, stop: 51.4 + 6 / 30, k: 1, from: [9.22 - 5.1, 14.45 + .6] },
      { n: 'QF2', m: [10.41, 13.82], face: 84, stop: 51.4 + 10 / 30, k: 2, from: [10.41 - 5.0, 13.82 + 1.6] },
      { n: 'QF3', m: [9.18, 15.55], face: 110, stop: 51.4 + 15 / 30, k: 3, from: [9.18 - 5.1, 15.55 + .5] },
      { n: 'QF4', m: [12.05, 10.41], face: 125, stop: 51.4 + 20 / 30, k: 4, from: [12.05 + 3.4, 10.41 - 2.4] },
    ];
    const who = ctx.A.groupRun(4, 61);
    const guards = marks.map((g, i) => {
      const fig = ctx.cast[g.n], Pg = P[g.n];
      const route = ctx.route([
        [51.4 - 1.6, g.from[0], g.from[1]],
        [g.stop, g.m[0], g.m[1], { yaw: ctx.yawOf(g.face) }],
        [55.4, g.m[0], g.m[1]],
      ], { leg: g.n });
      let base, idle;
      if (g.n === 'QF2') {
        base = ctx.A.blendPose(Pg.restStand, Pg.shieldBrace, .5);
        idle = ctx.A.idle(61, { base, kinds: ['lookDown', 'hitch'], energy: 1, alive: 2.2, carry: { L: 'board', R: 'rest' } });
      } else if (g.n === 'QF3') {
        base = { ...Pg.restStand, headPitch: .26, headYaw: -.35 };
        idle = ctx.A.idle(66, { base, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' });
      } else {
        base = Pg.heroStand;
        idle = ctx.A.idle(g.n === 'QF1' ? 56 : 71, { base, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' });
      }
      const up = out => ({ ...base, ...ctx.A.reach(fig, base, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
      const beats = [];
      if (g.n === 'QF1') beats.push({ at: 51.4 + 24 / 30, wind: Pg.cheerWind, hit: Pg.cheer, hold: 12, anticipation: 5, show: false, then: { ...Pg.cheer, armR: [-.15, .05], lean: .04 } });
      if (g.n === 'QF4') beats.push({ at: 51.4 + 40 / 30, wind: Pg.cheerWind, hit: up(.18), hold: 14, anticipation: 5, show: false, then: { ...Pg.cheer, armR: [-.15, .05], lean: .04 } });
      const act = beats.length ? ctx.A.act(fig, { base: idle, beats }) : idle;
      return { ...g, route, act, run: who[i] };
    });
    return { arm, guards };
  },

  cam(ctx, f) {
    const k = Math.min(1, Math.max(0, f / 77));
    return {
      pos: ctx.v(14.79 + (14.33 - 14.79) * k, ctx.GY + 2.2, 16.60 + (16.21 - 16.60) * k),
      look: ctx.v(10.50, ctx.GY + 2.5, 13.00), fov: 46, roll: 0.157,
    };
  },

  pose(ctx, f, s, st) {
    ctx.rideHaldor(s, st.arm(f));
    const toss = (a) => (f >= a && f <= a + 8 ? -0.12 * Math.sin(PI * (f - a) / 8) : 0);
    ctx.horse.HALDOR.neck.rotation.x += toss(24) + toss(56) - 0.18;
    for (const g of st.guards) {
      const w = g.route(s);
      if ((w.stride ?? 0) > .02) ctx.act(g.n, w, s, ctx.A.runStyle(w, { carry: 'shield', weight: 1, who: g.run }));
      else ctx.stand(g.n, { x: g.m[0], z: g.m[1], yaw: ctx.yawOf(g.face) }, g.act(s), s);
    }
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





