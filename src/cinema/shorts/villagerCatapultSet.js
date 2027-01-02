// The set of "POV: You Raised Emerald Prices": the CATAPULT skill test's plain and white city (catapultOpusSet.js, unchanged),
// with the merchant's broken parapet on the gatehouse added, and three places that break: the west tower, the palace balcony
// and the cornice over the street. The breaks are cineCatapultOpusBreak.js, run once at load.
import { BLOCKS as B } from '../../blocks.js';
import { buildSet, GY, TOWERS } from '../skillTests/catapultOpusSet.js';
import { crater, breakWall, hanging, cellKey } from '../cineCatapultOpusBreak.js';

/** The merchant's two places: in a gap of the east tower's battlements, over the whole host (shot 1), and behind what is left of the gatehouse's parapet (the tag). */
export const PERCH = { x: 35.0, y: GY + 37, z: -100.45, yaw: Math.PI - .222 };
export const STUMP = { x: 9.27, y: GY + 27, z: -103.62, yaw: Math.PI };
/** [x0, x1, z0, z1]: where nothing may fall: the huddle and its lens, the street's last runner and his lens, the merchant and his. */
export const CLEAR = { huddle: [45.2, 51.0, -125.2, -113.6], lane: [51.0, 57.4, -119.9, -110], stump: [6.8, 12.2, -105.6, -92] };

export function buildShortSet(stage) {
  const set = buildSet(stage), { put } = set, Y = GY + 27;
  // the parapet he hides behind (the east half of the gatehouse's front): one course left before him, a broken pillar beside
  // him, its stones about the roof. It was knocked about before the film begins: no break of ours touches it.
  for (let x = 7; x <= 11; x++) for (let y = Y; y <= Y + 3; y++) put(x, y, -103, B.AIR);
  for (const [x, y, id] of [[7, Y, B.STONE_BRICKS], [8, Y, B.QUARTZ_BRICKS], [9, Y, B.POLISHED_DIORITE], [10, Y, B.QUARTZ_BRICKS], [10, Y + 1, B.STONE_BRICKS], [10, Y + 2, B.COBBLESTONE], [11, Y, B.STONE_BRICKS], [11, Y + 1, B.COBBLESTONE]]) put(x, y, -103, id);
  for (const [x, y, z, id] of [[11, Y, -104, B.COBBLESTONE], [11, Y, -106, B.POLISHED_DIORITE], [7, Y, -108, B.COBBLESTONE], [9, Y, -109, B.STONE_BRICKS], [9, Y + 1, -109, B.COBBLESTONE], [10, Y, -109, B.QUARTZ_BRICKS]]) put(x, y, z, id);
  for (let x = 7; x <= 9; x++) for (let y = Y; y <= Y + 2; y++) put(x, y, -112, B.AIR); // the back parapet is open where the palace shows behind him
  return set;
}

