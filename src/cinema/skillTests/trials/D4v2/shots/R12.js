// R12 · plan `haldorEnd` · 78 frames · Haldor looks over the field; it is won (BENCH_ANNOTATED.md R12).
// The lens keys (5.6 -> 5.0 m, 2.2 m up, 9 degrees of roll), Haldor's halt at (10.5, 13) on f14, his sword down to hang
// at his side, the four guards jogging up and stopping on f6, f10, f15, f20 to do four different things.
const STOPS = [
  { name: 'QF1', mx: 9.40, mz: 14.45, face: 96, stop: 51.6, k: 1 },
  { name: 'QF2', mx: 12.50, mz: 10.90, face: 115, stop: 51.7333, k: 2 },
  { name: 'QF3', mx: 8.60, mz: 15.55, face: 110, stop: 51.9, k: 3 },
  { name: 'QF4', mx: 12.85, mz: 9.68, face: 125, stop: 52.0667, k: 4 },
];

export default {
  id: 'R12', figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'], focus: { behind: 8 },

  setup(ctx) {
    const A = ctx.A, fig = ctx.cast.HALDOR, P = A.posesFor(fig);
    const LOW = A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] });
    const HANG = A.reach(fig, { lean: 0 }, { side: 'R', toward: [.5, -.86, .1], extend: .98, blade: [.55, -.7, .35] });
    const runs = A.groupRun(4, 61);
    const g = STOPS.map(s => {
      const f = ctx.cast[s.name], Q = A.posesFor(f), yaw = ctx.yawOf(s.face);
      let base, kinds = ['glance', 'shiftFoot'], energy = .7, alive = 1.2, beats = [];
      if (s.name === 'QF1') {
        // the only guard with a vertical raised sword: a cheer, then breathing and shifting under it to the end
        base = Q.heroStand;
        const after = A.idle(71, { base: A.addPose(Q.cheer, { armR: [-.15, .05], lean: .04 }), kinds: ['glance', 'shiftFoot', 'heft'], energy: 1.0, alive: 1.8, carry: 'R' });
        beats = [{ at: ctx.shot.planAt + 24 / 30, wind: Q.cheerWind, hit: Q.cheer, anticipation: 5, top: 1, strike: 3, hold: 12, settle: 8, then: after, show: false }];
      } else if (s.name === 'QF2') {
        // low and winded, catching his breath then smiling up at Haldor
        base = A.carryArm(f, { ...A.blendPose(Q.restStand, Q.crouchReady, .55, f), headPitch: -.12 }, 'guard'); kinds = ['lookDown', 'hitch', 'shiftFoot']; energy = 1.1; alive = 2.2;
      } else if (s.name === 'QF3') {
        // upright, looking up at Haldor then out across the field
        base = A.carryArm(f, { ...Q.restStand, headPitch: .22, headYaw: -.25 }, 'guard'); kinds = ['glance', 'shiftFoot', 'chinUp']; energy = 1.0; alive = 1.8;
      } else {
        // a levelled salute out east toward the rout, then a live ready
        base = Q.heroStand;
        const salute = { ...Q.challenge, ...A.reach(f, Q.challenge, { side: 'R', toward: [-.10, .20, .97], extend: .95, blade: 'arm' }) };
        const after = A.idle(79, { base: Q.ready, kinds: ['glance', 'shiftFoot', 'reseat'], energy: 1.0, alive: 1.8, carry: 'R' });
        beats = [{ at: ctx.shot.planAt + 40 / 30, wind: Q.cheerWind, hit: salute, anticipation: 5, top: 1, strike: 3, hold: 14, settle: 8, then: after, show: false }];
      }
      const idle = A.idle(51 + 5 * s.k, { base, kinds, energy, alive, carry: 'R' });
      const act = A.act(f, { base: idle, beats });
      const route = ctx.route([[51.4 - 1.6, s.mx - 4.6 - 0.5 * s.k, s.mz + [.6, -.4, .5, -.7][s.k - 1]],
        [s.stop, s.mx, s.mz, { yaw }], [55.4, s.mx, s.mz]], { leg: s.name });
      return { ...s, yaw, act, route, who: runs[s.k - 1] };
    });
    // every copy dead within 8 m of (14.6, 16.4) at 51.4 s is left out
    const hide = ctx.battle.downs.filter(d => {
      const w = ctx.battle.where(d.id, 51.4);
      return Math.hypot(w.x - 14.6, w.z - 16.4) < 11 || Math.hypot(w.x - 10.5, w.z - 13.0) < 6;
    }).map(d => d.id);
    return { LOW, HANG, g, hide };
  },

  hide(ctx, st) { return st.hide; },

  cam(ctx, f) {
    const k = f / 77;
    return { pos: ctx.v(ctx.lerp(15.66, 15.20, k), ctx.GY + 2.2, ctx.lerp(17.34, 16.95, k)),
      look: ctx.v(10.50, ctx.GY + 2.45, 13.00), fov: 54, roll: 0.157 };
  },

  pose(ctx, f, s, st) {
    const A = ctx.A;
    // Haldor: his sword comes down from his thigh to hang at his side, a breath out on f48-f56
    let arm = A.blendPose(st.LOW, st.HANG, ctx.smooth(30, 42, f), ctx.cast.HALDOR, true);
    if (f >= 48 && f <= 56) arm = A.addPose(arm, { spine: .04 * Math.sin(Math.PI * (f - 48) / 8) });
    if (f > 42) arm = A.addPose(arm, { spine: .02 * Math.sin(f * .22) });
    ctx.rideHaldor(s, arm);
    ctx.horse.HALDOR.neck.rotation.x += 0.04 * Math.sin(f * 0.24);
    if (f >= 24 && f <= 32) ctx.horse.HALDOR.neck.rotation.x += -0.12 * Math.sin(Math.PI * (f - 24) / 8);
    if (f >= 56 && f <= 64) ctx.horse.HALDOR.neck.rotation.x += -0.12 * Math.sin(Math.PI * (f - 56) / 8);
    for (const q of st.g) {
      const w = q.route(s);
      if ((w.stride ?? 0) > .02) ctx.act(q.name, w, s, A.runStyle(w, { carry: 'shield', weight: 1, who: q.who }));
      else ctx.stand(q.name, { x: q.mx, z: q.mz, yaw: q.yaw }, q.act(s), s);
    }
  },

  faces: [
    { f: 0, who: 'HALDOR', emotion: 'fury', snap: true, look: [40, 3 + 1.6, 70] },
    { f: 20, who: 'HALDOR', emotion: 'resolve', blink: false, look: [40, 3 + 1.6, 70] },
    { f: 30, who: 'HALDOR', emotion: 'resolve', blink: false, look: [45, 3 + 1.6, 19] },
    { f: 48, who: 'HALDOR', emotion: 'calm', blink: false, look: [45, 3 + 1.6, 19] },
    { f: 0, who: 'QF1', emotion: 'fury', snap: true, look: [45, 3 + 1.6, 19] },
    { f: 24, who: 'QF1', emotion: 'joy', blink: false, look: 'HALDOR' },
    { f: 0, who: 'QF2', emotion: 'groggy', snap: true, look: null },
    { f: 51, who: 'QF2', emotion: 'smile', blink: false, look: 'HALDOR' },
    { f: 0, who: 'QF3', emotion: 'notice', snap: true, look: 'HALDOR' },
    { f: 36, who: 'QF3', emotion: 'smile', blink: false, look: [45, 3 + 1.6, 19] },
    { f: 0, who: 'QF4', emotion: 'resolve', snap: true, look: 'HALDOR' },
    { f: 41, who: 'QF4', emotion: 'joy', blink: false, look: 'HALDOR' },
  ],
};




