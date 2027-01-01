import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { blockTex, blockMaterial, texBox, rand } from '../../../../claudeStage.js';
import { PLACES3, landPlan3, placeAt3, G0, buildPlaces } from '../../sets.js';
import * as K from '../common.js';

// Clip 11's place (II.3a, row 10 of PLAN.md): Stonehill, the green hill where Westmarch is rebuilt, 1.6 km south of Westmarch (episode 3's PLACES3.stonehill: offset 2400, 3200, its own meadow horizon). Built HERE as a module that clip 12 (the rebuild montage, row 11) imports unchanged:
// the same hill as episode 3's sets.js `stonehill` (CONTINUITY 2.6: the top 7 m up and 20 m across, the road from the east edge up to the top, the four house plots marked in cobblestone, birch trees round), but BARE: the first house is not standing yet (clip 12 raises it, and the four plots, block by block;
// its coordinates are `HOUSE0` and `PLOTS`, in the place's own coordinates: x east, z south, the road along z 0). The game's blocks only (grass, dirt path, cobblestone, birch, hay, barrels, a chest: the belongings the families saved). Hand-made: the oak beam (the Horde's ram's trunk, INVENTIONS I-8, reused as clip 9's
// buildRam made it, trunk and iron head only) and the grey smoke far on the north horizon (Westmarch burning: the same grey points as clip 9's roof smoke, I-9, columns 300 m off; INVENTIONS I-15).
export const hillH = (x, z) => Math.max(0, Math.min(7, Math.round(7 - (Math.hypot(x, z * 1.2) - 12) / 4.5)));
export const TOP = 7;                                                                       // the hilltop's height above the meadow (the top block at y G0 - 1 + 7; a figure stands at y G0 + 7)
export const PLOTS = [[-14, -12], [-4, -12], [-14, 3], [-4, 3]].map(([x, z]) => ({ x0: x, z0: z, x1: x + 7, z1: z + 7 }));   // the four house plots, 8 x 8 each, their courses of cobblestone one block above the top
export const HOUSE0 = { type: 'plains', name: 'plains_small_house_1', x: 6, z: -6, facing: 'east' };                          // where episode 3's sets.js stands the first house: clip 12 raises it there
export const BELONGINGS = { hay: [[6, -9], [7, -9], [6, -8]], barrel: [[8, -9], [8, -8]], chest: [[9, -8]] };               // the families' saved things (game blocks), block coordinates (north-east of the hilltop; the south-east is the beam's)
export const LIGHT_AM = { ...K.LIGHT_I, sun: [.62, .5, .32], sunColor: 0xffe6c0, sunI: 2.0, hemiSky: 0xc4d8ee, hemiGround: 0x8fa070, hemiI: 1.0, top: 0x9cc4ea, glow: 0xe8e8e0, fog: 0xc9d8e2 };
const hs = (i, k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

/** The oak beam: episode 1's ram trunk (clip 9's buildRam: dark oak log .68 x .68 x 5.4, its blackstone head .86 x .86 x .95 at its front), no frame, no wheels. Group origin at the middle of the log; the head end is local -z. */
export const DOOR_Z = 3;                                                                                 // each plot's doorway in its east course: z0 + DOOR_Z (cell), the house door in line with it
export const BEAM = { head: -3.425, tail: 2.7, hand: -1.75, back: 1.7, L: 3.45 };       // local z: the head's end, the tail's end, where the front man's shoulder takes it (1.7 m from the head end: the blackstone head begins .7 m before his face; at 1.2 m it stood in his head, B-39), where the rear man's does (1 m from the tail); L: the two shoulders' distance apart
async function buildBeam(scene) {
  const [log, iron] = await Promise.all(['dark_oak_log', 'blackstone'].map(async key => blockMaterial(await blockTex(key + '.png'))));
  log.color.setScalar(2.6); iron.color.setScalar(2.2);                          // (the dark oak and the blackstone read as black in the morning's shade: brightened)
  const g = new T.Group(); g.name = 'oakBeam'; scene.add(g);
  texBox(g, [.68, .68, 5.4], [0, 0, 0], log); texBox(g, [.86, .86, .95], [0, 0, -2.95], iron);
  g.visible = false; return g;
}

export async function makeSets({ places = [] } = {}) {                                                // places: other places built in the same world (clip 12's flash of Westmarch)
  const ST = (x, y, z) => placeAt3('stonehill', [x, y, z]);
  const [ox, oz] = PLACES3.stonehill.offset, [bx0, bz0, bx1, bz1] = PLACES3.stonehill.box;
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => {
    for (let cx = (bx0 + ox) >> 4; cx <= (bx1 + ox) >> 4; cx++) for (let cz = (bz0 + oz) >> 4; cz <= (bz1 + oz) >> 4; cz++) st.world.getOrCreateChunk(cx, cz);
    const put = (x, y, z, id) => st.put(x + ox, y, z + oz, id);
    for (let x = bx0; x <= bx1; x++) for (let z = bz0; z <= bz1; z++) {                          // the land (episode 3's sets.js kit): stone, two courses of dirt, the grass or a patch of coarse dirt on top
      const h = hillH(x, z), top = G0 - 1 + h;
      for (let y = 0; y < top - 2; y++) put(x, y, z, B.STONE);
      for (let y = Math.max(0, top - 2); y < top; y++) put(x, y, z, B.DIRT);
      put(x, top, z, rand(x, z, 9) < .04 && h > 0 ? B.COARSE_DIRT : B.GRASS);
    }
    for (let x = 0; x <= 63; x++) for (let z = -1; z <= 1; z++) put(x, G0 - 1 + hillH(x, z), z, B.DIRT_PATH);             // the road, z -1..1, up from the east edge
    const TOPY = G0 - 1 + TOP;
    for (const p of PLOTS) { for (let x = p.x0; x <= p.x1; x++) for (const z of [p.z0, p.z1]) put(x, TOPY + 1, z, B.COBBLESTONE); for (let z = p.z0; z <= p.z1; z++) for (const x of [p.x0, p.x1]) if (!(x === p.x1 && z === p.z0 + 3)) put(x, TOPY + 1, z, B.COBBLESTONE); }      // (a gap in each course's east side, the doorway: DOOR_Z)
    for (const [k, list] of Object.entries(BELONGINGS)) for (const [x, z] of list) put(x, TOPY + 1, z, { hay: B.HAY_BLOCK, barrel: B.BARREL, chest: B.CHEST }[k]);
    const tree = (x, z, y0) => { for (let y = y0; y < y0 + 5; y++) put(x, y, z, B.BIRCH_LOG); for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = -2; dy <= 1; dy++) {
      if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy) * 2 > 3 + (dy < 0 ? 1 : 0) || (dx === 0 && dz === 0 && dy < 1) || rand(x + dx, z + dz, 70 + dy) < .1) continue; put(x + dx, y0 + 4 + dy, z + dz, B.BIRCH_LEAVES); } put(x, y0 + 5, z, B.BIRCH_LEAVES); };
    for (let k = 0; k < 14; k++) { const a = rand(k, 31) * Math.PI * 2, r = 34 + rand(k, 32) * 20, x = Math.round(Math.cos(a) * r), z = Math.round(Math.sin(a) * r * .8); if (Math.abs(z) < 4 && x > 0) continue; if (x < -64 || x > 63 || z < -48 || z > 47) continue; tree(x, z, G0 + hillH(x, z)); }
    if (places.length) buildPlaces(st, places);
    st.world.light?.relightAll?.();
  } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan3(['stonehill', ...places]).places);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e3Stonehill = { focus: ST(4, 8, 0), fogNear: 170, fogFar: 560, horizon: 0xc9d8e2, shadow: 60 };
  K.gameLook(stage);
  const at = ST, [OX, , OZ] = at(0, 0, 0);
  const groundY = (x, z) => { const g = stage.groundAt?.(x + OX, z + OZ); return typeof g === 'number' && isFinite(g) ? g : G0; };
  let lit = false; const light = () => { if (lit) return; lit = true; K.applyLight(stage, LIGHT_AM, 'e3Stonehill'); };
  const beam = await buildBeam(scene);
  // ---- Westmarch's smoke, far on the north horizon (the story: "grey smoke still curls on the horizon from blackened Westmarch"): three columns of grey points 300 m off, drifting up and east
  const SM = 26, cols = [[-40, -310], [-8, -330], [30, -300]].map(([x, z], i) => { const geo = new T.BufferGeometry(), pos = new Float32Array(SM * 3); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(geo, new T.PointsMaterial({ color: 0x3a3634, size: 14, sizeAttenuation: true, transparent: true, opacity: .5, depthWrite: false, fog: false })); pts.frustumCulled = false; scene.add(pts); return { pts, pos, x, z, i }; });
  const smokeAt = t => cols.forEach(({ pts, pos, x, z, i }) => { for (let j = 0; j < SM; j++) { const u = ((t * .05 + j / SM + hs(i, j)) % 1), [wx, , wz] = at(x + 40 * u + 6 * Math.sin(j * 2.1 + i), 0, z + 5 * Math.cos(j * 1.7));
    pos[j * 3] = wx; pos[j * 3 + 1] = G0 + 2 + u * 95; pos[j * 3 + 2] = wz; } pts.geometry.attributes.position.needsUpdate = true; });
  return { stage, scene, at, W, light, groundY, beam, smokeAt, OX, OZ, TOPY: G0 - 1 + TOP };
}
