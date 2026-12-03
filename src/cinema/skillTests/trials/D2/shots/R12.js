// R12 · S46 `haldorEnd` · 78 frames · Haldor looks over the won field, his four guards come up
// (model: CAMERA_SHOTS S14's tilted push-in; CROWD_SHOTS S3's five; FACIAL_ACTING). The five, the line behind soft.
'use strict';
import { project } from '../c2-project.js';

// straight between keys at an even rate on the shot's frame
const keyed = (keys, f) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) {
    const k = (f - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]);
    return keys[i - 1][1].map((a, j) => a + (keys[i][1][j] - a) * k);
  }
  return keys[keys.length - 1][1];
};

const POS = [[0, [14.79, 2.2, 16.60]], [77, [14.33, 2.2, 16.21]]];
const LOOK = [10.50, 2.5, 13.00];

// the four guards: mark, the frame they stop on, the bearing they face (the block's table)
// (fix 1: QF3 stands clear of the horse's head from the lens; QF4's head is inside the right edge: marks moved as ordered.
//  fix 2 measures the MUZZLE, not the skull bone, and steers on it — see setup)
const GUARDS = [
  { name: 'QF1', mx: 8.88, mz: 14.77, stop: 6, bearing: 96 },
  { name: 'QF2', mx: 9.81, mz: 13.98, stop: 10, bearing: 84 },
  { name: 'QF3', mx: 11.49, mz: 11.66, stop: 15, bearing: 110 },
  { name: 'QF4', mx: 12.00, mz: 11.37, stop: 20, bearing: 125 },
];

