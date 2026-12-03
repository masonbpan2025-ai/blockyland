// R02 · S03 `order` · Haldor's order; his four guards answer (BENCH_ANNOTATED.md, R02). Haldor rides on his white horse,
// his right arm: low, wound up, straight up at the order (f20), held, down round, and levelled at the raiders (f45-f47).
// Each guard answers on his own frame: QF3 f26, QF1 f30, QF2 f35, QF4 f41.
const LEFT = (pose) => Object.fromEntries(Object.entries(pose).filter(([k]) => /L$/.test(k)));

export default {
  id: 'R02', figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'], focus: { behind: 9 },
  setup(ctx) {
    const A = ctx.A, H = ctx.cast.HALDOR, PH = A.posesFor(H);
    // Haldor's right arm, as keys for rideHaldor's `extra` (every key set reaches from the shoulder; no elbow typed by hand)
    const LOW = A.reach(H, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] });
    const WIND = A.cockArm(H, { lean: .03, twist: -.12 }, [.25, .85, .35], { from: [.5, -.72, -.5], extend: .72 });
    const UP = A.reach(H, { lean: -.05, twist: .06 }, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' });
    const ROUND = A.reach(H, { lean: 0, twist: .1 }, { side: 'R', toward: [.8, .3, .35], extend: .96, blade: 'arm' });
    const LEVEL = A.pointArm(H, { lean: .12, twist: .08 }, [-.15, -.3, 1]);
    // the guards: a beat each, its strike arriving on its own frame (`at` is the arrival of the strike)
    const P = {}, act = {};
    const UPFROM = (fig, base, out) => ({ ...base, ...A.reach(fig, base, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
    const plan = {
      QF1: { mark: [-28.77, 2.16], f: 30, base: { ...ctx.A.posesFor(ctx.cast.QF1).heroStand, hips: [0, 0, -.02] }, kinds: ['glance', 'shiftFoot'], k: 1 },
      QF2: { mark: [-28.45, .92], f: 35, base: ctx.A.posesFor(ctx.cast.QF2).shieldBrace, kinds: ['hitch', 'shiftFoot'], k: 2 },
      QF3: { mark: [-26.06, -1.62], f: 26, base: ctx.A.posesFor(ctx.cast.QF3).shoulderArms, kinds: ['reseat', 'glance'], k: 3 },
      QF4: { mark: [-25.67, -2.88], f: 41, base: ctx.A.posesFor(ctx.cast.QF4).crouchReady, kinds: ['lookDown', 'adjust'], k: 4 },
    };
    for (const [name, p] of Object.entries(plan)) {
      const fig = ctx.cast[name], Q = A.posesFor(fig), at = ctx.shot.planAt + p.f / 30;
      let beat;
      if (name === 'QF1') beat = { at, wind: Q.ready, hit: { ...UPFROM(fig, Q.commandRaise, .16), ...LEFT(Q.shieldHigh) }, hold: 30 };
      if (name === 'QF2') beat = { at, wind: Q.shieldBrace, hit: UPFROM(fig, Q.heroStand, .16), anticipation: 7, hold: 9, then: A.carryArm(fig, Q.ready, 'guard') };
      if (name === 'QF3') beat = { at, wind: Q.shoulderArms, hit: UPFROM(fig, Q.commandRaise, .28), hold: 12, then: { ...Q.challenge, headYaw: -.1 } };
      if (name === 'QF4') beat = { at, wind: Q.crouchReady, hit: UPFROM(fig, Q.heroStand, .2), anticipation: 7, hold: 8, settle: 6, then: Q.heroStand };
      act[name] = A.act(fig, { base: A.idle(31 + 7 * p.k, { base: p.base, kinds: p.kinds, energy: .7, carry: 'R' }),
        beats: [{ anticipation: 5, top: 1, strike: 3, hold: 10, settle: 12, show: false, ...beat }] });
    }
    return { P: PH, LOW, WIND, UP, ROUND, LEVEL, act, plan, ease: (a, b, f) => { const k = ctx.clamp((f - a) / (b - a)); return 1 - (1 - k) * (1 - k); } };
  },
  cam(ctx, f) {
    const k = f / 59;
    return { pos: ctx.v(ctx.lerp(-20.13, -20.15, k), ctx.GY + .55, ctx.lerp(5.16, 4.86, k)),
      look: ctx.v(ctx.lerp(-27.5, -27.36, k), ctx.GY + 2.5, ctx.lerp(0, -.19, k)), fov: 40, roll: 0 };
  },
  pose(ctx, f, s, st) {
    const A = ctx.A, H = ctx.cast.HALDOR;
    // Haldor's arm: LOW, the wind-up, straight up at f18 (the order at f20), held with a 3 cm circling point, round, levelled
    let arm;
    if (f < 7) arm = st.LOW;
    else if (f < 15) arm = A.blendPose(st.LOW, st.WIND, ctx.smooth(7, 15, f), H, true);
    else if (f < 18) arm = A.blendPose(st.WIND, st.UP, st.ease(15, 18, f), H, true);
    else if (f < 31) { const u = (f - 19) / 30, amp = .02 * (1 - ctx.smooth(29, 31, f)); arm = { ...st.UP, armR: [st.UP.armR[0] + amp * Math.sin(14 * u), st.UP.armR[1] + amp * Math.cos(14 * u)] }; }
    else if (f < 39) arm = A.blendPose(st.UP, st.ROUND, ctx.smooth(31, 39, f), H, true);
    else if (f < 44) arm = st.ROUND;
    else if (f < 47) arm = A.blendPose(st.ROUND, st.LEVEL, st.ease(44, 47, f), H, true);
    else arm = st.LEVEL;
    ctx.rideHaldor(Math.min(s, ctx.shot.planAt + 44 / 30), arm);
    if (f >= 22 && f <= 30) ctx.horse.HALDOR.neck.rotation.x += -.15 * Math.sin(Math.PI * (f - 22) / 8);   // the horse lives: a toss of the head
    if (f >= 50 && f <= 58) ctx.horse.HALDOR.neck.rotation.x += -.12 * Math.sin(Math.PI * (f - 50) / 8);
    for (const name of ['QF1', 'QF2', 'QF3', 'QF4']) {
      const p = st.plan[name], w = st.act[name];
      ctx.stand(name, { x: p.mark[0], z: p.mark[1], yaw: ctx.yawOf(90) }, w(s), s);
    }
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
