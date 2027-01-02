// The set of the CATAPULT skill test (opus): a plain closed by hills, and a white walled city in three rings, all of it the
// game's own blocks in one authored world. The four places that break are built whole; carveBreaks() then takes their
// blocks out, runs their fall (cineCatapultOpusBreak.js), meshes the broken chunks beside the whole ones and puts the
// blocks back, so the film swaps one set of chunks for the other on the frame of each hit.
// North is -z. The front wall's face is the plane z = -104; the engines are at z = +46.
import { BLOCKS as B } from '../../blocks.js';
import { rand } from '../claudeStage.js';
import { crater, breakWall, hanging, cellKey } from '../cineCatapultOpusBreak.js';

export const GY = 3, CHUNKS = 14, FRONT = -104, ENGINE_Z = 46;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const vnoise = (x, z, s) => { const x0 = Math.floor(x), z0 = Math.floor(z), u = smooth(0, 1, x - x0), w = smooth(0, 1, z - z0), h = (a, b) => rand(a, b, s); return (h(x0, z0) * (1 - u) + h(x0 + 1, z0) * u) * (1 - w) + (h(x0, z0 + 1) * (1 - u) + h(x0 + 1, z0 + 1) * u) * w; };
/** The outer faces of the ring wall and of the podium behind the street. */
export const f1 = x => FRONT - Math.floor(Math.max(0, Math.abs(x + .5) - 68) ** 2 / 1444 * 34);
export const f2 = x => -128 - Math.floor(Math.max(0, Math.abs(x + .5) - 68) ** 2 / 1444 * 26);
export const TOWERS = { west: { x: -36, z: -107, r: 7, h: 36 }, east: { x: 36, z: -107, r: 7, h: 36 } };
export const BASTION = { x: 58, z: -142, r: 13, y: GY + 46 };

/** The land's top block at a column: the flat plain, hills to the west, south and east, the mountain behind the city. */
export function landTop(x, z) {
  const side = smooth(126, 214, Math.abs(x)), south = smooth(172, 226, z), north = smooth(-176, -216, z), spur = z < -40 ? smooth(108, 134, Math.abs(x)) * smooth(-60, -110, z) : 0;
  const ridge = .5 * vnoise(x / 34, z / 34, 5) + .32 * vnoise(x / 13, z / 13, 6) + .18 * vnoise(x / 5, z / 5, 7);
  const k = Math.max(side * .86, south, north * 1.12, spur * .8); if (k <= 0) return GY - 1;
  return Math.min(61, Math.round(GY - 1 + k * (15 + 46 * ridge)));
}

/** The plain's colour: the ground's own blocks under a wash of dry straw and trodden earth (vertex colours, smooth over the
 *  blocks' joints), darker where thousands stand; the hills darker and duller, as under a storm. Call before the land is merged. */
export function washGround(meshes) {
  const straw = [.56, .545, .52], earth = [.42, .39, .36], ash = [.52, .50, .46], hill = [.50, .52, .50];
  for (const m of meshes) { const g = m.geometry, p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color; if (!c || !p) continue; m.updateMatrixWorld(true); const e = m.matrixWorld.elements;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + e[12], y = p.getY(i) + e[13], z = p.getZ(i) + e[14]; if (z < -99 && Math.abs(x) < 116) continue; let k;
      if (y > GY + .01) k = hill; else { if (n && n.getY(i) < .5) continue; const a = vnoise(x / 17, z / 17, 21), b = vnoise(x / 5.5, z / 5.5, 22), w = smooth(.35, .7, a * .7 + b * .3), d = smooth(.55, .8, vnoise(x / 8, z / 8, 23)) * .6; k = straw.map((v, j) => (v * w + earth[j] * (1 - w)) * (1 - d) + ash[j] * d); }
      c.setXYZ(i, c.getX(i) * k[0], c.getY(i) * k[1], c.getZ(i) * k[2]); }
    c.needsUpdate = true; }
}

