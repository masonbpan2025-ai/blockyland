import * as T from 'three';
import { BLOCKS, BLOCK_DEFS } from '../../../../../blocks.js';
import { blockMaterial, blockTex, texBox } from '../../../../claudeStage.js';
import { chest, EMBLEMS, flag, gateLeaves } from '../../../../brokenSetsGemini4.js';
import * as K from '../common.js';
import { COURT, HOST_X, solid } from '../clip11/sets.js';
import { E } from './timeline.js';

// Clip 12, round 03: the plain, the moat and the gatehouse at dawn (clip 11's set, Codex's edits kept and widened).
export const FLORIN_EDGE = [19.56, 4, 83.32];
export const BRAM = [44.46, 14, 77.45];
const DAWN = {
  sun: [.815, .19, .570], sunColor: 0xffc89b, sunI: 2.05, exposure: 1.03,
  hemiSky: 0xabbede, hemiGround: 0x9c7768, hemiI: 1.02,
  top: 0x627fa8, glow: 0xffcaaa, fog: 0xb2a2a3, hills: 0x9792a7,
};

function edit(stage) {
  const put = (x, y, z, block) => stage.put(...K.placeAt('citadel', [x, y, z], stage.layout), block);
  // the gatehouse walk and Bram's stretch of wall: clear floor to stand on
  for (let x = 25; x <= 32; x++) for (let z = 76; z <= 77; z++) { put(x, 13, z, BLOCKS.STONE_BRICKS); put(x, 14, z, BLOCKS.AIR); }
  for (let x = 43; x <= 46; x++) for (let z = 76; z <= 77; z++) { put(x, 13, z, BLOCKS.STONE_BRICKS); put(x, 14, z, BLOCKS.AIR); }
  // Florin's way into the moat and out of it: no reeds on that stretch of bank
  for (let x = 17; x <= 24; x++) for (let z = 83; z <= 85; z++) put(x, 4, z, BLOCKS.AIR);
  // the grass where the chase, the squash and Florin's retreat are played: feet and the frog readable from low lenses
  for (let x = -3; x <= 31; x++) for (let z = 83; z <= 91; z++) for (let y = 4; y <= 5; y++) {
    const xyz = K.placeAt('citadel', [x, y, z], stage.layout);
    if (BLOCK_DEFS[stage.world.getVoxel(...xyz)]?.plant) stage.put(...xyz, BLOCKS.AIR);
  }
}

export async function makeSets() {
  const { stage, layout } = await K.buildWorld({ places: ['citadel'], gameLand: true, edit });
  const { scene } = stage;
  const at = (x, y, z) => K.placeAt('citadel', [x, y, z], layout);
  const gate = gateLeaves(scene, at(29.5, 4, 78.71));
  gate.rotation.y = Math.PI;
  const wood = blockMaterial(await blockTex('dark_oak_planks.png'));
  const cushion = solid(0x6e3045);
  for (const [x, y, z] of [COURT.selene, COURT.emperor]) {
    texBox(scene, [.99, .43, .72], at(x, y + .215, z - .33), wood);
    texBox(scene, [.94, .085, .66], at(x, y + .467, z - .31), cushion);
    texBox(scene, [.99, .67, .12], at(x, y + .67, z - .67), wood);
  }
  const prize = chest(scene, 0x52e284);
  prize.userData.lid.rotation.x = -1.5;
  const gem = new T.MeshStandardMaterial({ color: 0x48e482, metalness: .34, roughness: .30, emissive: 0x0e4727, emissiveIntensity: .33 });
  for (let i = 0; i < 14; i++) {
    const piece = texBox(prize, [.116, .08, .11], [((i % 5) - 2) * .154, .647 + (i % 3) * .026, (Math.floor(i / 5) - 1) * .152], gem);
    piece.rotation.set(.43 + .07 * i, i * 1.93, .21 * Math.sin(i));
  }
  const banners = HOST_X.map((x, i) => flag(scene, at(x + 3.66, 4, 92.6 + (i % 2) * 1.7),
    ['#a05239', '#a01f2c', '#2c675d', '#254989', '#d7ddeb'][i],
    [EMBLEMS.jin, EMBLEMS.qin, EMBLEMS.chu, EMBLEMS.qi, EMBLEMS.yan][i], 4.1, { w: 1.25 }));
  // Florin goes in head first 1.4 m out from the bank; he hauls himself out at the bank
  // (B-63, 2026-12-09) his splash is the game's: clip12.js splash (K.gameSplashes), where his body goes through the moat's surface
  const sunrise = new T.Vector3(.815, .105, .570).normalize();
  K.gameLook(stage, { renderDistance: 11, sunDirection: () => sunrise });
  K.applyLight(stage, DAWN, 'citadel');
  return { stage, scene, at, prize, banners };
}
