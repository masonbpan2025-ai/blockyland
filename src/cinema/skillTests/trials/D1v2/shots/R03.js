// R03 · S07 `firstVolley` · plan 10.00-11.40 s · 42 frames · the captain's arm comes down; four archers loose.
// The rank is side-on (hips 0/359/1, bow hand to the east), bows in the RIGHT hand so the lens sees the draw past the
// head; the releases are rankOrder's own ripple, one on each of f20, f21, f22, f26.
const PI = Math.PI;
const D2R = PI / 180;

export default {
  id: 'R03',
  figs: ['CAP', 'AR1', 'AR2', 'AR3', 'AR4'],
  focus: { behind: 9, keepBehind: 5.5 },
  arrows: { bows: true },
  look: { expose: true },

  hide() {
    return ['qiArch2:4', 'qiArch2:5', 'qiArch2:6', 'qiArch2:7', 'qiArch2:12', 'qiArch2:13', 'qiArch2:14', 'qiArch2:15'];
  },

  setup(ctx) {
    const SKY = [12.15, 25.92];
    const spec = [
      { n: 'AR1', m: [-50.42, 27.50], hips: 359, kneel: true, k: 0 },
      { n: 'AR2', m: [-49.76, 26.39], hips: 0, kneel: false, k: 1 },
      { n: 'AR3', m: [-48.83, 25.55], hips: 0, kneel: true, k: 2 },
      { n: 'AR4', m: [-47.90, 23.94], hips: 1, kneel: false, k: 3 },
    ];
    const rank = ctx.AR.rankOrder(4, { order: 10.40, react: [.2, .5], since: 8.40, seed: 11 }).slice().sort((a, b) => a.release - b.release);
    const slot = { AR2: rank[0], AR3: rank[1], AR1: rank[2], AR4: rank[3] };
    const stand = { footL: [-.2, -.03, 0], footR: [.2, .03, 0], hips: [0, 0, .04] };
    const kneel = { footL: [-.17, -.2, 0], footR: [.19, .12, 0], hips: [0, -.03, .44] };
    const leanK = [.05, -.07, .1, -.03], tiltK = [.03, -.05, -.02, .06];
    const archers = spec.map(o => {
      const fig = ctx.cast[o.n];
      const r = ctx.A.resolve(fig, { x: o.m[0], z: o.m[1], y: ctx.GY, yaw: ctx.yawOf(o.hips) }, o.kneel ? kneel : stand);
      const body = s => ({
        ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: ctx.GY,
        lean: (o.kneel ? .05 : 0) + leanK[o.k] + .012 * Math.sin(1.7 * s + o.k),
        tilt: tiltK[o.k] + .01 * Math.sin(1.3 * s + 2 * o.k),
        spine: -.012 * Math.sin(2.3 * s + 3.3 * o.k),
      });
      const el = (40 + 1.1 * o.k) * D2R, horiz = 45 * Math.cos(el);
      const dx = SKY[0] - o.m[0], dz = SKY[1] - o.m[1], n = Math.hypot(dx, dz);
      const target = [o.m[0] + dx / n * horiz, ctx.GY + 1.5 + 45 * Math.sin(el), o.m[1] + dz / n * horiz];
      const archer = ctx.AR.createArcher(fig, { hand: 'R', root: fig.parent, cheek: .05, pose: ctx.poser(o.n) });
      const seq = archer.shots([{ release: slot[o.n].release, speed: 50, arc: 'low', target, beats: { ...slot[o.n].beats }, bodyAt: body, then: 'lower' }]);
      return { ...o, archer, seq, body, release: slot[o.n].release };
    });
    ctx.AR.solveShots(archers.map(a => a.seq));

    const fig = ctx.cast.CAP, P = ctx.A.posesFor(fig);
    const UP = { ...P.commandRaise, ...ctx.A.reach(fig, P.commandRaise, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) };
    const FWD = { ...ctx.A.pointArm(fig, P.heroStand, [-.2, -.14, .97]), lean: .12, twist: .22, headYaw: -.1 };
    const idle = ctx.A.idle(13, { base: P.heroStand, kinds: ['glance'], energy: .5, alive: 1.2, arms: .3, carry: 'R' });
    const beat = { at: 10.4667, wind: UP, hit: FWD, anticipation: 2, top: 0, strike: 3, hold: 10, settle: 18, show: false };
    const capt = ctx.A.act(fig, { base: s => (s < 10.37 ? UP : idle(s)), beats: [beat] });

    ctx.skipArrows(a => ['qiArch2:6', 'qiArch2:14', 'qiArch2:7', 'qiArch2:15'].includes(a.by) && a.t0 < 12.4);
    return { archers, capt };
  },

  cam(ctx, f) {
    const k = Math.min(1, Math.max(0, f / 41));
    return {
      pos: ctx.v(-45.32 + (-45.43 + 45.32) * k, ctx.GY + 1.45, 29.56 + (29.48 - 29.56) * k),
      look: ctx.v(-49.38, ctx.GY + 1.6, 26.14), fov: 54, roll: -0.02,
    };
  },

  pose(ctx, f, s, st) {
    for (const a of st.archers) {
      a.seq.at(s, a.body(s));
      if (s > a.release + .5) { const sh = a.seq.list[0]; sh.mesh.visible = false; if (sh.streak) sh.streak.visible = false; }
    }
    ctx.stand('CAP', { x: -51.13, z: 28.76, yaw: ctx.yawOf(104) }, st.capt(s), s);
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

