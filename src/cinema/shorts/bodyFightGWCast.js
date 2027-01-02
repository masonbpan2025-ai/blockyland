// The BODY_FIGHT skill test with the game's own mobs: the cast. Iron Golem and Warden exactly as the game draws them
// (originalMobs.js: vanilla sheets, vanilla boxes), on the fight engine's rig. No faces, hair, cloth or armour are added.
import * as T from 'three';
import { createVanillaIronGolem, createVanillaWarden } from './originalMobs.js';
import { fighterRig, jointCaps } from '../cineBodyFightOpus.js';

/**
 * The moves were written for Tao (2.43 blocks tall, head centre at 1.95 in his close-up) and Yue (2.19, 1.82). At these sizes the
 * mobs' heads are where the lenses look (1.87 and 1.76), and as many blows arrive as in the original (63 of 66 on the other body).
 */
export const SCALE = Object.freeze({ golem: .86, warden: .7 });

export async function buildCast(scene) {
  const [golem, warden] = await Promise.all([createVanillaIronGolem({ name: 'golem', scale: SCALE.golem }), createVanillaWarden({ name: 'warden', scale: SCALE.warden })]);
  for (const [fig, skin] of [[golem, '#b5aca0'], [warden, '#0f2027']]) {
    fighterRig(fig, { skin }); jointCaps(fig); noFingers(fig); slimJoints(fig);
    fig.userData.hero = true; scene.add(fig);
  }
  liftDarks(warden);
  return { golem, warden };
}

/**
 * Room for wider bodies. The takes were keyed for two people; where a mob's box does not fit, the engine pushes the two apart (sideways,
 * for heads as wide as these) or jerks a striker to and from his mark. The same beats on the same frames, keyed from where these two fit.
 */
export function makeRoom({ r3, r25, r26, r34 }) {
  r3.S.k(131, { x: .34 }).k(134, { x: .62 }).k(140, { x: .62 });                                           // the Warden's reach is short: it comes in over more frames
  r25.N.k(874, { x: .72 }).k(882, { x: 1.0 }).k(898, { x: .84 }).k(904, { x: .5 }).k(909, { x: .34 });      // the Golem's is long: its four straights from further off
  r26.S.k(977.2, { x: -.5 }).k(979, { x: -.48 }); r26.N.k(977.2, { x: .88 }).k(979.6, { x: .88 });        // the headbutt, brow to face and not beside it
  r34.N.k(1337, { x: .9 }).k(1346, { x: .86 });                                                            // the straight into the Warden's face
}

/** The engine opens a hand into a palm and fingers; these mobs' arms end in a block, open or closed. */
function noFingers(fig) {
  const R = fig.userData.fighter; for (const k of ['L', 'R']) R.palm[k].g.removeFromParent();
  R.open = () => {};
}

/** A limb folded flat lays its lower half in the very plane of its upper half, and the two flicker: the lower half is 4% slimmer. */
function slimJoints(fig) { for (const k of ['foreL', 'foreR', 'shinL', 'shinR']) fig[k].scale.set(.96, 1, .96); }

/**
 * The Warden's sheet is nearly black with pale bones: in daylight the one falls to a flat silhouette and the other burns white.
 * Its own colours, drawn nearer each other: the darks lifted toward their teal, the bones held down. No pixel is moved.
 */
function liftDarks(fig) {
  const step = (a, b, v) => { const u = Math.max(0, Math.min(1, (v - a) / (b - a))); return u * u * (3 - 2 * u); }, done = new Set();
  fig.traverse(o => { if (!o.isMesh || /tendril|heart|face/.test(o.name)) return; for (const m of [].concat(o.material)) {
    const c = m.map?.image; if (!c?.getContext) continue; m.map.needsUpdate = true; if (done.has(c)) continue; done.add(c);
    const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), p = d.data;
    // (the sheet is see-through in places, where the game shows the hollow behind the ribs; drawn on a closed box they were black holes: they take the face's own dark)
    if (!m.alphaTest) { const sum = [0, 0, 0]; let n = 0; for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 127 && p[i] + p[i + 1] + p[i + 2] < 190) { n++; for (let j = 0; j < 3; j++) sum[j] += p[i + j]; } for (let i = 0; i < p.length; i += 4) if (p[i + 3] < 128) { for (let j = 0; j < 3; j++) p[i + j] = n ? sum[j] / n * .8 : [6, 24, 32][j]; p[i + 3] = 255; } }
    for (let i = 0; i < p.length; i += 4) { const L = (.3 * p[i] + .59 * p[i + 1] + .11 * p[i + 2]) / 255, k = 2.1 + (.74 - 2.1) * step(.14, .55, L), low = 1 - step(.02, .3, L); p[i] = p[i] * k + 8 * low; p[i + 1] = p[i + 1] * k + 20 * low; p[i + 2] = p[i + 2] * k + 26 * low; }
    g.putImageData(d, 0, 0);
  } });
}
