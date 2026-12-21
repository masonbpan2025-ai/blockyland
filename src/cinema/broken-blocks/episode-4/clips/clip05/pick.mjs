// node pick.mjs : clip 5's few, picked from the battle (redwater/battle.js): the column's three (clip 3-4's) in the line, Sorrel's front rank, the survivors who run together
const base = 'file:///C:/Users/pope1/.gemini/antigravity/scratch/Minecraft_in_browser/src/cinema/broken-blocks/episode-4/clips/';
const RB = await import(base + 'redwater/battle.js'), B = RB.battle();
const head = [2, 3, 4].map(c => RB.COLUMN_SLOTS.find(s => s.row === 0 && s.col === c).id);
const w = (id, s) => { const p = B.where(id, s); return `${p.x.toFixed(1)},${p.z.toFixed(1)}`; };
console.log('head', head.join(' '), head.map(id => w(id, 0) + ' -> ' + w(id, 4.9)).join(' | '));
const downT = new Map(B.downs.map(d => [d.id, d.t]));
const sor = B.men.filter(m => m.side === 'sor');
const front = sor.filter(m => m.row === 0).map(m => ({ id: m.id, col: m.col, x: B.where(m.id, 0).x, down: downT.get(m.id) })).sort((a, b) => a.x - b.x);
console.log('sor front', front.map(f => `${f.col}:${f.x.toFixed(1)}${f.down ? '†' + f.down.toFixed(1) : ''}`).join(' '));
const alive = sor.filter(m => !downT.has(m.id));
// survivors that run together over 18-21.4: the tightest three (mean pairwise distance)
let best = null;
for (let a = 0; a < alive.length; a++) for (let b = a + 1; b < alive.length; b++) for (let c = b + 1; c < alive.length; c++) {
  let d = 0; for (const s of [15.8, 17.0, 20.5, 22.2, 23.8]) { const P = [alive[a], alive[b], alive[c]].map(m => B.where(m.id, s)); d += Math.hypot(P[0].x - P[1].x, P[0].z - P[1].z) + Math.hypot(P[0].x - P[2].x, P[0].z - P[2].z) + Math.hypot(P[1].x - P[2].x, P[1].z - P[2].z); }
  const P = [alive[a], alive[b], alive[c]].map(m => B.where(m.id, 20.5)); const mn = Math.min(Math.hypot(P[0].x - P[1].x, P[0].z - P[1].z), Math.hypot(P[0].x - P[2].x, P[0].z - P[2].z), Math.hypot(P[1].x - P[2].x, P[1].z - P[2].z));
  if (mn < 1.0) continue; if (!best || d < best.d) best = { d, ids: [alive[a].id, alive[b].id, alive[c].id] };
}
console.log('three', best.ids.join(' '), (best.d / 15).toFixed(2), [15.7, 16.4, 17.2, 19.9, 21.5, 23.2, 25.3, 27.4].map(s => best.ids.map(id => w(id, s)).join(' ')).join(' | '));
// a pair for P1 near x 0: a Sorrel man and the Chu man he fights first
const fights = B.pairs.filter(p => p.from < 8).map(p => ({ a: B.men[p.a ?? p.ia ?? 0]?.id, p }));
console.log('pairs', B.pairs.length, JSON.stringify(Object.keys(B.pairs[0] ?? {})));
console.log('alive sor', alive.length, 'chu downs', B.downs.filter(d => d.side === 'chu').length);
