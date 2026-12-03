// R03 · S07 `firstVolley` · 10.00-11.40 s · 42 frames · the captain's arm comes down; four archers loose.
// Model: ARCHERY S3 `order` (a snap of the arm at 14.000 s, the arrows out 0.2-0.5 s later in a ripple, nobody together).
const HITS = [0, 1, 2, 3];
export default {
  id: 'R03',
  figs: ['CAP', 'AR1', 'AR2', 'AR3', 'AR4'],
  focus: { behind: 6, keepBehind: 5.5 },
  arrows: { bows: true },
  look: { expose: true },
  hide() { return ['qiArch2:4', 'qiArch2:5', 'qiArch2:6', 'qiArch2:7', 'qiArch2:12', 'qiArch2:13', 'qiArch2:14', 'qiArch2:15']; },
  setup(ctx) {
    const B = ctx.A;
    const MK = [
      { x: -50.30, z: 27.32, bearing: 359, knee: true, sky: [-15.8, ctx.GY + 30.4, 26.5] },   // AR1
      { x: -49.71, z: 26.33, bearing: 0, knee: false, sky: [-15.8, ctx.GY + 31.1, 26.1] },    // AR2
      { x: -48.88, z: 25.58, bearing: 0, knee: true, sky: [-15.5, ctx.GY + 31.7, 25.8] },     // AR3
      { x: -48.35, z: 24.66, bearing: 1, knee: false, sky: [-15.6, 35.4, 25.3] },    // AR4
    ];
    const LEAN = [.05, -.07, .1, -.03], TILT = [.03, -.05, -.02, .06];
    const bodies = MK.map((m, k) => {
      const fig = ctx.cast[`AR${k + 1}`];
      const stance = m.knee ? { footL: [-.17, -.2, 0], footR: [.19, .12, 0], hips: [0, -.03, .44] }
        : { footL: [-.2, -.03, 0], footR: [.2, .03, 0], hips: [0, 0, .04] };
      const r = B.resolve(fig, { x: m.x, z: m.z, yaw: ctx.yawOf(m.bearing), y: ctx.GY }, stance);
      return s => ({ ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: ctx.GY,
        lean: (m.knee ? .05 : 0) + LEAN[k] + .012 * Math.sin(1.7 * s + k),
        tilt: TILT[k] + .01 * Math.sin(1.3 * s + 2 * k), spine: -.012 * Math.sin(2.3 * s + 3.3 * k) });
    });
    const archers = MK.map((m, k) => ctx.AR.createArcher(ctx.cast[`AR${k + 1}`], { hand: 'R', root: ctx.scene, cheek: .05, pose: ctx.poser(`AR${k + 1}`) }));
    const R1 = ctx.AR.rankOrder(4, { order: 10.40, react: [.2, .5], since: 8.40, seed: 11 });
    const slots = [...R1].sort((a, b) => a.release - b.release);
    const owners = [1, 2, 0, 3];  // AR2, AR3, AR1, AR4: earliest first
    const seqs = archers.map((archer, k) => {
      const slot = slots[owners.indexOf(k)];
      return archer.shots([{ release: slot.release, speed: 50, arc: 'low', target: MK[k].sky, beats: { ...slot.beats }, bodyAt: bodies[k], then: 'lower' }]);
    });
    ctx.AR.solveShots(seqs);
    const releases = seqs.map(seq => seq.list[0].release);
    const capFig = ctx.cast.CAP, P = B.posesFor(capFig);
    const UP = { ...P.commandRaise, ...B.reach(capFig, P.commandRaise, { side: 'R', toward: [.08, 1, .12], extend: 1, blade: 'arm' }) };
    const FWD = { ...B.pointArm(capFig, P.heroStand, [-.2, -.14, .97]), lean: .12, twist: .22, headYaw: -.1 };
    const REST = { ...P.heroStand, ...B.reach(capFig, P.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .97, blade: [.4, -.35, .85] }) };
    const idle = B.idle(13, { base: P.heroStand, kinds: ['glance'], energy: .5, alive: 1.2, arms: .3, carry: 'R' });
    const cap = B.act(capFig, { base: s => (s < 10.37 ? UP : idle(s)),
      beats: [{ at: 10 + 14 / 30, wind: UP, hit: FWD, anticipation: 2, top: 0, strike: 3, hold: 10, settle: 18, then: REST, show: false }] });
    ctx.skipArrows(a => ['qiArch2:6', 'qiArch2:14', 'qiArch2:7', 'qiArch2:15'].includes(a.by) && a.t0 < 12.4);
    return { seqs, releases, bodies, cap };
  },
  cam(ctx, f) {
    const k = f / 41;
    return { pos: ctx.v(ctx.lerp(-45.32, -45.43, k), ctx.GY + 1.45, ctx.lerp(29.56, 29.48, k)),
      look: ctx.v(-49.38, ctx.GY + 1.6, 26.14), fov: 44, roll: -.02 };
  },
  pose(ctx, f, s, st) {
    st.seqs.forEach((seq, k) => { seq.at(s, st.bodies[k](s)); for (const o of seq.list) if (s > o.release + .5) { o.mesh.visible = false; if (o.streak) o.streak.visible = false; } });
    ctx.stand('CAP', { x: -50.81, z: 28.38, yaw: ctx.yawOf(104) }, st.cap(s), s);
  },
  faces: [
    { f: 0, who: 'CAP', emotion: 'fury', snap: true },
    { f: 9, who: 'CAP', emotion: 'shout', blink: false },
    { f: 26, who: 'CAP', emotion: 'notice', look: [-15, 35, 26] },
    { f: 0, who: 'AR1', emotion: 'fury', snap: true, look: [-15, 35, 26], blink: false },
    { f: 30, who: 'AR1', emotion: 'notice' },
    { f: 0, who: 'AR2', emotion: 'notice', snap: true, look: [-15, 35, 26] },
    { f: 6, who: 'AR2', emotion: 'fury', blink: false },
    { f: 28, who: 'AR2', emotion: 'notice' },
    { f: 0, who: 'AR3', emotion: 'fury', snap: true, look: [-15, 35, 26], blink: false },
    { f: 29, who: 'AR3', emotion: 'notice' },
    { f: 36, who: 'AR3', emotion: 'resolve' },
    { f: 0, who: 'AR4', emotion: 'fury', snap: true, look: [-15, 35, 26], blink: false },
    { f: 27, who: 'AR4', emotion: 'shout' },
    { f: 34, who: 'AR4', emotion: 'notice' },
  ],
};

