// The light of the voxel world, worked out on the CPU and read by the shader as three small 3D textures.
//
// A voxel game knows its whole geometry, so what an expensive shader finds by tracing rays every frame (how much sky a
// corner of a room sees, how a lamp's light spreads round a pillar) can be worked out once per block, when the world
// or the lamps change, and read back with one texture fetch a pixel. Three things come out of it for each block of air:
//
//   sky    how much of the sky it sees: nine directions swept down through the world, then spread a little into the
//          dark, so a room is lit by its window and a tunnel darkens along its length;
//   lamps  the coloured light of every lamp in reach, each with soft shadows behind walls and pillars, and the
//          direction most of it comes from (so relief shows by torchlight, and wet stone shines towards the lantern);
//   air    1 in air and 0 in a solid block. The textures are read half a block out from a face, so the filtering
//          between blocks gives the corner darkening for nothing, on all six faces.
//
// Lights stored in blocks and spread through them are as old as voxel games; the smooth visibility of a lamp (a block
// sees it as well as the neighbours towards it do) follows the published "voxel shadow propagation" idea. The code is
// ours. Nothing here touches the GPU, so it is all tested in Node (tests/shaderOpus.test.js).
import { BLOCKS, BLOCK_DEFS } from '../../blocks.js';
import { occludesWholeFace } from '../../blockOcclusion.js';

export const LAYERS = 64;
/** The texture holds sqrt(light / LAMP_RANGE): fine steps in the dark, and room above 1 beside a lamp. */
export const LAMP_RANGE = 6;
const MAX_LAMPS = 160;
/** How much light a step into the dark keeps. */
const SPREAD = 0.80;
const PALER = 0.30;

const PASS = new Float32Array(65536).fill(1);
const AIR = new Uint8Array(65536).fill(1);
/** A block light stops at that is not a full cube (a slab, a stair): it takes its neighbours' light, not black. */
const FILL = new Uint8Array(65536);
let classified = false;
/** What each kind of block does to light passing through it. Built once from the block table. */
export function classifyBlocks() {
  if (classified) return { PASS, AIR, FILL };
  classified = true;
  for (const key in BLOCK_DEFS) {
    const id = +key, def = BLOCK_DEFS[key];
    if (!def || id === BLOCKS.AIR) continue;
    if (occludesWholeFace(def)) { PASS[id] = 0; AIR[id] = 0; }
    else if (id === BLOCKS.WATER) PASS[id] = 0.86;
    else if (/Leaves/.test(def.name || '')) PASS[id] = 0.74;
    else if (def.slab || def.stair) { PASS[id] = 0; FILL[id] = 1; }
    else if (def.door || def.trapdoor) PASS[id] = 0.4;
    else if (def.solid !== false && !def.plant) PASS[id] = def.transparent ? 0.92 : 0.75;
  }
  return { PASS, AIR, FILL };
}

// Straight up, the four sides at 45 degrees and the four corners at 35, with the share of the sky each stands for.
const SWEEPS = [[0, 0, .24], [1, 0, .115], [-1, 0, .115], [0, 1, .115], [0, -1, .115], [1, 1, .075], [1, -1, .075], [-1, 1, .075], [-1, -1, .075]];

const byte = v => v <= 0 ? 0 : v >= 1 ? 255 : (v * 255 + .5) | 0;

