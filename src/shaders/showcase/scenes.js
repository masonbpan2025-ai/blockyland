// The showcase's scenes: small worlds of the game's own blocks, each made to show one thing. Pure voxels and camera
// points, no drawing: stage.js meshes them with the game's mesher, and build.mjs meshes them in Node to learn which
// textures each one draws. Where a place is random it is seeded, so every visit is the same world.
import { BLOCKS as B } from '../../blocks.js';
import { World, Chunk } from '../../world.js';

/** A small seeded random: the same numbers on every run. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hash = (x, z, s = 0) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(s | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Smooth noise, 0-1, `size` blocks from bump to bump. */
export function hills(x, z, size, seed = 0) {
  const u = x / size, v = z / size, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, s = f * f * (3 - 2 * f), t = g * g * (3 - 2 * g);
  return (hash(i, j, seed) * (1 - s) + hash(i + 1, j, seed) * s) * (1 - t) + (hash(i, j + 1, seed) * (1 - s) + hash(i + 1, j + 1, seed) * s) * t;
}

/** A world being built: chunks from -r to r, written straight into their arrays. */
export class Plot {
  constructor(biome, r) {
    this.r = r;
    this.world = new World(4289, biome);
    this.world.generationMode = 'authored';
    for (let x = -r; x < r; x++) for (let z = -r; z < r; z++) this.world.chunks.set(this.world.chunkKey(x, z), new Chunk(x, z));
    this.world.structureOrientations ??= new Map();
    this.random = seeded(7);
  }
  chunk(x, z) { return this.world.chunks.get(this.world.chunkKey(Math.floor(x / 16), Math.floor(z / 16))); }
  set(x, y, z, id, facing) {
    this.chunk(x, z)?.setVoxel(x & 15, y, z & 15, id);
    if (facing) this.world.structureOrientations.set(`${x},${y},${z}`, { x, y, z, id, ...facing });
  }
  get(x, y, z) { return this.chunk(x, z)?.getVoxel(x & 15, y, z & 15) ?? B.AIR; }
  fill(x0, y0, z0, x1, y1, z1, id) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) this.set(x, y, z, typeof id === 'function' ? id(x, y, z) : id);
  }
  /** Ground everywhere: height(x, z) blocks high, `top` over three of `under`. */
  ground(height, top, under = B.DIRT) {
    const e = this.r * 16; this.height = height;
    for (let x = -e; x < e; x++) for (let z = -e; z < e; z++) {
      const h = height(x, z);
      for (let y = Math.max(0, h - 3); y < h; y++) this.set(x, y, z, under);
      this.set(x, h, z, typeof top === 'function' ? top(x, z, h) : top);
    }
  }
  /** Scatter: at a share of the ground's columns, `place(x, y, z, random)` with y the first free cell. */
  scatter(share, place, seed = 3) {
    const e = this.r * 16;
    for (let x = -e; x < e; x++) for (let z = -e; z < e; z++) if (hash(x, z, seed) < share) {
      const y = this.height(x, z) + 1;
      if (this.get(x, y, z) === B.AIR) place(x, y, z, hash(x, z, seed + 50));
    }
  }
  blob(x, y, z, rx, ry, id) {
    for (let a = -Math.ceil(rx); a <= rx; a++) for (let b = -Math.ceil(ry); b <= ry; b++) for (let c = -Math.ceil(rx); c <= rx; c++) {
      if ((a * a + c * c) / (rx * rx) + (b * b) / (ry * ry) < .82 + hash(x + a, z + c, y + b) * .35 && this.get(x + a, y + b, z + c) === B.AIR) this.set(x + a, y + b, z + c, id);
    }
  }
  /** An oak or a birch standing at (x, y, z). */
  tree(x, y, z, log = B.OAK_LOG, leaves = B.OAK_LEAVES, tall = 5) {
    for (let i = 0; i < tall; i++) this.set(x, y + i, z, log);
    this.blob(x, y + tall, z, 2.7, 2.2, leaves);
  }
  spruce(x, y, z, tall = 9, snow = false) {
    for (let i = 0; i < tall; i++) this.set(x, y + i, z, B.SPRUCE_LOG);
    for (let i = 2; i <= tall + 1; i++) {
      const r = i > tall ? 0 : i === tall ? 1 : Math.min(3, 1 + ((tall - i) % 3) + Math.floor((tall - i) / 5));
      for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) if (a * a + c * c <= r * r + .5 && this.get(x + a, y + i, z + c) === B.AIR) this.set(x + a, y + i, z + c, B.SPRUCE_LEAVES);
    }
    if (snow) for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) for (let i = tall + 2; i > 1; i--) if (this.get(x + a, y + i, z + c) === B.SPRUCE_LEAVES) { this.set(x + a, y + i + 1, z + c, B.SNOW_LAYER); break; }
  }
  /** A gabled house. The ridge runs along z when `alongZ`; the door is in the middle of the side facing `door`. */
  house({ x, z, y, w, d, h = 4, wall = B.OAK_PLANKS, post = B.OAK_LOG, base = B.COBBLESTONE, roof = B.SPRUCE_STAIRS, ridge = B.SPRUCE_PLANKS, floor = B.SPRUCE_PLANKS, alongZ = true, door = 'x+', lamp = true }) {
    const x1 = x + w - 1, z1 = z + d - 1, edge = (a, c) => a === x || a === x1 || c === z || c === z1, corner = (a, c) => (a === x || a === x1) && (c === z || c === z1);
    this.fill(x, y - 1, z, x1, y - 1, z1, floor);
    for (let b = 0; b < h; b++) for (let a = x; a <= x1; a++) for (let c = z; c <= z1; c++) {
      const id = !edge(a, c) ? B.AIR : corner(a, c) ? post : b === 0 ? base : wall;
      const side = (a === x || a === x1) ? c - z : a - x, len = (a === x || a === x1) ? d : w;
      const pane = !corner(a, c) && edge(a, c) && b === 2 - (h < 4) && side % 3 === 2 && side < len - 2;
      this.set(a, y + b, c, pane ? B.GLASS : id);
    }
    const half = alongZ ? w : d, long = alongZ ? d : w;
    for (let i = 0; i <= Math.ceil(half / 2); i++) for (let l = -1; l <= long; l++) {
      const by = y + h + i - 1, lo = i - 1, hi = half - i;
      if (lo > hi) break;
      const at = (s, id, f) => alongZ ? this.set(x + s, by, z + l, id, f) : this.set(x + l, by, z + s, id, f);
      if (lo === hi || lo + 1 === hi) { at(lo, ridge); at(hi, ridge); break; }
      at(lo, roof, { dir: alongZ ? 0 : 2 }); at(hi, roof, { dir: alongZ ? 1 : 3 });
      if (l === 0 || l === long - 1) for (let s = lo + 1; s < hi; s++) at(s, wall);
    }
    const mx = x + (w >> 1), mz = z + (d >> 1), [dx, dz, ox, oz] = { 'x+': [x1, mz, 1, 0], 'x-': [x, mz, -1, 0], 'z+': [mx, z1, 0, 1], 'z-': [mx, z, 0, -1] }[door];
    this.set(dx, y, dz, B.AIR); this.set(dx, y + 1, dz, B.AIR);
    if (lamp) { const lx = dx + ox + (oz ? 2 : 0), lz = dz + oz + (ox ? 2 : 0); this.set(lx, y, lz, post); this.set(lx, y + 1, lz, B.TORCH); }
    this.set(mx, y + h - 1, mz, B.GLOWSTONE);
  }
  /** A post with a torch on it (the game draws a lantern as a thin chain with nothing to see by). */
  lampPost(x, y, z, post = B.OAK_LOG) { for (let i = 0; i < 2; i++) this.set(x, y + i, z, post); this.set(x, y + 2, z, B.TORCH); }
}

