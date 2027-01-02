// Authentic Minecraft Plains Village arena for "Steve vs Zombie Villager" (SPEAR_FIGHT opus skill test).
// Preserves the exact fighting court, weapon rack anchor, open hall footprint, ceiling height, and breakable round table
// from src/cinema/skillTests/spearFightOpusSet.js so every single camera sightline and choreographed blow stays unobstructed,
// while opening the court perimeter into a bright sunlit Minecraft Plains village with cottages, blacksmith porch,
// wheat farms, village well, hay bales, oak trees, torches, wildflowers, and cobblestone lanes.
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { rand } from '../claudeStage.js';
import { createSpear } from '../cineSpear.js';
import { TABLE } from '../skillTests/spearFightOpusMoves.js';

export const GY = 3; // top of blocks at y = 2
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

// Exact footprint matching spearFightOpusSet.js
export const COURT = { x0: -6, x1: 9, z0: -4, z1: 10 };
export const INNER = { x0: -16, x1: -7, z0: -7, z1: 10, open: -3, roof: GY + 5 };

function box(g, size, at, mat) {
  const b = new T.BoxGeometry(...size), uv = b.attributes.uv, n = b.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    const [w, h] = ax > 0.5 ? [size[2], size[1]] : ay > 0.5 ? [size[0], size[2]] : [size[0], size[1]];
    uv.setXY(i, uv.getX(i) * w + at[0], uv.getY(i) * h + at[2]);
  }
  b.translate(...at);
  const list = (g.userData.boxes ??= new Map());
  if (!list.has(mat)) list.set(mat, []);
  list.get(mat).push(b);
}
function seal(g) {
  for (const [mat, list] of g.userData.boxes ?? []) {
    const pos = [], nor = [], uv = [], idx = [];
    for (const b of list) {
      const base = pos.length / 3;
      pos.push(...b.attributes.position.array);
      nor.push(...b.attributes.normal.array);
      uv.push(...b.attributes.uv.array);
      for (const i of b.index.array) idx.push(base + i);
      b.dispose();
    }
    const q = new T.BufferGeometry();
    q.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    q.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    q.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    q.setIndex(idx);
    const m = new T.Mesh(q, mat);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }
  delete g.userData.boxes;
  return g;
}
function merged(list, material) {
  const pos = [], nor = [], col = [], idx = [], v = V(), n = new T.Matrix3();
  for (const { geometry: g, matrix } of list) {
    const base = pos.length / 3, P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color;
    n.getNormalMatrix(matrix);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(matrix); pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(n).normalize(); nor.push(v.x, v.y, v.z);
      col.push(C.getX(i), C.getY(i), C.getZ(i));
    }
    for (const i of g.index.array) idx.push(base + i);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  const m = new T.Mesh(g, material);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** Build an authentic Minecraft Plains village surrounding the open cobblestone plaza & blacksmith tavern hall. */
export function buildVillageBlocks(stage) {
  const { put, fill } = stage;
  const get = (x, y, z) => stage.world.getVoxel(x, y, z);

  // Rolling green plains terrain across [-48..47]
  for (let x = -48; x < 48; x++) {
    for (let z = -48; z < 48; z++) {
      put(x, 0, z, B.COBBLESTONE);
      put(x, 1, z, B.DIRT);
      let top = 2;
      if (Math.abs(x) > 25 || Math.abs(z) > 25) {
        const edge = Math.max(Math.abs(x) - 25, Math.abs(z) - 25);
        const hill = Math.sin(x * 0.11) * Math.cos(z * 0.10) * 2.1 + Math.sin(x * 0.05 + z * 0.06) * 1.4;
        top = Math.min(10, 2 + Math.floor(Math.max(0, edge * 0.22 + hill)));
      }
      for (let y = 2; y < top; y++) put(x, y, z, B.DIRT);
      put(x, top, z, B.GRASS_BLOCK);
      fill(x, top + 1, z, x, 20, z, B.AIR);
    }
  }

  // Central village cobblestone square (exact COURT bounds so Shot 4 overhead & all fighting shots look grounded)
  for (let x = COURT.x0; x <= COURT.x1; x++) {
    for (let z = COURT.z0; z <= COURT.z1; z++) {
      const edge = x === COURT.x0 || x === COURT.x1 || z === COURT.z0 || z === COURT.z1;
      const r = rand(x, z, 11);
      put(x, 2, z, edge ? (r < 0.35 ? B.MOSSY_COBBLESTONE : B.COBBLESTONE) : r < 0.16 ? B.MOSSY_COBBLESTONE : r < 0.58 ? B.COBBLESTONE : B.GRAVEL);
    }
  }
  // Gravel/cobblestone village roads branching out North, East, South
  for (let x = 1; x <= 4; x++) {
    for (let z = -22; z <= -5; z++) put(x, 2, z, rand(x, z, 3) < 0.25 ? B.MOSSY_COBBLESTONE : rand(x, z, 5) < 0.45 ? B.GRAVEL : B.COBBLESTONE);
    for (let z = 11; z <= 26; z++) put(x, 2, z, rand(x, z, 7) < 0.25 ? B.MOSSY_COBBLESTONE : rand(x, z, 9) < 0.45 ? B.GRAVEL : B.COBBLESTONE);
  }
  for (let z = -1; z <= 2; z++) {
    for (let x = 10; x <= 26; x++) put(x, 2, z, rand(x, z, 13) < 0.22 ? B.MOSSY_COBBLESTONE : rand(x, z, 17) < 0.45 ? B.GRAVEL : B.COBBLESTONE);
  }

  // Low cobblestone & oak-log plaza curb (1 block high + oak posts at corners, leaving the village wide open behind!)
  const lowCurb = (x, z, isPost) => {
    put(x, GY, z, isPost ? B.OAK_LOG : B.COBBLESTONE);
    if (isPost) { put(x, GY + 1, z, B.OAK_LOG); put(x, GY + 2, z, B.TORCH); }
  };
  for (let x = COURT.x0 + 1; x <= COURT.x1; x++) {
    if (x >= 1 && x <= 4) continue; // road opening north & south
    lowCurb(x, COURT.z0 - 1, (x - COURT.x0) % 5 === 0);
    lowCurb(x, COURT.z1 + 1, (x - COURT.x0) % 5 === 0);
  }
  for (let z = COURT.z0; z <= COURT.z1; z++) {
    if (z >= -1 && z <= 2) continue; // road opening east
    lowCurb(COURT.x1 + 1, z, (z - COURT.z0) % 5 === 0);
  }
  // Low backdrop rail behind the weapon rack at z = -5 (keeps spears visually framed without hiding the village houses behind!)
  for (let x = 4; x <= 8; x++) put(x, GY, COURT.z0 - 1, B.COBBLESTONE);

  // West village Blacksmith / Tavern Porch (EXACT INNER bounds for Shots 9..17 and the breaking round table!)
  const { x0, x1, z0, z1, open, roof } = INNER;
  const wallPost = (x, z, along, h) => {
    for (let y = GY; y < GY + h; y++) {
      if (along % 4 === 0) put(x, y, z, B.OAK_LOG);
      else if (y === GY) put(x, y, z, B.COBBLESTONE);
      else if (y === GY + h - 1) put(x, y, z, B.OAK_LOG);
      else put(x, y, z, B.OAK_PLANKS);
    }
  };
  for (let x = x0; x <= x1; x++) {
    for (let z = z0; z <= z1; z++) {
      put(x, 2, z, x === x1 ? B.COBBLESTONE : rand(x, z, 21) < 0.25 ? B.MOSSY_COBBLESTONE : B.COBBLESTONE);
      put(x, roof, z, (z + 7) % 4 === 0 ? B.OAK_LOG : B.OAK_PLANKS);
      put(x, roof + 1, z, B.SPRUCE_PLANKS);
    }
  }
  for (let z = z0 - 1; z <= z1 + 1; z++) wallPost(x0 - 1, z, z + 8, roof - GY + 1);
  for (let x = x0; x <= x1; x++) { wallPost(x, z0 - 1, x + 16, roof - GY + 1); wallPost(x, z1 + 1, x + 16, roof - GY + 1); }
  for (let z = z0 - 1; z < open; z++) wallPost(x1, z, z + 8, roof - GY + 1);
  // Open porch columns (same positions as original: open-1, 6, z1)
  for (const z of [open - 1, 6, z1]) {
    for (let y = GY; y < roof; y++) put(x1, y, z, B.OAK_LOG);
  }
  for (let z = open; z <= z1; z++) put(x1, roof - 1, z, B.OAK_LOG);
  // Windows on the blacksmith/tavern walls
  for (const wz of [-1, 3, 7]) { put(x0 - 1, GY + 2, wz, B.GLASS); put(x0 - 1, GY + 3, wz, B.GLASS); }
  put(-12, GY + 2, z0 - 1, B.GLASS); put(-11, GY + 2, z0 - 1, B.GLASS);
  put(-12, GY + 2, z1 + 1, B.GLASS); put(-11, GY + 2, z1 + 1, B.GLASS);
  // Pitched spruce roof ridge on top of the hall (pure Minecraft village look!)
  for (let step = 1; step <= 4; step++) {
    for (let z = z0 - 1; z <= z1 + 1; z++) {
      for (let x = x0 - 1 + step; x <= x1 - step; x++) {
        put(x, roof + 1 + step, z, step === 4 ? B.SPRUCE_LOG : B.SPRUCE_PLANKS);
      }
    }
  }
  // Authentic blacksmith props tucked tight against the far west wall x = -16 (zero interference with fights!)
  put(-16, GY, 8, B.FURNACE);
  put(-16, GY, 7, B.BLAST_FURNACE);
  put(-16, GY, 6, B.ANVIL);
  put(-16, GY, 5, B.CAULDRON);
  put(-16, GY, -5, B.CRAFTING_TABLE);
  put(-16, GY, -6, B.BARREL);
  put(-15, GY, -6, B.BARREL);
  put(-16, GY + 1, -6, B.TORCH);
  put(-7, GY + 2, 7, B.TORCH);
  put(-7, GY + 2, -3, B.TORCH);

  // Helper: authentic Minecraft Plains village cottage with cobblestone base, oak-log corners, planks, glass, door, pitched spruce roof
  const cottage = (cx0, cz0, cx1, cz1, { doorSide = 'south', doorAt = null, h = 4 } = {}) => {
    fill(cx0, GY, cz0, cx1, GY, cz1, B.COBBLESTONE);
    fill(cx0, GY + 1, cz0, cx1, GY + h - 1, cz1, B.OAK_PLANKS);
    fill(cx0 + 1, GY + 1, cz0 + 1, cx1 - 1, GY + h - 1, cz1 - 1, B.AIR);
    for (const [lx, lz] of [[cx0, cz0], [cx1, cz0], [cx0, cz1], [cx1, cz1]]) {
      fill(lx, GY, lz, lx, GY + h, lz, B.OAK_LOG);
    }
    const mx = doorAt ?? Math.floor((cx0 + cx1) / 2);
    const mz = doorAt ?? Math.floor((cz0 + cz1) / 2);
    if (doorSide === 'south') {
      put(mx, GY + 1, cz1, B.AIR); put(mx, GY + 2, cz1, B.AIR); put(mx, GY + 2, cz1 - 1, B.SPRUCE_PLANKS);
      put(mx, GY + 3, cz1 + 1, B.TORCH);
      if (mx - 2 > cx0) put(mx - 2, GY + 2, cz1, B.GLASS);
      if (mx + 2 < cx1) put(mx + 2, GY + 2, cz1, B.GLASS);
    } else if (doorSide === 'north') {
      put(mx, GY + 1, cz0, B.AIR); put(mx, GY + 2, cz0, B.AIR); put(mx, GY + 2, cz0 + 1, B.SPRUCE_PLANKS);
      put(mx, GY + 3, cz0 - 1, B.TORCH);
      if (mx - 2 > cx0) put(mx - 2, GY + 2, cz0, B.GLASS);
      if (mx + 2 < cx1) put(mx + 2, GY + 2, cz0, B.GLASS);
    } else if (doorSide === 'west') {
      put(cx0, GY + 1, mz, B.AIR); put(cx0, GY + 2, mz, B.AIR); put(cx0 + 1, GY + 2, mz, B.SPRUCE_PLANKS);
      put(cx0 - 1, GY + 3, mz, B.TORCH);
      if (mz - 2 > cz0) put(cx0, GY + 2, mz - 2, B.GLASS);
      if (mz + 2 < cz1) put(cx0, GY + 2, mz + 2, B.GLASS);
    }
    // Windows on sides
    put(cx0, GY + 2, Math.floor((cz0 + cz1) / 2), B.GLASS);
    put(cx1, GY + 2, Math.floor((cz0 + cz1) / 2), B.GLASS);
    // Pitched spruce roof running along X
    const half = Math.ceil((cz1 - cz0 + 2) / 2);
    for (let s = 0; s <= half; s++) {
      const zA = cz0 - 1 + s, zB = cz1 + 1 - s;
      if (zA > zB) break;
      for (let x = cx0 - 1; x <= cx1 + 1; x++) {
        put(x, GY + h + s, zA, B.SPRUCE_PLANKS);
        put(x, GY + h + s, zB, B.SPRUCE_PLANKS);
      }
      if (s > 0 && zA < zB) {
        for (let z = zA + 1; z < zB; z++) { put(cx0, GY + h + s, z, B.OAK_PLANKS); put(cx1, GY + h + s, z, B.OAK_PLANKS); }
      }
    }
  };

  // Surrounding Minecraft Plains village cottages visible from EVERY camera angle!
  cottage(6, -15, 13, -9, { doorSide: 'south', doorAt: 9 });    // North-East cottage (behind Shot 1 spear rack & Shot 8)
  cottage(-10, -16, -3, -10, { doorSide: 'south', doorAt: -6 }); // North-West cottage (behind Shot 8 & Shot 18)
  cottage(14, -4, 21, 3, { doorSide: 'west', doorAt: 0 });       // East cottage (behind Shot 6 & Shot 21 wide two-shot!)
  cottage(13, 6, 20, 12, { doorSide: 'west', doorAt: 9 });       // South-East cottage (right background of Shot 21!)
  cottage(-4, 15, 3, 21, { doorSide: 'north', doorAt: 0 });      // South cottage (behind Shot 18 & Shot 20 ZV close-up!)
  cottage(6, 15, 12, 21, { doorSide: 'north', doorAt: 9 });      // South-East far cottage (Shot 19/20/21 depth!)

  // Classic Minecraft Village Well (cobblestone basin, water, oak-log posts, spruce roof!)
  const well = (wx, wz) => {
    fill(wx, GY - 1, wz, wx + 3, GY, wz + 3, B.COBBLESTONE);
    fill(wx + 1, GY - 1, wz + 1, wx + 2, GY - 1, wz + 2, B.WATER);
    fill(wx + 1, GY, wz + 1, wx + 2, GY, wz + 2, B.WATER);
    for (const [px, pz] of [[wx, wz], [wx + 3, wz], [wx, wz + 3], [wx + 3, wz + 3]]) {
      fill(px, GY + 1, pz, px, GY + 2, pz, B.OAK_LOG);
    }
    fill(wx, GY + 3, wz, wx + 3, GY + 3, wz + 3, B.SPRUCE_PLANKS);
  };
  well(14, -10);

  // Authentic Minecraft Wheat Farm plots (moist farmland + water trench + golden wheat + composter!)
  const farm = (fx0, fz0, fx1, fz1) => {
    fill(fx0 - 1, GY - 1, fz0 - 1, fx1 + 1, GY - 1, fz1 + 1, B.OAK_LOG);
    fill(fx0, GY - 1, fz0, fx1, GY - 1, fz1, B.FARMLAND_MOIST);
    const mz = Math.floor((fz0 + fz1) / 2);
    for (let x = fx0; x <= fx1; x++) {
      put(x, GY - 1, mz, B.WATER);
      for (let z = fz0; z <= fz1; z++) {
        if (z === mz) continue;
        put(x, GY, z, rand(x, z, 31) < 0.72 ? B.WHEAT_STAGE_7 : B.WHEAT_STAGE_6);
      }
    }
    put(fx0 - 1, GY, mz, B.COMPOSTER);
  };
  farm(-6, -15, -1, -11);
  farm(14, -17, 20, -13);
  farm(13, 14, 19, 18);

  // Hay-bale / barrel village clusters outside cottages (clear of every camera & fighter!)
  put(12, GY, -5, B.BARREL); put(12, GY, -4, B.BARREL); put(12, GY + 1, -5, B.TORCH);
  put(11, GY, 4, B.BARREL); put(11, GY, 5, B.CRAFTING_TABLE);
  put(-2, GY, 13, B.BARREL); put(-1, GY, 13, B.COMPOSTER);
  put(5, GY, 13, B.CHEST); put(6, GY, 13, B.BARREL);

  // Wildflowers & short grass scattered naturally around the green village edges
  for (let x = -22; x <= 26; x++) {
    for (let z = -22; z <= 25; z++) {
      if (get(x, 2, z) !== B.GRASS_BLOCK || get(x, GY, z) !== B.AIR) continue;
      const r = rand(x, z, 99);
      if (r < 0.08) put(x, GY, z, B.SHORT_GRASS);
      else if (r < 0.095) put(x, GY, z, B.POPPY);
      else if (r < 0.11) put(x, GY, z, B.DANDELION);
    }
  }

  // Classic Minecraft Oak Trees framing the village skyline from every angle
  const oakTree = (tx, tz, h = 5) => {
    const gy = (() => { for (let y = 12; y >= 2; y--) if (get(tx, y, tz) === B.GRASS_BLOCK) return y + 1; return 3; })();
    for (let y = gy; y < gy + h; y++) put(tx, y, tz, B.OAK_LOG);
    for (let dy = -2; dy <= 1; dy++) {
      const r = dy <= -1 ? 2 : 1;
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r && dy >= 0 && rand(tx + dx, tz + dz, dy + 5) < 0.6) continue;
        const lx = tx + dx, ly = gy + h - 1 + dy, lz = tz + dz;
        if (!get(lx, ly, lz)) put(lx, ly, lz, B.OAK_LEAVES);
      }
    }
  };
  for (const [tx, tz, h] of [
    [-13, -12, 5], [1, -18, 6], [17, -7, 5], [24, 5, 6],
    [22, -11, 5], [-8, 15, 5], [1, 24, 6], [16, 22, 5],
    [-21, -2, 6], [-21, 9, 5], [12, 23, 5], [-14, 18, 6],
  ]) oakTree(tx, tz, h);
}

