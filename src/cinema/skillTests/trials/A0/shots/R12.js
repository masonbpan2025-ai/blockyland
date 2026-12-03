// R12 · S46 `haldorEnd` · Haldor looks over the field; it is won (BENCH_ANNOTATED.md R12).
import { line } from '../util.js';
const GUARDS = [
  { name: 'QF1', m: [8.88, 14.77], face: 96, stop: 6 },
  { name: 'QF2', m: [9.81, 13.98], face: 84, stop: 10 },
  { name: 'QF3', m: [11.22, 11.91], face: 110, stop: 15 },
  { name: 'QF4', m: [12.18, 11.15], face: 125, stop: 20 },
];
export default {
  id: 'R12', figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'], focus: { behind: 8 },
  setup(ctx) {
    const { A } = ctx, H = ctx.cast.HALDOR, at = f => ctx.shot.planAt + f / 30;
    const LOW = { lean: 0, ...A.reach(H, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }) };
    const HANG = { lean: 0, ...A.reach(H, { lean: 0 }, { side: 'R', toward: [.3, -1, .08], extend: .98, blade: [.2, -.92, .25] }) };
    const runs = A.groupRun(4, 61), G = {};
    GUARDS.forEach((g, i) => {
      const k = i + 1, fig = ctx.cast[g.name], P = A.posesFor(fig), [mx, mz] = g.m, yaw = ctx.yawOf(g.face);
      const UP = out => ({ ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
      const rt = ctx.route([[51.4 - 1.6, mx - 4.6 - .5 * k, mz + [.6, -.4, .5, -.7][i]], [at(g.stop), mx, mz, { yaw }], [55.4, mx, mz]], { leg: g.name });
      const beat = { anticipation: 5, top: 1, strike: 3, hold: 10, settle: 12, show: false };
      let act;
      if (g.name === 'QF1') {
        act = A.act(fig, { base: A.idle(51 + 5 * k, { base: P.heroStand, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' }),
          beats: [{ ...beat, at: at(24), wind: P.cheerWind, hit: P.cheer, hold: 12, then: A.addPose(P.cheer, { armR: [-.15, .05], lean: .04 }) }] });
      } else if (g.name === 'QF2') {
        act = A.idle(51 + 5 * k, { base: P.leanOnWeapon, kinds: ['lookDown', 'hitch'], energy: 1, alive: 2.2, carry: 'R' });
      } else if (g.name === 'QF3') {
        act = A.idle(51 + 5 * k, { base: { ...P.restStand, headPitch: .26, headYaw: -.35 }, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' });
      } else {
        const up = UP(.18);
        act = A.act(fig, { base: A.idle(51 + 5 * k, { base: P.heroStand, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' }),
          beats: [{ ...beat, at: at(40), wind: P.cheerWind, hit: up, hold: 14, then: A.addPose(up, { armR: [-.1, .04], lean: .04 }) }] });
      }
      G[g.name] = { rt, act, yaw, mx, mz, who: runs[i] };
    });
    // the dead near the lens (one lay dark at the frame's left edge in the Fable build)
    const dead = ctx.battle.downs.filter(d => d.t <= 51.4).filter(d => { const w = ctx.battle.where(d.id, 51.4); return Math.hypot(w.x - 14.6, w.z - 16.4) < 8; }).map(d => d.id);
    ctx.log('dead hidden near the lens', dead.length);
    return { LOW, HANG, G, dead };
  },
  hide(ctx, st) { return st.dead; },
  cam(ctx, f) {
    return { pos: line(ctx, [14.79, 1.5, 16.60], [14.33, 1.5, 16.21], 77, f), look: ctx.v(10.5, ctx.GY + 2.35, 13), fov: 40, roll: .157 };   // (lower than the plan's 2.2 m: from there the horse's head hid QF3's and QF4's faces)
  },
  pose(ctx, f, s, st) {
    const { A } = ctx, fig = ctx.cast.HALDOR;
    let arm = A.blendPose(st.LOW, st.HANG, ctx.smooth(30, 42, f), fig, true);
    const br = ctx.smooth(48, 52, f) - ctx.smooth(52, 56, f);
    if (br > 0) arm = A.addPose(arm, { spine: .04 * br, lean: -.015 * br });
    ctx.rideHaldor(s, arm);
    if (f >= 24 && f <= 32) ctx.horse.HALDOR.neck.rotation.x += -.12 * Math.sin(Math.PI * (f - 24) / 8);
    if (f >= 56 && f <= 64) ctx.horse.HALDOR.neck.rotation.x += -.12 * Math.sin(Math.PI * (f - 56) / 8);
    for (const g of GUARDS) {
      const G = st.G[g.name], w = G.rt(s);
      if (w.stride > .02) ctx.act(g.name, w, s, A.runStyle(w, { carry: 'shield', weight: 1, who: G.who }));
      else ctx.stand(g.name, { x: G.mx, z: G.mz, yaw: G.yaw }, G.act(s), s);
    }
  },
  faces(ctx) {
    const G = ctx.GY, ROUT = [40, G + 1.6, 70], FIELD_ = [45, G + 1.6, 19];
    return [
      { f: 0, who: 'HALDOR', emotion: 'fury', snap: true, look: ROUT }, { f: 20, who: 'HALDOR', emotion: 'resolve' },
      { f: 30, who: 'HALDOR', emotion: 'resolve', look: FIELD_ }, { f: 48, who: 'HALDOR', emotion: 'calm' },
      { f: 0, who: 'QF1', emotion: 'fury', snap: true }, { f: 24, who: 'QF1', emotion: 'joy' },
      { f: 0, who: 'QF2', emotion: 'groggy', snap: true }, { f: 51, who: 'QF2', emotion: 'smile', look: 'HALDOR' },
      { f: 0, who: 'QF3', emotion: 'notice', snap: true, look: 'HALDOR' }, { f: 36, who: 'QF3', emotion: 'smile', look: FIELD_ },
      { f: 0, who: 'QF4', emotion: 'resolve', snap: true }, { f: 41, who: 'QF4', emotion: 'joy' },
    ];
  },
};