/** Where each boulder strikes, and what comes away (the skill test's plans; `clear` keeps the next shot's people and lens free). */
export function breakPlans(get, seeds = {}) {
  const { west: w } = TOWERS, sector = (t, az, half, y0, y1, rIn) => { const s = []; for (let x = t.x - 9; x <= t.x + 9; x++) for (let z = t.z - 9; z <= t.z + 9; z++) { const d = Math.hypot(x + .5 - t.x, z + .5 - t.z), a = Math.atan2(x + .5 - t.x, z + .5 - t.z), da = Math.abs(Math.atan2(Math.sin(a - az), Math.cos(a - az))); if (d < rIn || d > t.r + 1.3 || da > half) continue; for (let y = y0; y <= y1; y++) if (get(x, y, z)) s.push([x, y, z]); } return s; };
  const cut = list => list.map(([x, y, z]) => ({ x, y, z, id: get(x, y, z) })).filter(c => c.id), inBox = (x0, y0, z0, x1, y1, z1) => { const s = []; for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) if (get(x, y, z)) s.push([x, y, z]); return s; };
  const azW = 38 * Math.PI / 180, nW = [Math.sin(azW), 0, Math.cos(azW)], hitW = [w.x + nW[0] * w.r, GY + 27.5, w.z + nW[2] * w.r];
  return {
    // shot 6: the watchtower's shoulder; its crown leans out over the hole and follows, in bigger bites than the test's
    west: { hit: hitW, out: nW, crater: { at: [hitW[0] - nW[0] * 1.3, hitW[1], hitW[2] - nW[2] * 1.3], r: 4.1, seed: seeds.west ?? 9, above: 1 }, burst: 9,
      sections: [{ list: cut(sector(w, azW + .06, .95, GY + 31, GY + 39, w.r - 2.4)), at: .12, hinge: [w.x + nW[0] * (w.r - .4), GY + 31, w.z + nW[2] * (w.r - .4)], axis: [Math.cos(azW), 0, -Math.sin(azW)], free: .3, kick: 3.2, span: [3, 3, 3], max: 16 }] },
    // shot 10: the pier between the third and fourth windows; the bay over them, and the balcony under it
    balcony: { hit: [5.2, GY + 25.2, -125], out: [0, 0, 1], crater: { at: [5.4, GY + 24.8, -126.2], r: 3.9, seed: seeds.balcony ?? 29, above: 1 }, burst: 8.5,
      sections: [
        { list: cut(inBox(-2, GY + 26, -128, 12, GY + 33, -126)), at: .04, hinge: [5.5, GY + 26, -125], axis: [1, 0, 0], free: .26, kick: 2.6, span: [4, 3, 3], max: 18 },
        { list: cut(inBox(-2, GY + 15, -125, 11, GY + 21, -122)), at: .1, hinge: [5, GY + 18, -125], axis: [1, 0, 0], free: .3, kick: 2.0, span: [4, 3, 4], max: 20 }], clear: [CLEAR.stump] },
    // shot 11: the cornice over the house door
    cornice: { hit: [56, GY + 15.5, -125.5], out: [0, 0, 1], crater: { at: [56.4, GY + 15.5, -126], r: 1.7, seed: seeds.cornice ?? 41 }, burst: 4, wave: 90,
      sections: [{ list: cut(inBox(51, GY + 13, -127, 61, GY + 16, -125)), at: .0, hinge: [56, GY + 13, -127.6], axis: [1, 0, 0], free: .2, kick: 2.6, span: [5, 3, 4], max: 34, apart: .3 }], clear: [CLEAR.huddle, CLEAR.lane] },
  };
}

/** Run the breaks (catapultOpusSet.carveBreaks, on this film's plans): each break's record, and the chunks it changes. */
/**
 * The breaks with nothing left in the air and nothing still moving. A fall is chaotic, and the browser's own arithmetic is not
 * the same to the last digit before and after it has compiled the code: one run warms it, and then the first clean run is
 * kept (the same one on every load so far: the first seeds). Leaves the blocks carved, as carveBreaks does.
 */
/** The falls the film was drawn with. A fall is chaotic, and the browser rounds x ** 2 otherwise before and after it has optimised the code: the same seed
 *  comes down one way or another with how busy the machine is. So every page (frames, checks, sound) runs them until they are these. */
