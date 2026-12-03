// R02 · plan `order` · 60 frames · Haldor's order; his four guards answer (BENCH_ANNOTATED.md R02).
// The band lens settled by probe (9.0 -> 8.8 m, look 2.5 m up), Haldor's arm keyed LOW-WIND-UP-ROUND-LEVEL, the four
// guards answering on four different frames (f26, f30, f35, f41) out of their own idles.
export default {
  id: 'R02', figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'], focus: { behind: 9 },

  setup(ctx) {
    const A = ctx.A, fig = ctx.cast.HALDOR, P = A.posesFor(fig);
    // Haldor's arm poses (the block's formulas)
    const LOW = A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] });
    const WIND = A.cockArm(fig, { lean: .03, twist: -.12 }, [.25, .85, .35], { from: [.5, -.72, -.5], extend: .72 });
    const UP = A.reach(fig, { lean: -.05, twist: .06 }, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' });
    const ROUND = A.reach(fig, { lean: 0, twist: .1 }, { side: 'R', toward: [.8, .3, .35], extend: .96, blade: 'arm' });
    const LEVEL = A.pointArm(fig, { lean: .08, twist: .28 }, [-.30, .04, .95], { flat: [.6, 0, .8] });
    const blend = (a, b, k) => A.blendPose(a, b, k, fig, true);
    const arm = f => {
      if (f < 7) return LOW;
      if (f < 15) return blend(LOW, WIND, ctx.smooth(7, 15, f));
      if (f < 18) { const k = (f - 15) / 3; return blend(WIND, UP, 1 - (1 - k) * (1 - k)); }
      if (f < 31) { const u = (f - 19) / 30; return A.addPose(UP, { armR: [.02 * Math.sin(14 * u), .02 * Math.cos(14 * u), 0] }); }
      if (f < 39) return blend(UP, ROUND, ctx.smooth(31, 39, f));
      if (f < 44) return ROUND;
      if (f < 47) { const k = (f - 44) / 3; return blend(ROUND, LEVEL, 1 - (1 - k) * (1 - k)); }
      return LEVEL;
    };

    const G = (name, k, base, kinds) => {
      const g = ctx.cast[name], Q = A.posesFor(g);
      const baseP = typeof base === 'function' ? base(Q) : base;
      return { g, Q, idle: A.idle(31 + 7 * k, { base: baseP, kinds, energy: .7, carry: 'R' }) };
    };
    const guard = {};
    // QF1: heroStand, board and sword up together on f30 (the only guard holding a vertical raised sword)
    {
      const { g, Q, idle } = G('QF1', 1, P2 => ctx.A.addPose(P2.heroStand, { hips: [0, 0, -.02] }), ['glance', 'shiftFoot']);
      const up = out => ({ ...Q.commandRaise, ...A.reach(g, Q.commandRaise, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
      const hit = { ...up(.18), armL: Q.shieldHigh.armL, elbowL: Q.shieldHigh.elbowL, wristL: Q.shieldHigh.wristL };
      guard.QF1 = A.act(g, { base: idle, beats: [{ at: ctx.shot.planAt + 30 / 30, wind: Q.ready, hit, anticipation: 5, top: 1, strike: 3, hold: 30, settle: 12, show: false }] });
    }
    // QF2: a low crouch on every frame; a salute up and forward on f35 (away from QF1), then a low braced guard
    {
      const low = P2 => ({ ...A.blendPose(P2.crouchReady, P2.shieldBrace, .35, ctx.cast.QF2), hips: [0, 0, .38] });
      const { g, Q, idle } = G('QF2', 2, low, ['hitch', 'shiftFoot']);
      const lowBase = low(Q);
      const hit = { ...lowBase, lean: -.04, twist: .20, ...A.reach(g, lowBase, { side: 'R', toward: [-.16, .62, .80], extend: .98, blade: 'arm' }) };
      const then = { ...lowBase, ...A.reach(g, lowBase, { side: 'R', toward: [.22, -.45, .86], extend: .85, blade: [.15, -.15, .97] }) };
      guard.QF2 = A.act(g, { base: idle, beats: [{ at: ctx.shot.planAt + 35 / 30, wind: lowBase, hit, anticipation: 7, top: 1, strike: 3, hold: 10, settle: 8, then, show: false }] });
    }
    // QF3: the first to answer, f26: a high diagonal raise into open sky above and away from QF4, then the hero stand
    {
      const { g, Q, idle } = G('QF3', 3, P2 => P2.ready, ['reseat', 'glance']);
      const hit3 = { ...Q.ready, lean: -.04, twist: -.12, ...A.reach(g, Q.ready, { side: 'R', toward: [.32, .72, .62], extend: .98, blade: 'arm' }) };
      guard.QF3 = A.act(g, { base: idle, beats: [{ at: ctx.shot.planAt + 26 / 30, wind: Q.ready, hit: hit3, anticipation: 5, top: 1, strike: 3, hold: 10, settle: 8, then: Q.heroStand, show: false }] });
    }
    // QF4: the youngest, low through both hit and hold, levelling his sword forward-outboard on f41
    {
      const low4 = P2 => ({ ...P2.crouchReady, hips: [0, 0, .42] });
      const { g, Q, idle } = G('QF4', 4, low4, ['lookDown', 'adjust']);
      const b4 = low4(Q);
      const hit4 = { ...b4, lean: .08, twist: .15, ...A.reach(g, b4, { side: 'R', toward: [.18, .12, .97], extend: 1, blade: 'arm' }) };
      const then4 = { ...b4, ...A.reach(g, b4, { side: 'R', toward: [.18, -.10, .97], extend: .92, blade: 'arm' }) };
      guard.QF4 = A.act(g, { base: idle, beats: [{ at: ctx.shot.planAt + 41 / 30, wind: b4, hit: hit4, anticipation: 7, top: 1, strike: 3, hold: 18, settle: 6, then: then4, show: false }] });
    }
    return { arm, guard };
  },

  cam(ctx, f, t) {
    const k = f / 59;
    return { pos: ctx.v(ctx.lerp(-20.13, -20.15, k), ctx.GY + .55, ctx.lerp(5.16, 4.86, k)),
      look: ctx.v(ctx.lerp(-27.50, -27.36, k), ctx.GY + 2.5, ctx.lerp(0.00, -0.19, k)), fov: 40, roll: 0 };
  },

  pose(ctx, f, s, st) {
    // (v2) the horse stands from f44: its two steps carried its head over QF3
    ctx.rideHaldor(Math.min(s, ctx.shot.planAt + 44 / 30), st.arm(f));
    if (f >= 22 && f <= 30) ctx.horse.HALDOR.neck.rotation.x += -0.15 * Math.sin(Math.PI * (f - 22) / 8);
    const yaw = ctx.yawOf(90);
    ctx.stand('QF1', { x: -29.30, z: 3.10, yaw }, st.guard.QF1(s), s);
    ctx.stand('QF2', { x: -28.25, z: 1.85, yaw }, st.guard.QF2(s), s);
    ctx.stand('QF3', { x: -26.15, z: -2.05, yaw }, st.guard.QF3(s), s);
    ctx.stand('QF4', { x: -25.20, z: -3.25, yaw }, st.guard.QF4(s), s);
  },

  faces: [
    { f: 0, who: 'HALDOR', emotion: 'resolve', snap: true, look: 'QF3' },
    { f: 12, who: 'HALDOR', emotion: 'fury', blink: false, look: [12, 3 + 1.6, 0] },
    { f: 18, who: 'HALDOR', emotion: 'shout', blink: false, look: [12, 3 + 1.6, 0] },
    { f: 35, who: 'HALDOR', emotion: 'fury', blink: false, look: [12, 3 + 1.6, 0] },
    { f: 44, who: 'HALDOR', emotion: 'shout', blink: false, look: [12, 3 + 1.6, 0] },
    { f: 0, who: 'QF1', emotion: 'notice', snap: true, look: 'HALDOR' },
    { f: 26, who: 'QF1', emotion: 'fury', blink: false, look: [12, 3 + 1.6, 0] },
    { f: 31, who: 'QF1', emotion: 'shout', blink: false, look: [12, 3 + 1.6, 0] },
    { f: 45, who: 'QF1', emotion: 'fury', blink: false, look: [12, 3 + 1.6, 0] },
    { f: 0, who: 'QF2', emotion: 'resolve', snap: true, look: [12, 3 + 1.6, 0] },
    { f: 24, who: 'QF2', emotion: 'resolve', blink: false, look: 'HALDOR' },
    { f: 35, who: 'QF2', emotion: 'shout', blink: false, look: [12, 3 + 1.6, 0] },
    { f: 50, who: 'QF2', emotion: 'fury', blink: false, look: [12, 3 + 1.6, 0] },
    { f: 0, who: 'QF3', emotion: 'notice', snap: true, look: 'HALDOR' },
    { f: 22, who: 'QF3', emotion: 'notice', blink: false, look: [12, 3 + 1.6, 0] },
    { f: 24, who: 'QF3', emotion: 'shout', blink: false, look: [12, 3 + 1.6, 0] },
    { f: 39, who: 'QF3', emotion: 'fury', blink: false, look: [12, 3 + 1.6, 0] },
    { f: 0, who: 'QF4', emotion: 'notice', snap: true, look: 'QF3' },
    { f: 27, who: 'QF4', emotion: 'notice', blink: false, look: 'HALDOR' },
    { f: 41, who: 'QF4', emotion: 'resolve', blink: false, look: [12, 3 + 1.6, 0] },
    { f: 48, who: 'QF4', emotion: 'shout', blink: false, look: [12, 3 + 1.6, 0] },
  ],
};
