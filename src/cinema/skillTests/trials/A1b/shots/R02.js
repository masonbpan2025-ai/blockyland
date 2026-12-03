// R02 · S03 `order` · plan 3.70-5.70 s · 60 frames · Haldor's order; his four guards answer (BENCH_ANNOTATED.md R02).
const RAID = (ctx) => [12, ctx.GY + 1.6, 0];
const MARKS = { QF1: [-28.77, 2.16], QF2: [-27.25, 1.72], QF3: [-25.72, 0.64], QF4: [-25.33, -3.02] };   // (v2 marks)
const lerp3 = (ctx, a, b, k) => ctx.v(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);

export default {
  id: 'R02', figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'], focus: { behind: 9 },
  setup(ctx) {
    const A = ctx.A, fig = ctx.cast.HALDOR;
    const LOW = { lean: 0, ...A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }) };
    const WIND = A.cockArm(fig, { lean: .03, twist: -.12 }, [.25, .85, .35], { from: [.5, -.72, -.5], extend: .72 });
    const UP = { lean: -.05, twist: .06, ...A.reach(fig, { lean: -.05, twist: .06 }, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) };
    const ROUND = { lean: 0, twist: .1, ...A.reach(fig, { lean: 0, twist: .1 }, { side: 'R', toward: [.8, .3, .35], extend: .96, blade: 'arm' }) };
    const LEVEL = A.pointArm(fig, { lean: .12, twist: .08 }, [.04, .03, 1]);
    const H = { LOW, WIND, UP, ROUND, LEVEL };
    const at = f => ctx.shot.planAt + f / 30;
    const guards = {};
    const mk = (k, name, base, kinds, beat) => {
      const g = ctx.cast[name];
      guards[name] = A.act(g, { base: A.idle(31 + 7 * k, { base, kinds, energy: .7, carry: 'R' }), beats: [{ anticipation: 5, top: 1, strike: 3, hold: 10, settle: 12, show: false, ...beat }] });
    };
    const UPo = (g, P, out, from = P.commandRaise) => ({ ...from, ...A.reach(g, from, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
    { const g = ctx.cast.QF1, P = A.posesFor(g); const base = A.addPose(P.heroStand, { hips: [0, 0, -.02] });
      const up = UPo(g, P, .16); up.armL = P.shieldHigh.armL; up.elbowL = P.shieldHigh.elbowL; if (P.shieldHigh.wristL !== undefined) up.wristL = P.shieldHigh.wristL;
      mk(1, 'QF1', base, ['glance', 'shiftFoot'], { at: at(30), wind: P.ready, hit: up, hold: 30 }); }
    { const g = ctx.cast.QF2, P = A.posesFor(g);
      mk(2, 'QF2', P.shieldBrace, ['hitch', 'shiftFoot'], { at: at(35), wind: P.shieldBrace, hit: UPo(g, P, .16, P.heroStand), anticipation: 7, hold: 9, then: A.carryArm(g, P.ready, 'guard') }); }
    { const g = ctx.cast.QF3, P = A.posesFor(g);
      mk(3, 'QF3', P.shoulderArms, ['reseat', 'glance'], { at: at(26), wind: P.shoulderArms, hit: UPo(g, P, .28), hold: 12, then: A.addPose(P.challenge, { headYaw: -.1 }) }); }
    { const g = ctx.cast.QF4, P = A.posesFor(g);
      mk(4, 'QF4', P.crouchReady, ['lookDown', 'adjust'], { at: at(41), wind: P.crouchReady, hit: UPo(g, P, .2, P.heroStand), anticipation: 7, hold: 8, settle: 6, then: P.heroStand }); }
    return { H, guards };
  },
  cam(ctx, f, t) {
    const k = Math.min(1, Math.max(0, f / 59)), G = ctx.GY;
    return { pos: lerp3(ctx, [-20.13, G + .55, 5.16], [-20.15, G + .55, 4.86], k), look: lerp3(ctx, [-27.50, G + 2.5, 0], [-27.36, G + 2.5, -.19], k), fov: 40, roll: 0 };
  },
  pose(ctx, f, s, st) {
    const A = ctx.A, fig = ctx.cast.HALDOR, H = st.H, sm = ctx.smooth;
    const B = (a, b, k) => A.blendPose(a, b, k, fig, true), eo = (a, b, x) => { const k = ctx.clamp((x - a) / (b - a)); return 1 - (1 - k) * (1 - k); };
    let arm;
    if (f < 7) arm = H.LOW;
    else if (f < 15) arm = B(H.LOW, H.WIND, sm(7, 15, f));
    else if (f < 18) arm = B(H.WIND, H.UP, eo(15, 18, f));
    else if (f < 31) { const u = Math.max(0, s - (ctx.shot.planAt + 19 / 30)), a = H.UP.armR ?? [0, 0];
      arm = { ...H.UP, armR: [a[0] + .02 * Math.sin(14 * u), (a[1] ?? 0) + .02 * Math.cos(14 * u), ...a.slice(2)] }; }
    else if (f < 39) arm = B(H.UP, H.ROUND, sm(31, 39, f));
    else if (f < 44) arm = H.ROUND;
    else if (f < 47) arm = B(H.ROUND, H.LEVEL, eo(44, 47, f));
    else arm = H.LEVEL;
    ctx.rideHaldor(Math.min(s, ctx.shot.planAt + 44 / 30), arm);   // (v2: the horse stands from f44)
    if (f >= 22 && f <= 30) ctx.horse.HALDOR.neck.rotation.x += -.15 * Math.sin(Math.PI * (f - 22) / 8);
    for (const n of ['QF1', 'QF2', 'QF3', 'QF4']) ctx.stand(n, { x: MARKS[n][0], z: MARKS[n][1], yaw: ctx.yawOf(90) }, st.guards[n](s), s);
  },
  faces(ctx) {
    const R = RAID(ctx);
    return [
      { f: 0, who: 'HALDOR', emotion: 'resolve', snap: true, look: R },
      { f: 12, who: 'HALDOR', emotion: 'fury' },
      { f: 18, who: 'HALDOR', emotion: 'shout', blink: false },
      { f: 31, who: 'HALDOR', emotion: 'shout' },
      { f: 35, who: 'HALDOR', emotion: 'fury' },
      { f: 44, who: 'HALDOR', emotion: 'shout', look: R },
      { f: 0, who: 'QF1', emotion: 'notice', snap: true, look: 'HALDOR' },
      { f: 26, who: 'QF1', emotion: 'fury' },
      { f: 31, who: 'QF1', emotion: 'shout' },
      { f: 45, who: 'QF1', emotion: 'resolve', look: R },
      { f: 0, who: 'QF2', emotion: 'resolve', snap: true, look: R },
      { f: 24, who: 'QF2', emotion: 'resolve', look: 'HALDOR' },
      { f: 35, who: 'QF2', emotion: 'shout' },
      { f: 50, who: 'QF2', emotion: 'fury', look: R },
      { f: 0, who: 'QF3', emotion: 'notice', snap: true, look: 'HALDOR' },
      { f: 22, who: 'QF3', emotion: 'notice', look: R },
      { f: 24, who: 'QF3', emotion: 'shout' },
      { f: 39, who: 'QF3', emotion: 'fury' },
      { f: 0, who: 'QF4', emotion: 'doubt', snap: true },
      { f: 27, who: 'QF4', emotion: 'notice', look: 'HALDOR' },
      { f: 41, who: 'QF4', emotion: 'resolve', look: R },
      { f: 48, who: 'QF4', emotion: 'shout' },
    ];
  },
};
