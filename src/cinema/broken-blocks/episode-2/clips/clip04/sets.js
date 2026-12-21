import * as T from 'three';
import { buildGoldport, landPlan2 } from '../../sets.js';
import * as K from '../common.js';

// Clip 4's place (I.4): Goldport's plaza (episode 2's sets.js goldport: stone bricks round a ring of smooth sandstone, a lamp post every 8 m on its edges, the avenue west of it with the puddle laid
// in the paving as the game's mud block) at night. Episode 1's siege night (common.js siegeNight: the moon the key, its own sky and haze, cinematic-look's natural), the lamps declared as its
// sources. Hand-made things (clips/INVENTIONS.md I4-1..): the pot (the game's decorated-pot texture on a box), the lamps' real lights.
export const F = 4;
K.SCENE_LIGHT.e2Plaza = { place: 'qi', focus: [-41, 4, 32], fogNear: 90, fogFar: 420, horizon: 0x2a3252, shadow: 34 }; // (in this page's memory only: episode 1's file is not edited)
export const POT = .42;
// (a plain night, CINEMATIC N4 on `natural`, 2026-12-09: the moon the key, low and cool; the sky and the far houses dark; the lamps warm pools. Not episode 1's siege night, which is a battle-fire night)
export const MOON = [.5, .3, -.8];
export const PLAZA_NIGHT = { sun: MOON, sunColor: 0x9db2ee, sunI: .95, exposure: 1.3, hemiSky: 0x6a7db4, hemiGround: 0x4a4458, hemiI: .78, top: 0x0a1030, fog: 0x1e2440, glow: 0x20274a, hills: 0x161a30 };
export const LAMPS = [[-52, 16], [-52, 48], [-30, 16], [-30, 48], [-52, 56], [-44, 56], [-36, 56], [-44, 8], [-36, 8], [-52, 8], [-56, 27], [-66, 38]]; // the plaza's lamp posts (sets.js): the lanterns at y 7

export async function makeSets({ edit = null, land = [] } = {}) {   // (world options: the pocket kit raises another place here, 2026-12-15: clips/flashes/v2/luvale.js)
  const W = await K.buildWorld({ gameLand: true, merge: true, places: ['qi'], edit: st => { buildGoldport(st); if (edit) { edit(st); st.world.light?.relightAll?.(); } } });
  const { stage } = W;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan2(['goldport']).places, ...land);
  stage.groundPlane.material.color.set(0xd6c58e);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  const at = (x, y, z) => K.placeAt('qi', [x, y, z]);
  const NIGHT_SKY = new T.Vector3(.5, -.2, -.8).normalize(); let skyOf = null;
  K.gameLook(stage, { sunDirection: t => skyOf?.(t) ?? NIGHT_SKY }); // (the game's night sky: the sun below the horizon; a flash's from its pocket, sets.sky(pk.sky()))
  const sources = LAMPS.map(([x, z]) => ({ at: at(x + .5, 7.6, z + .5), kind: 'lamp', color: '#ffb870', intensity: 14 }));
  for (const s of sources) { const l = new T.PointLight(0xffb060, 14, 12, 1.8); l.position.set(...s.at); stage.scene.add(l); }
  const night = K.siegeNight(stage, { key: 'e2Plaza', moon: MOON, light: PLAZA_NIGHT, sources });
  let lit = null;
  const light = (site, t, key = 'night') => { if (lit !== key) { lit = key; if (key === 'night') night.apply(); else K.applyLight(stage, K.LIGHT_I, key); } };   // (a flash names its own key: the night again at the cut back)
  // ---- the game's decorated pot: its block texture on a box (the block is 1 m; the prince hugs one of 0.36 m, INVENTIONS I4-1)
  const load = async f => { const x = await new T.TextureLoader().loadAsync('/assets/blocks/' + f); x.magFilter = T.NearestFilter; x.minFilter = T.NearestFilter; x.colorSpace = T.SRGBColorSpace; return x; };
  const [top, side] = [await load('decorated_pot_top.png'), await load('terracotta.png')]; // (the pot's clay sides: the game's terracotta; its top: the decorated pot's own)
  const pot = new T.Group(); { const m = new T.Mesh(new T.BoxGeometry(POT, POT, POT), [side, side, top, top, side, side].map(map => new T.MeshStandardMaterial({ map, roughness: .8 }))); m.castShadow = m.receiveShadow = true; pot.add(m); } stage.scene.add(pot);
  return { stage, scene: stage.scene, at, W, light, sky: g => { skyOf = g; }, F, night, pot, sources };
}