export default {
  id: 'R12',
  figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'],
  focus: { behind: 8 },
  look: { expose: true },

  // every copy dead within 8 m of the lens (one lay dark at the frame's left edge in the Fable build)
  hide(ctx) {
    return ctx.battle.downs
      .filter(d => d.t < 54 && (w => Math.hypot(w.x - 14.6, w.z - 16.4) < 8)(ctx.battle.where(d.id, 51.4)))
      .map(d => d.id);
  },

  setup(ctx) {
    const fig = ctx.cast.HALDOR;
    // the sword: down at his thigh (LOW), then hanging at his side (HANG); a breath out at f48
    const LOW = { lean: 0, ...ctx.A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }) };
    const HANG = { lean: 0, ...ctx.A.reach(fig, { lean: 0 }, { side: 'R', toward: [.3, -1, .08], extend: .98, blade: [.2, -.92, .25] }) };
    const arm = f => {
      const p = ctx.A.blendPose(LOW, HANG, ctx.smooth(30, 42, f), fig, true);
      return { ...p, spine: (p.spine ?? 0) + .04 * Math.sin(Math.PI * ctx.clamp((f - 48) / 8)) };
    };
    const who = ctx.A.groupRun(4, 61);
    const routeOf = (g, i) => ctx.route([[51.4 - 1.6, g.mx - 4.6 - .5 * (i + 1), g.mz + [.6, -.4, .5, -.7][i]],
      [51.4 + g.stop / 30, g.mx, g.mz, { yaw: ctx.yawOf(g.bearing) }],
      [55.4, g.mx, g.mz, { yaw: ctx.yawOf(g.bearing) }]], { leg: g.name });
    const guards = GUARDS.map((g, i) => {
      const P = ctx.A.posesFor(ctx.cast[g.name]);
      const route = routeOf(g, i);
      let act;
      if (g.name === 'QF1') act = ctx.A.act(ctx.cast.QF1, {
        base: ctx.A.idle(56, { base: P.heroStand, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' }),
        beats: [{ at: 51.4 + 24 / 30, wind: P.cheerWind, hit: P.cheer, anticipation: 5, top: 1, strike: 3, hold: 12, settle: 12, show: false,
          then: ctx.A.addPose(P.cheer, { armR: [-.15, .05], lean: .04 }) }] });
      else if (g.name === 'QF2') act = ctx.A.idle(61, { base: P.leanOnWeapon, kinds: ['lookDown', 'hitch'], energy: 1, alive: 2.2 });
      else if (g.name === 'QF3') act = ctx.A.idle(66, { base: { ...P.restStand, headPitch: .26, headYaw: -.35 }, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' });
      else { // QF4: his sword up (0.18 out from the hero stand), held 14 frames
        const UPH = out => ({ ...P.heroStand, ...ctx.A.reach(ctx.cast.QF4, P.heroStand, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
        act = ctx.A.act(ctx.cast.QF4, {
          base: ctx.A.idle(71, { base: P.heroStand, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' }),
          beats: [{ at: 51.4 + 40 / 30, wind: P.cheerWind, hit: UPH(.18), anticipation: 5, top: 1, strike: 3, hold: 14, settle: 12, show: false, then: UPH(.18) }] });
      }
      return { ...g, i, route, act, yaw: ctx.yawOf(g.bearing) };
    });

    // the lens: the look point is steerable (FIX 2 may turn the lens 0.25 m along the picture's right)
    const look = [LOOK[0], LOOK[1], LOOK[2]];
    const base = t => {
      const f = (t - ctx.shot.planAt) * ctx.FPS;
      const [px, py, pz] = keyed(POS, f);
      return { pos: ctx.v(px, ctx.GY + py, pz), look: ctx.v(look[0], ctx.GY + look[1], look[2]), fov: 40, roll: .157 };
    };
    const st = { arm, who, guards, cam: base };
    // FIX 2: the check measured the horse's skull bone (`horse.HALDOR.head`), the BACK of its head; the muzzle reaches
    // about 0.5 m further east and covers QF3's face at about x 0.55 on f20-f77 of the page. Measure the MUZZLE instead
    // (head bone + (0.55, -0.15, 0)) and steer on it: QF3's face x >= muzzle x + 0.12; QF4's face x >= QF3's + 0.15 and
    // <= 0.84; QF1's face x >= -0.84 (the order's wanted values, on f20, f30, f45, f60, f77).
    const RIGHT = [.643, -.766];
    const along = (p, m) => p.clone().add(ctx.v(m * RIGHT[0], 0, m * RIGHT[1]));
    const measure = () => {
      const out = [];
      for (const f of [20, 30, 45, 60, 77]) {
        ctx.posedAt(f, st);
        ctx.horse.HALDOR.updateMatrixWorld(true);
        const c = base(ctx.shot.planAt + f / ctx.FPS);
        const muzzle = ctx.horse.HALDOR.head.getWorldPosition(ctx.v(0, 0, 0)).add(ctx.v(.55, -.15, 0));
        const h1 = ctx.headOf('QF1').clone(), h3 = ctx.headOf('QF3').clone(), h4 = ctx.headOf('QF4').clone();
        const q4 = project(ctx, c, h4)[0];
        // where QF4's face would land if it were moved 0.25 m along the picture's right: the 0.84 test on it. `unit` is
        // the same move per world metre, so a wanted gap in picture x can be turned into metres to walk the mark.
        const q4moved = project(ctx, c, along(h4, .25))[0];
        out.push({ f, mx: project(ctx, c, muzzle)[0], q1: project(ctx, c, h1)[0], q3: project(ctx, c, h3)[0], q4, q4moved, unit: (q4moved - q4) / .25 });
      }
      return out;
    };
    const judge = (tag, rows) => {
      for (const r of rows) ctx.log(tag, 'f' + r.f, 'muzzle', +r.mx.toFixed(3), 'QF1', +r.q1.toFixed(3), 'QF3', +r.q3.toFixed(3), 'QF4', +r.q4.toFixed(3), 'QF3-muzzle', +(r.q3 - r.mx).toFixed(3), 'QF4-QF3', +(r.q4 - r.q3).toFixed(3));
      const q1ok = rows.every(r => r.q1 >= -.84);
      const q3ok = rows.every(r => r.q3 >= r.mx + .12);
      const q4low = rows.every(r => r.q4 >= r.q3 + .15), q4hi = rows.every(r => r.q4 <= .84);
      ctx.log(tag, 'pass QF1', q1ok, 'QF3', q3ok, 'QF4', q4low && q4hi);
      return { q1ok, q3ok, q4ok: q4low && q4hi, low: !q4low, high: !q4hi };
    };
    const shift = (name, dx, dz) => {
      const gd = guards.find(g => g.name === name);
      gd.mx += dx; gd.mz += dz; gd.route = routeOf(gd, gd.i);
    };
    const snap = () => ({ marks: guards.map(g => [g.name, g.mx, g.mz]), look: [...look] });
    const restore = s => {
      for (const [name, mx, mz] of s.marks) { const gd = guards.find(g => g.name === name); gd.mx = mx; gd.mz = mz; gd.route = routeOf(gd, gd.i); }
      look[0] = s.look[0]; look[1] = s.look[1]; look[2] = s.look[2];
    };
    const score = (o, rows) => (o.q3ok ? 0 : 1e6) + (o.q4ok ? 0 : 1e5) + (o.q1ok ? 0 : 1e4)
      + rows.reduce((t, r) => t + Math.max(0, r.mx + .12 - r.q3) * 1e3 + (Math.max(0, r.q3 + .15 - r.q4) + Math.max(0, r.q4 - .84)) * 1e2 + Math.max(0, -.84 - r.q1), 0);
    let rows = measure(), ok = judge('muzzle try 0', rows);
    let best = { tag: 0, rows, ok, state: snap(), score: score(ok, rows) };
    let tries = 1;
    while (tries < 5 && !(ok.q3ok && ok.q4ok)) {
      const k = tries;
      if (!ok.q3ok) {
        // QF3 is behind the muzzle: move QF3 AND QF4 together 0.25 m along the picture's right. If that would take QF4
        // past 0.84, turn the lens instead: the look point 0.25 m along the same line (everyone shifts left in the
        // picture), QF3 and QF4 not moved, which leaves QF4 headroom for the next try's world shift.
        const worst = Math.max(...rows.map(r => r.q4moved));
        if (worst > .84) {
          look[0] += .25 * RIGHT[0]; look[2] += .25 * RIGHT[1];
          ctx.log('muzzle try ' + k, 'QF4 would pass 0.84 (' + worst.toFixed(3) + '): turned the lens 0.25 m, QF3/QF4 not moved');
        } else {
          shift('QF3', .25 * RIGHT[0], .25 * RIGHT[1]);
          shift('QF4', .25 * RIGHT[0], .25 * RIGHT[1]);
          ctx.log('muzzle try ' + k, 'moved QF3 and QF4 0.25 m along (0.643,-0.766)');
        }
      } else {
        // QF4 alone, on the same picture-right line: move it only as far as the wanted bound needs, and never past the
        // 0.84 the next check keeps (the order's own ceiling). Not a move the order names; it keeps its two wanted numbers
        // for QF4 together. With no room left, stop: nothing useful is left to try.
        const need = ok.low
          ? Math.max(...rows.map(r => ((r.q3 + .15) - r.q4) / r.unit))
          : Math.max(...rows.map(r => (r.q4 - .84) / r.unit));
        const room = Math.min(...rows.map(r => (.84 - r.q4) / r.unit));
        const step = ok.low ? Math.min(need, room) : need;
        if (step <= .01) { ctx.log('muzzle try ' + k, 'QF4 has no room left to 0.84 (worst x ' + Math.max(...rows.map(r => r.q4)).toFixed(3) + '); no useful move left'); break; }
        shift('QF4', step * RIGHT[0], step * RIGHT[1]);
        ctx.log('muzzle try ' + k, (ok.low ? 'QF4 too close to QF3' : 'QF4 past 0.84') + ': moved QF4 ' + step.toFixed(3) + ' m along (0.643,-0.766)');
      }
      rows = measure(); ok = judge('muzzle try ' + k, rows); tries = k + 1;
      const sc = score(ok, rows);
      if (sc < best.score) best = { tag: k, rows, ok, state: snap(), score: sc };
    }
    if (best.tag !== tries - 1) {
      restore(best.state);
      ctx.log('muzzle kept try ' + best.tag + ' (best of ' + tries + ')');
      judge('muzzle kept try ' + best.tag, best.rows);
      ok = best.ok;
    }
    if (!(ok.q3ok && ok.q4ok)) ctx.log('muzzle: out of range after ' + tries + ' tries; kept the best that runs');
    if (!ok.q1ok) ctx.log('muzzle: QF1 left of -0.84 on some frame; the order names no move for QF1');
    return st;
  },

  cam(ctx, f, t, st) { return st.cam(t); },

  pose(ctx, f, s, st) {
    const g = (s - ctx.shot.planAt) * 30;
    ctx.rideHaldor(s, st.arm(g));
    // the horse is not a statue: two tosses of its head
    for (const f0 of [24, 56]) if (g >= f0 && g <= f0 + 8) ctx.horse.HALDOR.neck.rotation.x -= .12 * Math.sin(Math.PI * (g - f0) / 8);
    for (let k = 0; k < 4; k++) {
      const gd = st.guards[k], w = gd.route(s);
      if (w.stride > .02) ctx.act(gd.name, w, s, ctx.A.runStyle(w, { carry: 'shield', weight: 1, who: st.who[k] }));
      else ctx.stand(gd.name, { x: gd.mx, z: gd.mz, yaw: ctx.yawOf(gd.bearing) }, gd.act(s), s);
    }
  },

  faces: [
    { f: 0, who: 'HALDOR', emotion: 'fury', look: [40, 4.6, 70], snap: true },
    { f: 20, who: 'HALDOR', emotion: 'resolve' },
    { f: 30, who: 'HALDOR', emotion: 'resolve', look: [45, 4.6, 19] },
    { f: 48, who: 'HALDOR', emotion: 'calm' },
    { f: 0, who: 'QF1', emotion: 'fury', snap: true },
    { f: 24, who: 'QF1', emotion: 'joy' },
    { f: 0, who: 'QF2', emotion: 'groggy', snap: true },
    { f: 51, who: 'QF2', emotion: 'smile' },
    { f: 0, who: 'QF3', emotion: 'notice', look: 'HALDOR', snap: true },
    { f: 36, who: 'QF3', emotion: 'smile', look: [45, 4.6, 19] },
    { f: 0, who: 'QF4', emotion: 'resolve', snap: true },
    { f: 41, who: 'QF4', emotion: 'joy' },
  ],
};
