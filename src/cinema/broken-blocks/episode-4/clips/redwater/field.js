// The battle of the Redwater (STORY.md I.2, clips 3-6), its field: the episode's `redwater` place (sets.js, CONTINUITY.md 2.2) built in the game's land, sky
// and fog (guideline 15), its marks in the place's own coordinates (x east, z south, metres), the ground a man stands on everywhere a host walks (the
// banks, the shelves, the riverbed), and the one light of the whole battle (CONTINUITY.md 4: a grey winter day; the look rig's `natural` at `overcast`,
// LOOK L5's haze kept to the far fog, no glare). Every clip of the battle builds its world here, so the four clips stand on one field.
//
// What changed from the alliance-rush test's field (allianceRushField.js, allianceRushPlan.js groundY): the test's plain and terrace are the Redwater's
// banks and river; its fronts' axis (x, west to east) is the Redwater's z (north to south): Sorrel stands where the alliance stood, Chu comes from the south
// across the water; the run between the fronts is the north bank's flat (z -90 .. -27: 63 m, the fronts meet 5.8 s after the order at the user's 5.8 m/s;
// the test's is 100 m). (Changed 2026-12-18, the lead's look at clip 3: Sorrel's line was at z -46, 22 m from Chu's, the fronts met 2.6 s after the order.)
import { buildPlaces, landPlan4, placeAt4, REDWATER, G0 } from '../../sets.js';
import * as K from '../common.js';
import { BLOCKS as B } from '../../../../../blocks.js';

export const PLACE = 'redwater';
export const [OX, OZ] = placeAt4(PLACE, 0, 0);
/** A mark of the place in the world: at(x, y, z) -> [x, y, z]; W2(x, z) -> [x, z]. */
export const at = (x, y, z) => placeAt4(PLACE, [x, y, z]);
export const W2 = (x, z) => placeAt4(PLACE, x, z);
export { REDWATER, G0 };

/** The water's top (a source block's surface is 8/9 of the way up: the block at y G0 - 2), and the bed a man in it stands on. */
export const BED = G0 - 2, SURFACE = G0 - 2 + 8 / 9;
/** Sorin's knoll: its top (r 3) a figure stands on at y G0 + 4. */
export const KNOLL = { x: REDWATER.knoll[0], z: REDWATER.knoll[1], top: G0 + REDWATER.knollTop, r: 3 };
const knollH = (x, z) => { const r = Math.hypot(x - KNOLL.x, z - KNOLL.z); return r <= 3 ? 4 : Math.max(0, Math.round(4 - (r - 3) / 2.5)); };
/** The height a figure stands at on a block column (the place's own blocks, sets.js redH): the banks G0, the shelves (z -15, z 14) G0 - 1, the bed G0 - 2. */
export function standY(x, z) {
  const c = Math.floor(z);
  if (c >= REDWATER.water[0] && c <= REDWATER.water[1]) return BED;
  if (c === REDWATER.shelves[0] || c === REDWATER.shelves[1]) return G0 - 1;
  return c < REDWATER.shelves[0] ? G0 + knollH(Math.floor(x), c) : G0;
}
const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
/** The ground under a copy that walks north or south across the river (a host's path): the two one-block steps at each bank eased over 0.7 m, so a rank
 *  goes down into the water and up out of it instead of dropping a metre in one frame (a copy has no climb; a full figure is walked by its own route). */
export function wadeY(z) {
  const [n, s] = REDWATER.water;   // (-14 .. 13: the water's cells; the shelves z -15 and z 14 are a block up, the banks a block above them)
  return BED + smooth(s + .65, s + 1.35, z) + smooth(s + 1.65, s + 2.35, z) + (1 - smooth(n - .35, n + .35, z)) + (1 - smooth(n - 1.35, n - .65, z));
}

/** The marks of the battle (the place's own coordinates; CONTINUITY.md 2.2 for the line, the knoll and the water). */
export const MARKS = {
  ford: { x: -4, from: 160, to: -30 },                // Chu's way across: the column's middle line, south to north (between the south bank's oaks at (-11, 49) and (3, 50));
  //                                                     from z 160 (was 80, 2026-12-18): the column's tail (battle.js TAIL) marches on it beyond the place's edge (z 79)
  southRoad: { x: [-12, 4], z: [66, 112] },            // the ground the column's tail marches on: levelled to the bank past the place's edge, trees cleared (made here)
  lane: { x: [-9.5, 1.5] },                            // the reeds trodden flat where the column goes into the water and out of it (made here: sets.js is the lead's)
  sorrel: { x: -4, front: -90 },                       // Sorrel's line: its front rank's middle (x -24 .. 16, three ranks back to z -93.4), facing south, 34 m behind Sorin's knoll
  //                                                     (2026-12-18, the lead: was z -46; moved north so the run to Chu's line is A's length in time: battle.js PT.meet)
  northField: { x: [-30, 22], z: [-97, -60] },         // the ground Sorrel's line stands on and runs over: levelled to the banks past the place's edge (z -80), its trees cleared (made here)
  chuLine: { x: -4, front: -25 },                      // Chu's line, formed on the north bank (clip 4): its front's middle, facing north (2026-12-18, clip 4: was -22; its first rank at z -27)
  zoltan: { x: 9.2, z: 19.6 },                         // Zoltan's horse on the far bank, beside the ford, watching the column go in
  banner: { x: 7.0, z: 18.7 },                         // Chu's banner and its bearer, at the horse's head
};

