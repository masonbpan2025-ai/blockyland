// Which textures each scene draws: every scene is built and meshed in Node with the game's own mesher, and the atlas
// tile of every face is read back. Writes { sceneId: { tiles: { name: faces }, tris } }.
//   node src/shaders/showcase/sceneTextures.mjs <out.json>
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { TextureManager } from '../../textures.js';
import { ChunkMesher } from '../../mesher.js';
import { SCENES, buildScene } from './scenes.js';

export async function sceneTextures() {
  const textures = new TextureManager(); await textures.init();
  const mesher = new ChunkMesher(textures), grid = textures.atlasGridSize, names = new Map(), out = {};
  for (const [name, t] of Object.entries(textures.tileCoords)) names.set(t.row * grid + t.col, name);
  for (const scene of SCENES) {
    const world = buildScene(scene), tiles = {}; let tris = 0;
    for (const chunk of world.chunks.values()) {
      const geos = mesher.meshChunk(chunk, world);
      for (const key of ['opaqueGeo', 'transparentGeo', 'lightGeo', 'waterGeo']) {
        const g = geos[key]; if (!g) continue; tris += g.index.count / 3; if (key === 'waterGeo') continue;
        const uv = g.attributes.uv;
        for (let i = 0; i < uv.count; i++) { const name = names.get(Math.floor((1 - uv.getY(i)) * grid) * grid + Math.floor(uv.getX(i) * grid)) ?? '?'; tiles[name] = (tiles[name] ?? 0) + 1; }
        g.dispose();
      }
    }
    for (const n in tiles) tiles[n] = Math.ceil(tiles[n] / 4);
    out[scene.id] = { tiles, tris: Math.round(tris) };
  }
  return out;
}

if (process.argv[1] && path.basename(process.argv[1]) === 'sceneTextures.mjs') {
  const file = process.argv[2], found = await sceneTextures();
  mkdirSync(path.dirname(path.resolve(file)), { recursive: true }); writeFileSync(file, JSON.stringify(found, null, 1));
  for (const [id, s] of Object.entries(found)) console.log(id, s.tris, 'triangles;', Object.keys(s.tiles).map(n => n.slice(0, -4)).join(' '));
  process.exit(0);
}
