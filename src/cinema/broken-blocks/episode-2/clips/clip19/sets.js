import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { buildKestrel, buildGoldport, landPlan2, placeAt2, G0 } from '../../sets.js';
import { raiseField } from '../flashes/v2/field.js';
import * as K from '../common.js';

// Clip 19's place (IV.1, the knife at Kestrel): Kestrel as episode 2's sets.js builds it (CONTINUITY 2.7: the grassy hill, its crest flat within 9 m of the centre at y 9 and 6 m above the plain, the paths 3 m wide along x -2..1 with
// stone-brick steps, the platform of stone bricks x -7..7, z -7..7, top y 9, the peace altar of chiseled stone bricks x -2..2, z -1..1, one block over it: top y 11), at its own offset (4192, -1520) with its own game's plains to its own
// horizon (gameLook), by day. Nothing hand-made in the place: the altar, the platform and the hill are the game's blocks.
// (B-35, 2026-12-15: the three years of war under ha-boast and ga-cost, shown in real places of the story, places.js: the pocket kit's way, SKILL_CALLS rule 0c) two more places are raised in this world:
//   - Luvale (places.js luvaleHighway / wheatStrip: sets.js buildLuvale, its fields grass but for the strip, as flashes/v2/field.js raiseField): the battles on her border fields and Qi's wounded on her highway;
//   - Goldport (places.js goldportTreasury: sets.js buildGoldport, one land with episode 1's Qi, which this world already raises): the treasury, three of its five gold blocks gone (the story: "half empty").
export const F = 10;                                       // a figure stands at y 10 (the platform's top is y 10: its blocks fill y 9)
export const LU_Y = G0, TRE_Y = G0 + 2;                    // Luvale's plains (stand at 4); the treasury's floor (stand at 6)
K.SCENE_LIGHT.e2Kestrel = { focus: placeAt2('kestrel', [0, 10, 0]), fogNear: 160, fogFar: 600, horizon: 0xd8ecf8, shadow: 36 };    // (in this page's memory only)
// the war years, each battle its own day (B-35): a clear morning on the east fields, a dusty afternoon on the south fields, an overcast evening on the north fields; the highway home; the treasury by its high windows
K.SCENE_LIGHT.e2War19a = { focus: placeAt2('luvale', [162, 5, 20]), fogNear: 160, fogFar: 600, horizon: 0xd8ecf8, shadow: 40 };
K.SCENE_LIGHT.e2War19b = { focus: placeAt2('luvale', [92, 5, -20]), fogNear: 45, fogFar: 230, horizon: 0xd9c29a, shadow: 40 };
K.SCENE_LIGHT.e2War19c = { focus: placeAt2('luvale', [36, 5, 20]), fogNear: 70, fogFar: 330, horizon: 0xaeb8c4, shadow: 40 };
// (B-44: two more battles of the years, each its own weather: a cold dawn mist on the middle fields, a dry golden dusk on the far east fields)
K.SCENE_LIGHT.e2War19d = { focus: placeAt2('luvale', [105, 5, 20]), fogNear: 26, fogFar: 150, horizon: 0xc9d0d4, shadow: 40 };
K.SCENE_LIGHT.e2War19e = { focus: placeAt2('luvale', [162, 5, -18]), fogNear: 70, fogFar: 280, horizon: 0xe6c88e, shadow: 40 };
K.SCENE_LIGHT.e2Trudge19 = { focus: placeAt2('luvale', [26, 5, 0]), fogNear: 90, fogFar: 420, horizon: 0xc8ccc8, shadow: 24 };
K.SCENE_LIGHT.e2Tre19 = { focus: placeAt2('goldport', [-3, 7, 53]), fogNear: 60, fogFar: 260, horizon: 0xd8ecf8, shadow: 18 };
// the treasury's gold (sets.js goldport: five blocks at y F + 0 = 6): three taken
const GOLD_GONE = [[-10, 48], [-11, 49], [7, 48]];

export async function makeSets() {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: ['qi'], edit: st => {
    buildKestrel(st);
    raiseField(st);                                                            // (Luvale: buildLuvale, then its fields grass but for the strip)
    buildGoldport(st);
    const [gx, gz] = placeAt2('goldport', 0, 0); for (const [x, z] of GOLD_GONE) st.put(x + gx, TRE_Y, z + gz, B.AIR);
    st.world.light?.relightAll?.(); } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan2(['kestrel', 'luvale']).places);
  stage.groundPlane.material.color.set(0x8fae5a);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  const at = (x, y, z) => placeAt2('kestrel', [x, y, z]);
  const atLu = (x, y, z) => placeAt2('luvale', [x, y, z]), atGo = (x, y, z) => placeAt2('goldport', [x, y, z]);
  K.gameLook(stage);
  let lit = null;
  const light = (site, t, key = 'e2Kestrel') => { if (lit !== key) { lit = key; K.applyLight(stage, K.LIGHT_I, key); } };   // (B-33: the field's cutaway names its own key, flashes/field.js)
  return { stage, scene, at, atLu, atGo, W, light, F };
}
