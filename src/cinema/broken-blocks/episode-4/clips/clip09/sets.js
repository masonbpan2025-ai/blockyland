import * as T from 'three';
import { texBox, blockMaterial, blockTex } from '../../../../claudeStage.js';
import { createMinecraftSword } from '../../../../minecraftWeapons.js';
import { parseBlockState } from '../../../../../worldgen/template.js';
import { gameBlockFromState } from '../../../../../io/gameBlockStates.js';
import { buildPlaces, landPlan4, placeAt4, G0 } from '../../sets.js';
import { MOON, NIGHT } from '../../../episode-3/clips/clip01/sets.js';
import * as K from '../common.js';

// Clip 9's place (II.2a): Five-Deer Field in Westmarch (episode 4's sets.js `fivedeer`, the same place and world as clip 1), twice. The FLASH (0-.3 s) is clip 1's drop again by day: the grey afternoon (LOOK N2, clip 1's RAIN light) at the fence,
// the farmer's hand over Caspian's held bowl. The rest is that night (LOOK N5): the oak by the road (the tree of sets.js at (-12, 18)), a small campfire of the game's on the grass under its north edge (the cell (-14, 16): the one source,
// a warm point light and a declared 'fire' source), two oak slabs of the game's for a bench (x -16, z 16 and 17) and the two horses tethered to the trunk's east side. The rain falls all clip, as clip 1's (the game's weather: 1800 streaks on
// the film's clock), dimmed at night. Hand-made (I-3, as clip 1): the dirt block, the game's bowl, and here the game's bread (the item, flat) in a hand.
export const F = G0;
export const ST = (x, y, z) => placeAt4('fivedeer', [x, y, z]);
export const W2 = (x, z) => placeAt4('fivedeer', x, z);
export const FIRE = [-14, 16], BENCH = [[-16, 16], [-16, 17]];          // cells (the fire's centre is at -13.5, 16.5)
export const FIRE_C = [FIRE[0] + .5, FIRE[1] + .5];
const RAIN = { ...K.LIGHT_I, sun: [.16, .9, .1], sunColor: 0xb6c2d4, sunI: .55, hemiSky: 0x8b97aa, hemiGround: 0x4a443a, hemiI: .8, top: 0x6a7584, horizon: 0x98a2ae, glow: 0xa4acb6, fog: 0x8e98a4, exposure: 1.1, hills: 0x6f7a78 };
export const BLOCK = .28, BOWL = .46, BREAD = .3;
export const FLASH_END = .32;                                            // the film's clock: the day's sun in the game's sky only for the flash
export async function makeSets() {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => {
    buildPlaces(st, ['fivedeer']);
    const state = (x, y, z, s) => { const b = parseBlockState(s), { id, orientation } = gameBlockFromState(b), [wx, , wz] = ST(x, y, z); st.put(wx, y, wz, id); if (orientation) st.world.applyStructureOrientation?.({ x: wx, y, z: wz, id, name: b.name, ...orientation }); };
    state(FIRE[0], G0, FIRE[1], 'minecraft:campfire[lit=true,facing=east]');
    for (const [x, z] of BENCH) state(x, G0, z, 'minecraft:oak_slab[type=bottom]');
    st.world.light?.relightAll?.();
  } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan4(['fivedeer']).places);
  stage.camera.far = 400; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e4Field = { focus: ST(12, 6, 4), fogNear: 60, fogFar: 240, horizon: 0x98a2ae, shadow: 22 };   // (in this page's memory only: episode 1's file is not edited)
  K.SCENE_LIGHT.e4Camp = { focus: ST(-13, 6, 17), fogNear: 40, fogFar: 170, horizon: 0x0e1224, shadow: 16 };
  const dayDir = new T.Vector3(...RAIN.sun), nightDir = new T.Vector3(-MOON[0], -Math.abs(MOON[1]) - .1, -MOON[2]);
  const look = K.gameLook(stage, { sunDirection: t => (t < FLASH_END ? dayDir : nightDir) }), uRain = look.sky.uniforms.uRain;
  // ---- the game's rain (weather.js: 1800 streaks, 32-44 m/s), round the action: the fence in the flash, the camp after; at night dimmer, so the streaks do not glow
  const N = 1800, pos = new Float32Array(N * 6), R = Array.from({ length: N }, (_, i) => [((i * 7919) % 1009) / 1009, ((i * 104729) % 1013) / 1013, ((i * 15485863) % 997) / 997, 32 + (((i * 31337) % 991) / 991) * 12]);
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setDrawRange(0, N * 2);
  const rainMat = new T.LineBasicMaterial({ color: 0xbedcff, transparent: true, opacity: .8, depthWrite: false });
  const rain = new T.LineSegments(geo, rainMat); rain.frustumCulled = false; scene.add(rain);
  const [fcx, , fcz] = ST(12, 0, 8), [ccx, , ccz] = ST(-12, 0, 15), HIGH = 32;
  const rainUpdate = t => {
    const day = t < FLASH_END, cx = day ? fcx : ccx, cz = day ? fcz : ccz; uRain.value = 1;
    if (day) { rainMat.color.setHex(0xbedcff); rainMat.opacity = .8; } else { rainMat.color.setHex(0x8294b8); rainMat.opacity = .42; }
    for (let i = 0; i < N; i++) {
      const [a, b, c, v] = R[i], y = G0 + HIGH - ((t * v + c * HIGH) % HIGH), x = cx + (a - .5) * 40, z = cz + (b - .5) * 40;
      pos.set([x, y, z, x - .08, Math.max(G0, y - .9), z - .04], i * 6);
    }
    geo.attributes.position.needsUpdate = true;
  };
  // ---- the props: the game's dirt block and bowl (clip 1's), the game's bread (the item, flat)
  const block = texBox(scene, [BLOCK, BLOCK, BLOCK], [0, -50, 0], blockMaterial(await blockTex('dirt.png')));
  const bowl = await createMinecraftSword(null, 'bowl', { length: BOWL, depth: .07, metalness: 0, roughness: .9 }); bowl.rotation.x = -Math.PI / 2; const bowlRoot = new T.Group(); bowlRoot.add(bowl); scene.add(bowlRoot);
  const loaf = await createMinecraftSword(null, 'bread', { length: BREAD, depth: .07, metalness: 0, roughness: .9 }); loaf.rotation.x = -Math.PI / 2; const bread = new T.Group(); bread.add(loaf); bread.visible = false; scene.add(bread);
  // ---- the night: the moon of episode 3's siege night, the campfire the one source (a warm point light that flickers on the film's clock)
  const fw = ST(FIRE_C[0], F + .7, FIRE_C[1]);
  const SRC = { camp: [{ at: fw, kind: 'fire', color: '#ff9a48', intensity: 5 }] };
  const fire = new T.PointLight(0xff9a48, 0, 20, 1.3); fire.position.set(...fw); scene.add(fire);
  const night = K.siegeNight(stage, { key: 'e4Camp', moon: MOON, light: NIGHT, sources: [] });
  let site = null;
  const light = s => { const want = s === 'flash' ? 'flash' : 'camp'; if (want === site) return; site = want; if (want === 'flash') K.applyLight(stage, RAIN, 'e4Field'); else night.apply(NIGHT, 'e4Camp'); };
  const flicker = t => { fire.intensity = site === 'flash' || t < FLASH_END ? 0 : 8 * (1 + .1 * Math.sin(t * 9.1) * Math.sin(t * 5.3 + 1) + .05 * Math.sin(t * 23)); };
  return { stage, scene, at: ST, W2, F, W, light, night, SRC, flicker, fire, fw, rain, rainUpdate, block, bowl: bowlRoot, bread, lightSources: [{ kind: 'moon', dir: MOON }] };
}
