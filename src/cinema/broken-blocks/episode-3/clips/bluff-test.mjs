import { bluffClimb } from './stairs.js';
const top = z => z >= 34 ? 6 : z >= 15 ? 6 + .5 * Math.round((33 - Math.floor(z)) * 16 / 18) : 14;
const fig = { spec: { leg: { size: [.24, .75, .24], foot: { size: [.25, .1, .29] } } }, baseScale: +(process.env.SC ?? 1.03), legLen: .75, legJoint: .5, legR: { position: { x: .125 } } };
const s = fig.baseScale, gap = .125, up = .375, lo = .375, rot = (a, y, z) => [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
const g = bluffClimb(fig, { O: [0, +(process.env.ZS ?? 35.6)], zStart: +(process.env.ZS ?? 35.6), zEnd: 13, top, t0: 0, step: +(process.env.STEP ?? .26), swing: +(process.env.SWING ?? .24), hipPhase: +(process.env.HP ?? .7), stepOffs: JSON.parse(process.env.OFFS ?? '[0.8,0.45]') });
const worst = {}, feet = {};
for (let t = g.from; t <= g.to; t += 1 / 120) {
  const p = g.at(t), Hh = p.hipH, fz = -1;
  const W = (lx, ly, lz) => [lx * s, Hh + ly * s, p.z + (-lz) * s * fz * -1 * -1];
  const pts = [];
  for (const [k, sg] of [['L', -1], ['R', 1]]) {
    const th = p['leg' + k], kn = p['knee' + k], x0 = sg * gap, [ky, kz] = rot(th, -up, 0), a2 = th - kn, [sy, sz] = rot(a2, -lo, 0), ank = [ky + sy, kz + sz];
    const seg = (A, B, name) => { for (let i = 0; i <= 5; i++) { const u = i / 5; for (const dz of [-.12, .12]) pts.push([name + k, Hh + (A[0] + (B[0] - A[0]) * u) * s, p.z - (A[1] + (B[1] - A[1]) * u + dz) * s]); } };
    seg([0, 0], [ky, kz], 'thigh'); seg([ky, kz], [ky + sy * .75, kz + sz * .75], 'shin');
    for (const dy of [-.05, .05]) for (const dzz of [-.145, 0, .145]) { const [yy, zz] = rot(a2, -lo + .05 + dy, -.0255 + dzz); pts.push(['foot' + k, Hh + (ky + yy) * s, p.z - (kz + zz) * s]); }
  }
  for (const dy of [-.16, .14]) for (const dz of [-.19, .19]) pts.push(['skirt', Hh + dy * s, p.z - dz * s]);
  for (const dy of [0, .75]) for (const dz of [-.15, .15]) { const [yy, zz] = rot(-p.lean, dy, dz); pts.push(['torso', Hh + yy * s, p.z - zz * s]); }
  for (const [name, y, z] of pts) { let d = top(z) - y; if (d > 0) { for (let dz = .01; dz <= 1; dz += .01) if (top(z + dz) <= y + .001 || top(z - dz) <= y + .001) { d = Math.min(d, dz); break; } } if (name.startsWith('foot') && d <= .02) continue; if (d > .02) { const w = worst[name] ??= { d: 0, t: 0, z: 0 }; if (d > w.d) { w.d = +d.toFixed(3); w.t = +t.toFixed(2); w.z = +z.toFixed(2); } } }
}
console.log('worst', JSON.stringify(worst), 'steps', g.steps.length, 'to', g.to.toFixed(2), 'dur', (g.to - g.from).toFixed(2));