export function buildSet(stage) {
  const { world } = stage, L = CHUNKS * 16;
  let ck = null, cx0 = 1e9, cz0 = 1e9;
  const put = (x, y, z, id) => { const cx = x >> 4, cz = z >> 4; if (cx !== cx0 || cz !== cz0) { ck = world.getChunk(cx, cz); cx0 = cx; cz0 = cz; } ck?.setVoxel(x & 15, y, z & 15, id); };
  const get = (x, y, z) => { const cx = x >> 4, cz = z >> 4; if (cx !== cx0 || cz !== cz0) { ck = world.getChunk(cx, cz); cx0 = cx; cz0 = cz; } return y < 0 || y > 63 ? 0 : ck?.getVoxel(x & 15, y, z & 15) ?? 0; };
  const box = (x0, y0, z0, x1, y1, z1, id) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) put(x, y, z, typeof id === 'function' ? id(x, y, z) : id); };

  // ---------------------------------------------------------------- the land
  for (let x = -L; x < L + 16; x++) for (let z = -L; z < L + 16; z++) {
    const top = landTop(x, z), n = vnoise(x / 11, z / 11, 2), m = vnoise(x / 4.5, z / 4.5, 3), hill = top > GY + 1;
    const steep = hill && Math.max(Math.abs(landTop(x + 1, z) - top), Math.abs(landTop(x, z + 1) - top)) > 1;
    let id = B.DIRT;
    if (hill) id = steep || top > 22 + n * 14 ? (m > .62 ? B.TUFF : m < .2 ? B.COBBLESTONE : B.STONE) : n > .26 ? B.GRASS : B.COARSE_DIRT;
    else if (z < -128 + 24) id = B.SMOOTH_STONE;
    else { // the trodden plain: bare earth, worn paths, gravel, and what is left of the grass near the wall
      const green = smooth(-30, -100, z) * .5 + smooth(96, 130, Math.abs(x)) * .5;
      const j = n + (m - .5) * .5 + (rand(x, z, 8) - .5) * .16; id = n < green ? B.GRASS : (j > .7 && m > .45) || j < .2 ? B.GRAVEL : B.SAND;
    }
    for (let y = Math.max(0, hill ? top - 6 : 0); y < top; y++) put(x, y, z, hill && y > top - 6 && !steep ? B.DIRT : B.STONE);
    put(x, top, z, id);
  }

  // ---------------------------------------------------------------- the city
  // dressed white stone in courses: ashlars two blocks long, each of one of four whites, greyer toward the ground
  const W = (x, y, z) => { const c = y & 1, r = rand(((x + c) >> 1) * 3 + y * 7, ((z + c) >> 1) * 5 - y, 9), low = Math.max(0, 1 - (y - GY) / 13) * .22; return r < low ? B.POLISHED_DIORITE : r < .5 ? B.QUARTZ_BLOCK : r < .985 ? B.QUARTZ_BRICKS : B.POLISHED_DIORITE; };
  const TRIM = B.QUARTZ_BRICKS, FOOT = (x, y, z) => (rand(x, z * 3 + y, 4) < .3 ? B.POLISHED_ANDESITE : B.STONE_BRICKS), CORE = B.COBBLESTONE, DARK = B.COBBLED_DEEPSLATE;
  const pave = (x, z) => (rand(x >> 1, z >> 1, 12) < .3 ? B.POLISHED_DIORITE : rand(x, z, 13) < .1 ? B.POLISHED_ANDESITE : B.SMOOTH_STONE);
  // the ring wall: a battered foot, a band, a walk on corbels, merlons
  const X = 112;
  for (let x = -X; x <= X; x++) {
    const f = f1(x), g = f2(x);
    for (let z = f - 5; z < f; z++) for (let y = GY; y < GY + 24; y++) put(x, y, z, z === f - 1 || z === f - 5 ? (y < GY + 3 ? FOOT(x, y, z) : y === GY + 9 || y === GY + 23 ? TRIM : W(x, y, z)) : CORE);
    for (let y = GY; y < GY + 3 - 0; y++) put(x, y, f, y < GY + 2 || x % 3 ? FOOT(x, y, f) : 0);
    if (x % 2 === 0) put(x, GY + 21, f, TRIM); put(x, GY + 22, f, W(x, 1, f)); put(x, GY + 23, f, TRIM);
    if (((x % 5) + 5) % 5 < 3) { put(x, GY + 24, f, W(x, 2, f)); put(x, GY + 25, f, TRIM); } else put(x, GY + 24, f, TRIM);
    if (((x % 9) + 9) % 9 === 4 && Math.abs(x) > 14) for (let y = GY + 13; y < GY + 17; y++) put(x, y, f - 1, B.BLACK_CONCRETE);
    // buttresses: two steps deep at the foot
    if (((x % 14) + 14) % 14 < 2 && Math.abs(x) > 15) for (let y = GY; y < GY + 19; y++) for (let z = f; z <= f + (y < GY + 9 ? 1 : 0); z++) put(x, y, z, y < GY + 2 ? FOOT(x, y, z) : y === GY + 8 || y === GY + 18 ? TRIM : W(x, y, z));
    // the street, and the podium the upper city stands on (an arcade of blind arches along its face)
    for (let z = g; z < f - 5; z++) put(x, GY - 1, z, pave(x, z));
    const a = ((x % 8) + 8) % 8, blind = a > 1 && a < 7 && Math.abs(x) > 46;
    for (let z = g - 6; z < g; z++) for (let y = GY; y < GY + 20; y++) put(x, y, z, z === g - 1 ? (y < GY + 2 ? FOOT(x, y, z) : y === GY + 12 || y === GY + 19 ? TRIM : blind && y < GY + 8 - Math.abs(a - 4) * (Math.abs(a - 4) > 1 ? 1 : 0) ? B.AIR : W(x, y, z)) : z === g - 2 ? (blind ? B.SMOOTH_STONE : W(x, y, z)) : CORE);
    for (let z = -182; z < g - 6; z++) for (let y = GY + 17; y < GY + 20; y++) put(x, y, z, y === GY + 19 ? pave(x, z) : CORE);
    for (let z = g - 6; z < g; z++) put(x, GY + 19, z, z === g - 1 ? TRIM : pave(x, z));
    put(x, GY + 20, g - 1, x % 2 ? TRIM : W(x, 3, g)); put(x, GY + 21, g - 1, TRIM);
    // the second wall
    const h = g - 12; for (let z = h - 4; z < h; z++) for (let y = GY + 20; y < GY + 34; y++) put(x, y, z, z === h - 1 ? (y === GY + 33 || y === GY + 26 ? TRIM : W(x, y, z)) : CORE);
    if (((x % 5) + 5) % 5 < 3) { put(x, GY + 34, h - 1, W(x, 5, h)); put(x, GY + 35, h - 1, TRIM); } else put(x, GY + 34, h - 1, TRIM);
  }
  /** A round tower: a white skin two blocks thick over a dark inside with plank floors, a crown on corbels; or a cone. */
  const tower = (cx, cz, R, base, h, { roof = 'crown', slits = 6, floors = 8 } = {}) => {
    const top = base + h;
    for (let x = Math.floor(cx - R - 2); x <= cx + R + 2; x++) for (let z = Math.floor(cz - R - 2); z <= cz + R + 2; z++) {
      const d = Math.hypot(x + .5 - cx, z + .5 - cz), a = Math.atan2(x + .5 - cx, z + .5 - cz);
      if (d > R + 1.3) continue;
      for (let y = base; y < top; y++) {
        if (d <= R) {
          const slit = slits && d > R - 1.2 && ((a / Math.PI / 2 * slits) % 1 + 1) % 1 < .5 / R && (y - base) % 9 > 4 && (y - base) % 9 < 8 && y < top - 7;
          put(x, y, z, d > R - 1.2 ? (slit ? B.BLACK_CONCRETE : y < base + 3 ? FOOT(x, y, z) : y === base + 12 || y === top - 9 ? TRIM : W(x, y, z)) : d > R - 2.3 ? DARK : (y - base) % floors === floors - 1 || y >= top - 1 ? B.DARK_OAK_PLANKS : B.AIR);
        } else if (y < base + 3) put(x, y, z, FOOT(x, y, z));
        else if (y > top - 5) { if (y > top - 4 || Math.floor(a * R * .7) % 2 === 0) put(x, y, z, y === top - 1 ? TRIM : W(x, y, z)); }
      }
      if (roof === 'crown') { if (d <= R + 1.3 && d > R - .4) { const m = ((Math.floor((a / Math.PI + 1) * Math.round(R * 1.3)) % 2) + 2) % 2; put(x, top, z, m ? W(x, top, z) : TRIM); if (m) { put(x, top + 1, z, W(x, top, z)); put(x, top + 2, z, TRIM); } } else if (d <= R) put(x, top - 1, z, B.SMOOTH_STONE); }
      else for (let i = 0; i < Math.round(R * 1.9); i++) if (d <= R + 1.2 - i / 1.9 && top + i < 63) put(x, top + i, z, B.DARK_PRISMARINE ?? DARK);
    }
  };
  tower(TOWERS.west.x, TOWERS.west.z, 7, GY, 36); tower(TOWERS.east.x, TOWERS.east.z, 7, GY, 36);
  for (const s of [-1, 1]) { tower(s * 68, -108, 7, GY, 34); tower(s * 100, -128, 7, GY, 37); tower(s * 24, -142, 5, GY + 20, 27); tower(s * 86, -152, 6, GY + 20, 28); }
  // the gatehouse: two half towers and a tall round-headed way between them, open to the street, its leaves shut
  // (the way between the towers is low: what flies at the palace balcony passes over it with a metre to spare)
  const gateTop = x => (x < -7 || x > 6 ? GY + 26 : GY + 22);
  box(-12, GY, -112, 11, GY + 26, -103, (x, y, z) => (y > gateTop(x) ? B.AIR : z === -103 || z === -112 || x === -12 || x === 11 || (y > GY + 22 && (x === -8 || x === 7)) ? (y < GY + 3 ? FOOT(x, y, z) : y === GY + 14 || y === gateTop(x) ? TRIM : W(x, y, z)) : y === gateTop(x) ? B.SMOOTH_STONE : CORE));
  for (let x = -12; x <= 11; x++) for (const z of [-103, -112]) { const y = gateTop(x) + 1; if ((x + 12) % 4 < 2) { put(x, y, z, W(x, 1, z)); put(x, y + 1, z, TRIM); } else put(x, y, z, TRIM); }
  const arch = (x, y, half, spring) => { const d = Math.abs(x + .5); return d < half && (y < GY + spring || Math.hypot(d, y - GY - spring + .5) < half); };
  for (let x = -5; x <= 4; x++) for (let y = GY; y < GY + 13; y++) { const inside = arch(x, y, 4, 6); for (let z = -112; z <= -103; z++) if (inside) put(x, y, z, z === -104 ? (y === GY + 5 ? B.IRON_BLOCK ?? B.DARK_OAK_PLANKS : B.DARK_OAK_PLANKS) : B.AIR); else if (arch(x, y, 5, 6) && (z === -103 || z === -112)) put(x, y, z, TRIM); }
  // the palace over the gate: three great arches, a balcony on corbels, a gallery of four round-headed windows, a crowned front
  const PF = -126; // its face is the plane z = -126 + 1 => blocks at z = -126
  box(-14, GY, -150, 13, GY + 43, PF, (x, y, z) => (z === PF || x === -14 || x === 13 ? (y < GY + 2 ? FOOT(x, y, z) : y === GY + 12 || y === GY + 30 || y === GY + 43 ? TRIM : W(x, y, z)) : z > PF - 3 ? CORE : y % 11 === 0 ? CORE : B.AIR));
  for (const c of [-9, 0, 9]) for (let x = c - 3; x < c + 3; x++) for (let y = GY; y < GY + 11; y++) { const d = Math.abs(x + .5 - c); if (d < 3 && (y < GY + 7 || Math.hypot(d, y - GY - 6.5) < 3)) for (let z = PF - 3; z <= PF; z++) put(x, y, z, z === PF - 3 ? DARK : B.AIR); }
  for (let x = -12; x <= 11; x++) { // balcony: floor, corbels, balusters and rail
    for (let z = PF + 1; z <= PF + 4; z++) { put(x, GY + 18, z, W(x, 0, z)); put(x, GY + 19, z, z === PF + 4 ? TRIM : B.SMOOTH_STONE); }
    if (((x + 12) % 6) < 2) { for (let z = PF + 1; z <= PF + 3; z++) put(x, GY + 17, z, TRIM); for (let z = PF + 1; z <= PF + 2; z++) put(x, GY + 16, z, W(x, 0, z)); put(x, GY + 15, PF + 1, TRIM); }
    put(x, GY + 20, PF + 4, x % 2 === 0 ? TRIM : B.AIR); put(x, GY + 21, PF + 4, B.SMOOTH_STONE);
  }
  for (const x of [-12, 11]) for (let z = PF + 1; z <= PF + 4; z++) { put(x, GY + 20, z, TRIM); put(x, GY + 21, z, B.SMOOTH_STONE); }
  box(-12, GY + 20, PF - 7, 11, GY + 28, PF - 2, B.AIR); box(-12, GY + 19, PF - 7, 11, GY + 19, PF, B.SMOOTH_STONE); box(-13, GY + 20, PF - 8, 12, GY + 28, PF - 8, DARK); // the gallery behind the windows
  const WINDOWS = [-9, -3, 3, 9];
  for (const c of WINDOWS) for (let x = c - 2; x < c + 2; x++) for (let y = GY + 20; y < GY + 29; y++) { const d = Math.abs(x + .5 - c); if (y < GY + 25 || Math.hypot(d, y - GY - 24.5) < 2.1) for (let z = PF - 2; z <= PF; z++) put(x, y, z, B.AIR); else if (Math.hypot(d, y - GY - 24.5) < 3.1) put(x, y, PF, TRIM); }
  for (const c of WINDOWS) for (let x = c - 2; x < c + 2; x++) for (let z = PF - 2; z < PF; z++) put(x, GY + 20, z, TRIM); // a step up to each window
  for (const c of [-10, -5, 0, 5, 10]) for (let y = GY + 34; y < GY + 39; y++) put(c - (c > 0 ? 1 : 0), y, PF, B.BLACK_CONCRETE);
  for (let x = -14; x <= 13; x++) { put(x, GY + 43, PF + 1, TRIM); if ((x + 14) % 4 < 2) { put(x, GY + 44, PF + 1, W(x, 0, 0)); put(x, GY + 45, PF + 1, TRIM); } else put(x, GY + 44, PF + 1, TRIM); }
  // the keep above it all
  box(-30, GY + 20, -178, 29, GY + 47, -156, (x, y, z) => (z === -156 || x === -30 || x === 29 ? (y === GY + 47 || y === GY + 38 ? TRIM : (x % 7 === 3 && y % 12 > 7 ? B.BLACK_CONCRETE : W(x, y, z))) : z > -160 ? CORE : B.AIR));
  box(-30, GY + 47, -178, 29, GY + 47, -156, B.SMOOTH_STONE);
  for (let x = -30; x <= 29; x++) if (((x + 30) % 4) < 2) { put(x, GY + 48, -156, W(x, 1, 1)); put(x, GY + 49, -156, TRIM); }
  tower(-30, -160, 5, GY + 20, 30, { roof: 'cone' }); tower(30, -160, 5, GY + 20, 30, { roof: 'cone' }); tower(0, -164, 7, GY + 40, 14, {});
  // houses along the terrace, and what rises behind the second wall: a skyline of many roofs
  /** A white house: x0..x1 across, its face at z = zf, round-headed windows in each storey, a roof: 'dome' | 'gable' | 'flat'. */
  const house = (x0, x1, zf, d, base, h, roof) => {
    const w = x1 - x0, mid = (x0 + x1) / 2; box(x0, base, zf - d, x1, base + h, zf, (x, y, z) => (x === x0 || x === x1 || z === zf || z === zf - d ? (y === base + h || (y - base) % 7 === 6 ? TRIM : W(x, y, z)) : y === base + h ? B.SMOOTH_STONE : CORE));
    for (let s = 0; s * 7 + 5 < h; s++) for (let x = x0 + 2; x < x1 - 1; x += 3) for (let y = 1; y < 5; y++) { put(x, base + s * 7 + y, zf, y === 4 ? TRIM : B.BLACK_CONCRETE); }
    const top = base + h + 1;
    if (roof === 'gable') for (let i = 0; i <= w / 2; i++) for (let x = x0 - 1 + i; x <= x1 + 1 - i; x++) for (const z of [zf + 1, ...Array(d + 1).keys()].map((q, k) => (k ? zf - q : q))) if (x < x0 + i || x > x1 - i || z >= zf) put(x, Math.min(62, top + i), z, z >= zf && x > x0 - 1 + i && x < x1 + 1 - i ? W(x, i, z) : B.POLISHED_ANDESITE);
    if (roof === 'dome') { const R = Math.min(w, d) / 2 + .4, cz = zf - d / 2; for (let x = x0; x <= x1; x++) for (let z = zf - d; z <= zf; z++) for (let y = 0; y < R + 2; y++) { const q = Math.hypot(x - mid, Math.max(0, y - 1), z - cz); if (q <= R && q > R - 1.5) put(x, Math.min(62, top + y), z, y < 1 ? TRIM : B.SMOOTH_STONE); } }
    if (roof === 'flat') for (let x = x0; x <= x1; x++) if ((x - x0) % 3 < 2) put(x, top, zf, TRIM);
  };
  for (const [x0, w, h, d, roof] of [[-108, 9, 9, 6, 'dome'], [-97, 7, 14, 6, 'gable'], [-88, 10, 7, 6, 'flat'], [-76, 7, 12, 6, 'dome'], [-66, 9, 8, 6, 'gable'], [-55, 6, 16, 5, 'dome'], [-47, 8, 10, 6, 'gable'], [-37, 5, 14, 5, 'dome'], [33, 8, 11, 6, 'gable'], [75, 8, 13, 6, 'dome'], [92, 7, 9, 6, 'gable'], [101, 8, 13, 6, 'dome']]) house(x0, x0 + w, f2(x0 + (w >> 1)) - 7, d, GY + 20, h, roof);
  for (const [x0, w, h, d, z, roof] of [[-102, 10, 26, 8, -186, 'gable'], [-84, 9, 31, 8, -166, 'dome'], [-70, 11, 24, 9, -156, 'gable'], [-56, 8, 32, 8, -160, 'dome'], [-45, 10, 26, 8, -154, 'gable'], [36, 9, 27, 8, -160, 'dome'], [74, 10, 24, 8, -164, 'gable'], [92, 9, 29, 8, -178, 'dome']]) house(x0, x0 + w, z, d, GY + 20, h, roof);
  // the front beside the struck tower: a square keep with an arcaded gallery and a dome, an oriel turret, a turret to the west
  box(-27, GY, -112, -18, GY + 43, -102, (x, y, z) => { const e = x === -27 || x === -18 || z === -112 || z === -102; if (!e) return y === GY + 43 ? B.SMOOTH_STONE : CORE; const a = (x + 27) % 3, b = (z + 112) % 3; if (y >= GY + 31 && y < GY + 37 && (z === -102 ? a !== 0 : b !== 0)) return y === GY + 36 ? TRIM : B.BLACK_CONCRETE; return y < GY + 3 ? FOOT(x, y, z) : y === GY + 14 || y === GY + 29 || y === GY + 38 || y === GY + 43 ? TRIM : W(x, y, z); });
  for (let x = -28; x <= -17; x++) for (const z of [-101, -113]) { put(x, GY + 30, z, TRIM); if (x % 2) put(x, GY + 29, z, W(x, 1, z)); put(x, GY + 42, z, TRIM); if (((x % 3) + 3) % 3) put(x, GY + 43, z, W(x, 2, z)); }
  for (let z = -112; z <= -102; z++) for (const x of [-28, -17]) { put(x, GY + 30, z, TRIM); put(x, GY + 42, z, TRIM); if (((z % 3) + 3) % 3) put(x, GY + 43, z, W(x, 2, z)); }
  const domed = (cx, cz, R, y0, h, tip = 0) => { for (let x = Math.floor(cx - R - 1); x <= cx + R + 1; x++) for (let z = Math.floor(cz - R - 1); z <= cz + R + 1; z++) { const d = Math.hypot(x + .5 - cx, z + .5 - cz), a = Math.atan2(x + .5 - cx, z + .5 - cz); if (d > R + .9) continue; for (let y = 0; y < h; y++) if (d <= R) put(x, y0 + y, z, d > R - 1.3 && y > h - 6 && y < h - 2 && Math.floor((a / Math.PI + 1) * 4) % 2 ? B.BLACK_CONCRETE : y === h - 1 || y === h - 7 ? TRIM : W(x, y0 + y, z)); else if (y === h - 1) put(x, y0 + y, z, TRIM);
    for (let y = 0; y <= R; y++) if (Math.hypot(d, y) <= R + .2) put(x, y0 + h + y, z, B.POLISHED_ANDESITE); } for (let y = 0; y < tip; y++) put(Math.floor(cx), Math.min(62, y0 + h + Math.ceil(R) + y), Math.floor(cz), TRIM); };
  domed(-22, -107, 3.4, GY + 44, 6, 2); domed(-15, -103, 2.4, GY + 13, 17, 2); for (const [q, r] of [[1, 1.9], [2, 1.2]]) for (let x = -18; x <= -12; x++) for (let z = -105; z <= -101; z++) if (Math.hypot(x + .5 + 15, z + .5 + 103) < r) put(x, GY + 13 - q, z, TRIM);
  domed(-50, -106, 3.2, GY, 33, 2); domed(18, -106, 3.4, GY, 35, 2);
  // blind arches and windows on the gatehouse, and two domed chapels at the wall's foot
  for (const s of [-1, 1]) for (const [y0, h] of [[GY + 4, 6], [GY + 16, 6]]) { const cx = s < 0 ? -10 : 9; for (let x = cx - 1; x <= cx + 1; x++) for (let y = y0; y < y0 + h; y++) { const top = y === y0 + h - 1; if (top && x !== cx) continue; put(x, y, -103, B.STONE_BRICKS); } put(cx, y0 + h, -103, TRIM); for (let z = -110; z <= -105; z += 5) for (let q = 0; q < 2; q++) for (let y = y0; y < y0 + h - q; y++) put(s < 0 ? -12 : 11, y, z + q, y0 > GY + 9 ? B.BLACK_CONCRETE : B.STONE_BRICKS); }
  for (let x = -27; x <= -18; x++) for (let y = GY + 5; y < GY + 12; y++) { const a = (x + 27) % 5; if (a > 0 && a < 4 && (y < GY + 11 || a === 2)) put(x, y, -102, B.STONE_BRICKS); }
  for (const x of [-25, -22, -20]) for (let y = GY + 18; y < GY + 22; y++) put(x, y, -102, y === GY + 21 ? TRIM : B.BLACK_CONCRETE);
  domed(-21, -96, 3.6, GY, 8, 1); domed(-46, -95, 3.2, GY, 7, 1); domed(10, -96, 3.4, GY, 8, 1);
  // the bastion of the first shot: a round terrace with a low parapet, paving, a strip of lawn
  { const { x: cx, z: cz, r, y: Y } = BASTION; for (let x = cx - r - 1; x <= cx + r + 1; x++) for (let z = cz - r - 1; z <= cz + r + 1; z++) { const d = Math.hypot(x + .5 - cx, z + .5 - cz); if (d > r + .3) continue;
    for (let y = GY + 20; y < Y; y++) put(x, y, z, d > r - 1 ? (y === Y - 1 || y === GY + 27 ? TRIM : W(x, y, z)) : y === Y - 1 ? (d < 8.1 ? B.GRASS : pave(x, z)) : CORE);
    if (d > r - 1.1) { put(x, Y, z, B.QUARTZ_BLOCK); } else put(x, Y, z, B.AIR); } }

  // ---------------------------------------------------------------- the street's own places (all with z between -128 and -110)
  // the garden of shot 7
  for (let x = -62; x <= -44; x++) { if (x % 6 !== 0) put(x, GY, -124, B.OAK_FENCE); else for (let y = GY; y < GY + 2; y++) put(x, y, -124, TRIM); for (let z = -127; z <= -125; z++) { put(x, GY - 1, z, B.GRASS); const h = rand(x >> 1, z, 3); if (h > .25) put(x, GY, z, B.OAK_LEAVES); if (h > .5) put(x, GY + 1, z, B.AZALEA_LEAVES); if (h > .8) put(x, GY + 2, z, B.OAK_LEAVES); } }
  // the niche of shot 8: a round-headed recess in a plain pale wall
  for (let x = -26; x <= -16; x++) for (let y = GY; y < GY + 12; y++) { put(x, y, -129, y < GY + 1 ? FOOT(x, y, 0) : y === GY + 7 ? TRIM : W(x, y, -129)); const d = Math.abs(x + .5 + 21); if (d < 1.6 && (y < GY + 3 || Math.hypot(d, y - GY - 2.5) < 1.7)) { put(x, y, -129, B.AIR); put(x, y, -130, B.STONE_BRICKS); put(x, y, -131, DARK); } else if (d < 2.6 && Math.hypot(d, Math.max(0, y - GY - 2.5)) < 2.8) put(x, y, -129, TRIM); }
  // the portico of shot 12
  for (let x = 17; x <= 33; x++) { for (let z = -128; z <= -124; z++) { put(x, GY + 8, z, z >= -125 ? W(x, 1, z) : B.DARK_OAK_PLANKS); put(x, GY + 9, z, z >= -124 ? TRIM : B.SMOOTH_STONE); } if ((x - 18) % 6 < 2 && x < 33) for (let z = -125; z <= -124; z++) for (let y = GY; y < GY + 8; y++) put(x, y, z, y === GY || y === GY + 7 ? TRIM : B.QUARTZ_BLOCK); }
  // the house of shots 14 and 15: a door up three steps, a window, a tree in a planter, a heavy cornice on two posts
  box(48, GY, -129, 64, GY + 12, -129, (x, y) => (y === GY ? FOOT(x, y, 1) : y === GY + 6 ? TRIM : W(x, y, 7)));
  for (const x of [53, 54]) for (let y = GY + 1; y < GY + 4; y++) put(x, y, -129, B.DARK_OAK_PLANKS); for (let x = 52; x <= 55; x++) put(x, GY + 4, -129, B.DARK_OAK_LOG);
  box(52, GY, -128, 55, GY, -127, B.STONE_BRICKS); for (const x of [59, 60, 61]) for (let y = GY + 2; y < GY + 5; y++) put(x, y, -129, x === 60 ? B.BLACK_CONCRETE : B.DARK_OAK_PLANKS);
  for (let x = 60; x <= 62; x++) for (let z = -123; z <= -121; z++) put(x, GY, z, x === 61 && z === -122 ? B.DIRT : TRIM);
  for (let y = GY + 1; y < GY + 5; y++) put(61, y, -122, B.OAK_LOG); for (let x = 59; x <= 63; x++) for (let z = -124; z <= -120; z++) for (let y = GY + 4; y < GY + 8; y++) if (Math.abs(x - 61) + Math.abs(z + 122) + Math.max(0, y - GY - 5) < 4 && get(x, y, z) === 0) put(x, y, z, B.OAK_LEAVES);
  for (const x of [49, 63]) for (let y = GY; y < GY + 13; y++) put(x, y, -125, y === GY || y === GY + 12 ? TRIM : B.QUARTZ_BLOCK);
  for (let x = 48; x <= 63; x++) for (let z = -128; z <= -125; z++) for (let y = GY + 13; y < GY + 16; y++) put(x, y, z, y === GY + 13 && z < -126 ? B.AIR : y === GY + 15 ? TRIM : W(x, y, z));
  for (let x = 48; x <= 63; x++) if (x % 3 !== 0) put(x, GY + 16, -125, W(x, 3, 3));
  return { put, get, WINDOWS, PF };
}

