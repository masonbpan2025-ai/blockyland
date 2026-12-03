// R03 · plan `firstVolley` · 42 frames · the captain's arm comes down; four archers loose (BENCH_ANNOTATED.md R03).
// ARCHERY S3 `order`: the four are made by the archery kit (bow in the RIGHT hand, the lens south of them), the release
// times come from rankOrder (f20, f21, f22, f26), the captain's one A.act beat comes down at f11-f14.
const MARK = {
  CAP: { x: -51.15, z: 29.02, face: 104 },
  AR1: { x: -50.42, z: 27.50, face: 359, kneel: true },
  AR2: { x: -49.76, z: 26.39, face: 0 },
  AR3: { x: -48.83, z: 25.55, face: 0, kneel: true },
  AR4: { x: -47.90, z: 23.94, face: 1 },
};
const SKY = [[-15.8, 30.4, 26.5], [-15.8, 31.1, 26.1], [-15.5, 31.7, 25.8], [-15.6, 32.4, 25.3]];
const LEAN = [.05, -.07, .1, -.03], TILT = [.03, -.05, -.02, .06];

export default {
  id: 'R03', figs: ['CAP', 'AR1', 'AR2', 'AR3', 'AR4'], focus: { behind: 9, keepBehind: 5.5 },
  arrows: { bows: true }, look: { expose: true },
  hide(ctx) { return ['qiArch2:4', 'qiArch2:5', 'qiArch2:6', 'qiArch2:7', 'qiArch2:12', 'qiArch2:13', 'qiArch2:14', 'qiArch2:15', 'qiArch2:3', 'qiArch2:11', 'qiArch2:8',
    'qiArch2:0', 'qiArch2:1', 'qiArch2:2']; },

  setup(ctx) {
    const A = ctx.A, AR = ctx.AR;
    // the four: made, their bodies solved on their own stances, their releases from the rank's own order
    const R1 = AR.rankOrder(4, { order: 10.40, react: [.2, .5], since: 8.40, seed: 11 }).sort((a, b) => a.release - b.release);
    const slotOf = [R1[2], R1[0], R1[1], R1[3]];      // AR1, AR2, AR3, AR4
    const SKY_OF = [0, 1, 2, 3];
    const arcs = [];
    for (let k = 0; k < 4; k++) {
      const name = `AR${k + 1}`, m = MARK[name], fig = ctx.cast[name], yaw = ctx.yawOf(m.face);
      const stance = m.kneel ? { footL: [-.17, -.2, 0], footR: [.19, .12, 0], hips: [0, -.03, .52] }
        : { footL: [-.2, -.03, 0], footR: [.2, .03, 0], hips: [0, 0, .04] };
      const r = A.resolve(fig, { x: m.x, z: m.z, yaw, y: ctx.GY }, stance);
      const body = s => ({ ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: ctx.GY,
        lean: (m.kneel ? .05 : 0) + LEAN[k] + .012 * Math.sin(1.7 * s + k),
        tilt: TILT[k] + .01 * Math.sin(1.3 * s + 2 * k), spine: -.012 * Math.sin(2.3 * s + 3.3 * k) });
      const archer = AR.createArcher(fig, { hand: 'R', root: fig.parent, cheek: .05, pose: ctx.poser(name) });
      const slot = slotOf[k];
      const seq = archer.shots([{ release: slot.release, speed: 50, arc: 'low', clear: 0.25, target: [SKY[SKY_OF[k]][0], ctx.GY + SKY[SKY_OF[k]][1], SKY[SKY_OF[k]][2]],
        beats: { ...slot.beats }, bodyAt: body, then: 'lower' }]);
      arcs.push({ name, seq, body });
    }
    AR.solveShots(arcs.map(a => a.seq));

    // the captain
    const fig = ctx.cast.CAP, P = A.posesFor(fig), m = MARK.CAP, yaw = ctx.yawOf(m.face);
    const UP = { ...P.commandRaise, ...A.reach(fig, P.commandRaise, { side: 'R', toward: [.14, .95, .28], extend: .94, blade: 'arm' }),
      ...A.reach(fig, P.commandRaise, { side: 'L', toward: [-.22, -.92, .22], extend: .88, blade: null }) };
    const FWD = { ...A.pointArm(fig, P.heroStand, [-.2, -.14, .97]), lean: .12, twist: .22, headYaw: -.1 };
    const REST = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [-.30, -.50, .80], extend: .80, blade: [.05, .15, .98] }) };
    const idle = A.idle(13, { base: P.heroStand, kinds: ['glance'], energy: .5, alive: 1.2, arms: .3, carry: 'R' });
    const cap = A.act(fig, {
      base: s => (s < 10.37 ? UP : idle(s)),
      beats: [{ at: 10.4667, wind: UP, hit: FWD, anticipation: 2, top: 0, strike: 3, hold: 10, settle: 18, then: REST, show: false }],
    });
    // the four's own arrows are the kit's, not the engine's
    ctx.skipArrows(a => ['qiArch2:6', 'qiArch2:14', 'qiArch2:7', 'qiArch2:15'].includes(a.by) && a.t0 < 12.4);
    return { arcs, cap, capMark: { x: m.x, z: m.z, yaw } };
  },

  cam(ctx, f) {
    const k = f / 41;
    return { pos: ctx.v(ctx.lerp(-44.88, -45.00, k), ctx.GY + 1.48, ctx.lerp(29.90, 29.82, k)),
      look: ctx.v(-49.45, ctx.GY + 1.68, 26.25), fov: 50, roll: -0.02 };
  },

  pose(ctx, f, s, st) {
    for (const a of st.arcs) {
      const sh = a.seq.at(s, a.body(s));
      if (s > a.seq.list[0].release + .5) { const o = a.seq.list[0]; o.mesh.visible = false; if (o.streak) o.streak.visible = false; }
      void sh;
    }
    ctx.stand('CAP', st.capMark, st.cap(s), s);
  },

  faces: [
    { f: 0, who: 'CAP', emotion: 'fury', snap: true, look: [-15, 3 + 32, 26] },
    { f: 9, who: 'CAP', emotion: 'shout', blink: false, look: [-15, 3 + 32, 26] },
    { f: 26, who: 'CAP', emotion: 'notice', blink: false, look: [-15, 3 + 32, 26] },
    { f: 0, who: 'AR1', emotion: 'fury', snap: true, blink: false, look: [-15, 3 + 32, 26] },
    { f: 30, who: 'AR1', emotion: 'notice', blink: false, look: [-15, 3 + 32, 26] },
    { f: 0, who: 'AR2', emotion: 'notice', snap: true, look: [-15, 3 + 32, 26] },
    { f: 6, who: 'AR2', emotion: 'fury', blink: false, look: [-15, 3 + 32, 26] },
    { f: 28, who: 'AR2', emotion: 'notice', blink: false, look: [-15, 3 + 32, 26] },
    { f: 0, who: 'AR3', emotion: 'fury', snap: true, blink: false, look: [-15, 3 + 32, 26] },
    { f: 29, who: 'AR3', emotion: 'notice', blink: false, look: [-15, 3 + 32, 26] },
    { f: 36, who: 'AR3', emotion: 'resolve', blink: false, look: [-15, 3 + 32, 26] },
    { f: 0, who: 'AR4', emotion: 'fury', snap: true, blink: false, look: [-15, 3 + 32, 26] },
    { f: 27, who: 'AR4', emotion: 'shout', blink: false, look: [-15, 3 + 32, 26] },
    { f: 34, who: 'AR4', emotion: 'notice', blink: false, look: [-15, 3 + 32, 26] },
  ],
};


