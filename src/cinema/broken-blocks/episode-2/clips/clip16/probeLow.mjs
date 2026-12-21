// clip 16 (B-28): the last man (LOW) as clip16.js picks him, where his thrown banner lies, and when Luvale's riders pass over it: node probeLow.mjs
import * as B from '../clip12/battle.js';
const b = B.makeBattle({}), r = x => +x.toFixed(2), BT = 96, { sin, cos, hypot } = Math;
const isCav = id => B.QI_CAV.includes(b.men.find(m => m.id === id).unit), DOWN = new Map(b.downs.map(d => [d.id, d.t]));
const BEAR = b.men.filter(m => B.isBearer(m.id) && !isCav(m.id) && !DOWN.has(m.id)).map(m => [m.id, b.state(m.id, 102).x]).sort((a, c) => a[1] - c[1]);
const LOW = BEAR[0][0], s = b.state(LOW, 102), d = [-sin(s.yaw), -cos(s.yaw)], rr = [cos(s.yaw), -sin(s.yaw)], v = s.speed ?? 6, a = v * .5 * .55 + 1.2;
const to = [s.x + d[0] * a + rr[0], s.z + d[1] * a + rr[1]];
console.log('LOW', LOW, 'at 102', r(s.x), r(s.z), 'v', r(v), 'banner to', to.map(r));
const hits = []; for (const u of B.LU_CAV) for (const st of b.list(u, 128)) { let best = 99, tb = 0; for (let bt = 128; bt <= 134; bt += .1) { const q = b.state(st.id, bt); const dd = hypot(q.x - to[0], q.z - to[1]); if (dd < best) { best = dd; tb = bt; } } if (best < 3) hits.push([st.id, r(best), r(tb - BT)]); }
console.log('riders within 3 m (id, m, film s):', JSON.stringify(hits.sort((p, q) => p[2] - q[2])));
