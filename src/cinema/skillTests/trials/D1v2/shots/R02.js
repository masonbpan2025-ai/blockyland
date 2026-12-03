// R02 · S03 `order` · plan 3.70-5.70 s · 60 frames · Haldor's order; his four guards answer.
// Everything here is BENCH_ANNOTATED.md's block: the low lens at 9 m, Haldor's sword from the thigh to straight up in
// three frames and levelled at the raiders, the four guards answering on f26, f30, f35, f41.
const PI = Math.PI;
const F = 1 / 30;
const K = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

export default {
  id: 'R02',
  figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'],
  focus: { behind: 9 },

  setup(ctx) {
    const P = {};
    for (const n of ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4']) P[n] = ctx.A.posesFor(ctx.cast[n]);
    const fig = ctx.cast.HALDOR;
    const reach = (pose, o) => ({ ...pose, ...ctx.A.reach(fig, pose, o) });
    const LOW = reach({ lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] });
    const WIND = ctx.A.cockArm(fig, { lean: .03, twist: -.12 }, [.25, .85, .35], { from: [.5, -.72, -.5], extend: .72 });
    const UP = reach({ lean: -.05, twist: .06 }, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' });
    const ROUND = reach({ lean: 0, twist: .1 }, { side: 'R', toward: [.8, .3, .35], extend: .96, blade: 'arm' });
    const LEVEL = ctx.A.pointArm(fig, { lean: .06, twist: -.1 }, [-.75, -.27, .6]);
    const arm = f => {
      if (f < 7) return LOW;
      if (f < 15) return ctx.A.blendPose(LOW, WIND, K(7, 15, f), fig, true);
      if (f < 18) return ctx.A.blendPose(WIND, UP, 1 - (1 - K(15, 18, f)) ** 2, fig, true);
      if (f < 31) { const u = (f - 19) / 30; return ctx.A.addPose(UP, { armR: [.02 * Math.sin(14 * u), .02 * Math.cos(14 * u)] }); }
      if (f < 39) return ctx.A.blendPose(UP, ROUND, K(31, 39, f), fig, true);
      if (f < 44) return ROUND;
      if (f < 47) return ctx.A.blendPose(ROUND, LEVEL, 1 - (1 - K(44, 47, f)) ** 2, fig, true);
      return LEVEL;
    };

    const guards = {};
    const spec = [
      { n: 'QF1', mark: [-28.77, 2.16], base: { ...P.QF1.heroStand, hips: [0, 0, -.02] }, kinds: ['glance', 'shiftFoot'], at: 30,
        wind: P.QF1.ready, hold: 30, settle: 12, anticipation: 5 },
      { n: 'QF2', mark: [-27.25, 1.72], base: P.QF2.shieldBrace, kinds: ['hitch', 'shiftFoot'], at: 35,
        wind: P.QF2.shieldBrace, hold: 9, settle: 12, anticipation: 7,
        then: ctx.A.carryArm(ctx.cast.QF2, P.QF2.ready, 'guard') },
      { n: 'QF3', mark: [-25.72, 0.64], base: P.QF3.shoulderArms, kinds: ['reseat', 'glance'], at: 26,
        wind: P.QF3.shoulderArms, hold: 12, settle: 12, anticipation: 5,
        then: { ...P.QF3.challenge, headYaw: -.1 } },
      { n: 'QF4', mark: [-25.33, -3.02], base: P.QF4.crouchReady, kinds: ['lookDown', 'adjust'], at: 41,
        wind: P.QF4.crouchReady, hold: 8, settle: 6, anticipation: 7, then: P.QF4.heroStand },
    ];
    guards.list = spec.map((s, i) => {
      const g = ctx.cast[s.n], Pg = P[s.n];
      const up = (base, out) => ({ ...base, ...ctx.A.reach(g, base, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
      const hit = s.n === 'QF1'
        ? { ...up(Pg.commandRaise, .16), armL: Pg.shieldHigh.armL, elbowL: Pg.shieldHigh.elbowL, wristL: Pg.shieldHigh.wristL }
        : s.n === 'QF2' ? up(Pg.heroStand, .16) : s.n === 'QF3' ? up(Pg.commandRaise, .28) : up(Pg.heroStand, .2);
      const base = ctx.A.idle(31 + 7 * (i + 1), { base: s.base, kinds: s.kinds, energy: .7, carry: 'R' });
      const beat = { at: ctx.shot.planAt + s.at / 30, wind: s.wind, hit, anticipation: s.anticipation, top: 1, strike: 3,
        hold: s.hold, settle: s.settle, show: false, ...(s.then ? { then: s.then } : {}) };
      return { n: s.n, mark: s.mark, act: ctx.A.act(g, { base, beats: [beat] }) };
    });
    return { arm, guards };
  },

  cam(ctx, f) {
    const k = Math.min(1, Math.max(0, f / 59));
    const px = -20.13 + (-20.15 + 20.13) * k, pz = 5.16 + (4.86 - 5.16) * k;
    const lx = -27.50 + (-27.36 + 27.50) * k, lz = 0 + (-0.19 - 0) * k;
    return { pos: ctx.v(px, ctx.GY + .55, pz), look: ctx.v(lx, ctx.GY + 2.5, lz), fov: 40, roll: 0 };
  },

  pose(ctx, f, s, st) {
    const arm = st.arm(f);
    ctx.rideHaldor(Math.min(s, ctx.shot.planAt + 44 / 30), arm);
    if (f >= 22 && f <= 30) ctx.horse.HALDOR.neck.rotation.x += -0.15 * Math.sin(PI * (f - 22) / 8);
    for (const g of st.guards.list) ctx.stand(g.n, { x: g.mark[0], z: g.mark[1], yaw: ctx.yawOf(90) }, g.act(s), s);
  },

  faces: [
    { f: 0, who: 'HALDOR', emotion: 'resolve', snap: true },
    { f: 12, who: 'HALDOR', emotion: 'fury' },
    { f: 18, who: 'HALDOR', emotion: 'shout', blink: false },
    { f: 31, who: 'HALDOR', emotion: 'shout', blink: false },
    { f: 35, who: 'HALDOR', emotion: 'fury' },
    { f: 44, who: 'HALDOR', emotion: 'shout', look: [12, 3 + 1.6, 0] },
    { f: 0, who: 'QF1', emotion: 'notice', snap: true, look: 'HALDOR' },
    { f: 26, who: 'QF1', emotion: 'fury' },
    { f: 31, who: 'QF1', emotion: 'shout' },
    { f: 45, who: 'QF1', emotion: 'resolve', look: [12, 3 + 1.6, 0] },
    { f: 0, who: 'QF2', emotion: 'resolve', snap: true, look: [12, 3 + 1.6, 0] },
    { f: 24, who: 'QF2', emotion: 'resolve', look: 'HALDOR' },
    { f: 35, who: 'QF2', emotion: 'shout' },
    { f: 50, who: 'QF2', emotion: 'fury', look: [12, 3 + 1.6, 0] },
    { f: 0, who: 'QF3', emotion: 'notice', snap: true, look: 'HALDOR' },
    { f: 22, who: 'QF3', emotion: 'notice', look: [12, 3 + 1.6, 0] },
    { f: 24, who: 'QF3', emotion: 'shout' },
    { f: 39, who: 'QF3', emotion: 'fury' },
    { f: 0, who: 'QF4', emotion: 'doubt', snap: true },
    { f: 27, who: 'QF4', emotion: 'notice', look: 'HALDOR' },
    { f: 41, who: 'QF4', emotion: 'resolve', look: [12, 3 + 1.6, 0] },
    { f: 48, who: 'QF4', emotion: 'shout' },
  ],
};
