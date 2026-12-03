// R03 · plan `firstVolley` · 42 frames · a rank ordered and loosing (model: ARCHERY S3 order).
// The captain's sword arm snaps down at f11-f14 (11 = 10.40 s, the order); four archers loose on four frames
// (f20 AR2, f21 AR3, f22 AR1, f26 AR4), the bow in the RIGHT fist so the string hand is off the lens's side.
import { project, worldOf } from '../c1-project.js';

const F = 1 / 30;
const SKY = [-15, 35, 26];   // [x, GY + 32, z]: the arrows' way out of the bow
const FOV = 50;              // fix: 44 -> 50, the captain's raised sword no longer cut by the top-left

// the marks and the four releases (each archer: mark, bearing, stance, slot in the release order)
const ARCHERS = [
  { name: 'AR1', x: -50.30, z: 27.32, bearing: 359, kneel: true, slot: 2 },
  { name: 'AR2', x: -49.71, z: 26.33, bearing: 0, kneel: false, slot: 0 },
  { name: 'AR3', x: -48.88, z: 25.58, bearing: 0, kneel: true, slot: 1 },
  { name: 'AR4', x: -48.35, z: 24.66, bearing: 1, kneel: false, slot: 3 },
];
const STANDING = { footL: [-.2, -.03, 0], footR: [.2, .03, 0], hips: [0, 0, .04] };
const KNEELING = { footL: [-.17, -.2, 0], footR: [.19, .12, 0], hips: [0, -.03, .44] };
const LEAN = [.05, -.07, .1, -.03], TILT = [.03, -.05, -.02, .06];

/** The base lens (HARNESS_API section 2): the fix's checks read their points through it. */
const baseCam = (ctx, f, st) => {
  const k = Math.min(1, f / 41);
  const x = st.pos[0] + (-45.43 - st.pos[0]) * k, y = st.pos[1], z = st.pos[2] + (29.48 - st.pos[2]) * k;
  return { pos: ctx.v(x, ctx.GY + y, z), look: ctx.v(st.look[0], ctx.GY + st.look[1], st.look[2]), fov: FOV, roll: -0.02 };
};