/** Wooden spear rack (identical geometry to spearFightOpusSet.js, restyled in village oak). */
async function rack(stage, { at, turn = 0, places, items, half, lean = 0 }) {
  const g = new T.Group();
  g.position.set(at[0], GY, at[1]);
  g.rotation.y = turn;
  stage.scene.add(g);
  g.name = 'weapons rack';
  const wood = stage.M.oak;
  const lo = Math.min(...places) - 0.28, hi = Math.max(...places) + 0.28;
  const x0 = half ? half[0] : lo, x1 = half ? half[1] : hi, w = x1 - x0, mid = (x0 + x1) / 2;
  box(g, [w, 0.1, 0.24], [mid, 0.05, -0.02], wood);
  box(g, [w, 0.09, 0.07], [mid, 1.32, -0.066], wood);
  box(g, [w, 0.09, 0.07], [mid, 0.62, -0.066], wood);
  for (const x of [x0, x1]) {
    box(g, [0.09, 1.52, 0.09], [x, 0.76, -0.07], wood);
    box(g, [0.1, 0.1, 0.5], [x, 0.05, 0], wood);
  }
  const parts = [];
  let material = null;
  for (const [i, item] of items.entries()) {
    if (!item) continue;
    const s = await createSpear(null, { item, length: 0 });
    material ??= s.children[0].material;
    const behind = s.userData.behind;
    const q = new T.Quaternion()
      .setFromAxisAngle(V(1, 0, 0), -lean * (1 + 0.3 * (rand(i, 3) - 0.5)))
      .multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2));
    parts.push({ geometry: s.children[0].geometry, matrix: new T.Matrix4().compose(V(places[i], 0.1 + behind, 0), q, V(1, 1, 1)) });
  }
  const m = merged(parts, material);
  m.name = 'spears in a rack';
  g.add(m);
  return seal(g);
}

