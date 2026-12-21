import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { throne } from '../../../../brokenSetsGemini4.js';
import { buildGoldport, buildLuvale, landPlan2, placeBox2, placeAt2, PLACES2 } from '../../sets.js';
import * as K from '../common.js';

// Clip 17's two places, both Goldport by day: the Gilded Throne Hall as episode 2's sets.js builds it (clip 3's: the high windows as the light's sources, episode 1's throne on the dais) and the front gate with the road west of it
// (clip 6's: Goldport's box carried 85 m west over laid sand). One world; the film's light switches between the two as the cut does.
export const FH = 6, FG = 4, DAIS = 8;
export const WEST = { x0: -262, x1: -177, z0: -34, z1: 98 };
// (B-41, 2026-12-16) Chariot Hill (乘丘), in Luvale's own coordinates: the grass band north of the highway's fields (they end at z 30), its trees cleared; the game's plains rise beyond z 63 and x 191 (the box's edges)
export const HILL = { x0: 80, x1: 191, z0: 5, z1: 63 }, FL = 4;   // (B-41 r2: from z 5, the highway's fields between x 80 and 191 grassed over too: no wheat at Chariot Hill)   // (FL: the ground's top in Luvale, as at the gate)
export const QI_CAMP = { x: 165.5, z: 37 }, SOR_CAMP = { x: 132.5, z: 53 };   // the two blocks' middles (Qi's east, Sorrel's west: Luvale's riders come from the west and fall on Sorrel first)
export const HILL_AT = (x, y, z) => placeAt2('luvale', [x, y, z]);
export const TENTS = [[122, 44, 'sor'], [129, 44, 'sor'], [136, 44, 'sor'], [144, 31, 'qi'], [149, 31, 'qi'], [154, 31, 'qi']];   // a tent's west-south corner block (x0, z0): 4 long (x), 3 wide (z), 2 high; Sorrel's south of its block (clear of the riders' z 48.6..60.4 and Haldor's lane z 41.5), Qi's south-west of its block (clear of its fall back east)
K.SCENE_LIGHT.e2Hall = { place: 'qi', focus: [-2, 7, 32], fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 26 };
K.SCENE_LIGHT.e2Gate = { focus: K.placeAt('qi', [-190, 4, 32]), fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 34 };
K.SCENE_LIGHT.e2Hill = { focus: HILL_AT(146, FL, 46), fogNear: 120, fogFar: 420, horizon: 0xd8ecf8, shadow: 48 };   // (no place key: episode 1's lightOf reads a place from its own list, as clip 11's e2GateLu)   // (B-41: Chariot Hill; the shadow over both camps and the rout's run)