/** Where each boulder strikes, and what comes away. `at` is a point a little inside the face. */
export function breakPlans(get) {
  const { west: w, east: e } = TOWERS, sector = (t, az, half, y0, y1, rIn) => { const s = []; for (let x = t.x - 9; x <= t.x + 9; x++) for (let z = t.z - 9; z <= t.z + 9; z++) { const d = Math.hypot(x + .5 - t.x, z + .5 - t.z), a = Math.atan2(x + .5 - t.x, z + .5 - t.z), da = Math.abs(Math.atan2(Math.sin(a - az), Math.cos(a - az))); if (d < rIn || d > t.r + 1.3 || da > half) continue; for (let y = y0; y <= y1; y++) if (get(x, y, z)) s.push([x, y, z]); } return s; };
  const cut = list => list.map(([x, y, z]) => ({ x, y, z, id: get(x, y, z) })).filter(c => c.id), inBox = (x0, y0, z0, x1, y1, z1) => { const s = []; for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) if (get(x, y, z)) s.push([x, y, z]); return s; };
  const azW = 38 * Math.PI / 180, nW = [Math.sin(azW), 0, Math.cos(azW)], hitW = [w.x + nW[0] * w.r, GY + 27.5, w.z + nW[2] * w.r];
  const azE = Math.PI * .97, nE = [Math.sin(azE), 0, Math.cos(azE)];
  const SAFE = [[44.4, 50.8, -125.4, -115.4]]; // [x0, x1, z0, z1]: where shot 15's soldiers and lens are: no piece comes into it
  return {
    // shot 6: the west tower's shoulder, on the side the lens sees; its crown leans out over the hole and follows
    west: { hit: hitW, out: nW, crater: { at: [hitW[0] - nW[0] * 1.3, hitW[1], hitW[2] - nW[2] * 1.3], r: 3.7, seed: 11, above: 1 }, burst: 9,
      sections: [{ list: cut(sector(w, azW + .12, .62, GY + 31, GY + 39, w.r - 2.4)), at: .42, hinge: [w.x + nW[0] * (w.r - .4), GY + 31, w.z + nW[2] * (w.r - .4)], axis: [Math.cos(azW), 0, -Math.sin(azW)], free: .55, kick: .9 }] },
    // shot 11: the pier between the third and fourth windows; the bay over them, and the balcony under it
    balcony: { hit: [5.2, GY + 25.2, -125], out: [0, 0, 1], crater: { at: [5.4, GY + 24.8, -126.2], r: 3.9, seed: 23, above: 1 }, burst: 8.5,
      sections: [
        { list: cut(inBox(-2, GY + 26, -128, 12, GY + 33, -126)), at: .04, hinge: [5.5, GY + 26, -125], axis: [1, 0, 0], free: .26, kick: 2.6, span: [4, 3, 3], max: 18 },
        { list: cut(inBox(-2, GY + 15, -125, 11, GY + 21, -122)), at: .1, hinge: [5, GY + 18, -125], axis: [1, 0, 0], free: .3, kick: 2.0, span: [4, 3, 4], max: 20 }] },
    // shot 13: the east tower's crown, driven inward over the street
    east: { hit: [e.x + .6, GY + 32, e.z + 7], out: nE, crater: { at: [e.x + .3, GY + 32.5, e.z - 5.8], r: 3.6, seed: 31, above: 1 }, burst: 6, wave: 60,
      sections: [{ list: cut(sector(e, azE, 1.45, GY + 24, GY + 39, e.r - 2.4)), at: .02, hinge: [e.x + nE[0] * (e.r - .3), GY + 24, e.z + nE[2] * (e.r - .3)], axis: [-1, 0, 0], free: .32, kick: 3.4, apart: .6, span: [3, 3, 3] }], clear: SAFE },
    // shot 14: the cornice over the house door
    cornice: { hit: [56, GY + 15.5, -125.5], out: [0, 0, 1], crater: { at: [56.4, GY + 15.5, -126], r: 1.7, seed: 41 }, burst: 4, wave: 90,
      sections: [{ list: cut(inBox(51, GY + 13, -127, 61, GY + 16, -125)), at: .0, hinge: [56, GY + 13, -127.6], axis: [1, 0, 0], free: .2, kick: 2.6, span: [5, 3, 4], max: 34, apart: .3 }], clear: [...SAFE, [50.7, 57, -119.8, -115]] }, // (and the last runner's way past them)
  };
}

