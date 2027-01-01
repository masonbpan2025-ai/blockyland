import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { buildStudioFloor, createBlockStudioLogo } from '../../../../cineStudioLogo.js';
import { buildPlaces, placeAt3, G0 } from '../../sets.js';
import { raiseReedford } from '../../pockets.js';
import { makeSets as makeSuncrown } from '../clip22/sets.js';
import { atlasSurfaceMaps, surfacedMaterial } from '../../../../cineSurfaces.js';

// Clip 0's world (the speed process, 2026-12-17): clip 22's (Yan's keep and ridge by clip 2's sets, Suncrown Bluff with its altar, Kestrel, Stonehill) with Reedford (pockets.js raiseReedford, as clip 24) and the palace's chambers (episode 3's sets.js,
// the corridor of clip 1) raised in the same edit, so that every hook stands where it happened, and, far from every place (x 5000, z 5000), the Blocky Studio's soundstage as episode 1's clip 0 lays it (the skill's own floor and logo).
export const STUDIO = [5000, 3, 5000];
export async function makeSets() {
  const ST1 = (x, y, z) => placeAt3('chambers', [x, y, z]);
  const S = await makeSuncrown({ places: ['reedford', 'chambers'], also: st => {
    for (let cx = Math.floor((STUDIO[0] - 20) / 16); cx <= Math.floor((STUDIO[0] + 20) / 16); cx++) for (let cz = Math.floor((STUDIO[2] - 20) / 16); cz <= Math.floor((STUDIO[2] + 20) / 16); cz++) st.world.getOrCreateChunk(cx, cz);
    { const put = st.put; st.put = (x, y, z, b) => put(x + STUDIO[0], y, z + STUDIO[2], b); try { buildStudioFloor(st, { gy: STUDIO[1], radius: 18 }); } finally { st.put = put; } }
    raiseReedford(st); buildPlaces(st, ['chambers']);
    st.fill(...ST1(-3, G0, 3), ...ST1(-2, G0 + 1, 4), B.AIR);                  // (clip 1: the set's own stack of whole blocks is taken out; the bricks are props)
    st.world.light?.relightAll?.();
  } });
  const { stage, scene } = S;
  // the studio floor's chunks get the skill's own { surfaces: { pbr: true } } (normal, roughness and metalness maps), as episode 1's clip 0 passes surfaceChunks to K.buildWorld; this world is built inside clip 22's sets, so the same two calls are made here on the built chunk meshes (every other chunk is as it was)
  { const maps = atlasSurfaceMaps(stage.textures, {}); for (const [key, meshes] of S.W.meshed.chunkMeshes) { const [cx, cz] = String(key).split(',').map(Number); if (!(Math.abs(cx - STUDIO[0] / 16) < 4 && Math.abs(cz - STUDIO[2] / 16) < 4)) continue; for (const m of meshes) if (m.material?.map) m.material = surfacedMaterial(m.material, maps, { pbr: true }); } }
  const logo = await createBlockStudioLogo(stage, { origin: STUDIO, duration: 4.0 }); logo.group.visible = false;
  // the logo is the test's picture: its own dark soundstage with none of the game's sky or composite pass (episode 1's clip 0 does the same): every sky dome is hidden on it
  const skies = []; scene.traverse(o => { if (o.isMesh && Object.prototype.hasOwnProperty.call(o, 'onBeforeRender')) skies.push(o); });
  let onLogo = false; const gl = { before: scene.onBeforeRender, after: scene.onAfterRender };
  scene.onBeforeRender = (...a) => { for (const m of skies) m.visible = !onLogo; if (!onLogo) gl.before?.(...a); else for (const o of [stage.sky, stage.mountains, stage.clouds, scene.getObjectByName('look-sky')]) if (o) o.visible = false; };
  scene.onAfterRender = (...a) => { if (!onLogo) gl.after?.(...a); };
  const setLogo = on => { if (on === onLogo) return false; onLogo = on; logo.group.visible = on; if (on) logo.lightStage(); else scene.background = null; return true; };
  return { ...S, logo, setLogo, ST1, F1: G0 };
}