// the one light of the battle: a grey winter day (CONTINUITY.md 4, I.2: 冬十一月; LOOK L5 overcast battle), the sky's light from overhead and a little south-west,
// soft shadows; the far land into a grey haze (the battle's haze, held to the fog: no rose glow, no white wash)
export const LIGHT = { ...K.LIGHT_I, sun: [-.28, .88, .38], sunColor: 0xd6d8dc, sunI: 1.05, hemiSky: 0xa6b0bc, hemiGround: 0x5e5c4a, hemiI: 1.0,
  top: 0x7f8996, horizon: 0xaeb4ba, glow: 0xb8bcc0, fog: 0xa2a9b0, exposure: 1.05, hills: 0x77827e };

/**
 * The world of the battle: the Redwater in the game's land and look, the lane through the reeds, the light. -> { stage, scene, light, at, W2, OX, OZ }
 * (clip 3's opening, B-06, 2026-12-19) A clip that also shows other places in the same world names them: `places` (episode 1's, built by buildWorld),
 * `edit` (more building in the same edit), `plans` (their land plans' places) and `lights` ({ site: [LIGHT, SCENE_LIGHT key] }); light(site) then
 * changes the light only when the site changes (the Redwater's for any site not named).
 */
export async function makeField({ far = 460, clear = [], places = [], edit = null, plans = [], lights = {} } = {}) {
  const W = await K.buildWorld({ gameLand: true, merge: true, places, edit: st => {
    edit?.(st);
    buildPlaces(st, [PLACE]);
    // the column's lane: the game's sugar cane on the two shelves and the south bank's edge cleared where the host goes through (it is trodden flat)
    const [x0, x1] = MARKS.lane.x;
    for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) for (const z of [REDWATER.shelves[0], REDWATER.shelves[1], REDWATER.shelves[1] + 1]) for (let y = G0 - 2; y <= G0 + 3; y++)
      if (st.world.getVoxel(x + OX, y, z + OZ) === B.SUGAR_CANE) st.put(x + OX, y, z + OZ, B.AIR ?? 0);
    // ... and before Zoltan's place on the south bank, where the lens looks at him from over the water (2026-12-18, the critics: reeds in the picture's corner)
    // (clear: more boxes [x0, x1, z0, z1] a clip clears the same way: clip 4's drums east of Zoltan, seen from over the water; clip 3 clears none)
    for (const [ax, bx, az, bz] of [[5, 16, 9, 19], ...clear]) for (let x = ax; x <= bx; x++) for (let z = az; z <= bz; z++) for (let y = G0 - 2; y <= G0 + 3; y++)
      if (st.world.getVoxel(x + OX, y, z + OZ) === B.SUGAR_CANE) st.put(x + OX, y, z + OZ, B.AIR ?? 0);
    // the riverbed all mud (2026-12-18, the lead's look at clip 3: "the river does not read as water"): the water is the game's own (meshWorld's
    // { water: 'game' }, src/water.js: its waves made in the shader, no texture, so no strip or frame or scale to draw wrongly), translucent without the
    // game's refraction pass and one block deep, so the bed shows through it at full strength; the set laid the bed as a scatter of sand (35%) and mud,
    // and from above that scatter WAS the river: a maze of pale and dark tiles. Over one brown bed the water reads as water (STORY I.2: "the brown
    // current"). sets.js is the lead's: changed here.
    const [wn, ws] = REDWATER.water;
    for (let x = -96; x <= 95; x++) for (let z = wn - 1; z <= ws + 1; z++) for (let y = G0 - 6; y <= G0 - 2; y++)
      if (st.world.getVoxel(x + OX, y, z + OZ) === B.SAND) st.put(x + OX, y, z + OZ, B.MUD);
    // the north field: past the place's edge (z -80) the game's plains, levelled to the banks' height under Sorrel's line; trees and plants cleared where it stands and runs
    const NF = MARKS.northField, AIR = B.AIR ?? 0;
    for (let x = NF.x[0]; x <= NF.x[1]; x++) for (let z = NF.z[0]; z <= NF.z[1]; z++) {
      for (let y = G0; y <= G0 + 14; y++) if (st.world.getVoxel(x + OX, y, z + OZ) !== AIR) st.put(x + OX, y, z + OZ, AIR);
      if (z < -80) { for (let y = G0 - 4; y < G0 - 1; y++) st.put(x + OX, y, z + OZ, B.DIRT); st.put(x + OX, G0 - 1, z + OZ, B.GRASS); }
    }
    const SR = MARKS.southRoad;
    for (let x = SR.x[0]; x <= SR.x[1]; x++) for (let z = SR.z[0]; z <= SR.z[1]; z++) {
      for (let y = G0; y <= G0 + 14; y++) if (st.world.getVoxel(x + OX, y, z + OZ) !== AIR) st.put(x + OX, y, z + OZ, AIR);
      if (z > 79) { for (let y = G0 - 4; y < G0 - 1; y++) st.put(x + OX, y, z + OZ, B.DIRT); st.put(x + OX, G0 - 1, z + OZ, B.GRASS); }
    }
    st.world.light?.relightAll?.();
  } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan4([PLACE]).places, ...plans);
  stage.camera.far = far; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e4Redwater = { focus: at(-4, G0 + 2, -10), fogNear: 70, fogFar: 330, horizon: LIGHT.horizon, shadow: 60 };   // (in this page's memory only: episode 1's file is not edited)
  K.gameLook(stage);
  const SITES = { redwater: [LIGHT, 'e4Redwater'], ...lights };
  let site = null;
  const light = (want = 'redwater') => { const k = SITES[want] ? want : 'redwater'; if (k === site) return; site = k; K.applyLight(stage, ...SITES[k]); };
  return { stage, scene, W, light, at, W2, OX, OZ, G0, standY, wadeY, SURFACE, BED, KNOLL, MARKS, LIGHT };
}