export class VoxelLight {
  /** @param {number} size blocks along each side of the square it covers, a multiple of 16 */
  constructor(size = 96) {
    this.size = size;
    const n = size * size * LAYERS;
    this.sets = [0, 1].map(() => ({ sky: new Uint8Array(n * 4), lamp: new Uint8Array(n * 4), dir: new Uint8Array(n * 4), ox: 0, oz: 0, lamps: 0 }));
    this.front = this.sets[0]; this.back = this.sets[1];
    this.front.sky.fill(255); for (let i = 0; i < n; i++) { this.front.sky[i * 4 + 1] = this.front.sky[i * 4 + 2] = 128; } this.front.dir.fill(128);
    this.pass = new Float32Array(n); this.air = new Uint8Array(n); this.fill = new Uint8Array(n);
    this.light = new Float32Array(n); this.rgb = new Float32Array(n * 3); this.vec = new Float32Array(n * 3);
    this.sweep = SWEEPS.map(() => [new Float32Array(size * size), new Float32Array(size * size)]);
    this.signature = null; this.ready = false; this.job = null; this.version = 0; this.stats = { builds: 0, ms: 0 };
    this.ids = new WeakMap(); this.nextId = 1; this.sinceCheck = 99; this.sinceBuild = 99; this.jumped = false; this.eye = { x: 0, z: 0 }; this.world = null;
  }

  index(x, y, z) { return x + this.size * (z + this.size * y); }

  /** The corner of the square for an eye at (x, z), in steps of 8 so that walking about changes nothing. */
  origin(eye) { const h = this.size / 2; return [Math.round(eye.x / 8) * 8 - h, Math.round(eye.z / 8) * 8 - h]; }

  idOf(object) { let id = this.ids.get(object); if (!id) this.ids.set(object, id = this.nextId++); return id; }

  /** A number for everything the light depends on: where the square is, each chunk's revision, each chunk's lamps. With an
   * eye, only what is within two dozen blocks of it: that is redone at once, the rest once a second (chunks still loading). */
  sign(world, lamps, ox, oz, eye = null) {
    let h = (ox * 73856093) ^ (oz * 19349663);
    const c0 = Math.floor(ox / 16), c1 = Math.floor((ox + this.size - 1) / 16), d0 = Math.floor(oz / 16), d1 = Math.floor((oz + this.size - 1) / 16);
    for (let cx = c0 - 1; cx <= c1 + 1; cx++) for (let cz = d0 - 1; cz <= d1 + 1; cz++) {
      if (eye && (Math.abs(cx * 16 + 8 - eye.x) > 32 || Math.abs(cz * 16 + 8 - eye.z) > 32)) continue;
      const chunk = world?.chunks?.get?.(`${cx},${cz}`), sources = lamps?.get?.(`${cx},${cz}`);
      h = Math.imul(h ^ (chunk ? this.idOf(chunk) * 31 + (chunk.weatherRevision || 0) : 7), 16777619);
      h = Math.imul(h ^ (sources ? this.idOf(sources) : 11), 16777619);
    }
    return h | 0;
  }

  /**
   * Keep the light up to date, for at most about `budget` milliseconds. Returns true on the frame a new set is ready.
   * The first set is made at once: a shader switched on must not show a wrong frame.
   */
  update(dt, eye, world, lamps, budget = 2) {
    this.sinceCheck += dt; this.sinceBuild += dt;
    // An eye that jumped (a portal, a respawn) or another world gets its light at once: nobody walks 12 blocks in a frame.
    if (Math.abs(eye.x - this.eye.x) + Math.abs(eye.z - this.eye.z) > 12 || world !== this.world) { this.jumped = true; this.job = null; this.sinceCheck = 99; this.signature = null; }
    this.eye.x = eye.x; this.eye.z = eye.z; this.world = world;
    if (!this.job && (this.sinceCheck >= .1 || !this.ready)) {
      this.sinceCheck = 0;
      let [ox, oz] = this.origin(eye);
      // Stay where it is until the eye is well off the middle: no back and forth on a line between two squares.
      if (this.ready && Math.abs(ox - this.front.ox) <= 8 && Math.abs(oz - this.front.oz) <= 8) { ox = this.front.ox; oz = this.front.oz; }
      const signature = this.sign(world, lamps, ox, oz), close = this.sign(world, lamps, ox, oz, eye), moved = ox !== this.front.ox || oz !== this.front.oz;
      if (signature !== this.signature && (!this.ready || this.sinceBuild >= 1 || close !== this.close || moved)) {
        this.quick = close !== this.close; this.signature = signature; this.close = close; this.sinceBuild = 0; this.job = this.build(world, lamps, ox, oz); this.stats.ms = 0;
      }
    }
    if (!this.job) { this.jumped = false; return false; }
    const start = now(), limit = !this.ready || this.jumped ? Infinity : this.quick ? budget * 1.6 : budget;
    for (;;) {
      const { done } = this.job.next(), spent = now() - start;
      if (done) { this.stats.ms += spent; this.stats.builds++; this.job = null; this.ready = true; this.jumped = false; [this.front, this.back] = [this.back, this.front]; this.version++; return true; }
      if (spent >= limit) { this.stats.ms += spent; return false; }
    }
  }

