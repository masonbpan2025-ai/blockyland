// The magic-vfx test's battle against the tactical simulator's Fire-and-Shock tracks (magicVfxPlan.SIM; the user's note of
// 2026-11-28): every unit's middle (the mean of its living men, a horse's own track; the hero figures that stand for part of a
// unit at their marks) at every 0.025 of the simulator's t, against the simulator's square at the same t where t is one of the
// unit's keys (its timing), and against the nearest point of the unit's whole simulator path between them (its shape). A unit
// further than TRACK_LIMIT m fails. Also: how many of Chu's two centre blocks stand at the simulator's alpha keys.
//   import { trackCheck } from './tracks.mjs'; const { lines, fails, worst } = trackCheck(battle);
import * as P from '../../../../src/cinema/skillTests/reedfordBattlePlan.js';

export function trackCheck(B, { limit = P.TRACK_LIMIT } = {}) {
  const HERO = { fa2: P.HERO_ARCHERS.map(a => [a.x, a.z]) };
  const mid = (id, t) => { let x = 0, z = 0, n = 0;
    for (const u of P.SIM_UNITS[id]) for (const m of B.men) { if (m.unit !== u) continue; const s = B.state(m.idx, t); if (s.dead > .5 && !/x$/.test(u)) continue; const w = m.kind === 'horse' ? B.horseOf(m.idx, t) : s; x += w.x; z += w.z; n++; }
    for (const h of HERO[id] ?? []) { x += h[0]; z += h[1]; n++; }
    return n ? [x / n, z / n] : null; };
  const lines = [], units = Object.keys(P.SIM).filter(k => !['volleys', 'phases'].includes(k)), rows = [];
  let worst = 0, fails = 0;
  for (const u of units) {
    let far = 0, at = 0, keyFar = 0, paceFar = 0, paceAt = 0;
    // (round 04: the wedge keeps the simulator's places and order, not its pace: inside SHOCK_WINDOW it is measured against its path's
    //  shape only, and how far it is from the simulator's square at the same t is reported beside it)
    // (round 05: and the routed centre from its rout, which runs to its t 1 square: P.PACE_WINDOWS)
    const win = P.PACE_WINDOWS?.[u] ?? (P.SHOCK_UNITS.includes(u) ? P.SHOCK_WINDOW : null), shapeOnly = t => !!win && t >= win[0] && t <= win[1];
    for (let t = 0; t <= 1.0001; t += .025) {
      const m = mid(u, P.T(t)); if (!m) continue;
      let best = Infinity; for (let s = 0; s <= 1.0001; s += .005) { const p = P.simAt(u, s); best = Math.min(best, Math.hypot(p[0] - m[0], p[1] - m[1])); }
      const p = P.simAt(u, t), d = Math.hypot(p[0] - m[0], p[1] - m[1]), keyT = P.SIM[u].some(k => Math.abs(k[0] - t) < .013) && !shapeOnly(t);
      if (shapeOnly(t) && d > paceFar) { paceFar = d; paceAt = t; }
      const off = keyT ? d : best; if (off > far) { far = off; at = t; } if (keyT) keyFar = Math.max(keyFar, d);
    }
    worst = Math.max(worst, far); const ok = far <= limit; if (!ok) fails++;
    rows.push({ unit: u, far, at, keyFar, ok, paceFar });
    lines.push(`${ok ? 'ok  ' : 'FAIL'} ${u.padEnd(4)} at most ${far.toFixed(1)} m from its simulator track (at t ${at.toFixed(3)}; at its keys ${keyFar.toFixed(1)} m; the limit ${limit} m)${paceFar ? `; at the riding kit's pace, ${paceFar.toFixed(1)} m from the simulator's square of the same t at most (t ${paceAt.toFixed(3)}, reported: SHOCK_WINDOW ${P.SHOCK_WINDOW.join('-')})` : ''}`);
  }
  lines.push(`${fails} of ${units.length} units stray over ${limit} m from the simulator's tracks (worst ${worst.toFixed(1)} m).`);
  const downs = (us, cause) => B.downs.filter(d => us.includes(d.unit) && (!cause || d.cause === cause)).length, size = us => B.men.filter(m => us.includes(m.unit)).length;
  for (const [k, us] of [['ei2 (with its front rank)', ['ei2', 'ei2r']], ['ei3 (with its front rank)', ['ei3', 'ei3r']], ['ei1', ['ei1']], ['ei4', ['ei4']], ['fi1', ['fi1']], ['fi2', ['fi2']], ['the wedge', P.CAVALRY]])
    lines.push(`  ${k.padEnd(26)} down ${downs(us)} of ${size(us)} (arrows ${downs(us, 'arrow')}, the horses ${downs(us, 'horse')}, a blade ${downs(us, 'blade')}, thrown ${downs(us, 'heavy') + downs(us, 'kick')})`);
  const standing = (us, t) => B.men.filter(m => us.includes(m.unit)).filter(m => { const d = B.downs.find(x => x.idx === m.idx); return !d || d.t > t; }).length;
  for (const t of [.04, .2, .42, .45, .55, .68, .75, 1]) lines.push(`  t ${t.toFixed(2)} (battle ${P.T(t).toFixed(1)} s): ei2 standing ${standing(['ei2', 'ei2r'], P.T(t))} of 30 (the simulator's alpha ${P.simAlpha('ei2', t).toFixed(2)}), ei3 ${standing(['ei3', 'ei3r'], P.T(t))} of 30 (${P.simAlpha('ei3', t).toFixed(2)})`);
  lines.push(`  arrows ${B.arrows.length}, in men ${B.arrows.filter(a => a.into === 'body').length}; pairs ${B.pairs.length}; blows ${B.blows.length}; downs ${B.downs.length}`);
  return { lines, fails, worst, rows };
}
