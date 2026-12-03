// R12 · S46 `haldorEnd` · Haldor looks over the field; it is won (BENCH_ANNOTATED.md, R12). Haldor rides in and halts at
// (10.5, 13) on f14; his sword comes down from his thigh to hang at his side (f30-f42); his head turns from the rout to
// the field. His four guards come up at a jog and stop on four frames (f6, f10, f15, f20), then do four different things.
const STOPS = {
  QF1: { mark: [8.19, 15.76], facing: 96, f: 6, k: 1 },
  QF2: { mark: [8.75, 15.09], facing: 84, f: 10, k: 2 },
  QF3: { mark: [9.31, 14.42], facing: 70, f: 15, k: 3 },
  QF4: { mark: [10.63, 13.82], facing: 110, f: 20, k: 4, start: [6.0, 15.6] },
};
const OFFSET_Z = [.6, -.4, -.8, -.7];

export default {
  id: 'R12', figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'], focus: { behind: 8 },
  hide(ctx, st) {
    // every copy down within 8 m of the lens at 51.4 s is left out (the harness's keepOut adds about one more)
    return ctx.battle.downs.filter(d => d.t <= 51.4 && (() => { const w = ctx.battle.where(d.id, 51.4); return Math.hypot(w.x - 14.6, w.z - 16.4) < 8; })()).map(d => d.id);
  },
  setup(ctx) {
    const A = ctx.A, H = ctx.cast.HALDOR, PH = A.posesFor(H);
    const LOW = A.reach(H, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] });
    const HANG = A.reach(H, { lean: 0 }, { side: 'R', toward: [.3, -1, .08], extend: .98, blade: [.2, -.92, .25] });
    const UPFROM = (fig, base, out) => ({ ...base, ...A.reach(fig, base, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
    const act = {}, route = {};
    const T0 = ctx.shot.planAt;
    for (const [name, p] of Object.entries(STOPS)) {
      const fig = ctx.cast[name], Q = A.posesFor(fig), stopS = T0 + p.f / 30, [mx, mz] = p.mark;
      const from = p.start ?? [mx - 4.6 - .5 * p.k, mz + OFFSET_Z[p.k - 1]];
      route[name] = ctx.route([[T0 - 1.6, from[0], from[1]], [stopS, mx, mz, { yaw: ctx.yawOf(p.facing) }], [T0 + 4, mx, mz]], { leg: name });
      const runAt = { QF1: [Q.cheerWind, Q.cheer, { ...A.addPose(Q.cheer, { armR: [-.15, .05] }), lean: .04 }],
        QF4: [Q.cheerWind, UPFROM(fig, Q.heroStand, .18), UPFROM(fig, Q.heroStand, .18)] }[name];
      const base = { QF1: Q.heroStand, QF2: { ...Q.leanOnWeapon, headPitch: (Q.leanOnWeapon.headPitch ?? 0) + .25 }, QF3: { ...Q.restStand, headPitch: .26, headYaw: -.35 }, QF4: Q.heroStand }[name];
      const kinds = name === 'QF2' ? ['glance', 'hitch'] : ['glance', 'shiftFoot'];
      const beats = runAt ? [{ at: T0 + { QF1: 24, QF4: 40 }[name] / 30, wind: runAt[0], hit: runAt[1], anticipation: 5, top: 1, strike: 3,
        hold: name === 'QF1' ? 12 : 14, settle: 12, show: false, then: runAt[2] }] : [];
      act[name] = A.act(fig, { base: A.idle(51 + 5 * p.k, { base, kinds, energy: name === 'QF2' ? 1 : .7, alive: name === 'QF2' ? 2.2 : 1.2, carry: 'R' }), beats });
    }
    const st = { LOW, HANG, act, route, stops: STOPS };
    // no guard within 0.7 m of another, none within 0.8 m of Haldor's horse, on any frame
    const hp = new ctx.T.Vector3(), names = Object.keys(STOPS);
    for (let f = 0; f < ctx.shot.frames; f += 2) {
      ctx.posedAt(f, st); ctx.horse.HALDOR.getWorldPosition(hp); const s = T0 + f / 30;
      const w = names.map(n => st.route[n](s));
      names.forEach((n, i) => {
        const dh = Math.hypot(w[i].x - hp.x, w[i].z - hp.z); if (dh < .8) ctx.log('R12 f' + f + ' ' + n + ' is ' + dh.toFixed(2) + ' m from the horse');
        for (let j = i + 1; j < names.length; j++) { const d = Math.hypot(w[i].x - w[j].x, w[i].z - w[j].z); if (d < .7) ctx.log('R12 f' + f + ' ' + n + ' and ' + names[j] + ' are ' + d.toFixed(2) + ' m apart'); }
      });
    }
    return st;
  },
  cam(ctx, f) {
    const k = f / 77;   // the lens pushes in on a straight line, its look fixed on the field
    return { pos: ctx.v(ctx.lerp(14.79, 14.33, k), ctx.GY + 2.2, ctx.lerp(16.60, 16.21, k)), look: ctx.v(9.98, ctx.GY + 2.5, 13.62), fov: 40, roll: .157 };
  },
  pose(ctx, f, s, st) {
    const A = ctx.A, H = ctx.cast.HALDOR;
    // his sword arm: from the thigh (LOW) to hanging at his side (HANG by f42), and the breath out (spine) on f48-f56
    const arm = { ...A.blendPose(st.LOW, st.HANG, ctx.smooth(30, 42, f), H, true) };
    if (f >= 48 && f <= 56) arm.spine = .04 * Math.sin(Math.PI * (f - 48) / 8);
    ctx.rideHaldor(s, arm);
    if (f >= 24 && f <= 32) ctx.horse.HALDOR.neck.rotation.x += -.12 * Math.sin(Math.PI * (f - 24) / 8);   // two tosses of the head
    if (f >= 56 && f <= 64) ctx.horse.HALDOR.neck.rotation.x += -.12 * Math.sin(Math.PI * (f - 56) / 8);
    for (const name of ['QF1', 'QF2', 'QF3', 'QF4']) {
      const p = st.stops[name], T0 = ctx.shot.planAt, w = st.route[name](s);
      if (s < T0 + p.f / 30 + 1e-6 && (w.stride ?? 0) > .02) ctx.act(name, w, s, A.runStyle(w, { carry: 'shield', weight: 1, who: A.groupRun(4, 61)[p.k - 1] }));
      else ctx.stand(name, { x: p.mark[0], z: p.mark[1], yaw: ctx.yawOf(p.facing) }, st.act[name](s), s);
    }
  },
  faces: [
    { f: 0, who: 'HALDOR', emotion: 'fury', snap: true, look: [40, 3 + 1.6, 70] },
    { f: 20, who: 'HALDOR', emotion: 'resolve' },
    { f: 30, who: 'HALDOR', emotion: 'resolve', look: [45, 3 + 1.6, 19] },
    { f: 48, who: 'HALDOR', emotion: 'calm' },
    { f: 0, who: 'QF1', emotion: 'fury', snap: true },
    { f: 24, who: 'QF1', emotion: 'joy' },
    { f: 0, who: 'QF2', emotion: 'groggy', snap: true },
    { f: 51, who: 'QF2', emotion: 'smile' },
    { f: 0, who: 'QF3', emotion: 'notice', snap: true, look: 'HALDOR' },
    { f: 24, who: 'QF3', emotion: 'notice', look: [45, 3 + 1.6, 19] },
    { f: 36, who: 'QF3', emotion: 'smile' },
    { f: 0, who: 'QF4', emotion: 'resolve', snap: true },
    { f: 41, who: 'QF4', emotion: 'joy' },
  ],
};