  /** The whole job, yielding between slices of well under a millisecond. */
  * build(world, lamps, ox, oz) {
    const { size: S, pass, air, fill, light } = this, A = S * S, out = this.back, tables = classifyBlocks();
    // 1. The blocks of the square, a chunk at a time.
    let top = 0, same = this.builtAt === `${ox},${oz}`; this.builtAt = null;
    for (let cx = Math.floor(ox / 16); cx * 16 < ox + S; cx++) for (let cz = Math.floor(oz / 16); cz * 16 < oz + S; cz++) {
      const voxels = world?.chunks?.get?.(`${cx},${cz}`)?.voxels;
      const x0 = Math.max(0, cx * 16 - ox), x1 = Math.min(S, cx * 16 + 16 - ox), z0 = Math.max(0, cz * 16 - oz), z1 = Math.min(S, cz * 16 + 16 - oz);
      for (let y = 0; y < LAYERS; y++) for (let z = z0; z < z1; z++) {
        let to = x0 + S * (z + S * y);
        if (!voxels) { if (same) for (let x = to; x < to + x1 - x0; x++) if (pass[x] !== 1) { same = false; break; } pass.fill(1, to, to + x1 - x0); air.fill(1, to, to + x1 - x0); fill.fill(0, to, to + x1 - x0); continue; }
        let from = (y * 16 + z + oz - cz * 16) * 16 + x0 + ox - cx * 16;
        for (let x = x0; x < x1; x++, to++, from++) { const id = voxels[from], p = tables.PASS[id]; if (pass[to] !== p) { pass[to] = p; same = false; } air[to] = tables.AIR[id]; fill[to] = tables.FILL[id]; if (id && y > top) top = y; }
      }
      yield;
    }
    top = Math.min(LAYERS - 1, top + 1);
    // 2. The sky, swept down in nine directions. A torch put up changes none of it: then what was worked out stands.
    if (!same) {
    for (const pair of this.sweep) pair[0].fill(1);
    light.fill(1, top * A);
    for (let y = top - 1, flip = 0; y >= 0; y--, flip ^= 1) {
      const above = (y + 1) * A, here = y * A; light.fill(0, here, here + A);
      for (let k = 0; k < SWEEPS.length; k++) {
        const [dx, dz, share] = SWEEPS[k], from = this.sweep[k][flip], to = this.sweep[k][flip ^ 1];
        for (let z = 0; z < S; z++) {
          const zz = Math.min(S - 1, Math.max(0, z + dz)) * S, row = z * S;
          for (let x = 0; x < S; x++) { const xx = x + dx, at = zz + (xx < 0 ? 0 : xx >= S ? S - 1 : xx); const t = from[at] * pass[above + at]; to[row + x] = t; light[here + row + x] += t * share; }
        }
      }
      for (let i = here; i < here + A; i++) if (pass[i] === 0) light[i] = 0;
      if (y & 1) yield;
    }
    // 3. And spread into the dark: there and back twice reaches round most corners.
    for (let round = 0; round < 2; round++) for (const way of [1, -1]) for (let k = 0; k < top; k++) {
      const y = way > 0 ? k : top - 1 - k, up = y + 1 < LAYERS ? A : 0, down = y > 0 ? A : 0;
      for (let j = 1; j < S - 1; j++) { const z = way > 0 ? j : S - 1 - j;
        for (let i = 1, at = way > 0 ? 1 + S * (z + S * y) : S - 2 + S * (z + S * y); i < S - 1; i++, at += way) {
          const p = pass[at]; if (p === 0) continue;
          let m = light[at - 1]; let v = light[at + 1]; if (v > m) m = v; v = light[at - S]; if (v > m) m = v; v = light[at + S]; if (v > m) m = v; v = light[at + up]; if (v > m) m = v; v = light[at - down]; if (v > m) m = v;
          m *= SPREAD * p; if (m > light[at]) light[at] = m;
        } }
      if (k & 1) yield;
    }
    }
    // 4. The lamps.
    const near = this.gather(lamps, ox, oz), end = Math.min(LAYERS, top + 16) * A;
    if (near.length) { this.rgb.fill(0, 0, end * 3); yield; this.vec.fill(0, 0, end * 3); yield; for (const lamp of near) { this.spread(lamp, ox, oz); yield; } yield* this.soften(near); }
    // 5. Into the textures.
    const { sky, lamp: lampOut, dir } = out, { rgb, vec } = this;
    for (let y = 0; y < LAYERS; y++) {
      for (let z = 0; z < S; z++) for (let x = 0; x < S; x++) {
        const at = x + S * (z + S * y), o = at * 4; let l = light[at]; const solid = !air[at];
        if (fill[at]) l = Math.max(y + 1 < LAYERS ? light[at + A] : 1, x ? light[at - 1] : 0, x < S - 1 ? light[at + 1] : 0, z ? light[at - S] : 0, z < S - 1 ? light[at + S] : 0) * .95;
        sky[o] = solid ? 0 : byte(Math.sqrt(l));
        // Which way the sky light comes from: towards the brighter neighbour (a solid one says nothing).
        let gx = 0, gz = 0;
        if (!solid && y < top && l < .98 && x > 0 && x < S - 1 && z > 0 && z < S - 1) {
          const e = pass[at + 1] ? light[at + 1] : l, w = pass[at - 1] ? light[at - 1] : l, s = pass[at + S] ? light[at + S] : l, n = pass[at - S] ? light[at - S] : l, k = 1.6 / (l + .04);
          gx = (e - w) * k; gz = (s - n) * k; const len = Math.hypot(gx, gz); if (len > 1) { gx /= len; gz /= len; }
        }
        sky[o + 1] = byte((solid ? 0 : air[at]) * (gx * .5 + .5)); sky[o + 2] = byte((solid ? 0 : air[at]) * (gz * .5 + .5)); sky[o + 3] = solid ? 0 : 255;
        if (!near.length) continue;
        const a = at * 3;
        let r = 0, g = 0, b = 0, vx = 0, vy = 0, vz = 0;
        if (!solid && at < end) { let from = a; if (fill[at] && y + 1 < LAYERS) from = (at + A) * 3;
          r = rgb[from]; g = rgb[from + 1]; b = rgb[from + 2]; const sum = r + g + b; if (sum > 1e-5) { vx = vec[from] / sum; vy = vec[from + 1] / sum; vz = vec[from + 2] / sum; } }
        lampOut[o] = byte(Math.sqrt(r / LAMP_RANGE)); lampOut[o + 1] = byte(Math.sqrt(g / LAMP_RANGE)); lampOut[o + 2] = byte(Math.sqrt(b / LAMP_RANGE)); lampOut[o + 3] = 255;
        dir[o] = byte(vx * .5 + .5); dir[o + 1] = byte(vy * .5 + .5); dir[o + 2] = byte(vz * .5 + .5); dir[o + 3] = 255;
      }
      if (y & 1) yield;
    }
    out.ox = ox; out.oz = oz; out.lamps = near.length; this.builtAt = `${ox},${oz}`;
  }

