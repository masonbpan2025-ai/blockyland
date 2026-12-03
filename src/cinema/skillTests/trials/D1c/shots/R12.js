// R12 · S46 `haldorEnd` · 51.40-54.00 s · 78 frames · Haldor looks over the field; it is won.
// Model: CAMERA_SHOTS S14 (a tilted close shot that pushes in, the face easing from a scowl) and CROWD_SHOTS S3's five.
const MX = [8.88, 9.81, 11.22, 12.18], MZ = [14.77, 13.98, 11.91, 11.15], FACING = [96, 84, 110, 125];
const STOP = [51.6, 51.7333, 51.9, 52.0667];
export default {
  id: 'R12',
  figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'],
  focus: { behind: 8 },
  setup(ctx) {
    const B = ctx.A;
    const routes = [0, 1, 2, 3].map(k => ctx.route([[49.8, MX[k] - 4.6 - .5 * (k + 1), MZ[k] + [.6, -.4, .5, -.7][k]],
      [STOP[k], MX[k], MZ[k], { yaw: ctx.yawOf(FACING[k]) }], [55.4, MX[k], MZ[k]]], { leg: `QF${k + 1}` }));
    const acts = [0, 1, 2, 3].map(k => {
      const name = `QF${k + 1}`, fig = ctx.cast[name], P = B.posesFor(fig);
      const bases = [P.heroStand, { ...P.restStand, headPitch: .18, lean: .1 }, { ...P.restStand, headPitch: .26, headYaw: -.35 }, P.heroStand];
      const kinds = [['glance', 'shiftFoot'], ['lookDown', 'hitch'], ['glance', 'shiftFoot'], ['glance', 'shiftFoot']];
      const beats = [];
      if (k === 0) beats.push({ at: 52.2, wind: P.cheerWind, hit: P.cheer, hold: 12, settle: 12, then: B.addPose(P.cheer, { armR: [-.15, .05], lean: .04 }), show: false });
      if (k === 3) { const hit = { ...P.heroStand, ...B.reach(fig, P.heroStand, { side: 'R', toward: [.18, 1, .14], extend: 1, blade: 'arm' }) };
        beats.push({ at: 51.4 + 40 / 30, wind: P.cheerWind, hit, hold: 14, settle: 12, then: B.addPose(hit, { armR: [-.15, .05], lean: .04 }), show: false }); }
      return B.act(fig, { base: B.idle(51 + 5 * (k + 1), { base: bases[k], kinds: kinds[k], energy: k === 1 ? 1 : .7, alive: k === 1 ? 2.2 : 1.2, carry: 'R' }), beats });
    });
    const fig = ctx.cast.HALDOR, P = B.posesFor(fig);
    const LOW = B.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] });
    const HANG = B.reach(fig, { lean: 0 }, { side: 'R', toward: [.62, -1, .04], extend: .96, blade: [.4, -.9, .16] });
    const arm = f => f <= 30 ? { ...P.heroStand, ...LOW } : B.blendPose({ ...P.heroStand, ...LOW }, { ...P.heroStand, ...HANG }, ctx.smooth(30, 42, f), fig, true);
    // every copy dead within 8 m of the lens's foot at 51.4 s is left out
    const dead = ctx.battle.downs.filter(d => { const w = ctx.battle.where(d.id, 51.4); return Math.hypot(w.x - 14.6, w.z - 16.4) < 8; }).map(d => d.id);
    return { routes, acts, arm, dead };
  },
  hide(ctx, st) { return st.dead; },
  cam(ctx, f) {
    const k = f / 77;
    return { pos: ctx.v(ctx.lerp(14.79, 14.33, k), ctx.GY + 2.2, ctx.lerp(16.60, 16.21, k)),
      look: ctx.v(10.50, ctx.GY + 2.5, 13.00), fov: 40, roll: .157 };
  },
  pose(ctx, f, s, st) {
    ctx.rideHaldor(s, st.arm(f));
    if ((f >= 24 && f <= 32) || (f >= 56 && f <= 64)) {
      const a = f <= 32 ? [24, 32] : [56, 64];
      ctx.horse.HALDOR.neck.rotation.x += -.12 * Math.sin(Math.PI * (f - a[0]) / 8);
    }
    const B = ctx.A;
    for (let k = 0; k < 4; k++) {
      const name = `QF${k + 1}`, w = st.routes[k](s);
      if (w.stride > .02) ctx.act(name, w, s, B.runStyle(w, { carry: 'shield', weight: 1, who: B.groupRun(4, 61)[k] }));
      else ctx.stand(name, { x: MX[k], z: MZ[k], yaw: ctx.yawOf(FACING[k]) }, st.acts[k](s), s);
    }
  },
  faces: [
    { f: 0, who: 'HALDOR', emotion: 'fury', snap: true, look: [40, 4.6, 70] },
    { f: 20, who: 'HALDOR', emotion: 'resolve' },
    { f: 30, who: 'HALDOR', emotion: 'resolve', look: [45, 4.6, 19] },
    { f: 48, who: 'HALDOR', emotion: 'calm' },
    { f: 0, who: 'QF1', emotion: 'fury', snap: true },
    { f: 24, who: 'QF1', emotion: 'joy' },
    { f: 0, who: 'QF2', emotion: 'groggy', snap: true },
    { f: 51, who: 'QF2', emotion: 'smile' },
    { f: 0, who: 'QF3', emotion: 'notice', snap: true, look: 'HALDOR' },
    { f: 36, who: 'QF3', emotion: 'smile', look: [45, 4.6, 19] },
    { f: 0, who: 'QF4', emotion: 'resolve', snap: true },
    { f: 41, who: 'QF4', emotion: 'joy' },
  ],
};
