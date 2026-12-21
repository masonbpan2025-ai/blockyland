// clip 16 (B-28): which banner lying in the mud Luvale's riders gallop over in the charge, as clip16.js lays them (FLAGS, roughly): node probeCav.mjs <from> <to> <radius>
import * as B from '../clip12/battle.js';
const b = B.makeBattle({}), r = x => +x.toFixed(1), BT = 96, { sin, cos, hypot } = Math;
const t0 = +(process.argv[2] ?? 130.6), t1 = +(process.argv[3] ?? 134.2), R0 = +(process.argv[4] ?? 1.5);
const isCav = id => B.QI_CAV.includes(b.men.find(m => m.id === id).unit), BEAR = b.men.filter(m => B.isBearer(m.id)), DOWN = new Map(b.downs.map(d => [d.id, d.t]));
const crossAt = (id, X) => { for (let bt = BT + .6; bt < BT + 7; bt += .05) if (b.state(id, bt).x >= X) return bt; return BT + 2; };
const flags = [];
for (const m of BEAR) { const dn = DOWN.get(m.id); let t, thrown = true;
  if (dn !== undefined && dn < BT + 8) { t = dn; thrown = false; } else t = m.unit === 'qiC3' ? 99.2 : isCav(m.id) ? 101.3 : crossAt(m.id, 58);
  const s = b.state(m.id, t), d = [-sin(s.yaw), -cos(s.yaw)], rr = [cos(s.yaw), -sin(s.yaw)], v = thrown ? (s.speed ?? 6) : 0, w = b.where(m.id, Math.max(t, BT));
  const from = thrown ? [s.x + rr[0] * .32, s.z + rr[1] * .32] : [w.x + rr[0] * .8, w.z + rr[1] * .8], to = [from[0] + d[0] * v * .22, from[1] + d[1] * v * .22];
  flags.push({ id: m.id, t: r(t), thrown, to: to.map(r) }); }
const cav = []; for (const u of B.LU_CAV) for (const st of b.list(u, t0)) cav.push(st.id);
const TR = cav.map(id => { const a = []; for (let bt = t0; bt <= t1; bt += .1) { const s = b.state(id, bt); a.push([bt, s.x, s.z, s.speed ?? 0, s.dead > 0]); } return a; });
const rows = flags.filter(f => f.t < t0).map(f => { let n = 0, best = 99, bt0 = null, v = 0; for (const a of TR) { let dm = 99, tm = 0, vm = 0; for (const [bt, x, z, sp, dead] of a) { if (dead) continue; const d = hypot(x - f.to[0], z - f.to[1]); if (d < dm) { dm = d; tm = bt; vm = sp; } } if (dm < R0) { n++; if (dm < best) { best = dm; bt0 = r(tm); v = r(vm); } } } return { ...f, n, best: r(best), at: bt0, v }; }).filter(f => f.n).sort((a, c) => a.best - c.best);
console.log('flags', flags.length, 'cav', cav.length, 'window', t0, t1, 'x of flags', flags.map(f => f.to[0]).sort((a, c) => a - c).join(' ')); for (const q of rows.slice(0, 10)) console.log(JSON.stringify(q));