  /** The lamps that reach the square: near ones first, and a lake of lava's gathered into one lamp per 3 blocks. */
  gather(lamps, ox, oz) {
    const S = this.size, all = [];
    if (lamps?.values) for (const sources of lamps.values()) for (const s of sources) {
      const x = s.position.x - ox, z = s.position.z - oz; if (x < -14 || z < -14 || x > S + 14 || z > S + 14 || !(s.level > 0)) continue;
      const c = typeof s.color === 'number' ? s.color : 0xffc477, lin = v => { v = (v & 255) / 255; return v * v * (v * .3 + .7); };
      // The game's lamp colours are deep, made for a light that is added to a grey fill; alone they would drown every colour
      // in the room, so they are taken part of the way to white, as an eye used to lamplight sees them.
      const r = lin(c >> 16), g = lin(c >> 8), b = lin(c), white = Math.max(r, g, b) * PALER; all.push({ x, y: s.position.y, z, level: s.level, r: r * (1 - PALER) + white, g: g * (1 - PALER) + white * .84, b: b * (1 - PALER) + white * .60, power: 1 });
    }
    let list = all;
    if (all.length > 48) {
      const cells = new Map();
      for (const l of all) { const key = `${Math.floor(l.x / 3)},${Math.floor(l.y / 3)},${Math.floor(l.z / 3)},${l.r.toFixed(1)}${l.g.toFixed(1)}${l.b.toFixed(1)}`; const c = cells.get(key);
        if (!c) cells.set(key, { ...l, n: 1 }); else { c.n++; if (l.level > c.level) c.level = l.level; c.power = Math.min(2.2, 1 + (c.n - 1) * .25); } }
      list = [...cells.values()];
    }
    const h = S / 2, d = l => (l.x - h) ** 2 + (l.z - h) ** 2;
    return list.sort((a, b) => d(a) - d(b)).slice(0, MAX_LAMPS);
  }

