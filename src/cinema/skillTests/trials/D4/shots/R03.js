// R03 · plan `firstVolley` · 42 frames · the captain's arm comes down; four archers loose (BENCH_ANNOTATED.md R03).
// Model: ARCHERY S3 order (the arm snaps down, the arrows streak out in a ripple, nobody together).
const MARKS = {
  CAP: { x: -51.45, z: 29.05, face: 104 },
  AR1: { x: -50.55, z: 27.60, hips: 359, kneel: true },
  AR2: { x: -49.70, z: 26.40, hips: 0, kneel: false },
  AR3: { x: -48.65, z: 25.40, hips: 0, kneel: true },
  AR4: { x: -47.55, z: 23.85, hips: 1, kneel: false },
};
const STAND = { footL: [-.2, -.03, 0], footR: [.2, .03, 0], hips: [0, 0, .04] };
const KNEEL = { footL: [-.17, -.2, 0], footR: [.19, .12, 0], hips: [0, -.03, .44] };
const LOOK = [-15, 3 + 32, 26];

export default {
  id: 'R03',
  figs: ['CAP', 'AR1', 'AR2', 'AR3', 'AR4'],
  focus: { behind: 6, keepBehind: 5.5 },
  arrows: { bows: true },
  look: { expose: true },
  hide() { return ['qiArch2:3', 'qiArch2:11', 'qiArch2:4', 'qiArch2:5', 'qiArch2:6', 'qiArch2:7', 'qiArch2:12', 'qiArch2:13', 'qiArch2:14', 'qiArch2:15']; },
  setup(ctx) {
    const A = ctx.A, AR = ctx.AR, out = { seq: {}, body: {}, archers: {} };
    const R1 = AR.rankOrder(4, { order: 10.40, react: [.2, .5], since: 8.40, seed: 11 }).sort((a, b) => a.release - b.release);
    const SLOT = { AR2: R1[0], AR3: R1[1], AR1: R1[2], AR4: R1[3] };
    // the sky a shaft is aimed at: 45 m from the archer at 40 + 1.1k degrees up, along the line to the raiders' south block
    const sky = (mk, k) => {
      const dx = 12.15 - mk.x, dz = 25.92 - mk.z, n = Math.hypot(dx, dz);
      const el = (40 + 1.1 * k) * Math.PI / 180, R = 45 * Math.cos(el);
      return [mk.x + dx / n * R, ctx.GY + 1.5 + 45 * Math.sin(el), mk.z + dz / n * R];
    };
    const seqs = [];
    ['AR1', 'AR2', 'AR3', 'AR4'].forEach((name, k) => {
      const mk = MARKS[name], fig = ctx.cast[name];
      const stance = mk.kneel ? KNEEL : STAND;
      const r = A.resolve(fig, { x: mk.x, z: mk.z, yaw: ctx.yawOf(mk.hips), y: ctx.GY }, stance);
      out.body[name] = s => ({ ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: ctx.GY,
        lean: (mk.kneel ? .05 : 0) + [.05, -.07, .1, -.03][k] + .012 * Math.sin(1.7 * s + k),
        tilt: [.03, -.05, -.02, .06][k] + .01 * Math.sin(1.3 * s + 2 * k),
        spine: -.012 * Math.sin(2.3 * s + 3.3 * k) });
      const archer = AR.createArcher(fig, { hand: 'R', root: ctx.cast[name].parent, cheek: .05, pose: ctx.poser(name) });
      out.archers[name] = archer;
      const slot = SLOT[name];
      out.seq[name] = archer.shots([{ release: slot.release, speed: 50, arc: 'low', target: sky(mk, k), beats: { ...slot.beats }, bodyAt: out.body[name], clear: 0.3, then: 'lower' }]);
      ctx.log(name, 'release', slot.release.toFixed(4), 'f' + ((slot.release - ctx.shot.planAt) * 30).toFixed(2));
      seqs.push(out.seq[name]);
    });
    AR.solveShots(seqs);
    ctx.skipArrows(a => ['qiArch2:6', 'qiArch2:14', 'qiArch2:7', 'qiArch2:15'].includes(a.by) && a.t0 < 12.4);
    // the captain: the order one beat, then rest
    const fig = ctx.cast.CAP, P = A.posesFor(fig);
    const UP = { ...P.commandRaise, ...A.reach(fig, P.commandRaise, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }), armL: [-.25, -.45], elbowL: 1.3 };
    const FWD = { ...A.pointArm(fig, P.heroStand, [-.2, -.14, .97]), lean: .12, twist: .22, headYaw: -.1, armL: [-.25, -.45], elbowL: 1.3 };
    const REST = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .97, blade: [.4, -.35, .85] }), armL: [-.25, -.45], elbowL: 1.3 };
    const idle = A.idle(13, { base: P.heroStand, kinds: ['glance'], energy: .5, alive: 1.2, arms: .3, carry: 'R' });
    out.CAP = A.act(fig, { base: s => (s < 10.37 ? UP : idle(s)), beats: [{ at: 10.4667, wind: UP, hit: FWD, anticipation: 2, top: 0, strike: 3, hold: 10, settle: 18, to: REST, show: false }] });
    return out;
  },
  cam(ctx, f) {
    const u = f / (ctx.shot.frames - 1), L = ctx.lerp;
    return { pos: ctx.v(L(-44.45, -44.60, u), ctx.GY + 1.50, L(30.25, 30.12, u)), look: ctx.v(-49.35, ctx.GY + 1.78, 26.35), fov: 46, roll: -0.02 };
  },
  pose(ctx, f, s, st) {
    ctx.stand('CAP', { x: MARKS.CAP.x, z: MARKS.CAP.z, yaw: ctx.yawOf(MARKS.CAP.face) }, st.CAP(s), s);
    for (const name of ['AR1', 'AR2', 'AR3', 'AR4']) {
      const seq = st.seq[name];
      seq.at(s, st.body[name](s));
      // the sky's arrows are the engine's: this one's own shaft is out of the picture half a second after it leaves
      for (const sh of seq.list) if (s >= sh.release + .5) { sh.mesh.visible = false; if (sh.streak) sh.streak.visible = false; }
    }
  },
  faces: [
    { f: 0, who: 'CAP', emotion: 'fury', snap: true, blink: false },
    { f: 9, who: 'CAP', emotion: 'shout', blink: false },
    { f: 26, who: 'CAP', emotion: 'notice', look: LOOK, blink: false },
    { f: 0, who: 'AR1', emotion: 'fury', look: LOOK, snap: true, blink: false },
    { f: 30, who: 'AR1', emotion: 'notice', blink: false },
    { f: 0, who: 'AR2', emotion: 'notice', look: LOOK, snap: true, blink: false },
    { f: 6, who: 'AR2', emotion: 'fury', blink: false },
    { f: 28, who: 'AR2', emotion: 'notice', blink: false },
    { f: 0, who: 'AR3', emotion: 'fury', look: LOOK, snap: true, blink: false },
    { f: 29, who: 'AR3', emotion: 'notice', blink: false },
    { f: 36, who: 'AR3', emotion: 'resolve', blink: false },
    { f: 0, who: 'AR4', emotion: 'fury', look: LOOK, snap: true, blink: false },
    { f: 27, who: 'AR4', emotion: 'shout', blink: false },
    { f: 34, who: 'AR4', emotion: 'notice', blink: false },
  ],
};
