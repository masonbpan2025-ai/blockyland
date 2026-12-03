// R03 · S07 `firstVolley` · 42 frames · the captain's arm comes down; four archers loose (BENCH_ANNOTATED.md R03).
// The rank waits at full draw (each at his own moment), the captain's arm snaps down on f12, and the four loose on f20,
// f21, f22 and f26, the arrows streaking out 40 degrees and more above level.
const MARKS = [[-50.30, 27.32], [-49.71, 26.33], [-48.88, 25.58], [-48.35, 24.66]];
const YAW = [359, 0, 0, 1];
const KNEEL = [true, false, true, false];
const STAND = { footL: [-.2, -.03, 0], footR: [.2, .03, 0], hips: [0, 0, .04] };
const KNEE = { footL: [-.17, -.2, 0], footR: [.19, .12, 0], hips: [0, -.03, .44] };
const LEAN0 = [.05, -.07, .1, -.03], TILT0 = [.03, -.05, -.02, .06];

export default {
  id: 'R03',
  figs: ['CAP', 'AR1', 'AR2', 'AR3', 'AR4'],
  focus: { behind: 9, keepBehind: 5.5 },
  arrows: { bows: true },
  look: { expose: true },

  hide() { return ['qiArch2:4', 'qiArch2:5', 'qiArch2:6', 'qiArch2:7', 'qiArch2:12', 'qiArch2:13', 'qiArch2:14', 'qiArch2:15', 'qiArch2:0', 'qiArch2:1', 'qiArch2:2', 'qiArch2:3', 'qiArch2:8', 'qiArch2:9', 'qiArch2:10', 'qiArch2:11']; },

  setup(ctx) {
    const order = 10.40, ang = [[12.15, 25.92]];
    const slots = ctx.AR.rankOrder(4, { order, react: [.2, .5], since: 8.40, seed: 11 }).sort((a, b) => a.release - b.release);
    const to = { AR1: 2, AR2: 0, AR3: 1, AR4: 3 };   // earliest release to AR2, then AR3, AR1, AR4
    const bodies = {}, archers = {}, seqs = {}, release = {};
    for (let k = 0; k < 4; k++) {
      const name = `AR${k + 1}`, [x, z] = MARKS[k], yaw = ctx.yawOf(YAW[k]);
      const fig = ctx.cast[name];
      bodies[name] = ctx.A.resolve(fig, { x, z, yaw, y: ctx.GY }, KNEEL[k] ? KNEE : STAND);
      const archer = ctx.AR.createArcher(fig, { hand: 'R', root: fig.parent, cheek: .05, pose: ctx.poser(name) });
      archers[name] = archer;
      const elev = (40 + 1.1 * k) * Math.PI / 180;
      const dx = ang[0][0] - x, dz = ang[0][1] - z, n = Math.hypot(dx, dz);
      const sky = ctx.v(x + 45 * Math.cos(elev) * dx / n, ctx.GY + 1.5 + 45 * Math.sin(elev), z + 45 * Math.cos(elev) * dz / n);
      const slot = slots[to[name]];
      release[name] = slot.release;
      seqs[name] = archer.shots([{ release: slot.release, speed: 50, arc: 'low', target: sky, beats: { ...slot.beats }, bodyAt: bodyOf(ctx, name, k), then: 'lower' }]);
    }
    // the bodies, solved once (the plan's own lean/tilt/spine, one phase per archer)
    function bodyOf(ctx, name, k) {
      return s => {
        const r = bodies[name];
        return { ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: ctx.GY, lean: (KNEEL[k] ? .05 : 0) + LEAN0[k] + .012 * Math.sin(1.7 * s + k),
          tilt: TILT0[k] + .01 * Math.sin(1.3 * s + 2 * k), spine: -.012 * Math.sin(2.3 * s + 3.3 * k) };
      };
    }
    ctx.AR.solveShots(Object.values(seqs));

    const CAP = ctx.cast.CAP, P = ctx.A.posesFor(CAP);
    const UP = { ...P.commandRaise, ...ctx.A.reach(CAP, P.commandRaise, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) };
    const FWD = { ...ctx.A.pointArm(CAP, P.heroStand, [-.2, -.14, .97]), lean: .12, twist: .22, headYaw: -.1 };
    const REST = { ...P.heroStand, ...ctx.A.reach(CAP, P.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .97, blade: [.4, -.35, .85] }) };
    const idle = ctx.A.idle(13, { base: P.heroStand, kinds: ['glance'], energy: .5, alive: 1.2, arms: .3, carry: 'R' });
    const beat = { at: ctx.shot.planAt + 14 / 30, wind: UP, hit: FWD, anticipation: 2, top: 0, strike: 3, hold: 10, settle: 18, then: REST, show: false };
    const capAct = ctx.A.act(CAP, { base: s => (s < 10.37 ? UP : idle(s)), beats: [beat] });
    ctx.skipArrows(a => ['qiArch2:6', 'qiArch2:14', 'qiArch2:7', 'qiArch2:15'].includes(a.by) && a.t0 < 12.4);
    return { bodies, archers, seqs, release, capAct, UP };
  },

  cam(ctx, f) {
    const k = f / 41;
    return {
      pos: ctx.v(-45.05 - .11 * k, ctx.GY + 1.45, 29.56 - .08 * k),
      look: ctx.v(-49.38, ctx.GY + 1.6, 26.14),
      fov: 44, roll: -.02,
    };
  },

  pose(ctx, f, s, st) {
    for (let k = 0; k < 4; k++) {
      const name = `AR${k + 1}`, seq = st.seqs[name];
      seq.at(s, null);
      if (s > st.release[name] + .5) { const sh = seq.list[0]; sh.mesh.visible = false; if (sh.streak) sh.streak.visible = false; }
    }
    ctx.stand('CAP', { x: -50.81, z: 28.38, yaw: ctx.yawOf(104) }, st.capAct(s), s);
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
