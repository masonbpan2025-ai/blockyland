// R02 · S03 `order` · Haldor's order; his four guards answer (BENCH_ANNOTATED.md R02).
import { line, leftArm } from '../util.js';
const RAID = g => [12, g + 1.6, 0];
export default {
  id: 'R02', figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'], focus: { behind: 9 },
  setup(ctx) {
    const { A } = ctx, H = ctx.cast.HALDOR, PH = A.posesFor(H);
    const LOW = { lean: 0, ...A.reach(H, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }) };
    const WIND = A.cockArm(H, { lean: .03, twist: -.12 }, [.25, .85, .35], { from: [.5, -.72, -.5], extend: .72 });
    const UP = { lean: -.05, twist: .06, ...A.reach(H, { lean: -.05, twist: .06 }, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) };
    const ROUND = { lean: 0, twist: .1, ...A.reach(H, { lean: 0, twist: .1 }, { side: 'R', toward: [.8, .3, .35], extend: .96, blade: 'arm' }) };
    // (the plan's [.04, .03, 1] put his fist over his own face from this lens, 0.5-1.8 degrees from it; 30 degrees to his left, still at
    //  the raiders' host, keeps it 2.5 degrees off: beside the face, not on it)
    const LEVEL = A.pointArm(H, { lean: .12, twist: .08 }, [-.6, .03, 1]);
    const H_ = { LOW, WIND, UP, ROUND, LEVEL };
    const marks = { QF1: [-28.77, 2.16], QF2: [-28.45, .92], QF3: [-26.52, -.96], QF4: [-26.13, -2.22] };
    const at = f => ctx.shot.planAt + f / 30, acts = {};
    const spec = {
      QF1: P => ({ base: A.addPose(P.heroStand, { hips: [0, 0, -.02] }), kinds: ['glance', 'shiftFoot'],
        beat: B => ({ at: at(30), wind: P.ready, hit: { ...B.UP(.16), ...leftArm(P.shieldHigh) }, hold: 30 }) }),
      QF2: (P, fig) => ({ base: P.shieldBrace, kinds: ['hitch', 'shiftFoot'],
        beat: B => ({ at: at(35), wind: P.shieldBrace, hit: B.UPH(.16), anticipation: 7, hold: 9, then: A.carryArm(fig, P.ready, 'guard') }) }),
      QF3: P => ({ base: P.shoulderArms, kinds: ['reseat', 'glance'],
        beat: B => ({ at: at(26), wind: P.shoulderArms, hit: B.UP(.28), hold: 12, then: { ...P.challenge, headYaw: (P.challenge.headYaw ?? 0) - .1 } }) }),
      QF4: P => ({ base: P.crouchReady, kinds: ['lookDown', 'adjust'],
        beat: B => ({ at: at(41), wind: P.crouchReady, hit: B.UPH(.2), anticipation: 7, hold: 8, settle: 6, then: P.heroStand }) }),
    };
    ['QF1', 'QF2', 'QF3', 'QF4'].forEach((name, i) => {
      const k = i + 1, fig = ctx.cast[name], P = A.posesFor(fig);
      const B = {
        UP: out => ({ ...P.commandRaise, ...A.reach(fig, P.commandRaise, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) }),
        UPH: out => ({ ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) }),
      };
      const sp = spec[name](P, fig), base = A.idle(31 + 7 * k, { base: sp.base, kinds: sp.kinds, energy: .7, carry: 'R' });
      const beat = { anticipation: 5, top: 1, strike: 3, hold: 10, settle: 12, show: false, ...sp.beat(B) };
      acts[name] = A.act(fig, { base, beats: [beat] });
    });
    const st = { H: H_, marks, acts };
    return st;
  },
  cam(ctx, f) {
    return { pos: line(ctx, [-20.13, .55, 5.16], [-20.15, .55, 4.86], 59, f), look: line(ctx, [-27.5, 2.5, 0], [-27.36, 2.5, -.19], 59, f), fov: 40, roll: 0 };
  },
  pose(ctx, f, s, st) {
    const { A } = ctx, fig = ctx.cast.HALDOR, H = st.H, sm = ctx.smooth, bl = (a, b, k) => A.blendPose(a, b, k, fig, true);
    const easeOut = (a, b, x) => { const k = ctx.clamp((x - a) / (b - a)); return 1 - (1 - k) * (1 - k); };
    let arm;
    if (f < 7) arm = H.LOW;
    else if (f < 15) arm = bl(H.LOW, H.WIND, sm(7, 15, f));
    else if (f < 18) arm = bl(H.WIND, H.UP, easeOut(15, 18, f));
    else if (f < 31) { const u = Math.max(0, s - (ctx.shot.planAt + 19 / 30)); arm = { ...H.UP, armR: [H.UP.armR[0] + .02 * Math.sin(14 * u), H.UP.armR[1] + .02 * Math.cos(14 * u)] }; }
    else if (f < 39) arm = bl(H.UP, H.ROUND, sm(31, 39, f));
    else if (f < 44) arm = H.ROUND;
    else if (f < 47) arm = bl(H.ROUND, H.LEVEL, easeOut(44, 47, f));
    else arm = H.LEVEL;
    ctx.rideHaldor(s, arm);
    if (f >= 22 && f <= 30) ctx.horse.HALDOR.neck.rotation.x += -.15 * Math.sin(Math.PI * (f - 22) / 8);
    for (const name of ['QF1', 'QF2', 'QF3', 'QF4']) { const [x, z] = st.marks[name]; ctx.stand(name, { x, z, yaw: ctx.yawOf(90) }, st.acts[name](s), s); }
  },
  faces(ctx) {
    const G = ctx.GY;
    return [
      { f: 0, who: 'HALDOR', emotion: 'resolve', snap: true, look: RAID(G) }, { f: 12, who: 'HALDOR', emotion: 'fury' },
      { f: 18, who: 'HALDOR', emotion: 'shout', blink: false }, { f: 31, who: 'HALDOR', emotion: 'shout' }, { f: 35, who: 'HALDOR', emotion: 'fury' },
      { f: 44, who: 'HALDOR', emotion: 'shout', look: RAID(G) },
      { f: 0, who: 'QF1', emotion: 'notice', snap: true, look: 'HALDOR' }, { f: 26, who: 'QF1', emotion: 'fury' }, { f: 31, who: 'QF1', emotion: 'shout' },
      { f: 45, who: 'QF1', emotion: 'resolve', look: RAID(G) },
      { f: 0, who: 'QF2', emotion: 'resolve', snap: true, look: RAID(G) }, { f: 24, who: 'QF2', emotion: 'resolve', look: 'HALDOR' },
      { f: 35, who: 'QF2', emotion: 'shout' }, { f: 50, who: 'QF2', emotion: 'fury', look: RAID(G) },
      { f: 0, who: 'QF3', emotion: 'notice', snap: true, look: 'HALDOR' }, { f: 22, who: 'QF3', emotion: 'notice', look: RAID(G) },
      { f: 24, who: 'QF3', emotion: 'shout' }, { f: 39, who: 'QF3', emotion: 'fury' },
      { f: 0, who: 'QF4', emotion: 'doubt', snap: true }, { f: 27, who: 'QF4', emotion: 'notice', look: 'HALDOR' },
      { f: 41, who: 'QF4', emotion: 'resolve', look: RAID(G) }, { f: 48, who: 'QF4', emotion: 'shout' },
    ];
  },
};
