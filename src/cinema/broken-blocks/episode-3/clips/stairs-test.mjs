// node stairs-test.mjs : the Envoy's planned legs on the altar's stairs, tested as boxes against the tread solids (B-28, no page needed)
import { stairGait } from './stairs.js';
const PI = Math.PI, PY = 14, ALT = 16, NORTH = 0, SOUTH = PI;
const surf = z => z >= 6 ? PY : z >= 5 ? PY + .5 : z >= 4 ? PY + 1 : z >= 3 ? PY + 1.5 : z >= -2 ? PY + 2 : z >= -3 ? PY + 1 : PY;
const fig = { spec: { leg: { size: [.24, .75, .24], foot: { size: [.25, .1, .29] } } }, baseScale: 1.03, legLen: .75, legJoint: .5, legR: { position: { x: .125 } } };
const STEPD = +(process.env.STEPD ?? .24), SWD = +(process.env.SWD ?? .3), STEP = .28, SWING = .24, CLIMB0 = .1, ET = 25.2, EA = { x: 0, z: 6.6 }, EB = { x: 0, z: 1.825 };
const UP = JSON.parse(process.env.UP ?? 'null') ?? [['R', 5.8, .5], ['L', 5.45, .5], ['R', 4.8, 1], ['L', 4.45, 1], ['R', 3.8, 1.5], ['L', 3.45, 1.5], ['R', 2.75, 2], ['L', 2.3, 2], ['R', 1.9, 2], ['L', 1.75, 2]];
const DOWN = JSON.parse(process.env.DOWN ?? 'null') ?? [['L', 2.4, 2], ['R', 2.8, 2], ['L', 3.4, 1.5], ['R', 3.85, 1.5], ['L', 4.4, 1], ['R', 4.85, 1], ['L', 5.4, .5], ['R', 5.85, .5], ['L', 6.4, 0], ['R', 6.9, 0], ['L', 7.0, 0]];
const upSteps = UP.map(([foot, lz, r], i) => ({ foot, s: EA.z - lz, h: PY + r, t0: CLIMB0 + i * STEP, t1: CLIMB0 + i * STEP + SWING }));
const GC = stairGait(fig, { O: [EA.x, EA.z], yaw: NORTH, feet: { L: { s: 0, h: PY }, R: { s: 0, h: PY } }, steps: upSteps, clear: sS => surf(EA.z - sS), hipPhase: +(process.env.HPU ?? .7), from: 0, to: upSteps.at(-1).t1 + .35, lean: .12, settle: .3 });
const downSteps = DOWN.map(([foot, lz, r], i) => ({ foot, s: lz - EB.z, h: PY + r, t0: ET + .75 + i * STEPD, t1: ET + .75 + i * STEPD + SWD }));
const GD = stairGait(fig, { O: [EB.x, EB.z], yaw: SOUTH, feet: { L: { s: 0, h: ALT }, R: { s: 0, h: ALT } }, steps: downSteps, clear: sS => surf(EB.z + sS), hipPhase: +(process.env.HPD ?? .5), from: ET + .6, to: downSteps.at(-1).t1 + .35, lean: .1, settle: .3 });
// the solids: height of the column at z (x within the stairs)
const s = 1.03, gap = .125, up = .375, lo = .375;
const rot = (a, y, z) => [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];     // about x (y up, z back)
function boxPts(c, h, R) { const out = []; for (const sx of [-1, 0, 1]) for (const sy of [-1, 0, 1]) for (const sz of [-1, 0, 1]) { if (!sx && !sy && !sz) continue; out.push(R(sx * h[0], sy * h[1], sz * h[2], c)); } return out; }
function parts(p, yaw) {
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw), Hh = p.hipH, out = [];
  const W = (lx, ly, lz) => [p.x + rx * lx * s + fx * -lz * s, Hh + ly * s, p.z + rz * lx * s + fz * -lz * s];   // local x right, y up (from the hip joint), z back
  for (const [k, sg] of [['L', -1], ['R', 1]]) {
    const th = p['leg' + k], kn = p['knee' + k], x0 = sg * gap;
    // the limb boxes: the thigh from the hip to the knee, the shin to the ankle (a .24 square), the foot
    const kneeP = (() => { const [y, z] = rot(th, -up, 0); return [x0, y, z]; })();
    const ang2 = th - kn, [sy, sz] = rot(ang2, -lo, 0), ank = [x0, kneeP[1] + sy, kneeP[2] + sz];
    const seg = (a, b, w, name) => { const n = 5; for (let i = 0; i <= n; i++) { const u = i / n; for (const dx of [-w / 2, w / 2]) for (const dz of [-w / 2, w / 2]) out.push([name + k, W(a[0] + (b[0] - a[0]) * u + dx, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + dz)]); } };
    seg([x0, 0, 0], kneeP, .24, 'thigh'); seg(kneeP, [kneeP[0] + (ank[0] - kneeP[0]) * .75, kneeP[1] + (ank[1] - kneeP[1]) * .75, kneeP[2] + (ank[2] - kneeP[2]) * .75], .24, 'shin');
    const [fy, fz] = rot(ang2, -lo + .05, -.0255), cen = [x0, kneeP[1] + fy, kneeP[2] + fz];
    for (const dx of [-.125, 0, .125]) for (const dy of [-.05, .05]) for (const dzz of [-.145, 0, .145]) { const [yy, zz] = rot(ang2, -lo + .05 + dy, -.0255 + dzz); out.push(['foot' + k, W(x0 + dx, kneeP[1] + yy, kneeP[2] + zz)]); }
  }
  // the skirt box [.56, .3, .38] centred .01 under the hips (not leaning), and the pelvis/torso box [.5,.75,.3] leaning with the torso
  for (const dx of [-.28, 0, .28]) for (const dy of [-.16, .14]) for (const dz of [-.19, 0, .19]) out.push(['skirt', W(dx, dy - .01 + .01, dz)]);
  for (const dx of [-.25, .25]) for (const dy of [0, .75]) for (const dz of [-.15, .15]) { const [yy, zz] = rot(-p.lean, dy, dz); out.push(['torso', W(dx, yy, zz)]); }
  // the tray: level, .5 before the body, .385 under the shoulders (about 1.2 s up the hips: the shoulders at hip + .95) -> its rim at hip + .55, .76 x .56
  for (const dx of [-.38, .38]) for (const dz of [-.28, .28]) out.push(['tray', W(dx * .0 + dz * 0 + (dx > 0 ? 0 : 0) + dz * 0 + (dx), .55 / s, -(.5 / s) + dz * .0 + 0)]);
  return out;
}
const rep = (name, G, t0, t1, yaw) => {
  const worst = {}, feet = {}; let bad = 0;
  for (let t = t0; t <= t1; t += 1 / 120) {
    const p = G.at(t);
    for (const [name, pt] of parts(p, yaw)) {
      let d = surf(pt[2]) - pt[1]; if (d > 0) { for (let dz = .01; dz <= 1; dz += .01) { if (surf(pt[2] + dz) <= pt[1] + .001 || surf(pt[2] - dz) <= pt[1] + .001) { d = Math.min(d, dz); break; } } } if (name.startsWith('foot') && d <= .02) continue;
      if (d > .02) { const w = worst[name] ??= { d: 0, t: 0, z: 0, y: 0 }; if (d > w.d) { w.d = +d.toFixed(3); w.t = +t.toFixed(2); w.z = +pt[2].toFixed(2); w.y = +pt[1].toFixed(2); } }
    }
    for (const k of ['L', 'R']) { const f = p.feet[k]; if (f.planted) { const ft = parts(p, yaw).filter(q => q[0] === 'foot' + k).map(q => q[1][1]); const lo2 = Math.min(...ft), gp = lo2 - f.h; const e = feet[k] ??= { min: 9, max: -9 }; e.min = Math.min(e.min, gp); e.max = Math.max(e.max, gp); } }
  }
  console.log(name, 'worst penetrations', JSON.stringify(worst)); console.log(name, 'planted sole gap', JSON.stringify(feet, (k, v) => typeof v === 'number' ? +v.toFixed(3) : v), 'short', Math.max(...Array.from({ length: 40 }, (_, i) => G.at(t0 + (t1 - t0) * i / 39).short)).toFixed(3));
};
if (!process.env.NOREP) { rep("UP", GC, 0, GC.to, NORTH); rep("DOWN", GD, GD.from, GD.to, SOUTH); }
export { GC, GD, parts };
