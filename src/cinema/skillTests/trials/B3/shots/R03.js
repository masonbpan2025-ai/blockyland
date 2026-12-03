// R03 · S07 `firstVolley` · the captain's arm comes down; four archers loose (BENCH_ANNOTATED.md, R03). The captain's
// arm drops at f11-f14 (the order at f12, 10.40 s); four bows loose on four frames (f20, f21, f22, f26), each arrow out
// of its bow 38-50 degrees up at the sky over the raiders' south block, the rank behind soft.
const SHOOTERS = ['AR1', 'AR2', 'AR3', 'AR4'];
const MARK = [[-50.30, 27.32], [-49.71, 26.33], [-48.88, 25.58], [-48.19, 24.47]];
const KNEEL = [true, false, true, false];
const BEARING = [359, 0, 0, 1];
const TOWARD = [12.15, 25.92];                                   // the raiders' south block
const LEAN = [.05, -.07, .1, -.03], TILT = [.03, -.05, -.02, .06];
// the release slots: AR2, AR3, AR1, AR4 in their order of release (earliest first): slot index -> archer index
const ARCHER_OF_SLOT = [1, 2, 0, 3];
const STAND = { footL: [-.2, -.03, 0], footR: [.2, .03, 0], hips: [0, 0, .04] };
const KNEEL_STANCE = { footL: [-.17, -.2, 0], footR: [.19, .12, 0], hips: [0, -.03, .44] };

const CAMF = (ctx, f) => { const k = f / 41;
  return { pos: ctx.v(ctx.lerp(-45.32, -45.43, k), ctx.GY + 1.45, ctx.lerp(29.56, 29.48, k)),
    look: ctx.v(-49.62, ctx.GY + 1.6, 26.43), fov: 44, roll: -.02 }; };