/** Run the breaks: { name: { t, push } } from the throws. Returns each break's record, the chunks it changes and the two sets of meshes' visibility switch. */
export function carveBreaks({ stage, set, meshed, hits, shard }) {
  const { put, get } = set, plans = breakPlans(get), out = {}, touchedBy = new Map();
  const cells = {}; // first the blocks that go, all four places, so every fall sees the world as it will stand
  for (const [name, p] of Object.entries(plans)) { const list = crater({ ...p.crater, block: get }), have = new Set(list.map(c => cellKey(c.x, c.y, c.z)));
    p.sections = p.sections.map(s => { const own = s.list.filter(c => !have.has(cellKey(c.x, c.y, c.z))); own.forEach(c => { have.add(cellKey(c.x, c.y, c.z)); list.push(c); }); return { ...s, cells: new Set(own.map(c => cellKey(c.x, c.y, c.z))) }; }).filter(s => s.cells.size); cells[name] = list; }
  for (const list of Object.values(cells)) for (const c of list) put(c.x, c.y, c.z, 0);
  const solid = (x, y, z) => y < 0 || !!get(x, y, z);
  for (const [name, p] of Object.entries(plans)) {
    const h = hits[name]; out[name] = { ...breakWall({ t: h.t, hit: p.hit, push: h.push, out: p.out, cells: cells[name], solid: p.clear ? (x, y, z) => solid(x, y, z) || p.clear.some(([x0, x1, z0, z1]) => x + .5 > x0 && x + .5 < x1 && z + .5 > z0 && z + .5 < z1) : solid, ground: () => GY, sections: p.sections, shards: shard?.(p, h) ?? [], seed: p.crater.seed, burst: p.burst, wave: p.wave ?? 26, dur: 7.5 }), hit: p.hit, face: p.out, cells: cells[name] };
    { const b = out[name], up = hanging(b, { solid, ground: () => GY }); b.hang = () => up; if (up.length || b.unsettled) console.warn(`[catapult opus] the ${name} break: ${up.length} piece(s) at rest in the air, ${b.unsettled} still moving at its end`); }
    const keys = new Set(); for (const c of cells[name]) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) keys.add(`${(c.x + a) >> 4},${(c.z + b) >> 4}`);
    for (const k of keys) { if (touchedBy.has(k)) throw new Error(`catapult set: chunk ${k} belongs to two breaks (${touchedBy.get(k)}, ${name})`); touchedBy.set(k, name); }
    out[name].keys = [...keys];
  }
  return { breaks: out, touched: touchedBy, restore() { for (const list of Object.values(cells)) for (const c of list) put(c.x, c.y, c.z, c.id); } };
}
