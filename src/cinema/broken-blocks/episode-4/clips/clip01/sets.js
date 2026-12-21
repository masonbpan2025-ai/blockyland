import * as T from 'three';
import { texBox, blockMaterial, blockTex } from '../../../../claudeStage.js';
import { createMinecraftSword } from '../../../../minecraftWeapons.js';
import { buildPlaces, landPlan4, placeAt4, G0 } from '../../sets.js';
import * as K from '../common.js';

// Clip 1's place (P.1-P.2): Five-Deer Field (episode 4's sets.js `fivedeer`: the oak fence along z 9, the road z 11..15, the two wheat plots, the bare farmland and the mud, the farmer's plains house far off), built by the
// episode's own set, in the game's land and look (gameLand, gameLook), a grey afternoon under the game's rain (LOOK N2 natural overcast). The game's rain is drawn as the game's weather.js draws it (clips/INVENTIONS.md I-12):
// 1800 thin streaks of its colour and opacity, 32-44 m/s, here on the film's clock. Hand-made (I-3): the dirt block (the game's dirt texture, item-sized) and the game's bowl lying flat on the palm.
export const F = G0;
export const ST = (x, y, z) => placeAt4('fivedeer', [x, y, z]);
export const W2 = (x, z) => placeAt4('fivedeer', x, z);
const RAIN = { ...K.LIGHT_I, sun: [.16, .9, .1], sunColor: 0xb6c2d4, sunI: .55, hemiSky: 0x8b97aa, hemiGround: 0x4a443a, hemiI: .8, top: 0x6a7584, horizon: 0x98a2ae, glow: 0xa4acb6, fog: 0x8e98a4, exposure: 1.1, hills: 0x6f7a78 };
export const BLOCK = .28, BOWL = .46;
export async function makeSets() {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => { buildPlaces(st, ['fivedeer']); st.world.light?.relightAll?.(); } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan4(['fivedeer']).places);
  stage.camera.far = 400; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e4Field = { focus: ST(12, 6, 4), fogNear: 60, fogFar: 240, horizon: 0x98a2ae, shadow: 22 };   // (in this page's memory only: episode 1's file is not edited)
  const look = K.gameLook(stage), uRain = look.sky.uniforms.uRain;           // the game's own rainy sky (sky.js: uRain, set by weather.rainIntensity in the game)
  let lit = false;
  const light = () => { if (!lit) { lit = true; K.applyLight(stage, RAIN, 'e4Field'); } };
  // ---- the game's rain (weather.js: LineSegments in 0xbedcff at .55, a streak .9 long leaning .08 / .04, 32-44 m/s, radius 28, 1800 of them), falling on the film's clock round the action
  const N = 1800, pos = new Float32Array(N * 6), R = Array.from({ length: N }, (_, i) => [((i * 7919) % 1009) / 1009, ((i * 104729) % 1013) / 1013, ((i * 15485863) % 997) / 997, 32 + (((i * 31337) % 991) / 991) * 12]);
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setDrawRange(0, N * 2);
  const rain = new T.LineSegments(geo, new T.LineBasicMaterial({ color: 0xbedcff, transparent: true, opacity: .8, depthWrite: false })); rain.frustumCulled = false; scene.add(rain);
  const [cx, , cz] = ST(12, 0, 8), HIGH = 32;
  const rainUpdate = t => {
    uRain.value = 1;
    for (let i = 0; i < N; i++) {
      const [a, b, c, v] = R[i], y = G0 + HIGH - ((t * v + c * HIGH) % HIGH), x = cx + (a - .5) * 56, z = cz + (b - .5) * 56;
      pos.set([x, y, z, x - .08, Math.max(G0, y - .9), z - .04], i * 6);
    }
    geo.attributes.position.needsUpdate = true;
  };
  // ---- the dirt block (the game's dirt) and the game's bowl, flat on a palm
  const block = texBox(scene, [BLOCK, BLOCK, BLOCK], [0, -50, 0], blockMaterial(await blockTex('dirt.png')));
  const bowl = await createMinecraftSword(null, 'bowl', { length: BOWL, depth: .07, metalness: 0, roughness: .9 }); bowl.rotation.x = -Math.PI / 2; const bowlRoot = new T.Group(); bowlRoot.add(bowl); scene.add(bowlRoot);
  return { stage, scene, at: ST, W2, F, W, light, rain, rainUpdate, block, bowl: bowlRoot, lightSources: [{ kind: 'sun', dir: RAIN.sun }] };
}
