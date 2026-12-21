import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { buildPlaces, landPlan4, placeAt4, G0 } from '../../sets.js';
import * as K from '../common.js';

// Clip 17's places (II.4b): the badlands east of Qin's parade ground (episode 1's qin(), the open land at z 20..40, as clip 16's) where the wedge gallops east, and the Yellow River (episode 4's sets.js `yellowRiver`, in the game's land and look): the river 50 m
// wide (x -25..24 in its own coordinates, flowing south), the ford a metre deep across z -5..5 on a gravel bed, the deep water (3 m) either side of it, the road down the bluffs to the west bank (z -2..2), flat sand banks. Late afternoon, the sun low from the south-east.
// Hand-made (INVENTIONS I-43, redone 2026-12-20 after the lead's look): the river is REBUILT in the game's own terrain over the place's box: a broad natural river with wandering banks (xw, xe), sand and grass in smooth patches, a wide shallow
// ford (a metre deep, z -11..15, no bar), banks that go into the water by a half slab and then a block every three metres, a low far bank with grass and a few trees, gentle dunes far off, no terraces; the water tinted a muddy yellow (tintYellow).
export const F = G0;
export const QP = (x, y, z) => placeAt4('qin', [x, y, z]);
export const QW = (x, z) => placeAt4('qin', x, z);
export const RP = (x, y, z) => placeAt4('yellowRiver', [x, y, z]);
export const RW = (x, z) => placeAt4('yellowRiver', x, z);
const sn = (x, z, k) => Math.sin(x * .113 + z * .071 + k) + Math.sin(x * .061 - z * .097 + 2 * k) + .6 * Math.sin(x * .19 + z * .17 + 3 * k);
const hashR = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
/** The river's banks (own coordinates): the west and the east edge of the water at z. */
export const xw = z => -25 + 2.0 * Math.sin(z / 13 + .5) + 1.1 * Math.sin(z / 5.1);
export const xe = z => 24 + 2.2 * Math.sin(z / 11 + 2) + 1.1 * Math.sin(z / 4.7 + 1);
const FORD = [-11, 15];                                                      // (the wide shallow stretch: z)
const depthZ = z => { const a = z < FORD[0] ? FORD[0] - z : z > FORD[1] ? z - FORD[1] : 0; return Math.min(3, 1 + Math.ceil(a / 5)); };
/** A column: its top in metres above the floor F (an integer, or -0.5 for the slab at the water's edge), whether it is in the water, its surface kind. */
export function column(x, z) {
  const W = xw(z), E = xe(z);
  if (x > W && x < E) {
    const d = Math.min(x - W, E - x), D = depthZ(z);
    if (d < 1.6) return { h: -.5, water: false, kind: 'slab' };
    const h = -Math.min(D, 1 + Math.floor((d - 1.6) / 3));
    return { h, water: true, kind: h === -1 && z >= FORD[0] && z <= FORD[1] ? 'gravel' : 'sand' };
  }
  const e = x <= W ? W - x : x - E, far = x > E;
  const dune = e > 22 ? Math.max(0, Math.min(2, Math.round((e - 32) * .02 + .9 * Math.max(0, sn(x, z, 1) * .5 + .4)))) : 0;
  const gr = sn(x * .8, z * .8, far ? 5 : 9) + (far ? .9 : -.5) + Math.min(1.5, e / 40);
  return { h: dune, water: false, kind: e < (far ? 3.5 : 7) ? 'sand' : gr > .35 ? 'grass' : 'sand' };
}
/** The ground under a horse (the river's own coordinates), smooth between the cells' centres. */
export const fordGround = (x, z) => {
  const gx = x - .5, gz = z - .5, x0 = Math.floor(gx), z0 = Math.floor(gz), u = gx - x0, v = gz - z0, h = (a, b) => column(a, b).h;
  return F + (h(x0, z0) * (1 - u) + h(x0 + 1, z0) * u) * (1 - v) + (h(x0, z0 + 1) * (1 - u) + h(x0 + 1, z0 + 1) * u) * v;
};
/** Is a hoof at (x, z) in the water? */
export const inWater = (x, z) => column(Math.floor(x), Math.floor(z)).water;
/** The river's water in a muddy yellow (the game tints water by biome, one colour on each vertex: K.tintWater's way, for this place's box): every water mesh vertex inside the box. */
const tinted = new WeakSet();
export function tintYellow(stage, color = 0x8f7a3c) {
  const c = new T.Color(color), [x0, z0] = RW(-80, -64), [x1, z1] = RW(79, 63), v = new T.Vector3(); let n = 0;
  stage.scene.traverse(o => {
    if (!o.isMesh || o.material !== stage.filmWater || tinted.has(o) || !o.geometry.attributes.color) return;
    tinted.add(o); o.updateMatrixWorld(true); const p = o.geometry.attributes.position, col = o.geometry.attributes.color;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (v.x >= x0 - 1 && v.x <= x1 + 1 && v.z >= z0 - 1 && v.z <= z1 + 1) { col.setXYZ(i, c.r, c.g, c.b); n++; } }
    col.needsUpdate = true;
  });
  return n;
}
const SUN = (() => { const v = new T.Vector3(.5, .5, .7).normalize(); return [v.x, v.y, v.z]; })();
const DAY = { ...K.LIGHT_I, sun: SUN, sunColor: 0xffe0b0, sunI: 3.0, hemiSky: 0xb4cdf4, hemiGround: 0x9a8260, hemiI: .95, top: 0x86b4ea, glow: 0xf2dcc0, fog: 0xe4d6c2, exposure: 1.0 };
export async function makeSets() {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => {
    buildPlaces(st, ['qin', 'yellowRiver']);
    // the river: the box's whole ground is rebuilt (own coordinates x -80..79, z -64..63)
    for (let x = -80; x <= 79; x++) for (let z = -64; z <= 63; z++) {
      const c = column(x, z), top = G0 - 1 + Math.ceil(c.h), top2 = c.kind === 'slab' ? G0 - 1 : top;
      for (let y = G0 - 6; y <= G0 + 8; y++) { const [wx, wy, wz] = RP(x, y, z);
        let id = B.AIR;
        if (y < top2 - 2) id = B.SANDSTONE;
        else if (y < top2) id = c.kind === 'grass' ? B.DIRT : B.SAND;
        else if (y === top2) id = c.kind === 'grass' ? B.GRASS : c.kind === 'gravel' ? B.GRAVEL : c.kind === 'slab' ? B.SANDSTONE_SLAB : B.SAND;
        else if (c.water && y <= G0 - 1) id = B.WATER;
        st.put(wx, wy, wz, id); }
    }
    for (let k = 0; k < 40; k++) {                                              // (trees: mostly the far bank, on grass)
      const x = Math.floor(28 + 50 * hashR(k, 1)), z = Math.floor(-60 + 120 * hashR(k, 2)), c = column(x, z);
      if (c.kind !== 'grass') continue;
      const acacia = hashR(k, 3) < .5, h = 4 + Math.floor(hashR(k, 4) * 2), y0 = G0 + c.h, log = acacia ? B.ACACIA_LOG : B.OAK_LOG, lv = acacia ? B.ACACIA_LEAVES : B.OAK_LEAVES;
      for (let y = y0; y < y0 + h; y++) { const [a, b, d] = RP(x, y, z); st.put(a, b, d, log); }
      for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = -1; dy <= 1; dy++) {
        if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy) * 2 > 3 || (!dx && !dz && dy < 1) || hashR(k * 9 + dx, dz * 7 + dy) < .12) continue;
        const [a, b, d] = RP(x + dx, y0 + h - 1 + dy, z + dz); st.put(a, b, d, lv); }
      { const [a, b, d] = RP(x, y0 + h, z); st.put(a, b, d, lv); }
    }
    // the host’s lane: the game’s own lava lakes and obsidian clutter in the badlands east of the parade field are cleared from x -152..-30, z 12..32 (red sand for the lava), so the wedge gallops over flat dry ground
    { const [x0, z0] = QW(-152, 12), [x1, z1] = QW(-30, 32), sand = B.RED_SAND ?? B.SAND;
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { for (let y = G0; y <= G0 + 5; y++) if (st.world.getVoxel(x, y, z)) st.put(x, y, z, B.AIR); const g = st.world.getVoxel(x, G0 - 1, z); if (g === B.LAVA || g === B.MAGMA_BLOCK || g === B.OBSIDIAN) st.put(x, G0 - 1, z, sand); } }
    st.world.light?.relightAll?.();
  } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan4(['qin', 'yellowRiver']).places);
  stage.camera.far = 500; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e4Ride = { focus: QP(-84, 4, 28), fogNear: 140, fogFar: 460, horizon: 0xe8d6c0, shadow: 40 };   // (in this page's memory only: episode 1's file is not edited)
  K.SCENE_LIGHT.e4River = { focus: RP(-24, 4, 5), fogNear: 150, fogFar: 480, horizon: 0xe6dcc8, shadow: 40 };
  K.gameLook(stage); tintYellow(stage);
  const fill = new T.PointLight(0xfff0dc, 0, 7, 2); scene.add(fill);
  let site = null;
  const light = s => { const want = s === 'ride' ? 'ride' : 'river'; if (want === site) return; site = want; tintYellow(stage); K.applyLight(stage, DAY, want === 'ride' ? 'e4Ride' : 'e4River'); };
  return { stage, scene, F, W, light, SUN, fill, lightSources: [{ kind: 'sun', dir: SUN }] };
}
