import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { blockMaterial, blockTex, texBox } from '../../../../claudeStage.js';
import { beam, bed, brazier, nightStand } from '../../../../brokenSetsGemini4.js';
import * as K from '../common.js';
import { E } from './timeline.js';

export const BOAT_Z = [36.6, 43.8, 46.0];
export const WOLF_X = [98.6, 101.8, 105.0];
export const GATE_X = [8.92, 11.58];
export const YAN_SIGNAL = [76.5, 19.66, -38.5];
const NIGHT = {
  sun: [.72, .48, .42], sunColor: 0xa6b4ed, sunI: 1.28,
  hemiSky: 0xb0bfdc, hemiGround: 0x73646a, hemiI: .89, exposure: .95,
  top: 0x172747, glow: 0x51566b, fog: 0x333b56, hills: 0x405066,
};

function edit(stage) {
  const put = (name, x, y, z, block) => stage.put(...K.placeAt(name, [x, y, z], stage.layout), block);
  for (const z of BOAT_Z.map(Math.floor)) for (let x = -75; x <= -65; x++) for (let w = z - 1; w <= z + 1; w++) {
    if (x < -74) continue;
    put('chu', x, 3, w, B.WATER);
    for (let y = 4; y <= 5; y++) put('chu', x, y, w, B.AIR);
  }
  for (let z = 77; z <= 79; z++) for (let y = 4; y <= 7; y++) put('qi', 85, y, z, B.AIR);
  for (let x = 82; x <= 85; x++) for (let z = 77; z <= 79; z++) {
    put('qi', x, 3, z, B.SMOOTH_SANDSTONE);
    for (let y = 4; y <= 7; y++) put('qi', x, y, z, B.AIR);
  }
  for (let x = 97; x <= 107; x++) {
    put('yan', x, 11, -63, B.PACKED_ICE);
    put('yan', x, 11, -62, B.PACKED_ICE);
    put('yan', x, 11, -61, B.PACKED_ICE);
    for (let y = 12; y <= 14; y++) for (let z = -63; z <= -60; z++) put('yan', x, y, z, B.AIR);
    for (let z = -59; z <= -54; z++) for (let y = 4; y < 8 - Math.max(0, z + 57); y++) put('yan', x, y, z, B.SNOW_BLOCK);
  }
  for (let x = 6; x <= 14; x++) for (let z = -74; z <= -71; z++) {
    put('jin', x, 3, z, B.STONE_BRICKS);
    for (let y = 4; y <= 6; y++) put('jin', x, y, z, B.AIR);
  }
  for (let x = 8; x <= 12; x++) for (let z = -70; z <= -64; z++) {
    put('jin', x, 3, z, B.STONE_BRICKS);
    for (let y = 4; y <= 7; y++) put('jin', x, y, z, B.AIR);
  }
}

