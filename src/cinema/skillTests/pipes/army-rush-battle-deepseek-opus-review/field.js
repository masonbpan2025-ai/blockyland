// The Hammer and Anvil · the field at Yan: flat trodden snow under every man, horse and lens, low relief and spruce only
// clear of them, a blocky keep on the north-east hill, the far mountains, and falling snow. The battle walks on one height
// (GY); all the shape is outside the ground it uses.
import * as T from 'three';
import { BLOCKS as B } from '../../../../blocks.js';
import { rand } from '../../../claudeStage.js';

export const GY = 3;
const EDGE = 104;          // the flat snow's edge: the battle, every lens and the riders stay inside it
const SNOW = B.SNOW_BLOCK ?? B.SNOW ?? B.GRASS;
const DIRT = B.DIRT;
const PASSABLE = new Set([0, B.POPPY, B.DANDELION, B.SHORT_GRASS, B.TALL_GRASS].filter(x => x !== undefined));

/** Where a lens/mark never comes within 9 m: the set's own clearance test is this film's marks and lenses, all inside EDGE-20. */
const CLEAR = (x, z) => Math.abs(x) > EDGE - 22 || z < -70 || z > 104;

export function buildField(stage) {
  const { put, fill } = stage;
  // the field: two of earth under a block of snow, air above
  for (let x = -EDGE; x < EDGE; x++) for (let z = -EDGE; z < EDGE; z++) {
    put(x, 0, z, DIRT); put(x, 1, z, DIRT); put(x, 2, z, SNOW);
    if (z % 4 === 0) fill(x, 3, z, x, 8, z, B.AIR);
  }
  // a wind-blown skin of snow over the near ground: a few raised drifts where nobody walks (outside the battle's corridor)
  for (let k = 0; k < 900; k++) {
    const x = Math.floor(rand(k, 1, 3) * 2 * EDGE - EDGE), z = Math.floor(rand(k, 2, 3) * 2 * EDGE - EDGE);
    if (!CLEAR(x, z) || Math.abs(x) > EDGE - 3 || Math.abs(z) > EDGE - 3) continue;
    put(x, 3, z, SNOW);
    if (rand(k, 5, 7) < .35) put(x, 4, z, SNOW);
  }
  // boulders under snow and stands of spruce, only where the land is clear
  const tree = (x, z, h = 6) => {
    for (let y = GY; y < GY + h; y++) put(x, y, z, B.SPRUCE_LOG ?? B.OAK_LOG);
    for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = h - 3; dy <= h + 1; dy++) {
      if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy - h) * 2 > 3) continue;
      if (dx || dz || dy >= h) put(x + dx, GY + dy, z + dz, B.SPRUCE_LEAVES ?? B.OAK_LEAVES);
    }
  };
  let made = 0;
  for (let k = 0; k < 400 && made < 26; k++) {
    const x = Math.floor(rand(k, 11, 5) * 2 * EDGE - EDGE), z = Math.floor(rand(k, 12, 5) * 2 * EDGE - EDGE);
    if (!CLEAR(x, z) || Math.abs(x) > EDGE - 6 || Math.abs(z) > EDGE - 6) continue;
    if (rand(k, 13, 5) < .55) tree(x, z, 5 + Math.floor(rand(k, 14, 5) * 4)); else {
      const h = 1 + Math.floor(rand(k, 15, 5) * 3);
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (let dy = 0; dy < h; dy++) if (Math.abs(dx) + Math.abs(dz) < 2) put(x + dx, GY + dy, z + dz, B.STONE ?? B.COBBLESTONE);
    }
    made++;
  }
  // the low swells of the far ground: one step up every 8 m beyond the clear edge, to a hazed horizon
  for (let x = -EDGE; x < EDGE; x += 2) for (let z = -EDGE; z < EDGE; z += 2) {
    if (!CLEAR(x, z)) continue;
    const d = Math.max(0, Math.min(Math.abs(x), Math.abs(z)) - (EDGE - 22));
    const h = Math.min(7, Math.floor(d / 9) + (rand(x, z, 21) < .4 ? 1 : 0));
    for (let y = 0; y < GY + h; y++) put(x, y, z, y === GY + h - 1 ? SNOW : DIRT);
  }
  // Yan's keep: a blocky silhouette on the north-east hill (unlit in spirit: distance and haze do the rest)
  const keep = (x0, z0) => {
    const base = GY + 6;
    for (let x = x0; x < x0 + 14; x++) for (let z = z0; z < z0 + 10; z++) for (let y = base; y < base + 12; y++) {
      const wall = x === x0 || x === x0 + 13 || z === z0 || z === z0 + 9;
      if (!wall) continue;
      put(x, y, z, B.STONE_BRICKS ?? B.COBBLESTONE);
    }
    for (let i = 0; i < 5; i++) for (let x = x0 + 1 + i * 3; x < x0 + 3 + i * 3 && x < x0 + 13; x++) put(x, base + 12, z0 + 4, B.STONE_BRICKS ?? B.COBBLESTONE), put(x, base + 13, z0 + 4, B.STONE_BRICKS ?? B.COBBLESTONE);
  };
  keep(74, -96); keep(40, -102);
  return { EDGE, CLEAR, solidAt: (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return !!id && !PASSABLE.has(id); } };
}

/** Falling snow: one Points laid round the lens, drawn only where the picture can hold it. */
export function snowfall(scene, { count = 1400, radius = 34, height = 22 } = {}) {
  const pos = new Float32Array(count * 3), seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (rand(i, 1, 9) - .5) * 2 * radius; pos[i * 3 + 1] = rand(i, 2, 9) * height; pos[i * 3 + 2] = (rand(i, 3, 9) - .5) * 2 * radius;
    seed[i] = rand(i, 4, 9);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('seed', new T.BufferAttribute(seed, 1));
  const m = new T.PointsMaterial({ color: 0xffffff, size: .055, transparent: true, opacity: .7, depthWrite: false, sizeAttenuation: true });
  const p = new T.Points(g, m); p.frustumCulled = false; p.renderOrder = 4; scene.add(p);
  return { points: p, update(t, camera) {
    p.position.set(camera.position.x, GY, camera.position.z);
    const a = p.geometry.attributes.position, s = p.geometry.attributes.seed;
    for (let i = 0; i < count; i++) { const y = (s.getX(i) * height - t * (1.1 + s.getX(i) * .9)) % height; a.setY(i, (y + height) % height); a.setX(i, ((s.getX(i) * 7 + Math.sin(t * .3 + i) * .4) % 1) * 2 * radius - radius); }
    a.needsUpdate = true;
  } };
}