const mix = (x, z, ...parts) => { let h = hash(x, z, 11); for (const [share, id] of parts) { if (h < share) return id; h -= share; } return parts.at(-1)[1]; };
const flowers = [B.POPPY, B.DANDELION, B.CORNFLOWER, B.OXEYE_DAISY];

/**
 * Every scene: `id`, `name`, `shows` (one plain line), `hour` (0-24) and `weather` it opens with, `biome`, `far` (how many
 * chunks can be seen), `path` (points the camera moves through: [x, y, z, look x, look y, look z]), `seconds` for one way
 * along it, `still` (where along the path, 0-1, its picture is taken), `build(plot)`.
 */
export const SCENES = [
  {
    id: 'village', name: 'Village street at sunset', shows: 'Low, warm light on wood, stone and a trodden path.', hour: 17.55, weather: 'clear', biome: 'plains', far: 5, r: 6, seconds: 30, still: .2, fov: 62,
    path: [[21, 13.0, 1.6, 0, 12.4, 1], [12, 12.8, 2.2, -8, 12.6, .6], [3, 12.8, 1.2, -16, 13, 1.4], [-6, 13.0, .4, -26, 13.4, 1]],
    build(p) {
      const h = (x, z) => 10 + (Math.abs(z) > 24 || Math.abs(x) > 40 ? Math.round(Math.min(1, (Math.max(Math.abs(z) - 24, Math.abs(x) - 40)) / 24) * hills(x, z, 22, 4) * 9) : 0);
      p.ground(h, (x, z) => Math.abs(z - 1 + Math.sin(x * .12) * 1.6) < 2.6 && Math.abs(x) < 46 ? mix(x, z, [.62, B.DIRT_PATH], [.2, B.GRAVEL], [.18, B.COBBLESTONE]) : B.GRASS);
      const y = 11;
      p.house({ x: 6, z: -11, y, w: 9, d: 7, wall: B.OAK_PLANKS, alongZ: false, door: 'z+' });
      p.house({ x: -7, z: -12, y, w: 8, d: 8, h: 5, wall: B.COBBLESTONE, base: B.STONE_BRICKS, post: B.SPRUCE_LOG, alongZ: true, door: 'z+' });
      p.house({ x: -21, z: -11, y, w: 9, d: 7, wall: B.SPRUCE_PLANKS, post: B.SPRUCE_LOG, roof: B.OAK_STAIRS, ridge: B.OAK_PLANKS, alongZ: false, door: 'z+' });
      p.house({ x: 8, z: 6, y, w: 7, d: 8, wall: B.BRICKS, base: B.STONE_BRICKS, alongZ: true, door: 'z-' });
      p.house({ x: -15, z: 7, y, w: 9, d: 7, wall: B.OAK_PLANKS, alongZ: false, door: 'z-' });
      // a field behind a fence, hay beside it
      for (let x = -4; x <= 5; x++) for (let z = 7; z <= 13; z++) { const rim = x === -4 || x === 5 || z === 7 || z === 13; if (rim) p.set(x, y, z, B.OAK_FENCE); else { p.set(x, y - 1, z, x === 0 ? B.WATER : B.FARMLAND); if (x !== 0) p.set(x, y, z, B.WHEAT_STAGE_7); } }
      p.set(16, y, 6, B.HAY_BLOCK); p.set(16, y, 7, B.HAY_BLOCK); p.set(16, y + 1, 6, B.HAY_BLOCK); p.set(17, y, 6, B.HAY_BLOCK);
      p.set(4, y, -5, B.CRAFTING_TABLE); p.set(3, y, -5, B.OAK_LOG);
      for (const [x, z] of [[17, -4], [1, 5], [-9, -4], [-24, 5]]) p.lampPost(x, y, z);
      // the well
      for (let a = 0; a < 4; a++) for (let c = 0; c < 4; c++) p.set(-28 + a, y, -2 + c, a % 3 && c % 3 ? B.WATER : B.COBBLESTONE);
      for (const [x, z] of [[24, -9], [26, 9], [-2, -20], [-30, 14], [-32, -14], [14, 20], [-10, 20], [2, 24]]) p.tree(x, h(x, z) + 1, z, B.OAK_LOG, B.OAK_LEAVES, 5 + (x & 1));
      p.scatter(.012, (x, y, z, r) => { if (Math.hypot(x, z) > 38) p.tree(x, y, z, B.OAK_LOG, B.OAK_LEAVES, 5 + Math.floor(r * 2)); }, 21);
      p.scatter(.13, (x, y, z, r) => { if (p.get(x, y - 1, z) === B.GRASS) p.set(x, y, z, r < .86 ? B.SHORT_GRASS : flowers[Math.floor(r * 400) % 4]); });
    },
  },
  {
    id: 'forest', name: 'Forest', shows: 'Leaves, trunks and undergrowth, with the sun coming through.', hour: 8.1, weather: 'clear', biome: 'forest', far: 5, r: 6, seconds: 32, still: .15, fov: 65,
    path: [[-15, 14.2, 3, 0, 15, -1], [-7, 14.0, 1.5, 9, 15.4, -2], [1, 14.0, .5, 17, 16, 1], [8, 14.4, 2, 24, 16.4, 6]],
    build(p) {
      const trail = (x, z) => Math.abs(z - 1 - Math.sin(x * .13) * 2.2);
      const h = (x, z) => 11 + Math.round(hills(x, z, 17, 8) * 4 * Math.min(1, Math.max(0, trail(x, z) - 2) / 6) + .2);
      p.ground(h, (x, z) => trail(x, z) < 1.4 ? mix(x, z, [.7, B.COARSE_DIRT], [.3, B.PODZOL]) : hills(x, z, 9, 5) > .7 ? B.PODZOL : B.GRASS);
      p.scatter(.032, (x, y, z, r) => { if (trail(x, z) < 4.6) return; for (let a = -2; a <= 2; a++) for (let c = -2; c <= 2; c++) { const id = p.get(x + a, y + 1, z + c); if (id === B.OAK_LOG || id === B.BIRCH_LOG || id === B.SPRUCE_LOG) return; }
        if (r < .55) p.tree(x, y, z, B.OAK_LOG, B.OAK_LEAVES, 6 + Math.floor(r * 6)); else if (r < .8) p.tree(x, y, z, B.BIRCH_LOG, B.BIRCH_LEAVES, 6 + Math.floor(r * 3)); else p.spruce(x, y, z, 9 + Math.floor(r * 4)); }, 31);
      p.fill(-2, h(-2, 7) + 1, 7, 3, h(-2, 7) + 1, 7, B.AIR); for (let x = -3; x < 2; x++) p.set(x, h(x, 5) + 1, 5, x & 1 ? B.MOSSY_COBBLESTONE : B.COBBLESTONE);
      p.scatter(.26, (x, y, z, r) => { const under = p.get(x, y - 1, z); if (under === B.GRASS) p.set(x, y, z, r < .62 ? B.SHORT_GRASS : r < .92 ? B.FERN : flowers[Math.floor(r * 400) % 4]); else if (under === B.PODZOL && r < .4) p.set(x, y, z, B.FERN); });
    },
  },
  {
    id: 'interior', name: 'Stone room by torchlight', shows: 'Small warm lights in a dark room: falloff, shadow and stone.', hour: 23, weather: 'clear', biome: 'plains', far: 2, r: 3, seconds: 26, still: .1, fov: 68,
    path: [[1.8, 13.4, 7.6, -1.6, 12.2, -8], [.8, 13.1, 4.4, -3.4, 12.2, -8], [-.6, 12.9, 1.4, -5.6, 12.1, -8], [-1.6, 12.8, -.6, 6, 12, -7]],
    build(p) {
      p.ground(() => 10, B.GRASS);
      p.fill(-9, 10, -9, 9, 18, 9, B.STONE_BRICKS);
      p.fill(-8, 11, -8, 8, 16, 8, B.AIR);
      p.fill(-8, 10, -8, 8, 10, 8, (x, y, z) => (x + z) % 7 === 0 ? B.CRACKED_STONE_BRICKS : Math.abs(x) < 2 ? B.SMOOTH_STONE : B.STONE_BRICKS);
      p.fill(-8, 11, -9, 8, 16, -9, (x, y) => (x + 80) % 5 === 0 ? B.STONE_BRICKS : y > 14 ? B.STONE_BRICKS : B.COBBLESTONE);
      p.fill(-9, 11, -8, -9, 16, 8, (x, y, z) => (z + 80) % 5 === 0 ? B.STONE_BRICKS : B.COBBLESTONE);
      p.fill(9, 11, -8, 9, 16, 8, (x, y, z) => (z + 80) % 5 === 0 ? B.STONE_BRICKS : B.STONE);
      p.fill(-8, 11, 9, 8, 16, 9, B.COBBLESTONE);
      for (let z = -8; z <= 8; z += 4) p.fill(-8, 16, z, 8, 16, z, B.OAK_LOG);
      for (const [x, z] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) { p.fill(x, 11, z, x, 15, z, B.STONE_BRICKS); p.set(x, 13, z, B.CHISELED_STONE_BRICKS); }
      p.fill(-8, 11, -8, -5, 13, -8, B.BOOKSHELF); p.set(-3, 11, -8, B.LIT_FURNACE); p.set(-2, 11, -8, B.FURNACE); p.set(-1, 11, -8, B.CRAFTING_TABLE); p.set(1, 11, -8, B.CHEST, { facing: 0 });
      p.fill(5, 11, -7, 7, 11, -6, B.OAK_PLANKS); p.set(6, 12, -7, B.TORCH);
      p.set(-6, 11, -2, B.BARREL); p.set(-7, 11, -2, B.BARREL); p.set(-7, 12, -2, B.BARREL); p.set(-7, 11, -1, B.HAY_BLOCK);
      p.set(-6, 12, -2, B.TORCH); p.set(3, 11, 1, B.TORCH); p.set(-1, 12, -8, B.TORCH); p.set(7, 11, 3, B.TORCH);
      p.fill(8, 13, -1, 9, 14, 1, B.AIR); p.fill(9, 13, -1, 9, 14, 1, B.GLASS);
    },
  },
  {
    id: 'ruins', name: 'Mossy ruins', shows: 'Old stone, moss and cracks: many small surfaces side by side.', hour: 9.4, weather: 'clear', biome: 'forest', far: 5, r: 6, seconds: 30, still: .3, fov: 62,
    path: [[-13, 14.4, 12, 0, 13.2, 0], [-6, 13.4, 9.5, 2, 13, -2], [1, 13.0, 7.2, 1, 13.2, -6], [7, 13.4, 5, -2, 13, -6]],
    build(p) {
      const h = (x, z) => 11 + (Math.hypot(x, z) > 16 ? Math.round(hills(x, z, 15, 6) * 4 * Math.min(1, (Math.hypot(x, z) - 16) / 12)) : 0);
      const old = (x, y, z) => { const r = hash(x * 3 + y * 17, z * 5 - y * 7, 2); return r < .34 ? B.MOSSY_STONE_BRICKS : r < .5 ? B.CRACKED_STONE_BRICKS : r < .62 ? B.MOSSY_COBBLESTONE : B.STONE_BRICKS; };
      p.ground(h, (x, z) => Math.abs(x) < 10 && Math.abs(z) < 10 ? mix(x, z, [.3, B.MOSS_BLOCK], [.25, B.MOSSY_COBBLESTONE], [.2, B.COBBLESTONE], [.25, B.GRASS]) : hills(x, z, 7, 3) > .72 ? B.MOSS_BLOCK : B.GRASS);
      const broken = (x, z) => 2 + Math.floor(hills(x, z, 4, 12) * 7);
      for (let i = -9; i <= 9; i++) for (const [x, z] of [[i, -9], [-9, i], [9, i]]) for (let y = 12; y < 12 + broken(x, z); y++) if (!(y < 15 && Math.abs(i) < 2) && !((i + 90) % 5 === 0 && y === 14)) p.set(x, y, z, old(x, y, z));
      for (const x of [-5, 0, 5]) for (const z of [-4, 3]) { const t = 3 + Math.floor(hash(x, z, 4) * 4); for (let y = 12; y < 12 + t; y++) p.set(x, y, z, y === 12 ? B.CHISELED_STONE_BRICKS : old(x, y, z)); }
      p.fill(-5, 17, -4, 5, 17, -4, (x, y, z) => hash(x, z, 9) < .75 ? old(x, y, z) : B.AIR);
      for (let i = 0; i < 26; i++) { const x = Math.floor(p.random() * 18) - 9, z = Math.floor(p.random() * 18) - 9, y = 12; if (p.get(x, y, z) === B.AIR && p.get(x, y - 1, z) !== B.AIR) p.set(x, y, z, p.random() < .5 ? B.MOSS_CARPET : p.random() < .5 ? B.COBBLESTONE_SLAB : B.MOSSY_COBBLESTONE); }
      for (const [x, z] of [[-14, -6], [-13, -14], [14, -10], [13, 5], [3, -15], [-18, 6]]) p.tree(x, h(x, z) + 1, z, B.OAK_LOG, B.OAK_LEAVES, 7);
      p.scatter(.02, (x, y, z, r) => { if (Math.hypot(x, z) > 22) p.tree(x, y, z, B.OAK_LOG, B.OAK_LEAVES, 6 + Math.floor(r * 3)); }, 31);
      p.scatter(.2, (x, y, z, r) => { const u = p.get(x, y - 1, z); if (u === B.GRASS || u === B.MOSS_BLOCK) p.set(x, y, z, r < .6 ? B.SHORT_GRASS : r < .95 ? B.FERN : flowers[Math.floor(r * 400) % 4]); });
    },
  },
  {
    id: 'lake', name: 'Lake shore', shows: 'Water: its colour, what shines on it and what lies under it.', hour: 16.6, weather: 'clear', biome: 'plains', far: 6, r: 7, seconds: 32, still: .25, fov: 65,
    path: [[17, 13.6, 13, -4, 11, 0], [12, 12.7, 13, -10, 11, -1], [6, 12.5, 12.5, -16, 11.4, 2], [0, 12.7, 13, -18, 11.6, 8]],
    build(p) {
      const shore = (x, z) => Math.hypot(x * .72 + 4, z + 4) + (hills(x, z, 9, 2) - .5) * 7;
      const h = (x, z) => { const d = shore(x, z); return d < 15 ? Math.max(4, Math.round(10 - (15 - d) * .55)) : 10 + Math.min(1, Math.floor((d - 15) / 2.5)) + Math.round(Math.max(0, d - 24) * .16 * hills(x, z, 16, 7) * 1.6); };
      p.ground(h, (x, z, y) => y <= 9 ? mix(x, z, [.5, B.SAND], [.25, B.GRAVEL], [.25, B.CLAY]) : shore(x, z) < 17.5 ? B.SAND : B.GRASS, B.DIRT);
      const e = p.r * 16; for (let x = -e; x < e; x++) for (let z = -e; z < e; z++) for (let y = h(x, z) + 1; y <= 10; y++) p.set(x, y, z, B.WATER);
      // a landing of planks
      for (let x = 2; x < 5; x++) for (let z = 4; z < 13; z++) { p.set(x, 11, z, B.OAK_SLAB); if ((z % 4 === 0) && x !== 3) for (let y = 6; y < 11; y++) p.set(x, y, z, B.OAK_LOG); }
      p.set(2, 11, 4, B.OAK_LOG); p.set(2, 12, 4, B.TORCH);
      p.scatter(.16, (x, y, z, r) => { const d = shore(x, z); if (d > 14.8 && d < 16.6 && y <= 12 && r < .5) for (let i = 0; i < 2 + (r > .25); i++) p.set(x, y + i, z, B.SUGAR_CANE); }, 5);
      p.scatter(.014, (x, y, z, r) => { if (shore(x, z) > 21 && !(x > 6 && z > 6 && x < 26)) (r < .3 ? p.tree(x, y, z, B.BIRCH_LOG, B.BIRCH_LEAVES, 6) : p.tree(x, y, z, B.OAK_LOG, B.OAK_LEAVES, 5 + Math.floor(r * 3))); }, 31);
      p.scatter(.16, (x, y, z, r) => { if (p.get(x, y - 1, z) === B.GRASS) p.set(x, y, z, r < .9 ? B.SHORT_GRASS : flowers[Math.floor(r * 400) % 4]); });
    },
  },
  {
    id: 'snow', name: 'Snow and ice', shows: 'White ground that keeps its shape, and three kinds of ice. Look for ice that turns strong blue.', hour: 10.2, weather: 'clear', biome: 'snowy_plains', far: 5, r: 6, seconds: 28, still: .2, fov: 62,
    path: [[12, 14.6, 12, 0, 11.4, 0], [7, 13.2, 11, -3, 11.2, -1], [1, 12.9, 10, -5, 11.4, -4], [-6, 13.2, 9.5, -2, 12, -6]],
    build(p) {
      const pond = (x, z) => Math.hypot(x, (z - 1) * 1.25) + (hills(x, z, 6, 3) - .5) * 4;
      const h = (x, z) => pond(x, z) < 8.5 ? 10 : 11 + Math.round(Math.max(0, Math.hypot(x, z) - 17) * .14 * hills(x, z, 14, 9) * 2.4);
      p.ground(h, (x, z) => pond(x, z) < 8.5 ? (x < -2 ? B.PACKED_ICE : B.ICE) : B.SNOW);
      const e = 12; for (let x = -e; x < e; x++) for (let z = -e; z < e; z++) if (p.get(x, 10, z) === B.ICE) { p.fill(x, 8, z, x, 9, z, B.WATER); p.set(x, 7, z, B.GRAVEL); }
      // spikes and blocks of the three ices, a stone step to compare with
      for (const [x, z, t, id] of [[-6, -6, 7, B.PACKED_ICE], [-4, -8, 5, B.BLUE_ICE], [-8, -8, 4, B.PACKED_ICE], [5, -8, 6, B.PACKED_ICE], [7, -9, 3, B.BLUE_ICE]]) for (let y = 11; y < 11 + t; y++) { const w = y < 11 + t * .45 ? 1 : 0; p.fill(x - w, y, z, x + w, y, z, id); p.fill(x, y, z - w, x, y, z + w, id); }
      p.fill(1, 11, -5, 2, 12, -4, B.ICE); p.fill(4, 11, -4, 5, 11, -3, B.BLUE_ICE); p.fill(-2, 11, -5, -1, 11, -5, B.STONE);
      p.scatter(.02, (x, y, z, r) => { if (Math.hypot(x, z) > 14 && !(z > 7 && Math.abs(x) < 16 && z < 18)) p.spruce(x, y, z, 7 + Math.floor(r * 5), true); }, 31);
      p.scatter(.3, (x, y, z) => { if (Math.hypot(x, z) < 48 && p.get(x, y - 1, z) === B.SNOW) p.set(x, y, z, B.SNOW_LAYER); }, 41);
    },
  },
  {
    id: 'desert', name: 'Desert', shows: 'Sand, carved sandstone and long shadows under a hard sun.', hour: 15.8, weather: 'clear', biome: 'desert', far: 6, r: 7, seconds: 30, still: .2, fov: 60,
    path: [[14, 14.2, 15, -2, 13.6, -2], [8, 13.4, 13, -4, 13.6, -4], [0, 13.2, 11, -5, 14, -7], [-9, 13.8, 11, 0, 14, -8]],
    build(p) {
      const h = (x, z) => 11 + Math.round(Math.min(1, Math.max(0, Math.hypot(x, z + 4) - 20) / 10) * (hills(x + z * .4, z, 19, 2) * 5 + hills(x, z, 7, 5)));
      p.ground(h, (x, z) => hills(x, z, 13, 17) > .8 ? B.RED_SAND : B.SAND, B.SANDSTONE);
      const y = 12;
      p.fill(-9, y - 1, -13, 9, y - 1, -3, B.CUT_SANDSTONE);
      p.fill(-8, y, -12, 8, y + 5, -4, (x, yy, z) => (Math.abs(x) === 8 || z === -12 || z === -4) ? (yy === y + 3 ? B.CHISELED_SANDSTONE : yy === y ? B.SMOOTH_SANDSTONE : yy === y + 5 ? B.CUT_SANDSTONE : B.SANDSTONE) : B.AIR);
      p.fill(-8, y + 6, -12, 8, y + 6, -4, B.SMOOTH_SANDSTONE); for (let x = -8; x <= 8; x += 2) { p.set(x, y + 7, -4, B.SANDSTONE); }
      p.fill(-1, y, -4, 1, y + 2, -4, B.AIR); for (const x of [-5, -2, 2, 5]) p.fill(x, y, -3, x, y + 4, -3, B.CUT_SANDSTONE); p.fill(-5, y + 5, -3, 5, y + 5, -3, B.SMOOTH_SANDSTONE);
      p.fill(-1, y, -10, 1, y, -10, B.CHISELED_SANDSTONE); p.set(0, y + 1, -10, B.GLOWSTONE); p.set(-6, y + 1, -8, B.TORCH); p.set(-6, y, -8, B.SANDSTONE);
      for (const x of [-12, 12]) { p.fill(x - 1, y - 1, -9, x + 1, y + 9, -7, B.SANDSTONE); p.fill(x - 1, y + 7, -9, x + 1, y + 7, -7, B.ORANGE_TERRACOTTA ?? B.CUT_SANDSTONE); p.fill(x - 1, y + 9, -9, x + 1, y + 9, -7, B.CHISELED_SANDSTONE); }
      p.scatter(.006, (x, yy, z, r) => { if (Math.hypot(x, z + 4) > 12) for (let i = 0; i < 2 + Math.floor(r * 2.9); i++) p.set(x, yy + i, z, B.CACTUS); }, 6);
      p.set(5, 12, 3, B.CACTUS); p.set(5, 13, 3, B.CACTUS); p.set(-7, 12, 4, B.CACTUS); p.set(-7, 13, 4, B.CACTUS); p.set(-7, 14, 4, B.CACTUS);
      p.scatter(.012, (x, yy, z) => p.set(x, yy, z, B.DEAD_BUSH), 8);
    },
  },
  {
    id: 'deepslate', name: 'Dark brick court', shows: 'Dark bricks and tiles. Look for lines between the bricks that fade away.', hour: 14.6, weather: 'clear', biome: 'plains', far: 3, r: 4, seconds: 28, still: .3, fov: 62,
    path: [[9, 14, 9.5, -4, 13.2, -8], [5, 13.4, 7, -5, 13, -9], [0, 13.0, 4.5, -4, 13, -10], [-5, 13.0, 3, 5, 13.4, -10]],
    build(p) {
      p.ground(() => 10, B.GRASS);
      p.fill(-13, 10, -13, 13, 10, 13, (x, y, z) => Math.abs(x) % 6 === 0 || Math.abs(z) % 6 === 0 ? B.POLISHED_DEEPSLATE : hash(x, z, 3) < .12 ? B.CRACKED_DEEPSLATE_TILES : B.DEEPSLATE_TILES);
      const wall = (i, y, z) => y === 11 ? B.POLISHED_DEEPSLATE : y > 17 ? B.DEEPSLATE_TILES : hash(i, y * 7 + z, 5) < .1 ? B.CRACKED_DEEPSLATE_BRICKS : B.DEEPSLATE_BRICKS;
      for (let i = -13; i <= 13; i++) for (let y = 11; y < 19; y++) { p.set(i, y, -13, wall(i, y, 1)); p.set(-13, y, i, wall(i, y, 2)); p.set(13, y, i, wall(i, y, 3)); }
      for (let i = -13; i <= 13; i += 2) { p.set(i, 19, -13, B.COBBLED_DEEPSLATE); p.set(-13, 19, i, B.COBBLED_DEEPSLATE); p.set(13, 19, i, B.COBBLED_DEEPSLATE); }
      for (let i = -9; i <= 9; i += 6) { p.fill(i - 1, 11, -12, i + 1, 17, -12, (x, y) => x === i ? (y === 14 ? B.CHISELED_DEEPSLATE : B.DEEPSLATE) : B.POLISHED_DEEPSLATE); }
      for (const [x, z] of [[-7, -6], [7, -6], [-7, 5], [7, 5]]) { p.fill(x, 11, z, x, 16, z, B.DEEPSLATE); p.fill(x - 1, 11, z - 1, x + 1, 11, z + 1, B.POLISHED_DEEPSLATE); p.set(x, 12, z, B.CHISELED_DEEPSLATE); p.set(x, 17, z, B.GLOWSTONE); }
      p.fill(-3, 11, -11, 3, 11, -9, B.DEEPSLATE_BRICKS); p.fill(-2, 12, -11, 2, 12, -10, B.DEEPSLATE_TILES); p.set(-3, 12, -11, B.TORCH); p.set(3, 12, -11, B.TORCH);
      p.fill(9, 11, -2, 10, 12, 0, B.COBBLED_DEEPSLATE); p.set(9, 11, 1, B.DEEPSLATE_DIAMOND_ORE); p.set(10, 13, -1, B.DEEPSLATE_GOLD_ORE); p.set(-11, 11, 2, B.STONE_BRICKS); p.set(-11, 12, 2, B.STONE_BRICKS); p.set(-11, 11, 3, B.STONE_BRICKS);
    },
  },
  {
    id: 'wall', name: 'A wall up close', shows: 'Light grazing across stone, brick and wood: how deep a surface looks.', hour: 9.2, weather: 'clear', biome: 'plains', far: 3, r: 4, seconds: 30, still: .32, fov: 55,
    path: [[-11.4, 13.1, 2.1, -6.6, 12.6, -.6], [-6, 12.9, 1.7, -1.4, 12.5, -.8], [0, 12.9, 1.7, 4.6, 12.5, -.8], [5, 13.1, 2.1, 9.6, 12.6, -.8]],
    build(p) {
      p.ground(() => 10, (x, z) => z > 0 && z < 4 ? mix(x, z, [.6, B.COBBLESTONE], [.4, B.GRAVEL]) : B.GRASS);
      const bays = [B.COBBLESTONE, B.STONE_BRICKS, B.BRICKS, B.OAK_PLANKS, B.MOSSY_COBBLESTONE, B.DEEPSLATE_BRICKS, B.SANDSTONE];
      for (let i = 0; i < bays.length; i++) { const x = -11 + i * 3; p.fill(x, 11, -1, x + 2, 15, -1, bays[i]); if (i % 3 === 2) p.fill(x + 2, 11, -1, x + 2, 15, -1, i & 1 ? B.OAK_LOG : B.SPRUCE_LOG); }
      p.fill(-12, 11, -1, -12, 15, 0, B.SPRUCE_LOG); p.fill(-12, 16, -1, 10, 16, 0, B.STONE_BRICKS); p.fill(-12, 11, -2, 10, 16, -2, B.STONE);
      p.set(-3, 11, 0, B.MOSS_CARPET); p.set(6, 11, 0, B.COBBLESTONE_SLAB);
      p.scatter(.12, (x, y, z, r) => { if (p.get(x, y - 1, z) === B.GRASS && (z > 4 || z < -2)) p.set(x, y, z, r < .9 ? B.SHORT_GRASS : B.OXEYE_DAISY); });
      p.scatter(.01, (x, y, z) => { if (z < -10 || z > 24) p.tree(x, y, z); }, 31);
    },
  },
  {
    id: 'field', name: 'Grass from high above', shows: 'A wide field from the air. Look for the same patch of grass again and again.', hour: 13, weather: 'clear', biome: 'plains', far: 8, r: 9, seconds: 34, still: .1, fov: 60,
    path: [[30, 50, 34, 4, 10, 0], [16, 46, 32, -4, 10, -4], [2, 40, 30, -12, 10, -6], [-10, 34, 26, -20, 10, -10]],
    build(p) {
      const h = (x, z) => 9 + Math.round(hills(x, z, 34, 3) * 3);
      p.ground(h, (x, z) => Math.abs(z - x * .25 + 14 - Math.sin(x * .05) * 9) < 1.5 ? mix(x, z, [.75, B.DIRT_PATH], [.25, B.COARSE_DIRT]) : B.GRASS);
      p.scatter(.0016, (x, y, z, r) => { if (r < .8) p.tree(x, y, z, B.OAK_LOG, B.OAK_LEAVES, 5); else p.tree(x, y, z, B.BIRCH_LOG, B.BIRCH_LEAVES, 6); }, 31);
      p.scatter(.02, (x, y, z, r) => { if (hills(x, z, 12, 4) > .6) p.set(x, y, z, r < .8 ? B.SHORT_GRASS : flowers[Math.floor(r * 400) % 4]); });
      const x = -22, z = -24, y = Math.max(h(x, z), h(x + 7, z + 6)) + 1; p.fill(x - 1, y - 3, z - 1, x + 8, y - 1, z + 7, B.COBBLESTONE); p.house({ x, z, y, w: 8, d: 7, alongZ: true, door: 'x+' });
    },
  },
  {
    id: 'rain', name: 'Quay in the rain', shows: 'Wet weather at dusk: rain, lamps, dark stone and water.', hour: 17.9, weather: 'rain', biome: 'plains', far: 5, r: 6, seconds: 30, still: .2, fov: 62,
    path: [[15, 13.4, 5.4, -3, 12.6, 0], [9, 13.0, 4.6, -10, 12.6, 0], [2, 12.8, 4.2, -16, 12.6, 1], [-6, 12.9, 4.6, -20, 12.8, -3]],
    build(p) {
      const h = (x, z) => z > 9 ? 6 : 10 + (z < -20 ? Math.round(Math.min(1, (-20 - z) / 16) * hills(x, z, 15, 4) * 10) : 0);
      p.ground(h, (x, z) => z > 9 ? mix(x, z, [.6, B.GRAVEL], [.4, B.SAND]) : z > 7 ? B.STONE_BRICKS : z > -2 ? mix(x, z, [.55, B.COBBLESTONE], [.25, B.STONE_BRICKS], [.2, B.ANDESITE]) : B.GRASS);
      const e = p.r * 16; for (let x = -e; x < e; x++) { p.fill(x, 4, 9, x, 10, 9, B.STONE_BRICKS); for (let z = 10; z < e; z++) for (let y = 7; y <= 9; y++) p.set(x, y, z, B.WATER); }
      const y = 11, dark = { roof: B.COBBLED_DEEPSLATE_STAIRS, ridge: B.COBBLED_DEEPSLATE };
      p.house({ x: 5, z: -10, y, w: 8, d: 8, h: 5, wall: B.SPRUCE_PLANKS, post: B.SPRUCE_LOG, base: B.STONE_BRICKS, ...dark, door: 'z+' });
      p.house({ x: -6, z: -11, y, w: 9, d: 9, h: 5, wall: B.BRICKS, post: B.STONE_BRICKS, base: B.STONE_BRICKS, ...dark, door: 'z+' });
      p.house({ x: -18, z: -10, y, w: 9, d: 8, h: 4, wall: B.OAK_PLANKS, post: B.OAK_LOG, ...dark, door: 'z+' });
      p.house({ x: 16, z: -11, y, w: 9, d: 9, h: 4, wall: B.COBBLESTONE, post: B.SPRUCE_LOG, ...dark, door: 'z+' });
      for (const x of [12, 3, -6, -15, -24]) p.lampPost(x, y, 6, B.SPRUCE_LOG);
      for (let x = -2; x < 1; x++) for (let z = 9; z < 20; z++) p.set(x, 10, z, B.SPRUCE_PLANKS);
      for (const [x, z] of [[-9, 3], [-8, 3], [-9, 4]]) p.set(x, y, z, B.BARREL); p.set(-9, y + 1, 3, B.BARREL); p.set(4, y, -1, B.CHEST, { facing: 0 });
      p.scatter(.02, (x, yy, z, r) => { if (z < -16) p.tree(x, yy, z, B.OAK_LOG, B.OAK_LEAVES, 5 + Math.floor(r * 3)); }, 31);
      p.scatter(.14, (x, yy, z) => { if (p.get(x, yy - 1, z) === B.GRASS) p.set(x, yy, z, B.SHORT_GRASS); });
    },
  },
];

