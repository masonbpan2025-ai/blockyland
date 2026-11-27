// The Age of Broken Blocks · Episode 2 · The First Hegemon
// Epic GoT / LotR-style fantasy block drama across 8 chapters with LotR battle choreography,
// animated water ripples, physically grounded actors, and zero-sweep orchestral & battle sound.
import * as T from 'three';
import { BLOCKS } from '../blocks.js';
import { BROKEN_STORY_EP2 as story, L, LEND } from './brokenStoryEp2.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from './claudeStage.js';
import { FACE_STYLE } from './brokenCastGemini4.js';
import { createDirector, v, S, N, E, Wd, whipCam, orbitCam, kickCam, arrowCam } from './claudeDirector.js';
import { facing, clamp, ease, lerp } from './claudeActors.js';
import {
  haldor, galen, balin, jasper, xander, wylan, yorick, slythe, kaelen,
  mountainRaider, direRaider, westmarchGuard,
  princeIlian, florin, aaron, vira, george, tusker, herald,
  qiScholar, qiMariner, yanScout, bogArcher, bogBoatman, jinWarden, piglinBrute, courtier,
  beast, warMapTable, cauldronProp, treatyAltar, bow, sword, crown, shield, spear, lantern, axe,
} from './brokenCastEp2.js';
import { EXPRESSIONS } from './claudeFace.js';
import { layerOutfit, layerOutfitPosed, watchLayers, POSES as LAYER_POSES } from '../outfitLayers.js';
import { poseFigure } from './ironFigure.js';
import { gameHorse, horseGait } from './cineHorse.js';
import {
  buildEp2Sets, yanWinter, EP2_SITES, SITES, G0,
  fire, flag, EMBLEMS, ship, boat, throne, humbleThrone, wagon, chest, brazier,
  banquetTable, westmarchRebuild,
} from './brokenSetsEp2.js';
import { createBattle, flightTime, combatExpression } from './brokenBattle.js';
import { createBladeSmears, createTerrainScars, createBoltStreaks, attachStuckArrow } from './cineBattleFx.js';
import { attachBowWithStrings, solveBow, aimBowRig, bowHandsPose } from './cineBow.js';
import { createFireMagic } from './cineFireball.js';
import { drumPose, makeDrumStick } from './cineDrum.js';
import { nearCover } from './cineOcclusion.js';
import { framing } from './cineFraming.js';
import { createMinecraftSword, createMinecraftShield } from './minecraftWeapons.js';
import { hitStop, impactCam } from './cineCamera.js';
import { createArmy, createModelArmy, crowdFigures, formation, soldierAt, advanceKeys, contactTimes, createVolleys, createFireballs, createLightning, createDrums, beatTimes, hash, swing } from './cineArmy.js';
import { bvhToTracks, sampleSwordCleaveBvh, sampleBvhPose } from './cineBvh.js';
import { part, gazeForTarget } from './ironFigure.js';
import { createBake } from './cineBake.js';
import { route, timed } from './cineGait.js';
import { animateWater, waterSurfaceAt, createSplashes } from './cineWater.js';
import { onScreen, claimChecker, storySheets, stillness, archeryChecker } from './cineStory.js';
import { createEpicSound } from './epicSound.js';

const query = new URLSearchParams(location.search);
const IS_THEATER = query.has('theater') || Boolean(window.__THEATER_CONFIG__);
// lines cut from the story (the user, of the feigned retreat and the ambush in the pines: "not very natural. You can
// remove that part"): the retreat's moment is now just before the archers loose, and the ambush never comes
// (and the stockade at Lingzhi: "this spike part should be completely removed. The Yan battle can finish here when the
// enemy ran away"): its moment is the old horses' road home, where the field's drawing ends
// (and Westmarch's cranes: "Skip the part that Westmarch's lord give his crane noble ranks"): its time is the breach line's
const CUT_LINES = { 'n-lure': () => L('ha-loose') - 1.0, 'ba-ambush': () => Infinity, 'n-stockade': () => L('ha-valley') - 3.2, 'n-cranes': () => L('n-breach') };
// lines rewritten under new ids (unvoiced): the old ids still anchor the code
const LINE_ALIAS = { 'n-bogwar': 'n-bogwar2', 'ga-hold': 'ga-hold2', 'n-turn': 'n-turn2' };
const X = (id, k = 0) => (CUT_LINES[id] ? CUT_LINES[id]() : L(LINE_ALIAS[id] ?? id)) + k;
const XE = (id, k = 0) => LEND(LINE_ALIAS[id] ?? id) + k;

// ------------------------------------------------------------------ stage, world & water
const stage = await createStage({ seed: 2048, chunks: 7, cine: true });
const { scene } = stage;
const { groundAt } = buildEp2Sets(stage);
const MESHED = meshWorld(stage, {
  lights: true,
  water: true,
  surfaces: (IS_THEATER || query.get('surfaces') === 'off') ? false : { pbr: true },
});
const { lightSources, water: waterMat } = MESHED;
Object.assign(stage, addSkyAndHorizon(stage, [
  [0, -260, 0, 1, 18, 0x8a9a8a, 1],
  [270, 0, 1, 0, 16, 0x9aa69a, 3],
  [-270, 0, 1, 0, 16, 0x8a7a6a, 7],
  [0, 270, 0, -1, 18, 0x9aa69a, 5],
]), { groundAt });

// Yan plays on its own winter ground (brokenSetsEp2.js yanWinter): the old towns west of the field are cleared to flat
// snow there and the land north of the plain is snow hills, so while Yan plays (GROUND_SCENE) the ground is read from that
// version; elsewhere, and in every other scene, from the world (riders west of the city rode on the old towns' invisible
// roofs, 39 m up, before this)
let GROUND_SCENE = null;
const yanGround = (x, z) => {
  if (x >= 0 && x <= 127 && z >= -36 && z <= 70) return G0 + YAN_WINTER.userData.heightAt(x, z);
  if (x >= 0 && x <= 127 && z >= -60 && z < -36) return G0; // the field before the city: open snow (plants, trees and the house cleared)
  return solidGround(x, z);
};
// the world's ground under plants: groundAt counts a bush or a tuft of grass as a block to stand on (horses floated a
// block up in the canyon); step down past plants, snow layers and carpets to what is solid
const BLOCK_NAME = Object.fromEntries(Object.entries(BLOCKS).map(([k, v]) => [v, k])), PLANTISH = /BUSH|GRASS$|TALL_GRASS|FERN|FLOWER|POPPY|DANDELION|TULIP|ORCHID|ALLIUM|BLUET|DAISY|SAPLING|SNOW_LAYER|CARPET|WHEAT|SWEET_BERRY/;
const solidGround = (x, z) => { let y = groundAt(x, z); while (y > G0 && PLANTISH.test(BLOCK_NAME[stage.world.getVoxel(Math.floor(x), y - 1, Math.floor(z))] ?? '')) y--; return y; };
// the summit's processional path climbs the second tier over a half step (x 88, brokenSetsEp2.js): the ground ramps over it
const summitGround = (x, z) => (x >= 87.6 && x <= 89.2 && z >= 99.6 && z <= 104.6 ? G0 + 2 + clamp((x - 87.6) / 1.6)
  : x >= 99.6 && x <= 101.2 && z >= 96.6 && z <= 107.6 ? G0 + 3 - clamp((x - 99.6) / 1.6) : solidGround(x, z));
// the half step up into Goldport's hall along its east side (x 94, brokenSetsEp2.js): the ground ramps over it
const hallStep = (x, z) => (x >= 94 && x <= 95.6 && z >= 26 && z < 37 ? G0 + 1 - clamp((x - 94) / 1.6) : null);
const G = (x, z) => (GROUND_SCENE === 'yan' ? yanGround(x, z) : GROUND_SCENE === 'summit' ? summitGround(x, z) : hallStep(x, z) ?? solidGround(x, z));
// the ground in front of Yan as the siege needs it (snowy plain, the Rong camp, hills of pine), only in the Yan scene
const YAN_WINTER = yanWinter(scene, stage, MESHED);
// for film/scripts/check-film-scenery.mjs: the blocks each scene shows (the Yan winter version over the shared world) and
// what each scene may not show (the user: a pond and green leaves in a winter battle, the camera in a wall)
const NAME_OF = Object.fromEntries(Object.entries(BLOCKS).map(([k, v]) => [v, k]));
window.__scenery = {
  voxelAt: (x, y, z, scene) => scene === 'yan' ? YAN_WINTER.userData.voxelAt(x, y, z) : stage.world.getVoxel(x, y, z),
  nameOf: id => NAME_OF[id] ?? String(id),
  rules: { yan: { season: 'winter' }, westmarch: { season: 'thaw' }, swamp: { season: 'wet' } },
};
const rawSurfAt = waterSurfaceAt(stage.world, BLOCKS.WATER);
const surfAt = (x, z) => rawSurfAt(x, z, G0);
const waterCtrl = animateWater(waterMat, { chop: .95 });

// Alpine terraced mountain ring (replaces coarse horizon boxes)
stage.mountains.clear();
const makeHillShader = farMix => new T.ShaderMaterial({
  fog: false,
  uniforms: {
    color: { value: new T.Color(0x6a7a6a) },
    horizon: { value: new T.Color(0xdfe8ee) },
    sunDir: { value: new T.Vector3(-.45, .78, .45).normalize() },
    sunColor: { value: new T.Color(0xfff0d8) },
    hemiGround: { value: new T.Color(0x4a5244) },
    farMix: { value: farMix },
  },
  vertexShader: `
    varying vec3 vWPos;
    varying vec3 vWNorm;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWPos = wp.xyz;
      vWNorm = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: `
    uniform vec3 color;
    uniform vec3 horizon;
    uniform vec3 sunDir;
    uniform vec3 sunColor;
    uniform vec3 hemiGround;
    uniform float farMix;
    varying vec3 vWPos;
    varying vec3 vWNorm;
    void main() {
      vec3 n = normalize(vWNorm);
      float h = clamp((vWPos.y - 3.5) / 26.0, 0.0, 1.0);
      vec3 forest = mix(vec3(0.24, 0.36, 0.22), color * vec3(0.65, 0.85, 0.62), 0.45);
      vec3 cliff = mix(vec3(0.36, 0.38, 0.42), color, 0.4);
      vec3 snowCap = mix(vec3(0.92, 0.94, 0.98), sunColor, 0.22);
      vec3 base = h < 0.45 ? mix(forest, cliff, smoothstep(0.2, 0.45, h)) : mix(cliff, snowCap, smoothstep(0.72, 0.96, h));
      float sunDot = max(dot(n, normalize(sunDir)), 0.0);
      float skyDot = 0.5 + 0.5 * n.y;
      float grain = 0.92 + 0.08 * sin(floor(vWPos.x * 0.4) * 1.9 + floor(vWPos.y * 0.6) * 2.5 + floor(vWPos.z * 0.4) * 1.4);
      vec3 lit = base * grain * (mix(hemiGround, horizon * 0.72, skyDot) * 0.65 + sunColor * sunDot * 0.75);
      gl_FragColor = vec4(mix(lit, horizon, farMix), 1.0);
    }
  `,
});
const shNear = makeHillShader(.14), shFar = makeHillShader(.32);
const hillPairs = [{ sh: shNear }, { sh: shFar }];
for (let i = 0; i < 44; i++) {
  const a = (i / 44) * Math.PI * 2 + (Math.sin(i * 1.7) * .04), far = i % 2 === 1;
  const r = far ? 275 + (i * 19) % 35 : 215 + (i * 13) % 28;
  const bw = far ? 42 + (i * 7) % 20 : 32 + (i * 5) % 14, hgt = far ? 20 + (i * 11) % 16 : 11 + (i * 7) % 10;
  const cx = Math.cos(a) * r, cz = Math.sin(a) * r, layers = far ? 7 : 5;
  for (let tier = 0; tier < layers; tier++) {
    const k = 1 - tier / (layers + .4);
    const slabH = hgt / layers;
    const m = new T.Mesh(new T.BoxGeometry(bw * k, slabH, bw * k * .82), far ? shFar : shNear);
    m.position.set(cx + Math.sin(i * 3 + tier) * 2.5, 3 + slabH * (.5 + tier), cz + Math.cos(i * 2 + tier) * 2.5);
    m.rotation.y = a + .4;
    stage.mountains.add(m);
  }
}

const PASS_LIGHT = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'SHORT_GRASS', 'TALL_GRASS', 'POPPY', 'DANDELION', 'OAK_LEAVES', 'SPRUCE_LEAVES', 'CHERRY_LEAVES', 'MANGROVE_LEAVES', 'PINK_PETALS', 'LILY_PAD', 'WATER', 'LAVA', 'DARK_OAK_FENCE', 'OAK_FENCE', 'VINE', 'DEAD_BUSH', 'WHEAT', 'IRON_BARS', 'GLASS'].map(k => BLOCKS[k]).filter(Boolean));
const key = new T.PointLight(0xfff0e0, 0, 18, 1.6);
key.position.set(.5, .6, .2);
stage.camera.add(key);
scene.add(stage.camera);
let keyBase = 0;
const keyed = cam => (t, k) => {
  const c = cam(t, k);
  const d = c.pos.distanceTo(c.look);
  key.intensity = keyBase * Math.min(1, (d / 4.5) ** 2);
  return c;
};
const POOL = Array.from({ length: IS_THEATER ? 4 : 10 }, () => { const l = new T.PointLight(0xffb070, 0, 12, 2); scene.add(l); return l; });
const lampsOf = (x0, z0, x1, z1) => lightSources.filter(s => s.position.x >= x0 && s.position.x <= x1 && s.position.z >= z0 && s.position.z <= z1);
const yawTo = (x, z, tx, tz) => facing(tx - x, tz - z);

// ------------------------------------------------------------------ coordinates & props
const EAST = EP2_SITES.east;
const PORT = EP2_SITES.port;
const YAN = { x: SITES.yan.rampart[0] + .5, z: -61.5, y: G0 + 8 };
const WM = EP2_SITES.westmarch;
const BLUFF = EP2_SITES.bluff;
const QI_DAIS_Y = G0 + 2;

const ETHRONE = humbleThrone(scene); ETHRONE.position.set(EAST.x, G(EAST.x, EAST.z - 2.6), EAST.z - 2.6); ETHRONE.rotation.y = Math.PI;
const QI_THRONE = throne(scene); QI_THRONE.position.set(PORT.throneX, QI_DAIS_Y, PORT.throneZ + .5); QI_THRONE.rotation.y = -Math.PI / 2;
const CAULDRON = cauldronProp(scene); CAULDRON.position.set(89.5, G(89.5, 34.8), 34.8);
const EMERALD_CHEST = chest(scene, 0x2ee86a); EMERALD_CHEST.position.set(99.8, G(99.8, 34.5), 34.5);
// "fifty chests of emeralds": more of them stacked behind the one he locks, closed (one chest showed: critic R3-25)
// "Gold chests stacked to the ceiling": gold chests piled on the dais either side of the throne while Haldor and Galen plan (none
// showed: critic R3-31)
const GOLD_CHESTS = [];
for (const [cx, cz] of [[82.7, 27.7], [82.7, 34.5]]) for (let k = 0; k < 6; k++) { // on the dais, either side of the throne
  const c = chest(scene, 0xf0c040), dx = (k % 2) * .95 - .45, layer = Math.floor(k / 2); c.position.set(cx + dx * .2, G(cx, cz) + layer * .88, cz + dx); c.rotation.y = Math.PI / 2 + (k * .13) % .2 - .1; c.visible = false; GOLD_CHESTS.push(c);
}
const EMERALD_STACK = [[-.95, 35.4, 0], [0, 35.5, 0], [.95, 35.4, 0], [-.5, 35.45, 1], [.5, 35.45, 1], [-1.9, 35.2, 0], [1.9, 35.2, 0]].map(([dx, z, layer]) => {
  const c = chest(scene, 0x2ee86a); c.position.set(99.8 + dx, G(99.8 + dx, z) + layer * .88, z); c.rotation.y = (dx * .7) % .2; return c; });
const GOLD_MOUND = chest(scene, 0xffd060); GOLD_MOUND.position.set(98.5, G(98.5, 13.5), 13.5);
const WAGON = wagon(scene); WAGON.visible = false;
// hitched and loaded (it stood unhitched and empty at the rebuild: critic R3-16): shafts out to the horse, Qi timber
for (const sx of [-.45, .45]) part(WAGON, [.08, .08, 2.2], [sx, .8, -2.7], '#4a2e16');
for (const lx of [-.5, -.17, .17, .5]) part(WAGON, [.24, .24, 2.6], [lx, 1.6, .2], { all: '#8a6a42', back: '#c9a46a', front: '#c9a46a' });
const WAR_MAP = warMapTable(scene); WAR_MAP.position.set(89.5, G(89.5, 31.0), 31.0); WAR_MAP.visible = false;
const BANQUET = banquetTable(scene); BANQUET.position.set(89.8, G(89.8, 31.0), 31.0); BANQUET.rotation.y = Math.PI / 2;
const ALTAR = treatyAltar(scene); ALTAR.position.set(BLUFF.x + 1.2, G(BLUFF.x + 1.2, BLUFF.z - 2.8), BLUFF.z - 2.8);
const HEG_PLATTER = part(scene, [.62, .06, .48], [0, 0, 0], '#e8c040', { metalness: .9 });
part(HEG_PLATTER, [.32, .16, .24], [0, .1, 0], '#a45428');
HEG_PLATTER.visible = false;
const TREATY_SCROLL = new T.Group(); scene.add(TREATY_SCROLL);
part(TREATY_SCROLL, [.42, .05, .28], [0, 0, 0], '#ece4ce');
part(TREATY_SCROLL, [.1, .07, .1], [0, .03, 0], '#2ee86a');
TREATY_SCROLL.visible = false; TREATY_SCROLL.scale.setScalar(1.6); // big enough to follow across the river in a wide shot

const FALLEN_CROWN = new T.Group(); scene.add(FALLEN_CROWN);
part(FALLEN_CROWN, [.42, .12, .42], [0, .06, 0], '#e8bd38', { metalness: .88 });
part(FALLEN_CROWN, [.12, .1, .12], [.16, .14, .16], '#e8bd38', { metalness: .88 });
part(FALLEN_CROWN, [.12, .1, .12], [-.16, .14, -.16], '#e8bd38', { metalness: .88 });
FALLEN_CROWN.visible = false;

const WM_REBUILD = westmarchRebuild(scene);
// Ch. II: the half-rotten winter melon Xander hurls down the dais at the frontier captains ("no relief this winter!")
const MELON = new T.Group(); scene.add(MELON);
part(MELON, [.46, .36, .36], [0, 0, 0], '#5e7a2a', { roughness: .9 });
part(MELON, [.2, .2, .04], [.06, .04, .18], '#4a3a1c', { roughness: 1 });
part(MELON, [.16, .14, .04], [-.12, -.06, -.18], '#3e3218', { roughness: 1 });
MELON.visible = false;
// the melon bursts where it lands: rind and red flesh thrown out (it lay whole, flattened: critic R3-26)
const MELON_BITS = Array.from({ length: 7 }, (_, i) => { const b = part(scene, [.12, .08, .1], [0, 0, 0], i % 3 ? '#c8383a' : '#5e7a2a', { roughness: .9 }); b.visible = false; return b; });
// "hauling them to the chopping block": the block by the hall doors, an axe in it
const CHOP_BLOCK = new T.Group(); scene.add(CHOP_BLOCK); CHOP_BLOCK.visible = false;
part(CHOP_BLOCK, [.72, .5, .72], [0, .25, 0], { all: '#6a4a2c', top: '#a88a5a' });
part(CHOP_BLOCK, [.06, .85, .06], [.12, .78, 0], '#5a3a1e', null, [0, 0, -.5]); part(CHOP_BLOCK, [.34, .22, .05], [-.06, .52, 0], '#8c9096', { metalness: .5, roughness: .4 }, [0, 0, -.5]);
// Ch. IV: the oak-barred prisoner cage cart (Shiji's 檻車) Sir Balin unbolts at Tangfu before the throne trial
const CAGE = new T.Group(); scene.add(CAGE);
part(CAGE, [2.6, .3, 1.7], [0, .75, 0], '#6a4a2a');
for (const [wx, wz] of [[-.9, .92], [.9, .92], [-.9, -.92], [.9, -.92]]) part(CAGE, [.6, .6, .14], [wx, .42, wz], '#3a2a1a');
for (let i = 0; i < 6; i++) for (const z of [-.8, .8]) part(CAGE, [.1, 2.0, .1], [-1.2 + i * .48, 1.9, z], '#5a3c22');
for (const z of [-.4, 0, .4]) part(CAGE, [.1, 2.0, .1], [-1.24, 1.9, z], '#5a3c22');
part(CAGE, [2.7, .14, 1.8], [0, 2.95, 0], '#7a5632');
CAGE.userData.door = new T.Group(); CAGE.add(CAGE.userData.door); CAGE.userData.door.position.set(1.24, 0, -.8);
for (const z of [.1, .5, .9, 1.3]) part(CAGE.userData.door, [.1, 2.0, .1], [0, 1.9, z], '#5a3c22');
part(CAGE.userData.door, [.12, .14, 1.5], [0, 1.0, .8], '#5a3c22'); part(CAGE.userData.door, [.12, .14, 1.5], [0, 2.7, .8], '#5a3c22');
part(CAGE.userData.door, [.14, .22, .14], [.05, 1.75, 1.45], '#2a2a30', { metalness: .7 }); // the iron lock
CAGE.visible = false;
// Ch. VI: the gold-capped Yan Border Pillar, and the bootprints Aaron left fifty paces past it seeing Haldor off
const PILLAR = new T.Group(); scene.add(PILLAR);
part(PILLAR, [.8, 2.4, .8], [0, 1.2, 0], '#9aa0a8'); part(PILLAR, [.95, .3, .95], [0, 2.5, 0], '#e8c040', { metalness: .85 });
part(PILLAR, [1.1, .25, 1.1], [0, .12, 0], '#80868e');
const BOOTPRINTS = new T.Group(); scene.add(BOOTPRINTS);
for (let i = 0; i < 6; i++) part(BOOTPRINTS, [.2, .02, .32], [.55 + i * .42, .01, i % 2 ? -.17 : .17], '#4a4e58', { roughness: 1 });
PILLAR.visible = BOOTPRINTS.visible = false;
const SHIPS = [ship(scene), ship(scene), ship(scene)];
SHIPS[0].position.set(112, G0 - 1.6, 12.6); SHIPS[0].rotation.y = Math.PI / 2;
SHIPS[1].position.set(112, G0 - 1.6, 51.6); SHIPS[1].rotation.y = Math.PI / 2;
SHIPS[2].position.set(114, G0 - 1.6, 102); SHIPS[2].rotation.y = 0;
const BOATS = [boat(scene), boat(scene)];
BOATS[0].position.set(-62, G0 - .4, 33); BOATS[1].position.set(-61, G0 - .4, 46);

const FLAGS = [
  flag(scene, [EAST.x - 3.6, G0, EAST.z + 1.4], '#6b2222', EMBLEMS.crown, 2.7, { w: .85 }),
  flag(scene, [99, G0, 30], '#2a5ab0', EMBLEMS.anchor, 5),
  flag(scene, [95, G0, 23], '#2a5ab0', EMBLEMS.anchor, 5),
  flag(scene, [95, G0, 39], '#2a5ab0', EMBLEMS.anchor, 5),
  flag(scene, [YAN.x - 5, YAN.y, YAN.z], '#4a5a6a', EMBLEMS.owl, 4),
  flag(scene, [YAN.x + 5, YAN.y, YAN.z], '#4a5a6a', EMBLEMS.owl, 4),
  flag(scene, [-70, G0 + 2, 41.6], '#1a8a8a', EMBLEMS.wave, 4),
  // Suncrown Bluff circle of flags
  flag(scene, [BLUFF.x - 6, G(BLUFF.x - 6, BLUFF.z - 6), BLUFF.z - 6], '#2a5ab0', EMBLEMS.anchor, 5.2),
  flag(scene, [BLUFF.x - 6, G(BLUFF.x - 6, BLUFF.z + 6), BLUFF.z + 6], '#2a5ab0', EMBLEMS.anchor, 5.2),
  flag(scene, [BLUFF.x + 6, G(BLUFF.x + 6, BLUFF.z - 6), BLUFF.z - 6], '#5a2a7a', EMBLEMS.jin, 4.8),
  flag(scene, [BLUFF.x + 6, G(BLUFF.x + 6, BLUFF.z + 6), BLUFF.z + 6], '#4a5a6a', EMBLEMS.owl, 4.8),
  flag(scene, [BLUFF.x + 8, G(BLUFF.x + 8, BLUFF.z), BLUFF.z], '#8a1a1a', EMBLEMS.crown, 5.4),
];
const ALLY_BANNERS = [
  flag(scene, [-51, G0, 35], '#2a5ab0', EMBLEMS.anchor, 4.5),
  flag(scene, [-51, G0, 45], '#5a2a7a', EMBLEMS.jin, 4.5),
  flag(scene, [-50, G0, 33], '#4a5a6a', EMBLEMS.owl, 4.0),
  flag(scene, [-49, G0, 47], '#8a1a1a', EMBLEMS.crown, 4.0),
];
const HONOR_BANNER = flag(scene, [0, 0, 0], '#8a1a1a', EMBLEMS.crown, 3.8);
const QI_STANDARD = flag(scene, [0, 0, 0], '#2a5ab0', EMBLEMS.anchor, 3.8); // the Hegemon's anchor, carried at Westmarch

const BRAZIERS = [
  brazier(scene, [86.5, G0 + 1, 26.5]),
  brazier(scene, [86.5, G0 + 1, 35.5]),
  brazier(scene, [BLUFF.x - 2, G(BLUFF.x - 2, BLUFF.z - 4), BLUFF.z - 4]),
  brazier(scene, [BLUFF.x - 2, G(BLUFF.x - 2, BLUFF.z + 4), BLUFF.z + 4]),
];
const FORGE_FIRES = [
  fire(scene, [83, G0 + 1, 14.3], { size: 1.0, light: 14 }),
  fire(scene, [89, G0 + 1, 14.3], { size: 1.0, light: 14 }),
];
const YAN_FIRES = [
  fire(scene, [84.6, G0 + .2, -59.3], { size: 1.3, light: 14 }), // the burning barricades, clear of the charge
  fire(scene, [104.2, G0 + .2, -59.3], { size: 1.3, light: 14 }),
];
// Goldport's postern gate (story.md 3C: Balin flashes Haldor's signet, the portcullis lifts before dawn), seen only in
// the night 'postern' scene; the opening (x 90.4..93.8) takes the two riders side by side
const POSTERN = new T.Group(); scene.add(POSTERN); POSTERN.position.set(92.1, G0, 17.0);
for (const sx of [-2.3, 2.3]) { part(POSTERN, [1.2, 5.2, 1.4], [sx, 2.6, 0], '#d8c48a'); part(POSTERN, [1.4, .3, 1.6], [sx, 5.35, 0], '#b8a46a'); }
part(POSTERN, [5.8, 1.0, 1.4], [0, 5.6, 0], '#cdb87c');
for (let i = -2; i <= 2; i++) part(POSTERN, [.6, .5, 1.4], [i * 1.2, 6.35, 0], '#cdb87c');
part(POSTERN, [3.4, 4.2, 1.0], [-4.6, 2.1, 0], '#c8b47a'); part(POSTERN, [.9, 4.2, 1.0], [3.35, 2.1, 0], '#c8b47a');
POSTERN.userData.portcullis = new T.Group(); POSTERN.add(POSTERN.userData.portcullis);
for (let i = 0; i < 9; i++) part(POSTERN.userData.portcullis, [.09, 3.7, .09], [-1.6 + i * .4, 1.85, 0], '#3a3a42', { metalness: .7, roughness: .4 });
for (const y of [.5, 1.4, 2.3, 3.2]) part(POSTERN.userData.portcullis, [3.42, .09, .09], [0, y, 0], '#3a3a42', { metalness: .7, roughness: .4 });
POSTERN.visible = false;
// torches on the gate and Luvale's sluggish campfires out on the salt flats the riders gallop round
const POSTERN_FIRES = [
  fire(scene, [89.8, G0 + 5.55, 17.0], { size: .55, light: 10 }),
  fire(scene, [94.4, G0 + 5.55, 17.0], { size: .55, light: 10 }),
  fire(scene, [99.0, G0 + .15, -7.0], { size: .9, light: 12 }),
  fire(scene, [100.2, G0 + .15, -2.6], { size: .8, light: 10 }),
  // the camp along the riders' way, in the tracking shot (its two fires stood 8 m off, out of frame: critic R3-09)
  fire(scene, [95.4, G0 + .15, -2.6], { size: .8, light: 6 }),
  fire(scene, [96.2, G0 + .15, 2.4], { size: .75, light: 6 }),
  fire(scene, [95.6, G0 + .15, 7.6], { size: .7, light: 6 }),
];
// Luvale's hide tents by the fires
const LUVALE_CAMP = new T.Group(); scene.add(LUVALE_CAMP); LUVALE_CAMP.visible = false;
for (const [x, z, c, r] of [[97.6, -4.0, '#6e5a46', .3], [98.0, 1.0, '#5e5448', -.2], [97.6, 6.2, '#6e5a46', .15]]) {
  const g = new T.Group(); g.position.set(x, G0, z); g.rotation.y = r; LUVALE_CAMP.add(g);
  part(g, [.08, 1.6, 2.2], [-.45, .7, 0], c, null, [0, 0, -.6]); part(g, [.08, 1.6, 2.2], [.45, .7, 0], c, null, [0, 0, .6]);
  part(g, [.1, .12, 2.4], [0, 1.36, 0], '#4a3220'); part(g, [1.1, .9, .06], [0, .45, -1.08], '#58483a');
}
const WM_FIRES = [
  fire(scene, [-45, G0 + 1.2, -1], { size: 1.5, light: 16 }),
  fire(scene, [-45, G0 + 1.2, 5], { size: 1.4, light: 16 }),
  fire(scene, [-33.5, G0 + .2, -2.6], { size: 1.1, light: 12 }), // burning debris by the street
];

// ------------------------------------------------------------------ cast
// human faces for a historical film: small noses, two brows, closed lips (not the villager's long nose and unibrow)
FACE_STYLE.human = true;
const IL = princeIlian(), FL = florin(), AA = aaron(), VI = vira(), GE = george(), TU = tusker(), HE = herald();
const XA = xander(), WY = wylan();
const HA = haldor(), GA = galen(), BA = balin(), JA = jasper();
const YO = yorick(), SL = slythe(), KA = kaelen();

const mariners = Array.from({ length: 6 }, (_, i) => qiMariner(i));
const scholars = Array.from({ length: 2 }, (_, i) => qiScholar(i));
const unspear = f => { if (f.props.spear) { f.props.spear.parent?.remove(f.props.spear); delete f.props.spear; } return f; }; // no spears (WAR_ANIMATION.md)
// an iron kettle helm with cheek plates and a nasal: the Jin axemen and Yan's crossbowmen fought bareheaded (critic R3-20)
const ironCap = (f, metal = '#8c9096', trim = '#5a3a24') => {
  const H = f.head, hh = .625, look = { metalness: .5, roughness: .45 };
  part(H, [.6, .14, .6], [0, hh + .05, 0], metal, look);
  part(H, [.66, .04, .66], [0, hh - .04, 0], trim);
  for (const x of [-1, 1]) part(H, [.05, .26, .36], [x * .31, hh - .2, .08], metal, look);
  part(H, [.05, .16, .04], [0, hh - .12, -.3], metal, look);
  return f;
};
const jinHelmed = i => ironCap(jinWarden(i));
const yanCapped = i => { const f = yanScout(i); return i % 2 ? ironCap(f, '#6a6e78', '#dedcd6') : f; }; // the hooded ones keep the hood
const wardens = Array.from({ length: 4 }, (_, i) => jinHelmed(i));
const piglins = Array.from({ length: 3 }, (_, i) => piglinBrute(i));
const norths = Array.from({ length: 4 }, (_, i) => yanCapped(i));
const bogs = [bogArcher(0), bogArcher(1), bogBoatman(0)];
const raiders = Array.from({ length: 12 }, (_, i) => mountainRaider(i));
const dires = Array.from({ length: 9 }, (_, i) => direRaider(i));
const wmGuards = Array.from({ length: 4 }, (_, i) => westmarchGuard(i));
const courtiers = Array.from({ length: 4 }, (_, i) => courtier(i));
// the fight on Yan's wall, done as episode 1's battlements were (actors, blow by blow; the user: "these two people seem
// to have no rig ... like two people wave stiff arms at each other"): Yan spearmen at the ladder heads and two who come
// out of the towers, Rong raiders who climb the ladders and come over
const WALL_YAN = [4, 6, 8, 10, 12].map(i => unspear(yanScout(i))), WALL_RONG = [12, 13, 14].map(i => mountainRaider(i));
const [WY0, WY1, WY2, WY3, WY4] = WALL_YAN, [WR0, WR1, WR2] = WALL_RONG;
// the dawn alarm (the user: a sentry sees the horde, rushes to wake the general, 'a funny and messy scene'; the general
// runs to the wall without his shoes): the sentry, with his spear and lantern; the raider chief who taunts the wall
const SENTRY = yanScout(16); SENTRY.name = 'sentry'; SENTRY.props.lantern = lantern(SENTRY.handL);
// the two elders at the postern raise lanterns (their hands were raised empty: critic R3-09)
// Vira's potion as a bottle, body, neck and cork, in place of the flat glowing square of episode 1's cast (critic
// R3-35); put away while her hand holds the treaty
const VI_BOTTLE = new T.Group();
if (VI.props.potion) { const p = VI.props.potion; VI_BOTTLE.position.copy(p.position); VI_BOTTLE.quaternion.copy(p.quaternion); p.parent.add(VI_BOTTLE); p.parent.remove(p); delete VI.props.potion; }
part(VI_BOTTLE, [.15, .15, .15], [0, -.02, 0], '#9a3ad0', { roughness: .15 }); part(VI_BOTTLE, [.11, .03, .11], [0, .07, 0], '#7a2ab0', { roughness: .15 });
part(VI_BOTTLE, [.06, .08, .06], [0, .12, 0], '#b8a8c8', { roughness: .2 }); part(VI_BOTTLE, [.07, .04, .07], [0, .18, 0], '#8a6a3a');
const ELDER_LANTERNS = [lantern(scholars[0].handR), lantern(scholars[1].handL)]; for (const l of ELDER_LANTERNS) l.visible = false;
raiders[5].name = 'chief';

// the game's own horse (src/horseModel.js through cineHorse.js; film/guides/HORSE_RIDING.md): white for the hero
// (with golden barding), black for the rival, chestnut for Sir Balin (with iron war-barding)
const HORSE_HA = gameHorse({ name: 'horseHa', coat: 0, armour: true });
HORSE_HA.model.armorMesh.material.color.set(0xe8bd38);
HORSE_HA.model.headArmorMesh.visible = true;
const HORSE_JA = gameHorse({ name: 'horseJa', coat: 4 });
const HORSE_BA = gameHorse({ name: 'horseBa', coat: 2, armour: true });
HORSE_BA.model.armorMesh.material.color.set(0xc0c8d4);
HORSE_BA.model.headArmorMesh.visible = true;
// Galen's scout horse (he rides cross-country to the ledge), the fresh relay mount Haldor takes in disguise, and the two
// gray-muzzled veteran mares that lead the army out of the blizzard (story.md Ch. III and VI)
const HORSE_GA = gameHorse({ name: 'horseGa', coat: 3 });
const HORSE_SP = gameHorse({ name: 'horseSpare', coat: 6 });
const MARES = [gameHorse({ name: 'mareOld0', coat: 5 }), gameHorse({ name: 'mareOld1', coat: 5 })];
// Jasper's escort from Luvale (Ch. IV: "smashed Luvale's escort at the border"), in copper and slate
const luvales = Array.from({ length: 3 }, (_, i) => { const g = westmarchGuard(4 + i); g.name = `luvale${i}`; return g; });
const WOLF_D1 = beast({ kind: 'wolf', name: 'wolfD1', coat: '#5a5650', scale: 1.55 });
const WOLF_D2 = beast({ kind: 'wolf', name: 'wolfD2', coat: '#3c3a38', scale: 1.5 });
const FROGS = [beast({ kind: 'frog', name: 'frog0' }), beast({ kind: 'frog', name: 'frog1', coat: '#8a6a3a' })];

// the game's own axe (the user, of the Chu army: "We have axe in the game, why you don't use it? This violates the rule in
// the guideline that we should re-use items in the game as much as possible"): the iron axe sprite of the game
// (public/assets/items/iron_axe.png) extruded like the swords, held like one (a player holds an axe the way he holds a
// sword). The grip's tilt is on the axe itself, not the wrist: the armies copy the hand as it is when they are built.
const GAME_AXE = await createMinecraftSword(null, 'iron_axe', { length: .98, depth: .06, metalness: .3, roughness: .4 });
GAME_AXE.rotation.set(-1.42, .08, -.12);
const GAME_SWORD = await createMinecraftSword(null, 'iron_sword', { length: .96, depth: .06 });
/** The game's iron sword for a hand-built one. An army template carries the grip's tilt on the sword (no wrist to pose);
 *  a cast actor is marked as holding a game sword, and the pose turns his wrist for it. */
function gameSword(fig, crowd = false) {
  const old = fig?.props?.sword; if (!old || old.userData.mcSword || old.userData.gameItem) return fig;
  const g = GAME_SWORD.clone(); g.userData.gameItem = 'iron_sword'; g.visible = old.visible;
  if (crowd) { g.rotation.set(-1.42, .08, -.12); g.userData.bladeSet = true; } else { g.rotation.set(0, 0, 0); g.userData.mcSword = true; }
  old.parent?.remove(old); fig.handR.add(g); fig.props.sword = g; return fig;
}
function gameAxe(fig) {
  const old = fig?.props?.axe; if (!old || old.userData.gameItem) return fig;
  const g = GAME_AXE.clone(); g.userData.gameItem = 'iron_axe'; g.visible = old.visible;
  old.parent?.remove(old); fig.handR.add(g); fig.props.axe = g; return fig;
}
// SWORD_FIGHT.md: equip heroes, soldiers, raiders & Dire Horde with authentic 3D pixel-extruded Minecraft swords
// (+Y blade on handR -> negative wristR) and zero-clip Minecraft shields (rear U-handle on handL, plank along -Y)
const equipMcSword = async (actor, item, opts = {}) => {
  for (const k of ['sword', 'spear', 'axe']) {
    if (actor.props[k] && (k === 'sword' || opts.replaceAll)) {
      actor.props[k].parent?.remove(actor.props[k]);
      delete actor.props[k];
    }
  }
  const sw = await createMinecraftSword(actor.handR, item, opts);
  sw.userData.mcSword = true;
  actor.props.sword = sw;
  return sw;
};
const equipMcShield = (actor, opts = {}) => {
  if (actor.props.shield) actor.props.shield.parent?.remove(actor.props.shield);
  const sh = createMinecraftShield(actor.handL, opts);
  sh.userData.mcShield = true;
  actor.props.shield = sh;
  return sh;
};
await Promise.all([
  equipMcSword(HA, 'golden_sword', { length: 1.06, depth: .066, metalness: .42, roughness: .28 }),
  equipMcSword(BA, 'diamond_sword', { length: 1.04, depth: .064, metalness: .35, roughness: .30 }),
  equipMcSword(XA, 'golden_sword', { length: .96, depth: .060 }),
  ...mariners.map(m => equipMcSword(m, 'iron_sword', { length: .96, depth: .060, replaceAll: true })),
  ...wmGuards.map(g => equipMcSword(g, 'iron_sword', { length: .94, depth: .058, replaceAll: true })),
  ...luvales.map(l => equipMcSword(l, 'iron_sword', { length: .94, depth: .058, replaceAll: true })),
  ...raiders.map((r, i) => i === 5
    ? equipMcSword(r, 'netherite_sword', { length: 1.18, depth: .072, metalness: .45, roughness: .28, replaceAll: true })
    : (i % 2 === 0 ? equipMcSword(r, 'iron_sword', { length: 1.02, depth: .062, replaceAll: true }) : Promise.resolve())),
  ...dires.map((d, i) => i === 0
    ? equipMcSword(d, 'netherite_sword', { length: 1.24, depth: .076, metalness: .46, roughness: .28, replaceAll: true })
    : (i % 2 === 1 ? equipMcSword(d, 'iron_sword', { length: 1.06, depth: .064, replaceAll: true }) : Promise.resolve())),
  ...([courtiers[2], courtiers[3]].map(c => equipMcSword(c, 'iron_sword', { length: .94, depth: .058 }))),
  // the fight on the wall is a sword fight (the user: 'this should be a sword fight, but the soldiers are not holding swords')
  ...WALL_YAN.map(y => equipMcSword(y, 'iron_sword', { length: .96, depth: .060, replaceAll: true })),
  ...WALL_RONG.map(r => equipMcSword(r, 'iron_sword', { length: 1.02, depth: .062, replaceAll: true })),
]);
equipMcShield(HA, { plankColor: '#1b47a4', plankDark: '#122e6e', trimColor: '#e8bd38', rimEdgeColor: '#9c7820', handleColor: '#3a2212' });
HA.props.shield.visible = false;
HA.props.sword.visible = false;
XA.props.sword.visible = false;
equipMcShield(BA, { plankColor: '#1b3878', plankDark: '#122654', trimColor: '#d8b04c', rimEdgeColor: '#7a5a22', handleColor: '#3a2212' });
mariners.forEach(m => equipMcShield(m, { plankColor: '#254a8a', plankDark: '#183260', trimColor: '#d4dce6', rimEdgeColor: '#566478', handleColor: '#3a2212' }));
wmGuards.forEach(g => equipMcShield(g, { plankColor: '#8c502c', plankDark: '#64361c', trimColor: '#b8c0c8', rimEdgeColor: '#4a525c', handleColor: '#3a2212' }));
luvales.forEach(l => equipMcShield(l, { plankColor: '#6c4a32', plankDark: '#4e3422', trimColor: '#b0b8c4', rimEdgeColor: '#4a525c', handleColor: '#3a2212' }));
raiders.forEach(r => equipMcShield(r, { plankColor: '#483424', plankDark: '#302218', trimColor: '#8a8e98', rimEdgeColor: '#4a4e56', handleColor: '#2e1e14' }));
WALL_RONG.forEach(r => equipMcShield(r, { plankColor: '#483424', plankDark: '#302218', trimColor: '#8a8e98', rimEdgeColor: '#4a4e56', handleColor: '#2e1e14' }));
WALL_YAN.forEach(y => equipMcShield(y, { plankColor: '#2a3448', plankDark: '#1c2232', trimColor: '#e8e6e0', rimEdgeColor: '#6a6e78', handleColor: '#3a2212' }));
equipMcShield(dires[0], { plankColor: '#363034', plankDark: '#242024', trimColor: '#9498a0', rimEdgeColor: '#484a50', handleColor: '#2a1c14' });
for (const d of dires) if (d.props.spear) { unspear(d); d.props.axe = axe(d.handR, '#9a9ea6', 1.15, true); }
for (const n of norths) unspear(n);
unspear(SENTRY); SENTRY.props.sword = sword(SENTRY.handR, '#c8ccd0', .82, '#6a6e78');
const sentryArmed = t => !(t >= Y_DAWN - 2 && t < Y_ARMS); // put away in the general's room, where his hand holds the boot (critic R2-11)
// the duel on the snow before Yan (the horse-and-bow skill test, film/guides/tests/HORSE_RIDING): the Rong chief's
// outriders (a horse archer, a rider, their captain) against Sir Balin and a Wuzhong horse archer
const dropProp = (fig, k) => { const p = fig.props[k]; if (p) { p.removeFromParent(); delete fig.props[k]; } };
const RONG_ARCHER = mountainRaider(20); RONG_ARCHER.name = 'rongArcher'; dropProp(RONG_ARCHER, 'axe'); dropProp(RONG_ARCHER, 'shield');
const RA_BOW = attachBowWithStrings(RONG_ARCHER, '#4a2c14');
const RONG_RIDER = mountainRaider(21); RONG_RIDER.name = 'rongRider';
const RONG_CAPTAIN = mountainRaider(22); RONG_CAPTAIN.name = 'rongCaptain';
const WU_ARCHER = unspear(qiMariner(1)); WU_ARCHER.name = 'wuArcher'; dropProp(WU_ARCHER, 'shield'); dropProp(WU_ARCHER, 'sword'); dropProp(WU_ARCHER, 'bow');
const WU_BOW = attachBowWithStrings(WU_ARCHER, '#6b4422');
const DUEL_HORSES = { ra: gameHorse({ name: 'horseRA', coat: 5 }), rr: gameHorse({ name: 'horseRR', coat: 4 }), rc: gameHorse({ name: 'horseRC', coat: 6, armour: true }), wu: gameHorse({ name: 'horseWU', coat: 1 }) };
const DUEL_CAST = [RONG_ARCHER, RONG_RIDER, RONG_CAPTAIN, WU_ARCHER, ...Object.values(DUEL_HORSES)];
dires.slice(1).forEach((d, i) => { if (i % 2 === 0) equipMcShield(d, { plankColor: '#3c3430', plankDark: '#26201e', trimColor: '#808690', rimEdgeColor: '#40444a', handleColor: '#2a1c14' }); });
for (const c of [courtiers[2], courtiers[3]]) c.props.sword.visible = false;

const cast = [
  IL, FL, AA, VI, GE, TU, HE, XA, WY, HA, GA, BA, JA, YO, SL, KA,
  ...mariners, ...scholars, ...wardens, ...piglins, ...norths, ...bogs, ...raiders, ...dires, ...wmGuards, ...courtiers, ...luvales, ...WALL_YAN, ...WALL_RONG, SENTRY, ...DUEL_CAST,
  HORSE_HA, HORSE_JA, HORSE_BA, HORSE_GA, HORSE_SP, ...MARES, WOLF_D1, WOLF_D2, ...FROGS,
];
for (const a of cast) { gameAxe(a); gameSword(a); } // the game's iron axe and iron sword in every hand that carries one
IL.name = 'ilian';
// the borrowed bow (ga-bow: "let me borrow a bow"): Jasper's, handed down to Galen; Wylan's usurper crown
JA.props.longbow = bow(JA.handL);
GA.props.longbow = bow(GA.handL);
const BOW_STRING = GA.props.longbow.children.at(-1); // the straight string, swapped for two drawn halves at full draw
const DRAWN = [0, 1].map(() => part(GA.props.longbow, [.012, 1, .012], [0, 0, .12], '#d8d0b8'));
WY.props.crownW = crown(WY.head, .6); WY.props.crownW.visible = false;
// Haldor's disguise for the night ride (story.md 3C, Shiji's covered supply cart): a coarse burlap salt-carter's tarp
// thrown over his head and his azure-and-gold armour, cape and circlet off
// Galen's shackles (user: "Galen doesn't have a chain on his hands", and Haldor smashes the chains later): heavy iron
// cuffs on both wrists and a sagging chain of links between them, rebuilt every frame from the two hands
const IRON = '#3c3f46', IRON_HI = '#6a6e78';
GA.props.cuffs = [GA.handL, GA.handR].map(hand => { const g = new T.Group(); hand.add(g); part(g, [.3, .16, .3], [0, .1, 0], IRON, { metalness: .8, roughness: .35 }); part(g, [.08, .06, .32], [.12, .1, 0], IRON_HI, { metalness: .85 }); g.visible = false; return g; });
GA.props.chains.children.forEach(c => { c.visible = false; }); // the old floating bar, replaced by the chain below
const CHAIN = Array.from({ length: 9 }, (_, i) => { const l = part(scene, [.1, .05, .16], [0, 0, 0], i % 2 ? IRON_HI : IRON, { metalness: .85, roughness: .3 }); l.visible = false; return l; });
function drawShackles(t) {
  const on = GA.visible && GA.props.chains.visible;
  for (const c of GA.props.cuffs) c.visible = on;
  for (const l of CHAIN) l.visible = on;
  if (!on) return;
  GA.updateMatrixWorld(true);
  const a = GA.handL.getWorldPosition(new T.Vector3()), b = GA.handR.getWorldPosition(new T.Vector3()), n = CHAIN.length;
  const sag = .22 + .05 * Math.sin(t * 3.1);
  CHAIN.forEach((l, i) => { const u = (i + .5) / n; l.position.copy(a).lerp(b, u); l.position.y -= sag * 4 * u * (1 - u) - .04; l.lookAt(a.x + (b.x - a.x) * (u + .05), l.position.y, a.z + (b.z - a.z) * (u + .05)); l.rotation.z = i % 2 ? Math.PI / 2 : 0; });
}
const BURLAP = '#9a8458', BURLAP_DK = '#7a6640';
HA.props.tarp = new T.Group(); (HA.chest ?? HA).add(HA.props.tarp);
part(HA.props.tarp, [.7, .86, .46], [0, .3, 0], BURLAP, { roughness: 1 });
part(HA.props.tarp, [.74, .5, .07], [0, .02, .25], BURLAP_DK, { roughness: 1 });
part(HA.props.tarp, [.18, .5, .5], [.4, .38, 0], BURLAP_DK, { roughness: 1 });
part(HA.props.tarp, [.18, .5, .5], [-.4, .38, 0], BURLAP_DK, { roughness: 1 });
HA.props.hood = part(HA.head, [.6, .4, .62], [0, .44, .03], BURLAP, { roughness: 1 });
HA.props.tarp.visible = HA.props.hood.visible = false;
// Jasper's brass kettle for the victory tea at the pavilion (story.md 3C)
JA.props.kettle = new T.Group(); JA.handL.add(JA.props.kettle);
part(JA.props.kettle, [.2, .18, .2], [0, -.12, 0], '#c89a3a', { metalness: .8, roughness: .3 });
part(JA.props.kettle, [.05, .05, .16], [0, -.08, -.15], '#c89a3a', { metalness: .8, roughness: .3 });
JA.props.kettle.visible = false;
const STUCK = makeFletchedArrow(.96, '#8a929e'); HA.props.dentedBuckle.add(STUCK);
STUCK.rotation.set(.5, Math.PI, 0); STUCK.position.set(.02, .25, -.47); // nose in the gold, tail up and out the way it came
STUCK.visible = false;

// RIG_ANIMATION.md: BVH retargeted hero sword cleave + animated glTF 2.0 Siege Ballista on Yan's icy battlements
const CLEAVE_BVH = bvhToTracks(sampleSwordCleaveBvh());
// A bolt-thrower that reads as one (the user could not tell what a swinging T-shaped glTF was doing): a trestle, a
// stock aimed at the raiders, two bow arms bent back by a string, a slider with its claw, a winch the crewman cranks,
// and a bolt that lies loaded on the stock and is gone the moment the arms snap forward (BALLISTA_SHOTS fly it).
const BALLISTA_PERIOD = 2 / 1.45, BALLISTA_AIM = [100.5, -47.5];
const BALLISTA_AT = [YAN.x + 2.4, YAN.y + .02, YAN.z + .15];
const YAN_BALLISTA = (() => {
  const OAK = '#7a5a34', DARK = '#4e3a22', IRON = '#5c5f66', ROPE = '#d8cfb4';
  const root = new T.Group(); root.position.set(...BALLISTA_AT);
  root.rotation.y = Math.atan2(BALLISTA_AIM[0] - BALLISTA_AT[0], BALLISTA_AIM[1] - BALLISTA_AT[2]);
  scene.add(root);
  // trestle: two A-legs and a cross-beam
  for (const z of [-.55, .45]) for (const x of [-.32, .32]) part(root, [.12, 1.1, .12], [x, .55, z], DARK, null, [0, 0, x > 0 ? -.18 : .18]);
  part(root, [.9, .12, .14], [0, .96, -.55], DARK); part(root, [.9, .12, .14], [0, .96, .45], DARK);
  const tilt = new T.Group(); tilt.position.set(0, 1.08, 0); tilt.rotation.x = -.08; root.add(tilt); // the stock, nosed up a little
  part(tilt, [.26, .14, 2.3], [0, 0, .1], OAK);              // the stock
  part(tilt, [.06, .05, 2.2], [0, .09, .1], IRON);           // the bolt groove
  // torsion frame at the front: two coiled skeins in an iron-bound box
  part(tilt, [1.0, .16, .22], [0, .26, 1.0], OAK); part(tilt, [1.0, .16, .22], [0, -.12, 1.0], OAK);
  for (const x of [-.36, .36]) part(tilt, [.2, .4, .2], [x, .07, 1.0], ROPE);
  for (const x of [-.5, .5]) part(tilt, [.06, .44, .24], [x, .07, 1.0], IRON);
  // the bow arms pivot in the skeins
  const arms = [-1, 1].map(sd => { const p = new T.Group(); p.position.set(sd * .36, .07, 1.0); tilt.add(p); part(p, [.9, .09, .09], [sd * .45, 0, 0], OAK); return { p, sd }; });
  // the slider with its claw, and the bolt on it
  const slider = new T.Group(); tilt.add(slider); part(slider, [.22, .08, .5], [0, .11, 0], DARK); part(slider, [.1, .12, .08], [0, .2, -.22], IRON);
  const bolt = new T.Group(); slider.add(bolt);
  part(bolt, [.05, .05, 1.3], [0, .17, .45], OAK); part(bolt, [.09, .09, .18], [0, .17, 1.15], IRON);
  for (const r of [0, Math.PI / 2]) part(bolt, [.2, .015, .2], [0, .17, -.1], '#e8e1d0', null, [0, 0, r]);
  // string: claw to each arm tip
  const strGeo = new T.BufferGeometry(); strGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3));
  const string = new T.Line(strGeo, new T.LineBasicMaterial({ color: ROPE })); tilt.add(string);
  // winch at the back, with a crank on the right
  const winch = new T.Group(); winch.position.set(0, 0, -.95); tilt.add(winch);
  part(winch, [.6, .12, .12], [0, 0, 0], DARK);
  const crank = new T.Group(); crank.position.set(.33, 0, 0); winch.add(crank);
  part(crank, [.05, .36, .05], [0, -.15, 0], IRON); part(crank, [.16, .05, .05], [.06, -.32, 0], IRON);
  const grip = new T.Object3D(); grip.position.set(.14, -.32, 0); crank.add(grip);
  const tip = new T.Vector3(), claw = new T.Vector3();
  // the user: "the bow is not aiming at enemy and I don't see arrow shooting out". It turns onto the man it shoots at
  // (yaw) and noses down at him (pitch) while it is wound back, holds still for the release, and a full-size bolt flies
  // with a white streak behind it and strikes him
  const BASE_YAW = root.rotation.y;
  const aimOf = b => b ? [Math.atan2(b.to[0] - BALLISTA_AT[0], b.to[2] - BALLISTA_AT[2]), Math.atan2(BALLISTA_AT[1] + 1.1 - b.to[1], Math.hypot(b.to[0] - BALLISTA_AT[0], b.to[2] - BALLISTA_AT[2]))] : [BASE_YAW, -.08];
  const fly = new T.Group(); scene.add(fly); fly.visible = false;
  part(fly, [.07, .07, 1.4], [0, 0, 0], OAK); part(fly, [.11, .11, .22], [0, 0, .78], IRON);
  for (const r of [0, Math.PI / 2]) part(fly, [.22, .015, .22], [0, 0, -.6], '#e8e1d0', null, [0, 0, r]);
  const streak = part(fly, [.025, .025, 3.2], [0, 0, -2.3], '#f4f0e6');
  const _fp = new T.Vector3();
  function update(t) {
    // s: fraction of the cycle since the last release (releases at (2k+1)/1.45, as BALLISTA_SHOTS)
    const s = (((t - BALLISTA_PERIOD / 2) / BALLISTA_PERIOD) % 1 + 1) % 1, rest = t > YI + 9.7;
    const snap = Math.min(1, s / .05), draw = rest ? 0 : s < .05 ? 1 - snap : s < .3 ? 0 : (s - .3) / .7;
    const Bs = BALLISTA_BOLTS; let ni = Bs.findIndex(b => b.t0 > t - .03); if (ni < 0) ni = Bs.length;
    const nx = aimOf(!rest ? Bs[ni] : null), pv = aimOf(Bs[ni - 1] ?? null), ak = rest ? 1 : ease(clamp((s - .08) / .37));
    root.rotation.y = pv[0] + (nx[0] - pv[0]) * ak; tilt.rotation.x = pv[1] + (nx[1] - pv[1]) * ak;
    fly.visible = false;
    for (const b of Bs) {
      if (t < b.t0 || t > b.t0 + b.T + .8) continue;
      const u = Math.min(1, (t - b.t0) / b.T);
      _fp.set(b.from[0] + (b.to[0] - b.from[0]) * u, b.from[1] + (b.to[1] - b.from[1]) * u + .6 * 4 * u * (1 - u), b.from[2] + (b.to[2] - b.from[2]) * u);
      fly.visible = true; fly.position.copy(_fp); fly.lookAt(b.to[0], b.to[1] + (u < 1 ? .6 * 4 * (1 - 2 * u) * .25 : 0), b.to[2]);
      if (u >= 1) fly.position.set(b.to[0] - (b.to[0] - b.from[0]) * .02, b.to[1], b.to[2] - (b.to[2] - b.from[2]) * .02); // stuck where it struck
      streak.visible = u < 1; break;
    }
    for (const { p, sd } of arms) p.rotation.y = sd * (.25 + .75 * draw); // tips swept back as the string is wound in
    slider.position.z = .55 - 1.1 * draw;
    bolt.visible = !rest && (s > .3 || s < .001);
    crank.rotation.x = rest ? 0 : (s > .3 ? -(s - .3) * 26 : 0);
    const pos = strGeo.attributes.position.array;
    arms[0].p.updateMatrix(); arms[1].p.updateMatrix();
    tip.set(-.9, 0, 0).applyMatrix4(arms[0].p.matrix); pos.set([tip.x, tip.y, tip.z], 0);
    claw.set(0, .2, slider.position.z - .22); pos.set([claw.x, claw.y, claw.z], 3);
    tip.set(.9, 0, 0).applyMatrix4(arms[1].p.matrix); pos.set([tip.x, tip.y, tip.z], 6);
    strGeo.attributes.position.needsUpdate = true;
  }
  return { root, update, grip };
})();
YAN_BALLISTA.root.visible = false;
const BALLISTA_GRIP = YAN_BALLISTA.grip;
const _ballistaGripW = new T.Vector3();

// Ch. VII · LotR-scale Eight-Realm Coalition Phalanx arrayed along the eastern riverbank behind the vanguard
const REEDFORD_ARMY = new T.Group();
REEDFORD_ARMY.visible = false;
scene.add(REEDFORD_ARMY);
{
  const REALM_COLS = [0x1b47a4, 0x5a2a7a, 0x4a5a6a, 0x8a1a1a, 0x8c502c, 0x2a6a4a];
  const spearGeo = new T.BoxGeometry(.06, 2.6, .06);
  const spearMat = new T.MeshStandardMaterial({ color: 0x8a7456, roughness: .75 });
  const tipGeo = new T.BoxGeometry(.1, .35, .04);
  const tipMat = new T.MeshStandardMaterial({ color: 0xd6dce4, metalness: .7, roughness: .3 });
  const shieldGeo = new T.BoxGeometry(.08, .92, .58);
  const bodyGeo = new T.BoxGeometry(.48, 1.38, .32);
  const helmGeo = new T.BoxGeometry(.44, .44, .44);
  const slots = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 10; col++) {
      const rx = -38.5 + row * 2.1, rz = 29.5 + col * 2.3 + (row % 2) * .7;
      slots.push({ x: rx, z: rz, y: G(rx, rz), c: REALM_COLS[(row * 3 + col) % REALM_COLS.length] });
    }
  }
  const mkInst = (geo, mat) => { const im = new T.InstancedMesh(geo, mat, slots.length); im.castShadow = false; im.receiveShadow = true; REEDFORD_ARMY.add(im); return im; };
  const imBody = mkInst(bodyGeo, new T.MeshStandardMaterial({ color: 0xffffff, roughness: .7 }));
  const imHelm = mkInst(helmGeo, new T.MeshStandardMaterial({ color: 0x7a828c, metalness: .45, roughness: .45 }));
  const imShield = mkInst(shieldGeo, new T.MeshStandardMaterial({ color: 0xffffff, roughness: .55 }));
  const imSpear = mkInst(spearGeo, spearMat);
  const imTip = mkInst(tipGeo, tipMat);
  const dm = new T.Matrix4(), dc = new T.Color();
  slots.forEach((s, i) => {
    dc.setHex(s.c);
    dm.makeTranslation(s.x, s.y + .72, s.z); imBody.setMatrixAt(i, dm); imBody.setColorAt(i, dc);
    dm.makeTranslation(s.x, s.y + 1.62, s.z); imHelm.setMatrixAt(i, dm);
    dm.makeTranslation(s.x - .34, s.y + .92, s.z + .14); imShield.setMatrixAt(i, dm); imShield.setColorAt(i, dc);
    dm.makeTranslation(s.x - .22, s.y + 1.48, s.z - .28); imSpear.setMatrixAt(i, dm);
    dm.makeTranslation(s.x - .22, s.y + 2.86, s.z - .28); imTip.setMatrixAt(i, dm);
  });
  REEDFORD_ARMY.userData.baseX = 0;
}

// Ch. VIII · Cracked Golden Goblet on the midnight banquet table ("until the wrong hands polish it")
const FEAST_GOBLET = new T.Group();
part(FEAST_GOBLET, [.20, .05, .20], [0, .025, 0], '#e8bd38', { metalness: .92, roughness: .18 });
part(FEAST_GOBLET, [.08, .20, .08], [0, .14, 0], '#d4a628', { metalness: .9, roughness: .22 });
part(FEAST_GOBLET, [.24, .24, .24], [0, .34, 0], '#f0c844', { metalness: .94, roughness: .16 });
part(FEAST_GOBLET, [.025, .18, .025], [.03, .36, .125], '#1e1612', null, [0, 0, .28]); // dark hairline crack
part(FEAST_GOBLET, [.02, .11, .025], [-.02, .29, .125], '#1e1612', null, [0, 0, -.36]);
// on the near edge of the table, where a hand can reach it, the crack toward the east (the insert's side)
FEAST_GOBLET.position.set(90.35, G(89.8, 31.0) + 1.04, 31.6); FEAST_GOBLET.rotation.y = Math.PI / 2;
FEAST_GOBLET.visible = false;
scene.add(FEAST_GOBLET);
// gold that reads as gold at night: a fully metallic surface mirrors the black night sky (the goblet and the cups read
// as black blocks: critic R3-03); less metal, a little warm glow of its own
const warmGold = g => g.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m.metalness > .6) { m.metalness = .42; m.roughness = .3; m.emissive?.set(0x5a3a0a); m.emissiveIntensity = .5; } });
warmGold(FEAST_GOBLET); warmGold(FALLEN_CROWN); // the crown fought over reads as gold, not a dark shape (R3-28)
// Haldor's dented buckle: gold, its dent a shadowed hollow of gold, not a brown hole (it read as dirt: critic R3-08)
warmGold(HA.props.dentedBuckle.children[0]);
for (const m of [].concat(HA.props.dentedBuckle.children[1].material)) m.color.set('#8a6418');
// the colonnade's curtains are drawn for the midnight feast: the forges beyond the south side showed behind the table
// (critic R3-03); crimson with folds and a gold hem, between the pillars, only in the feast
const FEAST_CURTAINS = new T.Group();
for (const z of [24.5, 38.5]) for (const [x0, x1] of [[81.5, 86.5], [87.5, 92.5]]) {
  const w = x1 - x0, paint = g => { g.r(0, 0, 1, 1, '#701822'); for (let i = 0; i < 12; i++) g.r(i / 12 + .02, 0, .035, 1, '#52101a'); g.r(0, 0, 1, .04, '#c9a03a'); g.r(0, .96, 1, .04, '#c9a03a'); };
  part(FEAST_CURTAINS, [w, 7.0, .1], [(x0 + x1) / 2, G0 + 3.5, z], { all: '#5a1018', front: { paint }, back: { paint } });
}
FEAST_CURTAINS.visible = false;
scene.add(FEAST_CURTAINS);

// ------------------------------------------------------------------ flying arrows, air streaks & stuck arrows (ARCHERY.md)
function makeFletchedArrow(len = .92, headCol = '#8a929e') {
  const g = new T.Group();
  part(g, [.036, .036, len], [0, 0, 0], '#8b5a2b');
  part(g, [.095, .036, .14], [0, 0, -len * .52], headCol, { metalness: .72, roughness: .3 });
  part(g, [.055, .036, .08], [0, 0, -len * .60], '#c8d0dc', { metalness: .78, roughness: .25 });
  part(g, [.18, .016, .24], [0, 0, len * .42], '#f4f6fa');
  part(g, [.016, .18, .24], [0, 0, len * .42], '#e6eaf2');
  return g;
}
const STREAKS = createBoltStreaks(scene, { max: 32, color: 0xf4f8ff, opacity: .52 });
const ARROW_N = 96;
const arrows = new T.InstancedMesh(new T.BoxGeometry(.05, .05, .88), new T.MeshStandardMaterial({ color: 0xd8c89a, roughness: .5 }), ARROW_N);
arrows.frustumCulled = false; scene.add(arrows);
const arrowMat = new T.Matrix4(), arrowV = new T.Vector3(), arrowP = new T.Vector3(), arrowQ = new T.Quaternion(), arrowZ = new T.Vector3(0, 0, -1), arrowS = new T.Vector3(1, 1, 1);

const ARROWS_YAN = [];
for (let k = 0; k < 22; k++) {
  const from = [k % 2 ? 96 + (k % 5) * 1.4 : 86 + (k % 4) * 2.2, G0 + 1.2, -52 - (k % 3)];
  const to = [YAN.x - 4 + (k % 7) * 1.3, YAN.y + .6, YAN.z + .5];
  ARROWS_YAN.push({ t0: X('aa-help', -.5) + k * .26, from, to, arc: 3.4 });
}
const ARROWS_WM = [];
for (let k = 0; k < 18; k++) {
  const from = [-48 - (k % 3) * 1.4, G0 + 1.4, -2 + (k % 5) * 1.8];
  const to = [-37 + (k % 4) * 1.6, G0 + 1.0, 0 + (k % 4) * 1.2];
  ARROWS_WM.push({ t0: X('n-westmarch', -.3) + k * .32, from, to, arc: 2.8 });
}

function drawArrows(t, list) {
  let n = 0;
  for (const a of list) {
    const dt = t - a.t0, fl = flightTime(Math.hypot(a.to[0] - a.from[0], a.to[2] - a.from[2]), a.arc);
    if (dt < 0 || dt > fl + 2.2 || n >= ARROW_N) continue;
    const u = Math.min(1, dt / fl);
    const x = lerp(a.from[0], a.to[0], u), z = lerp(a.from[2], a.to[2], u);
    const y = lerp(a.from[1], a.to[1], u) + 4 * a.arc * u * (1 - u);
    if (u < 1) {
      const u2 = Math.min(1, u + .04);
      const vx = lerp(a.from[0], a.to[0], u2) - x, vy = lerp(a.from[1], a.to[1], u2) + 4 * a.arc * u2 * (1 - u2) - y, vz = lerp(a.from[2], a.to[2], u2) - z;
      arrowV.set(vx, vy, vz).normalize();
      arrowQ.setFromUnitVectors(arrowZ, arrowV);
      STREAKS.show([x, y, z], [vx, vy, vz], { length: 1.85, alpha: .62 });
    } else {
      arrowV.set(a.to[0] - a.from[0], -2.2, a.to[2] - a.from[2]).normalize();
      arrowQ.setFromUnitVectors(arrowZ, arrowV);
    }
    arrowP.set(x, y, z);
    arrowMat.compose(arrowP, arrowQ, arrowS);
    arrows.setMatrixAt(n++, arrowMat);
  }
  arrows.count = n;
  arrows.instanceMatrix.needsUpdate = true;
}

// ------------------------------------------------------------------ director & helpers
const D = await createDirector({ story, stage, cast, audioDir: 'cinema-broken-ep2', voiceScript: 'node scripts/narrate-claude.mjs broken-blocks-2 --tts=gemini' });
const { act: act0, still: still0, headPos } = D;
// Hold things the right way round (RIG_ANIMATION.md gotcha 2, SWORD_FIGHT.md): the Minecraft-style blades point along
// the hand's +Y, so on any pose that does not set the wrist itself, a visible sword, spear or axe gets a wrist turn that
// follows the arm (lowered: the blade points down and a little forward; raised: forward), and a shield stands upright
// in front of the hand instead of lying flat into the body. The user saw Haldor's sword turned back into his own arm on
// the throne (3:10); film/scripts/check-film-grips.mjs finds any held object passing through its holder.
const heldOn = (a, k) => { const o = a.props?.[k]; if (!o || !o.visible) return null; for (let x = o.parent; x && x !== a; x = x.parent) if (x === a.handR || x === a.handL) return o; return null; };
function gripped(a, q = {}) {
  if (!a.props) return q;
  const blade = heldOn(a, 'sword') ?? heldOn(a, 'spear') ?? heldOn(a, 'axe');
  const shield = heldOn(a, 'shield');
  if (!blade && !shield) return q;
  const out = { ...q };
  if (blade && blade.userData?.mcSword && q.wristR === undefined) {
    const k = clamp((q.armR?.[0] ?? 0) / 1.6);
    out.wristR = [lerp(-2.9, -1.42, k), .08, -.12];
  }
  if (shield && shield.userData?.mcShield && q.wristL === undefined) {
    const k = clamp((q.armL?.[0] ?? 0) / 1.2);
    out.wristL = [lerp(-1.57, -.72, k), .22 * k, -.18 * k];
  }
  return out;
}
const act = (a, w, t, q) => act0(a, w, t, gripped(a, q));
const still = (a, x, z, yaw, t, q) => still0(a, x, z, yaw, t, gripped(a, q));
const at = (a, x, z, tx, tz, t, q = {}) => still(a, x, z, yawTo(x, z, tx, tz), t, { y: q.y ?? G(x, z), ...q });
const routes = new Map();
const walk = (a, keys, o = {}) => {
  const k = a.name + JSON.stringify(keys) + JSON.stringify(o);
  let r = routes.get(k);
  if (!r) routes.set(k, r = route(keys, { leg: a, ...o }));
  return r;
};
const go = (a, keys, t, q = {}) => { const w = walk(a, keys)(t); act(a, w, t, { y: q.y ?? G(w.x, w.z), ...q }); return w; };
const hiGround = (x, z, r = .4) => Math.max(G(x, z), G(x - r, z - r), G(x + r, z - r), G(x - r, z + r), G(x + r, z + r));
function ride(h, rider, keys, t, q = {}, hq = {}) {
  const w = walk(h, keys)(t);
  const y = hq.y ?? hiGround(w.x, w.z, .5);
  act(h, w, t, { ...hq, y });
  // the rider sits dead-center on seatAnchor (seatX/Y/Z) and leans with the gait: upright at a walk, forward over the
  // neck at a gallop, bobbing half as much as the horse, head level (HORSE_RIDING.md §3)
  if (rider) {
    const g = horseGait(w.phase ?? 0, w.stride ?? 0, w.run ?? 0), lean = .08 + .12 * g.trot + .42 * g.gallop;
    const sx = h.userData.seatX ?? w.x, sz = h.userData.seatZ ?? w.z;
    const sy = (h.userData.seatY ?? (h.position.y + 1.55)) - g.lift * .5;
    act(rider, { x: sx, z: sz, yaw: w.yaw, phase: 0, stride: 0 }, t, { sit: true, seat: sy, y: h.position.y, legLz: -.4, legRz: .4, ride: true, lean, headPitch: -lean * .7, armL: [.9 + .5 * g.gallop, -.15], armR: [.9 + .5 * g.gallop, .15], elbowL: .9 - .3 * g.gallop, elbowR: .9 - .3 * g.gallop, ...q });
  }
  return w;
}
/** A rider getting on (k 0 → 1) or off (1 → 0) a standing horse: from the ground at its side (side: -1 left, 1 right)
 *  up into the saddle, a foot in the stirrup and a swing over (HORSE_RIDING.md: mounting is an action on screen). */
function mount(h, rider, k, t, side = -1, q = {}) {
  // A mount in beats (the user found the old one, a slide up into the saddle, unnatural; HORSE_RIDING.md §3):
  //  grip (0-.22): close in at the horse's side, a hand on the pommel and one on the cantle, the near foot up into the
  //    stirrup, knees bent for the spring;
  //  spring (.22-.55): straighten the stirrup leg and rise beside the saddle, chest leaning over the horse's back;
  //  swing (.55-.85): the far leg sweeps back and over the rump in an arc while the body slides across the saddle;
  //  settle (.85-1): down into the seat, legs down both sides, hands to the reins, a little nod as the weight lands.
  // Played backwards (k 1 -> 0) it is a dismount. k comes from the caller (0.6 s is a quick, sure soldier's mount).
  h.updateMatrixWorld(true); rider.userData.mounting = h; // the motion check lets a rider touch their own horse while mounting
  const yaw = h.rotation.y, r = [Math.cos(yaw), -Math.sin(yaw)], c = clamp(k);
  const seat = h.userData.seatY ?? (h.position.y + 1.55), hipH = (rider.legLen ?? .75) * (rider.baseScale ?? rider.scale.x);
  const grip = ease(clamp(c / .22)), spring = ease(clamp((c - .22) / .33)), swing = ease(clamp((c - .55) / .3)), settle = ease(clamp((c - .85) / .15));
  const off = side * (1.0 - .32 * grip - .26 * spring - .42 * swing); // from a stride off the flank to the saddle's middle
  const x = h.position.x + r[0] * off, z = h.position.z + r[1] * off, g = G(x, z);
  const hands = { armL: [lerp(.4, 1.55, grip), -.05], elbowL: lerp(.3, .9, grip), armR: [lerp(.4, 1.45, grip), .1], elbowR: lerp(.3, 1.0, grip) };
  if (c < .85) {
    // standing in the air beside / over the saddle: the root's height carries the hips from the ground to above the seat
    const hip = lerp(g + hipH * (1 - .12 * grip), seat + .28, spring);
    still(rider, x, z, yaw, t, { y: hip - hipH, ...hands, turn: -side * .55 * (1 - swing), lean: .15 * grip + .35 * spring - .2 * swing,
      legL: lerp(.95 * grip, .1, spring), kneeL: lerp(1.5 * grip, .25, spring),                  // the stirrup leg: lifted, then straightened
      legR: -1.1 * Math.sin(Math.PI * swing) - .1 * spring, legRz: 1.1 * Math.sin(Math.PI * swing), kneeR: .3 * swing, // the far leg's arc over the rump
      crouch: .18 * grip * (1 - spring), ...q });
  } else still(rider, x, z, yaw, t, { sit: true, ride: true, seat: seat + .22 * (1 - settle), y: h.position.y, legLz: -.4, legRz: .4, lean: .25 - .1 * settle, headPitch: .12 * Math.sin(Math.PI * settle), armL: [.95, -.15], armR: [.95, .15], elbowL: .8, elbowR: .8, ...q });
}

// ------------------------------------------------------------------ key beat timestamps & battles
// Ch. III · the shot, worked backwards from its cue (film/guides/ARCHERY.md §3): the arrow meets Haldor's buckle on the
// "URK!" (5.62 s into ha-hit, from the clip's loudness); it flew from Galen's string at a bow's 55 m/s; before that he
// held at anchor, and before that drew. The bow is borrowed from Jasper on "let me borrow a bow", after Galen has seen
// the riders coming; Haldor is on screen, galloping, before the release.
// The rewritten Ch. III (outputs/broken-blocks/episode 2 - The First Hegemon/story.md, Scenes 3A-3C): Jasper's slow
// caravan halts on the wide south highway (z -28); Galen borrows the bow, rides cross-country to the red cliff and
// shoots from the Sniper Ledge (x -4, z -39, top G0 + 3) behind stacked slabs, down onto the narrow north spur (z -36)
// where Haldor gallops west to east. ha-hit is paused 2.5 s in the story file for Galen's ride and his wait in cover.
const SHOT_HIT = X('ha-hit', 5.62);
const ARCHER = [-5.6, -39.0], AIM = [-12, -36];             // Galen on the ledge, behind the slabs; Haldor at the hit
const ARROW_V = 55;
const ARROW_FROM = () => v(ARCHER[0] - .35, G(...ARCHER) + 1.52, ARCHER[1] + .2); // the string hand at the chin (refined per frame)
const FLIGHT = Math.hypot(AIM[0] - ARCHER[0], AIM[1] - ARCHER[1], 2.8) / ARROW_V;
const RELEASE = SHOT_HIT - FLIGHT, ANCHOR = RELEASE - .9, DRAW = ANCHOR - .55, RAISE = DRAW - .5;
const BORROW = X('ga-bow', 7.3);                           // the bow handed down from Jasper's saddle
const GA_MOUNT = BORROW + 1.3, GA_RIDE = GA_MOUNT + .6;     // Galen up on his scout horse and away across the hills
const GA_FOOT = X('ha-hit', .05), LEDGE_AT = X('ha-hit', .1); // off the horse at the cliff foot; crouched in cover (cut)
const NOCK = LEDGE_AT + 1.4;                                // an arrow on the string, still crouched
const LEDGE_LEAVE = X('ha-dying', 4.6);                     // he lowers the bow and walks back off the ledge, unchecked
const RACE_P1 = X('n-race', 4.0);                           // "...while Haldor and Sir Balin spurred hard"
const BREAK_CHAINS = X('ha-father', 1.2);
const C0 = X('n-coup');
const COUP_T1 = X('n-coup', 4.6);   // "...to strike Xander down": Wylan's thrust
const COUP_T2 = X('n-coup', 9.8);   // "...furious nobles cut Wylan down": the noble's blow
const COUP_EMPTY = X('n-coup', 12.6); // "...leaving Qi with no ruler at all": the crown on the floor, the nobles at each other
const THRONE_BORDER = X('n-throne'), THRONE_HALL = X('n-throne', 5.46); // "smashed Luvale's escort" | "dragged Master Galen"

// ================================================================== Ch. VI · the two battles, blow by blow
// The craft (film/guides/FIGHT_SCENES.md, WAR_ANIMATION.md and the two references in outputs/references/:
// fight-reference/NOTES.md and villager-pillager): cavalry that slams into a shield line and throws men several body
// lengths, heroes who vault from the saddle into a strike from above, bursts of blows cut every 0.4-1 s, a breather on
// the faces, a hero knocked flat (a Dutch angle on the ground) and the other taking over (the relay), then the great
// blow that ends it; impact flares, shockwave rings, a hit-stop on every heavy blow, debris that stays where it fell,
// and the battle going on behind the heroes. Every fighter's place and pose is a pure function of time (brokenBattle.js).
const ACT = Object.fromEntries(cast.map(a => [a.name, a]));
const nm = a => typeof a === 'string' ? a : a.name;
const angLerp = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
/** stand and fight at `at` ([x, z] or 'rest': where the last segment ended), facing `foe` (an actor or a point).
 *  press: step back in after a blow pushes either fighter apart (the one who presses follows the fight). */
const hold = (t0, at, foe, o = {}) => ({ t0, at, foe, ...o });
const move = (t0, keys, o = {}) => ({ t0, keys, ...o });
/** a leap (from the saddle, or a jump into a strike from above): ballistic in height, straight over the ground */
const leap = (t0, t1, to, foe, o = {}) => ({ t0, t1, leap: to, foe, ...o });
const mounted = (t0, horse, keys) => ({ t0, horse, keys });
const gone = t0 => ({ t0, gone: true });
/** up a ladder at x, from z0/y0 at the foot to z1/y1 at the top (hand over hand, facing the wall: yaw 0) */
const climb = (t0, t1, x, z0, z1, y0, y1) => ({ t0, t1, climb: [x, z0, z1, y0, y1] });
const CHEER = { armR: [2.7, .25], elbowR: .15, armL: [.6, -.3], headPitch: -.15 };
const ROAR = { armL: [2.5, -.45], armR: [2.6, .45], elbowL: .3, elbowR: .3, headPitch: -.3, lean: -.1 };

/** The ground under a fighter: the set's height, raised to the top of a solid block if one stands there (outside the
 *  palisade the height map reads a block low). */
const floorAt = (x, z) => {
  const g = G(x, z), id = stage.world.getVoxel(Math.floor(x), Math.floor(g), Math.floor(z));
  return id && !PASS_LIGHT.has(id) ? Math.floor(g) + 1 : g;
};
// a fighter who goes down lets the long weapon fall flat beside him (a spear held upright would stand in the ground);
// it goes back to the hand when he rises. k: how far down he is (0-1)
const LONG_ARMS = ['spear', 'axe', 'sword', 'trident', 'staff'], DQ = new T.Quaternion(), DQP = new T.Quaternion(), DBX = new T.Box3(), DV = new T.Vector3();
function dropWeapon(a, k, yaw, floor) {
  for (const n of LONG_ARMS) {
    const w = a.props?.[n] ?? a.userData?.props?.[n]; if (!w) continue;
    const r = w.userData.rest ??= { p: w.position.clone(), q: w.quaternion.clone() };
    w.position.copy(r.p); w.quaternion.copy(r.q);
    if (!(k > 0) || !w.visible) continue;
    a.updateMatrixWorld(true);
    // flat, pointing to his feet: world y axis of the weapon turned to the body's forward
    DQ.setFromAxisAngle(DV.set(0, 1, 0), yaw).multiply(new T.Quaternion().setFromAxisAngle(DV.set(1, 0, 0), -Math.PI / 2));
    w.parent.getWorldQuaternion(DQP);
    w.quaternion.slerp(DQP.invert().multiply(DQ), k);
    w.updateMatrixWorld(true);
    DBX.setFromObject(w);
    const lift = clamp(floor + .02 - DBX.min.y, -.03, .03);
    w.getWorldPosition(DV); DV.y += lift * k; w.position.copy(w.parent.worldToLocal(DV)); // down on the ground, without detaching from hand
  }
}
// a falling body's limbs come to rest as it goes flat, ending in the lying pose (no limb into the ground, no pop)
const LIE_LIMBS = { armL: [.3, -.9], armR: [.4, .8], legL: .2, legR: -.15, kneeL: .2, kneeR: 0, elbowL: 0, elbowR: 0, crouch: 0, kneel: 0, lean: 0, twist: 0, tilt: 0, spine: 0, headPitch: -.2 };
function settle(q, k) {
  const u = ease(clamp((k - .35) / .65)), o = { ...q };
  for (const [n, to] of Object.entries(LIE_LIMBS)) {
    const from = q[n] ?? (Array.isArray(to) ? [0, 0] : 0);
    o[n] = Array.isArray(to) ? [lerp(from[0], to[0], u), lerp(from[1], to[1], u)] : lerp(from, to, u);
  }
  return o;
}
// a body lying on its back reaches 1.8 m behind its feet: it rests on the highest ground under all of it
const bodyFloor = (x, z, yaw) => {
  const b = [Math.sin(yaw), Math.cos(yaw)], r = [Math.cos(yaw), -Math.sin(yaw)];
  let y = floorAt(x, z);
  for (const d of [.45, .9, 1.35, 1.8]) for (const w of [-.3, .3]) y = Math.max(y, floorAt(x + b[0] * d + r[0] * w, z + b[1] * d + r[1] * w));
  return y;
};
function skirmish(blows, plan) {
  const BAT = createBattle(blows.map(b => ({ ...b, by: nm(b.by), to: nm(b.to) })));
  const P = {};
  for (const [a, segs] of plan) P[nm(a)] = segs;
  const restMemo = new Map(), keysMemo = new Map();
  const segAt = (name, t) => { const S = P[name]; if (!S) return -1; let k = -1; for (let i = 0; i < S.length; i++) if (t >= S[i].t0) k = i; return k; };
  function restOf(name, k) {
    const key = name + ':' + k;
    if (!restMemo.has(key)) {
      restMemo.set(key, [0, 0, G0]);
      const p = place(name, P[name][k].t0 - 1e-3, k - 1);
      restMemo.set(key, [p.x, p.z, p.y]);
    }
    return restMemo.get(key);
  }
  function keysOf(name, k) {
    const key = name + ':' + k;
    if (!keysMemo.has(key)) keysMemo.set(key, P[name][k].keys.map(([t, x, z, o]) => x === 'rest' ? [t, ...restOf(name, k).slice(0, 2)] : (o ? [t, x, z, o] : [t, x, z])));
    return keysMemo.get(key);
  }
  const pushOf = (name, t) => { const k = segAt(name, t); return k < 0 ? 0 : BAT.state(name, t, P[name][k].t0).push; };
  function basePos(name, t, k = segAt(name, t)) {
    if (k < 0) return null;
    const s = P[name][k];
    if (s.horse) { const w = walk(s.horse, s.keys)(t); return [w.x, w.z]; }
    if (s.climb) { const u = clamp((t - s.t0) / (s.t1 - s.t0)); return [s.climb[0], lerp(s.climb[1], s.climb[2], u)]; }
    if (s.keys) { const w = walk(ACT[name], keysOf(name, k))(t); return [w.x, w.z]; }
    if (s.gone) return k ? restOf(name, k).slice(0, 2) : [0, 0];
    if (s.leap) { const a = restOf(name, k), u = clamp((t - s.t0) / (s.t1 - s.t0)); return [lerp(a[0], s.leap[0], u), lerp(a[1], s.leap[1], u)]; }
    const at = s.at === 'rest' ? restOf(name, k).slice(0, 2) : s.at;
    if (s.press && !Array.isArray(s.foe)) {
      // follow the fight: step in by the distance the blows have pushed the two apart, a beat later
      const f = foePos(s.foe, s.t0), d = Math.hypot(f[0] - at[0], f[1] - at[1]) || 1, lag = t - .35;
      const gap = pushOf(s.foe.name, lag) + pushOf(name, lag);
      return [at[0] + (f[0] - at[0]) / d * gap, at[1] + (f[1] - at[1]) / d * gap];
    }
    return at;
  }
  function foePos(foe, t) {
    if (Array.isArray(foe)) return foe;
    const k = segAt(foe.name, t);
    if (k < 0) return [foe.position.x, foe.position.z];
    const s = P[foe.name][k];
    if (s.press) return s.at === 'rest' ? restOf(foe.name, k).slice(0, 2) : s.at; // no loop between two who press
    return basePos(foe.name, t, k);
  }
  function yawOf(name, t, k) {
    const s = P[name][k];
    if (s.yaw != null) return s.yaw;
    if (s.press && !Array.isArray(s.foe)) { // one who presses keeps the line to the foe he squared up to
      const at = s.at === 'rest' ? restOf(name, k) : s.at, f = foePos(s.foe, s.t0);
      return yawTo(at[0], at[1], f[0], f[1]);
    }
    const p = basePos(name, t, k), f = foePos(s.foe, t);
    return yawTo(p[0], p[1], f[0], f[1]);
  }
  function place(name, t, k = segAt(name, t)) {
    const s = P[name][k];
    if (s.climb) { const [cx, z0, z1, y0, y1] = s.climb, u = clamp((t - s.t0) / (s.t1 - s.t0)); return { x: cx, z: lerp(z0, z1, u), y: lerp(y0, y1, u), yaw: 0, s, k, climbing: true }; }
    if (s.horse) { const w = walk(s.horse, s.keys)(t); return { x: w.x, z: w.z, y: G(w.x, w.z) + .55, yaw: w.yaw, s, k, mounted: true }; }
    if (s.keys) { const w = walk(ACT[name], keysOf(name, k))(t); return { x: w.x, z: w.z, y: G(w.x, w.z), yaw: w.yaw, s, k }; }
    if (s.gone) { const [x, z] = basePos(name, t, k); return { x, z, y: G(x, z), s, k }; }
    if (s.leap) {
      const a = restOf(name, k), u = clamp((t - s.t0) / (s.t1 - s.t0));
      const x = lerp(a[0], s.leap[0], u), z = lerp(a[1], s.leap[1], u);
      const y = lerp(a[2] ?? G(a[0], a[1]), s.y ?? G(s.leap[0], s.leap[1]), u) + 4 * (s.apex ?? 1.1) * u * (1 - u);
      return { x, z, y, yaw: yawOf(name, t, k), s, k, air: u > 0 && u < 1 };
    }
    const st = BAT.state(name, t, s.t0);
    let yaw = st.fate?.kind === 'dead' ? yawOf(name, st.fate.t0, k) : yawOf(name, t, k);
    if (k > 0 && !st.fate && t - s.t0 < .3) {
      const y0 = place(name, s.t0 - 1e-3, k - 1).yaw;
      if (y0 != null) yaw = angLerp(y0, yaw, ease((t - s.t0) / .3));
    }
    const f = [-Math.sin(yaw), -Math.cos(yaw)];
    const [x0, z0] = basePos(name, t, k);
    let x = x0 + f[0] * (st.lunge - st.push), z = z0 + f[1] * (st.lunge - st.push), up = 0, L = null;
    if (st.launched && st.launched.t >= s.t0) {
      L = st.launched;
      const s0 = BAT.state(name, L.t - 1e-4, s.t0), y0 = yawOf(name, L.t, k), f0 = [-Math.sin(y0), -Math.cos(y0)], r0 = [Math.cos(y0), -Math.sin(y0)];
      const [bx0, bz0] = basePos(name, L.t, k);
      const bx = bx0 + f0[0] * (s0.lunge - s0.push), bz = bz0 + f0[1] * (s0.lunge - s0.push);
      if (L.wall) { // off a wall walk (s.y): over the parapet (wall: 1, to +z) or off its inner edge (-1), down to the ground
        const top = s.y ?? floorAt(bx, bz), T0 = (5 + Math.sqrt(25 + 19.6 * (top - G0))) / 9.8, uu = Math.min(t - L.t, T0);
        return { x: bx, z: bz + L.wall * 2.2 * uu, y: Math.max(G0, top + 5 * uu - 4.9 * uu * uu), up: 0, yaw: y0, st, s, k, L, wallFall: uu < T0 };
      }
      const [back, side, h] = BAT.launchOffset(L, t - L.t);
      x = bx - f0[0] * back + r0[0] * side; z = bz - f0[1] * back + r0[1] * side; up = h; yaw = y0;
    }
    const fl = s.y ?? floorAt(x, z), fk = st.fate?.kind === 'down' ? 1 : st.fate?.kind === 'dead' ? clamp((st.fate.u - .12) / .45) : 0; // grows as the body goes down
    return { x, z, y: (fk ? lerp(fl, s.y ?? bodyFloor(x, z, yaw), fk) : fl) + up, up, yaw, st, s, k, L };
  }
  // Per-fighter hit-stop from cineCamera.js (CAMERA_SHOTS.md): 3-4f heavy, 2-3f medium, 1f parry, with smooth catch-up
  const stopDur = i => {
    const heavy = (i.weight ?? 2) >= 3 || i.res === 'launch' || i.res === 'shatter';
    return i.stop ?? (heavy ? 4 / 24 : i.res === 'parry' ? 1 / 24 : ['block', 'dodge', 'miss'].includes(i.res) ? 0 : 2 / 24);
  };
  const hsMap = new Map();
  const bodyTime = (name, t) => {
    let fn = hsMap.get(name);
    if (!fn) {
      const mine = BAT.impacts.filter(i => i.by === name || i.to === name).map(i => ({ ...i, stop: stopDur(i) })).filter(i => i.stop > 0);
      fn = mine.length ? hitStop(mine) : (tt => tt);
      hsMap.set(name, fn);
    }
    return fn(t);
  };
  const hitstop = hitStop(BAT.impacts.filter(i => i.weight >= 3).map(i => ({ ...i, stop: stopDur(i) })));
  const _gazeP = new T.Vector3();
  /** SWORD_FIGHT.md + RIG_ANIMATION.md: authentic +Y Minecraft sword wristR, zero-clip handL shield wristL,
   *  clavicle shrug, live opponent eye-gaze, and BVH retargeting on Haldor & Balin's hero cleaves. */
  function rigBattlePose(a, q, st, tb, foe) {
    if (!st || st.fate?.kind === 'dead' || st.fate?.kind === 'flying' || st.fate?.kind === 'down') return q;
    const out = { ...q, autoShrug: true };
    const hasMcSword = Boolean(a.props?.sword?.userData?.mcSword && a.props.sword.visible !== false);
    const hasMcShield = Boolean(a.props?.shield?.userData?.mcShield && a.props.shield.visible !== false);
    const hasSpear = Boolean(a.props?.spear && a.props.spear.visible !== false);

    // 1. Right-hand weapon wrist articulation (+Y MC swords use negative wristR [-1.35..-2.15])
    if (hasMcSword) {
      out.wristR = [-1.42, .08, -.12];
      if (st.active) {
        const mv = st.active.move, u = tb - st.active.t;
        const windK = u < -.06 ? clamp(1 - Math.abs(u + .3) / .28) : 0;
        const hitK = u >= -.08 ? clamp(1 - Math.max(0, u - .2) / .28) : 0;
        if (mv === 'chop' || mv === 'overhead') {
          out.wristR = [lerp(lerp(-1.42, -.92, windK), -2.08, hitK), .20 * hitK, lerp(-.18 * windK, -.26, hitK)];
          out.shrugR = .07 * windK + .04 * hitK;
          if (mv === 'overhead') out.shrugL = .06 * windK + .03 * hitK;
        } else if (mv === 'slash' || mv === 'sweep') {
          out.wristR = [lerp(lerp(-1.42, -1.22, windK), -1.96, hitK), lerp(-.36 * windK, .38, hitK), lerp(-.40 * windK, .42, hitK)];
          out.shrugR = .06 * windK + .03 * hitK;
        } else if (mv === 'thrust') {
          out.wristR = [lerp(lerp(-1.42, -1.15, windK), -1.64, hitK), .06 * hitK, .04 * hitK];
          out.shrugR = .05 * hitK;
        }
      }
    } else if (hasSpear) {
      out.wristR = [-1.18, 0, -.08];
      if (st.active) {
        const u = tb - st.active.t;
        const hitK = clamp(1 - Math.abs(u) / .24);
        const windK = u < 0 ? clamp(1 - Math.abs(u + .28) / .24) : 0;
        out.wristR = [lerp(-1.18, windK > hitK ? -.72 : -1.56, Math.max(windK, hitK)), .14 * hitK, -.12 * windK + .08 * hitK];
        out.shrugR = .05 * windK + .03 * hitK;
      }
    }

    // 2. Left-hand Minecraft shield grip orientation (SWORD_FIGHT.md Case 2: rear U-handle on handL, zero fist clipping)
    if (hasMcShield) {
      const isBash = st.active?.move === 'bash';
      const r = st.reacting?.res;
      if (r === 'shatter') {
        out.wristL = [-.20, .30, -.45];
        out.shrugL = .07;
      } else if (isBash) {
        out.armL = [1.45, -.15]; out.elbowL = .42; out.wristL = [-.30, .12, -.08]; out.shrugL = .06;
      } else if (r === 'block') {
        out.armL = [1.30, -.30]; out.elbowL = 1.05; out.wristL = [-.78, .20, -.15]; out.shrugL = .06;
      } else if (!st.active || st.active.move !== 'overhead') {
        out.armL = [1.18, -.35]; out.elbowL = 1.12; out.wristL = [-.72, .22, -.18];
      }
    }

    if (st.reacting) {
      const r = st.reacting.res;
      if (r === 'parry') { out.wristR = hasMcSword ? [-1.68, -.35, .38] : [-.48, -.35, .36]; out.shrugR = .05; }
      else if (!hasMcShield && (r === 'block' || r === 'shatter')) { out.wristL = [.28, .18, -.22]; out.shrugL = .06; }
    }

    // 3. BVH motion-capture retargeting on Haldor's & Balin's centerpiece hero cleaves (peaking at exact contact u = 0)
    if (CLEAVE_BVH && st.active && (a === HA || a === BA) && (st.active.move === 'overhead' || st.active.res === 'launch')) {
      const u = tb - st.active.t;
      const dur = CLEAVE_BVH.duration || 1.6;
      const bvhT = clamp((.62 + u / (dur * .72)) * dur, 0, dur);
      const w = clamp(1 - Math.abs(u) / .52);
      const k = ease(w) * (st.active.move === 'overhead' ? .40 : .52);
      if (k > .02) {
        const bp = sampleBvhPose(CLEAVE_BVH, bvhT);
        if (bp.twist !== undefined) out.twist = lerp(out.twist ?? 0, bp.twist, k);
        if (bp.spine !== undefined) out.spine = lerp(out.spine ?? 0, bp.spine, k);
        if (bp.lean !== undefined) out.lean = lerp(out.lean ?? 0, bp.lean, k * .7);
        if (Array.isArray(bp.armR) && Array.isArray(out.armR)) {
          out.armR = [lerp(out.armR[0], bp.armR[0], k * .65), lerp(out.armR[1], bp.armR[1], k * .65)];
        }
        if (bp.elbowR !== undefined) out.elbowR = lerp(out.elbowR ?? .5, bp.elbowR, k * .6);
        if (bp.shrugR !== undefined) out.shrugR = Math.max(out.shrugR ?? 0, bp.shrugR * k);
        out.headYaw = clamp(-((out.turn ?? 0) + (out.twist ?? 0)), -1.15, 1.15);
      }
    }
    // 4. Live eye gaze locked onto opponent (RIG_ANIMATION.md)
    if (foe && !Array.isArray(foe) && foe.visible) {
      const [gx, gy] = gazeForTarget(a, headPos(foe, _gazeP));
      out.gazeX = gx; out.gazeY = gy;
    }
    return out;
  }
  const ridingArms = (a, st, tb, q = {}) => {
    const base = st.active
      ? { armR: st.pose.armR, elbowR: st.pose.elbowR, armL: st.pose.armL ?? [1.0, -.3], elbowL: st.pose.elbowL ?? .8, twist: (st.pose.twist ?? 0) * .6, ...q }
      : { armR: [1.95, .2], elbowR: .2, armL: [1.1, -.3], elbowL: .9, ...q };
    return rigBattlePose(a, base, st, tb, null);
  };
  /** Pose every fighter of this battle at time t (each fighter freezes cleanly on its own hit-stop; camera keeps moving). */
  function pose(t) {
    for (const name of Object.keys(P)) {
      const k = segAt(name, t); if (k < 0) continue;
      const a = ACT[name], s = P[name][k];
      if (s.gone) continue;
      if (s.horse && t < s.keys[0][0] - .3) continue; // not yet on the field
      const tb = bodyTime(name, t);
      if (s.horse) { const stH = BAT.state(name, tb); ride(s.horse, a, s.keys, tb, ridingArms(a, stH, tb)); if (stH.smear) SMEARS.show(a, stH.smear); if (stH.active || stH.reacting) a.userData.faceOverride = combatExpression(stH); continue; }
      if (s.keys) { go(a, keysOf(name, k), tb, { ...(s.q ?? {}), ...(a.props?.sword?.userData?.mcSword ? { wristR: [-1.42, .08, -.12] } : {}), ...(a.props?.shield?.userData?.mcShield && a.props.shield.visible ? { wristL: [-.72, .22, -.18] } : {}) }); continue; }
      const p = place(name, tb, k);
      if (s.climb) { // hand over hand up the rungs, feet stepping, head up to the top
        const c = (tb - s.t0) * 5.5;
        still(a, p.x, p.z, 0, tb, { y: p.y, armR: [2.75 + .3 * Math.sin(c), .18], armL: [2.75 - .3 * Math.sin(c), -.18], elbowR: .35, elbowL: .35, legL: .55 + .45 * Math.sin(c), legR: .55 - .45 * Math.sin(c), kneeL: .9, kneeR: .9, lean: .12, headPitch: -.35, skid: true });
        a.userData.faceOverride = 'fierce';
        continue;
      }
      if (s.leap) {
        const st = BAT.state(name, tb, s.t0);
        const lq = rigBattlePose(a, { ...st.pose, ...(p.air ? { legL: 1.05, kneeL: 1.3, legR: -.25, kneeR: 1.05, lean: .25 } : {}) }, st, tb, s.foe);
        still(a, p.x, p.z, p.yaw, tb, { ...lq, y: p.y, skid: true });
        if (p.air) a.userData.airborne = true;
        if (st.smear) SMEARS.show(a, st.smear);
        if (st.active || p.air) a.userData.faceOverride = p.air ? 'fierce' : combatExpression(st);
        continue;
      }
      let q = { ...p.st.pose, shuffle: true, ...(p.st.active || p.st.fate ? {} : (typeof s.q === 'function' ? s.q(tb) : s.q ?? {})) };
      const fate = BAT.fatePose(p.st.fate); if (fate) q = { ...q, ...fate };
      if (p.st.fate?.kind === 'dead' && !q.lie && q.fly) q = settle(q, -q.fly / (Math.PI / 2));
      q = rigBattlePose(a, q, p.st, tb, s.foe);
      // a body on its back lies on the ground, not in it (the rig's lie pivots at the hips)
      // the rig lifts a lying body by half its torso: a body falling flat (fly) is lifted the same, so the two meet with no pop
      const half = (a.spec?.torso?.size?.[2] ?? 0) / 2 * a.scale.y, flat = clamp(-(q.fly ?? 0) / (Math.PI / 2));
      const lift = q.lie ? .28 : p.st.fate?.kind === 'dead' || p.st.fate?.kind === 'flying' ? (.28 + half) * flat : 0;
      still(a, p.x, p.z, p.yaw, tb, { ...q, y: p.y + lift, skid: q.skid || !!p.L || BAT.blows.some(b => (b.by === name || b.to === name) && t > b.t - .25 && t < b.t + .6) });
      if (q.airborne || (p.L && p.up > .02)) a.userData.airborne = true;
      if (p.st.smear) SMEARS.show(a, p.st.smear);
      if (p.st.active || p.st.reacting || p.st.binding || p.st.fate) a.userData.faceOverride = combatExpression(p.st);
      const fa = p.st.fate, fk = !fa ? 0 : fa.kind === 'down' ? 1 : fa.kind === 'dead' ? clamp((fa.u - .12) / .45) : fa.kind === 'rising' ? 1 - clamp(fa.k / .45) : 0;
      dropWeapon(a, fk, p.yaw, p.y);
    }
  }
  // every contact once, where it happened, and where a thrown body comes down (for light, flares, rings, debris, sound)
  const fx = BAT.impacts.filter(b => P[b.by] && P[b.to]).map(b => {
    const pb = place(b.by, b.t), pt = place(b.to, b.t);
    const at = [(pb.x + pt.x) / 2, Math.max(pb.y, pt.y) + 1.25, (pb.z + pt.z) / 2];
    let land = null;
    if (b.res === 'launch') { const T = flightTime(b.kb ?? 3, b.h ?? 1.4); const pl = place(b.to, b.t + T + .01); land = { t: b.t + T, at: [pl.x, G(pl.x, pl.z), pl.z] }; }
    return { ...b, at, foot: [pt.x, G(pt.x, pt.z), pt.z], land, big: b.res === 'launch' || b.res === 'shatter' || b.weight >= 3 };
  });
  return { BAT, P, place, pose, segAt, fx, hitstop };
}

// ------------------------------------------------------------------ Battle 1 · Yan: the charge through the snow
const YN = X('n-yan'), YI = XE('ha-squads', 2.6), CHG = YI - 2.7; // YI: the Qi squads and the Rong lock (the duel's beats are keyed to it)
const YAN_CLASH = YI;
const [r0, r1, r2, r3, r4, r5, r6, r7, r8, r9, r10, r11] = raiders; // r5 is the raider chief
const RLINE = new Map([[r0, [89.0, -55.6]], [r1, [90.2, -53.6]], [r2, [89.0, -52.2]], [r3, [89.4, -51.0]], [r4, [89.0, -49.5]], [r5, [92.2, -52.6]],
  [r6, [94.6, -48.4]], [r7, [95.6, -53.6]], [r8, [93.0, -46.7]], [r9, [97.5, -53.2]], [r10, [98.6, -51.8]], [r11, [99.0, -49.0]]]);
const YAN_WALL = [YAN.x, -62];
const HA_Y_KEYS = [[X('n-march', -.4), 64, -54.2], [X('n-lure', 1), 73, -54.2], [CHG, 73, -54.2], [YI - .3, 86.6, -54.2], [YI + .35, 88.0, -54.2]];
// ---- the duel on the snow (DD0: under "horse met horse, and bow met bow"; Balin's order at the top of his horse's rear)
// The lane runs east along z -41, south of the Qi foot, from the host to the foot of the hills; the Rong come down to it
// from their camp. Beats (s after DD0): the Rong archer reins in (1.0) and shoots at Balin (release 3.4); the arrow
// sticks in Balin's shield; the Wuzhong archer beside him shoots back at the gallop and the Rong archer, drawing again,
// falls from the saddle (~6.2); a Rong rider charges head-on and Balin's sweep throws him from the saddle as they pass
// (~7.5), his horse running on riderless; the Rong captain rides in at Balin's side for three blows and veers off hurt
// (9.7-11.0); Balin brakes (11.6-13.0), his horse rears (14.2-16.0) and he gives the order at its top.
const DD0 = X('n-riders', -.3), BV = 5.5, bxAt = tau => 30 + BV * tau;
// the Rong archer: reins in side-on at RA_AT and looses at Balin (an 0.9 s flight: the arrow followed from its side, then
// from behind); spurs after him and draws again at the gallop; the Wuzhong arrow takes him first and he goes off the back
const RA_AT = [100.0, -44.0];
const RA_REL = DD0 + 3.6, RA_ANCHOR = RA_REL - .6, RA_DRAW = RA_ANCHOR - .55, RA_RAISE = RA_DRAW - .5;
const RA_SPUR = DD0 + 4.8, RAV = 5.5, raX = tau => RA_AT[0] - RAV * Math.max(0, tau - (RA_SPUR - DD0));
const RA2_RAISE = DD0 + 5.0, RA2_DRAW = DD0 + 5.45, RA2_ANCHOR = DD0 + 6.0;
const WU_REL = DD0 + 6.4, WU_ANCHOR = WU_REL - .5, WU_DRAW = WU_ANCHOR - .5, WU_RAISE = WU_DRAW - .45, WU_HIT_EST = DD0 + 6.9;
const RR_A = 142.8, RRV = 6.5, RR_HIT = DD0 + (RR_A - 30) / (BV + RRV) - .02, rrX = tau => RR_A - RRV * tau; // Balin's 30 + 5.5 tau meets the rider's 142.8 - 6.5 tau
const RC_BLOWS = [DD0 + 11.2, DD0 + 11.85, DD0 + 12.5];
const BRAKE0 = DD0 + 13.2, STOP_X = bxAt(13.2) + 3.85, REAR0 = DD0 + 15.4, REAR1 = DD0 + 17.2, DUEL_END = X('ba-vanguard', 1.6);
const EAST_YAW = yawTo(0, 0, 1, 0);
const BA_DUEL_KEYS = [[X('n-march', -.4), 8, -41.0], [DD0 - 2, 20, -41.0], [DD0, bxAt(0), -41.0], [DD0 + 4, bxAt(4), -41.0], [DD0 + 8, bxAt(8), -41.0], [DD0 + 12, bxAt(12), -41.0],
  [BRAKE0, bxAt(13.2), -41.0], [BRAKE0 + 1.4, STOP_X, -41.0, { yaw: EAST_YAW }], [REAR1, STOP_X, -41.0, { yaw: EAST_YAW }], [REAR1 + .45, STOP_X - .3, -41.5], [DUEL_END, STOP_X - 1.2, -42.4]];
const WU_KEYS = [[X('n-march', -.4), 5.5, -42.8], [DD0 - 2, 17.5, -42.8], [DD0, bxAt(0) - 2.5, -42.8], [DD0 + 4, bxAt(4) - 2.5, -42.8], [DD0 + 6.9, bxAt(6.9) - 2.5, -42.8],
  [DD0 + 8.6, 72.0, -43.4], [DD0 + 10.0, 74.5, -44.0], [X('n-foot'), 74.5, -44.0]];
const RA_YAW = Math.atan2(-41 - RA_AT[1], -(bxAt(3.6) - RA_AT[0])); // side-on: his left side to Balin
const RR_KEYS = [[DD0 + 4.3, 115, -36.6], [DD0 + 5.5, rrX(5.5), -38.4], [DD0 + 7.0, rrX(7.0), -38.8], [RR_HIT, rrX(RR_HIT - DD0), -38.8],
  // riderless, it runs on, wheels north and bolts away east off the field (it stood parked before the Qi line: critic R2-14)
  [RR_HIT + 1.5, rrX(RR_HIT - DD0) - 9.2, -38.6], [RR_HIT + 4.0, rrX(RR_HIT - DD0) - 12, -33.0], [DUEL_END, rrX(RR_HIT - DD0) - 2, -30.5], [DUEL_END + 4, 126, -29.0], [X('n-yan', -1), 126, -29.0]];
const RC_KEYS = [[DD0 + 8.0, 88.5, -31.5], [DD0 + 10.6, bxAt(10.6) + .4, -39.0], [DD0 + 13.0, bxAt(13) + .4, -39.0], [DD0 + 14.0, bxAt(13) + 6.0, -37.0], [DD0 + 15.8, 115, -32.5], [DUEL_END, 122, -29.5]];
const BA_Y_KEYS = [[DUEL_END, STOP_X - 1.2, -42.4], [X('ba-vanguard', 4.2), 100, -50], [X('ba-vanguard', 6.0), 92.0, -57.6], [X('ba-vanguard', 7.8), 91.6, -57.6], [X('ba-vanguard', 9.6), 84.0, -56.0], [X('ba-vanguard', 11.2), 77.0, -55.6], [X('ba-vanguard', 12.4), 77.2, -57.8], [X('ba-vanguard', 13.6), 80.4, -58.3], [XE('ha-loose', .1), 80.4, -58.3],
  [CHG, 82.6, -56.8], [YI - .3, 87.2, -51.0], [YI + .3, 88.0, -51.0]];
const yanPlan = [];
// an archer's cycle (ARCHERY.md 4b, the fight reference's firing line): draw to the chin, hold, loose, reach for the
// next arrow; each archer at its own moment of it (offset), never a row in one pose
const SHOOT = 1.45;
function archerCycle(t, offset) {
  const u = (((t + offset) % SHOOT) + SHOOT) % SHOOT / SHOOT;
  if (u < .35) { const k = ease(u / .35); return { armL: [1.6, -.1], elbowL: .1, armR: [1.6, .3], elbowR: lerp(.4, 2.3, k), twist: .25 * k }; }
  if (u < .6) return { armL: [1.6 + Math.sin(t * 9) * .01, -.1], elbowL: .1, armR: [1.6, .3], elbowR: 2.3, twist: .25 };
  if (u < .68) { const k = (u - .6) / .08; return { armL: [1.6, -.1], elbowL: .1, armR: [1.6 + .3 * k, .3 + .5 * k], elbowR: 2.3 - 1.5 * k, twist: .25 }; }
  const k = ease((u - .68) / .32); return { armL: [lerp(1.6, 1.2, Math.sin(k * Math.PI)), -.1], elbowL: .3, armR: [lerp(1.9, .5, Math.sin(k * Math.PI)), .4], elbowR: lerp(.8, .4, k), twist: 0 };
}
// the chief at the wall foot answers Aaron's cry for help (ch-taunt): head back, laughing, pointing up at him
const chiefTaunt = t => t > X('ch-taunt', -.3) && t < XE('ch-taunt', .4) ? { headPitch: -.45 + .1 * Math.sin(t * 15), lean: -.12, armL: [.35, -.55], elbowL: .4, armR: [2.45, .3], elbowR: .12, twist: .1 * Math.sin(t * 15) } : archerCycle(t, 5 * .37);
// the raiders: shooting at the wall, then they turn and step back into a shield line facing the charge
raiders.forEach((r, i) => {
  const [lx, lz] = RLINE.get(r), pre = [lx + 3, lz];
  const go0 = X('aa-arms', 1.6) + i * .15;
  yanPlan.push([r, [move(go0, [[go0, pre[0], pre[1] + 24], [go0 + 5, pre[0], pre[1]]], { run: true, q: { y: G0 } }), hold(go0 + 5, pre, YAN_WALL, { q: t => archerCycle(t, i * .37) }),
    ...(i < 5 ? [hold(X('ba-vanguard', 1.0), pre, [72, -56], { q: t => archerCycle(t, i * .37) })] : []), // the field bowmen turn on the horse archers
    // the chief strides out in front of his men toward the gate to laugh up at Aaron (ch-taunt), then back to his place
    ...(r === r5 ? [move(X('ch-taunt', -1.8), [[X('ch-taunt', -1.8), 'rest'], [X('ch-taunt', -.5), 91.0, -57.2]]), hold(X('ch-taunt', -.5), [91.0, -57.2], [YAN.x, YAN.z], { q: chiefTaunt }),
      move(XE('ch-taunt', .6), [[XE('ch-taunt', .6), 'rest'], [XE('ch-taunt', 2.0), pre[0], pre[1]]]), hold(XE('ch-taunt', 2.0), pre, YAN_WALL, { q: t => archerCycle(t, i * .37) })] : []),
    // they turn from the wall with the rest of the raiders, when Qi's host comes in sight (X('n-foot', 1.0): Y_TURN)
    move(X('n-foot', 1.0) + i * .12, [[X('n-foot', 1.0) + i * .12, 'rest'], [X('n-foot', 1.0) + 1.6 + i * .12, lx, lz, { yaw: yawTo(lx, lz, 70, lz) }]]),
    hold(X('n-foot', 1.0) + 1.6 + i * .12, [lx, lz], [70, lz])]]);
});
const seg = (a, ...more) => yanPlan.find(([x]) => x === a)[1].push(...more);
const FLEE_Y = YI + 9.9;
// the chief steps across to meet Haldor's leap; after downing him he takes Balin; the finale squares him up to Haldor
seg(r5, move(YI + .7, [[YI + .7, 'rest'], [YI + 1.3, 92.4, -54.5]]), hold(YI + 1.3, [92.4, -54.5], HA, { press: true }),
  move(YI + 6.45, [[YI + 6.45, 'rest'], [YI + 6.9, 92.7, -54.4]]), hold(YI + 6.9, [92.7, -54.4], BA),
  move(YI + 8.45, [[YI + 8.45, 'rest'], [YI + 8.95, 93.3, -55.1]]), hold(YI + 8.95, [93.3, -55.1], HA));
seg(r6, move(YI + 1.6, [[YI + 1.6, 'rest'], [YI + 2.7, 90.9, -49.7]], { q: { armR: [2.2, .3] } }), hold(YI + 2.7, [90.9, -49.7], BA));
seg(r8, move(YI + 2.0, [[YI + 2.0, 'rest'], [YI + 3.0, 90.3, -46.7]]), hold(YI + 3.0, [90.3, -46.7], mariners[3]));
// the reserves and the last of the line break and run for the mountains when the chief is thrown
for (const [r, z] of [[r7, -54.4], [r9, -52.4], [r10, -50.6], [r11, -48.4]]) {
  seg(r, move(FLEE_Y + rand(z, 1, 4) * .5, [[FLEE_Y + rand(z, 1, 4) * .5, 'rest'], [FLEE_Y + 1.2, r === r7 ? 99 : RLINE.get(r)[0] + 3, z], [FLEE_Y + 4.4, 110, -46.2 + (z + 50.6) * .65], [FLEE_Y + 12.5, 150, -43.2 + (z + 50.6) * .65]], { run: true }), gone(FLEE_Y + 12.6));
}
// the heroes
yanPlan.push([HA, [mounted(X('n-march', -.4), HORSE_HA, HA_Y_KEYS), leap(YI + 1.0, YI + 1.55, [91.0, -54.7], r5, { apex: 1.25 }),
  hold(YI + 1.55, [91.0, -54.7], r5, { press: true }),
  move(YI + 8.35, [[YI + 8.35, 'rest'], [YI + 9.0, 91.7, -55.5, { yaw: yawTo(91.7, -55.5, 93.3, -55.1) }]], { run: true }), hold(YI + 9.0, [91.7, -55.5], r5),
  hold(YI + 10.4, 'rest', [112, -53], { q: CHEER })]]);
yanPlan.push([BA, [gone(-1e9), mounted(DUEL_END, HORSE_BA, BA_Y_KEYS), leap(YI + 2.3, YI + 2.75, [89.4, -50.6], r6, { apex: .8 }),
  hold(YI + 2.75, [89.4, -50.6], r6, { press: true }),
  move(YI + 6.05, [[YI + 6.05, 'rest'], [YI + 6.45, 91.4, -51.5], [YI + 6.85, 91.5, -53.3, { yaw: yawTo(91.5, -53.3, 92.7, -54.4) }]], { run: true }), hold(YI + 6.85, [91.5, -53.3], r5, { press: true }),
  hold(YI + 10.4, 'rest', [112, -53], { q: CHEER })]]);
// riderless horses trot clear of the fight
yanPlan.push([HORSE_HA, [gone(-1e9), move(YI + 1.0, [[YI + 1.0, 88.0, -54.2], [YI + 1.8, 86.2, -54.3]])]]);
yanPlan.push([HORSE_BA, [gone(-1e9), move(YI + 2.3, [[YI + 2.3, 88.0, -51.0], [YI + 3.0, 87.6, -51.2]])]]);
// the Qi foot behind the horses, the crimson standard carried by mariner 2
const [m0, m1, m2, m3] = mariners;
yanPlan.push([m0, [move(X('n-foot', 1), [[X('n-foot', 1), 56, -55.6], [X('n-foot', 6), 70, -55.6]]), hold(X('n-foot', 6), [70, -55.6], [100, -55.6]), move(CHG + .5, [[CHG + .5, 70, -55.6], [YI + 1.45, 87.4, -55.6, { yaw: E }]], { run: true }), hold(YI + 1.45, [87.4, -55.6], r0, { press: true }), hold(YI + 10.4, 'rest', [112, -55], { q: CHEER })]]);
yanPlan.push([m2, [move(X('n-foot', 1), [[X('n-foot', 1), 59.5, -49.0], [X('n-foot', 6), 68.0, -49.0]]), hold(X('n-foot', 6), [68.0, -49.0], [100, -49.0]), move(CHG + .2, [[CHG + .2, 68.0, -49.0], [YI + 1.2, 83.2, -49.4, { yaw: E }]], { run: true }), hold(YI + 1.2, [83.2, -49.4], [100, -52], { q: { armR: [2.3, .15], elbowR: .2 } })]]);
yanPlan.push([m3, [move(X('n-foot', 1), [[X('n-foot', 1), 60, -46.7], [X('n-foot', 6), 68.5, -46.7]]), hold(X('n-foot', 6), [68.5, -46.7], [100, -46.7]), move(CHG + .7, [[CHG + .7, 68.5, -46.7], [YI + 1.9, 88.6, -46.7, { yaw: E }]], { run: true }), hold(YI + 1.9, [88.6, -46.7], r8, { press: true }), hold(YI + 10.4, 'rest', [112, -50], { q: CHEER })]]);
yanPlan.push([m1, [move(X('n-foot', 1), [[X('n-foot', 1), 57.4, -52.4], [X('n-foot', 6), 71.4, -52.4]]), hold(X('n-foot', 6), [71.4, -52.4], [100, -52.4]), move(YI + 3.0, [[YI + 3.0, 71.4, -52.4], [YI + 6.5, 84.8, -51.6, { yaw: E }]], { run: true }), hold(YI + 6.5, [84.8, -51.6], [100, -53]), hold(YI + 10.4, 'rest', [112, -53], { q: CHEER })]]);
const YAN_BLOWS = [
  // the charge: two men thrown out of the shield line
  { t: YI, by: HA, to: r1, move: 'sweep', res: 'launch', kb: 5.5, h: 2.2, side: .12, stop: .14 },
  { t: YI + .1, by: BA, to: r3, move: 'overhead', res: 'launch', kb: 5, h: 2, side: -.1 },
  { t: YI + .75, by: HA, to: r2, move: 'slash', res: 'kill' },
  // Haldor vaults from the saddle into a blow from above; the chief takes it on his shield
  { t: YI + 1.6, by: HA, to: r5, move: 'overhead', res: 'block', stop: .12 },
  { t: YI + 1.9, by: BA, to: r4, move: 'slash', res: 'kill' },
  { t: YI + 2.0, by: r0, to: m0, move: 'chop', res: 'block' },
  { t: YI + 2.45, by: r5, to: HA, move: 'chop', res: 'parry' },
  { t: YI + 2.8, by: m0, to: r0, move: 'thrust', res: 'kill' },
  { t: YI + 3.1, by: r6, to: BA, move: 'chop', res: 'block' },
  { t: YI + 3.3, by: HA, to: r5, move: 'slash', res: 'block' },
  { t: YI + 3.5, by: r8, to: m3, move: 'chop', res: 'block' },
  { t: YI + 3.95, by: BA, to: r6, move: 'bash', res: 'hit' },
  { t: YI + 4.4, by: m3, to: r8, move: 'slash', res: 'parry' },
  { t: YI + 4.75, by: BA, to: r6, move: 'thrust', res: 'kill' },
  // the chief turns it: Haldor blocks once, then is swept off his feet
  { t: YI + 5.2, by: r5, to: HA, move: 'overhead', res: 'block' },
  { t: YI + 5.3, by: m3, to: r8, move: 'thrust', res: 'kill' },
  { t: YI + 6.0, by: r5, to: HA, move: 'sweep', res: 'launch', kb: 3.5, h: 1.3, side: .15, rise: 1.2, stop: .12 },
  // the relay: Balin takes the chief while Haldor gets up
  { t: YI + 7.0, by: BA, to: r5, move: 'bash', res: 'shatter' },
  { t: YI + 7.75, by: r5, to: BA, move: 'chop', res: 'block' },
  { t: YI + 8.45, by: BA, to: r5, move: 'slash', res: 'hit' },
  // the finale: Haldor's great blow throws the chief across the snow
  { t: YI + 9.4, by: HA, to: r5, move: 'overhead', res: 'launch', kb: 6, h: 2.6, side: .05, stop: .18 },
];
const yanFight = skirmish(YAN_BLOWS, yanPlan);
// the duel's sword blows through the battle (swings, reactions, hit-stops, smears); the arrows are flown below
const duelFight = skirmish([
  { t: RA_REL + .5, by: RONG_ARCHER, to: BA, move: 'thrust', res: 'block' }, // the shield snapped up to the arrow (the archer is not in this plan: no blow of his)
  { t: RR_HIT, by: BA, to: RONG_RIDER, move: 'sweep', res: 'kill', stop: .12 },
  { t: RC_BLOWS[0], by: RONG_CAPTAIN, to: BA, move: 'chop', res: 'parry' },
  { t: RC_BLOWS[1], by: BA, to: RONG_CAPTAIN, move: 'slash', res: 'block' },
  { t: RC_BLOWS[2], by: BA, to: RONG_CAPTAIN, move: 'overhead', res: 'hit', stop: .14 },
], [
  [BA, [mounted(X('n-march', -.4), HORSE_BA, BA_DUEL_KEYS), gone(DUEL_END)]],
  [RONG_RIDER, [mounted(RR_KEYS[0][0], DUEL_HORSES.rr, RR_KEYS), gone(RR_HIT + .02)]],
  [RONG_CAPTAIN, [mounted(RC_KEYS[0][0], DUEL_HORSES.rc, RC_KEYS), gone(DUEL_END)]],
]);
GROUND_SCENE = 'yan'; // the solves below pose the duel on Yan's winter ground
const RA_KEYS = [[DD0 - 3.0, 114, -34.5], [DD0 + .6, 102.5, -42.8], [DD0 + 1.4, ...RA_AT, { yaw: RA_YAW }], [RA_SPUR, ...RA_AT, { yaw: RA_YAW }], [RA_SPUR + .9, raX(RA_SPUR + .9 - DD0), -43.8],
  [WU_HIT_EST, raX(WU_HIT_EST - DD0), -43.8], [WU_HIT_EST + 1.0, raX(WU_HIT_EST - DD0) - 3.8, -47.0], [WU_HIT_EST + 3.5, raX(WU_HIT_EST - DD0) - 4, -41.0], [WU_HIT_EST + 7.0, 124, -31.0], [X('n-foot'), 124, -31.0]]; // riderless, it bolts away east (R2-14)
const D_NEGZ = new T.Vector3(0, 0, -1), D_STUCK_AT = new T.Vector3(.06, -.19, .08), D_CHEST_AT = new T.Vector3(-.08, .3, -.16);
const ARROW_SPEED = 52;
const raPose = (t, q = {}) => ride(DUEL_HORSES.ra, RONG_ARCHER, RA_KEYS, t, { ...(t < RA_SPUR ? { twist: .3, headYaw: .9 } : { twist: -.26, headYaw: -.24 }), headPitch: .05, ...q }); // side-on standing; twisted forward at the gallop
const wuPose = (t, q = {}) => ride(DUEL_HORSES.wu, WU_ARCHER, WU_KEYS, t, { twist: -.26, headYaw: -.24, headPitch: -.1, ...q });
const baPose = (t, q = {}) => ride(HORSE_BA, BA, BA_DUEL_KEYS, t, { armL: [1.65, -.05], elbowL: 1.45, armR: [1.95, .2], elbowR: .2, ...q });
const shieldPoint = () => { BA.updateMatrixWorld(true); return BA.props.shield.localToWorld(D_STUCK_AT.clone()); };
// worked backwards from the hit (ARCHERY.md §3): where Balin's shield is when an arrow loosed at RA_REL reaches it
const RA_SOLVE = (() => {
  let hit = RA_REL + .45, sol = null;
  for (let i = 0; i < 3; i++) {
    baPose(hit); const target = shieldPoint();
    sol = solveBow(RONG_ARCHER, q => raPose(RA_REL, q), {}, target);
    const from = sol.anchor.clone().addScaledVector(sol.d, .37);
    hit = RA_REL + from.distanceTo(target) / ARROW_SPEED;
    sol.from = from; sol.to = target;
  }
  sol.hit = hit; return sol;
})();
const RA_HIT = RA_SOLVE.hit, RA_FLIGHT = RA_HIT - RA_REL;
// his second arrow, drawn on Balin as he comes on, never loosed: the Wuzhong arrow takes him at anchor
const RA_SOLVE2 = (() => { baPose(WU_HIT_EST); const target = BA.head.getWorldPosition(new T.Vector3()); return solveBow(RONG_ARCHER, q => raPose(RA2_ANCHOR, q), {}, target); })();
const raChestAt = t => { raPose(t, bowHandsPose(RA_SOLVE2, t, RA2_RAISE, RA2_DRAW, RA2_ANCHOR, 1e9, -.26, -.24)); RONG_ARCHER.updateMatrixWorld(true); return RONG_ARCHER.chest.localToWorld(D_CHEST_AT.clone()); };
const WU_SOLVE = (() => {
  let hit = WU_HIT_EST, sol = null;
  for (let i = 0; i < 3; i++) {
    const target = raChestAt(hit);
    sol = solveBow(WU_ARCHER, q => wuPose(WU_REL, q), {}, target);
    sol.from = sol.anchor.clone().addScaledVector(sol.d, .37); sol.to = target;
    hit = WU_REL + sol.from.distanceTo(target) / ARROW_SPEED;
  }
  sol.hit = hit; return sol;
})();
const WU_HIT = WU_SOLVE.hit;
// where the two thrown riders leave the saddle and land
const seatOf = (h, rider, pose, t) => { pose(t); rider.updateMatrixWorld(true); return { x: rider.position.x, z: rider.position.z, y: (h.userData.seatY ?? (h.position.y + 1.55)) - .85, yaw: rider.rotation.y }; };
const RA_FALL = (() => { const from = seatOf(DUEL_HORSES.ra, RONG_ARCHER, raPose, WU_HIT - .01); return { from, land: [from.x - 2.6, -45.4] }; })(); // off the back of a galloping horse: carried on, thrown aside
const RR_FALL = { from: seatOf(DUEL_HORSES.rr, RONG_RIDER, t => ride(DUEL_HORSES.rr, RONG_RIDER, RR_KEYS, t), RR_HIT), land: [144 - 7 * (RR_HIT - DD0) - 2.0, -36.4] };
const RA_ARROW = makeFletchedArrow(.92, '#8a929e'), WU_ARROW = makeFletchedArrow(.92, '#c8d0dc');
scene.add(RA_ARROW, WU_ARROW); RA_ARROW.visible = WU_ARROW.visible = false;
const DUEL_PROPS = [RA_ARROW, WU_ARROW];
const placeDuelArrow = (a, pos, dir) => { a.visible = true; a.position.copy(pos); a.quaternion.setFromUnitVectors(D_NEGZ, dir); };
const flightOf = (sol, rel, hit, to) => t => { const k = clamp((t - rel) / (hit - rel)); return sol.from.clone().lerp(to ?? sol.to, k); };
const raArrowPos = flightOf(RA_SOLVE, RA_REL, RA_HIT), raArrowVel = () => RA_SOLVE.to.clone().sub(RA_SOLVE.from).normalize().multiplyScalar(ARROW_SPEED);
/** A thrown rider: off the saddle in a short arc (0.85 s), then on his back in the snow. */
function thrown(a, F, t0, t, side = 1) {
  const k = clamp((t - t0) / .85), x = lerp(F.from.x, F.land[0], k), z = lerp(F.from.z, F.land[1], k);
  if (k < 1) still(a, x, z, F.from.yaw + side * .6 * k, t, { y: lerp(F.from.y, G0 + .3, k) + 4 * .7 * k * (1 - k), fly: -lerp(.25, 1.45, k), lean: -.5, armL: [2.2, -.8], armR: [2.2, .8], legL: .6, kneeL: .4 });
  else still(a, x, z, F.from.yaw + side * .6, t, { y: G0 + .24, lie: 'back', armL: [.3, -.8], armR: [.4, .8], legL: .25, kneeL: .2 });
  a.userData.faceOverride = 'dead';
}
function directDuel(t) {
  if (t < X('n-march', -.5) || t >= X('n-yan', -1)) return;
  duelFight.pose(t);
  // Balin's horse rears at the end and he gives the order at its top, sword raised
  if (t >= REAR0 - .2 && t < REAR1 + .2) {
    const rk = ease(clamp((t - REAR0) / .5)) * (1 - ease(clamp((t - (REAR1 - .5)) / .5)));
    ride(HORSE_BA, BA, BA_DUEL_KEYS, t, { armL: [1.1, -.3], elbowL: .9, armR: [lerp(1.95, 2.7, rk), .25], elbowR: .15, lean: -.1 + .24 * rk, headPitch: -.2 * rk }, { rear: rk, breathe: t });
    BA.userData.faceOverride = 'fierce';
  }
  // the Rong archer: rides down from the camp, reins in side-on, shoots, draws again, is shot from the saddle
  if (t >= RA_KEYS[0][0] - .3) {
    if (t < WU_HIT) {
      const q = t >= RA2_RAISE - .3 ? bowHandsPose(RA_SOLVE2, t, RA2_RAISE, RA2_DRAW, RA2_ANCHOR, 1e9, -.26, -.24) : bowHandsPose(RA_SOLVE, t, RA_RAISE, RA_DRAW, RA_ANCHOR, RA_REL, .3, .9);
      raPose(t, t >= RA_RAISE - .2 ? q : { twist: 0, headYaw: 0, armL: [.6, -.1], elbowL: .5 });
      RONG_ARCHER.updateMatrixWorld(true);
      const hand = RONG_ARCHER.handR.getWorldPosition(new T.Vector3()), bowHand = RONG_ARCHER.handL.getWorldPosition(new T.Vector3());
      const drawing = (t >= RA_DRAW && t < RA_REL) || t >= RA2_DRAW, aiming = (t >= RA_RAISE && t < RA_REL + .4) || t >= RA2_RAISE;
      aimBowRig(RA_BOW, aiming ? (t >= RA2_RAISE ? RA_SOLVE2.d : RA_SOLVE.d) : null, drawing ? hand : null);
      if ((t >= RA_RAISE && t < RA_REL) || t >= RA2_RAISE) { const d = bowHand.clone().sub(hand); placeDuelArrow(RA_ARROW, hand.clone().addScaledVector(d.normalize(), .42), d); }
      RONG_ARCHER.userData.faceOverride = t >= RA_DRAW ? 'fierce' : 'stern';
    } else { ride(DUEL_HORSES.ra, null, RA_KEYS, t); aimBowRig(RA_BOW, null, null); thrown(RONG_ARCHER, RA_FALL, WU_HIT, t, 1); }
    if (t >= RA_REL && t < RA_HIT) { const to = shieldPoint(), from = RA_SOLVE.from, k = clamp((t - RA_REL) / RA_FLIGHT), pos = from.clone().lerp(to, k), dir = to.clone().sub(from).normalize();
      placeDuelArrow(RA_ARROW, pos, dir); STREAKS.show([pos.x, pos.y, pos.z], [dir.x, dir.y, dir.z], { length: 2.6, alpha: .88 }); }
  }
  // the Wuzhong archer at Balin's side: draws at the gallop and looses into the Rong archer
  if (t < X('n-foot')) {
    const q = bowHandsPose(WU_SOLVE, t, WU_RAISE, WU_DRAW, WU_ANCHOR, WU_REL, -.26, -.24);
    wuPose(t, t >= WU_RAISE - .2 ? q : {});
    WU_ARCHER.updateMatrixWorld(true);
    const hand = WU_ARCHER.handR.getWorldPosition(new T.Vector3()), bowHand = WU_ARCHER.handL.getWorldPosition(new T.Vector3());
    aimBowRig(WU_BOW, t >= WU_RAISE && t < WU_REL + .4 ? WU_SOLVE.d : null, t >= WU_DRAW && t < WU_REL ? hand : null);
    if (t >= WU_RAISE && t < WU_REL) { const d = bowHand.clone().sub(hand); placeDuelArrow(WU_ARROW, hand.clone().addScaledVector(d.normalize(), .42), d); }
    else if (t >= WU_REL && t < WU_HIT) { RONG_ARCHER.updateMatrixWorld(true); const to = RONG_ARCHER.chest.localToWorld(D_CHEST_AT.clone()), k = clamp((t - WU_REL) / (WU_HIT - WU_REL)), pos = WU_SOLVE.from.clone().lerp(to, k), dir = to.clone().sub(WU_SOLVE.from).normalize();
      placeDuelArrow(WU_ARROW, pos, dir); STREAKS.show([pos.x, pos.y, pos.z], [dir.x, dir.y, dir.z], { length: 2.6, alpha: .88 }); }
    WU_ARCHER.userData.faceOverride = t >= WU_DRAW && t < WU_HIT + .5 ? 'fierce' : null;
  }
  // the rider Balin threw: out of the saddle and down, his horse running on riderless
  if (t >= RR_HIT + .02) { ride(DUEL_HORSES.rr, null, RR_KEYS, t); thrown(RONG_RIDER, RR_FALL, RR_HIT, t, 1); }
}
GROUND_SCENE = null;
const DUEL_IMPACTS = [
  { t: RA_HIT, weight: 2, res: 'block', by: 'rongArcher', to: 'balin', scene: 'yan', at: RA_SOLVE.to.toArray(), stop: 2 / 24, shake: .22, punch: .05, roll: .02, felt: true },
  { t: WU_HIT, weight: 2, res: 'kill', by: 'wuArcher', to: 'rongArcher', scene: 'yan', at: WU_SOLVE.to.toArray(), stop: 2 / 24, shake: .16, punch: .04, roll: .02 },
];
// on Yan's wall. The north walk is one block wide (z -62..-61) behind the battlements, an 8 m drop on both sides, so the
// fights run along it. A0: a raider over the west ladder (x 77.5) into a Yan spearman, bashed back over the parapet.
// B0 ("The east wall is breaking!"): two raiders come over at the east breach (ladders at x 111 and 117.5, between the
// towers at 108 and 120) and kill both ladder guards, one cut down on the walk and one thrown into the city; two Yan men
// come out of the towers, throw both raiders over the parapet and push the ladders away.
const WALK = G0 + 8, WZ = -61.5, WA0 = X('aa-help', 4.1), WB0 = X('aa-wall');
const OVER = { kb: 2, h: 12.7, wall: 1 }, INTO_CITY = { kb: 2, h: 12.7, wall: -1 }; // flightTime(2, 12.7) ≈ the 8 m fall
const PUSH_LADDER = { armR: [1.55, .2], armL: [1.55, -.2], elbowR: .2, elbowL: .2, lean: .35 };
const WALL_BLOWS = [
  { t: WA0 - .35, by: WY0, to: WR0, move: 'thrust', res: 'block' },   // down the ladder at the head coming up
  { t: WA0 + .95, by: WR0, to: WY0, move: 'chop', res: 'block' },
  { t: WA0 + 1.6, by: WY0, to: WR0, move: 'thrust', res: 'parry' },
  { t: WA0 + 2.25, by: WR0, to: WY0, move: 'slash', res: 'hit' },
  { t: WA0 + 2.8, by: WR0, to: WY0, move: 'chop', res: 'block' },
  { t: WA0 + 3.3, by: WY0, to: WR0, move: 'thrust', res: 'hit' },
  { t: WA0 + 3.85, by: WY0, to: WR0, move: 'bash', res: 'launch', ...OVER },
  { t: WB0 - 1.9, by: WY1, to: WR1, move: 'thrust', res: 'block' },
  { t: WB0 - 1.2, by: WR1, to: WY1, move: 'chop', res: 'block' },
  { t: WB0 - .5, by: WR1, to: WY1, move: 'slash', res: 'hit' },
  { t: WB0 + .3, by: WR1, to: WY1, move: 'chop', res: 'launch', ...INTO_CITY },
  { t: WB0 - 1.0, by: WR2, to: WY2, move: 'chop', res: 'block' },
  { t: WB0 - .3, by: WY2, to: WR2, move: 'thrust', res: 'parry' },
  { t: WB0 + .6, by: WR2, to: WY2, move: 'slash', res: 'hit' },
  { t: WB0 + 1.6, by: WR2, to: WY2, move: 'chop', res: 'kill' },
  { t: WB0 + 3.7, by: WY3, to: WR1, move: 'bash', res: 'hit' },
  { t: WB0 + 4.2, by: WR1, to: WY3, move: 'chop', res: 'block' },
  { t: WB0 + 4.7, by: WY3, to: WR1, move: 'slash', res: 'launch', ...OVER },
  { t: WB0 + 3.9, by: WY4, to: WR2, move: 'thrust', res: 'parry' },
  { t: WB0 + 4.45, by: WR2, to: WY4, move: 'chop', res: 'block' },
  { t: WB0 + 5.0, by: WY4, to: WR2, move: 'thrust', res: 'launch', ...OVER },
];
const onWalk = { y: WALK };
const wallPlan = [
  [WY0, [move(X('aa-arms', 1.0), [[X('aa-arms', 1.0), 74.4, WZ], [X('aa-arms', 1.5), 76.3, WZ]], { q: onWalk }), hold(X('aa-arms', 1.5), [76.3, WZ], [77.5, -59.4], onWalk), move(WA0 + .1, [[WA0 + .1, 'rest'], [WA0 + .5, 76.7, WZ]], { q: onWalk }), hold(WA0 + .5, [76.7, WZ], WR0, onWalk), hold(WA0 + 4.7, 'rest', [77.5, -59.4], onWalk)]],
  [WR0, [hold(X('ys-wake'), [80.5, -31], [80.5, -60], { y: G0 }), move(X('aa-help', -4.2), [[X('aa-help', -4.2), 80.5, -31], [X('aa-help', 1.0), 78.6, -57.3]], { run: true, q: { y: G0 } }), hold(X('aa-help', 1.0), [78.6, -57.3], [77.5, -60]), move(WA0 - 2.4, [[WA0 - 2.4, 78.6, -57.3], [WA0 - 1.8, 77.5, -58.75]]),
    climb(WA0 - 1.8, WA0 - .05, 77.5, -59.05, -59.85, G0, G0 + 6.6), leap(WA0 - .05, WA0 + .45, [77.85, WZ], WY0, { y: WALK, apex: .45 }),
    hold(WA0 + .45, [77.85, WZ], WY0, { ...onWalk, press: true })]],
  // only the attacker presses (two who press close the gap twice: check-film-motion found them 0.5 m apart). The east breach: the walk between the towers is x 111..118; ladders at 113.5 and 117.5 (crenels), a guard west of each
  [WY1, [move(X('aa-arms', 1.3), [[X('aa-arms', 1.3), 110.4, WZ], [X('aa-arms', 1.75), 111.9, WZ]], { q: onWalk }), hold(X('aa-arms', 1.75), [111.9, WZ], [113.5, -59.4], onWalk), hold(WB0 - 2.6, [111.9, WZ], WR1, onWalk)]],
  [WR1, [hold(X('ys-wake'), [114.0, -31], [114, -60], { y: G0 }), move(WB0 - 12, [[WB0 - 12, 114.0, -31], [WB0 - 6.8, 112.6, -57.3]], { run: true, q: { y: G0 } }), hold(WB0 - 6.8, [112.6, -57.3], [113.5, -60]), move(WB0 - 6.4, [[WB0 - 6.4, 112.6, -57.3], [WB0 - 5.8, 113.5, -58.75]]),
    climb(WB0 - 5.8, WB0 - 2.95, 113.5, -59.05, -59.85, G0, G0 + 6.6), leap(WB0 - 2.95, WB0 - 2.5, [113.5, WZ], WY1, { y: WALK, apex: .45 }),
    hold(WB0 - 2.5, [113.5, WZ], WY1, { ...onWalk, press: true }), move(WB0 + 1.0, [[WB0 + 1.0, 'rest'], [WB0 + 1.6, 113.6, WZ]], { q: onWalk }), hold(WB0 + 2.2, [113.6, WZ], [111, WZ], onWalk), hold(WB0 + 2.8, 'rest', WY3, onWalk)]],
  [WY2, [move(X('aa-arms', 1.6), [[X('aa-arms', 1.6), 118.5, WZ], [X('aa-arms', 2.25), 115.9, WZ]], { q: onWalk }), hold(X('aa-arms', 2.25), [115.9, WZ], [117.5, -59.4], onWalk), hold(WB0 - 1.8, [115.9, WZ], WR2, onWalk)]],
  [WR2, [hold(X('ys-wake'), [116.0, -31], [116, -60], { y: G0 }), move(WB0 - 11, [[WB0 - 11, 116.0, -31], [WB0 - 5.8, 117.0, -57.4]], { run: true, q: { y: G0 } }), hold(WB0 - 5.8, [117.0, -57.4], [117.5, -60]), move(WB0 - 5.5, [[WB0 - 5.5, 117.0, -57.4], [WB0 - 4.9, 117.5, -58.75]]),
    climb(WB0 - 4.9, WB0 - 2.2, 117.5, -59.05, -59.85, G0, G0 + 6.6), leap(WB0 - 2.2, WB0 - 1.75, [117.5, WZ], WY2, { y: WALK, apex: .45 }),
    hold(WB0 - 1.75, [117.5, WZ], WY2, { ...onWalk, press: true }), move(WB0 + 2.2, [[WB0 + 2.2, 'rest'], [WB0 + 2.75, 116.4, WZ]], { q: onWalk }),
    hold(WB0 + 2.75, [116.4, WZ], [119, WZ], onWalk), hold(WB0 + 3.0, 'rest', WY4, onWalk)]],
  [WY3, [move(WB0 + 2.5, [[WB0 + 2.5, 110.4, WZ], [WB0 + 3.1, 111.4, WZ]], { q: onWalk }), hold(WB0 + 3.1, [111.4, WZ], WR1, { ...onWalk, press: true }),
    move(WB0 + 5.0, [[WB0 + 5.0, 'rest'], [WB0 + 5.6, 112.9, WZ]], { q: onWalk }),
    hold(WB0 + 5.6, [112.9, WZ], [113.5, -59.4], { ...onWalk, q: t => t > WB0 + 5.75 && t < WB0 + 6.5 ? PUSH_LADDER : {} })]],
  [WY4, [move(WB0 + 2.7, [[WB0 + 2.7, 118.7, WZ], [WB0 + 3.3, 117.95, WZ]], { q: onWalk }), hold(WB0 + 3.3, [117.95, WZ], WR2, { ...onWalk, press: true }),
    hold(WB0 + 5.3, 'rest', [117.5, -59.4], { ...onWalk, q: t => t > WB0 + 5.3 && t < WB0 + 6.0 ? PUSH_LADDER : {} })]],
];
const wallFight = skirmish(WALL_BLOWS, wallPlan);

// ------------------------------------------------------------------ Battle 2 · Westmarch: the breach at dawn
const WN = X('n-westmarch'), BC = X('ba-charge'), WJ = XE('ba-charge', .25); // WJ: the cavalry hits the breach
const WM_CLASH = WJ;
const [d0, d1, d2, d3, d4, d5, d6, d7, d8] = dires; // d0 is the Dire chieftain
const [g0, g1, g2] = wmGuards;
const HA_W_KEYS = [[BC - 3.4, -25.3, -15.6], [BC - .5, -25.5, .9], [BC + 2.6, -25.5, .9], [WJ - .35, -39.4, .9], [WJ + .25, -40.2, .9]];
const BA_W_KEYS = [[BC - 3.6, -25.5, -12.8], [BC - 1.0, -25.5, 1.9], [BC - .3, -25.5, 3.9], [BC + 2.4, -25.6, 3.9], [WJ - .4, -39.6, 3.9], [WJ + .2, -40.3, 3.9]];
const WALL_T = WJ + 9.0, BREAK_T = WJ + 8.5;
const wmPlan = [
  // Westmarch's guards hold the breach; one is thrown back and gets up
  [g0, [hold(-1e9, [-40.6, -.5], d6), hold(WJ + .6, 'rest', [-46, 1]), move(WALL_T, [[WALL_T, 'rest'], [WALL_T + .4, -41.0, -.5]]), hold(WALL_T + .4, [-41.0, -.5], [-48, -.5]),
    move(WALL_T + .9, [[WALL_T + .9, 'rest'], [WALL_T + 1.3, -41.8, -.5]]), hold(WALL_T + 1.3, [-41.8, -.5], [-48, -.5], { q: CHEER })]],
  [g1, [hold(-1e9, [-40.3, 1.7], d6), move(WN + 7.9, [[WN + 7.9, 'rest'], [WN + 10, -38.2, 6.2]]), hold(WN + 10, [-38.2, 6.2], [-44, 2.5])]],
  [g2, [hold(-1e9, [-40.7, 5.0], d5), hold(WJ + .6, 'rest', [-46, 4]), move(WALL_T, [[WALL_T, 'rest'], [WALL_T + .4, -41.0, 6.0]]), hold(WALL_T + .4, [-41.0, 6.0], [-48, 6.0]),
    move(WALL_T + .9, [[WALL_T + .9, 'rest'], [WALL_T + 1.3, -41.8, 6.0]]), hold(WALL_T + 1.3, [-41.8, 6.0], [-48, 6.0], { q: CHEER })]],
  // the two in the breach turn to the charge they hear coming
  [d5, [hold(-1e9, [-42.2, 3.9], g2, { press: true }), hold(BC + 4.4, 'rest', BA, { press: true })]],
  [d6, [hold(-1e9, [-42.0, .9], g0, { press: true }), hold(WN + 3.5, 'rest', g1, { press: true }), hold(WN + 4.9, 'rest', g0, { press: true }), hold(BC + 4.4, 'rest', HA, { press: true })]],
  // the second rank charges in over them, then the chieftain
  [d1, [hold(-1e9, [-47.2, 1.6], [-40, 1.6]), move(WJ + .6, [[WJ + .6, 'rest'], [WJ + 1.35, -43.2, 1.4]], { run: true }), hold(WJ + 1.35, [-43.2, 1.4], HA)]],
  [d2, [hold(-1e9, [-47.4, 3.4], [-40, 3.4]), move(WJ + .6, [[WJ + .6, 'rest'], [WJ + 1.35, -43.2, 3.6]], { run: true }), hold(WJ + 1.35, [-43.2, 3.6], BA)]],
  [d0, [hold(-1e9, [-48.3, 2.5], [-40, 2.5], { q: ROAR }), move(WJ + 2.9, [[WJ + 2.9, 'rest'], [WJ + 3.9, -43.1, 2.6, { yaw: E }]]), hold(WJ + 3.9, [-43.1, 2.6], BA, { q: ROAR }), hold(WJ + 6.25, 'rest', HA, { press: true }), hold(WJ + 7.05, 'rest', BA, { press: true })]],
  // the heroes: the charge, the leap from the saddle, the duel with the chieftain, the shield wall
  [HA, [mounted(-1e9, HORSE_HA, HA_W_KEYS), leap(WJ + .7, WJ + 1.2, [-41.6, 1.4], d1, { apex: 1.1 }), hold(WJ + 1.2, [-41.6, 1.4], d1, { press: true }),
    hold(WJ + 3.4, 'rest', d0, { press: true }), move(WALL_T, [[WALL_T, 'rest'], [WALL_T + .4, -42.0, 1.4, { yaw: Wd }]]), hold(WALL_T + .4, [-42.0, 1.4], [-48, 1.4]),
    move(WALL_T + .9, [[WALL_T + .9, 'rest'], [WALL_T + 1.3, -42.8, 1.4]]), hold(WALL_T + 1.3, [-42.8, 1.4], [-48, 1.4], { q: CHEER })]],
  [BA, [mounted(-1e9, HORSE_BA, BA_W_KEYS), leap(WJ + .75, WJ + 1.2, [-41.6, 3.6], d2, { apex: .9 }), hold(WJ + 1.2, [-41.6, 3.6], d2, { press: true }),
    hold(WJ + 3.4, 'rest', d0, { press: true }), move(WALL_T, [[WALL_T, 'rest'], [WALL_T + .4, -42.0, 3.7, { yaw: Wd }]]), hold(WALL_T + .4, [-42.0, 3.7], [-48, 3.7]),
    move(WALL_T + .9, [[WALL_T + .9, 'rest'], [WALL_T + 1.3, -42.8, 3.7]]), hold(WALL_T + 1.3, [-42.8, 3.7], [-48, 3.7], { q: CHEER })]],
  [HORSE_HA, [gone(-1e9), move(WJ + .7, [[WJ + .7, -40.2, .9], [WJ + 1.5, -39.0, .5], [WJ + 3.6, -34.0, .2]])]],
  [HORSE_BA, [gone(-1e9), move(WJ + .75, [[WJ + .75, -40.3, 3.9], [WJ + 1.6, -39.0, 4.4], [WJ + 3.8, -34.2, 4.8]])]],
  // the Qi foot come through the east gate; they lock shields with the heroes and Westmarch's guards
  [m0, [hold(-1e9, [-24.2, 1.8], [-40, 1.8]), move(WJ - 1.0, [[WJ - 1.0, -24.2, 1.8], [WJ + 1.6, -39.2, 1.8, { yaw: Wd }]], { run: true }), hold(WJ + 1.6, [-39.2, 1.8], [-46, 2.4]),
    move(WALL_T - .4, [[WALL_T - .4, 'rest'], [WALL_T + .4, -42.0, 2.55, { yaw: Wd }]]), hold(WALL_T + .4, [-42.0, 2.55], [-48, 2.55]),
    move(WALL_T + .9, [[WALL_T + .9, 'rest'], [WALL_T + 1.3, -42.8, 2.55]]), hold(WALL_T + 1.3, [-42.8, 2.55], [-48, 2.55], { q: CHEER })]],
  [m1, [hold(-1e9, [-24.2, 3.0], [-40, 3.0]), move(WJ - .8, [[WJ - .8, -24.2, 3.0], [WJ + 1.8, -38.8, 3.4, { yaw: Wd }]], { run: true }), hold(WJ + 1.8, [-38.8, 3.4], [-46, 4]),
    move(WALL_T - .3, [[WALL_T - .3, 'rest'], [WALL_T + .4, -41.0, 4.8, { yaw: Wd }]]), hold(WALL_T + .4, [-41.0, 4.8], [-48, 4.8]),
    move(WALL_T + .9, [[WALL_T + .9, 'rest'], [WALL_T + 1.3, -41.8, 4.8]]), hold(WALL_T + 1.3, [-41.8, 4.8], [-48, 4.8], { q: CHEER })]],
  [m2, [hold(-1e9, [-24.2, -.6], [-40, -.6]), move(WJ - .6, [[WJ - .6, -24.2, -.6], [WJ + 2.0, -38.0, -.6], [WJ + 2.5, -38.0, -2.4, { yaw: Wd }]], { run: true }), hold(WJ + 2.5, [-38.0, -2.4], [-46, 0], { q: { armR: [2.3, .15], elbowR: .2 } })]],
];
// the horde outside the breach (and its wolves) watch the chieftain fall, then break and run along the palisade
for (const [d, at, out] of [[d3, [-47.6, -3.0], [-49.2, -12.5]], [d4, [-47.8, 7.6], [-49.2, 14.5]], [d7, [-48.8, -5.2], [-51.6, -13.8]], [d8, [-48.6, 9.4], [-51.8, 15.8]],
  [WOLF_D1, [-46.4, -1.6], [-46.6, -13.8]], [WOLF_D2, [-46.4, 6.6], [-46.6, 15.6]]]) {
  const ts = BREAK_T + (d.name.startsWith('wolf') ? -.4 : rand(at[0], at[1], 9) * .5);
  // they yell and shake their axes at the duel, each on his own rhythm (they stood like statues beside it: critic R2-30)
  const ph = at[1] * 1.7;
  wmPlan.push([d, [hold(-1e9, at, [-41, 2.5], d.name.startsWith('dire') ? { q: tt => ({ armR: [1.6 + .5 * Math.sin(tt * 3.1 + ph), .2], elbowR: .4 + .3 * Math.sin(tt * 2.3 + ph), headYaw: .3 * Math.sin(tt * .9 + ph), lean: .08 * Math.sin(tt * 1.7 + ph) }) } : {}),
    move(ts, [[ts, 'rest'], [ts + 4.6, ...out]], { run: true }), gone(ts + 4.7)]]); // still running when the scene cuts away
}
const WM_BLOWS = [
  // the breach before the rescue (under the narration)
  { t: WN + 1.6, by: d6, to: g0, move: 'chop', res: 'block' },
  { t: WN + 2.5, by: g0, to: d6, move: 'thrust', res: 'parry' },
  { t: WN + 3.0, by: d5, to: g2, move: 'overhead', res: 'block' },
  { t: WN + 4.2, by: d6, to: g1, move: 'overhead', res: 'launch', kb: 3.6, h: 1.3, side: .1, rise: 1.8 },
  { t: WN + 5.6, by: g2, to: d5, move: 'slash', res: 'parry' },
  { t: WN + 6.6, by: d5, to: g2, move: 'chop', res: 'hit' },
  { t: WN + 7.8, by: d6, to: g0, move: 'slash', res: 'block' },
  { t: WN + 9.0, by: g0, to: d6, move: 'thrust', res: 'hit' },
  { t: WN + 10.4, by: d5, to: g2, move: 'overhead', res: 'block' },
  { t: BC + 1.0, by: d6, to: g0, move: 'chop', res: 'parry' },
  { t: BC + 2.4, by: d5, to: g2, move: 'slash', res: 'block' },
  { t: BC + 3.6, by: g0, to: d6, move: 'thrust', res: 'parry' },
  // the charge: both thrown back out through the breach
  { t: WJ, by: BA, to: d5, move: 'overhead', res: 'launch', kb: 3.9, h: 2.1, stop: .14 },
  { t: WJ + .08, by: HA, to: d6, move: 'sweep', res: 'launch', kb: 3.9, h: 1.9 },
  // from the saddle into the second rank
  { t: WJ + 1.55, by: HA, to: d1, move: 'overhead', res: 'block', stop: .1 },
  { t: WJ + 1.65, by: d2, to: BA, move: 'slash', res: 'block' },
  { t: WJ + 2.1, by: d1, to: HA, move: 'chop', res: 'parry' },
  { t: WJ + 2.25, by: BA, to: d2, move: 'thrust', res: 'launch', kb: 2.8, h: 1.4 },
  { t: WJ + 2.85, by: HA, to: d1, move: 'sweep', res: 'launch', kb: 3.2, h: 1.6, side: -.1 },
  // the chieftain: a roar, then the duel; Balin cleaves him out through the breach
  { t: WJ + 5.2, by: d0, to: BA, move: 'overhead', res: 'block', stop: .1 },
  { t: WJ + 6.0, by: HA, to: d0, move: 'slash', res: 'parry' },
  { t: WJ + 6.7, by: d0, to: HA, move: 'sweep', res: 'block' },
  { t: WJ + 7.4, by: BA, to: d0, move: 'bash', res: 'shatter' },
  { t: WJ + 8.2, by: BA, to: d0, move: 'overhead', res: 'launch', kb: 4.4, h: 2.6, stop: .18 },
];
const wmFight = skirmish(WM_BLOWS, wmPlan);
const TB = THRONE_BORDER;
const [lv0, lv1, lv2] = luvales;
const LUV_SPEAR = { armR: [1.45, .25], elbowR: .35 };
const borderFight = skirmish([
  { t: TB + 1.15, by: HA, to: lv0, move: 'sweep', res: 'launch', kb: 3.2, h: 1.6, side: .1, stop: .12 },
  { t: TB + 1.6, by: BA, to: lv1, move: 'overhead', res: 'launch', kb: 3, h: 1.5, side: -.1 },
], [
  [HA, [mounted(-1e9, HORSE_HA, [[TB - .6, 8.5, -27.6], [TB + 1.15, 28.6, -27.6], [TB + 2.9, 35.0, -27.4, { yaw: yawTo(35, -27.4, 36.0, -30.2) }]])]],
  [BA, [mounted(-1e9, HORSE_BA, [[TB - .6, 4.8, -29.2], [TB + 1.6, 31.8, -29.2], [TB + 3.2, 34.0, -29.4]])]],
  [lv0, [hold(-1e9, [28.6, -28.7], [20, -27.6], { q: LUV_SPEAR })]],
  [lv1, [hold(-1e9, [32.2, -30.3], [20, -29.2], { q: LUV_SPEAR })]],
  [lv2, [hold(-1e9, [35.2, -29.0], [20, -27.6], { q: LUV_SPEAR }), move(TB + 1.5, [[TB + 1.5, 'rest'], [TB + 4.5, 39.5, -24.5]], { q: { armR: [.6, .2] } })]],
]);
// ------------------------------------------------------------------ Ch. II · the double coup, blow by blow
// "Bitter Lord Wylan joined angry garrison captains to strike Xander down in his palace": at night the captains burst
// in at the doors with levelled spears, Xander backs away from them, turns, and finds Wylan out of the shadows by the
// dais; one parry, then the thrust. "...only for furious nobles to cut Wylan down months later": crowned Wylan in the
// same hall, the nobles come in as if to bow, draw, and cut him down. "...leaving Qi with no ruler at all": his crown
// rolls across the floor, one noble goes for it, the two swordsmen turn on each other (FIGHT_SCENES.md).
const SPEAR = { armR: [1.45, .25], elbowR: .35 };
const [cap1, cap2] = [mariners[3], mariners[4]];
const [nb0, nb1, nb2, nb3] = courtiers;
const coup1 = skirmish([
  { t: C0 + 3.55, by: WY, to: XA, move: 'slash', res: 'parry' },
  { t: COUP_T1, by: WY, to: XA, move: 'thrust', res: 'kill', stop: .14 },
], [
  [XA, [move(-1e9, [[C0 - .4, 90.8, 30.2], [C0 + .8, 89.6, 30.8, { yaw: yawTo(89.6, 30.8, 93, 31) }]]),
    move(C0 + 1.0, [[C0 + 1.0, 89.6, 30.8, { back: true }], [C0 + 2.3, 89.1, 31.0, { yaw: yawTo(89.1, 31.0, 87.6, 31.0) }]]),
    hold(C0 + 2.6, [89.1, 31.0], WY)]],
  [WY, [move(-1e9, [[C0 + 1.5, 87.5, 33.4], [C0 + 2.7, 87.6, 31.0, { yaw: yawTo(87.6, 31.0, 89.1, 31.0) }]]), hold(C0 + 2.7, [87.6, 31.0], XA)]],
  [cap1, [move(-1e9, [[C0 + .3, 93.6, 29.2], [C0 + 1.8, 91.4, 29.6, { yaw: yawTo(91.4, 29.6, 88.9, 31) }]], { q: SPEAR }), hold(C0 + 1.8, [91.4, 29.6], XA, { q: SPEAR })]],
  [cap2, [move(-1e9, [[C0 + .4, 93.6, 32.8], [C0 + 1.9, 91.4, 32.4, { yaw: yawTo(91.4, 32.4, 88.9, 31) }]], { q: SPEAR }), hold(C0 + 1.9, [91.4, 32.4], XA, { q: SPEAR })]],
]);
const coup2 = skirmish([
  { t: COUP_T2 - .45, by: nb3, to: WY, move: 'slash', res: 'parry' },
  { t: COUP_T2, by: nb2, to: WY, move: 'chop', res: 'kill', stop: .14 },
  { t: COUP_EMPTY + 1.8, by: nb3, to: nb2, move: 'slash', res: 'parry' },
  { t: COUP_EMPTY + 3.0, by: nb2, to: nb3, move: 'thrust', res: 'parry' },
], [
  [WY, [hold(-1e9, [86.6, 31.0], [88.2, 31.1], { q: { armR: [.9, .2], elbowR: .8 } })]], // clear of the throne: his body fell into its arm (R1-20)
  [nb2, [move(-1e9, [[C0 + 6.0, 92.6, 33.2], [C0 + 8.4, 88.2, 31.8, { yaw: yawTo(88.2, 31.8, 86.6, 31.0) }]]), hold(C0 + 8.4, [88.2, 31.8], WY),
    // straight on after the kill, at each other over the crown (they stood still 2.8 s: R1-20)
    move(COUP_T2 + .7, [[COUP_T2 + .7, 'rest'], [COUP_T2 + 1.5, 90.3, 32.4]]), hold(COUP_T2 + 1.5, [90.3, 32.4], nb3)]],
  [nb3, [move(-1e9, [[C0 + 6.2, 93.0, 31.6], [C0 + 8.3, 88.3, 30.2]]), hold(C0 + 8.3, [88.3, 30.2], WY),
    move(COUP_T2 + .8, [[COUP_T2 + .8, 'rest'], [COUP_T2 + 1.6, 91.2, 31.6]]), hold(COUP_T2 + 1.6, [91.2, 31.6], nb2)]],
  [nb0, [move(-1e9, [[C0 + 6.4, 92.8, 34.0], [C0 + 8.6, 88.8, 33.4]]), hold(C0 + 8.6, [88.8, 33.4], WY),
    move(COUP_T2 + .9, [[COUP_T2 + .9, 'rest'], [COUP_T2 + 1.7, 89.4, 33.6], [COUP_EMPTY + 2.1, 88.3, 30.9, { yaw: yawTo(88.3, 30.9, 88.0, 30.2) }]]), hold(COUP_EMPTY + 2.1, [88.3, 30.9], [88.0, 30.2], { q: { crouch: .25, lean: .45, armR: [.7, .1], elbowR: .2 } })]],
  [nb1, [move(-1e9, [[C0 + 6.6, 93.2, 30.0], [C0 + 8.8, 89.0, 29.2]]), hold(C0 + 8.8, [89.0, 29.2], WY), move(COUP_T2 + .8, [[COUP_T2 + .8, 'rest'], [COUP_T2 + 1.6, 91.2, 29.4]]), hold(COUP_T2 + 1.6, [91.2, 29.4], nb0, { q: { armR: [2.2, .3], elbowR: .4 } })]], // walks there (it jumped 2.2 m: R1-20)
]);
const CROWN_REST = [88.0, 30.2];

const FIGHTS = [yanFight, wmFight, coup1, coup2, borderFight];
const FX = [...yanFight.fx.map(f => ({ ...f, scene: 'yan' })), ...duelFight.fx.map(f => ({ ...f, scene: 'yan' })), ...wallFight.fx.map(f => ({ ...f, scene: 'yan' })), ...wmFight.fx.map(f => ({ ...f, scene: 'westmarch' })),
  ...coup1.fx.map(f => ({ ...f, scene: 'coup' })), ...coup2.fx.map(f => ({ ...f, scene: 'coup' })), ...borderFight.fx.map(f => ({ ...f, scene: 'canyon' }))];

// Unified impact table for cineCamera.js impactCam() & window.pilot.impacts() (CAMERA_SHOTS.md)
const ALL_IMPACTS = [
  // Ch. III · Galen's arrow slamming into Haldor's 3-lb solid-gold buckle on "URK!"
  {
    t: SHOT_HIT, weight: 3, res: 'hit', by: 'galen', to: 'haldor', scene: 'canyon',
    at: [AIM[0], G(...AIM) + 1.85, AIM[1]],
    stop: 3 / 24, shake: .48, punch: .10, roll: .048, felt: true,
  },
  ...FX.map(f => {
    const heavy = f.weight >= 3 || f.res === 'launch' || f.res === 'shatter';
    const landed = !['block', 'dodge', 'miss'].includes(f.res);
    return {
      t: f.t, weight: heavy ? 3 : (f.weight ?? 2), res: f.res, by: f.by, to: f.to, scene: f.scene,
      at: f.at,
      stop: f.stop ?? (heavy ? 4 / 24 : f.res === 'parry' ? 1 / 24 : landed ? 2 / 24 : 0),
      shake: heavy ? .56 : f.res === 'parry' ? .24 : landed ? .32 : .10,
      punch: heavy ? .10 : landed ? .04 : 0,
      roll: heavy ? .058 : landed ? .026 : 0,
      felt: f.scene === 'coup' || heavy,
    };
  }),
];

// the light of a blow, 3D curved blade smears, persistent ground scars, shockwave rings, and clean soft radial flares
const SMEARS = createBladeSmears(scene);
const SCARS = createTerrainScars(scene, {
  events: FX.filter(f => f.land).map(f => ({
    t: f.land.t, at: [f.land.at[0], f.land.at[2]], radius: f.weight >= 3 ? 1.45 : 1.05,
    style: f.scene === 'yan' ? 'snow' : 'dirt', scene: f.scene,
  })),
  ground: G,
});
const FLASH = new T.PointLight(0xffe0b0, 0, 12, 2); scene.add(FLASH);
const RINGS = Array.from({ length: 6 }, () => {
  const m = new T.Mesh(new T.RingGeometry(.82, 1, 40), new T.MeshBasicMaterial({ color: 0xfff6e8, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return m;
});
const RING_EVENTS = FX.flatMap(f => [
  ...(f.big ? [{ t: f.t, at: f.foot, scene: f.scene, size: f.weight >= 3 ? 3.4 : 2.4 }] : []),
  ...(f.land ? [{ t: f.land.t, at: f.land.at, scene: f.scene, size: 2.6 }] : []),
]);
function drawBattleFx(t, sceneName) {
  SCARS.update(t, sceneName); MAGIC_SCARS.update(t, sceneName);
  FLASH.intensity = 0;
  let best = null;
  for (const f of FX) if (f.scene === sceneName && t >= f.t && t < f.t + .18 && f.res !== 'block' && (!best || f.weight > best.weight)) best = f;
  if (best) {
    const finisher = (best.res === 'launch' || best.res === 'shatter') && best.weight >= 3;
    FLASH.position.set(...best.at);
    FLASH.intensity = (finisher ? 22 : 10) * (1 - (t - best.t) / .18);
  }
  let n = 0;
  for (const r of RINGS) r.visible = false;
  for (const e of RING_EVENTS) {
    const u = (t - e.t) / .45;
    if (e.scene !== sceneName || u < 0 || u >= 1 || n >= RINGS.length) continue;
    const m = RINGS[n++]; m.visible = true;
    m.position.set(e.at[0], e.at[1] + .06, e.at[2]);
    m.scale.setScalar(.4 + e.size * Math.sqrt(u));
    m.material.opacity = .65 * (1 - u) ** 1.5;
  }
}
const _fp = new T.Vector3();
function drawFlares(ink, t) {
  // Clean soft radial 2-frame impact bloom on heavy finishers & Galen's buckle impact (no hard crosshair spikes)
  for (const f of ALL_IMPACTS) {
    const u = (t - f.t) / .13;
    if ((f.weight ?? 2) < 3 || u < 0 || u >= 1) continue;
    if (!(stage.camera.position.distanceTo(_fp.set(...f.at)) < 45)) continue;
    _fp.project(stage.camera); if (_fp.z > 1 || Math.abs(_fp.x) > 1.2 || Math.abs(_fp.y) > 1.2) continue;
    const x = (_fp.x + 1) * 640, y = (1 - _fp.y) * 360, R = 175 * (.65 + .45 * u), a = .55 * (1 - u) ** 1.4;
    const g = ink.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, `rgba(255,252,238,${a})`);
    g.addColorStop(.28, `rgba(255,222,135,${a * .62})`);
    g.addColorStop(.65, `rgba(255,180,82,${a * .22})`);
    g.addColorStop(1, 'rgba(255,160,60,0)');
    ink.fillStyle = g;
    ink.beginPath(); ink.arc(x, y, R, 0, Math.PI * 2); ink.fill();
  }
}

// ------------------------------------------------------------------ expressions
const EX = D.expressions;
EX('ilian', [[0, 'sad'], [X('il-seal'), 'worried'], [X('he-hegemon'), 'proud']]);
EX('florin', [[0, 'sulk'], [X('fl-retire'), 'happy']]);
EX('xander', [[0, 'proud'], [X('xa-decree'), 'stern'], [COUP_T1, 'shock']]);
EX('wylan', [[0, 'sulk'], [COUP_T1, 'proud'], [COUP_T2, 'shock']]);
// Haldor's faces through both battles (he beamed through Westmarch and Reedford: critic round 4, 3-08, 3-09)
EX('haldor', [[0, 'proud'], [X('ba-warn'), 'worried'], [X('ha-hit'), 'happy'], [SHOT_HIT - .3, 'shock'], [X('ha-dying'), 'pained'], [X('ha-jam'), 'excited'], [X('n-throne'), 'stern'], [X('ha-father'), 'happy'], [X('ha-emperor'), 'proud'], [X('ha-hat'), 'happy'], [X('n-yan'), 'determined'], [X('ha-valley'), 'happy'], [X('n-westmarch'), 'determined'], [X('n-rebuild'), 'happy'], [X('n-coalition'), 'determined'], [X('vi-summon', 2.0), 'fierce'], [X('n-turn'), 'determined'], [X('n-ironwall'), 'stern'], [X('n-bluff'), 'proud'], [X('ha-five'), 'proud'], [X('ba-buckle'), 'happy'], [X('n-feast'), 'happy']]);
EX('galen', [[0, 'calm'], [X('ga-bow'), 'determined'], [X('n-throne'), 'calm'], [X('ga-six'), 'knowing'], [X('ha-father'), 'relieved'], [X('ga-bare'), 'stern'], [X('ga-honor'), 'proud'], [X('ga-reed'), 'determined'], [X('n-feast', 5.4), 'worried'], [X('n-feast', 17.2), 'stern'], [X('ga-crack'), 'sad']]); // his eyes narrow on the shot that says so (round 4, 4-05)
EX('balin', [[0, 'calm'], [X('ba-warn'), 'determined'], [SHOT_HIT, 'worried'], [X('ha-jam'), 'determined'], [X('ba-plea'), 'worried'], [X('ba-five'), 'hopeful'], [X('ha-father'), 'happy'], [X('ba-charge'), 'determined'], [X('ba-buckle'), 'happy']]);
EX('jasper', [[0, 'proud'], [X('ja-tea'), 'happy']]);
EX('aaron', [[0, 'worried'], [X('aa-help'), 'determined'], [X('ha-valley'), 'relieved'], [X('n-coalition'), 'determined'], [X('vi-summon', 2.0), 'fierce'], [X('n-ironwall'), 'calm']]); // no smile in the melee (R4 3-09)
EX('vira', [[0, 'knowing'], [X('ga-reed'), 'stern'], [X('vi-scoff'), 'knowing'], [X('n-ironwall', 8.5), 'worried'], [X('vi-yield'), 'sulk']]); // in time order (the track does not sort); smug at her scoff, sulking as she yields (R3-18)
EX('george', [[0, 'proud'], [X('tu-axes'), 'worried'], [X('n-bluff'), 'proud']]);
EX('tusker', [[0, 'stern'], [X('tu-axes'), 'sulk'], [X('tu-charge'), 'fierce'], [X('n-ironwall'), 'proud'], [X('n-bluff'), 'happy']]); // his charge is fierce, not sulky
EX('herald', [[0, 'proud']]);
EX('yorick', [[0, 'happy']]);
EX('slythe', [[0, 'knowing'], [X('n-feast'), 'greedy']]); // at the feast he covets, he does not beam (R3-39)
EX('kaelen', [[0, 'stern']]);

// ------------------------------------------------------------------ splashes in Reedford, fletched arrow & stuck arrows
const SPLASHES = createSplashes(scene, [
  { t: X('vi-scoff', .6), at: [-54.2, 35.5], size: 1.0 },
  { t: X('vi-scoff', 2.6), at: [-54.2, 44.5], size: .95 },
  { t: X('vi-yield', .8), at: [-53.6, 40.0], size: .9 },
], { surfaceAt: surfAt, ripples: waterCtrl });

const BOLT = makeFletchedArrow(.96, '#8a929e');
BOLT.visible = false;
scene.add(BOLT);

// Persistent quivering arrows bristling in shields during Yan & Westmarch battles (ARCHERY.md 4b)
const STUCK_ARROWS = [
  attachStuckArrow(BA.props.shield, makeFletchedArrow(.72, '#8a929e'), { at: D_STUCK_AT.toArray(), rot: [Math.PI / 2 + .12, 0, .08], tHit: RA_HIT, until: X('n-yan', -1) }),
  attachStuckArrow(RONG_ARCHER.chest, makeFletchedArrow(.72, '#c8d0dc'), { at: D_CHEST_AT.toArray(), rot: [0, Math.PI - .5, 0], tHit: WU_HIT, until: X('n-yan', -1) }),
  attachStuckArrow(r5.props.shield, makeFletchedArrow(.72, '#c8d0dc'), { at: [.06, -.15, .08], rot: [Math.PI / 2 + .12, 0, .08], tHit: X('ha-loose', 1.6), until: YI + 7.18 }),
  attachStuckArrow(r1.props.shield, makeFletchedArrow(.72, '#c8d0dc'), { at: [-.05, -.15, -.04], rot: [Math.PI / 2 - .1, 0, -.08], tHit: X('ha-loose', 2.0), until: X('ha-valley', -.3) }),
  attachStuckArrow(d0.props.shield, makeFletchedArrow(.74, '#d8b04c'), { at: [.08, -.15, .10], rot: [Math.PI / 2 + .1, 0, .12], tHit: WJ + 3.4, until: WJ + 7.58 }),
  attachStuckArrow(g0.props.shield, makeFletchedArrow(.72, '#8a929e'), { at: [-.06, -.15, .06], rot: [Math.PI / 2 - .08, 0, -.10], tHit: WN + 2.2, until: X('n-rebuild', -.3) }),
];

// ------------------------------------------------------------------ per-frame reset
const PROPS = [ETHRONE, QI_THRONE, CAULDRON, EMERALD_CHEST, GOLD_MOUND, WAGON, WAR_MAP, BANQUET, ALTAR, HEG_PLATTER, TREATY_SCROLL, FALLEN_CROWN, BOLT, FEAST_GOBLET, ...SHIPS, ...BOATS];
function reset(t, shot) {
  SMEARS.begin();
  STREAKS.begin();
  for (const a of cast) { a.userData.airborne = false; a.userData.mounting = null; a.userData.faceOverride = null; }
  MAGIC_FX.hide();
  for (const p of [WAGON, GOLD_MOUND, WAR_MAP, HEG_PLATTER, TREATY_SCROLL, FALLEN_CROWN, BOLT, BANQUET, YAN_BALLISTA.root, REEDFORD_ARMY, FEAST_GOBLET, ROOM, ...DUEL_PROPS]) p.visible = false;
  for (const g of AA.props.bare) g.visible = false;
  AA.props.bow.visible = true;
  if (SENTRY.props.lantern.parent !== SENTRY.handL) SENTRY.handL.add(SENTRY.props.lantern);
  if (FUR.parent !== ROOM) ROOM.add(FUR); if (BOOTS[0].parent !== ROOM) ROOM.add(BOOTS[0]);
  DRAPE_AA.visible = DRAPE_SENTRY.visible = false;
  for (const s of ALLY_BANNERS) s.visible = false;
  HONOR_BANNER.visible = false;
  QI_STANDARD.visible = false;
  for (const f of YAN_FIRES) f.visible = false;
  for (const f of WM_FIRES) f.visible = false;
  POSTERN.visible = false;
  TEA_TENT.visible = false;
  for (const m of mariners) { if (m.props.shield) m.props.shield.visible = true; if (m.props.sword) m.props.sword.visible = true; } // directors hide them where hands are busy
  MELON.visible = CAGE.visible = PILLAR.visible = BOOTPRINTS.visible = MSG_SCROLL.visible = CHOP_BLOCK.visible = DECREES.visible = false;
  for (const b of MELON_BITS) b.visible = false;
  LUVALE_ARMY.hide();
  for (const c of CUPS) c.visible = false;
  SENTRY.props.sword.visible = true; // put away only in the general's room (directYanDawn)
  for (const m of mariners) if (m.userData.stone) m.userData.stone.visible = false; // the masons' stones (Westmarch rebuilt)
  for (const g of wmGuards) for (const p of [g.props.sword, g.props.shield]) if (p) p.visible = true; // put away only while Westmarch is rebuilt
  for (const g of luvales) for (const p of [g.props.sword, g.props.shield]) if (p) p.visible = true; // put away only at the tea
  AA_SCROLL.visible = false;
  for (const f of POSTERN_FIRES) f.visible = false;
  LUVALE_CAMP.visible = false;
  for (const l of ELDER_LANTERNS) l.visible = false;
  WM_REBUILD.visible = false;
  arrows.count = 0;

  if (IL.props.circlet) IL.props.circlet.visible = false;
  if (IL.props.crown) IL.props.crown.visible = true;
  if (IL.props.scroll) IL.props.scroll.visible = t < X('fl-retire');

  // Florin chestnut lid
  EMERALD_CHEST.visible = t < X('n-xander', -.5);
  for (const c of EMERALD_STACK) c.visible = EMERALD_CHEST.visible;
  EMERALD_CHEST.userData.lid.rotation.x = t < X('fl-retire', 2.4) ? -1.1 : 0;

  // Xander & Wylan props during Ch. II coup
  XA.props.coin.visible = t >= X('n-xander', -.5) && t < TOSS;
  XA.props.sword.visible = t >= C0 + 2.4 && t < C0 + 5.6;
  XA.props.circlet.visible = t < C0 + 5.6;
  WY.props.crownW.visible = false; // directCoup crowns him for the second coup
  for (const c of [nb2, nb3]) c.props.sword.visible = t >= C0 + 8.0 && t < X('n-race', -1);
  WY.props.dagger.visible = t >= C0 + 1.4 && t < COUP_T2 + .1;

  // Haldor crown, belt buckle, jam, golden MC sword & royal blue-gold MC shield
  const isCrowned = t >= X('n-throne', -.5);
  const brokenBuckle = (t >= SHOT_HIT && t < X('n-salt', -.5)) || t >= X('ba-buckle', -.5);
  HA.props.circlet.visible = !isCrowned;
  HA.props.crown.visible = isCrowned;
  HA.props.buckle.visible = !brokenBuckle;
  HA.props.dentedBuckle.visible = brokenBuckle;
  HA.props.jam.visible = t >= SHOT_HIT + .5 && t < X('ha-jam', 1.4);
  // the burlap disguise thrown on after the jam ruse, worn through the night ride to the postern (story.md 3C)
  const disguised = t >= JAM + 2.15 && t < X('n-throne', -.5);
  HA.props.tarp.visible = HA.props.hood.visible = disguised;
  if (HA.props.cape) HA.props.cape.visible = !disguised;
  if (disguised) HA.props.circlet.visible = false;
  JA.props.kettle.visible = false;
  STUCK.visible = t >= SHOT_HIT && t < X('ha-jam', 1.3);
  // the snapped stub he shows off at the judgment ("He shot ME!"); after that only the dent stays (at the summit and the feast
  // the stub read as an arrow still in his belly: critic R2-04)
  HA.props.dentedBuckle.children[2].visible = !STUCK.visible && t < X('n-salt', -.5);
  // drawn only to fight: put away for the judgment in the throne room (it turned back through his forearm there), on
  // the road home, while Westmarch is rebuilt, and for the summit's ceremony and the feast (critic round 1: 1-03, 4-03)
  HA.props.sword.visible = (t >= X('n-march', -1) && t < X('ha-valley', -3.4)) || (t >= X('n-westmarch') && t < X('n-rebuild', -.3)) || (t >= X('n-coalition') && t < X('n-bluff', -.5));
  HA.props.shield.visible = (t >= X('ha-hat', -.4) && t < X('ha-valley', -3.4)) // the Yan battle: shield in hand from the march, put away for the march home (R1-32)
    || (t >= X('n-westmarch') && t < X('n-rebuild', -.2))
    || (t >= X('n-coalition') && t < X('n-bluff'));

  // Sir Balin diamond MC sword & zero-clip handL MC shield
  const balinArmed = (t >= TB - .6 && t < THRONE_HALL) || (t >= X('n-march', -1) && t < X('ha-valley', -3.4)) // the Yan battle: armed from the march; put away for the march home (R1-32)
    || (t >= X('n-westmarch') && t < X('n-rebuild', -.3))
    || (t >= X('n-coalition') && t < X('n-bluff'));
  BA.props.sword.visible = balinArmed;
  BA.props.shield.visible = balinArmed;

  // Shattered shields hold through the 4-frame hit-stop, then shatter away when motion resumes
  r5.props.shield.visible = t < YI + 7.18;
  d0.props.shield.visible = t < WJ + 7.58;
  for (const u of STUCK_ARROWS) u(t);

  // Galen crossbow (hidden), longbow, chains, sash, ledger, scroll
  GA.props.bow.visible = false; // the crossbow is not this story's weapon: "let me borrow a bow" (directCanyon)
  GA.props.longbow.visible = JA.props.longbow.visible = false;
  GA.props.chains.visible = t >= X('n-throne', -.5) && t < BREAK_CHAINS;
  GA.props.sash.visible = t >= BREAK_CHAINS;
  GA.props.ledger.visible = t >= X('n-salt', -.5) && t < X('ha-emperor', -.2);
  GA.props.scroll.visible = t >= X('ga-reed', -.5) && t < X('n-bluff', -.5);

  JA.props.cup.visible = t >= X('ja-tea', -.6) && t < X('n-throne');

  SHIPS.forEach((s, i) => { s.position.y = G0 - 1.6 + Math.sin(t * .9 + i) * .08; s.rotation.z = Math.sin(t * .7 + i * 2) * .025; });
  BOATS.forEach((b, i) => { b.position.y = G0 - .4 + Math.sin(t * 1.4 + i) * .05; });
  for (const s of [...FLAGS, ...ALLY_BANNERS, HONOR_BANNER, QI_STANDARD]) s.userData.update(t);
  for (const b of BRAZIERS) b.userData.fire.userData.update(t, 1);
  // the forges are banked at night: they blazed behind the midnight feast (critic 4-07); the brine cauldron of the
  // judgment stands in the throne room, not at the feast (4-05)
  const feast = shot?.scene === 'feast';
  // and they are lit only once Galen's reforms make Qi's iron (they blazed behind the throne in chapter IV: critic R3-04)
  const forging = !feast && t >= X('n-salt', -1);
  for (const c of GOLD_CHESTS) c.visible = shot?.scene === 'strategy';
  for (const f of FORGE_FIRES) { f.visible = forging; f.userData.update(t, forging ? 1 : 0); }
  // drawn in every scene inside the hall: the throne room and the council looked out through the open colonnade at the
  // harbour and the forges (critic round 4, 2-05)
  FEAST_CURTAINS.visible = ['feast', 'throne', 'strategy', 'coup'].includes(shot?.scene);
  CAULDRON.visible = !feast;
}

// ------------------------------------------------------------------ scene directors
// "...young Emperor Ilian ruled from a timber hall smaller than a granary. When his imperial messengers rode out, the
// realms did not even break stride.": Ilian seals a decree; a courtier carries it out of the portico, swings onto the
// waiting horse and rides off down the road; the farmhand on the road never looks up.
const SEAL_T = X('n-east', 1.6), MESSENGER = courtiers[1], MSG_HORSE = HORSE_JA;
const MSG_DOOR = [EAST.x, EAST.z + 1.6], MSG_HORSE_AT = [EAST.x + .4, EAST.z + 3.1];
const MSG_MOUNT = X('n-east', 5.0), MSG_RIDE = MSG_MOUNT + .6;
const MSG_KEYS = [[MSG_RIDE, ...MSG_HORSE_AT], [MSG_RIDE + 1.6, EAST.x + .4, EAST.z + 9], [MSG_RIDE + 3.2, EAST.x + .4, EAST.z + 16.9], [MSG_RIDE + 4.6, EAST.x + .4, EAST.z + 27]]; // out through the citadel's north postern (z -14)
const MSG_SCROLL = part(MESSENGER.handR, [.08, .34, .08], [0, -.05, -.06], '#e8dcc0'); MSG_SCROLL.visible = false;
// the pile of decrees come back unanswered, seals unbroken, on a stool by the throne ("another imperial decree
// unanswered": Ilian held nothing for 9.6 s: critic R3-24)
const DECREES = new T.Group(); scene.add(DECREES); DECREES.visible = false;
part(DECREES, [.6, .42, .5], [0, .21, 0], '#6a4a2c');
for (let i = 0; i < 7; i++) { const sc = part(DECREES, [.07, .07, .36], [-.18 + (i % 4) * .12, .46 + Math.floor(i / 4) * .07, 0], '#e8dcc0', null, [0, (i * .37) % .5 - .25, 0]); part(sc, [.08, .02, .05], [0, .035, 0], '#b0302a'); }
DECREES.position.set(EAST.x + 1.1, G(EAST.x + 1.1, EAST.z - 2.4), EAST.z - 2.4);
function directEast(t) {
  const stamp = t > SEAL_T - .6 && t < SEAL_T + .9 ? Math.max(0, Math.sin((t - SEAL_T + .6) * 6.3)) : 0;
  still(IL, EAST.x, EAST.z - 2.6, S, t, { y: G(EAST.x, EAST.z - 2.6), sit: true, seat: G(EAST.x, EAST.z - 2.6) + .45, armR: [.85 + .5 * stamp, .15], elbowR: .7 + .5 * stamp, headPitch: t > X('il-seal') ? .22 : .05, look: t > MSG_MOUNT && t < X('il-seal') ? MESSENGER : undefined, lookAmt: .5 });
  at(courtiers[0], EAST.x - 1.5, EAST.z - 3.5, EAST.x, EAST.z - 2.6, t, { headYaw: .15 * Math.sin(t * .6) }); // beside the throne (he stood behind the armour stand, staring into it: R1-36)
  // the messenger: to the throne for the sealed decree, out through the portico, up into the saddle, away
  const give = SEAL_T + .9;
  // the sealed decree passes from the emperor's hand to the messenger's, who rides out with it (he rode out empty-handed: R1-34)
  if (t >= give && IL.props.scroll) IL.props.scroll.visible = t >= X('il-seal', -.5); // a returned decree back in his hand
  DECREES.visible = true;
  MSG_SCROLL.visible = t >= give;
  if (t < MSG_MOUNT) go(MESSENGER, [[X('n-east', -.6), EAST.x + 2.6, EAST.z - 1.5], [SEAL_T - .4, EAST.x + .9, EAST.z - 1.6, { yaw: yawTo(EAST.x + .9, EAST.z - 1.6, EAST.x, EAST.z - 2.6) }],
    [give, EAST.x + .9, EAST.z - 1.6], [MSG_MOUNT - .3, EAST.x - .65, MSG_HORSE_AT[1], { yaw: yawTo(0, 0, 0, 1) }]], t, t > give - .3 ? { armR: [1.1, .1], elbowR: .9 } : { armR: [.9, .15] });
  if (t < MSG_RIDE) { still(MSG_HORSE, ...MSG_HORSE_AT, yawTo(0, 0, 0, 1), t, { y: G(...MSG_HORSE_AT), headPitch: .25 + .1 * Math.sin(t * 1.7) }); if (t >= MSG_MOUNT) mount(MSG_HORSE, MESSENGER, (t - MSG_MOUNT) / .6, t, 1); }
  else ride(MSG_HORSE, MESSENGER, MSG_KEYS, t, { armR: [1.2, .1], elbowR: .9 });
  // the farmhand on the road walks on behind the messenger's horse, never looking up
  go(mariners[0], [[X('n-east', 9.4), EAST.x - 2.5, EAST.z + 7.0], [X('n-east', 13.2), EAST.x - 6.6, EAST.z + 7.0]], t); // inside the low cobble wall at z -25 and x 60
  go(mariners[1], [[X('n-east', 8.6), EAST.x - 6.5, EAST.z + 5.2], [X('n-east', 13.6), EAST.x + 3.0, EAST.z + 5.2]], t); // and another, the other way, 1.8 m clear (they brushed shields: R3-24)
  for (const m of [mariners[0], mariners[1]]) for (const k of ['sword', 'shield']) if (m.props[k]) m.props[k].visible = false; // townsfolk on the road, not soldiers
}

function directPort(t) {
  // Florin locks the emerald chest (standing north of it, clear of the quay's posts and barrels at x 96-98), then walks
  // round it and away down the quay toward his villa, forever
  const portStart = X('fl-retire', -.3), lockT = X('fl-retire', 2.5);
  go(FL, [[portStart, 99.8, 33.3, { yaw: yawTo(99.8, 33.3, 99.8, 34.5) }], [lockT - .1, 99.8, 33.3], [lockT + .9, 101.3, 33.6], [lockT + 2.0, 101.2, 35.6], [XE('fl-retire', .8), 99.8, 48.0]], t, {
    armR: t < lockT ? [1.3, .2] : [.4 + .6 * Math.max(0, Math.sin((t - lockT) * 3)), .1], elbowR: t < lockT ? .5 : undefined,
  });
  at(scholars[0], 101.6, 32.4, 99.8, 33.3, t, { armR: [1.0, .15], elbowR: .6 });
  // mariners on the quay at a working walk, on past (they crept 3 m: critic R3-25)
  for (let i = 0; i < 3; i++) go(mariners[i], timed(X('fl-retire', -1 + i * .5), X('fl-retire', 6 + i * .5), [[102.5, 22 + i * 2.5], [102.5, 30 + i * 2.5]]), t);
}

// "...erratic Duke Xander plunged Goldport into terror—rewarding knights at sunrise and hauling them to the chopping
// block by noon.": he paces the dais; a knight kneels and gets a gold coin tossed down to him; then a snap of the
// fingers and two guards haul the same knight away.
const NX = X('n-xander'), KNEEL_T = X('n-xander', 4.0), TOSS = X('n-xander', 5.3), HAUL = X('n-xander', 8.1);
const COIN = part(scene, [.16, .05, .16], [0, 0, 0], '#e8bd38', { metalness: .9, roughness: .2 }); COIN.visible = false;
function directXander(t) {
  const pace = t < KNEEL_T, snap = t >= HAUL;
  if (pace) go(XA, [[NX - .4, 85.1, 29.8], [NX + 1.6, 85.1, 32.2], [NX + 3.6, 85.1, 30.4, { yaw: yawTo(85.1, 30.4, 88.5, 31) }]], t, { y: QI_DAIS_Y, armR: [1.6 + .4 * Math.sin(t * 3), .3], elbowR: .4 });
  else still(XA, 85.1, 30.4, yawTo(85.1, 30.4, 87.8, 31.0), t, { y: QI_DAIS_Y, armR: snap ? [1.75, .3] : t > TOSS - .5 && t < TOSS + .3 ? [2.2, .2] : [1.2, .2], elbowR: snap ? .2 : .5 });
  at(WY, 88.4, 33.4, 85.1, 30.4, t, { armL: [.9, -.25], lean: .1 });
  // the knight: kneels for his reward, rises with it held high; then hauled backwards to the doors
  const kn = mariners[0], up = t >= TOSS + 1.1;
  if (kn.props.sword) kn.props.sword.visible = t < KNEEL_T; // he lays it down to beg (he begged with it raised at the duke: critic R1-22, 1-29)
  if (kn.props.shield) kn.props.shield.visible = t < KNEEL_T; // and his shield (he was hauled off still holding it: R3-26)
  CHOP_BLOCK.visible = true; CHOP_BLOCK.position.set(92.9, G(92.9, 31.0), 31.0);
  if (t < HAUL + .4) {
    if (t < KNEEL_T - .9) go(kn, [[NX + 1.2, 90.2, 28.2], [KNEEL_T - .9, 87.8, 31.0, { yaw: yawTo(87.8, 31, 85.1, 30.4) }]], t);
    else still(kn, 87.8, 31.0, yawTo(87.8, 31, 85.1, 30.4), t, { kneel: up ? 0 : clamp((t - KNEEL_T + .9) / .4), armR: up ? [2.6, .2] : t > TOSS + .4 ? [1.4, .1] : [.6, .1], elbowR: up ? .2 : .8, headPitch: -.15 });
  } else go(kn, [[HAUL + .4, 87.8, 31.0, { back: true }], [X('xa-decree', -.2), 92.0, 31.0]], t, { armL: [.9, -.6], armR: [.9, .6], lean: -.15 });
  // the coin, tossed from Xander's hand to the knight's
  if (t >= TOSS && t < TOSS + .6) {
    const k = (t - TOSS) / .6, x = lerp(85.6, 87.6, k), y = lerp(QI_DAIS_Y + 1.5, G(87.8, 31) + 1.0, k) + 1.2 * k * (1 - k);
    COIN.visible = true; COIN.position.set(x, y, lerp(30.6, 31.0, k)); COIN.rotation.set(t * 17, 0, t * 11);
  }
  // the guards: at their posts, then at the knight's elbows and out
  const [g1, g2] = [mariners[1], mariners[2]];
  if (t < HAUL) { at(g1, 90.8, 27.2, 87.8, 31.0, t); at(g2, 91.4, 33.6, 87.8, 31.0, t); }
  else {
    // a shield's width clear of him on each side (0.9 m put their bodies and shields through his: critic R1-22)
    for (const g of [g1, g2]) if (g.props.sword) g.props.sword.visible = false; // their hands are on him (they hauled him with drawn swords: R3-26)
    go(g1, [[HAUL, 90.8, 27.2], [HAUL + .9, 88.4, 29.75], [HAUL + 1.3, 88.4, 29.75], [X('xa-decree', -.2), 92.4, 29.75]], t, { armR: [1.2, .5], elbowR: .5 });
    go(g2, [[HAUL, 91.4, 33.6], [HAUL + .9, 88.4, 32.25], [HAUL + 1.3, 88.4, 32.25], [X('xa-decree', -.2), 92.4, 32.25]], t, { armL: [1.2, -.5], elbowL: .5 });
  }
}

const MELON_T = X('xa-decree', 4.3); // on "no relief for you this winter!"
function directCoup(t) {
  const WARN_CUT = X('ba-warn', -.3);
  const COUP_CUT = X('n-coup', -.3);
  if (t < X('xa-decree', -.2)) directXander(t);
  else if (t < WARN_CUT) {
    // Erratic Duke Xander rewards a mariner then strips insignia off cousin Lord Wylan
    const snap = t >= X('xa-decree', -.2);
    const windUp = t >= MELON_T - .35 && t < MELON_T, follow = t >= MELON_T && t < MELON_T + .5;
    still(XA, PORT.throneX + 1.5, PORT.throneZ, yawTo(PORT.throneX + 1.5, PORT.throneZ, 88.5, 31), t, {
      y: QI_DAIS_Y,
      armR: windUp ? [2.9, .25] : follow ? [1.0, .4] : snap ? [1.75, .3] : [1.3, .2],
      elbowR: windUp ? .9 : follow ? .1 : snap ? .2 : .7, twist: windUp ? -.35 : follow ? .3 : 0, lean: follow ? .2 : 0,
    });
    // "Cousin Wylan—your stipend is cut in half!": Wylan's hand closes on his dagger hilt; "Frontier captains—no relief
    // for you this winter!": the half-rotten melon hurled down the dais at the two kneeling captains (story.md 2A)
    at(WY, 88.4, 33.6, PORT.throneX + 1.5, PORT.throneZ, t, { armL: [.9, -.25], lean: .1, ...(t > X('xa-decree', 1.6) ? { armR: [.45, .35], elbowR: 1.5 } : {}) });
    const splat = t >= MELON_T + .55, flinch = t > MELON_T + .45 && t < MELON_T + 1.3;
    for (const m of [mariners[0], mariners[2]]) if (m.props.sword) m.props.sword.visible = false; // the captains kneel with swords sheathed (they drove them into the floor: R3-26)
    for (const [m, z] of [[mariners[0], 29.8], [mariners[2], 32.2]]) still(m, 89.2, z, yawTo(89.2, z, PORT.throneX, PORT.throneZ), t, { y: G(89.2, z), kneel: 1, lean: flinch ? -.25 : .15, headPitch: flinch ? -.2 : .25, ...(flinch ? { armL: [1.6, -.3], elbowL: .9 } : {}) });
    at(mariners[1], 91.6, 28.6, 89.2, 31, t, { armR: [1.1, .2] });
    if (t >= MELON_T - .35) {
      MELON.visible = true;
      const k = clamp((t - MELON_T) / .55), from = [PORT.throneX + 1.9, QI_DAIS_Y + 1.7, PORT.throneZ - .3], to = [88.4, G(88.4, 31.0) + .14, 31.0];
      if (t < MELON_T) MELON.position.set(...from);
      else MELON.position.set(lerp(from[0], to[0], k), lerp(from[1], to[1], k) + 1.4 * k * (1 - k), lerp(from[2], to[2], k));
      MELON.rotation.set(splat ? 0 : t * 9, 0, splat ? 0 : t * 6);
      MELON.scale.set(splat ? 1.5 : 1, splat ? .35 : 1, splat ? 1.4 : 1);
      if (splat) MELON_BITS.forEach((b, i) => {
        const a = i / MELON_BITS.length * Math.PI * 2 + .4, u = clamp((t - MELON_T - .55) / .45), r = (.5 + .35 * (i % 3)) * ease(u);
        b.visible = true; b.position.set(to[0] + Math.cos(a) * r, to[1] - .08 + .5 * u * (1 - u) * (1 + i % 2), to[2] + Math.sin(a) * r); b.rotation.set(i * 1.3 + u * 5, i, u * 4 * (i % 2 ? 1 : -1));
      });
    }
  } else if (t < COUP_CUT) {
    // Sir Balin warns Haldor north to Jura; Master Galen spirits elder Prince Jasper west toward Luvale!
    // the flight by night (user: "both princes should have fear on their faces and be escaping"): Balin hurries Haldor
    // out of the hall single file down the clear lane at x 95 (posts at x 96, crates at x 93-94.5), his hand at the
    // prince's back, both glancing behind them; on "we flee south to Jura tonight!" they break into a run
    const RUN = X('ba-warn', 8.4), glance = Math.max(0, Math.sin((t - WARN_CUT) * 1.7)) ** 3;
    go(HA, [[WARN_CUT, 94.6, 27.4], [WARN_CUT + 1.35, 95.5, 25.0], [RUN, 95.5, 11.6], [XE('ba-warn', .3), 95.5, -4.0]], t, { headYaw: 1.6 * glance, armL: [.5, -.2] });
    go(BA, [[WARN_CUT, 94.0, 28.8], [WARN_CUT + 1.35, 95.4, 26.4], [RUN, 95.4, 13.0], [XE('ba-warn', .3), 95.4, -2.6]], t, { armR: [1.45, .1], elbowR: .3, headYaw: -1.4 * Math.max(0, Math.sin((t - WARN_CUT) * 1.3 + 2)) ** 3 });
    HA.userData.faceOverride = 'dread'; BA.userData.faceOverride = 'worried'; // wide alert eyes ('strain' squinted them shut: R3-27)
    // "Prince Jasper rides west with me to Luvale": Galen pulls the frightened prince along the harbour street and round
    // the corner toward the west road, Jasper hugging his tea case and looking back at the palace
    const F0 = X('ga-flee', -.3), F1 = X('ga-flee', 5.5), F2 = XE('ga-flee', .8);
    go(GA, [[F0, 91.8, 41.9], [F1, 80.7, 41.9], [F2, 80.7, 48.0]], t, { armR: [1.25, .15], look: JA, lookAmt: .5 });
    go(JA, [[F0, 92.6, 43.0], [F1 + .2, 81.8, 43.0], [F2, 81.8, 48.6]], t, { armL: [1.2, -.1], elbowL: 1.3, armR: [1.0, .1], elbowR: 1.4, headYaw: 1.5 * Math.max(0, Math.sin((t - F0) * 1.5)) ** 3 });
    JA.userData.faceOverride = 'dread'; GA.userData.faceOverride = 'worried';
  } else if (t < C0 + 5.6) {
    coup1.pose(t);
  }
  else {
    coup2.pose(t);
    // "...Wylan joined angry garrison captains to strike Xander down": and then took his seat (user: "he should take the
    // throne first and then fight with the other nobles"). He climbs the dais to Xander's throne and sits crowned; the
    // nobles come in as if to bow; at the first drawn blade he springs up and steps down to meet them
    const SIT = C0 + 7.0, RISE = C0 + 8.4, MEET = C0 + 9.2, TX = PORT.throneX, TZ = PORT.throneZ + .5;
    if (t < SIT) go(WY, [[C0 + 5.6, 87.6, 31.0], [SIT - .45, 84.8, 31.4], [SIT, 84.7, 31.4, { yaw: yawTo(84.7, 31.4, 90, 31.4) }]], t, { armR: [.6, .2] });
    else if (t < RISE) still(WY, TX, TZ, yawTo(TX, TZ, 90, 31), t, { y: QI_DAIS_Y, sit: true, seat: QI_DAIS_Y + .55, armR: [1.1 + .15 * Math.sin(t * 1.7), .25], elbowR: .7, headPitch: -.12 });
    else if (t < MEET) go(WY, [[RISE, TX + .6, TZ - .1], [MEET, 85.6, 31.2, { yaw: yawTo(85.6, 31.2, 87.3, 31.1) }]], t, { armR: [1.4, .3], elbowR: .4 });
    if (t >= RISE - .2 && t < COUP_T2) WY.userData.faceOverride = 'dread';
    // Wylan's crown: on his head until the blow, then knocked off, rolling off the dais to the floor
    WY.props.crownW.visible = t < COUP_T2 + .1;
    if (t >= COUP_T2 + .1) {
      const k = clamp((t - COUP_T2 - .1) / 1.1), u = ease(k), g = G(...CROWN_REST);
      FALLEN_CROWN.visible = true;
      FALLEN_CROWN.position.set(lerp(85.6, CROWN_REST[0], u), lerp(QI_DAIS_Y + 1.9, g, Math.min(1, k * 1.6)) + Math.abs(Math.sin(k * 9)) * .25 * (1 - k), lerp(31.2, CROWN_REST[1], u));
      FALLEN_CROWN.rotation.set(.45 * u, k * 6, 1.3 * u);
    }
    // "...leaving Qi with no ruler at all": nobody stands idle (user, 2026-11-23). While two swordsmen turn on each
    // other, one noble snatches the crown off the floor and the other lunges for it; they wrestle over it before the
    // empty throne, each yanking it his way
    const GRAB = COUP_EMPTY + 2.4;
    if (t >= COUP_EMPTY + .5) {
      const tug = t > GRAB ? Math.sin((t - GRAB) * 7.5) : 0;
      // a tug of war at arm's length, both leaning back on it (they leaned in chest to chest and hid the crown: R3-28)
      if (t < GRAB) go(nb1, [[COUP_EMPTY + .5, 89.0, 29.0], [GRAB, 88.7, 29.55, { yaw: yawTo(88.7, 29.55, 88.25, 31.05) }]], t, { armR: [1.6, .2], elbowR: .4, lean: .3 });
      else still(nb1, 88.7 + .06 * tug, 29.55 - .06 * tug, yawTo(88.7, 29.55, 88.25, 31.05), t, { armR: [1.55, .12], elbowR: .1, armL: [1.5, -.12], elbowL: .1, lean: -.12 - .1 * tug, crouch: .15 });
      if (t >= GRAB - .3) {
        still(nb0, 88.25 - .06 * tug, 31.05 + .06 * tug, yawTo(88.25, 31.05, 88.7, 29.55), t, { armR: [1.55, .12], elbowR: .1, armL: [1.5, -.12], elbowL: .1, lean: -.12 + .1 * tug, crouch: .15 + clamp((GRAB - t) / .3) * .2 });
        nb0.updateMatrixWorld(true); nb1.updateMatrixWorld(true);
        const a = nb0.handR.getWorldPosition(new T.Vector3()), b = nb1.handR.getWorldPosition(new T.Vector3());
        FALLEN_CROWN.position.copy(a.lerp(b, .5)).add(v(0, -.08, 0)); FALLEN_CROWN.rotation.set(.3 * tug, t * .4, 0);
      }
      nb0.userData.faceOverride = nb1.userData.faceOverride = t > GRAB ? 'strain' : 'angry';
    }
  }
}

// ---- Ch. III · the canyon race, the borrowed bow, the ledge and the shot (HORSE_RIDING.md, ARCHERY.md, CAMERA_SHOTS.md)
const HIT_FEET = [AIM[0] + 1.8, AIM[1]];                      // where Haldor comes down, thrown back off the saddle
// Jasper's escort camps on the Luvale road south of the canyon (x -59, z -3.5), far from Haldor's Jura road: Galen
// borrows the bow there, then rides off alone to block the other road (Shiji: 使管仲别将兵遮莒道)
const JA_STOP = [-59.0, -3.5], GA_BESIDE = [-59.3, -5.1];     // the caravan halts; Galen at the stirrup, clear of the horse (he stood in its chest: R3-07)
const GA_HORSE_AT = [-58.0, -6.6];                            // his scout horse, nose east; he mounts from its south side
const GA_FOOT_AT = [1.6, -37.0];                              // the horse left at the cliff foot, east of the ledge
const yawAim = Math.atan2(AIM[1] - ARCHER[1], -(AIM[0] - ARCHER[0])); // Galen side-on: his left side to the target
const EAST_Y = yawTo(0, 0, 1, 0), NORTH_Y = yawTo(0, 0, 0, -1);
const YAW_WATCH = yawTo(...ARCHER, AIM[0] + 1.8, AIM[1]); // from the ledge toward where Haldor lies
const HA_A = [[RACE_P1 - .9, -95, -27.6], [X('ga-bow', -.2), -42, -27.6]];             // "spurred hard": the plain toward the canyon (clear of the tower at x -106..-100)
const BA_A = [[RACE_P1 - .9, -97.5, -29.0], [X('ga-bow', -.2), -55, -29.0]]; // short of the low rise at x -50..-40
const SP_A = [[RACE_P1 - .9, -100.0, -28.2], [X('ga-bow', -.2), -57.5, -28.2]]; // the fresh relay horse on Balin's lead
// into the gorge at a full gallop (about 9 m/s), round the low rise at x -52..-46 and onto the north spur at x -40
const B0 = X('ha-hit', -.9);
const HA_B = [[B0, -69.5, -28.0], [B0 + 2.37, -48, -29.0], [B0 + 3.88, -36, -35.6], [SHOT_HIT, AIM[0], AIM[1]],
  [SHOT_HIT + 1.3, -1, -35.0], [SHOT_HIT + 2.6, 3, -34.0],                       // the riderless charger bolts on, then wanders back
  [X('ha-dying', -1), 3, -34.0], [X('ha-dying', 5), -5.4, -35.0], [X('ha-dying', 6.4), -5.4, -35.0, { yaw: EAST_Y }]];
const BA_B = [[B0, -73.5, -29.6], [B0 + 2.4, -51, -28.4], [B0 + 3.95, -39, -36.4], [SHOT_HIT, -15.5, -36.6],
  [SHOT_HIT + 1.6, -9.4, -34.0], [SHOT_HIT + 2.4, -7.8, -34.0, { yaw: EAST_Y }]];
const SP_B = [[B0, -76, -28.6], [B0 + 2.4, -53.5, -27.6], [B0 + 3.95, -41.5, -35.0], [SHOT_HIT, -18.2, -35.2],
  [SHOT_HIT + 2.0, -11.8, -33.4], [SHOT_HIT + 3.0, -10.8, -33.4, { yaw: EAST_Y }]];
const JAM = X('ha-jam'), GALLOP_OFF = JAM + 3.0;
// "Ride, Balin, RIDE!": Haldor, hooded in burlap on the fresh horse, and Balin turn back WEST up the canyon (Galen's
// scouts watch the Luvale road east), into the side gulches, then round by the salt flats through the night
const HA_C = [[GALLOP_OFF, -10.8, -33.4], [GALLOP_OFF + 1.4, -22, -31.2], [GALLOP_OFF + 3.0, -38, -30.2], [GALLOP_OFF + 4.6, -54, -27.6]];
const BA_C = [[GALLOP_OFF + .2, -7.8, -34.0], [GALLOP_OFF + 1.6, -19.5, -32.6], [GALLOP_OFF + 3.2, -35.5, -31.6], [GALLOP_OFF + 4.8, -51.5, -29.2]];
const BA_KNEEL = [-10.9, -37.6], /* half a metre clear of Haldor's body (he knelt into it: critic R2-07) */ BA_DOWN = X('n-buckle', 2.2), BA_SIDE = [-7.8, -35.05], BA_VIA = [-8.6, -36.9];
const SP_SIDE = [-10.8, -34.45];
// Jasper's roadside tea at his camp on the Luvale road (story.md 3C, Shiji: his escort is on another road, six slow days
// behind): a purple canopy on four poles, a low tea table; he never enters the canyon
const TEA_TENT = new T.Group(); scene.add(TEA_TENT); TEA_TENT.position.set(-57.0, G0, -1.2);
for (const [px, pz] of [[-1.55, -1.25], [1.55, -1.25], [-1.55, 1.25], [1.55, 1.25]]) part(TEA_TENT, [.12, 2.7, .12], [px, 1.35, pz], '#6a4a2a');
part(TEA_TENT, [3.4, .14, 2.8], [0, 2.75, 0], '#6a2a8a'); part(TEA_TENT, [3.5, .3, .06], [0, 2.55, 1.42], '#7a3a9a'); part(TEA_TENT, [3.5, .3, .06], [0, 2.55, -1.42], '#7a3a9a');
part(TEA_TENT, [.9, .5, .6], [.35, .25, .55], '#7a5230'); part(TEA_TENT, [.22, .2, .22], [.15, .6, .55], '#ece6dc'); part(TEA_TENT, [.14, .12, .14], [.55, .56, .45], '#ece6dc');
TEA_TENT.visible = false;
const JA_KEYS = [[X('n-race', -.4), -66.5, JA_STOP[1]], [X('n-race', 3.6), ...JA_STOP]];
const GA_KEYS = [[X('n-race', -.4), -65.8, GA_BESIDE[1]], [X('n-race', 3.6), ...GA_BESIDE, { yaw: EAST_Y }],
  [BORROW + .5, ...GA_BESIDE], [GA_MOUNT, GA_HORSE_AT[0], GA_HORSE_AT[1] + 1.05, { yaw: EAST_Y }]];
// an even gallop (timed: the same speed through the waypoints, no surge between them), reining in at the cliff foot
// out of the camp toward the canyon's mouth; off screen he goes the long way round to the cliff (hidden until LEDGE_AT)
const GA_RIDE_END = X('ha-hit', -.3);
const GA_RIDE_KEYS = timed(GA_RIDE, GA_RIDE_END, [[...GA_HORSE_AT], [-50, -11.5], [-44, -17.5]]);
// the night ride and the postern gate of Goldport (story.md 3C; the chase camera keeps a level height, never the gallop's bounce): n-throne is paused 3.2 s more in the story file
const NIGHT0 = GALLOP_OFF + 2.4, GATE = [92.1, 17.0];
// the clear lane at x 92.2 (crates stand at x 93-94.5, z -2..-1 and 8..9; a forge corner at x 89-91.5, z 12-14)
const HA_N = [[NIGHT0, 92.2, -9.0], [NIGHT0 + 1.6, 92.2, 5.5], [NIGHT0 + 2.7, 92.2, 13.4, { yaw: S }], [NIGHT0 + 3.4, 92.2, 13.4], [NIGHT0 + 4.6, 92.2, 20.0]];
const BA_N = [[NIGHT0 + .15, 91.0, -10.8], [NIGHT0 + 1.75, 91.0, 3.7], [NIGHT0 + 2.85, 91.0, 11.0, { yaw: S }], [NIGHT0 + 3.6, 91.4, 11.6], [NIGHT0 + 4.3, 92.2, 12.8], [NIGHT0 + 5.2, 92.2, 17.6]];
const SIGNET = NIGHT0 + 2.9, LIFT = NIGHT0 + 3.0;

// Galen's draw, solved once on his own rig: the bow hand on the line from his chin to the target, an arm's length out;
// the string hand at the bow (nocking), then back at the chin (anchor), the elbow level behind it (ARCHERY.md §1)
let ARCH = null;
const AIM_Y = () => G(...AIM) + 1.95;
function archerSolve() {
  if (ARCH) return ARCH;
  const base = { x: ARCHER[0], z: ARCHER[1], yaw: yawAim, y: G(...ARCHER), twist: .3, lean: 0, headYaw: .9, headPitch: .05 };
  const P = new T.Vector3(), Q = new T.Vector3();
  const at3 = (o, out) => { GA.updateMatrixWorld(true); return o.getWorldPosition(out); };
  GA.poseFn(GA, base);
  const head = at3(GA.head, new T.Vector3()), target = v(AIM[0], AIM_Y(), AIM[1]);
  const dir = target.clone().sub(head).normalize(), flat = v(dir.x, 0, dir.z).normalize();
  const anchor = head.clone().add(v(0, .12, 0)).addScaledVector(flat, .16);
  const d = target.clone().sub(anchor).normalize(), bowHand = anchor.clone().addScaledVector(d, .68), nock = bowHand.clone().addScaledVector(d, -.1);
  let armL0 = [1.4, -.3, 0], elbowL0 = .1;
  function solve(arm, elbow, hand, fore, goal, start, elbowLevel) {
    let x = [...start];
    const cost = p => {
      GA.poseFn(GA, { ...base, [arm]: [p[0], p[1], p[2]], [elbow]: p[3], ...(arm === 'armR' ? { armL: armL0, elbowL: elbowL0 } : {}) });
      let c = at3(hand, P).distanceToSquared(goal);
      if (elbowLevel) { const e = at3(fore, Q); c += .5 * (e.y - goal.y) ** 2 + .3 * Math.max(0, e.clone().sub(anchor).dot(d)) ** 2; }
      return c;
    };
    let best = cost(x);
    for (let step = .4; step > .004; step *= .6) for (let it = 0; it < 6; it++) {
      let moved = false;
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const y = [...x]; y[i] += s * step; const c = cost(y); if (c < best) { best = c; x = y; moved = true; } }
      if (!moved) break;
    }
    return { arm: [x[0], x[1], x[2]], elbow: x[3], err: Math.sqrt(best) };
  }
  const L = solve('armL', 'elbowL', GA.handL, GA.foreL, bowHand, [1.4, -.3, 0, .1]);
  armL0 = L.arm; elbowL0 = L.elbow;
  const R0 = solve('armR', 'elbowR', GA.handR, GA.foreR, nock, [1.5, .1, 0, .6]);
  const R1 = solve('armR', 'elbowR', GA.handR, GA.foreR, anchor, [1.5, .6, 0, 2.2], true);
  ARCH = { base, L, R0, R1, anchor, bowHand, d, err: [L.err, R0.err, R1.err].map(e => +e.toFixed(3)) };
  return ARCH;
}
const mixArm = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2] ?? 0, b[2] ?? 0, k)];
/** Galen's pose at t: holding the bow low, raising, drawing, at anchor, the release, the follow-through. */
function archerPose(t) {
  const A = archerSolve(), rest = { armL: [.35, -.12, 0], elbowL: .35, armR: [.3, .12, 0], elbowR: .5 };
  const raise = ease(clamp((t - RAISE) / (DRAW - RAISE))), draw = ease(clamp((t - DRAW) / (ANCHOR - DRAW)));
  const lower = ease(clamp((t - RELEASE - .45) / .6)), snap = clamp((t - RELEASE) / .08);
  const breathe = t >= ANCHOR && t < RELEASE ? Math.sin(t * 7) * .012 : 0;
  let armL = mixArm(rest.armL, A.L.arm, raise), elbowL = lerp(rest.elbowL, A.L.elbow, raise);
  let armR = draw > 0 ? mixArm(A.R0.arm, A.R1.arm, draw) : mixArm(rest.armR, A.R0.arm, raise);
  let elbowR = draw > 0 ? lerp(A.R0.elbow, A.R1.elbow, draw) : lerp(rest.elbowR, A.R0.elbow, raise);
  if (t >= RELEASE) { // the string hand springs open and back past the ear; the bow arm holds, then lowers
    armR = mixArm(A.R1.arm, [A.R1.arm[0] + .25, A.R1.arm[1] + .45, A.R1.arm[2]], snap); elbowR = lerp(A.R1.elbow, A.R1.elbow - .5, snap);
    armL = mixArm(A.L.arm, rest.armL, lower); elbowL = lerp(A.L.elbow, rest.elbowL, lower);
    armR = mixArm(armR, rest.armR, lower); elbowR = lerp(elbowR, rest.elbowR, lower);
  }
  armL = [armL[0] + breathe, armL[1], armL[2]];
  const on = t >= RELEASE ? 1 - lower : raise;
  return { armL, elbowL, armR, elbowR, twist: .3 * on, headYaw: .9 * on, headPitch: .05, lean: 0 };
}
const UP = new T.Vector3(0, 1, 0), NEGZ = new T.Vector3(0, 0, -1), M4 = new T.Matrix4(), QW = new T.Quaternion(), QP = new T.Quaternion(), WP = new T.Vector3(), WQ = new T.Vector3();
/** The bow held upright across the line of the arrow (its limbs vertical, the string toward the archer), and the string
 *  drawn to the string hand; with `nock` null the string is straight. */
function aimBow(bowG, d, nock) {
  const z = d.clone().negate(), x = UP.clone().cross(z).normalize(), y = z.clone().cross(x).normalize();
  M4.makeBasis(x, y, z); QW.setFromRotationMatrix(M4);
  bowG.parent.getWorldQuaternion(QP); bowG.quaternion.copy(QP.invert().multiply(QW));
  bowG.updateMatrixWorld(true);
  BOW_STRING.visible = !nock; DRAWN.forEach(s => { s.visible = !!nock; });
  if (!nock) return;
  const n = bowG.worldToLocal(nock.clone());
  [-1, 1].forEach((s, i) => {
    const tip = v(0, s * .54, .117), m = DRAWN[i], dl = n.clone().sub(tip);
    m.position.copy(tip).addScaledVector(dl, .5); m.scale.set(1, dl.length(), 1); m.quaternion.setFromUnitVectors(UP, dl.normalize());
  });
}
function placeArrow(from, d, k = .37) { BOLT.visible = true; BOLT.position.copy(from).addScaledVector(d, k); BOLT.quaternion.setFromUnitVectors(NEGZ, d); }

const CANYON_HS = hitStop([{ t: SHOT_HIT, stop: 3 / 24 }]);
const _canyonGaze = new T.Vector3();
// "Luvale marched an army behind Prince Jasper": a column of Luvale's soldiers, three files, eight ranks, marching
// behind his horse at his pace and halting when he halts; then camped behind his tea tent (there was no army: R2-19)
function drawLuvale(t) {
  if (t < X('n-race', -.6) || t >= THRONE_BORDER - .4) return;
  const halt = X('n-race', 3.6), back = Math.max(0, halt - t) * 1.9, marching = t < halt;
  LUVALE_ARMY.draw(Array.from({ length: 24 }, (_, i) => {
    const row = Math.floor(i / 3), col = i % 3, x = -61.0 - row * 1.4 - back, z = -4.7 + col * 1.2;
    return placeY({ x, z, yaw: AE, stride: marching ? .7 : 0, phase: (marching ? t * 7.4 : 0) + row * .9 + col * 1.7, expr: 'stern' });
  }));
}
function directCanyon(t) {
  drawLuvale(t);
  if (t >= THRONE_BORDER - .4) return directBorder(t); // the border shot starts at TB - .4
  const TEA_CUT = X('ja-tea', -.3);
  const tc = CANYON_HS(t); // 3-frame hit-stop on the golden buckle strike ("URK!")
  // --- Haldor, Balin and the relay horse: "spurred hard" across the plain into the canyon; then the north spur
  if (t >= RACE_P1 - .9 && t < X('ga-bow', -.2)) { ride(HORSE_HA, HA, HA_A, t); ride(HORSE_BA, BA, BA_A, t); ride(HORSE_SP, null, SP_A, t); }
  if (t >= B0) {
    // the boast: twisted back in the saddle toward the Luvale horns, a fist in the air, the buckle square to the cliff
    if (t < SHOT_HIT) ride(HORSE_HA, HA, HA_B, t, t >= SHOT_HIT - .9 ? { headYaw: .7 } : { armR: [2.2 + .3 * Math.sin(t * 9), .35], elbowR: .2, headYaw: .9 });
    else {
      const w = walk(HORSE_HA, HA_B)(t);
      const rearU = clamp((t - (SHOT_HIT + .14)) / .52);
      const rear = rearU > 0 && rearU < 1 ? Math.sin(rearU * Math.PI) * .78 : 0; // the white charger rears as the arrow slams the buckle
      act(HORSE_HA, w, t, { y: hiGround(w.x, w.z, .5), rear });
    }
    if (t >= SHOT_HIT && t < JAM) haldorDown(tc);
    else if (t >= JAM && t < GALLOP_OFF) haldorUp(t);
    if (t < BA_DOWN) ride(HORSE_BA, BA, BA_B, t, t >= SHOT_HIT + .1 ? { lean: -.15, armL: [1.2, -.2], armR: [1.2, .2] } : {});
    else if (t < GALLOP_OFF + .2) { const bw = walk(HORSE_BA, BA_B)(t); act(HORSE_BA, bw, t, { y: hiGround(bw.x, bw.z, .5) }); balinOnFoot(t); }
    else ride(HORSE_BA, BA, BA_C, t);
    // the relay horse on Balin's lead; Haldor's fresh mount for the night ride
    if (t < JAM + 2.3) { const sw = walk(HORSE_SP, SP_B)(t); act(HORSE_SP, sw, t, { y: hiGround(sw.x, sw.z, .5) }); }
    else if (t < GALLOP_OFF) still(HORSE_SP, -10.8, -33.4, EAST_Y, t, { y: G(-10.8, -33.4) });
    else ride(HORSE_SP, HA, HA_C, t, { lean: .5 });
  }
  // --- Luvale's caravan halts on the south highway; the bow is handed down; Galen rides for the red cliff
  if (t < TEA_CUT) {
    const fidget = t > X('ga-bow', 5.6) && t < X('ga-bow', 7.0) ? Math.sin((t - X('ga-bow', 5.6)) * 9) * .35 : 0; // "Hold still—"
    const hand = t > BORROW - .5 && t < BORROW + .5;
    ride(HORSE_JA, JA, JA_KEYS, t, hand ? { armL: [.75, -.55], elbowL: .25 } : {}, { headPitch: fidget });
    JA.props.longbow.visible = t < BORROW + .25;
    GA.props.longbow.visible = t >= BORROW + .25;
    const bowLow = { armL: [.55, -.18], elbowL: .4 };
    if (t < GA_MOUNT) {
      still(HORSE_GA, ...GA_HORSE_AT, EAST_Y, t, { y: G(...GA_HORSE_AT), headPitch: .2 + .08 * Math.sin(t * 1.9) });
      const g = walk(GA, GA_KEYS)(t);
      act(GA, g, t, { look: t < BORROW + .6 ? JA : undefined, lookAmt: .6, ...(hand ? { armL: [1.85, -.25], elbowL: .2 } : t > BORROW + .5 ? bowLow : {}) });
    } else if (t < GA_RIDE) {
      still(HORSE_GA, ...GA_HORSE_AT, EAST_Y, t, { y: G(...GA_HORSE_AT) });
      mount(HORSE_GA, GA, (t - GA_MOUNT) / .6, t, 1, bowLow);
    } else if (t < GA_RIDE_END) ride(HORSE_GA, GA, GA_RIDE_KEYS, t, { armL: [1.0, -.2], elbowL: .6 });
    else if (t >= LEDGE_AT) still(HORSE_GA, ...GA_FOOT_AT, NORTH_Y, t, { y: G(...GA_FOOT_AT), headPitch: .3 + .1 * Math.sin(t * 1.3) });
    // --- on the ledge: crouched behind the slabs, an arrow nocked, the rise, the draw, the release; he lowers the bow,
    // watches the "body" and walks back into the cut without ever climbing down (story.md 3B, 3C)
    if (t >= LEDGE_AT) {
      const y = G(...ARCHER);
      if (t < RAISE - .05) {
        const peek = Math.max(0, Math.sin((t - LEDGE_AT) * 1.4)) * .12;
        still(GA, ...ARCHER, yawAim, tc, { y, crouch: .5 - peek, lean: .22, headPitch: -.12, ...bowLow, ...(t >= NOCK ? { armR: [.7, .15], elbowR: 1.1 } : {}), look: HA.visible ? HA : undefined, lookAmt: .5 });
      } else if (t < LEDGE_LEAVE) {
        const ap = archerPose(tc), up = ease(clamp((t - RAISE) / (DRAW - RAISE)));
        if (HA.visible && t < SHOT_HIT + .4) { const [gx, gy] = gazeForTarget(GA, headPos(HA, _canyonGaze)); ap.gazeX = gx; ap.gazeY = gy; }
        const watch = ease(clamp((t - RELEASE - .45) / .6)); // he turns from the archer's side-on stance to watch the fall
        still(GA, ...ARCHER, angLerp(yawAim, YAW_WATCH, watch), tc, { y, ...ap, crouch: .5 * (1 - up), ...(watch > .3 ? { look: HA, lookAmt: .8, headYaw: 0, twist: 0 } : {}) });
      } else {
        // turns his back on the canyon and steps back into the cut in the cliff, out of the riders' sight
        go(GA, [[LEDGE_LEAVE, ...ARCHER, { yaw: YAW_WATCH }], [LEDGE_LEAVE + .5, ...ARCHER, { yaw: NORTH_Y + .9 }], [LEDGE_LEAVE + 2.2, -3.0, -39.6, { yaw: NORTH_Y + .9 }]], t, { y, ...bowLow });
      }
      GA.updateMatrixWorld(true); HA.updateMatrixWorld(true);
      const bowG = GA.props.longbow, A = t >= RAISE - .05 && t < LEDGE_LEAVE ? archerSolve() : null;
      const hand3 = GA.handR.getWorldPosition(WP).clone(), bowHand = GA.handL.getWorldPosition(WQ).clone();
      if (A && t < RELEASE + 1.05) aimBow(bowG, A.d, t < RELEASE && t >= RAISE + .15 ? hand3 : null);
      else { bowG.quaternion.identity(); BOW_STRING.visible = true; DRAWN.forEach(s => { s.visible = false; }); }
      if (t >= NOCK && t < RAISE) placeArrow(hand3, v(Math.cos(-yawAim - .4), -.5, Math.sin(-yawAim - .4)).normalize(), .3);
      else if (t >= RAISE && t < RELEASE) { const d = bowHand.sub(hand3); placeArrow(hand3, d.lengthSq() > .01 ? d.normalize() : A.d); }
      else if (t >= RELEASE && t < SHOT_HIT) {
        // the flight: from the string at the release down to Haldor's buckle at a bow's speed, nose along its path, white air streak
        const buckle = HA.props.buckle.getWorldPosition(new T.Vector3()), k = clamp((t - RELEASE) / FLIGHT);
        const from = A.anchor.clone().addScaledVector(A.d, .37), to = buckle.clone().addScaledVector(A.d, -.3);
        const dir = to.clone().sub(from).normalize();
        const pos = from.clone().lerp(to, k);
        placeArrow(pos, dir, 0);
        STREAKS.show([pos.x, pos.y, pos.z], [dir.x, dir.y, dir.z], { length: 2.6, alpha: .88 });
      }
    } else if (t >= GA_MOUNT) {
      const bowG = GA.props.longbow; bowG.quaternion.identity(); BOW_STRING.visible = true; DRAWN.forEach(s => { s.visible = false; });
    }
  } else {
    // --- the Sandstone Tea Pavilion (x 16): Galen rode back along the ridge to report Haldor "cold in the red clay";
    // Jasper pours the victory tea and the escort unbuckles for a long picnic
    // --- Jasper's camp on the Luvale road: Galen has ridden back to report Haldor "cold in the red clay"; Jasper
    // laughs, pours the victory tea under the canopy, and his escort unbuckles for a long picnic
    TEA_TENT.visible = true;
    still(HORSE_JA, -60.8, -3.6, EAST_Y, t, { y: G(-60.8, -3.6), headPitch: .4 + .1 * Math.sin(t * 1.1) });
    still(HORSE_GA, -53.8, -3.9, EAST_Y, t, { y: G(-53.8, -3.9), headPitch: .35 });
    const pour = t > X('ja-tea', 2.2) && t < X('ja-tea', 5.0), laugh = Math.max(0, Math.sin((t - X('ja-tea')) * 5)) * (t < X('ja-tea', 2.0) ? 1 : 0);
    at(JA, -57.5, -1.4, -55.9, -1.0, t, { armR: [1.15, .15], elbowR: .85, lean: -.12 * laugh, headPitch: -.2 * laugh, ...(pour ? { armL: [1.25 + .12 * Math.sin(t * 5), -.25], elbowL: .7 } : {}) });
    JA.props.kettle.visible = true;
    at(GA, -55.9, -1.0, -57.5, -1.4, t, { armL: [.45, -.15], elbowL: .4, armR: [.8 + .3 * Math.max(0, Math.sin(t * 2.2)), .1], elbowR: .6 });
    at(luvales[0], -58.6, 1.6, -57.5, -1.4, t, { sitFloor: 1, y: G(-58.6, 1.6), armR: [.6 + .4 * Math.max(0, Math.sin(t * 1.6)), .2] });
    for (const k of ['sword', 'shield']) if (luvales[1].props[k]) luvales[1].props[k].visible = false; // at ease at the tea (he waved them over it: R3-29)
    at(luvales[1], -60.4, .6, -57.5, -1.4, t, { armR: [1.4 + .5 * Math.max(0, Math.sin(t * 2.4)), .2], elbowR: 1.2 });
    JA.props.longbow.visible = GA.props.longbow.visible = false;
  }
}

const HALF = a => (a.spec?.torso?.size?.[2] ?? 0) / 2 * a.scale.y;
/** Haldor knocked off the saddle by the arrow: he flips back off the galloping horse, lands on his back, and lies
 *  there faking his death (the buckle took it), eyeing Galen's silhouette on the cliff, a hand raised on "Tell... Jura...". */
function haldorDown(t) {
  const g = G(...HIT_FEET), k = clamp((t - SHOT_HIT) / .7), u = ease(k), yaw = EAST_Y;
  if (k < 1) {
    const seat = g + 1.6 - .85, x = lerp(AIM[0], HIT_FEET[0], u);
    still(HA, x, HIT_FEET[1], yaw, t, { fly: -u * Math.PI / 2, y: lerp(seat, g, u * u) + 4 * .3 * k * (1 - k) + (.28 + HALF(HA)) * u, legL: .9 * (1 - u) + .25, legR: .6 * (1 - u), kneeL: .9 * (1 - u), kneeR: .8 * (1 - u), armL: [2.5, -.7], armR: [2.5, .7], elbowL: .2, elbowR: .2, headPitch: .3, skid: true });
    HA.userData.airborne = true;
    return;
  }
  const dying = t >= X('ha-dying') && t < X('ha-dying', 5.6), w = dying ? Math.sin((t - X('ha-dying')) * 1.1) : 0;
  const twitch = t < X('n-buckle', 3) ? Math.sin(t * 13) * .12 * Math.max(0, 1 - (t - SHOT_HIT) / 4) : 0;
  const eyeing = t > SHOT_HIT + 1.2 && t < X('ha-dying');
  still(HA, ...HIT_FEET, yaw, t, { lie: 'back', y: g + .28, armL: [.3, -.9], armR: dying ? [2.2 + .5 * w, .35 + .1 * Math.sin(t * 6)] : [.4 + twitch, .8], elbowR: dying ? .35 : 0, legL: .2, legR: -.15, kneeL: .2 + twitch, headPitch: -.2 + (dying ? .15 * Math.sin(t * 2.3) : 0), headYaw: dying ? .5 : eyeing ? -.55 : 0 });
}
/** "Ptooey! Berry jam!": he sits up, spits, gets up, throws the burlap tarp over himself and swings onto the relay horse. */
function haldorUp(t) {
  const g = G(...HIT_FEET), yaw = EAST_Y, s = t - JAM;
  if (s < 1.25) {
    const up = ease(clamp(s / .5));
    still(HA, ...HIT_FEET, yaw, t, up < 1 ? { lie: 'back', y: g + .28 + .3 * Math.sin(Math.PI * up), spine: up * .9, armL: [.3 + up, -.5], armR: [.4 + up, .5] } : { sitFloor: 1, y: g, armR: [1.3 + .4 * Math.sin(s * 8), .2], elbowR: 1.4, headPitch: s > .6 && s < 1.1 ? -.3 : 0 });
    return;
  }
  if (s < 1.7) { const k = ease(clamp((s - 1.25) / .45)); still(HA, ...HIT_FEET, yaw, t, { sitFloor: 1 - k, crouch: .3 * (1 - k), y: g }); return; }
  const throwing = s > 1.95 && s < 2.3 ? { armL: [2.7, -.3], armR: [2.7, .3], elbowL: .3, elbowR: .3 } : {};
  if (s < 2.3) { go(HA, [[JAM + 1.7, ...HIT_FEET], [JAM + 2.3, ...SP_SIDE, { yaw }]], t, throwing); return; }
  mount(HORSE_SP, HA, (s - 2.3) / .6, t, -1);
}
/** Balin reins in, swings down, runs to his friend and kneels between him and the cliff (his shoulder over the
 *  dented buckle); on "Ride, Balin, RIDE!" he is back up and mounted. */
function balinOnFoot(t) {
  const s = t - BA_DOWN, yawK = yawTo(...BA_KNEEL, HIT_FEET[0] - 1, HIT_FEET[1]);
  if (s < .6) { mount(HORSE_BA, BA, 1 - s / .6, t, -1); return; }
  if (t < JAM + .5) {
    if (t <= BA_DOWN + 1.8) go(BA, [[BA_DOWN + .6, ...BA_SIDE], [BA_DOWN + 1.2, ...BA_VIA], [BA_DOWN + 1.8, ...BA_KNEEL, { yaw: yawK }]], t, { look: HA, lookAmt: .6 });
    else still(BA, ...BA_KNEEL, yawK, t, { kneel: clamp((t - BA_DOWN - 1.8) / .3), y: G(...BA_KNEEL), armR: [.9, .1], elbowR: .4, armL: [.6, -.2], look: t % 4 < 1.4 ? GA : HA, lookAmt: .7 });
    return;
  }
  if (t < JAM + 1.9) { go(BA, [[JAM + .5, ...BA_KNEEL], [JAM + 1.2, ...BA_VIA], [JAM + 1.9, ...BA_SIDE, { yaw: EAST_Y }]], t); return; }
  mount(HORSE_BA, BA, clamp((t - JAM - 1.9) / .6), t, -1);
}

// ---- the night ride and the postern gate (story.md 3C): Balin flashes Haldor's signet, the portcullis lifts
function directPostern(t) {
  POSTERN.visible = true;
  for (const f of POSTERN_FIRES) { f.visible = true; f.userData.update(t, 1); }
  LUVALE_CAMP.visible = true;
  for (const l of ELDER_LANTERNS) l.visible = true;
  const lift = ease(clamp((t - LIFT) / .7));
  POSTERN.userData.portcullis.position.y = 3.3 * lift;
  ride(HORSE_SP, HA, HA_N, t, { lean: .5 });
  ride(HORSE_BA, BA, BA_N, t, t > SIGNET && t < SIGNET + 1.1 ? { armR: [2.7, .15], elbowR: .15, lean: .1 } : { lean: .45 });
  // the two loyalist elders inside the gate, lanterns raised (Gao Xi and Guo Shu in history)
  at(scholars[0], 90.0, 19.6, 92.1, 14, t, { armR: [1.9, .2], elbowR: .5 });
  at(scholars[1], 94.4, 19.8, 92.1, 14, t, { armL: [1.5, -.2], elbowL: .6 });
}

// ---- Ch. IV, first sentence: "Crowned Duke Haldor smashed Luvale's escort at the border" (the canyon's east mouth)
const TANGFU = TB + 3.8, CAGE_AT = [31.0, -25.4];
function directBorder(t) {
  borderFight.pose(t);
  if (t >= TB + 1.3 && t < TANGFU) ride(HORSE_JA, JA, [[TB + 1.3, 38.6, -25.0], [TB + 2.4, 33.0, -24.8], [TANGFU, 18.0, -24.6]], t, { lean: .45, headYaw: t < TB + 2.6 ? -1.0 : 0, armR: [1.3, .3], elbowR: .5 });
  if (t >= TANGFU) {
    // story.md 4A: at Tangfu, Sir Balin rides out alone and unbolts the prisoner cart; Galen, in chains, steps to the door
    CAGE.visible = true; CAGE.position.set(CAGE_AT[0], G(...CAGE_AT), CAGE_AT[1]);
    const open = ease(clamp((t - (TANGFU + .7)) / .45));
    CAGE.userData.door.rotation.y = -1.45 * open;
    still(GA, CAGE_AT[0] + .1 + .5 * open, CAGE_AT[1] + .1, yawTo(0, 0, 1, 0), t, { y: G(...CAGE_AT) + .9, armL: [.85, -.35], armR: [.85, .35], elbowL: .7, elbowR: .7, headPitch: .1 - .25 * open });
    const work = t < TANGFU + .7 ? Math.sin(t * 22) * .15 : 0;
    still(BA, CAGE_AT[0] + 2.1, CAGE_AT[1] + .55, yawTo(CAGE_AT[0] + 2.1, CAGE_AT[1] + .55, CAGE_AT[0], CAGE_AT[1] + .5), t, { y: G(CAGE_AT[0] + 2.1, CAGE_AT[1] + .55), armR: open < 1 ? [1.45 + work, .2] : [1.0, .5], elbowR: .5, look: GA, lookAmt: .6 });
    return;
  }
  const surrender = ease(clamp((t - (TB + 2.0)) / .5));
  at(GA, 36.0, -30.4, HA.position.x, HA.position.z, t, { armL: [lerp(.3, 2.6, surrender), -.3], armR: [lerp(.3, 2.6, surrender), .3], elbowL: .3, elbowR: .3 });
  go(mariners[3], [[TB + 2.2, 39.0, -32.5], [TB + 4.0, 36.8, -31.2, { yaw: yawTo(36.8, -31.2, 36, -30.4) }]], t, t > TB + 4.0 ? { armR: [1.1, .2], elbowR: .3 } : {});
}

function directThrone(t) {
  // the guards haul Galen in by the arms: no shields in their hands for this
  for (const m of [mariners[0], mariners[1]]) if (m.props.shield) m.props.shield.visible = false;
  // Crowned Duke Haldor stands CLEAR FORWARD of the throne (x=85.3, z=31.2) on QI_DAIS_Y; never merges with backrest!
  const stepDown = t >= X('ha-father', -.3);
  if (!stepDown) {
    // the sword lowered at his side in his right hand; the accusing gesture is the free left hand (a raised sword arm
    // turned the blade back into his own body: check-film-grips.mjs)
    at(HA, 85.4, 31.2, 89.8, 31.2, t, {
      armR: [.55, .35], elbowR: .2,
      armL: t >= X('ha-pickle', -.3) && t < X('ba-plea', -.3) ? [1.7, -.2] : [1.0, -.25], elbowL: .25,
    });
  } else {
    go(HA, [[X('ha-father', -.3), 85.4, 31.2], [BREAK_CHAINS, 88.2, 31.2]], t, { armR: [1.15, .15], armL: [1.15, -.15] });
  }

  // "...and dragged Master Galen before his gilded dais in iron chains": two guards haul him in from the doors,
  // stumbling, and let go at the foot of the dais (on the floor, G(x, z) = G0 + 1, never G0)
  const DRAG_END = THRONE_HALL + 3.4;
  const GUARD_L = [[THRONE_HALL - .3, 93.4, 30.3], [DRAG_END, 89.8, 30.3], [DRAG_END + .4, 89.8, 30.3], [DRAG_END + 2.0, 91.2, 27.6, { yaw: yawTo(91.2, 27.6, 88, 31.2) }]];
  const GUARD_R = [[THRONE_HALL - .3, 93.4, 32.1], [DRAG_END, 89.8, 32.1], [DRAG_END + .4, 89.8, 32.1], [DRAG_END + 2.0, 91.2, 34.4, { yaw: yawTo(91.2, 34.4, 88, 31.2) }]];
  if (t < DRAG_END) {
    go(GA, [[THRONE_HALL - .3, 93.4, 31.2], [DRAG_END, 89.8, 31.2, { yaw: yawTo(89.8, 31.2, 85.4, 31.2) }]], t, { armL: [.85, -.35], armR: [.85, .35], elbowL: .7, elbowR: .7, lean: .25 + .1 * Math.sin(t * 6), headPitch: .2 });
    go(mariners[0], GUARD_L, t, { armL: [1.0, .45], elbowL: .4 });
    go(mariners[1], GUARD_R, t, { armR: [1.0, -.45], elbowR: .4 });
  } else at(GA, 89.8, 31.2, 85.4, 31.2, t, {
    armL: t < BREAK_CHAINS ? [.85, -.35] : [.3, -.1],
    armR: t < BREAK_CHAINS ? [.85, .35] : [.3, .1],
    elbowL: .7, elbowR: .7,
  });

  // Balin walks between them and kneels cleanly on clear stone floor
  if (t < X('ba-plea', -.3)) {
    at(BA, 87.6, 29.0, 89.8, 31.2, t);
  } else {
    const kT = X('ba-plea', -.3);
    // he kneels clear of the dais' edge (x 86): his hands went into the stone (critic R2-12)
    go(BA, [[kT, 87.6, 29.0], [kT + 1.0, 88.3, 29.6, { yaw: yawTo(88.3, 29.6, 85.4, 31.2) }]], t, {
      kneel: t >= kT + .9 && t < BREAK_CHAINS + .5,
      armL: [1.0, -.2], armR: [.9, .2],
    });
  }

  if (t >= DRAG_END) {
    go(mariners[0], GUARD_L, t);
    // "Smash the chains!": the guard who dragged him in steps up at his side and chops the chains through on the frame
    // they fall (they popped off untouched while Haldor punched the air: critic R1-14)
    if (t < X('ha-father', -.3)) go(mariners[1], GUARD_R, t);
    else {
      const wind = t > BREAK_CHAINS - .65 && t < BREAK_CHAINS - .18, cut = t >= BREAK_CHAINS - .18 && t < BREAK_CHAINS + .35;
      go(mariners[1], [[X('ha-father', -.3), 91.2, 34.4], [BREAK_CHAINS - .9, 89.0, 32.4], [BREAK_CHAINS - .7, 89.0, 32.4, { yaw: yawTo(89.0, 32.4, 89.4, 31.3) }]], t,
        wind ? { armR: [2.75, .25], elbowR: .7, twist: -.25 } : cut ? { armR: [.75, .05], elbowR: .1, lean: .25, twist: .2 } : { armR: [.4, .1], elbowR: .3 });
    }
  }
}

function directStrategy(t) {
  const DEBATE_CUT = X('ha-emperor', -.3);
  if (t < DEBATE_CUT) {
    // Salt pans DRY CAUSEWAY (z=4.5 -> G=4) & Parade drill square (z=48 -> G=4), cut synced to shot(X('n-salt', 8.2))
    const DRILL_T = X('n-salt', 8.2);
    if (t < DRILL_T) {
      GOLD_MOUND.visible = true;
      go(GA, timed(X('n-salt', -.4), DRILL_T, [[83.0, 4.5], [90.5, 4.5]]), t, { armR: [1.1, .15], elbowR: .5 });
      at(scholars[0], 92.2, 4.5, 86, 4.5, t);
      const hammer = k => { const u = Math.max(0, Math.sin(t * 5.2 + k * 2.1)); return { armR: [1.2 + 1.3 * u, .2], elbowR: .9 - .6 * u, lean: .1 + .08 * u }; };
      at(mariners[0], 81.5, 14.5, 84, 13.5, t, hammer(0));
      at(mariners[1], 87.0, 14.5, 89, 13.5, t, hammer(1));
      for (const m of [mariners[0], mariners[1]]) for (const k of ['sword', 'shield']) if (m.props[k]) m.props[k].visible = false; // smiths, not guards
    } else {
      for (let i = 0; i < 6; i++) {
        const col = i % 3, row = Math.floor(i / 3);
        // a drill at a march (they crept 5.5 m in 10.5 s): forward, halt, about face, and back, in step (check-film-pace.mjs)
        // on the cobbles east of the wheat (two files marched chest-deep through it: critic R3-11); the rear rank a beat
        // behind the front, each man a little apart, so they read as a squad in step and not as copies
        const dx = 86.4 + col * 2.2, z0 = 53 + row * 2.2, z1 = 47.5 + row * 2.2, o = row * .3 + col * .07;
        go(mariners[i], [[DRILL_T + o, dx, z0], [DRILL_T + 4.8 + o, dx, z1], [DRILL_T + 5.7 + o, dx, z1, { yaw: S }], [DRILL_T + 5.9 + o, dx, z1], [DRILL_T + 10.4 + o, dx, z0 - .2]], t, {
          armL: t > DRILL_T + 2.5 ? [1.35, -.15] : [.4, -.1],
        });
      }
      // Haldor walks the front of the squad and calls the halt and the about-face; Galen watches from the corner, his
      // head following them (both stood like statues for 10.9 s: critic R3-11)
      const call = t > DRILL_T + 4.5 && t < DRILL_T + 5.8;
      go(HA, [[DRILL_T, 91.6, 44.3], [DRILL_T + 4.2, 86.8, 44.3], [DRILL_T + 4.8, 86.8, 44.3, { yaw: yawTo(86.8, 44.3, 88.6, 49) }], [DRILL_T + 8.6, 86.8, 44.3], [DRILL_T + 10.4, 85.2, 44.6]], t,
        call ? { armR: [2.3, .2], elbowR: .2, headPitch: -.1 } : { armR: [.5, .15] });
      const follow = Math.sin((t - DRILL_T) * .55);
      // the far corner (3 m before the first drill shot's lens he filled half of it)
      still(GA, 83.6, 45.6, yawTo(83.6, 45.6, 88.6, 49) + .25 * follow, t, { headYaw: .3 * follow, armR: [.9, .1], elbowR: .9, armL: [.9, -.1], elbowL: .9, lean: .04 });
    }
  } else {
    // Map-Table Debate inside Goldport's sunlit hall (WAR_MAP at [89.5, G(89.5,31), 31])
    WAR_MAP.visible = true;
    const { pawns, impBanner } = WAR_MAP.userData;
    const isBare = t >= X('ga-bare', -.2) && t < X('ga-honor', -.2);
    const isHonor = t >= X('ga-honor', -.2);
    impBanner.visible = isHonor;
    pawns.forEach((p, idx) => {
      p.rotation.y = isBare ? idx * 1.1 + .4 : isHonor ? 0 : idx * .3;
    });
    const slam = t >= X('ha-emperor', .5) && t <= XE('ha-emperor');
    at(HA, 87.0, 31.0, 89.5, 31.0, t, {
      armR: slam ? [1.5, .15] : [.7, .2],
      elbowR: slam ? .35 : .7,
      lean: slam ? .18 : .05,
    });
    at(GA, 92.0, 31.0, 89.5, 31.0, t, {
      armR: isHonor ? [1.35, .1] : [1.0, .1],
      elbowR: .45,
    });
    at(BA, 86.2, 33.4, 89.5, 31.0, t);
  }
}

/** A standard carried in a soldier's right hand (the pole's foot just off the ground). */
function carry(banner, a) {
  const y = a.rotation.y;
  banner.visible = a.visible;
  banner.position.set(a.position.x + Math.cos(y) * .38 - Math.sin(y) * .15, a.position.y + .35, a.position.z - Math.sin(y) * .38 - Math.cos(y) * .15);
}

const MARES_T = X('ha-valley', -3.2);
function directYan(t) {
  const VALLEY_T = X('ha-valley', -.3);
  if (t >= MARES_T && t < VALLEY_T) {
    // story.md 6A, "Old Horses Know the Way" (Han Feizi): lost in the whiteout on the road home, Galen unhitches two
    // gray-muzzled veteran mares; they tread calmly ahead through the drifts and the column follows them out
    // on the road home, west of the city and away from the field (the battle's dead lie by the wall)
    const M = (dx, dz) => [[MARES_T, 52.0 + dx, -46.6 + dz], [VALLEY_T, 47.4 + dx, -46.6 + dz]];
    // the mares lead, the second half a stride behind (in mirror lockstep before); Galen follows a pace behind them (he
    // walked ahead of the horses he was following: critic R1-32)
    MARES.forEach((m, i) => go(m, i ? [[MARES_T + .4, 52.6, -45.1], [VALLEY_T + .4, 48.0, -45.1]] : M(0, 0), t, { headPitch: .35 }));
    go(GA, M(3.0, -1.6), t, { armR: [1.0, .25], elbowR: .5, lean: .25, headPitch: .25 }); // a clear pace behind the mare (he walked into her hind leg: R3-34)
    ride(HORSE_HA, HA, M(4.2, .6), t, { lean: .35, headPitch: .3, armL: [.75, -.15], elbowL: .9 }); // hands on the reins (his arm gripped a shield that was put away: R3-34)
    ride(HORSE_BA, BA, M(5.8, -.9), t, { lean: .35, headPitch: .3 });
    mariners.slice(0, 3).forEach((m, i) => go(m, M(7.4 + i * 1.3, (i % 2) * 1.4 - .4), t, { lean: .3, headPitch: .3, armL: [1.5, -.2], elbowL: 1.6 }));
    return;
  }
  const fighting = t < VALLEY_T;
  if (!fighting) { PILLAR.visible = BOOTPRINTS.visible = true; PILLAR.position.set(31.0, G(31.0, -46.8), -46.8); BOOTPRINTS.position.set(28.3, G(28.3, -47.7), -47.7); }
  for (const f of YAN_FIRES) f.visible = fighting;
  drawArrows(t, ARROWS_YAN);
  if (fighting) {
    // RIG_ANIMATION.md: the bolt-thrower on Yan's icy rampart, operated with 2-bone IK by norths[2]
    YAN_BALLISTA.root.visible = true;
    YAN_BALLISTA.update(t); // cranked back, loaded, loosed on every BALLISTA_SHOTS release; at rest once the crew cheer
    BALLISTA_GRIP.getWorldPosition(_ballistaGripW);
    const cheer = t > YI + 9.7;
    if (t < AA_POST) directYanDawn(t); else {
    for (const g of AA.props.bare) g.visible = t < X('n-stockade', -1);
    AA_SCROLL.visible = t >= X('aa-help', -.3) && t < XE('aa-help', .4);
    at(AA, YAN.x, YAN.z, YAN.x, -50, t, { y: YAN.y, autoShrug: true, ...(cheer ? CHEER : { armR: AA_SCROLL.visible ? [2.3, .25] : [.7 + .25 * Math.sin(t * 1.1), .3], elbowR: .5, headYaw: .45 * Math.sin(t * 1.3), headPitch: .18, lean: .12 + .08 * Math.sin(t * .9) }) }); // he leans out and looks down at them (a raised empty fist, near still: round 4, 2-14)
    for (let i = 0; i < 3; i++) {
      const dx = [-4.2, -2.1, 3.6][i];
      if (i === 2 && !cheer) {
        at(norths[i], YAN.x + dx, YAN.z, YAN.x + 2.4, YAN.z, t, { y: YAN.y, autoShrug: true, ikR: [_ballistaGripW.x, _ballistaGripW.y, _ballistaGripW.z], armL: [.8, -.2], elbowL: .6 });
      } else {
        at(norths[i], YAN.x + dx, YAN.z, YAN.x, -50, t, { y: YAN.y, ...(cheer ? CHEER : { armR: [1.1, .2] }) }); // every guard cheers (one stood still: R2-34)
      }
    }
    }
    yanFight.pose(t);
    directDuel(t); // the horse-and-bow duel on the snow before the vanguard's order
    wallFight.pose(t); // the fights on the wall walk
    if (t > X('ch-taunt', -.3) && t < XE('ch-taunt', .4)) r5.userData.faceOverride = 'fierce'; // a taunt with open eyes ('joy' shut them, 'excited' squinted and blushed: R2-33, R3-21)
    if (t >= CHG + .2) carry(HONOR_BANNER, mariners[2]);
  } else {
    // Border-Pillar Finale: Generous Haldor returns the valley to stunned Aaron
    // "You walked me past your frontier stone": Haldor points from Aaron's bootprints back to the gold-capped pillar
    // Aaron walked Haldor out of Yan on the road home and on past the border stone (x 31) to see him off; Haldor stops,
    // turns, points back at the stone and the prints Aaron left beyond it, and gives the valley back; Aaron bows
    const W0 = X('ha-valley', -.3), W1 = X('ha-valley', 3.4), STOP_HA = [27.4, -45.5], STOP_AA = [28.0, -47.8]; // Haldor's lane clear of the stone (he walked through its base: critic 3-04)
    const pointing = t > X('ha-valley', 3.8) && t < X('ha-valley', 7.6), bowing = t > X('ha-valley', 6.4);
    go(HA, [[W0, 34.6, -45.4], [W1, ...STOP_HA], [W1 + .7, ...STOP_HA, { yaw: yawTo(...STOP_HA, 31, -47) }]], t,
      { ...(pointing ? { armR: [1.35, .5], elbowR: .2, look: t < X('ha-valley', 5.6) ? PILLAR : AA, lookAmt: .6 } : {}) });
    go(AA, [[W0, 35.4, -47.8], [W1 + .1, ...STOP_AA], [W1 + .8, ...STOP_AA, { yaw: yawTo(...STOP_AA, ...STOP_HA) }]], t,
      { ...(bowing ? { lean: .32, headPitch: .15, armL: [.7, -.2], armR: [.7, .2] } : { look: HA, lookAmt: .4 }) });
    // his bootprints appear as he steps past each one (they lay in the snow before he walked there: critic 3-04)
    AA.updateMatrixWorld(true); BOOTPRINTS.children.forEach(c => { c.visible = AA.position.x < BOOTPRINTS.position.x + c.position.x + .05; });
    go(BA, [[W0, 37.0, -45.2], [W1 + .3, 29.6, -45.0], [W1 + 1.0, 29.6, -45.0, { yaw: yawTo(29.6, -45.0, 27.4, -46.2) }]], t);
    // each salutes in his own way (identical one-arm salutes: R2-35)
    for (let i = 0; i < 2; i++) go(norths[i], [[W0, 37.4 + i * 1.2, -49.0 - i * .4], [W1 + .4, 30.4 + i * 1.2, -49.2 - i * .4], [W1 + 1.1, 30.4 + i * 1.2, -49.2 - i * .4, { yaw: yawTo(30.4 + i * 1.2, -49.2, 27.4, -46.2) }]], t,
      bowing ? (i ? { armR: [1.7, .45], elbowR: .9, lean: .12, headPitch: .12 } : { armR: [2.35, .15], elbowR: .2, headPitch: -.08 }) : {});
  }
}


// ------------------------------------------------------------------ Yan, the dawn alarm (before the siege)
// The user: "One snowy morning, the Yan city guard walking on the wall, and found large group of enemy soldier rushing to
// the city. Out of fear, he rush to wake up the general (add some comedy element here to show a funny and messy scene).
// General rush to the wall without his shoes, and ask all soldier to get ready for battle."
// The sentry walks the keep's rampart; he sees the horde pour down the snowy hills; he drops his lantern, runs for the
// courtyard stair, slips on the ice and goes down it on his back; he bursts into Aaron's room in the keep's tower, trips
// over the general's boots and lands flat on the rug. Aaron snoring under his fur sits bolt upright, and at "with axes!"
// tumbles out of bed and takes the table with him; he comes up with the fur over his head, flings it onto the sentry,
// hunts for his boots, grabs his bow and runs out barefoot. He takes the stair at a run, hops on the frozen walk, and
// calls every man to the wall while the defenders pour out of the towers.
const Y_DAWN = X('n-dawn'), Y_SEE = X('ys-snow'), Y_RAID_CRY = X('ys-raid'), Y_WAKE = X('ys-wake'), Y_BOOTS = X('aa-boots'), Y_ARMS = X('aa-arms'), Y_HELP = X('aa-help');
const D0 = Y_RAID_CRY + 5.2, TUMBLE = Y_WAKE + 4.25, AA_POST = Y_HELP - .4;
const stairY = z => z >= -62 ? G0 + 8 : G0 + clamp(z + 71, 0, 8); // the courtyard stair: z -71 (ground) .. -63 (the walk)
const ROOM = new T.Group(); scene.add(ROOM); ROOM.visible = false;
const FUR = new T.Group(); ROOM.add(FUR); part(FUR, [1.15, .1, 1.75], [0, 0, 0], '#6e5038'); part(FUR, [1.17, .12, .22], [0, .005, -.8], '#e8e2d6');
const BOOTS = [0, 1].map(() => { const g = new T.Group(); ROOM.add(g); part(g, [.16, .26, .17], [0, .13, 0], '#3a2418'); part(g, [.17, .07, .32], [0, .035, -.07], '#2a1a10'); part(g, [.18, .06, .18], [0, .245, 0], '#e8e2d6'); return g; });
const TABLE = new T.Group(); ROOM.add(TABLE); part(TABLE, [.9, .07, .62], [0, .74, 0], '#6a4a2c'); for (const [dx, dz] of [[-.38, -.24], [.38, -.24], [-.38, .24], [.38, .24]]) part(TABLE, [.07, .72, .07], [dx, .36, dz], '#5a3c22');
const JUG = new T.Group(); ROOM.add(JUG); part(JUG, [.15, .2, .15], [0, .1, 0], '#8a6a4a'); part(JUG, [.1, .05, .1], [0, .225, 0], '#6a4a30');
const CANDLE = new T.Group(); ROOM.add(CANDLE); part(CANDLE, [.06, .16, .06], [0, .08, 0], '#efe6cc'); part(CANDLE, [.04, .06, .04], [0, .19, 0], '#ffcf5a');
const DOOR = new T.Group(); ROOM.add(DOOR); DOOR.position.set(93.5, G0, -72.0); part(DOOR, [.12, 1.95, .98], [0, .98, .49], '#5a3c22'); for (const y of [.45, 1.5]) part(DOOR, [.14, .09, .92], [0, y, .49], '#3a3e44');
// Aaron's bare feet (his boots are by the bed): skin over the painted boots, five toes
AA.props.bare = ['shinL', 'shinR'].map(k => {
  const Lg = AA.spec.leg, lo = -(Lg.size[1] * (1 - (Lg.joint ?? .5))), g = new T.Group(); AA[k].add(g);
  // skin up past the painted boot's fur cuff, toes apart with pale nails, so the feet read bare, not booted (critic R3-10)
  part(g, [Lg.size[0] + .04, .25, Lg.size[2] + .1], [0, lo + .125, -.04], '#7a4c3a');
  for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .07; part(g, [.05, .06, .09], [x, lo + .03, -(Lg.size[2] / 2 + .115)], '#6e4232'); part(g, [.034, .014, .03], [x, lo + .067, -(Lg.size[2] / 2 + .145)], '#d8b4a0'); }
  g.visible = false; return g;
});
const LANTERN_REST = { p: SENTRY.props.lantern.position.clone(), q: SENTRY.props.lantern.quaternion.clone() };
const _hp = new T.Vector3(), _hp2 = new T.Vector3();
const seg2 = (t, a, b) => clamp((t - a) / (b - a));
// the fur over a head is a drape, not a board (the user: 'is it the blanket that sticking up around the general like a
// board?'): a top over the head and four panels hanging out and down past the chin onto the shoulders, the white trim at
// the front hem, a little uneven; the arms come out from under it. One for Aaron and one for the sentry, on their heads.
const makeDrape = a => {
  const g = new T.Group(), hs = a.spec?.head?.size ?? [.5, .5, .5], top = hs[1] + .05, w = Math.max(hs[0], hs[2]) + .14, h = hs[1] + .06; // close over the head to the jaw (a stiff tent his arms punched through: critic R1-12)
  part(g, [w + .04, .07, w + .04], [0, top, 0], '#6e5038');
  const panel = (hx, hz, rx, rz, size, k) => { const hinge = new T.Group(); hinge.position.set(hx, top, hz); hinge.rotation.set(rx, 0, rz); g.add(hinge); part(hinge, size, [0, -size[1] / 2, 0], k ? '#674a33' : '#6e5038'); return hinge; };
  const fr = panel(0, -w / 2, .07, .01, [w, h, .05], 0); part(fr, [w + .01, .07, .06], [0, -h + .035, 0], '#e8e2d6'); // the front, its white hem
  panel(0, w / 2, -.06, -.01, [w, h + .04, .05], 1); panel(-w / 2, 0, .01, -.07, [.05, h - .02, w], 1); panel(w / 2, 0, -.01, .06, [.05, h, w], 0);
  g.visible = false; a.head.add(g); return g;
};
const DRAPE_AA = makeDrape(AA), DRAPE_SENTRY = makeDrape(SENTRY);
// East-Hollow's prayer scroll, held up as Aaron speaks of it (he shook an empty fist: critic R3-33)
const AA_SCROLL = new T.Group(); AA.handR.add(AA_SCROLL); AA_SCROLL.position.set(0, -.12, -.05);
part(AA_SCROLL, [.07, .36, .07], [0, 0, 0], '#ece4ce'); for (const y of [-.2, .2]) part(AA_SCROLL, [.09, .04, .09], [0, y, 0], '#8a6a3a'); part(AA_SCROLL, [.03, .07, .09], [.05, 0, 0], '#b0302a');
AA_SCROLL.visible = false;
const hang = (o, parent, p, r) => { if (o.parent !== parent) parent.add(o); o.position.set(...p); o.rotation.set(...r); };
const AA_RUN = [[Y_BOOTS + 4.4, 95.55, -72.95], [Y_BOOTS + 4.9, 94.3, -71.6], [Y_BOOTS + 5.4, 92.4, -71.5], [Y_BOOTS + 6.0, 90.3, -71.5], [Y_BOOTS + 6.3, 89.9, -70.6], [Y_BOOTS + 8.2, 89.9, -63.1], [Y_BOOTS + 8.6, 90.5, -61.6]];
function directYanDawn(t) {
  SENTRY.props.sword.visible = sentryArmed(t);
  ROOM.visible = true;
  const bare = t > D0 - .2 && t < X('n-stockade', -1);
  for (const g of AA.props.bare) g.visible = bare;
  // ---- the sentry
  const L = SENTRY.props.lantern;
  if (t < Y_RAID_CRY) { if (L.parent !== SENTRY.handL) SENTRY.handL.add(L); L.position.copy(LANTERN_REST.p); L.quaternion.copy(LANTERN_REST.q); }
  else { if (L.parent !== scene) scene.add(L); const u = seg2(t, Y_RAID_CRY, Y_RAID_CRY + .38); L.position.set(95.7, G0 + 8 + 1.1 * (1 - u * u) + .05, -61.3 + .1 * u); L.rotation.set(0, 0, 1.45 * u); }
  SENTRY.userData.faceOverride = t < Y_SEE ? 'sleepy' : t < Y_SEE + 2.6 ? 'curious' : t < Y_RAID_CRY - .2 ? 'surprised' : t < D0 + 1 ? 'dread' : t < Y_BOOTS + 3.4 ? 'shock' : 'sheepish';
  if (t < Y_DAWN - 1.5 || t > Y_ARMS + 9) { /* not on screen */ }
  else if (t < Y_DAWN + 4.2) go(SENTRY, [[Y_DAWN - 1.5, 89.0, -61.5], [Y_DAWN + 3.0, 93.8, -61.5], [Y_DAWN + 4.2, 93.8, -61.5]], t, { y: G0 + 8, armR: [.5, .15], elbowR: .5 });
  else if (t < Y_DAWN + 6.6) { const st = Math.max(0, Math.sin(t * 7)); still(SENTRY, 93.8, -61.5, AE, t, { y: G0 + 8, armR: [1.95, -.35], elbowR: 2.2, armL: [1.95, .35], elbowL: 2.2, headPitch: .12, legL: .3 * st, kneeL: .5 * st }); } // stamps, blows on his hands
  else if (t < Y_SEE - .6) go(SENTRY, [[Y_DAWN + 6.6, 93.8, -61.5], [Y_SEE - .6, 96.2, -61.5]], t, { y: G0 + 8, armR: [.5, .15], elbowR: .5 });
  else if (t < Y_RAID_CRY - .15) { // he turns to the parapet and peers out, a hand over his eyes; at "since when does snow run?" he leans in
    const k = ease(seg2(t, Y_SEE - .6, Y_SEE)), lean = t > Y_SEE + 2.6 ? .3 : .12;
    still(SENTRY, 96.2, -61.5, AE + (AS - AE) * k, t, { y: G0 + 8, armR: [2.55, .55], elbowR: 1.9, lean, headPitch: -.05, headYaw: t > Y_SEE + 3 ? .2 * Math.sin(t * 3) : 0 });
  } else if (t < Y_RAID_CRY + .55) { // the jolt: off his feet, arms flung up
    const u = seg2(t, Y_RAID_CRY - .15, Y_RAID_CRY + .2);
    still(SENTRY, 96.2, -61.5, AS, t, { y: G0 + 8 + .28 * Math.sin(Math.PI * u), armR: [2.7, .7], armL: [2.7, -.7], elbowR: .3, elbowL: .3, lean: -.2, airborne: u < 1 });
  } else if (t < Y_RAID_CRY + 2.05) go(SENTRY, [[Y_RAID_CRY + .55, 96.2, -61.5], [Y_RAID_CRY + 1.8, 90.6, -61.5], [Y_RAID_CRY + 2.05, 89.9, -62.6]], t, { y: G0 + 8, run: true });
  else if (t < Y_RAID_CRY + 2.4) { // the top tread is ice: his feet go out from under him
    const u = seg2(t, Y_RAID_CRY + 2.05, Y_RAID_CRY + 2.4);
    still(SENTRY, 89.9, -62.7, AN, t, { y: G0 + 8 + .35 * Math.sin(Math.PI * u), fly: -1.15 * u, armR: [2.6, .9], armL: [2.6, -.9], legL: .9 * u, legR: .5 * u, airborne: true, skid: true });
  } else if (t < Y_RAID_CRY + 3.6) { // down the stair on his back, feet first, bumping on every tread
    const u = seg2(t, Y_RAID_CRY + 2.4, Y_RAID_CRY + 3.6), z = -62.8 - 8.6 * u, bump = .07 * Math.abs(Math.sin(u * 8 * Math.PI));
    still(SENTRY, 89.9, z, AN, t, { y: stairY(z) + .1 + bump, fly: -.8, armR: [2.8, .9 + .3 * Math.sin(t * 17)], armL: [2.8, -.9], legL: .4, legR: .2, airborne: true, skid: true });
  } else if (t < Y_RAID_CRY + 4.5) { // flat at the bottom, sits up, scrambles to his feet
    const u = seg2(t, Y_RAID_CRY + 3.6, Y_RAID_CRY + 4.5);
    if (u < .35) still(SENTRY, 89.9, -71.5, AN, t, { y: G0, lie: 'back', armR: [1.2, .8], armL: [1.2, -.8], skid: true });
    else still(SENTRY, 89.9, -71.6, AE, t, { y: G0, kneel: 1 - ease((u - .35) / .65), lean: .45, armR: [1.0, .3], armL: [1.0, -.3], skid: true });
  } else if (t < D0 + .55) go(SENTRY, [[Y_RAID_CRY + 4.5, 90.0, -71.7], [D0 - .05, 92.6, -71.5], [D0 + .55, 95.0, -71.6]], t, { y: G0, run: true });
  else if (t < D0 + .95) { const u = seg2(t, D0 + .55, D0 + .95); still(SENTRY, 95.0, -71.6, AE, t, { y: G0 + .25 * Math.sin(Math.PI * u), fly: 1.5 * ease(u), armR: [2.7, .4], armL: [2.7, -.4], airborne: true, skid: true }); } // over the boots
  else if (t < Y_BOOTS + 3.4) { // flat on his face on the rug; through his line he lifts his head and waves at the bed
    const talk = t > Y_WAKE && t < Y_WAKE + 5;
    still(SENTRY, 95.0, -71.6, AE, t, { y: G0, lie: 'front', headPitch: talk ? -.55 : -.1, armR: talk ? [2.9 + .3 * Math.sin(t * 8), .3] : [2.9, .4], armL: [2.9, -.4], skid: true });
  } else { // sits up under the fur Aaron threw at him, and holds up a boot
    still(SENTRY, 95.0, -71.6, AS, t, { y: G0, sitFloor: 1, armR: [2.35, .2], elbowR: .4, armL: [.6, -.4], skid: true });
  }
  // ---- Aaron
  AA.props.bow.visible = t > Y_BOOTS + 3.0;
  AA.userData.faceOverride = t < D0 + .3 ? 'sleepy' : t < TUMBLE ? 'surprised' : t < Y_BOOTS + 1.1 ? 'shock' : t < Y_BOOTS + 4.3 ? 'angry' : t < Y_BOOTS + 9 ? 'pained' : 'determined';
  if (t < D0 + .3) { // asleep, snoring under the fur
    // on the bed, not sunk into its boards (round 4, 2-01)
    still(AA, 97.0, -72.05, AS, t, { y: G0 + .64, lie: 'back', armL: [.25, -.45], armR: [.25, .45], headPitch: -.1 });
  } else if (t < TUMBLE) { // bolt upright in bed
    const k = ease(seg2(t, D0 + .3, D0 + .55));
    still(AA, 97.0, -72.05 - .9 * k, AS, t, { y: G0 + .64, ...(k < .5 ? { lie: 'back' } : { sitFloor: 1 }), armL: [1.0 * k, -.6], armR: [1.0 * k, .6], headYaw: t > D0 + 1 ? .25 * Math.sin(t * 2.2) : 0 });
  } else if (t < TUMBLE + .45) { // over the side, taking the table with him
    const u = seg2(t, TUMBLE, TUMBLE + .45);
    still(AA, 97.0 - 1.45 * u, -72.95, AS, t, { y: G0 + .5 * (1 - u * u) + .3 * Math.sin(Math.PI * u), sitFloor: 1, roll: 1.2 * Math.sin(Math.PI * u), armR: [2.6, .9], armL: [2.6, -.9], airborne: true, skid: true });
  } else if (t < Y_BOOTS + 1.1) { // on the floor with the fur over his head, flailing
    still(AA, 95.55, -72.95, AS, t, { y: G0, sitFloor: 1, armR: [2.3 + .45 * Math.sin(t * 9), .5], armL: [2.3 + .45 * Math.sin(t * 9 + 2), -.5], elbowR: .6, elbowL: .6, skid: true });
  } else if (t < Y_BOOTS + 1.9) { // up off the floor
    const k = ease(seg2(t, Y_BOOTS + 1.1, Y_BOOTS + 1.9));
    still(AA, 95.55, -72.95, AS, t, { y: G0, kneel: 1 - k, sitFloor: k < .15 ? 1 - k / .15 : 0, lean: .3 * (1 - k), armR: [1.1, .4], armL: [1.1, -.4], skid: true });
  } else if (t < Y_BOOTS + 4.4) { // where are my boots? looking everywhere; at the chest he grabs his bow
    const look = Math.sin((t - Y_BOOTS) * 4.2);
    still(AA, 95.55, -72.95, AS + .7 * look, t, { y: G0, headYaw: .6 * look, armR: t < Y_BOOTS + 3 ? [1.3, .7] : [.8, .3], armL: t < Y_BOOTS + 3 ? [1.3, -.7] : [.9, -.2], elbowR: .3, elbowL: .3, lean: .15 });
  } else if (t < Y_BOOTS + 8.6) { const w = walk(AA, AA_RUN)(t); act(AA, w, t, { y: w.x < 91.6 ? stairY(w.z) : G0, run: true }); } // out of the door, across the courtyard, up the stair
  else if (t < Y_ARMS + .3) { // the walk is frozen: he hops from one bare foot to the other
    const h = Math.sin((t - Y_BOOTS) * 11), up = Math.abs(h);
    still(AA, 90.5, -61.6, AE, t, { y: G0 + 8 + .12 * up, legL: h > 0 ? .9 * up : 0, kneeL: h > 0 ? 1.5 * up : 0, legR: h < 0 ? .9 * up : 0, kneeR: h < 0 ? 1.5 * up : 0, armR: [1.4, .9], armL: [1.4, -.9], airborne: up > .3 });
  } else if (t < Y_ARMS + 1.8) go(AA, [[Y_ARMS + .3, 90.5, -61.6], [Y_ARMS + 1.8, YAN.x, YAN.z]], t, { y: G0 + 8, run: true }); // to his post above the gate
  else { // "Every man to the wall!" down to the keep, then a hop at "somebody find my boots"
    const hop = t > Y_ARMS + 4.9 ? Math.abs(Math.sin((t - Y_ARMS) * 11)) : 0;
    still(AA, YAN.x, YAN.z, t < Y_ARMS + 4.8 ? AN : AS, t, { y: G0 + 8 + .1 * hop, armR: t < Y_ARMS + 4.8 ? [2.5, .35] : [1.0, .3], elbowR: .2, headPitch: hop ? .45 : 0, legL: hop * .8, kneeL: hop * 1.3 });
  }
  // ---- the ballista's crew comes up the stair after the horn and runs to the engine
  for (let i = 0; i < 3; i++) {
    const t0 = Y_ARMS + [2.75, 2.2, 2.4][i], dx = [-4.2, -2.1, 3.6][i], sx = i === 2 ? 102.5 : 89.9, wx = i === 2 ? 102.0 : 90.4;
    if (t < t0) continue;
    const w = walk(norths[i], [[t0, sx, -66.2], [t0 + 1.1, sx, -62.6], [t0 + 1.35, wx, -61.5], [t0 + 1.35 + Math.abs(YAN.x + dx - wx) / 4.4, YAN.x + dx, YAN.z]])(t);
    act(norths[i], w, t, { y: stairY(w.z), run: true });
  }
  // ---- the room: the door bursts open, the boots fly, the table goes over, the fur (the bodies were posed above: bring
  // their bones up to date before reading where a head or a hand is)
  AA.updateMatrixWorld(true); SENTRY.updateMatrixWorld(true);
  FUR.visible = true; DRAPE_AA.visible = DRAPE_SENTRY.visible = false;
  const op = t < D0 ? 0 : t < D0 + .14 ? (t - D0) / .14 * 1.85 : 1.85 - .3 * Math.exp(-(t - D0 - .14) * 6) * Math.cos((t - D0 - .14) * 18);
  DOOR.rotation.y = op;
  const kick = ease(seg2(t, D0 + .55, D0 + .85));
  BOOTS[0].position.set(lerp(95.5, 96.6, kick), G0 + .2 * Math.sin(Math.PI * kick), lerp(-72.05, -71.2, kick)); BOOTS[0].rotation.set(0, .4 + 2.2 * kick, 1.5 * kick);
  BOOTS[1].position.set(lerp(95.85, 96.0, kick), G0 + .15 * Math.sin(Math.PI * kick), lerp(-71.75, -72.7, kick)); BOOTS[1].rotation.set(0, -.3 - 1.4 * kick, -1.4 * kick);
  if (t > Y_BOOTS + 3.4) hang(BOOTS[0], SENTRY.handR, [0, -.2, 0], [0, 0, 0]); else if (BOOTS[0].parent !== ROOM) ROOM.add(BOOTS[0]);
  const tip = ease(seg2(t, TUMBLE + .25, TUMBLE + .6));
  TABLE.position.set(94.6 - .37 * tip, G0, -73.6); TABLE.rotation.set(0, 0, 1.5 * tip);
  const jf = seg2(t, TUMBLE + .3, TUMBLE + .85);
  JUG.position.set(94.45 - 1.2 * jf, G0 + .78 * (1 - jf * jf) + .25 * Math.sin(Math.PI * jf), -73.65 + .5 * jf); JUG.rotation.set(0, 0, 1.6 * jf + (t > TUMBLE + .85 ? 0 : 0));
  CANDLE.position.set(94.8 - .6 * jf, G0 + .78 * (1 - jf), -73.5 + .3 * jf); CANDLE.rotation.set(0, 0, 1.57 * jf);
  if (t < D0 + .3) hang(FUR, ROOM, [97.0, G0 + .5 + .42 + .025 * Math.sin(t * 1.7), -73.05], [0, 0, 0]);
  else if (t < TUMBLE) hang(FUR, ROOM, [97.0, G0 + .5 + .22, -72.55], [-.12, 0, 0]);
  else if (t < Y_BOOTS + 1.1) { FUR.visible = false; DRAPE_AA.visible = true; DRAPE_AA.rotation.set(.06 * Math.sin(t * 9), 0, .08 * Math.sin(t * 7)); } // over his head, draped
  else if (t < Y_BOOTS + 3.4) { // flung across onto the sentry's back
    const u = ease(seg2(t, Y_BOOTS + 1.1, Y_BOOTS + 1.55));
    hang(FUR, ROOM, [lerp(95.55, 96.1, u), lerp(G0 + 1.5, G0 + .3, u) + .45 * Math.sin(Math.PI * u), lerp(-72.9, -71.6, u)], [lerp(1.4, 0, u), Math.PI / 2 * u, 0]);
  } else { FUR.visible = false; DRAPE_SENTRY.visible = true; } // he sits up with it draped over his head
}
function directWestmarch(t) {
  const REBUILD_T = X('n-rebuild', -.3);
  const fighting = t < REBUILD_T;
  for (const f of WM_FIRES) { f.visible = fighting; f.userData.update(t, fighting ? 1 : 0); }
  if (fighting) {
    drawArrows(t, ARROWS_WM);
    wmFight.pose(t);
    // "Raise the Hegemon's anchor!": Balin raises it on his word and carries it in the charge; at the breach it passes to
    // the standard-bearer (it appeared 6 s after the line: critic R1-15)
    if (t >= WJ - .6) carry(QI_STANDARD, mariners[2]); else if (t >= X('ba-charge', -.4)) carry(QI_STANDARD, BA); // in his hand as he cries "raise the anchor" (it came after the shot: R3-15)
  } else {
    // Reconstruction triumph: WM_REBUILD rises + supply wagon rolls in + grateful defenders cheer Haldor
    const u = clamp((t - REBUILD_T) / 4.5);
    WM_REBUILD.userData.setProgress(u);
    WAGON.visible = true;
    WAGON.position.set(-34.5, G(-34.5, 4.5), 4.5); WAGON.rotation.y = Math.PI / 2; // parked (it rolled with no horse: critic 3-08)
    // its horse in the shafts, shifting its weight and dipping its head now and then
    still(HORSE_SP, -37.5, 4.5, yawTo(-37.5, 4.5, -40, 4.5), t, { y: G(-37.5, 4.5), headPitch: .15 + .2 * Math.max(0, Math.sin(t * .5)) ** 4 });
    // Haldor and Balin walk through the town as it rises; the guards and the Qi foot cheer them, arms waving
    // (the user: "here Haldor just face the house and swing swords, not moving at all"): the battle is over and his sword is
    // put away; he walks the rising streets pointing out the work to the masons with an open hand, then turns to the
    // people of Westmarch and raises his empty hand to them
    const showing = t > REBUILD_T + 1.6 && t < REBUILD_T + 6.5, greet = t > REBUILD_T + 9.2;
    // walk, stop and point, walk on, turn to the people (he crept 3.6 m in 8.4 s: CHARACTER.md, a stroll is 0.8-1.2 m/s)
    go(HA, [[REBUILD_T + .6, -38.5, 1.8], [REBUILD_T + 2.7, -36.8, .6], [REBUILD_T + 6.4, -36.8, .6], [REBUILD_T + 8.0, -35.6, -.3], [REBUILD_T + 8.6, -35.6, -.3, { yaw: yawTo(-35.6, -.3, -41.8, 1.7) }]], t, {
      ...(showing ? { armR: [1.45 + .12 * Math.sin(t * 1.7), .35], elbowR: .15, look: WM_REBUILD, lookAmt: .7 } : {}),
      ...(greet ? { armR: [2.45 + .3 * Math.sin(t * 5.5), .5], elbowR: .45 + .2 * Math.sin(t * 5.5), headPitch: -.08, look: wmGuards[1], lookAmt: .8 } : {}) });
    if (greet) HA.userData.faceOverride = 'happy'; // eyes open: 'joy' shut them into what read as knocked-out X X eyes (critic R1-26)
    go(BA, [[REBUILD_T + 1.2, -38.6, 2.8], [REBUILD_T + 3.3, -37.8, 4.6], [REBUILD_T + 7.0, -37.8, 4.6], [REBUILD_T + 8.4, -36.6, 5.6], [REBUILD_T + 9.0, -36.6, 5.6, { yaw: yawTo(-36.6, 5.6, -40, 9) }]], t);
    wmGuards.slice(0, 3).forEach((g, i) => { for (const p of [g.props.sword, g.props.shield]) if (p) p.visible = false;
      at(g, -41.8, -.5 + i * 2.2, HA.position.x, HA.position.z, t, { armR: [2.2 + .5 * Math.sin(t * 5 + i * 1.9), .25], elbowR: .2, headPitch: -.1 }); });
    // the Qi mariners, swords put away, are the masons: crouched at the rising walls, setting stones
    mariners.slice(0, 3).forEach((m, i) => { if (m.props.sword) m.props.sword.visible = false; if (m.props.shield) m.props.shield.visible = false;
      const set = Math.max(0, Math.sin(t * 2.6 + i * 2.1));
      // at the foot of the new bastion (x -44.5), facing it, lifting stones onto it (they knelt 4 m off on the open cobbles,
      // facing away from it: critic R3-16)
      at(m, -43.3 - (i % 2) * .2, -1.0 + i * 2.6, -45, -1.0 + i * 2.6, t, { crouch: .25 * (1 - set), lean: .3, armR: [1.0 + 1.0 * set, .1], elbowR: .7 - .4 * set, armL: [1.0 + 1.0 * set, -.1], elbowL: .7 - .4 * set, headPitch: .1 - .3 * set });
      if (!m.userData.stone) { m.userData.stone = part(m.handR, [.34, .26, .3], [-.12, -.08, -.05], '#8a8a86'); }
      m.userData.stone.visible = true; });
  }
}

function stepRank(a, x, z, tx, tz, t, t0, t1, dx = -.8, q = {}, m0 = null, m1 = null, mx = 6.0) {
  if (m0 !== null && t < m1) {
    go(a, [[m0, x + mx, z], [m1, x, z, { yaw: yawTo(x, z, tx, tz) }]], t, q);
    return;
  }
  if (t < t0) at(a, x, z, tx, tz, t, q);
  else if (t < t1) go(a, [[t0, x, z], [t1, x + dx, z, { yaw: yawTo(x + dx, z, tx, tz) }]], t, q);
  else at(a, x + dx, z, tx, tz, t, q);
}

const TREATY_TOSS = X('vi-yield', 11.8);
// the ultimatum at the river is tense: set faces, not grins (all four grinned for 15 s: critic R2-29); Tusker itches
// for a fight, so his is eager
function reedfordFaces(t) {
  if (t < X('ga-reed', -.5) || t >= X('vi-summon', 2.0)) return;
  HA.userData.faceOverride = 'stern'; GA.userData.faceOverride = t >= X('vi-scoff') ? 'determined' : 'stern';
  TU.userData.faceOverride = t >= X('tu-axes', -.3) ? 'fierce' : 'stern'; AA.userData.faceOverride = 'worried';
} // on "Sign the parchment", the end of her 13.3 s line
function directSwamp(t) {
  reedfordFaces(t);
  for (const s of ALLY_BANNERS) s.visible = true;
  // LotR-scale Eight-Realm Coalition marches to Reedford during n-coalition, then steps forward in unison on tu-axes
  const m0 = X('n-coalition', -.4), m1 = X('n-coalition', 5.2); // a quick march of 11.5 m, then the halt
  const s0 = X('tu-axes', 1.2), s1 = X('tu-axes', 2.0);
  const marchK = 1 - Math.pow(1 - clamp((t - m0) / (m1 - m0)), 1.4); // full pace from the start, slowing at the bank
  const stepK = ease(clamp((t - s0) / (s1 - s0)));
  REEDFORD_ARMY.visible = false; // retired: faceless instanced boxes with spears (critic 3-01; CHARACTER.md, WAR_ANIMATION.md); C_COAL is the coalition
  REEDFORD_ARMY.position.set(11.5 * (1 - marchK) - .8 * stepK, 0, 0);

  // Vira & bog archers squarely atop her walkable barge deck (top = G(-56.2, 40) = G0+2 = 6)
  VI_BOTTLE.visible = !(t >= X('vi-yield', -.6) && t < TREATY_TOSS + .6); // her hand holds the treaty then
  const holdUp = t >= X('vi-yield', -.2) && t < TREATY_TOSS + .2, toss = t >= TREATY_TOSS - .25 && t < TREATY_TOSS + .3;
  at(VI, -56.2, 40.0, -50, 40.0, t, { y: G(-56.2, 40.0), armR: toss ? [2.2, .2] : holdUp ? [1.2, .5] : [1.1 + .12 * Math.sin(t * 2.1), .2], elbowR: toss ? .1 : holdUp ? .25 : .6 }); // the parchment out at chest height, clear of her face (round 4, 4-06)
  at(bogs[0], -57.2, 38.6, -50, 40.0, t, { y: G(-57.2, 38.6) });
  at(bogs[1], -57.2, 41.4, -50, 40.0, t, { y: G(-57.2, 41.4) });
  still(FROGS[0], -54.2, 35.5, E, t, { y: G0 });
  still(FROGS[1], -54.2, 44.5, E, t, { y: G0 });

  // Unified eight-realm march to the bank, then intimidating step forward when Tusker raises his giant battleaxe
  const armed = { wristR: [-1.42, .08, -.12], wristL: [-.72, .22, -.18], armL: [1.15, -.32], elbowL: 1.08 };
  stepRank(GA, -49.6, 40.8, -56.2, 40.0, t, s0, s1, -.8, { armR: t > TREATY_TOSS + .8 ? [2.0, .15] : t > X('ga-reed', -.3) ? [1.25, .1] : [.4, .1] }, m0, m1, 11.5);
  stepRank(HA, -48.5, 39.2, -56.2, 40.0, t, s0, s1, -.8, armed, m0 + .2, m1, 11.5);
  stepRank(GE, -48.5, 42.8, -56.2, 40.0, t, s0, s1, -.8, {}, m0 + .3, m1, 11.5);
  stepRank(TU, -47.2, 44.5, -56.2, 40.0, t, s0, s1, -.8, { armR: t > X('tu-axes', -.3) && t < XE('tu-axes') ? [1.7, .3] : [.5, .2] }, m0 + .4, m1, 11.5);
  stepRank(AA, -48.5, 36.6, -56.2, 40.0, t, s0, s1, -.8, {}, m0 + .35, m1, 11.5);
  stepRank(BA, -47.2, 38.2, -56.2, 40.0, t, s0, s1, -.8, armed, m0 + .45, m1, 11.5);
  mariners.forEach((m, i) => stepRank(m, -45.5, 33 + i * 2.6, -56.2, 40.0, t, s0, s1, -.8, armed, m0 + .6 + i * .12, m1, 11.5));
  wardens.forEach((w, i) => stepRank(w, -43.5, 35 + i * 3.0, -56.2, 40.0, t, s0, s1, -.8, {}, m0 + .8 + i * .14, m1, 11.5));
  piglins.forEach((p, i) => stepRank(p, -41.8, 38 + i * 3.2, -56.2, 40.0, t, s0, s1, -.8, {}, m0 + 1.0 + i * .16, m1, 11.5));
  norths.slice(0, 3).forEach((n, i) => stepRank(n, -43.5, 31 + i * 1.4, -56.2, 40.0, t, s0, s1, -.8, {}, m0 + .9 + i * .15, m1, 11.5));
  wmGuards.slice(0, 3).forEach((g, i) => stepRank(g, -41.8, 32 + i * 2.0, -56.2, 40.0, t, s0, s1, -.8, armed, m0 + 1.1 + i * .15, m1, 11.5));

  // "Sign the parchment": Vira holds it up as she says it, then tosses it across the water to Galen, who catches it and
  // raises it (it flew past at waist height, below the frame, from an empty hand: critic R2-06)
  if (t >= X('vi-yield', -.2)) {
    TREATY_SCROLL.visible = true;
    VI.updateMatrixWorld(true); GA.updateMatrixWorld(true);
    const from = VI.handR.getWorldPosition(new T.Vector3()), to = GA.handR.getWorldPosition(new T.Vector3());
    if (t < TREATY_TOSS) TREATY_SCROLL.position.copy(from).add(v(0, .08, 0));
    else if (t < TREATY_TOSS + 1.1) { const k = (t - TREATY_TOSS) / 1.1; TREATY_SCROLL.position.copy(from.lerp(to, k)).add(v(0, .08 + 1.3 * Math.sin(Math.PI * k), 0)); TREATY_SCROLL.rotation.set(0, 0, k * 6.3); }
    else { TREATY_SCROLL.position.copy(to).add(v(0, .08, 0)); TREATY_SCROLL.rotation.set(0, 0, 0); }
  }
}

function directSummit(t) {
  const bx = BLUFF.x, bz = BLUFF.z;
  const B0S = X('n-bluff', -.4), B1S = XE('n-bluff', -.2);
  // Majestic procession ascending Suncrown Bluff terrace across the full n-bluff narration
  const H0k = X('he-hegemon'), proud = t > H0k + 4.0 && t < H0k + 6.6;
  const knees = t < X('ha-five', -1.2) ? ease(clamp((t - (H0k + 6.6)) / .7)) : 1 - ease(clamp((t - X('ha-five', -1.2)) / .7));
  const receive = knees > .5 ? { armL: [1.45, -.12], armR: [1.45, .12], elbowL: .45, elbowR: .45 } : {};
  // the procession (the user: "the 3 people in the episode end walks very unnaturally": they crept 3 m in 8.5 s and
  // stepped up a full block): up the processional way at a stately walk of about 1.1 m/s (CHARACTER.md), over the half
  // step, Haldor a pace ahead and Galen and Balin at his shoulders, each setting off a moment apart
  go(HA, timed(B0S, B0S + 8.4, [[bx - 10.4, bz], [bx - 1.4, bz]], { yaw: yawTo(bx - 1.4, bz, bx + 2.2, bz) }), t, {
    armR: t >= X('ha-five', -.4) && t <= XE('ha-five') ? [2.1, .25] : [.5, .15],
    ...(proud ? { lean: -.1, headPitch: -.16, look: t > H0k + 5.8 ? GA : undefined, lookAmt: .6 } : {}),
    ...(knees > 0 ? { kneel: knees, lean: .15 * knees, headPitch: .2 * knees, ...receive } : {}),
  });
  const cough = t > X('he-hegemon', 5.4) && t < X('he-hegemon', 6.3);
  if (proud) HA.userData.faceOverride = 'stern'; // stiff pride, not a grin (R3-45)
  go(GA, timed(B0S + .45, B0S + 9.2, [[bx - 11.6, bz - 1.3], [bx - 4.8, bz - 1.3], [bx - 2.6, bz - 2.4]], { yaw: yawTo(bx - 2.6, bz - 2.4, bx + 2.2, bz) }), t,
    cough ? { armR: [1.55, .48], elbowR: 1.85, lean: .1, // the fist at his mouth (it hovered by his temple: R3-45)
      headPitch: .16 + .08 * Math.sin(t * 24), look: HA, lookAmt: .7 } : {});
  go(BA, timed(B0S + .75, B0S + 9.5, [[bx - 11.6, bz + 1.3], [bx - 4.8, bz + 1.3], [bx - 2.6, bz + 2.4]], { yaw: yawTo(bx - 2.6, bz + 2.4, bx + 2.2, bz) }), t, {
    look: t >= X('ba-buckle', -.3) ? HA : HE,
    lookAmt: .6,
    armL: t >= X('ba-buckle', -.3) ? [1.0, -.25] : [.3, -.1],
  });
  // story.md 8A, the humility test: the herald brings the Emperor's sacrifice and the leave not to kneel; pride holds
  // Haldor standing tall for a long beat; Galen coughs softly and catches his eye; Haldor drops to both knees for it
  const H0 = X('he-hegemon'), PROUD = H0 + 4.0, COUGH = H0 + 5.4, KNEEL = H0 + 6.6, GIVE = H0 + 8.2, RISE = X('ha-five', -1.2);
  const hk = t < GIVE - .2 ? null : ease(clamp((t - (GIVE - .2)) / .8));
  // the herald from beyond the circle (he stood in it before his entrance: R3-44)
  const herald = hk === null ? [[B0S + 9.4, bx + 8.6, bz - .3], [B1S, bx + 1.0, bz - .3, { yaw: yawTo(bx + 1.0, bz - .3, bx - 1.4, bz) }]]
    : [[GIVE - .2, bx + 1.0, bz - .3], [GIVE + .6, bx + .1, bz - .2, { yaw: yawTo(bx + .1, bz - .2, bx - 1.4, bz) }], [RISE + .5, bx + .1, bz - .2],
      [RISE + 3.0, bx + 1.2, bz - 1.4], [RISE + 3.3, bx + 1.2, bz - 1.4, { yaw: yawTo(bx + 1.2, bz - 1.4, bx + 1.2, bz - 2.8) }], [RISE + 4.2, bx + 1.2, bz - 1.4],
      [RISE + 6.2, bx + 2.4, bz + .6], [RISE + 6.7, bx + 2.4, bz + .6, { yaw: yawTo(bx + 2.4, bz + .6, bx - 1.4, bz) }]];
  const holding = t < GIVE + 1.0 || (t >= RISE && t < RISE + 3.6), hw = t < B0S + 9.4 ? null : go(HE, t < GIVE - .2 ? timed(B0S + 9.4, B0S + 14.6, herald.map(k => [k[1], k[2]]), { yaw: yawTo(bx + 1.0, bz - .3, bx - 1.4, bz) }) : herald, t,
    { ...(holding ? { armR: [1.1, .1], armL: [1.1, -.1], elbowR: .3, elbowL: .3, lean: hk ? .25 * hk : 0 } : { armR: [.12, .05], armL: [.12, -.05], lean: .04 }),
      // waiting for Haldor to kneel he looks from lord to lord (he stood frozen 6 s: critic R3-36)
      ...(t > B0S + 14.6 && t < GIVE - .2 ? { headYaw: .35 * Math.sin(t * .7), headPitch: .06 * Math.sin(t * 1.1) } : {}) });
  HEG_PLATTER.visible = t >= B0S + 9.4; // with the herald (it would hang where his hands last were)
  AA.props.bow.visible = false; if (TU.props.axe) TU.props.axe.visible = false; // weapons put away at the covenant (round 4, 4-14)
  const hands = a => { a.updateMatrixWorld(true); return a.handL.getWorldPosition(new T.Vector3()).add(a.handR.getWorldPosition(new T.Vector3())).multiplyScalar(.5); };
  // hand to hand, never in the air: the herald presents it, Haldor takes it kneeling, gives it back as he rises, the
  // herald lays it on the altar's top (it hung in the air when the herald let go, then sank into the altar: critic 4-02)
  const top = v(ALTAR.position.x, ALTAR.position.y + 1.40, ALTAR.position.z + .5), mix = (a, b, k) => a.lerp(b, ease(clamp(k)));
  let held;
  if (t < GIVE + .6) held = hands(HE);
  else if (t < GIVE + 1.0) held = mix(hands(HE), hands(HA), (t - GIVE - .6) / .4);
  else if (t < RISE) held = hands(HA);
  else if (t < RISE + .5) held = mix(hands(HA), hands(HE), (t - RISE) / .5);
  else if (t < RISE + 3.3) held = hands(HE);
  else held = mix(hands(HE), top.clone(), (t - RISE - 3.3) / .5);
  HEG_PLATTER.position.copy(held).add(t >= RISE + 3.8 ? v(0, 0, 0) : v(0, .06, 0));

  // a deep bow, already going down as "The proud lords bow" starts (they stood near upright in it: critic round 4, 4-07)
  const bowK = ease(clamp((t - X('he-hegemon', 9.0)) / .8)) * (1 - ease(clamp((t - X('ha-five', -.5)) / .6)));
  const bowHead = bowK > 0 ? { lean: .85 * bowK, headPitch: .6 * bowK, armR: [.12, .06], armL: [.12, -.06] } : {};
  go(GE, timed(B0S + 3.5, B0S + 6.8, [[bx + 5.0, bz - 4.4], [bx + 1.8, bz - 4.4]], { yaw: yawTo(bx + 1.8, bz - 4.4, bx - 1.4, bz) }), t, bowHead);
  go(TU, timed(B0S + 4.2, B0S + 7.4, [[bx + 6.4, bz - 3.8], [bx + 3.5, bz - 3.8]], { yaw: yawTo(bx + 3.5, bz - 3.8, bx - 1.4, bz) }), t, bowHead);
  go(AA, timed(B0S + 4.8, B0S + 8.1, [[bx + 5.0, bz + 4.4], [bx + 1.8, bz + 4.4]], { yaw: yawTo(bx + 1.8, bz + 4.4, bx - 1.4, bz) }), t, bowHead);
  wmGuards.slice(0, 2).forEach((g, i) => go(g, timed(B0S + 6.0 + i * .8, B0S + 8.9 + i * .8, [[bx + 6.6, bz + 3.4 + i * 2.0], [bx + 4.0, bz + 3.4 + i * 2.0]], { yaw: yawTo(bx + 4.0, bz + 3.4 + i * 2.0, bx - 1.4, bz) }), t, bowHead));
  // an honour guard of Qi mariners lines the processional way, facing it (not standing in the walkers' lanes)
  mariners.slice(0, 4).forEach((m, i) => { for (const k of ['sword', 'shield']) if (m.props[k]) m.props[k].visible = false; const x = bx - (i % 2 ? 6.0 : 7.4), z = bz + (i < 2 ? -2.7 : 2.7); at(m, x, z, x, bz, t, { headYaw: .18 * Math.sin(t * .45 + i * 1.7), lean: .02 * Math.sin(t * .6 + i) }); });
}

// the feast's gold cups: the toasts were drunk from empty fists (critic 4-05)
const CUPS = [HA, BA].map(a => { const c = new T.Group(); part(c, [.11, .15, .11], [0, .02, -.04], '#e0b43a', { metalness: .85, roughness: .25 }); part(c, [.13, .02, .13], [0, .095, -.04], '#f0c850', { metalness: .9, roughness: .2 }); warmGold(c); c.visible = false; a.handR.add(c); return c; });
function directFeast(t) {
  for (const c of CUPS) c.visible = true;
  if (YO.props.cleaver) YO.props.cleaver.visible = false; // a chef's cleaver has no place at the goblet (critic 4-01)
  BANQUET.visible = true;
  FEAST_GOBLET.visible = true;
  // a toast every few seconds (up, a drink, down), a laugh between; Balin raises his cup back
  const beat = (t, period, len, off = 0) => { const u = ((t + off) % period) / len; return u < 1 ? Math.sin(Math.PI * u) : 0; };
  const toast = beat(t, 4.6, 1.8), laugh = beat(t, 4.6, 1.1, 2.4);
  still(HA, PORT.throneX, PORT.throneZ + .5, yawTo(PORT.throneX, PORT.throneZ, 90, 31), t, {
    y: QI_DAIS_Y, sit: true, seat: QI_DAIS_Y + .55,
    armR: [.75 + 1.25 * toast, .22], elbowR: .9 - .4 * toast,
    headPitch: -.06 - .22 * laugh + .05 * toast, headYaw: .12 * Math.sin(t * .7), lean: -.08 * laugh,
  });
  const toastB = beat(t, 4.6, 1.6, 3.6);
  at(BA, 88.0, 27.6, 90, 31, t, { armR: [.55 + 1.0 * toastB, .15], elbowR: .85 - .3 * toastB, headYaw: .2 * Math.sin(t * .5 + 1), headPitch: -.1 * toastB });

  const F0 = X('n-feast', -.4), F1 = X('ga-crack', -.2), FN0 = X('n-next', -.2), FN1 = XE('n-next', 1.4);
  // at the goblet each has his own business: Yorick's hand goes out over it, Slythe looks back at the throne, Kaelen
  // keeps watch on the hall
  const atGoblet = i => {
    const k = clamp((t - FN0 - 5.0) / .8);
    return i === 0 ? { lean: .25, armR: [1.1 * k + .3, .1], elbowR: .5 - .3 * k, headPitch: .25 }
      : i === 1 ? { lean: .1, headYaw: 1.0 * k * Math.min(1, 1.5 * beat(t, 3.4, 2.2)), armL: [.4, -.1] }
      : { headYaw: .5 * Math.sin(t * .9), lean: .05, armR: [.35, .12] };
  };
  const huddle = [92.1, 29.15], whisper = (a, i) => {
    // standing in the huddle: heads turned in to each other and now and then to the throne, a hand that talks
    const glance = beat(t, 5.2, 1.4, i * 1.7), talk = beat(t, 2.6, 1.2, i * .9);
    return { headYaw: .5 * glance * (i === 1 ? -1 : 1) + .12 * Math.sin(t * .8 + i), lean: .14 + .04 * Math.sin(t * .6 + i), armR: [.45 + .55 * talk, .15], elbowR: .8 + .5 * talk, headPitch: .08 };
  };
  // three lanes in an open arc, in and on to the goblet, that never cross (they walked into each other and froze in a
  // clump at the table for 8 s: critic round 2, 4-01)
  // (round 3: Kaelen's lane crossed a 1 m drop off the hall floor and Slythe stood with his back to the lens: R3-01)
  const trio = [[YO, [97.8, 29.1], [93.35, 29.15], [91.2, 31.75], 0], [SL, [97.4, 27.6], [93.0, 28.0], [91.55, 30.55], 1], [KA, [98.2, 30.6], [93.0, 30.3], [91.75, 33.25], 2]];
  // to the goblet before the closing words come up (Yorick reached only under them): Kaelen, the north lane, first, so
  // the lanes stay a body apart
  const setOff = [.4, .8, 0].map(d => d - 1.4); // under way during "Next time" (they stalled in a knot: round 4, 4-03)
  for (const [a, from, spot, gob, i] of trio) {
    const in0 = F0 + 1.0 + i * 1.2, in1 = in0 + Math.hypot(spot[0] - from[0], spot[1] - from[1]) / 1.0;
    const on0 = FN0 + 2.6 + setOff[i], on1 = on0 + Math.hypot(gob[0] - spot[0], gob[1] - spot[1]) / 1.0;
    const w = go(a, [[in0, ...from], [in1, ...spot], [in1 + .6, ...spot, { yaw: yawTo(...spot, ...huddle) }], [on0, ...spot], [on1, ...gob], [on1 + .6, ...gob, { yaw: i === 0 ? yawTo(...gob, 90.35, 31.6) : i === 1 ? yawTo(...gob, 89.0, 31.4) : yawTo(...gob, 89.6, 34.6) }]], t,
      t > in1 + .3 && t < on0 ? whisper(a, i) : t > on1 + .3 ? atGoblet(i) : {});
  }
  // Aging Galen watches the three creeping palace shadows with live eye-gaze tracking
  const [gx, gy] = gazeForTarget(GA, headPos(SL, _canyonGaze));
  at(GA, 87.2, 35.8, 92.2, 27.2, t, { lean: .16, headPitch: .14, armR: [.85, -.15], elbowR: .9, gazeX: gx, gazeY: gy });
}

// ------------------------------------------------------------------ camera shots (fov >= 36 near tall headgear)
const mv = (p0, p1, l0, l1, f0 = 44, f1 = f0) => (t, k) => {
  const e = ease(k);
  return { pos: v(lerp(p0[0], p1[0], e), lerp(p0[1], p1[1], e), lerp(p0[2], p1[2], e)), look: v(lerp(l0[0], l1[0], e), lerp(l0[1], l1[1], e), lerp(l0[2], l1[2], e)), fov: lerp(f0, f1, e) };
};
const fx = (p, l, f = 40) => () => ({ pos: v(...p), look: v(...l), fov: f });
// a close shot framed from the head's real top, whatever it wears (the bounding box of the head and all on it): the top
// of a crown, a hood or a witch's hat sits at three quarters of the half-height, under the letterbox (0.89), and the
// shoulders show below; the lens widens when the headgear is tall (a list of prop names missed Vira's hat, and the
// framing check found 46 heads cut: check-film-framing.mjs, round 5)
const _frBox = new T.Box3();
const fr = (a, d = 2.8, side = .45, dy = .08, fov = 38) => () => {
  const h = headPos(a, new T.Vector3());
  const y = a.rotation.y, r = v(Math.cos(y), 0, -Math.sin(y)), f = v(-Math.sin(y), 0, -Math.cos(y));
  a.updateMatrixWorld(true); _frBox.setFromObject(a.head, true);
  const top = _frBox.isEmpty() ? h.y + .45 : _frBox.max.y + .08, low = (_frBox.isEmpty() ? h.y - .3 : _frBox.min.y) - .3;
  let H = d * Math.tan(T.MathUtils.degToRad(Math.max(fov, 42)) / 2);
  H = Math.max(H, (top - low) / 1.35); // from the shoulders (-0.6) to the top (0.75)
  const lookY = Math.min(h.y - .06, top - .75 * H);
  return { pos: h.clone().addScaledVector(f, d).addScaledVector(r, side).add(v(0, dy, 0)), look: v(h.x, lookY, h.z), fov: T.MathUtils.radToDeg(2 * Math.atan(H / d)) };
};
// the camera rides the ground under its subject (G), not the subject's own height: a galloping horse bobs every stride,
// and a camera bolted to it shook the whole picture (the user saw flicker in every riding shot; CAMERA_SHOTS.md §4)
const track = (a, off, lookOff = [0, 1.15, 0], fov = 42) => () => {
  const gy = G(a.position.x, a.position.z);
  return { pos: v(a.position.x + off[0], gy + off[1], a.position.z + off[2]), look: v(a.position.x + lookOff[0], gy + lookOff[1], a.position.z + lookOff[2]), fov };
};
const fxr = (p, l, f = 40, roll = 0) => () => ({ pos: v(...p), look: v(...l), fov: f, roll });
/** Two fighters of a battle, side-on at their places at time t0 (side: which side of the line between them). */
const two = (F, a, b, t0, { dist = 3.6, side = 1, up = .7, lift = 1.15, fov = 48, along = 0, roll = 0 } = {}) => {
  let c = null;
  return () => {
    if (!c) {
      const pa = F.place(nm(a), t0), pb = F.place(nm(b), t0);
      const dx = pb.x - pa.x, dz = pb.z - pa.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
      const mx = (pa.x + pb.x) / 2, mz = (pa.z + pb.z) / 2, my = Math.min(G(pa.x, pa.z), G(pb.x, pb.z));
      c = { pos: v(mx - uz * side * dist + ux * along, my + up, mz + ux * side * dist + uz * along), look: v(mx, my + lift, mz) };
    }
    return { pos: c.pos.clone(), look: c.look.clone(), fov, roll };
  };
};
const shot = (atT, sceneName, name, cam, extra = {}) => ({ at: atT, scene: sceneName, name, cam: keyed(cam), ...extra });

// Ch. III: over Galen's shoulder along his arrow to the riders; dynamic side-tracking arrowCam to the buckle impact; and the dented buckle close
const AIM_DIR = (() => { const dx = AIM[0] - ARCHER[0], dz = AIM[1] - ARCHER[1], d = Math.hypot(dx, dz); return [dx / d, dz / d]; })();
// from behind Galen on the ledge, above his string shoulder and tilted down: him crouched behind the slabs in the
// lower frame and, beyond the notch, the north spur with Haldor galloping in (the speaker of the boast stays in view)
// Galen in profile from the canyon side: the bow arm out west, the draw to the chin, the arrow leaving across the frame
// (from behind and above, his hat and back hid the draw and the aim: critic R1-13; ARCHERY.md "Shots")
const overShoulder = mv([-8.8, 8.8, -37.4], [-8.6, 8.8, -37.6], [-5.8, 8.4, -39.0], [-5.8, 8.4, -39.0], 44); // scouted: 0% blocked (scout-camera.mjs)
// ARCHERY.md + CAMERA_SHOTS.md: front three-quarter on Haldor as the arrow comes down off the cliff into his buckle
const galenArrowCam = (t, k) => {
  const f = ease(clamp((t - RELEASE) / (FLIGHT + .9)));
  return { pos: v(lerp(-7.8, -8.4, f), lerp(G0 + 1.9, G0 + 1.7, f), lerp(-33.2, -33.6, f)), look: v(lerp(-12.6, -11.0, f), lerp(G0 + 1.9, G0 + 1.2, f), -36.0), fov: lerp(52, 48, f) };
};
const buckleCam = () => { const b = HA.props.dentedBuckle.getWorldPosition(new T.Vector3()); return { pos: b.clone().add(v(.8, .9, 1.0)), look: b, fov: 34 }; };
const shots = [
  // I · Empty Seals & Florin's Retirement
  shot(0, 'east', 'East-Hollow Keep', mv([EAST.x + 2, G0 + 3.2, EAST.z + 11], [EAST.x - 1, G0 + 2.4, EAST.z + 6], [EAST.x, G0 + 1.4, EAST.z - 2.6], [EAST.x, G0 + 1.5, EAST.z - 2.6], 44)),
  shot(X('n-east', 4.4), 'east', 'The messenger rides out', mv([EAST.x + 7, G0 + 2.0, EAST.z + 6.5], [EAST.x + 6.5, G0 + 2.2, EAST.z + 9], [EAST.x + .2, G0 + 1.4, EAST.z + 3.5], [EAST.x + .2, G0 + 1.4, EAST.z + 14], 46)),
  shot(MSG_RIDE + 2.8, 'east', 'Nobody looks up', fx([EAST.x - 3, G0 + 1.8, EAST.z + 12], [EAST.x - 4, G0 + 1.4, EAST.z + 4], 46)),
  // three shots, not 9.6 s on his face (critic R3-24): Ilian with a returned decree, the pile of them, the empty hall
  shot(X('il-seal', -.3), 'east', 'Ignored seals', fr(IL, 2.8, .4, .12, 44)),
  shot(X('il-seal', 3.3), 'east', 'Decrees come back unopened', fx([EAST.x + 2.1, G(EAST.x + 1.1, EAST.z - 2.4) + 1.5, EAST.z - 3.5], [EAST.x + .9, G(EAST.x + 1.1, EAST.z - 2.4) + .6, EAST.z - 2.3], 44)), // past the stool to Ilian (beside his head, it filled 72%: framing check)
  shot(X('il-seal', 6.4), 'east', 'An emperor alone', fx([EAST.x + .3, G0 + 2.3, EAST.z + 1.4], [EAST.x, G0 + 1.2, EAST.z - 2.6], 52)),
  // the 15.9 s take that followed his back for 12 s is three (critic R1-17; scouted, 0% blocked): the chest of
  // emeralds, Florin walking off toward the lens with the camera keeping ahead of him, then the wide of the quay
  shot(X('fl-retire', -.3), 'port', 'Florin’s emeralds', fx([101.8, 6.2, 36.6], [99.8, 5.1, 33.6], 50)), // over the stack of chests to Florin's face (his head was cut, one chest: R3-25)
  shot(X('fl-retire', 3.7), 'port', 'Florin retires', () => { const p = FL.position, gy = G(p.x, p.z); return { pos: v(p.x, gy + 1.7, p.z + 3.4), look: v(p.x, gy + 1.4, p.z), fov: 44 }; }),
  shot(X('fl-retire', 9.2), 'port', 'Florin locks emeralds and retires', mv([103.2, G0 + 3.0, 38.0], [103.6, G0 + 2.8, 43.5], [99.8, G0 + 1.5, 33.8], [99.8, G0 + 1.6, 48.5], 42)),

  // II · The Mad Duke, Exile & The Double Coup
  shot(X('n-xander', -.4), 'coup', 'Duke Xander’s terror', mv([93.4, G0 + 3.2, 31.0], [92.4, G0 + 2.8, 31.0], [86.0, QI_DAIS_Y + 1.0, 31.0], [86.4, QI_DAIS_Y + .9, 31.0], 44)),
  shot(KNEEL_T - .3, 'coup', 'A knight rewarded', fx([88.0, G0 + 2.6, 26.2], [86.8, QI_DAIS_Y + .3, 31.0], 42)),
  shot(HAUL - .2, 'coup', 'Hauled to the block', mv([94.0, G0 + 2.6, 28.0], [94.4, G0 + 2.4, 29.0], [89.0, G0 + 1.3, 31.0], [92.0, G0 + 1.3, 31.0], 46)),
  shot(X('xa-decree', -.2), 'coup', 'Half stipend, no relief!', fx([89.6, G0 + 2.7, 27.6], [PORT.throneX + 1.6, QI_DAIS_Y + 1.2, 31.2], 40)),
  shot(MELON_T - .1, 'coup', 'The rotten melon', fx([85.0, QI_DAIS_Y + 2.2, 28.6], [89.0, G0 + 1.0, 31.2], 46)),
  shot(X('ba-warn', -.3), 'coup', 'Balin and Haldor flee to Jura', () => { const p = HA.position, gy = G(p.x, p.z); return { pos: v(p.x - 1.6, gy + 5.4, p.z - 6.2), look: v(p.x, gy + 1.2, p.z + .4), fov: 46 }; } /* above the street posts and crates */),
  // travelling with them, ahead, their faces toward the lens; then round the corner onto the west road (a fixed camera
  // watched them walk out of frame and held 4-5 s on an empty wall: critic R2-16); scouted
  shot(X('ga-flee', -.3), 'coup', 'Galen spirits Prince Jasper to Luvale', () => { const p = GA.position; return { pos: v(p.x - 3.6, p.y + 1.9, p.z + .8), look: v(p.x + .4, p.y + 1.4, p.z + .4), fov: 46 }; }),
  shot(X('ga-flee', 5.3), 'coup', 'Round the corner to the west road', () => { const p = GA.position; return { pos: v(p.x + .4, p.y + 2.0, p.z + 3.6), look: v(p.x + .2, p.y + 1.4, p.z), fov: 46 }; }),
  shot(X('n-coup', -.3), 'coup', 'The captains burst in', mv([85.9, QI_DAIS_Y + 1.5, 29.0], [86.3, QI_DAIS_Y + 1.4, 29.3], [91.5, G0 + 1.6, 31.0], [90.8, G0 + 1.6, 31.0], 50)),
  shot(C0 + 1.9, 'coup', 'Xander cornered', mv([94.6, G0 + 2.8, 31.0], [93.4, G0 + 2.5, 31.0], [88.4, G0 + 1.5, 31.2], [88.4, G0 + 1.5, 31.2], 42)),
  shot(C0 + 3.2, 'coup', 'Wylan strikes Xander down', two(coup1, WY, XA, COUP_T1, { dist: 3.2, side: 1, up: .6, fov: 48 })),
  shot(C0 + 5.6, 'coup', 'Wylan crowned, months later', mv([92.0, G0 + 3.2, 27.4], [90.6, G0 + 3.0, 28.2], [88.0, G0 + 1.6, 31.0], [84.4, QI_DAIS_Y + 1.3, 31.4], 46)),
  shot(COUP_T2 - 1.1, 'coup', 'The nobles cut Wylan down', two(coup2, nb2, WY, COUP_T2, { dist: 3.2, side: -1, up: 1.7, lift: 1.3, fov: 50 })),
  shot(COUP_EMPTY - .3, 'coup', 'No ruler at all', mv([91.0, G0 + 4.2, 35.6], [90.0, G0 + 3.8, 35.2], [86.2, QI_DAIS_Y + .8, 31.0], [87.6, G0 + 1.2, 30.6], 46)),

  // III · The Arrow & the Golden Buckle (story.md 3A-3C; HORSE_RIDING.md + ARCHERY.md + CAMERA_SHOTS.md)
  // back and up: Jasper and Galen in front and the whole column marching behind them (it framed only the two: R3-07)
  shot(X('n-race', -.4), 'canyon', 'Luvale marches behind Jasper', mv([-61.0, G0 + 4.6, 6.5], [-58.5, G0 + 4.2, 6.0], [-66.0, G0 + 1.4, -3.6], [-62.5, G0 + 1.4, -3.6], 52)),
  shot(RACE_P1 - .1, 'canyon', 'Spurred hard from Jura', track(HORSE_HA, [-1.0, 1.4, -6.5], [1.5, 1.4, 0], 44)),
  shot(RACE_P1 + 2.8, 'canyon', 'Hooves', track(HORSE_BA, [2.0, .95, -2.8], [-.4, 1.15, 0], 54)),
  shot(RACE_P1 + 4.4, 'canyon', 'Toward the canyon', track(HORSE_HA, [7.5, 1.0, -3.0], [0, 1.5, 0], 46)),
  shot(X('ga-bow', -.3), 'canyon', 'Galen and Prince Jasper', mv([-55.2, G0 + 2.0, -.2], [-55.6, G0 + 1.95, -.6], [-58.6, G0 + 1.8, -3.6], [-58.6, G0 + 1.8, -3.7], 42)),
  shot(BORROW - 1.2, 'canyon', 'Let me borrow a bow', mv([-54.5, 5.9, -4.0], [-54.7, 5.9, -3.9], [-57.7, 5.5, -4.2], [-57.7, 5.5, -4.2], 44)), // scouted: both faces and the bow handed down (it framed their backs: R1-35)
  shot(GA_MOUNT - .4, 'canyon', 'Galen rides off to block the Jura road', mv([-52.0, G0 + 2.6, 1.0], [-51.2, G0 + 2.8, .4], [-57.8, G0 + 1.6, -5.0], [-44.0, G0 + 2.2, -16.0], 48, 44)),
  shot(X('ha-hit', -.3), 'canyon', 'Eat dust, cousin!', track(HORSE_HA, [1.5, 1.7, -5.0], [0, 1.9, 0], 44)),
  shot(X('ha-hit', 1.6), 'canyon', 'Galen waits behind the slabs', overShoulder),
  shot(RELEASE - .03, 'canyon', 'The arrow strikes the buckle', galenArrowCam),
  shot(SHOT_HIT + .9, 'canyon', 'Haldor down, Galen on the cliff', fx([-17.5, G0 + 3.6, -33.0], [-8.5, G0 + 2.2, -37.8], 52)),
  shot(X('n-buckle', .9), 'canyon', 'Three-pound gold buckle', buckleCam),
  shot(BA_DOWN + .4, 'canyon', 'Balin runs to him', fx([-14.8, G0 + 1.0, -37.6], [-9.2, G0 + 1.1, -35.2], 52)),
  // from his side, his face in profile as he "dies", Balin kneeling beyond (from his head end it looked down at the back of
  // his head: framing check, round 5)
  shot(X('ha-dying', -.2), 'canyon', 'Fake dying', fx([-9.2, G0 + 2.1, -33.2], [-10.4, G0 + .5, -36.2], 46)),
  shot(X('ha-dying', 3.2), 'canyon', 'Galen lowers his bow', fx([-15.0, G0 + 1.4, -35.0], [-6.0, G0 + 3.6, -38.6], 50)),
  shot(X('ja-tea', -.3), 'canyon', 'Victory tea at Jasper’s camp', mv([-56.7, 5.8, 2.4], [-56.9, 5.7, 2.2], [-56.7, 5.2, -1.2], [-56.8, 5.2, -1.1], 44)), // scouted: 0% blocked
  shot(X('ja-tea', 3.0), 'canyon', 'Victory tea', mv([-52.9, 6.2, 1.2], [-53.2, 6.1, 1.0], [-56.7, 5.2, -1.2], [-56.8, 5.2, -1.1], 44)), // scouted: 0% blocked (a close shot of Jasper was 36-41%)
  // from the south-east, in front of him: Haldor sitting up and spitting, Balin kneeling at his side (from the west it
  // showed the backs of both heads: critic R3-29)
  shot(X('ha-jam', -.3), 'canyon', 'Berry jam!', fx([-8.2, G0 + 1.6, -38.6], [-10.3, G0 + .9, -36.3], 48)),
  shot(GALLOP_OFF - .1, 'canyon', 'Hooded in burlap, west up the canyon', track(HORSE_SP, [.6, 1.4, 6.4], [-.6, 1.3, 0], 46)),
  shot(NIGHT0 - .05, 'postern', 'All night round Luvale’s campfires', () => { const p = HORSE_SP.position; return { pos: v(p.x - 1.6, G0 + 2.7, p.z - 5.6), look: v(p.x + 1.4, G0 + 1.9, p.z + 6), fov: 50 }; }, { dissolve: .6 }),
  // from outside, looking in: the riders arriving, the portcullis lifting, the elders' faces and lanterns behind it (from
  // inside it showed their backs: critic R3-09)
  shot(NIGHT0 + 1.9, 'postern', 'The postern lifts before dawn', fx([95.6, G0 + 2.6, 10.6], [92.0, G0 + 2.0, 18.0], 50)),

  // IV · The Buckle Grudge & Father Galen
  shot(TB - .4, 'canyon', 'Haldor charges the escort', fx([38.8, G0 + 2.6, -24.6], [28.0, G0 + 1.0, -28.4], 46)),
  shot(TB + .9, 'canyon', 'The escort smashed', fx([27.4, G0 + 1.6, -33.2], [30.4, G0 + 1.5, -28.4], 50)),
  // outside the cage door, south-east: Galen facing the door as Balin draws the bolt, no bars between (from the west it
  // looked through the bars and cut Haldor's crown: critic R3-30; Haldor's horse filled it from the east: R1-11)
  shot(TANGFU, 'canyon', 'Unbolted at Tangfu', fx([34.4, G0 + 2.4, -22.6], [31.6, G0 + 1.7, -25.0], 48)),
  shot(TB + 2.3, 'canyon', 'Galen taken', fx([32.0, G0 + 2.2, -35.0], [36.0, G0 + 1.4, -30.4], 44)),
  shot(THRONE_HALL - .3, 'throne', 'Galen dragged before the dais', mv([85.8, QI_DAIS_Y + 1.6, 28.8], [86.2, QI_DAIS_Y + 1.4, 29.4], [92.0, G0 + 1.5, 31.2], [90.0, G0 + 1.5, 31.2], 46)),
  shot(X('ha-pickle', -.3), 'throne', 'Pickle him in sea brine!', fx([87.8, G0 + 3.1, 34.4], [85.8, QI_DAIS_Y + 1.1, 31.2], 38)),
  shot(X('ba-plea', -.3), 'throne', 'Sir Balin pleads', fx([86.1, 6.5, 28.2], [88.3, 6.0, 29.8], 46)), // scouted: his face as he pleads (28 s behind his back before: critic R2-12)
  shot(X('ha-why', -.2), 'throne', 'He shot ME!', fx([88.2, G0 + 3.0, 34.4], [85.6, QI_DAIS_Y + 1.1, 31.2], 38)),
  shot(X('ba-five', -.2), 'throne', 'Five ways better', fx([89.6, 6.8, 27.2], [86.8, 5.8, 30.6], 44)), // scouted: over his shoulder to Haldor at the throne
  shot(X('ga-six', -.2), 'throne', 'Six, actually', fr(GA, 2.5, -.4, .06, 42)),
  shot(X('ga-six', 3.0), 'throne', 'Haldor’s double take', fr(HA, 2.8, .5, .1, 44)), // the punchline lands on him (6 s on Galen: R3-40)
  shot(X('ha-father', 3.3), 'throne', 'Father Galen! (Haldor)', fx([90.4, 6.7, 29.2], [88.2, 6.55, 31.2], 44)), // scouted: 0% blocked through the shot
  shot(X('ha-father', -.3), 'throne', 'Father Galen!', mv([90.4, G0 + 3.2, 36.2], [91.8, G0 + 2.7, 36.0], [86.0, QI_DAIS_Y + .9, 31.2], [88.6, G0 + 1.5, 31.2], 46)),

  // V · Salt, Iron & "Honor the Emperor"
  shot(X('n-salt', -.4), 'strategy', 'Salt pans and iron forges', mv([80, G0 + 13, 17], [81.5, G0 + 12, 15], [87, G0 + 1.2, 6], [87, G0 + 1.2, 4.5], 50)), // high over the chimney (it hid Galen: R1-11)
  shot(X('n-salt', 4.2), 'strategy', 'Smiths at the forges', mv([86.0, G0 + 2.1, 18.2], [85.6, G0 + 2.0, 17.8], [84.2, G0 + 1.3, 13.8], [84.6, G0 + 1.3, 13.8], 50)), // the smiths at work (one 8.6 s shot over the pans: R3-41)
  // two shots of the drill (one held 10.9 s: critic R3-11): toward the squad as it marches on Haldor, then from behind it
  // as it halts, faces about and marches back
  shot(X('n-salt', 8.2), 'strategy', 'Citizen-soldier drill', mv([93.6, G0 + 2.1, 42.6], [93.4, G0 + 2.0, 43.0], [88.2, G0 + 1.3, 50.0], [88.0, G0 + 1.3, 49.0], 50)),
  shot(X('n-salt', 13.2), 'strategy', 'About face!', mv([92.6, G0 + 4.2, 58.4], [92.0, G0 + 3.6, 55.6], [88.0, G0 + 1.2, 47.6], [88.2, G0 + 1.2, 47.2], 46)),
  shot(X('ha-emperor', -.3), 'strategy', 'Why not claim the Crown?', fx([91.2, G0 + 3.0, 35.5], [88.4, G0 + 2.0, 31.0], 40)),
  shot(X('ga-bare', -.2), 'strategy', 'A bare crown breeds knives', fx([87.5, G0 + 3.0, 27.2], [90.2, G0 + 2.0, 31.0], 40)),
  shot(X('ha-how', -.2), 'strategy', 'How do we lead?', fx([91.0, G0 + 2.8, 34.8], [87.4, G0 + 2.1, 31.0], 38)),
  shot(X('ga-honor', -.2), 'strategy', 'Honor the Emperor, Repel Raiders', mv([89.2, G0 + 3.3, 26.8], [89.2, G0 + 3.0, 35.2], [91.5, G0 + 2.3, 31.0], [91.2, G0 + 2.4, 31.0], 48)),
  shot(X('ha-hat', -.2), 'strategy', 'Ilian keeps the hat!', fx([91.2, G0 + 2.8, 34.8], [87.4, G0 + 2.1, 31.0], 40)),

  // VI · Fire on Two Frontiers: Yan & Westmarch (CAMERA_SHOTS.md: 1.5-2.5 s pace, impactCam shake, 2-4f hit-stop, knockbacks in frame)
  shot(X('aa-help', -.4), 'yan', 'The raiders storm Yan', mv([113, G0 + 4.2, -40.0], [111.5, G0 + 4.4, -40.6], [96, G0 + 5, -60.5], [94, G0 + 5, -60.5], 54)), // the wall's length, waves running at it, ladders, bolts raining
  shot(X('aa-help', 3.0), 'yan', 'Yan besieged in snow', mv([99.5, YAN.y + 2.2, -57.5], [98.2, YAN.y + 2.0, -56.8], [YAN.x + 1.2, YAN.y + 1.4, YAN.z], [YAN.x + .6, YAN.y + 1.3, YAN.z], 40)),
  shot(X('aa-help', 4.6), 'yan', 'Over the wall', mv([77.5, G0 + 9.9, -65.0], [77.2, G0 + 9.85, -64.8], [77.3, G0 + 9.25, -61.2], [77.1, G0 + 9.25, -61.3], 36)), // side-on from inside the city: the raider over the ladder top into the spearman // a raider comes up the ladder into a Yan spear
  // the bolt-thrower from the side, so it reads: the crank winds the arms back, the bolt lies loaded, the arms snap (its release every 1.38 s)
  shot(X('aa-help', 6.2), 'yan', 'The ballista looses', (() => { const yw = YAN_BALLISTA.root.rotation.y, dx = Math.sin(yw), dz = Math.cos(yw), [bx, by, bz] = BALLISTA_AT; return mv([bx - dx * 2.4 - dz * .9, by + 3.3, bz - dz * 2.4 + dx * .9], [bx - dx * 2.0 - dz * .8, by + 3.1, bz - dz * 2.0 + dx * .8], [bx + dx * 5, by - .6, bz + dz * 5], [bx + dx * 6, by - 1.2, bz + dz * 6], 52); })()), // high over the crew's heads, along the bolt's line down to the raiders
  // Battle 1 · Yan Snow Siege (8 kinetic shots, mean ~1.62 s)
  shot(YI - .05, 'yan', 'The charge hits the line', mv([92.5, G0 + 1.4, -59.0], [91.8, G0 + 1.5, -58.6], [89.2, G0 + 1.4, -52.8], [91.0, G0 + 1.6, -53.4], 58)),
  shot(YI + 1.40, 'yan', 'Haldor leaps into the chief', mv([94.2, G0 + .45, -57.2], [93.2, G0 + .95, -56.6], [91.4, G0 + 1.8, -54.5], [91.6, G0 + 1.3, -54.5], 56), { lens: { fstop: 2.6, focus: HA } }),
  shot(YI + 2.35, 'yan', 'The wedges split them', mv([84, G0 + 11, -48.5], [85, G0 + 10.5, -48.5], [94.5, G0, -48.5], [95, G0, -48.5], 54)), // the two squads drive through as wedges and the Rong come apart in three knots
  shot(YI + 3.05, 'yan', 'Duel in the blizzard', mv([86.5, G0 + 3.4, -54.5], [86.8, G0 + 3.3, -54.2], [90.2, G0 + 1.2, -50.2], [90.4, G0 + 1.2, -50.4], 46), { lens: { fstop: 2.6, focus: BA } }),
  shot(YI + 4.05, 'yan', 'The south knot', mv([95, G0 + 1.8, -41.0], [94.4, G0 + 1.8, -41.2], [93.5, G0 + 1.4, -44.5], [93, G0 + 1.4, -44.6], 48)), // the Rong shoved south of the second wedge fight its flank
  shot(YI + 5.10, 'yan', 'Haldor swept off his feet', two(yanFight, HA, r5, YI + 5.4, { dist: 4.8, side: -1, up: .65, fov: 54 }), { lens: { fstop: 2.8, focus: HA } }),
  shot(YI + 6.9, 'yan', 'Balin takes over', mv([86.8, G0 + .48, -52.8], [88.2, G0 + .85, -51.6], [92.2, G0 + 1.25, -54.2], [92.2, G0 + 1.25, -54.4], 52), { lens: { fstop: 2.6, focus: BA } }),
  shot(YI + 8.70, 'yan', 'Haldor’s great blow', fxr([90.4, G0 + .65, -58.2], [95.0, G0 + 1.7, -54.6], 58, -.06), { lens: { fstop: 2.8, focus: r5 } }),
  shot(YI + 10.3, 'yan', 'The raiders break for the mountains', mv([84, G0 + 7.5, -47.2], [88, G0 + 8.5, -47.6], [100, G0 + 1, -53], [104, G0 + 1, -53], 50)),
  shot(YI + 13.2, 'yan', 'Yan cheers its rescuers', fx([YAN.x - 3, YAN.y + 2.4, YAN.z + 6.5], [YAN.x, YAN.y + 1.4, YAN.z], 44)),
  shot(MARES_T, 'yan', 'Old horses know the way', mv([43.4, G0 + 1.4, -44.2], [43.8, G0 + 1.5, -44.4], [50.2, G0 + 1.5, -46.2], [48.6, G0 + 1.5, -46.4], 46)),
  shot(X('ha-valley', -.3), 'yan', 'Take this border valley back', mv([22, G0 + 1.9, -50.5], [24, G0 + 1.9, -50.0], [33, G0 + 1.4, -46.5], [29, G0 + 1.4, -46.8], 44)), // walking west past the stone, Yan far behind them
  shot(X('ha-valley', 2.6), 'yan', 'Fifty paces past the stone', mv([34.5, G0 + 3.2, -44.0], [34.2, G0 + 3.1, -44.2], [28.5, G0 + 1.0, -47.0], [28.5, G0 + 1.0, -47.1], 44)), // over the stone, above the walkers' heads // low behind the stone, the men past it
  shot(X('ha-valley', 5.6), 'yan', 'The valley returned to Yan', mv([25.0, G0 + 2.1, -50.0], [25.4, G0 + 2.2, -50.3], [28.4, G0 + 1.5, -46.9], [28.6, G0 + 1.5, -47.0], 40)), // the farewell: Haldor points back at the stone, Aaron bows
  shot(X('ha-valley', 8.6), 'yan', 'The border stone', mv([24.5, G0 + 2.6, -51.5], [24.0, G0 + 3.0, -51.8], [30.5, G0 + 1.1, -46.8], [30.5, G0 + 1.1, -46.8], 46)), // the stone, the prints past it and the land given back

  // Battle 2 · Westmarch Dawn Rescue (breach tension + 7 kinetic climax shots, mean ~1.55 s)
  shot(X('n-westmarch', -.3), 'westmarch', 'Dire Horde smashes Westmarch', mv([-33.5, G0 + 5.2, 5.5], [-35, G0 + 4.8, 5.2], [-43, G0 + 1.4, 2], [-43, G0 + 1.4, 2.4], 46)),
  shot(WN + 3.6, 'westmarch', 'A guard thrown back', two(wmFight, d6, g1, WN + 3.9, { dist: 3.8, side: -1, up: .75, fov: 54 })),
  shot(WN + 5.6, 'westmarch', 'The horde at the breach', mv([-50.2, G0 + 1.6, 6.0], [-49.2, G0 + 1.7, 5.2], [-43.5, G0 + 1.4, 2.4], [-42.5, G0 + 1.4, 2.4], 50)),
  shot(WN + 7.6, 'westmarch', 'The guards cannot hold', mv([-37.0, G0 + 2.6, -1.0], [-37.8, G0 + 2.4, -.4], [-41.6, G0 + 1.2, 2.4], [-41.6, G0 + 1.2, 2.4], 46)),
  shot(BC - .3, 'westmarch', 'Balin rallies at the gate', fr(BA, 3.4, .6, .15, 44)),
  shot(BC + 2.4, 'westmarch', 'The rescue charges', track(HORSE_BA, [-1.6, 1.7, 2.6], [0, 2.3, 0], 50)),
  shot(BC + 4.4, 'westmarch', 'Straight at the breach', track(HORSE_BA, [3.0, 2.4, 1.6], [0, 1.8, 0], 52)), // scouted: 12% (a shield filled 40%: R3-14)
  shot(WJ - .25, 'westmarch', 'Thrown out through the breach', mv([-50.4, G0 + 2.6, -1.8], [-49.4, G0 + 2.2, -.8], [-42.4, G0 + 1.4, 2.4], [-43.2, G0 + 1.4, 2.4], 58)),
  shot(WJ + 1.20, 'westmarch', 'Into the second rank', mv([-44.4, 7.4, 4.8], [-44.1, 7.3, 4.6], [-41.2, 5.2, 3.6], [-41.4, 5.2, 3.7], 50), { lens: { fstop: 2.6, focus: BA } }), // scouted: 0% blocked
  shot(WJ + 2.70, 'westmarch', 'Haldor clears the breach', two(wmFight, HA, d1, WJ + 2.85, { dist: 4.2, side: -1, up: .65, fov: 54 }), { lens: { fstop: 2.6, focus: HA } }),
  shot(WJ + 4.10, 'westmarch', 'The chieftain roars', mv([-45.0, G0 + .65, 4.8], [-43.8, G0 + .95, 4.2], [-43.0, G0 + 1.65, 2.6], [-42.4, G0 + 1.5, 2.6], 52), { lens: { fstop: 2.4, focus: d0 } }),
  shot(WJ + 5.55, 'westmarch', 'Two against the chieftain', mv([-41.4, G0 + .85, -1.6], [-43.8, G0 + .85, -.9], [-42.3, G0 + 1.35, 2.5], [-42.6, G0 + 1.35, 2.5], 52), { lens: { fstop: 2.8, focus: d0 } }),
  shot(WJ + 7.00, 'westmarch', 'Balin cleaves the chieftain', mv([-36.6, G0 + 1.7, -1.0], [-37.0, G0 + 1.7, -1.3], [-43.0, G0 + 1.45, 2.5], [-46.0, G0 + 1.6, 2.5], 50), { lens: { fstop: 2.8, focus: d0 } }),
  shot(WJ + 8.85, 'westmarch', 'The shield wall', mv([-27.5, G0 + 3.6, 2.4], [-28.6, G0 + 3.5, 2.4], [-38, G0 + 1.4, 2.4], [-40, G0 + 1.4, 2.4], 50)),
  shot(WJ + 10.6, 'westmarch', 'The Dire Horde scatters', mv([-36.5, G0 + 7.5, -2.2], [-38.5, G0 + 8, -2.4], [-46, G0 + 1, 2], [-47, G0 + 1, 3], 50)),
  shot(X('n-rebuild', -.3), 'westmarch', 'Rebuilding Westmarch in stone', mv([-33.5, G0 + 6.2, 5.6], [-35.5, G0 + 4.8, 5.2], [-37, G0 + 1.6, 2], [-37, G0 + 1.6, 1.5], 46)),
  shot(X('n-rebuild', 3.6), 'westmarch', 'The wagon of Qi timber', mv([-30.5, G0 + 2.4, -2.4], [-31.5, G0 + 2.4, -2.4], [-29, G0 + 1.0, 4.5], [-34, G0 + 1.0, 4.5], 46)), // from the north side of the street as it rolls in
  shot(X('n-rebuild', 7.4), 'westmarch', 'Masons of Qi', mv([-37.6, G0 + 2.6, 4.6], [-37.8, G0 + 2.5, 4.4], [-40.2, G0 + .9, .8], [-40.2, G0 + .9, .6], 46)), // in front of the masons at work
  shot(X('n-rebuild', 11.2), 'westmarch', 'Haldor greets Westmarch', fr(HA, 3.2, 1.6, .2, 44)), // from his side, clear of the posts (a post split his face: R1-11)
  shot(X('n-rebuild', 15.0), 'westmarch', 'Westmarch rises again', mv([-23, G0 + 7.5, 1], [-24, G0 + 7.2, .8], [-38, G0 + 1, 1], [-38.5, G0 + 1, 1], 50)), // down the street: the rising houses, the people, Haldor

  // VII · Eight Banners at Reedford: Checking Chu (LotR-scale Eight-Realm Coalition)
  shot(X('n-coalition', -.4), 'swamp', 'Eight-realm coalition', mv([-45, G0 + 1.3, 56], [-44.5, G0 + 1.4, 55.4], [-31, G0 + 2.0, 44], [-35, G0 + 2.0, 43], 46)), // low from the south-west, the column coming on
  shot(X('n-coalition', 3.4), 'swamp', 'The eight realms march', (t, k) => { const fx = -41.6 - coalAdv(t); return { pos: v(fx - 1.2, G0 + 2.1, 50.8), look: v(fx + 3, G0 + 1.5, 41), fov: 44 }; }), // beside the front rank, at its pace
  shot(X('n-coalition', 5.2), 'swamp', 'To the river', mv([-24, G0 + 7.5, 45], [-25, G0 + 7.2, 44.6], [-55, G0, 40], [-56, G0, 40], 52)), // over the halted column (this side of the town wall) to the bank and Chu's barges
  // a three-quarter view from above and to the side: the sticks landing on the drumheads (level with the drums, their
  // bodies hid every strike and only the raised sticks showed: critic R1-18)
  shot(X('n-coalition', 8.6), 'swamp', 'Drums of eight realms', mv([-20.8, G0 + 4.0, 25.2], [-21.2, G0 + 3.8, 25.0], [-25.0, G0 + 1.0, 28.9], [-25.3, G0 + 1.0, 28.9], 48)), // in front of the drums: the drummers' faces and sticks over the heads
  shot(X('n-coalition', 11.4), 'swamp', 'Banners on the bank', mv([-44.5, G0 + 1.6, 27.5], [-44.2, G0 + 1.7, 28.2], [-42, G0 + 2.2, 41], [-42, G0 + 2.4, 42], 50)),
  shot(X('n-coalition', 14.6), 'swamp', 'Galen before the eight realms', fr(GA, 3.2, .4, .1, 44)),
  shot(X('n-coalition', 17.9), 'swamp', 'Across the river to Vira', fx([-47.8, G0 + 2.6, 42.4], [-56.2, G0 + 2.8, 40.0], 46)), // over Galen's shoulder to her barge (6.6 s on his face: R3-17)
  shot(X('ga-reed', -.3), 'swamp', 'Why withhold tribute reeds?', mv([-53.6, G0 + 2.4, 38.4], [-53.1, G0 + 2.35, 38.8], [-50.2, G0 + 1.5, 40.8], [-50.0, G0 + 1.5, 40.8], 38)),
  // her 15 s scoff in four shots (two tight shots of her toggled, her hat cut: critic R3-17, R3-35): Vira, Haldor
  // bristling, her bog army behind her, Vira again
  shot(X('vi-scoff', -.3), 'swamp', 'Swamps swallow taller armies', mv([-52.3, G0 + 3.65, 42.6], [-52.7, G0 + 3.6, 42.2], [-55.8, G0 + 3.7, 40.0], [-55.8, G0 + 3.7, 40.0], 44)),
  shot(X('vi-scoff', 3.8), 'swamp', 'Haldor bristles', fr(HA, 3.0, .6, .15, 46)),
  shot(X('vi-scoff', 6.8), 'swamp', 'Vira and the bog behind her', fx([-49.5, G0 + 3.4, 37.0], [-58.0, G0 + 2.2, 41.0], 50)),
  shot(X('vi-scoff', 10.8), 'swamp', 'Vira scoffs', fx([-52.6, G0 + 3.6, 42.6], [-56.0, G0 + 3.7, 40.0], 44)),
  shot(X('tu-axes', -.2), 'swamp', 'Five hundred Jin axes', fr(TU, 3.6, .9, .25, 50)), // wider, from his other side: his axemen behind him (none showed: R3-15)
  shot(X('tu-axes', 3.6), 'swamp', 'The Jin axes itch', fx([-37.0, G0 + 2.2, 40.5], [-32.6, G0 + 1.6, 40.5], 50)), // the axemen themselves, brandishing (one 7.9 s shot: R3-17)
  // Vira looks out; what she sees, from her side of the river; and her face as she knows it (one 13 s hold: R3-17)
  shot(X('n-ironwall', -.3), 'swamp', 'Vira looks out', fr(VI, 3.0, .6, .15, 46)),
  shot(X('n-ironwall', 3.0), 'swamp', 'Like an iron cliff', mv([-59, G0 + 7.8, 49], [-53, G0 + 6.2, 46], [-45, G0 + 1.8, 40], [-43, G0 + 1.8, 40], 50)),
  shot(X('n-ironwall', 9.0), 'swamp', 'Vira knows', fr(VI, 2.6, -.5, .1, 46)),
  // "Sign the parchment" (critic R3-18: 16 s toggling two tight shots of Vira, her hat cut off, the parchment out of
  // frame): Vira with it held up, the lords listening, her terms, the toss across the water, Galen raising it
  shot(X('vi-yield', -.2), 'swamp', 'Bloodless Treaty of Reedford', fx([-52.4, G0 + 3.7, 37.6], [-56.0, G0 + 3.75, 40.0], 46)),
  shot(X('vi-yield', 4.4), 'swamp', 'Galen and Haldor hear her out', fr(GA, 3.0, .8, .1, 46)),
  shot(X('vi-yield', 8.0), 'swamp', 'Vira’s terms', fx([-52.6, G0 + 3.6, 42.6], [-56.0, G0 + 3.7, 40.0], 44)),
  shot(TREATY_TOSS - .4, 'swamp', 'The treaty across the water', fx([-53.3, G0 + 4.4, 31.5], [-53.3, G0 + 2.9, 40.3], 54)),
  shot(TREATY_TOSS + 1.8, 'swamp', 'Galen raises the treaty', fr(GA, 3.4, .6, .3, 48)),

  // VIII · Summit of Suncrown Bluff & Feast Shadows
  // on the three as they set off up the processional way (it looked at the empty rug ahead of them: critic R3-36)
  shot(X('n-bluff', -.4), 'summit', 'Summit of Suncrown Bluff', mv([84.7, 11.5, 96.0], [85.6, 11.2, 96.4], [84.4, 7.4, 102], [87.4, 7.4, 102], 48)),
  shot(X('n-bluff', 3.0), 'summit', 'Up the steps to the altar', (t, k) => ({ pos: v(94.2 - .6 * k, 9.0, 105 - .3 * k), look: v(HA.position.x, HA.position.y + 1.3, HA.position.z), fov: 44 })), // scouted: 0% blocked; they climb the half step toward the lens
  shot(X('n-bluff', 9.4), 'summit', 'The realms gather at the altar', mv([BLUFF.x + 1, G0 + 16, BLUFF.z + 11], [BLUFF.x + 1.3, G0 + 15.5, BLUFF.z + 10.4], [BLUFF.x + 1.4, G0 + 3, BLUFF.z], [BLUFF.x + 1, G0 + 3, BLUFF.z], 46)),
  // the herald walks in with the gift (the overhead held 11 s on people standing still: critic 4-11); scouted
  shot(X('n-bluff', 11.4), 'summit', 'The Emperor’s herald', () => { const p = HE.position; return { pos: v(p.x - 1.0, p.y + 1.9, p.z + 3.4), look: v(p.x, p.y + 1.3, p.z), fov: 44 }; }),
  shot(X('he-hegemon', -.2), 'summit', 'First Hegemon of the Realms', mv([BLUFF.x + .2, G(BLUFF.x, BLUFF.z) + 2.4, BLUFF.z + 4.6], [BLUFF.x + .0, G(BLUFF.x, BLUFF.z) + 2.3, BLUFF.z + 4.2], [BLUFF.x - .2, G(BLUFF.x, BLUFF.z) + 1.4, BLUFF.z - .3], [BLUFF.x - .2, G(BLUFF.x, BLUFF.z) + 1.4, BLUFF.z - .3], 40)),
  shot(X('he-hegemon', 4.0), 'summit', 'Pride: he stays standing', fr(HA, 2.6, .5, .1, 38)),
  shot(X('he-hegemon', 5.4), 'summit', 'Galen coughs softly', fr(GA, 2.4, -.4, .06, 36)),
  shot(X('he-hegemon', 6.4), 'summit', 'Haldor kneels for the Emperor’s gift', mv([BLUFF.x - .3, G(BLUFF.x, BLUFF.z) + 1.7, BLUFF.z + 4.8], [BLUFF.x - .1, G(BLUFF.x, BLUFF.z) + 1.5, BLUFF.z + 4.4], [BLUFF.x - .4, G(BLUFF.x, BLUFF.z) + 1.0, BLUFF.z - .1], [BLUFF.x - .5, G(BLUFF.x, BLUFF.z) + .9, BLUFF.z - .1], 44)),
  // high behind the kneeling Haldor: the herald presenting the gift, the lords bowing to it on both sides (across the altar
  // it showed a blank slab, the lords cropped and half hidden: critic R3-19)
  shot(X('he-hegemon', 9.6), 'summit', 'The proud lords bow', fx([89.4, 10.2, 101.2], [97.0, 8.0, 102.6], 56)),
  shot(X('ha-five', -.3), 'summit', 'Five covenant laws', fx([95.4, 8.8, 103.4], [92.6, 8.6, 102.0], 44)), // scouted: his raised hand, Galen beside him (the herald's back filled half of it)
  shot(X('ha-five', 4.2), 'summit', 'The lords listen', fx([91.6, 9.8, 95.6], [96.7, 8.2, 97.9], 52)), // scouted: 0% blocked
  shot(X('ha-five', 8.6), 'summit', 'Feed the hungry, guard the weak', fr(HA, 2.5, .6, .08, 42)),
  // three shots, not 7.6 s on one that cut both heads (critic R3-37): Balin says it, the dented buckle itself, the laugh
  shot(X('ba-buckle', -.2), 'summit', 'That buckle started it all!', fr(BA, 3.2, .5, .15, 46)),
  shot(X('ba-buckle', 2.2), 'summit', 'The dented buckle', () => { const p = HA.position; return { pos: v(p.x + 1.1, p.y + 1.15, p.z + .3), look: v(p.x, p.y + 1.0, p.z), fov: 36 }; }),
  shot(X('ba-buckle', 4.0), 'summit', 'They laugh at the buckle', fx([BLUFF.x + .9, G0 + 4.75, BLUFF.z + 2.9], [BLUFF.x - 1.6, G0 + 4.25, BLUFF.z + 1.1], 50)),
  shot(X('n-feast', -.4), 'feast', 'Midnight banquet', mv([93.2, G0 + 3.4, 36.8], [92.6, G0 + 3.2, 36.0], [87.2, G0 + 2.0, 29.8], [87.6, G0 + 2.0, 29.6], 48)),
  shot(X('n-feast', 4.6), 'feast', 'Haldor feasts longer every night', fr(HA, 2.7, .55, .1, 42)),
  shot(X('n-feast', 8.6), 'feast', 'Galen watches', fr(GA, 2.5, -.55, .05, 42)),
  shot(X('n-feast', 12.6), 'feast', 'Three shadows', mv([90.6, G0 + 2.95, 29.05], [90.8, G0 + 2.93, 29.2], [93.2, G0 + 2.8, 29.15], [93.2, G0 + 2.8, 29.15], 52)), // their faces toward the lens, the toque under the letterbox (round 4, 4-04)
  shot(X('n-feast', 17.4), 'feast', 'Galen’s eyes narrow', fr(GA, 2.1, -.35, .04, 42)),
  // over Galen's shoulder to Haldor toasting on his throne: what Galen sees (a second close-up of him: critic R3-38)
  shot(X('ga-crack', -.2), 'feast', 'Cracks in the gold', mv([89.0, G0 + 4.4, 38.2], [88.8, G0 + 4.3, 38.0], [84.2, G0 + 2.4, 31.6], [84.2, G0 + 2.4, 31.6], 46)), // high behind him, his head 2.9 m off (1.3 m behind, it filled half the frame: round 4, 4-02)
  shot(X('ga-crack', 3.6), 'feast', 'The gold goblet', fx([91.7, G(89.8, 31.0) + 1.42, 31.85], [89.0, G(89.8, 31.0) + 1.55, 31.35], 36)), // the crack toward the lens, Haldor whole beyond
  shot(X('n-next', -.2), 'feast', 'Next time: Cracks in the Gold', mv([91.0, G0 + 3.8, 36.2], [90.8, G0 + 3.7, 36.0], [88.5, G0 + 1.4, 29.7], [88.8, G0 + 1.4, 29.6], 58)), // the hall: Haldor, Galen, and the three at its edge
  shot(X('n-next', 3.8), 'feast', 'Hands toward the gold', mv([88.5, G0 + 2.9, 30.2], [88.55, G0 + 2.85, 30.5], [92.0, G0 + 2.3, 31.0], [91.8, G0 + 2.3, 31.4], 48)), // across the table: the three come toward the lens
  shot(X('n-next', 7.4), 'feast', 'Cracks in the Gold', mv([88.4, G0 + 2.85, 32.3], [88.45, G0 + 2.9, 32.1], [91.4, G0 + 2.45, 31.7], [91.4, G0 + 2.5, 31.7], 48)), // across the table, over the dishes: the hand on the goblet, the faces above
];
// the battles of Ch. VI and VII with their armies (cineArmy.js; the user asked for Lord-of-the-Rings scale)
shots.push(shot(X('n-march', -.3), 'yan', 'The Hegemon’s host marches north', mv([50, G0 + 9, -39.5], [54, G0 + 7.5, -40.5], [70, G0 + 1, -49], [76, G0 + 1, -49], 54)));
// the drums travel with the host: the camera follows them (it looked at where they would be later and showed none: critic R1-15)
// beside the drums, south of the line of march: the drummers in profile and their sticks on the heads (from in front, the
// archers' helmets filled two thirds of the frame: critic R3-23)
shots.push(shot(X('n-march', 2.4), 'yan', 'War drums from dawn to dusk', (t, k) => { const dx = Y_DRUMS.group.position.x; return { pos: v(dx + .6 - .3 * k, G0 + 2.2, -46.4), look: v(dx - .2, G0 + 1.2, -50.5), fov: 48 }; })); // high in front of the drummers: their faces, the host beyond
{ // the duel (CAMERA_SHOTS.md: 1-2.5 s a shot through the blows, cut on the release and the contact, tracking at the gallop)
  const ba = t => walk(HORSE_BA, BA_DUEL_KEYS)(t), wu = t => walk(DUEL_HORSES.wu, WU_KEYS)(t);
  const ra = t => walk(DUEL_HORSES.ra, RA_KEYS)(t);
  // over his right shoulder: the draw and the anchor in the near frame, Balin galloping in beyond (ARCHERY.md: the target seen before the release)
  // a step further back over the archer's shoulder: he was cut off at the left edge (critic R3-12)
  const raClose = t => { const b = ba(t ?? RA_REL); return { pos: v(102.5, G0 + 3.1, -45.9), look: v(lerp(100, b.x, .5), G0 + 2.3, lerp(-44, -41, .5)), fov: 40 }; };
  const raSide = arrowCam(raArrowPos, raArrowVel, { mode: 'side', dist: 1.55, side: .7, up: .18, fov: 44 });
  const raPov = arrowCam(raArrowPos, raArrowVel, { mode: 'pov', back: 1.05, side: .24, up: .16, fov: 50 });
  const sm = (a, b, x) => ease(clamp((x - a) / (b - a)));
  shots.push(
    // Act I: the outriders come down from the camp; hooves on the snow; the archer's draw, the release, the arrow's flight
    shot(DD0 - .25, 'yan', 'The Rong outriders ride out', mv([112, G0 + 5.5, -30], [110.5, G0 + 5.2, -31], [104, G0 + 1.6, -41], [100, G0 + 1.6, -43], 52)),
    shot(DD0 + 1.25, 'yan', 'Hooves on the snow', (t, k) => { const b = ba(t); return { pos: v(b.x + 5.4, G0 + .7, -38.4), look: v(b.x - .4, G0 + .7, -41), fov: 46 }; }), // wider: legs whole (R2-23)
    shot(DD0 + 2.35, 'yan', 'Anchor, release', (t, k) => (t < RA_REL ? raClose(t) : whipCam(() => raClose(RA_REL), raSide, RA_REL + .02, .14)(t, k))),
    shot(RA_REL + .2, 'yan', 'The arrow', (t, k) => raPov(t)), // from the end of the whip pan: about 0.7 s of flight (a 0.4 s flash: R3-12)
    shot(RA_HIT - .02, 'yan', 'The arrow strikes Balin\'s shield', (t, k) => { const b = ba(t); return { pos: v(b.x + 3.2, G0 + 2.4, -44.8), look: v(b.x, G0 + 2.2, -41), fov: 40 }; }),
    // Act II: archer against archer at the gallop
    shot(DD0 + 5.6, 'yan', 'He draws again at the gallop', (t, k) => { const r = ra(t); return { pos: v(r.x - 4.5, G0 + 2.3, -40.8), look: v(r.x + .5, G0 + 2.1, -43.8), fov: 40 }; }),
    shot(DD0 + 6.2, 'yan', 'Two archers, one arrow', (t, k) => { const w = wu(t), r = ra(t), mid = (w.x + r.x) / 2; return { pos: v(mid + .8, G0 + 3.0, -27.5), look: v(mid + .4, G0 + 1.85, -43.2), fov: 56 }; }),
    shot(DD0 + 7.6, 'yan', 'Thrown from the saddle', mv([80.5, G0 + 1.6, -48.5], [80.7, G0 + 1.55, -48.4], [85.5, G0 + .8, -45.5], [85.8, G0 + .6, -45.3], 44)),
    // Act III: the cross-pass, side by side, the rear and the order
    shot(DD0 + 8.75, 'yan', 'Head-on', mv([81.8, G0 + .95, -31.6], [81.9, G0 + .95, -31.7], [82.0, G0 + 1.4, -40], [82.0, G0 + 1.5, -40], 48)),
    shot(DD0 + 9.75, 'yan', 'Out of the saddle', mv([74.5, G0 + 1.3, -32.0], [74.3, G0 + 1.25, -32.2], [79.5, G0 + .9, -36.6], [76.5, G0 + .9, -37.4], 44)),
    // ahead of them and to the side, their faces and the horses' heads (from behind it showed two rumps: R3-12)
    shot(DD0 + 10.9, 'yan', 'Side by side', (t, k) => { const b = ba(t); return { pos: v(b.x + 3.2, G0 + 2.2, -36.2), look: v(b.x - .4, G0 + 1.8, -40.4), fov: 46 }; }),
    shot(DD0 + 12.2, 'yan', 'Balin\'s overhead', (t, k) => { const b = ba(t); return { pos: v(b.x + 2.5, G0 + 4.5, -44.5), look: v(b.x, G0 + 1.8, -40), fov: 44 }; }),
    shot(DD0 + 13.3, 'yan', 'Reined in', mv([101.0, G0 + 1.1, -35.6], [101.5, G0 + 1.05, -35.8], [105.5, G0 + 1.4, -41], [106.4, G0 + 1.5, -41], 42)),
    shot(DD0 + 14.9, 'yan', 'Riders—to the wall!', (t, k) => ({ pos: v(103.0 - .6 * k, G0 + .9 + 2.2 * sm(REAR0 + .6, REAR1 + .4, t), -35.2 - .4 * k), look: v(STOP_X, G0 + 1.6 + .5 * sm(REAR0, REAR0 + .6, t), -41), fov: lerp(40, 46, k) })),
  );
}
// on the horsemen where they are on the road (it looked at the raiders at the wall: critic R1-15)
shots.push(shot(X('n-march', 4.6), 'yan', 'Two thousand Wuzhong horsemen', (t, k) => { const fx = 80 + cavMarch(t); return { pos: v(fx + 1.5 + 1.5 * k, G0 + 7.0, -50.2), look: v(fx - 7, G0 + 1.4, -56.1), fov: 50 }; })); // the allied horse on the north flank
shots.push(shot(X('n-foot', 1.0), 'yan', 'The raiders turn from the walls', mv([90.5, G0 + 2.6, -57.4], [90.8, G0 + 2.7, -57.2], [100, G0 + 1.5, -53.5], [100, G0 + 1.5, -52], 50))); // at the wall, west of them: they turn to face the camera
shots.push(shot(X('ha-loose', -.3), 'yan', 'Archers—loose!', mv([72.2, G0 + 4.8, -55.6], [72, G0 + 4.9, -55.3], [68.5, G0 + 1.7, -48.3], [68.5, G0 + 2.4, -48.3], 50))); // high in front of the archers: the draw and the loose
shots.push(shot(X('n-cranes', 1.6), 'westmarch', 'The horde masses at the breach', mv([-40, G0 + 16, 16], [-41, G0 + 15, 15], [-58, G0, 2], [-59, G0, 1.5], 56)));
shots.push(shot(X('n-cranes', 5.3), 'westmarch', 'The townspeople flee', mv([-22.6, G0 + 2.2, -5.2], [-22.8, G0 + 2.2, -5.6], [-29.2, G0 + 1.3, 2.4], [-28, G0 + 1.3, -2], 50)));
shots.push(shot(WJ + 12.4, 'westmarch', 'Qi strikes the horde’s flank', mv([-47, G0 + 1.6, -8.4], [-47.6, G0 + 1.7, -8], [-58, G0 + 1.5, -3], [-58.6, G0 + 1.5, -2.6], 50)));
// the knots the wedges make: the one between the wedges, from over the horde's rear ranks; the west one, from the open
// plain beyond the horde's back (no camera inside an army: check-film-crowdcam.mjs)
// scouted (scout10): from the east, above the melee (from the north a terracotta wall filled 85% of the frame: R3-14)
shots.push(shot(WJ + 13.4, 'westmarch', 'Knots between the wedges', mv([-48.0, G0 + 6.0, 4.0], [-48.6, G0 + 5.8, 4.4], [-56.6, G0 + 1, 1.4], [-56.4, G0 + 1, 1.6], 52)));
shots.push(shot(WJ + 19.5, 'westmarch', 'The west knot fights on', mv([-66.8, G0 + 2.3, 3.6], [-66.2, G0 + 2.1, 3.0], [-61.2, G0 + 1.1, .4], [-61, G0 + 1.1, .8], 44)));
shots.push(shot(WJ + 14.4, 'westmarch', 'Arrows over the shields', mv([-58, G0 + 3.5, -27], [-58.4, G0 + 3.7, -26.4], [-58, G0 + 1, -2], [-59, G0 + 1, -1], 58)));
shots.push(shot(WJ + 16.4, 'westmarch', 'The shield wall pushes', mv([-49.5, G0 + 5.5, 9.5], [-49.2, G0 + 5.4, 9.2], [-43, G0 + 1.4, 2.5], [-43, G0 + 1.4, 2.5], 48)));
shots.push(shot(WJ + 18.4, 'westmarch', 'The flank caves in', mv([-44, G0 + 14, -14], [-45, G0 + 13, -13], [-60, G0, 1], [-61, G0, 1.5], 56)));
shots.push(shot(WJ + 20.6, 'westmarch', 'Steel and wolf-helms', mv([-48, G0 + 3.2, 9], [-48.4, G0 + 3.3, 8.6], [-57, G0 + 1.2, 1], [-57.6, G0 + 1.2, 1.4], 52)));
shots.push(shot(X('n-rebuild', -6.8), 'westmarch', 'The Dire Horde breaks west', mv([-47.5, G0 + 3.6, 8], [-48, G0 + 3.7, 7.6], [-58, G0 + 1, 2], [-60, G0 + 1, 2], 52)));
shots.push(shot(X('n-rebuild', -4.3), 'westmarch', 'Pursuit across the plain', mv([-50, G0 + 10, -12], [-52, G0 + 9.5, -11.5], [-70, G0 + 1, 4], [-73, G0 + 1, 4], 56)));
shots.push(shot(X('vi-summon', -.3), 'swamp', 'Rise, children of the bog!', mv([-53.4, G0 + 2.6, 37.4], [-53.6, G0 + 2.7, 37.8], [-56.2, G0 + 3.7, 40], [-56.2, G0 + 3.9, 40], 42)));
// north of the spruce belt (z 20-25, brokenSetsEp2.js): the lens stood inside it, a trunk across 70% of the frame (R3-14)
shots.push(shot(X('vi-summon', 3.0), 'swamp', 'The river boils', mv([-44, G0 + 7.5, 27.6], [-45, G0 + 8, 28.2], [-58, G0 + 1, 40], [-58, G0 + 1.4, 41], 56)));
shots.push(shot(X('n-bogwar', -.2), 'swamp', 'Giant frogs burst from the reeds', mv([-53.5, G0 + 1.6, 27.5], [-53.8, G0 + 1.7, 28], [-62.5, G0 + 1.4, 37], [-62.5, G0 + 1.6, 38], 56))); // on the frogs at the far bank's edge
shots.push(shot(X('n-bogwar', 2.2), 'swamp', 'Horned ravagers bellow', mv([-50.6, G0 + 3.0, 48.2], [-50.9, G0 + 3.1, 47.8], [-68.0, G0 + 2.6, 43.5], [-68.0, G0 + 2.8, 43.0], 52))); // across the river onto the ravagers behind the frogs
shots.push(shot(X('n-bogwar', 4.4), 'swamp', 'Witch-fire over the river', mv([-37.5, G0 + 4.6, 33.2], [-38.1, G0 + 4.7, 33.5], [-56, G0 + 6, 40], [-50, G0 + 4, 40], 60)));
shots.push(shot(X('n-bogwar', 6.2), 'swamp', 'Lightning on the ranks', // the bolt at NB + 6.4 falls inside it (it fell 0.2 s before: R3-15)
  mv([-30, G0 + 12, 41], [-31, G0 + 11.5, 42], [-48, G0 + 1, 41], [-47, G0 + 1, 41], 58)));
shots.push(shot(X('n-bogwar', 8.6), 'swamp', 'The bog-warriors hit the line', mv([-47.5, G0 + 1.0, 30.6], [-47.2, G0 + 1.1, 31], [-50, G0 + 1.6, 36], [-50, G0 + 1.6, 37], 54)));
shots.push(shot(X('ga-hold', -.3), 'swamp', 'Shields locked!', fr(GA, 2.6, .5, .1, 40)));
// on the coalition's archers (C_ARCH_S, x -30.5.., facing west), from their south flank clear of the foot: bows drawn
// (it looked over the infantry's backs at the far tower, no archer in it: critic round 4, 3-08)
shots.push(shot(X('ga-hold', 1.8), 'swamp', 'Archers—the witches', mv([-33.0, G0 + 2.6, 27.0], [-33.3, G0 + 2.7, 27.4], [-29.5, G0 + 1.8, 36.0], [-29.8, G0 + 1.9, 36.4], 50)));
shots.push(shot(X('tu-charge', -.2), 'swamp', 'Finally!', fr(TU, 2.9, .7, .12, 42))); // the other side of him (a banner pole crossed the lens: R1-11)
shots.push(shot(X('tu-charge', 2.0), 'swamp', 'The Jin axes go in', mv([-53.4, G0 + 3.4, 35.4], [-53.6, G0 + 3.4, 35.8], [-44, G0 + 1.1, 40.2], [-46, G0 + 1.1, 40.2], 50)));
shots.push(shot(X('tu-charge', 4.2), 'swamp', 'Fire on the Jin', mv([-55.5, G0 + 3.0, 47.8], [-55.3, G0 + 3.0, 47.4], [-54.6, G0 + .6, 40.4], [-54.6, G0 + .6, 40.4], 50)));
shots.push(shot(X('tu-charge', 6.4), 'swamp', 'Axe against axe', mv([-49.5, G0 + 2.6, 30], [-49.8, G0 + 2.6, 30.4], [-53.5, G0 + 1.4, 38.6], [-53.8, G0 + 1.4, 39], 54)));
shots.push(shot(X('tu-charge', 8.6), 'swamp', 'Thrown back to the bank', mv([-54.4, G0 + 5.2, 40.2], [-54.0, G0 + 5.0, 40.2], [-45, G0 + .6, 40.2], [-43, G0 + .6, 40.2], 52)));
shots.push(shot(X('tu-charge', 10.8), 'swamp', 'Haldor at the front', fr(HA, 4.2, .9, .3, 40)));
shots.push(shot(X('tu-charge', 12.8), 'swamp', 'The bog-warriors waver', mv([-48.6, G0 + 3.4, 51.6], [-49.0, G0 + 3.3, 51.0], [-54, G0 + 1.3, 44], [-55, G0 + 1.3, 43], 52))); // above the front rank (R1-11)
// the bog-warriors run for their boats; some fall in
shots.push(shot(X('n-turn', -.3), 'swamp', 'They run for the boats', mv([-46, G0 + 3.5, 52], [-46.6, G0 + 3.4, 51.4], [-55.6, G0 + .5, 41], [-57, G0 + .5, 40], 50)));
shots.push(shot(X('n-turn', 4.4), 'swamp', 'The witches’ fire goes out', mv([-51, G0 + 1.6, 34], [-51.4, G0 + 1.7, 34.4], [-57, G0 + 3.2, 39], [-57, G0 + 3.4, 40], 50)));
shots.push(shot(X('n-turn', 6.8), 'swamp', 'Vira sees her fire die', fr(VI, 3.0, .6, .15, 46))); // her face on it (5.5 s on the river: R3-17)
// each battle ends on the defeat: weapons thrown down in the snow and mud, the enemy running for their lives
shots.push(shot(X('n-rebuild', -5.6), 'westmarch', 'The horde throws down its axes', mv([-50.5, G0 + 5.2, -6.5], [-51.2, G0 + 5.2, -6.2], [-62, G0 + .4, 5], [-64, G0 + .6, 5], 54)));

// ---- Yan, the battle as designed (battle-design.md): siege, arrival, lure, ambush, squads, tie, sally, rout
const AARON_CAM = mv([99.5, YAN.y + 2.2, -57.5], [98.2, YAN.y + 2.0, -56.8], [YAN.x + 1.2, YAN.y + 1.4, YAN.z], [YAN.x + .6, YAN.y + 1.3, YAN.z], 40);
shots.push(
  // 1 the siege
  shot(X('aa-help', 1.4), 'yan', 'The ram at the gate', mv([92.0, G0 + 4.6, -53.0], [92.4, G0 + 4.4, -53.4], [96.5, G0 + 1.4, -58.8], [96.5, G0 + 1.5, -59.2], 44)), // over the crowd's heads: the ram swinging into the gate
  shot(X('aa-help', 7.4), 'yan', 'Thrown from the wall', mv([81.0, G0 + 5.4, -52.4], [80.7, G0 + 4.9, -52.9], [77.6, G0 + 8.8, -61.0], [77.7, G0 + .8, -57.4], 52)), // from the field: the thrust, the bash, and the fall onto the ice
  shot(X('aa-wall', -.3), 'yan', 'Raiders on the east wall', mv([114.4, G0 + 10.6, -66.2], [114.2, G0 + 10.5, -65.9], [114.4, G0 + 9.0, -61.4], [114.2, G0 + 9.0, -61.4], 54)), // both ladder heads: two raiders over, both guards down
  shot(X('aa-wall', 1.8), 'yan', 'The east wall is breaking', AARON_CAM),
  shot(X('aa-wall', 3.8), 'yan', 'Retaking the walk', mv([112.2, G0 + 9.8, -64.8], [112.5, G0 + 9.8, -64.6], [114.4, G0 + 9.0, -61.4], [114.4, G0 + 9.0, -61.4], 58)), // the two Yan men out of the towers throw the raiders over
  shot(X('aa-wall', 5.2), 'yan', 'The ladder goes over', mv([108.5, G0 + 2.6, -50.5], [108.8, G0 + 2.5, -50.8], [113.5, G0 + 5, -59.6], [113.5, G0 + 3.5, -59.6], 56)),
  // 3 the Rong turn; the chief's lure; the hidden ambush
  // 4 the volley and the pursuit
  shot(X('ha-loose', 1.5), 'yan', 'The volley falls on the Rong', mv([88.5, G0 + 3.0, -41.5], [88.9, G0 + 2.9, -41.7], [97, G0 + 1.0, -48.5], [97.5, G0 + 1.0, -48.8], 50)),
  shot(XE('ha-loose', 1.9), 'yan', 'Along the wall', mv([98, G0 + 9.0, -58.6], [110, G0 + 9.0, -58.6], [100, G0 + 1.2, -56], [114, G0 + 1.2, -56.5], 50)),
  // 5 the ambush
  // 6 the squads advance; the Rong charge
  shot(X('ha-squads', -.1), 'yan', 'Squads of five, close up!', fr(HA, 3.0, .5, .1, 40)),
  shot(X('ha-squads', 2.0), 'yan', 'Shields together, swords up', mv([88.6, G0 + 1.4, -47.4], [88.3, G0 + 1.4, -47.6], [85.5, G0 + 1.4, -49], [85.5, G0 + 1.4, -49], 46)),
  shot(X('ha-squads', 3.8), 'yan', 'The Rong howl', mv([85.8, G0 + 4.6, -55.6], [86.1, G0 + 4.5, -55.4], [97, G0 + 1.4, -48.8], [97, G0 + 1.4, -48.8], 50)),
  shot(X('ha-squads', 5.1), 'yan', 'The squads charge', mv([88.0, G0 + 2.0, -58.0], [89.5, G0 + 2.1, -58.2], [80, G0 + 1.4, -49], [84, G0 + 1.4, -48.5], 46)), // low on the north flank, the front ranks running at the lens
  shot(XE('ha-squads', 1.0), 'yan', 'The Rong charge', mv([86.8, G0 + 2.4, -56.6], [87.1, G0 + 2.4, -56.4], [93, G0 + 1.5, -49.5], [92, G0 + 1.5, -49.5], 50)),
  // 8 the sally
  shot(X('aa-gate', -.2), 'yan', 'Open the gate!', AARON_CAM),
  shot(YI + 7.7, 'yan', 'The gate opens', mv([100.2, G0 + 1.6, -54.8], [99.8, G0 + 1.6, -54.6], [96.5, G0 + 2.4, -60.6], [96.5, G0 + 2.2, -60.2], 54)),
  // 9 the rout
  shot(YI + 11.8, 'yan', 'Caught between Qi and Yan', mv([88, G0 + 13, -38.5], [92, G0 + 13, -38.5], [100, G0 + 1, -54], [104, G0 + 1, -54], 56)),
  shot(YI + 15.0, 'yan', 'They throw down their axes and run', mv([126, G0 + 6.0, -38.0], [126.3, G0 + 5.9, -38.3], [113, G0 + 1.3, -48.5], [114, G0 + 1.3, -48.5], 50)),
  shot(YI + 17.5, 'yan', 'The pursuit', mv([110, G0 + 9, -38.5], [114, G0 + 9, -39], [128, G0 + 1, -48], [132, G0 + 1, -48], 54)),
  shot(YI + 20.1, 'yan', 'Haldor raises his blade', fr(HA, 3.2, .5, .1, 38)),
  shot(YI + 22.7, 'yan', 'The field after', mv([99.5, G0 + 1.7, -51.6], [99.9, G0 + 1.7, -51.8], [108, G0 + .3, -48], [108, G0 + .3, -48], 44)),
  shot(YI + 25.6, 'yan', 'Yan cheers from the wall', mv([96.0, G0 + 2.2, -51.6], [96.4, G0 + 2.4, -51.9], [96.0, G0 + 8.8, -61.2], [96.0, G0 + 8.9, -61.2], 50)), // Aaron and his guards above the field (6.5 s on the dead field: R3-17)
);
shots.push(
  shot(X('n-cranes', 3.4), 'westmarch', 'The horde pours into the town', mv([-31.6, G0 + 3.4, 5.6], [-31.9, G0 + 3.3, 5.3], [-42.5, G0 + 1.2, 2.0], [-42.5, G0 + 1.2, 2.0], 50)),
  shot(BC + 1.2, 'westmarch', 'Down the lane', mv([-22.2, G0 + 4.6, -2.8], [-22.4, G0 + 4.6, -3.2], [-25.8, G0 + 1.6, -18], [-25.8, G0 + 1.6, -10], 48)),
);
shots.push(
  shot(X('vi-summon', 5.2), 'swamp', 'Chu bows on the far bank', mv([-50.5, G0 + 4.5, 36.5], [-50.9, G0 + 4.4, 36.9], [-60, G0 + 1.2, 40], [-60.5, G0 + 1.2, 40.2], 48)), // from the coalition's side: faces and bows (it showed their backs: R1-11)
  shot(X('n-bogwar', 10.0), 'swamp', 'Chu boats on the south flank', mv([-47.5, G0 + 3.2, 62], [-47.8, G0 + 3.1, 61.6], [-56.5, G0 + .6, 56.5], [-55.5, G0 + .6, 56], 50)),
  shot(X('n-bogwar', 12.3), 'swamp', 'The south ranks turn', mv([-33.5, G0 + 3.0, 58.5], [-33.8, G0 + 3.0, 58.2], [-42, G0 + 1.2, 53], [-41, G0 + 1.2, 53], 48)),
  shot(X('n-bogwar', 14.1), 'swamp', 'Chu arrows on the shields', mv([-38, G0 + 6.6, 28.4], [-38.4, G0 + 6.5, 28.8], [-42, G0 + 1.6, 36], [-42, G0 + 1.6, 36], 50)),
);
// Yan, the dawn alarm (directYanDawn), the chief's taunt, and the riders who come first
shots.push(
  shot(X('n-dawn', -.3), 'yan', 'Dawn over Yan', mv([96, G0 + 15, -30], [96, G0 + 13, -36], [96, G0 + 6, -66], [96, G0 + 6.5, -66], 52)),
  shot(X('n-dawn', 3.4), 'yan', 'The sentry on his rounds', mv([99.4, G0 + 10.4, -56.8], [99.0, G0 + 10.3, -56.9], [92.0, G0 + 9.2, -61.5], [94.6, G0 + 9.2, -61.5], 40)),
  shot(X('ys-snow', -.3), 'yan', 'Since when does snow run?', mv([96.0, G0 + 9.75, -58.9], [96.1, G0 + 9.7, -59.0], [96.2, G0 + 9.55, -61.5], [96.2, G0 + 9.55, -61.5], 34)),
  shot(X('ys-snow', 2.7), 'yan', 'The horde on the hills', mv([97.6, G0 + 10.4, -62.3], [97.6, G0 + 10.4, -62.1], [95, G0 + 5.5, -14], [95, G0 + 4.5, -18], 40)),
  shot(X('ys-raid', -.3), 'yan', 'RAIDERS!', mv([96.1, G0 + 9.5, -58.6], [96.1, G0 + 9.45, -58.7], [96.2, G0 + 9.3, -61.5], [96.2, G0 + 9.3, -61.5], 46)),
  shot(X('ys-raid', 1.2), 'yan', 'He runs for the stair', mv([93.5, G0 + 11.2, -66.5], [91.6, G0 + 10.8, -66.2], [94.2, G0 + 8.9, -61.7], [90.3, G0 + 8.9, -62.0], 48)),
  shot(X('ys-raid', 2.1), 'yan', 'Down the icy stair', mv([92.7, G0 + 4.2, -67.0], [92.5, G0 + 3.2, -68.4], [89.9, G0 + 8.2, -63.0], [89.9, G0 + .7, -71.2], 54)),
  shot(X('ys-raid', 4.2), 'yan', 'To the general’s door', mv([90.4, G0 + 2.3, -75.2], [90.6, G0 + 2.2, -75.0], [91.6, G0 + 1.2, -71.6], [92.6, G0 + 1.2, -71.6], 48)),
  shot(D0 - .25, 'yan', 'The door bursts open', mv([97.6, G0 + 2.2, -70.6], [97.55, G0 + 2.15, -70.65], [94.0, G0 + .9, -71.6], [95.0, G0 + .6, -71.7], 66)),
  shot(X('ys-wake', -.2), 'yan', 'General, wake up!', mv([94.5, G0 + 2.3, -70.2], [94.55, G0 + 2.25, -70.25], [96.4, G0 + .7, -72.6], [96.4, G0 + .7, -72.7], 62)),
  shot(X('ys-wake', 3.9), 'yan', 'Out of bed!', mv([94.3, G0 + 1.1, -70.6], [94.35, G0 + 1.1, -70.65], [96.2, G0 + .8, -73.1], [96.0, G0 + .7, -73.1], 60)),
  shot(X('aa-boots', -1.4), 'yan', 'Under the fur', mv([98.5, G0 + 2.2, -72.4], [98.45, G0 + 2.15, -72.4], [95.8, G0 + .8, -72.4], [95.8, G0 + .8, -72.4], 56)),
  shot(X('aa-boots', 1.8), 'yan', 'Where are my boots?!', mv([94.3, G0 + 1.85, -70.3], [94.35, G0 + 1.8, -70.35], [95.55, G0 + 1.75, -72.95], [95.55, G0 + 1.75, -72.95], 46)),
  // the sentry holds up the boot while Aaron hunts for it, and Aaron runs out past it (it flashed for 0.3 s after he had
  // gone, back inside an empty room: critic R3-10)
  shot(X('aa-boots', 3.5), 'yan', 'The boot', mv([97.4, G0 + 1.3, -70.3], [97.3, G0 + 1.3, -70.4], [95.2, G0 + 1.0, -72.1], [94.9, G0 + 1.0, -72.0], 46)),
  // he bursts out of the doorway in the shot (it held on an empty door and cut back inside: critic R1-12), then the boot he left
  shot(X('aa-boots', 4.9), 'yan', 'Out the door barefoot', mv([90.0, G0 + .9, -75.8], [90.05, G0 + .9, -75.7], [92.6, G0 + .45, -71.6], [91.2, G0 + .45, -71.5], 48)),
  shot(X('aa-boots', 6.3), 'yan', 'Barefoot up the stair', mv([93.0, G0 + 4.6, -68.6], [92.8, G0 + 6.6, -66.8], [89.9, G0 + 2.6, -69.0], [90.2, G0 + 8.7, -62.4], 50)),
  shot(XE('aa-boots', 2.0), 'yan', 'Cold! Cold!', mv([91.9, G0 + 10.3, -64.2], [91.85, G0 + 10.2, -64.1], [90.5, G0 + 8.5, -61.6], [90.5, G0 + 8.5, -61.6], 42)),
  shot(X('aa-arms', 1.0), 'yan', 'Every man to the wall!', mv([97.4, G0 + 5.0, -66.0], [97.3, G0 + 5.0, -65.8], [96.5, G0 + 9.5, -61.5], [96.5, G0 + 9.5, -61.5], 36)),
  shot(X('aa-arms', 2.4), 'yan', 'The defenders pour out', mv([86.0, G0 + 15, -70.0], [85.5, G0 + 14.6, -69.6], [72, G0 + 8.5, -61.5], [70, G0 + 8.5, -61.5], 50)),
  shot(X('aa-arms', 4.4), 'yan', 'The horde charges', mv([78.5, G0 + 13, -62.2], [79, G0 + 12.6, -61.8], [80, G0 + 1, -36], [80, G0 + 1, -45], 52)),
  shot(XE('aa-arms', .3), 'yan', 'Ladders against the wall', mv([71.0, G0 + 2.4, -50.6], [70.6, G0 + 2.4, -50.8], [66.5, G0 + 4.5, -59], [66.5, G0 + 5.5, -59.4], 54)),
  shot(X('ch-taunt', -.3), 'yan', 'The chief laughs up at the wall', mv([95.6, G0 + 12.8, -64.8], [95.65, G0 + 12.7, -64.7], [91.0, G0 + 1.6, -57.2], [91.0, G0 + 1.7, -57.2], 40)),
  shot(X('ch-taunt', 3.0), 'yan', 'Not one will come!', mv([93.4, G0 + 2.3, -58.1], [93.38, G0 + 2.3, -58.08], [91.0, G0 + 2.05, -57.2], [91.0, G0 + 2.05, -57.2], 40)),
  shot(X('ch-taunt', 6.3), 'yan', 'Aaron hears it', mv([96.1, G0 + 9.8, -58.5], [96.15, G0 + 9.75, -58.55], [96.5, G0 + 9.6, -61.5], [96.5, G0 + 9.6, -61.5], 36)),
  shot(X('ba-vanguard', 1.2), 'yan', 'Horse archers on the flank', mv([72, G0 + 3.2, -50.4], [73, G0 + 3.1, -50.7], [80, G0 + 2.0, -56.4], [82, G0 + 1.8, -57.0], 50)),
  shot(X('ba-vanguard', 6.4), 'yan', 'The Rong shoot back', mv([95.6, G0 + 2.7, -50.6], [95.3, G0 + 2.7, -50.8], [82, G0 + 1.8, -56], [80, G0 + 1.8, -56], 46)),
  shot(X('ba-vanguard', 2.4), 'yan', 'The riders hit the wall crowd', mv([88.5, G0 + 14.5, -57.2], [88.0, G0 + 14, -57.0], [75, G0 + 1, -58], [77, G0 + 1, -58], 54)),
  shot(X('ba-vanguard', 4.4), 'yan', 'Ridden down at the wall', mv([86.6, G0 + 1.7, -53.6], [86.9, G0 + 1.7, -53.8], [83.5, G0 + 1.2, -58], [84.5, G0 + 1.2, -58], 50)),
  shot(X('n-foot', -.3), 'yan', 'The Qi foot comes over the snow', mv([50, G0 + 6.5, -44.5], [51, G0 + 6.3, -44.8], [66, G0 + 1.5, -49], [68, G0 + 1.5, -49], 52)),
  shot(X('n-foot', 3.4), 'yan', 'The horse wheels back to the flank', mv([74, G0 + 6.6, -52], [74.6, G0 + 6.4, -52.4], [82, G0 + 1, -57.5], [81, G0 + 1, -57.5], 50)),
);
shots.sort((a, b) => a.at - b.at);
// Coverage for long talking shots (critic round 1: twenty shots over 9 s, up to 22.8 s, with near-frozen speakers;
// CAMERA_SHOTS.md): a shot that runs on past 8 s while someone speaks is cut into beats of about 3.6 s, alternating
// between its own camera and a close shot of whoever is speaking then, from alternate sides. If the speaker is not on
// screen at that moment, the beat keeps the shot's own camera. Narration-only shots are left to be staged by hand.
const NO_COVER = new Set(['Balin and Haldor flee to Jura', 'Father Galen!', 'Five ways better']); // 'Five ways better' keeps its look over Balin's shoulder at Haldor (the close-up of Balin hid him: round 4, 2-09) // their close shots were blocked (check-film-occlusion.mjs): staged by hand
{
  const LONG = 8, BEAT = 3.6, added = [];
  for (let i = 0; i < shots.length; i++) {
    const sh = shots[i], end = shots[i + 1]?.at ?? story.duration;
    if (end - sh.at <= LONG || NO_COVER.has(sh.name)) continue;
    let side = 1, own = true;
    for (let t0 = sh.at + BEAT; t0 < end - 2.2; t0 += BEAT) {
      own = !own;
      if (own) { added.push({ ...sh, at: t0, name: sh.name }); continue; }
      const line = story.lines.find(l => l.face && t0 + .8 >= l.start && t0 + .8 < l.start + (l.duration ?? l.est));
      const who = line && cast.find(a => a.name === line.face);
      if (!who) { own = true; continue; }
      const close = fr(who, 2.7, .55 * side, .06, 42), base = sh.cam; side = -side;
      added.push(shot(t0, sh.scene, `${sh.name} (${line.face})`, (t, k) => (who.visible ? close(t, k) : base(t, k))));
    }
  }
  shots.push(...added); shots.sort((a, b) => a.at - b.at);
}
// headroom for the fixed cameras that cut heads (check-film-framing.mjs, round 5): how far each shot's frame moves up,
// in units of the frame's half-height, so the top of the head it cut sits at about 0.8, under the letterbox (0.89)
const HEADROOM = {
  'A knight rewarded': .32, 'Hauled to the block': .3, 'The rotten melon': .41, 'Xander cornered': .3, 'Let me borrow a bow': .22,
  'Three-pound gold buckle': .29, 'Balin runs to him': .33, 'Berry jam!': .24, 'Unbolted at Tangfu': .15, 'Pickle him in sea brine!': .24,
  'Sir Balin pleads': .4, 'He shot ME!': .17, 'Five ways better': .6, 'Father Galen! (Haldor)': .31, 'Honor the Emperor, Repel Raiders': .27,
  'Ilian keeps the hat!': .53, 'Since when does snow run?': .3, 'The boot': .4, 'Out the door barefoot': .31, 'Cold! Cold!': .6,
  'Hooves on the snow': .17, 'A guard thrown back': .36, 'Into the second rank': .3, 'Haldor clears the breach': .55,
  'Rebuilding Westmarch in stone': .26, 'Fire on the Jin': .6,
};
for (const sh of shots) {
  const up = HEADROOM[sh.name]; if (!up) continue;
  const cam = sh.cam;
  sh.cam = (t, k) => { const c = cam(t, k), d = c.pos.distanceTo(c.look), a = Math.atan(up * Math.tan(T.MathUtils.degToRad(c.fov ?? 44) / 2)); c.look = c.look.clone(); c.look.y += Math.tan(a) * d; return c; };
}
// Wrap every shot with subtle living camera motion (WAR_ANIMATION.md §2) + directional impactCam shake/roll/punch-in (CAMERA_SHOTS.md)
const living = cam => (t, k) => {
  const c = cam(t, k);
  c.pos.lerp(c.look, Math.min(.06, .35 / Math.max(1, c.pos.distanceTo(c.look))) * k);
  return c;
};
for (const sh of shots) sh.cam = impactCam(living(sh.cam), ALL_IMPACTS);

// ------------------------------------------------------------------ weather particles (snow / forge sparks)
const FLAKE_N = 300;
const flakes = new T.InstancedMesh(new T.BoxGeometry(.06, .06, .06), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, depthWrite: false }), FLAKE_N);
flakes.frustumCulled = false; scene.add(flakes);
const _p = new T.Vector3(), _q = new T.Quaternion(), _s = new T.Vector3(1, 1, 1), _m = new T.Matrix4();
function drawWeather(t, sceneName) {
  flakes.count = 0;
  const isSnow = sceneName === 'yan' && t < X('ha-valley', -.5);
  const isRain = sceneName === 'swamp' && t > X('vi-summon') && t < X('n-ironwall', 2);
  const isEmber = (sceneName === 'strategy' && t < X('ha-emperor', -.4)) || (sceneName === 'westmarch' && t < X('n-rebuild', -.2));
  if (!isSnow && !isEmber && !isRain) return;
  const cam = stage.camera.position;
  flakes.material.color.setHex(isRain ? 0x9ab4d8 : isSnow ? 0xffffff : 0xffaa44).multiplyScalar(isSnow || isRain ? 1 : 2);
  for (let i = 0; i < FLAKE_N; i++) {
    const r1 = (i * .6180339) % 1, r2 = (i * .4142135) % 1, r3 = (i * .7320508) % 1;
    const fall = isRain ? 14 : isSnow ? 3.2 : -1.4, wind = isRain ? 1.5 : isSnow ? 4.2 : .6;
    const y = (((r2 * 14 - t * fall) % 14) + 14) % 14;
    _p.set(cam.x - 12 + ((r1 * 24 + t * wind) % 24), cam.y - 5 + y, cam.z - 12 + r3 * 24 + Math.sin(t + i) * .4);
    _q.identity(); _s.setScalar(isSnow ? 1 : .7); _m.compose(_p, _q, _s); flakes.setMatrixAt(i, _m);
  }
  flakes.count = FLAKE_N; flakes.instanceMatrix.needsUpdate = true;
}

// ------------------------------------------------------------------ the armies of Ch. VI and VII (cineArmy.js)
// The user: "the two battle scenes in Chapter VI are too short and not intense enough, and there are only a handful
// of soldiers... large groups of armies, cavalry, drums, arrows, sword fights, siege", and a battle with Chu's
// bog-benders, their beasts and magic, "intense and interesting, like the Lord of the Rings". The hero duels stay as
// they were (actors, blow by blow); around them hundreds of instanced soldiers, riders and beasts fight on the plan
// below (WAR_ANIMATION.md, "Armies"). History: Qi's march north against the Shanrong to save Yan (Zuo Zhuan, Duke Zhuang
// 30; Shiji), the Di sack of Wey whose duke loved cranes, and Qi's relief (Zuo Zhuan, Duke Min 2); the Chu battle at
// Reedford is invented: at Zhaoling (656 BCE) Qu Wan made a treaty without a fight.
const AE = -Math.PI / 2, AW = Math.PI / 2, AN = 0, AS = Math.PI;
const ground = (x, z) => G(x, z);
const R = (i, s) => hash(i, s, 7);
const volleyList = [], fireList = [], boltList = [];
// a volley that does something (user: "the arrow falls down but nothing happened to the soldiers standing there"):
// every archer looses at a man of the enemy unit where that man will be when the arrow comes down; about one in four
// strikes and drops him, the rest stick in the ground among the ranks (and stay there). Returns the arrows; deaths[i]
// gets the time slot i is struck. aimAt(slot, t) is where the man is at t (his plan without deaths).
function aimVolleys(times, archers, targets, aimAt, deaths, { seed = 1, hitP = .26, speed = 32, arc = .22, from = s => [s.x, ground(s.x, s.z) + 1.6, s.z] } = {}) {
  const out = [];
  times.forEach((vt, v) => {
    for (const s of archers) {
      const t0 = vt + R(s.i + v * 97, seed) * .35, j = Math.floor(R(s.i + v * 131, seed + 1) * targets.length), q = targets[j];
      const p0 = from(s), guess = aimAt(q, t0 + 1.6), T0 = Math.hypot(guess.x - p0[0], guess.z - p0[2]) / speed, p = aimAt(q, t0 + T0);
      const hit = R(s.i + v * 71, seed + 2) < hitP && !(deaths[q.i] < t0 + T0);
      const tx = hit ? p.x : p.x + (R(s.i + v, seed + 3) - .5) * 2.6, tz = hit ? p.z : p.z + (R(s.i + v, seed + 4) - .5) * 2.6;
      const to = [tx, ground(tx, tz) + (hit ? 1.25 : .15), tz], d = Math.hypot(to[0] - p0[0], to[2] - p0[2]);
      out.push({ from: p0, to, t0, T: d / speed, arc: d * arc, hit });
      if (hit) deaths[q.i] = Math.min(deaths[q.i] ?? Infinity, t0 + d / speed);
    }
  });
  return out;
}
// an archer draws over the second before he looses, and lets go on his time
const drawFor = (times, s, seed, t) => { for (let v = 0; v < times.length; v++) { const t0 = times[v] + R(s.i + v * 97, seed) * .35, u = t - t0; if (u > -1.3 && u < 0) return Math.min(1, (u + 1.3) / 1.1); } return 0; };
// shields up while arrows are coming down on you
const underArrows = (arrows, x, z, t) => arrows.some(a => t > a.t0 + a.T * .35 && t < a.t0 + a.T + .25 && Math.abs(a.to[0] - x) < 4 && Math.abs(a.to[2] - z) < 4);
const VOLLEYS_AT = scene.children.length;
const VOLLEYS = createVolleys(scene, 520);
// the volleys' arrows, thickened in this film (cineArmy.js is shared): 5 cm shafts were thinner than a pixel across a
// battlefield, and no arrow was seen to land in any of the three battles (critic R2-08)
for (const m of scene.children.slice(VOLLEYS_AT)) if (m.isInstancedMesh) { const p = m.geometry.parameters ?? {}; if ((p.width ?? 1) < .1) m.geometry.scale(1.8, 1.8, 1.2); else m.geometry.scale(1.5, 1.5, 1.4); }
const FIRE = createFireballs(scene, 24), BOLTS = createLightning(scene, 6);
// the witches' fire as fire (the user: "the fireball blasting effect is really fake. I want some real fireball effect with
// good explosion and lighting effect"): cineFireball.js; the old FIRE stays hidden
const MAGIC_FX = createFireMagic(scene, { ground: (x, z) => G(x, z) });
const armyOf = o => createArmy(scene, o);
// every soldier and horse of the armies is an instanced copy of a polished model: the cast's own soldiers and the game's
// horse (WAR_ANIMATION.md, "One polished soldier, duplicated"); never a separate, cruder crowd figure
// every army's men fight with their bodies, not only their arms (the user: "they are just standing there waving their
// arms ... Make sure they can run, turn their body, swing sword as described in SWORD_FIGHT.md"): a man in the melee
// stands in a fighting stance (feet apart, a knee bent, crouched a little), turns away into the wind-up and through into
// the strike, steps into the blow and back out of it, and shifts his feet between blows. In episode 2's own code until
// episode 1 is rendered and re-checked (its session asked that cineArmy.js stay as it is until then).
// an army's sword is held blade forward (CHARACTER.md "The grip"; SWORD_FIGHT.md §3: a +Y blade needs the wrist pitched
// forward). A crowd copies its template's hand as built, with no wrist to pose, so a sword built up the forearm pointed
// back over every rider's shoulder once his arm came forward (the user: "Qi soldiers still hold sword in backward way"):
// the tilt goes on the sword itself, as on the game's axe
function bladeForward(fig) {
  const p = fig?.props?.sword; if (p && !p.userData.bladeSet && !p.userData.mcSword) { p.rotation.set(-1.42, .08, -.12); p.userData.bladeSet = true; }
  return fig;
}
// an army's bow stands upright across the line of aim when the bow arm comes up (ARCHERY.md §1: the bow upright, the
// string toward the archer): bow() builds its limbs along the grip's +Y, along the forearm, and the archer armies held
// their bows like sticks pointed at the enemy ("the archers are holding bows is a weird way"). Turned a quarter about
// the grip's x, the limbs lie along the hand's z: vertical with the arm raised forward, the string (bow +Z) toward him.
function bowUpright(fig) {
  const b = fig?.props?.bow; if (b && !b.userData.crowdBow) { b.rotation.set(-Math.PI / 2, 0, 0); b.userData.crowdBow = true; }
  return fig;
}
const ARMY_TEMPLATES = []; window.__armyTemplates = ARMY_TEMPLATES; // for check-film-swords.mjs: how each army holds its blade
let FRAME_T = 0;
function meleeMotion(f, i) {
  // the fallen let their weapon go: it lies on the ground beside the body, arms at the sides (they lay holding axes
  // straight up; an arm laid along the ground above the head still pointed the axe at the sky: critic R2-32, round 4 3-06)
  if (f && f.dead > .6 && !f.drop) { const y = f.yaw ?? 0, side = (i % 2 ? 1 : -1) * .75; return { ...f, armR: .25, armL: .25, elbowR: .2, elbowL: .2, brandish: 0, attack: 0, drop: { x: f.x + Math.cos(y) * side, z: f.z - Math.sin(y) * side, yaw: y + .7 + (i % 5) * .3, u: 1 } }; }
  if (!f || f.dead || f.routing || (f.drop && f.drop.u > .3) || f.draw || !(f.fighting || f.attack > 0)) return f;
  const k = clamp(f.attack ?? 0), seed = (i * .618) % 1;
  const wind = k < .55 ? Math.sin(Math.PI / 2 * k / .55) : Math.max(0, 1 - (k - .55) / .1);
  const strike = k >= .5 ? Math.sin(Math.PI * clamp((k - .5) / .4)) : 0;
  const yaw = f.yaw ?? 0, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  const lunge = .38 * strike - .1 * wind, side = .14 * Math.sin((FRAME_T * .55 + seed) * Math.PI * 2);
  return { ...f, x: f.x + fx * lunge + rx * side, z: f.z + fz * lunge + rz * side, yaw: yaw - .5 * wind + .45 * strike,
    lean: (f.lean ?? 0) + .3 * strike - .12 * wind, stride: Math.max(f.stride ?? 0, .5 + .35 * strike),
    phase: Math.PI / 2 + .25 * Math.sin((FRAME_T * 1.1 + seed) * Math.PI * 2), lift: (f.lift ?? 0) - .05 - .05 * strike, fighting: true,
    // the blow's own arc (SWORD_FIGHT.md): wound up high behind the shoulder, the elbow cocked; a fast strike down and
    // forward, the elbow straightening; back to guard; the shield arm up to cover
    armR: f.armR ?? (k < .55 ? lerp(1.1, 2.85, wind) : k < .7 ? lerp(2.85, .45, clamp((k - .55) / .15)) : lerp(.45, 1.1, clamp((k - .7) / .3))),
    elbowR: f.elbowR ?? (k < .55 ? .5 + 1.2 * wind : k < .7 ? lerp(1.7, .1, clamp((k - .55) / .15)) : lerp(.1, .5, clamp((k - .7) / .3))),
    guard: Math.max(f.guard ?? 0, .7) };
}
const ARMY_LIST = [], modelArmy = o => { const a = createModelArmy(scene, { faceSets: EXPRESSIONS, ...o, ...(o.figure && { figure: () => { const fig = bowUpright(bladeForward(gameSword(gameAxe(o.figure()), true))); ARMY_TEMPLATES.push({ fig, weapon: o.weapon ?? null, kind: o.kind ?? 'foot' }); if (fig.spec) layerOutfitPosed(fig, q => poseFigure(fig, q), LAYER_POSES, { includeHidden: true }); else layerOutfit(fig, { includeHidden: true }); return fig; } }) }); ARMY_LIST.push({ weapon: o.weapon ?? null, kind: o.kind ?? 'man', army: a });
  if (o.kind !== 'horse' && o.kind !== 'beast' && o.weapon !== 'bow') { const draw0 = a.draw; a.draw = list => draw0(list.map((fig, i) => meleeMotion(fig, i))); }
  return a; };
window.__armies = ARMY_LIST; // for film/scripts/check-film-weapons.mjs: what each army carries
// Luvale's column behind Prince Jasper (drawLuvale): declared here, after modelArmy
const LUVALE_ARMY = modelArmy({ n: 24, figure: () => westmarchGuard(5), weapon: 'sword' });
// No spears anywhere (the user: "don't use spear at all ... the soldiers with spear looks super stiff"): every soldier
// fights with a sword (or, among the enemy, an axe) and a shield; the only ways to fight are the horse, the bow and the
// sword (film/guides/WAR_ANIMATION.md "Three ways to fight").
const qiSwordsman = () => { const f = unspear(qiMariner(0)); f.props.sword = sword(f.handR, '#d4d9de', .92, '#c8a038'); f.props.shield = shield(f.armL, '#1b47a4', '#d8aa38', [.58, .88]); return f; };
const qiSpearman = qiSwordsman; // (the old name, kept for the drummers' and the archers' templates)
const yanSwordsman = () => { const f = unspear(yanScout(0)); f.props.sword = sword(f.handR, '#c8ccd0', .86, '#6a6e78'); f.props.shield = shield(f.armL, '#2a3448', '#e8e6e0', [.54, .82]); return f; };
const bogAxeman = () => { const f = bogArcher(0); if (f.props.bow) { f.props.bow.parent?.remove(f.props.bow); delete f.props.bow; } f.props.axe = axe(f.handR, '#8a9098', 1.05, true); return f; };
// a drummer: the Qi soldier with his spear put away and a stick in each fist, held out past the knuckles (user: "they should be
// holding drum sticks since they are drumming")
// a drummer's sticks are in his fists (the user: "the drum stick are not even held in the drummer's hand"; DRUMMING.md)
const qiDrummer = () => { const f = qiMariner(2); f.props.spear.visible = false; for (const h of [f.handL, f.handR]) makeDrumStick(h); return f; };
const qiArcher = () => { const f = qiMariner(1); f.props.spear.visible = false; f.props.bow = bow(f.handL); return f; };
const COATS = [[2], [3], [4], [6]].map(([c]) => () => gameHorse({ name: 'armyHorse' + c, coat: c }));
const BARDED = [0, 1].map(k => () => { const h = gameHorse({ name: 'teamHorse' + k, coat: [2, 6][k], armour: true }); h.model.armorMesh.material.color.set([0x1b47a4, 0x173e90][k]); h.model.headArmorMesh.visible = true; return h; });
// the crowd never stands on the actors: an instanced figure within 1.7 m of a hero (a duel's pocket) steps aside to
// 1.7 m (WAR_ANIMATION.md: the champion's duel has an open pocket, the armies fight round it)
let ACTORS_NOW = [];
const placeY = (f, rad = 0) => { // rad: how far the body reaches past its centre (a ravager 1.5 m)
  for (const a of ACTORS_NOW) {
    const dx = f.x - a.x, dz = f.z - a.z, d = Math.hypot(dx, dz), r = a.r + rad;
    if (d < r) { const k = d > 1e-3 ? r / d : 0; f = { ...f, x: a.x + (d > 1e-3 ? dx * k : r), z: a.z + dz * k }; }
  }
  // a crowd man never stands on top of a tree trunk, a pillar or a wall (the ground there is what he walks on)
  // (Yan's snow hills are ground to walk on: the men fleeing up them stay on the slope)
  const gy = ground(f.x, f.z), hills = GROUND_SCENE === 'yan' && f.z >= -36 && f.x >= 0 && f.x <= 127, y = !hills && gy > G0 + 2.5 ? G0 : gy;
  return { ...f, y, dropY: f.drop ? Math.min(ground(f.drop.x, f.drop.z), G0 + 2.5) : undefined };
};

// ---- Yan, 663 BCE: the Hegemon's host marches north, Wuzhong horsemen at its flank; archers loose on the drum, the
// cavalry charges through the raider army, the foot breaks it; the raiders run for their spiked stockade at Lingzhi,
// and Qi's chariots break the stockade (story: n-march, ha-loose, n-yan, n-stockade)
// THE PLAN (WAR_ANIMATION.md, "Write the battle plan before placing a man"; the user: "the enemy soldiers march right
// behind the Qi soldiers and the Qi soldiers are just drumming as if nothing is happening"). The field runs west-east
// under Yan's wall (north, z -61). 1 Siege: the raiders crowd the wall facing north, yelling and shooting at it; the
// ballista answers. 2 March: Qi's host comes in from the west in order: spearmen in front, archers behind them,
// the drummers at the rear facing the way the host goes, and the allied horsemen (in Qi blue) on the north flank level
// with the foot, never behind it. 3 Turn: the raiders see it, turn from the wall and back south into a line facing
// west. 4 Volleys: Qi halts and deploys; the archers shoot over their own foot. 5 Charge: the drums double, the
// cavalry charges diagonally into the raiders' north flank while the spear line closes; men fall where the horses
// reach them. 6 Rout, east. 7 Lingzhi, next morning: chariots before the foot break the stockade.
// the moments (battle-design.md, Yan): the east wall breaks, Qi arrives, the Rong turn and send their bait, the volley,
// the horse rides after the bait into the pines, the ambush, the squads advance on the drum, the lock (YI), the gate
// opens, the rout
const Y_WALL = X('aa-wall'), Y_TURN = X('n-foot', 1.0), Y_VAN = X('ba-vanguard', .4), Y_DESC = X('ys-snow', -1.5), Y_LAUNCH = X('aa-arms', 1.0), Y_RAIDGO = X('aa-arms', 1.6), YLURE = X('n-lure'), Y_CAVGO = XE('ha-loose', .1), Y_AMB = X('ba-ambush', -1.4);
const Y_ADV = XE('ha-squads', -.4), Y_OPEN = X('aa-gate', .6), Y_FIELD_END = Infinity; // the battle ends on the rout and the pursuit (Lingzhi is cut)
const Y0 = X('n-march', -.4), YL = X('ha-loose'), Y_ROUT = YI + 10.4, Y_ST = X('n-stockade'), Y_GATE = X('n-stockade', 5.4), Y_END = MARES_T;
const STOCK_X = 108.5;
const Y_QI = modelArmy({ n: 112, figure: qiSwordsman, weapon: 'sword' });
const Y_QI_S = formation({ rows: 11, cols: 10, front: [86, -48.5], yaw: AE, spacing: .95, rowGap: 1.05, seed: 11 }).map(q => ({ ...q, z: q.z + (q.col >= 5 ? .45 : -.45) })); // Guan Zhong's squads of five: two squads abreast in every rank, a gap between them
const Y_ARCH = modelArmy({ n: 30, figure: qiArcher, weapon: 'bow' });
const Y_ARCH_S = formation({ rows: 3, cols: 10, front: [69.5, -48.5], yaw: AE, spacing: .75, rowGap: 1.0, seed: 12 }); // behind the spearmen, marching with them
const Y_CAV = modelArmy({ n: 24, kind: 'horse', figure: qiSwordsman, horses: COATS, weapon: 'sword' }); // the allied Wuzhong horse, in the host's blue so they read as allies
const Y_CAV_S = formation({ rows: 8, cols: 3, front: [80, -56.1], yaw: AE, spacing: 1.0, rowGap: 2.4, seed: 13 }); // clear of Yan's tower (R2-23) // the north flank: three files along the wall's frozen moat
const Y_RAID = modelArmy({ n: 117, figure: () => mountainRaider(0), weapon: 'axe' });
const Y_RAID_S = formation({ rows: 13, cols: 9, front: [96, -48.5], yaw: AW, spacing: 1.0, rowGap: .95, jitter: .45, seed: 14 }); // the Rong: a loose crowd, not a drilled block
const Y_WOLF = modelArmy({ n: 10, kind: 'beast', beast: 'wolf', figure: () => beast({ kind: 'wolf', name: 'armyWolf', coat: '#7a766e', scale: 1.5 }) });
const Y_WOLF_S = Array.from({ length: 10 }, (_, i) => ({ i, row: 0, col: i, seed: hash(i, 15, 3), x: 122.5 + hash(i, 15, 4) * 7, z: -58.2 + hash(i, 15, 5) * 6 })); // hidden in the pine grove with the ambush
const Y_DRUMS = createDrums(scene, 3, { crewArmy: n => modelArmy({ n, figure: qiDrummer, weapon: 'sticks' }) }); Y_DRUMS.group.rotation.y = AE; // the drummers face the way the host goes, at its rear
// the raiders' stockade at Lingzhi: sharpened spruce logs leaning west. Qi's war chariots break it (user: "you are not
// supposed to climb those blockade. There should be war wagons rush through"): in the Spring and Autumn period the
// four-horse chariot with its crew of three (driver in the middle, archer on the left, dagger-axe man on the right)
// was the shock arm, the foot following it into the gap. Each log knocked flat stays flat.
const STOCKADE = new T.Group(); scene.add(STOCKADE); STOCKADE.position.set(STOCK_X, G0, -48);
const LOGS = [];
for (let k = -5; k <= 5; k++) { const g = new T.Group(); g.position.set(0, 0, k * .78); STOCKADE.add(g); const s0 = part(g, [.4, 3.0, .4], [0, 1.3, 0], '#5a4026'); part(g, [.28, .5, .28], [-.5, 2.75, 0], '#8a6a44').rotation.z = .35; s0.rotation.z = .35; g.userData.cap = g.children[1]; LOGS.push({ g, z: -48 + k * .78, k }); }
// the chariots: [z, lag]; the lead in the middle, the wings half a second behind
const CHARIOTS = [[-48, 0], [-51.3, .45], [-44.7, .8]].map(([z, lag]) => {
  const g = new T.Group(); scene.add(g); g.visible = false;
  const BRONZE = { metalness: .75, roughness: .35 };
  part(g, [1.1, .08, 1.4], [0, .95, 0], '#6a4a2a');                        // the car's floor
  part(g, [.08, .55, 1.4], [.55, 1.25, 0], '#7a5434'); part(g, [1.1, .55, .08], [0, 1.25, -.7], '#7a5434'); part(g, [1.1, .55, .08], [0, 1.25, .7], '#7a5434');
  part(g, [.1, .08, 1.44], [.56, 1.53, 0], '#c8a040', BRONZE);              // bronze rail
  part(g, [.1, .1, 2.2], [0, .72, 0], '#4a3220');                           // the axle
  part(g, [3.6, .1, .1], [2.3, 1.0, 0], '#5a3c22'); part(g, [.12, .12, 2.2], [3.9, 1.35, 0], '#5a3c22'); // pole and yoke
  part(g, [.5, .16, .16], [4.35, 1.0, 0], '#c8a040', BRONZE);               // the bronze pole-end
  const wheels = [-1, 1].map(sd => { const w = new T.Group(); w.position.set(0, .72, sd * 1.05); g.add(w);
    const rim = new T.Mesh(new T.TorusGeometry(.68, .06, 6, 18), new T.MeshStandardMaterial({ color: 0x5a3c22, roughness: .8 })); w.add(rim);
    for (let r = 0; r < 4; r++) part(w, [1.32, .05, .05], [0, 0, 0], '#6a4a2a', null, [0, 0, r * Math.PI / 4]);
    part(w, [.18, .18, .22], [0, 0, 0], '#c8a040', BRONZE); return w; });
  g.userData = { wheels, z, lag };
  return g;
});
const CH_TEAM = modelArmy({ n: 12, kind: 'horse', rider: false, horses: BARDED });
const CH_XHIT = STOCK_X - 4.2; // where the car is when the team's chests reach the logs
const chariotX = (c, t) => { const L = c.userData.lag, h = Y_GATE + L; return advanceKeys([[h - 2.7, 87.5], [h, CH_XHIT], [h + 1.4, CH_XHIT + 9.5], [h + 3.2, CH_XHIT + 14]])(t); };
const logFallAt = l => { let best = Infinity; for (const c of CHARIOTS) if (Math.abs(c.userData.z - l.z) < 1.5) best = Math.min(best, Y_GATE + c.userData.lag + .05 + Math.abs(c.userData.z - l.z) * .06); return best; };
for (const l of LOGS) l.fall = logFallAt(l);
// when a chariot's team reaches a man standing at (x, z) in its lane (|dz| < 1.4), and which side he is thrown to
const _raidHit = new Map();
const raidHitAt = (i, x, z) => {
  if (_raidHit.has(i)) return _raidHit.get(i);
  let out = { t: Infinity, side: 1 };
  for (const c of CHARIOTS) {
    const dz = z - c.userData.z; if (Math.abs(dz) > 1.4) continue;
    for (let t = Y_GATE - 1; t < Y_GATE + 5; t += .02) if (chariotX(c, t) + 3.7 >= x) { if (t < out.t) out = { t, side: dz < 0 ? -1 : 1 }; break; }
  }
  _raidHit.set(i, out); return out;
};
for (const o of [STOCKADE, Y_DRUMS.group]) o.visible = false;
// a path of [t, x, z] keys: where a man is at t, which way he faces (the way he moves, or the last way he moved), and
// how fast he goes (for the gait)
function pathAt(keys, t) {
  if (t <= keys[0][0]) return { x: keys[0][1], z: keys[0][2], v: 0, yaw: keys[0][3] ?? null };
  for (let i = 1; i < keys.length; i++) {
    const [t1, x1, z1] = keys[i];
    if (t <= t1) {
      const [t0, x0, z0] = keys[i - 1], k = (t - t0) / Math.max(1e-6, t1 - t0), dx = x1 - x0, dz = z1 - z0, d = Math.hypot(dx, dz);
      return { x: x0 + dx * k, z: z0 + dz * k, v: d / Math.max(1e-6, t1 - t0), yaw: d > .05 ? Math.atan2(-dx, -dz) : keys[i][3] ?? null };
    }
  }
  const l = keys.at(-1); return { x: l[1], z: l[2], v: 0, yaw: l[3] ?? null };
}
// keys for a run from point to point at a speed, starting at t0
const runKeys = (t0, pts, speed, yawEnd) => { const out = [[t0, pts[0][0], pts[0][1]]]; let t = t0; for (let i = 1; i < pts.length; i++) { t += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) / speed; out.push([t, pts[i][0], pts[i][1]]); } if (yawEnd !== undefined) out.at(-1)[3] = yawEnd; return out; };

// ---- the Qi foot: march in, halt, stand while the archers and the horse act; on Haldor's order the squads advance on
// the drum, a step on each beat and a halt between (Guan Zhong's squads: "advance on the drum"), lock with the Rong at
// YI, bend back a step when Haldor goes down, push again when Yan sallies, pursue
const QI_STEPS = []; for (let k = 0; k < 5; k++) QI_STEPS.push([Y_ADV + k * .6, -1 + k * .8], [Y_ADV + k * .6 + .3, -1 + (k + 1) * .8]);
const yQiAdv = advanceKeys([[Y0, -24], [X('n-foot', -.5), -15], [X('n-foot', 6.5), -5], [XE('ha-squads', .15), -5], [YI - .1, 3], [YI + 5, 3], [YI + 6.3, 2.2], [YI + 8.4, 2.2], [Y_ROUT, 4.5], [Y_ROUT + 4, 11], [Y_ST + .19, 11], [Y_ST + .2, -3.5], [Y_GATE + .3, -3.5], [Y_GATE + 4.5, 26]]); // Lingzhi, another morning (from the cut): the foot formed up behind the chariots, then pours through the gap after them
// the charge breaks the Rong: Qi's two squads drive on past the first contact as wedges along their lanes; the Rong in
// a lane are shoved aside as the wedge's tip reaches them, into three knots (north, between the wedges, south), and each
// knot fights the wedge flank beside it, the wedge men turned out to meet them
const LANES = [-50.9, -46.1], LANE_W = 1.7, WEDGE_T = YI - .1;
const wedge = t => 5.5 * ease(clamp((t - WEDGE_T) / 2.6));
function breakQi(f, q, t) {
  // the charge: every man runs with his sword raised ahead of him, ready to strike (a sword hanging at the side in a run
  // reads as an empty hand: "why most Qi soldiers don't have swords in their hands")
  if (!f.dead && !f.routing && t > XE('ha-squads', .1) && t < WEDGE_T + .6 && !(f.attack > 0)) { f.armR = 1.45 + .15 * Math.sin(t * 9 + q.seed * 6); f.elbowR = .55; f.expr = 'fierce'; }
  if (f.dead || f.routing || t < WEDGE_T || t > Y_ROUT) return f;
  const lane = LANES.find(z => Math.abs(q.z - z) < 2.3); if (lane === undefined) return f;
  f.x += wedge(t) * (.55 + .45 * (1 - Math.abs(q.z - lane) / 2.3));
  if (t > WEDGE_T + .9 && Math.abs(f.z - lane) > LANE_W * .5) { const side = Math.sign(f.z - lane); f.yaw = AE - side * 1.15; f.fighting = true; f.attack = ((t - WEDGE_T) * 1.25 + q.seed) % 1; f.brandish = 0; }
  return f;
}
function breakRong(f, q, t) {
  if (!f.dead && !f.routing && t > Y_ADV && t < WEDGE_T + .4 && !(f.attack > 0)) { f.armR = 1.5 + .2 * Math.sin(t * 8 + q.seed * 6); f.elbowR = .5; } // axes raised in their surge
  if (f.dead || f.routing || t < WEDGE_T || t > Y_ROUT) return f;
  const tip = 86 + yQiAdv(t) + wedge(t);
  for (const lane of LANES) {
    const d = f.z - lane; if (Math.abs(d) >= LANE_W) continue;
    const k = ease(clamp((tip + 2.5 - f.x) / 2.2)); if (k <= 0) continue;
    const side = Math.abs(d) < .05 ? (q.seed < .5 ? -1 : 1) : Math.sign(d);
    f.z = lerp(f.z, lane + side * (LANE_W + .35 + q.seed * .7), k); f.x += .8 * k;
    f.yaw = AW + side * 1.1 * k; f.fighting = true; f.attack = ((t - WEDGE_T) * 1.3 + q.seed) % 1; f.brandish = 0;
  }
  return f;
}
const Y_QI_PLAN = { yaw: AE, advance: yQiAdv, fight: [YI, Y_ROUT], ranks: 2, die: q => q.row < 2 && R(q.i, 21) < .24 ? YI + .6 + R(q.i, 22) * 8.4 : Infinity };

// ---- the horse: on the north flank along the frozen moat; on the double drum it rides after the fleeing bait, along the
// wall past the Rong flank, into the pines; the ambush; it fights, wheels and rides back to the line; it pursues at the rout
// through the melee the horse keeps pressing in (it stood 3.2 s on straight legs: critic R3-13), and each horse jostles
// forward and back on its own rhythm, so its legs keep working
const cavMarch = advanceKeys([[Y0, -24], [Y_VAN, -20], [Y_VAN + 4.4, 9], [Y_VAN + 7.6, 13], [Y_VAN + 10.6, -7], [Y_VAN + 12.6, -2], [YLURE + 1, -2]]);
const cavMill = (q, td) => .7 * clamp((td - Y_VAN - 4.3) / .5) * (1 - clamp((td - Y_VAN - 7.1) / .5)) * Math.sin((td - Y_VAN) * 1.8 + q.seed * 6.3);
const cavE = advanceKeys([[Y_ROUT, 0], [Y_ROUT + 4.5, 34]]); // no ride into the pines (the ambush is cut): it holds the line until the rout
const CAV_DIE = Y_CAV_S.map(() => Infinity); // no ambush, no riders brought down by it
function cavAt(q, t) {
  const td = Math.min(t, CAV_DIE[q.i]), e = cavE(td), x = q.x + cavMarch(td) + e + cavMill(q, td), v = (cavE(td + .05) + cavMarch(td + .05) + cavMill(q, td + .05) - cavE(td - .05) - cavMarch(td - .05) - cavMill(q, td - .05)) / .1;
  const turning = clamp((td - Y_AMB - 2.6) / .8), back = td > Y_AMB + 2.6 && td < Y_AMB + 8.6;
  const w1 = ease(clamp((td - Y_VAN - 7.6) / .6)) * (1 - ease(clamp((td - Y_VAN - 10.6) / .8))); // the first charge: wheel, ride back, wheel again
  const yaw = back ? AE + (AW - AE) * ease(turning) : AE + (AW - AE) * w1;
  const fighting = ((td >= Y_AMB && td < Y_AMB + 2.7) || (td >= Y_VAN + 4.0 && td < Y_VAN + 7.6)) && q.row < 3;
  const dead = t > CAV_DIE[q.i] ? clamp((t - CAV_DIE[q.i]) / .6) : 0;
  return { x, z: q.z, yaw, stride: dead ? 0 : clamp(Math.abs(v) / 9), gallop: dead ? 0 : clamp(Math.abs(v) / 8), phase: x / 4 * Math.PI * 2 + q.seed * 6, attack: fighting && !dead ? ((td - Y_AMB) * 1.3 + q.seed) % 1 : 0, fighting, dead, fallDir: q.seed < .5 ? 1 : -1, expr: dead > .5 ? 'dead' : fighting || Math.abs(v) > 3 ? 'fierce' : 'stern' };
}

// ---- the Rong bait band: out of the crowd at the Qi line, taunting; the volley; then flight along the wall into the pines
// (the old trick: let them chase you), the fight there, and the chase after the horse back towards the line
const Y_BAIT = modelArmy({ n: 24, figure: () => mountainRaider(5), weapon: 'axe' });
const BAIT_S = formation({ rows: 2, cols: 12, front: [94.8, -48.5], yaw: AW, spacing: .85, rowGap: .9, jitter: .3, seed: 16 });
const BG = YLURE + 3, BF = YL + 2.0;
const BAIT_KEYS = BAIT_S.map(q => {
  const fx = q.x - 4.5, a = [96.5 + q.col * .4, -57.3 - q.row * .55], g = [120.5 + R(q.i, 301) * 6, -58.4 + R(q.i, 302) * 6], c = [103 + R(q.i, 303) * 5, -57.5 + R(q.i, 304) * 2.6];
  const flee = runKeys(BF + R(q.i, 305) * .3, [[fx, q.z], a, g], 6.2, AW);
  return [[BG, q.x, q.z, AW], [BG + 1.3, fx, q.z, AW], [flee[0][0], fx, q.z, AW], ...flee.slice(1), [Y_AMB + 2.6, g[0], g[1], AW], ...runKeys(Y_AMB + 2.6, [g, c], 4.8, AW).slice(1)];
});
const baitAt = (q, t) => { const p = pathAt(BAIT_KEYS[q.i], t); return { x: p.x, z: p.z, yaw: p.yaw ?? AW, v: p.v }; };

// ---- the ambush in the pines (30 men and the wolves), still until the horse is among the trees; then into it, after
// it, until Yan's crossbows on the wall stop them short of the line
const Y_AMBUSH = modelArmy({ n: 30, figure: () => mountainRaider(7), weapon: 'axe' });
for (const a of [Y_BAIT, Y_AMBUSH, Y_WOLF]) a.draw = () => a.hide(); // the lure and the ambush are cut
// hidden among the trunks, never on one (the grove's pines: brokenSetsEp2.js)
const PINES = [[121, -55.5], [122, -53], [124, -59], [126, -55], [128, -51], [129, -58], [131, -54], [121, -50], [125, -50.5], [132, -59], [118, -54], [130, -50]].map(([x, z]) => [Math.round(x) + .5, Math.round(z) + .5]);
const clearOfPines = (x, z) => PINES.every(([px, pz]) => Math.hypot(px - x, pz - z) > 1.1);
const AMB_S = Array.from({ length: 30 }, (_, i) => { let k = 0, x, z; do { x = 119.6 + R(i + k * 101, 312) * 11.5; z = -59.3 + R(i + k * 101, 313) * 8.6; k++; } while (!clearOfPines(x, z) && k < 20); return { i, seed: R(i, 311), x, z }; });
const AMB_KEYS = AMB_S.map(q => {
  const c = [116.5 + R(q.i, 316) * 3.5, -58.6 + R(q.i, 317) * 4], h = [104 + R(q.i, 314) * 6, -58.2 + R(q.i, 315) * 3.6];
  const go = runKeys(Y_AMB + R(q.i, 318) * .4, [[q.x, q.z], c], 6.4, AW);
  return [[Y_AMB, q.x, q.z, AW], ...go.slice(1), [Y_AMB + 2.7, c[0], c[1], AW], ...runKeys(Y_AMB + 2.7, [c, h], 4.6, AW).slice(1)];
});
const WOLF_KEYS = Y_WOLF_S.map(q => {
  const c = [117 + R(q.i, 341) * 3, -58.4 + R(q.i, 342) * 3.6], h = [99 + R(q.i, 343) * 5, -57.8 + R(q.i, 344) * 2.6];
  return [[Y_AMB - .3, q.x, q.z, AW], ...runKeys(Y_AMB - .3, [[q.x, q.z], c], 9, AW).slice(1), [Y_AMB + 2.5, c[0], c[1], AW], ...runKeys(Y_AMB + 2.5, [c, h], 7.5, AW).slice(1)];
});

// ---- Yan's sally: the garrison waits in the gateway; the gate opens; they pour out in a column and run into the Rong's
// north flank (the bait, the ambush and the crowd's north edge, who never help each other once they break)
const Y_SALLYA = modelArmy({ n: 36, figure: yanSwordsman, weapon: 'sword' });
const SALLY_S = Array.from({ length: 36 }, (_, i) => { const col = i % 6, row = Math.floor(i / 6); return { i, col, row, seed: R(i, 331), x: 94.4 + col * .95, z: -63.4 - row * .95, tx: 97 + R(i, 332) * 11, tz: -57.2 + R(i, 333) * 4 }; });
const SALLY_KEYS = SALLY_S.map(q => { const go = runKeys(Y_OPEN + .5 + q.row * .18 + q.col * .05, [[q.x, q.z], [q.x + (q.col - 1.5) * .4, -58.4], [q.tx, q.tz]], 5.6, AE); return [[go[0][0], q.x, q.z, AS], ...go.slice(1), [Y_ROUT + q.seed * .4, q.tx, q.tz, AE], [Y_ROUT + 3.5 + q.seed * .4, q.tx + 14, q.tz + 1.5, AE]]; });
const SALLY_HIT = Math.min(...SALLY_KEYS.map(k => k[2][0])); // the first man of the column reaches the Rong
const SALLY_DIE = SALLY_S.map(q => R(q.i, 334) < .12 ? SALLY_KEYS[q.i][2][0] + .4 + R(q.i, 335) * 1.4 : Infinity);

// ---- the Rong crowd: at the wall until the turn, then a loose crowd facing west; at Haldor's order they charge (the
// Rong never wait), lock at YI, push the Qi back a step when Haldor goes down; their north edge turns on the horse as it
// rides past and on Yan's sally; they break band by band and all run at Y_ROUT, throwing their weapons down
const yRaidAdv = advanceKeys([[Y0, 0], [Y_ADV - .2, 0], [YI - .2, 5], [YI + 5, 5], [YI + 6.3, 6], [YI + 8.4, 6]]);
const yRaidDie = q => {
  if (q.col >= 8 && R(q.i, 1) < .4) return Y_CAVGO + .9 + (q.x - 84) / 9 + R(q.i, 2) * .3;   // speared by the horse riding past
  if (q.row < 3 && R(q.i, 3) < .42) return YI + .5 + R(q.i, 4) * 9;                         // cut down in the melee
  if (q.col >= 6 && R(q.i, 5) < .3) return SALLY_HIT + .6 + R(q.i, 6) * 2;                  // speared by Yan's sally
  return Infinity;
};
const Y_RAID_PLAN = { yaw: AW, advance: yRaidAdv, fight: [YI - .2, Y_ROUT], ranks: 3, die: yRaidDie, rout: { at: Y_ROUT, yaw: AE, speed: 5.5 } };
// the archers' volleys: at the bait band as it taunts the line, then over their own foot into the Rong's middle ranks
const Y_VOLLEY_T = [YL + .9, // the loose inside "Archers—loose!", after a full draw on screen (they showed lowered bows: R3-12)
  XE('ha-squads', -1.6), YI + 1.6], Y_ST_VOLLEY_T = [Y_ST + 1.2, Y_ST + 3.6];
const BAIT_DEATH = [], Y_ARROW_DEATH = [];
const archFrom = q => [q.x - 1 + .3, ground(q.x - 1, q.z) + 1.6, q.z];
const Y_ARROWS = [
  // (the user: "after shooting so many arrows, I barely see arrows falling into enemy's group and I almost didn't see any
  // enemy fell down"): the first volley into the front half of the mass, where the lens sees the men drop; the next
  // ones deeper; four in ten and three in ten of the arrows find a man
  ...aimVolleys([YL + .9], Y_ARCH_S, Y_RAID_S.filter(q => q.row >= 1 && q.row < 8), (q, t) => soldierAt(q, t, { yaw: AW, advance: yRaidAdv }), Y_ARROW_DEATH, { seed: 43, hitP: .42, from: archFrom }),
  ...aimVolleys([XE('ha-squads', -1.6), YI + 1.6], Y_ARCH_S, Y_RAID_S.filter(q => q.row >= 3 && q.row < 10), (q, t) => soldierAt(q, t, { yaw: AW, advance: yRaidAdv }), Y_ARROW_DEATH, { seed: 40, hitP: .32, from: archFrom }),
];
{ const die0 = Y_RAID_PLAN.die; Y_RAID_PLAN.die = q => Math.min(die0(q), Y_ARROW_DEATH[q.i] ?? Infinity); }
// who breaks before the rout: the north edge where Yan's sally comes in
Y_RAID_PLAN.breakAt = q => q.col >= 6 ? SALLY_HIT + .8 + R(q.i, 7) * 1.6 : Infinity;
const Y_WOLF_PLAN = null; // the wolves run on WOLF_KEYS (the ambush)
// ---- 1 Siege, as episode 1's (the user: "There should be many enemy rushing over to the city, defenders of the city should
// shoot out many arrows and knock down some, but more enemies are coming, some climbing over the wall and do sword
// battle with the city defenders"; and "Yan will have a hard time defending"): raiders run at the city wall in waves from
// the east and the south-east; Yan's crossbowmen on the walk loose volley after volley and drop some, and Rong bowmen at
// the wall foot shoot back and drop crossbowmen; the ballista shoots into them; at four ladders they climb; at the east
// wall (aa-wall) they win the walk, kill two of Yan's spearmen and hold it until Yan's reinforcements run along the walk
// and throw them off, and the two east ladders are shoved over with men on them. At the turn the waves fall back into the
// Rong crowd and run with it at the rout.
const SIEGE0 = X('aa-help', -2.4), WALK_Y = G0 + 8, LADDER_X = [66.5, 77.5, 117.5, 113.5]; // the two east ladders make one breach, between the towers at 108 and 120
const LADDER_FALL = [Y_VAN + 5.0, Y_VAN + 5.5, Y_WALL + 5.6, Y_WALL + 6.1], LADDER_SIDE = [1, -1, 1, -1];
const Y_DEF_X = [62.5, 64.5, 68.5, 75.2, 80.2, 81.4, 87.5, 89.5, 103.5, 105.3, 124.5, 123.5, 125.5, 127.5, 129.5, 126.5]; // on the open walk between the towers
const Y_DEF_DEAD = new Map([[10, Y_WALL + .6], [15, Y_WALL + 2.3], [2, X('n-march', 1.2)]]); // crossbowmen the Rong bowmen hit
const Y_DEF_ARCH = modelArmy({ n: Y_DEF_X.length, figure: () => yanCapped(1), weapon: 'bow' });  // crossbowmen on the walk
const Y_DEF_SPEAR = modelArmy({ n: 6, figure: yanSwordsman, weapon: 'sword' });          // the ladder heads, and two who run to the east wall
const SPEAR_DEAD = [Infinity, Infinity, Y_WALL + 1.4, Y_WALL + 2.6, Infinity, Infinity];
const SPEAR_KEYS = [[[X('aa-arms', 1.2), 69.3, -61.85], [X('aa-arms', 2.0), 66.5, -61.85, AS]], ...LADDER_X.slice(1).map(x => [[-1e9, x, -61.85, AS]]), [[Y_WALL + .8, 110.4, -61.85], [Y_WALL + 2.5, 115.9, -61.85, AS]], [[Y_WALL + 1.2, 117.6, -61.85], [Y_WALL + 2.9, 111.6, -61.85, AS]]]; // out of the tower doors on either side
const NW = 240, Y_WAVE = modelArmy({ n: NW, figure: () => mountainRaider(3), weapon: 'axe' }); // six masses of 40 (the user: "many enemy rushing over to the city")
const SIEGE_LADDERS = LADDER_X.map(x => { const g = new T.Group(); scene.add(g); part(g, [.09, 8.6, .09], [-.32, 4.2, 0], '#6a4a2a'); part(g, [.09, 8.6, .09], [.32, 4.2, 0], '#6a4a2a'); for (let r = 0; r < 16; r++) part(g, [.64, .06, .07], [0, .3 + r * .52, 0], '#7a5a34'); g.position.set(x, G0, -58.9); g.rotation.x = -.13; g.visible = false; return g; });
const _lq0 = new T.Quaternion().setFromEuler(new T.Euler(-.13, 0, 0)), _lq1 = new T.Quaternion(), _lqFlat = new T.Quaternion().setFromEuler(new T.Euler(1.5, 0, 0));
const LADDER_UP = [X('aa-arms', 6.3), X('aa-arms', 7.1), X('aa-arms', 8.2), X('aa-arms', 8.8)];
const WAVES = (() => {
  // six masses of 40, one every 5.5 s, each a loose crowd running together from the plain in front of the Rong camp to
  // the wall; at the foot they mass three deep round the ladders and between the towers, clear of the gate (the ram and
  // the main body) and of the pines; one in three of each mass goes for a ladder
  const out = [], queue = LADDER_X.map(() => SIEGE0 - 30), MASS = 40, waiting = [];
  // each mass goes for one sector (west ladders, the east breach, the centre), so it runs as one dense crowd
  const SECTORS = [[[64.5, 3], [70.5, 2.5], [66.5, 1]], [[113.5, 4.5], [110, 1.5]], [[77.5, 3], [82.5, 2.5], [88.5, 3]]];
  for (let i = 0; i < NW; i++) {
    const m = Math.floor(i / MASS), j = i % MASS;
    const sec = m % 3, ladders = [[0], [2, 3], [1]][sec], li = j % 3 === 1 ? ladders[Math.floor(j / 3) % ladders.length] : -1;
    const zone = SECTORS[sec][j % SECTORS[sec].length];
    const tx = li >= 0 ? LADDER_X[li] : zone[0] + (R(i, 205) - .5) * 2 * zone[1], tz = -59.4 + R(i, 206) * 2.6;
    const focus = [67, 113, 82][sec], sx = clamp(focus + (R(i, 202) - .5) * 12, 56, 117), sz = -33 + R(i, 204) * 7;
    const t0 = Y_LAUNCH + m * 5.5 + R(i, 201) * 1.4 + (sz + 33) * .12;
    const T0 = Math.hypot(tx - sx, tz - sz) / (5.2 + R(i, 207) * 1.1), arrive = t0 + T0;
    let climb = Infinity, top = Infinity, thrown = Infinity, onWalk = 0, capC = 1;
    if (li >= 0) {
      climb = Math.max(arrive + .2, queue[li] + 3.4); top = climb + 2.6; thrown = top + 1.4 + R(i, 208) * 1.2;
      // the actors' ladders (wallPlan): none of the crowd on the west ladder while WR0 climbs and fights; at the east breach
      // one man climbs behind WR1 and WR2, waits near the top while they fight on the walk, and goes over with his ladder
      if (li === 1 && top > WA0 - 6 && top < WA0 + 6.6) { climb = Math.max(climb, WA0 + 4.2); top = climb + 2.6; thrown = top + 1.4 + R(i, 208) * 1.2; }
      if (li >= 2 && top > WB0 - 6.5) { if (!waiting[li]) { waiting[li] = 1; climb = Math.max(climb, WB0 - 2.0); top = Infinity; capC = .72; } else climb = top = thrown = Infinity; }
      if (climb >= LADDER_FALL[li]) climb = top = thrown = Infinity;                       // the ladder is down: he stays at the foot
      else if (top > LADDER_FALL[li]) thrown = LADDER_FALL[li] + .15;                     // he goes over with the ladder
      if (climb < Infinity) queue[li] = climb;
    }
    out.push({ i, t0, sx, sz, tx: li >= 0 ? tx + (R(i, 209) - .5) * .3 : tx, tz, arrive, li, climb, top, thrown, onWalk, capC, death: Infinity, seed: R(i, 210), doomed: li < 0 && R(i, 211) < .36,
      bx: 108.5 + R(i, 213) * 9, bz: -48.5 + R(i, 214) * 9.5 }); // where he stands behind the Rong crowd after the turn
    // at dawn he comes down the snowy hills behind the plain (the sentry sees them: "since when does snow run?")
    const w = out.at(-1); w.hx = clamp(sx + (R(i, 601) - .5) * 10, 44, 125); w.hz = sz + 22 + R(i, 602) * 18; w.desc = Y_DESC + R(i, 603) * 7 + m * .6;
    w.descEnd = w.desc + Math.hypot(w.hx - sx, w.hz - sz) / 5.2;
    // the riders' first charge rides down the men at the foot of the west wall: some fall, the rest run east
    w.cavHit = Infinity; w.cavDie = R(i, 640) < .45;
    if (tx < 92) for (let tt = Y_VAN; tt < Y_VAN + 6; tt += .05) if (80 + cavMarch(tt) >= tx - .4) { w.cavHit = tt; break; }
  }
  // several men on the walk at the east breach stand side by side, not in one place
  for (const li of [2, 3]) WAVES_ON_WALK(out.filter(w => w.li === li && w.onWalk));
  return out;
})();
function WAVES_ON_WALK(ws) { ws.forEach((w, k) => { w.walkX = LADDER_X[w.li] + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .75; }); }
// ---- the horse archers (the user: "We can show a cavalry fight mixed with archery between the enemy and [Qi] when Qi
// army just arrives", HORSE_RIDING.md and ARCHERY.md): eight Wuzhong horse archers ride in on the riders' inland side,
// halt within bowshot of the Rong at the foot of the wall and loose three aimed volleys into them while the riders
// charge; the Rong bowmen in the field turn and shoot back and bring two of them down; they wheel back with the riders.
const Y_HARCH = modelArmy({ n: 8, kind: 'horse', figure: qiArcher, horses: COATS, weapon: 'bow' });
const HARCH = Array.from({ length: 8 }, (_, i) => ({ i, seed: R(i, 701), x: 79 - i * 1.5, z: -56.0 + (i % 2) * .35 }));
const harchX = advanceKeys([[Y0, -26], [Y_VAN, -8], [Y_VAN + 1.3, 0], [Y_VAN + 7.6, 5], [Y_VAN + 10.6, -12], [Y_VAN + 12.6, -9]]); // they shoot at a walk (they stood 6 s)
const HV_T = [Y_VAN + 1.8, Y_VAN + 3.3, Y_VAN + 4.8];
const HARCH_DEATH = [];
const HARCH_ARROWS = aimVolleys(HV_T, HARCH, WAVES.filter(w => w.li < 0 && w.tx > 79 && w.tx < 93), (w, t) => ({ x: w.tx, z: w.tz }), HARCH_DEATH,
  { seed: 702, hitP: .45, speed: 40, arc: .15, from: q => [q.x + .4, G0 + 2.6, q.z] });
// the Rong bowmen in the field (the raider actors r0..r4) answer: six arrows, two horse archers down
const RONG_BOWMEN = [[92.0, -55.6], [93.2, -53.6], [92.0, -52.2], [92.4, -51.0], [92.0, -49.5]];
const HARCH_DIE = HARCH.map(() => Infinity), RONG_AT_HA = [];
for (let k = 0; k < 6; k++) {
  const t0 = Y_VAN + 1.6 + k * 1.05, [bx, bz] = RONG_BOWMEN[k % 5], q = HARCH[(k * 3 + 1) % 8], hit = k === 1 || k === 4;
  const to = [q.x + (hit ? 0 : (R(k, 703) - .5) * 3), G0 + (hit ? 2.4 : .1), q.z + (hit ? 0 : 1.6 + R(k, 704))], T = Math.hypot(to[0] - bx, to[2] - bz) / 38;
  RONG_AT_HA.push({ from: [bx, G0 + 1.6, bz], to, t0, T, arc: T * .8, hit });
  if (hit) HARCH_DIE[q.i] = Math.min(HARCH_DIE[q.i], t0 + T);
}
function harchAt(q, t) {
  const td = Math.min(t, HARCH_DIE[q.i]), x = q.x + harchX(td), v = (harchX(td + .05) - harchX(td - .05)) / .1;
  const w1 = ease(clamp((td - Y_VAN - 7.6) / .6)) * (1 - ease(clamp((td - Y_VAN - 10.6) / .8)));
  const dead = t > HARCH_DIE[q.i] ? clamp((t - HARCH_DIE[q.i]) / .6) : 0;
  return { x, z: q.z, yaw: AE + (AW - AE) * w1, stride: dead ? 0 : clamp(Math.abs(v) / 9), gallop: dead ? 0 : clamp(Math.abs(v) / 8), phase: x / 4 * Math.PI * 2 + q.seed * 6,
    draw: dead ? 0 : drawFor(HV_T, q, 702, t), dead, fallDir: q.seed < .5 ? 1 : -1, expr: dead ? 'dead' : 'fierce' };
}
// where a runner is on his way in (for the crossbows to aim at)
const waveRun = (w, t) => { const u = clamp((t - w.t0) / (w.arrive - w.t0)); return { x: w.sx + (w.tx - w.sx) * u, z: w.sz + (w.tz - w.sz) * u }; };
// Yan's volleys: every crossbowman shoots every ~1.6 s at a running raider; about a third of the men marked fall
const SIEGE_BOLTS = [];
for (let v = 0, vt = X('aa-arms', 4.6); vt < Y_TURN; v++, vt += 1.6) Y_DEF_X.forEach((dx, k) => {
  const t0 = vt + R(k + v * 31, 220) * .5; if (t0 > (Y_DEF_DEAD.get(k) ?? Infinity)) return;
  const cands = WAVES.filter(w => w.t0 < t0 && w.arrive > t0 + 1.2 && w.death === Infinity); if (!cands.length) return;
  const w = cands[Math.floor(R(k + v * 17, 221) * cands.length)], from = [dx, WALK_Y + 1.4, -61.2], g = waveRun(w, t0 + 1), T0 = Math.hypot(g.x - dx, g.z + 61.2) / 40, p = waveRun(w, t0 + T0);
  const hit = w.doomed && R(k + v * 13, 222) < .4, to = hit ? [p.x, ground(p.x, p.z) + 1.2, p.z] : [p.x + (R(k, v + 223) - .5) * 3, ground(p.x, p.z) + .1, p.z + (R(v, k + 224) - .5) * 3];
  SIEGE_BOLTS.push({ from, to, t0, T: T0, arc: T0 * 2, hit, k });
  if (hit) w.death = Math.min(w.death, t0 + T0);
});
// the Rong bowmen at the wall foot shoot up at the walk; three of their arrows find crossbowmen (Y_DEF_DEAD)
const RONG_UP = [];
for (let v = 0, vt = SIEGE0 + 2; vt < Y_TURN; v++, vt += .9) for (let k = 0; k < 4; k++) {
  const t0 = vt + R(v * 7 + k, 230) * .5, at = WAVES.filter(w => w.li < 0 && w.arrive < t0 && w.death > t0);
  if (!at.length) continue;
  const w = at[Math.floor(R(v * 5 + k, 231) * at.length)], dk = Math.floor(R(v * 3 + k, 232) * Y_DEF_X.length), from = [w.tx, ground(w.tx, w.tz) + 1.5, w.tz];
  const to = [Y_DEF_X[dk] + (R(v, k + 233) - .5) * 2, WALK_Y + .6 + R(k, v + 234) * 1.4, -60.6 - R(k, v, 235) * .8];
  RONG_UP.push({ from, to, t0, T: .55, arc: .8 });
}
for (const [k, td] of Y_DEF_DEAD) RONG_UP.push({ from: [Y_DEF_X[k] + 3, G0 + 1.5, -58.2], to: [Y_DEF_X[k], WALK_Y + 1.2, -61.5], t0: td - .5, T: .5, arc: .6, hit: true });
// Yan's crossbows cover the horse's ride back: bolts into the ambushers and wolves chasing it; some fall
const AMB_DEATH = AMB_S.map(q => R(q.i, 351) < .2 ? Y_AMB + 3.4 + R(q.i, 352) * 3 : Infinity), WOLF_DEATH = Y_WOLF_S.map(q => q.i % 3 === 0 ? Y_AMB + 3.2 + R(q.i, 353) * 2.4 : Infinity);
const COVER_BOLTS = [...AMB_S.filter(q => AMB_DEATH[q.i] < Infinity).map(q => ({ q, keys: AMB_KEYS[q.i], td: AMB_DEATH[q.i] })), ...Y_WOLF_S.filter(q => WOLF_DEATH[q.i] < Infinity).map(q => ({ q, keys: WOLF_KEYS[q.i], td: WOLF_DEATH[q.i] }))].map(({ q, keys, td }, n) => {
  const k = [8, 9, 11, 12, 13, 14][n % 6], p = pathAt(keys, td), dx = Y_DEF_X[k], from = [dx, WALK_Y + 1.4, -61.2], T0 = Math.hypot(p.x - dx, p.z + 61.2) / 40;
  return { from, to: [p.x, ground(p.x, p.z) + .9, p.z], t0: td - T0, T: T0, arc: T0 * 1.6, hit: true, k };
});
function ladderPose(k, t) {
  const g = SIEGE_LADDERS[k], u = clamp((t - LADDER_FALL[k]) / .9), up = (t - LADDER_UP[k]) / .9;
  if (up < 0) { g.visible = false; return; }
  if (up < 1) { g.position.set(LADDER_X[k], G0, -58.9); g.quaternion.slerpQuaternions(_lqFlat, _lq0, ease(up)); return; } // raised by the men at its foot
  if (u <= 0) { g.position.set(LADDER_X[k], G0, -58.9); g.quaternion.copy(_lq0); return; }
  _lq1.setFromEuler(new T.Euler(.15, 0, LADDER_SIDE[k] * 1.52)); g.quaternion.slerpQuaternions(_lq0, _lq1, u * u); // it topples, faster as it goes
  g.position.set(LADDER_X[k], G0 + .05 * u, -58.9 - 1.0 * u);
}
for (const w of WAVES) if ((HARCH_DEATH[w.i] ?? Infinity) < w.death) w.death = HARCH_DEATH[w.i];
function drawSiege(t, on) {
  Y_DEF_ARCH.hide(); Y_DEF_SPEAR.hide(); Y_WAVE.hide(); for (const l of SIEGE_LADDERS) l.visible = false;
  if (!on || t < X('n-dawn', -2) || t > Y_FIELD_END) return [];
  SIEGE_LADDERS.forEach((l, k) => { l.visible = true; ladderPose(k, t); });
  // the crossbowmen on the walk: span, aim, shoot, span again; three are hit and fall
  Y_DEF_ARCH.draw(Y_DEF_X.map((x, k) => {
    const t0 = X('aa-arms', .5) + k * .12, tc = [59, 72, 84, 108, 120, 133].reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a), sx = x >= 87 && x <= 105 ? 90.4 : tc + (x > tc ? 2.7 : -2.7), ta = t0 + Math.abs(x - sx) / 4.2;
    if (t < t0) return null;
    if (t < ta) { const u = (t - t0) / (ta - t0); return { x: sx + (x - sx) * u, y: WALK_Y, z: -61.5, yaw: x > sx ? AE : AW, stride: 1, phase: t * 8 + k, expr: 'fierce' }; }
    const td = Y_DEF_DEAD.get(k) ?? Infinity;
    if (t >= td) return { x, y: WALK_Y, z: -61.6, yaw: AS, dead: clamp((t - td) / .5), fallDir: 1, expr: 'dead' };
    let dr = 0; for (const b of SIEGE_BOLTS) if (b.k === k) { const u = t - b.t0; if (u > -1.2 && u < 0) dr = Math.max(dr, (u + 1.2) / 1.2); }
    for (const b of COVER_BOLTS) if (b.k === k) { const u = t - b.t0; if (u > -1.2 && u < 0) dr = Math.max(dr, (u + 1.2) / 1.2); }
    return { x, y: WALK_Y, z: -61.5, yaw: AS + .25 * Math.sin(x), draw: dr, expr: t > Y_ROUT ? 'stern' : 'fierce', phase: t * 2 + k, brandish: t > Y_ROUT + .5 ? .8 : 0 };
  }).filter(Boolean));
  const men = [];
  for (const w of WAVES) {
    if (t < w.desc) continue;
    if (t < w.t0) { // down the hills, then massed on the plain, axes up, until his mass charges
      let g;
      if (t < w.descEnd) { const u = (t - w.desc) / (w.descEnd - w.desc); g = { x: w.hx + (w.sx - w.hx) * u, z: w.hz + (w.sz - w.hz) * u, yaw: Math.atan2(-(w.sx - w.hx), -(w.sz - w.hz)), stride: 1, phase: (t - w.desc) * 7.5 + w.seed * 6, expr: 'fierce' }; }
      else g = { x: w.sx, z: w.sz, yaw: AN + (w.seed - .5) * .5, expr: 'fierce', brandish: .55 + .45 * Math.sin(t * (2.5 + w.seed * 2) + w.seed * 9) };
      men.push({ ...g, y: G0 + YAN_WINTER.userData.heightAt(g.x, g.z) }); continue;
    }
    let f;
    if (t >= w.death) { const p = w.death <= w.arrive ? waveRun(w, w.death) : { x: w.tx, z: w.tz }; f = { x: p.x, z: p.z, yaw: Math.atan2(-(w.tx - w.sx), -(w.tz - w.sz)), dead: clamp((t - w.death) / .5), fallDir: -1 }; }
    else if (t < w.arrive) { const p = waveRun(w, t); f = { x: p.x, z: p.z, yaw: Math.atan2(-(w.tx - w.sx), -(w.tz - w.sz)), stride: 1, phase: (t - w.t0) * 7.5 + w.seed * 6, expr: 'fierce', guard: SIEGE_BOLTS.some(b => t > b.t0 && t < b.t0 + b.T && Math.abs(b.to[0] - p.x) < 4 && Math.abs(b.to[2] - p.z) < 4) ? 1 : 0 }; }
    else if (w.li >= 0 && t >= w.climb) {
      const c = Math.min(w.capC, clamp((t - w.climb) / 2.6)), lx = w.tx, wx = w.walkX ?? lx;
      if (t < w.thrown) f = c < 1 ? { x: lx, z: -58.95 - .95 * c, y: G0 + 7.6 * c, yaw: AN, armR: 2.7 + .35 * Math.sin(t * 9 + w.i), armL: 2.7 - .35 * Math.sin(t * 9 + w.i), phase: t * 6, stride: .3, expr: 'fierce' }
        : { x: wx, z: -61.2, y: WALK_Y, yaw: w.onWalk ? AN + (w.seed - .5) * 1.2 : AN, attack: ((t - w.top) * 1.3 + w.seed) % 1, expr: 'fierce' };
      else { // thrown back off the wall, or going over with the toppling ladder: a ballistic fall from where he was
        const cT = Math.min(w.capC, clamp((w.thrown - w.climb) / 2.6)), y0 = cT < 1 ? G0 + 7.6 * cT : WALK_Y, z0 = cT < 1 ? -58.95 - .95 * cT : -61.2, x0 = cT < 1 ? lx : wx;
        const u = t - w.thrown, tf = Math.sqrt(2 * (y0 - G0 + 1.2) / 9.8) + .1, fl = Math.min(u, tf);
        f = { x: x0 + (w.seed - .5) * 1.5 * fl + (cT < 1 ? LADDER_SIDE[w.li] * 2.2 * fl : 0), z: z0 + 2.8 * fl, y: Math.max(ground(x0, -58), y0 + 1.2 * fl - 4.9 * fl * fl), yaw: AN, dead: clamp(u / .6), fallDir: -1, expr: u < .6 ? 'fear' : 'dead' };
      }
      men.push({ ...f, dropY: f.y }); continue;
    } else if (t >= w.cavHit && !(w.li >= 0 && t >= w.climb)) { // the riders hit him
      if (w.cavDie) f = { x: w.tx + .9, z: w.tz + (w.seed - .5) * .8, yaw: AW, dead: clamp((t - w.cavHit) / .45), fallDir: -1, expr: 'dead' };
      else if (t > Y_ROUT + w.seed * .8) { const go = (t - Y_ROUT - w.seed * .8); f = { x: w.bx + Math.max(0, go - .35) * 5.2, z: w.bz + go * .8, yaw: AE, stride: go > .35 ? 1 : 0, phase: t * 8, expr: 'fear', drop: { x: w.bx, z: w.bz, u: Math.min(1, go / .45), yaw: w.seed * 6.28 } }; }
      else { const p = pathAt(runKeys(w.cavHit + .15, [[w.tx, w.tz], [w.tx + 5, -53.2], [w.bx, w.bz]], 5.6, AE), t); f = { x: p.x, z: p.z, yaw: p.v > .3 ? (p.yaw ?? AE) : AW, stride: p.v > .3 ? 1 : 0, phase: t * 8 + w.seed * 6, expr: p.v > .3 ? 'fear' : 'fierce' }; }
    } else if (t < Y_TURN + w.seed * 1.5) f = { x: w.tx, z: w.tz, yaw: AN + (w.seed - .5) * .6, expr: 'fierce', brandish: w.li < 0 ? .55 + .45 * Math.sin(t * (3 + w.seed * 2) + w.seed * 9) : 0, guard: SIEGE_BOLTS.some(b => t > b.t0 && t < b.t0 + b.T + .3 && Math.abs(b.to[0] - w.tx) < 3) ? 1 : 0 }; // at the wall foot, axes up, yelling up at it
    else { // the turn: back into the crowd, then they run with it at the rout
      const p = pathAt(runKeys(Y_TURN + w.seed * 1.5, [[w.tx, w.tz], [w.bx, w.bz]], 4.6, AW), t);
      if (t > Y_ROUT + w.seed * .8) { const go = (t - Y_ROUT - w.seed * .8); f = { x: w.bx + Math.max(0, go - .35) * 5.2, z: w.bz + go * .8, yaw: AE, stride: go > .35 ? 1 : 0, phase: t * 8, expr: 'fear', drop: { x: w.bx, z: w.bz, u: Math.min(1, go / .45), yaw: w.seed * 6.28 } }; }
      else f = { x: p.x, z: p.z, yaw: p.yaw ?? AW, stride: p.v > .3 ? .8 : 0, phase: t * 7 + w.seed * 6, expr: 'fierce' };
    }
    men.push(f.z > -46 ? { ...f, y: G0 } : placeY(f));
  }
  Y_WAVE.draw(men);
  // the spearmen at the ladder heads: they thrust down at whoever comes up and shove him off; two fall at the east
  // breach, and two more run along the walk to retake it
  Y_DEF_SPEAR.draw(SPEAR_KEYS.slice(0, t < SPEAR_KEYS[0][0][0] ? 0 : 1).map((keys, k) => { // the other ladder heads are the wall fight's actors (wallPlan)
    const p = pathAt(keys, t), td = SPEAR_DEAD[k], li = k < 4 ? k : k === 4 ? 2 : 3;
    if (t >= td) return { x: p.x, y: WALK_Y, z: -61.7, yaw: AS, dead: clamp((t - td) / .5), fallDir: 1, expr: 'dead' };
    const up = WAVES.some(w => w.li === li && t > w.top - .6 && t < w.thrown + .2) && (k < 4 || t > keys.at(-1)[0] - .2);
    return { x: p.x, y: WALK_Y, z: -61.85, yaw: p.v > .3 ? (p.yaw ?? AS) : AS, stride: p.v > .3 ? 1 : 0, phase: t * 8, attack: up ? ((t * 1.4 + k * .3) % 1) : 0, guard: up ? .6 : .2, expr: up || p.v > .3 ? 'fierce' : 'stern' };
  }));
  return [...SIEGE_BOLTS, ...RONG_UP, ...COVER_BOLTS];
}
// the chariot crews: driver, archer, dagger-axe man
const Y_CREW = modelArmy({ n: 9, figure: qiSwordsman, weapon: 'sword' });
// the ballista's arms snap forward every 1.38 s, at (2k+1)/1.45 (YAN_BALLISTA.update)
const BALLISTA_SHOTS = [];
const BALLISTA_MUZZLE = (() => { const yaw = YAN_BALLISTA.root.rotation.y; return [BALLISTA_AT[0] + Math.sin(yaw) * 1.7, BALLISTA_AT[1] + 1.25, BALLISTA_AT[2] + Math.cos(yaw) * 1.7]; })();
for (let k = 0; k < 600; k++) { const t0 = (2 * k + 1.0) / 1.45; if (t0 > X('aa-help', -.5) && t0 < YI + 9.7) BALLISTA_SHOTS.push(t0); }
// each bolt at a raider: one running at the wall (it strikes him: he falls where it lands), or later into the raider line
const BALLISTA_BOLTS = BALLISTA_SHOTS.map(t0 => {
  const k = Math.round(t0 * 10), base = YAN_BALLISTA.root.rotation.y;
  const muzzle = (x, z) => { const yw = Math.atan2(x - BALLISTA_AT[0], z - BALLISTA_AT[2]); return [BALLISTA_AT[0] + Math.sin(yw) * 1.7, BALLISTA_AT[1] + 1.25, BALLISTA_AT[2] + Math.cos(yw) * 1.7]; };
  const offAim = w => { const p = waveRun(w, t0 + .5); return Math.abs(Math.atan2(p.x - BALLISTA_AT[0], p.z - BALLISTA_AT[2]) - base); };
  const cands = WAVES.filter(w => w.death === Infinity && w.t0 < t0 && w.arrive > t0 + .8 && w.li < 0 && offAim(w) < .56 && Math.hypot(waveRun(w, t0 + .5).x - BALLISTA_AT[0], waveRun(w, t0 + .5).z - BALLISTA_AT[2]) > 7);
  if (cands.length && t0 < Y_TURN) {
    const w = cands[Math.floor(R(k, 46) * cands.length)], g = waveRun(w, t0 + .5), from = muzzle(g.x, g.z), T0 = Math.hypot(g.x - from[0], g.z - from[2]) / 45, p = waveRun(w, t0 + T0);
    w.death = Math.min(w.death, t0 + T0);
    return { from, to: [p.x, (p.z > -46 ? G0 : ground(p.x, p.z)) + 1.0, p.z], t0, T: T0, arc: T0 * 1.2, hit: true };
  }
  const tx = 97 + R(k, 43) * 7, tz = -50 + R(k, 44) * 5, from = muzzle(tx, tz), d = Math.hypot(tx - from[0], tz - from[2]);
  return { from, to: [tx, ground(tx, tz) + .3, tz], t0, T: d / 45, arc: d * .08 };
});
// 1 Siege → 3 Turn: until Y_TURN the raiders crowd Yan's wall 6 m north of their battle line, facing it; then they turn
// and back south into the crowd facing west, in 2.4 s, one man after another
const atTheWall = (f, t, seed) => {
  if (f.routing || f.dead) return f;
  const k = ease(clamp((t - Y_TURN - seed * .6) / 2.4)); if (k >= 1) return f;
  const moving = k > 0 && k < 1;
  return { ...f, x: f.x + 3.5 * (1 - k), z: f.z - 6 * (1 - k), yaw: AN + (f.yaw - AN) * k, stride: moving ? .55 : f.stride, phase: moving ? t * 7 + seed * 6 : f.phase, brandish: moving ? 0 : f.brandish };
};
// the city gate: two oak leaves bound with iron; they shudder under the ram and swing open inward for the sally
const GATE_DOORS = [-1, 1].map(sd => { const p = new T.Group(); p.position.set(sd < 0 ? 94.05 : 98.95, G0, -60.75); scene.add(p); part(p, [2.4, 4.9, .22], [-sd * 1.2, 2.45, 0], '#5a3c22'); for (const y of [.8, 2.45, 4.1]) part(p, [2.42, .14, .26], [-sd * 1.2, y, 0], '#3a3e44', { metalness: .7, roughness: .4 }); p.userData.sd = sd; return p; });
// the Rong ram: a pine trunk with an iron head, six men swinging it at the gate on a beat until the turn, then dropped
// (the user: "these enemies are just pushing the door ... They should be having something like 攻城锤 to smash the door",
// as episode 1's): a pitched roof of hides on a timber frame on four wheels, the log slung from the ridge on ropes, an
// iron head toward the gate; the crew under the roof swing it. When the Rong turn from the walls the defenders set the
// abandoned ram alight; it burns and falls in, a low wreck the sally later climbs past.
const RAM_G = (() => {
  const g = new T.Group(); scene.add(g); g.visible = false; const W = '#5a3c22', HIDE = '#6b4a30';
  const roof = [-1, 1].map(sd => part(g, [1.2, .1, 4.7], [sd * .5, 2.55, 0], HIDE, null, [0, 0, -sd * .55]));
  const ridge = part(g, [.16, .16, 4.5], [0, 2.82, 0], W);
  const posts = []; for (const sd of [-1, 1]) for (const z of [-1.85, 1.85]) posts.push(part(g, [.16, 2.5, .16], [sd * .88, 1.27, z], W));
  for (const sd of [-1, 1]) part(g, [.16, .16, 4.3], [sd * .88, .55, 0], W);
  for (const sd of [-1, 1]) for (const z of [-1.5, 1.5]) { const w = new T.Mesh(new T.CylinderGeometry(.46, .46, .16, 14), new T.MeshStandardMaterial({ color: 0x3a2a1a, roughness: .9 })); w.rotation.z = Math.PI / 2; w.position.set(sd * 1.02, .46, z); g.add(w); }
  const log = new T.Group(); log.position.set(0, 1.35, 0); g.add(log);
  part(log, [.46, .46, 5.0], [0, 0, 0], '#4a3220'); part(log, [.64, .64, .55], [0, 0, -2.7], '#4a4e56', { metalness: .7 });
  const ropes = [-1.2, 1.2].map(z => part(g, [.05, 1.4, .05], [0, 2.08, z], '#c8b890'));
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  g.userData = { log, roof, ridge, posts, ropes };
  return g;
})();
const RAM_FIRE = fire(scene, [96.5, G0 + 2.3, -57.3], { size: 1.7, light: 10 }); RAM_FIRE.visible = false;
const RAM_P = 1.35, RAM_DROP = Y_TURN + .3, ramThrust = t => t > RAM_DROP ? 0 : Math.max(0, Math.sin(2 * Math.PI * (t - SIEGE0) / RAM_P));
const RAM_HITS = []; for (let t = SIEGE0 + RAM_P / 4; t < RAM_DROP; t += RAM_P) RAM_HITS.push(t);
const Y_RAMT = modelArmy({ n: 6, figure: () => mountainRaider(9), weapon: 'axe' });
const RAMT = Array.from({ length: 6 }, (_, i) => ({ i, side: i % 2 ? 1 : -1, dz: (Math.floor(i / 2) - 1) * 1.2, seed: R(i, 361), bx: 107 + R(i, 362) * 3, bz: -51 + R(i, 363) * 4 }));
// Yan's owl banners on the towers, and fire at the east breach (a tower roof the fire arrows set alight)
for (const x of [72, 84, 108, 120]) flag(scene, [x, G0 + 13, -62], '#26324a', EMBLEMS.owl, 3.2);
const YAN_BREACH_FIRE = fire(scene, [120, G0 + 13.2, -62], { size: 1.5, light: 16 }); YAN_BREACH_FIRE.visible = false;
const yanBpm = t => (t > XE('ha-loose', -.4) && t < YI) || (t > YI && t < Y_ROUT) ? 200 : t > Y_ADV - .4 && t < YI ? 100 : 100;
// the Rong main body at dawn: down the hills behind the plain, massed on it, then the run to the gate (Y_RAIDGO)
const rongApproach = (f, i, seed, t) => {
  const px = f.x, pz = f.z + 24, desc = Y_DESC + R(i, 611) * 7, hx = clamp(px + (R(i, 612) - .5) * 10, 44, 125), hz = pz + 20 + R(i, 613) * 14;
  const dEnd = desc + Math.hypot(hx - px, hz - pz) / 5, go = Y_RAIDGO + R(i, 614) * .8;
  if (t < desc) return null;
  let g;
  if (t < dEnd) { const u = (t - desc) / (dEnd - desc); g = { ...f, x: hx + (px - hx) * u, z: hz + (pz - hz) * u, yaw: Math.atan2(-(px - hx), -(pz - hz)), stride: 1, phase: t * 7.5 + seed * 6 }; }
  else if (t < go) g = { ...f, x: px, z: pz, yaw: AN, stride: 0, brandish: .5 + .5 * Math.sin(t * 3 + seed * 9) };
  else { const u = clamp((t - go) / 4.8); if (u >= 1) return placeY(f); g = { ...f, x: px, z: pz - 24 * u, yaw: AN, stride: 1, phase: t * 7.5 + seed * 6 }; }
  return g.z > -46 ? { ...g, y: G0 + YAN_WINTER.userData.heightAt(g.x, g.z) } : placeY(g);
};
function drawYanField(t, siegeBolts) {
  // the gate and the ram
  const shake = RAM_HITS.reduce((m, h) => Math.max(m, t > h && t < h + .3 ? 1 - (t - h) / .3 : 0), 0), open = ease(clamp((t - Y_OPEN) / 1.0));
  for (const d of GATE_DOORS) d.rotation.y = -d.userData.sd * (1.55 * open + .03 * shake);
  RAM_G.visible = true;
  const ramIn = 24 * (1 - clamp((t - Y_RAIDGO - .3) / 4.8)), th = ramIn > 0 ? 0 : ramThrust(t); // the ram comes from the plain with the main body
  { const R0 = RAM_G.userData, burn = clamp((t - RAM_DROP - 1.2) / 2), fall = ease(clamp((t - RAM_DROP - 14) / 1.4));
    RAM_G.position.set(96.5, G0, -57.3 + (t < RAM_DROP ? ramIn : 0));
    R0.log.position.set(0, 1.35 - 1.05 * fall, t < RAM_DROP ? -.45 * th : 0); R0.log.rotation.set(0, .2 * fall, .1 * fall);
    R0.roof.forEach((r, i) => { const sd = i ? 1 : -1; r.position.set(sd * (.5 + .35 * fall), 2.55 - 2.1 * fall, 0); r.rotation.set(0, 0, -sd * (.55 - .9 * fall)); });
    R0.ridge.position.y = 2.82 - 2.45 * fall; R0.posts.forEach((p, i) => { const sd = i < 2 ? -1 : 1; p.rotation.z = sd * 1.3 * fall; p.position.y = 1.27 - .9 * fall; });
    for (const r of R0.ropes) r.visible = fall < .2;
    RAM_FIRE.visible = burn > 0; if (burn > 0) { RAM_FIRE.position.set(96.5, G0 + 2.3 - 1.9 * fall, -57.3); RAM_FIRE.scale.setScalar(.4 + .6 * burn - .3 * fall); RAM_FIRE.userData.update(t, 1); } }
  Y_RAMT.draw(RAMT.map(q => {
    if (t < RAM_DROP) { const mv = ramIn > 0 && ramIn < 24, g = { x: 96.5 + q.side * .5, z: -57.3 - .45 * th + q.dz + ramIn, yaw: AN, armR: 1.15, armL: 1.15, lean: .25 * th, stride: mv ? 1 : .35, phase: t * (mv ? 7.5 : 4) + q.i, expr: 'fierce' }; return g.z > -46 ? { ...g, y: G0 } : placeY(g); }
    const p = pathAt(runKeys(RAM_DROP + q.seed * .4, [[96.5 + q.side * .5, -57.3 + q.dz], [96.5 + q.side * 1.6, -54.4 + q.dz * .5], [q.bx, q.bz]], 4.8, AW), t);
    if (t > Y_ROUT + q.seed * .6) { const go = t - Y_ROUT - q.seed * .6; return placeY({ x: q.bx + Math.max(0, go - .35) * 5.2, z: q.bz, yaw: AE, stride: go > .35 ? 1 : 0, phase: t * 8, expr: 'fear', drop: { x: q.bx, z: q.bz, u: Math.min(1, go / .45), yaw: q.seed * 6.28 } }); }
    return placeY({ x: p.x, z: p.z, yaw: p.yaw ?? AW, stride: p.v > .3 ? .9 : 0, phase: t * 7 + q.i, expr: 'fierce' });
  }));
  YAN_BREACH_FIRE.visible = t > Y_WALL - 1;
  if (t < Y0) { // the siege alone: the Rong crowd at the wall, the ballista and the crossbows
    Y_RAID.draw(Y_RAID_S.map(q => rongApproach(atTheWall(soldierAt(q, t, Y_RAID_PLAN), t, q.seed), q.i, q.seed, t)).filter(Boolean));
    Y_BAIT.draw(BAIT_S.map(q => rongApproach(atTheWall({ x: q.x, z: q.z, yaw: AW, seed: q.seed }, t, q.seed), 300 + q.i, q.seed, t)).filter(Boolean));
    Y_AMBUSH.draw(AMB_S.map(q => placeY({ x: q.x, z: q.z, yaw: AW, expr: 'stern' })));
    Y_WOLF.draw(Y_WOLF_S.map(q => placeY({ x: q.x, z: q.z, yaw: AW }, 1.4)));
    Y_SALLYA.draw(SALLY_S.map(q => { const t0 = X('aa-arms', 1.2) + q.i * .04, ta = t0 + (q.x - 91) / 4; if (t < t0) return null; const u = clamp((t - t0) / (ta - t0)), x = 91 + (q.x - 91) * u; return { x, y: ground(x, q.z), z: q.z, yaw: u < 1 ? AE : AS, stride: u < 1 ? 1 : 0, phase: t * 8 + q.i, expr: 'stern' }; }).filter(Boolean)); // they muster behind the gate at the call to arms
    volleyList.length = 0; volleyList.push(...siegeBolts); VOLLEYS.show(volleyList, t);
    return;
  }
  Y_DRUMS.group.visible = true; Y_DRUMS.group.position.set(57 + Math.min(0, yQiAdv(t) + 8), G0, -50.5); Y_DRUMS.update(t, yanBpm(t)); // the commander's drums, at the rear facing the march
  // the Qi foot (dead men of the front ranks stay where they fell)
  Y_QI.draw(Y_QI_S.map(q => { const f = breakQi(soldierAt(q, t, Y_QI_PLAN), q, t);
    // after the pursuit the host halts and cheers, weapons up (it stood frozen while the Rong ran: critic R1-31)
    if (!f.dead && t > Y_ROUT + 4 && t < Y_ST) { f.brandish = .55 + .45 * Math.sin(t * 4.2 + q.seed * 6.3); f.expr = 'fierce'; f.headPitch = -.15; }
    return placeY(f); }));
  // the archers march with the foot, halt behind it and shoot on the drum
  Y_ARCH.draw(Y_ARCH_S.map(q => placeY({ ...soldierAt(q, t, { yaw: AE, advance: tt => Math.min(-1, yQiAdv(tt)) }), draw: Math.max(drawFor([YL + .9], q, 41, t), drawFor([XE('ha-squads', -1.6), YI + 1.6], q, 40, t)) })));
  // the horse
  Y_CAV.draw(Y_CAV_S.map(q => placeY(cavAt(q, t))));
  Y_HARCH.draw(HARCH.map(q => placeY(harchAt(q, t))));
  // the Rong crowd: the north edge turns on the horse riding past it, and on Yan's sally
  Y_RAID.draw(Y_RAID_S.map(q => {
    const f = atTheWall(soldierAt(q, t, Y_RAID_PLAN), t, q.seed);
    if (!f.dead && !f.routing && !f.fighting && underArrows(Y_ARROWS, f.x, f.z, t)) { f.guard = 1; f.brandish = 0; }
    breakRong(f, q, t);
    if (!f.dead && !f.routing && q.col >= 6 && t > SALLY_HIT - .6) { f.yaw = AN + .4; f.fighting = true; f.attack = ((t - SALLY_HIT) * 1.3 + q.seed) % 1; }
    return placeY(f);
  }));
  // the bait band: out at the line, the volley, the flight into the pines, the fight there, the chase back
  Y_BAIT.draw(BAIT_S.map(q => {
    const td = Math.min(BAIT_DEATH[q.i] ?? Infinity, SALLY_HIT + 1 + R(q.i, 306) * 2 + (R(q.i, 307) < .6 ? 0 : Infinity)), te = Math.min(t, td);
    if (te < BG) return placeY(atTheWall({ x: q.x, z: q.z, yaw: AW, seed: q.seed }, te, q.seed));
    const p = baitAt(q, te), breakT = Math.min(Y_ROUT, SALLY_HIT + 1.2 + q.seed);
    if (t >= td) return placeY({ x: p.x, z: p.z, yaw: p.yaw, dead: clamp((t - td) / .5), fallDir: -1, expr: 'dead' });
    if (t > breakT) { const go = t - breakT; return placeY({ x: p.x + Math.max(0, go - .35) * 5.4, z: p.z + go * .9, yaw: AE, stride: go > .35 ? 1 : 0, phase: t * 8, expr: 'fear', drop: { x: p.x, z: p.z, u: Math.min(1, go / .45), yaw: q.seed * 6.28 } }); }
    const taunt = te > BG + 1.3 && te < BF, fight = te > Y_AMB && te < Y_AMB + 2.7;
    return placeY({ x: p.x, z: p.z, yaw: taunt ? AW : p.yaw, stride: clamp(p.v / 6), phase: te * 8 + q.seed * 6, brandish: taunt ? .6 + .4 * Math.sin(te * 6 + q.i) : 0, attack: fight || te > SALLY_HIT ? ((te * 1.3) + q.seed) % 1 : 0, guard: te > YL + .9 && te < BF ? 1 : 0, expr: te > BF && te < BF + 4 ? 'fierce' : 'fierce' });
  }));
  // the ambush and the wolves
  Y_AMBUSH.draw(AMB_S.map(q => {
    const td = Math.min(AMB_DEATH[q.i], R(q.i, 354) < .3 ? SALLY_HIT + .8 + R(q.i, 355) * 1.6 : Infinity), te = Math.min(t, td), p = pathAt(AMB_KEYS[q.i], te), breakT = Math.min(Y_ROUT, SALLY_HIT + 1 + q.seed * 1.5);
    if (t >= td) return placeY({ x: p.x, z: p.z, yaw: p.yaw ?? AW, dead: clamp((t - td) / .5), fallDir: -1, expr: 'dead' });
    if (t > breakT) { const go = t - breakT; return placeY({ x: p.x + Math.max(0, go - .35) * 5.4, z: p.z + go * 1.2, yaw: AE, stride: go > .35 ? 1 : 0, phase: t * 8, expr: 'fear', drop: { x: p.x, z: p.z, u: Math.min(1, go / .45), yaw: q.seed * 6.28 } }); }
    const hidden = te < Y_AMB, fight = te > Y_AMB + .4 && te < Y_AMB + 2.7;
    return placeY({ x: p.x, z: p.z, yaw: p.yaw ?? AW, stride: clamp(p.v / 6), phase: te * 8 + q.seed * 6, attack: fight || te > SALLY_HIT ? ((te * 1.3) + q.seed) % 1 : 0, expr: hidden ? 'stern' : 'fierce', idleStill: hidden });
  }));
  Y_WOLF.draw(Y_WOLF_S.map(q => {
    const td = WOLF_DEATH[q.i], te = Math.min(t, td), p = pathAt(WOLF_KEYS[q.i], te);
    if (t >= td) return placeY({ x: p.x, z: p.z, yaw: p.yaw ?? AW, dead: clamp((t - td) / .5), fallDir: 1 }, 1.4);
    if (t > Y_ROUT - .4) { const go = t - Y_ROUT + .4; return placeY({ x: p.x + go * 8, z: p.z + go * .6, yaw: AE, stride: 1, phase: t * 9 }, 1.4); }
    return placeY({ x: p.x, z: p.z, yaw: p.yaw ?? AW, stride: clamp(p.v / 7), phase: te * 9 + q.i, attack: te > Y_AMB && te < Y_AMB + 2.5 ? ((te * 1.6) + q.seed) % 1 : 0 }, 1.4);
  }));
  // Yan's sally out of the gate
  Y_SALLYA.draw(SALLY_S.map(q => {
    const td = SALLY_DIE[q.i], te = Math.min(t, td), p = pathAt(SALLY_KEYS[q.i], te), arrived = te >= SALLY_KEYS[q.i][2][0];
    if (t >= td) return placeY({ x: p.x, z: p.z, yaw: p.yaw ?? AE, dead: clamp((t - td) / .5), fallDir: 1, expr: 'dead' });
    return placeY({ x: p.x, z: p.z, yaw: arrived && te < Y_ROUT ? AS - .6 : (p.yaw ?? AS), stride: clamp(p.v / 5.6), phase: te * 8 + q.seed * 6, attack: arrived && te < Y_ROUT + .3 ? ((te * 1.3) + q.seed) % 1 : 0, expr: te > Y_OPEN ? 'fierce' : 'stern', brandish: te > Y_ROUT + 4 ? .8 : 0 });
  }));
  volleyList.length = 0; volleyList.push(...Y_ARROWS, ...siegeBolts, ...HARCH_ARROWS, ...RONG_AT_HA);
  VOLLEYS.show(volleyList, t);
}
function drawYan(t, on) {
  for (const a of [Y_QI, Y_ARCH, Y_CAV, Y_HARCH, Y_RAID, Y_WOLF, Y_CREW, CH_TEAM, Y_BAIT, Y_AMBUSH, Y_SALLYA, Y_RAMT]) a.hide();
  for (const o of [STOCKADE, ...CHARIOTS, Y_DRUMS.group, RAM_G, RAM_FIRE]) o.visible = false; Y_DRUMS.crew.hide();
  const siegeBolts = drawSiege(t, on);
  if (!on || t < X('n-dawn', -2) || t > Y_END) return; // from the dawn: the horde on the plain before the siege
  if (t < Y_FIELD_END) { drawYanField(t, siegeBolts); return; }
  // ---- Lingzhi, the next morning (n-stockade): only the living; the Yan field's dead are far behind
  STOCKADE.visible = t > XE('n-yan', 4.6); Y_DRUMS.group.visible = t < Y_GATE + 2; Y_DRUMS.group.position.set(57, G0, -50.5); Y_DRUMS.update(t, 200);
  if (t >= Y_ST + .2) for (const c of CHARIOTS) { const x = chariotX(c, t); ACTORS_NOW.push({ x: x + .6, z: c.userData.z, r: 2.2 }, { x: x + 3, z: c.userData.z, r: 2.2 }); } // men scatter from the chariots
  Y_QI.draw(Y_QI_S.map(q => soldierAt(q, t, Y_QI_PLAN)).filter(f => !f.dead).map(f => placeY(f)));
  Y_ARCH.draw(Y_ARCH_S.map(q => placeY({ ...soldierAt(q, t, { yaw: AE, advance: tt => Math.min(-1, yQiAdv(tt)) }), draw: drawFor(Y_ST_VOLLEY_T, q, 40, t) })));
  const raid = [];
  for (const s of Y_RAID_S) {
    const f = soldierAt(s, t, Y_RAID_PLAN);
    if (f.dead) continue;
    if (f.routing) {
      const campX = STOCK_X + 1 + s.row * .45;
      if (t < Y_ST + .2) { if (f.x > campX) { f.x = campX; f.yaw = AW; f.stride = 0; } } // running for the stockade
      else {
        // Lingzhi, the next morning: the survivors, armed again, hold the stockade facing the charge (the user:
        // "soldiers are running away, and no one got knocked out when the wagon broke in"). The men in a chariot's lane
        // are thrown through the air by the team and the car and stay down; the rest break when the stockade gives,
        // throw their weapons down and run east across the flat
        const z0 = f.z, hit = raidHitAt(s.i, campX, z0), breakT = Y_GATE + .35 + s.seed * .6;
        f.x = campX; f.yaw = AW; f.stride = 0; f.routing = false; f.drop = null; f.fighting = false;
        f.guard = t > Y_GATE - 1.6 ? 1 : .4; f.expr = t > Y_GATE - 1.2 ? 'fear' : 'fierce';
        const c = (t * .45 + s.seed * 7.3) % 1; f.brandish = t < Y_GATE - 1.6 && c < .35 ? Math.sin(c / .35 * Math.PI) : 0;
        if (hit.t < Infinity && t >= hit.t) {
          const u = t - hit.t, fl = Math.min(u, .62);
          f.x = campX + 4.2 * fl; f.z = z0 + hit.side * 2.4 * fl; f.lift = Math.max(0, 3.4 * fl - 5.5 * fl * fl);
          f.dead = Math.min(1, u / .5); f.fallDir = -1; f.expr = u < .4 ? 'fear' : 'dead'; f.guard = 0; f.brandish = 0;
          f.drop = { x: campX, z: z0, u: Math.min(1, u / .35), yaw: s.seed * 6.28 };
        } else if (hit.t === Infinity && t >= breakT) {
          const go = t - breakT;
          f.drop = { x: campX, z: z0, u: Math.min(1, go / .45), yaw: s.seed * 6.28 };
          const run = Math.max(0, go - .35); f.x = campX + run * 4.8; f.z = z0 + run * 1.2; f.yaw = Math.atan2(-.97, -.24); f.stride = run > 0 ? 1 : 0; f.routing = true; f.guard = 0; f.brandish = 0; f.expr = 'fear'; // east across the flat snow
        }
        f.phase = t * 9 + s.seed * 6;
        const p = placeY(f.lift !== undefined ? { ...f } : f); if (f.lift !== undefined) { p.x = f.x; p.z = f.z; p.y = ground(f.x, f.z) + f.lift; }
        raid.push(p); continue;
      }
    }
    raid.push(placeY(f));
  }
  Y_RAID.draw(raid);
  // the chariots charge the stockade and smash through it; each log they hit goes down and stays down
  const team = [], crew = [];
  if (t >= Y_ST + .2) for (const c of CHARIOTS) {
    const x = chariotX(c, t), z = c.userData.z, v = (chariotX(c, t + .05) - chariotX(c, t - .05)) / .1, gal = clamp(v / 8);
    c.visible = true; c.position.set(x, ground(x, z), z);
    for (const w of c.userData.wheels) w.rotation.z = -x / .68;
    c.rotation.z = .03 * Math.sin(t * 17 + z) * gal; // the car jolts over the ground
    const hit = t - Y_GATE - c.userData.lag; if (hit > 0 && hit < .25) c.rotation.z += .12 * (1 - hit / .25);
    const ph = x / 4 * Math.PI * 2;
    for (let h = 0; h < 4; h++) team.push({ x: x + 2.9 + (h % 2) * .15, y: ground(x + 2.9, z), z: z - .99 + h * .66, yaw: AE, gallop: gal, stride: gal, phase: ph + h * .4 });
    const fy = ground(x, z) + .99;
    crew.push({ x: x - .05, y: fy, z, yaw: AE, armR: 1.1, armL: 1.1, expr: 'fierce' });                                  // the driver, reins in both hands
    crew.push({ x: x - .2, y: fy, z: z - .45, yaw: AE, draw: hit < 0 ? .5 + .5 * Math.sin(t * 2.2) : 0, expr: 'fierce' }); // the archer (left)
    crew.push({ x: x - .2, y: fy, z: z + .45, yaw: AE, attack: hit > -.6 && hit < .8 ? ((hit + .6) * 1.2) % 1 : 0, brandish: hit < -.6 ? .6 + .4 * Math.sin(t * 5) : 0, expr: 'fierce' }); // the dagger-axe man
  }
  CH_TEAM.draw(team); Y_CREW.draw(crew);
  for (const l of LOGS) { const u = ease(clamp((t - l.fall) / .35)); l.g.rotation.z = -1.85 * u; l.g.position.x = 1.1 * u; }
  // the archers' volleys over the stockade
  volleyList.length = 0;
  for (const [v, vt] of Y_ST_VOLLEY_T.entries()) for (const q of Y_ARCH_S) {
    const t0 = vt + R(q.i + v * 97, 40) * .35, tx = STOCK_X + 2 + R(q.i, 41) * 5, tz = -51 + R(q.i, 42) * 7;
    const from = [q.x - 1 + .3, ground(q.x, q.z) + 1.6, q.z], to = [tx, ground(tx, tz) + .2, tz], d = Math.hypot(to[0] - from[0], to[2] - from[2]);
    volleyList.push({ from, to, t0, T: d / 32, arc: d * .22 });
  }
  VOLLEYS.show(volleyList, t);
}

// ---- Westmarch, 660 BCE: the Dire Horde masses on the western plain at the breach (the duke's cranes fly off: "Let the
// cranes fight for you!"); Qi's foot comes down on the horde's flank from the north as Balin charges the breach; the
// shield wall holds and drives them back, and the horde breaks west (story: n-westmarch, n-cranes, ba-charge, ha-shields)
const CR = X('n-cranes'), HS = X('ha-shields'), W_ROUT = X('n-rebuild', -6.5), W_END = X('n-rebuild', -.3);
const W_HORDE = modelArmy({ n: 168, figure: () => direRaider(1), weapon: 'axe' });
const W_HORDE_S = formation({ rows: 14, cols: 12, front: [-52, 2.5], yaw: AE, spacing: 1.05, rowGap: 1.0, seed: 21 });
const W_WOLF = modelArmy({ n: 14, kind: 'beast', beast: 'wolf', figure: () => beast({ kind: 'wolf', name: 'armyWolf2', coat: '#5a5650', scale: 1.5 }) });
const W_WOLF_S = formation({ rows: 2, cols: 7, front: [-50.5, 2.5], yaw: AE, spacing: 1.6, rowGap: 1.4, seed: 22 });
const W_QI = modelArmy({ n: 120, figure: qiSwordsman, weapon: 'sword' });
const W_QI_S = formation({ rows: 10, cols: 12, front: [-58.5, -12.5], yaw: AS, spacing: 1.05, rowGap: 1.0, seed: 23 });
const W_ARCH = modelArmy({ n: 28, figure: qiArcher, weapon: 'bow' });
const W_ARCH_S = formation({ rows: 2, cols: 14, front: [-58.5, -23], yaw: AS, spacing: .8, rowGap: 1.0, seed: 24 });
const W_DRUMS = createDrums(scene, 2, { crewArmy: n => modelArmy({ n, figure: qiDrummer, weapon: 'sticks' }) }); W_DRUMS.group.position.set(-67, G0, -21.5); W_DRUMS.group.visible = false;
const CRANES = new T.InstancedMesh(new T.BoxGeometry(.5, .14, .9), new T.MeshStandardMaterial({ color: 0xf4f2ec }), 12);
const CRANE_WINGS = new T.InstancedMesh(new T.BoxGeometry(2.2, .05, .4), new T.MeshStandardMaterial({ color: 0xe8e6e0 }), 12);
CRANES.visible = CRANE_WINGS.visible = false; // Westmarch's cranes are cut from the story (the user: "Skip the part that Westmarch's lord give his crane noble ranks")
for (const m of [CRANES, CRANE_WINGS]) { m.frustumCulled = false; m.count = 0; scene.add(m); }
// ---- the battle as designed (battle-design.md, Westmarch): the town falls (the guards give way, the horde pours in
// through the breach, roofs burn, the townspeople run out of the east gate to Qi's camp in the north); Qi's horse rides
// down the lane outside the east wall, in at the gate and up the street into the Di, where it sticks (the Di swarm it,
// the wolves go for the horses); Qi's foot comes in at the gate as a shield wall, the horse opens to let it through,
// and it steps forward on the drum and pushes the Di back out of the breach; outside, Qi's main body comes down on the
// horde's flank; a long grinding tie, and the horde breaks west
const W_FALL = X('n-cranes', 4), W_SW = X('ha-shields'), W_PUSH = WALL_T;
const wQiAdv = advanceKeys([[WALL_T - 2.5, 0], [WALL_T + 1, 9], [W_ROUT, 9], [W_ROUT + 4, 15]]);
const wContact = WALL_T + 1.2;
const W_QI_PLAN = { yaw: AS, advance: wQiAdv, fight: [wContact, W_ROUT], ranks: 2, die: q => q.row < 2 && R(q.i, 62) < .14 ? wContact + 1 + R(q.i, 63) * (W_ROUT - wContact - 1.5) : Infinity };
const wHordePlan = s => {
  const north = s.col <= 3; // the cols nearest the Qi flank attack turn north to meet it
  const die = (north && R(s.i, 51) < .5) || (s.row < 2 && R(s.i, 52) < .3) ? (north ? wContact + .5 + R(s.i, 53) * (W_ROUT - wContact - 1) : CR + 3 + R(s.i, 53) * (W_ROUT - CR - 4)) : Infinity;
  return { yaw: AE, advance: advanceKeys([[WN - .5, -9], [CR + 1, 0], [W_FALL, 4.5]]), fight: north ? [wContact, W_ROUT] : [CR + 2, W_ROUT], ranks: north ? 14 : 1, die: () => die, rout: { at: W_ROUT + s.seed * .5, yaw: AW, speed: 5.5 }, north };
};
// the last volley falls inside "Arrows over the shields" (WJ + 14.4): the shot showed no arrows at all (critic R1-15)
const W_VOLLEY_T = [CR + 1.5, CR + 6, BC + .5, HS + .6, HS + 4, WJ + 14.5], W_ARROW_DEATH = [];
const W_ARROWS = aimVolleys(W_VOLLEY_T, W_ARCH_S, W_HORDE_S.filter(q => q.row < 7), (q, t) => soldierAt(q, t, { ...wHordePlan(q), die: () => Infinity }), W_ARROW_DEATH, { seed: 70, speed: 30, arc: .25, from: s => [s.x, ground(s.x, s.z) + 1.6, s.z + .3] });
const wHordePlanA = q => { const p = wHordePlan(q), d0 = p.die(q); return { ...p, die: () => Math.min(d0, W_ARROW_DEATH[q.i] ?? Infinity) }; };
const W_BREAK = contactTimes(W_HORDE_S, wHordePlanA, W_QI_S, W_QI_PLAN, WALL_T - 2.5, W_ROUT + 4, .7);
const W_HORDE_PLANS = W_HORDE_S.map(s => ({ ...wHordePlanA(s), breakAt: () => W_BREAK[s.i] }));
// Qi's main body breaks the horde's flank the way it broke the Rong at Yan (the user: "I need to see Qi army rush into
// enemy and broke enemy army into small groups and use camera to show intense battle for each small group"): the last
// stretch at a run with swords raised; then two wedges drive on south through the horde along their lanes (x), and the
// Di in a lane are shoved aside into knots that fight each wedge's flank, the wedge men turned out to meet them. The
// lanes lie where both armies are: the Qi columns span x -64.3..-52.7, the horde x -60.5..-47.5 after its advance
const W_LANES = [-59.0, -54.4], W_LANE_W = 1.7, W_WEDGE_T = wContact - .1;
const wWedge = t => 6.0 * ease(clamp((t - W_WEDGE_T) / 2.8));
function wBreakQi(f, q, t) {
  if (!f.dead && !f.routing && t > WALL_T - 2.5 && t < W_WEDGE_T + .6 && !(f.attack > 0)) { f.armR = 1.45 + .15 * Math.sin(t * 9 + q.seed * 6); f.elbowR = .55; f.expr = 'fierce'; f.guard = 0; }
  if (f.dead || f.routing || t < W_WEDGE_T || t > W_ROUT) return f;
  const lane = W_LANES.find(x => Math.abs(q.x - x) < 2.3); if (lane === undefined) return f;
  f.z += wWedge(t) * (.55 + .45 * (1 - Math.abs(q.x - lane) / 2.3));
  if (t > W_WEDGE_T + .9 && Math.abs(f.x - lane) > W_LANE_W * .5) { const side = Math.sign(f.x - lane); f.yaw = yawTo(f.x, f.z, f.x + side * 3, f.z + 1.2); f.fighting = true; f.attack = ((t - W_WEDGE_T) * 1.25 + q.seed) % 1; f.brandish = 0; f.guard = 0; }
  return f;
}
function wBreakHorde(f, q, t) {
  if (f.dead || f.routing || t < W_WEDGE_T || t > W_ROUT) return f;
  const tip = -12.5 + wQiAdv(t) + wWedge(t);
  for (const lane of W_LANES) {
    const d = f.x - lane; if (Math.abs(d) >= W_LANE_W) continue;
    const k = ease(clamp((tip + 2.5 - f.z) / 2.2)); if (k <= 0) continue;
    const side = Math.abs(d) < .05 ? (q.seed < .5 ? -1 : 1) : Math.sign(d);
    f.x = lerp(f.x, lane + side * (W_LANE_W + .35 + q.seed * .7), k); f.z += .8 * k;
    f.yaw = yawTo(f.x, f.z, lane, f.z - 1.5); f.fighting = true; f.attack = ((t - W_WEDGE_T) * 1.3 + q.seed) % 1; f.brandish = 0;
  }
  return f;
}

// Westmarch's guards: a thin line behind the breach; some fall; when the town falls they run for the east gate; they
// rally behind Qi's shield wall
const W_GUARDS = modelArmy({ n: 16, figure: () => westmarchGuard(1), weapon: 'sword' });
const WG = Array.from({ length: 16 }, (_, i) => ({ i, seed: R(i, 401), x: -41.6 + (i >= 8 ? 1.1 : 0), z: -1 + (i % 8) * .85, die: i % 3 === 0 ? WN + 2 + R(i, 402) * (W_FALL - WN - 2) : Infinity }));
const WG_KEYS = WG.map(q => [[W_FALL + q.seed * .6, q.x, q.z, AW], [W_FALL + q.seed * .6 + .1, q.x, q.z], ...runKeys(W_FALL + q.seed * .6 + .1, [[q.x, q.z], [-31.2 + (q.i % 4) * .2, .4 + (q.i % 6) * .8]], 4.6, AW).slice(1), [W_PUSH + 1.4, -31.2 + (q.i % 4) * .2, .4 + (q.i % 6) * .8, AW], ...runKeys(W_PUSH + 1.4, [[-31.2 + (q.i % 4) * .2, .4 + (q.i % 6) * .8], [-38.5 + (q.i % 4) * .6, .4 + (q.i % 6) * .8]], 2.2, AW).slice(1)]);
// the Di inside: through the breach when the town falls, into the street and the house rows; they swarm Qi's horse;
// the shield wall pushes them back out through the breach, and outside they join the horde
const W_IN = modelArmy({ n: 40, figure: () => direRaider(3), weapon: 'axe' });
const WIN = Array.from({ length: 40 }, (_, i) => {
  const seed = R(i, 411), tx = -43 + R(i, 412) * 10.5, tz = R(i, 413) < .55 ? .2 + R(i, 414) * 3.8 : R(i, 415) < .5 ? -3.6 + R(i, 416) * 2 : 5.4 + R(i, 417) * 1.4;
  const t0 = W_FALL + .3 + i * .14, inKeys = runKeys(t0, [[-50 - R(i, 418) * 3, 1 + R(i, 419) * 3], [-45.5, .4 + (i % 5) * .9], [tx, tz]], 5.2, AE);
  const out = W_PUSH + 1.2 + (tx + 43) * .45 + seed * .8;                         // the shield wall reaches him (it advances west from x -31.5)
  const die = R(i, 420) < .3 ? WJ + .6 + R(i, 421) * (W_PUSH - WJ - .6) : R(i, 422) < .25 ? out - .2 : Infinity;
  return { i, seed, tx, tz, t0, keys: [...inKeys, [out, tx, tz, AE], ...runKeys(out, [[tx, tz], [-45.5, 1 + (i % 4)], [-53 - R(i, 423) * 4, -1 + R(i, 424) * 8]], 5.4, AW).slice(1)], out, die };
});
// the townspeople: out of their doors when the town falls, along the street, out of the east gate and up the lane to
// Qi's camp in the north ("as if coming home"), where they stand behind the Qi lines
const W_FOLK = modelArmy({ n: 24, figure: () => courtier(2), weapon: 'none' });
const DOORS = [[-41.5, -4.2], [-34, -4.2], [-41.5, 6.2], [-36.5, 6.2], [-32, 6.2]];
// they run as the wall breaks, ahead of the Di (set off as late as 2 s after it fell, they were caught up and run through by
// the horde charging up the same street: critic R1-24)
const WF = Array.from({ length: 24 }, (_, i) => { const [dx, dz] = DOORS[i % 5], seed = R(i, 431), t0 = W_FALL - 2.2 + R(i, 432) * 1.6;
  return { i, seed, x: dx + (R(i, 433) - .5) * 1.4, z: dz + (dz < 0 ? -.4 : .4) * R(i, 434), keys: runKeys(t0, [[dx + (R(i, 433) - .5) * 1.4, dz], [dx, 2 + (i % 3) * .6], [-28.6, 1.4 + (i % 4) * .8], [-26.6, -2 + (i % 3)], [-21.5 - (i % 3), -7], [-19 - (i % 4), -14], [-36 - (i % 6) * 1.2, -26.5 - Math.floor(i / 6) * 1.2]], 4.4 + R(i, 435) * .8, AS) }; });
// the fires: roofs catch one after another as the Di pour in
const WM_ROOF_FIRES = [[-41.5, G0 + 5.6, -7.5, 1], [-41.5, G0 + 5.6, 9.5, 2.5], [-34, G0 + 6.6, -7.5, 4], [-36.5, G0 + 5.6, 9.5, 7]].map(([x, y, z, dt]) => { const g = fire(scene, [x, y, z], { size: 1.4, light: 12 }); g.visible = false; g.userData.at = W_FALL + dt; return g; });
// Qi's horse: down the lane east of the town, in at the gate, up the street behind the heroes; it sticks in the Di; when
// the shield wall comes it opens to both sides of the street
const W_RIDERS = modelArmy({ n: 14, kind: 'horse', figure: qiSwordsman, horses: COATS, weapon: 'sword' });
const WR = Array.from({ length: 14 }, (_, i) => { const col = i % 2, row = Math.floor(i / 2), seed = R(i, 441), side = col ? 5.8 : -3.4, fx = -37.6 + row * 1.9;
  const keys = [[BC - .6, -25.8 + col * 1.2, -20 - row * 2.4, AS], ...runKeys(BC + .4 + row * .25, [[-25.8 + col * 1.2, -20 - row * 2.4], [-25.8 + col * 1.2, 1.2 + col * 1.6], [fx, 1.2 + col * 1.6]], 8.5, AW).slice(1),
    [W_SW - 1.4, fx, 1.2 + col * 1.6, AW], [W_SW - .4, fx + .6, side, AW], [W_PUSH + 4, fx - 2, side, AW]];
  return { i, col, row, seed, keys, die: row >= 1 && row <= 4 && R(i, 442) < .45 ? WJ + 1 + R(i, 443) * (W_SW - WJ - 1.5) : Infinity }; });
// Qi's foot inside: down the lane behind the horse, in at the gate, a shield wall three deep across the street; on
// Haldor's order it steps forward on the drum to the breach
const W_QI_IN = modelArmy({ n: 24, figure: qiSwordsman, weapon: 'sword' });
const WQIN = Array.from({ length: 24 }, (_, i) => ({ i, col: i % 8, row: Math.floor(i / 8), seed: R(i, 451) }));
const WQ_STEPS = [[W_SW + .9, 0]]; for (let k = 0; k < 9; k++) WQ_STEPS.push([W_SW + .9 + k * .65 + .3, (k + 1) * 1.2], [W_SW + .9 + (k + 1) * .65, (k + 1) * 1.2]);
const wqAdv = advanceKeys(WQ_STEPS);
const WQ_KEYS = WQIN.map(q => { const fz = -.3 + q.col * .8, fx = -31.5 + q.row * 1.0;
  return [[WJ + .5, -25.6 + (q.col % 2) * 1.1, -20 - q.row * 3 - Math.floor(q.col / 2) * .75, AS], ...runKeys(WJ + 1 + q.row * .4 + q.col * .06, [[-25.6 + (q.col % 2) * 1.1, -20 - q.row * 3 - Math.floor(q.col / 2) * .75], [-26.4, fz], [fx, fz]], 4.4, AW).slice(1)]; });
const WQ_DIE = WQIN.map(q => q.row === 0 && R(q.i, 452) < .3 ? W_PUSH + 1 + R(q.i, 453) * 4 : Infinity);
function drawWestmarchTown(t) {
  for (const g of WM_ROOF_FIRES) g.visible = t > g.userData.at;
  W_GUARDS.draw(WG.map(q => {
    if (t >= q.die) return placeY({ x: q.x, z: q.z, yaw: AW, dead: clamp((t - q.die) / .5), fallDir: 1, expr: 'dead' });
    const p = pathAt(WG_KEYS[q.i], t), fleeing = t > W_FALL && t < W_PUSH + 1.4;
    return placeY({ x: p.x, z: p.z, yaw: p.v > .3 ? (p.yaw ?? AW) : AW, stride: clamp(p.v / 4.6), phase: t * 8 + q.seed * 6, attack: t < W_FALL ? ((t * 1.2) + q.seed) % 1 : 0, expr: fleeing ? 'fear' : 'fierce', brandish: t > W_ROUT ? .8 : 0 });
  }));
  W_IN.draw(WIN.filter(q => t > q.t0).map(q => {
    const te = Math.min(t, q.die), p = pathAt(q.keys, te);
    if (t >= q.die) return placeY({ x: p.x, z: p.z, yaw: p.yaw ?? AE, dead: clamp((t - q.die) / .5), fallDir: -1, expr: 'dead' });
    if (t > W_ROUT + q.seed * .6) { const go = t - W_ROUT - q.seed * .6, l = q.keys.at(-1); return placeY({ x: l[1] - Math.max(0, go - .35) * 5.4, z: l[2], yaw: AW, stride: go > .35 ? 1 : 0, phase: t * 8, expr: 'fear', drop: { x: l[1], z: l[2], u: Math.min(1, go / .45), yaw: q.seed * 6.28 } }); }
    const inside = te > q.keys[3]?.[0] && te < q.out, outside = te > q.keys.at(-1)[0];
    return placeY({ x: p.x, z: p.z, yaw: inside ? AE + (q.seed - .5) * 1.2 : p.yaw ?? AE, stride: clamp(p.v / 5.2), phase: te * 8 + q.seed * 6, attack: inside || outside ? ((te * 1.25) + q.seed) % 1 : 0, expr: te > q.out ? 'fear' : 'fierce' });
  }));
  W_FOLK.draw(WF.map(q => { const p = pathAt(q.keys, t); return placeY({ x: p.x, z: p.z, yaw: p.v > .3 ? (p.yaw ?? AS) : AS + (q.seed - .5), stride: clamp(p.v / 4.4), phase: t * 8 + q.seed * 6, expr: t > W_FALL - .6 && t < q.keys.at(-1)[0] ? 'fear' : 'stern', armR: p.v > .3 ? .6 : undefined, armL: p.v > .3 ? -.4 : undefined }); }));
  W_RIDERS.draw(WR.filter(q => t > BC - 1).map(q => {
    const te = Math.min(t, q.die), p = pathAt(q.keys, te), stuck = te > WJ - .3 && te < W_SW - 1.4, dead = t > q.die ? clamp((t - q.die) / .6) : 0;
    return placeY({ x: p.x, z: p.z, yaw: p.yaw ?? AW, stride: dead ? 0 : clamp(p.v / 8), gallop: dead ? 0 : clamp(p.v / 7), phase: p.x / 4 * Math.PI * 2 + q.seed * 6, attack: stuck && !dead ? ((te * 1.3) + q.seed) % 1 : 0, fighting: stuck, dead, fallDir: q.seed < .5 ? 1 : -1, expr: dead > .5 ? 'dead' : 'fierce' });
  }));
  W_QI_IN.draw(WQIN.filter(() => t > WJ + .4).map(q => {
    const te = Math.min(t, WQ_DIE[q.i]), p = pathAt(WQ_KEYS[q.i], te), adv = wqAdv(te), formed = te > WQ_KEYS[q.i].at(-1)[0];
    if (t >= WQ_DIE[q.i]) return placeY({ x: p.x - adv, z: p.z, yaw: AW, dead: clamp((t - WQ_DIE[q.i]) / .5), fallDir: 1, expr: 'dead' });
    return placeY({ x: p.x - adv, z: p.z, yaw: formed ? AW : p.yaw ?? AW, stride: formed ? clamp((wqAdv(te + .05) - wqAdv(te - .05)) / .4) : clamp(p.v / 4.4), phase: te * 8 + q.seed * 6, guard: formed ? 1 : 0, attack: formed && q.row === 0 && te > W_PUSH ? ((te * 1.2) + q.seed) % 1 : 0, expr: formed ? 'fierce' : 'stern' });
  }));
}
function drawWestmarch(t, on) {
  for (const a of [W_HORDE, W_WOLF, W_QI, W_ARCH, W_GUARDS, W_IN, W_FOLK, W_RIDERS, W_QI_IN]) a.hide(); W_DRUMS.group.visible = false; W_DRUMS.crew.hide(); CRANES.count = CRANE_WINGS.count = 0;
  for (const g of WM_ROOF_FIRES) g.visible = false;
  if (on && t > W_END) {
    // the people of Westmarch are back in their street for the rebuilding, behind the guards, and wave to Haldor (he greeted
    // an empty wall: critic R2-26)
    W_FOLK.draw(WF.slice(0, 12).map(q => { const x = -43.4 - (q.i % 3) * .9, z = -1.4 + Math.floor(q.i / 3) * 1.5 + (q.i % 2) * .4, wave = Math.sin(t * 5.2 + q.seed * 6.3);
      return placeY({ x, z, yaw: yawTo(x, z, -35.6, -.3), stride: 0, phase: q.seed * 6, brandish: t > X('n-rebuild', 9.0) ? .6 + .4 * wave : .15 * wave }); }));
    return;
  }
  if (!on || t < WN - .5 || t > W_END) return;
  W_DRUMS.group.visible = t > BC - 2; W_DRUMS.update(t, (t > W_SW && t < W_PUSH + 7) || t > wContact ? 180 : 110);
  drawWestmarchTown(t);
  const horde = [];
  for (const s of W_HORDE_S) {
    const plan = W_HORDE_PLANS[s.i], f = soldierAt(s, t, plan);
    if (plan.north && t > wContact - .6 && !f.routing && f.dead === 0) f.yaw = AN;
    if (!f.dead && !f.routing && !f.fighting && underArrows(W_ARROWS, f.x, f.z, t)) { f.guard = 1; f.brandish = 0; f.armR = 2.6; f.armL = 2.6; } // no shields: arms over their heads
    horde.push(placeY(wBreakHorde(f, s, t)));
  }
  W_HORDE.draw(horde);
  W_WOLF.draw(W_WOLF_S.map(s => placeY(soldierAt(s, t, { yaw: AE, advance: advanceKeys([[WN, -6], [CR, 0]]), fight: [CR + 3, W_ROUT], ranks: 9, die: q => R(q.i, 60) < .6 ? BC + 2 + R(q.i, 61) * 8 : Infinity, cycle: 2.4, rout: { at: W_ROUT - .4, yaw: AW, speed: 8 } }))));
  W_QI.draw(W_QI_S.map(s => { const f = wBreakQi(soldierAt(s, t, { ...W_QI_PLAN, guard: t > HS - .5 && t < W_ROUT ? .9 : 0 }), s, t);
    // when its advance ends, the line turns to the horde fleeing west and cheers (it stood facing south: critic R1-31)
    if (!f.dead && t > W_ROUT + 4) { f.yaw = AW; f.brandish = .55 + .45 * Math.sin(t * 4.2 + s.seed * 6.3); f.expr = 'fierce'; }
    return placeY(f); }));
  W_ARCH.draw(W_ARCH_S.map(s => placeY({ ...soldierAt(s, t, { yaw: AS, advance: () => 0 }), stride: 0, draw: drawFor(W_VOLLEY_T, s, 70, t) })));
  // the duke's cranes rise off the palace roofs and flap away west over the horde (n-cranes)
  if (t > CR && t < CR + 12) {
    let k = 0;
    for (let i = 0; i < 12; i++) {
      const u = t - CR - i * .25; if (u < 0) continue;
      const x = -36 - u * 4.5 - (i % 4) * 1.5, y = G0 + 6 + u * 1.2 + (i % 3), z = 1 + (i % 5) * 2.2 - 4, flap = Math.sin(t * 9 + i) * .5;
      _cr.makeRotationY(Math.PI / 2); _cr.setPosition(x, y, z); CRANES.setMatrixAt(k, _cr);
      _cr.makeRotationFromEuler(new T.Euler(0, Math.PI / 2, flap)); _cr.setPosition(x, y + .05, z); CRANE_WINGS.setMatrixAt(k++, _cr);
    }
    CRANES.count = CRANE_WINGS.count = k; CRANES.instanceMatrix.needsUpdate = CRANE_WINGS.instanceMatrix.needsUpdate = true;
  }
  volleyList.length = 0; volleyList.push(...W_ARROWS);
  VOLLEYS.show(volleyList, t);
}
const _cr = new T.Matrix4();

// ---- Reedford: Chu's bog-benders answer with their beasts and magic (invented for the story). Vira summons the
// bog: giant frogs leap out of the river, horned ravagers and bog-hounds charge the bank, bog-warriors wade in, and the
// witches on the barges hurl fireballs while lightning strikes the northern ranks; the eight realms lock shields, their
// archers shoot for the beasts' eyes, the Jin axes go in, and in the rain the beasts fall (story: vi-summon, n-bogwar,
// ga-hold, tu-charge, n-turn, then n-ironwall and the treaty)
const S0 = X('vi-summon'), NB = X('n-bogwar'), GH = X('ga-hold'), TC = X('tu-charge'), NT = X('n-turn'), NI = X('n-ironwall');
const REALMS = [0x1b47a4, 0x5a2a7a, 0x4a5a6a, 0x8a1a1a, 0x8c502c, 0x2a6a4a, 0xb08a2a, 0x3a6a8a];
const C_COAL = modelArmy({ n: 176, figure: qiSwordsman, weapon: 'sword' });
// the eight realms in their own colours, in bands of columns: Yan, Westmarch, Qi in the centre behind the heroes, Jin
// (176 identical Qi soldiers made the coalition one realm: critic R2-27)
const C_COAL_YAN = modelArmy({ n: 40, figure: yanSwordsman, weapon: 'sword' }); // swords and shields, no spears (R3-20)
const C_COAL_WM = modelArmy({ n: 32, figure: () => westmarchGuard(2), weapon: 'sword' });
const C_COAL_JIN = modelArmy({ n: 48, figure: () => jinHelmed(1), weapon: 'axe' });
const coalRealm = s => (s.col < 5 ? C_COAL_YAN : s.col < 9 ? C_COAL_WM : s.col < 16 ? C_COAL : C_COAL_JIN);
const C_COAL_S = formation({ rows: 8, cols: 22, front: [-41.6, 41], yaw: AW, spacing: 1.08, rowGap: 1.0, seed: 31 });
const C_ARCH = modelArmy({ n: 48, figure: qiArcher, weapon: 'bow' });
const C_ARCH_S = formation({ rows: 3, cols: 16, front: [-30.5, 41], yaw: AW, spacing: 1.3, rowGap: 1.0, seed: 32 });
const C_FROG = modelArmy({ n: 30, kind: 'beast', beast: 'frog', figure: () => beast({ kind: 'frog', name: 'armyFrog', scale: 1.6 }) });
const C_FROG_S = formation({ rows: 3, cols: 10, front: [-57, 41], yaw: AE, spacing: 2.2, rowGap: 2.4, seed: 33 });
const C_RAV = modelArmy({ n: 10, kind: 'beast', beast: 'ravager', figure: () => beast({ kind: 'ravager', name: 'armyRavager' }) });
const C_RAV_S = formation({ rows: 2, cols: 5, front: [-55, 41], yaw: AE, spacing: 4.2, rowGap: 3.6, seed: 34 });
const C_HOUND = modelArmy({ n: 16, kind: 'beast', beast: 'wolf', figure: () => beast({ kind: 'wolf', name: 'armyHound', coat: '#3a4a30', scale: 1.4 }) });
const C_HOUND_S = formation({ rows: 2, cols: 8, front: [-54, 41], yaw: AE, spacing: 2.4, rowGap: 1.6, seed: 35 });
const C_BOG = modelArmy({ n: 60, figure: bogAxeman, weapon: 'axe' });
const C_BOG_S = formation({ rows: 4, cols: 15, front: [-53.5, 41], yaw: AE, spacing: 1.4, rowGap: 1.3, seed: 36 });
// the river breaks where each beast and warrior rises out of it, on the frame he rises (they came up out of mirror-smooth
// water: critic R1-33); the same stagger as rising() below. Positions where the bank is dry are skipped by createSplashes
const RISE_SPLASHES = createSplashes(scene, [
  ...[[C_BOG_S, -6, .6, 1]].flatMap(([S, adv, size, d0]) =>
    S.filter((q, k) => k % 3 === 0).map(q => ({ t: X('vi-summon') + d0 + R(q.i, 101) * 1.2 + .1, at: [q.x + adv, q.z], size }))),
], { surfaceAt: surfAt, ripples: waterCtrl, seed: 77 });
const C_VOLLEY_T = [GH - .5, GH + 1.4, TC - .2, TC + 4, TC + 8];
// the drum corps play like drummers (DRUMMING.md, cineDrum.js): right stick on the beat, left on the off-beat (the drum
// sounds of beatTimes), a whip down onto the head, the rebound, the lift with the elbow cocked; the body bobs into each
// strike. The arms createDrums gives (two shoulder angles, the stick landing a sixth of a beat late) are replaced.
function playDrums(drums) {
  let bpm = 96; const upd = drums.update; drums.update = (t, b = 96) => { bpm = b; upd(t, b); };
  const draw0 = drums.crew.draw; drums.crew.draw = list => draw0(list.map((f, i) => ({ ...f, ...drumPose(FRAME_T + i * .006, bpm), phase: 0, stride: .18 })));
}
const C_DRUMS = createDrums(scene, 3, { color: 0x6a1a1a, crewArmy: n => modelArmy({ n, figure: qiDrummer, weapon: 'sticks' }) }); C_DRUMS.group.position.set(-27.5, G0 + .1, 28.5); // 10 cm up: the sticks stopped short of the heads and the legs sank into the grass (critic R2-28) C_DRUMS.group.visible = false;
for (const d of [Y_DRUMS, W_DRUMS, C_DRUMS]) playDrums(d);
// ---- the battle as designed (battle-design.md, Reedford): Chu fights from its river. Its bowmen shoot from their own
// bank, its boats land men on the coalition's south flank, the beasts and the witches' fire come across; the coalition
// holds its shields at the bank, the Jin axes wade in to split the barge and are thrown back by the fire (not one-sided);
// in the rain the beasts fall and the fire goes out; nobody can cross; the eight realms step up to the water's edge like
// an iron cliff, and Chu keeps its river border by treaty (history: the covenant of 656 BCE, no battle)
// (the town wall stands at x -22..-18 behind the bank: the column comes from just west of it, fast, and halts at the bank)
const coalAdv = advanceKeys([[X('n-coalition', -.4), -11.5], [X('n-coalition', 4.6), -.9], [X('n-coalition', 5.2), 0], ...Array.from({ length: 7 }, (_, k) => [[NT + 1.2 + k * .7, k], [NT + 1.2 + k * .7 + .3, k + 1]]).flat()]);
const C_CHUBOW = modelArmy({ n: 18, figure: () => bogArcher(1), weapon: 'bow' });
const CHUBOW_S = Array.from({ length: 18 }, (_, i) => ({ i, row: 0, col: i, seed: R(i, 501), x: i < 10 ? -73.4 + (i % 5) * 1.5 : -76.2 + R(i, 502) * .3, z: i < 10 ? (i < 5 ? 38.5 : 41.3) : 33.8 + (i - 10) * 1.75 })); // on Chu's dock and the front of the hall's deck (episode 1's harbour)
const CHU_BOW_T = [S0 + 5.6, NB + 5.5, NB + 13.5, GH + 2.4, TC + 4.4], CHU_ARROW_DEATH = []; // NB + 13.5 lands in "Chu arrows on the shields" (none did: R3-15)
const CHU_ARROWS = aimVolleys(CHU_BOW_T, CHUBOW_S, C_COAL_S.filter(q => q.row < 2), (q, t) => soldierAt(q, t, { yaw: AW, advance: coalAdv }), CHU_ARROW_DEATH, { seed: 130, hitP: .18, speed: 34, arc: .2, from: q => [q.x + .3, G0 + 3.6, q.z] });
// the Jin axes: behind the coalition's centre; on Tusker's charge the ranks open a lane, they wade into the shallows to
// the barge and hack at it; the witches turn their fire on them; they are driven back to the bank
const C_JIN = modelArmy({ n: 30, figure: () => jinHelmed(0), weapon: 'axe' });
const JIN_S = Array.from({ length: 30 }, (_, i) => ({ i, seed: R(i, 511), x: -33.4 + (i % 3) * .8, z: 37.4 + Math.floor(i / 3) * .62 }));
const JIN_KEYS = JIN_S.map(q => { const w = [-53.6 - R(q.i, 512) * .7, 37.6 + R(q.i, 513) * 5.4], lane = [-42.8, 39.3 + (q.i % 5) * .45];
  const go = runKeys(TC + .2 + q.i * .05, [[q.x, q.z], lane, w], 5.4, AW), back = runKeys(TC + 6.4 + q.seed * .5, [w, [-44, lane[1]], [q.x, q.z]], 4.2, AW);
  return [[go[0][0], q.x, q.z, AW], ...go.slice(1), [back[0][0], w[0], w[1], AW], ...back.slice(1)]; });
const JIN_FIRES = [3.6, 4.3, 5.0, 5.8].map((dt, k) => { const tx = -53.9 - R(k, 521) * .5, tz = 38 + R(k, 522) * 4.6; return { from: [[-57.4, G0 + 3.4, 38.8], [-57.4, G0 + 3.4, 41.2]][k % 2], to: [tx, G0 + .2, tz], t0: TC + dt, T: 1.0, arc: 3 }; }); // from the war-barge
const JIN_DIE = JIN_S.map(q => { const w = JIN_KEYS[q.i][2]; let d = Infinity; for (const fb of JIN_FIRES) if (w[0] <= fb.t0 + fb.T && Math.hypot(fb.to[0] - w[1], fb.to[2] - w[2]) < 1.5) d = Math.min(d, fb.t0 + fb.T); return d; });
const coalLane = (q, t) => { const k = ease(clamp((t - TC + .8) / .8)) * (1 - ease(clamp((t - TC - 10) / 1))); return Math.abs(q.z - 40.3) < 1.9 ? (q.z < 40.3 ? -1 : 1) * (1.9 - Math.abs(q.z - 40.3)) * k : 0; };
// Chu's boats: two of them cross to the coalition's south flank and land six bog-warriors each
const C_BOATS = [0, 1].map(k => { const b = boat(scene); b.scale.setScalar(1.5); b.rotation.y = Math.PI / 2; b.visible = false; b.userData = { from: [-60.2, 56.4 + k * 3.2], to: [-54.8 + k * .3, 54.6 + k * 3] }; return b; });
// in to the bank with the landing party, and (in the rout) away west again with whoever got back aboard
// oars: two a side on the gunwales; they stroke through the water while the boat moves and rest when it lies at the bank
function addOars(b) {
  b.userData.oars = [];
  for (const sx of [-1, 1]) for (const z of [-.55, .55]) {
    const p = new T.Group(); p.position.set(sx * .68, .5, z); b.add(p);
    part(p, [1.5, .05, .09], [sx * .75, 0, 0], '#7a5634'); part(p, [.35, .03, .22], [sx * 1.45, 0, 0], '#6a4a2c');
    b.userData.oars.push({ p, sx });
  }
}
function rowOars(b, t, on) {
  for (const { p, sx } of b.userData.oars ?? []) { const ph = t * 2.6 + (b.userData.z ?? 0); p.rotation.set(0, on ? .45 * Math.sin(ph) * sx : 0, on ? sx * (-.38 + .2 * Math.cos(ph)) : -sx * .05); }
}
C_BOATS.forEach(addOars);
const boatAt = (b, t) => { const u = ease(clamp((t - NB - 5.5) / 5.1)), [x0, z0] = b.userData.from, [x1, z1] = b.userData.to, row = Math.max(0, t - (b.userData.dep?.() ?? Infinity)); return [x0 + (x1 - x0) * u - row * (1.9 - .9 * Math.exp(-row)), z0 + (z1 - z0) * u]; };
const C_LAND = modelArmy({ n: 12, figure: bogAxeman, weapon: 'axe' });
// the Chu retreat by boat (the user: "when Chu army retreat, they need to ride the boat (can't walk on the water as it is
// now), and show that some soldiers fall into water"): six boats wait at the bank; each warrior runs to his boat, climbs
// in and sits; the boats row away west; one in eight trips at the water's edge, falls in and goes under
const RET_BOATS = Array.from({ length: 6 }, (_, k) => { const b = boat(scene); b.scale.setScalar(1.5); b.rotation.y = Math.PI / 2; b.visible = false; b.userData = { z: 31 + k * 3.6 }; addOars(b); return b; });
const RET_X = -55.6, RET_GO = () => NT + 3.0; // they push off inside "They run for the boats" (after it: R3-15)
const retBoatX = (k, t) => RET_X - Math.max(0, t - RET_GO() - k * .25) * 1.9;
{ const d0 = C_BOG.draw; C_BOG.draw = list => d0(list.length === C_BOG_S.length ? list.map((f, i) => chuRetreat(f, C_BOG_S[i], FRAME_T)) : list); } // the bog-warriors' retreat
function chuRetreat(f, q, t) {
  if (!f || !f.routing || !q) return f;
  const tr = NT + .4 + q.seed * .8, k = q.i % RET_BOATS.length, b = RET_BOATS[k], seat = (Math.floor(q.i / RET_BOATS.length) % 9 - 4) * .42;
  const x0 = q.x + 2.4, z0 = q.z, edge = [-53.2, b.userData.z + seat * .6], d = Math.hypot(edge[0] - x0, edge[1] - z0), tb = tr + d / 4.6; // from where his charge ended
  const falls = R(q.i, 991) < .125;
  if (t < tb) { const u = clamp((t - tr) / (tb - tr)); return { ...f, x: lerp(x0, edge[0], u), z: lerp(z0, edge[1], u), yaw: AW, stride: 1, phase: t * 9 + q.seed * 6, expr: 'fear', routing: true }; }
  if (falls) { const u = t - tb; return { ...f, x: edge[0] - Math.min(1, u) * .9, z: edge[1], y: G0 - .3 - Math.min(1.6, u * .9), yaw: AW, dead: clamp(u / .5), fallDir: -1, expr: 'fear', drop: null, routing: true }; }
  const climb = clamp((t - tb) / .5);
  return { ...f, x: lerp(edge[0], retBoatX(k, t), climb), z: b.userData.z + seat * climb, y: G0 + .05 * climb - .4 * (1 - climb), yaw: AW, stride: 0, expr: 'fear', routing: true, seated: true };
}
C_BOATS.forEach((b, k) => { b.userData.dep = () => NT + 5.6 + k * .4; });
const LAND = Array.from({ length: 12 }, (_, i) => ({ i, k: i % 2, seat: Math.floor(i / 2) - 2.5, seed: R(i, 531), tx: -36.5 - R(i, 532) * 5, tz: 53.6 + R(i, 533) * 1.2, die: R(i, 534) < .5 ? NB + 13 + R(i, 535) * (NT - NB - 13.5) : Infinity }));
// the witches' fire: from the war-barge and the two boats into the coalition ranks; where a fireball lands men die
const CASTERS = [[-57.4, G0 + 3.4, 38.8], [-57.4, G0 + 3.4, 41.2], [-62, G0 + 1.6, 33], [-61, G0 + 1.6, 46]];
const FIRE_T = [NB + .5, NB + 1.3, NB + 2.0, NB + 2.9, NB + 3.6, NB + 4.4, NB + 5.2, NB + 6.1, NB + 7.0, NB + 8.0, TC + 1.0, TC + 3.0, TC + 5.0, TC + 7.0, TC + 9.0, TC + 11.0];
const FIRES = FIRE_T.map((t0, k) => { const c = CASTERS[k % CASTERS.length], tx = -44 + R(k, 81) * 9, tz = 31 + R(k, 82) * 20; return { from: c, to: [tx, G0 + .3, tz], t0, T: 1.25, arc: 6 }; });
const BOLT_T = [NB + 3.2, NB + 6.4, TC + 2.5, TC + 6.5, TC + 10];
const BOLTS_L = BOLT_T.map((t0, k) => { const tx = -46 + R(k, 91) * 10, tz = 31 + R(k, 92) * 20; return { from: [tx + 2, G0 + 32, tz - 1], to: [tx, G0 + .2, tz], t0, dur: .4 }; });
const hitBy = (x, z) => { let best = Infinity; for (const f of FIRES) if (Math.hypot(f.to[0] - x, f.to[2] - z) < 1.6) best = Math.min(best, f.t0 + f.T); for (const b of BOLTS_L) if (Math.hypot(b.to[0] - x, b.to[2] - z) < 1.4) best = Math.min(best, b.t0); return best; };
// every fireball and bolt comes down on a man in the ranks (they used to fall on open ground and do nothing)
const slotAt = (q, t) => { const p = soldierAt(q, t, { yaw: AW, advance: coalAdv }); return [p.x, p.z + coalLane(q, t)]; };
const aimAtMan = (tx, tz, t) => { let best = null, bd = Infinity; for (const q of C_COAL_S) { const [x, z] = slotAt(q, t), d = Math.hypot(x - tx, z - tz); if (d < bd) { bd = d; best = [x, z]; } } return best; };
for (const fb of FIRES) { const [x, z] = aimAtMan(fb.to[0], fb.to[2], fb.t0 + fb.T); fb.to = [x, G0 + .3, z]; }
for (const b of BOLTS_L) { const [x, z] = aimAtMan(b.to[0], b.to[2], b.t0); b.to = [x, G0 + .2, z]; b.from = [x + 2, G0 + 32, z - 1]; }
const MAGIC_HITS = [...FIRES.map(fb => ({ t: fb.t0 + fb.T, x: fb.to[0], z: fb.to[2], r: 2.0, kind: 'fire' })), ...BOLTS_L.map(b => ({ t: b.t0 + .05, x: b.to[0], z: b.to[2], r: 1.7, kind: 'bolt' })),
  ...JIN_FIRES.map(fb => ({ t: fb.t0 + fb.T, x: fb.to[0], z: fb.to[2], r: 1.6, kind: 'fire', jin: true }))];
/** A man of the ranks under the blasts: inside one he is thrown out and up and lands dead; just outside it he is knocked
 *  back and flinches, then steps back into his place. */
// (each man's blasts found once: where he stands when each lands)
for (const q of C_COAL_S) q.blasts = MAGIC_HITS.filter(h => !h.jin).map(h => { const [sx, sz] = slotAt(q, h.t); return { h, sx, sz, d: Math.hypot(sx - h.x, sz - h.z) }; }).filter(b => b.d <= b.h.r + 2.4);
function blasted(f, q, t) {
  for (const { h, sx, sz, d } of q.blasts ?? []) {
    if (t < h.t) continue;
    const dx = sx - h.x, dz = sz - h.z;
    const ux = d > .05 ? dx / d : Math.cos(q.seed * 6.28), uz = d > .05 ? dz / d : Math.sin(q.seed * 6.28);
    if (d < h.r) { // thrown
      const u = clamp((t - h.t) / .7), out = (h.r + .7 - d) * 1.7 * ease(u);
      return { ...f, x: sx + ux * out, z: sz + uz * out, lift: 1.6 * 4 * u * (1 - u), dead: clamp((t - h.t) / .45), fallDir: q.seed < .5 ? -1 : 1, fighting: false, attack: 0, expr: 'dead', yaw: Math.atan2(-ux, -uz) };
    }
    if (t < h.t + 1.4) { // knocked back, arms up, then back into the rank
      const u = (t - h.t) / 1.4, k = (1 - (d - h.r) / 2.4) * Math.sin(Math.PI * Math.min(1, u * 1.6)) * (1 - u * .6);
      f = { ...f, x: f.x + ux * .7 * k, z: f.z + uz * .7 * k, lean: (f.lean ?? 0) - .35 * k, guard: 1, expr: 'fear' };
    }
  }
  return f;
}
const MAGIC_SCARS = createTerrainScars(scene, { events: MAGIC_HITS.map(h => ({ t: h.t, at: [h.x, h.z], radius: h.kind === 'bolt' ? 1.25 : 1.6, style: 'scorch', scene: 'swamp' })), ground: G });
RING_EVENTS.push(...MAGIC_HITS.map(h => ({ t: h.t, at: [h.x, G0 + .05, h.z], scene: 'swamp', size: h.kind === 'bolt' ? 3.2 : 3.8 })));
ALL_IMPACTS.push(...MAGIC_HITS.map(h => ({ t: h.t, weight: 3, res: 'launch', by: 'witch', to: 'coalition', scene: 'swamp', at: [h.x, G0 + 1, h.z], stop: 0, shake: h.kind === 'bolt' ? .36 : .28, punch: .05, roll: .03, felt: true })));
const rising = (f, t, t0, i) => { const u = clamp((t - t0 - R(i, 101) * 1.2) / .8); f.y -= 1.6 * (1 - u); return u > 0 ? f : null; }; // out of the water
// Reedford's armies and boats stay until the chapter ends (they vanished 4 s into "Like an iron cliff", the coalition
// and the fleet together: critic R2-02); the treaty is made at the same river
const SW_END = () => X('n-bluff', -.4);
function drawChu(t, on) {
  for (const a of [C_COAL, C_COAL_YAN, C_COAL_WM, C_COAL_JIN, C_ARCH, C_FROG, C_RAV, C_HOUND, C_BOG, C_CHUBOW, C_JIN, C_LAND]) a.hide(); C_DRUMS.group.visible = false; C_DRUMS.crew.hide(); FIRE.hide(); BOLTS.hide(); MAGIC_FX.hide(); for (const b of C_BOATS) b.visible = false;
  if (!on || t < X('n-coalition', -.5) || t > SW_END()) return;
  C_DRUMS.group.visible = true; C_DRUMS.update(t, t > S0 ? 170 : t < X('n-coalition', 5.4) ? 120 : 90);
  const coalBands = new Map([[C_COAL, []], [C_COAL_YAN, []], [C_COAL_WM, []], [C_COAL_JIN, []]]);
  C_COAL_S.forEach(s => coalBands.get(coalRealm(s)).push(coalPose(s)));
  for (const [army, list] of coalBands) army.draw(list);
  function coalPose(s) {
    const f = soldierAt(s, t, { yaw: AW, advance: coalAdv, fight: [TC, NT + 1.5], ranks: 2, guard: t > GH - .5 && t < TC ? 1 : .3, die: q => CHU_ARROW_DEATH[q.i] ?? Infinity }); // the fire and the lightning: blasted() below
    f.z += coalLane(s, t);
    // outside the band where the named heroes stand before it, the line counter-charges 7.8 m to meet the bog-warriors
    // (both lines stood 9.5 m apart and swung at the air: critic R1-16)
    if ((s.z < 30 || s.z > 46) && !f.dead) { const k = ease(clamp((t - (NB + 4.4)) / 1.6)); f.x -= 7.8 * k; if (k > 0 && k < 1 && !f.routing) { f.stride = 1; f.phase = t * 8 + s.seed * 6; } }
    if (!f.dead && s.z > 50.3 && t > NB + 11.6 && t < NT + 1) { f.yaw = AS; f.fighting = true; f.attack = ((t * 1.25) + s.seed) % 1; }   // the south end turns on the landing
    if (!f.dead && !f.fighting && underArrows(CHU_ARROWS, f.x, f.z, t)) f.guard = 1;
    // "eight united realms standing like an iron cliff": shields locked and weapons beaten on the rims together, each man a
    // little off his neighbour's beat (180 men stood frozen for 13 s: critic R3-17)
    if (!f.dead && !f.routing && t > NI - .5) { const b = Math.max(0, Math.sin((t - NI) * 3.3 - s.seed * .6)); f.guard = 1; f.brandish = .25 + .6 * b * b * b; f.fighting = false; f.attack = 0; f.expr = 'fierce'; }
    return placeY(blasted(f, s, t));
  }
  C_CHUBOW.draw(CHUBOW_S.map(q => placeY({ x: q.x, z: q.z, yaw: AE, draw: drawFor(CHU_BOW_T, q, 130, t), expr: 'fierce', phase: t * 2 + q.i })));
  // the Jin axes: out through the lane, into the shallows at the barge, the fire, back to the bank
  C_JIN.draw(JIN_S.map(q => {
    const te = Math.min(t, JIN_DIE[q.i]), p = pathAt(JIN_KEYS[q.i], te), inWater = p.x < -52.6, hacking = te > JIN_KEYS[q.i][2][0] && te < JIN_KEYS[q.i][3][0];
    const y = inWater ? G0 - .55 : ground(p.x, p.z);
    if (t >= JIN_DIE[q.i]) return { x: p.x, y: y - .3, z: p.z, yaw: AW, dead: clamp((t - JIN_DIE[q.i]) / .5), fallDir: -1, expr: 'dead' };
    return { x: p.x, y, z: p.z, yaw: hacking ? AW : p.yaw ?? AW, stride: clamp(p.v / 5.4), phase: te * 8 + q.seed * 6, attack: hacking ? ((te * 1.4) + q.seed) % 1 : 0, brandish: te < TC ? .6 + .4 * Math.sin(te * 4 + q.i) : 0, expr: te > TC + 6.4 && te < TC + 9 ? 'fear' : 'fierce' };
  }));
  // Chu's boats and the men they land on the south flank
  for (const b of C_BOATS) { b.visible = t > NB - .5; const [x, z] = boatAt(b, t); b.position.set(x, G0 - .2, z); rowOars(b, t, t < NB + 10.6 || t > b.userData.dep()); }
  RET_BOATS.forEach((b, k) => { b.visible = t > NT - 3 && t < SW_END(); b.position.set(retBoatX(k, t), G0 - .2, b.userData.z); rowOars(b, t, t > RET_GO() + k * .25); }); // riding on the water, the hull above it ("only a frame without bottom")
  C_LAND.draw(LAND.filter(() => t > NB - .5).map(q => {
    const seatIdx = Math.floor(q.i / 2), [bx, bz] = boatAt(C_BOATS[q.k], Math.min(t, NB + 10.8 + q.i * .08)), seatX = bx + (Math.floor(seatIdx / 2) - 1) * .95, seatZ = bz + (seatIdx % 2 ? .45 : -.45); // in pairs, three rows
    if (t < NB + 10.8 + q.i * .08) return { x: seatX, y: G0 + .05, z: seatZ, yaw: AE, expr: 'fierce', brandish: .5 };
    const keys = runKeys(NB + 10.8 + q.i * .08, [[seatX, seatZ], [q.tx, q.tz]], 4.6, AN), te = Math.min(t, q.die), p = pathAt(keys, te);
    if (t >= q.die) return placeY({ x: p.x, z: p.z, yaw: AN, dead: clamp((t - q.die) / .5), fallDir: 1, expr: 'dead' });
    // the rout: back to his own boat at the bank (nobody walks on the river), aboard, and away west; some trip at the
    // water's edge and go under
    if (t > NT + .4 + q.seed * .5) {
      const tr = NT + .4 + q.seed * .5, bt = C_BOATS[q.k], edge = [-53.4, bt.userData.to[1] + q.seat * .45];
      const d = Math.hypot(edge[0] - q.tx, edge[1] - q.tz), tb = tr + .3 + d / 4.6;
      if (t < tb) { const u = clamp((t - tr - .3) / (tb - tr - .3)); return placeY({ x: lerp(q.tx, edge[0], u), z: lerp(q.tz, edge[1], u), yaw: AW, stride: u > 0 ? 1 : 0, phase: t * 9 + q.seed * 6, expr: 'fear' }); }
      if (R(q.i, 977) < .17) { const u = t - tb; return { x: edge[0] - Math.min(1, u) * .9, y: G0 - .3 - Math.min(1.6, u * .9), z: edge[1], yaw: AW, dead: clamp(u / .5), fallDir: -1, expr: 'fear' }; }
      const climb = clamp((t - tb) / .5), [bx2, bz2] = boatAt(bt, t);
      const si = Math.floor(q.i / 2);
      return { x: lerp(edge[0], bx2 + (Math.floor(si / 2) - 1) * .95, climb), y: G0 + .05 * climb - .4 * (1 - climb), z: lerp(edge[1], bz2 + (si % 2 ? .45 : -.45), climb), yaw: AW, stride: 0, expr: 'fear', seated: true };
    }
    return placeY({ x: p.x, z: p.z, yaw: p.v > .3 ? p.yaw ?? AN : AN, stride: clamp(p.v / 4.6), phase: te * 8 + q.seed * 6, attack: te > keys.at(-1)[0] ? ((te * 1.3) + q.seed) % 1 : 0, expr: 'fierce' });
  }));
  C_ARCH.draw(C_ARCH_S.map(s => placeY({ ...soldierAt(s, t, { yaw: AW, advance: coalAdv }), draw: drawFor(C_VOLLEY_T, s, 120, t) })));
  if (t > S0 + 1.5 && t < SW_END()) {
    const fight = [NB + 4.2, NT + 1], beasts = (army, S, adv, o = {}) => army.draw(S.map(s => {
      const f = soldierAt(s, t, { yaw: AE, advance: adv, fight, ranks: 9, die: q => NB + 5 + R(q.i, o.seed ?? 110) * (NT - NB - 4), rout: { at: NT + .6, yaw: AW, speed: 4 }, cycle: o.cycle ?? 2.4, ...o.plan });
      if (o.hop) f.leap = f.dead ? 0 : ((t * .9 + s.seed) % 1) * (f.stride > .2 ? 1 : 0);
      // out of the far bank's reeds onto dry land (they sat in rows on the open water: critic R2-09)
      return t > S0 + 1.5 + R(s.i, 101) * 1.2 ? placeY(f, army === C_RAV ? 1.6 : army === C_FROG ? 1.1 : .5) : null;
    }).filter(Boolean));
    // the beasts stay where they rose, at the side of the river, bellowing: no battle of beasts
    const SIDE = { fight: null, die: () => Infinity, rout: null };
    // up out of the reeds to the west bank's edge (the river is x -62..-53; they stood far behind it, out of every shot:
    // critic round 4, 3-02)
    beasts(C_FROG, C_FROG_S, advanceKeys([[S0 + 1.5, -14], [NB + 2.5, -7.0]]), { seed: 111, cycle: 3, plan: SIDE });
    // in ranks, not inside each other: the frogs at the edge (x -64), the taller ravagers behind them (x -69.6), the hounds
    // behind those (x -74)
    beasts(C_RAV, C_RAV_S, advanceKeys([[S0 + 1.5, -20], [NB + 2.5, -14.6]]), { seed: 112, cycle: 4, plan: SIDE });
    beasts(C_HOUND, C_HOUND_S, advanceKeys([[S0 + 1.5, -25], [NB + 2.5, -20]]), { seed: 113, plan: SIDE });
    C_BOG.draw(C_BOG_S.map(s => rising(placeY(soldierAt(s, t, { yaw: AE, advance: advanceKeys([[S0 + 1, -6], [NB + 2.6, -6], [NB + 4.8, 2.4], [NB + 5.6, 3.1]]) /* out of the river, then a charge up the bank at a run, into the heroes' reach (critic R1-16) */, fight: [NB + 5, NT], ranks: 2, die: q => R(q.i, 114) < .6 ? NB + 6 + R(q.i, 115) * (NT - NB - 5) : Infinity, rout: { at: NT + .4, yaw: AW, speed: 4 } })), t, S0 + 1, s.i)).filter(Boolean));
  }
  MAGIC_FX.show({ balls: [...FIRES, ...JIN_FIRES], blasts: BOLTS_L.map(b => ({ t: b.t0 + .05, at: b.to, kind: 'bolt' })) }, t); BOLTS.show(BOLTS_L, t);
  volleyList.length = 0;
  for (const [v, vt] of C_VOLLEY_T.entries()) for (const s of C_ARCH_S) {
    const t0 = vt + R(s.i + v * 97, 120) * .35, tx = -57 + R(s.i, 121) * 7, tz = 31 + R(s.i, 122) * 20;
    const from = [s.x, ground(s.x, s.z) + 1.6, s.z], to = [tx, ground(tx, tz) + .4, tz], d = Math.hypot(to[0] - from[0], to[2] - from[2]);
    volleyList.push({ from, to, t0, T: d / 30, arc: d * .25 });
  }
  volleyList.push(...CHU_ARROWS);
  VOLLEYS.show(volleyList, t);
}
/** The heroes in the thick of the Chu battle: they stay where they stood and fight, a blow every second or so. */
function heroesFight(t) {
  if (t < TC || t > NT + 1) return;
  for (const [a, k] of [[HA, 0], [BA, 1], [TU, 2], [GE, 3], ...wardens.map((w, i) => [w, 4 + i]), ...piglins.map((p, i) => [p, 8 + i])]) {
    if (!a.visible) continue;
    const c = ((t - TC) * 1.1 + k * .37) % 1, sw = swing(c);
    still(a, a.position.x - .25 * clamp((t - TC) / .5) * clamp((NT + 1 - t) / .6) * Math.max(0, Math.sin(c * Math.PI)), a.position.z, AW, t, { y: a.position.y, armR: [1.2 - sw * .55, .25], elbowR: .3, twist: -.3 * sw, lean: .2, crouch: .15, legL: .45, kneeL: .4, legR: -.4 });
    a.userData.faceOverride = 'fierce';
  }
}
function drawArmies(t, name) {
  ACTORS_NOW = Object.values(cast).filter(a => a?.visible && a.position && a.isObject3D).map(a => ({ x: a.position.x, z: a.position.z, r: 1.7 }));
  // and the crowd parts round the lens: no soldier, rider or beast stands within 2.4 m of a low camera (a camera in the
  // ranks showed giant heads and a horse's rump: check-film-crowdcam.mjs)
  const sh = shots.findLast(q => t >= q.at) ?? shots[0], nx = shots[shots.indexOf(sh) + 1];
  if (sh?.cam) { const c = sh.cam(t, clamp(ease((t - sh.at) / Math.max(.01, (nx?.at ?? story.duration) - sh.at)))); if (c?.pos && c.pos.y < G0 + 4.5) ACTORS_NOW.push({ x: c.pos.x, z: c.pos.z, r: 2.6 }); }
  if (query.get('armies') === 'off') { drawYan(t, false); drawWestmarch(t, false); drawChu(t, false); VOLLEYS.show([], t); return; } // for measuring
  drawYan(t, name === 'yan'); drawWestmarch(t, name === 'westmarch'); drawChu(t, name === 'swamp');
  if (name !== 'yan' && name !== 'westmarch' && name !== 'swamp') VOLLEYS.show([], t);
}

const directors = { east: directEast, port: directPort, coup: directCoup, canyon: directCanyon, postern: directPostern, throne: directThrone, strategy: directStrategy, yan: directYan, westmarch: directWestmarch, swamp: directSwamp, summit: directSummit, feast: directFeast };
// clothes, armour, hoods and collars flush with what lies beneath flicker as the body moves (the user: 'Under layer is
// not properly covered and show up and disappear'): every figure on screen, each frame once it is posed and before it
// is drawn (outfitLayers.js watchLayers): settled whole when first seen and whenever its pieces change (a shield taken up),
// and the pairs only a pose brings flush (legs crossing in a gallop) ordered the frame they meet
function layerOutfitsSeen() {
  for (const a of cast) if (a?.isObject3D && a.visible) watchLayers(a);
}
const wrapped = Object.fromEntries(Object.entries(directors).map(([name, fn]) => [name, t => {
  GROUND_SCENE = name; FRAME_T = t;
  fn(t);
  drawArmies(t, name);
  if (name === 'swamp') heroesFight(t);
  YAN_WINTER.userData.update(name === 'yan'); if (name === 'yan') for (const f of YAN_WINTER.userData.fires) f.userData.update(t, .8);
  drawShackles(t);
  waterCtrl.setTime(t);
  SPLASHES.update(t); RISE_SPLASHES.update(t);
  drawWeather(t, name);
  drawBattleFx(t, name);
  layerOutfitsSeen();
}]));

// ------------------------------------------------------------------ lighting & grading (bloom tamed)
const LOOK = {
  day:       { sun: [-.45, .78, .45], sunColor: 0xfff0d8, sunI: 2.9, hemiSky: 0xd8e6f6, hemiGround: 0x8a8a6a, hemiI: 1.5, top: 0x5f98d8, horizon: 0xdfe8ee, glow: 0xfff2d0, fog: 0xd4dde4, exposure: 1.0, hills: 0x8a9a8a },
  coast:     { sun: [.5, .7, .3],   sunColor: 0xfff4e0, sunI: 3.0, hemiSky: 0xd8ecff, hemiGround: 0xc8b890, hemiI: 1.6, top: 0x4a90e0, horizon: 0xe8f2f8, glow: 0xfff6e0, fog: 0xdce8f0, exposure: 1.0, hills: 0x9aaab8 },
  dusk:      { sun: [-.7, .16, -.7], sunColor: 0xffa060, sunI: 2.6, hemiSky: 0xa088c0, hemiGround: 0x5a4030, hemiI: 1.0, top: 0x34428a, horizon: 0xffa868, glow: 0xffb070, fog: 0xc08870, exposure: 1.05, hills: 0x5a4a6a },
  swamp:     { sun: [.3, .4, .5],   sunColor: 0xa6e4d4, sunI: 1.6, hemiSky: 0x6a9694, hemiGround: 0x2a3a2a, hemiI: 1.2, top: 0x1a2a30, horizon: 0x5a7a78, glow: 0x7ab0a8, fog: 0x4a6a68, exposure: 1.3, hills: 0x2a3a3a },
  snow:      { sun: [.4, .3, .6],   sunColor: 0xd8e4f4, sunI: 1.8, hemiSky: 0xb8c8d8, hemiGround: 0x8a98a8, hemiI: 1.5, top: 0x6a7a90, horizon: 0xc8d4e0, glow: 0xdce4ee, fog: 0xb8c4d0, exposure: 1.05, hills: 0x8a98a8 },
  dawn:      { sun: [-.6, .35, -.5], sunColor: 0xffc890, sunI: 2.8, hemiSky: 0xc0a8c8, hemiGround: 0x6a5040, hemiI: 1.35, top: 0x5a6aa8, horizon: 0xffc090, glow: 0xffc080, fog: 0xd0a088, exposure: 1.14, hills: 0x7a6a7a },
  night:     { sun: [.3, .6, .4],   sunColor: 0x8aa8ff, sunI: 1.35, hemiSky: 0x5a6aa0, hemiGround: 0x22283a, hemiI: .95, top: 0x081028, horizon: 0x1c2a50, glow: 0x5a7ac0, fog: 0x101a30, exposure: 1.3, hills: 0x141a2c },
};
const SETS = {
  east:      { look: 'day',   focus: [EAST.x, G0, EAST.z] },
  port:      { look: 'coast', focus: [98, G0, 38] },
  coup:      { look: 'dusk',  focus: [88, G0 + 1, 31], key: 2.2 },
  canyon:    { look: 'day',   focus: [0, G0, -32] },
  postern:   { look: 'night', focus: [92, G0, 10], key: 2.4 },
  throne:    { look: 'coast', focus: [88, G0 + 1, 31], key: 2 },
  strategy:  { look: 'coast', focus: [89, G0 + 1, 20], key: 1.6 },
  yan:       { look: 'snow',  focus: [YAN.x, G0, -54] },
  westmarch: { look: 'dawn',  focus: [WM.x, G0, WM.z], key: 2.2 },
  swamp:     { look: 'swamp', focus: [-52, G0, 40], key: 2.4 },
  summit:    { look: 'day',   focus: [BLUFF.x, G0 + 2, BLUFF.z] },
  feast:     { look: 'night', focus: [89, G0 + 1, 31], key: 3 },
};
function light(name, t) {
  const S0 = SETS[name] ?? SETS.east;
  const lookKey = name === 'swamp' || (name === 'yan' && t >= X('ha-valley', -.3)) || (name === 'westmarch' && t >= X('n-rebuild', -.2)) ? 'day' : S0.look;
  const base = LOOK[lookKey];
  const Lk = { ...base, focus: S0.focus };
  const whiteout = name === 'yan' && t >= MARES_T && t < X('ha-valley', -.3); // the blizzard the old mares lead the army out of
  // haze by scene: episode 2 is built on episode 1's world, and with fog from 80 to 360 m every landmark of episode 1
  // stood sharp behind it (the lighthouse and citadel behind snowy Yan, the obsidian bastion beside the canyon road:
  // critic round 1, 1-19, 1-21, 2-01, 3-06); atmospheric haze sinks what lies beyond the scene's own ground
  const HAZE = { east: [30, 120], port: [40, 150], coup: [35, 130], canyon: [30, 115], postern: [22, 90], throne: [40, 150], strategy: [40, 150], yan: [20, 82], westmarch: [26, 100], swamp: [26, 105], summit: [45, 160], feast: [20, 85] };
  const [hn, hf] = HAZE[name] ?? [60, 240];
  applyLook(stage, Lk, whiteout ? { fogNear: 3, fogFar: 34 } : { fogNear: hn, fogFar: hf });
  for (const p of hillPairs) {
    p.sh.uniforms.color.value.setHex(Lk.hills);
    p.sh.uniforms.horizon.value.setHex(Lk.horizon);
    p.sh.uniforms.sunDir.value.set(...Lk.sun).normalize();
    p.sh.uniforms.sunColor.value.setHex(Lk.sunColor);
    p.sh.uniforms.hemiGround.value.setHex(Lk.hemiGround);
  }
  stage.sky.visible = true;
  stage.groundPlane?.material.color.setHex(name === 'yan' ? 0xe6edf2 : 0x6f8f4b); // past the world's edge: snow round Yan
  const cx = stage.camera.position.x, cz = stage.camera.position.z;
  const nearLamps = lampsOf(cx - 24, cz - 24, cx + 24, cz + 24).slice(0, POOL.length);
  POOL.forEach((l, i) => {
    const src = nearLamps[i];
    l.intensity = src ? (name === 'feast' ? 18 : 6) : 0;
    if (src) l.position.copy(src.position).add(v(0, .3, 0));
  });
  keyBase = (S0.key ?? 1.2) * 5;
}

const grade = name => ({ feast: 'saturate(1.06) brightness(.96)', swamp: 'saturate(.9) contrast(1.04)', yan: 'saturate(.88) brightness(1.0)' })[name] ?? 'saturate(1.06)';

// ------------------------------------------------------------------ baked physics sparks & hoof dust (dry ground only!)
let physics = null;
if (query.get('physics') !== 'off') {
  // Hoof dust plumes kicked up by galloping canyon horses (HORSE_RIDING.md §3b)
  const dustEvents = [];
  const addHoofDust = (h, keys, t0, t1, step, colors, seedBase) => {
    const r = walk(h, keys);
    let idx = 0;
    for (let tt = t0; tt <= t1; tt += step) {
      const w = r(tt);
      dustEvents.push({ t: tt, at: [w.x, G(w.x, w.z) + .08, w.z], count: 5, speed: [.8, 2.2], spread: .65, size: [.07, .14], colors, life: .48, seed: seedBase + idx++ });
    }
  };
  addHoofDust(HORSE_HA, HA_A, RACE_P1, X('ga-bow', -.4), .24, [0xc8744c, 0xb05a38, 0xd89068], 700);
  addHoofDust(HORSE_BA, BA_A, RACE_P1 + .12, X('ga-bow', -.4), .24, [0xc8744c, 0xb05a38, 0xd89068], 760);
  addHoofDust(HORSE_HA, HA_B, B0 + .3, SHOT_HIT - .1, .22, [0xc8744c, 0xb05a38, 0xd89068], 820);
  addHoofDust(HORSE_HA, HA_C, GALLOP_OFF + .1, X('n-throne', -.6), .24, [0xc8744c, 0xb05a38, 0xd89068], 880);
  addHoofDust(HORSE_HA, HA_Y_KEYS, CHG + .1, YI - .1, .20, [0xf2f6ff, 0xd8e4f2], 940);
  addHoofDust(HORSE_BA, BA_Y_KEYS, CHG + .1, YI - .1, .20, [0xf2f6ff, 0xd8e4f2], 980);
  // the duel on the snow: every hoof throws snow
  addHoofDust(HORSE_BA, BA_DUEL_KEYS, DD0 - 2, BRAKE0 + 1.4, .2, [0xf2f6ff, 0xd8e4f2], 1010);
  addHoofDust(DUEL_HORSES.wu, WU_KEYS, DD0 - 2, DD0 + 8.6, .22, [0xf2f6ff, 0xd8e4f2], 1040);
  addHoofDust(DUEL_HORSES.ra, RA_KEYS, RA_SPUR, WU_HIT + 3, .22, [0xf2f6ff, 0xd8e4f2], 1070);
  addHoofDust(DUEL_HORSES.rr, RR_KEYS, RR_KEYS[0][0], RR_HIT + 4, .22, [0xf2f6ff, 0xd8e4f2], 1100);
  addHoofDust(DUEL_HORSES.rc, RC_KEYS, RC_KEYS[0][0], DUEL_END, .22, [0xf2f6ff, 0xd8e4f2], 1130);

  physics = createBake({ from: RACE_P1 - .2, duration: story.duration, rate: IS_THEATER ? 30 : 60 }); // half the steps in Theater Mode: a faster load for sparks and dust
  physics.debris({
    ground: G, restitution: .4, friction: .35,
    events: [
      ...dustEvents,
      { t: SHOT_HIT, at: [AIM[0], G(...AIM) + 1.9, AIM[1]], count: 26, speed: [3.0, 7.2], spread: .95, size: [.04, .09], colors: [0xffe080, 0xffb038, 0xfff8d0], life: .85, seed: 12 },
      { t: BREAK_CHAINS, at: [89.4, G(89.4, 31.2) + 1.2, 31.2], count: 16, speed: [2, 5], spread: .8, size: [.04, .09], colors: [0xc0c6d0, 0x7a808c], life: 1.0, seed: 24 },
      ...FX.flatMap((f, i) => {
        const chips = f.scene === 'yan' ? [0xf4f8ff, 0xdfe8f2, 0xb8c6d4] : [0x6a4a2a, 0x7a7a72, 0x4e6a34];
        const ev = [];
        if (f.res !== 'block' || f.weight >= 3) ev.push({ t: f.t, at: f.at, count: f.big ? 18 : 8, speed: [2.2, 5.5], spread: .9, size: [.03, .06], colors: [0xffe2a0, 0xfff4d8], life: .45, seed: 100 + i });
        if (f.big) ev.push({ t: f.t + .02, at: [f.foot[0], f.foot[1] + .15, f.foot[2]], count: 22, speed: [1.6, 4.2], spread: .75, size: [.06, .14], colors: chips, seed: 300 + i });
        if (f.land) ev.push({ t: f.land.t, at: [f.land.at[0], f.land.at[1] + .12, f.land.at[2]], count: 26, speed: [1.4, 3.8], spread: .8, size: [.06, .15], colors: chips, seed: 500 + i });
        return ev;
      }),
    ],
  });
}

function overlay(ink, t) {
  drawFlares(ink, t);
  const s = t - SHOT_HIT;
  if (s > 0 && s < .25) { ink.fillStyle = `rgba(255,220,120,${.28 * (1 - s / .25)})`; ink.fillRect(0, 0, 1280, 720); }
}

// ------------------------------------------------------------------ epic LotR score + realistic acoustic foley (ZERO sweeps!)
function blowSound(E, f, quiet = 1) {
  const p = Math.max(-.6, Math.min(.6, Math.sin(f.at[0] * 1.7 + f.at[2]) * .6)), g = quiet;
  E.swish(f.t - .1, { gain: (f.big ? .2 : .13) * g, p });
  if (f.res === 'block') { E.shieldHit(f.t, { gain: .32 * g, p }); E.mail(f.t + .03, { gain: .1 * g, p }); }
  else if (f.res === 'parry') E.swordClash(f.t, { gain: .3 * g, p });
  else if (f.res === 'shatter') { E.shieldHit(f.t, { gain: .45 * g, p, breaks: true }); E.swordClash(f.t + .02, { gain: .2 * g, heavy: 1.4, p }); }
  else {
    E.swordClash(f.t - .01, { gain: (f.big ? .3 : .2) * g, heavy: f.big ? 1.5 : 1, p });
    E.bodyHit(f.t + .01, { gain: (f.big ? .5 : .35) * g, p });
    E.mail(f.t + .04, { gain: .14 * g, p });
    if (f.res === 'kill') E.bodyFall(f.t + .55, { gain: .35 * g, p });
  }
  if (f.land) { E.bodyFall(f.land.t, { gain: .5 * g, p }); E.mail(f.land.t + .02, { gain: .12 * g, p }); }
}

async function soundtrack() {
  const SR = 48000, BASE = import.meta.env?.BASE_URL ?? '/', total = story.duration;
  const dec = new OfflineAudioContext(2, 1, SR), ctx = new OfflineAudioContext(2, Math.ceil(SR * total), SR);
  const master = ctx.createDynamicsCompressor(); master.threshold.value = -16; master.connect(ctx.destination);
  const E = createEpicSound(ctx, { seed: 22, master });
  const lineReport = [];
  let voiced = 0;

  for (const line of story.lines) {
    if (!line.voiced) { lineReport.push({ id: line.id, ok: false }); continue; }
    const res = await fetch(`${BASE}cinema-broken-ep2/audio/${line.id}.wav`);
    if (!res.ok) { lineReport.push({ id: line.id, ok: false }); continue; }
    const buf = await dec.decodeAudioData(await res.arrayBuffer());
    const src = ctx.createBufferSource(); src.buffer = buf; src.connect(master); src.start(line.start);
    E.duck(line.start, line.start + buf.duration, .45);
    voiced++; lineReport.push({ id: line.id, ok: true, duration: +buf.duration.toFixed(2) });
  }

  // Ch. I · Empty Seals & Florin
  E.strings(0, 18, ['D3', 'A3', 'F4'], { gain: .048 });
  ['D4', 'C4', 'A3'].forEach((n, i) => E.flute(X('il-seal', .4) + i * .85, n, .75, { gain: .045 }));
  E.waves(X('fl-retire', -1), 16, { gain: .035 });
  ['G3', 'B3', 'D4', 'G4'].forEach((n, i) => E.pluck(X('fl-retire', 1.2) + i * .3, n, { gain: .05 }));

  // Ch. II · Double Coup & Parallel Escapes
  E.strings(X('n-xander', -.5), 34, ['D2', 'A2', 'Bb2'], { gain: .05 });
  for (let t = COUP_T1 - 2.2; t < COUP_T1 + 4.2; t += .38) E.fieldDrum(t, { gain: .09 });
  E.steps(X('n-coup', .2), X('n-coup', 2.0), { rate: 6, gain: .1 }); // the captains running in
  for (const f of [...coup1.fx, ...coup2.fx]) blowSound(E, f, .8);
  E.bell(COUP_T1 + .4, 'G3', { gain: .1 });
  E.bell(COUP_T2 + .4, 'D3', { gain: .12 });
  E.bell(TOSS + .55, 'E5', { gain: .05 }); // the coin in the knight's hands

  // Ch. III · Canyon Race & Buckle Shot
  E.gallop(RACE_P1 - .6, X('ga-bow', -.2), { rate: 2.7, gain: .11, riders: 2 });
  E.gallop(B0 + .2, SHOT_HIT + 2.4, { rate: 2.7, gain: .1, riders: 2 });
  E.gallop(MSG_RIDE, MSG_RIDE + 4.5, { rate: 2.4, gain: .06, riders: 1 }); // Ch. I: the messenger rides out
  E.gallop(TB - .6, TB + 3.0, { rate: 2.8, gain: .12, riders: 2 });
  for (const f of borderFight.fx) blowSound(E, f);
  for (let i = 0; i < 42; i++) E.spiccato(X('n-race') + i * .28, ['D3', 'F3', 'A3', 'D4'][i % 4], { gain: .045 });
  E.bowRelease(RELEASE, { gain: .22 });
  E.arrowBy(RELEASE + FLIGHT * .45, { gain: .2 }); // past the camera of the strike shot
  E.bodyFall(SHOT_HIT + .7, { gain: .3 }); E.mail(SHOT_HIT + .72, { gain: .1 });
  E.shieldHit(SHOT_HIT, { gain: .26 }); // crisp metal clank on 3-lb gold buckle!
  E.bell(SHOT_HIT + .04, 'A4', { gain: .14 });
  E.gallop(X('ha-jam', .4), X('n-throne', -.4), { rate: 2.8, gain: .11, riders: 2 });

  // Ch. IV · Throne & Father Galen
  E.horn(X('n-throne', -.4), 10, ['D2', 'A2', 'D3'], { gain: .05 });
  E.swordClash(BREAK_CHAINS, { gain: .24 }); // chains shattered
  E.strings(X('ha-father', .8), 11, ['D3', 'F#3', 'A3', 'D4'], { gain: .06 });

  // Ch. V · Salt, Iron & "Honor the Emperor"
  E.fire(X('n-salt', -.4), 14, { gain: .05 });
  E.march(X('n-salt', 8.5), X('ha-emperor', -.5), { rate: 1.9, gain: .08 });
  E.strings(X('ha-emperor', -.4), 22, ['C3', 'G3', 'Eb4'], { gain: .045 });
  E.horn(X('ga-honor', .8), 14, ['D3', 'A3', 'D4'], { gain: .058 });

  // Ch. VI · Epic Battle 1 (Yan) & Battle 2 (Westmarch)
  // Yan at dawn: the wind and the snow; the horde's howl far off on the hills; the sentry's lantern, his run, the slip and
  // the slide down every icy tread; the general's snoring through the door; the door bursting, the trip over the boots,
  // the belly flop; Aaron's yelp, the tumble, the table and the jug; the fur flung; the horn; the garrison running out
  E.wind(X('n-dawn', -1.2), XE('aa-help') - X('n-dawn', -1.2), { gain: .055 });
  E.roar(X('ys-snow', .8), 4.5, { gain: .05, voices: 22, pitch: .9 }); E.roar(X('ys-raid', .3), 3, { gain: .07, voices: 22, pitch: .9 });
  E.shieldHit(Y_RAID_CRY + .38, { gain: .08, p: .3 });                                                   // the lantern on the walk
  E.steps(Y_RAID_CRY + .55, Y_RAID_CRY + 2.05, { rate: 6.5, gain: .1 });
  E.grunt(Y_RAID_CRY + 2.15, { gain: .14, pitch: 1.5, vowel: 'o', len: .4 });                              // whoa
  for (let k = 0; k < 9; k++) E.bodyFall(Y_RAID_CRY + 2.4 + k * .14, { gain: .07 + .01 * (k % 2) });      // bump, bump, bump down the stair
  E.bodyFall(Y_RAID_CRY + 3.6, { gain: .22 }); E.steps(Y_RAID_CRY + 4.5, D0, { rate: 6, gain: .08 });
  for (let k = 0; k < 4; k++) { const ts = X('ys-raid', 3.5) + k * 2.4; E.noise(ts, 1.1, { f0: 120, f1: 180, q: 2.5, gain: .05, a: .4, r: .4 }); E.noise(ts + 1.3, .8, { f0: 260, f1: 200, q: 1.5, gain: .03, a: .2, r: .3 }); } // snoring
  E.ramHit(D0, { gain: .22 }); E.bodyFall(D0 + .15, { gain: .1 });                                        // the door bursts open
  E.shieldHit(D0 + .58, { gain: .05 }); E.grunt(D0 + .6, { gain: .13, pitch: 1.3, vowel: 'o' }); E.bodyFall(D0 + .95, { gain: .3 }); // over the boots, flat
  E.grunt(D0 + .35, { gain: .14, pitch: .8, vowel: 'a', len: .35 });                                       // Aaron bolt upright
  E.swish(TUMBLE + .05, { gain: .12 }); E.bodyFall(TUMBLE + .45, { gain: .32 }); E.ramHit(TUMBLE + .6, { gain: .1 }); E.shieldHit(TUMBLE + .85, { gain: .07, p: -.3 }); // out of bed, the table, the jug
  E.swish(Y_BOOTS + 1.15, { gain: .1, len: .35 });                                                         // the fur flung
  E.steps(Y_BOOTS + 4.4, Y_BOOTS + 8.6, { rate: 7, gain: .1 });
  E.warHorn(XE('aa-boots', .25), 3.2, 'D2', { gain: .24 }); E.warHorn(XE('aa-boots', 3.8), 2.6, 'D2', { gain: .2 });
  E.march(X('aa-arms', .5), X('aa-arms', 5.5), { rate: 5, gain: .09 }); E.roar(X('aa-arms', 1.4), 2.4, { gain: .1, voices: 10 });
  // the masses charge; the ladders against the wall; the ram's crew bring it in
  E.roar(Y_LAUNCH, 3, { gain: .2, voices: 18 }); E.march(Y_LAUNCH, Y_LAUNCH + 6, { rate: 5, gain: .12 });
  for (const tu of LADDER_UP) E.ramHit(tu + .9, { gain: .09 });
  E.roar(X('ch-taunt', .4), 2.2, { gain: .08, voices: 10, vowel: 'a', pitch: 1.15 });                      // the raiders laugh with their chief
  // the riders first: the horn, the gallop, the crash into the men at the wall, the ride back
  E.warHorn(Y_VAN - .3, 2.2, 'A2', { gain: .18 }); E.gallop(Y_VAN, Y_VAN + 4.6, { rate: 3.2, gain: .22, riders: 6 });
  E.roar(Y_VAN + 3.4, 2.6, { gain: .22, voices: 16 }); E.melee(Y_VAN + 3.8, Y_VAN + 7.6, { density: 3, gain: .13 });
  WAVES.filter(w => w.cavDie && w.cavHit < Infinity).forEach((w, k) => { if (k % 2 === 0) E.bodyFall(w.cavHit + .4, { gain: .1 }); });
  E.gallop(Y_VAN + 7.6, Y_VAN + 12.6, { rate: 2.4, gain: .12, riders: 4 });
  volleySound(HV_T, HARCH_ARROWS, 1.0, .14);                                                        // the horse archers' volleys
  RONG_AT_HA.forEach(a => { E.bowRelease(a.t0, { gain: .1, p: .3 }); if (a.hit) { E.arrowHit(a.t0 + a.T, 'flesh', { gain: .18 }); E.grunt(a.t0 + a.T + .04, { gain: .14, pitch: 1.1, vowel: 'o' }); E.bodyFall(a.t0 + a.T + .7, { gain: .24 }); } });
  E.volley(X('aa-help', .8), 16, { flight: 1.5, gain: .22 });
  E.arrowRain(X('aa-help', 2.2), 3.0, 12, { gain: .15 });
  E.warHorn(CHG + .1, 2.8, 'D2', { gain: .18 });
  E.gallop(CHG, YI + .3, { rate: 3.0, gain: .16, riders: 5 });
  E.roar(YI - .7, 2.6, { gain: .2, voices: 18 });
  E.melee(YI + .3, YI + 10.2, { density: 3, gain: .13 });
  for (let i = 0; i < 40; i++) E.spiccato(YI - 1.2 + i * .25, ['D3', 'D3', 'F3', 'D3', 'G3', 'F3', 'E3', 'C3'][i % 8], { gain: .055 });
  E.strings(YI, 9.6, ['D2', 'A2', 'D3', 'F3'], { gain: .05 });
  for (let i = 0; i < 6; i++) E.warDrum(YI + i * 1.6, { gain: .16 });
  E.timpani(YI + 9.35, 'D2', { gain: .3 });
  E.choir(YI + 9.3, 5, ['D3', 'A3', 'F4'], { gain: .05 });
  E.horn(YI + 9.4, 5.5, ['D3', 'A3', 'D4'], { gain: .06 });
  E.roar(YI + 10.0, 3.2, { gain: .18, voices: 16, vowel: 'o' });
  for (const f of yanFight.fx) blowSound(E, f);
  for (const f of duelFight.fx) blowSound(E, f);
  // the duel: hooves on snow, the two arrows, the falls
  E.gallop(DD0 - 2, BRAKE0 + 1.4, { rate: 2.4, gain: .14, riders: 2 }); E.gallop(RA_SPUR, WU_HIT + 1.5, { rate: 2.5, gain: .1, riders: 1 });
  E.gallop(RR_KEYS[0][0], RR_HIT + 3, { rate: 2.6, gain: .1, riders: 1 });
  E.gallop(RC_KEYS[0][0], DD0 + 15, { rate: 2.4, gain: .1, riders: 1 });
  E.bowRelease(RA_REL, { gain: .22 }); E.arrowBy(RA_REL + RA_FLIGHT * .5, { gain: .18 }); E.shieldHit(RA_HIT, { gain: .34 });
  E.bowRelease(WU_REL, { gain: .2 }); E.arrowHit(WU_HIT, 'flesh', { gain: .2 }); E.grunt(WU_HIT + .04, { gain: .16, pitch: 1.05, vowel: 'o' }); E.bodyFall(WU_HIT + .85, { gain: .26 });
  E.grunt(RR_HIT + .05, { gain: .18, pitch: .95, vowel: 'a' }); E.bodyFall(RR_HIT + .85, { gain: .28 });
  for (const f of wallFight.fx) blowSound(E, f);
  E.strings(X('ha-valley', -.2), 12, ['D3', 'A3', 'F#4'], { gain: .055 });

  E.fire(X('n-westmarch', -.3), 30, { gain: .07 });
  E.volley(X('n-westmarch', .6), 14, { flight: 1.4, gain: .2 });
  E.arrowRain(X('n-westmarch', 1.9), 2.8, 10, { gain: .14 });
  E.melee(WN + .5, BC + 4, { density: 2, gain: .08 });
  E.warHorn(BC + 2.3, 2.6, 'F2', { gain: .19 });
  E.gallop(BC + 2.6, WJ + .2, { rate: 3.0, gain: .16, riders: 4 });
  E.roar(WJ - .6, 2.4, { gain: .2, voices: 18 });
  E.melee(WJ + .2, WJ + 8.6, { density: 3, gain: .13 });
  for (let i = 0; i < 36; i++) E.spiccato(WJ - 1 + i * .25, ['F3', 'F3', 'Ab3', 'F3', 'Bb3', 'Ab3', 'G3', 'Eb3'][i % 8], { gain: .055 });
  E.strings(WJ, 8.6, ['F2', 'C3', 'F3', 'Ab3'], { gain: .05 });
  for (let i = 0; i < 5; i++) E.warDrum(WJ + i * 1.6, { gain: .16 });
  E.timpani(WJ + 8.15, 'F2', { gain: .3 });
  E.choir(WJ + 8.1, 5, ['F3', 'C4', 'A4'], { gain: .05 });
  for (const t0 of [WALL_T + .4, WALL_T + 1.3]) for (let i = 0; i < 6; i++) E.shieldHit(t0 + i * .015, { gain: .22, p: -.5 + i * .2 }); // the shield wall's two steps
  E.roar(WALL_T + 1.4, 3, { gain: .2, voices: 18, vowel: 'o' });
  for (const f of wmFight.fx) blowSound(E, f, f.t < BC + 4.5 ? .7 : 1);
  ['D4', 'F#4', 'A4', 'D5'].forEach((n, i) => E.flute(X('n-rebuild', 1.0) + i * .75, n, .7, { gain: .05 }));
  E.strings(X('n-rebuild'), 16, ['G3', 'B3', 'D4'], { gain: .055 });

  // Ch. VII · Eight Banners at Reedford
  E.waves(X('n-coalition', -.4), 22, { gain: .04 });
  E.march(X('n-coalition', -.3), X('n-coalition', 5.2), { rate: 2.4, gain: .16 }); E.roar(X('n-coalition', 5.3), 1.6, { gain: .16, voices: 14 }); // the quick march, eight realms in step; the shout at the halt
  E.timpani(X('tu-axes', 1.4), 'D2', { gain: .24 });
  E.shieldHit(X('tu-axes', 1.45), { gain: .22 });
  E.splash(X('vi-scoff', .6), { gain: .15, size: 1 });
  E.splash(X('vi-scoff', 2.6), { gain: .14, size: .9 });

  // Ch. VIII · Summit & Feast Shadows
  E.horn(X('n-bluff', -.4), 14, ['D3', 'A3', 'D4'], { gain: .065 });
  E.choir(X('he-hegemon', -.2), 11, ['D3', 'A3', 'F#4'], { gain: .048 });
  E.bell(X('he-hegemon'), 'D3', { gain: .18 });
  E.strings(X('n-feast', -.4), 24, ['D3', 'F3', 'Ab3'], { gain: .045 });
  E.bell(X('ga-crack', 1.5), 'D2', { gain: .12 });

  // ---- the battles' sound, from the battle data itself (user: "no people shouting, no sound of drum, no arrow shooting
  // sound, no horse sound"): every drum stroke the drummers strike, every volley loosed and landing, every man an arrow
  // drops, every ballista bolt, the chariots and the stockade coming down, the war cries while the ranks wait, the
  // screams of the rout. Episode 1's siege did this (a drum every 0.45 s from the charge to the end, a whoosh per volley,
  // a thud per ram hit, a clang per clash); WAR_ANIMATION.md: "every thing that moves in a battle makes its sound".
  // at most a sounded stroke every 0.45 s, as episode 1's siege (a stroke for every stick made ~1000 drum voices and a
  // soundtrack that would not finish mixing: keep a film's audio graph near 40,000 nodes)
  // a field war drum struck by a stick: a skin with three modes and the slap (about 11 audio nodes; E.warDrum is ~43,
  // and a battle's worth of them made a soundtrack that would not finish mixing)
  const fieldStroke = (tb, g) => { E.membrane(tb, 92 * E.rr(.97, 1.03), [[1, 1, .3], [1.59, .55, .2], [2.14, .35, .15]], { gain: g, strike: 2400, sag: .012 }); E.noise(tb, .01, { f0: 480, type: 'bandpass', q: 1.1, gain: g * .5, a: .002, r: .08, pink: true }); };
  const battleDrums = (spans, gain) => { for (const [a, b, bpm] of spans) beatTimes(a, b, Math.min(bpm / 2, 66)).forEach((tb, k) => fieldStroke(tb, gain * (k % 4 === 0 ? 1.25 : k % 2 ? .6 : .85))); };
  const volleySound = (times, arrows, flight, gain = .2) => {
    for (const vt of times) { for (let k = 0; k < 3; k++) E.bowRelease(vt + k * .1, { gain: gain * .8, p: -.5 + k * .5 }); E.volley(vt + .1, 16, { flight, gain }); E.arrowRain(vt + flight, 1.1, 8, { gain: gain * .7 }); }
    arrows.filter(a => a.hit).forEach((a, k) => { const tl = a.t0 + a.T; E.arrowHit(tl, k % 3 ? 'flesh' : 'armor', { gain: .2 }); if (k % 3 === 0) E.grunt(tl + .03, { gain: .14, pitch: .9 + (k % 5) * .06, vowel: k % 3 ? 'a' : 'o' }); if (k % 3 === 0) E.bodyFall(tl + .5, { gain: .16 }); });
  };
  const warCries = (t0, t1, gain = .07) => { for (let tc = t0; tc < t1; tc += 4) E.roar(tc, 1.6, { gain, voices: 6, vowel: 'a', pitch: .95 }); };
  const rout = (t0, gain = .14) => { E.roar(t0, 2.8, { gain, voices: 14, vowel: 'o', pitch: 1.35 }); for (let k = 0; k < 6; k++) E.shieldHit(t0 + .1 + k * .2, { gain: .07, p: -.6 + k * .13 }); }; // screams, and the weapons thrown down

  // Yan besieged: the crossbows on the walk, the raiders struck, the fights at the ladder heads, men thrown off the wall
  { const vols = [...new Set(SIEGE_BOLTS.map(b => Math.round(b.t0 / 1.6)))].map(k => k * 1.6);
    for (const vt of vols) { for (let k = 0; k < 3; k++) E.bowRelease(vt + k * .12, { gain: .14, p: -.6 + k * .6 }); E.volley(vt + .15, 10, { flight: .9, gain: .12 }); }
    SIEGE_BOLTS.filter(b => b.hit).forEach((b, k) => { E.arrowHit(b.t0 + b.T, 'flesh', { gain: .16 }); if (k % 2 === 0) E.grunt(b.t0 + b.T + .03, { gain: .12, pitch: 1.1, vowel: 'o' }); E.bodyFall(b.t0 + b.T + .5, { gain: .12 }); });
    for (const w of WAVES) if (w.li >= 0 && w.top < Y_TURN + 3) { E.swordClash(w.top + .3, { gain: .14 }); E.shieldHit(w.top + .9, { gain: .12 }); E.grunt(w.thrown, { gain: .14, pitch: 1.3, vowel: 'o' }); E.bodyFall(w.thrown + .95, { gain: .18 }); }
    warCries(SIEGE0 - 6, Y_TURN, .08); }
  // Yan: the march and its drums, the waiting raiders' yells, aimed volleys, the ballista, the charge, the chariots
  // (the battle as designed, battle-design.md) the ram on the gate; the Rong arrows on the walk and the crossbowmen hit
  for (const h of RAM_HITS) E.ramHit(h, { gain: .26 });
  RONG_UP.forEach((a, k) => { if (k % 3 === 0) E.bowRelease(a.t0, { gain: .08, p: .4 }); if (a.hit) { E.arrowHit(a.t0 + a.T, 'armor', { gain: .18 }); E.grunt(a.t0 + a.T + .04, { gain: .14, pitch: .95 }); E.bodyFall(a.t0 + a.T + .6, { gain: .14 }); } });
  for (const td of SPEAR_DEAD) if (td < Infinity) { E.swordClash(td - .35, { gain: .16 }); E.grunt(td, { gain: .15, pitch: .9, vowel: 'o' }); E.bodyFall(td + .5, { gain: .16 }); } // the east breach
  for (const tf of LADDER_FALL) { E.ramHit(tf + .85, { gain: .12 }); E.bodyFall(tf + .9, { gain: .2 }); }   // ladders going over
  // the march, the drums (doubling for the pursuit and the melee), the Rong yelling while they wait
  E.march(Y0, YLURE + 1, { rate: 1.9, gain: .12 });
  E.gallop(X('n-march', 4.4), X('n-march', 7), { rate: 1.7, gain: .1, riders: 3 }); // the Wuzhong horsemen at the flank
  battleDrums([[Y0, XE('ha-loose', -.4), 100], [XE('ha-loose', -.4), Y_AMB + 3, 200], [Y_AMB + 3, YI, 100], [YI, Y_ROUT, 200]], .15);
  warCries(Y_TURN + 2, Y_ADV, .08);
  // the squads step on the drum; the Rong charge howling; the gate swings open and Yan pours out roaring
  E.march(XE('ha-squads', .15), YI, { rate: 3.2, gain: .2 }); E.roar(XE('ha-squads', .05), 2.4, { gain: .24, voices: 18 }); // the squads' charge at a run
  E.roar(Y_ADV - .2, 3, { gain: .22, voices: 18 });
  E.ramHit(Y_OPEN + .05, { gain: .16 }); E.roar(Y_OPEN + .5, 3, { gain: .2, voices: 16, pitch: 1.05 }); E.march(Y_OPEN + .5, SALLY_HIT + .5, { rate: 4, gain: .1 });
  volleySound(Y_VOLLEY_T, Y_ARROWS, 1.3);
  for (const tb of BALLISTA_SHOTS) { const near = tb > X('aa-help', -.5) && tb < X('n-march', -.4); if (!near && tb > YL) continue; E.ramHit(tb, { gain: near ? .2 : .06 }); E.bowRelease(tb + .01, { gain: near ? .3 : .08 }); } // heard at the wall, then under the battle's din
  rout(Y_ROUT);

  // Westmarch: the horde howls and beats its axes, Qi's drums, aimed volleys, the rout
  E.roar(W_FALL - .2, 3, { gain: .14, voices: 12, vowel: 'o', pitch: 1.4 });                          // the townspeople's cries as the town falls
  E.roar(W_FALL + .4, 2.6, { gain: .18, voices: 14 });                                                  // the horde pouring in
  for (const g of WM_ROOF_FIRES) E.ignite(g.userData.at, { gain: .14, burn: 6 });
  E.gallop(BC, WJ, { rate: 3.1, gain: .2, riders: 4 });                                                 // the horse down the lane and up the street
  E.melee(WJ, W_SW, { density: 3.2, gain: .13 });                                                       // stuck in the street, the Di swarming it
  E.roar(WJ + 1.5, 1.6, { gain: .12, voices: 6, vowel: 'o', pitch: .5 });                              // the wolves at the horses
  for (const td of WR.map(q => q.die)) if (td < Infinity) E.bodyFall(td + .3, { gain: .24 });
  E.march(W_SW + .9, W_PUSH + 6, { rate: 1 / .65, gain: .16 }); for (let k = 0; k < 9; k++) E.shieldHit(W_SW + .9 + k * .65 + .28, { gain: .12, p: -.2 }); // the shield wall's steps
  E.roar(wContact - .8, 3, { gain: .2, voices: 18 });                                                   // Qi's main body comes down on the flank
  E.melee(wContact, W_ROUT, { density: 3, gain: .12 });
  warCries(WN, BC + 2.5, .08);
  battleDrums([[BC - 2, W_END, 180]], .15);
  volleySound(W_VOLLEY_T, W_ARROWS, 1.3);
  rout(W_ROUT);

  // Reedford: the coalition's drums, the volleys, the witches' fire and the lightning, the beasts, the rout
  volleySound(CHU_BOW_T, CHU_ARROWS, 1.0, .14);
  E.splash(NB + 6, { gain: .1, size: .8 }); E.splash(NB + 8.5, { gain: .08, size: .7 }); E.roar(NB + 11, 2, { gain: .14, voices: 10 });     // the boats; the landing
  E.roar(TC + .1, 2.4, { gain: .22, voices: 16, pitch: .9 }); for (let k = 0; k < 6; k++) E.splash(TC + 1.8 + k * .3, { gain: .1, size: .9 }); // the Jin war-cry; into the shallows
  for (const fb of JIN_FIRES) { E.ignite(fb.t0, { gain: .2, burn: .8 }); E.boom(fb.t0 + fb.T, { gain: .32, len: 1.1 }); }
  for (const td of JIN_DIE) if (td < Infinity) { E.grunt(td + .05, { gain: .14, pitch: 1.2, vowel: 'o' }); E.splash(td + .5, { gain: .12, size: 1 }); }
  E.march(NT + 1.2, NT + 6.2, { rate: 1 / .7, gain: .16 }); for (let k = 0; k < 7; k++) E.shieldHit(NT + 1.5 + k * .7, { gain: .12 });            // the iron cliff steps to the water
  battleDrums([[X('n-coalition', -.5), X('n-coalition', 5.4), 120], [X('n-coalition', 5.4), XE('n-coalition'), 90], [XE('n-coalition'), S0, 90], [S0, NI + 4, 170]], .14);
  volleySound(C_VOLLEY_T, [], 1.4, .18);
  for (const fb of FIRES) { E.ignite(fb.t0, { gain: .22, burn: .8 }); E.boom(fb.t0 + fb.T, { gain: .35, len: 1.2 }); E.grunt(fb.t0 + fb.T + .1, { gain: .14, pitch: 1.2, vowel: 'o' }); }
  for (const b of BOLTS_L) { E.boom(b.t0, { gain: .55, len: 2.4 }); E.arrowHit(b.t0, 'armor', { gain: .3 }); }
  E.roar(NB + .5, 3.5, { gain: .16, voices: 6, vowel: 'o', pitch: .45 });  // the ravagers and the frogs
  warCries(GH - .5, TC, .07);
  rout(NT + .6);

  const buffer = await ctx.startRendering();
  return { buffer, report: { voiced, of: story.lines.length, sweeps: E.sweeps, lines: lineReport } };
}

await D.mount({ shots, directors: wrapped, reset, light, grade, physics, overlay, soundtrack, wavBase64: (await import('./claudeSound.js')).wavBase64 });
// what stands right in front of the lens at t (check-film-occlusion.mjs)
window.pilot.nearCover = (t, o) => { window.pilot.renderFrame(t); return nearCover(stage, o); };
// how each figure sits in the frame at t: a head cut by the top, a back to the lens (check-film-framing.mjs)
window.pilot.framing = t => { window.pilot.renderFrame(t); return framing(stage.camera, cast); };
// scouting a camera before placing it (film/scripts/scout-camera.mjs): the frame at t from pos looking at look, how much
// of it is blocked within 1.4 m, and a still of what it sees (cameras placed blind looked at walls and backs)
window.pilot.viewFrom = (t, pos, look, fov = 44) => {
  window.pilot.renderFrame(t);
  const cam = stage.camera; cam.position.set(...pos); cam.lookAt(...look); cam.fov = fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  const cover = nearCover(stage);
  stage.renderer.render(scene, cam);
  return { cover, jpg: stage.renderer.domElement.toDataURL('image/jpeg', .85).split(',')[1] };
};
// the ground height where people stand, for placing them (film/scripts/ground-map.mjs): a lane placed blind crossed a
// one-metre step in the feast hall (critic round 3, 4-01)
window.pilot.groundAt = (x, z, scene) => { GROUND_SCENE = scene ?? null; return G(x, z); };
// the bodies of a moment, posed without drawing a frame (the motion and pace checks walk the whole film with it)
window.pilot.poseAt = t => {
  let sh = shots[0]; for (const x of shots) { if (x.at <= t) sh = x; else break; }
  for (const a of cast) { a.visible = false; if (a.userData) a.userData.poof = false; }
  reset(t, sh); wrapped[sh.scene](t);
  for (const a of cast) if (a.visible) a.updateMatrixWorld(true);
};

// ------------------------------------------------------------------ QA & story claims
const cam = () => stage.camera, near = (a, b, d) => Math.hypot(a.position.x - b.position.x, a.position.z - b.position.z) < d;
const SHOWS = {
  'n-east':     [['the messenger rides out', t => t >= MSG_RIDE && onScreen(cam(), MSG_HORSE) && onScreen(cam(), MESSENGER), { words: 'When his imperial messengers rode out' }]],
  'n-xander':   [['a knight kneels for a gold reward', () => onScreen(cam(), mariners[0]) && onScreen(cam(), XA), { words: 'rewarding knights at sunrise' }],
                 ['the knight hauled away by two guards', t => t >= HAUL && onScreen(cam(), mariners[0]) && onScreen(cam(), mariners[1]), { words: 'hauling them to the chopping block' }]],
  'n-race':     [['Luvale marches behind Jasper', () => onScreen(cam(), JA) && onScreen(cam(), GA), { words: 'Luvale marched an army behind Prince Jasper' }],
                 ['Haldor and Balin at the gallop', () => (onScreen(cam(), HORSE_HA) || onScreen(cam(), HORSE_BA)) && (HORSE_HA.userData.gait?.stride ?? 0) > .5, { words: 'spurred hard from Jura' }]],
  'ba-warn':    [['Balin and Haldor set off', () => onScreen(cam(), BA) && onScreen(cam(), HA) && (BA.userData.gait?.stride ?? 0) > .1, { words: 'we flee south to Jura tonight' }]],
  'ga-bow':     [['the bow handed down from Jasper', () => onScreen(cam(), GA) && onScreen(cam(), JA) && (GA.props.longbow.visible || JA.props.longbow.visible), { words: 'let me borrow a bow' }]],
  'n-coup':     [['Wylan strikes Xander down', () => onScreen(cam(), WY) && onScreen(cam(), XA) && near(WY, XA, 1.9), { words: 'strike Xander down' }],
                 ['the nobles cut Wylan down', () => onScreen(cam(), WY) && onScreen(cam(), nb2) && near(WY, nb2, 1.8), { words: 'cut Wylan down' }],
                 ['his crown on the floor, the throne empty', () => FALLEN_CROWN.visible && onScreen(cam(), FALLEN_CROWN, { minSize: .01 }), { words: 'leaving Qi with no ruler at all' }]],
  'n-buckle':   [['the dented gold buckle', () => HA.props.dentedBuckle.visible && onScreen(cam(), HA.props.dentedBuckle, { minSize: .02 })]],
  'ha-jam':     [['Haldor back in the saddle', () => onScreen(cam(), HA) && !!HA.userData.gait?.ride, { words: 'Ride, Balin, RIDE!', share: .4 }]],
  'n-throne':   [['the crowned Haldor smashes the escort', () => onScreen(cam(), HA) && luvales.some(l => onScreen(cam(), l)), { words: 'smashed Luvale’s escort at the border' }],
                 ['Galen in chains dragged before the dais', () => GA.props.chains.visible && onScreen(cam(), GA) && onScreen(cam(), mariners[0]), { words: 'dragged Master Galen before his gilded dais in iron chains' }]],
  'il-seal':    [['Emperor Ilian on screen', () => onScreen(stage.camera, IL)]],
  'fl-retire':  [['Lord Florin with emerald chest', () => onScreen(stage.camera, FL) && EMERALD_CHEST.visible && onScreen(stage.camera, EMERALD_CHEST)]],
  'xa-decree':  [['Duke Xander on dais', () => onScreen(stage.camera, XA)], ['the rotten melon hurled at the frontier captains', () => MELON.visible && onScreen(cam(), MELON, { minSize: .004 }), { words: 'no relief for you this winter' }]],
  'ja-tea':     [['the victory tea poured at the pavilion', () => JA.props.kettle.visible && onScreen(cam(), JA), { words: 'Steep the tea' }]],
  'ga-flee':    [['Galen spirits Prince Jasper to Luvale', () => onScreen(stage.camera, GA) && onScreen(stage.camera, JA)]],
  'ha-hit':     [['Haldor galloping in, seen before the release', t => t < RELEASE && onScreen(cam(), HA)], ['the arrow hits the buckle on the URK', t => t >= RELEASE && t < SHOT_HIT + .6 && (BOLT.visible ? onScreen(cam(), BOLT, { minSize: .005 }) : onScreen(cam(), HA)), { before: 0, after: .6 }]],
  'ha-pickle':  [['Crowned Haldor confronts Galen', () => onScreen(stage.camera, HA)]],
  'ba-plea':    [['Sir Balin pleads on knee', () => onScreen(stage.camera, BA)]],
  'ha-father':  [['Haldor frees Galen with sash', () => GA.props.sash.visible && onScreen(stage.camera, HA) && onScreen(stage.camera, GA)]],
  'ha-emperor': [['Haldor & Galen over war map', () => WAR_MAP.visible && onScreen(stage.camera, HA) && onScreen(stage.camera, WAR_MAP)]],
  'ga-honor':   [['Emperor standard placed on war map', () => WAR_MAP.userData.impBanner.visible && onScreen(stage.camera, WAR_MAP)]],
  'aa-help':    [['Aaron on snow ramparts', () => onScreen(stage.camera, AA)]],
  'n-yan':      [['Haldor & Balin charge Raiders at Yan', () => onScreen(stage.camera, HA) || onScreen(stage.camera, BA)]],
  'ha-valley':  [['Haldor returns valley to Aaron', () => onScreen(stage.camera, HA) && onScreen(stage.camera, AA)], ['Aaron’s bootprints past the border stone', () => BOOTPRINTS.visible && onScreen(cam(), PILLAR), { words: 'past your frontier stone' }]],
  'n-westmarch':[['Dire Horde attacks Westmarch breach', () => onScreen(stage.camera, dires[0]) || onScreen(stage.camera, wmGuards[0])]],
  'ba-charge':  [['Balin leads dawn rescue charge', () => onScreen(stage.camera, BA)]],
  'n-rebuild':  [['Westmarch rebuilt in stone with wagon', () => WM_REBUILD.visible && onScreen(stage.camera, WM_REBUILD)]],
  'ga-reed':    [['Galen & allies at Reedford bank', () => onScreen(stage.camera, GA)]],
  'vi-yield':   [['Treaty scroll seals peace', () => TREATY_SCROLL.visible && onScreen(stage.camera, TREATY_SCROLL)]],
  'he-hegemon': [['Herald presents Sacred Sacrifice', () => HEG_PLATTER.visible && onScreen(stage.camera, HE)]],
  'n-feast':    [['Shadows creep toward banquet table', () => BANQUET.visible && (onScreen(stage.camera, HA) || onScreen(stage.camera, YO))]],
  'ga-crack':   [['Aging Galen warns in shadows', () => onScreen(stage.camera, GA)]],
};

const SOLID_PROPS = [
  { name: 'East Throne', obj: ETHRONE },
  { name: 'Qi Throne', obj: QI_THRONE },
  { name: 'Brine Cauldron', obj: CAULDRON },
  { name: 'Emerald Chest', obj: EMERALD_CHEST },
  { name: 'Gold Chest', obj: GOLD_MOUND },
  { name: 'Wagon', obj: WAGON },
  { name: 'War Map Table', obj: WAR_MAP },
  { name: 'Banquet Table', obj: BANQUET },
  { name: 'Summit Altar', obj: ALTAR },
  ...SHIPS.map((s, i) => ({ name: `Ship ${i}`, obj: s })),
  ...BOATS.map((b, i) => ({ name: `Boat ${i}`, obj: b })),
];

window.pilot.fights = { yan: yanFight, westmarch: wmFight };
window.pilot.debug = { stage, cast, waves: () => WAVES.map(w => ({ i: w.i, li: w.li, t0: +w.t0.toFixed(1), arrive: +w.arrive.toFixed(1), climb: +w.climb.toFixed(1), top: +w.top.toFixed(1), thrown: +w.thrown.toFixed(1), death: +w.death.toFixed(1) })) };
window.pilot.crowd = () => crowdFigures(); window.pilot.THREE = T; // the instanced armies' figures as drawn (check-film-crowdcam.mjs)
window.pilot.impacts = () => ALL_IMPACTS;
window.pilot.combat = () => [
  { name: 'Yan Snow Siege', from: CHG, to: YI + 10.3 },
  { name: 'Westmarch Dawn Rescue', from: WJ - .25, to: WJ + 10.6 },
];
window.pilot.skillTelemetry = t => {
  let idx = 0;
  for (let i = 0; i < shots.length; i++) if (t >= shots[i].at) idx = i;
  const sh = shots[idx] ?? shots[0];
  const shEnd = shots[idx + 1]?.at ?? story.duration;
  const rigTags = [];
  if (t >= RACE_P1 - 1 && t < X('n-throne')) {
    rigTags.push('Horse Riding (0.75 rad Gallop + SeatAnchor)');
    if (t >= BORROW - 1 && t <= SHOT_HIT + 1.2) rigTags.push('Archery (Draw -> 55 m/s Streak -> Buckle)');
  }
  if ((t >= CHG && t < X('ha-valley', -.3)) || (t >= WN && t < X('n-rebuild', -.3)) || (t >= C0 && t < X('n-race', -.4))) {
    rigTags.push('3D MC Swords + HandL Shields');
  }
  if (t >= X('aa-help', -.4) && t < X('ha-valley', -.3)) rigTags.push('Ballista IK + BVH Cleave');
  else if (t >= WJ && t < X('n-rebuild', -.3)) rigTags.push('BVH Cleave + Eye Gaze');
  if (t >= X('n-coalition', -.4) && t < X('n-bluff', -.4)) rigTags.push('8-Realm Iron Phalanx');
  if (t >= X('n-feast', -.4)) rigTags.push('Shadow Gaze + Cracked Goblet');

  const hit = ALL_IMPACTS.find(i => t >= i.t && t < i.t + .42) ?? null;
  const inStop = hit && hit.stop > 0 && t < hit.t + hit.stop;
  return {
    mode: 'v2',
    shotName: sh?.name ?? '',
    shotLen: +(shEnd - (sh?.at ?? 0)).toFixed(2),
    rigTags,
    impact: hit ? {
      label: `${hit.by} -> ${hit.to} (${hit.res})`,
      punchPct: Math.round((hit.punch ?? 0) * 100),
      rollDeg: +((hit.roll ?? 0) * 180 / Math.PI).toFixed(1),
    } : null,
    hitStop: inStop ? { frames: Math.max(1, Math.round(hit.stop * 24)), ms: Math.round(hit.stop * 1000) } : null,
  };
};
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12, times } = {}) => {
  const found = [], A = new T.Box3(), M = new T.Box3(), P = new T.Vector3();
  const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
  const solid = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !PASS_LIGHT.has(id); };
  const body = (a, arms = true) => {
    A.makeEmpty();
    const skip = new Set(arms ? [] : ['armL', 'armR'].map(k => a[k]).filter(Boolean));
    const under = o => { for (; o && o !== a; o = o.parent) if (skip.has(o)) return true; return false; };
    a.traverse(o => { if (o.isMesh && shown(o) && !under(o) && !o.material?.transparent && o.material?.blending !== T.AdditiveBlending && !o.isPoints) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); A.union(M.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } });
    if (A.isEmpty()) return null;
    const s = A.getSize(P).multiplyScalar(.12);
    return A.clone().expandByVector(s.negate());
  };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (let i = 0; i < ts.length; i++) {
    const t = ts[i];
    window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    const props = SOLID_PROPS.filter(p => shown(p.obj)).map(p => ({ name: p.name, box: new T.Box3().setFromObject(p.obj).expandByScalar(-.03) }));
    for (const a of cast) {
      if (!shown(a)) continue;
      const b = body(a); if (!b) continue;
      const core = body(a, false) ?? b, g = a.userData.gait ?? {};
      if (!(g.sit || g.lie || g.ride)) for (const p of props) if (core.intersectsBox(p.box)) found.push([a.name, p.name, t]);
      const lo = b.min, hi = b.max, h = hi.y - lo.y; let inBlock = null;
      for (const fx2 of [.3, .5, .7]) for (const fy of [.3, .55, .8]) for (const fz of [.3, .5, .7]) { const x = lo.x + (hi.x - lo.x) * fx2, y = lo.y + h * fy, z = lo.z + (hi.z - lo.z) * fz; if (!inBlock && solid(x, y, z)) inBlock = [x, y, z].map(Math.floor); }
      if (inBlock) found.push([a.name, 'a block', t, inBlock]);
    }
    if (i % 24 === 0) await new Promise(r => setTimeout(r, 0));
  }
  const out = [];
  for (const [what, through, t, atp] of found) {
    const last = !times && out.findLast(o => o.what === what && o.through.startsWith(through));
    if (last && t - last.to <= step * 1.5) last.to = t;
    else out.push({ what, through: atp ? `${through} at ${atp}` : through, from: t, to: t });
  }
  return out.sort((a, b) => a.from - b.from);
};
window.pilot.checkShots = async ({ times } = {}) => {
  const out = [], ray = new T.Raycaster(), P = new T.Vector3(), D3 = new T.Vector3(), cam = stage.camera;
  const things = [...cast, ...PROPS];
  const solidAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !PASS_LIGHT.has(id); };
  const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
  const voxelHit = (o, d, far) => { for (let s = .05; s < far; s += .05) if (solidAt(o.x + d.x * s, o.y + d.y * s, o.z + d.z * s)) return s; return Infinity; };
  const owner = o => { while (o && !cast.includes(o)) o = o.parent; return o; };
  const layoutShots = shots.map((s, i) => ({ ...s, end: shots[i + 1]?.at ?? story.duration }));
  const samplePairs = Array.isArray(times) && times.length
    ? times.map(t => ({ sh: layoutShots.findLast(s => s.at <= t) ?? layoutShots[0], t }))
    : layoutShots.flatMap(sh => [.15, .5, .85].map(k => ({ sh, t: +(sh.at + (sh.end - sh.at) * k).toFixed(2) })));
  for (const { sh, t } of samplePairs) {
    window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    const o = cam.position;
    if (solidAt(o.x, o.y, o.z)) { out.push({ shot: sh.name, t, problem: 'the lens is inside a block' }); continue; }
    for (const a of cast) {
      if (!a.visible) continue;
      const p = a.position, mid = p.y + .9 * a.scale.y, g = a.userData.gait ?? {};
      if (solidAt(p.x, mid, p.z) && Math.abs(a.rotation.x) < .5) out.push({ shot: sh.name, t, problem: `${a.name} stands inside a block` });
      const flies = a.userData.airborne || g.ride || g.sit || g.lie || Math.abs(a.rotation.x) > .5;
      const standingOnSolidWall = solidAt(p.x, p.y - .25, p.z);
      if (!flies && !standingOnSolidWall && p.y - G(p.x, p.z) > .35) out.push({ shot: sh.name, t, problem: `${a.name} floats ${(p.y - G(p.x, p.z)).toFixed(1)} m above the ground` });
    }
    const line = story.lines.find(l => t >= l.start && t < l.start + (l.duration ?? l.est));
    const sp = line?.face && cast.find(a => a.name === line.face);
    if (sp?.visible) {
      const head = headPos(sp, P), ndc = head.clone().project(cam);
      if (Math.abs(ndc.x) > .95 || ndc.y < -.75 || ndc.y > .95 || ndc.z > 1) out.push({ shot: sh.name, t, problem: `${sp.name} speaks (${line.id}) out of frame` });
      else {
        D3.subVectors(head, o); const dist = D3.length(); D3.normalize(); ray.set(o, D3); ray.far = dist;
        const h = ray.intersectObjects(things, true).find(x => owner(x.object) !== sp && shown(x.object) && !x.object.isPoints && !x.object.material?.transparent);
        const vv = voxelHit(o, D3, dist - .3);
        if (h && h.distance < dist - .3) out.push({ shot: sh.name, t, problem: `${sp.name} speaks (${line.id}) behind ${owner(h.object)?.name ?? 'a prop'}` });
        else if (vv < dist - .3) out.push({ shot: sh.name, t, problem: `${sp.name} speaks (${line.id}) behind a block` });
      }
    }
    await new Promise(r => setTimeout(r, 0));
  }
  return out;
};
// lines whose action is not meant to be shown, and why (cineStory.unclaimedActions)
const UNSTAGED = {
  'ha-pickle': 'a memory: "you shot straight for my heart" recalls the shot already shown in Ch. III',
  'ha-why': 'a memory: "he shot ME" recalls the shot already shown',
  'ga-bare': 'a hypothetical: what would happen if Qi seized the title',
};
// the shot of the story (ARCHERY.md): Galen's arrow, from Jasper's bow, onto Haldor's buckle on the URK
const ARROW_SHOTS = [
  { label: 'rong-archer-at-balin', arrow: RA_ARROW, stringHand: RONG_ARCHER.handR, bowHand: RONG_ARCHER.handL, head: RONG_ARCHER.head, target: BA.props.shield, release: RA_REL, impact: RA_HIT, setup: XE('n-march'), speed: [45, 75] },
  { label: 'wuzhong-archer-at-rong-archer', arrow: WU_ARROW, stringHand: WU_ARCHER.handR, bowHand: WU_ARCHER.handL, head: WU_ARCHER.head, target: RONG_ARCHER.chest, release: WU_REL, impact: WU_HIT, setup: XE('n-march'), speed: [45, 75] },
  { label: 'galen-buckle', arrow: BOLT, stringHand: GA.handR, bowHand: GA.handL, head: GA.head, target: HA.props.buckle, release: RELEASE, impact: SHOT_HIT, cue: X('ha-hit', 5.62), setup: XE('ga-bow'), speed: [45, 75] }];
window.pilot.claims = () => SHOWS;
window.pilot.unstaged = () => UNSTAGED;
window.pilot.checkArchery = () => archeryChecker({ shots: ARROW_SHOTS, render: window.pilot.renderFrame, camera: stage.camera });
// every horse is the game's (cineHorse.js); a hand-built beast() horse hops (HORSE_RIDING.md)
window.pilot.checkHorses = () => cast.filter(a => /horse/i.test(a.name) && !a.isHorse).map(a => ({ name: a.name, why: 'is a hand-built horse: use gameHorse() from cineHorse.js (the horse model the game uses)' }));
window.pilot.checkStory = o => claimChecker({ claims: SHOWS, lines: story.lines, render: window.pilot.renderFrame, ...o });
window.pilot.storySheets = () => storySheets(story, window.pilot.renderFrame);
window.pilot.stillness = (o = {}) => stillness({ lines: story.lines, render: t => window.pilot.renderFrame(t), cast, camera: stage.camera, ...o });
