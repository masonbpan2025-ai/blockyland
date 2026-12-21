// Clip 6's look at the field Chu holds in the `field` shot (battle s about 57): Chu's standing men and every man down, by 10 m bands
//   node clip06/probe-field.mjs [s]
import * as RB from '../redwater/battle.js';
const B = RB.battle(), s = +(process.argv[2] ?? 57), out = { chu: [], sor: [] };
for (const u of RB.UNITS) for (const st of B.list(u.id, s)) out[st.side].push(st);
for (const side of ['chu', 'sor']) {
  const up = out[side].filter(st => !(st.dead > 0)), down = out[side].filter(st => st.dead > 0);
  const box = a => a.length ? `x ${Math.min(...a.map(e => e.x)).toFixed(0)}..${Math.max(...a.map(e => e.x)).toFixed(0)} z ${Math.min(...a.map(e => e.z)).toFixed(0)}..${Math.max(...a.map(e => e.z)).toFixed(0)}` : '-';
  console.log(side, 'up', up.length, box(up), '| down', down.length, box(down), '| yaw up', up.length ? (up.reduce((k, e) => k + (e.yaw ?? 0), 0) / up.length).toFixed(2) : '-');
  if (side === 'chu') { const bands = {}; for (const e of up) { const b = Math.floor(e.z / 5) * 5; (bands[b] ??= []).push(e.x); } for (const b of Object.keys(bands).sort((a, b) => b - a)) console.log('  z', b, 'n', bands[b].length, 'x', Math.min(...bands[b]).toFixed(0), '..', Math.max(...bands[b]).toFixed(0)); }
}
