// R02 · plan `order` · 60 frames · Haldor's order; his four guards answer (BENCH_ANNOTATED.md R02).
// Model: CROWD_SHOTS S3 (the sword up) and BODY_ACTING S3 (the levelled order, the answers on their own frames).
const MARKS = {
  QF1: [-28.77, 2.16], QF2: [-28.45, 0.92], QF3: [-25.35, -1.90], QF4: [-24.55, -3.10],
};
const G = {
  QF1: { base: 'heroStand', hips: [0, 0, -0.02], kinds: ['glance', 'shiftFoot'], seed: 38 },
  QF2: { base: 'shieldBrace', kinds: ['hitch', 'shiftFoot'], seed: 45 },
  QF3: { base: 'shoulderArms', kinds: ['reseat', 'glance'], seed: 52 },
  QF4: { base: 'crouchReady', kinds: ['lookDown', 'adjust'], seed: 59 },
};

export default {
  id: 'R02',
  figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'],
  focus: { behind: 9 },
  look: { expose: true, bounce: { color: '#f2dcc4', intensity: 1.25, az: 15, el: 8 }, key: { ramp: 0.30 } },
  setup(ctx) {
    const fig = ctx.cast.HALDOR, P = ctx.A.posesFor(fig);
    const base = { lean: 0 };
    const LOW = { ...base, ...ctx.A.reach(fig, base, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }) };
    const WIND = ctx.A.cockArm(fig, { lean: .03, twist: -.12 }, [.25, .85, .35], { from: [.5, -.72, -.5], extend: .72 });
    const UP = { lean: -.05, twist: -.15, tilt: -.04, ...ctx.A.reach(fig, { lean: -.05, twist: -.15, tilt: -.04 }, { side: 'R', toward: [.38, 1, -.18], extend: 1, blade: [.08, 1, -.04] }) };
    const ROUND = ctx.A.reach(fig, { lean: 0, twist: .1 }, { side: 'R', toward: [.8, .3, .35], extend: .96, blade: 'arm' });
    const LEVEL = { lean: .05, twist: -.14, headPitch: -.10, ...ctx.A.reach(fig, { lean: .05, twist: -.14 }, { side: 'R', toward: [.16, -.18, .97], extend: 1, blade: 'arm', flat: [0, 1, 0] }) };
    const A = ctx.A, planAt = ctx.shot.planAt;
    const guard = (name, k) => {
      const g = G[name], gf = ctx.cast[name], gp = A.posesFor(gf);
      const BASE = { ...gp[g.base] };
      if (g.hips) BASE.hips = g.hips;
      const UPout = out => ({ ...gp.commandRaise, ...A.reach(gf, gp.commandRaise, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
      const UPhero = out => ({ ...gp.heroStand, ...A.reach(gf, gp.heroStand, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
      const ids = { ...g, base: A.idle(31 + 7 * k, { base: BASE, kinds: g.kinds, energy: .7, carry: 'R' }) };
      let beat = null;
      if (name === 'QF1') beat = { at: planAt + 30 / 30, wind: gp.ready, hit: { ...UPout(.16), armL: gp.shieldHigh.armL, elbowL: gp.shieldHigh.elbowL, wristL: gp.shieldHigh.wristL },
        anticipation: 5, top: 1, strike: 3, hold: 30, settle: 12, show: false };
      if (name === 'QF2') beat = { at: planAt + 35 / 30, wind: gp.shieldBrace, hit: { ...gp.heroStand, ...A.reach(gf, gp.heroStand, { side: 'R', toward: [.45, .65, .65], extend: .96, blade: 'arm' }) }, anticipation: 7, top: 1, strike: 3, hold: 6, settle: 12, show: false,
        to: A.idle(72, { base: A.carryArm(gf, gp.ready, 'guard'), kinds: ['hitch', 'shiftFoot'], energy: .6, carry: 'R' }) };
      if (name === 'QF3') beat = { at: planAt + 26 / 30, wind: gp.shoulderArms, hit: UPout(.28), anticipation: 5, top: 1, strike: 3, hold: 8, settle: 12, show: false,
        to: A.idle(73, { base: { ...gp.challenge, headYaw: (gp.challenge.headYaw ?? 0) - .1 }, kinds: ['glance'], energy: .6, carry: 'R' }) };
      if (name === 'QF4') beat = { at: planAt + 41 / 30, wind: gp.crouchReady, hit: { ...gp.heroStand, ...A.reach(gf, gp.heroStand, { side: 'R', toward: [.32, .35, .88], extend: .95, blade: 'arm' }) }, anticipation: 7, top: 1, strike: 3, hold: 7, settle: 6, show: false,
        to: A.idle(74, { base: gp.heroStand, kinds: ['glance', 'adjust'], energy: .6, carry: 'R' }) };
      ids.act = A.act(gf, { base: ids.base, beats: [beat] });
      return ids;
    };
    const GUARDS = { QF1: guard('QF1', 1), QF2: guard('QF2', 2), QF3: guard('QF3', 3), QF4: guard('QF4', 4) };
    function arm(f) {
      const cl = x => Math.min(1, Math.max(0, x));
      const sm = (a, b, x) => { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); };
      const out = (u) => 1 - (1 - cl(u)) ** 2;
      let p;
      if (f < 7) p = LOW;
      else if (f < 15) p = A.blendPose(LOW, WIND, sm(7, 15, f), fig, true);
      else if (f < 18) p = A.blendPose(WIND, UP, out((f - 15) / 3), fig, true);
      else if (f < 31) { const u = Math.max(0, f - 19) / 30; p = A.addPose(UP, { armR: [.02 * Math.sin(14 * u), .02 * Math.cos(14 * u)] }); }
      else if (f < 39) p = A.blendPose(UP, ROUND, sm(31, 39, f), fig, true);
      else if (f < 44) p = ROUND;
      else if (f < 47) p = A.blendPose(ROUND, LEVEL, out((f - 44) / 3), fig, true);
      else p = LEVEL;
      return p;
    }
    return { arm, GUARDS, P };
  },  cam(ctx, f) {
    const u = f / (ctx.shot.frames - 1), L = ctx.lerp;
    return { pos: ctx.v(L(-20.13, -20.15, u), ctx.GY + .55, L(5.16, 4.86, u)), look: ctx.v(L(-27.50, -27.36, u), ctx.GY + 2.5, L(0.00, -0.19, u)), fov: 40, roll: 0 };
  },
  pose(ctx, f, s, st) {
    ctx.rideHaldor(s, st.arm(f));
    if (f >= 22 && f <= 30) ctx.horse.HALDOR.neck.rotation.x += -0.15 * Math.sin(Math.PI * (f - 22) / 8);
    const yaw = ctx.yawOf(90);
    for (const name of ['QF1', 'QF2', 'QF3', 'QF4']) {
      const g = st.GUARDS[name], [x, z] = MARKS[name];
      ctx.stand(name, { x, z, yaw }, g.act(s), s);
    }
  },
  faces: [
    { f: 0, who: 'HALDOR', emotion: 'resolve', snap: true, blink: false },
    { f: 12, who: 'HALDOR', emotion: 'fury', blink: false },
    { f: 18, who: 'HALDOR', emotion: 'shout', blink: false },
    { f: 35, who: 'HALDOR', emotion: 'fury', blink: false },
    { f: 44, who: 'HALDOR', emotion: 'shout', look: [12, 3 + 1.6, 0], blink: false },
    { f: 0, who: 'QF1', emotion: 'notice', look: 'HALDOR', snap: true, blink: false },
    { f: 26, who: 'QF1', emotion: 'fury', blink: false },
    { f: 31, who: 'QF1', emotion: 'shout', blink: false },
    { f: 45, who: 'QF1', emotion: 'resolve', look: [12, 3 + 1.6, 0], blink: false },
    { f: 0, who: 'QF2', emotion: 'resolve', look: [12, 3 + 1.6, 0], snap: true, blink: false },
    { f: 24, who: 'QF2', emotion: 'resolve', look: 'HALDOR', blink: false },
    { f: 35, who: 'QF2', emotion: 'shout', blink: false },
    { f: 50, who: 'QF2', emotion: 'fury', look: [12, 3 + 1.6, 0], blink: false },
    { f: 0, who: 'QF3', emotion: 'notice', look: 'HALDOR', snap: true, blink: false },
    { f: 22, who: 'QF3', emotion: 'notice', look: [12, 3 + 1.6, 0], blink: false },
    { f: 24, who: 'QF3', emotion: 'shout', blink: false },
    { f: 39, who: 'QF3', emotion: 'fury', blink: false },
    { f: 0, who: 'QF4', emotion: 'doubt', snap: true, blink: false },
    { f: 27, who: 'QF4', emotion: 'notice', look: 'HALDOR', blink: false },
    { f: 41, who: 'QF4', emotion: 'resolve', look: [12, 3 + 1.6, 0], blink: false },
    { f: 48, who: 'QF4', emotion: 'shout', blink: false },
  ],
};