/** Breakable round village tavern table (exact geometry & physics anchors from spearFightOpusSet.js). */
export function roundTable(stage) {
  const px = 1 / 16, r = TABLE.r, thick = 0.09, group = new T.Group();
  group.name = 'round table';
  stage.scene.add(group);
  const [cx, , cz] = TABLE.at, turn = 15 * Math.PI / 180, wood = stage.M.spruce, pieces = [];
  const rows = Math.round(2 * r / px), boards = 7;
  const world = (x, y, z) => V(cx + x * Math.cos(turn) + z * Math.sin(turn), y, cz - x * Math.sin(turn) + z * Math.cos(turn));
  const piece = (boxes, name) => {
    const b = new T.Box3();
    for (const [x0, x1, y0, y1, z0, z1] of boxes) { b.expandByPoint(V(x0, y0, z0)); b.expandByPoint(V(x1, y1, z1)); }
    const c = b.getCenter(V()), size = b.getSize(V()), m = new T.Group(); m.name = name;
    for (const [x0, x1, y0, y1, z0, z1] of boxes) box(m, [x1 - x0, y1 - y0, z1 - z0], [(x0 + x1) / 2 - c.x, (y0 + y1) / 2 - c.y, (z0 + z1) / 2 - c.z], wood);
    seal(m); group.add(m);
    pieces.push({ mesh: m, size: size.toArray(), home: world(c.x, GY + c.y, c.z), local: c, turn: new T.Quaternion().setFromAxisAngle(V(0, 1, 0), turn), name });
  };
  for (let b = 0; b < boards; b++) {
    const k0 = Math.round(rows * b / boards), k1 = Math.round(rows * (b + 1) / boards);
    const break_ = (rand(b, 7, 2) - 0.5) * 0.5, left = [], right = [];
    for (let k = k0; k < k1; k++) {
      const z0 = -rows / 2 * px + k * px, z = z0 + px / 2, half = Math.round(Math.sqrt(Math.max(0, r * r - z * z)) / px) * px;
      if (half < px) continue;
      const cut = Math.max(-half + px, Math.min(half - px, break_ + Math.round((rand(b, k, 5) - 0.5) * 5) * px));
      left.push([-half, cut, TABLE.top - thick, TABLE.top, z0, z0 + px]);
      right.push([cut, half, TABLE.top - thick, TABLE.top, z0, z0 + px]);
    }
    if (left.length) piece(left, 'a board of the table');
    if (right.length) piece(right, 'a board of the table');
  }
  const y1 = TABLE.top - thick, legAt = 0.46;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) piece([[sx * legAt - 0.055, sx * legAt + 0.055, 0, y1 - 0.1, sz * legAt - 0.055, sz * legAt + 0.055]], 'a leg of the table');
  piece([[-0.62, 0.62, y1 - 0.1, y1, -legAt - 0.05, -legAt + 0.05]], 'a beam of the table');
  piece([[-0.62, 0.62, y1 - 0.1, y1, legAt - 0.05, legAt + 0.05]], 'a beam of the table');
  for (const p of pieces) { p.mesh.position.copy(p.home); p.mesh.quaternion.copy(p.turn); }
  return { group, pieces, turn };
}