export async function makeSets() {
  const { stage, layout } = await K.buildWorld({ places: ['chu', 'qi', 'yan', 'jin'], gameLand: true, edit });
  const { scene } = stage;
  const at = (realm, x, y, z) => K.placeAt(realm, [x, y, z], layout);
  const group = (realm, x, y, z) => {
    const g = new T.Group();
    g.position.set(...at(realm, x, y, z)); scene.add(g);
    return g;
  };
  const mats = await Promise.all(['dark_oak_planks', 'gold_block', 'spruce_planks', 'white_wool'].map(async name => blockMaterial(await blockTex(name + '.png'))));
  const [oak, gold, spruce, linen] = mats;
  const solid = (color, metalness = 0) => new T.MeshStandardMaterial({ color, roughness: .74, metalness });
  const brass = solid(0xb88736, .42), parchment = solid(0xddc796), cover = solid(0x36536c);
  const stone = solid(0x625d59);
  const point = (realm, xyz, color, intensity, reach) => {
    const light = new T.PointLight(color, intensity, reach, 2);
    light.position.set(...at(realm, ...xyz)); scene.add(light);
    return light;
  };

  point('chu', [-77.5, 8.5, 41.2], 0x9be3c8, 12, 12);
  point('chu', [-78.1, 7.25, 45.7], 0xffc78a, 8, 10);
  point('chu', [-71.8, 6.55, 43.7], 0xb7d6ee, 8, 11);
  const chuBeam = beam(scene, at('chu', -63.5, 18.25, 39.5), { width: .62, height: 150, far: true });
  const qiBeam = beam(scene, at('qi', 114.5, 21.35, 26.5), { width: .5, height: 135, far: true });
  const relay = group('yan', YAN_SIGNAL[0], 4, YAN_SIGNAL[2]);
  texBox(relay, [2.4, 14.9, 2.4], [0, 7.45, 0], stone);
  texBox(relay, [3.0, .31, 3], [0, 15.0, 0], stone);
  texBox(relay, [.71, .43, .71], [0, 15.43, 0], brass);
  const yanBeam = beam(scene, at('yan', ...YAN_SIGNAL), { width: .65, height: 155, far: true });
  const jinBeam = beam(scene, at('jin', 10.5, 21.31, -83.5), { width: .64, height: 146, far: true });
  for (const signal of [chuBeam, qiBeam, yanBeam, jinBeam]) {
    for (const part of signal.children) if (part.geometry?.type === 'SphereGeometry') part.visible = false;
  }

  const bedFrame = K.clearBedQuilt(bed(scene));
  bedFrame.position.set(...at('qi', 88.52, 4.54, 75.48));
  for (const x of [-.92, .92]) for (const z of [-1.44, 1.44]) texBox(bedFrame, [.21, .54, .23], [x, -.27, z], oak);
  const candle = nightStand(scene, at('qi', 93.9, 4, 74.86));
  const desk = group('qi', 94.14, 4, 78.70);
  texBox(desk, [1.01, .16, 1.95], [0, .84, 0], oak);
  for (const x of [-.40, .40]) for (const z of [-.79, .8]) texBox(desk, [.15, .78, .15], [x, .39, z], oak);
  const chair = group('qi', 92.77, 4.0, 79.79);
  texBox(chair, [.66, .14, .63], [0, .54, 0], oak);
  texBox(chair, [.66, .61, .12], [0, .88, .26], oak);
  for (const x of [-.25, .25]) for (const z of [-.23, .23]) texBox(chair, [.11, .52, .11], [x, .26, z], oak);
  const ledger = group('qi', 93.79, 4.95, 78.45);
  texBox(ledger, [.52, .034, .39], [0, 0, 0], cover);
  texBox(ledger, [.48, .058, .36], [0, .034, 0], parchment);
  texBox(ledger, [.52, .034, .39], [0, .072, 0], cover);
  const pages = Array.from({ length: 4 }, () => {
    const p = new T.Mesh(new T.PlaneGeometry(.27, .38), new T.MeshStandardMaterial({ color: 0xdccda8, side: T.DoubleSide }));
    scene.add(p); return p;
  });
  const bellFrame = group('qi', 106.5, 4, 76.75);
  for (const z of [-.83, .83]) texBox(bellFrame, [.22, 3.15, .22], [0, 1.575, z], spruce);
  texBox(bellFrame, [.31, .24, 2.12], [0, 3.15, 0], spruce);
  const bell = new T.Group(); bell.position.set(0, 2.94, 0); bellFrame.add(bell);
  texBox(bell, [.15, .31, .21], [0, -.19, 0], gold);
  texBox(bell, [.53, .58, .66], [0, -.60, 0], brass);
  texBox(bell, [.69, .18, .80], [0, -.93, 0], brass);
  texBox(bell, [.11, .25, .11], [0, -1.05, 0], stone);
  point('qi', [94.39, 6.5, 77.65], 0xbbd4ff, 10, 12);
  point('qi', [90.0, 6.73, 80.35], 0xffcf98, 11, 10);
  point('qi', [106.8, 7.32, 78.02], 0xffb762, 13, 12);

  point('yan', [95.9, 14.5, -59.6], 0xcbddff, 13, 12);
  point('yan', [104.2, 14.7, -59.15], 0xb7d6f9, 11, 14);
  const snowGeo = new T.BufferGeometry(), snowPositions = new T.Float32BufferAttribute(new Float32Array(360 * 3), 3);
  snowGeo.setAttribute('position', snowPositions);
  const snow = new T.Points(snowGeo, new T.PointsMaterial({ color: 0xebf6ff, size: .062, transparent: true, opacity: .64, depthWrite: false }));
  snow.frustumCulled = false;
  scene.add(snow);
  const snowOrigin = at('yan', 100.5, 10, -60), rand = n => ((n * 1664525 + 1013904223) >>> 8) / 0x1000000;
  const seeds = Array.from({ length: 360 }, (_, i) => [rand(i * 137), rand(i * 331), rand(i * 1021)]);

  for (const xyz of [[6.0, 4, -67.72], [14.56, 4, -67.65]]) {
    const flame = brazier(scene, at('jin', ...xyz), .62);
    flame.userData.fire?.userData.update(0, 1);
  }
  point('jin', [7.1, 6.9, -67.75], 0xffb76a, 19, 13);
  point('jin', [13.65, 7.35, -68.58], 0xffb66c, 18, 13);
  point('jin', [10.26, 7.55, -63.01], 0xffd39e, 14, 12);

  const moon = new T.Vector3(-.63, -.22, -.74).normalize();
  K.gameLook(stage, { renderDistance: { chu: 12, qi: 12, yan: 14, jin: 12 }, sunDirection: () => moon });
  let last;
  function light(realm, t) {
    if (last !== realm) { K.applyLight(stage, NIGHT, realm); last = realm; }
    chuBeam.userData.update(t, T.MathUtils.smoothstep(t, 0, .53));
    qiBeam.userData.update(t, 1); yanBeam.userData.update(t, 1); jinBeam.userData.update(t, 1);
    candle.userData.flame.userData.update(t, realm === 'qi' ? .85 : 0);
    const swing = t - E.BELL;
    bell.rotation.z = swing < 0 ? 0 : .26 * Math.exp(-swing * 1.18) * Math.sin(swing * 12);
    const fall = T.MathUtils.smoothstep(t, E.LEDGER + .05, E.LEDGER + .57);
    chair.rotation.x = -1.39 * fall;
    chair.position.set(...at('qi', 92.77, 4 + .45 * fall, 79.79 + .54 * fall));
    snow.visible = realm === 'yan';
    if (snow.visible) {
      seeds.forEach(([x, y, z], i) => {
        const frozen = t - 12.5;
        snowPositions.setXYZ(i, snowOrigin[0] + ((x * 27 + frozen * (3.05 + z)) % 27) - 13.5,
          snowOrigin[1] + ((y * 12 - frozen * (1.5 + x) + 12) % 12) - 4, snowOrigin[2] + 24 * (z - .50));
      });
      snowPositions.needsUpdate = true;
    }
  }
  return { stage, scene, at, light, ledger, pages, bedFrame, linen, cover };
}
