import * as T from 'three';
import * as K from '../common.js';
import { makeSets as makeBase } from '../clip20/sets.js';
import { NIGHT } from '../clip16/sets.js';
import { createMagicFx } from '../../../../cineMagicFx.js';

// Clip 21's places (VIII.8-VIII.10; B-61 and B-63, 2026-12-09: nothing of its own is built): Ignis reads the summons on Qin's own land by one of its real lava pools, in clip 16's night
// (the moon, the lava's glow declared as lamps as clip 16 declares Qin's); the realms are clip 20's places, the ruins are clip 19's (clip20/sets.js, makeSets({ ruins: true })). Only the scroll is its own prop.
const MOON = new T.Vector3(-.63, -.22, -.74).normalize(); // (clip 16's realm moon: below the horizon, so the game's sky is a night sky)
const SPOT = [-74.55, -29.1]; // (Qin, place coordinates: a pool of the game's lava 4 m x 3 m lies from x -74 to -70, z -30 to -27, flat ground on the west side of it)
export async function makeSets() {
  const here = { site: null }, base = await makeBase({ ruins: true, sunDirection: () => (here.site === 'fort' ? MOON : null) });
  const { stage } = base, { scene } = stage;
  const qinAt = base.at('qin'), [fx_, , fz_] = qinAt(SPOT[0], 0, SPOT[1]);
  const FO = new T.Vector3(fx_, base.groundOf('qin')(SPOT[0], SPOT[1]), fz_); // (the ground at his feet; F3 offsets in clip21.js are from here)
  // magic-vfx's own fire for the summons in the lava (no clods thrown: nothing here is struck, a scroll burns); the ruins' fire (clip 19's scars) is the base's
  const fx = createMagicFx(scene, { debris: false, ground: (x, z) => stage.world.getHighestSolidY(Math.floor(x), Math.floor(z)) + 1 });
  // the lava's glow, declared as lamps (clip 16's `point('qin', ..., lava)`): one over the pool's middle, one low at its west edge where he stands
  const lamps = [[-72, .55, -28.5, 0xff7a2a, 15, 15], [-73.7, .25, -28.6, 0xff8a38, 5.5, 6]].map(([x, y, z, c, i, r]) => { const l = new T.PointLight(c, i, r, 2); l.position.set(...qinAt(x, FO.y + y - .0, z)); l.position.y = FO.y + y; l.castShadow = false; scene.add(l); l.userData.base = i; return l; });
  const makeScroll = () => { const g = new T.Group(); const roll = new T.Mesh(new T.CylinderGeometry(.045, .045, .36, 8), new T.MeshStandardMaterial({ color: 0xe9d9ad, roughness: .8 })); roll.rotation.z = Math.PI / 2; g.add(roll);
    const rib = new T.Mesh(new T.CylinderGeometry(.05, .05, .05, 8), new T.MeshStandardMaterial({ color: 0xb82424 })); rib.rotation.z = Math.PI / 2; g.add(rib);
    const seal = new T.Mesh(new T.BoxGeometry(.06, .06, .03), new T.MeshStandardMaterial({ color: 0xe8c040, metalness: .6, roughness: .35 })); seal.position.set(0, -.05, .05); g.add(seal); g.visible = false; scene.add(g); g.userData.mats = [roll.material, rib.material, seal.material]; return g; };
  const scroll = makeScroll();
  // the light: Ignis's night is clip 16's Qin night; the ruins grey and cold at the first light (clip 19's); the realms' own (clip 20's)
  const DAWN = { sun: [.82, .24, .2], sunColor: 0xf0d2b0, sunI: .95, exposure: 1.4, hemiSky: 0xaeb6c8, hemiGround: 0x6c6460, hemiI: 1.2, top: 0x7f869a, fog: 0x9b9ba3, glow: 0xd8a888, hills: 0x6c7488 };
  let current = null;
  const light = (site, t) => {
    here.site = site;
    if (site === 'fort' || site === 'ruins') {
      if (current !== site) { current = site; base.light.forget(); K.applyLight(stage, site === 'fort' ? NIGHT : DAWN, site === 'fort' ? 'qin' : 'citadelAir'); }
    } else { current = site; base.light(site, t); }
    for (const l of lamps) l.visible = site === 'fort';
  };
  const update = t => {
    lamps[0].intensity = 15 + 2 * Math.sin(t * 7.3) + 1.3 * Math.sin(t * 13.1); lamps[1].intensity = 5.5 + 1.2 * Math.sin(t * 5.1 + 1) + .8 * Math.sin(t * 9.7);
    fx.update(t, stage.camera); base.update(t);
  };
  return { ...base, FO, fx, light, update, scroll, lamps };
}
