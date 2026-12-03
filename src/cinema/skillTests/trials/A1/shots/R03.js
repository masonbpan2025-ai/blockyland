// R03 · S07 `firstVolley` · the captain's arm comes down; four archers loose (BENCH_ANNOTATED.md R03).
const MK = {
  CAP: { x: -50.81, z: 28.38 },
  AR1: { x: -50.30, z: 27.32, b: 359, kneel: true, k: 0 },
  AR2: { x: -49.71, z: 26.33, b: 0, kneel: false, k: 1 },
  AR3: { x: -48.88, z: 25.58, b: 0, kneel: true, k: 2 },
  AR4: { x: -48.35, z: 24.66, b: 1, kneel: false, k: 3 },
};
const STAND = { footL: [-.2, -.03, 0], footR: [.2, .03, 0], hips: [0, 0, .04] };
const KNEEL = { footL: [-.17, -.2, 0], footR: [.19, .12, 0], hips: [0, -.03, .44] };
const ARS = ['AR1', 'AR2', 'AR3', 'AR4'];
export default {
  id: 'R03', figs: ['CAP', 'AR1', 'AR2', 'AR3', 'AR4'], focus: { behind: 9, keepBehind: 5.5 }, arrows: { bows: true }, look: { expose: true },
  hide: () => ['qiArch2:3', 'qiArch2:11', 'qiArch2:4', 'qiArch2:5', 'qiArch2:6', 'qiArch2:7', 'qiArch2:12', 'qiArch2:13', 'qiArch2:14', 'qiArch2:15'],
  setup(ctx) {
    const { A, AR, GY } = ctx;
    ctx.skipArrows(a => ['qiArch2:6', 'qiArch2:14', 'qiArch2:7', 'qiArch2:15'].includes(a.by) && a.t0 < 12.4);
    const R1 = AR.rankOrder(4, { order: 10.40, react: [.2, .5], since: 8.40, seed: 11 }).sort((a, b) => a.release - b.release);
    const slotOf = { AR2: R1[0], AR3: R1[1], AR1: R1[2], AR4: R1[3] };
    const D2R = Math.PI / 180, aim = [12.15, 25.92], seqs = {}, body = {};
    for (const name of ARS) {
      const m = MK[name], k = m.k, fig = ctx.cast[name];
      const archer = AR.createArcher(fig, { hand: 'R', root: fig.parent, cheek: .05, pose: ctx.poser(name) });
      const brg = ctx.bearingTo([m.x, m.z], aim) * D2R, up = (40 + 1.1 * k) * D2R, L = 45;
      const SKY = ctx.v(m.x + Math.sin(brg) * Math.cos(up) * L, GY + 1.5 + Math.sin(up) * L, m.z - Math.cos(brg) * Math.cos(up) * L);
      const r = A.resolve(fig, { x: m.x, z: m.z, yaw: ctx.yawOf(m.b), y: GY }, m.kneel ? KNEEL : STAND);
      body[name] = s => ({ ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: GY,
        lean: (m.kneel ? .05 : 0) + [.05, -.07, .1, -.03][k] + .012 * Math.sin(1.7 * s + k),
        tilt: [.03, -.05, -.02, .06][k] + .01 * Math.sin(1.3 * s + 2 * k), spine: -.012 * Math.sin(2.3 * s + 3.3 * k) });
      const slot = slotOf[name];
      seqs[name] = archer.shots([{ release: slot.release, speed: 50, arc: 'low', target: SKY, beats: { ...slot.beats }, bodyAt: body[name], then: 'lower' }]);
      ctx.log(name, 'release', slot.release.toFixed(3), 'sky', [SKY.x, SKY.y, SKY.z].map(x => +x.toFixed(1)));
    }
    AR.solveShots(ARS.map(n => seqs[n]));
    const fig = ctx.cast.CAP, P = A.posesFor(fig);
    const UP = { ...P.commandRaise, ...A.reach(fig, P.commandRaise, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) };
    const FWD = { ...A.pointArm(fig, P.heroStand, [-.2, -.14, .97]), lean: .12, twist: .22, headYaw: -.1 };
    const REST = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .97, blade: [.4, -.35, .85] }) };
    const idle = A.idle(13, { base: P.heroStand, kinds: ['glance'], energy: .5, alive: 1.2, arms: .3, carry: 'R' });
    const cap = A.act(fig, { base: s => (s < 10.37 ? UP : idle(s)), beats: [{ at: 10.4667, wind: UP, hit: FWD, anticipation: 2, top: 0, strike: 3, hold: 10, settle: 18, then: REST, show: false }] });
    return { seqs, body, cap };
  },
  cam(ctx, f) {
    const k = Math.min(1, Math.max(0, f / 41));
    return { pos: ctx.v(-45.32 - .11 * k, ctx.GY + 1.45, 29.56 - .08 * k), look: ctx.v(-49.57, ctx.GY + 1.72, 26.37), fov: 47, roll: -.02 }   // (look 0.3 m left and 0.12 m up of the plan's, fov 47 for 44: the captain stood half cut at the left edge on cycle 1, his raised sword's tip out of the top on cycle 2)
    ;;
  },
  pose(ctx, f, s, st) {
    ctx.stand('CAP', { x: MK.CAP.x, z: MK.CAP.z, yaw: ctx.yawOf(104) }, st.cap(s), s);
    for (const name of ARS) {
      const seq = st.seqs[name]; seq.at(s, st.body[name](s));
      const sh = seq.list[0]; if (s > sh.release + .5) { sh.mesh.visible = false; if (sh.streak) sh.streak.visible = false; }
    }
  },
  faces(ctx) {
    const SKY = [-15, ctx.GY + 32, 26];
    return [
      { f: 0, who: 'CAP', emotion: 'fury', snap: true }, { f: 9, who: 'CAP', emotion: 'shout', blink: false }, { f: 16, who: 'CAP', emotion: 'shout' },
      { f: 26, who: 'CAP', emotion: 'notice', look: SKY },
      { f: 0, who: 'AR1', emotion: 'fury', snap: true, look: SKY, blink: false }, { f: 30, who: 'AR1', emotion: 'notice' },
      { f: 0, who: 'AR2', emotion: 'notice', snap: true, look: SKY }, { f: 6, who: 'AR2', emotion: 'fury', blink: false }, { f: 28, who: 'AR2', emotion: 'notice' },
      { f: 0, who: 'AR3', emotion: 'fury', snap: true, look: SKY, blink: false }, { f: 29, who: 'AR3', emotion: 'notice' }, { f: 36, who: 'AR3', emotion: 'resolve' },
      { f: 0, who: 'AR4', emotion: 'fury', snap: true, look: SKY, blink: false }, { f: 27, who: 'AR4', emotion: 'shout' }, { f: 34, who: 'AR4', emotion: 'notice' },
    ];
  },
};
