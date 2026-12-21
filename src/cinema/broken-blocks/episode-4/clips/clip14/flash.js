import * as T from 'three';
import * as R from '../../../../cineRide.js';
import * as K from '../common.js';
import { dayHorse } from '../clip11/horses.js';
import { QI, QW, strip, KIT_PROPS } from '../chuFeast.js';

// The FLASH of clip 14 (PLAN 4.4, CAMERA S12's 9-frame cut) under "fall back three full days' march": Jin's host riding back by day, a column of eight riders in file at a walk-trot, going away from the lens, blades sheathed (the props off), chestnut, cream and brown coats along Qi's road (episode 4's qiGarden road, z 24..26, x decreasing: west), built from the
// horse-riding kit's own column (cineRide.js: createRideHorse, ridePath, createMount; the seats found as clip 8's ride.js finds them). This is clip 14's own flash module; clip 26 (IV.1's column) may replace it. Day: the film's look for the shot is natural by day.
const { PI } = Math, V = (x, y, z) => new T.Vector3(x, y, z);
export const CAM = { pos: [11.2, 2.3, 25.3], look: [-1.0, 1.4, 25.3], fov: 42 };      // (qiGarden's coordinates, y over the road)
export async function makeFlash({ scene, act, F, t0, FPS = 30 }) {
  const riders = await Promise.all([0, 1, 2, 3, 4, 5, 6, 7].map(i => K.makeFigure('jinRider0', { name: 'jinRider' + i }).then(fig => strip(fig, KIT_PROPS))));
  const coats = ['chestnut', 'creamy', 'brown', 'chestnut', 'brown', 'creamy', 'chestnut', 'brown'], V0 = 3.9, X0 = 5.4, DX = -2.9, Z0 = 25.3;
  const WEST = R.headingOf(-1, 0), groundAt = () => F;
  const items = riders.map((fig, i) => {
    let horse = null;
    for (const size of [1.6, 1.52, 1.44, 1.36, 1.28, 1.2, 1.1]) { const h = R.createRideHorse({ name: 'jh' + i, coat: coats[i], size }); try { R.seatPlan(h.size, fig, { pad: h.pad }); horse = h; break; } catch { /* a smaller horse */ } }
    if (!horse) throw new Error('flash: no horse seats rider ' + i);
    dayHorse(horse); horse.visible = false; scene.add(horse); fig.visible = false;
    const x = t => X0 + DX * i + V0 * (t0 - t), z = Z0 + (i % 2 ? .75 : -.7);
    const path = R.ridePath([[t0 - 2, ...QW(x(t0 - 2), z)], [t0, ...QW(x(t0), z)], [t0 + 2, ...QW(x(t0 + 2), z)]], { groundAt, horse, yaw0: WEST, phase: .3 + .21 * i });
    let tNow = 0;
    const m = R.createMount(horse, fig, q => { const { x: qx, z: qz, yaw, ...rest } = q; act(fig, { x: qx, z: qz, yaw }, tNow, rest); });
    return { fig, horse, path, m, set: t => { tNow = t; } };
  });
  const show = on => { for (const it of items) { it.horse.visible = on; it.fig.visible = on; } };
  function pose(t) { show(true); for (const it of items) { it.set(t); it.m.ride(it.path.at(t), { path: it.path, hands: 'reins' }); it.fig.updateMatrixWorld(true); } }
  return { riders, items, pose, show, heads: () => riders.map(f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); }) };
}
