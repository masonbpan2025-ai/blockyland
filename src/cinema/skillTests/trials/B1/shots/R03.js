// R03 · plan `firstVolley` · 42 frames · the captain's arm comes down; four archers loose (BENCH_ANNOTATED.md R03;
// ARCHERY S3 `order`). Written from HARNESS_API.md and the crew-1 order.

// K = [[f, [x, y, z]], ...] with y already ctx.GY + h; straight between keys.
const lerpKeys = (K, f) => { if (f <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (f <= K[i][0]) { const k = (f - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[i - 1][1].map((a, j) => a + (K[i][1][j] - a) * k); } return K[K.length - 1][1]; };

const STANDING = { footL: [-.2, -.03, 0], footR: [.2, .03, 0], hips: [0, 0, .04] };
const KNEELING = { footL: [-.17, -.2, 0], footR: [.19, .12, 0], hips: [0, -.03, .44] };
// the four archers: fig, mark, hips' bearing, stance, k (their order in the rank: AR1 kneels at the front-left)
const ARCHERS = [
  { n: 1, x: -50.30, z: 27.32, bearing: 359, kneel: true, k: 0 },
  { n: 2, x: -49.71, z: 26.33, bearing: 0, kneel: false, k: 1 },
  { n: 3, x: -48.88, z: 25.58, bearing: 0, kneel: true, k: 2 },
  { n: 4, x: -48.35, z: 24.66, bearing: 1, kneel: false, k: 3 },
];
const HIDE = ['qiArch2:3', 'qiArch2:4', 'qiArch2:5', 'qiArch2:6', 'qiArch2:7', 'qiArch2:11', 'qiArch2:12', 'qiArch2:13', 'qiArch2:14', 'qiArch2:15'];

export default {
  id: 'R03',
  figs: ['CAP', 'AR1', 'AR2', 'AR3', 'AR4'],
  focus: { behind: 9, keepBehind: 5.5 },
  arrows: { bows: true },
  look: { expose: true },
  hide() { return HIDE; },
  setup(ctx) {
    const A = ctx.A, AR = ctx.AR, GY = ctx.GY;
    ctx.skipArrows(a => ['qiArch2:6', 'qiArch2:14', 'qiArch2:7', 'qiArch2:15'].includes(a.by) && a.t0 < 12.4);

    // the captain: his sword arm up for the order, down and out at the raiders
    const CAP = ctx.cast.CAP, P = A.posesFor(CAP);
    const UP = { ...P.commandRaise, ...A.reach(CAP, P.commandRaise, { side: 'R', toward: [.05, 1, .12], extend: 1, blade: 'arm' }) };
    const FWD = { ...A.pointArm(CAP, P.heroStand, [-.2, -.14, .97]), lean: .12, twist: .22, headYaw: -.1 };
    const REST = { ...P.heroStand, ...A.reach(CAP, P.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .97, blade: [.4, -.35, .85] }) };
    const idle = A.idle(13, { base: P.heroStand, kinds: ['glance'], energy: .5, alive: 1.2, arms: .3, carry: 'R' });
    const cap = A.act(CAP, { base: s => (s < 10.37 ? UP : idle(s)), beats: [{ at: 10.4667, wind: UP, hit: FWD, anticipation: 2, top: 0, strike: 3, hold: 10, settle: 18, show: false, then: REST }] });

    // the rank: four releases after the captain's order, given to the archers in their order of release
    const R1 = AR.rankOrder(4, { order: 10.40, react: [.2, .5], since: 8.40, seed: 11 }).slice().sort((a, b) => a.release - b.release);
    const slotOf = { 1: R1[2], 2: R1[0], 3: R1[1], 4: R1[3] };   // slot 0 -> AR2, slot 1 -> AR3, slot 2 -> AR1, slot 3 -> AR4
    ctx.log('releases', [1, 2, 3, 4].map(n => `AR${n} ${slotOf[n].release.toFixed(3)}`).join(' '));

    const rank = {};
    for (const a of ARCHERS) {
      const fig = ctx.cast['AR' + a.n];
      const archer = AR.createArcher(fig, { hand: 'R', root: fig.parent, cheek: .05, pose: ctx.poser('AR' + a.n) });
      // where the arrow is aimed: high in the sky toward the raiders' south block
      const b = ctx.bearingTo([a.x, a.z], [12.15, 25.92]) * Math.PI / 180, e = (40 + 1.1 * a.k) * Math.PI / 180;
      const SKY = ctx.v(a.x + 45 * Math.cos(e) * Math.sin(b), GY + 1.5 + 45 * Math.sin(e), a.z - 45 * Math.cos(e) * Math.cos(b));
      if (a.n === 1) ctx.log('AR1 SKY', [SKY.x, SKY.y, SKY.z].map(v => +v.toFixed(2)), 'bearing', +ctx.bearingTo([a.x, a.z], [12.15, 25.92]).toFixed(2));
      // the body: solved once on its mark, with a sway, lean and tilt of its own (no two archers in one pose)
      const r = A.resolve(fig, { x: a.x, z: a.z, yaw: ctx.yawOf(a.bearing), y: GY }, a.kneel ? KNEELING : STANDING);
      const body = s => ({
        ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: GY,
        lean: (a.kneel ? .05 : 0) + [.05, -.07, .1, -.03][a.k] + .012 * Math.sin(1.7 * s + a.k),
        tilt: [.03, -.05, -.02, .06][a.k] + .01 * Math.sin(1.3 * s + 2 * a.k),
        spine: -.012 * Math.sin(2.3 * s + 3.3 * a.k),
      });
      const slot = slotOf[a.n];
      const seq = archer.shots([{ release: slot.release, speed: 50, arc: 'low', target: SKY, beats: { ...slot.beats }, bodyAt: body, then: 'lower' }]);
      rank[a.n] = { archer, seq, body, release: slot.release };
    }
    AR.solveShots([rank[1].seq, rank[2].seq, rank[3].seq, rank[4].seq]);

    return { rank, cap, GY };
  },
  cam(ctx, f) {
    const GY = ctx.GY;
    const pos = lerpKeys([[0, [-44.85, GY + 1.45, 29.93]], [41, [-44.96, GY + 1.45, 29.85]]], f);
    return { pos: ctx.v(...pos), look: ctx.v(-49.38, GY + 1.72, 26.14), fov: 44, roll: -0.02 };
  },
  pose(ctx, f, s, st) {
    ctx.stand('CAP', { x: -50.81, z: 28.38, yaw: ctx.yawOf(104) }, st.cap(s), s);
    for (const a of ARCHERS) {
      const R = st.rank[a.n];
      R.seq.at(s, R.body(s));
      if (s > R.release + 0.5) { const o = R.seq.list[0]; if (o?.mesh) o.mesh.visible = false; if (o?.streak) o.streak.visible = false; }
    }
  },
  faces(ctx) {
    const L = [-15, ctx.GY + 32, 26];
    return [
      { f: 0, who: 'CAP', emotion: 'fury', snap: true },
      { f: 9, who: 'CAP', emotion: 'shout', blink: false },
      { f: 16, who: 'CAP', emotion: 'shout' },
      { f: 26, who: 'CAP', emotion: 'notice', look: L },
      { f: 0, who: 'AR1', emotion: 'fury', snap: true, look: L, blink: false },
      { f: 30, who: 'AR1', emotion: 'notice' },
      { f: 0, who: 'AR2', emotion: 'notice', snap: true, look: L },
      { f: 6, who: 'AR2', emotion: 'fury', blink: false },
      { f: 28, who: 'AR2', emotion: 'notice' },
      { f: 0, who: 'AR3', emotion: 'fury', snap: true, look: L, blink: false },
      { f: 29, who: 'AR3', emotion: 'notice' },
      { f: 36, who: 'AR3', emotion: 'resolve' },
      { f: 0, who: 'AR4', emotion: 'fury', snap: true, look: L, blink: false },
      { f: 27, who: 'AR4', emotion: 'shout' },
      { f: 34, who: 'AR4', emotion: 'notice' },
    ];
  },
};
