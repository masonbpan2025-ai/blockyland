import * as T from 'three';
import { gameTerrain } from '../../../../cineGameLand.js';
import { Chunk } from '../../../../../world.js';
import { BLOCKS } from '../../../../../blocks.js';
import { ST, F } from '../copperHall.js';

// Clip 20's outside (III.1c, 2026-12-20; the lead's third look: "make one mountain from the game's own terrain: stone, grass and snow peaks, under the game's sky, more than 1.5 km from the hall"):
// JORAH'S MOUNTAIN is the game's own terrain (cineGameLand.js gameTerrain: the generator's frozen and jagged peaks, its stone, grass, snow and water, its seed 1066, around the crest at
// 1262, 598), made ONCE and stood in the film twice (clips/INVENTIONS.md I-46):
//   * the FAR one, for the window: 10 times the size, its crest 2 km west of the hall, the haze of the distance put into its colour (fog off on its material, a pale emissive), so it is a range on the horizon;
//   * the NEAR one, for the cutaway: the same land at its own size, 4 km away (nothing of it is in any other lens), the winding path laid over its east slope as pale tiles and the two climbers walking it.
// Dust motes drift in the window's shaft of light. Hall-local coordinates are copperHall's (x west to east, y above the floor).
export const CREST = [1262, 598, 55];                        // the generator's highest block of the frozen peaks (x, z, y)
export const FAR = { at: [-2000, 250, 40], K: 10 };           // hall-local; the crest 250 m over the hall's floor (the foot at about the floor's height), 2 km out
export const NEAR = { at: [-3800, 30, -2600] };               // hall-local: the unscaled land, in nobody's sight
const HAZE = new T.Color(0xcfdcf0);
// the winding path up the east slope: (dx, dz) from the crest, in blocks (one block a metre)
export const PATH = [[104, 16], [92, 22], [84, 28], [74, 22], [70, 14], [64, 8], [56, 4], [50, -2], [44, -8], [38, -4], [30, -8], [22, -14], [14, -10], [6, -6]];

/** No trees, flowers or tall grass in any land the generator makes from now on (until the returned function is called): at the far mountain's size a tree would be a pillar with a floating canopy,
 *  and the hall's own savanna trees hid the window's horizon. The generator's writes of them are dropped as they are made. */
export function stripTrees() {
  const ids = new Set(Object.entries(BLOCKS).filter(([k]) => /_LOG$|^LOG|LEAVES|SAPLING|FLOWER|FERN|BUSH|VINE|TULIP|POPPY|DANDELION|ORCHID|ALLIUM|AZURE|CORNFLOWER|OXEYE|PEONY|LILAC|SUNFLOWER|SHORT_GRASS|TALL_GRASS|DEAD_BUSH|BERRY|MUSHROOM|CACTUS|BAMBOO|AZALEA|PETALS|SEAGRASS|KELP|LILY/.test(k)).map(([, v]) => v));
  const set = Chunk.prototype.setVoxel;
  Chunk.prototype.setVoxel = function (lx, ly, lz, id) { return set.call(this, lx, ly, lz, ids.has(id) ? 0 : id); };
  return () => { Chunk.prototype.setVoxel = set; };
}

