// Clip 6's look at the battle's record (redwater/battle.js) over clip 6's seconds: where Chu's and Sorrel's copies are, near Sorin's knoll
//   node clip06/probe-battle.mjs
import * as RB from '../redwater/battle.js';
const B = RB.battle(), SO = [-48.4, -55.7], OFF = 27.47;
for (const t of [0, 3, 6.5, 10, 20, 35]) {
  const s = t + OFF, out = { chu: [], sor: [] };
  for (const u of RB.UNITS) for (const st of B.list(u.id, s)) out[st.side].push(st);
  const d = st => Math.hypot(st.x - SO[0], st.z - SO[1]);
  const f = (a) => { if (!a.length) return 'none'; const ds = a.map(d).sort((x, y) => x - y); const zs = a.map(s => s.z); return `n ${a.length} near ${ds[0].toFixed(1)} med ${ds[a.length >> 1].toFixed(1)} z ${Math.min(...zs).toFixed(0)}..${Math.max(...zs).toFixed(0)} x ${Math.min(...a.map(s => s.x)).toFixed(0)}..${Math.max(...a.map(s => s.x)).toFixed(0)} run ${a.filter(s => (s.speed ?? 0) > 2.2).length} dead ${a.filter(s => s.dead > 0).length}`; };
  console.log(`t ${t} s ${s.toFixed(1)} | chu ${f(out.chu)} | sor ${f(out.sor)}`);
}
// the far bank's Chu (the reserve, the tail) at clip 6's start (rw = RW0 + t: RW0 = 210 + BOOM, so rw ~ 210.4 + 27.87 + t)
for (const rw of [238.3, 250, 270]) {
  const r = RB.chuReserve(rw), tl = RB.chuTail(rw), rg = a => a.length ? `n ${a.length} x ${Math.min(...a.map(e => e.x)).toFixed(0)}..${Math.max(...a.map(e => e.x)).toFixed(0)} z ${Math.min(...a.map(e => e.z)).toFixed(0)}..${Math.max(...a.map(e => e.z)).toFixed(0)}` : 'none';
  console.log(`rw ${rw} reserve ${rg(r)} | tail ${rg(tl)}`);
}