/** Authentic village props: weapon racks (at exact pickup coordinate), oak chairs, hay bales (pixel texture), side table. */
export async function buildVillageProps(stage, stand) {
  const { scene, M } = stage;
  const row = stand.butt.z;
  await Promise.all([
    rack(stage, { at: [stand.butt.x, row], places: [0, -0.46, -0.92, -1.38, -1.84, -2.3], items: [null, 'diamond_spear', 'golden_spear', 'trident', 'copper_spear', 'stone_spear'], half: [-2.6, 0.24] }),
    rack(stage, { at: [-2.6, -3.72], places: [-1.15, -0.69, -0.23, 0.23, 0.69, 1.15], items: ['wooden_spear', 'iron_spear', 'netherite_spear', 'golden_spear', 'iron_spear', 'stone_spear'], lean: 0.05 }),
    rack(stage, { at: [9.66, 1.2], turn: -Math.PI / 2, places: [-1.4, -0.94, -0.48, 0.02, 0.48, 0.94, 1.4], items: ['copper_spear', 'iron_spear', 'trident', 'diamond_spear', 'wooden_spear', 'netherite_spear', 'iron_spear'], lean: 0.05 }),
    rack(stage, { at: [-12.0, -6.6], places: [-1.1, -0.66, -0.22, 0.22, 0.66, 1.1], items: ['iron_spear', 'golden_spear', 'stone_spear', 'trident', 'copper_spear', 'wooden_spear'], lean: 0.05 }),
    rack(stage, { at: [-7.42, -5.0], turn: -Math.PI / 2, places: [-0.9, -0.45, 0, 0.45, 0.9], items: ['netherite_spear', 'wooden_spear', 'iron_spear', 'diamond_spear', 'copper_spear'], lean: 0.05 }),
  ]);
  const chair = (x, z, turn) => {
    const g = new T.Group(); g.position.set(x, GY, z); g.rotation.y = turn; scene.add(g); g.name = 'village chair';
    box(g, [0.52, 0.07, 0.5], [0, 0.45, 0], M.spruce);
    box(g, [0.52, 0.56, 0.06], [0, 0.76, 0.22], M.spruce);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g, [0.07, 0.42, 0.07], [a * 0.21, 0.21, b * 0.2], M.spruce);
    for (const a of [-1, 1]) box(g, [0.06, 0.05, 0.46], [a * 0.235, 0.68, 0], M.spruce);
    seal(g);
  };
  chair(-15.5, -1.7, -Math.PI / 2);
  chair(-15.5, 4.6, -Math.PI / 2);
  chair(-9.2, 10.55, 0);
  // Village hay-bale stacks tucked outside the fighting court (background authenticity!)
  const hayMat = [M.hay, M.hay, M.hayTop, M.hayTop, M.hay, M.hay];
  const hay = (x, y, z) => {
    const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), hayMat);
    m.position.set(x + 0.5, GY + y + 0.5, z + 0.5);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
  };
  hay(11, 0, -8); hay(12, 0, -8); hay(11, 1, -8);
  hay(12, 0, 4); hay(12, 0, 5); hay(12, 1, 4);
  hay(-6, 0, 12); hay(-5, 0, 12); hay(-6, 1, 12);
  hay(10, 0, 11); hay(10, 1, 11);
}
