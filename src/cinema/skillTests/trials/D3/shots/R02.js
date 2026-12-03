// R02 · S03 `order` · 60 frames · Haldor's order; his four guards answer (BENCH_ANNOTATED.md R02).
export default {
  id: 'R02',
  figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'],
  focus: { behind: 9 },
  setup(ctx) {
    const A = ctx.A, fig = ctx.cast.HALDOR, P = A.posesFor(fig);
    const LOW = { ...P.heroStand, ...A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }) };
    const WIND = A.cockArm(fig, { lean: .03, twist: -.12 }, [.25, .85, .35], { from: [.5, -.72, -.5], extend: .72 });
    const UP = { ...P.commandRaise, ...A.reach(fig, { lean: -.05, twist: .06 }, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) };
    const ROUND = { ...P.commandRaise, ...A.reach(fig, { lean: 0, twist: .1 }, { side: 'R', toward: [.8, .05, .45], extend: .96, blade: 'arm' }) };
    const LEVEL = A.pointArm(fig, { lean: .12, twist: .08 }, [-.7, -.2, .7]);
    const blend = (a, b, k) => A.blendPose(a, b, k, fig, true);
    const eo = (a, b, x) => { const u = ctx.clamp((x - a) / (b - a)); return 1 - (1 - u) * (1 - u); };
    const arm = f => {
      if (f < 7) return LOW;
      if (f < 15) return blend(LOW, WIND, ctx.smooth(7, 15, f));
      if (f < 18) return blend(WIND, UP, eo(15, 18, f));
      if (f < 31) { const u = ctx.shot.planAt + f / 30 - (ctx.shot.planAt + 19 / 30); return A.addPose(UP, { armR: [.02 * Math.sin(14 * u), .02 * Math.cos(14 * u)] }); }
      if (f < 39) return blend(UP, ROUND, ctx.smooth(31, 39, f));
      if (f < 44) return ROUND;
      if (f < 47) return blend(ROUND, LEVEL, eo(44, 47, f));
      return LEVEL;
    };
    // the four guards' answers: one UP on a base of their own (P of each figure)
    const guards = {};
    for (const [k, name] of ['QF1', 'QF2', 'QF3', 'QF4'].entries()) {
      const gf = ctx.cast[name], gp = A.posesFor(gf);
      const UPg = (base, out) => ({ ...base, ...A.reach(gf, base, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
      const base = { QF1: A.addPose(gp.heroStand, { hips: [0, 0, -.02] }), QF2: gp.shieldBrace, QF3: gp.shoulderArms, QF4: gp.crouchReady }[name];
      const kinds = { QF1: ['glance', 'shiftFoot'], QF2: ['hitch', 'shiftFoot'], QF3: ['reseat', 'glance'], QF4: ['lookDown', 'adjust'] }[name];
      const wind = { QF1: gp.ready, QF2: gp.shieldBrace, QF3: gp.shoulderArms, QF4: gp.crouchReady }[name];
      const at = ctx.shot.planAt + { QF1: 30, QF2: 35, QF3: 26, QF4: 41 }[name] / 30;
      let hit = { QF1: UPg(gp.commandRaise, .16), QF2: { ...gp.heroStand, ...A.reach(gf, gp.heroStand, { side: 'R', toward: [.6, .78, .15], extend: 1, blade: 'arm' }) }, QF3: UPg(gp.shoulderArms, .28), QF4: { ...gp.crouchReady, ...A.reach(gf, gp.crouchReady, { side: 'R', toward: [.45, .85, .25], extend: 1, blade: 'arm' }) } }[name];
      if (name === 'QF1') hit = { ...hit, armL: gp.shieldHigh.armL, elbowL: gp.shieldHigh.elbowL, wristL: gp.shieldHigh.wristL };
      const beat = { at, wind, hit, anticipation: 5, top: 1, strike: 3, hold: 10, settle: 12, show: false };
      if (name === 'QF1') beat.hold = 30;
      if (name === 'QF2') { beat.anticipation = 7; beat.hold = 9; beat.to = A.carryArm(gf, gp.ready, 'guard'); }
      if (name === 'QF3') { beat.hold = 12; beat.to = A.addPose(gp.challenge, { headYaw: -.1 }); }
      if (name === 'QF4') { beat.anticipation = 7; beat.hold = 8; beat.settle = 6; beat.to = gp.heroStand; }
      guards[name] = A.act(gf, { base: A.idle(31 + 7 * (k + 1), { base, kinds, energy: .7, carry: 'R' }), beats: [beat] });
    }
    return { arm, guards };
  },
  cam(ctx, f, t) {
    const k = f / 59;
    const pos = ctx.v(-20.13 + (-20.15 + 20.13) * k, ctx.GY + .55, 5.16 + (4.86 - 5.16) * k);
    const look = ctx.v(-27.50 + (-27.36 + 27.50) * k, ctx.GY + 2.5, 0.00 + (-0.19) * k);
    return { pos, look, fov: 40, roll: 0 };
  },
  pose(ctx, f, s, st) {
    ctx.rideHaldor(s, st.arm(f));
    if (f >= 22 && f <= 30) ctx.horse.HALDOR.neck.rotation.x += -.15 * Math.sin(Math.PI * (f - 22) / 8);
    const yaw = ctx.yawOf(90);
    ctx.stand('QF1', { x: -28.77, z: 2.16, yaw }, st.guards.QF1(s), s);
    ctx.stand('QF2', { x: -28.45, z: 0.92, yaw }, st.guards.QF2(s), s);
    ctx.stand('QF3', { x: -25.26, z: -2.51, yaw }, st.guards.QF3(s), s);
    ctx.stand('QF4', { x: -29.83, z: 2.96, yaw }, st.guards.QF4(s), s);
  },
  faces: [
    { f: 0, who: 'HALDOR', emotion: 'resolve', snap: true, look: [12, 3 + 1.6, 0] },
    { f: 12, who: 'HALDOR', emotion: 'fury' },
    { f: 18, who: 'HALDOR', emotion: 'shout', blink: false },
    { f: 35, who: 'HALDOR', emotion: 'fury' },
    { f: 44, who: 'HALDOR', emotion: 'shout', look: [12, 3 + 1.6, 0] },
    { f: 0, who: 'QF1', emotion: 'notice', snap: true, look: 'HALDOR' }, { f: 26, who: 'QF1', emotion: 'fury' },
    { f: 31, who: 'QF1', emotion: 'shout' }, { f: 45, who: 'QF1', emotion: 'resolve', look: [12, 3 + 1.6, 0] },
    { f: 0, who: 'QF2', emotion: 'resolve', snap: true, look: [12, 3 + 1.6, 0] }, { f: 24, who: 'QF2', emotion: 'resolve', look: 'HALDOR' },
    { f: 35, who: 'QF2', emotion: 'shout' }, { f: 50, who: 'QF2', emotion: 'fury', look: [12, 3 + 1.6, 0] },
    { f: 0, who: 'QF3', emotion: 'notice', snap: true, look: 'HALDOR' }, { f: 22, who: 'QF3', emotion: 'notice', look: [12, 3 + 1.6, 0] },
    { f: 24, who: 'QF3', emotion: 'shout' }, { f: 39, who: 'QF3', emotion: 'fury' },
    { f: 0, who: 'QF4', emotion: 'doubt', snap: true }, { f: 27, who: 'QF4', emotion: 'notice', look: 'HALDOR' },
    { f: 41, who: 'QF4', emotion: 'resolve', look: [12, 3 + 1.6, 0] }, { f: 48, who: 'QF4', emotion: 'shout' },
  ],
};