export async function makeSets() {
  const edit = st => {
    buildGoldport(st);
    { const [ax, , az] = K.placeAt('qi', [WEST.x0, 0, WEST.z0]), [bx, , bz] = K.placeAt('qi', [WEST.x1, 0, WEST.z1]); for (let cx = ax >> 4; cx <= bx >> 4; cx++) for (let cz = az >> 4; cz <= bz >> 4; cz++) st.world.getOrCreateChunk(cx, cz); }
    for (let x = WEST.x0; x <= WEST.x1; x++) for (let z = WEST.z0; z <= WEST.z1; z++) {
      const [wx, , wz] = K.placeAt('qi', [x, 0, z]);
      for (let y = 1; y <= 3; y++) st.put(wx, y, wz, y === 3 ? (z >= 30 && z <= 34 ? ((x * 7 + z * 13) % 5 < 2 ? B.COARSE_DIRT : B.GRAVEL) : (x * 7 + z * 13) % 10 < 9 ? B.SAND : B.SANDSTONE) : B.SAND);
    }
    // (B-41) Luvale, raised as clip 11 raises it, and Chariot Hill on its grass: the trees of the band cleared, the two camps' tents (the game's wool and terracotta: Sorrel's rust, Qi's blue with a gold ridge)
    buildLuvale(st);
    { const [ax, , az] = HILL_AT(HILL.x0, 0, HILL.z0), [bx, , bz] = HILL_AT(HILL.x1, 0, HILL.z1); for (let cx = ax >> 4; cx <= bx >> 4; cx++) for (let cz = az >> 4; cz <= bz >> 4; cz++) st.world.getOrCreateChunk(cx, cz); }
    for (let x = HILL.x0; x <= HILL.x1; x++) for (let z = HILL.z0; z <= HILL.z1; z++) { const [wx, , wz] = HILL_AT(x, 0, z); st.put(wx, FL - 1, wz, B.GRASS); for (let y = FL; y <= FL + 12; y++) st.put(wx, y, wz, B.AIR); }
    for (const [x0, z0, who] of TENTS) {
      const body = who === 'sor' ? B.ORANGE_TERRACOTTA : B.BLUE_WOOL, ridge = who === 'sor' ? B.WHITE_WOOL : B.YELLOW_WOOL;
      for (let dx = 0; dx < 4; dx++) for (let w = 0; w < 3; w++) { const [wx, , wz] = HILL_AT(x0 + dx, 0, z0 + w); st.put(wx, FL, wz, body); if (w === 1) st.put(wx, FL + 1, wz, ridge); }
    }
    st.world.light?.relightAll?.();
  };
  const W = await K.buildWorld({ gameLand: true, merge: true, places: ['qi'], edit });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) {
    const [g] = landPlan2(['goldport']).places, box = placeBox2('goldport', [WEST.x0, PLACES2.goldport.box[1], PLACES2.goldport.box[2], PLACES2.goldport.box[3]]); g.box = box; g.keep = [box];
    stage.landPlan.places.push(g, ...landPlan2(['luvale']).places);   // (B-41: Luvale's plains round Chariot Hill)
  }
  stage.groundPlane.material.color.set(0xd6c58e);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  const at = (x, y, z) => K.placeAt('qi', [x, y, z]);
  K.gameLook(stage);
  let key = null;
  const light = (site, t, shot, own = null) => { const k = own ?? (shot === 'out' || shot === 'back' ? 'e2Gate' : ['hill', 'rout', 'hunt', 'ow', 'wait', 'fall'].includes(shot) ? 'e2Hill' : 'e2Hall');   // (own: a cutaway's own key, B-33's door)
    if (k !== key) { key = k; K.applyLight(stage, K.LIGHT_I, k); } };
  // ---- the high windows' daylight (clip 3's): north and south walls (y 13..15) and the two behind the dais (x 18, y 11..14)
  const sources = [];
  const win = (x, y, z, intensity, range) => { const l = new T.PointLight(0xfff0d8, intensity, range, 1.5); l.position.set(...at(x, y, z)); scene.add(l); sources.push({ at: at(x, y, z), kind: 'window', color: '#fff0d8', intensity }); };
  for (const x of [-12, -6, -4, 2, 8]) { win(x + 1, 13.4, 19.8, 16, 26); win(x + 1, 13.4, 44.2, 12, 26); }
  for (const z of [27.5, 36.5]) win(16.8, 12.4, z, 16, 22);
  const seat = throne(scene); seat.scale.set(1.6, 1, 1.7); seat.position.set(...at(15.5 + .475 * .7, DAIS, 32)); seat.rotation.y = Math.PI / 2;
  // ---- the banner (clip 6's): a pole in the fist with a cross-bar and a cloth; here Luvale's teal on white
  const pole = new T.MeshLambertMaterial({ color: 0x6b4a2a }), teal = new T.MeshLambertMaterial({ color: 0x1f8a8f, side: T.DoubleSide }), white = new T.MeshLambertMaterial({ color: 0xf2f2ec, side: T.DoubleSide });
  // (B-41) each realm's colours (places.js REALMS): Luvale's teal on white, Qi's azure and gold, Sorrel's rust and cream
  const COLOURS = { qi: [0x2a62c4, 0xe4b838], sorrel: [0xa8502a, 0xe2d4b2] }, mats = {};
  const matsOf = realm => (realm === 'luvale' ? [teal, white] : (mats[realm] ??= COLOURS[realm].map(c => new T.MeshLambertMaterial({ color: c, side: T.DoubleSide }))));
  const banner = (hand, realm = 'luvale', { turn = false } = {}) => {   // (turn: the cloth and the cross-bar a quarter-turn round the pole, for a fist that holds it so; B-41 r2)
    // (hung at the grip, in the fist: the upright carry turns it about its own origin, so an offset on the grip stood the
    //  pole 17 cm out in front of the fist, B-36; the pole's foot ends 0.3 m under the fist, clear of the rider's shin)
    const g = new T.Group(); g.name = 'banner'; g.userData.hold = 'upright'; hand.add(g);
    const part = (sz, p, mat) => { const m = new T.Mesh(new T.BoxGeometry(...sz), mat); m.position.set(...p); m.castShadow = true; g.add(m); return m; };
    part([.06, 3.8, .06], [0, 1.6, 0], pole); part([.07, .1, .07], [0, 3.58, 0], white); part(turn ? [.96, .06, .06] : [.06, .06, .96], [0, 3.38, 0], pole);
    const [cloth, band] = matsOf(realm);
    part(turn ? [.9, 1.5, .03] : [.03, 1.5, .9], [0, 2.6, 0], cloth); part(turn ? [.9, .34, .035] : [.035, .34, .9], [0, 2.7, 0], band);
    return g;
  };
  // (B-41) a banner staked in the ground at a camp: the same pole and cloth, its foot in the turf (the group's origin is the foot, 3.5 cm up: lying flat, the pole rests on the grass);
  // fall(k): 0 standing, 1 flat on the ground, toppled toward +x about its foot
  const staked = (x, z, realm) => {
    const g = new T.Group(); g.name = 'staked banner (' + realm + ')'; g.position.set(...HILL_AT(x, FL + .035, z)); scene.add(g);
    const [cloth, band] = matsOf(realm), part = (sz, p, mat) => { const m = new T.Mesh(new T.BoxGeometry(...sz), mat); m.position.set(...p); m.castShadow = true; g.add(m); return m; };
    part([.06, 3.8, .06], [0, 1.9, 0], pole); part([.07, .1, .07], [0, 3.85, 0], band); part([.06, .06, .96], [0, 3.68, 0], pole);
    part([.03, 1.5, .9], [0, 2.9, 0], cloth); part([.035, .34, .9], [0, 3.0, 0], band);
    g.userData.fall = k => { g.rotation.z = -(Math.PI / 2) * Math.min(1, Math.max(0, k)); };
    return g;
  };
  return { stage, scene, at, W, light, FH, FG, seat, banner, staked, lightSources: sources };
}
