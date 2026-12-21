// The engine's audit of the battle record, split by kind and by unit, and the clearance of every man on foot to every horse (B-04).
//   node src/cinema/broken-blocks/episode-2/clips/clip12/auditUnits.mjs [--file=./battle.js] [--from=-2] [--to=138] [--noaudit] [--clear] [--legs] [--who=<id>]
// --clear: the man's side to the horse's BODY (battle.HORSE_BODY, the box men are steered round): who is inside one (the worst of each kind listed).
// --legs:  the man to the horse's LEGS, as check-film-solids.mjs --only=horses --legClear measures them on the page (each leg's box against each part of
//          each person, 0.3 m): the record has no legs, so they are the ride kit's (cineRide.js HORSE: joints at ±0.22 across and ±0.505 along, legs
//          0.19 thick, all × the horse's size 1.68) with the hooves' reach fore and aft at the horse's speed (GAITS: half of speed × duty × stride time,
//          the gait at the speed scaled to GAIT_SIZE 1.12) and 0.5 m more for the fores while a bogged horse rears or plunges (bogAct). The man is the
//          cast's figure, 0.5 m across the shoulders and 0.3 m deep, turned to his facing. A horse down (with its rider) is not counted: it lies.
// --lying: a man LYING (fallen, or a rider down off his horse) under 0.3 m from a standing or moving horse's legs, as the page's check tests lying people too: the
//          body 1.75 m from his feet, ahead of him (fallDir +1: cineArmy turns the figure by -fallDir x 90 degrees about x, and a negative turn tips the head to -z,
//          the way he faces) or behind (-1), 0.56 m across.
// --who=<id>: the clearance of one man (e.g. lucian:0 on his walk) to every horse body and leg, and to every other man, side to side.
import * as AB from '../../../../cineArmyBattle.js';
const arg = k => process.argv.find(a => a.startsWith('--' + k + '='))?.split('=')[1], has = k => process.argv.includes('--' + k);
const B = await import(arg('file') ?? './battle.js'), from = +(arg('from') ?? -2), to = +(arg('to') ?? 138), r = (x, n = 1) => +x.toFixed(n);
const b = B.makeBattle({ startle: null }), unitOf = id => id.split(':')[0].replace(/\d$/, '#').replace(/^qi(N|S)([io])\d?#?$/, 'qi$1$2#');
if (!has('noaudit')) { const k = {}; for (const f of AB.auditArmy(b, { from, to })) { const key = `${f.kind} ${unitOf(String(f.who).split(' ')[0])}`; (k[key] ??= { n: 0, ts: [] }).n++; k[key].ts.push(+f.from); }
  console.log('audit', JSON.stringify(Object.entries(k).reduce((o, [key, v]) => { const kind = key.split(' ')[0]; o[kind] = (o[kind] ?? 0) + v.n; return o; }, {})));
  for (const [key, v] of Object.entries(k).sort((p, q) => q[1].n - p[1].n)) { v.ts.sort((p, q) => p - q); console.log('  ', key.padEnd(22), String(v.n).padStart(5), 'T', r(v.ts[0]), '..', r(v.ts.at(-1)), '| median', r(v.ts[v.ts.length >> 1])); } }

// ---- shapes: rectangles as four corners; the distance between two (0 when they overlap)
const rect = (cx, cz, yaw, hl, hw) => { const [fx, fz] = AB.dirOf(yaw), sx = -fz, sz = fx; return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, s]) => [cx + fx * hl * a + sx * hw * s, cz + fz * hl * a + sz * hw * s]); };
const segD = (p, a, c) => { const vx = c[0] - a[0], vz = c[1] - a[1], u = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vz) / (vx * vx + vz * vz || 1))); return Math.hypot(p[0] - a[0] - vx * u, p[1] - a[1] - vz * u); };
const sep = (A, Bq) => { for (const P of [A, Bq]) for (let i = 0; i < 4; i++) { const a = P[i], c = P[(i + 1) % 4], nx = c[1] - a[1], nz = a[0] - c[0]; let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
  for (const p of A) { const d = p[0] * nx + p[1] * nz; a0 = Math.min(a0, d); a1 = Math.max(a1, d); } for (const p of Bq) { const d = p[0] * nx + p[1] * nz; b0 = Math.min(b0, d); b1 = Math.max(b1, d); } if (a1 < b0 || b1 < a0) return true; } return false; };