export const FALLS = { west: '173:79786.3379', balcony: '131:188528.4737', cornice: '90:13878.6936' };
export const fallOf = b => `${b.events.length}:${b.events.reduce((s, e) => s + e.t * e.mass * e.speed, 0).toFixed(4)}`;
export function carveClean(o) {
  for (let i = 1; i <= 24; i++) { const c = carveBreaks(o); if (Object.entries(c.breaks).every(([k, b]) => fallOf(b) === FALLS[k])) return { ...c, seeds: {}, tried: [`the film's falls, run ${i}`], pinned: true }; c.restore(); }
  console.warn('[short] this browser does not give the falls the film was drawn with; a clean one instead');
  carveBreaks(o).restore(); let c = null; const clean = b => !b.unsettled && !b.hang().length, next = { west: [9, 20, 13, 22], balcony: [29, 27, 25, 24], cornice: [41, 43, 47, 53] }, seeds = {}, tried = [];
  for (let i = 0; i < 12; i++) { c = carveBreaks({ ...o, seeds }); const bad = Object.entries(c.breaks).filter(([, b]) => !clean(b)).map(([k]) => k); tried.push(bad.join('+') || 'clean'); if (!bad.length || i === 11) break; c.restore(); for (const k of bad) { const at = next[k].indexOf(seeds[k] ?? next[k][0]); seeds[k] = next[k][(at + 1) % 4]; } }
  return { ...c, seeds, tried };
}
export function carveBreaks({ set, hits, shard, seeds }) {
  const { put, get } = set, plans = breakPlans(get, seeds), out = {}, touchedBy = new Map(), cells = {};
  for (const [name, p] of Object.entries(plans)) { const list = crater({ ...p.crater, block: get }), have = new Set(list.map(c => cellKey(c.x, c.y, c.z)));
    p.sections = p.sections.map(s => { const own = s.list.filter(c => !have.has(cellKey(c.x, c.y, c.z))); own.forEach(c => { have.add(cellKey(c.x, c.y, c.z)); list.push(c); }); return { ...s, cells: new Set(own.map(c => cellKey(c.x, c.y, c.z))) }; }).filter(s => s.cells.size); cells[name] = list; }
  for (const list of Object.values(cells)) for (const c of list) put(c.x, c.y, c.z, 0);
  const solid = (x, y, z) => y < 0 || !!get(x, y, z), within = (boxes, x, z) => boxes.some(([x0, x1, z0, z1]) => x + .5 > x0 && x + .5 < x1 && z + .5 > z0 && z + .5 < z1);
  for (const [name, p] of Object.entries(plans)) {
    const h = hits[name], b = out[name] = { ...breakWall({ t: h.t, hit: p.hit, push: h.push, out: p.out, cells: cells[name], solid: p.clear ? (x, y, z) => solid(x, y, z) || within(p.clear, x, z) : solid, ground: () => GY, sections: p.sections, shards: shard?.(p, h) ?? [], seed: p.crater.seed, burst: p.burst, wave: p.wave ?? 26, dur: 7.5 }), hit: p.hit, face: p.out, cells: cells[name] };
    const up = hanging(b, { solid, ground: () => GY }); b.hang = () => up; if (up.length || b.unsettled) console.warn(`[short] the ${name} break: ${up.length} piece(s) at rest in the air, ${b.unsettled} still moving at its end`);
    const keys = new Set(); for (const c of cells[name]) for (const [a, d] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) keys.add(`${(c.x + a) >> 4},${(c.z + d) >> 4}`);
    for (const k of keys) { if (touchedBy.has(k)) throw new Error(`short set: chunk ${k} belongs to two breaks (${touchedBy.get(k)}, ${name})`); touchedBy.set(k, name); }
    b.keys = [...keys];
  }
  return { breaks: out, touched: touchedBy, restore() { for (const list of Object.values(cells)) for (const c of list) put(c.x, c.y, c.z, c.id); } };
}
/** What is left of a boulder: a dozen pieces of it that go on into the wall and come down with the rest. */
export const shardsOf = rngOf => (plan, h) => { const r = rngOf(plan.crater.seed + 5), l = Math.hypot(...h.push), d = h.push.map(v => v / l); return Array.from({ length: 13 }, () => ({ id: B.ANDESITE, size: .3 + .42 * r(), p: [plan.hit[0] + (r() - .5) * 1.3 + plan.out[0] * .5, plan.hit[1] + (r() - .5) * 1.3, plan.hit[2] + (r() - .5) * 1.3 + plan.out[2] * .5],
  v: [d[0] * 2 + plan.out[0] * (1 + 6 * r()) + (r() - .5) * 9, 1 + 5 * r(), d[2] * 1.5 + plan.out[2] * (1 + 6 * r()) + (r() - .5) * 9], w: [(r() - .5) * 9, (r() - .5) * 9, (r() - .5) * 9] })); };
