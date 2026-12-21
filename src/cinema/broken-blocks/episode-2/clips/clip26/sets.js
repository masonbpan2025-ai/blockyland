import * as T from 'three';
import * as DR from '../../../../cineDrum.js';
import { flag, EMBLEMS } from '../../../../brokenSetsGemini4.js';
import * as K from '../common.js';
import { makeSets as makeWar, TABLE, F, TOP, SPOT, MYAW, STD, EM, EYAW, QB } from '../clip25/sets.js';

// Clip 26's two places in one world: clip 25's war room as it ends (imported, not rebuilt) and Goldport's parade square (episode 2's sets.js: x -162..-74, z -50..114, polished andesite with smooth-stone lines every
// 8 m), by day. On the square (clips/INVENTIONS.md I26-1..): Qi's corps of five great drums (the drumming skill's makeDrum, drummers behind them), and the two standards on tall poles in front of the host: the Emperor's
// crimson standard (episode 1's flag(): the cloth that waves, crimson with two gold bands, as clip 23's table standard) beside Qi's anchor banner (flag() with EMBLEMS.anchor, exactly as episode 1 draws it).
export { TABLE, F, TOP, SPOT, MYAW, STD, EM, EYAW, QB };
export const FP = 4;                                         // a figure stands at y 4 on the square
export const HM = [-107, 32];                                // Haldor's mark, facing west; the host stands west of it
export const DX = -114.2, DZ = i => 32 + (i - 2) * 6.5;      // the five great drums: x, z of each
export const FLAGS = { x: -118, crimson: 28.7, anchor: 35.3 };
K.SCENE_LIGHT.e2Parade = { focus: K.placeAt('qi', [-118, 4, 32]), fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 56 };   // (in this page's memory only)

export async function makeSets() {
  const sets = await makeWar(), { scene, at, stage } = sets;
  const GREAT = { radius: .8, height: .74, head: 1.02, sides: 16, tilt: .12 };
  const drums = [0, 1, 2, 3, 4].map(i => { const d = DR.makeDrum({ name: 'corps drum', ...GREAT, seed: 20 + i }); d.position.set(...at(DX, FP, DZ(i))); d.rotation.y = -Math.PI / 2; scene.add(d); d.updateWorldMatrix(true, true); return d; });
  const crimson = flag(scene, at(FLAGS.x, FP, FLAGS.crimson), '#a8182c', g => { g.r(0, .14, 1, .1, '#e0b838'); g.r(0, .76, 1, .1, '#e0b838'); g.r(.4, .4, .2, .2, '#e0b838'); }, 10, { w: 2.6 });
  crimson.rotation.y = Math.PI / 2; crimson.name = 'crimson standard';
  const anchor = flag(scene, at(FLAGS.x, FP, FLAGS.anchor), '#2a5ab0', EMBLEMS.anchor, 10, { w: 2.6 });
  anchor.rotation.y = -Math.PI / 2; anchor.name = 'anchor banner';
  for (const f of [crimson, anchor]) f.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
  let key = null;
  const light = (site, t, shot) => { const k = shot === 'war' ? 'e2War' : 'e2Parade'; if (k !== key) { key = k; K.applyLight(stage, K.LIGHT_I, k); } };
  return { ...sets, drums, crimson, anchor, light };
}