  /** One lamp's light into the square: outwards from it, each block seeing the lamp as well as those before it do. */
  spread(lamp, ox, oz) {
    const S = this.size, A = S * S, { pass, rgb, vec } = this, R = Math.min(14, Math.max(2, Math.round(lamp.level * .95))), D = R + 1;
    const cx = Math.floor(lamp.x), cy = Math.floor(lamp.y), cz = Math.floor(lamp.z);
    const sees = this.sees ??= new Float32Array(16 * 16 * 16), bends = this.bends ??= new Float32Array(16 * 16 * 16);
    const gain = lamp.power * Math.pow(lamp.level / 15, 1.2) * 3.4;
    for (let octant = 0; octant < 8; octant++) {
      const sx = octant & 1 ? -1 : 1, sy = octant & 2 ? -1 : 1, sz = octant & 4 ? -1 : 1;
      for (let j = 0; j < D; j++) { const y = cy + sy * j; if (y < 0 || y >= LAYERS) { for (let q = 0; q < 256; q++) sees[j * 256 + q] = bends[j * 256 + q] = 0; continue; }
        for (let k = 0; k < D; k++) for (let i = 0; i < D; i++) {
          const at = j * 256 + k * 16 + i;
          if (i * i + j * j + k * k > R * R + R) { sees[at] = bends[at] = 0; continue; }
          const x = cx + sx * i, z = cz + sz * k, inside = x >= 0 && z >= 0 && x < S && z < S, v = inside ? x + S * (z + S * y) : -1, p = inside ? pass[v] : 1;
          let see = 1, bend = 1;
          if (i || j || k) {
            const n = i + j + k, a = i ? sees[at - 1] : 0, b = j ? sees[at - 256] : 0, c = k ? sees[at - 16] : 0;
            see = (a * i + b * j + c * k) / n;
            bend = Math.max(i ? bends[at - 1] : 0, j ? bends[at - 256] : 0, k ? bends[at - 16] : 0) * (.9 + .1 * see);
            sees[at] = see * p; bends[at] = bend * p; if (p === 0) continue;
          } else { sees[at] = bends[at] = 1; }
          // The planes between octants belong to one of them.
          if (!inside || (i === 0 && sx < 0) || (j === 0 && sy < 0) || (k === 0 && sz < 0)) continue;
          const dx = lamp.x - x - .5, dy = lamp.y - y - .5, dz = lamp.z - z - .5, d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2), edge = 1 - d / (R + .5); if (edge <= 0) continue;
          const e = gain * edge * edge / (1 + .32 * d2), straight = see * .82, all = e * (straight + bend * .18), a3 = v * 3;
          const r = lamp.r * all, g = lamp.g * all, b = lamp.b * all; rgb[a3] += r; rgb[a3 + 1] += g; rgb[a3 + 2] += b;
          const w = (r + g + b) * (straight / (straight + bend * .18 + 1e-6)) / Math.max(d, .6); vec[a3] += dx * w; vec[a3 + 1] += dy * w; vec[a3 + 2] += dz * w;
        } }
    }
  }

  /** What the lit walls give back: a share of the lamps' light into the blocks beside, so that no shadow is black. */
  * soften(near) {
    const S = this.size, A = S * S, { pass, rgb } = this, KEEP = .60; let x0 = S, x1 = 0, y0 = LAYERS, y1 = 0, z0 = S, z1 = 0;
    for (const l of near) { const r = l.level * .95 + 2; x0 = Math.min(x0, l.x - r); x1 = Math.max(x1, l.x + r); y0 = Math.min(y0, l.y - r); y1 = Math.max(y1, l.y + r); z0 = Math.min(z0, l.z - r); z1 = Math.max(z1, l.z + r); }
    x0 = Math.max(1, Math.floor(x0)); z0 = Math.max(1, Math.floor(z0)); y0 = Math.max(1, Math.floor(y0)); x1 = Math.min(S - 2, Math.ceil(x1)); z1 = Math.min(S - 2, Math.ceil(z1)); y1 = Math.min(LAYERS - 2, Math.ceil(y1));
    for (const way of [1, -1]) for (let y = way > 0 ? y0 : y1; way > 0 ? y <= y1 : y >= y0; y += way) {
      for (let z = way > 0 ? z0 : z1; way > 0 ? z <= z1 : z >= z0; z += way) for (let x = way > 0 ? x0 : x1, at = x + S * (z + S * y); way > 0 ? x <= x1 : x >= x0; x += way, at += way) {
        if (pass[at] === 0) continue; const o = at * 3; let best = 0, from = -1;
        for (const n of [at - way, at - way * S, at - way * A]) { const v = rgb[n * 3] + rgb[n * 3 + 1] + rgb[n * 3 + 2]; if (v > best) { best = v; from = n * 3; } }
        if (from >= 0 && best * KEEP > rgb[o] + rgb[o + 1] + rgb[o + 2]) { rgb[o] = rgb[from] * KEEP; rgb[o + 1] = rgb[from + 1] * KEEP; rgb[o + 2] = rgb[from + 2] * KEEP; }
      }
      if (y & 1) yield;
    }
  }

  /** The light at a point, as the shader would read it (nearest block): for the eye's adaptation, and for tests. */
  at(x, y, z) {
    const f = this.front, S = this.size, i = Math.floor(x - f.ox), k = Math.floor(z - f.oz), j = Math.floor(y);
    if (!this.ready || i < 0 || k < 0 || i >= S || k >= S || j < 0 || j >= LAYERS) return { sky: 1, r: 0, g: 0, b: 0, air: 1, dir: [0, 0, 0] };
    const o = this.index(i, j, k) * 4, sq = (v, m) => (v / 255) ** 2 * m;
    return { sky: sq(f.sky[o], 1), air: f.sky[o + 3] / 255, r: f.lamps ? sq(f.lamp[o], LAMP_RANGE) : 0, g: f.lamps ? sq(f.lamp[o + 1], LAMP_RANGE) : 0, b: f.lamps ? sq(f.lamp[o + 2], LAMP_RANGE) : 0, dir: [f.dir[o] / 127.5 - 1, f.dir[o + 1] / 127.5 - 1, f.dir[o + 2] / 127.5 - 1] };
  }
}

function now() { return globalThis.performance?.now?.() ?? Date.now(); }