const dist = (A, Bq) => { if (!sep(A, Bq)) return 0; let d = Infinity; for (const [P, Q] of [[A, Bq], [Bq, A]]) for (const p of P) for (let i = 0; i < 4; i++) d = Math.min(d, segD(p, Q[i], Q[(i + 1) % 4])); return d; };
// ---- the ride kit's legs (cineRide.js HORSE, GAITS, T_KNOTS, GAIT_SIZE)
const lerp = (tab, x) => { if (x <= tab[0][0]) return tab[0][1]; for (let i = 1; i < tab.length; i++) if (x <= tab[i][0]) { const [x0, y0] = tab[i - 1], [x1, y1] = tab[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return tab.at(-1)[1]; };
const T_KNOTS = [[0, 1.3], [1.0, 1.15], [1.7, 1.05], [2.6, .80], [3.8, .68], [5.2, .56], [6.5, .50], [8.8, .44], [11.5, .40], [14, .38]], DUTY = [[0, 1], [.12, 1], [.9, .62], [1.7, .62], [3.8, .40], [6.5, .34], [11.5, .31]];
const reachOf = (v, size) => { if (v < .12) return 0; const vn = v * 1.12 / size; return v * lerp(DUTY, vn) * lerp(T_KNOTS, vn) / 2; };
const legsOf = (q, size, extraFore) => { const ja = .505 * size, jw = .22 * size + .095 * size, lh = .095 * size, re = reachOf(q.speed ?? Math.hypot(q.vx ?? 0, q.vz ?? 0), size), [fx, fz] = AB.dirOf(q.yaw);
  return [['fores', ja + extraFore / 2, lh + re + extraFore / 2], ['hinds', -ja, lh + re]].map(([n, a, hl]) => [n, rect(q.x + fx * a, q.z + fz * a, q.yaw, hl, jw)]); };
const sizeOf = h => (h.u.body?.width ?? 1.5) * 1.12;

const horses = b.men.filter(m => m.kind === 'horse' && !(B.FIXED ?? []).includes(m.unit)), drums = b.men.filter(m => (B.FIXED ?? []).includes(m.unit));
const men = b.men.filter(m => !(B.FIXED ?? []).includes(m.unit) && (m.kind !== 'horse' || m.afoot) && !['lucian', 'corin'].includes(m.unit));
const downAt = new Map(b.downs.map(d => [d.id, d])), walkOf = B.DRUM_WALK ?? {};
const onFoot = (m, t) => { if (m.kind === 'horse') return t >= m.afoot.t + .8; return true; };
// the leaders on foot (DRUM_WALK): a man at his walk's place, facing the way he goes
const leaderAt = (id, t) => { const k = walkOf[id.split(':')[0]]; if (!k || t < k[0][0] || t > k.at(-1)[0]) return null; let i = 1; while (i < k.length - 1 && k[i][0] < t) i++; const [t0, x0, z0] = k[i - 1], [t1, x1, z1] = k[i], u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0 || 1)));
  return { x: x0 + (x1 - x0) * u, z: z0 + (z1 - z0) * u, yaw: Math.hypot(x1 - x0, z1 - z0) > .01 ? AB.yawOf(x1 - x0, z1 - z0) : 0, speed: 0 }; };
