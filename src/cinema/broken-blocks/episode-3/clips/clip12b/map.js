import * as T from 'three';
import { blockTex, blockMaterial } from '../../../../claudeStage.js';
import * as E3 from '../../cast.js';
import { CLOTH } from '../reedHammer/bearers.js';
import { E, S } from './timeline.js';
import { sm } from './kit.js';

// The war map's pieces (INVENTIONS I-81), all in the hall's coordinates (x east, z south): Chu, a block of solid emerald with a small gold crown, in the west; before it in one line the flags of Zephyrhold and Sorrel, then Qi's
// azure flag with the Emperor's crimson standard beside it; south of them the flags of Luvale, Westmarch and Jin. A piece moves only as the pointer's tip pushes it: `tip(t)` is where the tip is, the pieces follow from it.
export const LINE_Z = 10.45, CHU0 = -3.21, SIZE = .3;
export const STD = [-1.62, 10.17], QI = [-1.2, 10.2];
const ZEPH = -2.72, SORREL = -2.12, STOPS = [ZEPH, SORREL + .02, -1.97];
const FRIENDS = { luvale: 10.62, westmarch: 10.8, jin: 10.98 };
/** Galen's right shoulder (hall x, z): the pointer turns about it. */
export const PIVOT = [-2.4, 9.5];
const SW = { z: 11.05, from: -1.9, to: -2.72 };
const chuX = t => (t < S.map1 || t >= S.haD ? CHU0 : E.PUSH.reduce((x, [a, b], i) => x + ((i ? STOPS[i] - STOPS[i - 1] : STOPS[0] - CHU0)) * sm(a, b, t), CHU0));
const sweepX = t => SW.from + (SW.to - SW.from) * sm(...E.SWEEP, t);
const fan = (t, z) => PIVOT[0] + (sweepX(t) - PIVOT[0]) * (z - PIVOT[1]) / (SW.z - PIVOT[1]) - .045;
/** The pointer's tip (hall x, z, metres over the table), whichever of the two moves it is in. */
export const tip = t => (t < S.ga2 ? [chuX(t) - SIZE / 2 - .02, LINE_Z, .13] : [sweepX(t), SW.z, .07]);

export async function makeMap({ sets, scene, at, TOPY }) {
  const flag = (main, trim) => { const g = new T.Group(), b = (sz, p, c) => { const m = new T.Mesh(new T.BoxGeometry(...sz), new T.MeshStandardMaterial({ color: c, roughness: .75 })); m.position.set(...p); m.castShadow = true; g.add(m); };
    b([.07, .02, .07], [0, .01, 0], 0x3a2a18); b([.016, .32, .016], [0, .16, 0], 0x6b4a2a); b([.17, .11, .012], [.095, .255, 0], main); b([.172, .025, .02], [.095, .235, 0], trim); scene.add(g); return g; };
  const F = { zephyrhold: flag(E3.ZEPHYRHOLD.main, E3.ZEPHYRHOLD.trim), sorrel: flag(...CLOTH[5]), luvale: flag(...CLOTH[2]), westmarch: flag(...CLOTH[1]), jin: flag(...CLOTH[0]) };
  const mat = blockMaterial(await blockTex('emerald_block.png')), chu = new T.Group(), cube = new T.Mesh(new T.BoxGeometry(SIZE, SIZE, SIZE), mat); cube.position.y = SIZE / 2 + .004; cube.castShadow = cube.receiveShadow = true; chu.add(cube);
  const crown = sets.markers[2].getObjectByName('crown'); crown.position.set(0, SIZE + .03, 0); crown.scale.setScalar(1.15); chu.add(crown); scene.add(chu);
  for (const m of [...sets.markers, ...sets.emeralds, ...Object.values(sets.pins)]) m.visible = false;
  const put = (g, x, z, y = .006) => g.position.set(...at(x, TOPY + y, z));
  return { flags: F, chu, update(t) {
    const cx = chuX(t), over = (x, i) => sm(x - SIZE / 2 - .1, x - SIZE / 2 + .05, cx) * (t >= S.map1 && t < S.haD ? 1 : 0);
    put(chu, cx, LINE_Z);
    const sx = t < S.map2 ? SORREL : Math.min(SORREL, fan(t, LINE_Z));
    put(F.zephyrhold, t < S.map2 ? ZEPH : Math.min(ZEPH, sx - .22), LINE_Z);   // (Sorrel's flag pushes Zephyrhold's on before it: the two stand in one line, and a cloth over a cloth in one plane flickers; the user, 2026-12-28)
    F.zephyrhold.rotation.z = -1.5 * over(ZEPH);
    put(F.sorrel, sx, LINE_Z); F.sorrel.rotation.z = -1.5 * over(SORREL);
    for (const [k, z] of Object.entries(FRIENDS)) put(F[k], fan(t < S.map2 ? 0 : t, z), z);
  } };
}
