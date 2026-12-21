import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { buildGoldport, buildLuvale, buildJura, landPlan2, placeAt2, placeBox2, PLACES2 } from '../../sets.js';
import * as K from '../common.js';

// Clip 6's places (I.5, the great race), by day: Goldport's front gate and the road west of it (episode 2's sets.js goldport, the road's flat ground carried 85 m further west for the couriers to gallop on),
// Luvale's highway (sets.js luvale, the gate square and the farmland beside it) and Jura's red-clay gorge (sets.js jura), each at its own offset in the one world, each with its own game's land to its own horizon
// (cineGameLand: gameLook; the game's plains round Luvale, its eroded badlands round Jura, Qi's beach round Goldport). Noon, episode 1's LIGHT_I, its shadow box moved to where each shot is.
// Hand-made things (clips/INVENTIONS.md I6-1..): the banners' cloth on its pole.
export const F = 4;
const KEYS = { e2Gate: [-197, 4, 32], e2Highway: [10, 4, 0], e2Gorge: [0, 4, 0] };
export const placeOf = { e2Gate: 'qi', e2Highway: 'luvale', e2Gorge: 'jura' };
// the sand west of the gate, laid flat as the road is: Goldport's box ends 8 m beyond the gate, the couriers ride 85 m past it
export const WEST = { x0: -262, x1: -177, z0: -34, z1: 98 };
for (const [k, focus] of Object.entries(KEYS)) K.SCENE_LIGHT[k] = { focus: k === 'e2Gate' ? K.placeAt('qi', focus) : placeAt2(k === 'e2Highway' ? 'luvale' : 'jura', focus), fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 30 }; // (in this page's memory only; no `place`: the focus is a world point, as these places are not episode 1's)

export async function makeSets() {
  const edit = st => {
    buildGoldport(st); buildLuvale(st); buildJura(st);
    { const [ax, , az] = K.placeAt('qi', [WEST.x0, 0, WEST.z0]), [bx, , bz] = K.placeAt('qi', [WEST.x1, 0, WEST.z1]); for (let cx = ax >> 4; cx <= bx >> 4; cx++) for (let cz = az >> 4; cz <= bz >> 4; cz++) st.world.getOrCreateChunk(cx, cz); } // (the sand's chunks: a put outside the places' own chunks is lost)
    for (let x = WEST.x0; x <= WEST.x1; x++) for (let z = WEST.z0; z <= WEST.z1; z++) {
      const [wx, , wz] = K.placeAt('qi', [x, 0, z]);
      for (let y = 1; y <= 3; y++) st.put(wx, y, wz, y === 3 ? (z >= 30 && z <= 34 ? ((x * 7 + z * 13) % 5 < 2 ? B.COARSE_DIRT : B.GRAVEL) : (x * 7 + z * 13) % 10 < 9 ? B.SAND : B.SANDSTONE) : B.SAND);
    }
    st.world.light?.relightAll?.();
  };
  const W = await K.buildWorld({ gameLand: true, merge: true, places: ['qi'], edit });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) {
    const [g, ...rest] = landPlan2(['goldport', 'luvale', 'jura']).places;
    const box = placeBox2('goldport', [WEST.x0, PLACES2.goldport.box[1], PLACES2.goldport.box[2], PLACES2.goldport.box[3]]); g.box = box; g.keep = [box];
    stage.landPlan.places.push(g, ...rest);
  }
  stage.groundPlane.material.color.set(0xd6c58e);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  let skyOf = null; K.gameLook(stage, { sunDirection: t => skyOf?.(t) ?? null });   // (the pocket kit: a flash's sky from its pocket, sets.sky(pk.sky()))
  let key = null;
  const keyOf = name => (name === 'thr' ? 'e2Hall' : name === 'gate' || name === 'charge' || name === 'courier' ? 'e2Gate' : name === 'drums' || name.startsWith('lu') || name.startsWith('esc') ? 'e2Highway' : 'e2Gorge');
  const light = (site, t, shot) => { const k = keyOf(shot); if (k !== key) { key = k; K.applyLight(stage, K.LIGHT_I, k); } };
  // ---- the banner: a pole in the fist with a cross-bar and a teal cloth with a white band (INVENTIONS I6-1); head end up, as cast.html's staves
  const pole = new T.MeshLambertMaterial({ color: 0x6b4a2a }), teal = new T.MeshLambertMaterial({ color: 0x1f8a8f, side: T.DoubleSide }), white = new T.MeshLambertMaterial({ color: 0xf2f2ec, side: T.DoubleSide });
  const banner = hand => {
    const g = new T.Group(); g.name = 'banner'; g.userData.hold = 'upright'; hand.add(g);
    const part = (sz, at, mat) => { const m = new T.Mesh(new T.BoxGeometry(...sz), mat); m.position.set(...at); m.castShadow = true; g.add(m); return m; };
    part([.06, 4.3, .06], [0, 1.35, 0], pole); part([.07, .1, .07], [0, 3.58, 0], white); part([.06, .06, .96], [0, 3.38, 0], pole);
    part([.03, 1.5, .9], [0, 2.6, 0], teal); part([.035, .34, .9], [0, 2.7, 0], white);
    return g;
  };
  return { stage, scene, W, light, F, keyOf, banner, sky: f => { skyOf = f; }, atG: (x, y, z) => K.placeAt('qi', [x, y, z]), atL: (x, y, z) => placeAt2('luvale', [x, y, z]), atJ: (x, y, z) => placeAt2('jura', [x, y, z]) };
}
