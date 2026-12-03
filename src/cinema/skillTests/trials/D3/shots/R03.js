// R03 · S07 `firstVolley` · 42 frames · the captain's arm comes down; four archers loose (BENCH_ANNOTATED.md R03).
export default {
  id: 'R03',
  figs: ['CAP', 'AR1', 'AR2', 'AR3', 'AR4'],
  focus: { behind: 9, keepBehind: 5.5 },
  arrows: { bows: true },
  look: { expose: true },
  hide(ctx, st) { return ['qiArch2:3', 'qiArch2:4', 'qiArch2:5', 'qiArch2:6', 'qiArch2:7', 'qiArch2:10', 'qiArch2:11', 'qiArch2:12', 'qiArch2:13', 'qiArch2:14', 'qiArch2:15']; },
  setup(ctx) {
    const A = ctx.A, AR = ctx.AR, s0 = ctx.shot.planAt;
    const SKY = [[-15.8, ctx.GY + 30.4, 26.5], [-15.8, ctx.GY + 31.1, 26.1], [-15.5, ctx.GY + 31.7, 25.8], [-15.6, ctx.GY + 32.4, 25.3]];
    const marks = [[-50.30, 27.32], [-49.71, 26.33], [-48.88, 25.58], [-48.05, 24.14]];
    const facing = [359, 0, 0, 1], kneel = [true, false, true, false];
    const stanceOf = k => kneel[k] ? { footL: [-.17, -.2, 0], footR: [.19, .12, 0], hips: [0, -.03, .44] } : { footL: [-.2, -.03, 0], footR: [.2, .03, 0], hips: [0, 0, .04] };
    const leanK = [.05, -.07, .1, -.03], tiltK = [.03, -.05, -.02, .06];
    const bodies = {}, seqs = {}, rel = {};
    for (let k = 0; k < 4; k++) {
      const name = `AR${k + 1}`, fig = ctx.cast[name];
      const r = A.resolve(fig, { x: marks[k][0], z: marks[k][1], yaw: ctx.yawOf(facing[k]), y: ctx.GY }, stanceOf(k));
      bodies[k] = s => ({ ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: ctx.GY, lean: (kneel[k] ? .05 : 0) + leanK[k] + .012 * Math.sin(1.7 * s + k), tilt: tiltK[k] + .01 * Math.sin(1.3 * s + 2 * k), spine: -.012 * Math.sin(2.3 * s + 3.3 * k) });
    }
    const RK = [2, 0, 1, 3];   // AR1, AR2, AR3, AR4 take slot 2, 0, 1, 3 of the sorted releases
    const order = AR.rankOrder(4, { order: 10.40, react: [.2, .5], since: 8.40, seed: 11 }).sort((a, b) => a.release - b.release);
    const archers = [];
    for (let k = 0; k < 4; k++) {
      const name = `AR${k + 1}`, fig = ctx.cast[name];
      const archer = AR.createArcher(fig, { hand: 'R', root: fig.parent, cheek: .05, pose: ctx.poser(name) });
      archers.push(archer);
      const slot = order[RK[k]];
      rel[k] = slot.release;
      seqs[k] = archer.shots([{ release: slot.release, speed: 50, arc: 'low', target: ctx.v(...SKY[k]), beats: { ...slot.beats }, bodyAt: bodies[k], then: 'lower' }]);
    }
    AR.solveShots([seqs[0], seqs[1], seqs[2], seqs[3]]);
    ctx.skipArrows(a => ['qiArch2:6', 'qiArch2:14', 'qiArch2:7', 'qiArch2:15'].includes(a.by) && a.t0 < 12.4);
    // the captain: the raised sword, the order down and out at the raiders, then the volley watched
    const cap = ctx.cast.CAP, P = A.posesFor(cap);
    const UP = { ...P.commandRaise, ...A.reach(cap, P.commandRaise, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) };
    const FWD = { ...A.pointArm(cap, P.heroStand, [-.2, -.14, .97]), lean: .12, twist: .22, headYaw: -.1 };
    const REST = { ...P.heroStand, ...A.reach(cap, P.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .97, blade: [.4, -.35, .85] }) };
    const idle = A.idle(13, { base: P.heroStand, kinds: ['glance'], energy: .5, alive: 1.2, arms: .3, carry: 'R' });
    const act = A.act(cap, { base: s => (s < 10.37 ? UP : idle(s)), beats: [{ at: 10.4667, wind: UP, hit: FWD, anticipation: 2, top: 0, strike: 3, hold: 10, settle: 18, to: REST, show: false }] });
    return { seqs, rel, bodies, act };
  },
  cam(ctx, f) {
    const k = f / 41;
    return { pos: ctx.v(-45.32 + (-45.43 + 45.32) * k, ctx.GY + 1.45, 29.56 + (29.48 - 29.56) * k),
      look: ctx.v(-49.38, ctx.GY + 1.6, 26.14), fov: 50, roll: -0.02 };
  },
  pose(ctx, f, s, st) {
    for (let k = 0; k < 4; k++) {
      const seq = st.seqs[k];
      seq.at(s, st.bodies[k](s));
      if (s > st.rel[k] + .5) { const a = seq.list[0]; a.mesh.visible = false; if (a.streak) a.streak.visible = false; }
    }
    ctx.stand('CAP', { x: -50.62, z: 28.15, yaw: ctx.yawOf(104) }, st.act(s), s);
  },
  faces: [
    { f: 0, who: 'CAP', emotion: 'fury', snap: true }, { f: 9, who: 'CAP', emotion: 'shout', blink: false },
    { f: 26, who: 'CAP', emotion: 'notice', look: [-15, 3 + 32, 26] },
    { f: 0, who: 'AR1', emotion: 'fury', snap: true, look: [-15, 3 + 32, 26], blink: false }, { f: 30, who: 'AR1', emotion: 'notice' },
    { f: 0, who: 'AR2', emotion: 'notice', snap: true, look: [-15, 3 + 32, 26] }, { f: 6, who: 'AR2', emotion: 'fury', blink: false }, { f: 28, who: 'AR2', emotion: 'notice' },
    { f: 0, who: 'AR3', emotion: 'fury', snap: true, look: [-15, 3 + 32, 26], blink: false }, { f: 29, who: 'AR3', emotion: 'notice' }, { f: 36, who: 'AR3', emotion: 'resolve' },
    { f: 0, who: 'AR4', emotion: 'fury', snap: true, look: [-15, 3 + 32, 26], blink: false }, { f: 27, who: 'AR4', emotion: 'shout' }, { f: 34, who: 'AR4', emotion: 'notice' },
  ],
};
