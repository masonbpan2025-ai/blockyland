// R02 · S03 `order` · 3.70-5.70 s · 60 frames · Haldor's order; his four guards answer.
// Model: CROWD_SHOTS S3 (a sword from low to straight up) and BODY_ACTING S3 (the levelled order, four answers).
export default {
  id: 'R02',
  figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'],
  focus: { behind: 9 },
  setup(ctx) {
    const B = ctx.A, fig = ctx.cast.HALDOR, P = B.posesFor(fig);
    const up = (f, out) => ({ ...P.commandRaise, ...B.reach(f, P.commandRaise, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
    const LOW = B.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] });
    const WIND = B.cockArm(fig, { lean: .03, twist: -.12 }, [.25, .85, .35], { from: [.5, -.72, -.5], extend: .72 });
    const UPP = B.reach(fig, { lean: -.05, twist: .06 }, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' });
    const ROUND = B.reach(fig, { lean: 0, twist: .1 }, { side: 'R', toward: [.8, .3, .35], extend: .96, blade: 'arm' });
    const LEVEL = B.pointArm(fig, { lean: .12, twist: .08 }, [.04, .03, 1]);
    const blend = (a, b, k) => B.blendPose({ ...P.heroStand, ...a }, { ...P.heroStand, ...b }, k, fig, true);
    const arm = f => {
      const u = Math.min(1, Math.max(0, (f - 15) / 3)), k = 1 - (1 - u) ** 2;
      const alive = f >= 19 ? B.addPose({ ...P.heroStand, ...UPP }, { armR: [.02 * Math.sin(14 * (f - 19) / 30), .02 * Math.cos(14 * (f - 19) / 30)] }) : { ...P.heroStand, ...UPP };
      if (f < 7) return { ...P.heroStand, ...LOW };
      if (f < 15) return blend(LOW, WIND, ctx.smooth(7, 15, f));
      if (f < 18) return blend(WIND, UPP, k);
      if (f < 31) return alive;
      if (f < 39) return blend(alive, ROUND, ctx.smooth(31, 39, f));
      if (f < 44) return { ...P.heroStand, ...ROUND };
      if (f < 47) return blend(ROUND, LEVEL, 1 - (1 - ctx.smooth(44, 47, f)) ** 2);
      return { ...P.heroStand, ...LEVEL };
    };
    return { arm };
  },
  cam(ctx, f) {
    const k = f / 59;
    return {
      pos: ctx.v(ctx.lerp(-20.13, -20.15, k), ctx.GY + .55, ctx.lerp(5.16, 4.86, k)),
      look: ctx.v(ctx.lerp(-27.50, -27.36, k), ctx.GY + 2.5, ctx.lerp(0.00, -0.19, k)),
      fov: 40, roll: 0,
    };
  },
  pose(ctx, f, s, st) {
    ctx.rideHaldor(s, st.arm(f));
    if (f >= 22 && f <= 30) ctx.horse.HALDOR.neck.rotation.x += -.15 * Math.sin(Math.PI * (f - 22) / 8);
    const B = ctx.A, yaw = ctx.yawOf(90);
    const up = (fig, P, out) => ({ ...P.commandRaise, ...B.reach(fig, P.commandRaise, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
    const guard = (name, x, z, base, kinds, k, beats) => {
      const fig = ctx.cast[name], P = B.posesFor(fig);
      const q = B.act(fig, { base: B.idle(31 + 7 * k, { base, kinds, energy: .7, carry: 'R' }), beats: beats.map(b => ({ anticipation: 5, top: 1, strike: 3, settle: 12, ...b })) });
      ctx.stand(name, { x, z, yaw }, q(s), s);
    };
    {
      const fig = ctx.cast.QF1, P = B.posesFor(fig);
      const hit = { ...up(fig, P, .16), armL: P.shieldHigh.armL, elbowL: P.shieldHigh.elbowL, wristL: P.shieldHigh.wristL };
      guard('QF1', -28.77, 2.16, { ...P.heroStand, hips: [0, 0, -.02] }, ['glance', 'shiftFoot'], 1,
        [{ at: 3.7 + 30 / 30, wind: P.ready, hit, hold: 30, show: false }]);
    }
    {
      const fig = ctx.cast.QF2, P = B.posesFor(fig);
      const hit = { ...P.heroStand, ...B.reach(fig, P.heroStand, { side: 'R', toward: [.16, 1, .14], extend: 1, blade: 'arm' }) };
      guard('QF2', -28.45, .92, P.shieldBrace, ['hitch', 'shiftFoot'], 2,
        [{ at: 3.7 + 35 / 30, wind: P.shieldBrace, hit, anticipation: 7, hold: 9, then: B.carryArm(fig, P.ready, 'guard'), show: false }]);
    }
    {
      const fig = ctx.cast.QF3, P = B.posesFor(fig);
      const hit = { ...up(fig, P, .28), headYaw: -.1 };
      guard('QF3', -26.52, -.96, P.shoulderArms, ['reseat', 'glance'], 3,
        [{ at: 3.7 + 26 / 30, wind: P.shoulderArms, hit, hold: 12, then: { ...P.challenge, headYaw: -.1 }, show: false }]);
    }
    {
      const fig = ctx.cast.QF4, P = B.posesFor(fig);
      const hit = { ...P.heroStand, ...B.reach(fig, P.heroStand, { side: 'R', toward: [.2, 1, .14], extend: 1, blade: 'arm' }) };
      guard('QF4', -26.13, -2.22, P.crouchReady, ['lookDown', 'adjust'], 4,
        [{ at: 3.7 + 41 / 30, wind: P.crouchReady, hit, anticipation: 7, hold: 8, settle: 6, then: P.heroStand, show: false }]);
    }
  },
  faces: [
    { f: 0, who: 'HALDOR', emotion: 'resolve', snap: true },
    { f: 12, who: 'HALDOR', emotion: 'fury' },
    { f: 18, who: 'HALDOR', emotion: 'shout', blink: false },
    { f: 31, who: 'HALDOR', emotion: 'shout', blink: false },
    { f: 35, who: 'HALDOR', emotion: 'fury' },
    { f: 44, who: 'HALDOR', emotion: 'shout', look: [12, 4.6, 0] },
    { f: 0, who: 'QF1', emotion: 'notice', snap: true, look: 'HALDOR' },
    { f: 26, who: 'QF1', emotion: 'fury' },
    { f: 31, who: 'QF1', emotion: 'shout' },
    { f: 45, who: 'QF1', emotion: 'resolve', look: [12, 4.6, 0] },
    { f: 0, who: 'QF2', emotion: 'resolve', snap: true, look: [12, 4.6, 0] },
    { f: 24, who: 'QF2', emotion: 'resolve', look: 'HALDOR' },
    { f: 35, who: 'QF2', emotion: 'shout' },
    { f: 50, who: 'QF2', emotion: 'fury', look: [12, 4.6, 0] },
    { f: 0, who: 'QF3', emotion: 'notice', snap: true, look: 'HALDOR' },
    { f: 22, who: 'QF3', emotion: 'notice', look: [12, 4.6, 0] },
    { f: 24, who: 'QF3', emotion: 'shout' },
    { f: 39, who: 'QF3', emotion: 'fury' },
    { f: 0, who: 'QF4', emotion: 'doubt', snap: true },
    { f: 27, who: 'QF4', emotion: 'notice', look: 'HALDOR' },
    { f: 41, who: 'QF4', emotion: 'resolve', look: [12, 4.6, 0] },
    { f: 48, who: 'QF4', emotion: 'shout' },
  ],
};
