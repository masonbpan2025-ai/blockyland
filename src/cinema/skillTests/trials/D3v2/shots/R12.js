// R12 · S46 `haldorEnd` · 78 frames · Haldor looks over the field; it is won (model: CAMERA_SHOTS S14; CROWD_SHOTS S3's five).
// The four guards come up at a jog and stop on four different frames; his sword comes down to hang at his side; two head
// tosses keep the horse alive; the tilted lens keeps pushing in on his calm face.
const PI = Math.PI, REST = { QF1: 6, QF2: 10, QF3: 15, QF4: 20 };
const MARK = { QF1: [8.88, 14.77, 96], QF2: [11.75, 14.45, 110], QF3: [7.00, 15.60, 135], QF4: [12.40, 10.00, 150] };

export default {
  id: 'R12',
  figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'],
  focus: { behind: 8 },
  look: { expose: true },
  hide(ctx) {
    return ctx.battle.downs.filter(d => { const w = ctx.battle.where(d.id, 51.4); return w && Math.hypot(w.x - 14.6, w.z - 16.4) < 8; }).map(d => d.id);
  },
  setup(ctx) {
    const A = ctx.A, st = { guard: {}, run: {}, UP: {} };
    const order = ['QF1', 'QF2', 'QF3', 'QF4'];
    order.forEach((name, i) => {
      const fig = ctx.cast[name], P = A.posesFor(fig), [mx, mz, facing] = MARK[name], stop = REST[name] / 30;
      const route = ctx.route([[51.4 - 1.6, name === 'QF2' ? 9.0 : mx - 4.6 - .5 * (i + 1), name === 'QF2' ? 16.4 : mz + [.6, -.4, .5, -.7][i]], [ctx.shot.planAt + stop, mx, mz, { yaw: ctx.yawOf(facing) }], [55.4, mx, mz]], { leg: name });
      st.run[name] = (s) => { const w = route(s); return { w, q: A.runStyle(w, { carry: 'shield', weight: 1, who: A.groupRun(4, 61)[i] }) }; };
      const UP = out => ({ ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
      st.UP[name] = UP;
      if (name === 'QF2') {
        const base = A.addPose(A.blendPose(P.restStand, P.shieldBrace, .5, fig), { headPitch: .2 });
        // seed 64 (not the formula's 61): with the ordered kinds the 61-idle's hitch dips his head box to y0 -0.94 at f50;
        // 64 keeps it at -0.81 on every frame f10-f77, which the order's check asks (y0 -0.85 or more).
        st.guard[name] = A.idle(i === 1 ? 64 : 51 + 5 * (i + 1), { base, kinds: ['hitch', 'shiftFoot'], energy: 1, alive: 2.2, carry: { L: 'board', R: 'rest' } });
      } else if (name === 'QF3') {
        const base = A.addPose(P.shoulderArms, { headPitch: .26, headYaw: -.35 });
        st.guard[name] = A.idle(51 + 5 * (i + 1), { base, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' });
      } else if (name === 'QF1') {
        st.guard[name] = A.act(fig, { base: A.idle(51 + 5 * (i + 1), { base: P.heroStand, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' }), beats: [{ at: ctx.shot.planAt + 24 / 30, wind: P.cheerWind, hit: P.cheer, hold: 12, then: A.addPose(P.cheer, { armR: [-.15, .05], lean: .04 }), show: false }] });
      } else {
        st.guard[name] = A.act(fig, { base: A.idle(51 + 5 * (i + 1), { base: P.heroStand, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' }), beats: [{ at: ctx.shot.planAt + 40 / 30, wind: P.cheerWind, hit: { ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [.74, .68, -.1], extend: 1, blade: [.55, .8, -.2] }) }, hold: 14, then: A.addPose({ ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [.74, .68, -.1], extend: 1, blade: [.55, .8, -.2] }) }, { armR: [-.15, .05], lean: .04 }), show: false }] });
      }
    });
    return st;
  },
  cam(ctx, f, t) {
    const k = f / 77;
    return {
      pos: ctx.v(14.79 + (14.33 - 14.79) * k, ctx.GY + 2.2, 16.60 + (16.21 - 16.60) * k),
      look: ctx.v(10.50, ctx.GY + 2.5, 13.00), fov: 52, roll: .157,
    };
  },
  pose(ctx, f, s, st) {
    const A = ctx.A, fig = ctx.cast.HALDOR, P = A.posesFor(fig);
    const LOW = { lean: 0, ...A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }) };
    const HANG = { lean: 0, ...A.reach(fig, { lean: 0 }, { side: 'R', toward: [.5, -.86, .1], extend: .98, blade: [.55, -.7, .35] }) };
    let arm = A.blendPose(LOW, HANG, ctx.smooth(30, 42, f), fig, true);
    if (f >= 48 && f <= 56) arm = A.addPose(arm, { spine: .04 * Math.sin(PI * (f - 48) / 8) });
    ctx.rideHaldor(s, arm);
    if (f >= 24 && f <= 32) ctx.horse.HALDOR.neck.rotation.x -= .12 * Math.sin(PI * (f - 24) / 8);
    if (f >= 56 && f <= 64) ctx.horse.HALDOR.neck.rotation.x -= .12 * Math.sin(PI * (f - 56) / 8);
    for (const name of ['QF1', 'QF2', 'QF3', 'QF4']) {
      const [mx, mz, facing] = MARK[name];
      const r = st.run[name](s), w = r.w;
      if (w.stride > .02) ctx.act(name, w, s, r.q);
      else ctx.stand(name, { x: mx, z: mz, yaw: ctx.yawOf(facing) }, st.guard[name](s), s);
    }
  },
  faces: [
    { f: 0, who: 'HALDOR', emotion: 'fury', snap: true, look: [40, 3 + 1.6, 70] },
    { f: 20, who: 'HALDOR', emotion: 'resolve' },
    { f: 30, who: 'HALDOR', emotion: 'resolve', look: [45, 3 + 1.6, 19] },
    { f: 48, who: 'HALDOR', emotion: 'calm' },
    { f: 0, who: 'QF1', emotion: 'fury', snap: true },
    { f: 24, who: 'QF1', emotion: 'joy' },
    { f: 0, who: 'QF2', emotion: 'groggy', snap: true, look: [30, 3 + 1.6, 24] },
    { f: 51, who: 'QF2', emotion: 'smile' },
    { f: 0, who: 'QF3', emotion: 'notice', snap: true, look: 'HALDOR' },
    { f: 36, who: 'QF3', emotion: 'smile', look: [45, 3 + 1.6, 19] },
    { f: 0, who: 'QF4', emotion: 'resolve', snap: true },
    { f: 41, who: 'QF4', emotion: 'joy' },
  ],
};
