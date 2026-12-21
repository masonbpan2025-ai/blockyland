import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { texBox } from '../../../../claudeStage.js';
import { beam, fire, gateLeaves } from '../../../../brokenSetsGemini4.js';
import * as K from '../common.js';
import { COURT, solid } from '../clip11/sets.js';
import { E, S } from './timeline.js';

export const BASIN = [-81.5, 46.02, -81.5];
export const PELL = { light: [-79.55, 44, -81.49], wait: [-79.86, 44, -80.20] };
export const GATE_STOP = [29.03, 4, 91.19];

const NIGHT = {
  sun: [-.61, .40, -.67], sunColor: 0xa2b2e4, sunI: 1.01, exposure: .87,
  hemiSky: 0x95a6d1, hemiGround: 0x5f5a6b, hemiI: .78, top: 0x10203a,
  fog: 0x262f46, glow: 0x3b4359, hills: 0x343c4b,
};
const PALE = {
  sun: [.83, .20, .51], sunColor: 0xffddbc, sunI: 1.48, exposure: 1,
  hemiSky: 0xb1c4df, hemiGround: 0x9a8a80, hemiI: 1.11, top: 0x8096b6,
  fog: 0xa4afbf, glow: 0xdbc3b5, hills: 0x8b98a6,
};
const GREY = {
  sun: [.73, .34, .58], sunColor: 0xcbced8, sunI: .54, exposure: .99,
  hemiSky: 0xc4c5cc, hemiGround: 0x8a8583, hemiI: 1.46, top: 0x88939f,
  fog: 0x919aa3, glow: 0xb9b8bc, hills: 0x747b88,
};
const moon = new T.Vector3(-.61, -.23, -.76).normalize();
const sun = new T.Vector3(.86, .172, .481).normalize();
const overcast = new T.Vector3(.78, .035, .61).normalize();
const lookAt = t => t < S.halfTheHosts || t >= S.emptyPlain ? 'night' : t < S.onlyFlorin ? 'pale' : 'grey';

function edit(stage) {
  const put = (x, y, z, block) => stage.put(...K.placeAt('citadel', [x, y, z], stage.layout), block);
  for (let x = 25; x <= 32; x++) for (let z = 76; z <= 77; z++) {
    put(x, 13, z, B.STONE_BRICKS);
    put(x, 14, z, B.AIR);
  }
  for (let x = 27; x <= 31; x++) for (let z = 87; z <= 117; z++) {
    put(x, 3, z, x === 27 || x === 31 ? B.ANDESITE : B.STONE_BRICKS);
    put(x, 4, z, B.AIR);
  }
}

export async function makeSets() {
  const { stage, layout } = await K.buildWorld({ places: ['citadel'], gameLand: true, edit });
  const { scene } = stage;
  const at = (x, y, z) => K.placeAt('citadel', [x, y, z], layout);
  gateLeaves(scene, at(29.5, 4, 78.71)).rotation.y = Math.PI;
  const seat = solid(0x6e3045), oak = solid(0x453026), folded = solid(0x6887a5);
  for (const [x, y, z] of [COURT.selene, COURT.emperor]) {
    texBox(scene, [.99, .43, .72], at(x, y + .215, z - .33), oak);
    texBox(scene, [.94, .085, .66], at(x, y + .467, z - .31), seat);
    texBox(scene, [.99, .67, .12], at(x, y + .67, z - .67), oak);
  }
  const robe = texBox(scene, [.61, .088, .40], at(COURT.selene[0], 14.56, COURT.selene[2] - .35), folded);
  const basin = fire(scene, at(...BASIN), { size: 1.02, light: 19 });
  const beacon = beam(scene, at(...BASIN), { width: .87, height: 170, light: 21, far: true });
  for (const part of beacon.children) if (part.geometry?.type === 'SphereGeometry') part.visible = false;
  K.gameLook(stage, { renderDistance: 11, sunDirection: t => ({ night: moon, pale: sun, grey: overcast })[lookAt(t)] });
  const looks = { night: NIGHT, pale: PALE, grey: GREY };
  let previous;
  function light(_, t) {
    const mode = lookAt(t);
    if (mode !== previous) { previous = mode; K.applyLight(stage, looks[mode], 'citadel'); }
    const ease = (a,b) => T.MathUtils.smoothstep(t,a,b);
    const power = t >= S.emptyPlain ? 1 : mode !== 'night' ? 0
      : t < S.thirdBeacon ? ease(E.CATCH, E.CATCH + .63) : ease(E.THIRD_LIGHT, E.THIRD_LIGHT + .57);
    basin.userData.update(t, power);
    beacon.userData.update(t, power);
    robe.visible = t >= S.onlyFlorin;
  }
  return { stage, scene, at, light };
}
