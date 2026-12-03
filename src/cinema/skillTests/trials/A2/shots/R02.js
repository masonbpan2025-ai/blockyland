// R02 · S03 order · Haldor's order; his four guards answer (BENCH_ANNOTATED R02).
const PI = Math.PI, B = { M: [-27.5, 0], beta: 125 };
const L = (a, b, k) => a + (b - a) * k;
export default {
  id: 'R02', figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'], focus: { behind: 9 }, look: { expose: true },
  setup(ctx) {
    const { A, GY, cast } = ctx, at = ctx.shot.planAt, F = 1 / 30, sm = ctx.smooth;
    const ts = f => at + f * F;
    const fig = cast.HALDOR, PH = A.posesFor(fig);
    const LOW = A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] });
    const WIND = A.cockArm(fig, { lean: .03, twist: -.12 }, [.25, .85, .35], { from: [.5, -.72, -.5], extend: .72 });
    const UP = A.reach(fig, { lean: -.05, twist: .06 }, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' });
    const ROUND = A.reach(fig, { lean: 0, twist: .1 }, { side: 'R', toward: [.8, .3, .35], extend: .96, blade: 'arm' });
    const LEVEL = A.pointArm(fig, { lean: .12, twist: .08 }, [.04, .03, 1]);
    const base = { lean: 0 };
    const armAt = f => {
      const bl = (a, b, k) => A.blendPose({ ...base, ...a }, { ...base, ...b }, k, fig, true);
      const ease = k => 1 - (1 - k) ** 2;
      if (f < 7) return { ...base, ...LOW };
      if (f < 15) return bl(LOW, WIND, sm(7, 15, f));
      if (f < 18) return bl(WIND, UP, ease((f - 15) / 3));
      if (f < 31) { const u = (f - 19) / 30, o = bl(UP, UP, 0); return { ...o, armR: [(o.armR?.[0] ?? 0) + .02 * Math.sin(14 * u), (o.armR?.[1] ?? 0) + .02 * Math.cos(14 * u)] }; }
      if (f < 39) return bl(UP, ROUND, sm(31, 39, f));
      if (f < 44) return { ...base, ...ROUND };
      if (f < 47) return bl(ROUND, LEVEL, ease((f - 44) / 3));
      return { ...base, ...LEVEL };
    };
    const UPout = (name, out, from) => { const f = cast[name], P = A.posesFor(f), b = from ?? P.commandRaise; return { ...b, ...A.reach(f, b, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) }; };
    const mk = ctx.mark(B.M, B.beta);
    const marks = { QF1: [-28.77, 2.16], QF2: [-28.45, .92], QF3: [-26.27, -1.33], QF4: [-25.95, -2.5] };
    const yaw = ctx.yawOf(90);
    const guards = {};
    {
      const f = cast.QF1, P = A.posesFor(f), b = { ...P.heroStand, hips: [0, 0, -.02] };
      const up = { ...P.shieldHigh, ...A.reach(f, P.shieldHigh, { side: 'R', toward: [.16, 1, .14], extend: 1, blade: 'arm' }) };
      guards.QF1 = A.act(f, { base: A.idle(38, { base: b, kinds: ['glance', 'shiftFoot'], energy: .7, carry: 'R' }),
        beats: [{ at: ts(30), wind: P.ready, hit: up, anticipation: 5, top: 1, strike: 3, hold: 30, settle: 12, show: false }] });
    }
    {
      const f = cast.QF2, P = A.posesFor(f), b = P.shieldBrace;
      const up = { ...P.heroStand, ...A.reach(f, P.heroStand, { side: 'R', toward: [.16, 1, .14], extend: 1, blade: 'arm' }) };
      guards.QF2 = A.act(f, { base: A.idle(45, { base: b, kinds: ['hitch', 'shiftFoot'], energy: .7, carry: 'R' }),
        beats: [{ at: ts(35), wind: P.shieldBrace, hit: up, anticipation: 7, top: 1, strike: 3, hold: 9, settle: 12, show: false, then: A.carryArm(f, P.ready, 'guard') }] });
    }
    {
      const f = cast.QF3, P = A.posesFor(f), b = P.shoulderArms;
      const up = UPout('QF3', .28);
      guards.QF3 = A.act(f, { base: A.idle(52, { base: b, kinds: ['reseat', 'glance'], energy: .7, carry: 'R' }),
        beats: [{ at: ts(26), wind: P.shoulderArms, hit: up, anticipation: 5, top: 1, strike: 3, hold: 12, settle: 12, show: false, then: { ...P.challenge, headYaw: -.1 } }] });
    }
    {
      const f = cast.QF4, P = A.posesFor(f), b = P.crouchReady;
      const up = { ...P.heroStand, ...A.reach(f, P.heroStand, { side: 'R', toward: [.2, 1, .14], extend: 1, blade: 'arm' }) };
      guards.QF4 = A.act(f, { base: A.idle(59, { base: b, kinds: ['lookDown', 'adjust'], energy: .7, carry: 'R' }),
        beats: [{ at: ts(41), wind: P.crouchReady, hit: up, anticipation: 7, top: 1, strike: 3, hold: 8, settle: 6, show: false, then: P.heroStand }] });
    }
    return { armAt, guards, marks, yaw, PH };
  },
  cam(ctx, f, t) {
    const k = f / 59, L2 = (a, b) => a + (b - a) * k;
    return { pos: ctx.v(L2(-20.13, -20.15), ctx.GY + .55, L2(5.16, 4.86)), look: ctx.v(L2(-27.5, -27.36), ctx.GY + 2.5, L2(0, -.19)), fov: 40, roll: 0 };
  },
  pose(ctx, f, s, st) {
    ctx.rideHaldor(s, st.armAt(f));
    if (f >= 22 && f <= 30) ctx.horse.HALDOR.neck.rotation.x += -.15 * Math.sin(PI * (f - 22) / 8);
    for (const n of ['QF1', 'QF2', 'QF3', 'QF4']) {
      const m = st.marks[n];
      ctx.stand(n, { x: m[0], z: m[1], yaw: st.yaw }, st.guards[n](s), s);
    }
  },
  faces: [
    { f: 0, who: 'HALDOR', emotion: 'resolve', snap: true }, { f: 12, who: 'HALDOR', emotion: 'fury' },
    { f: 18, who: 'HALDOR', emotion: 'shout', blink: false }, { f: 32, who: 'HALDOR', emotion: 'fury' },
    { f: 35, who: 'HALDOR', emotion: 'fury' }, { f: 44, who: 'HALDOR', emotion: 'shout', look: [12, 3 + 1.6, 0] },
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