export default {
  id: 'R03', figs: ['CAP', 'AR1', 'AR2', 'AR3', 'AR4'], focus: { behind: 9, keepBehind: 5.5 },
  arrows: { bows: true }, look: { expose: true },
  hide(ctx, st) { return ['qiArch2:4', 'qiArch2:5', 'qiArch2:6', 'qiArch2:7', 'qiArch2:12', 'qiArch2:13', 'qiArch2:14', 'qiArch2:15', ...st.readable]; },
  setup(ctx) {
    const A = ctx.A, GY = ctx.GY;
    const seqs = [], bodies = [];
    // the four archers: a bow in the RIGHT hand (the lens stands south of archers who shoot east)
    const archers = SHOOTERS.map((name, i) => ctx.AR.createArcher(ctx.cast[name], { hand: 'R', root: ctx.cast[name].parent, cheek: .05, pose: ctx.poser(name) }));
    // where each archer stands, as a pose body (resolved once; the lean and tilt breathe per frame in `bodyAt`)
    const rest = SHOOTERS.map((name, i) => {
      const fig = ctx.cast[name], [x, z] = MARK[i], yaw = ctx.yawOf(BEARING[i]);
      const r = A.resolve(fig, { x, z, yaw, y: GY }, KNEEL[i] ? KNEEL_STANCE : STAND);
      return { r, fig };
    });
    const bodyOf = i => s => { const r = rest[i].r;
      return { ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: GY, lean: (KNEEL[i] ? .05 : 0) + LEAN[i] + .012 * Math.sin(1.7 * s + i),
        tilt: TILT[i] + .01 * Math.sin(1.3 * s + 2 * i), spine: -.012 * Math.sin(2.3 * s + 3.3 * i) }; };
    for (let i = 0; i < 4; i++) bodies.push(bodyOf(i));
    // the rank's releases, from the kit: nobody together; earliest first to AR2, AR3, AR1, AR4
    const R1 = ctx.AR.rankOrder(4, { order: 10.40, react: [.2, .5], since: 8.40, seed: 11 }).sort((a, b) => a.release - b.release);
    const TG = i => {  // the sky over the raiders: 45 m out along the archer's bearing to the block, at 40 + 1.1 i degrees up
      const [x, z] = MARK[i], dx = TOWARD[0] - x, dz = TOWARD[1] - z, n = Math.hypot(dx, dz), el = (40 + 1.1 * i) * Math.PI / 180;
      const D = 45 * Math.cos(el);
      return [x + dx / n * D, GY + 1.5 + 45 * Math.sin(el), z + dz / n * D];
    };
    const byArcher = [];
    for (let slot = 0; slot < 4; slot++) byArcher[ARCHER_OF_SLOT[slot]] = R1[slot];
    for (let i = 0; i < 4; i++) {
      const seq = archers[i].shots([{ release: byArcher[i].release, speed: 50, arc: 'low', target: TG(i), beats: { ...byArcher[i].beats },
        bodyAt: bodies[i], then: 'lower' }]);
      seqs.push(seq);
    }
    ctx.AR.solveShots(seqs);
    ctx.skipArrows(a => ['qiArch2:6', 'qiArch2:14', 'qiArch2:7', 'qiArch2:15'].includes(a.by) && a.t0 < 12.4);
    // the captain: an arm straight up (held from before the shot), down and out at the raiders on the order
    const fig = ctx.cast.CAP, P = A.posesFor(fig);
    const UP = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [.05, .85, .5], extend: 1, blade: 'arm' }) };
    const FWD = { ...A.pointArm(fig, P.heroStand, [-.1, -.6, .8]), lean: .12, twist: .1, headYaw: -.1 };
    const REST = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .97, blade: [.4, -.35, .85] }) };
    const idle = A.idle(13, { base: P.heroStand, kinds: ['glance'], energy: .5, alive: 1.2, arms: .3, carry: 'R' });
    const cap = A.act(fig, { base: s => (s < 10.37 ? UP : idle(s)), beats: [
      { at: ctx.shot.planAt + 14 / 30, wind: UP, hit: FWD, anticipation: 2, top: 0, strike: 3, hold: 10, settle: 18, then: REST, show: false }] });
    const st = { seqs, bodies, cap, TG, byArcher, readable: [] };
    // the rank copies a viewer could read on this lens (the count is five at most): found on every other frame, left out
    const names = ['CAP', 'AR1', 'AR2', 'AR3', 'AR4'], found = new Set();
    for (let f = 0; f < ctx.shot.frames; f += 2) {
      ctx.posedAt(f, st); const t = ctx.shot.planAt + f / 30, c = CAMF(ctx, f); const lens = ctx.fewLens(c, names, { behind: 9 })(t);
      for (const m of ctx.battle.men) { if (m.kind === 'horse') continue; const w = ctx.battle.state(m.idx, t); if (w.hidden || found.has(m.id)) continue;
        if (ctx.CS.readableOf(lens, { copies: [{ x: w.x, y: ctx.GY, z: w.z, up: 1.62, tall: m.tall ?? 1, dead: w.dead }] }).copies) found.add(m.id); }
    }
    st.readable = [...found];
    return st;
  },
  cam(ctx, f) { return CAMF(ctx, f); },
  pose(ctx, f, s, st) {
    ctx.stand('CAP', { x: -50.81, z: 28.38, yaw: ctx.yawOf(104) }, st.cap(s), s);
    for (let i = 0; i < 4; i++) {
      const seq = st.seqs[i];
      seq.at(s, st.bodies[i](s));
      // the sky's arrows are the engine's after half a second in the air: the shot's own arrow is out of the picture from there
      const sh = seq.list[0];
      if (s >= sh.release + .5) { sh.mesh.visible = false; if (sh.streak) sh.streak.visible = false; }
    }
  },
  faces: (ctx) => { const Y = ctx.GY + 32, L = [-15, Y, 26]; return [
    { f: 0, who: 'CAP', emotion: 'fury', snap: true }, { f: 9, who: 'CAP', emotion: 'shout', blink: false }, { f: 16, who: 'CAP', emotion: 'shout', blink: true },
    { f: 26, who: 'CAP', emotion: 'notice', look: L },
    { f: 0, who: 'AR1', emotion: 'fury', snap: true, look: L, blink: false }, { f: 30, who: 'AR1', emotion: 'notice', blink: true },
    { f: 0, who: 'AR2', emotion: 'notice', snap: true, look: L }, { f: 6, who: 'AR2', emotion: 'fury', blink: false }, { f: 28, who: 'AR2', emotion: 'notice', blink: true },
    { f: 0, who: 'AR3', emotion: 'fury', snap: true, look: L, blink: false }, { f: 29, who: 'AR3', emotion: 'notice', blink: true }, { f: 36, who: 'AR3', emotion: 'resolve', blink: true },
    { f: 0, who: 'AR4', emotion: 'fury', snap: true, look: L, blink: false }, { f: 27, who: 'AR4', emotion: 'shout', blink: true }, { f: 34, who: 'AR4', emotion: 'notice', blink: true },
  ]; },
};