export function makeMountain(stage) {
  const [sx, sz, sy] = CREST;
  const unstrip = stripTrees(); let terr;
  try { terr = gameTerrain(stage, { seed: 1066, biome: 'all', source: CREST, at: [0, 0, 0], chunks: 11, flat: { inner: 0, outer: 1, drop: 0 } }); } finally { unstrip(); }
  const place = (g, [hx, hy, hz], k) => { const w = new T.Group(); w.position.set(...ST(hx, F + hy, hz)); w.scale.setScalar(k); w.add(g); stage.scene.add(w); w.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); return w; };
  const nearG = terr.group.clone(true);
  const far = place(terr.group, FAR.at, FAR.K), near = place(nearG, NEAR.at, 1);
  far.name = 'Jorah\u2019s mountain (far)'; near.name = 'Jorah\u2019s mountain (near)';
  // the far one: the distance in its colour (the lens through the window sees it at 2 km: the scene's fog is a few hundred metres)
  const cache = new Map(), hazy = m => { if (Array.isArray(m)) return m.map(hazy); let c = cache.get(m); if (!c) { c = m.clone(); c.fog = false; if (c.emissive) { c.emissive.setRGB(.02, .03, .06); c.color.setRGB(.4, .5, .72); } cache.set(m, c); } return c; };
  far.traverse(o => { if (o.isMesh) o.material = hazy(o.material); });
  // the near one's ground: local to the crest, y in the generator's blocks less the crest's, the film's y over the hall's floor
  const nearPos = near.position, base = () => nearPos.clone();
  const topAt = (dx, dz) => terr.heightAt(dx, dz);                       // wrapper-local y of the land's top at (dx, dz)
  const toScene = (dx, dz, up = 0) => new T.Vector3(nearPos.x + dx, nearPos.y + topAt(dx, dz) + up, nearPos.z + dz);
  // the path: one tile each metre along it, pale and flat on the top of each block it crosses
  const pts = PATH.map(([x, z]) => new T.Vector2(x, z)), seg = [], total = pts.reduce((s, p, i) => { if (!i) return 0; const d = p.distanceTo(pts[i - 1]); seg.push(d); return s + d; }, 0);
  const at = u => { let k = 0; while (k < seg.length - 1 && u > seg[k]) { u -= seg[k]; k++; } const f = T.MathUtils.clamp(u / seg[k], 0, 1), a = pts[k], b = pts[k + 1]; return { x: a.x + (b.x - a.x) * f, z: a.y + (b.y - a.y) * f, yaw: Math.atan2(-(b.x - a.x), -(b.y - a.y)) }; };
  const cells = new Map(); for (let u = .5; u < total; u += .5) { const p = at(u), cx = Math.floor(p.x), cz = Math.floor(p.z); cells.set(cx + ',' + cz, [cx, cz]); }
  const tiles = new T.InstancedMesh(new T.BoxGeometry(1, .14, 1), new T.MeshLambertMaterial({ color: 0xe8d9a8, emissive: 0x2a2210 }), cells.size), m4 = new T.Matrix4(), one = new T.Vector3(1, 1, 1), q0 = new T.Quaternion();
  let ti = 0; for (const [cx, cz] of cells.values()) { m4.compose(toScene(cx + .5, cz + .5, .02), q0, one); tiles.setMatrixAt(ti++, m4); }
  tiles.frustumCulled = false; tiles.name = 'Jorah\u2019s path'; stage.scene.add(tiles);
  /** a point u metres up the path (from its foot): scene x, z and heading, and the land's height there smoothed over a few blocks (a walker does not hop the block's edges) */
  const walk = u => { const p = at(Math.min(u, total - .01)), ys = [-1.5, -.75, 0, .75, 1.5].map(o => { const r = at(Math.min(Math.max(u + o, 0), total - .01)); return topAt(r.x, r.z); }); return { x: nearPos.x + p.x, z: nearPos.z + p.z, yaw: p.yaw, y: nearPos.y + ys.reduce((a, b) => a + b, 0) / ys.length }; };
  /** the land's height at a scene (x, z) on the near mountain, smoothed over a plus of 1.2 m (a walker does not hop the block edges) */
  const groundY = (x, z) => { const px = x - nearPos.x, pz = z - nearPos.z, o = 1.2; return nearPos.y + [[0, 0], [o, 0], [-o, 0], [0, o], [0, -o]].reduce((s, [a, b]) => s + topAt(px + a, pz + b), 0) / 5; };
  return { terr, far, near, tiles, toScene, topAt, walk, groundY, total, nearPos };
}

/** Dust motes drifting in the window's shaft of light (the sun west and 25 degrees up, through the opening z 10..12, y 1..4 of the west wall). update(t) moves them on the film clock. */
export function makeDust(scene, { z0 = 10.2, z1 = 12.2, n = 110, seed = 3 } = {}) {
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(seed + 11);
  const base = [], pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const dx = rnd() * 9.5, lo = Math.max(.1, 1 - .47 * dx), hi = 4 - .47 * dx; base.push({ x: -14 + dx, y: lo + rnd() * Math.max(.2, hi - lo), z: z0 + rnd() * (z1 - z0) + .13 * dx, ph: rnd() * 6.3, sp: .3 + rnd() * .5 }); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const pts = new T.Points(geo, new T.PointsMaterial({ color: 0xfff0cc, size: .045, transparent: true, opacity: .75, depthWrite: false, sizeAttenuation: true }));
  pts.frustumCulled = false; pts.name = 'dust in the window light'; scene.add(pts);
  const update = t => { base.forEach((b, i) => { const p = ST(b.x + .25 * Math.sin(t * .3 * b.sp + b.ph), 0, b.z + .2 * Math.cos(t * .25 * b.sp + b.ph)); pos[i * 3] = p[0]; pos[i * 3 + 1] = F + b.y + .12 * Math.sin(t * b.sp + b.ph); pos[i * 3 + 2] = p[2]; }); geo.attributes.position.needsUpdate = true; };
  update(0);
  return { pts, update };
}
