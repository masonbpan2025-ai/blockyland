import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { blockMaterial, blockTex, texBox } from '../../../../claudeStage.js';
import { beam, brazier, fire, gateLeaves } from '../../../../brokenSetsGemini4.js';
import * as K from '../common.js';

export const COURT = { selene: [26.25, 14, 76.93], emperor: [27.82, 14, 76.93], vesper: [29.46, 14, 76.67] };
export const HOST_X = [5.8, 15.1, 24, 35.4, 44.6];
export const JIN_LANES = [8.92, 11.58];
export const BOATS = [42.4, 45.3, 49.0];
export const WOLVES = [97.3, 100.3, 103.3];

const NIGHT = {
  sun: [.72, .48, .42], sunColor: 0xa6b4ed, sunI: 1.28, exposure: .95,
  hemiSky: 0xb0bfdc, hemiGround: 0x73646a, hemiI: .89,
  top: 0x172747, glow: 0x51566b, fog: 0x333b56, hills: 0x405066,
};
const DAWN = {
  sun: [.815, .19, .570], sunColor: 0xffc89b, sunI: 2.05, exposure: 1.03,
  hemiSky: 0xabbede, hemiGround: 0x9c7768, hemiI: 1.02,
  top: 0x627fa8, glow: 0xffcaaa, fog: 0xb2a2a3, hills: 0x9792a7,
};

function edit(stage) {
  const put = (realm, x, y, z, block) => stage.put(...K.placeAt(realm, [x, y, z], stage.layout), block);
  const road = (realm, x0, x1, z0, z1, top, block) => {
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
      put(realm, x, top - 1, z, block);
      for (let y = top; y < top + 4; y++) put(realm, x, y, z, B.AIR);
    }
  };
  road('jin', 8, 12, -70, -38, 4, B.STONE_BRICKS);
  road('qin', -89, -74, -10, 6, 4, B.BASALT);
  for (let z = -13; z <= 13; z++) {
    const bend = Math.round(1.3 * Math.sin(z * .29));
    for (let x = -94 + bend; x <= -90 + bend; x++) put('qin', x, 3, z, B.LAVA);
    for (let x = -72 + bend; x <= -70 + bend; x++) put('qin', x, 3, z, B.LAVA);
  }
  // Leave the dock behind and give the three hulls and frogs a continuous channel.
  for (let x = -75; x < -57; x++) for (let z = 40; z <= 52; z++) {
    put('chu', x, 2, z, B.WATER); put('chu', x, 3, z, B.WATER);
    for (let y = 4; y <= 6; y++) put('chu', x, y, z, B.AIR);
  }
  road('yan', 95, 105, -53, -38, 4, B.SNOW_BLOCK);
  for (let x = 25; x <= 32; x++) for (let z = 76; z <= 77; z++) {
    put('citadel', x, 13, z, B.STONE_BRICKS);
    put('citadel', x, 14, z, B.AIR);
  }
}

export const solid = (color, roughness = .78) => new T.MeshStandardMaterial({ color, roughness });

