// Yan's castle (2026-12-22, the user: "Yan's keep and watchtower is too small. Make it much bigger so that it looks like a small castle for both
// episode 2 and 3"). Episode 1's keep (walls x 87..105, z -79..-61, the walk at y 12, the gate x 95..97) and episode 2's watchtower stand as they were:
// clips 24 (episode 2) and 2-7 (episode 3) act on them, so they are now the castle's gatehouse and its gate turret. The castle is built west and north of
// them: a curtain wall round a yard of 68 x 72 m, six wall towers, the great watchtower (54 blocks high) over the gate turret, the great keep, a hall,
// a barracks. Nothing of it stands south of z -58 (the field before the gate, FIELD z -57..48 of episode 3's yanBattle/field.js) nor east of x 112 (the raiders'
// way north round the keep, episode 3's clip 7: the crags at (121.5, -106)).
// All in Yan's own coordinates, moved by `offset`; the game's blocks only: deepslate, packed and blue ice, spruce, snow; torches, and lanterns behind the windows (a lantern in the open is drawn as its wire alone).
import { BLOCKS as B } from '../../../blocks.js';

const G = 4;                                                                       // where a figure stands: the ground's top block is y 3
/** The castle's ground, inclusive: levelled at y 3, and every block of the castle inside it. */
export const CASTLE = { x: [44, 112], z: [-130, -58], top: 57 };
/** Episode 1's keep and episode 2's watchtower: the castle writes nothing in it but the great watchtower's corner and the arch into the yard. */
export const GATEHOUSE = { x: [87, 108], z: [-79, -58] };
/** The great watchtower's body, the arch from the gatehouse's yard into the castle's, the great keep's body. */
export const WATCH = { x: [101, 111], z: [-79, -69], deck: 34 }, ARCH = { x: [90, 92], z: [-79, -78] }, KEEP = { x: [64, 86], z: [-111, -91], top: 33 };
export const inCastle = (x, z) => x >= CASTLE.x[0] && x <= CASTLE.x[1] && z >= CASTLE.z[0] && z <= CASTLE.z[1];
/**
 * Where a man who runs from the field for the crags is after `dist` metres: straight on along [dx, dz] if that misses the castle, or
 * else past its south-east corner and up the lane between the wall and the ridge (`a`, `b`: his own 0-1, his place in the lane).
 */
