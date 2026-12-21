import * as T from 'three';
import { raiseThrone, DAIS, THRONE } from '../../../episode-2/clips/clip03/throne.js';
import { blockTex, blockMaterial, texBox } from '../../../../claudeStage.js';
import * as K from '../common.js';

// THE THRONE HALL as a module for clips 26 and 29-31 (V.1, VI.1a-VI.1c and the like): the Gilded Throne Hall of Goldport as episode 2 builds it (episode 2's `buildGoldport`, imported
// unchanged), its throne and window light (episode 2's clip03/throne.js `raiseThrone`, imported unchanged) and the red cushions of V.1 (STORY.md V.1: "the cushions are the game's red wool").
// Hand-made (INVENTIONS I-18): the cushions, boxes in the game's red wool texture (a half-block thick), set on the dais and round the throne's feet. Coordinates are the hall's own
// (K.placeAt('qi', ...)): x east, z south; the floor is stood on at y 6, the dais top at 8; the throne at (15.83, 8, 32) faces west; the main door is in the west wall (x -18, z 29..35).
export { DAIS, THRONE };
export const F = 6;                                                       // the hall's floor: a figure stands at y 6
export const THRONE_X = 15.45, THRONE_Z = 32.0;                           // where a sitter's hips are (the seat's front edge, clip 3's SEAT)
export const SEAT_Y = DAIS + .69;                                         // the hips' height on the throne (clip 3: sprawled on the throne)
export const DOOR = { x: -18, z: 32 };                                    // the main door's middle (the west wall, z 29..35: 7 x 7 m)
export const CUSHIONS = [[13.4, 28.4, .3], [13.0, 35.6, -.4], [16.4, 28.9, .8], [16.2, 35.2, -.9], [12.4, 31.0, .2], [12.6, 33.4, -.2]];   // x, z, turn: on the dais top (x 12..17), clear of the throne's feet
/** The hall's dressing: the throne with its window lights, and the cushions. `at(x, y, z)` puts a hall mark in the world (K.placeAt('qi', ...)). -> { seat, sources, cushions } */
export async function raiseHall(scene, at) {
  const { seat, sources } = raiseThrone(scene, at);
  const wool = blockMaterial(await blockTex('red_wool.png')), cushions = [];
  const g = new T.Group(); g.name = 'cushions'; scene.add(g);
  for (const [x, z, turn] of CUSHIONS) { const m = texBox(g, [.7, .28, .7], at(x, DAIS + .14, z), wool); m.rotation.y = turn; cushions.push(m); }
  const sp = texBox(g, [1.3, .1, 1.0], at(15.6, DAIS + .59, 32), wool); sp.rotation.y = Math.PI / 2; cushions.push(sp);   // the seat's own red cushion
  return { seat, sources, cushions };
}
/** A figure sprawled on the throne (clip 3's pose for the duke on it, the thighs on its seat, the arms free for the clip's gestures). -> the body keys to spread into the pose; `fig` is the seated man. */
export function sprawl(fig, { lean = -.2, spine = -.05, headPitch = .05, headRoll = .1 } = {}) {
  const sX = fig.scale.x, crouch = (fig.legLen + (fig.spec.hipLift ?? 0)) * sX - (SEAT_Y - DAIS);
  return { crouch, legL: 1.5, kneeL: 1.5, legR: 1.5, kneeR: 1.5, lean, spine, headPitch, headRoll, legLz: -.3, legRz: .3 };
}
/** The hall's mark for the throne's sitter and the court's places: { x, z, yaw } in the world. */
export const markAt = (at, x, z, yaw) => { const [wx, , wz] = at(x, 0, z); return { x: wx, z: wz, yaw }; };