export default {
  id: 'R03',
  figs: ['CAP', 'AR1', 'AR2', 'AR3', 'AR4'],
  focus: { behind: 9, keepBehind: 6.5 },
  arrows: { bows: true },
  look: { expose: true },
  hide() {
    return ['qiArch2:4', 'qiArch2:5', 'qiArch2:6', 'qiArch2:7', 'qiArch2:12', 'qiArch2:13', 'qiArch2:14', 'qiArch2:15'];
  },
  setup(ctx) {
    const A = ctx.A, GY = ctx.GY, inW = 10.40;
    const order = ctx.AR.rankOrder(4, { order: inW, react: [.2, .5], since: 8.40, seed: 11 });
    ctx.log(`releases ${order.map(o => o.release.toFixed(3)).join(', ')}`);

    const body = {}, seqs = {};
    ARCHERS.forEach((a, k) => {
      const fig = ctx.cast[a.name], yaw = ctx.yawOf(a.bearing);
      // the body solved once: the stance on its legs, then every frame its own lean, tilt and spine
      const r = A.resolve(fig, { x: a.x, z: a.z, yaw, y: GY }, a.kneel ? KNEELING : STANDING);
      body[a.name] = s => ({ ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: GY,
        lean: (a.kneel ? .05 : 0) + LEAN[k] + .012 * Math.sin(1.7 * s + k),
        tilt: TILT[k] + .01 * Math.sin(1.3 * s + 2 * k),
        spine: -.012 * Math.sin(2.3 * s + 3.3 * k) });

      // the archer: the bow in the RIGHT hand, its root the scene so the arrows are drawn
      const archer = ctx.AR.createArcher(fig, { hand: 'R', root: fig.parent, cheek: .05, pose: ctx.poser(a.name) });
      // out of the bow: 45 m level toward the raiders' south block, (40 + 1.1 k) degrees up
      const dx0 = 12.15 - a.x, dz0 = 25.92 - a.z, n = Math.hypot(dx0, dz0) || 1, dx = dx0 / n, dz = dz0 / n;
      const el = (40 + 1.1 * k) * Math.PI / 180, run = 45 * Math.cos(el);
      const sky = ctx.v(a.x + dx * run, GY + 1.5 + 45 * Math.sin(el), a.z + dz * run);
      const slot = order[a.slot];
      seqs[a.name] = archer.shots([{ release: slot.release, speed: 50, arc: 'low', target: sky,
        beats: { ...slot.beats }, bodyAt: body[a.name], then: 'lower' }]);
    });
    ctx.AR.solveShots([seqs.AR1, seqs.AR2, seqs.AR3, seqs.AR4]);
    for (const a of ARCHERS) ctx.log(`${a.name} release ${seqs[a.name].list[0].release.toFixed(3)}`);

    // the engine's own arrows of these four are replaced by the kit's
    ctx.skipArrows(a => ['qiArch2:6', 'qiArch2:14', 'qiArch2:7', 'qiArch2:15'].includes(a.by) && a.t0 < 12.4);

    // ---- the captain
    const fig = ctx.cast.CAP, P = A.posesFor(fig);
    const UP = { ...P.commandRaise, ...A.reach(fig, P.commandRaise, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) };
    const FWD = { ...A.pointArm(fig, P.heroStand, [-.2, -.14, .97]), lean: .12, twist: .22, headYaw: -.1 };
    const REST = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .97, blade: [.4, -.35, .85] }) };
    const idle = A.idle(13, { base: P.heroStand, kinds: ['glance'], energy: .5, alive: 1.2, arms: .3, carry: 'R' });
    const capAct = A.act(fig, { base: s => (s < 10.37 ? UP : idle(s)),
      beats: [{ at: 10.4667, wind: UP, hit: FWD, anticipation: 2, top: 0, strike: 3, hold: 10, settle: 18, then: REST }] });

    const st = { body, seqs, capAct, pos: [-45.32, 1.45, 29.56], look: [-49.72, 1.72, 26.55] };

    // ---- fix 2: the lens widened and turned; here its picture is checked on the posed cast (setup runs on the page too)
    const FACE = ['CAP', 'AR1', 'AR2', 'AR3', 'AR4'];
    const bowTX = cam => {
      const bow = ctx.cast.AR4.props.bow;
      const tips = bow?.userData?.tips ?? [];
      if (!tips.length) { const h = ctx.cast.AR4.handL; return h ? [project(ctx, cam, worldOf(ctx, h))[0]] : []; }
      return tips.map(t => project(ctx, cam, bow.localToWorld(t.clone()))[0]);
    };
    const check = (tag) => {
      let tipOK = true, capFaceOK = true, facesOK = true, ar4OK = true;
      for (const f of [0, 5, 10, 21, 26]) {
        ctx.posedAt(f, st);
        const cam = baseCam(ctx, f, st), face = {};
        const tip = project(ctx, cam, worldOf(ctx, ctx.cast.CAP.props.tip));
        for (const n of FACE) face[n] = project(ctx, cam, ctx.headOf(n));
        const bx = bowTX(cam);
        if (f <= 10 && !(Math.abs(tip[0]) <= 0.92 && tip[1] <= 0.86)) tipOK = false;
        if (!(face.CAP[0] >= -0.66)) capFaceOK = false;
        for (const n of FACE) if (!(Math.abs(face[n][0]) <= 0.8)) facesOK = false;
        if (bx.length && !(Math.max(...bx) <= 0.9)) ar4OK = false;
        ctx.log(`R03 ${tag} f${f}`, 'CAP tip', tip.map(v => +v.toFixed(3)), 'CAP face', +face.CAP[0].toFixed(3),
          'faces', FACE.map(n => `${n} ${+face[n][0].toFixed(3)}`).join(' '), 'AR4 bow', bx.map(v => +v.toFixed(3)));
      }
      return { tipOK, capFaceOK, facesOK, ar4OK };
    };
    let res = check(0);
    for (let k = 1; k <= 3 && !res.tipOK; k++) {
      st.look[0] += -0.19; st.look[2] += 0.23;   // 0.3 m toward the captain
      ctx.log('R03 look moved toward CAP', st.look.map(v => +v.toFixed(3)));
      res = check(k);
    }
    ctx.log('R03 lens result', res);
    return st;
  },
  cam(ctx, f, t, st) {
    return baseCam(ctx, f, st);
  },
  pose(ctx, f, s, st) {
    for (const a of ARCHERS) {
      const seq = st.seqs[a.name];
      seq.at(s, st.body[a.name](s));
      // after half a second the arrow and its streak are gone (the sky's arrows are the engine's)
      const sh = seq.list[0];
      if (s > sh.release + .5) { sh.mesh.visible = false; if (sh.streak) sh.streak.visible = false; }
    }
    ctx.stand('CAP', { x: -50.81, z: 28.38, yaw: ctx.yawOf(104) }, st.capAct(s), s);
  },
  faces: [
    { f: 0, who: 'CAP', emotion: 'fury', snap: true },
    { f: 9, who: 'CAP', emotion: 'shout', blink: false },
    { f: 26, who: 'CAP', emotion: 'notice', look: SKY },
    { f: 0, who: 'AR1', emotion: 'fury', look: SKY, blink: false, snap: true },
    { f: 30, who: 'AR1', emotion: 'notice' },
    { f: 0, who: 'AR2', emotion: 'notice', look: SKY, snap: true },
    { f: 6, who: 'AR2', emotion: 'fury', blink: false },
    { f: 28, who: 'AR2', emotion: 'notice' },
    { f: 0, who: 'AR3', emotion: 'fury', look: SKY, blink: false, snap: true },
    { f: 29, who: 'AR3', emotion: 'notice' },
    { f: 36, who: 'AR3', emotion: 'resolve' },
    { f: 0, who: 'AR4', emotion: 'fury', look: SKY, blink: false, snap: true },
    { f: 27, who: 'AR4', emotion: 'shout' },
    { f: 34, who: 'AR4', emotion: 'notice' },
  ],
};
