// R12 · S46 `haldorEnd` · plan 51.40-54.00 s · 78 frames · Haldor looks over the field; it is won.
// Model: CAMERA_SHOTS S14 + CROWD_SHOTS S3's five. Lens, marks and beats: BENCH_ANNOTATED.md's R12 block.
const PI = Math.PI;
const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const L = (a, b, k) => a + (b - a) * k;
const GY = 3;

export default {
  id: 'R12',
  figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'],
  focus: { behind: 8 },
  setup(ctx) {
    const A = ctx.A, T = ctx.T;
    const fig = ctx.cast.HALDOR, P = A.posesFor(fig);
    const LOW = A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] });
    const HANG = A.reach(fig, { lean: 0 }, { side: 'R', toward: [.3, -1, .08], extend: .98, blade: [.2, -.92, .25] });
    // the four guards: their marks, the frames they stop on, and how they come up
    const marks = { QF1: [8.88, 14.77, 96, 6], QF2: [9.81, 13.98, 84, 10], QF3: [11.22, 11.91, 110, 15], QF4: [12.18, 11.15, 125, 20] };
    const K = { QF1: 1, QF2: 2, QF3: 3, QF4: 4 };
    const G = {};
    for (const name of ['QF1', 'QF2', 'QF3', 'QF4']) {
      const f1 = ctx.cast[name], P1 = A.posesFor(f1), [mx, mz, facing, stop] = marks[name], k = K[name];
      const path = ctx.route([[51.4 - 1.6, mx - 4.6 - 0.5 * k, mz + [.6, -.4, .5, -.7][k - 1]],
        [51.4 + stop / 30, mx, mz, { yaw: ctx.yawOf(facing) }], [55.4, mx, mz]], { leg: name });
      let base, beats = [];
      if (name === 'QF1') {
        base = A.idle(51 + 5 * k, { base: P1.heroStand, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' });
        beats = [{ at: 51.4 + 24 / 30, wind: P1.cheerWind, hit: P1.cheer, hold: 12, settle: 10, show: false,
          to: A.addPose(P1.cheer, { armR: [-.15, .05], lean: .04 }) }];
      } else if (name === 'QF2') {
        base = A.idle(51 + 5 * k, { base: P1.leanOnWeapon, kinds: ['lookDown', 'hitch'], energy: 1, alive: 2.2, carry: 'L' });
      } else if (name === 'QF3') {
        base = A.idle(51 + 5 * k, { base: A.addPose(P1.restStand, { headPitch: .26, headYaw: -.35 }), kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' });
      } else {
        base = A.idle(51 + 5 * k, { base: P1.heroStand, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' });
        const upv = { ...P1.heroStand, ...A.reach(f1, P1.heroStand, { side: 'R', toward: [.18, 1, .14], extend: 1, blade: 'arm' }) };
        beats = [{ at: 51.4 + 40 / 30, wind: P1.cheerWind, hit: upv, hold: 14, settle: 10, show: false,
          to: A.addPose(upv, { armR: [-.15, .05], lean: .04 }) }];
      }
      G[name] = { path, base, act: A.act(f1, { base, beats }), mx, mz, facing, stop, who: A.groupRun(4, 61)[k - 1] };
    }
    // the copies dead within 8 m of the lens
    const hide = [];
    for (const d of ctx.battle.downs) { const w = ctx.battle.where(d.id, 51.4); if (w && Math.hypot(w.x - 14.6, w.z - 16.4) < 8) hide.push(d.id); }
    return { LOW, HANG, G, hide };
  },
  hide(ctx, st) { return st.hide; },
  cam(ctx, f) {
    const k = f / 77;
    return { pos: ctx.v(L(14.79, 14.33, k), ctx.GY + 2.2, L(16.60, 16.21, k)), look: ctx.v(10.50, ctx.GY + 2.5, 13.00), fov: 40, roll: 0.157 };
  },
  pose(ctx, f, s, st) {
    const A = ctx.A, fig = ctx.cast.HALDOR;
    const arm = A.blendPose(st.LOW, st.HANG, smooth(30, 42, f), fig, true);
    ctx.rideHaldor(s, arm);
    for (const [a, b] of [[24, 32], [56, 64]]) if (f >= a && f <= b) ctx.horse.HALDOR.neck.rotation.x -= 0.12 * Math.sin(PI * (f - a) / 8);
    // a breath out
    if (f > 48) { const k = smooth(48, 52, f) * (1 - smooth(54, 58, f)); ctx.horse.HALDOR.neck.rotation.x += 0.01 * k; }
    for (const name of ['QF1', 'QF2', 'QF3', 'QF4']) {
      const g = st.G[name], w = g.path(s);
      if (w.stride > 0.02) ctx.act(name, w, s, A.runStyle(w, { carry: 'shield', weight: 1, who: g.who }));
      else ctx.stand(name, { x: g.mx, z: g.mz, yaw: ctx.yawOf(g.facing) }, g.act(s), s);
    }
  },
  faces: [
    { f: 0, who: 'HALDOR', emotion: 'fury', snap: true, look: [40, GY + 1.6, 70] },
    { f: 20, who: 'HALDOR', emotion: 'resolve' },
    { f: 30, who: 'HALDOR', emotion: 'resolve', look: [45, GY + 1.6, 19] },
    { f: 48, who: 'HALDOR', emotion: 'calm' },
    { f: 0, who: 'QF1', emotion: 'fury', snap: true },
    { f: 24, who: 'QF1', emotion: 'joy' },
    { f: 0, who: 'QF2', emotion: 'groggy', snap: true },
    { f: 51, who: 'QF2', emotion: 'smile' },
    { f: 0, who: 'QF3', emotion: 'notice', snap: true, look: 'HALDOR' },
    { f: 36, who: 'QF3', emotion: 'smile', look: [45, GY + 1.6, 19] },
    { f: 0, who: 'QF4', emotion: 'resolve', snap: true },
    { f: 41, who: 'QF4', emotion: 'joy' },
  ],
};