export const sceneById = id => SCENES.find(s => s.id === id);

/** Build a scene's world. */
export function buildScene(scene) {
  const plot = new Plot(scene.biome, scene.r); scene.build(plot);
  // no plant stands so near the camera's path that it fills the picture
  const plants = new Set([B.SHORT_GRASS, B.TALL_GRASS, B.FERN, B.SUGAR_CANE, B.POPPY, B.DANDELION, B.CORNFLOWER, B.OXEYE_DAISY].filter(Boolean));
  for (let t = 0; t <= 1; t += .02) { const [px, py, pz] = pathAt(scene.path, t).map(Math.floor); for (let x = px - 2; x <= px + 2; x++) for (let z = pz - 2; z <= pz + 2; z++) for (let y = py - 2; y <= py + 1; y++) if (plants.has(plot.get(x, y, z))) plot.set(x, y, z, B.AIR); }
  return plot.world;
}

/** The camera at `t` (0-1) along a scene's path: a smooth curve through its points. Returns [x, y, z, lookX, lookY, lookZ]. */
export function pathAt(path, t) {
  const n = path.length - 1, u = Math.min(1, Math.max(0, t)) * n, i = Math.min(n - 1, Math.floor(u)), f = u - i;
  const at = k => path[Math.min(n, Math.max(0, k))], [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  return b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f));
}
/** There and back, slow at both ends: seconds to 0-1. */
export const sway = (seconds, period) => .5 - .5 * Math.cos(Math.PI * seconds / period);
/** An hour of the day (0-24) as the game's clock, where 0 is sunrise at six. */
export const clockOf = hour => ((hour - 6 + 24) % 24) * 1000;