export async function makeSets() {
  const { stage, layout } = await K.buildWorld({ places: ['jin', 'qin', 'chu', 'qi', 'yan', 'citadel'], edit, gameLand: true });
  const { scene } = stage;
  const at = (realm, x, y, z) => K.placeAt(realm, [x, y, z], layout);
  const point = (realm, pos, color, intensity, distance) => {
    const lamp = new T.PointLight(color, intensity, distance, 2);
    lamp.position.set(...at(realm, ...pos)); scene.add(lamp);
  };
  for (const pos of [[6, 4, -67.72], [14.56, 4, -67.65]]) {
    brazier(scene, at('jin', ...pos), .62).userData.fire?.userData.update(0, 1);
  }
  point('jin', [7.1, 6.9, -67.75], 0xffb76a, 19, 13);
  point('jin', [13.65, 7.35, -68.58], 0xffb66c, 18, 13);
  point('jin', [10.26, 7.55, -63.01], 0xffd39e, 14, 12);
  point('jin', [12.6, 7.25, -51.2], 0xffcda6, 15, 14);
  point('qin', [-91.7, 5.45, -1], 0xff7c31, 39, 19);
  point('qin', [-92.0, 4.20, 4.2], 0xff7627, 27, 14);
  point('qin', [-72.5, 5.1, -4.7], 0xff9a42, 24, 16);
  point('chu', [-66.8, 6.2, 46], 0xb0edcf, 9, 16);
  point('yan', [99.2, 7.62, -42.6], 0xd4e9ff, 9, 16);
  const beacon = beam(scene, at('qi', 114.5, 21.35, 26.5), { width: .58, height: 140, far: true });
  for (const part of beacon.children) if (part.geometry?.type === 'SphereGeometry') part.visible = false;
  const lava = fire(scene, at('qin', -92.7, 3.86, -5.3), { size: .39, light: 4 });

  const gate = gateLeaves(scene, at('citadel', 29.5, 4, 78.71));
  gate.rotation.y = Math.PI;
  const stone = blockMaterial(await blockTex('polished_andesite.png'));
  const wood = blockMaterial(await blockTex('dark_oak_planks.png'));
  const pillow = solid(0x6e3045);
  for (const [x, y, z] of [COURT.selene, COURT.emperor]) {
    const [wx, wy, wz] = at('citadel', x, y, z);
    texBox(scene, [.99, .43, .72], [wx, wy + .215, wz - .33], wood);
    texBox(scene, [.94, .085, .66], [wx, wy + .467, wz - .31], pillow);
    texBox(scene, [.99, .67, .12], [wx, wy + .67, wz - .67], wood);
  }
  const [tx, ty, tz] = at('citadel', 30.48, 14, 76.99);
  texBox(scene, [.81, .67, .58], [tx, ty + .335, tz], stone);
  texBox(scene, [.95, .13, .72], [tx, ty + .73, tz], stone);
  const [cx, cy, cz] = at('citadel', 27.11, 14, 77.38);
  texBox(scene, [.59, .78, .50], [cx, cy + .39, cz], stone);
  texBox(scene, [.66, .10, .57], [cx, cy + .81, cz], stone);

  const origin = at('yan', 101, 7, -45);
  const positions = new T.Float32BufferAttribute(new Float32Array(360 * 3), 3);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', positions);
  const snow = new T.Points(geometry, new T.PointsMaterial({ color: 0xebf6ff, size: .079, transparent: true, opacity: .70, depthWrite: false }));
  snow.frustumCulled = false; scene.add(snow);
  const frac = n => n - Math.floor(n);
  const drift = Array.from({ length: positions.count }, (_, i) => [frac(i * .618034), frac(i * .414214), frac(i * .754878)]);
  const moon = new T.Vector3(-.63, -.22, -.74).normalize();
  const sunrise = new T.Vector3(.815, .105, .570).normalize();
  K.gameLook(stage, { renderDistance: { citadel: 12, default: 9 }, sunDirection: t => t < 241 / 30 ? moon : sunrise });
  let last;
  function light(realm, t) {
    if (last !== realm) { K.applyLight(stage, realm === 'citadel' ? DAWN : NIGHT, realm); last = realm; }
    beacon.userData.update(t, realm === 'qi' ? 1 : 0);
    lava.userData.update(t, realm === 'qin' ? 1 : 0);
    snow.visible = realm === 'yan';
    if (!snow.visible) return;
    const s = t - 6.5;
    drift.forEach(([x, y, z], i) => positions.setXYZ(i, origin[0] + (frac(x + s * (.25 + z * .08)) - .5) * 20,
      origin[1] + (frac(y - s * .21) - .5) * 9, origin[2] + (z - .5) * 21));
    positions.needsUpdate = true;
  }
  return { stage, scene, at, light };
}
