// The BODY_FIGHT skill test with the game's own mobs: the battle arena, an open-air stone-brick colosseum built of the game's
// blocks on the SAME plan as the original hall (bodyFightOpusLens.js, HALL): the same side walls, the same two rows of pillars,
// the same pier and the same wall that break. Only what they are made of is new, and the ceiling is the sky.
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { rand } from '../claudeStage.js';
import { HALL } from '../skillTests/bodyFightOpusLens.js';

export const GY = 3; // the floor's height in the block world
export const noise2 = (a, b, s = 1) => rand(Math.round(a * 97), Math.round(b * 89), s);
const URL = n => `${import.meta.env?.BASE_URL ?? '/'}assets/packs/faithful_64x/${n}.png`;
async function picture(name) {
  const t = await new T.TextureLoader().loadAsync(URL(name)); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.NearestFilter; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
}

const WALL_H = 4, TIERS = 7;
const bayOf = x => ((x + 38) % 5 + 5) % 5, bayNo = x => Math.floor((x + 38) / 5); // a pillar stands at bay 0
/** The arena's blocks: a worn stone floor, two rows of pillars with fires on them, walls with barred gates and torches in niches, stands. */
export function buildArena(stage) {
  const { put, fill } = stage, H = HALL, banners = [], Z0 = -7, Z1 = 7;
  const brick = (x, y, z) => { const q = rand(x * 3 + y, z, 9); return q < .1 ? B.CRACKED_STONE_BRICKS : q < .26 ? B.MOSSY_STONE_BRICKS : B.STONE_BRICKS; };
  for (let x = H.x0 - 1; x <= H.x1; x++) {
    const bay = bayOf(x), gate = bayNo(x) % 2 === 0;
    for (let z = Z0; z <= Z1; z++) { // the floor
      const k = rand(x, z, 3); fill(x, 0, z, x, 1, z, B.STONE);
      put(x, 2, z, z === -5 || z === 4 ? B.DEEPSLATE_TILES : z < -5 || z > 4 ? B.STONE_BRICKS : k < .08 ? B.CRACKED_STONE_BRICKS : k < .17 ? B.MOSSY_STONE_BRICKS : k < .36 ? B.ANDESITE : B.POLISHED_ANDESITE);
    }
    for (const z of [-4, 5]) if (bay === 0 && x < H.x1) { // the pillars
      for (let y = GY; y < GY + 5; y++) put(x, y, z, y === GY || y === GY + 4 ? B.POLISHED_DEEPSLATE : y === GY + 3 ? B.CHISELED_STONE_BRICKS : B.STONE_BRICKS);
      put(x, GY + 5, z, B.TORCH);
    }
    for (const [z, out] of [[Z0, -1], [Z1, 1]]) { // the two long walls, and the stands behind them
      for (let y = GY; y < GY + WALL_H; y++) put(x, y, z, y === GY ? B.DEEPSLATE_BRICKS : y === GY + WALL_H - 1 ? B.CHISELED_STONE_BRICKS : brick(x, y, z));
      for (let k = 1; k <= TIERS; k++) { const top = GY + 2 + k; fill(x, 0, z + out * k, x, top - 1, z + out * k, B.STONE_BRICKS); put(x, top, z + out * k, k % 2 ? B.POLISHED_ANDESITE : B.STONE_BRICKS); }
      const back = z + out * (TIERS + 1), high = GY + 2 + TIERS + 3; for (let y = 0; y <= high; y++) put(x, y, back, y === high && bay % 2 ? B.AIR : bay === 0 ? B.DEEPSLATE_BRICKS : brick(x, y, back));
      if (gate && (bay === 2 || bay === 3)) { // a barred gate, a fire behind it
        for (let y = GY; y < GY + 3; y++) { put(x, y, z, B.IRON_BARS); put(x, y, z + out, B.AIR); put(x, y, z + out * 2, B.DEEPSLATE_BRICKS); }
        put(x, GY, z + out, bay === 2 ? B.TORCH : B.AIR);
      } else if (!gate && (bay === 1 || bay === 4)) { put(x, GY + 2, z, B.TORCH); put(x, GY + 2, z + out, B.DEEPSLATE_BRICKS); } // a torch in a niche
      else if (!gate && bay === 2) banners.push({ x: x + 1, z: out < 0 ? z + 1 : z, out, colour: bayNo(x) % 4 === 1 ? 0 : 1 });
    }
  }
  for (const [x, out] of [[H.x0 - 1, -1], [H.x1, 1]]) for (let z = Z0 - TIERS - 1; z <= Z1 + TIERS + 1; z++) { // the two ends: a great gate between towers
    const inside = z > Z0 && z < Z1, door = Math.abs(z) <= 1, tower = Math.abs(z) === 3, high = tower ? 9 : 7;
    for (let y = GY; y < GY + high; y++) put(x, y, z, !inside ? brick(x, y, z) : door && y < GY + 4 ? B.IRON_BARS : tower ? B.DEEPSLATE_BRICKS : y === GY + high - 1 ? B.CHISELED_STONE_BRICKS : brick(x, y, z));
    for (let k = 1; k <= 5; k++) fill(x + out * k, 0, z, x + out * k, door && k < 3 ? GY - 1 : GY + 5 + k, z, door && k >= 3 ? B.DEEPSLATE_BRICKS : B.STONE_BRICKS);
    if (tower) put(x, GY + high, z, B.TORCH);
  }
  return { banners };
}

