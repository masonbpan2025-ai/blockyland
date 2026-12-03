// R02 · S03 `order` · Haldor's order; his four guards answer (BENCH_ANNOTATED.md R02).
import { leftArm, easeOut } from '../lib.js';
const M = { QF1: [-28.77, 2.16], QF2: [-28.45, 0.92], QF3: [-26.52, -0.96], QF4: [-26.13, -2.22] };
export default {
  id: 'R02', figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'], focus: { behind: 9 },
  setup(ctx) {
    const { A } = ctx, fig = ctx.cast.HALDOR;
    const H = {
      LOW: { lean: 0, ...A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }) },
      WIND: A.cockArm(fig, { lean: .03, twist: -.12 }, [.25, .85, .35], { from: [.5, -.72, -.5], extend: .72 }),
      UP: { lean: -.05, twist: .06, ...A.reach(fig, { lean: -.05, twist: .06 }, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) },
      ROUND: { lean: 0, twist: .1, ...A.reach(fig, { lean: 0, twist: .1 }, { side: 'R', toward: [.8, .3, .35], extend: .96, blade: 'arm' }) },
      LEVEL: A.pointArm(fig, { lean: .12, twist: .08 }, [.04, .03, 1]),
    };
    const at = f => ctx.shot.planAt + f / 30;
    const guards = {};
    const spec = {
      QF1: { base: P => ({ ...P.heroStand, hips: [0, 0, -.02] }), kinds: ['glance', 'shiftFoot'] },
      QF2: { base: P => P.shieldBrace, kinds: ['hitch', 'shiftFoot'] },
      QF3: { base: P => P.shoulderArms, kinds: ['reseat', 'glance'] },
      QF4: { base: P => P.crouchReady, kinds: ['lookDown', 'adjust'] },
    };
    [1, 2, 3, 4].forEach(k => {
      const name = 'QF' + k, g = ctx.cast[name], P = A.posesFor(g), base = spec[name].base(P);
      const UP = (out, from = P.commandRaise) => ({ ...from, ...A.reach(g, from, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
      const B = { anticipation: 5, top: 1, strike: 3, hold: 10, settle: 12, show: false };
      let beat;
      if (k === 1) beat = { ...B, at: at(30), wind: P.ready, hit: { ...UP(.16), ...leftArm(P.shieldHigh) }, hold: 30 };
      if (k === 2) beat = { ...B, at: at(35), wind: P.shieldBrace, hit: UP(.16, P.heroStand), anticipation: 7, hold: 9, then: A.carryArm(g, P.ready, 'guard') };
      if (k === 3) beat = { ...B, at: at(26), wind: P.shoulderArms, hit: UP(.28), hold: 12, then: { ...P.challenge, headYaw: -.1 } };
      if (k === 4) beat = { ...B, at: at(41), wind: P.crouchReady, hit: UP(.2, P.heroStand), anticipation: 7, hold: 8, settle: 6, then: P.heroStand };
      guards[name] = A.act(g, { base: A.idle(31 + 7 * k, { base, kinds: spec[name].kinds, energy: .7, carry: 'R' }), beats: [beat] });
    });
    return { H, guards };
  },
  cam(ctx, f, t) {
    const k = Math.min(1, Math.max(0, f / 59));
    return { pos: ctx.v(-20.13 + (-20.15 + 20.13) * k, ctx.GY + .55, 5.16 + (4.86 - 5.16) * k),
      look: ctx.v(-27.5 + (.14) * k, ctx.GY + 2.5, 0 - .19 * k), fov: 40, roll: 0 };
  },
  pose(ctx, f, s, st) {
    const { A, smooth } = ctx, fig = ctx.cast.HALDOR, H = st.H, bl = (a, b, k) => A.blendPose(a, b, k, fig, true);
    let arm;
    if (f < 7) arm = H.LOW;
    else if (f < 15) arm = bl(H.LOW, H.WIND, smooth(7, 15, f));
    else if (f < 18) arm = bl(H.WIND, H.UP, easeOut((f - 15) / 3));
    else if (f < 31) { const u = Math.max(0, s - (ctx.shot.planAt + 19 / 30)), a = H.UP.armR; arm = Array.isArray(a) ? { ...H.UP, armR: [a[0] + .02 * Math.sin(14 * u), a[1] + .02 * Math.cos(14 * u), ...a.slice(2)] } : H.UP; }
    else if (f < 39) arm = bl(H.UP, H.ROUND, smooth(31, 39, f));
    else if (f < 44) arm = H.ROUND;
    else if (f < 47) arm = bl(H.ROUND, H.LEVEL, easeOut((f - 44) / 3));
    else arm = H.LEVEL;
    ctx.rideHaldor(s, arm);
    if (f >= 22 && f <= 30) ctx.horse.HALDOR.neck.rotation.x += -.15 * Math.sin(Math.PI * (f - 22) / 8);
    for (const name of ['QF1', 'QF2', 'QF3', 'QF4']) ctx.stand(name, { x: M[name][0], z: M[name][1], yaw: ctx.yawOf(90) }, st.guards[name](s), s);
  },
  faces(ctx) {
    const R = [12, ctx.GY + 1.6, 0];
    return [
      { f: 0, who: 'HALDOR', emotion: 'resolve', snap: true, look: [12, 4.6, 6] },
      { f: 12, who: 'HALDOR', emotion: 'fury' },
      { f: 18, who: 'HALDOR', emotion: 'shout', blink: false },
      { f: 35, who: 'HALDOR', emotion: 'fury' },
      { f: 44, who: 'HALDOR', emotion: 'shout', look: R },
      { f: 0, who: 'QF1', emotion: 'notice', snap: true, look: 'HALDOR' },
      { f: 26, who: 'QF1', emotion: 'fury' }, { f: 31, who: 'QF1', emotion: 'shout' }, { f: 45, who: 'QF1', emotion: 'resolve', look: R },
      { f: 0, who: 'QF2', emotion: 'resolve', snap: true, look: R }, { f: 24, who: 'QF2', emotion: 'resolve', look: 'HALDOR' },
      { f: 35, who: 'QF2', emotion: 'shout' }, { f: 50, who: 'QF2', emotion: 'fury', look: R },
      { f: 0, who: 'QF3', emotion: 'notice', snap: true, look: 'HALDOR' }, { f: 22, who: 'QF3', emotion: 'notice', look: R },
      { f: 24, who: 'QF3', emotion: 'shout' }, { f: 39, who: 'QF3', emotion: 'fury' },
      { f: 0, who: 'QF4', emotion: 'doubt', snap: true }, { f: 27, who: 'QF4', emotion: 'notice', look: 'HALDOR' },
      { f: 41, who: 'QF4', emotion: 'resolve', look: R }, { f: 48, who: 'QF4', emotion: 'shout' },
    ];
  },
};
