// A look at the horses that lose their riders to arrows (battle.js, arrowUnseats): where each is struck, where the horse stops, how near any man on his feet comes to it
// (from its body: a capsule along its heading), what the option moved in the counts, and the engine's own audit with it and without.
//   node src/cinema/broken-blocks/episode-2/clips/clip12/riderless.mjs [--audit]
import * as AB from '../../../../cineArmyBattle.js';
import * as B from './battle.js';
const b = B.makeBattle({}), b0 = B.makeBattle({ arrowUnseats: false }), r = x => +x.toFixed(1), shot = b.downs.filter(d => d.shot);
console.log('riders shot from the saddle:', shot.length, 'of', b.downs.filter(d => d.side === 'qi' && b.men[d.idx].kind === 'horse').length, 'riders down (without the option:', b0.downs.filter(d => d.side === 'qi' && b0.men[d.idx].kind === 'horse').length + ')');
const foot = b.men.filter(m => m.kind !== 'horse'); let worst = 9;
for (const d of shot) { let near = 9, nearT = 0, nearWho = ''; const body = b.men[d.idx].u.body, HL = body.length / 2 - .45; let stop = null;
  for (let e = .2; d.t + e <= B.PT.end; e += .1) { const h = b.horseOf(d.id, d.t + e), [fx, fz] = AB.dirOf(h.yaw); if (!stop && h.speed < .05) stop = { e, x: h.x, z: h.z };
    for (const m of foot) { const s = b.state(m.idx, d.t + e); if (s.dead > .05 || Math.abs(s.x - h.x) > 4 || Math.abs(s.z - h.z) > 4) continue; const rx = s.x - h.x, rz = s.z - h.z, a = Math.max(-HL, Math.min(HL, rx * fx + rz * fz)), q = Math.hypot(rx - fx * a, rz - fz * a) - body.width / 2 - .25; if (q < near) { near = q; nearT = e; nearWho = m.id; } } }
  worst = Math.min(worst, near);
  console.log(d.id.padEnd(9), 't', r(d.t).toString().padStart(5), 'struck at', `(${r(d.from[0])},${r(d.from[1])})`.padEnd(14), 'he falls', r(d.dist), 'm | horse stands at', stop ? `(${r(stop.x)},${r(stop.z)}) after ${r(stop.e)} s` : 'never', '| nearest man on his feet to its body', near < 9 ? `${near.toFixed(2)} m (${nearWho}, +${r(nearT)} s)` : '> 3 m'); }
console.log('nearest of all:', worst.toFixed(2), 'm (the rule: 0.3 m)');
for (const [t, name] of B.KEY_TIMES ?? []) { const a = JSON.stringify(B.standingAt(b, t)), a0 = JSON.stringify(B.standingAt(b0, t)); console.log(String(t).padStart(6), a, a === a0 ? '(as without)' : 'without: ' + a0); }
if (process.argv.includes('--audit')) for (const [name, q] of [['with', b], ['without', b0]]) { const k = {}; for (const f of AB.auditArmy(q)) k[f.kind] = (k[f.kind] ?? 0) + 1; console.log('audit', name, JSON.stringify(k)); }