export function runRound([x, z], [dx, dz], dist, a = .5, b = .5) {
  let hits = false; for (let d = 0; d <= 140 && !hits; d += .5) hits = inCastle(x + dx * d, z + dz * d);
  if (!hits) return { x: x + dx * dist, z: z + dz * dist, dir: [dx, dz] };
  const lane = CASTLE.x[1] + 1.8 + 3.6 * a; let at = [x, z], left = dist;
  for (const to of [[lane, CASTLE.z[1] + 2 + 3 * b], [lane, -104], [lane + 4, -160]]) {
    const n = Math.hypot(to[0] - at[0], to[1] - at[1]) || 1e-6, dir = [(to[0] - at[0]) / n, (to[1] - at[1]) / n];
    if (left <= n || to[1] === -160) return { x: at[0] + dir[0] * left, z: at[1] + dir[1] * left, dir };
    left -= n; at = to;
  }
}
const FRONT = [36, -57, 112, -44];                                                  // the strip before its front, cleared of pines [x0, z0, x1, z1]
const BLEND = 14;                                                                   // how far the hills round it are eased down to it
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (x, y, z) => { let h = (x * 374761393 + y * 1103515245 + z * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const PLANT = new Set([B.SPRUCE_LOG, B.SPRUCE_LEAVES, B.SNOW_LAYER]);

/** Build the castle into a stage whose world already holds episode 1's Yan (before the watchtower of V.1, sets.js). offset: PLACES.yan.offset. */
export function buildYanCastle(stage, [ox, oz]) {
  const put = (x, y, z, id) => stage.put(x + ox, y, z + oz, id), get = (x, y, z) => stage.world.getVoxel(x + ox, y, z + oz) || B.AIR;
  const each = (x0, y0, z0, x1, y1, z1, fn) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) fn(x, y, z); };
  const fill = (x0, y0, z0, x1, y1, z1, id) => each(x0, y0, z0, x1, y1, z1, typeof id === 'function' ? (x, y, z) => put(x, y, z, id(x, y, z)) : (x, y, z) => put(x, y, z, id));
  const stair = (x, y, z, id, facing, half = 'bottom') => { put(x, y, z, id); stage.world.applyStructureOrientation?.({ x: x + ox, y, z: z + oz, id, facing, half }); };
  /** Yan's masonry: cobbled at the foot, deepslate bricks above, a worn one here and there. */
  const stone = (x, y, z) => { const r = hash(x, y, z); return y < G + 2 ? (r < .7 ? B.COBBLED_DEEPSLATE : B.DEEPSLATE_BRICKS) : r < .07 ? B.CRACKED_DEEPSLATE_BRICKS : r < .13 ? B.COBBLED_DEEPSLATE : B.DEEPSLATE_BRICKS; };
  const snowCap = (x, y, z, k = .6) => { if (hash(x, y + 77, z) < k && get(x, y, z) === B.AIR) put(x, y, z, B.SNOW_LAYER); };

  // ---------------------------------------------------------------- the ground: the yard level, the hills round it eased down to it
  {
    const [x0, x1] = CASTLE.x, [z0, z1] = CASTLE.z, cut = new Set(), trunks = [], cols = [];
    for (let x = Math.max(32, x0 - BLEND - 4); x <= x1 + BLEND + 4; x++) for (let z = z0 - BLEND - 4; z <= z1; z++) {
      if (x >= GATEHOUSE.x[0] && x <= GATEHOUSE.x[1] && z >= GATEHOUSE.z[0]) continue;
      let top = 62; while (top > 0 && get(x, top, z) === B.AIR) top--;
      let ground = top; while (ground > 0 && (PLANT.has(get(x, ground, z)) || get(x, ground, z) === B.AIR)) ground--;   // (the air under a crown too)
      const d = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0)), w = x > x1 ? 1 - smooth(-84, -66, z) : 1;    // (east of the gatehouse the hill stays episode 1's)
      const to = d === 0 ? 3 : Math.min(ground, 3 + Math.round((ground - 3) * (1 - (1 - smooth(0, BLEND, d)) * w)));
      cols.push({ x, z, top, ground, to, d });
      if (d === 0 || to < ground) cut.add(x + ',' + z);
    }
    for (const c of cols) if (c.d >= 5 && !cut.has(c.x + ',' + c.z) && get(c.x, c.ground + 1, c.z) === B.SPRUCE_LOG) trunks.push([c.x, c.z]);
    for (const { x, z, top, ground, to, d } of cols) {
      const mine = cut.has(x + ',' + z), kept = d > 0 && trunks.some(([a, b]) => Math.abs(a - x) <= 4 && Math.abs(b - z) <= 4);
      if (mine) { for (let y = to + 1; y <= (kept ? ground : top); y++) put(x, y, z, B.AIR); for (let y = Math.max(0, to - 3); y <= to; y++) put(x, y, z, B.SNOW); }   // (snow four deep: a cut slope's risers are white)
      else if (!kept) for (let y = ground + 1; y <= top; y++) if (PLANT.has(get(x, y, z))) put(x, y, z, B.AIR);        // (a crown whose trunk was cut goes with it)
    }
  }

  // the pines right before its front go, whole (they hid it; the clips' white field clears them too): the ground there is not touched
  {
    const [x0, z0, x1, z1] = FRONT, gone = [], kept = [];
    for (let x = x0 - 8; x <= x1 + 8; x++) for (let z = z0; z <= z1 + 8; z++) { let y = 45; while (y > 3 && get(x, y, z) !== B.SPRUCE_LOG) y--; if (y > 3) (x >= x0 && x <= x1 && z <= z1 ? gone : kept).push([x, z]); }
    const by = (l, x, z) => l.some(([a, b]) => Math.abs(a - x) <= 4 && Math.abs(b - z) <= 4);
    for (let x = x0 - 4; x <= x1 + 4; x++) for (let z = z0; z <= z1 + 4; z++) if ((by(gone, x, z) || z < z0 + 4) && !by(kept, x, z)) for (let y = 4; y < 50; y++) if (PLANT.has(get(x, y, z))) put(x, y, z, B.AIR);
  }

  // and no crown stays in the air: a leaf or a snow layer round the castle that no standing trunk reaches any more goes too
  {
    const x0 = 32, x1 = CASTLE.x[1] + 26, z0 = -156, z1 = -30, W = x1 - x0 + 1, D = z1 - z0 + 1, H = 60, seen = new Uint8Array(W * D * H), q = [], at = (x, y, z) => ((y * D) + z - z0) * W + x - x0;
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let y = 4; y < H; y++) if (get(x, y, z) === B.SPRUCE_LOG) { seen[at(x, y, z)] = 1; q.push([x, y, z]); }
    while (q.length) { const [x, y, z] = q.pop(); each(Math.max(x0, x - 1), Math.max(4, y - 1), Math.max(z0, z - 1), Math.min(x1, x + 1), Math.min(H - 1, y + 1), Math.min(z1, z + 1), (a, b, c) => { if (seen[at(a, b, c)] || !PLANT.has(get(a, b, c))) return; seen[at(a, b, c)] = 1; q.push([a, b, c]); }); }
    each(x0, 4, z0, x1 - 4, H - 1, z1 - 4, (x, y, z) => { if (!seen[at(x, y, z)] && PLANT.has(get(x, y, z))) put(x, y, z, B.AIR); });
  }

  // ---------------------------------------------------------------- roofs, windows, towers
  const oct = (dx, dz, r) => Math.abs(dx) <= r && Math.abs(dz) <= r && Math.abs(dx) + Math.abs(dz) <= Math.round(r * 1.5);
  /** Every (x, z) of a round (`r`) or square (`half`) plan about a centre. */
  const plan = (cx, cz, r, round) => { const l = []; for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (!round || oct(dx, dz, r)) l.push([cx + dx, cz + dz, dx, dz]); return l; };
  /** A steep roof of spruce: two blocks a step, the upper the game's stair, snow lying on the hips; a finial. */
  const spire = (cx, cz, r, y, round) => {
    for (let k = 0; r - k >= 0; k++) {
      const q = r - k, yy = y + 2 * k;
      for (const [x, z, dx, dz] of plan(cx, cz, q, round)) {
        put(x, yy, z, B.SPRUCE_PLANKS);
        const out = q === 0 ? false : round ? !oct(dx, dz, q - 1) : Math.max(Math.abs(dx), Math.abs(dz)) === q;
        if (!out) { put(x, yy + 1, z, B.SPRUCE_PLANKS); continue; }
        const hip = Math.abs(dx) !== q && Math.abs(dz) !== q || Math.abs(dx) === Math.abs(dz);
        if (hip) { put(x, yy + 1, z, B.SPRUCE_PLANKS); snowCap(x, yy + 2, z, .8); }
        else stair(x, yy + 1, z, B.SPRUCE_STAIRS, dz === -q ? 'south' : dz === q ? 'north' : dx === -q ? 'east' : 'west');
      }
    }
    const tip = y + 2 * r + 2; put(cx, tip, cz, B.SPRUCE_LOG); put(cx, tip + 1, cz, B.BLUE_ICE);
  };
  /** A lit window in a wall two blocks thick: panes at the face, a lamp behind them. (nx, nz): out of the wall. */
  const windowAt = (x, y, z, nx, nz, h = 2) => { for (let k = 0; k < h; k++) { put(x, y + k, z, B.YELLOW_STAINED_GLASS_PANE); put(x - nx, y + k, z - nz, k ? B.AIR : B.LANTERN); } };
  /** A crown on a tower: a course one block proud, its rim, merlons with snow on them. */
  const crown = (cx, cz, r, y, round) => {
    for (const [x, z] of plan(cx, cz, r, round)) put(x, y, z, B.DEEPSLATE_TILES);
    for (const [x, z, dx, dz] of plan(cx, cz, r, round)) { const rim = round ? !oct(dx, dz, r - 1) : Math.max(Math.abs(dx), Math.abs(dz)) === r; if (!rim) continue;
      put(x, y + 1, z, B.PACKED_ICE); if ((dx + dz + 64) % 2 === 0) { put(x, y + 2, z, B.DEEPSLATE_BRICKS); snowCap(x, y + 3, z); } }
  };
  /** A tower of the wall: hollow, two blocks thick, to y `top`, lit slits on its four sides, a crown one block proud, a spire within it. */
  const tower = (cx, cz, r, top, { round = true, slits = [G + 5, G + 11] } = {}) => {
    for (const [x, z, dx, dz] of plan(cx, cz, r, round)) { const inner = round ? oct(dx, dz, r - 2) : Math.max(Math.abs(dx), Math.abs(dz)) <= r - 2;
      for (let y = G; y <= top; y++) put(x, y, z, inner && y < top ? (y % 6 === 3 ? B.SPRUCE_PLANKS : B.AIR) : y % 8 === 3 ? B.DEEPSLATE_TILES : stone(x, y, z)); }
    for (const y of slits) if (y < top - 1) for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) windowAt(cx + nx * r, y, cz + nz * r, nx, nz);
    crown(cx, cz, r + 1, top + 1, round);
    for (let y = top + 2; y <= top + 4; y++) for (const [x, z, dx, dz] of plan(cx, cz, r - 1, round)) put(x, y, z, stone(x, y, z));    // the drum the roof stands on
    spire(cx, cz, r - 1, top + 5, round);
  };
  /** A stretch of the curtain wall: to the front wall's own height (its top block y 11, the walk y 12), merlons on its outer row. */
  const curtain = (x0, z0, x1, z1, out) => {
    fill(x0, G, z0, x1, 10, z1, stone); fill(x0, 11, z0, x1, 11, z1, B.PACKED_ICE);
    const [a, b, c, d] = { s: [x0, z1, x1, z1], n: [x0, z0, x1, z0], w: [x0, z0, x0, z1], e: [x1, z0, x1, z1] }[out];
    each(a, 12, b, c, 12, d, (x, y, z) => { if ((x + z) % 2 === 0) { put(x, 12, z, B.PACKED_ICE); if ((x + z) % 12 === 0) put(x, 13, z, B.TORCH); } });
  };

  // ---------------------------------------------------------------- the curtain wall and its towers
  curtain(54, -62, 86, -61, 's');                                                 // the front, one line and one height with the gate's wall
  curtain(47, -119, 49, -67, 'w'); curtain(54, -127, 103, -125, 'n'); curtain(108, -119, 110, -80, 'e');
  tower(50, -64, 5, 18); tower(50, -124, 5, 18); tower(106, -124, 5, 18);          // the corners
  tower(49, -94, 4, 15, { slits: [G + 9] }); tower(78, -125, 4, 15, { slits: [G + 9] }); tower(107, -102, 4, 15, { slits: [G + 9] });
  tower(78, -63, 4, 17, { round: false, slits: [G + 8] });                         // the gatehouse's western tower, square, answering the watchtower across the gate
  for (const [x, z] of [[82, -62], [74, -62], [55, -62]]) put(x, 12, z, B.AIR);

  // ---------------------------------------------------------------- the great watchtower, behind the gate turret
  {
    const [x0, x1] = WATCH.x, [z0, z1] = WATCH.z, D = WATCH.deck, cx = 106, cz = -74;
    fill(x0, G, z0, x1, D - 1, z1, (x, y, z) => (y % 8 === 3 ? B.DEEPSLATE_TILES : (x === x0 || x === x1) && (z === z0 || z === z1) ? B.POLISHED_DEEPSLATE : stone(x, y, z)));
    fill(x0 + 2, G, z0 + 2, x1 - 2, D - 1, z1 - 2, B.AIR); for (const y of [11, 19, 27]) fill(x0 + 2, y, z0 + 2, x1 - 2, y, z1 - 2, B.SPRUCE_PLANKS);
    fill(x0, G, -77, x0 + 1, G + 1, -77, B.AIR);                                   // its door, from the gatehouse's yard
    fill(104, 12, z1 - 1, 105, 13, z1, B.AIR);                                     // and from the east wall's walk
    for (const y of [15, 22, 29]) for (const k of [-2, 2]) for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) windowAt(cx + (nx ? nx * 5 : k), y, cz + (nz ? nz * 5 : k), nx, nz, 3);
    // the lookout: a deck of spruce one block proud on stair brackets, a stone parapet, posts, four lamps, the spruce roof
    for (const [x, z, dx, dz] of plan(cx, cz, 6, false)) { const rim = Math.max(Math.abs(dx), Math.abs(dz)) === 6; put(x, D, z, B.SPRUCE_PLANKS); if (!rim) continue;
      if (Math.abs(dx) !== Math.abs(dz)) stair(x, D - 1, z, B.DEEPSLATE_BRICK_STAIRS, dz === -6 ? 'south' : dz === 6 ? 'north' : dx === -6 ? 'east' : 'west', 'top');
      put(x, D + 1, z, B.DEEPSLATE_BRICKS); if ((dx + dz + 64) % 2 === 0) put(x, D + 2, z, B.PACKED_ICE);
      if (dx % 6 === 0 && dz % 6 === 0) fill(x, D + 1, z, x, D + 5, z, B.SPRUCE_LOG); }
    fill(cx - 2, D + 1, cz - 2, cx + 2, D + 5, cz + 2, B.SPRUCE_PLANKS); for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) put(cx + a, D + 1, cz + b, B.TORCH);
    spire(cx, cz, 6, D + 6, false);
  }
  fill(ARCH.x[0], G, ARCH.z[0], ARCH.x[1], G + 3, ARCH.z[1], B.AIR);               // from the gatehouse's yard into the castle's

  // ---------------------------------------------------------------- the great keep
  {
    const [x0, x1] = KEEP.x, [z0, z1] = KEEP.z, T = KEEP.top, cx = 75, cz = -101;
    fill(x0, G, z0, x1, T, z1, (x, y, z) => (y % 8 === 3 ? B.DEEPSLATE_TILES : stone(x, y, z)));
    fill(x0 + 2, G, z0 + 2, x1 - 2, T - 1, z1 - 2, B.AIR); for (const y of [12, 19, 26]) fill(x0 + 2, y, z0 + 2, x1 - 2, y, z1 - 2, B.SPRUCE_PLANKS);
    for (const y of [14, 21, 28]) {
      for (const x of [69, 72, 75, 78, 81]) { windowAt(x, y, z0, 0, -1, 3); windowAt(x, y, z1, 0, 1, 3); }
      for (const z of [-106, -103, -99, -96]) { windowAt(x0, y, z, -1, 0, 3); windowAt(x1, y, z, 1, 0, 3); }
    }
    each(x0 - 1, T + 1, z0 - 1, x1 + 1, T + 1, z1 + 1, (x, y, z) => put(x, y, z, B.DEEPSLATE_TILES));
    each(x0 - 1, T + 2, z0 - 1, x1 + 1, T + 2, z1 + 1, (x, y, z) => { if (x > x0 - 1 && x < x1 + 1 && z > z0 - 1 && z < z1 + 1) return; put(x, y, z, B.PACKED_ICE); if ((x + z) % 2 === 0) { put(x, y + 1, z, B.DEEPSLATE_BRICKS); snowCap(x, y + 2, z); } });
    // its roof: a steep hip of the game's spruce stairs, a ridge of blue ice
    for (let k = 0; k <= 7; k++) { const a = x0 + 4 + k, b = x1 - 4 - k, c = z0 + 3 + k, d = z1 - 3 - k, y = T + 2 + k;
      each(a, y, c, b, y, d, (x, _, z) => { const ex = x === a || x === b, ez = z === c || z === d; if (ex && ez) put(x, y, z, B.SPRUCE_PLANKS); else if (ez) stair(x, y, z, B.SPRUCE_STAIRS, z === c ? 'south' : 'north'); else if (ex) stair(x, y, z, B.SPRUCE_STAIRS, x === a ? 'east' : 'west'); else put(x, y, z, k === 7 ? B.BLUE_ICE : B.SPRUCE_PLANKS); }); }
    for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) tower(x, z, 3, T + 5, { slits: [G + 14, G + 21, G + 28] });
    // the door, a doorway of tiles between two lamps, Yan's two grey-white banners over it
    fill(72, G, z1, 78, G + 5, z1 + 1, B.DEEPSLATE_TILES); fill(74, G, z1 - 1, 76, G + 3, z1 + 1, B.AIR); fill(74, G + 4, z1 + 1, 76, G + 4, z1 + 1, B.BLUE_ICE);
    for (const x of [73, 77]) { put(x, G + 6, z1 + 1, B.TORCH); fill(x, 13, z1 + 1, x, 19, z1 + 1, B.LIGHT_GRAY_WOOL); put(x, 17, z1 + 1, B.BLUE_WOOL); }
  }

  // ---------------------------------------------------------------- the hall and the barracks, the yard
  /** A long house of Yan: stone to y `eave`, a gable roof of spruce stairs along `along`, lit windows, a door. */
  const house = (x0, z0, x1, z1, eave, along, door) => {
    fill(x0, G, z0, x1, eave, z1, stone); fill(x0 + 1, G, z0 + 1, x1 - 1, eave, z1 - 1, B.AIR);
    const ax = along === 'x', A0 = (ax ? z0 : x0) - 1, A1 = (ax ? z1 : x1) + 1, L0 = (ax ? x0 : z0), L1 = (ax ? x1 : z1), at = (a, l) => (ax ? [l, a] : [a, l]);
    for (let i = 0; A0 + i <= A1 - i; i++) for (let l = L0 - 1; l <= L1 + 1; l++) {
      const y = eave + i, last = A0 + i >= A1 - i - 1;
      for (const [a, f] of [[A0 + i, ax ? 'south' : 'east'], [A1 - i, ax ? 'north' : 'west']]) { const [x, z] = at(a, l); if (last) put(x, y, z, B.SPRUCE_PLANKS); else stair(x, y, z, B.SPRUCE_STAIRS, f); if (last) snowCap(x, y + 1, z, .7); }
      if (l === L0 || l === L1) for (let a = A0 + i + 1; a <= A1 - i - 1; a++) { const [x, z] = at(a, l); put(x, y, z, stone(x, y, z)); }
    }
    for (let l = L0 + 2; l <= L1 - 2; l += 3) for (const a of [A0 + 1, A1 - 1]) { const [x, z] = at(a, l); fill(x, G + 2, z, x, G + 3, z, B.YELLOW_STAINED_GLASS_PANE); const [ix, iz] = at(a === A0 + 1 ? a + 1 : a - 1, l); put(ix, G, iz, B.BARREL); put(ix, G + 1, iz, B.LANTERN); }
    const [dx, dz] = door; fill(dx, G, dz, dx, G + 1, dz, B.AIR); };
  house(91, -112, 104, -100, 9, 'x', [97, -100]);                                  // the great hall
  house(53, -88, 60, -73, 7, 'z', [60, -81]);                                      // the barracks along the west wall
  const paved = (x0, z0, x1, z1) => each(x0, 3, z0, x1, 3, z1, (x, y, z) => { const r = hash(x, 5, z); if (r < .82) put(x, 3, z, r < .5 ? B.COBBLED_DEEPSLATE : r < .68 ? B.DEEPSLATE_TILES : B.PACKED_ICE); });
  paved(73, -89, 77, -81); paved(73, -84, 92, -80); paved(96, -99, 98, -84); paved(61, -82, 73, -80); paved(92, -84, 98, -82);
  for (const [x, z] of [[71, -86], [79, -86], [86, -86], [94, -88], [94, -96], [66, -79]]) { fill(x, G, z, x, G + 2, z, B.SPRUCE_LOG); put(x, G + 3, z, B.TORCH); }
  // the well, the hay and the barrels by the barracks
  fill(80, G, -77, 82, G, -75, B.COBBLED_DEEPSLATE); put(81, G, -76, B.WATER_CAULDRON); for (const [x, z] of [[80, -77], [82, -77], [80, -75], [82, -75]]) fill(x, G + 1, z, x, G + 3, z, B.SPRUCE_LOG); fill(80, G + 4, -77, 82, G + 4, -75, B.SPRUCE_SLAB);
  for (const [x, y, z, id] of [[63, G, -74, B.HAY_BLOCK], [64, G, -74, B.HAY_BLOCK], [63, G + 1, -74, B.HAY_BLOCK], [63, G, -75, B.HAY_BLOCK], [66, G, -73, B.BARREL], [67, G, -73, B.BARREL], [66, G + 1, -73, B.BARREL]]) put(x, y, z, id);
}
