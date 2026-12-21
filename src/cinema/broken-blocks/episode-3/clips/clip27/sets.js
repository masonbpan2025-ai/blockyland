import * as T from 'three';
import { landPlan3, placeAt3, G0 } from '../../sets.js';
import { raiseStonehill } from '../../pockets.js';
import * as K from '../common.js';
import { makeSets as makeBase } from '../clip26/sets.js';
import { ST } from '../clip26/sickroom.js';
export { ST, G0 };

// Clip 27's world (row 23 of PLAN.md, V.2a): clip 26's world (sets.js: Goldport's hall, the chambers with Galen's sickroom, imported unchanged but for its `also` hook) with Stonehill's hill raised in it for the flash of Yorick's roof (pockets.js raiseStonehill, builder A's,
// clip 22's worked example). Each place is 1.5 km or more from every other: the sickroom's walls shut out the palace corridor (clip 1's bricked door, the same `chambers` interiors), the hall is 1.63 km off, Stonehill 3.6 km. Each shot's own light:
//   e3Rain  the sickroom at dusk, the day only at the window, rain beyond it   | e2Hall the hall by day (clip 26's)   | e3Night the hall by night (Slythe at the door)   | e3Corr the corridor of clip 1 by its two wall torches   | the houses' light is the pocket's.
const LIGHT_RAIN = { ...K.LIGHT_I, sun: [.12, .9, .12], sunColor: 0xaebddc, sunI: .55, hemiSky: 0x8497bb, hemiGround: 0x4a4038, hemiI: .6, exposure: 1.3 };
const LIGHT_NIGHT = { ...K.LIGHT_I, sun: [.3, .5, .25], sunColor: 0x7f95e0, sunI: .7, hemiSky: 0x39466e, hemiGround: 0x2a2630, hemiI: .45, exposure: 1.5, top: 0x0a1030, fog: 0x0e1224, glow: 0x161c38, hills: 0x121628 };
const LIGHT_CORR = { ...K.LIGHT_I, sun: [-.2, .9, .1], sunColor: 0xc9d4ff, sunI: .2, hemiSky: 0x5a6a99, hemiGround: 0x2e2a3a, hemiI: .35, exposure: 1.5 };
export async function makeSets() {
  const B = await makeBase({ also: st => { raiseStonehill(st); } });
  const { stage, scene, at, F, DAIS } = B;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan3(['stonehill']).places);
  const CORR = (x, y, z) => placeAt3('chambers', [x, y, z]);
  K.SCENE_LIGHT.e3Rain = { focus: ST(11, 6, 0), fogNear: 60, fogFar: 300, horizon: 0x3a4152, shadow: 12 };
  K.SCENE_LIGHT.e3Night = { place: 'qi', focus: [-6, 8, 32], fogNear: 60, fogFar: 300, horizon: 0x0e1224, shadow: 24 };
  K.SCENE_LIGHT.e3Corr = { focus: CORR(-4, 6, -1), fogNear: 60, fogFar: 300, horizon: 0x0e1224, shadow: 14 };
  // the hall's main door at night: a lamp (lit only at night)
  const doorLamp = new T.PointLight(0xffa860, 2.4, 9, 1.5); doorLamp.position.set(...at(-16.6, F + 2.6, 28.4)); scene.add(doorLamp);
  // the corridor's two wall torches (clip 1's: warm, range 5)
  const torches = [[-1.9, G0 + 2.9, -6.5], [-1.9, G0 + 2.9, 1.5]].map(p => { const l = new T.PointLight(0xffa860, 4.5, 5.0, 1.6); l.position.set(...CORR(...p)); scene.add(l); return l; });
  const corrSources = torches.map(l => ({ at: l.position.toArray(), kind: 'lamp', color: '#ffb066', intensity: 4.5 }));
  // the rain: streaks falling in a box, moved to where a shot wants it (the window; the house); one object, `rainAt(x, y, z, w, d, h)` places and `rain.update(t)` falls
  const N = 520, pos = new Float32Array(N * 6), seed = Array.from({ length: N }, (_, i) => [((i * 7919) % 1000) / 1000, ((i * 104729) % 997) / 997, ((i * 15485863) % 991) / 991]);
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const rain = new T.LineSegments(geo, new T.LineBasicMaterial({ color: 0xc8d4e8, transparent: true, opacity: .55, fog: false })); rain.frustumCulled = false; rain.visible = false; scene.add(rain);
  let box = { x: 0, y: 0, z: 0, w: 1, d: 1, h: 1 };
  const rainAt = (x, y, z, w, d, h) => { box = { x, y, z, w, d, h }; };
  const rainUpdate = t => { const { x, y, z, w, d, h } = box;
    for (let i = 0; i < N; i++) { const [a, b, c] = seed[i], fall = (c + t * (1.9 + a * .5)) % 1, px = x + a * w, pz = z + b * d, py = y + (1 - fall) * h; pos.set([px, py, pz, px + .05, py - .55, pz + .02], i * 6); }
    geo.attributes.position.needsUpdate = true; };
  let lit = null;
  const LIGHTS = { e3Rain: LIGHT_RAIN, e2Hall: null, e3Night: LIGHT_NIGHT, e3Corr: LIGHT_CORR };
  const HALL = { ...K.LIGHT_I, sunI: 2.5, hemiI: 1.0 };
  const light = key => { if (lit !== key) { lit = key; K.applyLight(stage, LIGHTS[key] ?? HALL, key) } };
  const forgetLight = () => { lit = null; };
  return { ...B, light, forgetLight, rain, rainAt, rainUpdate, corrSources, CORR, doorLamp, torches };
}
