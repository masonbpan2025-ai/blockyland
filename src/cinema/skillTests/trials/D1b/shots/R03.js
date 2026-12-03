// R03 · S07 `firstVolley` · plan 10.00-11.40 s · 42 frames · the captain's arm comes down; four archers loose.
// Model: ARCHERY S3 `order`. The five marks, the lens, the four releases and the captain's poses are the R03 block's.
export default {
  id: 'R03',
  figs: ['CAP', 'AR1', 'AR2', 'AR3', 'AR4'],
  focus: { behind: 9, keepBehind: 5.5 },
  arrows: { bows: true },
  look: { expose: true },
  hide: () => ['qiArch2:4', 'qiArch2:5', 'qiArch2:6', 'qiArch2:7', 'qiArch2:12', 'qiArch2:13', 'qiArch2:14', 'qiArch2:15'],
  setup(ctx) {
    const A = ctx.A, AR = ctx.AR, GY = ctx.GY;
    // the four archers: marks, stance, body
    const mark = { AR1: [-50.30, 27.32, 359, true], AR2: [-49.71, 26.33, 0, false], AR3: [-48.88, 25.58, 0, true], AR4: [-48.35, 24.66, 1, false] };
    const archers = {}, seqs = [], list = ['AR1', 'AR2', 'AR3', 'AR4'];
    const body = {};
    for (let k = 0; k < 4; k++) {
      const name = list[k], [x, z, hipsFacing, kneel] = mark[name], f1 = ctx.cast[name];
      const stance = kneel ? { footL: [-.17, -.2, 0], footR: [.19, .12, 0], hips: [0, -.03, .44] }
        : { footL: [-.2, -.03, 0], footR: [.2, .03, 0], hips: [0, 0, .04] };
      const r0 = A.resolve(f1, { x, z, yaw: ctx.yawOf(hipsFacing), y: GY }, stance);
      const LEAN = (kneel ? .05 : 0) + [.05, -.07, .1, -.03][k], TILT = [.03, -.05, -.02, .06][k];
      body[name] = s => ({
        ...r0.q, x: r0.x, z: r0.z, yaw: r0.yaw, y: GY,
        lean: LEAN + .012 * Math.sin(1.7 * s + k),
        tilt: TILT + .01 * Math.sin(1.3 * s + 2 * k),
        spine: -.012 * Math.sin(2.3 * s + 3.3 * k),
      });
      archers[name] = AR.createArcher(f1, { hand: 'R', root: f1.parent, cheek: .05, pose: ctx.poser(name) });
    }
    // the four releases: rankOrder's, earliest to AR2, AR3, AR1, AR4
    const order = AR.rankOrder(4, { order: 10.40, react: [.2, .5], since: 8.40, seed: 11 });
    const sorted = [...order].sort((a, b) => a.release - b.release);
    const slot = { AR2: sorted[0], AR3: sorted[1], AR1: sorted[2], AR4: sorted[3] };
    const SKY = (k, x, z) => {
      const b = ctx.bearingTo([x, z], [12.15, 25.92]) * Math.PI / 180, e = (40 + 1.1 * k) * Math.PI / 180, d = 45 * Math.cos(e);
      return [x + d * Math.sin(b), GY + 1.5 + 45 * Math.sin(e), z - d * Math.cos(b)];
    };
    for (let k = 0; k < 4; k++) {
      const name = list[k], [x, z] = mark[name];
      const seq = archers[name].shots([{ release: slot[name].release, speed: 50, arc: 'low', target: SKY(k, x, z), beats: { ...slot[name].beats }, bodyAt: body[name], then: 'lower' }]);
      seqs.push(seq);
    }
    AR.solveShots(seqs);
    // the captain: sword up, the order, then out at the raiders
    const cap = ctx.cast.CAP, PC = A.posesFor(cap);
    // (the block's straight-up arm [.22, 1, .12] leans the blade out of the top-left corner on the cast; [.22] is toward his
    //  sword side, which is the picture's left, so the fist tips the blade the other way and the whole sword stays in the frame)
    const UP = { ...PC.commandRaise, ...A.reach(cap, PC.commandRaise, { side: 'R', toward: [-.24, 1, .1], extend: 1, blade: 'arm' }) };
    const FWD = { ...A.pointArm(cap, PC.heroStand, [-.2, -.14, .97]), lean: .12, twist: .22, headYaw: -.1 };
    const REST = { ...PC.heroStand, ...A.reach(cap, PC.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .97, blade: [.4, -.35, .85] }) };
    const idle = A.idle(13, { base: PC.heroStand, kinds: ['glance'], energy: .5, alive: 1.2, arms: .3, carry: 'R' });
    const capAct = A.act(cap, { base: s => (s < 10.37 ? UP : idle(s)),
      beats: [{ at: 10.4667, wind: UP, hit: FWD, anticipation: 2, top: 0, strike: 3, hold: 10, settle: 18, show: false, to: REST }] });
    ctx.skipArrows(a => ['qiArch2:6', 'qiArch2:14', 'qiArch2:7', 'qiArch2:15'].includes(a.by) && a.t0 < 12.4);
    return { body, seqs, capAct, marks: { CAP: [-50.81, 28.38] }, list };
  },
  cam(ctx, f) {
    const k = f / 41;
    return {
      pos: ctx.v(-45.32 + (-45.43 + 45.32) * k, ctx.GY + 1.45, 29.56 + (29.48 - 29.56) * k),
      look: ctx.v(-49.38, ctx.GY + 1.6, 26.14),
      fov: 44, roll: -0.02,
    };
  },
  pose(ctx, f, s, st) {
    ctx.stand('CAP', { x: st.marks.CAP[0], z: st.marks.CAP[1], yaw: ctx.yawOf(104) }, st.capAct(s), s);
    for (let k = 0; k < 4; k++) {
      const name = st.list[k], seq = st.seqs[k];
      seq.at(s, st.body[name](s));
      // the sky's arrows are the engine's: once the shot's own arrow is a length out of the bow, it is not drawn
      for (const sh of seq.list) if (s > sh.release + .5) { sh.mesh.visible = false; if (sh.streak) sh.streak.visible = false; }
    }
  },
  faces: [
    { f: 0, who: 'CAP', emotion: 'fury', snap: true },
    { f: 9, who: 'CAP', emotion: 'shout', blink: false },
    { f: 16, who: 'CAP', emotion: 'shout' },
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
