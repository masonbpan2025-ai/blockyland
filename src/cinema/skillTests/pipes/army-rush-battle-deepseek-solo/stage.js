// The field of The Hammer and Anvil: a plain of trodden snow between Qi in the west and the raiders in the east, spruce
// and boulders only where nobody walks, far hills and Yan's keep, and falling snow. The light is the plan's low sun at
// bearing 168, 22 degrees up, under the `natural` look (no named look, no edge band).
import * as T from 'three';
import { BLOCKS as B } from '../../../../blocks.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../../../claudeStage.js';
import { createLookRig } from '../../../cineLook.js';

export const GY = 3;
export const SUN = { dir: [.19, .38, .90], color: '#ffd0a8', intensity: 2.7 };

export const BASE = {
  sun: SUN.dir, sunColor: 0xffd0a8, sunI: 2.45, hemiSky: 0xa8b8d8, hemiGround: 0x7a7a68, hemiI: 1.0,
  top: 0x4a5a82, horizon: 0xd8b898, glow: 0xffd0a0, fog: 0xc8b0a0, exposure: .94, hills: 0x7a7a8a, focus: [0, GY, 30],
};

export async function buildField() {
  const stage = await createStage({ seed: 6301, chunks: 5, cine: true });
  const { put, fill } = stage;
  // the plain: trodden snow over the whole ground the battle uses; patches of brown where the snow is broken
  for (let x = -100; x <= 99; x++) for (let z = -100; z <= 99; z++) {
    put(x, 0, z, B.DIRT); put(x, 1, z, B.DIRT);
    const trodden = Math.abs(x + 10) < 52 && z > -38 && z < 96 && rand(x, z, 3) < .035 && rand(x, z, 12) < .8;
    put(x, 2, z, trodden ? (B.COARSE_DIRT ?? B.DIRT) : B.SNOW);
    fill(x, 3, z, x, 18, z, B.AIR);
  }
  function tree(x, z, h = 6) {
    for (let y = GY; y < GY + h - 1; y++) put(x, y, z, B.SPRUCE_LOG);
    for (let dy = 0; dy <= 4; dy++) { const r = 2 - Math.floor(dy / 2); for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) { if (dx * dx + dz * dz > r * r + 1) continue; if (dy < 3 || (dx === 0 && dz === 0)) put(x + dx, GY + h - 1 + dy, z + dz, B.SPRUCE_LEAVES); } }
    put(x, GY + h + 3, z, B.SPRUCE_LEAVES);
  }
  // spruce along the north and the far east and west (nowhere the lenses of section 4 stand: |x| > 58, or z < -42)
  for (let i = 0; i < 120; i++) {
    const side = i % 2 ? 1 : -1, x = side * (60 + Math.floor(rand(i, 1, 4) * 38)), z = -96 + Math.floor(rand(i, 2, 4) * 190);
    if (z > -44 && z < 100 && Math.abs(x) < 62) continue;
    tree(x, z, 5 + Math.floor(rand(i, 3, 4) * 4));
  }
  for (let i = 0; i < 30; i++) tree(-88 + Math.floor(rand(i, 5, 4) * 176), -96 + Math.floor(rand(i, 6, 4) * 16), 5 + Math.floor(rand(i, 7, 4) * 3));
  // boulders on the flanks
  const boulder = (x, z, r = 2) => { for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) for (let dy = 0; dy <= r; dy++) if (Math.hypot(dx, dz) + dy * .7 < r + .4) put(x + dx, GY + dy, z + dz, rand(dx, dz, dy) < .2 ? B.COBBLESTONE : B.STONE); };
  for (const [x, z, r] of [[-74, 14, 3], [72, -18, 2], [-70, 92, 2], [66, 104, 3], [-58, -54, 2], [58, 40, 2]]) boulder(x, z, r);
  // Yan's keep, far to the south-east: a wall, two towers and a hall, a silhouette in the haze
  const stone = (x0, y0, z0, x1, y1, z1) => fill(x0, y0, z0, x1, y1, z1, B.STONE_BRICKS);
  stone(96, GY, 118, 118, GY + 7, 122); stone(96, GY, 118, 98, GY + 11, 120); stone(116, GY, 118, 118, GY + 12, 120);
  stone(100, GY, 120, 112, GY + 4, 130); for (let i = 0; i < 4; i++) stone(99 + i, GY + 5 + i, 119 + i, 113 - i, GY + 5 + i, 131 - i);
  for (let x = 98; x <= 116; x++) fill(x, GY + 4, 118, x, GY + 4, 118, B.SPRUCE_PLANKS);

  meshWorld(stage, { surfaces: { pbr: true } });
  Object.assign(stage, addSkyAndHorizon(stage, [
    [0, -210, 0, 1, 20, 0x7a7a8e, 2], [210, 0, 1, 0, 18, 0x84849a, 4], [-210, 0, 1, 0, 18, 0x82829a, 6], [0, 210, 0, -1, 20, 0x8a8a9e, 8],
  ]), { groundAt: () => GY });
  stage.groundPlane.material.color.set(0xb8c0c8);
  applyLook(stage, BASE, { fogNear: 95, fogFar: 340 });
  const rig = createLookRig(stage, { default: 'natural' });

  // falling snow: 1100 flakes in a 70 m box, drawn as points; the film drifts them in reset(t)
  const N = 1100, pos = new Float32Array(N * 3), seed = [];
  for (let i = 0; i < N; i++) {
    const x = -35 + rand(i, 11, 5) * 70, z = -35 + rand(i, 12, 5) * 70, y = rand(i, 13, 5) * 26;
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; seed.push({ x, z, y, s: rand(i, 14, 5) });
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
  const snow = new T.Points(g, new T.PointsMaterial({ color: 0xf4f8ff, size: .07, transparent: true, opacity: .7, depthWrite: false, sizeAttenuation: true, fog: true }));
  snow.frustumCulled = false; snow.name = 'falling snow'; stage.scene.add(snow);
  let snowT = 0;
  const drift = t => { snowT = t; const p = snow.geometry.attributes.position.array; for (let i = 0; i < N; i++) { const s = seed[i]; p[i * 3] = s.x + .7 * Math.sin(t * .5 + s.s * 9); p[i * 3 + 1] = GY + ((s.y - t * 1.1 * (0.6 + s.s)) % 26 + 26) % 26; p[i * 3 + 2] = s.z + .5 * Math.cos(t * .4 + s.s * 7); } snow.geometry.attributes.position.needsUpdate = true; snow.position.set(stage.camera.position.x, 0, stage.camera.position.z); };
  return { stage, rig, snow, drift, ground: GY };
}
