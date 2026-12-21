import { archerShotTimes } from '../../../../cineArcherShot.js';
import { DIST, SPEED, STAY, TM as TM7 } from '../clip07/timeline.js';

// (B-28, 2026-12-14; the scene-max audit's clip 9 row 1) the flash of clip 7's arrow under "You shot straight for my heart": clip 7's own archer's shot (CAMERA_SHOTS S17 / ARCHERY S2,
// cineArcherShot.archerShot), its times made by the same call as clip 7's (clip07/timeline.js: archerShotTimes with DIST, SPEED, STAY), moved so that its `loose` shot (the slow release) opens
// on the flash. Two flashes of LEN each (CAMERA S12, a flash one action): `loose7` the arrow leaving the string, slowed; `hit7` from the kit's own cut to the arrival, the arrow into the buckle.
export const LEN = .5;
export function arrowTimes(at) {   // at: { loose, hit }: the two flashes' film starts
  const TM = archerShotTimes({ at: at.loose - (TM7.cut - TM7.at), distance: DIST, speed: SPEED, stay: STAY });
  const H0 = TM.shots.find(s => s.id === 'hit').at;
  // (the loose flash shows the slow shot from 1.2 s in (clip 7's frames, 2026-12-14: the arrow leaves the string at +0.9 and is in the air with its trail at +1.5); from its first frame it was a still aim)
  const LOOSE_IN = 1.2, remap = t => (t < at.hit ? TM.cut + LOOSE_IN + (t - at.loose) : H0 + (t - at.hit));   // clip 9's film time -> the shot's own film time
  return { TM, H0, remap, hitFilm: at.hit + (TM.hit - H0) };                        // hitFilm: when, in clip 9, the arrow strikes the buckle
}
