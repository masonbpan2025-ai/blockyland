// R02 · S03 `order` · 60 frames · Haldor's order; his four guards answer (model: CROWD_SHOTS S3, BODY_ACTING S3).
// The lens keys and every mark are BENCH_ANNOTATED.md's, settled on the cast: a 9 m two-shot on the five, Haldor's sword
// from low to straight up, held alive, then levelled at the raiders, while his guards answer each on his own frame.
const PI = Math.PI;

export default {
  id: 'R02',
  figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'],
  focus: { behind: 9 },
  setup(ctx) {
    const A = ctx.A, fig = ctx.cast.HALDOR, P = A.posesFor(fig);
    const LOW = { lean: 0, ...A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }) };
    const WIND = A.cockArm(fig, { lean: .03, twist: -.12 }, [.25, .85, .35], { from: [.5, -.72, -.5], extend: .72 });
    const UP = { lean: -.05, twist: .06, ...A.reach(fig, { lean: -.05, twist: .06 }, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) };
    const ROUND = { lean: 0, twist: .1, ...A.reach(fig, { lean: 0, twist: .1 }, { side: 'R', toward: [.8, .3, .35], extend: .96, blade: 'arm' }) };
    // y -.08 (not the order's 0): at 0 the hilt's picture y is 0.19, 0.01 above the bottom of his own head box (0.18);
    // 4.5 degrees lower puts the hilt under his chin and still reads level from this low lens, clear of the horse's skull.
    const LEVEL = A.pointArm(fig, { lean: .06, twist: -.1 }, [-.75, -.08, .6]);
    const cap = (a, b, k) => A.blendPose(a, b, k, fig, true);
    const arm = f => {
      if (f < 7) return LOW;
      if (f < 15) return cap(LOW, WIND, ctx.smooth(7, 15, f));
      if (f < 18) { const u = (f - 15) / 3; return cap(WIND, UP, 1 - (1 - u) ** 3); }
      if (f < 31) { const u = ctx.shot.planAt + f / 30 - (ctx.shot.planAt + 19 / 30); return A.addPose(UP, { armR: [.02 * Math.sin(14 * u), .02 * Math.cos(14 * u)] }); }
      if (f < 39) return cap(UP, ROUND, ctx.smooth(31, 39, f));
      if (f < 44) return ROUND;
      // the plan's ease-out dropped the blade through his own horse's body on f45 (measured on the cast); a smoothstep keeps
      // it clear of the horse on every frame and lands LEVEL on f47 as ordered.
      if (f < 47) return cap(ROUND, LEVEL, ctx.smooth(44, 47, f));
      return LEVEL;
    };

    const marks = {
      // QF2 10 cm east of the block's mark: without it his head box touches QF1's by 0.01 when his board goes up (the
      // order's "no heads overlap with QF2"), with it the two head boxes are clear on every frame f30-f59.
      QF1: { x: -28.77, z: 2.16 }, QF2: { x: -27.15, z: 1.72 },
      QF3: { x: -24.82, z: -0.40 }, QF4: { x: -25.33, z: -3.02 },
    };
    const yaw = ctx.yawOf(90);
    const guards = {};
    const specs = [
      ['QF1', { base: A.addPose(A.posesFor(ctx.cast.QF1).heroStand, { hips: [0, 0, -.02] }), kinds: ['glance', 'shiftFoot'], seed: 38 }, 30, 'shieldHigh'],
      ['QF2', { base: A.posesFor(ctx.cast.QF2).shieldBrace, kinds: ['hitch', 'shiftFoot'], seed: 45 }, 35, 'hero'],
      ['QF3', { base: A.posesFor(ctx.cast.QF3).shoulderArms, kinds: ['reseat', 'glance'], seed: 52 }, 26, 'raise'],
      ['QF4', { base: A.posesFor(ctx.cast.QF4).crouchReady, kinds: ['lookDown', 'adjust'], seed: 59 }, 41, 'side'],
    ];
    for (const [name, o, at, kind] of specs) {
      const g = ctx.cast[name], GP = A.posesFor(g);
      const UPr = out => ({ ...GP.commandRaise, ...A.reach(g, GP.commandRaise, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
      const UPh = out => ({ ...GP.heroStand, ...A.reach(g, GP.heroStand, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
      let wind, hit, then, anticipation = 5, hold = 10, settle = 12;
      if (kind === 'shieldHigh') { wind = GP.ready; hit = { ...UPr(.16), armL: GP.shieldHigh.armL, elbowL: GP.shieldHigh.elbowL, wristL: GP.shieldHigh.wristL }; then = undefined; hold = 30; }
      else if (kind === 'hero') { wind = GP.shieldBrace; hit = { ...GP.shieldHigh }; then = undefined; anticipation = 7; hold = 12; }
      // QF3's sword comes down onto his shoulder, carried out from it: the order's `GP.shoulderArms` and its fallback `GP.ready`
      // both put the blade inside his own head box in the picture (shoulderArms' middle at x .28, ready's tip at x .44, his
      // head box x .2-.5), so the rest is the shoulder pose with the arm reached out to his right, clear of both heads.
      else if (kind === 'raise') { wind = GP.shoulderArms; hit = UPr(.28); then = { ...GP.shoulderArms, ...A.reach(g, GP.shoulderArms, { side: 'R', toward: [.7, .55, -.35], extend: .8, blade: [.4, .8, -.45] }) }; hold = 3; settle = 6; }
      else if (kind === 'side') { wind = GP.crouchReady; hit = { ...GP.heroStand, ...A.reach(g, GP.heroStand, { side: 'R', toward: [.74, .68, -.1], extend: 1, blade: [.55, .8, -.2] }) }; then = GP.heroStand; anticipation = 7; hold = 8; settle = 6; }
      else { wind = GP.crouchReady; hit = UPh(.2); then = GP.heroStand; anticipation = 7; hold = 8; settle = 6; }
      guards[name] = A.act(g, {
        base: A.idle(o.seed, { base: o.base, kinds: o.kinds, energy: .7, carry: 'R' }),
        beats: [{ at: ctx.shot.planAt + at / 30, wind, hit, ...(then ? { then } : {}), anticipation, top: 1, strike: 3, hold, settle, show: false }],
      });
    }
    return { arm, marks, yaw, guards };
  },
  cam(ctx, f, t) {
    const k = f / 59;
    return {
      pos: ctx.v(-20.13 + (-20.15 + 20.13) * k, ctx.GY + .55, 5.16 + (4.86 - 5.16) * k),
      look: ctx.v(-27.50 + (-27.36 + 27.50) * k, ctx.GY + 2.5, 0.00 + (-0.19 - 0.00) * k),
      fov: 40, roll: 0,
    };
  },
  pose(ctx, f, s, st) {
    // v2: the horse stands from f44 on (its two steps carried its head over QF3)
    const horseS = Math.min(s, ctx.shot.planAt + 44 / 30);
    ctx.rideHaldor(horseS, st.arm(f));
    if (f >= 22 && f <= 30 && ctx.horse.HALDOR) ctx.horse.HALDOR.neck.rotation.x -= .15 * Math.sin(PI * (f - 22) / 8);
    if (f >= 40 && ctx.horse.HALDOR) ctx.horse.HALDOR.neck.rotation.x += .6 * ctx.smooth(40, 46, f);
    for (const name of ['QF1', 'QF2', 'QF3', 'QF4']) {
      const m = st.marks[name];
      ctx.stand(name, { x: m.x, z: m.z, yaw: name === 'QF1' ? ctx.yawOf(110) : st.yaw }, st.guards[name](s), s);
    }
  },
  faces: [
    { f: 0, who: 'HALDOR', emotion: 'resolve', snap: true },
    { f: 12, who: 'HALDOR', emotion: 'fury' },
    { f: 18, who: 'HALDOR', emotion: 'shout', blink: false },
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
    { f: 0, who: 'QF3', emotion: 'notice', snap: true, look: [12, 3 + 1.6, 0] },
    { f: 22, who: 'QF3', emotion: 'notice', look: [12, 3 + 1.6, 0] },
    { f: 24, who: 'QF3', emotion: 'shout' },
    { f: 39, who: 'QF3', emotion: 'fury' },
    { f: 0, who: 'QF4', emotion: 'doubt', snap: true },
    { f: 27, who: 'QF4', emotion: 'notice', look: 'HALDOR' },
    { f: 41, who: 'QF4', emotion: 'resolve', look: [12, 3 + 1.6, 0] },
    { f: 48, who: 'QF4', emotion: 'shout' },
  ],
};
