// The left wing at Reedford (clips 17-18, E, 2026-12-19): Corin, Lucian and the fourteen men of Luvale's shield wall, and where they stand and run. Clip 17's cut-away on "close the gate!" walks
// them the last STEP_IN metres into the wall's place (W0); clip 18 starts from there: Corin's order, then the run into Chu's north end (TG: where the alliance-rush test's battle has that end
// at the second the wall arrives, sHit).
// (clip 18 round 02, the review's B1 and B2, 2026-12-20: the files a board's width apart (GAP), so the boards carried before the chest are edge to edge; and each file its own stop, short of
//  the nearest standing man of Chu in its lane, so no man of the wall runs into Chu's block: LANES and stops, Corin at the left end of the front rank, Lucian at the right)
import * as A from '../../../../cineActing.js';
const { min, abs, hypot, atan2 } = Math;
export const FILE = 7, RUN_LEN = 24.3, STEP_IN = 3, GAP = .85, STOP_SHORT = .9;
export const DIR = (() => { const n = hypot(1, 1.25); return [1 / n, 1.25 / n]; })(), RT = [-DIR[1], DIR[0]];   // the run: from the north-west, down the field's north side; RT its right
export const yawTo = (dx, dz) => atan2(-dx, -dz);
export const RYAW = yawTo(DIR[0], DIR[1]), CYAW = yawTo(-RT[0], -RT[1]);   // the wall faces its run; Corin faces the wall's left (his sword side is the way to Chu's flank)
export const along = (p, f = 0, r = 0) => ({ x: p.x + DIR[0] * f + RT[0] * r, z: p.z + DIR[1] * f + RT[1] * r });
export const slot = i => ({ f: -1.6 * Math.floor(i / FILE), r: (i % FILE - 3) * GAP });
/** The front rank's lanes, across the run from TG: Corin's (the left end), the seven files', Lucian's (the right end). */
export const LANES = [-3 * GAP - .95, ...Array.from({ length: FILE }, (_, c) => (c - 3) * GAP), 3 * GAP + .95];
/** Chu's north end at the battle's second sHit (the chuInf1 men standing then) and the wall's marks from it. hits[k]: the man of Chu nearest in lane k (or null); stops[k]: where the lane's
 *  front man stops, metres along the run from TG (STOP_SHORT before that man: his board against him). */
export function leftMarks(B, sHit) {
  const alive = m => !B.downs.some(d => d.id === m.id && d.t <= sHit);
  const north = B.men.filter(m => m.unit === 'chuInf1' && alive(m)).map(m => B.where(m.idx, sHit));
  const zMin = min(...north.map(w => w.z)), edge = north.filter(w => w.z < zMin + 2.5), TG0 = { x: edge.reduce((a, w) => a + w.x, 0) / edge.length, z: zMin - 1.3 };
  const chu = B.men.filter(m => m.side === 'chu' && m.kind !== 'horse' && alive(m)).map(m => ({ m, w: B.where(m.idx, sHit) }));
  const hitsAt = TG => LANES.map(r => { let best = null; for (const { m, w } of chu) { const dx = w.x - TG.x, dz = w.z - TG.z, a = dx * DIR[0] + dz * DIR[1], l = dx * RT[0] + dz * RT[1];
    if (abs(l - r) > .55 || a < -3 || a > 6) continue; if (!best || a < best.a) best = { a, l, id: m.id, idx: m.idx, x: w.x, z: w.z }; } return best; });
  // (clip 18 round 02, d8's map: at that second Chu's north end is a narrow column along the run, 2-4 m across and right of TG0, so four of the lanes met nobody) the wall slid across its run
  // to where the most of its seven files meet a man of Chu within 4 m, by the least slide that does
  let pick = null; for (let r = -5; r <= 5.001; r += .25) { const T0 = along(TG0, 0, r), hs = hitsAt(T0), n = hs.slice(1, FILE + 1).filter(h => h && h.a < 4).length;
    if (!pick || n > pick.n || (n === pick.n && abs(r) < abs(pick.r) - 1e-6)) pick = { r, n, T0, hs }; }
  const TG = pick.T0, hits = pick.hs, W0 = along(TG, -RUN_LEN);
  const raw = hits.map(h => (h ? h.a - STOP_SHORT : null)), stops = raw.map((s, k) => { if (s !== null) return s; let d = 1; while (d < LANES.length) { const a = raw[k - d], b = raw[k + d]; if (a != null || b != null) return min(a ?? 1e9, b ?? 1e9); d++; } return 0; });
  return { TG, W0, C0: along(W0, 4.5, -2.5), CE: along(TG, stops[0], LANES[0]), L0: along(W0, 2.2, .6), LE: along(TG, stops[LANES.length - 1], LANES[LANES.length - 1]), n: north.length, hits, stops, slide: pick.r, filesHit: pick.n };
}
/** Corin (his sword in his right fist, nothing else), Lucian, the fourteen of the wall. */
export async function makeLeftWing({ mk, MKV, strip }) {
  const [corin, lucian] = await Promise.all([mk('corin', 'corin'), mk('lucian', 'lucian')]);
  const wall = await Promise.all(Array.from({ length: 14 }, (_, i) => MKV('luShield', i, 'lu' + i)));
  strip(corin, ['sword', 'weapon']);
  const sword = corin.props.sword ?? corin.props.weapon;
  if (sword && sword.parent !== corin.handR) { corin.handR.add(sword); sword.position.set(0, 0, 0); sword.rotation.set(0, 0, 0); A.gripAtGuard?.(sword); }
  return { corin, lucian, wall, sword };
}
