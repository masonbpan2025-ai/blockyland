// R12 · plan `haldorEnd` · 78 frames · Haldor looks over the field; it is won (BENCH_ANNOTATED.md R12; CAMERA_SHOTS S14,
// CROWD_SHOTS S3). Written from HARNESS_API.md and the crew-1 order.

// K = [[f, [x, y, z]], ...] with y already ctx.GY + h; straight between keys.
const lerpKeys = (K, f) => { if (f <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (f <= K[i][0]) { const k = (f - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[i - 1][1].map((a, j) => a + (K[i][1][j] - a) * k); } return K[K.length - 1][1]; };

// the guards: where each one stops (mark, the frame it stops on, facing bearing)
const GUARDS = [
  { k: 1, mx: 8.88, mz: 14.77, stop: 6, facing: 96, lane: [.6], offX: 0 },
  { k: 2, mx: 9.81, mz: 13.98, stop: 10, facing: 84, lane: [-.4], offX: 0 },
  { k: 3, mx: 8.76, mz: 14.13, stop: 15, facing: 110, lane: [.5], offX: 0 },
  { k: 4, mx: 12.11, mz: 11.24, stop: 20, facing: 125, lane: [-.7], offX: 0 },
];

export default {
  id: 'R12',
  figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'],
  focus: { behind: 8 },
  hide(ctx) {
    const ids = new Set();
    for (const d of ctx.battle.downs) { if (d.t > 54.0) continue; const w = ctx.battle.where(d.id, 51.4); if (Math.hypot(w.x - 14.6, w.z - 16.4) < 8) ids.add(d.id); }
    return [...ids];
  },
  setup(ctx) {
    const A = ctx.A, GY = ctx.GY;
    const fig = ctx.cast.HALDOR;
    const LOWb = { lean: 0 };
    const LOW = { ...LOWb, ...A.reach(fig, LOWb, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }) };
    const HANGb = { lean: 0 };
    const HANG = { ...HANGb, ...A.reach(fig, HANGb, { side: 'R', toward: [.3, -1, .08], extend: .98, blade: [.2, -.97, -.12] }) };
    const st = { LOW, HANG, A, run: A.groupRun(4, 61), route: [], act: [] };
    // Haldor's standing pose and the guards' own
    const UPH_ = (P, g, out) => ({ ...P.heroStand, ...A.reach(g, P.heroStand, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
    const stops = { 1: 51.4 + 6 / 30, 2: 51.4 + 10 / 30, 3: 51.4 + 15 / 30, 4: 51.4 + 20 / 30 };
    for (const G of GUARDS) {
      const g = ctx.cast['QF' + G.k], P = A.posesFor(g);
      // the run: from behind the mark to its stop, then on to the far side
      st.route[G.k] = ctx.route([
        [51.4 - 1.6, G.mx - 4.6 - .5 * G.k, G.mz + [.6, -.4, .5, -.7][G.k - 1]],
        [stops[G.k], G.mx, G.mz, { yaw: ctx.yawOf(G.facing) }],
        [55.4, G.mx, G.mz],
      ], { leg: 'QF' + G.k });
    }
    // the standing acts, once
    const P1 = A.posesFor(ctx.cast.QF1), P2 = A.posesFor(ctx.cast.QF2), P3 = A.posesFor(ctx.cast.QF3), P4 = A.posesFor(ctx.cast.QF4);
    st.act[1] = A.act(ctx.cast.QF1, { base: A.idle(56, { base: P1.heroStand, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' }),
      beats: [{ at: 51.4 + 24 / 30, wind: P1.cheerWind, hit: P1.cheer, anticipation: 5, top: 1, strike: 3, hold: 12, settle: 12, show: false,
        then: A.addPose(P1.cheer, { armR: [-.15, .05], lean: .04 }) }] });
    st.act[2] = A.idle(61, { base: { ...P2.leanOnWeapon, headPitch: .12 }, kinds: ['hitch', 'glance'], energy: 1, alive: 2.2, carry: 'R' });
    st.act[3] = A.idle(66, { base: { ...P3.restStand, headPitch: .26, headYaw: -.35 }, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' });
    st.act[4] = A.act(ctx.cast.QF4, { base: A.idle(71, { base: P4.heroStand, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' }),
      beats: [{ at: 51.4 + 40 / 30, wind: P4.cheerWind, hit: UPH_(P4, ctx.cast.QF4, .18), anticipation: 5, top: 1, strike: 3, hold: 14, settle: 12, show: false,
        then: UPH_(P4, ctx.cast.QF4, .18) }] });
    // Haldor's arm and the guards' marks: the arm is read per frame in pose()
    st.LOWf = LOW; st.HANGf = HANG; st.UPH_ = UPH_;
    st.P = { 2: P2, 3: P3 };
    st.facing = GUARDS;
    return st;
  },
  cam(ctx, f) {
    const GY = ctx.GY;
    const pos = lerpKeys([[0, [14.79, GY + 2.2, 16.60]], [77, [14.33, GY + 2.2, 16.21]]], f);
    return { pos: ctx.v(...pos), look: ctx.v(10.50, GY + 2.5, 13.00), fov: 40, roll: 0.157 };
  },
  pose(ctx, f, s, st) {
    const A = st.A;
    const blendArm = A.blendPose(st.LOWf, st.HANGf, ctx.smooth(30, 42, f), ctx.cast.HALDOR, true);
    const arm = f >= 48 && f <= 56 ? A.addPose(blendArm, { spine: .04 * Math.sin(Math.PI * (f - 48) / 8) }) : blendArm;
    ctx.rideHaldor(s, arm);
    const neck = ctx.horse.HALDOR.neck;
    if (f >= 24 && f <= 32) neck.rotation.x += -0.12 * Math.sin(Math.PI * (f - 24) / 8);
    if (f >= 56 && f <= 64) neck.rotation.x += -0.12 * Math.sin(Math.PI * (f - 56) / 8);
    for (const G of GUARDS) {
      const name = 'QF' + G.k, w = st.route[G.k](s);
      if (w.stride > 0.02) ctx.act(name, w, s, A.runStyle(w, { carry: 'shield', weight: 1, who: st.run[G.k - 1] }));
      else ctx.stand(name, { x: G.mx, z: G.mz, yaw: ctx.yawOf(G.facing) }, st.act[G.k](s), s);
    }
  },
  faces(ctx) {
    const GY = ctx.GY;
    return [
      { f: 0, who: 'HALDOR', emotion: 'fury', snap: true, look: [40, GY + 1.6, 70] },
      { f: 20, who: 'HALDOR', emotion: 'resolve' },
      { f: 30, who: 'HALDOR', emotion: 'resolve', look: [45, GY + 1.6, 19] },
      { f: 48, who: 'HALDOR', emotion: 'calm' },
      { f: 0, who: 'QF1', emotion: 'fury', snap: true },
      { f: 24, who: 'QF1', emotion: 'joy' },
      { f: 0, who: 'QF2', emotion: 'groggy', snap: true, look: [45, GY + 1.6, 19] },
      { f: 51, who: 'QF2', emotion: 'smile', look: 'HALDOR' },
      { f: 0, who: 'QF3', emotion: 'notice', snap: true, look: 'HALDOR' },
      { f: 36, who: 'QF3', emotion: 'smile', look: [45, GY + 1.6, 19] },
      { f: 0, who: 'QF4', emotion: 'resolve', snap: true },
      { f: 41, who: 'QF4', emotion: 'joy' },
    ];
  },
};
