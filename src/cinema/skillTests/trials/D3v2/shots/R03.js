// R03 · S07 `firstVolley` · 42 frames · the captain's arm comes down; four archers loose (model: ARCHERY S3 order).
// The rank spread 12 % about its middle, the bow in the RIGHT hand (the lens stands south of archers who shoot east), the
// releases in a ripple from rankOrder, the arrows streaking up out of the top of the picture.
import { rankOrder } from '../../../../cineArchery.js';

const SK = [
  { x: -50.42, z: 27.50, kneel: true, yaw: 359, lean: .05, tilt: .03, spine: 0 },   // AR1
  { x: -49.76, z: 26.39, kneel: false, yaw: 0, lean: -.07, tilt: -.05, spine: 0 },  // AR2
  { x: -48.83, z: 25.55, kneel: true, yaw: 0, lean: .10, tilt: -.02, spine: 0 },    // AR3
  { x: -47.90, z: 23.94, kneel: false, yaw: 1, lean: -.03, tilt: .06, spine: 0 },   // AR4
];
const TARGET = [12.15, 25.92];

export default {
  id: 'R03',
  figs: ['CAP', 'AR1', 'AR2', 'AR3', 'AR4'],
  focus: { behind: 9, keepBehind: 5.5 },
  arrows: { bows: true },
  look: { expose: true },
  hide() { return ['qiArch2:2', 'qiArch2:3', 'qiArch2:4', 'qiArch2:5', 'qiArch2:6', 'qiArch2:7', 'qiArch2:11', 'qiArch2:12', 'qiArch2:13', 'qiArch2:14', 'qiArch2:15']; },
  setup(ctx) {
    const A = ctx.A, AR = ctx.AR;
    const CAP = ctx.cast.CAP, P = A.posesFor(CAP);
    const UP = { ...P.commandRaise, ...A.reach(CAP, P.commandRaise, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) };
    const FWD = { ...A.pointArm(CAP, P.heroStand, [-.2, -.14, .97]), lean: .12, twist: .22, headYaw: -.1 };
    const REST = { ...P.heroStand, ...A.reach(CAP, P.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .85, blade: [.4, -.35, .85] }) };
    const idle = A.idle(13, { base: P.heroStand, kinds: ['glance'], energy: .5, alive: 1.2, arms: .3, carry: 'R' });
    const cap = A.act(CAP, { base: s => (s < 10.37 ? UP : idle(s)), beats: [{ at: 10.4667, wind: UP, hit: FWD, anticipation: 2, top: 0, strike: 3, hold: 10, settle: 18, then: REST, show: false }] });

    const rank = rankOrder(4, { order: 10.40, react: [.2, .5], since: 8.40, seed: 11 }).sort((a, b) => a.release - b.release);
    const slots = { AR2: rank[0], AR3: rank[1], AR1: rank[2], AR4: rank[3] };
    const archers = {}, bodies = {}, seqs = [], shotOf = {};
    for (let k = 1; k <= 4; k++) {
      const name = `AR${k}`, fig = ctx.cast[name], m = SK[k - 1];
      const stance = m.kneel
        ? { footL: [-.17, -.2, 0], footR: [.19, .12, 0], hips: [0, -.03, .44] }
        : { footL: [-.2, -.03, 0], footR: [.2, .03, 0], hips: [0, 0, .04] };
      const r = A.resolve(fig, { x: m.x, z: m.z, yaw: ctx.yawOf(m.yaw), y: ctx.GY }, stance);
      bodies[name] = s => ({
        ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: ctx.GY,
        lean: m.lean + .012 * Math.sin(1.7 * s + k), tilt: m.tilt + .01 * Math.sin(1.3 * s + 2 * k), spine: -.012 * Math.sin(2.3 * s + 3.3 * k),
      });
      const archer = AR.createArcher(fig, { hand: 'R', root: fig.parent, cheek: .05, pose: ctx.poser(name) });
      archers[name] = archer;
      const up = (40 + 1.1 * (k - 1)) * Math.PI / 180, dx = TARGET[0] - m.x, dz = TARGET[1] - m.z, n = Math.hypot(dx, dz), D = 45;
      const sky = ctx.v(m.x + dx / n * D * Math.cos(up), ctx.GY + 1.5 + D * Math.sin(up), m.z + dz / n * D * Math.cos(up));
      const slot = slots[name], seq = archer.shots([{ release: slot.release, speed: 50, arc: 'low', target: sky, beats: { ...slot.beats }, bodyAt: bodies[name], then: 'lower' }]);
      seqs.push(seq); shotOf[name] = seq.list[0];
    }
    AR.solveShots(seqs);
    ctx.skipArrows(a => ['qiArch2:6', 'qiArch2:14', 'qiArch2:7', 'qiArch2:15'].includes(a.by) && a.t0 < 12.4);
    return { cap, archers, bodies, seqs, shotOf, P };
  },
  cam(ctx, f, t) {
    const k = f / 41;
    return {
      pos: ctx.v(-45.32 + (-45.43 + 45.32) * k, ctx.GY + 1.45, 29.56 + (29.48 - 29.56) * k),
      look: ctx.v(-49.38, ctx.GY + 1.6, 26.14), fov: 50, roll: -0.02,
    };
  },
  pose(ctx, f, s, st) {
    ctx.stand('CAP', { x: -52.35, z: 28.38, yaw: ctx.yawOf(104) }, st.cap(s), s);
    for (let k = 1; k <= 4; k++) {
      const name = `AR${k}`, seq = st.seqs[k - 1], q = st.bodies[name](s);
      seq.at(s, q);
      const shot = st.shotOf[name];
      if (s >= shot.release + .5) { shot.mesh.visible = false; if (shot.streak) shot.streak.visible = false; }
    }
  },
  faces: [
    { f: 0, who: 'CAP', emotion: 'fury', snap: true },
    { f: 9, who: 'CAP', emotion: 'shout', blink: false },
    { f: 26, who: 'CAP', emotion: 'notice', look: [-15, 3 + 32, 26] },
    { f: 0, who: 'AR1', emotion: 'fury', snap: true, look: [-15, 3 + 32, 26], blink: false },
    { f: 30, who: 'AR1', emotion: 'notice' },
    { f: 0, who: 'AR2', emotion: 'notice', snap: true, look: [-15, 3 + 32, 26] },
    { f: 6, who: 'AR2', emotion: 'fury', blink: false },
    { f: 28, who: 'AR2', emotion: 'notice' },
    { f: 0, who: 'AR3', emotion: 'fury', snap: true, look: [-15, 3 + 32, 26], blink: false },
    { f: 29, who: 'AR3', emotion: 'notice' },
    { f: 36, who: 'AR3', emotion: 'resolve' },
    { f: 0, who: 'AR4', emotion: 'fury', snap: true, look: [-15, 3 + 32, 26], blink: false },
    { f: 27, who: 'AR4', emotion: 'shout' },
    { f: 34, who: 'AR4', emotion: 'notice' },
  ],
};
