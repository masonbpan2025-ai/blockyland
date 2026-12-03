// R03 · S07 `firstVolley` · plan 10.00-11.40 s · 42 frames · the captain's arm comes down; four archers loose (BENCH_ANNOTATED.md R03).
const ARCH = [
  { n: 'AR1', m: [-50.30, 27.32], b: 359, kneel: true },
  { n: 'AR2', m: [-49.71, 26.33], b: 0, kneel: false },
  { n: 'AR3', m: [-48.88, 25.58], b: 0, kneel: true },
  { n: 'AR4', m: [-48.35, 24.66], b: 1, kneel: false },
];
const STAND = { footL: [-.2, -.03, 0], footR: [.2, .03, 0], hips: [0, 0, .04] };
const KNEEL = { footL: [-.17, -.2, 0], footR: [.19, .12, 0], hips: [0, -.03, .44] };
const CAPM = [-50.81, 28.38];
const ORDER_AT = 10.4667;

export default {
  id: 'R03', figs: ['CAP', 'AR1', 'AR2', 'AR3', 'AR4'], focus: { behind: 9, keepBehind: 5.5 },
  arrows: { bows: true }, look: { expose: true },
  hide() { return ['qiArch2:4', 'qiArch2:5', 'qiArch2:6', 'qiArch2:7', 'qiArch2:12', 'qiArch2:13', 'qiArch2:14', 'qiArch2:15', 'qiArch2:3', 'qiArch2:11']; },
  setup(ctx) {
    const A = ctx.A, AR = ctx.AR, GY = ctx.GY;
    ctx.skipArrows(a => ['qiArch2:6', 'qiArch2:14', 'qiArch2:7', 'qiArch2:15'].includes(a.by) && a.t0 < 12.4);
    const R1 = AR.rankOrder(4, { order: 10.40, react: [.2, .5], since: 8.40, seed: 11 }).slice().sort((a, b) => a.release - b.release);
    const slotOf = { AR2: R1[0], AR3: R1[1], AR1: R1[2], AR4: R1[3] };
    const seqs = [], arch = {};
    ARCH.forEach((a, k) => {
      const fig = ctx.cast[a.n], yaw = ctx.yawOf(a.b);
      const r = A.resolve(fig, { x: a.m[0], z: a.m[1], yaw, y: GY }, a.kneel ? KNEEL : STAND);
      const body = s => ({ ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: GY,
        lean: (a.kneel ? .05 : 0) + [.05, -.07, .1, -.03][k] + .012 * Math.sin(1.7 * s + k),
        tilt: [.03, -.05, -.02, .06][k] + .01 * Math.sin(1.3 * s + 2 * k),
        spine: -.012 * Math.sin(2.3 * s + 3.3 * k) });
      const dx = 12.15 - a.m[0], dz = 25.92 - a.m[1], dn = Math.hypot(dx, dz), el = (40 + 1.1 * k) * Math.PI / 180;
      const SKY = [a.m[0] + dx / dn * 45 * Math.cos(el), GY + 1.5 + 45 * Math.sin(el), a.m[1] + dz / dn * 45 * Math.cos(el)];
      const archer = AR.createArcher(fig, { hand: 'R', root: fig.parent, cheek: .05, pose: ctx.poser(a.n) });
      const slot = slotOf[a.n];
      const seq = archer.shots([{ release: slot.release, speed: 50, arc: 'low', target: ctx.v(...SKY), beats: { ...slot.beats }, bodyAt: body, then: 'lower' }]);
      seqs.push(seq); arch[a.n] = { seq, body, release: slot.release };
    });
    AR.solveShots(seqs);
    ctx.log('releases', Object.fromEntries(Object.entries(arch).map(([n, o]) => [n, +((o.release - ctx.shot.planAt) * 30).toFixed(2)])));
    // the captain
    const fig = ctx.cast.CAP, P = A.posesFor(fig);
    const UP = { ...P.commandRaise, ...A.reach(fig, P.commandRaise, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) };
    const FWD = { ...A.pointArm(fig, P.heroStand, [-.2, -.14, .97]), lean: .12, twist: .22, headYaw: -.1 };
    const REST = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .97, blade: [.4, -.35, .85] }) };
    const idle = A.idle(13, { base: P.heroStand, kinds: ['glance'], energy: .5, alive: 1.2, arms: .3, carry: 'R' });
    const cap = A.act(fig, { base: s => (s < 10.37 ? UP : idle(s)), beats: [{ at: ORDER_AT, wind: UP, hit: FWD, anticipation: 2, top: 0, strike: 3, hold: 10, settle: 18, then: REST, show: false }] });
    return { arch, cap };
  },
  cam(ctx, f) {
    const k = ctx.clamp(f / 41), G = ctx.GY;
    return { pos: ctx.v(-45.32 + (-45.43 + 45.32) * k, G + 1.45, 29.56 + (29.48 - 29.56) * k), look: ctx.v(-49.65, G + 1.75, 26.56), fov: 52, roll: -.02 };
  },
  pose(ctx, f, s, st) {
    ctx.stand('CAP', { x: CAPM[0], z: CAPM[1], yaw: ctx.yawOf(104) }, st.cap(s), s);
    for (const a of ARCH) {
      const o = st.arch[a.n];
      o.seq.at(s, o.body(s));
      if (s > o.release + .5) for (const sh of o.seq.list) { sh.mesh.visible = false; if (sh.streak) sh.streak.visible = false; }
    }
  },
  faces(ctx) {
    const SKY = [-15, ctx.GY + 32, 26];
    return [
      { f: 0, who: 'CAP', emotion: 'fury', snap: true },
      { f: 9, who: 'CAP', emotion: 'shout', blink: false },
      { f: 17, who: 'CAP', emotion: 'shout' },
      { f: 26, who: 'CAP', emotion: 'notice', look: SKY },
      { f: 0, who: 'AR1', emotion: 'fury', snap: true, look: SKY, blink: false },
      { f: 30, who: 'AR1', emotion: 'notice' },
      { f: 0, who: 'AR2', emotion: 'notice', snap: true, look: SKY },
      { f: 6, who: 'AR2', emotion: 'fury', blink: false },
      { f: 28, who: 'AR2', emotion: 'notice' },
      { f: 0, who: 'AR3', emotion: 'fury', snap: true, look: SKY, blink: false },
      { f: 29, who: 'AR3', emotion: 'notice' },
      { f: 36, who: 'AR3', emotion: 'resolve' },
      { f: 0, who: 'AR4', emotion: 'fury', snap: true, look: SKY, blink: false },
      { f: 27, who: 'AR4', emotion: 'shout' },
      { f: 34, who: 'AR4', emotion: 'notice' },
    ];
  },
};
