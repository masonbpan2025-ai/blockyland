// R02 · S03 `order` · 60 frames · Haldor's order; his four guards answer (BENCH_ANNOTATED.md R02).
// The blade from low to straight up in three frames, held alive, then levelled at the raiders; the four guards answer
// on four different frames and end in four different poses.
const G = 90;                          // everyone faces the raiders, east (bearing 90)
export default {
  id: 'R02',
  figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'],
  focus: { behind: 9 },

  setup(ctx) {
    const fig = ctx.cast.HALDOR, P = ctx.A.posesFor(fig);
    const LOW = { ...P.heroStand, ...ctx.A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }) };
    const WIND = { ...P.heroStand, ...ctx.A.cockArm(fig, { lean: .03, twist: -.12 }, [.25, .85, .35], { from: [.5, -.72, -.5], extend: .72 }) };
    const UP = { ...P.commandRaise, ...ctx.A.reach(fig, P.commandRaise, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) };
    const ROUND = { ...P.heroStand, ...ctx.A.reach(fig, { lean: 0, twist: .1 }, { side: 'R', toward: [.8, .3, .35], extend: .96, blade: 'arm' }) };
    const LEVEL = { ...P.heroStand, ...ctx.A.pointArm(fig, { lean: .12, twist: .08 }, [.04, .03, 1]) };
    const upAt = (f, base, out) => ({ ...base, ...ctx.A.reach(f, base, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
    const mark = { QF1: [-28.77, 2.16], QF2: [-28.45, .92], QF3: [-26.52, -.96], QF4: [-26.13, -2.22] };
    return { LOW, WIND, UP, ROUND, LEVEL, upAt, mark };
  },

  cam(ctx, f, t, st) {
    const k = f / 59;
    return {
      pos: ctx.v(-20.13 - .02 * k, ctx.GY + .55, 5.16 - .30 * k),
      look: ctx.v(-27.50 + .14 * k, ctx.GY + 2.5, 0.00 - .19 * k),
      fov: 40, roll: 0,
    };
  },

  pose(ctx, f, s, st) {
    const A = ctx.A, fig = ctx.cast.HALDOR, P = A.posesFor(fig);
    // --- Haldor's sword arm: LOW -> WIND -> UP (3 frames) -> held alive -> ROUND -> LEVEL
    let arm;
    if (f < 7) arm = st.LOW;
    else if (f < 15) arm = A.blendPose(st.LOW, st.WIND, ctx.smooth(7, 15, f), fig, true);
    else if (f < 18) { const u = (f - 15) / 3; arm = A.blendPose(st.WIND, st.UP, 1 - (1 - u) * (1 - u), fig, true); }
    else if (f < 31) { const u = s - (ctx.shot.planAt + 19 / 30); arm = A.addPose(st.UP, { armR: [.02 * Math.sin(14 * u), .02 * Math.cos(14 * u)] }); }
    else if (f < 39) arm = A.blendPose(st.UP, st.ROUND, ctx.smooth(31, 39, f), fig, true);
    else if (f < 44) arm = st.ROUND;
    else if (f < 47) { const u = (f - 44) / 3; arm = A.blendPose(st.ROUND, st.LEVEL, 1 - (1 - u) * (1 - u), fig, true); }
    else arm = st.LEVEL;
    ctx.rideHaldor(s, arm);
    if (f >= 22 && f <= 30) ctx.horse.HALDOR.neck.rotation.x -= .15 * Math.sin(Math.PI * (f - 22) / 8);

    // --- the four guards: each on his own beat, his own idle, his own end
    const idle = (k, base, kinds) => A.idle(31 + 7 * k, { base, kinds, energy: .7, carry: 'R' });
    const g = (name, k, base, kinds, beat) => {
      const gf = ctx.cast[name], GP = A.posesFor(gf);
      const act = A.act(gf, { base: idle(k, typeof base === 'function' ? base(GP) : base, kinds), beats: [beat(GP, gf)] });
      const m = st.mark[name];
      ctx.stand(name, { x: m[0], z: m[1], yaw: ctx.yawOf(G) }, act(s), s);
    };
    g('QF1', 1, GP => A.addPose(GP.heroStand, { hips: [0, 0, -.02] }), ['glance', 'shiftFoot'], (GP, gf) => {
      const hit = { ...st.upAt(gf, GP.commandRaise, .16), armL: GP.shieldHigh.armL, elbowL: GP.shieldHigh.elbowL, wristL: GP.shieldHigh.wristL };
      return { at: ctx.shot.planAt + 30 / 30, wind: GP.ready, hit, anticipation: 5, top: 1, strike: 3, hold: 30, settle: 12, show: false };
    });
    g('QF2', 2, GP => GP.shieldBrace, ['hitch', 'shiftFoot'], (GP, gf) => ({
      at: ctx.shot.planAt + 35 / 30, wind: GP.shieldBrace, hit: st.upAt(gf, GP.heroStand, .16), anticipation: 7, top: 1, strike: 3, hold: 9, settle: 12, then: A.carryArm(ctx.cast.QF2, GP.ready, 'guard'), show: false,
    }));
    g('QF3', 3, GP => GP.shoulderArms, ['reseat', 'glance'], (GP, gf) => ({
      at: ctx.shot.planAt + 26 / 30, wind: GP.shoulderArms, hit: st.upAt(gf, GP.commandRaise, .28), anticipation: 5, top: 1, strike: 3, hold: 12, settle: 12, then: A.addPose(GP.challenge, { headYaw: -.1 }), show: false,
    }));
    g('QF4', 4, GP => GP.crouchReady, ['lookDown', 'adjust'], (GP, gf) => ({
      at: ctx.shot.planAt + 41 / 30, wind: GP.crouchReady, hit: st.upAt(gf, GP.heroStand, .2), anticipation: 7, top: 1, strike: 3, hold: 8, settle: 6, then: GP.heroStand, show: false,
    }));
  },

  faces: [
    { f: 0, who: 'HALDOR', emotion: 'resolve', snap: true },
    { f: 12, who: 'HALDOR', emotion: 'fury' },
    { f: 18, who: 'HALDOR', emotion: 'shout', blink: false },
    { f: 31, who: 'HALDOR', emotion: 'shout', blink: true },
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
