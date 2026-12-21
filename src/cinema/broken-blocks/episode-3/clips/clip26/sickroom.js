import * as T from 'three';
import { parseBlockState } from '../../../../../worldgen/template.js';
import { gameBlockFromState } from '../../../../../io/gameBlockStates.js';
import { PLACES3, placeAt3, G0 } from '../../sets.js';

// GALEN'S SICKROOM as a module for clips 26 (the flash under `ep3-bors-urgent`) and 27-28 (V.2, the deathbed): episode 3's `chambers` place (sets.js: walls x 4..18, z -8..6, spruce between logs, oak floor, the window south under open trapdoors, the door
// north, a lantern at (16, 4, -6)) with the one thing sets.js leaves to the clips, the game's red bed (the bed as episode 1 made it, `minecraft:red_bed`): its head to the east wall, between the window and the lantern. Coordinates are the sickroom's own
// (placeAt3('chambers', ...)): x east, z south, a figure stands at y 4 (G0). Hand-made: nothing but the lights (the lantern's glow, a dim bounce at the window): INVENTIONS I-18. `lieAt` is where a man lies on the bed.
export const ST = (x, y, z) => placeAt3('chambers', [x, y, z]);
export const BED = { head: [16, 0], foot: [15, 0], top: G0 + .5625 };               // the bed's two blocks (x, z), the top of the mattress (a figure lies at y G0 + .5625)
export const EAST = -Math.PI / 2;
/** Where a man lies on the bed (the figure's origin is his feet; `lie: 'back'` lays him on his back, his head toward the side OPPOSITE his heading: yaw WEST lies him head east, as seen in clip 26's frames): { x, z, yaw, y } in the sickroom's own coordinates. */
export const WEST = Math.PI / 2;
export const LIE = { x: 15.12, z: BED.head[1] + .5, yaw: WEST, y: BED.top };   // (lying flat: the scout found the pelvis under the mattress; clips 26-27 prop him up instead: PROP)
/** Galen propped on his pillows (the story: "propped on pillows in his bed"): sitting up against the east wall's end of the bed, his legs along the mattress, facing west (his right side, the shoulder Haldor's hand lands on, is north). { x, z, yaw, y } in the sickroom's own coordinates. */
export const PROP = { x: 16.35, z: BED.head[1] + .5, yaw: WEST, y: BED.top };
/** The body keys of the propped sitter (hips on the mattress, the legs straight along it, leaning back on the pillows): spread into the pose. */
export function propped(fig, { lean = -.22, spine = -.04, headPitch = .06, headRoll = -.05 } = {}) {
  const sX = fig.scale.x, crouch = (fig.legLen + (fig.spec.hipLift ?? 0)) * sX - .56;
  return { crouch, legL: 1.5, kneeL: .08, legR: 1.5, kneeR: .08, lean, spine, headPitch, headRoll, legLz: -.12, legRz: .12 };
}
/** World edit: the game's bed in Galen's sickroom (build it into the stage with the rest: `st` is the claudeStage). */
export function sickroomEdit(st) {
  const [ox, oz] = PLACES3.chambers.offset;
  const state = (x, y, z, s) => { const p = parseBlockState(s), { id, orientation } = gameBlockFromState(p); st.put(x + ox, y, z + oz, id); if (orientation) st.world.applyStructureOrientation?.({ x: x + ox, y, z: z + oz, id, name: p.name, ...orientation }); };
  state(BED.foot[0], G0, BED.foot[1], 'minecraft:red_bed[facing=east,part=foot]');
  state(BED.head[0], G0, BED.head[1], 'minecraft:red_bed[facing=east,part=head]');
}
/** The room's lights: the lantern's warm glow by the door, a lamp low by the bed, a faint cool bounce at the window. -> { lights, sources } (the look's `sources`: the lantern and the lamp) */
export function raiseSickroom(scene) {
  const mk = (color, I, range, [x, y, z], decay = 1.6) => { const l = new T.PointLight(color, I, range, decay); l.position.set(...ST(x, y, z)); scene.add(l); return l; };
  const lights = [mk(0xffb066, 5.5, 7.5, [16.0, G0 + 1.6, -5.4]), mk(0xffc88a, 3.2, 5.0, [13.6, G0 + 1.5, 2.2]), mk(0x7f95d8, 2.6, 7, [11, G0 + 2.2, 4.4], 1.5)];
  const sources = [{ at: ST(16.0, G0 + 1.6, -5.4), kind: 'lamp', color: '#ffb066', intensity: 5.5 }, { at: ST(13.6, G0 + 1.5, 2.2), kind: 'lamp', color: '#ffc88a', intensity: 3.2 }];
  return { lights, sources };
}