const bodyRect = (h, q) => rect(q.x, q.z, q.yaw, (h.u.body?.length ?? 2.9) / 2, (h.u.body?.width ?? 1) / 2);
const manRect = s => rect(s.x, s.z, s.yaw, .15, .25);
const bogExtra = (h, t) => { const a = B.bogAct?.(h.id, t); return a && (a.act === 'rear' || a.act === 'plunge') ? .5 : 0; };
const cls = v => (v < 1 ? 'standing' : v < 5 ? 'walking' : 'fast');

if (has('clear') || has('legs') || has('lying') || arg('who')) {
  const who = arg('who'), inside = [], near = [], legHits = [], whoLog = [], lyHits = [], everyone = b.men.filter(m => !(B.FIXED ?? []).includes(m.unit));
  for (let t = Math.max(from, b.from); t <= Math.min(to, b.to) + 1e-9; t += 1 / 10) {
    const H = []; for (const h of horses) { const q = b.horseOf(h.idx, t), d = downAt.get(h.id), s = b.state(h.idx, t); if (d && d.t <= t && !s.unseated) continue;
      H.push({ h, q, ridden: q.ridden && !(h.afoot && t >= h.afoot.t), body: bodyRect(h, q), legs: legsOf(q, sizeOf(h), bogExtra(h, t)) }); }
    for (const dr of drums) { const q = b.state(dr.idx, t); H.push({ h: dr, q: { ...q, speed: 0 }, ridden: false, body: bodyRect(dr, q), legs: [] }); }
    const M = []; for (const m of men) { if (!onFoot(m, t)) continue; const s = b.state(m.idx, t); if (s.down) continue; M.push({ m, s }); }
    for (const id of ['lucian:0', 'corin:0']) { const s = leaderAt(id, t); if (s) M.push({ m: { id, idx: -1, kind: 'leader' }, s }); }
    if (has('lying')) for (const m of everyone) { const d = downAt.get(m.id); if (!d || d.t > t) continue; const s = b.state(m.idx, t); if (!s.down || (s.dead ?? 1) < .5) continue;
      if (m.kind === 'horse' && !s.unseated) continue;   // (horse and rider down together: a horse lying is not tested)
      const [fx, fz] = AB.dirOf(s.yaw), sg = (s.fallDir ?? 1) > 0 ? 1 : -1, L = 1.75 * (s.dead ?? 1), hx = fx * sg, hz = fz * sg, lr = rect(s.x + hx * L / 2, s.z + hz * L / 2, AB.yawOf(hx, hz), L / 2, .28);
      for (const { h, q, ridden, legs } of H) { if (!legs.length || Math.abs(s.x - q.x) > 5 || Math.abs(s.z - q.z) > 5) continue; const lg = legs.map(([n, Lr]) => [n, dist(lr, Lr)]).sort((p, q2) => p[1] - q2[1])[0];
        if (lg[1] < .3) lyHits.push({ t: r(t), man: m.id + (m.kind === 'horse' ? ' rider' : '') + ' lying', horse: h.id + (ridden ? '' : ' riderless'), v: r(q.speed ?? 0), legs: r(lg[1], 2), leg: lg[0], at: [r(s.x), r(s.z)] }); } }
    for (const { m, s } of M) {
      if (who && m.id !== who) continue; const mr = manRect(s);
      for (const { h, q, ridden, body, legs } of H) { if (h.id === m.id || h.id === (m.id === 'lucian:0' ? 'lucian:0' : m.id === 'corin:0' ? 'corin:0' : '')) continue;
        if (Math.abs(s.x - q.x) > 4.5 || Math.abs(s.z - q.z) > 4.5) continue;
        const db = dist(mr, body), lg = legs.map(([n, L]) => [n, dist(mr, L)]).sort((p, q2) => p[1] - q2[1])[0] ?? ['none', 9];
        const row = { t: r(t), man: m.id, horse: h.id + (ridden ? '' : ' riderless'), v: r(q.speed ?? 0), body: r(db, 2), legs: r(lg[1], 2), leg: lg[0], at: [r(s.x), r(s.z)] };
        if (who) { if (db < 1 || lg[1] < 1) whoLog.push(row); continue; }
        if (db <= 0) inside.push(row); else if (db < .3) near.push(row);
        if (legs.length && lg[1] < .3) legHits.push(row); }
      if (who) for (const o of M) { if (o.m === m) continue; const dd = dist(mr, manRect(o.s)); if (dd < .6) whoLog.push({ t: r(t), man: m.id, other: o.m.id, apart: r(dd, 2), at: [r(s.x), r(s.z)] }); }
    } }
  const group = (rows, key) => { const g = {}; for (const w of rows) (g[key(w)] ??= []).push(w); return Object.entries(g).sort((p, q) => q[1].length - p[1].length); };
  const say = (title, rows, key, n = 3, f = 'legs') => { console.log(title, rows.length, 'samples at 10 a second'); for (const [k, l] of group(rows, key)) { const ts = l.map(w => w.t); l.sort((p, q) => p[f] - q[f]);
    console.log('   ', k.padEnd(34), String(l.length).padStart(5), 'T', Math.min(...ts), '..', Math.max(...ts), '| worst', l.slice(0, n).map(w => `${w.man}~${w.horse}@${w.t} ${f} ${w[f]} (v ${w.v}, at ${w.at})`).join('; ')); } };
  if (who) { whoLog.sort((p, q) => (p.legs ?? p.body ?? p.apart) - (q.legs ?? q.body ?? q.apart)); console.log(who, 'nearest (body = to the horse body box, legs = to its legs, apart = side to side to a man):');
    const hz = whoLog.filter(w => w.horse), mz = whoLog.filter(w => w.other); hz.sort((p, q) => p.body - q.body); mz.sort((p, q) => p.apart - q.apart);
    const per = new Map(); for (const w of hz) { const k = w.horse.split(' ')[0]; if (!per.has(k) || w.body < per.get(k).body) per.set(k, w); } console.log('  horses:', [...per.values()].sort((p, q) => p.body - q.body).slice(0, 5).map(w => `${w.horse}@${w.t} body ${w.body} legs ${w.legs} at ${w.at}`).join(' | ') || 'none within 1 m');
    console.log('  men:   ', mz.slice(0, 4).map(w => `${w.other}@${w.t} ${w.apart} at ${w.at}`).join(' | ') || 'none within 0.6 m'); }
  else {
    if (has('clear')) { say('INSIDE a horse body (the man\'s figure overlaps the HORSE_BODY box):', inside, w => cls(w.v) + ' ' + unitOf(w.man) + '/' + unitOf(w.horse.split(' ')[0]), 3, 'body');
      console.log('under 0.3 m from a horse body (not inside):', near.length, 'samples'); }
    if (has('lying')) say('LYING: a fallen man under 0.3 m from a standing or moving horse\'s leg or hoof:', lyHits, w => cls(w.v) + ' ' + unitOf(w.man.split(' ')[0]) + '/' + unitOf(w.horse.split(' ')[0]), 3, 'legs');
    if (has('legs')) { say('LEGS: a man under 0.3 m from a horse\'s leg or hoof (check-film-solids --legClear):', legHits, w => cls(w.v) + ' ' + unitOf(w.man) + '/' + unitOf(w.horse.split(' ')[0]), 3, 'legs');
      const nb = near.length ? near : [], hist = {}; for (const w of nb) { const k = w.body < .15 ? 'body 0-0.15' : 'body 0.15-0.3'; (hist[k] ??= []).push(w.legs); }
      for (const [k, l] of Object.entries(hist)) { l.sort((p, q) => p - q); console.log('   of the', l.length, 'samples at', k, 'm from the body: their legs at', l[0], '(least),', l[l.length >> 1], '(median);', l.filter(x => x < .3).length, 'under 0.3'); } }
  }
}