/** The banners on the walls: the game's own wool, a red one for the Golem's side and a cyan one for the Warden's, each with its white band. */
export async function hangBanners(scene, { banners }) {
  const [red, cyan, white] = await Promise.all(['red_wool', 'cyan_wool', 'white_wool'].map(picture)), g = new T.Group(); g.name = 'the banners'; scene.add(g);
  const mat = (map, c = '#ffffff') => new T.MeshStandardMaterial({ map, color: c, roughness: .95 }), cloth = [mat(red), mat(cyan)], band = mat(white, '#a5a39e'), m = new T.Matrix4();
  const add = (geo, material, list, y, off) => { const q = new T.InstancedMesh(geo, material, list.length); list.forEach((b, i) => q.setMatrixAt(i, m.makeTranslation(b.x, y, b.z - b.out * off))); q.frustumCulled = false; q.receiveShadow = true; g.add(q); };
  for (const k of [0, 1]) { const list = banners.filter(b => b.colour === k); if (list.length) add(new T.BoxGeometry(1.1, 2.3, .06), cloth[k], list, GY + 1.95, .05); }
  add(new T.BoxGeometry(1.1, .22, .05), band, banners, GY + 2.55, .075); add(new T.BoxGeometry(.4, .4, .05), band, banners, GY + 1.75, .075);
  return g;
}

// ------------------------------------------------------------------ a wall that breaks (the original's, in other blocks)
const CELL = .25;
/**
 * A wall across the arena, its tiled faces over a core, drawn in states: [{ from: film time, gone(cell), push(cell), crack(cell) }],
 * the first one whole; cell = { r, c, layer, y, z } (its middle; y from the floor). tile, core: the block pictures it is cut from; bright: how far each is lifted (its faces look along the arena, out of the sun).
 */
export async function createWall({ scene, x, z0, z1, height, layers, states, tile = 'stone_bricks', core = 'cobblestone', bright = [1, 1], name = 'wall' }) {
  const [tileMap, coreMap] = await Promise.all([picture(tile), picture(core)]), cracks = await Promise.all([1, 3, 5, 7, 9].map(i => picture('destroy_stage_' + i)));
  const mats = { tile: new T.MeshStandardMaterial({ map: tileMap, color: new T.Color().setScalar(bright[0]), roughness: .78 }), core: new T.MeshStandardMaterial({ map: coreMap, color: new T.Color().setScalar(bright[1]), roughness: .95 }) };
  const crackMats = cracks.map(map => new T.MeshBasicMaterial({ map, color: '#14120f', transparent: true, opacity: .86, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  const cols = Math.round((z1 - z0) / CELL), rows = Math.round(height / CELL), dz = (z1 - z0) / cols;
  const group = new T.Group(); group.name = name; group.position.y = GY; scene.add(group);
  const build = s => {
    const g = new T.Group(), geo = { tile: soup(), core: soup() }, crk = crackMats.map(() => soup()); let x0 = x;
    layers.forEach((L, layer) => {
      const lx = x0 + L.thick / 2; x0 += L.thick;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const cell = { r, c, layer, y: (r + .5) * CELL, z: z0 + (c + .5) * dz }; if (s.gone?.(cell)) continue;
        const p = s.push?.(cell) ?? null, hw = L.thick / 2, hh = CELL / 2, hz = dz / 2, u0 = (c % 4) / 4, v0 = (r % 4) / 4, px = lx + (p?.x ?? 0);
        geo[L.kind].box([px, cell.y, cell.z], [hw, hh, hz], [u0, v0, .25], p?.turn ?? 0);
        const stage = L.face ? s.crack?.(cell) ?? -1 : -1; if (stage >= 0) crk[Math.min(4, stage)].quad(px + L.face * (hw + .004), cell.y, cell.z, hh, hz, [u0, v0, .25], L.face);
      }
    });
    for (const k of ['tile', 'core']) { const m = new T.Mesh(geo[k].done(), mats[k]); m.castShadow = m.receiveShadow = true; g.add(m); }
    crk.forEach((q, i) => { if (q.n) { const m = new T.Mesh(q.done(), crackMats[i]); m.renderOrder = 1; g.add(m); } });
    g.visible = false; group.add(g); return { from: s.from, g };
  };
  const built = states.map(build);
  return { group, states: built, update(t) { const now = built.findLast(s => t >= s.from - 1e-6) ?? built[0]; for (const s of built) s.g.visible = s === now; } };
}
function soup() {
  const P = [], N = [], U = [], I = []; let n = 0;
  const face = (o, a, b, nn, uv) => { const k = P.length / 3; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(o[0] + a[0] * i + b[0] * j, o[1] + a[1] * i + b[1] * j, o[2] + a[2] * i + b[2] * j); N.push(...nn); U.push(uv[0] + (i + 1) / 2 * uv[2], uv[1] + (j + 1) / 2 * uv[2]); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); n++; };
  return {
    get n() { return n; },
    box([x, y, z], [w, h, d], uv, turn = 0) { // turn: a loosened piece tips about its own upright line
      const c = Math.cos(turn), s = Math.sin(turn), X = [c, 0, -s], Z = [s, 0, c], k = (v, m) => [v[0] * m, 0, v[2] * m], o = (v, m) => [x + v[0] * m, y, z + v[2] * m];
      face(o(X, w), k(Z, -d), [0, h, 0], X, uv); face(o(X, -w), k(Z, d), [0, h, 0], [-X[0], 0, -X[2]], uv);
      face(o(Z, d), k(X, w), [0, h, 0], Z, uv); face(o(Z, -d), k(X, -w), [0, h, 0], [-Z[0], 0, -Z[2]], uv);
      face([x, y + h, z], k(X, w), k(Z, -d), [0, 1, 0], uv); face([x, y - h, z], k(X, w), k(Z, d), [0, -1, 0], uv);
    },
    quad(x, y, z, h, d, uv, side) { face([x, y, z], [0, 0, side < 0 ? d : -d], [0, h, 0], [side < 0 ? -1 : 1, 0, 0], uv); },
    done() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeBoundingSphere(); return g; },
  };
}
