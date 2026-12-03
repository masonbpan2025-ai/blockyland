// R02 · S03 `order` · plan 3.70-5.70 s · 60 frames · Haldor's order; his four guards answer.
// Model: CROWD_SHOTS S3 + BODY_ACTING S3. The lens and the arm poses are BENCH_ANNOTATED.md's R02 block.
const PI = Math.PI;
const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const out = k => 1 - (1 - Math.min(1, Math.max(0, k))) ** 2;   // ease out: fast then slow
const L = (a, b, k) => a + (b - a) * k;

export default {
  id: 'R02',
  figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'],
  focus: { behind: 9 },
  setup(ctx) {
    const A = ctx.A;
    const fig = ctx.cast.HALDOR;
    const P = A.posesFor(fig);
    // Haldor's four arm poses, each spread over its own base
    const LOW = A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] });
    const WIND = A.cockArm(fig, { lean: .03, twist: -.12 }, [.25, .85, .35], { from: [.5, -.72, -.5], extend: .72 });
    const UP = A.reach(fig, { lean: -.05, twist: .06 }, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' });
    const ROUND = A.reach(fig, { lean: 0, twist: .1 }, { side: 'R', toward: [.8, .3, .35], extend: .96, blade: 'arm' });
    const LEVEL = A.pointArm(fig, { lean: .12, twist: .08 }, [.04, .03, 1]);
    // the guards: their own fitted poses, their bases and their idles
    const G = {};
    const spec = [
      { name: 'QF1', x: -28.77, z: 2.16, seed: 38, kinds: ['glance', 'shiftFoot'], at: 30,
        base: P1 => A.addPose(P1.heroStand, { hips: [0, 0, -.02] }),
        beat: (P1, f1) => ({ wind: P1.ready, hit: { ...up(P1, f1, .16), armL: P1.shieldHigh.armL, elbowL: P1.shieldHigh.elbowL, wristL: P1.shieldHigh.wristL }, hold: 30 }) },
      { name: 'QF2', x: -28.45, z: .92, seed: 45, kinds: ['hitch', 'shiftFoot'], at: 35,
        base: P1 => P1.shieldBrace,
        beat: (P1, f1) => ({ wind: P1.shieldBrace, hit: up(P1, f1, .16, P1.heroStand), anticipation: 7, hold: 9, settle: 6, to: A.carryArm(f1, P1.ready, 'guard') }) },
      { name: 'QF3', x: -26.52, z: -.96, seed: 52, kinds: ['reseat', 'glance'], at: 26,
        base: P1 => P1.shoulderArms,
        beat: (P1, f1) => ({ wind: P1.shoulderArms, hit: up(P1, f1, .28), hold: 12, to: A.addPose(P1.challenge, { headYaw: -.1 }) }) },
      { name: 'QF4', x: -26.13, z: -2.22, seed: 59, kinds: ['lookDown', 'adjust'], at: 41,
        base: P1 => P1.crouchReady,
        beat: (P1, f1) => ({ wind: P1.crouchReady, hit: up(P1, f1, .2, P1.heroStand), anticipation: 7, hold: 8, settle: 6, to: P1.heroStand }) },
    ];
    function up(P1, f1, o, base = P1.commandRaise) {
      return { ...base, ...A.reach(f1, base, { side: 'R', toward: [o, 1, .14], extend: 1, blade: 'arm' }) };
    }
    for (const s of spec) {
      const f1 = ctx.cast[s.name], P1 = A.posesFor(f1);
      const b = s.beat(P1, f1);
      const base = A.idle(s.seed, { base: s.base(P1), kinds: s.kinds, energy: .7, carry: 'R' });
      G[s.name] = {
        x: s.x, z: s.z, at: s.at, P: P1,
        act: A.act(f1, { base, beats: [{ at: ctx.shot.planAt + s.at / 30, wind: b.wind, hit: b.hit, anticipation: 5, top: 1, strike: 3, hold: 10, settle: 12, show: false, ...b }] }),
      };
    }
    return { LOW, WIND, UP, ROUND, LEVEL, G };
  },
  cam(ctx, f) {
    const k = f / 59;
    return {
      pos: ctx.v(L(-20.13, -20.15, k), ctx.GY + .55, L(5.16, 4.86, k)),
      look: ctx.v(L(-27.50, -27.36, k), ctx.GY + 2.5, L(0.00, -0.19, k)),
      fov: 40, roll: 0,
    };
  },
  pose(ctx, f, s, st) {
    const A = ctx.A, fig = ctx.cast.HALDOR, { LOW, WIND, UP, ROUND, LEVEL, G } = st;
    // Haldor's arm: low -> wind -> straight up (f15-f18, ease out), held alive, round (f31-f39), levelled (f44-f47)
    let q;
    if (f < 7) q = LOW;
    else if (f < 15) q = A.blendPose(LOW, WIND, smooth(7, 15, f), fig, true);
    else if (f < 18) q = A.blendPose(WIND, UP, out((f - 15) / 3), fig, true);
    else if (f < 31) {
      const u = (f - 19) / 30;
      q = A.addPose(UP, { armR: [0.02 * Math.sin(14 * u), 0.02 * Math.cos(14 * u)] });
    } else if (f < 39) q = A.blendPose(UP, ROUND, smooth(31, 39, f), fig, true);
    else if (f < 44) q = ROUND;
    else if (f < 47) q = A.blendPose(ROUND, LEVEL, out((f - 44) / 3), fig, true);
    else q = LEVEL;
    ctx.rideHaldor(s, q);
    if (f >= 22 && f <= 30) ctx.horse.HALDOR.neck.rotation.x -= 0.15 * Math.sin(PI * (f - 22) / 8);
    for (const name of ['QF1', 'QF2', 'QF3', 'QF4']) {
      const g = G[name];
      ctx.stand(name, { x: g.x, z: g.z, yaw: ctx.yawOf(90) }, g.act(s), s);
    }
  },
  faces: [
    { f: 0, who: 'HALDOR', emotion: 'resolve', snap: true },
    { f: 12, who: 'HALDOR', emotion: 'fury' },
    { f: 18, who: 'HALDOR', emotion: 'shout', blink: false },
    { f: 31, who: 'HALDOR', emotion: 'shout' },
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
