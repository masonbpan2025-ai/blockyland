// Reedford dressed (NOTES B-23, 2026-12-22, round 2; builder G): the camps, terraces, palisades, tracks, islands and rough ground round the battlefield, after the user's reference
// (user/B-23-reference-gemini.png). One function, called last by sets.js `reedford`, so its order and its random numbers never change the land under it.
// It is written against a kit (put, fill, tree) and the land's own height function, so `film/.../reedford-set-B23/work/plan.mjs` runs the same code with a recording kit
// and measures every piece against the occupancy map. Two masks come from that map (reedfordClear.js): `blocked` (a body, mount, dragon, prop, arrow, boat within 2.5 m of where it
// goes; a lens within 2 m; the sight lines from a lens to the people it shows, 2 m wide; E's keep-clear areas of clip 20) where no solid piece stands and no tall plant grows, and
// `lensNear` (5 m round a lens) where no plant grows at all. What stands beyond the subjects is background and is free.
// Place coordinates: x east, z south; the meadow is x -64..47 (ground 0), the levee x 48..60 (2 up), the ridge x <= -85 (10 up) and its slope x -84..-65.
// Nothing here is a person, a story prop or a light of any size: camp fires are one campfire block, in daylight. Block positions of the land are never moved: the risers are
// re-textured in place; the treads keep their height.
export function dressReedford(K, { B, G0, rand, ground, blocked = () => false, lensNear = () => false, tallBlocked = () => false }) {
  const { put, tree } = K;
  // field.js lays the slope's foot (x -72..-65) at the meadow's height and clears 4 blocks above it AFTER this: nothing of mine stands or grows there; the land there is flat, so the slope ends in a cliff at x -73
  const FOOT = x => x >= -72 && x <= -65;
  const base = (x, z) => FOOT(x) ? 0 : ground(x, z);
  const IN = (x, z) => x >= -95 && x <= 62 && z >= -95 && z <= 95 && !FOOT(x);
  const ov = new Map();                                       // height overrides (terraces, the rim): 'x,z' -> blocks above the meadow
  const gh = (x, z) => { const o = ov.get(x + ',' + z); return o !== undefined ? o : base(x, z); };
  const top = (x, z) => G0 - 1 + gh(x, z);                    // the top block's y
  const at = (x, z) => G0 + gh(x, z);                         // the first free y above the ground
  const R = (a, b = 0, c = 0) => rand(a, b, c + 9100);
  const pick = (a, b, c, list) => list[Math.floor(R(a, b, c) * list.length) % list.length];
  const vn = (px, pz, sd) => { const ix = Math.floor(px), iz = Math.floor(pz), fx = px - ix, fz = pz - iz, sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz), a = R(ix, iz, sd), b = R(ix + 1, iz, sd), c = R(ix, iz + 1, sd), d = R(ix + 1, iz + 1, sd); return (a + (b - a) * sx) * (1 - sz) + (c + (d - c) * sx) * sz; };
  const nearC = new Map();
  const near = (x, z, r) => { const k = x + ',' + z + ',' + r; let v = nearC.get(k); if (v === undefined) { v = false; for (let a = x - r; a <= x + r && !v; a++) for (let b = z - r; b <= z + r; b++) if (blocked(a, b)) { v = true; break; } nearC.set(k, v); } return v; };
  const PLANTS = new Set([B.SHORT_GRASS, B.TALL_GRASS, B.POPPY, B.DANDELION, B.CORNFLOWER, B.OXEYE_DAISY, B.WHITE_TULIP, B.PINK_TULIP, B.ORANGE_TULIP, B.WILDFLOWERS, B.WHEAT_STAGE_7, B.FERN, B.DEAD_BUSH, B.WATER, B.AIR]);
  const skipped = [], occ = new Set(), pieces = [];
  // a solid piece never stands in a blocked cell; the flush ground and plants do (plants have their own rules)
  const P = (x, y, z, id) => { if (!IN(x, z)) return; const solid = !PLANTS.has(id) && y >= G0 + gh(x, z); if (solid && blocked(x, z)) return; if (solid) occ.add(x + ',' + z); put(x, y, z, id); };
  // a piece taller than 7 blocks also keeps out of the ground under a dragon flying low (its belly under 17 m)
  const okTall = (kind, x0, z0, x1, z1) => { for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++) if (tallBlocked(x, z)) { skipped.push({ kind, x: Math.min(x0, x1), z: Math.min(z0, z1) }); return false; } return true; };
  const ok = (kind, x0, z0, x1, z1, m = 1) => { for (let x = Math.min(x0, x1) - m; x <= Math.max(x0, x1) + m; x++) for (let z = Math.min(z0, z1) - m; z <= Math.max(z0, z1) + m; z++) if (IN(x, z) && blocked(x, z)) { skipped.push({ kind, x: Math.min(x0, x1), z: Math.min(z0, z1) }); return false; } return true; };
  const SURF = (x, z, id) => { if (IN(x, z)) put(x, top(x, z), z, id); };      // replace the top block: flush with the land
  const up = (x, z, y, id) => P(x, at(x, z) + y, z, id);                       // a piece on the ground, y blocks above its surface
  const W = n => B[n] ?? B.WHITE_WOOL, CAR = n => B[n] ?? B.WHITE_CARPET;
  const REALM = { qi: [W('BLUE_WOOL'), W('YELLOW_WOOL')], jin: [W('RED_WOOL'), W('WHITE_WOOL')], luvale: [W('CYAN_WOOL'), W('WHITE_WOOL')], west: [W('PURPLE_WOOL'), W('WHITE_WOOL')], sorrel: [W('GREEN_WOOL'), W('WHITE_WOOL')], plain: [W('WHITE_WOOL'), W('LIGHT_GRAY_WOOL')], tan: [W('YELLOW_WOOL'), W('WHITE_WOOL')],
    chu: [W('GREEN_WOOL'), W('YELLOW_WOOL')], chuB: [W('BROWN_WOOL'), W('WHITE_WOOL')], chuC: [W('LIME_WOOL'), W('GREEN_WOOL')] };
  const RCAR = { qi: ['BLUE_CARPET', 'YELLOW_CARPET'], jin: ['RED_CARPET', 'WHITE_CARPET'], luvale: ['CYAN_CARPET', 'WHITE_CARPET'], west: ['PURPLE_CARPET', 'WHITE_CARPET'], sorrel: ['GREEN_CARPET', 'WHITE_CARPET'], plain: ['WHITE_CARPET', 'LIGHT_GRAY_CARPET'], tan: ['YELLOW_CARPET', 'WHITE_CARPET'], chu: ['GREEN_CARPET', 'YELLOW_CARPET'], chuB: ['BROWN_CARPET', 'WHITE_CARPET'], chuC: ['LIME_CARPET', 'GREEN_CARPET'] };
  const BANNER = { qi: B.BLUE_BANNER, jin: B.RED_BANNER, luvale: B.CYAN_BANNER, west: B.PURPLE_BANNER, sorrel: B.GREEN_BANNER, chu: B.GREEN_BANNER, chuB: B.BROWN_BANNER, chuC: B.LIME_BANNER, plain: B.WHITE_BANNER, tan: B.YELLOW_BANNER };
  const note = (kind, x0, z0, x1, z1, h) => pieces.push({ kind, x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1), h });

  // ======================================================================== PIECES (after the reference: round pavilions, ridge tents, market stalls, carts, hay)
  /** A round pavilion: an octagon, a straight wall of two wools in vertical stripes (door on side `door`: 0 east, 1 south, 2 west, 3 north), a stepped pointed roof in radial stripes,
   *  a pole with a pennant, guy stakes round it. r 2 (5 m wide), 3 (7 m), 4 (9 m). */
  function pavilion(cx, cz, r, realm, door = 0) {
    if (!ok('pavilion', cx - r - 2, cz - r - 2, cx + r + 2, cz + r + 2, 0) || (r >= 3 && !okTall('pavilion', cx - r, cz - r, cx + r, cz + r))) return;
    const [c1, c2] = REALM[realm], y0 = at(cx, cz), lim = Math.floor(r * 1.5);
    const inside = (dx, dz) => Math.abs(dx) <= r && Math.abs(dz) <= r && Math.abs(dx) + Math.abs(dz) <= lim;
    const wallH = r >= 3 ? 3 : 2, SEC = r >= 3 ? 12 : 8, sector = (dx, dz) => Math.floor(((Math.atan2(dz, dx) + Math.PI) / (2 * Math.PI)) * SEC) % 2;
    for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
      if (!inside(dx, dz)) continue;
      const wall = !inside(dx + 1, dz) || !inside(dx - 1, dz) || !inside(dx, dz + 1) || !inside(dx, dz - 1);
      P(cx + dx, y0 - 1, cz + dz, B.COARSE_DIRT);
      if (!wall) { P(cx + dx, y0, cz + dz, CAR(RCAR[realm][1])); continue; }
      const dr = door === 0 ? dx > 0 : door === 1 ? dz > 0 : door === 2 ? dx < 0 : dz < 0, gap = dr && Math.abs(door % 2 === 0 ? dz : dx) < 1;
      const col = sector(dx, dz) ? c1 : c2;
      for (let y = 0; y < wallH; y++) { if (gap && y < 2) continue; P(cx + dx, y0 + y, cz + dz, col); }
    }
    for (let k = 0; k <= r; k++) { const rr = r - k; for (let dx = -rr - 1; dx <= rr + 1; dx++) for (let dz = -rr - 1; dz <= rr + 1; dz++) { const lm = Math.floor(rr * 1.5), ins = Math.abs(dx) <= rr && Math.abs(dz) <= rr && Math.abs(dx) + Math.abs(dz) <= lm; if (!ins) continue; P(cx + dx, y0 + wallH + k, cz + dz, sector(dx, dz) ? c1 : c2); } }
    for (let y = 0; y < 3; y++) P(cx, y0 + wallH + r + 1 + y, cz, B.OAK_FENCE);
    P(cx, y0 + wallH + r + 4, cz, BANNER[realm] ?? B.WHITE_BANNER);
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1], [0, 1], [0, -1], [1, 0], [-1, 0]]) { const X = cx + sx * (r + 2), Z = cz + sz * (r + 2); if (!blocked(X, Z)) { P(X, at(X, Z), Z, B.OAK_FENCE); } }
    note('pavilion', cx - r, cz - r, cx + r, cz + r, wallH + r + 4);
  }
  /** A ridge tent: an A of wool along `len` blocks (4-6), 5 wide at the foot, 3 high, a ridge beam, the back closed, the front open with a pair of posts, guy stakes at the corners.
   *  axis 'x' or 'z'; flip 1 puts the open front at the high end of the axis. wide false: a 3-wide soldiers' lean-to. */
  function tent(cx, cz, len, axis, realm, flip = 1, wide = true) {
    const hw = wide ? 2 : 1;
    if (!ok('tent', axis === 'x' ? cx - 2 : cx - hw - 2, axis === 'x' ? cz - hw - 2 : cz - 2, axis === 'x' ? cx + len + 1 : cx + hw + 2, axis === 'x' ? cz + hw + 2 : cz + len + 1, 0)) return;
    const [c1, c2] = REALM[realm], y0 = at(cx, cz);
    for (let i = 0; i < len; i++) for (let w = -hw; w <= hw; w++) {
      const x = axis === 'x' ? cx + i : cx + w, z = axis === 'x' ? cz + w : cz + i, back = flip > 0 ? i === 0 : i === len - 1, front = flip > 0 ? i === len - 1 : i === 0;
      const colr = (Math.floor(i / 2) & 1) ? c1 : c2, h = hw - Math.abs(w);                  // 0 at the foot ... hw at the ridge
      P(x, y0 - 1, z, B.COARSE_DIRT);
      if (wide) { if (Math.abs(w) === 2) { P(x, y0, z, colr); } else if (Math.abs(w) === 1) { P(x, y0 + 1, z, colr); if (!front) P(x, y0, z, CAR(RCAR[realm][1])); } else P(x, y0 + 2, z, colr); if (back) { for (let y = 0; y <= 2 - 0; y++) if (y < 3 - Math.abs(w)) P(x, y0 + y, z, colr); } if (front && Math.abs(w) === 2) P(x, y0 + 1, z, colr); }
      else { if (Math.abs(w) === 1) { P(x, y0, z, colr); } else P(x, y0 + 1, z, colr); if (back) for (let y = 0; y < 2 - Math.abs(w) + 0; y++) P(x, y0 + y, z, colr); }
      if (front && !wide && w === 0) { /* open */ }
    }
    // the entrance pole in the middle of the open front
    { const fi = flip > 0 ? len - 1 : 0, x = axis === 'x' ? cx + fi : cx, z = axis === 'x' ? cz : cz + fi; P(x, y0, z, B.OAK_FENCE); P(x, y0 + 1, z, B.OAK_FENCE); }
    // a stake at each corner (a guy rope's end)
    for (const [i, w] of [[0, -hw - 1], [0, hw + 1], [len - 1, -hw - 1], [len - 1, hw + 1]]) { const x = axis === 'x' ? cx + i : cx + w, z = axis === 'x' ? cz + w : cz + i; if (!blocked(x, z)) P(x, at(x, z), z, B.OAK_FENCE); }
    if (R(cx, cz, 4) < .6) { const x = axis === 'x' ? (flip > 0 ? cx + len + 1 : cx - 2) : cx + 3, z = axis === 'x' ? cz + 3 : (flip > 0 ? cz + len + 1 : cz - 2); if (!blocked(x, z)) P(x, at(x, z), z, B.BARREL); }
    note('tent', axis === 'x' ? cx : cx - hw, axis === 'x' ? cz - hw : cz, axis === 'x' ? cx + len - 1 : cx + hw, axis === 'x' ? cz + hw : cz + len - 1, hw + 1);
  }
  /** A market stall: four spruce posts, a striped carpet awning two wide beyond the posts' front, a plank counter with goods (barrels, hay, crates). */
  function stall(cx, cz, realm, axis = 'x') {
    if (!ok('stall', cx - 1, cz - 1, cx + 4, cz + 4, 0)) return;
    const [k1, k2] = RCAR[realm] ?? RCAR.plain, y0 = at(cx, cz);
    for (const [dx, dz] of [[0, 0], [3, 0], [0, 2], [3, 2]]) for (let y = 0; y < 3; y++) P(cx + dx, y0 + y, cz + dz, B.OAK_FENCE);
    for (let dx = -1; dx <= 4; dx++) for (let dz = -1; dz <= 3; dz++) P(cx + dx, y0 + 3, cz + dz, CAR((((dx + 1) >> 0) & 1) ? k1 : k2));
    for (let dx = 0; dx <= 3; dx++) { P(cx + dx, y0, cz + 1, B.OAK_PLANKS); if (R(cx + dx, cz, 20) < .5) P(cx + dx, y0 + 1, cz + 1, pick(cx + dx, cz, 21, [B.BARREL, B.HAY_BLOCK, B.OAK_PLANKS])); }
    P(cx, y0, cz + 3, B.BARREL); P(cx + 3, y0, cz + 3, B.HAY_BLOCK);
    P(cx + 1, y0, cz + 3, B.OAK_PLANKS); if (R(cx, cz, 22) < .5) P(cx + 1, y0 + 1, cz + 3, B.BARREL);
    note('stall', cx - 1, cz - 1, cx + 4, cz + 3, 4);
  }
  /** A cart: a 4x2 plank bed with fence sides and a load, a wheel of five blocks on each side, a shaft; broken = one wheel gone, the tail on the ground, the load spilt. */
  function cart(x, z, axis = 'x', broken = false) {
    const w = axis === 'x' ? 7 : 4, d = axis === 'x' ? 4 : 7; if (!ok('cart', x, z, x + w - 1, z + d - 1, 0)) return; const y0 = at(x, z);
    const cell = (i, j) => axis === 'x' ? [x + 1 + i, z + 1 + j] : [x + 1 + j, z + 1 + i];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const [X, Z] = cell(i, j), lowTail = broken && i === 0; P(X, y0 + (lowTail ? 0 : 1), Z, B.OAK_PLANKS);
      if (!lowTail) { const edge = i === 0 || i === 3 || j === 0 || j === 1; P(X, y0 + 2, Z, edge && R(X, Z, 90) < .8 ? B.OAK_FENCE : R(X, Z, 91) < .5 ? B.HAY_BLOCK : B.BARREL); } else if (R(X, Z, 92) < .5) P(X, y0 + 1, Z, B.HAY_BLOCK); }
    for (const side of [0, 1]) { if (broken && side === 1) continue; const wi = side === 0 ? -1 : 2;
      for (const [di, dy] of [[0, 0], [-1, 1], [1, 1], [0, 2], [0, 1]]) { const [X, Z] = cell(2 + di, wi); P(X, y0 + dy, Z, dy === 1 && di === 0 ? B.SPRUCE_LOG : B.OAK_PLANKS); } }
    for (let k = 0; k < 2; k++) { const [X, Z] = cell(4 + k, 0); P(X, y0 + 1, Z, B.OAK_FENCE); const [X2, Z2] = cell(4 + k, 1); P(X2, y0 + 1, Z2, B.OAK_FENCE); }
    note('cart', x, z, x + w - 1, z + d - 1, 3);
  }
  /** A hay stack: a pyramid of bales, a slab or a fence fork at the top. */
  function stack(x, z, w = 3, d = 3) {
    if (!ok('hay', x, z, x + w - 1, z + d - 1, 0)) return; const y0 = at(x, z);
    for (let dx = 0; dx < w; dx++) for (let dz = 0; dz < d; dz++) { P(x + dx, y0, z + dz, B.HAY_BLOCK); if (dx > 0 && dx < w - 1 && dz > 0 && dz < d - 1) { P(x + dx, y0 + 1, z + dz, B.HAY_BLOCK); if (w >= 4 && R(x + dx, z + dz, 93) < .4) P(x + dx, y0 + 2, z + dz, B.HAY_BLOCK); } else if (R(x + dx, z + dz, 94) < .25) P(x + dx, y0 + 1, z + dz, B.HAY_BLOCK); }
    if (R(x, z, 95) < .5) P(x + 1, y0 + 2, z + 1, B.OAK_FENCE);
    note('hay', x, z, x + w - 1, z + d - 1, 3);
  }
  const hay = (x, z, w = 2, d = 2, h = 2) => { if (!ok('hay', x, z, x + w - 1, z + d - 1, 0)) return; for (let dx = 0; dx < w; dx++) for (let dz = 0; dz < d; dz++) for (let y = 0; y < h - (R(x + dx, z + dz, 10) < .3 && y > 0 ? 1 : 0); y++) P(x + dx, at(x, z) + y, z + dz, B.HAY_BLOCK); note('hay', x, z, x + w - 1, z + d - 1, h); };
  /** A palisade, spruce logs 3 high with a fence point, from (x0, z0) to (x1, z1) along one axis, open at the `gaps` ([from, to] along the line). */
  function palisade(x0, z0, x1, z1, gaps = []) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)); const sx = Math.sign(x1 - x0), sz = Math.sign(z1 - z0);
    for (let i = 0; i <= n; i++) { if (gaps.some(([a, b]) => i >= a && i <= b)) continue; const x = x0 + sx * i, z = z0 + sz * i, h = 2 + (R(x, z) < .35 ? 1 : 0);
      for (let y = 0; y < h; y++) P(x, at(x, z) + y, z, B.OAK_LOG); P(x, at(x, z) + h, z, B.OAK_FENCE); if (R(x, z, 3) < .3) P(x, at(x, z) + h + 1, z, B.OAK_FENCE); }
    note('palisade', x0, z0, x1, z1, 4);
  }
  /** A dry-stone wall: cobblestone and mossy walls, one or two high. */
  function stoneWall(x0, z0, x1, z1, gaps = []) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)); const sx = Math.sign(x1 - x0), sz = Math.sign(z1 - z0);
    for (let i = 0; i <= n; i++) { if (gaps.some(([a, b]) => i >= a && i <= b)) continue; const x = x0 + sx * i, z = z0 + sz * i, m = R(x, z, 5) < .4; P(x, at(x, z), z, m ? B.MOSSY_COBBLESTONE_WALL : B.COBBLESTONE_WALL); if (R(x, z, 6) < .35) P(x, at(x, z) + 1, z, m ? B.MOSSY_COBBLESTONE_WALL : B.COBBLESTONE_WALL); }
    note('wall', x0, z0, x1, z1, 3);
  }
  /** A row of slanted stakes (a pair of fence posts crossed at two heights), 2 blocks apart, along a line. */
  function stakes(x0, z0, x1, z1, gaps = []) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)); const sx = Math.sign(x1 - x0), sz = Math.sign(z1 - z0);
    for (let i = 0; i <= n; i += 2) { if (gaps.some(([a, b]) => i >= a && i <= b)) continue; const x = x0 + sx * i, z = z0 + sz * i; P(x, at(x, z), z, B.OAK_FENCE); P(x, at(x, z) + 1, z, B.OAK_FENCE); if (R(x, z, 7) < .5 && i + 1 <= n) { const x2 = x + sx, z2 = z + sz; P(x2, at(x2, z2), z2, B.OAK_FENCE); } }
    note('stakes', x0, z0, x1, z1, 2);
  }
  const fire = (x, z) => { if (!ok('fire', x - 1, z - 1, x + 1, z + 1, 0)) return; P(x, at(x, z), z, B.CAMPFIRE); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (R(x + dx, z + dz, 8) < .6) P(x + dx, at(x + dx, z + dz), z + dz, R(x + dx, z + dz, 9) < .5 ? B.OAK_LOG : B.COBBLESTONE_SLAB); note('fire', x - 1, z - 1, x + 1, z + 1, 1); };
  const crates = (x, z, n = 3) => { if (!ok('crates', x, z, x + 2, z + 2, 0)) return; for (let i = 0; i < n; i++) { const dx = Math.floor(R(x, z, i) * 3), dz = Math.floor(R(x, z, i + 20) * 3); P(x + dx, at(x + dx, z + dz), z + dz, pick(x, z, i, [B.BARREL, B.OAK_PLANKS, B.OAK_PLANKS])); if (R(x, z, i + 40) < .4) P(x + dx, at(x + dx, z + dz) + 1, z + dz, B.BARREL); } note('crates', x, z, x + 2, z + 2, 2); };
  const boulder = (x, z, s = 1, ferns = false) => { if (!ok('boulder', x - 1, z - 1, x + s + 1, z + s + 1, 0)) return; const m = pick(x, z, 11, [B.STONE, B.ANDESITE ?? B.STONE, B.MOSSY_COBBLESTONE, B.COBBLESTONE]); for (let dx = 0; dx <= s; dx++) for (let dz = 0; dz <= s; dz++) { P(x + dx, at(x, z), z + dz, R(x + dx, z + dz, 12) < .3 ? B.MOSSY_COBBLESTONE : m); if (dx + dz < s + 1 && R(x + dx, z + dz, 13) < .55) P(x + dx, at(x, z) + 1, z + dz, m); }
    if (ferns) for (let dx = -1; dx <= s + 1; dx++) for (let dz = -1; dz <= s + 1; dz++) if ((dx < 0 || dz < 0 || dx > s || dz > s) && R(x + dx, z + dz, 14) < .55 && !lensNear(x + dx, z + dz)) P(x + dx, at(x + dx, z + dz), z + dz, B.FERN);
    note('boulder', x, z, x + s, z + s, 2); };
  const bush = (x, z) => { if (!ok('bush', x, z, x + 1, z + 1, 0)) return; P(x, at(x, z), z, B.OAK_LEAVES); if (R(x, z, 14) < .6) P(x + 1, at(x + 1, z), z, B.OAK_LEAVES); if (R(x, z, 15) < .5) P(x, at(x, z), z + 1, B.FLOWERING_AZALEA_LEAVES ?? B.OAK_LEAVES); if (R(x, z, 16) < .4) P(x, at(x, z) + 1, z, B.OAK_LEAVES); note('bush', x, z, x + 1, z + 1, 2); };
  const puddle = (x, z, rx = 2, rz = 1) => { for (let dx = -rx; dx <= rx; dx++) for (let dz = -rz; dz <= rz; dz++) { if ((dx / (rx + .5)) ** 2 + (dz / (rz + .5)) ** 2 > 1) continue; put(x + dx, top(x + dx, z + dz), z + dz, B.WATER); put(x + dx, top(x + dx, z + dz) - 1, z + dz, B.MUD ?? B.DIRT); } };
  /** A timber watchtower: four spruce posts 8 high braced with fences, a plank deck with a rail and a slab roof. */
  function tower(cx, cz, realm = 'plain') {
    if (!ok('tower', cx - 3, cz - 3, cx + 3, cz + 3) || !okTall('tower', cx - 3, cz - 3, cx + 3, cz + 3)) return; const y0 = at(cx, cz);
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let y = 0; y < 8; y++) P(cx + dx, y0 + y, cz + dz, B.OAK_LOG);
    for (const y of [2, 5]) { P(cx, y0 + y, cz - 1, B.OAK_FENCE); P(cx, y0 + y, cz + 1, B.OAK_FENCE); P(cx - 1, y0 + y, cz, B.OAK_FENCE); P(cx + 1, y0 + y, cz, B.OAK_FENCE); }
    for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) { P(cx + dx, y0 + 8, cz + dz, B.OAK_PLANKS); if (Math.max(Math.abs(dx), Math.abs(dz)) === 2) P(cx + dx, y0 + 9, cz + dz, B.OAK_FENCE); }
    for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { P(cx + dx, y0 + 10, cz + dz, B.OAK_FENCE); P(cx + dx, y0 + 11, cz + dz, B.OAK_FENCE); }
    for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) P(cx + dx, y0 + 12, cz + dz, B.SPRUCE_SLAB);
    P(cx, y0 + 13, cz, B.OAK_FENCE); P(cx, y0 + 14, cz, BANNER[realm] ?? B.WHITE_BANNER);
    note('tower', cx - 2, cz - 2, cx + 2, cz + 2, 15);
  }
  /** A corral: a fence round a w x d yard with one gap, hay inside. */
  function corral(x, z, w, d) {
    if (!ok('corral', x, z, x + w - 1, z + d - 1, 0)) return;
    for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { const edge = i === 0 || j === 0 || i === w - 1 || j === d - 1; if (edge && !(j === d - 1 && Math.abs(i - (w >> 1)) < 1)) P(x + i, at(x, z), z + j, B.OAK_FENCE); else if (!edge && R(x + i, z + j, 92) < .08) P(x + i, at(x, z), z + j, B.HAY_BLOCK); }
    note('corral', x, z, x + w - 1, z + d - 1, 2);
  }
  /** A well: a ring of cobblestone, two posts, a slab roof. */
  function well(cx, cz) {
    if (!ok('well', cx - 1, cz - 1, cx + 1, cz + 1, 0)) return; const y0 = at(cx, cz);
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { if (dx === 0 && dz === 0) { SURF(cx, cz, B.WATER); continue; } P(cx + dx, y0, cz + dz, R(cx + dx, cz + dz, 93) < .3 ? B.MOSSY_COBBLESTONE : B.COBBLESTONE); }
    for (const dz of [-1, 1]) for (let y = 1; y <= 3; y++) P(cx, y0 + y, cz + dz, B.OAK_FENCE);
    for (let dz = -1; dz <= 1; dz++) P(cx, y0 + 4, cz + dz, B.OAK_SLAB);
    note('well', cx - 1, cz - 1, cx + 1, cz + 1, 5);
  }
  function flagpole(x, z, realm) { if (!ok('pole', x, z, x, z, 1) || !okTall('pole', x, z, x, z)) return; for (let y = 0; y < 6; y++) P(x, at(x, z) + y, z, B.OAK_FENCE); P(x, at(x, z) + 6, z, BANNER[realm] ?? B.WHITE_BANNER); note('pole', x, z, x, z, 7); }
  /** A low stone wall with stakes: a pocket's furniture. */
  function lowWall(x, z, axis = 'x', len = 5) {
    const w = axis === 'x' ? len : 2, d = axis === 'x' ? 2 : len; if (!ok('wall', x, z, x + w - 1, z + d - 1, 0)) return;
    for (let i = 0; i < len; i++) { const X = axis === 'x' ? x + i : x, Z = axis === 'x' ? z : z + i; if (R(X, Z, 96) < .85) { P(X, at(X, Z), Z, R(X, Z, 97) < .4 ? B.MOSSY_COBBLESTONE_WALL : B.COBBLESTONE_WALL); if (R(X, Z, 98) < .3) P(X, at(X, Z) + 1, Z, B.COBBLESTONE_WALL); } }
    for (const i of [0, len >> 1, len - 1]) { const X = axis === 'x' ? x + i : x + 1, Z = axis === 'x' ? z + 1 : z + i; P(X, at(X, Z), Z, B.OAK_FENCE); P(X, at(X, Z) + 1, Z, B.OAK_FENCE); }
    note('wall', x, z, x + w - 1, z + d - 1, 2);
  }
  const wheat = (x0, z0, x1, z1) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { SURF(x, z, B.DIRT); up(x, z, 0, B.WHEAT_STAGE_7 ?? B.WHEAT); } note('wheat', x0, z0, x1, z1, 1); };
  const grove = (x, z, n, r, pine = .4) => { for (let i = 0; i < n; i++) { const tx = Math.round(x + (R(x, z, i) - .5) * 2 * r), tz = Math.round(z + (R(x, z, i + 50) - .5) * 2 * r); if (!IN(tx, tz) || gh(tx, tz) < 0 || !ok('tree', tx - 2, tz - 2, tx + 2, tz + 2, 0) || !okTall('tree', tx - 2, tz - 2, tx + 2, tz + 2)) continue;
      const south = tz > 40;   // the sun stands low in the south (19 degrees): a south tree throws a shadow three times its height north over the field, so the south has only low trees
      if (!south && R(tx, tz, 60) < pine) tree(tx, tz, at(tx, tz), { log: B.SPRUCE_LOG, leaves: B.SPRUCE_LEAVES, h: 7 + Math.floor(R(tx, tz, 61) * 4), r: 2 }); else tree(tx, tz, at(tx, tz), { log: R(tx, tz, 62) < .5 ? B.OAK_LOG : B.BIRCH_LOG, leaves: R(tx, tz, 62) < .5 ? B.OAK_LEAVES : B.BIRCH_LEAVES, h: south ? 3 : 4 + Math.floor(R(tx, tz, 63) * 3), r: south ? 1 : 2 }); note('tree', tx - 2, tz - 2, tx + 2, tz + 2, 11); } };

  // ======================================================================== THE LAND: terraces, the rim, re-textured risers
  /** Terraces on the slope: the land stepped by two blocks where no figure goes, each step's face of logs and stone, the tread of grass. */
  function terraces(z0, z1) {
    for (let z = z0; z <= z1; z++) for (let x = -84; x <= -73; x++) {
      if (blocked(x, z) || blocked(x, z + 1) || blocked(x, z - 1) || blocked(x + 1, z) || blocked(x - 1, z) || blocked(x + 2, z)) continue;
      const h = base(x, z), hd = Math.min(10, Math.round(h / 2) * 2), ty = G0 - 1 + hd;
      for (let y = Math.min(G0 - 1 + h, ty) + 1; y <= Math.max(G0 - 1 + h, ty); y++) put(x, y, z, h > hd ? B.AIR : B.DIRT);
      put(x, ty, z, B.GRASS); ov.set(x + ',' + z, hd);
    }
    note("terrace", -84, z0, -73, z1, 2);
  }
  /** The rim: north and south the ground rises into wooded banks so no lens sees the box's edge; where a host runs off the field the rim leaves a gap. */
  function rim() {
    for (let x = -95; x <= 62; x++) for (const sgn of [-1, 1]) for (let a = 88; a <= 95; a++) {
      const z = sgn * a; if (near(x, z, 2)) continue;
      const h = Math.min(9, Math.round((a - 87) * 1.1 + 2.2 * vn(x / 8, z / 8, 350) + (x <= -85 ? 0 : 0))); const g = base(x, z); if (h <= g) continue;
      for (let y = G0 + g; y <= G0 - 2 + h; y++) put(x, y, z, B.DIRT); put(x, G0 - 1 + h, z, B.GRASS); ov.set(x + ',' + z, h);
    }
    // the river's two ends close in sandbars and reed islets (water x 64..109; the fleet and the landing are within z -56..46)
    for (let x = 64; x <= 109; x++) for (const sgn of [-1, 1]) for (let a = 90; a <= 95; a++) { const z = sgn * a, base = x <= 69 ? -1 : -3, h = Math.min(4, Math.round((a - 89) * .8 + 1.2 * vn(x / 6, z / 6, 351))); if (h < 1 || blocked(x, z)) continue;
      for (let y = G0 + base - 1; y <= G0 - 2 + h; y++) put(x, y, z, y < G0 - 1 ? B.MUD ?? B.DIRT : B.DIRT); put(x, G0 - 1 + h, z, B.GRASS); }
    for (let x = 64; x <= 109; x += 3) for (const sgn of [-1]) { const z = sgn * (93 + Math.round(R(x, sgn, 352) * 2)); if (R(x, z, 353) < .5 && !blocked(x, z)) { const h = Math.min(4, Math.round((Math.abs(z) - 89) * .8)); tree(x, z, G0 + h, { log: B.OAK_LOG, leaves: B.OAK_LEAVES, h: 4 + Math.floor(R(x, z, 354) * 3), r: 2 }); } }
    note('terrace', -95, 88, 62, 95, 8); note('terrace', -95, -95, 62, -88, 8);
  }
  /** Re-texture the risers in place: every ground block whose side shows (a lower neighbour) gets logs, mossy stone, cobble, grass-topped earth or a rock set in, in long irregular runs.
   *  Heights are not changed: a walked tread keeps its height. Slope, levee (both faces, E's zone included), rim. */
  // stone is gathered in outcrops: 7 on the slope (5-10 wide, 3-5 terraces high), 6 along the levee; everything else is earth and long level runs of logs
  const OUT = [];
  for (let k = 0; k < 7; k++) OUT.push({ slope: true, x: -80 + R(k, 1, 361) * 8, z: -84 + k * 28 + (R(k, 0, 360) - .5) * 10, w: 5 + R(k, 2, 362) * 5, L: 3 + R(k, 3, 363) * 4, hl: 1.5 + R(k, 4, 364) });
  for (let k = 0; k < 6; k++) OUT.push({ slope: false, x: 54, z: -80 + k * 32 + (R(k, 5, 365) - .5) * 12, w: 5 + R(k, 6, 366) * 5 });
  const inOutcrop = (x, y, z) => { const L = y - (G0 - 1); for (const o of OUT) { const e = (vn(x / 2.5, z / 2.5, 367) - .5) * 1.6; if (Math.abs(z - o.z) > o.w / 2 + e) continue; if (o.slope) { if (x > -72 || Math.abs(x - o.x) > 6 + e || Math.abs(L - o.L) > o.hl + e * .5) continue; } else if (x < 47 || x > 62) continue; return true; } return false; };
  function risers() {
    const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let x = -95; x <= 63; x++) for (let z = -95; z <= 95; z++) {
      if (FOOT(x)) continue; const h = gh(x, z); if (h < 0 && x <= 62) continue;
      for (const [dx, dz] of N4) { const nx = x + dx, nz = z + dz; const hn = (nx > 63 || nz < -95 || nz > 95 || nx < -95) ? h : (nx === 64 ? -1 : gh(nx, nz)); if (hn >= h) continue;
        const t = dx ? z : x, ox = (dx ? x : z) * .45 + (dx > 0 || dz > 0 ? 0 : 11);
        for (let y = G0 + hn; y <= G0 - 2 + h; y++) {                                  // the tread (the top block) stays as it is
          if (y < G0 - 1) continue;                                                    // under the water line nobody sees it
          let id; const q = R(x * 3 + dx, y * 5 + z, 341), u = vn(t / 10 + (dx ? 3.1 : 7.7) + (dx ? x : z) * .35, ox + y * 1.9, 340);   // runs along the face: about 10 long, 1 high
          if (inOutcrop(x, y, z)) id = q < .45 ? B.MOSSY_COBBLESTONE : q < .8 ? B.COBBLESTONE : q < .92 ? B.STONE : (B.ANDESITE ?? B.STONE);
          else if (q < .02) id = B.STONE;
          else if (u < .30) id = R(t >> 2, y, 342) < .88 ? B.OAK_LOG : B.SPRUCE_LOG; else if (u < .50) id = B.DIRT; else if (u < .68) id = B.GRASS; else if (u < .82) id = B.COARSE_DIRT; else id = B.DIRT;
          put(x, y, z, id); }
      }
    }
  }
  /** Flush ground: patches of coarse dirt, rooted dirt, path and moss (the brightness of the grass), their edges broken by scatter; nothing stands above the ground. */
  const bare = new Set();                                                        // cells of bare earth: no plant grows there
  const dirt = (x, z) => { if (!IN(x, z) || occ.has(x + ',' + z)) return; put(x, top(x, z), z, B.DIRT); bare.add(x + ',' + z); };   // full-height earth only: nothing changes height under a foot
  /** A few compact blobs of bare earth (8 blocks or more each, one colour). */
  function patches(x0, z0, x1, z1) {
    const S = 14;
    for (let gx = Math.floor(x0 / S); gx <= Math.floor(x1 / S); gx++) for (let gz = Math.floor(z0 / S); gz <= Math.floor(z1 / S); gz++) {
      if (R(gx, gz, 300) > .10) continue; const px = gx * S + 3 + R(gx, gz, 301) * (S - 6), pz = gz * S + 3 + R(gx, gz, 302) * (S - 6), rad = 2.9 + R(gx, gz, 303) * 2;
      for (let X = Math.floor(px - rad * 1.4); X <= Math.ceil(px + rad * 1.4); X++) for (let Z = Math.floor(pz - rad * 1.4); Z <= Math.ceil(pz + rad * 1.4); Z++) {
        if (X < x0 || X > x1 || Z < z0 || Z > z1 || !IN(X, Z) || gh(X, Z) !== 0) continue;
        if (Math.hypot(X - px, Z - pz) <= rad * (1 + .3 * (vn(X / 2.2, Z / 2.2, 304) - .5) * 2)) dirt(X, Z); }
    }
  }
  /** A track: two ruts, each one block wide, 1-2 grass blocks between, from end to end without a break, bending gently (full-height earth, one colour). */
  function track(pts, gap = 1.5, seed = 0, ext = 0) {
    const line = [], seg = [];
    for (let s = 0; s < pts.length - 1; s++) { const [ax, az] = pts[s], [bx, bz] = pts[s + 1], len = Math.hypot(bx - ax, bz - az); seg.push(len); for (let i = 0; i < len * 4; i++) line.push([ax + (bx - ax) * i / (len * 4), az + (bz - az) * i / (len * 4)]); }
    line.push(pts[pts.length - 1]);
    const bent = line.map(([x, z], i) => { const j = Math.min(line.length - 1, i + 1), k = Math.max(0, i - 1), tx = line[j][0] - line[k][0], tz = line[j][1] - line[k][1], tl = Math.hypot(tx, tz) || 1, nx = -tz / tl, nz = tx / tl, off = (vn(i / 160 + seed, seed * 3.7 + .5, 370) - .5) * 2 * 1.6; return [x + nx * off, z + nz * off, nx, nz]; });
    for (const sg of [-1, 1]) { let pX = null, pZ = null;
      for (const [x, z, nx, nz] of bent) { const X = Math.round(x + nx * gap * sg), Z = Math.round(z + nz * gap * sg); if (X === pX && Z === pZ) continue;
        if (pX !== null && X !== pX && Z !== pZ) { if (gh(pX, Z) <= 2 && gh(pX, Z) >= 0) dirt(pX, Z); }   // two blocks that meet only at a corner are joined
        if (gh(X, Z) >= 0 && gh(X, Z) <= 2) dirt(X, Z); pX = X; pZ = Z; } }
  }
  /** The levee's top (the spit is textured by `spitTopBlock`, because field.js lays its mud after the dress): grass with a worn earth track about 3 wide along the middle, its edges broken; texture only, no block changes height. */
  function leveeTop() {
    const track3 = (z, cx) => cx - 1.5 + (vn(z / 16, 3.3, 380) - .5) * 3;
    for (let z = -95; z <= 95; z++) {
      const c = 54 + (vn(z / 14, 1.7, 381) - .5) * 3;
      for (let x = 48; x <= 61; x++) { if (!(base(x, z) === (x === 61 ? 1 : 2)) || gh(x, z) !== base(x, z)) continue;
        const tr = Math.abs(x - c) <= 1.5 + (R(x, z, 382) - .5) * .9;
        put(x, top(x, z), z, tr && x <= 60 ? B.DIRT : B.GRASS); if (tr && x <= 60) bare.add(x + ',' + z); }
    }
  }
  /** Plants over the whole ground: short grass in drifts of varied density, flowers in clusters of one colour, dry brown patches. Short grass and flowers grow on the used cells too (men wade through
   *  them), thinner; ferns, tall grass and dead bushes only on free ground; nothing within 5 m of a lens. */
  function meadow(x0, z0, x1, z1, scale = 1) {
    const FL = [B.POPPY, B.DANDELION, B.CORNFLOWER, B.OXEYE_DAISY ?? B.DANDELION, B.WHITE_TULIP, B.PINK_TULIP, B.ORANGE_TULIP];
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { if (!IN(x, z) || gh(x, z) < 0 || gh(x, z) > 12 || lensNear(x, z) || occ.has(x + ',' + z) || bare.has(x + ',' + z) || (x >= 48 && z >= -56 && z <= 46)) continue;   // clip 20's keep-clear (the levee top, the shelf): E's sampler counts a plant as a block
      const used = blocked(x, z), free = !near(x, z, 2), safe = id => (used && (id === B.ORANGE_TULIP || id === B.PINK_TULIP || id === B.WHITE_TULIP) ? B.OXEYE_DAISY ?? B.DANDELION : id),   // a tulip's block counts as a solid for the occupancy sweep: none where a body, mount or dragon comes
         r = R(x, z, 30), gd = (.1 + .5 * vn(x / 9, z / 9, 320) * (.4 + vn(x / 27, z / 27, 321))) * scale * (used ? .55 : 1);
      const fc = vn(x / 5.5, z / 5.5, 330), cl = fc > .72, dry = vn(x / 12, z / 12, 335) > .7;
      if (cl && r < .5) { up(x, z, 0, safe(FL[Math.floor(vn(Math.floor(x / 6) + .5, Math.floor(z / 6) + .5, 331) * FL.length) % FL.length])); continue; }
      if (dry && free) { if (r < .4) up(x, z, 0, B.WHEAT_STAGE_7); else if (r < .45) up(x, z, 0, B.DEAD_BUSH); else if (r < .58) up(x, z, 0, B.SHORT_GRASS); continue; }
      if (r < gd) up(x, z, 0, free && R(x, z, 32) < .16 ? B.TALL_GRASS : free && R(x, z, 36) < .05 ? B.FERN : B.SHORT_GRASS);
      else if (r < gd + .018) up(x, z, 0, safe(pick(x, z, 33, [B.POPPY, B.DANDELION, B.CORNFLOWER, B.PINK_TULIP, B.ORANGE_TULIP]))); }
  }

  // ---- the placer: a piece stands only where its footprint and a margin are free of the clearances, on flat ground, clear of what is already placed
  const taken = new Set();
  const room = (x0, z0, x1, z1, m = 2) => { const f = gh(x0, z0); if (gh(x1, z0) !== f || gh(x0, z1) !== f || gh(x1, z1) !== f || gh(x0 + ((x1 - x0) >> 1), z0 + ((z1 - z0) >> 1)) !== f) return false; for (let x = x0 - m; x <= x1 + m; x++) for (let z = z0 - m; z <= z1 + m; z++) if (!IN(x, z) || blocked(x, z) || taken.has(x + ',' + z)) return false; return true; };
  const claim = (x0, z0, x1, z1) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) taken.add(x + ',' + z); };
  const IT = {
    pav: (r, realm, door) => ({ w: 2 * r + 3, d: 2 * r + 3, fn: (cx, cz) => pavilion(cx, cz, r, realm, door) }),
    tentX: (len, realm, flip = 1, wide = true) => ({ w: len + 2, d: wide ? 7 : 5, fn: (cx, cz, x, z) => tent(x, z + (wide ? 3 : 2), len, 'x', realm, flip, wide) }),
    tentZ: (len, realm, flip = 1, wide = true) => ({ w: wide ? 7 : 5, d: len + 2, fn: (cx, cz, x, z) => tent(x + (wide ? 3 : 2), z + 1, len, 'z', realm, flip, wide) }),
    stall: realm => ({ w: 6, d: 5, fn: (cx, cz, x, z) => stall(x + 1, z + 1, realm) }),
    fire: () => ({ w: 3, d: 3, fn: (cx, cz) => fire(cx, cz) }),
    hay: (w, d, h) => ({ w, d, fn: (cx, cz, x, z) => hay(x, z, w, d, h) }),
    stack: (w, d) => ({ w, d, fn: (cx, cz, x, z) => stack(x, z, w, d) }),
    crates: n => ({ w: 3, d: 3, fn: (cx, cz, x, z) => crates(x, z, n) }),
    cart: (axis, broken = false) => ({ w: axis === 'x' ? 7 : 4, d: axis === 'x' ? 4 : 7, fn: (cx, cz, x, z) => cart(x, z, axis, broken) }),
    tower: realm => ({ w: 7, d: 7, fn: (cx, cz) => tower(cx, cz, realm) }),
    corral: (w, d) => ({ w, d, fn: (cx, cz, x, z) => corral(x, z, w, d) }),
    well: () => ({ w: 3, d: 3, fn: (cx, cz) => well(cx, cz) }),
    pole: realm => ({ w: 1, d: 1, fn: (cx, cz) => flagpole(cx, cz, realm) }),
    boulder: (s, ferns) => ({ w: s + 3, d: s + 3, fn: (cx, cz, x, z) => boulder(x + 1, z + 1, s, ferns) }),
    wall: (axis, len) => ({ w: axis === 'x' ? len : 2, d: axis === 'x' ? 2 : len, fn: (cx, cz, x, z) => lowWall(x, z, axis, len) }),
    bush: () => ({ w: 2, d: 2, fn: (cx, cz, x, z) => bush(x, z) }),
  };
  function scatter(region, items, seed, m = 2) {
    const [rx0, rz0, rx1, rz1] = region; let n = 0;
    for (const it of items) { n++;
      for (let t = 0; t < 140; t++) {
        const x = rx0 + Math.floor(R(n, t, seed + 400) * (rx1 - rx0 - it.w + 2)), z = rz0 + Math.floor(R(t, n, seed + 401) * (rz1 - rz0 - it.d + 2)), x1 = x + it.w - 1, z1 = z + it.d - 1;
        if (x1 > rx1 || z1 > rz1 || !room(x, z, x1, z1, m)) continue;
        it.fn(x + ((it.w - 1) >> 1), z + ((it.d - 1) >> 1), x, z); claim(x, z, x1, z1); break;
      } }
  }
  const COAL = ['qi', 'jin', 'luvale', 'west', 'sorrel', 'plain'], CHU = ['chu', 'chuB', 'chuC', 'tan'];
  /** One camp in a region: a type chosen by the region's own random number, its realms from the host that lives there. */
  function camp(region, side, seed, m = 1) {
    const realms = side === 'coal' ? COAL : CHU, rl = i => realms[Math.floor(R(seed, i, 500) * realms.length)], type = Math.floor(R(seed, 0, 501) * 6);
    const tentMix = (n, i0) => Array.from({ length: n }, (_, i) => R(seed, i + i0, 502) < .5 ? IT.tentX(4 + Math.floor(R(seed, i + i0, 503) * 3), rl(i + i0), R(seed, i, 504) < .5 ? 1 : -1, R(seed, i, 507) < .7) : IT.tentZ(4 + Math.floor(R(seed, i + i0, 505) * 3), rl(i + i0), R(seed, i, 506) < .5 ? 1 : -1, R(seed, i, 508) < .7));
    const list = type === 0 ? [IT.pav(3, rl(1), 1), IT.pav(2, rl(2), 3), IT.fire(), IT.pole(rl(3)), ...tentMix(2, 10), IT.crates(3)]
      : type === 1 ? [IT.fire(), ...tentMix(4, 20), IT.well(), IT.crates(3), IT.stack(3, 3)]
      : type === 2 ? [IT.cart('x'), IT.cart('z', true), IT.stall(rl(4)), IT.stall(rl(5)), IT.crates(4), IT.crates(3), IT.stack(4, 3), IT.stack(3, 3), IT.fire(), ...tentMix(1, 30)]
      : type === 3 ? [IT.corral(9, 7), IT.corral(7, 6), IT.stack(3, 3), IT.tentX(5, rl(6)), IT.fire(), IT.cart('x'), IT.crates(3)]
      : type === 4 ? [IT.tower(rl(7)), IT.fire(), IT.pav(2, rl(8), 0), IT.tentZ(5, rl(9)), IT.stall(rl(10)), IT.crates(3), IT.boulder(1, true)]
      : [IT.pav(4, rl(11), 2), IT.pav(2, rl(12), 0), IT.pav(2, rl(13), 1), IT.fire(), IT.pole(rl(14)), IT.pole(rl(15)), IT.tentX(5, rl(16), -1), IT.wall('x', 6)];
    scatter(region, list, seed, m);
  }
  /** Islands: free pockets of 4 x 4 or more anywhere on the field and its rim get a low wall with stakes, a broken cart, a boulder with ferns, a hay stack, a bush. */
  function islands() {
    const kinds = [IT.wall('x', 6), IT.wall('z', 5), IT.cart('x', true), IT.cart('z', true), IT.boulder(1, true), IT.boulder(2, true), IT.stack(3, 3), IT.stack(4, 3), IT.bush(), IT.crates(3), IT.fire()];
    let n = 0;
    for (let gx = -92; gx <= 56; gx += 5) for (let gz = -92; gz <= 92; gz += 5) { const x = gx + Math.floor(R(gx, gz, 600) * 4), z = gz + Math.floor(R(gz, gx, 601) * 4); if (R(gx, gz, 602) > .55) continue; const it = kinds[Math.floor(R(gx, gz, 603) * kinds.length) % kinds.length];
      const x1 = x + it.w - 1, z1 = z + it.d - 1; if (!room(x, z, x1, z1, 1)) continue; it.fn(x + ((it.w - 1) >> 1), z + ((it.d - 1) >> 1), x, z); claim(x, z, x1, z1); n++; }
    return n;
  }

  // ======================================================================== LAYOUT
  terraces(34, 92); terraces(-92, -34); terraces(-33, 33);                   // only where no clip puts a body, a lens or a sight line (the columns near one stay as they were)
  rim();
  // the crown (the ridge top x -95..-87), the slope's foot and its treads: camps, palisades, walls, stakes
  for (const [z0, z1, s] of [[36, 52, 1], [53, 69, 2], [70, 87, 3], [-52, -37, 4], [-70, -53, 5], [-87, -71, 6], [-36, -14, 7], [14, 36, 8]]) camp([-95, z0, -88, z1], 'coal', 10 + s, 1);
  for (const [z0, z1, s] of [[-87, -70, 1], [-69, -52, 2], [-51, -34, 3], [-33, -16, 4], [16, 33, 5], [34, 51, 6], [52, 69, 7], [70, 87, 8]]) camp([-84, z0, -62, z1], 'coal', 40 + s, 0);
  palisade(-86, 36, -86, 87, [[8, 10], [27, 30]]); stakes(-85, 38, -85, 86, [[0, 5], [7, 12], [26, 31]]);
  palisade(-86, -87, -86, -36, [[10, 12], [31, 34]]); stoneWall(-85, -87, -85, -38, [[4, 9], [30, 36]]);
  grove(-92, -90, 6, 3, .7); grove(-93, 90, 6, 3, .7); grove(-90, 36, 3, 2, .5); grove(-91, -34, 3, 2, .5);
  // the meadow's fringes and the levee's flanks: camp after camp (the coalition west of x -8, Chu east of it)
  const cols = [[-61, -41], [-40, -20], [-19, 1], [2, 22], [23, 45]];
  cols.forEach(([x0, x1], i) => { const side = x1 < -8 ? 'coal' : 'chu'; camp([x0, -87, x1, -69], side, 100 + i); camp([x0, -68, x1, -48], side, 120 + i); camp([x0, -47, x1, -26], side, 160 + i); camp([x0, 26, x1, 47], side, 170 + i); camp([x0, 48, x1, 67], side, 180 + i); camp([x0, 68, x1, 87], side, 140 + i); });
  for (const [z0, z1, s] of [[-87, -72, 1], [-71, -56, 2], [-55, -53, 3], [47, 62, 4], [63, 78, 5], [79, 87, 6]]) camp([49, z0, 59, z1], 'chu', 200 + s);
  stakes(-62, -86, 44, -86, [[10, 24], [44, 58], [80, 93]]); palisade(-62, 87, 44, 87, [[12, 18], [50, 56], [86, 92]]);
  bank(52, 94, [58, 74, 90]); bank(-94, -54, [-58, -74, -90]);
  jetty(90, 6);
  const nIsl = islands();
  // ======================================================================== THE GROUND: tracks with two ruts, patches, plants, the re-textured risers
  track([[-64, -6], [-48, 2], [-30, 16], [-12, 30], [6, 46], [26, 62], [46, 78], [59, 87]], 1.5, 1);      // the main track: the slope's foot to the jetty
  track([[-30, 16], [-14, 2], [6, -4], [28, 0], [45, 0]], 1.5, 2); track([[-48, 2], [-52, -24], [-56, -50], [-58, -70]], 1.5, 3);   // a branch to the levee, one to the north camps
  leveeTop(); patches(-64, -95, 47, 95);
  meadow(-64, -95, 47, 95); meadow(-95, -95, -65, 95, .8); meadow(48, -95, 62, 95, .6);
  grove(-40, 84, 5, 8, .6); grove(10, 84, 4, 9, .5); grove(-22, -84, 5, 9, .5); grove(30, -85, 4, 8, .6); grove(-60, 84, 3, 5, .4);
  risers();
  // trees on the rim
  for (let i = 0; i < 120; i++) { const x = Math.round(-93 + R(i, 1, 700) * 154), a = 89 + Math.floor(R(i, 2, 701) * 6), z = -a;   // north rim only: the sun is in the south, so its shadows fall away from the field
    if (!IN(x, z) || near(x, z, 2) || tallBlocked(x, z) || occ.has(x + ',' + z)) continue; tree(x, z, at(x, z), R(i, 4, 703) < .5 ? { log: B.SPRUCE_LOG, leaves: B.SPRUCE_LEAVES, h: 7 + Math.floor(R(i, 5, 704) * 4), r: 2 } : { log: B.OAK_LOG, leaves: B.OAK_LEAVES, h: 4 + Math.floor(R(i, 6, 705) * 3), r: 2 }); }
  return pieces.concat({ kind: 'ISLANDS', x0: 0, z0: 0, x1: 0, z1: 0, h: nIsl }).concat(skipped.map(s => ({ ...s, kind: 'SKIPPED ' + s.kind, x0: s.x, z0: s.z, x1: s.x, z1: s.z, h: 0 })));

  /** The embankment's faces: timber, stone and roots along the levee's west face and the reeds' bank beyond the routed men's leaps; stepped ways down to the shallows at `stairs` z's. */
  function bank(z0, z1, stairs = []) {
    for (let z = z0; z <= z1; z++) {
      const st = stairs.some(s => Math.abs(z - s) <= 1);
      if (R(z, 82) < .3) P(46, G0, z, B.COARSE_DIRT);
      if (!st && R(z, 83) < .4) P(61, G0 + 1, z, B.MUDDY_MANGROVE_ROOTS ?? B.MANGROVE_ROOTS ?? B.COARSE_DIRT); else if (R(z, 84) < .25) P(61, G0 + 1, z, B.COBBLESTONE);
      if (st) { P(61, G0 + 1, z, B.OAK_SLAB); P(62, G0, z, B.OAK_SLAB); P(63, G0 - 1, z, B.OAK_SLAB); }
      if (!st && R(z, 85) < .5) P(64, G0 - 2, z, B.GRAVEL); if (R(z, 86) < .2) P(65, G0 - 2, z, B.COBBLESTONE_SLAB);
      if (R(z, 87) < .35) P(62, G0, z, pick(z, 88, 89, [B.COARSE_DIRT, B.MOSSY_COBBLESTONE, B.MUD ?? B.DIRT]));
    }
  }
  /** A jetty of planks on posts out into the water from the reeds, with a rowing boat or two moored (a boat: a plank hull, a slab bench). Beyond the fleet's z, x 62..69 only. */
  function jetty(z, len = 6) {
    for (let x = 62; x < 62 + len; x++) { P(x, G0 - 0, z, B.OAK_PLANKS); P(x, G0 - 0, z + 1, B.OAK_PLANKS); if ((x - 62) % 3 === 0) { for (let y = G0 - 3; y < G0; y++) { P(x, y, z - 1, B.SPRUCE_LOG); P(x, y, z + 2, B.SPRUCE_LOG); } P(x, G0 + 1, z - 1, B.OAK_FENCE); P(x, G0 + 1, z + 2, B.OAK_FENCE); } }
    note('jetty', 62, z - 1, 61 + len, z + 2, 2);
    for (const [bx, bz] of [[64, z + 4], [64, z - 4]]) { for (let dx = 0; dx < 4; dx++) { P(bx + dx, G0 - 1, bz, B.OAK_PLANKS); if (dx === 0 || dx === 3) P(bx + dx, G0 - 1, bz + 1, B.SPRUCE_SLAB); P(bx + dx, G0 - 1, bz - 1, B.SPRUCE_SLAB); } P(bx + 2, G0, bz, B.OAK_SLAB); note('boat', bx, bz - 1, bx + 3, bz + 1, 1); }
  }
}

/** The top block of the spit (field.js SHELF x 61..79, z -11..11) at (x, z): grass in the middle, a worn earth track about 3 wide out to x 74, the mud at its rim and tip stays (null = keep the mud).
 *  Texture only: the top stays at its height. field.js calls it as it lays the shelf. */
export function spitTopBlock(B, rand) {
  const R = (a, b = 0, c = 0) => rand(a, b, c + 9100);
  const vn = (px, pz, sd) => { const ix = Math.floor(px), iz = Math.floor(pz), fx = px - ix, fz = pz - iz, sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz), a = R(ix, iz, sd), b = R(ix + 1, iz, sd), c = R(ix, iz + 1, sd), d = R(ix + 1, iz + 1, sd); return (a + (b - a) * sx) * (1 - sz) + (c + (d - c) * sx) * sz; };
  return (x, z) => {
    const e = (vn(x / 4, z / 4, 383) - .5) * 3, inner = Math.abs(z) <= 7 + e && x <= 73 + e, tr = Math.abs(z - (vn(x / 12, 5.5, 384) - .5) * 3) <= 1.5 + (R(x, z, 385) - .5) * .9 && x <= 74;
    return tr ? B.DIRT : inner ? B.GRASS : null;
  };
}
