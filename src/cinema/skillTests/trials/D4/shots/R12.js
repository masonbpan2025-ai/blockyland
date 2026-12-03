// R12 · plan `haldorEnd` · 78 frames · Haldor looks over the field; it is won (BENCH_ANNOTATED.md R12).
// Model: CAMERA_SHOTS S14 (a tilted close shot that pushes in, the face easing from a scowl) and CROWD_SHOTS S3's five.
const STOP = { QF1: 6, QF2: 10, QF3: 15, QF4: 20 };
const MARK = { QF1: [8.40, 15.40], QF2: [9.55, 14.35], QF3: [12.15, 11.45], QF4: [13.05, 10.35] };
const FACE = { QF1: 122, QF2: 115, QF3: 118, QF4: 132 };
const OFF = { QF1: .6, QF2: -.4, QF3: .5, QF4: -.7 };

export default {
  id: 'R12',
  figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'],
  focus: { behind: 8 },
  look: { expose: true, bounce: { color: '#f2dcc4', intensity: 1.3, az: 15, el: 8 }, key: { ramp: 0.28 } },
  hide(ctx) {
    const at = ctx.shot.planAt;
    return ctx.battle.downs.filter(d => { const w = ctx.battle.where(d.id, at); return Math.hypot(w.x - 14.6, w.z - 16.4) < 8; }).map(d => d.id);
  },
  setup(ctx) {
    const A = ctx.A, fig = ctx.cast.HALDOR, P = A.posesFor(fig);
    const LOW = { ...{ lean: 0 }, ...A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }) };
    // (a blade hanging straight down at the side, the point down beside his boot)
    const HANG = A.reach(fig, { lean: 0 }, { side: 'R', toward: [.20, -1, .32], extend: .99, blade: [.05, -1, .25], flat: [1, 0, 0] });
    const planAt = ctx.shot.planAt;
    const checks = {};
    const guard = (name, k) => {
      const gf = ctx.cast[name], gp = A.posesFor(gf), g = { name, k };
      let base, idleOpts;
      if (name === 'QF2') { base = { ...gp.leanOnWeapon, armL: [-.25, -.35], elbowL: .35 }; idleOpts = { kinds: ['lookDown', 'hitch'], energy: 1, alive: 2.2 }; }
      else if (name === 'QF3') { base = { ...gp.restStand, headPitch: .26, headYaw: -.35 }; idleOpts = { kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' }; }
      else { base = gp.heroStand; idleOpts = { kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' }; }
      const idle = A.idle(51 + 5 * k, { base, ...idleOpts });
      const UPout = out => ({ ...gp.heroStand, ...A.reach(gf, gp.heroStand, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
      const beats = [];
      if (name === 'QF1') beats.push({ at: planAt + 24 / 30, wind: gp.cheerWind, hit: gp.cheer, hold: 12, top: 1, strike: 3, anticipation: 9, settle: 12, show: false,
        to: A.idle(81, { base: A.addPose(gp.cheer, { armR: [-.15, .05], lean: .04 }), kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.4, carry: 'R' }) });
      if (name === 'QF4') {
        const SALUTE4 = { ...gp.heroStand, ...A.reach(gf, gp.heroStand, { side: 'R', toward: [.72, .78, -.15], extend: .95, blade: [.55, .82, -.1] }) };
        const end4 = A.idle(94, { base: A.carryArm(gf, gp.restStand, 'hip'), kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.4, carry: 'R' });
        beats.push({ at: planAt + 40 / 30, wind: gp.heroStand, hit: SALUTE4, hold: 12, top: 1, strike: 3, anticipation: 9, settle: 12, show: false, to: end4 });
      }
      g.act = A.act(gf, { base: idle, beats });
      const [mx, mz] = MARK[name];
      g.rt = ctx.route([[planAt - 1.6, mx - 4.6 - 0.5 * k, mz + OFF[name]], [planAt + STOP[name] / 30, mx, mz, { yaw: ctx.yawOf(FACE[name]) }], [planAt + 4, mx, mz]], { leg: name });
      return g;
    };
    const GUARDS = { QF1: guard('QF1', 1), QF2: guard('QF2', 2), QF3: guard('QF3', 3), QF4: guard('QF4', 4) };
    return {
      GUARDS,
      arm(f) {
        let p = f < 30 ? LOW : A.blendPose(LOW, { ...LOW, ...HANG }, ctx.smooth(30, 42, f), fig, true);
        if (f >= 42) p = { ...p, spine: (p.spine ?? 0) + 0.03 * Math.sin((f - 42) * 0.22), lean: (p.lean ?? 0) + 0.015 * Math.cos((f - 42) * 0.16) };
        return p;
      },
    };
  },
  cam(ctx, f) {
    const u = f / (ctx.shot.frames - 1), L = ctx.lerp;
    return { pos: ctx.v(L(16.05, 15.35, u), ctx.GY + 2.15, L(17.75, 17.15, u)), look: ctx.v(10.95, ctx.GY + 2.35, 12.85), fov: 42, roll: +0.157 };
  },
  pose(ctx, f, s, st) {
    ctx.rideHaldor(s, st.arm(f));
    if (f >= 14) {
      const u = (f - 14) / 30;
      ctx.horse.HALDOR.neck.rotation.x += -0.055 * Math.sin(u * 2.8) - 0.03 * Math.sin(u * 5.1)
        + (f >= 24 && f <= 34 ? -0.14 * Math.sin(Math.PI * (f - 24) / 10) : 0)
        + (f >= 54 && f <= 66 ? -0.14 * Math.sin(Math.PI * (f - 54) / 12) : 0);
      ctx.horse.HALDOR.neck.rotation.y += 0.04 * Math.sin(u * 1.9);
    }
    const A = ctx.A, runs = A.groupRun(4, 61);
    for (const name of ['QF1', 'QF2', 'QF3', 'QF4']) {
      const g = st.GUARDS[name], w = g.rt(s), [mx, mz] = MARK[name];
      if (w.stride > .02) ctx.act(name, w, s, A.runStyle(w, { carry: 'shield', weight: 1, who: runs[g.k - 1] }));
      else ctx.stand(name, { x: mx, z: mz, yaw: ctx.yawOf(FACE[name]) }, g.act(s), s);
    }
  },
  faces: [
    { f: 0, who: 'HALDOR', emotion: 'fury', look: [40, 3 + 1.6, 70], snap: true, blink: false },
    { f: 20, who: 'HALDOR', emotion: 'resolve', blink: false },
    { f: 30, who: 'HALDOR', emotion: 'resolve', look: [45, 3 + 1.6, 19], blink: false },
    { f: 48, who: 'HALDOR', emotion: 'calm', blink: false },
    { f: 0, who: 'QF1', emotion: 'fury', snap: true, blink: false },
    { f: 24, who: 'QF1', emotion: 'joy', blink: false },
    { f: 0, who: 'QF2', emotion: 'groggy', snap: true, blink: false },
    { f: 51, who: 'QF2', emotion: 'smile', blink: false },
    { f: 0, who: 'QF3', emotion: 'notice', look: 'HALDOR', snap: true, blink: false },
    { f: 36, who: 'QF3', emotion: 'smile', look: [45, 3 + 1.6, 19], blink: false },
    { f: 0, who: 'QF4', emotion: 'resolve', snap: true, blink: false },
    { f: 41, who: 'QF4', emotion: 'joy', blink: false },
  ],
};
