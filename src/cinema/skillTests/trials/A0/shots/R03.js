// R03 · S07 `firstVolley` · the captain's arm comes down; four archers loose (BENCH_ANNOTATED.md R03).
import { line } from '../util.js';
const ARCH = [
  { name: 'AR1', m: [-50.30, 27.32], face: 359, kneel: true },
  { name: 'AR2', m: [-49.71, 26.33], face: 0, kneel: false },
  { name: 'AR3', m: [-48.88, 25.58], face: 0, kneel: true },
  { name: 'AR4', m: [-48.35, 24.66], face: 1, kneel: false },
];
const STAND = { footL: [-.2, -.03, 0], footR: [.2, .03, 0], hips: [0, 0, .04] };
const KNEEL = { footL: [-.17, -.2, 0], footR: [.19, .12, 0], hips: [0, -.03, .44] };
const CAPM = [-50.81, 28.38];
export default {
  id: 'R03', figs: ['CAP', 'AR1', 'AR2', 'AR3', 'AR4'], focus: { behind: 9, keepBehind: 5.5 },
  arrows: { bows: true }, look: { expose: true },
  setup(ctx) {
    const { A, AR, GY } = ctx;
    ctx.skipArrows(a => ['qiArch2:6', 'qiArch2:14', 'qiArch2:7', 'qiArch2:15'].includes(a.by) && a.t0 < 12.4);
    const R1 = AR.rankOrder(4, { order: 10.40, react: [.2, .5], since: 8.40, seed: 11 }).slice().sort((a, b) => a.release - b.release);
    const slotOf = { AR2: R1[0], AR3: R1[1], AR1: R1[2], AR4: R1[3] };
    const raid = [12.15, 25.92], seqs = [], A_ = {};
    ARCH.forEach((a, k) => {
      const fig = ctx.cast[a.name], yaw = ctx.yawOf(a.face);
      const archer = AR.createArcher(fig, { hand: 'R', root: fig.parent, cheek: .05, pose: ctx.poser(a.name) });
      const r = A.resolve(fig, { x: a.m[0], z: a.m[1], yaw, y: GY }, a.kneel ? KNEEL : STAND);
      const body = s => ({ ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: GY,
        lean: (a.kneel ? .05 : 0) + [.05, -.07, .1, -.03][k] + .012 * Math.sin(1.7 * s + k),
        tilt: [.03, -.05, -.02, .06][k] + .01 * Math.sin(1.3 * s + 2 * k), spine: -.012 * Math.sin(2.3 * s + 3.3 * k) });
      const dx = raid[0] - a.m[0], dz = raid[1] - a.m[1], n = Math.hypot(dx, dz), el = (40 + 1.1 * k) * Math.PI / 180;
      const SKY = ctx.v(a.m[0] + dx / n * 45 * Math.cos(el), GY + 1.5 + 45 * Math.sin(el), a.m[1] + dz / n * 45 * Math.cos(el));
      const slot = slotOf[a.name];
      const seq = archer.shots([{ release: slot.release, speed: 50, arc: 'low', target: SKY, beats: { ...slot.beats }, bodyAt: body, then: 'lower' }]);
      seqs.push(seq); A_[a.name] = { seq, body, release: slot.release };
      ctx.log(a.name, 'release', +slot.release.toFixed(3), 'frame', +((slot.release - ctx.shot.planAt) * 30).toFixed(2));
    });
    AR.solveShots(seqs);
    // the captain
    const fig = ctx.cast.CAP, P = A.posesFor(fig);
    const UP = { ...P.commandRaise, ...A.reach(fig, P.commandRaise, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) };
    const FWD = { ...A.pointArm(fig, P.heroStand, [-.2, -.14, .97]), lean: .12, twist: .22, headYaw: -.1 };
    const REST = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .97, blade: [.4, -.35, .85] }) };
    const idle = A.idle(13, { base: P.heroStand, kinds: ['glance'], energy: .5, alive: 1.2, arms: .3, carry: 'R' });
    const upLive = s => A.addPose(UP, { armR: [.015 * Math.sin(9 * s), .015 * Math.cos(7 * s)], spine: -.02 * Math.sin(2.1 * s), lean: .01 * Math.sin(1.6 * s) });
    const cap = A.act(fig, { base: s => (s < 10.37 ? upLive(s) : idle(s)),
      beats: [{ at: 10.4667, wind: UP, hit: FWD, anticipation: 2, top: 0, strike: 3, hold: 10, settle: 18, then: REST, show: false }] });
    return { A_: A_, cap };
  },
  hide() { return ['qiArch2:4', 'qiArch2:5', 'qiArch2:6', 'qiArch2:7', 'qiArch2:12', 'qiArch2:13', 'qiArch2:14', 'qiArch2:15', 'qiArch2:11', 'qiArch2:3']; },
  cam(ctx, f) {
    return { pos: line(ctx, [-45.32, 1.45, 29.56], [-45.43, 1.45, 29.48], 41, f), look: ctx.v(-49.38, ctx.GY + 1.6, 26.14), fov: 49, roll: -.02 };
  },
  pose(ctx, f, s, st) {
    ctx.stand('CAP', { x: CAPM[0], z: CAPM[1], yaw: ctx.yawOf(104) }, st.cap(s), s);
    for (const a of ARCH) {
      const o = st.A_[a.name]; o.seq.at(s, o.body(s));
      if (s > o.release + .5) for (const sh of o.seq.list) { sh.mesh.visible = false; if (sh.streak) sh.streak.visible = false; }
    }
  },
  faces(ctx) {
    const SKY = [-15, ctx.GY + 32, 26];
    return [
      { f: 0, who: 'CAP', emotion: 'fury', snap: true }, { f: 9, who: 'CAP', emotion: 'shout', blink: false }, { f: 17, who: 'CAP', emotion: 'shout' },
      { f: 26, who: 'CAP', emotion: 'notice', look: SKY },
      { f: 0, who: 'AR1', emotion: 'fury', snap: true, look: SKY, blink: false }, { f: 30, who: 'AR1', emotion: 'notice' },
      { f: 0, who: 'AR2', emotion: 'notice', snap: true, look: SKY }, { f: 6, who: 'AR2', emotion: 'fury', blink: false }, { f: 28, who: 'AR2', emotion: 'notice' },
      { f: 0, who: 'AR3', emotion: 'fury', snap: true, look: SKY, blink: false }, { f: 29, who: 'AR3', emotion: 'notice' }, { f: 36, who: 'AR3', emotion: 'resolve' },
      { f: 0, who: 'AR4', emotion: 'fury', snap: true, look: SKY, blink: false }, { f: 27, who: 'AR4', emotion: 'shout', blink: false }, { f: 34, who: 'AR4', emotion: 'notice' },
    ];
  },
};
