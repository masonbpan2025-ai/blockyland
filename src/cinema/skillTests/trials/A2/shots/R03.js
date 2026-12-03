// R03 · S07 firstVolley · the captain's arm comes down; four archers loose (BENCH_ANNOTATED R03).
const PI = Math.PI;
const MARK = { AR1: [-50.30, 27.32, 359, true], AR2: [-49.71, 26.33, 0, false], AR3: [-48.88, 25.58, 0, true], AR4: [-48.35, 24.66, 1, false] };
const NAMES = ['AR1', 'AR2', 'AR3', 'AR4'];
export default {
  id: 'R03', figs: ['CAP', 'AR1', 'AR2', 'AR3', 'AR4'], focus: { behind: 9, keepBehind: 5.5 },
  arrows: { bows: true }, look: { expose: true },
  hide: () => ['qiArch2:4', 'qiArch2:5', 'qiArch2:6', 'qiArch2:7', 'qiArch2:12', 'qiArch2:13', 'qiArch2:14', 'qiArch2:15', 'qiArch2:11'],
  setup(ctx) {
    const { A, AR, GY, cast } = ctx, D2R = PI / 180;
    ctx.skipArrows(a => ['qiArch2:6', 'qiArch2:14', 'qiArch2:7', 'qiArch2:15'].includes(a.by) && a.t0 < 12.4);
    // the captain
    const fig = cast.CAP, P = A.posesFor(fig);
    const UP = { ...P.commandRaise, ...A.reach(fig, P.commandRaise, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) };
    const FWD = { ...A.pointArm(fig, P.heroStand, [-.2, -.14, .97]), lean: .12, twist: .22, headYaw: -.1 };
    const REST = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .97, blade: [.4, -.35, .85] }) };
    const idle = A.idle(13, { base: P.heroStand, kinds: ['glance'], energy: .5, alive: 1.2, arms: .3, carry: 'R' });
    const cap = A.act(fig, { base: s => (s < 10.37 ? UP : idle(s)), beats: [{ at: 10.4667, wind: UP, hit: FWD, anticipation: 2, top: 0, strike: 3, hold: 10, settle: 18, then: REST }] });
    // the four archers
    const R1 = AR.rankOrder(4, { order: 10.40, react: [.2, .5], since: 8.40, seed: 11 }).sort((a, b) => a.release - b.release);
    const slots = { AR2: R1[0], AR3: R1[1], AR1: R1[2], AR4: R1[3] };
    const seqs = {}, bodies = {}, src = [];
    NAMES.forEach((n, k) => {
      const f = cast[n], [x, z, br, kneel] = MARK[n], yaw = ctx.yawOf(br);
      const stance = kneel ? { footL: [-.17, -.2, 0], footR: [.19, .12, 0], hips: [0, -.03, .44] } : { footL: [-.2, -.03, 0], footR: [.2, .03, 0], hips: [0, 0, .04] };
      const r = A.resolve(f, { x, z, yaw, y: GY }, stance);
      const lean0 = kneel ? .05 : 0;
      bodies[n] = s => ({ ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: GY, lean: lean0 + [.05, -.07, .1, -.03][k] + .012 * Math.sin(1.7 * s + k), tilt: [.03, -.05, -.02, .06][k] + .01 * Math.sin(1.3 * s + 2 * k), spine: -.012 * Math.sin(2.3 * s + 3.3 * k) });
      const archer = AR.createArcher(f, { hand: 'R', root: f.parent, cheek: .05, pose: ctx.poser(n) });
      // the sky: 45 m out toward the raiders' south block at (40 + 1.1 k) degrees
      const hx = 12.15 - x, hz = 25.92 - z, hl = Math.hypot(hx, hz), el = (40 + 1.1 * k) * D2R;
      const SKY = [x + 45 * Math.cos(el) * hx / hl, GY + 1.5 + 45 * Math.sin(el), z + 45 * Math.cos(el) * hz / hl];
      const slot = slots[n];
      seqs[n] = archer.shots([{ release: slot.release, speed: 50, arc: 'low', target: SKY, beats: { ...slot.beats }, bodyAt: bodies[n], then: 'lower' }]);
      src.push(seqs[n]);
    });
    AR.solveShots(src);
    ctx.log('releases', NAMES.map(n => [n, +(seqs[n].list[0].release).toFixed(3), Math.round((seqs[n].list[0].release - ctx.shot.planAt) * 30)]));
    return { cap, seqs, bodies };
  },
  cam(ctx, f) {
    const k = f / 41, L = (a, b) => a + (b - a) * k;
    return { pos: ctx.v(L(-45.32, -45.43), ctx.GY + 1.45, L(29.56, 29.48)), look: ctx.v(-49.38, ctx.GY + 1.6, 26.14), fov: 44, roll: -.02 };
  },
  pose(ctx, f, s, st) {
    const yaw = ctx.yawOf(104);
    ctx.stand('CAP', { x: -50.81, z: 28.38, yaw }, st.cap(s), s);
    for (const n of NAMES) {
      const sq = st.seqs[n]; sq.at(s, st.bodies[n](s));
      const sh = sq.list[0]; if (s > sh.release + .5) { sh.mesh.visible = false; if (sh.streak) sh.streak.visible = false; }
    }
  },
  faces(ctx) {
    const G = ctx.GY, SKY = [-15, G + 32, 26];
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
