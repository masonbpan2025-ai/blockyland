import * as T from 'three';
import { throne } from '../../../../brokenSetsGemini4.js';
import * as C from '../../../../brokenCastGemini4.js';
import * as K from '../common.js';

// The place `goldportThrone` (places.js; the pocket kit's rows, 2026-12-15): clip 3's throne and its dressing, moved out of
// clip03/sets.js so that a clip which builds Goldport (buildGoldport) can raise them in its own hall. Clip 3 calls the same
// functions in the same order, so its picture is unchanged. Coordinates are the hall's (K.placeAt('qi', ...): clip 3's `at`).
//   raiseThrone(scene, at)            the hall's high windows' daylight and the two lamps before the dais, then the throne
//   restingCrown(scene, at, { scale }) the cast's crown prop (cast.js xander(): C.crown, gold, no gem, .54 wide) lying on the
//                                       throne's cushion where clip 5's crown came to rest (clip05.js:172-174, the land and its roll)
export const DAIS = 8;              // the dais's top
export const THRONE = { w: 1.6, k: 1.7 };   // the throne's width and depth as set (episode 1's throne() is 1.5 wide, its back 0.525 m behind a sitter's hips)
export const THRONE_AT = [15.5 + .475 * (THRONE.k - 1), DAIS, 32];   // its place on the dais, facing west
export const CROWN_REST = [15.25 + .32, DAIS + .58, 32.45 - .24];      // clip 5: LAND (15.25, F + .58, 32.45, F the dais) and the roll .4 m along (.8, -.6)
K.SCENE_LIGHT.e2Hall = { place: 'qi', focus: [8, 7, 32], fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 24 }; // (in this page's memory only: episode 1's file is not edited)

/** The hall's window light and the throne. -> { seat, sources (the look's: each window's daylight), lights } */
export function raiseThrone(scene, at) {
  // ---- the high windows' daylight: north and south walls (y 13..15) and the two behind the dais (x 18, y 11..14)
  const sources = [], lights = [];
  const win = (x, y, z, intensity, range) => { const l = new T.PointLight(0xfff0d8, intensity, range, 1.5); l.position.set(...at(x, y, z)); scene.add(l); lights.push(l); sources.push({ at: at(x, y, z), kind: 'window', color: '#fff0d8', intensity }); };
  for (const x of [-4, 2, 8]) { win(x + 1, 13.4, 19.8, 38, 26); win(x + 1, 13.4, 44.2, 38, 26); }
  // (the skills-fix round, 2026-12-14: these two hung 1.2 m from the east wall at 30 cd: that wall, white quartz, took some twenty times the room's light and, with the bloom and the
  //  lens's blur, washed the throne shot white (the audit's clip 3 row 5). Their light now falls from in front of the dais, high, 4.4 m off the wall, at about half: the duke is lit from the front)
  for (const z of [27.5, 36.5]) win(13.4, 12.8, z, 16, 20);
  // ---- the throne on the dais (episode 1's throne(): its back to the east wall, facing west)
  // (room for the seated duke's moves, film/README.md guideline 2: his overarm throw takes the hand 0.74 m behind his hips and his arms hang at the arms' inner faces, so the throne's depth is
  //  stretched behind the seat (the front edge and his mark stay) and its width opened, INVENTIONS I3-6; the probe is clip03/seat.mjs)
  const seat = throne(scene); seat.scale.set(THRONE.w, 1, THRONE.k); seat.position.set(...at(...THRONE_AT)); seat.rotation.y = Math.PI / 2;
  return { seat, sources, lights };
}

/** The crown at rest on the cushion: a group at the rest, the crown in it as C.crown puts it on a head (scale: a head's world scale, so it is the cast's size). */
export function restingCrown(scene, at, { scale = 1, turn = .6 } = {}) {
  const g = new T.Group(); g.name = 'restingCrown';
  C.crown(g, 0, { c: '#e4bc3c', gem: false, w: .54 });
  g.position.set(...at(...CROWN_REST)); g.rotation.y = turn; g.scale.setScalar(scale);
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  scene.add(g); return g;
}
