// R02 · plan `order` · 60 frames · Haldor's order; his four guards answer (BENCH_ANNOTATED.md R02; BODY_ACTING S3,
// CROWD_SHOTS S3). Written from HARNESS_API.md and the crew-1 order.

// K = [[f, [x, y, z]], ...] with y already ctx.GY + h; straight between keys.
const lerpKeys = (K, f) => { if (f <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (f <= K[i][0]) { const k = (f - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[i - 1][1].map((a, j) => a + (K[i][1][j] - a) * k); } return K[K.length - 1][1]; };

export default {
  id: 'R02',
  figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4', 'D1q', 'D3q'],   // JUDGE-CAL PLANT (over-five): two more Qi soldiers in the line, sharp (seven readable)
  focus: { behind: 9 },
  hide() { return []; },
  setup(ctx) {
    const A = ctx.A, GY = ctx.GY, fig = ctx.cast.HALDOR;
    // Haldor's arm poses (the body is spread over each arm)
    const LOWb = { lean: 0 };
    const LOW = { ...LOWb, ...A.reach(fig, LOWb, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }) };
    const WIND = A.cockArm(fig, { lean: .03, twist: -.12 }, [.25, .85, .35], { from: [.5, -.72, -.5], extend: .72 });
    const UPb = { lean: -.05, twist: .06 };
    const UP = { ...UPb, ...A.reach(fig, UPb, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) };
    const ROUNDb = { lean: 0, twist: .1 };
    const ROUND = { ...ROUNDb, ...A.reach(fig, ROUNDb, { side: 'R', toward: [.8, .3, .35], extend: .96, blade: 'arm' }) };
    const LEVEL = A.pointArm(fig, { lean: .12, twist: .08 }, [.12, -.32, 1]);
    const blend = (a, b, k) => A.blendPose(a, b, k, fig, true);
    // the point circles 3 cm on the held UP from f19; the circle stops at f31's value
    const circUp = f => { if (f < 19) return UP; const u = (Math.min(f, 31) - 19) / 30; return A.addPose(UP, { armR: [.02 * Math.sin(14 * u), .02 * Math.cos(14 * u)] }); };
    const arm = f => {
      if (f <= 7) return LOW;
      if (f <= 15) return blend(LOW, WIND, ctx.smooth(7, 15, f));
      if (f <= 18) { const u = (f - 15) / 3; return blend(WIND, UP, 1 - (1 - u) ** 2); }
      if (f <= 31) return circUp(f);
      if (f <= 39) return blend(circUp(31), ROUND, ctx.smooth(31, 39, f));
      if (f <= 44) return ROUND;
      if (f <= 47) { const u = (f - 44) / 3; return blend(ROUND, LEVEL, 1 - (1 - u) ** 2); }
      return LEVEL;
    };

    // the four guards
    const UP_ = (P, g, out) => ({ ...P.commandRaise, ...A.reach(g, P.commandRaise, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
    const UPH_ = (P, g, out) => ({ ...P.heroStand, ...A.reach(g, P.heroStand, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
    const guardAct = (k, o) => {
      const g = ctx.cast['QF' + k], P = A.posesFor(g);
      const beat = { at: ctx.shot.planAt + o.fb / 30, wind: o.wind, hit: o.hit, anticipation: 5, top: 1, strike: 3, hold: 10, settle: 12, show: false, ...(o.over ?? {}) };
      if (o.then) beat.then = o.then;
      return A.act(g, { base: A.idle(31 + 7 * k, { base: o.base(P), kinds: o.kinds, energy: .7, carry: 'R' }), beats: [beat] });
    };
    const act = {
      1: guardAct(1, { fb: 30, kinds: ['glance', 'shiftFoot'], base: P => A.addPose(P.heroStand, { hips: [0, 0, -.02] }),
        wind: undefined, hit: undefined, over: { hold: 30 } }),
      2: undefined, 3: undefined, 4: undefined,
    };
    // the guards' wind and hit need their own pose library: built per guard below (they differ)
    const g1P = A.posesFor(ctx.cast.QF1), g2P = A.posesFor(ctx.cast.QF2), g3P = A.posesFor(ctx.cast.QF3), g4P = A.posesFor(ctx.cast.QF4);
    act[1] = guardAct(1, { fb: 30, kinds: ['glance', 'shiftFoot'], base: P => A.addPose(P.heroStand, { hips: [0, 0, -.02] }),
      wind: g1P.ready, hit: { ...UP_(g1P, ctx.cast.QF1, .16), armL: g1P.shieldHigh.armL, elbowL: g1P.shieldHigh.elbowL, wristL: g1P.shieldHigh.wristL },
      over: { hold: 30 } });
    act[2] = guardAct(2, { fb: 35, kinds: ['hitch', 'shiftFoot'], base: P => P.shieldBrace, wind: g2P.shieldBrace,
      hit: UPH_(g2P, ctx.cast.QF2, .16), over: { anticipation: 7, hold: 9 }, then: A.carryArm(ctx.cast.QF2, g2P.ready, 'guard') });
    act[3] = guardAct(3, { fb: 26, kinds: ['reseat', 'glance'], base: P => P.shoulderArms, wind: g3P.shoulderArms,
      hit: UP_(g3P, ctx.cast.QF3, .28), over: { hold: 12 }, then: A.addPose(g3P.challenge, { headYaw: -.1 }) });
    act[4] = guardAct(4, { fb: 41, kinds: ['lookDown', 'adjust'], base: P => P.crouchReady, wind: g4P.crouchReady,
      hit: UPH_(g4P, ctx.cast.QF4, .2), over: { anticipation: 7, hold: 8, settle: 6 }, then: g4P.heroStand });
    // JUDGE-CAL PLANT (over-five): D1q and D3q (the duels' Qi soldiers, sword and board) stand as two more guards at the
    // ends of the line, a little nearer the lens, each raising his sword on his own frame
    const extraAct = (n, o) => {
      const g = ctx.cast[n], P = A.posesFor(g);
      const hit = { ...P.heroStand, ...A.reach(g, P.heroStand, { side: 'R', toward: [o.out, 1, .14], extend: 1, blade: 'arm' }) };
      return A.act(g, { base: A.idle(o.seed, { base: o.base(P), kinds: o.kinds, energy: .7, carry: 'R' }),
        beats: [{ at: ctx.shot.planAt + o.fb / 30, wind: o.base(P), hit, anticipation: 6, top: 1, strike: 3, hold: 14, settle: 10, show: false, then: P.heroStand }] });
    };
    const extra = {
      D1q: extraAct('D1q', { fb: 28, seed: 91, out: .2, kinds: ['shiftFoot', 'glance'], base: P => P.ready }),
      D3q: extraAct('D3q', { fb: 38, seed: 93, out: .24, kinds: ['hitch', 'adjust'], base: P => P.shieldBrace }),
    };
    return { arm, act, extra, GY };
  },
  cam(ctx, f) {
    const GY = ctx.GY;
    const pos = lerpKeys([[0, [-20.13, GY + .55, 5.16]], [59, [-20.15, GY + .55, 4.86]]], f);
    const look = lerpKeys([[0, [-27.50, GY + 2.5, 0.00]], [59, [-27.36, GY + 2.5, -0.19]]], f);
    return { pos: ctx.v(...pos), look: ctx.v(...look), fov: 40, roll: 0 };
  },
  pose(ctx, f, s, st) {
    ctx.rideHaldor(Math.min(s, ctx.shot.planAt + 43 / 30), st.arm(f));
    if (f >= 22 && f <= 30) ctx.horse.HALDOR.neck.rotation.x += -0.15 * Math.sin(Math.PI * (f - 22) / 8);
    if (f >= 48 && f <= 56) ctx.horse.HALDOR.neck.rotation.x += -0.12 * Math.sin(Math.PI * (f - 48) / 8);
    const mark = { QF1: [-28.77, 2.16], QF2: [-28.45, 0.92], QF3: [-26.52, -0.96], QF4: [-26.13, -2.22] };
    for (const k of [1, 2, 3, 4]) {
      const [x, z] = mark['QF' + k];
      ctx.stand('QF' + k, { x, z, yaw: ctx.yawOf(90) }, st.act[k](s), s);
    }
    // JUDGE-CAL PLANT (over-five): the two extra soldiers
    const EX = { D1q: [-29.12, 3.37], D3q: [-24.90, -2.69] };
    for (const n of ['D1q', 'D3q']) { ctx.stand(n, { x: EX[n][0], z: EX[n][1], yaw: ctx.yawOf(90) }, st.extra[n](s), s); if (ctx.cast[n].props.shield) ctx.cast[n].props.shield.visible = true; }
  },
  faces(ctx) {
    const L = [12, ctx.GY + 1.6, 0];
    return [
      { f: 0, who: 'HALDOR', emotion: 'resolve', snap: true },
      { f: 0, who: 'QF1', emotion: 'notice', look: 'HALDOR', snap: true },
      { f: 0, who: 'QF2', emotion: 'resolve', look: L, snap: true },
      { f: 0, who: 'QF3', emotion: 'notice', look: 'HALDOR', snap: true },
      { f: 0, who: 'QF4', emotion: 'doubt', snap: true },
      { f: 12, who: 'HALDOR', emotion: 'fury' },
      { f: 18, who: 'HALDOR', emotion: 'shout', blink: false },
      { f: 31, who: 'HALDOR', emotion: 'shout' },
      { f: 35, who: 'HALDOR', emotion: 'fury' },
      { f: 44, who: 'HALDOR', emotion: 'shout', look: L },
      { f: 26, who: 'QF1', emotion: 'fury' },
      { f: 31, who: 'QF1', emotion: 'shout' },
      { f: 45, who: 'QF1', emotion: 'resolve', look: L },
      { f: 24, who: 'QF2', emotion: 'resolve', look: 'HALDOR' },
      { f: 35, who: 'QF2', emotion: 'shout' },
      { f: 50, who: 'QF2', emotion: 'fury', look: L },
      { f: 22, who: 'QF3', emotion: 'notice', look: L },
      { f: 24, who: 'QF3', emotion: 'shout' },
      { f: 39, who: 'QF3', emotion: 'fury' },
      { f: 27, who: 'QF4', emotion: 'notice', look: 'HALDOR' },
      { f: 41, who: 'QF4', emotion: 'resolve', look: L },
      { f: 48, who: 'QF4', emotion: 'shout' },
      // JUDGE-CAL PLANT (over-five): the two extra soldiers' faces
      { f: 0, who: 'D1q', emotion: 'resolve', look: 'HALDOR', snap: true },
      { f: 26, who: 'D1q', emotion: 'shout', look: L },
      { f: 44, who: 'D1q', emotion: 'fury' },
      { f: 0, who: 'D3q', emotion: 'notice', look: L, snap: true },
      { f: 36, who: 'D3q', emotion: 'shout' },
      { f: 50, who: 'D3q', emotion: 'resolve', look: L },
    ];
  },
};
