// The Age of Broken Blocks · Episode 1 · Ashes of the Oath (Gemini 4 Hydrogen Edition)
// Built on brokenCastGemini4.js, brokenStoryGemini4.js, and brokenSets.js.
import * as T from 'three';
import { BLOCKS } from '../blocks.js';
import { BROKEN_STORY_G4 as story, L, LEND } from './brokenStoryGemini4.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook } from './claudeStage.js';
import { createDirector, v, S, N, E, Wd, whipCam, arrowCam } from './claudeDirector.js';
import { facing, clamp, ease, lerp } from './claudeActors.js';
import {
  emperor, consort, vesper, citadelGuard, bram, pell, herald, jester, maren, mordrek, courtier,
  princeIlian, princeValen,
  ignis, qinSoldier, vira, bogAssassin, bogArcher, bogBoatman,
  florin, qiScholar, qiMariner, aaron, yanScout,
  george, tusker, jinWarden, jinZhaoRider, jinHanSmith, piglinBrute,
  vexAhl, witherCultist, endWalker, beast, slime, crown, torch, cup, bow,
} from './brokenCastGemini4.js';
import {
  buildSets, SITES, G0, landHeight, fire, beam, flag, EMBLEMS,
  splitBanner, ship, boat, voidDoor, ram, gateLeaves, throne, humbleThrone, citadelRuins, wagon, couch, chest, bed, brazier,
} from './brokenSetsGemini4.js';
import { part, gazeForTarget, paintedFace } from './ironFigure.js';
import { EXPRESSIONS } from './claudeFace.js';
import { bvhToTracks, sampleBvhPose, sampleSwordCleaveBvh } from './cineBvh.js';
import { loadGltfProp, createSampleAnimatedGltf } from './cineGltfProp.js';
import { gameHorse, horseGait } from './cineHorse.js';
import { createBake } from './cineBake.js';
import { route, timed, ramp } from './cineGait.js';
import { onScreen, claimChecker, storySheets, stillness, archeryChecker } from './cineStory.js';
import { createBattle, flightTime, combatExpression } from './brokenBattle.js';
import { createBladeSmears, createTerrainScars, createBoltStreaks, attachStuckArrow } from './cineBattleFx.js';
import { createMinecraftSword, createMinecraftShield } from './minecraftWeapons.js';
import { createEpicSound } from './epicSound.js';
import { animateWater, createSplashes, waterSurfaceAt } from './cineWater.js';
import { hitStop, impactCam } from './cineCamera.js';
import { createModelArmy, crowdFigures } from './cineArmy.js';
import { createLookRig, createLookProbe, LOOKS, withLook } from './cineLook.js';
import { surfaceFigure, createSurfacedArmy, createSurfaceProbe } from './cineFigureSurface.js';
import { replacePaintedFace, auditFaceDesign } from './cineFaceAct.js';


const query = new URLSearchParams(location.search);
// ?camera=v2: the camera-shots + rig-animation skills applied to the siege (film/guides/CAMERA_SHOTS.md &
// film/guides/RIG_ANIMATION.md; test clips in film/guides/tests/CAMERA_SHOTS): hit-stops of 2-4 frames that catch up,
// a directional shake and punch-in on the blows each shot sees, the long battle shots cut in two, thrown bodies kept
// in frame, plus 3-axis wrists, clavicle shrugs, BVH hero cleaves, two-bone arm IK (ram crew, two-handed greatsword,
// animated glTF 2.0 siege ballista), and live eye gaze. The default; ?camera=off shows the film's first camera.
// (a Theater bundle sets it in window.__THEATER_CONFIG__.camera; ?camera=off in its URL shows the old camera)
const CAM_V2 = (query.get('camera') ?? window.__THEATER_CONFIG__?.camera ?? 'v2') === 'v2'; // on by default since 2026-11-22; ?camera=off for the old camera
const RIG_V2 = (query.get('rig') ?? window.__THEATER_CONFIG__?.rig ?? (CAM_V2 ? 'v2' : 'off')) === 'v2';
const IS_THEATER = query.has('theater') || Boolean(window.__THEATER_CONFIG__);
const X = (id, k = 0) => L(id) + k;
const XE = (id, k = 0) => LEND(id) + k;

// ------------------------------------------------------------------ stage and sets
const stage = await createStage({ seed: 1066, chunks: 7, cine: true });
const { scene } = stage;
const { groundAt } = buildSets(stage);
const MESHED = meshWorld(stage, { lights: true, water: true, surfaces: (IS_THEATER || query.get('surfaces') === 'off') ? false : { pbr: true } });
const { lightSources, water: waterMat } = MESHED;
Object.assign(stage, addSkyAndHorizon(stage, [
  [0, -260, 0, 1, 18, 0x8a9a8a, 1],
  [270, 0, 1, 0, 16, 0x9aa69a, 3],
  [-270, 0, 1, 0, 16, 0x8a7a6a, 7],
  [0, 270, 0, -1, 18, 0x9aa69a, 5],
]), { groundAt });
const G = (x, z) => groundAt(x, z);

// cinematic-look: one rig for the stage; every shot names a look (SCENE_LOOK, after the shot list). Made before the
// mountains below are swapped for the film's own hill shader (the rig keeps the stage's hill colours to give back, and
// that shader has none; light() still colours the hills). Plants, glass and torches do not stop the key.
stage.lookPass = id => PASS_LIGHT.has(id);
const rig = createLookRig(stage);

// Replace addSkyAndHorizon's tall boxy silhouettes with wide terraced voxel alpine ranges (no grey blobs!)
stage.mountains.clear();
const makeHillShader = (farMix) => new T.ShaderMaterial({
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
      vec3 base = h < 0.45
        ? mix(forest, cliff, smoothstep(0.2, 0.45, h))
        : mix(cliff, snowCap, smoothstep(0.72, 0.96, h));
      float sunDot = max(dot(n, normalize(sunDir)), 0.0);
      float skyDot = 0.5 + 0.5 * n.y;
      float grain = 0.92 + 0.08 * sin(floor(vWPos.x * 0.4) * 1.9 + floor(vWPos.y * 0.6) * 2.5 + floor(vWPos.z * 0.4) * 1.4);
      vec3 lit = base * grain * (mix(hemiGround, horizon * 0.72, skyDot) * 0.65 + sunColor * sunDot * 0.75);
      gl_FragColor = vec4(mix(lit, horizon, farMix), 1.0);
    }
  `,
});
const shNear = makeHillShader(.14), shFar = makeHillShader(.32);
const hillPairs = [{ orig: {}, sh: shNear }, { orig: {}, sh: shFar }];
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

// ------------------------------------------------------------------ places
const CT = SITES.citadel, GX = CT.gate[0] + .5, WALL_TOP = G0 + 10, BAL_Z = 77.5, MOAT_Z = 81.5;
const TH = [CT.throne[0] + .5, .7], DAIS_Y = G0 + 3;
const [CX, CZ] = [CT.couch[0] + .5, -2.4], [FX, FZ] = [CT.fountain[0] + .5, CT.fountain[1] + .5];
const [LX, LZ] = [SITES.peak.top[0] + .5, SITES.peak.top[1] + .5], PEAK_Y = G0 + landHeight(SITES.peak.top[0], SITES.peak.top[1]), TOWER_Y = PEAK_Y + 8;
const QIN = { x: SITES.qin.gate[0] + .5, top: G0 + 15, wallY: G0 + 10 }, CHU = { x: SITES.chu.dock[0] + .5, z: SITES.chu.dock[1] + .5, y: G0 + 2 };
const JIN = { x: SITES.jin.yard[0] + .5, z: -73.5, y: G0 + 1 }, YAN = { x: SITES.yan.rampart[0] + .5, z: -61.5, y: G0 + 8 };
const [VX, VZ] = [SITES.qi.villa[0] + .5, SITES.qi.villa[1] + .5], [DX, DZ] = [SITES.ash.door[0] + .5, SITES.ash.door[1] + .5];
const EAST = { x: SITES.eastPalace[0] + .5, z: SITES.eastPalace[1] + .5 };

// ------------------------------------------------------------------ props
const THRONE = throne(scene); THRONE.position.set(TH[0], DAIS_Y, TH[1] - .3); THRONE.rotation.y = Math.PI;
const ETHRONE = humbleThrone(scene); ETHRONE.position.set(EAST.x, G0, EAST.z + 1.4); ETHRONE.rotation.y = Math.PI;
const RUINS = citadelRuins(scene, stage, MESHED); // the city broken block by block (brokenSetsGemini4.js)
const WAGON = wagon(scene); WAGON.visible = false;
const EAST_FLAG = flag(scene, [EAST.x - 3.6, G0, EAST.z + 1.4], '#6b2222', EMBLEMS.crown, 2.7, { w: .85 });
const COUCH = couch(scene); COUCH.position.set(CX, G0, CZ); COUCH.rotation.y = Math.PI;
const GOLD = chest(scene), EMERALDS = chest(scene, 0x2ee86a); EMERALDS.position.set(CX + 2.2, G0, CZ + .6); EMERALDS.rotation.y = -.5;
const BED = bed(scene); BED.position.set(VX - 2.5, G0, VZ - 1.5);
const SLIME = slime(scene, 1.1);
const ICE = part(scene, [.24, .24, .24], [0, 0, 0], { all: '#a8d0f0' }, { roughness: .1 });
const PUDDLE = part(scene, [.5, .02, .4], [0, 0, 0], { all: '#7ab0e0' }, { roughness: .05 });
const GIFTCROWN = new T.Group(); scene.add(GIFTCROWN); crown(GIFTCROWN, 0, { gem: 0xff4040, w: .4 });
const FALLEN = new T.Group(); scene.add(FALLEN); crown(FALLEN, 0);
const SHOE = part(scene, [.23, .1, .27], [VX + 1.6, G0 + .05, VZ + 2.2], '#3a2a1e');
const CARROT = new T.Group(); part(CARROT, [.04, 1.3, .04], [0, .5, 0], '#6a4a2c'); part(CARROT, [.02, .5, .02], [0, 1.1, -.25], '#d8d0c0', null, [.9, 0, 0]); part(CARROT, [.08, .22, .08], [0, .9, -.45], '#e87a1a');

const GREAT = beam(scene, [LX, PEAK_Y + 10, LZ], { color: 0xfff0c0, light: 22, width: .5 });
const TOWERS = { qin: [QIN.x, G0 + 17, -7.5], chu: [SITES.chu.tower[0] + .5, G0 + 14, SITES.chu.tower[1] + .5], jin: [10.5, G0 + 18, -83.5], yan: [96.5, G0 + 18, -71.5], qi: [114.5, G0 + 18, 26.5] };
const REALM_BEAMS = Object.fromEntries(Object.entries(TOWERS).map(([k, p]) => [k, beam(scene, p, { color: 0xfff0c0, light: 14 })]));
const FAR = [[160, -150], [240, -40], [250, 90], [170, 200], [40, 260], [-140, 230], [-250, 100], [-250, -60], [-170, -200], [10, -260]].map(([x, z]) => beam(scene, [x, 12, z], { color: 0xfff0c0, far: true, width: 1.4, height: 300 }));
const REALM_ORDER = ['jin', 'qin', 'yan', 'chu', 'qi'];

const BRAZIERS = [brazier(scene, [TH[0] - 5.5, G0 + 1, 5.5]), brazier(scene, [TH[0] + 5.5, G0 + 1, 5.5])];
const HEARTHS = [fire(scene, [QIN.x - 10, G0, 3], { size: 1.2, light: IS_THEATER ? 0 : 16 }), fire(scene, [QIN.x + 10, G0, 3], { size: 1.2, light: IS_THEATER ? 0 : 16 }), fire(scene, [JIN.x - 7, G0 + 1, -70], { size: .9 }), fire(scene, [YAN.x + 4, G0, -57], { size: 1 })];
const CITY_FIRES = [[16, 9, 30], [42, 9, 40], [2, 9, 48], [58, 9, 50], [20, 9, 62], [-1, 8, 32], [44, 8, 64], [22, 19, 77], [36, 19, 77], [29, 21, -6]].map(([x, y, z], i) => fire(scene, [x, y, z], { size: 2.4, light: IS_THEATER && i < 7 ? 0 : 18 }));
const gateFire = fire(scene, [GX, G0, 77], { size: 1.6, light: 20 });
const LEAVES = gateLeaves(scene, [GX, G0, 78.5]);
const RAM = ram(scene);
// Animated glTF 2.0 Golden Siege Ballista on the west battlements (RIG_ANIMATION.md §4: deterministic update + IK grip)
const BALLISTA = RIG_V2 ? await loadGltfProp(scene, createSampleAnimatedGltf(), {
  position: [15.0, WALL_TOP, 76.8], rotation: [0, Math.PI, 0], scale: .88, pixelated: true, loop: true, speed: .72,
}) : null;
if (BALLISTA) BALLISTA.root.visible = false;
const CLEAVE_BVH = RIG_V2 ? bvhToTracks(sampleSwordCleaveBvh({ frames: 48, frameTime: 1 / 30 }), { startAt: 0, timeScale: 1, flipZ: true, includeRoot: false }) : null;
const DOOR = voidDoor(scene, [DX, G0 + 1, DZ], [7, 9]);
const SHIPS = [ship(scene), ship(scene), ship(scene)]; SHIPS[0].position.set(112, G0 - 1.6, 12.6); SHIPS[0].rotation.y = Math.PI / 2; SHIPS[1].position.set(112, G0 - 1.6, 51.6); SHIPS[1].rotation.y = Math.PI / 2;
const BOATS = [boat(scene), boat(scene)];
const JIN_BANNER = splitBanner(scene, [JIN.x, G0 + 2, -76.5], 9);

const FLAGS = [
  ...[[GX - 4.5, BAL_Z + .4], [GX + 4.5, BAL_Z + .4]].map(([x, z]) => flag(scene, [x, WALL_TOP, z], '#a01e1e', EMBLEMS.crown, 3.4)),
  ...[[TH[0] - 7.5, 3], [TH[0] + 7.5, 3]].map(([x, z]) => flag(scene, [x, G0, z], '#a01e1e', EMBLEMS.crown, 5.5)),
  EAST_FLAG,
  ...[[QIN.x - 6, -3], [QIN.x + 6, -3]].map(([x, z]) => flag(scene, [x, QIN.wallY, z], '#8a1414', EMBLEMS.sun, 4)),
  flag(scene, [CHU.x + 4, CHU.y, CHU.z + 2.6], '#1a8a8a', EMBLEMS.wave, 4), flag(scene, [CHU.x - 10, CHU.y, CHU.z - 4], '#2a8a5a', EMBLEMS.wave, 4),
  flag(scene, [99, G0, 30], '#2a5ab0', EMBLEMS.anchor, 5), flag(scene, [VX + 6, G0, VZ - 3], '#2a5ab0', EMBLEMS.anchor, 4),
  flag(scene, [YAN.x - 5, YAN.y, YAN.z], '#4a5a6a', EMBLEMS.owl, 4), flag(scene, [YAN.x + 5, YAN.y, YAN.z], '#4a5a6a', EMBLEMS.owl, 4),
  flag(scene, [JIN.x - 6, G0, -70], '#5a2a7a', EMBLEMS.jin, 5), flag(scene, [JIN.x + 6, G0, -70], '#5a2a7a', EMBLEMS.jin, 5),
  flag(scene, [DX - 6, G0, DZ - 7], '#3a3638', EMBLEMS.ash, 4),
];
const STD = {
  qin: flag(scene, [0, 0, 0], '#8a1414', EMBLEMS.sun, 3.6),
  chu: flag(scene, [0, 0, 0], '#1a8a8a', EMBLEMS.wave, 3.6),
  qi: flag(scene, [0, 0, 0], '#2a5ab0', EMBLEMS.anchor, 3.6),
  yan: flag(scene, [0, 0, 0], '#4a5a6a', EMBLEMS.owl, 3.6),
  jin: flag(scene, [0, 0, 0], '#5a2a7a', EMBLEMS.jin, 3.6),
};

// ------------------------------------------------------------------ the Gemini 4 Hydrogen cast
const K = emperor(), SE = consort(), VE = vesper(), BR = bram(), PE = pell(), HE = herald(), JE = jester(), MA = maren(), MO = mordrek();
const IL = princeIlian(), VA = princeValen();
const IG = ignis(), VI = vira(), BA = bogAssassin(), FL = florin(), QS = qiScholar(0), AA = aaron(), GE = george(), TU = tusker();
const JW = jinWarden(0), JZ = jinZhaoRider(), JH = jinHanSmith(), VL = vexAhl();

const guards = Array.from({ length: 10 }, (_, i) => citadelGuard(i + 1, i < 7 ? 'spear' : 'sword'));
const courtiers = Array.from({ length: 6 }, (_, i) => courtier(i));
const pillagers = Array.from({ length: 7 }, (_, i) => qinSoldier(i, i < 5 ? 'crossbow' : 'pike'));
const bogs = [bogArcher(0), bogArcher(1), bogArcher(2), bogBoatman(0), bogBoatman(1)];
const mariners = Array.from({ length: 4 }, (_, i) => qiMariner(i));
const norths = Array.from({ length: 4 }, (_, i) => yanScout(i));
const wardens = [JW, jinWarden(1), jinWarden(2)];
const piglins = Array.from({ length: 3 }, (_, i) => piglinBrute(i));
const cultists = Array.from({ length: 3 }, (_, i) => witherCultist(i));
const enders = Array.from({ length: 10 }, (_, i) => endWalker(i + 1));
// the hero archer on the west wall (ARCHERY.md): the one we see draw to the cheek, hold, and loose the siege's first arrow
const ARCHER = citadelGuard(11, 'sword');

// SWORD_FIGHT.md: equip every siege soldier & enemy with authentic 3D pixel-extruded Minecraft swords (+Y blade on handR)
// and properly held Minecraft shields (rear U-handle on handL, plank strictly ahead along -Y -> zero fist clipping!)
if (RIG_V2) {
  const replaceWeapon = async (actor, item, opts = {}) => {
    for (const k of ['sword', 'spear']) {
      if (actor.props[k]) { actor.props[k].parent?.remove(actor.props[k]); delete actor.props[k]; }
    }
    const sw = await createMinecraftSword(actor.handR, item, opts);
    const pommel = new T.Object3D(); pommel.name = 'PommelGrip'; pommel.position.set(0, -.12, 0); sw.add(pommel);
    sw.userData.pommelGrip = pommel;
    sw.userData.mcSword = true;
    actor.props.sword = sw;
    return sw;
  };
  const replaceShield = (actor, opts = {}) => {
    if (actor.props.shield) { actor.props.shield.parent?.remove(actor.props.shield); }
    const sh = createMinecraftShield(actor.handL, opts);
    sh.userData.mcShield = true;
    actor.props.shield = sh;
    return sh;
  };
  await replaceWeapon(BR, 'golden_sword', { length: 1.08, depth: .068 });
  replaceShield(BR, { plankColor: '#7a1c1c', plankDark: '#5a1212', trimColor: '#e2c258', rimEdgeColor: '#926f1e', handleColor: '#3a2212' });
  await Promise.all(guards.slice(0, 9).map(async g => {
    await replaceWeapon(g, 'iron_sword', { length: .98, depth: .062 });
    replaceShield(g, { plankColor: '#734827', plankDark: '#54331a', trimColor: '#cbd5e1', rimEdgeColor: '#475569', handleColor: '#3a2212' });
  }));
  await replaceWeapon(VL, 'netherite_sword', { length: 1.38, depth: .082, metalness: .45, roughness: .28 });
  await Promise.all(enders.map(e => replaceWeapon(e, 'netherite_sword', { length: 1.12, depth: .068, metalness: .42, roughness: .32 })));
}

for (const k of ['sword', 'spear', 'shield']) if (ARCHER.props[k]) { ARCHER.props[k].parent?.remove(ARCHER.props[k]); delete ARCHER.props[k]; }
ARCHER.props.bow = bow(ARCHER.handL); ARCHER.props.bow.rotation.x = -Math.PI / 2; ARCHER.props.bow.scale.setScalar(1.25);

const RAV = [beast({ kind: 'ravager', name: 'ravager0' }), beast({ kind: 'ravager', name: 'ravager1', coat: '#4a4a50' })];
const FROGS = [beast({ kind: 'frog', name: 'frog0' }), beast({ kind: 'frog', name: 'frog1', coat: '#8a6a3a' })];
const WOLVES = Array.from({ length: 4 }, (_, i) => beast({ kind: 'wolf', name: `wolf${i}`, coat: ['#c8c4be', '#8a8680', '#e8e4de', '#6a6660'][i], scale: i === 0 ? 1.5 : 1.35 }));
const PIG = beast({ kind: 'pig', name: 'pig', scale: 1.2 }), HOG = beast({ kind: 'hoglin', name: 'hoglin' }), HORSE = gameHorse({ name: 'horse', coat: 0 }); // the game's horse (HORSE_RIDING.md), never a hand-built one

const cast = [
  K, SE, VE, BR, PE, HE, JE, MA, IL, VA, MO, IG, VI, BA, FL, QS, AA, GE, TU, JZ, JH, VL, ARCHER,
  ...guards, ...courtiers, ...pillagers, ...bogs, ...mariners, ...norths, ...wardens, ...piglins, ...cultists, ...enders,
  ...RAV, ...FROGS, ...WOLVES, PIG, HOG, HORSE,
];
const messenger = guards[3];
FL.handL.add(CARROT); CARROT.rotation.x = -1.2; CARROT.visible = false;
const COCOA = [cup(SE.handR, '#f2ead8')]; COCOA[0].visible = false;
const torches = [...pillagers.slice(0, 4), ...norths.slice(0, 2), ...guards.slice(0, 3)].map(a => {
  const t = torch(a.handL);
  t.rotation.x = -.3;
  t.userData.light.distance = 14;
  return t;
});

// ------------------------------------------------------------------ the finished foundation skills (2026-11-26)
// facial-acting (film/guides/FACIAL_ACTING.md): the human cast's painted kit faces become acting faces (eyes with
// whites, irises and lids, brows of the hair's colour, a mouth on a clean pixel skin); the film's own expression
// tracks, blinks and lip sync still drive them (installActingFace keeps face.set). character-surface
// (CHARACTER_SURFACE.md): every kit figure, and every army's template (modelArmy below), cleaned with the one call
// surfaceFigure. cinematic-look (CINEMATIC_LOOK.md): a look on every shot (LOOK_OF below). ?faces=off, ?surface=off and
// ?look=off (or the L key while it plays) show the film without each.
const SKILL = k => (query.get(k) ?? window.__THEATER_CONFIG__?.[k] ?? 'on') !== 'off';
const FACES_ON = SKILL('faces'), SURFACE_ON = SKILL('surface'), PUSH_ON = SKILL('push'); // ?push=off: the film's old 8% creep
const lumaOf = c => { const n = parseInt(String(c).slice(1), 16); return .2126 * (n >> 16) + .7152 * (n >> 8 & 255) + .0722 * (n & 255); };
/** A kit figure that can take an acting face: a person of the kit with its own painted face, no mask, no glowing eyes,
 *  and a skin a face can be read on (not the warden's sculk, an ender or a wither skeleton). */
const canAct = a => { const k = a.userData.kit; if (!k || k.ownFace || !a.face?.plane || !a.spec?.head) return false; const f = k.face ?? {}; return !f.mask && !f.glowEyes && !f.red && lumaOf(k.skin) >= 60; };
/** The look of an acting face from what the kit was given: the skin, the iris, the hair rows (the kit counts them on a
 *  20-row face, the acting face on 10), a beard, sideburns; brows take the hair's colour (or the kit's brow). */
/** An iris that reads on this skin (FACIAL_ACTING.md, the design rules): the kit's hue, saturation 0.65 or more, its
 *  strongest channel 80 or more and no brighter than half the skin; where no such colour has the kit's hue (a dark
 *  skin), the hue is turned toward blue, the darkest of the three. */
function irisFor(iris, skin) {
  const n = parseInt(iris.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
  let h = !d ? 120 : mx === r ? 60 * (((g - b) / d) % 6) : mx === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4); h = (h + 360) % 360;
  const limit = .5 * lumaOf(skin), S = Math.max(.65, mx ? d / mx : 0);
  const rgbOf = (hh, V) => { const c = V * S, x = c * (1 - Math.abs((hh / 60) % 2 - 1)), m = V - c, k = Math.floor(hh / 60) % 6; const [p, q, s] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][k]; return [p + m, q + m, s + m].map(u => Math.round(u * 255)); };
  for (let step = 0; step <= 12; step++) {
    const hh = (h + (230 - h) * step / 12 + 360) % 360;
    for (let V = Math.min(1, Math.max(mx, .45)); V >= 80 / 255; V -= .02) { const c = rgbOf(hh, V); if (.2126 * c[0] + .7152 * c[1] + .0722 * c[2] <= limit) return '#' + c.map(u => u.toString(16).padStart(2, '0')).join(''); }
  }
  return iris;
}
function actingLookOf(a) {
  const { skin, hair, face: f = {} } = a.userData.kit;
  const look = { skin, iris: irisFor(f.iris ?? '#2e8a3a', skin), hair: f.hair ? [f.hair[0], Math.max(1, Math.round(f.hair[1] / 2))] : [hair ?? f.brow ?? '#3a2a20', 0] };
  for (const k of ['beard', 'goatee', 'sideburns']) if (f[k]) look[k] = f[k];
  if (f.lashes) look.lashes = true; if (f.wrinkles) look.age = 1;
  return look;
}
const FACE_DESIGN = [];
if (FACES_ON) for (const a of cast) if (canAct(a)) {
  const look = actingLookOf(a);
  replacePaintedFace(a, look, paintedFace);
  a.userData.actingLook = look;
  const problems = auditFaceDesign(look, { size: a.spec.head.size.slice(0, 2) });
  if (problems?.length) FACE_DESIGN.push({ who: a.name, problems });
}
if (SURFACE_ON) for (const a of cast) if (a.userData.kit) surfaceFigure(a, { skin: a.userData.kit.skin });

// ------------------------------------------------------------------ the director
const D = await createDirector({ story, stage, cast, audioDir: 'cinema-broken-g4', voiceScript: 'node scripts/narrate-claude.mjs broken-blocks-gemini4 --tts=edge' });
const { act, still, headPos } = D;
const at = (a, x, z, tx, tz, t, q = {}) => still(a, x, z, yawTo(x, z, tx, tz), t, q);
const routes = new Map();
const walk = (a, keys, o = {}) => {
  const k = a.name + JSON.stringify(keys) + JSON.stringify(o);
  let r = routes.get(k);
  if (!r) routes.set(k, r = route(keys, { leg: a, ...o }));
  return r;
};
const go = (a, keys, t, q = {}) => { const w = walk(a, keys)(t); act(a, w, t, q); return w; };
const hiGround = (x, z, r = .5) => Math.max(G(x, z), G(x - r, z - r), G(x + r, z - r), G(x - r, z + r), G(x + r, z + r));
function ride(h, rider, keys, t, q = {}, hq = {}) {
  const w = walk(h, keys)(t);
  act(h, w, t, { ...hq, y: hq.y ?? hiGround(w.x, w.z, .6) });
  // the rider leans with the gait and takes about half the horse's bob (HORSE_RIDING.md §3)
  const g = horseGait(w.phase ?? 0, w.stride ?? 0, w.run ?? 0);
  if (rider) act(rider, { x: w.x, z: w.z, yaw: w.yaw, phase: 0, stride: 0 }, t, { sit: true, seat: h.userData.seatY - g.lift * .5, y: h.position.y, legLz: -.4, legRz: .4, ride: true, lean: .08 + .12 * g.trot + .42 * g.gallop, ...q });
  return w;
}
const fwd = a => v(-Math.sin(a.rotation.y), 0, -Math.cos(a.rotation.y));
function blinker(a, pts, t, q = {}) {
  let i = 0;
  while (i < pts.length - 1 && t >= pts[i + 1][0]) i++;
  const [, x, z, y, yaw] = pts[i];
  const near = pts.some(p => Math.abs(t - p[0]) < .3 && p !== pts[0]);
  const d = Math.min(...pts.slice(1).map(p => Math.abs(t - p[0])), 9);
  still(a, x, z, yaw ?? S, t, { y: y ?? G(x, z), skid: near, squash: d < .15 ? 1 + (.15 - d) * 3 : 1, ...q });
  if (pts.some(p => Math.abs(t - p[0]) < .2)) a.userData.poof = true;
  if (a.props.aura) {
    a.props.aura.visible = d < .35 || a === VL;
    if (a.props.aura.visible) a.props.aura.children.forEach((m, k) => { m.position.y = .3 + ((k * .37 + t * 2.2) % 1) * 2.6; });
  }
}

// ------------------------------------------------------------------ story beats
const LIT = X('pell-finally', 2.4), SPREAD = X('n-spread', -.6);
const CAMPS0 = { qin: [GX - 16, 98], chu: [GX - 7, 106], qi: [GX + 2, 96], yan: [GX + 11, 104], jin: [GX + 18, 97] };
const ARRIVE = X('n-dawn', .6), FL_FALL = X('n-chaos', 10.0), SQUASH = X('n-chaos', 6.0);
// the frog the ravager flattens, and where the ravager waits before it charges
const FROG_AT = [14, 91], RAV_WAIT = [3, 93];
const AGAIN1 = X('n-again', .2), AGAIN2 = X('n-fewer', -.2), AGAIN3 = X('n-fewer', 3.2);
const OPEN = X('n-door', 1.0), CHARGE = X('n-walls', -9.8), VOLLEY = X('n-walls', -4.8);
const SIEGE_LIT = X('pell-anyone', -.9), CROWN_FALL = X('n-king-dies', .1), CROWN_REST = [LX + 3.5, groundAt(LX + 3.5, LZ + 9.5) - .05, LZ + 9.5];

function greatBurn(t) {
  const on = (t0, t1, up = .8) => clamp((t - t0) / up) * (1 - clamp((t - t1) / 1.5));
  return Math.max(on(LIT, X('n-dawn', 3)), on(AGAIN1 - .3, X('n-queen', -1.5)), on(SIEGE_LIT, X('n-ruins', 2)));
}
function towerBurn(t, i) {
  const chain = (t0, step) => clamp((t - t0 - i * step) / .4);
  const g = greatBurn(t);
  return Math.min(g, Math.max(chain(SPREAD + .5, .55), t > AGAIN1 + 1 ? 1 : 0, t > SIEGE_LIT + 1 ? chain(SIEGE_LIT + 1, .7) : 0));
}
const ENDER_BLINK = .55;

const CLASHES = [];
function duel(t0, t1, p = .95, seed = 1) {
  const blows = [];
  for (let tb = t0 + .35, i = 0; tb < t1 - .2; tb += p * (.85 + ((seed * 7 + i * 3) % 5) * .07), i++) {
    blows.push({ t: tb, by: i % 2, hit: (seed + i) % 4 === 3 });
  }
  return blows;
}
function fightPose(blows, me, t) {
  const q = { legL: .35, kneeL: .3, legR: -.3, kneeR: .15, crouch: .08, lean: .1, armL: [1.2, -.25], elbowL: 1.2, armR: [.9, .15], elbowR: .9 };
  for (const b of blows) {
    const u = t - b.t;
    if (u < -.4 || u > .5) continue;
    if (b.by === me) {
      const wind = clamp((u + .4) / .3), strike = clamp(u / .1);
      q.armR = [lerp(lerp(.9, 2.9, wind), .4, strike), lerp(.15, -.25, strike)];
      q.elbowR = lerp(lerp(.9, 1.6, wind), .15, strike);
      q.lean = .1 + .32 * strike - .1 * wind;
      q.twist = lerp(.35 * wind, -.4, strike);
      q.legL = .35 + .25 * strike;
    } else if (u > -.25 && u < .35) {
      const k = 1 - Math.abs(u) / .35;
      if (b.hit) { q.lean = -.35 * k; q.headPitch = -.3 * k; q.armL = [.4, -.6 * k]; q.armR = [.5, .6 * k]; q.twist = .3 * k; }
      else { q.armL = [1.9, -.15]; q.elbowL = .4; q.lean = -.05; }
    }
  }
  return q;
}
function clashesOf(blows, atPt) { for (const bl of blows) CLASHES.push({ t: bl.t, at: atPt, hit: bl.hit }); return blows; }

// ------------------------------------------------------------------ expressions
const EX = D.expressions;
EX('emperor', [[0, 'proud'], [X('k-oath', -.2), 'excited'], [X('n-young-king'), 'bored'], [X('k-tomorrow', -.3), 'sleepy'], [X('n-selene', 2), 'surprised'], [X('n-cast-aside', -.2), 'stern'], [X('k-new-heir', -.2), 'proud'], [X('k-thousand', -.3), 'excited'], [X('n-montage', 6), 'joy'], [X('s-not-funny', .4), 'shock'], [X('g-plan', .3), 'curious'], [X('g-light', 4), 'greedy'], [X('b-no', .4), 'sulk'], [X('k-light', -.2), 'stern'], [X('n-spread', -.5), 'excited'], [X('n-nobody', 1), 'knowing'], [X('k-joke', -.2), 'joy'], [X('s-laugh', .4), 'surprised'], [X('k-laughed', -.2), 'joy'], [X('n-again', 1), 'greedy'], [X('n-queen'), 'proud'], [X('n-walls', 1), 'shock'], [X('k-help', -.3), 'cry'], [X('b-go', .3), 'shock'], [X('n-peak', -1), 'cry'], [X('k-why', -.3), 'sad'], [X('pell-taught', .5), 'pained']]);
EX('consort', [[0, 'bored'], [X('n-selene', 3.5), 'sulk'], [X('k-new-heir', -.2), 'knowing'], [X('k-thousand'), 'bored'], [X('n-montage'), 'bored'], [X('s-not-funny', -.3), 'sulk'], [X('n-spread'), 'bored'], [X('n-chaos', 4), 'curious'], [X('s-laugh', -.2), 'joy'], [X('ignis-cold'), 'happy'], [X('n-queen'), 'knowing'], [X('n-walls'), 'shock']]);
EX('vesper', [[0, 'knowing'], [X('vira-gift', .5), 'worried'], [X('g-plan', -.3), 'greedy'], [X('b-no', .5), 'sulk'], [X('k-light', 1), 'knowing'], [X('k-laughed', 1.5), 'greedy']]);
EX('bram', [[0, 'calm'], [X('bram-warn', -.3), 'worried'], [X('k-tomorrow', .4), 'sad'], [X('g-light', 2), 'stern'], [X('b-no', -.2), 'stern'], [X('k-light', 1), 'sad'], [X('n-walls'), 'determined'], [X('b-go', -.2), 'determined'], [X('n-bram-fell', 5.8), 'pained']]);
EX('florin', [[0, 'happy'], [X('florin-gift', 2), 'pained'], [X('aaron-gift'), 'proud'], [X('florin-shoe', -1.2), 'sleepy'], [X('florin-shoe', -.3), 'shock'], [X('florin-where', -.5), 'pained'], [X('n-nobody', 1.5), 'surprised'], [X('n-chaos', 1), 'worried'], [FL_FALL + .6, 'cry'], [X('n-fewer', 2), 'sulk'], [X('florin-done', -.2), 'stern'], [X('florin-bed', -1), 'sleepy'], [X('florin-bed'), 'sulk'], [X('n-no-listen'), 'greedy']]);
EX('ignis', [[0, 'stern'], [X('ignis-gift', -.2), 'proud'], [X('ignis-rally', -.3), 'determined'], [X('k-joke', 1), 'stern'], [X('ignis-cold', -.3), 'stern'], [X('ignis-burn', -.3), 'knowing'], [X('n-ilian-crowned'), 'determined'], [X('ignis-strongest', -.3), 'knowing']]);
EX('vira', [[0, 'knowing'], [X('vira-gift', -.2), 'greedy'], [X('vira-rally', -.3), 'calm'], [X('k-joke', 1), 'stern'], [X('vira-remember', -.3), 'knowing'], [X('vira-remembered', -.3), 'happy'], [X('n-no-listen'), 'knowing']]);
EX('aaron', [[0, 'calm'], [X('aaron-gift', 2.6), 'sad'], [X('aaron-rally', -.3), 'determined'], [X('k-joke', 1), 'stern'], [X('aaron-snow', -.3), 'bored'], [X('aaron-no', -.3), 'stern']]);
EX('george', [[0, 'proud'], [X('george-ate', -.3), 'stern'], [X('george-ride', -.3), 'determined'], [X('k-joke', 1), 'shock'], [X('george-go', -.3), 'worried'], [X('n-no-listen'), 'proud']]);
EX('tusker', [[0, 'happy'], [X('george-ate', 0), 'worried'], [X('tusker-shiny', -.2), 'worried'], [X('tusker-you', -.3), 'stern'], [X('k-joke', 1), 'stern'], [X('tusker-decide', -.3), 'sulk'], [X('n-no-listen'), 'proud']]);
EX('pell', [[0, 'calm'], [X('pell-forty', 1.8), 'sad'], [X('pell-shine', -.2), 'proud'], [X('n-lit', .5), 'surprised'], [X('pell-finally', -.2), 'excited'], [X('pell-finally', 3.6), 'curious'], [X('n-nobody-came'), 'sad'], [X('pell-anyone', -.5), 'sad'], [X('pell-taught', -.3), 'calm']]);
EX('mordrek', [[0, 'stern'], [X('void-take', .5), 'knowing'], [X('n-ilian-crowned'), 'calm']]);
EX('maren', [[0, 'sad'], [X('n-cast-aside', -.2), 'cry'], [X('n-ilian-crowned'), 'relieved']]);
EX('princeIlian', [[0, 'calm'], [X('n-cast-aside', -.2), 'sad'], [X('n-ilian-crowned'), 'determined'], [X('n-small-palace'), 'worried'], [X('ilian-summon', -.2), 'determined']]);
EX('princeValen', [[0, 'proud'], [X('k-new-heir', -.2), 'greedy'], [X('n-peak', -1), 'cry']]);
EX('herald', [[0, 'proud']]);
EX('jester', [[0, 'excited'], [X('n-montage', 1.6), 'shock'], [X('n-montage', 4), 'pained']]);
for (const a of [BA, QS, JZ, JH, ...guards, ...pillagers, ...bogs, ...mariners, ...norths, ...wardens, ...piglins, ...cultists]) {
  EX(a.name, [[0, 'calm'], [X('n-oath'), 'stern'], [X('k-joke', 1), 'stern'], [CHARGE, 'determined']]);
}
for (const a of courtiers) EX(a.name, [[0, 'calm'], [X('vira-gift', .5), 'worried'], [X('n-montage'), 'happy'], [X('s-not-funny'), 'worried']]);

// ------------------------------------------------------------------ per-frame prop reset
const PROPS = [THRONE, ETHRONE, COUCH, GOLD, EMERALDS, BED, SLIME, ICE, PUDDLE, GIFTCROWN, SHOE, LEAVES, RAM, WAGON, ...SHIPS, ...BOATS, CARROT, ...torches];
function reset(t) {
  SMEARS.begin(); // blade smears are drawn fresh each frame (cineBattleFx.js)
  BOLT_STREAKS.begin();
  for (const a of cast) { a.userData.airborne = false; if (a.props.aura) a.props.aura.visible = a === VL; }
  if (RIG_V2) for (const e of enders) if (e.props.sword) e.props.sword.visible = true;
  for (const p of [GOLD, SLIME, ICE, PUDDLE, GIFTCROWN, RAM, FALLEN, WAGON, SHIPS[2], ...BOATS]) p.visible = false;
  if (BALLISTA) { BALLISTA.root.visible = false; if (G9.props.sword) G9.props.sword.visible = true; if (G9.props.shield) G9.props.shield.visible = true; }
  for (const tch of torches) { tch.visible = false; tch.userData.light.intensity = 0; }
  for (const s of Object.values(STD)) s.visible = false;
  CARROT.visible = false; COCOA[0].visible = false; K.props.cup.visible = false;
  K.props.sceptre.visible = t < X('n-young-king');
  PE.props.lantern.visible = false; PE.props.broom.visible = false; PE.props.torch.visible = false;
  K.props.crown.visible = t < X('n-king-dies', 1.2); SHOE.visible = true;
  if (IL.props.circlet) IL.props.circlet.visible = t < X('n-ilian-crowned', .8);
  if (IL.props.crown) IL.props.crown.visible = t >= X('n-ilian-crowned', .8);
  if (IL.props.scroll) IL.props.scroll.visible = t >= X('ilian-summon', -.4) && t < X('n-no-listen', 4);
  FL.wear((t > X('florin-shoe', -3) && t < X('n-fewer', -1)) || (t > X('florin-bed', -2) && t < X('n-no-help')) ? 'pyjamas' : 'robe');
  GREAT.userData.update(t, greatBurn(t));
  REALM_ORDER.forEach((k, i) => REALM_BEAMS[k].userData.update(t, towerBurn(t, i)));
  FAR.forEach((f, i) => f.userData.update(t, Math.min(greatBurn(t), Math.max(clamp((t - SPREAD - 2 - i * .25) / .5), t > AGAIN1 + 2 ? 1 : 0, t > SIEGE_LIT + 3 ? clamp((t - SIEGE_LIT - 3 - i * .35) / .5) : 0))));
  for (const b of BRAZIERS) b.userData.fire.userData.update(t, t < X('n-walls', -6) ? 1 : 0);
  for (const h of HEARTHS) h.userData.update(t, 1);
  const burning = clamp((t - BURST) / 4);
  CITY_FIRES.forEach((f, i) => f.userData.update(t, t > X('n-walls', 6 + i * 1.5) && t < X('n-move-east', 2) ? Math.min(1, burning + .4) : 0));
  gateFire.userData.update(t, t > BURST && t < X('n-move-east') ? .8 : 0);
  RUINS.userData.update(t, t >= X('n-ruins', -3.0));
  for (const s of FLAGS) s.userData.update(t);
  for (const s of Object.values(STD)) s.userData.update(t);
  const [lL, lR] = LEAVES.userData.leaves;
  const shake = RAM_HITS.reduce((a, h) => a + Math.max(0, 1 - Math.abs(t - h) * 6) * .05, 0);
  const ub = t - BURST, open = ub < 0 ? 0 : ub < .26 ? (ub / .26) ** 2 : 1 - .07 * Math.sin((ub - .26) * 13) * Math.exp(-(ub - .26) * 4);
  lL.rotation.y = 1.55 * open + shake; lR.rotation.y = -1.55 * open - shake;
  if (BR.props.shield) BR.props.shield.visible = !(t > M_ + 7.6 && t < N_ + 40);
  EMERALDS.userData.lid.rotation.x = (t > X('k-thousand', .6) && t < X('s-not-funny', 2)) || t > X('k-laughed', 1) ? -1.3 : 0;
  DOOR.userData.update(t, clamp((t - OPEN) / 2.2) * (1 - clamp((t - X('n-move-east', 2)) / 1)));
  JIN_BANNER.userData.update(t);
  SHIPS.forEach((s, i) => { s.position.y = G0 - 1.6 + Math.sin(t * .9 + i) * .08; s.rotation.z = Math.sin(t * .7 + i * 2) * .025; });
  arrowMesh.count = fletch.count = 0;
  flashLight.intensity = 0;
}

// ------------------------------------------------------------------ arrows
const ARROW_N = 300;
const arrowMesh = new T.InstancedMesh(new T.BoxGeometry(.06, .06, .9), new T.MeshStandardMaterial({ color: 0x5a3a1e, roughness: .8 }), ARROW_N);
const fletch = new T.InstancedMesh(new T.BoxGeometry(.18, .02, .2), new T.MeshStandardMaterial({ color: 0xf2f2f2, emissive: 0x404040 }), ARROW_N);
arrowMesh.castShadow = true; arrowMesh.frustumCulled = fletch.frustumCulled = false;
scene.add(arrowMesh, fletch);
const _m = new T.Matrix4(), _q = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(1, 1, 1), _d = new T.Vector3(), Z = new T.Vector3(0, 0, 1);
const flashLight = new T.PointLight(0xffd8a0, 0, 30, 2);
const SMEARS = createBladeSmears(scene, { color: 0xdde4ee, opacity: .34 }); // slim and faint, so bloom does not turn it into a white ribbon over the contact
const BOLT_STREAKS = createBoltStreaks(scene, { max: 36, color: 0xfff4d6, opacity: .58 });
scene.add(flashLight);

// ------------------------------------------------------------------ scene directors
const LORDS = [IG, VI, FL, AA, GE, TU];
const QUEUE = [[GX - 5.4, 14.5], [GX - 3.2, 14.5], [GX - 1, 14.5], [GX + 1.2, 14.5], [GX + 3.4, 14.5], [GX + 5.2, 14.5]];
const CALLS = { ignis: ['h-ignis', 'ignis-gift'], vira: ['h-vira', 'vira-gift'], florin: ['h-florin', 'florin-gift'], aaron: ['aaron-gift', 'aaron-gift'], george: ['george-gift', 'george-ate'], tusker: ['george-gift', 'tusker-shiny'] };
// STEP_Z = 9.0 places every lord cleanly 2 full blocks in front of the dais steps (z = 6..7)
const STEP_Z = 9.0;

function directOath(t) {
  const P0 = X('n-oath', -1.6), inCourt = X('h-ignis', -.2) - 1e-3;
  const bowPose = t > X('k-oath', 1.6) ? { lean: .55, armL: [.7, .2], armR: [.7, -.2], elbowL: 1.5, elbowR: 1.5 } : {};
  LORDS.forEach((a, i) => {
    const [qx, qz] = QUEUE[i];
    if (t < inCourt) {
      go(a, timed(P0 + i * .5, P0 + i * .5 + 11, [[GX + (i % 2 ? 1.4 : -1.4), 66 - i * 2.2], [GX + (i % 2 ? 1.4 : -1.4), 32 - i * 2.2]]), t);
      return;
    }
    const [c0, c1] = CALLS[a.name], up = X(c0, -.2) + (a === GE ? .9 : 0), done = XE(c1, .6);
    const sx = a === TU ? GX + 1.2 : a === GE ? GX - 1.2 : GX;
    if (t > up && t < done + 1.2 && a !== TU) go(a, [[up, qx, qz], [up + 1.4, sx, STEP_Z, { yaw: N }], [done, sx, STEP_Z], [done + 1.2, qx, qz, { yaw: N }]], t, giftPose(a, t));
    else if (a === TU && t > up && t < done + 1.2) go(a, [[up + .3, qx, qz], [up + 1.7, sx, STEP_Z, { yaw: N }], [done, sx, STEP_Z], [done + 1.2, qx, qz, { yaw: N }]], t, giftPose(a, t));
    else still(a, qx, qz, N, t, { ...bowPose, look: t > X('h-ignis') ? K : undefined, lookAmt: .4 });
  });
  // Vira's shadow assassin stands beside Vira in the queue and steps up behind her during her presentation
  if (t >= inCourt) {
    const vUp = X('h-vira', -.2), vDone = XE('vira-gift', .6);
    if (t > vUp && t < vDone + 1.2) go(BA, [[vUp + 1, QUEUE[1][0] - .9, QUEUE[1][1] + 1.1], [vUp + 2.2, GX - 1.15, STEP_Z + .9, { yaw: N }], [vDone, GX - 1.15, STEP_Z + .9], [vDone + 1.2, QUEUE[1][0] - .9, QUEUE[1][1] + 1.1, { yaw: N }]], t, { armR: [.85, .35], elbowR: .8, armL: [.85, -.35], elbowL: .8 });
    else at(BA, QUEUE[1][0] - .9, QUEUE[1][1] + 1.1, GX, 0, t, { ...bowPose, armR: [.6, .2], elbowR: .6 });
  }
  const sitQ = { sit: true, seat: DAIS_Y + .5, armL: [.5, -.2], armR: [.5, .2], elbowL: .8, elbowR: .8 };
  // he waves his court on with a lazy hand, turns to admire himself, beckons the lords up the avenue
  const lazy = Math.sin(t * 1.9), beckon = Math.max(0, Math.sin(t * 3.1));
  if (t < X('n-oath')) still(K, TH[0], TH[1], S, t, { ...sitQ, armR: [.9 + .9 * Math.abs(lazy), .2 + .3 * lazy], elbowR: .3 + .4 * Math.abs(lazy), armL: [.5 + .3 * Math.max(0, -lazy), -.2], headYaw: .35 * Math.sin(t * .8), lean: .05 * Math.sin(t * 1.1) });
  else if (t < X('k-oath', -.5)) still(K, TH[0], TH[1], S, t, { ...sitQ, armR: [1.3 + .5 * beckon, .25], elbowR: .3 + 1.1 * beckon, headYaw: .3 * Math.sin(t * .9), lean: .1 });
  else go(K, [[X('k-oath', -.5), TH[0], TH[1], { yaw: S }], [X('k-oath', .4), TH[0], TH[1] + 1]], t, { y: DAIS_Y, armL: [2.4, -.4], elbowL: .2, armR: [1.6, .4], elbowR: .4, headPitch: -.1 });
  at(VE, TH[0] + 2.2, TH[1] + 1.2, TH[0], 10, t, { y: DAIS_Y, armR: [.8, .15], elbowR: .85 });
  at(BR, TH[0] - 2.2, TH[1] + 1.2, TH[0], 10, t, { y: DAIS_Y });
  at(MA, TH[0] - 1.4, TH[1] - .2, TH[0], 10, t, { y: DAIS_Y, armL: [.6, .1], armR: [.6, -.1], elbowL: 1.4, elbowR: 1.4 });
  at(HE, GX + 7.6, 6.4, GX, 10, t, [['h-ignis'], ['h-vira'], ['h-florin']].some(([id]) => t > X(id, -.3) && t < XE(id)) ? { armR: [2.4, .3], elbowR: .3, headPitch: -.2 } : {});
  courtiers.forEach((c, i) => {
    const x = i < 3 ? GX - 9.6 : GX + 9.6, z = 7 + (i % 3) * 2.6;
    if (t < X('n-oath', -2)) { go(c, [[X('n-open', 2), x + (i < 3 ? 1.4 : -1.4), z + 7], [X('n-five', -.5) + i * .3, x, z, { yaw: i < 3 ? E : Wd }]], t, { look: K, lookAmt: .3 }); return; }
    const b0 = X('vira-gift', 1), b1 = XE('vira-gift', 1.5), back = t > b0 && t < b1 + .6, face = i < 3 ? E : Wd, xb = x + (i < 3 ? -.8 : .8);
    if (back) go(c, [[b0, x, z], [b0 + .6, xb, z, { back: true, yaw: face }], [b1, xb, z], [b1 + .6, x, z, { yaw: face }]], t, { lean: -.2 });
    else at(c, x, z, GX, z, t, { lean: t > X('k-oath', 1.6) ? .5 : 0 });
  });
  guards.slice(0, 4).forEach((g, i) => at(g, [TH[0] - 5.4, TH[0] + 5.4][i % 2], [TH[1] - .6, 4.4][i >> 1], [TH[0] - 5.4, TH[0] + 5.4][i % 2], 20, t, { y: G(TH[0] - 5.4, i >> 1 ? 4.4 : -.6) }));

  // Gifts — well clear of dais steps!
  GOLD.visible = true;
  const fg = X('florin-gift', 1.0), drop = X('florin-gift', 3.0);
  if (t < X('h-florin')) { GOLD.position.set(QUEUE[2][0], G0, QUEUE[2][1] + 1.6); GOLD.rotation.y = 0; }
  else if (t < fg) { const m = mariners[0].position.clone().add(mariners[1].position).multiplyScalar(.5); GOLD.position.set(m.x, G0 + .7, m.z - .3); GOLD.rotation.y = 0; }
  else if (t < drop) { FL.updateMatrixWorld(true); GOLD.position.copy(FL.position).addScaledVector(fwd(FL), .75); GOLD.position.y = G0 + .55 + .12 * Math.sin(t * 9) * (1 - clamp((t - fg) / 1.8)) - clamp((t - fg) / 2.0) * .45; GOLD.rotation.set(0, FL.rotation.y, Math.sin(t * 7) * .08); }
  else { GOLD.position.copy(FL.position).addScaledVector(fwd(FL), .85); GOLD.position.y = G0 - .12; GOLD.rotation.set(.1, FL.rotation.y, -.04); }

  mariners.slice(0, 2).forEach((m, i) => {
    const up = X('h-florin', -.4);
    const qx = QUEUE[2][0] + (i ? .8 : -.8), qz = QUEUE[2][1] + 2.4, home = fg + 4.6;
    if (t < up || t > home) at(m, qx, qz, GX, 0, t);
    else go(m, [[up, qx, qz], [fg - .2, GX + (i ? .75 : -.75), STEP_Z + 1.5, { yaw: N }], [fg + .6, GX + (i ? .75 : -.75), STEP_Z + 1.5], [home, qx, qz, { yaw: N }]], t, t < fg ? { armL: [1.1, i ? .1 : -.1], armR: [1.1, i ? .1 : -.1], elbowL: .9, elbowR: .9 } : {});
  });
  if (t > X('aaron-gift', -.4) && t < XE('aaron-gift', 1)) {
    ICE.visible = PUDDLE.visible = true;
    AA.updateMatrixWorld(true);
    const p = AA.position.clone().addScaledVector(fwd(AA), .55);
    ICE.position.set(p.x, G0 + 1.15, p.z); PUDDLE.position.set(p.x, G0 + 1.05, p.z);
  }
  if (t > X('george-gift', -.4) && t < X('george-ate', .3)) {
    GIFTCROWN.visible = true;
    GE.updateMatrixWorld(true);
    const p = GE.position.clone().addScaledVector(fwd(GE), .55);
    GIFTCROWN.position.set(p.x, G0 + 1.2, p.z);
    GIFTCROWN.scale.setScalar(1 - clamp((t - X('george-gift', 2)) / .3));
  }
}

function giftPose(a, t) {
  const n = a.name;
  if (n === 'ignis' && t > X('ignis-gift', -.2)) return { armR: [1.95, .38], elbowR: .25, armL: [.45, -.3], elbowL: .5 };
  if (n === 'vira' && t > X('vira-gift', -.2)) return { armR: [1.45, .2], elbowR: .35, lean: .08 };
  if (n === 'florin' && t > X('florin-gift', 1.0)) return { armL: [1.2, -.3], armR: [1.2, .3], elbowL: .7, elbowR: .7, lean: .25 + .08 * Math.sin(t * 9), crouch: .15 + clamp((t - X('florin-gift', 1.0)) / 2.0) * .22 };
  if (n === 'florin' && t > X('florin-gift', -.2)) return { armR: [2.0, .4], elbowR: .35 };
  if (n === 'aaron' && t > X('aaron-gift', -.2)) return { armL: [1.3, -.1], armR: [1.3, .1], elbowL: .5, elbowR: .5, headPitch: t > X('aaron-gift', 2.4) ? .35 : 0 };
  if (n === 'george' && t > X('george-gift', -.2)) return t > X('george-ate', -.2) ? { look: TU, lookAmt: .9, armL: [.9, -.2], elbowL: 1.8, armR: [1.5, .4], elbowR: .4 } : { armL: [1.3, -.1], armR: [1.3, .1], elbowL: .5, elbowR: .5 };
  if (n === 'tusker') return t > X('tusker-shiny', -.3) ? { headPitch: .3, armR: [.5, .3], armL: [.9, -.2], elbowL: 1.4 } : t > X('george-gift', 2) ? { armL: [2.2, -.1], elbowL: 1.9, look: GE, lookAmt: .5 } : {};
  return {};
}

function directRealmDay(name) {
  return t => {
    if (name === 'qin') {
      const T0 = X('n-five-qin', -.5), T1 = XE('n-five-qin', .4), w = Math.max(0, Math.sin((t - T0) * 1.3));
      at(IG, QIN.x, -4.5, QIN.x, 20, t, { y: QIN.top, armR: [1.95 + .7 * w, .38], elbowR: .25 - .2 * w, armL: [.6 + .9 * w, -.3], elbowL: .6 });
      // the Legion drills on the field below him, a column marching east
      pillagers.forEach((p, i) => go(p, [[T0, QIN.x - 9 + i * 2.2, -1.5], [T1, QIN.x - 3 + i * 2.2, -1.5, { yaw: E }]], t, { armR: [1.0, .15], elbowR: .9 }));
      RAV.forEach((r, i) => still(r, QIN.x + 17, 8 + i * 5, N, t, { breathe: t }));
    }
    if (name === 'chu') {
      const T0 = X('n-five-chu', -.5), T1 = XE('n-five-chu', .4), w = Math.sin((t - T0) * 1.7);
      at(VI, CHU.x, CHU.z, CHU.x + 6, CHU.z + 4, t, { y: CHU.y, armR: [1.2 + .5 * w, .2 + .2 * w], elbowR: .5, headYaw: .25 * Math.sin((t - T0) * .9) });
      at(BA, CHU.x - 1.4, CHU.z + 1.2, CHU.x + 6, CHU.z + 4, t, { y: CHU.y, armR: [.85, .35], elbowR: .8, armL: [.85, -.35], elbowL: .8 });
      bogs.forEach((b, i) => at(b, CHU.x - 3 - i * 1.6, CHU.z + (i % 2 ? 1.2 : -1), CHU.x + 6, CHU.z + 4, t, { y: CHU.y }));
      FROGS.forEach((f, i) => go(f, [[T0 + i * .4, CHU.x + 3 + i * 2.6, CHU.z + 5 + i], [T1, CHU.x + 6 + i * 2.6, CHU.z + 6.5 + i, { yaw: E }]], t, { y: G0 - .4 + .35 * Math.abs(Math.sin((t - T0) * 4 + i)) }));
    }
    if (name === 'qi') {
      const T0 = X('n-five-qi', -.5), T1 = XE('n-five-qi', .4), w = Math.sin((t - T0) * 2.2);
      at(FL, 100.5, 34, 112, 30, t, { armR: [1.5 + .4 * w, .3], elbowR: .4 + .3 * w, armL: [1.1, -.2], elbowL: 1.2 });
      at(QS, 99.0, 33.2, 112, 30, t, { armL: [.7, -.15], elbowL: .7 });
      mariners.forEach((m, i) => { const h = Math.max(0, Math.sin((t - T0) * 2.6 + i)); at(m, 99 + (i % 2) * 2, 30 - i * 1.4, 112, 30, t, { armL: [1.2 + 1.2 * h, -.2], armR: [1.2 + 1.2 * h, .2], elbowL: .8 - .5 * h, elbowR: .8 - .5 * h, crouch: .25 * (1 - h) }); });
    }
    if (name === 'yan') {
      const Y0 = X('n-five-yan', -.5), lift = clamp((t - Y0 - .6) / 1);
      at(AA, YAN.x, YAN.z, YAN.x, -40, t, { y: YAN.y, armR: [.6 + 2.0 * lift, .25], elbowR: .3 - .2 * lift, headPitch: -.15 * lift });
      norths.forEach((n, i) => at(n, YAN.x + (i < 2 ? -2.4 - i * 2 : 2.4 + (i - 2) * 2), YAN.z, YAN.x + (i < 2 ? -2.4 : 2.4), -40, t, { y: YAN.y, headYaw: .5 * Math.sin((t - Y0) * 1.1 + i), armL: [.6 + .9 * Math.max(0, Math.sin((t - Y0) * 1.6 + i)), -.2], elbowL: .6 }));
      { const T0 = X('n-five-yan', -.5), T1 = XE('n-five-yan', .4); WOLVES.forEach((w, i) => go(w, [[T0, YAN.x - 5 + i * 2, -56 + (i % 2)], [T1, YAN.x - 2 + i * 2, -56 + (i % 2), { yaw: S }]], t)); }
    }
    if (name === 'jin') {
      at(GE, JIN.x - 1.4, JIN.z, JIN.x, -60, t, { y: JIN.y });
      at(TU, JIN.x + 1.6, JIN.z, JIN.x, -60, t, { y: JIN.y, armR: [.8, .2], elbowR: .5 });
      at(JZ, JIN.x - 3.6, JIN.z + 1.2, JIN.x, -60, t, { y: JIN.y });
      at(JH, JIN.x + 3.6, JIN.z + 1.2, JIN.x, -60, t, { y: JIN.y, armR: [.6, .2], elbowR: .5 });
      // villager wardens and piglins side by side in the yard, cheering: one people
      const T0 = X('n-five-jin', -.5), T1 = XE('n-five-jin', .4);
      const c = i => Math.max(0, Math.sin((t - T0) * 2.4 + i * 1.3));
      wardens.forEach((w, i) => at(w, JIN.x - 6 + i * 2, -69.5, JIN.x, -60, t, { armR: [1.4 + 1.3 * c(i), .25], elbowR: .3 }));
      piglins.forEach((p, i) => at(p, JIN.x + 3 + i * 2, -69.5, JIN.x, -60, t, { armL: [1.2 + 1.4 * c(i + 3), -.3], armR: [1.2 + 1.4 * c(i + 4), .3], elbowL: .3, elbowR: .3 }));
    }
  };
}

function directBeacon(t) {
  const sweep = t < X('pell-forty', -.6);
  if (sweep) {
    PE.props.broom.visible = true;
    go(PE, [[X('n-beacons'), LX + 2, LZ + 2], [X('pell-forty', -1.8), LX - 2, LZ + 2], [X('pell-forty', -.6), LX - 2, LZ - 2]], t, { y: TOWER_Y, armR: [.9 + .4 * Math.sin(t * 6), .1], elbowR: .5, armL: [.7 + .3 * Math.sin(t * 6), -.1], elbowL: .7, lean: .25 });
  } else {
    PE.props.lantern.visible = true;
    at(PE, LX - 2, LZ - 2, LX, LZ, t, t > X('pell-shine', -.3) ? { y: TOWER_Y, armR: [1.5 + .3 * Math.sin(t * 9), .1 + .2 * Math.sin(t * 9)], elbowR: .4, lean: .2 } : { y: TOWER_Y, armR: [2.3, .3], elbowR: .3 });
  }
}

function directGarden(t) {
  if (t >= X('n-cast-aside', -.8) && t < X('k-thousand', -.4)) {
    // Luxurious Throne Basilica: Aurelian strips Maren & Ilian and names Selene & young Valen!
    at(K, TH[0], TH[1] + 1.0, TH[0], 12, t, { y: DAIS_Y, armR: t > X('k-new-heir', -.4) ? [1.7, .35] : [2.1, .25], elbowR: .25 });
    at(SE, TH[0] - 1.5, TH[1] + .8, TH[0], 12, t, { y: DAIS_Y, armL: [.7, -.1], elbowL: .8 });
    at(VA, TH[0] + 1.3, TH[1] + 1.4, TH[0], 12, t, { y: DAIS_Y, armR: t > X('k-new-heir', -.2) ? [2.4, .2] : [1.1, .1], elbowR: .4 });
    const leave0 = X('n-cast-aside', -.4), leave1 = XE('k-new-heir', -.2);
    go(MA, [[leave0, TH[0] - .9, STEP_Z], [leave1, TH[0] - .9, STEP_Z + 4.2, { back: true }]], t, { armR: [.8, .2], elbowR: .9, look: K, lookAmt: .5 });
    go(IL, [[leave0, TH[0] + .7, STEP_Z + .2], [leave1, TH[0] + .7, STEP_Z + 4.4, { back: true }]], t, { look: K, lookAmt: .6 });
    [guards[0], guards[1]].forEach((g, i) => go(g, [[leave0, TH[0] - 2.6 + i * 5.2, STEP_Z + .6], [leave1, TH[0] - 2.6 + i * 5.2, STEP_Z + 4.4, { yaw: N }]], t));
    return;
  }
  const seat = COUCH.position.y + .45, dance0 = X('n-montage', 5.8), dance1 = X('s-not-funny', .3);
  if (t > dance0 && t < dance1 + .8) {
    const u = t - dance0, frz = t > dance1 - .2;
    go(K, [[dance0 - .6, CX, CZ + 1.4], [dance0, CX, CZ + 3, { yaw: S }]], t, frz
      ? { armL: [2.8, -1], armR: [.4, 1.2], elbowL: .2, elbowR: .4, legL: .6, kneeL: 1.2, legR: -.1, crouch: 0, headRoll: .3 }
      : { armL: [1.6 + Math.sin(u * 7) * 1.1, -.6 - .4 * Math.sin(u * 7)], armR: [1.6 - Math.sin(u * 7) * 1.1, .6 + .4 * Math.sin(u * 7)], elbowL: .6, elbowR: .6, twist: Math.sin(u * 3.5) * .5, headRoll: Math.sin(u * 7) * .2 });
  } else if (t > X('k-thousand', -.4) && t < X('k-thousand', 2.6)) {
    go(K, [[X('k-thousand', -.4), CX - .9, CZ + 2.2, { yaw: yawTo(CX - .9, CZ + 2.2, CX + .6, CZ + .1) }], [X('k-thousand', 1.5), CX - .9, CZ + 2.2], [X('k-thousand', 2.6), CX - .6, CZ + .9, { yaw: S }]], t, t < X('k-thousand', 1.4) ? { armR: [2.5, .3], elbowR: .2 } : {});
  } else {
    K.props.cup.visible = t < X('n-selene');
    still(K, CX - .6, CZ + .1, S, t, { sit: true, seat, lean: -.25, armL: [1.2 + (t > X('n-young-king') && t < X('bram-warn') ? .6 * Math.max(0, Math.sin(t * 2)) : 0), -.3], elbowL: 1.5, armR: [.3, .4], legLz: -.2, legRz: .3 });
  }
  at(courtiers[0], CX + 4.4, CZ - 1.2, CX, CZ, t, { armR: [1.8 + .3 * Math.sin(t * 3), .2 + .2 * Math.sin(t * 3)], elbowR: .3 });

  if (t > X('n-young-king', -1.2) - 1e-3 && t < X('n-selene', 1)) {
    const w0 = X('n-young-king', -1.2) - 1e-3, w1 = X('bram-warn', -.2), leave = X('k-tomorrow', 1.4);
    go(BR, [[w0, CX - 15, CZ + 8], [w1, CX - 2.2, CZ + 3.0, { yaw: yawTo(CX - 2.2, CZ + 3.0, CX, CZ) }], [leave, CX - 2.2, CZ + 3.0], [leave + 5, CX + 9, CZ + 6]], t, t > w1 && t < leave ? { kneel: 1, lean: .3, armR: [1.4, .1], elbowR: .5 } : {});
  }
  const s0 = X('n-selene', -.4) - 1e-3, sitB = t > X('k-thousand', -.5);
  if (t > s0) {
    if (sitB) {
      still(SE, CX + .6, CZ + .1, S, t, { sit: true, seat, armL: [.6, .1], armR: [.6, -.1], elbowL: 1.3, elbowR: 1.3, look: t > X('n-montage') ? (t < X('n-montage', 4) ? JE : K) : undefined, lookAmt: .5 });
    } else {
      go(SE, [[s0, CX - 13, CZ + 5.2], [X('n-selene', 3.4), CX - 2.6, CZ + 3.4, { yaw: yawTo(CX - 2.6, CZ + 3.4, CX - .9, CZ + 2.2) }]], t, { armL: [.6, .1], armR: [.6, -.1], elbowL: 1.4, elbowR: 1.4 });
    }
    [courtiers[2], courtiers[3]].forEach((c, i) => go(c, [[s0, CX - 14.5 - i, CZ + 6.4 - i * 2.6], [X('n-selene', 3.4), CX - 4.4 - i, CZ + 4.4 + i * 1.4, { yaw: E }]], t));
  }
  if (t > X('n-montage', -1.2) && t < X('s-not-funny', 2)) {
    const fall = X('n-montage', 1.4), out = X('n-montage', 3.0), squash = X('n-montage', 4.2);
    if (t < fall - .3) go(JE, [[X('n-montage', -1.2), CX + 1, CZ + 3.4], [fall - .3, FX - .4, FZ - 6.0, { back: true }]], t, { armL: [2.4 + .5 * Math.sin(t * 11), -.3], armR: [2.4 - .5 * Math.sin(t * 11), .3], elbowL: .5, elbowR: .5 });
    else if (t < out) { const k = clamp((t - (fall - .3)) / .5); still(JE, FX - .4, FZ - 6.0 + ease(k) * 2.4, N, t, { y: G0 + 1.1 * Math.sin(k * Math.PI) * (k < .5 ? 1 : 0) + (k < .5 ? 0 : .55 - 1.25 * (k - .5) * 2) + .15 * Math.sin(t * 4) * k, fly: .25 * k, lean: -1.1 * k, armL: [2.8, -.6 + .3 * Math.sin(t * 8)], armR: [2.8, .6 - .3 * Math.sin(t * 8)], elbowL: .2, elbowR: .2, crouch: 0 }); JE.userData.airborne = true; }
    else if (t < out + .45) { const k = clamp((t - out) / .45); still(JE, FX - .4, FZ - 3.6 - 2.4 * ease(k), S, t, { y: G0 - .7 + 1.9 * Math.sin(k * Math.PI * .5) - .2 * k, fly: .3 * (1 - k), armL: [2.6, -.4], armR: [2.6, .4] }); JE.userData.airborne = true; }
    else if (t < squash) go(JE, [[out + .45, FX - .4, FZ - 6.0], [squash - .1, CX + 1.6, CZ + 4.2, { yaw: N }]], t, { armL: [.6, -.5], armR: [.6, .5], lean: .2 });
    else { const k = clamp((t - squash) / .2); still(JE, CX + 1.6, CZ + 4.2, N, t, { lie: k > .5 ? 'front' : undefined, lean: k * 1.4, y: G0, armL: [3, -.6], armR: [3, .6], legL: -.2, legR: .2, squash: 1 - .4 * k }); JE.userData.airborne = true; }
    if (t > X('n-montage', 2.8)) {
      SLIME.visible = true;
      const u = t - X('n-montage', 2.8), hops = Math.min(3, u / .5), x = lerp(CX + 6.5, CX + 1.6, clamp(u / 1.4)), z = lerp(CZ + 7, CZ + 4.2, clamp(u / 1.4)), base = t > squash ? G0 + .3 : G0;
      const hop = u < 1.4 ? Math.abs(Math.sin(hops * Math.PI)) * 1.3 : 0, sq = u < 1.4 ? 1 - .25 * (1 - Math.abs(Math.sin(hops * Math.PI))) : 1 + .12 * Math.sin(t * 14) * Math.exp(-(u - 1.4) * 2);
      SLIME.position.set(x, base + hop, z); SLIME.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    }
  }
}

function directScheme(t) {
  const sitQ = { sit: true, seat: DAIS_Y + .5, armL: [.5, -.2], armR: [.5, .2], elbowL: .8, elbowR: .8 };
  if (t < X('k-light', -.5)) still(K, TH[0], TH[1], S, t, { ...sitQ, look: t < X('b-no') ? VE : BR, lookAmt: .6 });
  else go(K, [[X('k-light', -.5), TH[0], TH[1], { yaw: S }], [X('k-light', .3), TH[0], TH[1] + .9]], t, t > X('k-light', 2.4) ? { y: DAIS_Y, armR: [2.2, .2], elbowR: .1, lean: .1 } : { y: DAIS_Y, armL: [1.2, -.4], elbowL: 1.4 });
  go(VE, [[X('g-plan', -2.4), TH[0] + .9, TH[1] + 3.6], [X('g-plan', -.6), TH[0] + 1.5, TH[1] + 1.1, { yaw: yawTo(TH[0] + 1.5, TH[1] + 1.1, TH[0], TH[1]) }], [X('b-no', -.2), TH[0] + 1.5, TH[1] + 1.1], [X('b-no', .8), TH[0] + 1.8, TH[1] + 2, { yaw: yawTo(TH[0] + 1.8, TH[1] + 2, TH[0] - 2, TH[1] + 2) }]], t,
    t > X('g-plan', -.6) && t < X('b-no') ? { y: DAIS_Y, lean: .35, armR: [1.3, .2], elbowR: 1.2, look: K, lookAmt: .8 } : { y: DAIS_Y, armR: [.8, .15], elbowR: .85 });
  go(BR, [[X('g-light', 1), TH[0] - .9, TH[1] + 3.6], [X('b-no', -.4), TH[0] - 1.6, TH[1] + 1.6, { yaw: yawTo(TH[0] - 1.6, TH[1] + 1.6, TH[0], TH[1]) }]], t, t > X('b-no', -.3) && t < XE('b-no') ? { y: DAIS_Y, armR: [1.7, .3], elbowR: .2, lean: .15 } : { y: DAIS_Y });
  at(SE, TH[0] - 1.4, TH[1] - .2, TH[0], 10, t, { y: DAIS_Y });
}

function directLight(t) {
  go(messenger, [[X('n-lit', -.8), LX + 2, LZ + 2], [X('n-lit', 2), LX + 2, LZ - 1.2, { yaw: yawTo(LX + 2, LZ - 1.2, LX - 2, LZ - 2) }]], t, { y: TOWER_Y, armR: t > X('n-lit', 2.2) ? [2.4, .3] : undefined, elbowR: .3 });
  PE.props.torch.visible = true; PE.props.torch.userData.light.intensity = 4;
  const toFire = X('pell-finally', 1.4);
  go(PE, [[X('n-lit', 1), LX - 2, LZ - 2, { yaw: yawTo(LX - 2, LZ - 2, LX + 2, LZ - 1.2) }], [toFire, LX - 2, LZ, { yaw: E }], [X('pell-finally', 3.4), LX - 2, LZ], [X('pell-finally', 4.4), LX - 2, LZ + 2, { yaw: yawTo(LX - 2, LZ + 2, LX - 14, LZ + 14) }]], t,
    t > toFire - .3 && t < LIT + .2 ? { y: TOWER_Y, armR: [1.4, .2], elbowR: .4, lean: .3 }
      : t > LIT + .2 && t < X('pell-finally', 4.2) ? { y: TOWER_Y, armL: [2.8, -.5 - .3 * Math.sin(t * 9)], armR: [2.8, .5 + .3 * Math.sin(t * 9)], elbowL: .2, elbowR: .2, headPitch: -.2 }
        : { y: TOWER_Y, armL: [.6, -.1], armR: t > X('pell-finally', 4.4) ? [1.7, .4] : undefined, elbowR: .2 });
  at(K, GX - 1, BAL_Z, LX, LZ, t, { y: WALL_TOP, armR: [2.6, .3], elbowR: .2 });
  at(SE, GX + .6, BAL_Z, LX, LZ, t, { y: WALL_TOP });
  at(VE, GX + 2.2, BAL_Z - .6, LX, LZ, t, { y: WALL_TOP, lean: .2 });
}

function directRealms(t) {
  at(IG, QIN.x, -4.5, QIN.x, 20, t, { y: QIN.top, armR: t > X('ignis-rally', -.2) ? [1.95, .38] : [1.0, .2], elbowR: .25 });
  pillagers.forEach((p, i) => {
    if (i < 4) { torches[i].visible = true; torches[i].userData.light.intensity = 3; }
    go(p, [[X('ignis-rally', .4) + i * .1, QIN.x - 9 + i * 2.2, -1.5, { yaw: N }], [X('ignis-rally', 4) + i * .1, QIN.x - 3 + i * 2.2, -1.5]], t);
  });
  RAV.forEach((r, i) => still(r, QIN.x + 17, 8 + i * 5, N, t, { breathe: t, headPitch: t > X('ignis-rally') ? -.3 : 0 }));

  at(VI, CHU.x, CHU.z, CHU.x + 6, CHU.z + 4, t, { y: CHU.y, armR: t > X('vira-rally', -.2) ? [1.8, .5] : [1.3, .2], elbowR: .3 });
  at(BA, CHU.x - 1.4, CHU.z + 1.2, CHU.x + 6, CHU.z + 4, t, { y: CHU.y, armR: [.85, .35], elbowR: .8, armL: [.85, -.35], elbowL: .8 });
  bogs.forEach((b, i) => at(b, CHU.x - 3 - i * 1.6, CHU.z + (i % 2 ? 1.2 : -1), CHU.x + 6, CHU.z + 4, t, { y: CHU.y }));
  FROGS.forEach((f, i) => still(f, CHU.x + 3 + i * 2.6, CHU.z + 5 + i, Wd + .5, t, { y: G0 - .4 }));
  BOATS.forEach((b, i) => { b.visible = true; b.position.set(CHU.x + 1 + i * 3, G0 - .45 + Math.sin(t * 1.4 + i) * .04, CHU.z + 4); b.rotation.y = .3 * i; });

  const wake = X('florin-shoe', -.4);
  if (t < wake) still(FL, VX - 2.5, VZ - 1.3, S, t, { lie: 'back', y: G0 + .55, armL: [0, -.2], armR: [0, .2] });
  else {
    const u = t - wake;
    go(FL, [[wake, VX - 2.5, VZ - .4], [wake + 1.2, VX, VZ + .6], [wake + 2.4, VX + 1.8, VZ + 1.6], [wake + 3.4, VX + .4, VZ + .4], [wake + 5, VX - 5.4, VZ + .4, { yaw: Wd }]], t, { crouch: 0, armL: [1.8 + Math.sin(u * 10) * .6, -.7], armR: [1.8 - Math.sin(u * 10) * .6, .7], elbowL: .4, elbowR: .4, headYaw: Math.sin(u * 4) * .6 });
    FL.userData.airborne = true;
  }
  BED.userData.quilt.position.y = t < wake ? .5 : .3; BED.userData.quilt.rotation.x = t < wake ? 0 : -.6;

  at(AA, YAN.x, YAN.z, YAN.x, -40, t, { y: YAN.y, armR: t > X('aaron-rally', .2) ? [2.2, .3] : undefined, elbowR: .3 });
  norths.forEach((n, i) => { if (i < 2) { torches[4 + i].visible = true; torches[4 + i].userData.light.intensity = 3; } at(n, YAN.x + (i < 2 ? -2.4 - i * 2 : 2.4 + (i - 2) * 2), YAN.z, YAN.x, -40, t, { y: YAN.y }); });
  WOLVES.forEach((w, i) => still(w, YAN.x - 3 + i * 2, -56 + (i % 2), S, t, { breathe: t, headPitch: -.2 }));

  const split = X('tusker-you', 1.2);
  if (t < split) {
    at(GE, JIN.x - 1.4, JIN.z, JIN.x, -60, t, { y: JIN.y, armR: t > X('george-ride', -.2) ? [2.6, .7] : undefined, elbowR: .2 });
    at(TU, JIN.x + 1.6, JIN.z, JIN.x, -60, t, { y: JIN.y, armL: t > X('tusker-you', -.2) ? [2.6, -.7] : undefined, elbowL: .2, armR: [.9, .2], elbowR: .6, look: t > X('george-ride') ? GE : undefined, lookAmt: .8 });
  } else {
    go(GE, [[split, JIN.x - 1.4, JIN.z], [split + 2.5, JIN.x - 6.5, JIN.z + 2]], t, { y: JIN.y });
    go(TU, [[split, JIN.x + 1.6, JIN.z], [split + 2.5, JIN.x + 6.5, JIN.z + 2]], t, { y: JIN.y });
  }
  wardens.forEach((w, i) => at(w, JIN.x - 6 + i * 2, -69.5, JIN.x, -80, t));
  piglins.forEach((p, i) => at(p, JIN.x + 3 + i * 2, -69.5, JIN.x, -80, t));
}

const RIDE0 = X('n-ride', -3.0);
function directRide(t) {
  ride(RAV[0], IG, [[RIDE0, QIN.x - 4, -34], [RIDE0 + 10, QIN.x + 22, -34, { yaw: E }]], t, { armR: [1.95, .38], elbowR: .25 });
  pillagers.slice(0, 4).forEach((p, i) => { torches[i].visible = true; torches[i].userData.light.intensity = 3; go(p, [[RIDE0 + .6 + i * .3, QIN.x - 7 - i * 1.4, -37 + (i % 2) * 2.4], [RIDE0 + 10.6 + i * .3, QIN.x + 14 - i * 1.4, -37 + (i % 2) * 2.4]], t); });
  STD.qin.visible = true; STD.qin.position.copy(RAV[0].position).add(v(-.6, 1.2, .8));

  BOATS.forEach((b, i) => { b.visible = true; const k = clamp((t - RIDE0) / 12); b.position.set(CHU.x + 2 + i * 2.6 + k * 10, G0 - .45 + Math.sin(t * 1.4 + i) * .05, CHU.z + 6 + k * 3); b.rotation.y = -Math.PI / 2 + .1; });
  bogs.slice(0, 2).forEach((b, i) => { still(b, BOATS[i].position.x, BOATS[i].position.z, E, t, { sit: true, seat: G0 - .2, y: G0 - .45, armL: [1.2 + .5 * Math.sin(t * 3 + i), -.2], armR: [1.2 + .5 * Math.sin(t * 3 + i), .2], elbowL: .6, elbowR: .6 }); });
  FROGS.forEach((f, i) => go(f, [[RIDE0 + i * .4, CHU.x + 1 + i * 3, CHU.z + 9], [RIDE0 + 12 + i * .4, CHU.x + 13 + i * 3, CHU.z + 12]], t, { y: G0 - .05 }));
  STD.chu.visible = true; STD.chu.position.copy(BOATS[0].position).add(v(0, .1, .9));

  SHIPS[2].visible = true;
  const sk = clamp((t - RIDE0) / 14);
  SHIPS[2].position.set(124, G0 - 1.6 + Math.sin(t * .9) * .1, lerp(70, 10, sk));
  SHIPS[2].rotation.set(0, 0, Math.sin(t * .7) * .04);
  at(FL, 124, SHIPS[2].position.z - 4.6, 124, SHIPS[2].position.z - 30, t, { y: SHIPS[2].position.y + 1.3, armR: [2.4, .3], elbowR: .3 });
  FL.userData.airborne = true;

  ride(WOLVES[0], AA, [[RIDE0, 100, -50], [RIDE0 + 10, 54, -50, { yaw: Wd }]], t, { armR: [1.2, .2] }, {});
  WOLVES.slice(1).forEach((w, i) => ride(w, norths[i], [[RIDE0 + .4 + i * .3, 101 + i * 2, -47 + (i % 2) * 3], [RIDE0 + 10.4 + i * .3, 55 + i * 2, -47 + (i % 2) * 3, { yaw: Wd }]], t));

  ride(HORSE, GE, [[RIDE0, -30, -54], [RIDE0 + 12, 30, -54, { yaw: E }]], t, { armR: [1.4 + .5 * Math.sin(t * 4), .3], elbowR: .4, look: TU, lookAmt: .6 });
  ride(HOG, TU, [[RIDE0, -30, -50.6], [RIDE0 + 12, 30, -50.6, { yaw: E }]], t, { armL: [1.4 + .5 * Math.sin(t * 4 + 2), -.3], elbowL: .4, look: GE, lookAmt: .6 });
  STD.jin.visible = true; STD.jin.position.copy(HORSE.position).add(v(-.6, 1.4, .8));
}

const CAMPS = CAMPS0, CHASE = {};
function directPrank(t) {
  const arrive = (who, dx, dz, lag = 0) => [[ARRIVE - 6 + lag, CAMPS[who][0] + dx * 1.4, 124], [ARRIVE + 2 + lag, CAMPS[who][0] + dx, CAMPS[who][1] + dz, { yaw: N }]];
  const chaos0 = X('n-chaos', -.2);
  ride(RAV[0], IG, arrive('qin', 0, 0), t, t > X('ignis-cold', -.3) ? { armR: [1.2, .2] } : {});
  pillagers.slice(0, 4).forEach((p, i) => go(p, arrive('qin', -3 + i * 2, 3.4, .4 + i * .15), t));
  go(VI, arrive('chu', 0, -1, .8), t);
  go(BA, arrive('chu', -1.5, .5, .9), t);
  // frog 0 sits apart, west of the Bog-Benders' camp, where the ravager flattens it (and it peels itself up after)
  if (t < SQUASH) still(FROGS[0], FROG_AT[0], FROG_AT[1], S + .6, t, { y: G0 + .12 * Math.max(0, Math.sin(t * 2.3)), squash: 1 + .06 * Math.sin(t * 9) });
  else { const k = clamp((t - SQUASH) / .1), up = clamp((t - SQUASH - 2.6) / .35); still(FROGS[0], FROG_AT[0], FROG_AT[1], N, t, { y: G0, squash: 1 - .85 * k + .85 * up }); }
  go(FROGS[1], arrive('chu', 2.4, 2, .9), t, { y: G0 });
  // the second ravager comes with the Legion, waits behind it, and charges across the field at the chaos
  { const d = [FROG_AT[0] - RAV_WAIT[0], FROG_AT[1] - RAV_WAIT[1]], n = Math.hypot(...d), u = [d[0] / n, d[1] / n];
    ride(RAV[1], null, [...arrive('qin', RAV_WAIT[0] - CAMPS.qin[0], RAV_WAIT[1] - CAMPS.qin[1], .5), [SQUASH - 2.1, ...RAV_WAIT], [SQUASH, FROG_AT[0] - 1.0 * u[0], FROG_AT[1] - 1.0 * u[1]], [SQUASH + .8, FROG_AT[0] + 1.3 * u[0], FROG_AT[1] + 1.3 * u[1], { yaw: facing(u[0], u[1]) }]], t); }
  bogs.slice(0, 3).forEach((b, i) => go(b, arrive('chu', -2 + i * 2, 4.4, 1 + i * .2), t));

  const down = X('florin-where', -1.4), DIVE = FL_FALL - .45;
  if (t < DIVE) {
    // he gapes at the chaos, then a wolf's dash sends him running, and he trips at the moat's edge
    go(FL, [[ARRIVE - 4, GX + 1.6, 118], [down, GX + 1.6, 88, { yaw: N }], [X('n-chaos', 7.7), GX + 1.6, 88], [DIVE, GX - 7, MOAT_Z + 2.1]], t,
      t < X('n-nobody') ? { lean: .5, armL: [.5, -.2], armR: [.5, .2], elbowL: .2, elbowR: .2, crouch: .15 } : t < X('n-chaos', 7.7) ? { look: t < X('n-chaos', 3) ? K : WOLVES[1], lookAmt: .7 } : { armL: [2.4, -.5], armR: [2.4, .5], elbowL: .3, elbowR: .3 });
  } else {
    // headfirst: pitched over the edge, into the water, legs kicking in the air
    const k = clamp((t - DIVE) / .45), sink = clamp((t - DIVE - .3) / .5);
    still(FL, GX - 7, MOAT_Z + 2.1 - 2.3 * ease(k), N, t, { y: G0 + .7 * ease(k) - .25 * sink + (sink >= 1 ? .05 * Math.sin(t * 3) : 0), fly: 2.85 * ease(k), armL: [3, -.4], armR: [3, .4], elbowL: .1, elbowR: .1, legL: .5 * Math.sin(t * 13) * k, legR: -.5 * Math.sin(t * 13) * k, kneeL: .4, kneeR: .4, crouch: 0 });
    FL.userData.airborne = true;
  }
  mariners.slice(0, 2).forEach((m, i) => go(m, arrive('qi', -1.4 + i * 2.8, 3, .5 + i * .2), t));
  ride(WOLVES[0], AA, arrive('yan', 0, 0, .3), t);
  const chase = (i, wolf, from, t0) => { // a route: from the spot, into the circle, round and round
    const c = [CAMPS.jin[0] - 2, CAMPS.jin[1] - 1], r = 5.5, a0 = Math.atan2(from[1] - c[1], from[0] - c[0]), lead = wolf ? 2 : .8;
    const pts = [[t0, from[0], from[1]]];
    if (wolf && i === 0) pts.push([t0 + 1.1, from[0] - 1.6, from[1] - 3.6]); // round Aaron's wolf, not through it
    for (let u = lead; u < 40; u += .25) { const a = a0 - 1.2 * (u - lead); pts.push([t0 + u, c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    return pts;
  };
  CHASE.w ??= WOLVES.slice(1).map((w, i) => chase(i, true, arrive('yan', -2.4 + i * 2.4, 2.6, .5 + i * .2).at(-1).slice(1), chaos0 + .4));
  CHASE.p ??= piglins.map((p, i) => chase(i, false, arrive('jin', -2 + i * 2, 3, .6 + i * .2).at(-1).slice(1), chaos0));
  WOLVES.slice(1).forEach((w, i) => {
    if (t < chaos0 + .4) go(w, arrive('yan', -2.4 + i * 2.4, 2.6, .5 + i * .2), t);
    else if (CHASE.w) go(w, CHASE.w[i], t);
    else { const u = t - chaos0 - .4, a = u * 1.6 + i * 2.1, r = 4.6; act(w, { x: CAMPS.jin[0] - 2 + Math.cos(a) * r, z: CAMPS.jin[1] + 1 + Math.sin(a) * r, yaw: facing(-Math.sin(a), Math.cos(a)), phase: u * 11 + i, stride: .5, run: 1 }, t); }
  });
  piglins.forEach((p, i) => {
    if (t < chaos0) go(p, arrive('jin', -2 + i * 2, 3, .6 + i * .2), t);
    else if (CHASE.p) go(p, CHASE.p[i], t, { armL: [2.6, -.4], armR: [2.6, .4] });
    else { const u = t - chaos0, a = u * 1.6 + i * 2.1 + .7, r = 4.6; act(p, { x: CAMPS.jin[0] - 2 + Math.cos(a) * r, z: CAMPS.jin[1] + 1 + Math.sin(a) * r, yaw: facing(-Math.sin(a), Math.cos(a)), phase: u * 12 + i, stride: .62, run: 1 }, t, { armL: [2.6, -.4], armR: [2.6, .4] }); }
  });
  ride(HORSE, GE, arrive('jin', -1.4, 0, .1), t);
  ride(HOG, TU, arrive('jin', 1.6, 0, .3), t);


  COCOA[0].visible = true; K.props.cup.visible = true;
  // "sipping cocoa on the gatehouse": the cup to the lips every couple of seconds, a sway, a glance at her
  const sip = (ph) => Math.max(0, Math.sin(t * 2.4 + ph)) ** 2, inNobody = t > X('n-nobody', -.3) && t < XE('n-nobody', .2);
  at(K, GX - .8, BAL_Z, GX - .8, 100, t, inNobody ? { y: WALL_TOP, armL: [1.2 + .9 * sip(0), -.2], elbowL: .5 + 1.4 * sip(0), armR: [.4, .2], headPitch: -.25 * sip(0), headYaw: -.4 * sip(1.5), lean: .04 * Math.sin(t * 1.3), look: SE, lookAmt: .3 * sip(2) } : { y: WALL_TOP, armL: t > X('k-laughed') ? [2.8, -.3] : [1.2, -.2], elbowL: .5, armR: t > X('k-joke', -.2) && t < X('n-chaos') ? [2.4, .4] : t > X('k-laughed') ? [2.8, .3] : [.4, .2], elbowR: .5, lean: t > X('k-joke') && t < X('k-joke', 2) ? -.25 + .1 * Math.sin(t * 14) : 0 });
  if (inNobody) at(SE, GX + .8, BAL_Z - .4, GX + .8, 100, t, { y: WALL_TOP, armR: [1.2 + .9 * sip(2.2), .2], elbowR: .5 + 1.4 * sip(2.2), headPitch: -.25 * sip(2.2), lean: .06 * Math.sin(t * 7) * sip(3.6), headYaw: .35 * sip(3.6) });
  else at(SE, GX + .8, BAL_Z - .4, GX + .8, 100, t, t > X('s-laugh', -.1) && t < X('k-laughed', 1) ? { y: WALL_TOP, lean: .3 + .1 * Math.sin(t * 15), headPitch: -.18, armL: [.45, .3], armR: [.45, -.3], elbowL: 1.7, elbowR: 1.7 } : { y: WALL_TOP, armR: [1.2, .1], elbowR: 1.4 });
  at(VE, GX + 2.6, BAL_Z - .6, GX + 2.6, 100, t, t > X('k-laughed', 1) ? { y: WALL_TOP, lean: .6, armL: [.8, .2], armR: [.8, -.2], elbowL: 1.6, elbowR: 1.6 } : { y: WALL_TOP });
  STD.qin.visible = STD.chu.visible = STD.qi.visible = STD.yan.visible = STD.jin.visible = true;
  for (const [k, [x, z]] of Object.entries(CAMPS)) STD[k].position.set(x + 2.6, G0, z + 4.6);
}

function directAgain(t) {
  // "lit the beacon a second time, and a third": the signal arm thrown up and down, again, again; she claps
  const signal = Math.max(0, Math.sin((t - X('n-again')) * 2.6));
  at(K, GX - .8, BAL_Z, GX - .8, 100, t, { y: WALL_TOP, armR: [1.2 + 1.7 * signal + (t > AGAIN3 ? .3 * Math.sin(t * 8) : 0), .3], elbowR: .2 + .8 * (1 - signal), lean: .12 * signal - .05, headPitch: -.2 * signal });
  const clap = Math.abs(Math.sin(t * 7));
  at(SE, GX + .8, BAL_Z - .4, GX + .8, 100, t, { y: WALL_TOP, armL: [1.3, -.1 - .25 * clap], armR: [1.3, .1 + .25 * clap], elbowL: .9, elbowR: .9, lean: .08 * Math.sin(t * 4) });
  if (t < AGAIN3 - .2) {
    ride(HORSE, GE, [[AGAIN2 - 3, GX + 16, 124], [AGAIN2 + 2, GX + 8, 96, { yaw: N }]], t);
    ride(HOG, TU, [[AGAIN2 - 2.6, GX + 19, 124], [AGAIN2 + 2.4, GX + 11, 97, { yaw: N }]], t);
    go(VI, [[AGAIN2 - 3.4, GX - 12, 124], [AGAIN2 + 1.8, GX - 8, 96, { yaw: N }]], t);
  } else if (t < X('n-nobody-came', -.4)) {
    const turn = X('florin-done', 1.2);
    CARROT.visible = true;
    ride(PIG, FL, [[AGAIN3 - .3, GX + 1, 112], [X('florin-done', -1.2), GX + 1, 92, { yaw: N }], [turn, GX + 1, 92, { yaw: S }], [turn + 4, GX + 1, 106]], t, { armL: [1.5, -.2], elbowL: .4, armR: t > X('florin-done', -.2) && t < turn ? [2.6, .5] : [.9, .2], elbowR: .3 });
  }
  if (t > X('n-nobody-came', -.4)) {
    PE.props.lantern.visible = true;
    const up0 = X('n-nobody-came', -.2), look0 = up0 + 1.6, back0 = up0 + 4.6, sit0 = back0 + 1.4;
    if (t < up0 || t > sit0) at(PE, LX + 2, LZ + 2, LX + 14, LZ + 14, t, { y: TOWER_Y, sit: true, seat: TOWER_Y + .45, headPitch: .3, armR: [1.6, .3], elbowR: 2.2 });
    else go(PE, [[up0, LX + 2, LZ + 2], [look0, LX + 3.1, LZ + 3.0, { yaw: yawTo(LX + 3.1, LZ + 3.0, LX + 14, LZ + 14) }], [back0, LX + 3.1, LZ + 3.0], [sit0, LX + 2, LZ + 2, { yaw: yawTo(LX + 2, LZ + 2, LX + 14, LZ + 14) }]], t,
      t > look0 && t < back0 ? { y: TOWER_Y, armR: [2.3, .4], elbowR: 1.9, headYaw: .5 * Math.sin((t - look0) * 1.4), headPitch: -.05 } : { y: TOWER_Y });
  }
}

function directRift(t) {
  if (t < X('mordrek-oath', -.4) - 1e-3) {
    const show = Math.sin((t - X('n-queen')) * 1.7);
    at(K, TH[0] + .6, TH[1] + 1.2, TH[0] - .6, TH[1] + 1.2, t, { y: DAIS_Y, armR: [1.8 + .6 * Math.abs(show), .2], elbowR: .5, armL: [.8 + .9 * Math.max(0, show), -.4], headYaw: -.4 * show, lean: .05 });
    at(SE, TH[0] - .6, TH[1] + 1.2, TH[0] + .6, TH[1] + 1.2, t, { y: DAIS_Y, lean: .1 + .3 * Math.max(0, Math.sin((t - X('n-queen')) * 1.1)), crouch: .15 * Math.max(0, Math.sin((t - X('n-queen')) * 1.1)), armR: [.9 + .8 * Math.max(0, -show), .3], headYaw: .3 * show });
    go(MA, [[X('n-queen', -.4), TH[0] - 1.0, TH[1] + 5.9], [X('n-queen', 4.6), TH[0] - 3, 12], [X('n-queen', 9.4), TH[0] - 3.4, 18.5, { yaw: S }]], t, { headPitch: .3, armL: [.9, -.1], elbowL: 1.6 });
    guards.slice(4, 6).forEach((g, i) => go(g, [[X('n-queen', -.2), TH[0] - 3.2 + i * 6.4, TH[1] + 4.8], [X('n-queen', 4.8), TH[0] - 4.2 + i * 2.6, 13.2, { yaw: S }]], t));
    return;
  }
  at(MO, DX + 1.6, DZ - 7, DX, DZ, t, t > X('n-door', -.2) && t < OPEN + 2 ? { armR: [2.6, .2], elbowR: .2, lean: -.1 } : { armR: [1.2, .2], elbowR: .4 });
  cultists.forEach((c, i) => at(c, DX - 2.6 + i * 2.6, DZ - 5.5, DX, DZ, t, { armR: [1.9, .2], elbowR: .2 }));
  const out = (i, lag) => [[OPEN + 1.8 + lag, DX + (i % 2 ? 1.2 : -1.2), DZ - .5], [OPEN + 4.8 + lag, DX + [-2.4, 2.4, -5, 5, -8, 8][i], DZ - [3.6, 3.6, 2.6, 2.6, 1.7, 1.7][i], { yaw: N }]]; // out of the door, left and right in turn, fanning out to both sides, the later ones in front
  enders.slice(0, 6).forEach((e, i) => { if (t > OPEN + 1.8 + i * .6) { go(e, out(i, i * .6), t); if (t < OPEN + 2.05 + i * .6) e.userData.poof = true; } });
  if (t > X('void-take', -2.6)) { go(VL, [[X('void-take', -2.6), DX, DZ - .4], [X('void-take', -.3), DX, DZ - 3.6, { yaw: N }]], t, t > X('void-take', 1.4) ? { armR: [2.6, .25], elbowR: .2 } : {}); if (t < X('void-take', -2.35)) VL.userData.poof = true; }
}

// ------------------------------------------------------------------ VII · the siege
// Told like a war epic (film/guides/WAR_ANIMATION.md, FIGHT_SCENES.md, the villager-pillager reference): a silent
// prologue (the horde in the dark, the war horn, the archers draw, "Loose!", the first volley falls), the narration over
// the arrow storm and End-Walkers blinking onto the battlements (one bashed off the wall into the moat), the ram against
// a braced shield wall, the gate bursting, the line broken (two guards thrown), a melee of duels cut wide and close, and
// Bram's last stand against Vex-Ahl: a shield shattered, a counter that only strikes sparks, a throw, Bram rising alone,
// a last charge, the blow that fells him under the arch.
const W0 = X('n-walls');
const HORN = W0 - 7.3, DRAW = W0 - 5.9;
const LOOSE = [W0 - 4.8, W0 - 2.1, W0 + .8, W0 + 3.6, W0 + 6.5, W0 + 9.3, W0 + 12.2, W0 + 15.0];
const RAM0 = XE('n-no-help', .55), RAM_HITS = [0, 1.3, 2.5, 3.6].map(k => RAM0 + k), BURST = RAM0 + 4.7;
const MEL = XE('b-go', .2), NBF = X('n-bram-fell'), LAST = NBF;
const BRAM_DOWN = X('pell-anyone', 1); // Bram leaves the wall for the gate while we are on the beacon
const B_ = BURST, M_ = MEL, N_ = NBF;
const [G7, G8, G9] = [guards[7], guards[8], guards[9]];
const EW = enders; // EW[0..5] the ram crew and the gate; EW[6..9] the front of the horde (EW[6], EW[9] onto the wall)

// the horde: 8 rows of 24 instanced End-Walkers, a corridor left open on the road for the ram
const HORDE_N = 192;
const hordeLane = i => { let l = (i % 24) - 12; if (l >= 0) l += 1; return l; };
const hordeX = i => { const l = hordeLane(i), row = Math.floor(i / 24); return GX + l * 1.55 + Math.sign(l) * 1.2 + (row % 2) * .5 + Math.sin(i * 7.1) * .2; };
const HERO_LANES = { 6: -4, 7: -1, 8: 2, 9: 5 }; // the hero End-Walkers walk in the front row in these lanes
const heroX = l => GX + l * 1.55 + Math.sign(l) * 1.2;
// The charge is a run (the user, comparing episode 2: "the horde should charge at a run, not walk"): the 32 m to the
// moat in RUN_T s, about 4.3 m/s with the start and the stop, a full run for figures 2.3 m tall (cineGait gaitFor: a
// Froude number over 1); the back rows set off a little later. At the moat they mass while the ram works the gate.
const RUN_T = 7.5;
const hordeStart = i => (i % 7) * .12 + Math.floor(i / 24) * .14;
function hordeZ(i, t) {
  const row = Math.floor(i / 24);
  const k1 = ramp((t - CHARGE - hordeStart(i)) / RUN_T, .12, .16), k2 = clamp((t - (W0 + 18) - (i % 5) * .2) / 10);
  return lerp(lerp(132 + row * 2.6, 100 + row * 2.3, k1), 90 + row * 2.1, k2);
}
const hordeMoving = (i, t) => { const s = hordeStart(i); return (t > CHARGE + s && t < CHARGE + s + RUN_T) || (t > W0 + 18 && t < W0 + 28); };

// the volleys: from the archers on the wall, rippled release, flights of 1.6-2.1 s; about a third find a body
const ARCHER_X = [-3, -1, 1, 3, 5, 7, 9, 11, 47, 49, 51, 53, 55, 57, 59, 61].map(x => x + .5);
const HERO_KEYS = x => [[CHARGE, x, 132], [CHARGE + RUN_T, x, 100]];
const AX = ARCHER_X[5], AZ = 77.35, HERO_REL = LOOSE[0] + .05, E7_KEYS = HERO_KEYS(heroX(HERO_LANES[7]));
// the hero arrow flies at 55 m/s (ARCHERY.md: 50-60) to where the running End-Walker will be when it lands
const HERO_FLIGHT = (() => { let f = .85; for (let k = 0; k < 4; k++) f = Math.hypot(walk(EW[7], E7_KEYS)(HERO_REL + f).z - AZ, heroX(HERO_LANES[7]) - (ARCHER_X[5])) / 55; return f; })();
const E7_DIES = HERO_REL + HERO_FLIGHT;
const VOLLEYS = [], HORDE_DEAD = new Map(), ARROW_KILLS = [];
{
  let s = 5; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  LOOSE.forEach((L0, k) => {
    for (let j = 0; j < 30; j++) {
      const t0 = L0 + rnd() * .45, x0 = ARCHER_X[j % ARCHER_X.length] + (rnd() - .5) * .4, flight = 1.6 + rnd() * .5, tl = t0 + flight;
      let to, hit = null;
      if (rnd() < .34) {
        // a body in the first three rows still standing when the arrow lands
        for (let tries = 0; tries < 8 && !hit; tries++) {
          const i = Math.floor(rnd() * 72);
          if (Object.values(HERO_LANES).includes(hordeLane(i)) && i < 24) continue;
          if ((HORDE_DEAD.get(i) ?? Infinity) < tl + .5) continue;
          hit = i; HORDE_DEAD.set(i, tl);
          to = [hordeX(i), G0 + 2.1, hordeZ(i, tl) - .1];
        }
      }
      if (!to) { const z = 100 + rnd() * 22 - (k > 4 ? 6 : 0); to = [GX + (rnd() - .5) * 40, G0, z]; }
      VOLLEYS.push({ t0, from: [x0, WALL_TOP + 2.3, 77.6], to, flight, fire: true, hit, k });
      if (hit !== null) ARROW_KILLS.push({ t: tl, at: to });
    }
  });
  // the hero archer's arrow for the hero in the front row (EW[7]): drawn by itself (HERO_ARROW below)
  const x = heroX(HERO_LANES[7]), tl = E7_DIES;
  const w = walk(EW[7], E7_KEYS)(tl);
  ARROW_KILLS.push({ t: tl, at: [x, G0 + 1.6, w.z] });
  // ARCHERY.md §4b (combined arms): keep archers active during the courtyard melee with fast streaking bolts
  if (CAM_V2) {
    for (let m = 0; m < 16; m++) {
      const t0 = B_ + .9 + m * 1.65;
      const fromX = m % 2 ? GX - 10 + (m % 3) * 1.4 : GX + 10 - (m % 3) * 1.4;
      const toX = GX + (m % 2 ? 2.8 : -2.8) + ((m % 5) - 2) * .6;
      const toZ = 75.5 + (m % 4) * 1.5;
      VOLLEYS.push({ t0, from: [fromX, WALL_TOP + 1.8, 76.6], to: [toX, G0 + 1.1, toZ], flight: .34, fire: m % 3 === 0, hit: null, k: 99, streak: true });
    }
  }
}

// ------------------------------------------------------------------ the hero archer (ARCHERY.md)
// ready, raise and draw (0.5 s), anchor at the cheek (0.6 s, still, eyes down the arrow), release on Bram's "Loose!"
// (the string hand springs back, the bow arm stays), follow-through; then he nocks again with the volleys.
const HERO_TO = (() => { const w = walk(EW[7], E7_KEYS)(E7_DIES); return v(heroX(HERO_LANES[7]), G0 + 1.55, w.z - .15); })();
const HERO_CHIN = v(AX, WALL_TOP + 1.52, AZ);
const HERO_DIR = HERO_TO.clone().sub(HERO_CHIN).normalize(), HERO_RIGHT = new T.Vector3().crossVectors(HERO_DIR, v(0, 1, 0)).normalize();
const HERO_FROM = HERO_CHIN.clone().addScaledVector(HERO_DIR, .12);
const heroArrowAt = t => { const k = clamp((t - HERO_REL) / HERO_FLIGHT), u = k * HERO_FLIGHT; const p = HERO_FROM.clone().lerp(HERO_TO, k); p.y += 4.9 * u * (HERO_FLIGHT - u); return p; };
const heroArrowVel = t => { const u = clamp((t - HERO_REL) / HERO_FLIGHT) * HERO_FLIGHT; return HERO_TO.clone().sub(HERO_FROM).divideScalar(HERO_FLIGHT).add(v(0, 4.9 * (HERO_FLIGHT - 2 * u), 0)); };
const HERO_ARROW = new T.Group(); scene.add(HERO_ARROW);
part(HERO_ARROW, [.035, .035, .82], [0, 0, 0], '#5a3a1e'); part(HERO_ARROW, [.06, .06, .1], [0, 0, .44], '#9aa0a8'); part(HERO_ARROW, [.14, .015, .16], [0, 0, -.34], '#f2f2f2'); part(HERO_ARROW, [.015, .14, .16], [0, 0, -.34], '#e04040');
{ const flame = new T.Mesh(new T.BoxGeometry(.11, .11, .24), new T.MeshBasicMaterial({ color: new T.Color(1.6, .55, .12) })); flame.position.z = .5; HERO_ARROW.add(flame); } // a fire arrow, as the volleys
HERO_ARROW.scale.setScalar(1.35); HERO_ARROW.visible = false;
function directArcher(t) {
  const on = t < BRAM_DOWN + 30;
  ARCHER.visible = on; if (!on) { HERO_ARROW.visible = false; return; }
  // the nearest release: the hero's own, then each volley's
  const rels = [HERO_REL, ...LOOSE.slice(1).map(L => L + .05)], rel = rels.map(r => t - r).filter(d => d > -1.7).sort((a, b) => Math.abs(a) - Math.abs(b))[0] ?? -9;
  const raise = ease(clamp((rel + 1.6) / .5)), draw = ease(clamp((rel + 1.1) / .5)), snap = rel >= 0 ? ease(clamp(rel / .12)) : 0, lower = rel > .6 ? ease(clamp((rel - .6) / .4)) : 0;
  const tremor = rel > -.6 && rel < 0 ? Math.sin(t * 19) * .004 : 0;
  const bowPt = HERO_CHIN.clone().addScaledVector(HERO_DIR, .6).add(v(0, -.06 - .5 * (1 - raise) - .4 * lower, 0)).addScaledVector(HERO_RIGHT, -.12);
  const nock = bowPt.clone().addScaledVector(HERO_DIR, -.1), anchor = HERO_CHIN.clone().addScaledVector(HERO_RIGHT, .1).add(v(0, -.04 + tremor, 0));
  const back = anchor.clone().addScaledVector(HERO_DIR, -.22).addScaledVector(HERO_RIGHT, .16);
  const strPt = rel < 0 ? nock.clone().lerp(anchor, draw) : anchor.clone().lerp(back, snap).lerp(nock, lower);
  const yaw = yawTo(AX, AZ, HERO_TO.x, HERO_TO.z);
  // arm angles, not IK (IK twisted the guard's chest and rolled his head): bow arm out along the arrow, string hand
  // drawn back to the cheek, springing back past the ear on the release
  const aim = -Math.asin(HERO_DIR.y);
  still(ARCHER, AX, AZ, yaw, t, { y: WALL_TOP, armL: [lerp(.3, 1.57 - aim, raise) - .5 * lower, -.12], elbowL: .05, armR: [lerp(.4, 1.55 - aim, raise) - .4 * lower, lerp(.1, .55, draw) + .25 * snap], elbowR: rel < 0 ? lerp(.4, 2.35, draw) : lerp(2.35, 1.2, snap), twist: .22 * draw * (1 - snap * .5), legL: .3, legR: -.28, kneeL: .15, lean: .06, headPitch: .1 * raise });
  if (rel > -1.2 && rel < 0) ARCHER.userData.faceOverride = { ...(EXPRESSIONS.strain ?? {}), gazeX: 0, gazeY: -.2 };
  // the arrow: not shown before the release, then on its flat arc, then in the walker's chest until he falls
  const u = t - HERO_REL;
  if (u < 0 || t > E7_DIES + 1.25) { HERO_ARROW.visible = false; return; }
  HERO_ARROW.visible = true;
  if (u <= HERO_FLIGHT) {
    if (HERO_ARROW.parent !== scene) scene.add(HERO_ARROW);
    HERO_ARROW.position.copy(heroArrowAt(t)); HERO_ARROW.quaternion.setFromUnitVectors(v(0, 0, 1), heroArrowVel(t).normalize());
  } else {
    const chest = EW[7].chest ?? EW[7];
    if (HERO_ARROW.parent !== chest) chest.add(HERO_ARROW);
    HERO_ARROW.position.set(.06, .08, .3); HERO_ARROW.rotation.set(.25, Math.PI, .1);
  }
}

// ------------------------------------------------------------------ the melee, as data (brokenBattle.js)
const [g0, g1, g2, g3, g4, g5, g6] = guards;
const BLOWS = [
  // on the wall: EW[6] bashed off into the moat, EW[9] cut down and thrown after it
  { t: W0 + 4.0, by: EW[6], to: G7, move: 'chop', res: 'block' },
  { t: W0 + 4.7, by: G7, to: EW[6], move: 'bash', res: 'launch', kb: 2, h: 1.2, wall: true },
  { t: W0 + 7.3, by: G8, to: EW[9], move: 'slash', res: 'parry' },
  { t: W0 + 8.1, by: EW[9], to: G8, move: 'chop', res: 'block' },
  { t: W0 + 8.9, by: G8, to: EW[9], move: 'thrust', res: 'launch', kb: 2, h: 1.2, wall: true },
  // the gate bursts: the first rank meets them
  { t: B_ + .75, by: EW[0], to: g0, move: 'chop', res: 'block' },
  { t: B_ + .75, by: EW[1], to: g1, move: 'chop', res: 'launch', kb: 4.2, h: 1.5, side: -.32 },
  { t: B_ + .78, by: EW[2], to: g2, move: 'chop', res: 'launch', kb: 4.2, h: 1.5, side: .32 },
  { t: B_ + .8, by: EW[3], to: g3, move: 'slash', res: 'block' },
  // g0 v E0
  { t: B_ + 1.7, by: g0, to: EW[0], move: 'slash', res: 'parry' },
  { t: B_ + 2.5, by: EW[0], to: g0, move: 'slash', res: 'block' },
  { t: B_ + 3.3, by: g0, to: EW[0], move: 'thrust', res: 'hit' },
  { t: B_ + 4.1, by: EW[0], to: g0, move: 'chop', res: 'parry' },
  { t: B_ + 5.0, by: g0, to: EW[0], move: 'thrust', res: 'kill' },
  // g3 v E3
  { t: B_ + 1.7, by: g3, to: EW[3], move: 'thrust', res: 'parry' },
  { t: B_ + 2.6, by: EW[3], to: g3, move: 'chop', res: 'block' },
  { t: B_ + 3.5, by: g3, to: EW[3], move: 'slash', res: 'parry' },
  { t: B_ + 4.4, by: EW[3], to: g3, move: 'slash', res: 'hit' },
  { t: B_ + 5.3, by: g3, to: EW[3], move: 'thrust', res: 'parry' },
  { t: B_ + 6.2, by: EW[3], to: g3, move: 'chop', res: 'kill' },
  // g4 v E1
  { t: B_ + 2.0, by: EW[1], to: g4, move: 'chop', res: 'block' },
  { t: B_ + 2.9, by: g4, to: EW[1], move: 'slash', res: 'parry' },
  { t: B_ + 3.8, by: EW[1], to: g4, move: 'slash', res: 'hit' },
  { t: B_ + 4.7, by: g4, to: EW[1], move: 'bash', res: 'hit' },
  { t: B_ + 5.6, by: EW[1], to: g4, move: 'chop', res: 'kill' },
  // g5 v E2
  { t: B_ + 2.05, by: EW[2], to: g5, move: 'slash', res: 'block' },
  { t: B_ + 2.95, by: g5, to: EW[2], move: 'thrust', res: 'parry' },
  { t: B_ + 3.85, by: EW[2], to: g5, move: 'chop', res: 'block' },
  { t: B_ + 4.75, by: g5, to: EW[2], move: 'thrust', res: 'kill' },
  // g6 v E5, then v E3
  { t: B_ + 2.4, by: EW[5], to: g6, move: 'chop', res: 'block' },
  { t: B_ + 3.4, by: g6, to: EW[5], move: 'thrust', res: 'hit' },
  { t: B_ + 4.4, by: EW[5], to: g6, move: 'slash', res: 'parry' },
  { t: B_ + 5.6, by: g6, to: EW[5], move: 'thrust', res: 'kill' },
  { t: M_ + .3, by: g6, to: EW[3], move: 'thrust', res: 'parry' },
  { t: M_ + 1.2, by: EW[3], to: g6, move: 'slash', res: 'hit' },
  { t: M_ + 2.1, by: g6, to: EW[3], move: 'bash', res: 'hit' },
  { t: M_ + 3.0, by: EW[3], to: g6, move: 'chop', res: 'kill' },
  // Bram v E4 (he shouts "Run!" in the middle of it), then v E1
  { t: B_ + 2.0, by: EW[4], to: BR, move: 'chop', res: 'block' },
  { t: B_ + 2.8, by: BR, to: EW[4], move: 'slash', res: 'parry' },
  { t: B_ + 3.6, by: BR, to: EW[4], move: 'bash', res: 'hit' },
  { t: B_ + 5.0, by: EW[4], to: BR, move: 'chop', res: 'block' },
  { t: B_ + 6.0, by: EW[4], to: BR, move: 'slash', res: 'parry' },
  { t: B_ + 6.8, by: BR, to: EW[4], move: 'thrust', res: 'kill' },
  { t: M_ + .8, by: EW[1], to: BR, move: 'slash', res: 'parry' },
  { t: M_ + 1.7, by: BR, to: EW[1], move: 'chop', res: 'kill' },
  // Vex-Ahl: one sweep throws the last two guards; then Bram alone
  { t: M_ + 6.0, by: VL, to: g0, move: 'sweep', res: 'launch', kb: 4.2, h: 1.6, side: -.3 },
  { t: CAM_V2 ? M_ + 6.0 : M_ + 6.04, by: VL, to: g5, move: 'sweep', res: 'launch', kb: 4.2, h: 1.6, side: .3, silent: true },
  { t: M_ + 7.6, by: VL, to: BR, move: 'overhead', res: 'shatter' },
  { t: M_ + 8.9, by: BR, to: VL, move: 'slash', res: 'shrug' },
  { t: M_ + 9.9, by: VL, to: BR, move: 'sweep', res: 'launch', kb: 3.4, h: 1.3, side: .1, rise: 1.5 },
  { t: N_ + 3.4, by: BR, to: VL, move: 'chop', res: 'parry', ...(CAM_V2 ? { hold: .45 } : {}) },
  { t: N_ + 4.5, by: BR, to: VL, move: 'slash', res: 'parry', ...(CAM_V2 ? { hold: .48 } : {}) },
  { t: N_ + 5.8, by: VL, to: BR, move: 'thrust', res: 'kill' },
].map(b => ({ ...b, by: b.by.name, to: b.to.name }));
const BAT = createBattle(BLOWS);
const ACT = Object.fromEntries(cast.map(a => [a.name, a]));

// each fighter's plan: segments in time order. hold: stand and fight at `at` (facing `foe`, an actor or a point);
// move: walk or run along `keys` with the gait; ram: push the ram at an offset from it; blink: an End-Walker's jump
// (a hold that starts somewhere else, with the flash). `at: 'rest'` = wherever the last segment left the fighter.
const SW = { g0: [GX - 2.7, 73.2], g1: [GX - .8, 73.4], g2: [GX + .8, 73.4], g3: [GX + 3.0, 73.4], g4: [GX - 1.6, 71.6], g5: [GX + 1.6, 71.6], g6: [GX + 4.5, 70.7] };
const GATE = [GX, 80];
const hold = (t0, at, foe, o = {}) => ({ t0, at, foe, ...o });
const move = (t0, keys, o = {}) => ({ t0, keys, ...o });
const VL_IN = M_ + 4.4;
const PLAN = {
  [g0.name]: [hold(-1e9, SW.g0, GATE, { brace: true }), hold(B_ + .3, SW.g0, EW[0]), hold(B_ + 5.6, 'rest', GATE),
    move(M_ + 4.9, [[M_ + 4.9, 'rest'], [M_ + 5.6, GX - 1.15, 74.7]], { run: true }), hold(M_ + 5.6, [GX - 1.15, 74.7], VL)],
  [g1.name]: [hold(-1e9, SW.g1, GATE, { brace: true }), hold(B_ + .3, SW.g1, EW[1])],
  [g2.name]: [hold(-1e9, SW.g2, GATE, { brace: true }), hold(B_ + .3, SW.g2, EW[2])],
  [g3.name]: [hold(-1e9, SW.g3, GATE, { brace: true }), hold(B_ + .3, SW.g3, EW[3])],
  [g4.name]: [hold(-1e9, SW.g4, GATE, { brace: true }), hold(B_ + 1.4, SW.g4, EW[1])],
  [g5.name]: [hold(-1e9, SW.g5, GATE, { brace: true }), hold(B_ + 1.4, SW.g5, EW[2]), hold(B_ + 5.4, 'rest', GATE),
    move(M_ + 4.95, [[M_ + 4.95, 'rest'], [M_ + 5.65, GX + 1.15, 74.7]], { run: true }), hold(M_ + 5.65, [GX + 1.15, 74.7], VL)],
  [g6.name]: [hold(-1e9, SW.g6, GATE, { brace: true }), hold(B_ + 1.8, SW.g6, EW[5]), hold(B_ + 6.4, 'rest', EW[3])],
  [BR.name]: [hold(-1e9, [GX, 71.0], GATE, { brace: true }), move(B_ + .9, [[B_ + .9, GX, 71.0], [B_ + 1.7, GX, 72.4]]), hold(B_ + 1.7, [GX, 72.4], EW[4]),
    hold(B_ + 7.1, 'rest', EW[1]), hold(M_ + 2.4, 'rest', GATE),
    move(M_ + 6.3, [[M_ + 6.3, 'rest'], [M_ + 7.0, GX, 74.8]], { run: true }), hold(M_ + 7.0, [GX, 74.8], VL),
    move(M_ + 8.25, [[M_ + 8.25, 'rest'], [M_ + 8.55, GX, 74.35]]), hold(M_ + 8.55, [GX, 74.35], VL),
    move(N_ + 1.2, [[N_ + 1.2, 'rest'], [N_ + 2.7, GX + .1, 75.0]], { run: true }), hold(N_ + 2.7, [GX + .1, 75.0], VL)],
  [VL.name]: CAM_V2
    ? [hold(VL_IN, [GX, 78.6], [GX, 70], { blink: true }), move(VL_IN + .35, [[VL_IN + .35, GX, 78.6], [VL_IN + 1.2, GX, 76.4]]), hold(VL_IN + 1.2, [GX, 76.4], BR)]
    : [hold(VL_IN, [GX, 78.6], [GX, 70], { blink: true }), move(VL_IN + .5, [[VL_IN + .5, GX, 78.6], [VL_IN + 1.7, GX, 76.4]]), hold(VL_IN + 1.7, [GX, 76.4], BR)],
  [EW[0].name]: [{ t0: -1e9, ram: [-1.3, -.9] }, hold(B_ + .3, [GX - 2.7, 74.7], g0, { blink: true })],
  [EW[1].name]: [{ t0: -1e9, ram: [1.3, -.9] }, hold(B_ + .3, [GX - .8, 74.9], g1, { blink: true }),
    move(B_ + 1.0, [[B_ + 1.0, GX - .8, 74.9], [B_ + 1.6, GX - 1.6, 73.1]], { run: true }), hold(B_ + 1.6, [GX - 1.6, 73.1], g4),
    move(B_ + 6.4, [[B_ + 6.4, 'rest'], [B_ + 7.2, GX - .85, 73.8]]), hold(B_ + 7.2, [GX - .85, 73.8], BR)],
  [EW[2].name]: [{ t0: -1e9, ram: [-1.3, 1.3] }, hold(B_ + .3, [GX + .8, 74.9], g2, { blink: true }),
    move(B_ + 1.0, [[B_ + 1.0, GX + .8, 74.9], [B_ + 1.6, GX + 1.6, 73.1]], { run: true }), hold(B_ + 1.6, [GX + 1.6, 73.1], g5)],
  [EW[3].name]: [{ t0: -1e9, ram: [1.3, 1.3] }, hold(B_ + .3, [GX + 3.0, 74.9], g3, { blink: true }),
    move(B_ + 6.7, [[B_ + 6.7, 'rest'], [B_ + 7.4, GX + 4.2, 72.6]]), hold(B_ + 7.4, [GX + 4.2, 72.6], g6),
    move(M_ + 3.7, [[M_ + 3.7, 'rest'], [M_ + 4.6, CAM_V2 ? GX + 5.2 : GX + 3.5, CAM_V2 ? 75.8 : 74.3]]), hold(M_ + 4.6, [CAM_V2 ? GX + 5.2 : GX + 3.5, CAM_V2 ? 75.8 : 74.3], [GX, 74.5])],
  [EW[4].name]: [{ t0: -1e9, ram: [-.9, 3.2] }, hold(B_ + 1.2, [GX, 73.9], BR, { blink: true })],
  [EW[5].name]: [{ t0: -1e9, ram: [.9, 3.2] }, hold(B_ + 1.4, [GX + 5.7, 72.0], g6, { blink: true })],
  [EW[8].name]: [hold(VL_IN + .2, [CAM_V2 ? GX - 5.2 : GX - 3.5, CAM_V2 ? 75.8 : 74.3], [GX, 74.5], { blink: true })],
};
// the wall fighters
PLAN[G7.name] = [hold(-1e9, [17.5, 76.55], [17.5, 90], { y: WALL_TOP }), hold(W0 + 3.5, [17.5, 76.55], EW[6], { y: WALL_TOP })];
PLAN[G8.name] = [hold(-1e9, [41.5, 76.55], [41.5, 90], { y: WALL_TOP }), hold(W0 + 6.5, [41.5, 76.55], EW[9], { y: WALL_TOP })];
PLAN[EW[6].name] = [hold(W0 + 3.4, [17.5, 78.15], G7, { y: WALL_TOP, blink: true })];
PLAN[EW[9].name] = [hold(W0 + 6.4, [41.5, 78.15], G8, { y: WALL_TOP, blink: true })];

const ramZ = t => lerp(97, 81.05, ease(clamp((t - (RAM0 - 4)) / 3.6)));
const ramSwing = t => RAM_HITS.reduce((a, h) => { const u = t - h; return u > -.9 && u < .35 ? (u < 0 ? .95 * Math.sin(clamp(-u / .9) * Math.PI / 2) : -.12 * (1 - u / .35)) : a; }, 0);
const segAt = (name, t) => { const P = PLAN[name]; let k = -1; for (let i = 0; i < P.length; i++) if (t >= P[i].t0) k = i; return k; };
const restMemo = new Map();
/** Where a fighter stands at time t (x, z), without the blow's lunge (used for facing and as the end of a segment). */
function basePos(name, t, k = segAt(name, t)) {
  if (k < 0) return null;
  const s = PLAN[name][k];
  if (s.ram) return [GX + s.ram[0], ramZ(t) + s.ram[1]];
  if (s.keys) { const w = walk(ACT[name], resolveKeys(name, k))(t); return [w.x, w.z]; }
  if (s.at === 'rest') return restOf(name, k);
  return s.at;
}
function restOf(name, k) {
  const key = name + k;
  if (!restMemo.has(key)) { restMemo.set(key, null); const p = fighterPlace(name, PLAN[name][k].t0 - 1e-3, k - 1); restMemo.set(key, [p.x, p.z]); }
  return restMemo.get(key);
}
const keysMemo = new Map();
function resolveKeys(name, k) {
  const key = name + k;
  if (!keysMemo.has(key)) keysMemo.set(key, PLAN[name][k].keys.map(([t, x, z]) => x === 'rest' ? [t, ...restOf(name, k)] : [t, x, z]));
  return keysMemo.get(key);
}
const foePos = (foe, t) => Array.isArray(foe) ? foe : (basePos(foe.name, t) ?? [foe.position.x, foe.position.z]);
function yawOfSeg(name, t, k) {
  const s = PLAN[name][k], p = basePos(name, t, k);
  if (!s.foe) return S;
  const f = foePos(s.foe, t);
  return yawTo(p[0], p[1], f[0], f[1]);
}
const angLerp = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
/** The fighter's place and pose at t (k: force a segment). */
function fighterPlace(name, t, k = segAt(name, t)) {
  const s = PLAN[name][k];
  if (s.keys || s.ram) return { x: basePos(name, t, k)[0], z: basePos(name, t, k)[1], s, k };
  const st = BAT.state(name, t, s.t0);
  let yaw = st.fate?.kind === 'dead' ? yawOfSeg(name, st.fate.t0, k) : yawOfSeg(name, t, k);
  if (k > 0 && !s.blink && !st.fate && t - s.t0 < .35) yaw = angLerp(PLAN[name][k - 1].keys ? yaw : yawOfSeg(name, s.t0 - 1e-3, k - 1), yaw, ease((t - s.t0) / .35));
  const f = [-Math.sin(yaw), -Math.cos(yaw)], r = [Math.cos(yaw), -Math.sin(yaw)];
  const [x0, z0] = basePos(name, t, k);
  let x = x0 + f[0] * (st.lunge - st.push), z = z0 + f[1] * (st.lunge - st.push), up = 0;
  const L = st.launched && st.launched.t >= s.t0 ? st.launched : null;
  if (L) {
    const s0 = BAT.state(name, L.t - 1e-4, s.t0), y0 = yawOfSeg(name, L.t, k), f0 = [-Math.sin(y0), -Math.cos(y0)], r0 = [Math.cos(y0), -Math.sin(y0)];
    const bx = x0 + f0[0] * (s0.lunge - s0.push), bz = z0 + f0[1] * (s0.lunge - s0.push), u = t - L.t;
    if (L.wall) { // off the battlements, over the parapet, down into the moat
      const T0 = 1.82, uu = Math.min(u, T0);
      return { x: bx, z: bz + 1.6 * uu, y: WALL_TOP + 3.2 * uu - 4.9 * uu * uu, yaw: y0, q: { ...BAT.fatePose({ kind: 'flying', k: Math.min(.3, u / 1.2) }), airborne: true, skid: true }, s, k, st, L, sunk: u > T0 - .05, splash: L.t + T0 };
    }
    const [back, side, h] = BAT.launchOffset(L, u);
    x = bx - f0[0] * back + r0[0] * side; z = bz - f0[1] * back + r0[1] * side; up = h; yaw = y0;
  }
  return { x, z, up, yaw, st, s, k, L };
}

/** SWORD_FIGHT.md + RIG_ANIMATION.md: authentic +Y Minecraft sword wristR, zero-clip handL shield wristL, clavicle shrug & BVH cleaves. */
const HERO_BVH_BLOWS = new Set([B_ + 6.0, M_ + 1.7, M_ + 7.6, M_ + 8.9, N_ + 3.4, N_ + 4.5, N_ + 5.8].map(x => Math.round(x * 100)));
function rigBattlePose(a, q, st, tb) {
  if (!RIG_V2 || !st || st.fate?.kind === 'dead' || st.fate?.kind === 'flying' || st.fate?.kind === 'down') return q;
  const out = { ...q, autoShrug: true };
  const hasMcSword = Boolean(a.props?.sword?.userData?.mcSword);
  const hasMcShield = Boolean(a.props?.shield?.userData?.mcShield && a.props.shield.visible);
  const hasSpear = Boolean(a.props?.spear);
  const hasSword = Boolean(a.props?.sword);

  // 1. Right-hand weapon wrist articulation (SWORD_FIGHT.md §3: +Y Minecraft swords need negative wristR [-1.35..-2.15])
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
  } else if (hasSword) {
    out.wristR = [-.18, 0, -.08];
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
      // Idle/active shield guard: upright plank facing threat, never tilted flat or cutting into arm
      out.armL = [1.18, -.35]; out.elbowL = 1.12; out.wristL = [-.72, .22, -.18];
    }
  }

  if (st.reacting) {
    const r = st.reacting.res;
    if (r === 'parry') { out.wristR = hasMcSword ? [-1.68, -.35, .38] : [-.48, -.35, .36]; out.shrugR = .05; }
    else if (!hasMcShield && (r === 'block' || r === 'shatter')) { out.wristL = [.28, .18, -.22]; out.shrugL = .06; }
  }
  // 3. BVH motion-capture retargeting on Bram's & Vex-Ahl's hero sword cleaves (peaking at exact contact u = 0)
  if (CLEAVE_BVH && st.active && (a === BR || a === VL) && HERO_BVH_BLOWS.has(Math.round(st.active.t * 100))) {
    const u = tb - st.active.t;
    const dur = CLEAVE_BVH.duration || 1.6;
    const bvhT = clamp((.62 + u / (dur * .72)) * dur, 0, dur);
    const w = clamp(1 - Math.abs(u) / .52);
    const k = ease(w) * (st.active.move === 'overhead' ? .38 : .52);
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
      // Re-lock head onto opponent after BVH torso twist blend
      out.headYaw = clamp(-((out.turn ?? 0) + (out.twist ?? 0)), -1.15, 1.15);
    }
  }
  return out;
}

/** Pose every fighter of the siege at time t (tf: the time the bodies are frozen at, for the hit-stop). */
function directMelee(t, tf) {
  const ramCrewIdx = Object.fromEntries(EW.slice(0, 6).map((e, i) => [e.name, i]));
  for (const name of Object.keys(PLAN)) {
    const k = segAt(name, t); if (k < 0) continue;
    if (name === BR.name && t < BRAM_DOWN) continue; // still on the wall
    const a = ACT[name], s = PLAN[name][k];
    if (s.keys) { go(a, resolveKeys(name, k), t); continue; }
    if (s.ram) {
      if (t < RAM0 - 4.2) continue;
      if (RIG_V2 && a.props?.sword) a.props.sword.visible = false; // bare IK hands grip ram log pegs
      const [x, z] = basePos(name, t, k), sw = ramSwing(t), heave = t > RAM0 - .5;
      if (t < RAM0 - .4) { go(a, [[RAM0 - 4, x, 97 + s.ram[1]], [RAM0 - .4, x, 81.05 + s.ram[1]]], t, { armL: [1.4, .1], armR: [1.4, -.1], elbowL: .6, elbowR: .6, lean: .3 }); continue; }
      const idx = ramCrewIdx[name];
      const grip = RIG_V2 && RAM.userData.grips?.[idx];
      const ik = grip ? (s.ram[0] < 0 ? { ikR: grip, poleR: [.35, -.35, .85], wristR: [-.35, 0, .15], shrugR: .05 * Math.max(0, -sw) } : { ikL: grip, poleL: [-.35, -.35, .85], wristL: [-.35, 0, -.15], shrugL: .05 * Math.max(0, -sw) }) : {};
      still(a, x, z - sw * .45, N, t, { armL: [1.45, .05], armR: [1.45, -.05], elbowL: .5 - sw * .3, elbowR: .5 - sw * .3, lean: heave ? .25 - sw * .45 : .25, legL: .45, kneeL: .4, legR: -.4, crouch: .12, shuffle: true, autoShrug: RIG_V2, ...ik });
      continue;
    }
    const tb = CAM_V2 ? bodyTime(name, t) : tf;
    const P = fighterPlace(name, tb, k);
    if (P.sunk) continue; // under the water
    let q = rigBattlePose(a, { ...P.st.pose, shuffle: true }, P.st, tb);
    const fate = BAT.fatePose(P.st.fate, { crumple: name.startsWith('ender') });
    if (P.L?.wall) q = P.q;
    else if (fate) q = { ...q, ...fate };
    if (s.brace && t < B_ + .3) {
      q = { ...q, ...(RIG_V2 ? { armL: [1.30, -.30], elbowL: 1.05, wristL: [-.78, .20, -.15], wristR: [-1.42, .08, -.12], shrugL: .05 } : { armL: [1.6, -.08], elbowL: 1.35 }), crouch: .26, lean: .28, legL: .55, kneeL: .5, legR: -.5, kneeR: .2, headPitch: .1 };
    }
    if (s.brace && t > RAM0 - .2 && t < B_ + .3) { const kick = RAM_HITS.reduce((m, h) => Math.max(m, Math.max(0, 1 - Math.abs(t - h - .05) * 5)), 0); q.lean -= kick * .2; q.headPitch = -kick * .25; }
    const y = s.y ?? G(P.x, P.z);
    if (a === BR && t > X('b-go', -.2) && t < XE('b-go', .2)) { q.look = K; q.lookAmt = .6; }
    const poseOpts = { ...q, y: (P.y ?? y) + (P.up ?? 0), skid: q.skid || !!P.L || (s.blink && t - s.t0 < .3) || BAT.blows.some(b => (b.by === name || b.to === name) && t > b.t - .2 && t < b.t + .6) };
    // Pass hit-stop time tb to still() under CAM_V2 so breathing freezes cleanly with the body during 3-frame hit-stops
    still(a, P.x, P.z, P.yaw ?? P.L?.yaw, CAM_V2 ? tb : t, poseOpts);
    // Two-handed greatsword IK: Vex-Ahl locks left hand onto sword pommel during overhead shield-shatter (RIG_ANIMATION.md §2)
    if (RIG_V2 && a === VL && P.st?.active?.move === 'overhead' && VL.props?.sword?.userData?.pommelGrip) {
      VL.updateMatrixWorld(true);
      still(VL, P.x, P.z, P.yaw ?? P.L?.yaw, tb, { ...poseOpts, ikL: VL.props.sword.userData.pommelGrip, poleL: [-.3, -.2, .9], wristL: [-.3, .2, 0] });
    }
    if (q.airborne || P.L) a.userData.airborne = true;
    // the blade's smear along a fast swing, and the face + live eye gaze of a fighter in the exchange
    if (P.st?.smear) SMEARS.show(a, P.st.smear, { scale: .82 });
    if (P.st && (P.st.active || P.st.reacting || P.st.binding || P.st.fate)) {
      const exprName = combatExpression(P.st);
      if (RIG_V2) {
        const foeObj = (a === BR && t > X('b-go', -.2) && t < XE('b-go', .2)) ? K : (s.foe && !Array.isArray(s.foe) ? s.foe : null);
        const [gazeX, gazeY] = foeObj?.head ? gazeForTarget(a, foeObj.head) : [0, 0];
        a.userData.faceOverride = { ...(EXPRESSIONS[exprName] ?? {}), gazeX, gazeY };
      } else {
        a.userData.faceOverride = exprName;
      }
    }
    if (P.splash && t > P.splash - .35) a.userData.poof = true; // going under in the moat's splash
    // End-Walkers dissolve 1.4 s after they fall
    if (a.name.startsWith('ender') && P.st.fate?.kind === 'dead' && P.st.fate.u > 1.4) a.visible = false;
    if (a.props.aura && s.blink) { const d = t - s.t0; a.props.aura.visible = d < .4; }
    if (s.blink && Math.abs(t - s.t0) < .2) a.userData.poof = true;
    if (a.name.startsWith('ender') && P.st.fate?.kind === 'dead' && Math.abs(P.st.fate.u - 1.4) < .2) a.userData.poof = true;
  }
}

function directSiege(t) {
  const tf = hitstop(t);
  // the king on the balcony; he runs when Bram tells him to
  if (t < X('b-go', 1)) at(K, GX - .8, BAL_Z, GX - .8, 110, t, { y: WALL_TOP, armR: t > X('k-help', -.2) && t < XE('k-help') ? [2.6, .4] : [1.4, .3], elbowR: .4, armL: [1.4, -.3], elbowL: .4, lean: -.1, ...(RIG_V2 ? { autoShrug: true } : {}) });
  else go(K, [[X('b-go', 1), GX - .8, BAL_Z], [X('b-go', 4.6), GX - 3.6, BAL_Z - .8]], t, { y: WALL_TOP });
  // Bram on the wall commands the first volley, then goes down to the gate
  if (t < BRAM_DOWN) {
    const raise = clamp((t - HORN - .3) / .5), drop = clamp((t - LOOSE[0] + .08) / .12);
    at(BR, GX + 2.6, BAL_Z - .55, GX + 2.6, 110, t, { y: WALL_TOP, armR: [lerp(lerp(.6, 3.0, ease(raise)), 1.2, drop), .15], elbowR: .15, armL: [.4, -.2], lean: .05 - .15 * drop, headPitch: -.1, ...(RIG_V2 ? { autoShrug: true, wristR: [lerp(.25, -.45, drop), 0, -.12], shrugR: .06 * ease(raise) } : {}) });
  }
  // Animated glTF 2.0 Siege Ballista + Praetorian operator with two-bone arm IK & eye gaze (RIG_ANIMATION.md §4)
  if (t < BRAM_DOWN + 30) {
    if (BALLISTA) {
      BALLISTA.root.visible = true;
      if (G9.props.sword) G9.props.sword.visible = false;
      if (G9.props.shield) G9.props.shield.visible = false;
      BALLISTA.update(t); // update prop BEFORE actor IK!
      const leverGrip = BALLISTA.findBone('LeverGrip');
      const launchArm = BALLISTA.findBone('LaunchArm');
      const pullCrouch = Math.max(0, -Math.sin((t * .72 / 2.0) * Math.PI * 2) * .14);
      still(G9, 13.75, 76.45, -1.15, t, {
        y: WALL_TOP, crouch: pullCrouch, legL: -.22, legR: .28, kneeL: .22, kneeR: .36,
        twist: .16, armL: [.48, -.22], elbowL: .75, shrugR: .07, autoShrug: true,
        ikR: leverGrip, wristR: [-.45, 0, .2],
      });
      if (launchArm) {
        const [gx, gy] = gazeForTarget(G9, launchArm);
        G9.userData.faceOverride = { ...EXPRESSIONS.strain, gazeX: gx, gazeY: gy };
      }
    } else {
      const rel = LOOSE.map(L => t - (L + .27)).filter(d => d > -1.3).sort((a, b) => Math.abs(a) - Math.abs(b))[0] ?? 9;
      const drawK = rel < 0 ? ease(clamp((rel + 1.1) / .6)) : 0, snap = rel >= 0 && rel < .3 ? 1 - rel / .3 : 0, rest = rel >= .3 || rel === 9;
      at(G9, 23.5 - 4, 76.9, 19.5, 90, t, { y: WALL_TOP, armL: [t > DRAW - .5 ? 1.6 : .4, -.1], elbowL: .1, armR: rest ? [.9, .3] : [1.6 + .3 * snap, .3 + .5 * snap], elbowR: rest ? .6 : rel < 0 ? lerp(.5, 2.3, drawK) : lerp(.8, 2.3, snap), twist: .25 * drawK });
    }
  }
  // the front of the horde: four hero End-Walkers walking in the front row (one falls to the first volley)
  for (const [k, lane] of Object.entries(HERO_LANES)) {
    const e = EW[k], x = heroX(lane);
    if (PLAN[e.name] && segAt(e.name, t) >= 0) continue; // on the wall or in the gate
    if (+k === 7 && t > E7_DIES) {
      const u = t - E7_DIES, fate = BAT.fatePose({ kind: 'dead', u });
      if (u < 1.4) { still(e, x, walk(e, E7_KEYS)(E7_DIES).z + .3 * Math.min(1, u * 4), N, t, { ...fate, skid: true }); if (u > 1.2) e.userData.poof = true; }
      continue;
    }
    if (+k === 7) { go(e, E7_KEYS, t); continue; }
    if (t < W0 + 18) go(e, HERO_KEYS(x), t);
    else still(e, x, lerp(100, 90, clamp((t - (W0 + 18)) / 10)), N, t, {});
  }
  if (t > RAM0 - 4 && t < N_ + 12) {
    RAM.visible = true;
    RAM.position.set(GX, G0, ramZ(t)); RAM.rotation.y = 0;
    RAM.userData.log.position.z = t < B_ ? ramSwing(t) : Math.max(-1.2, -1.2 * clamp((t - B_) / .3));
    RAM.updateMatrixWorld(true);
  }
  directArcher(t);
  directMelee(t, tf);
}

function directSiegeBeacon(t) {
  PE.props.torch.visible = t < SIEGE_LIT + .3; PE.props.torch.userData.light.intensity = 4;
  at(PE, LX - 2.4, LZ, LX, LZ, t, t < SIEGE_LIT + .3 ? { y: TOWER_Y, armR: [1.4, .2], elbowR: .4, lean: .3 } : { y: TOWER_Y, headPitch: .25, armL: [.3, -.1], armR: [.3, .1] });
}

function directRealmsNo(t) {
  const turn = X('ignis-burn', 1.4);
  still(IG, QIN.x, -4.5, t < turn ? yawTo(QIN.x, -4.5, LX, LZ) : yawTo(QIN.x, -4.5, QIN.x, 30), t, { y: QIN.top });
  const roll = clamp((t - X('florin-bed', 1.4)) / .6);
  still(FL, VX - 2.5, VZ - 1.3, S, t, { lie: roll > .5 ? 'front' : 'back', y: G0 + .55, headPitch: roll > 0 ? 0 : -.5 * clamp((t - X('florin-bed', -1.4)) / .5), armL: [0, -.2], armR: [0, .2] });
  BED.userData.quilt.position.y = .5; BED.userData.quilt.rotation.x = 0;
  if (t < X('aaron-no', 1)) at(AA, YAN.x, YAN.z, LX, LZ, t, { y: YAN.y });
  else go(AA, [[X('aaron-no', 1), YAN.x, YAN.z], [X('aaron-no', 4), YAN.x + 5, YAN.z]], t, { y: YAN.y });
  at(GE, JIN.x - 1.4, JIN.z, JIN.x + 1.6, JIN.z, t, { y: JIN.y, armR: t > X('george-go', -.2) ? [1.4, .4] : undefined, elbowR: .6 });
  at(TU, JIN.x + 1.6, JIN.z, JIN.x - 1.4, JIN.z, t, { y: JIN.y, armL: [2.2, -.1], elbowL: 1.9, armR: [2.2, .1], elbowR: 1.9 });
  at(VI, CHU.x, CHU.z, LX, LZ, t, { y: CHU.y, armR: [1.3, .2], elbowR: 1.2 });
}

function directFall(t) {
  const f0 = X('n-peak', -2.5), top = X('n-peak', 4.2), dieT = X('n-king-dies', .1), killU = clamp((t - dieT) / .45);
  if (t < top) {
    { const kk = [[f0, LX + 14, LZ + 16], [top, LX + 6.5, LZ + 8, { yaw: yawTo(LX + 6.5, LZ + 8, LX, LZ) }]], w = walk(K, kk)(t); go(K, kk, t, { armL: [2, -.4], armR: [-.6, .3], lean: .2, y: hiGround(w.x, w.z, .45) }); }
    { const kk = [[f0 + .2, LX + 13.2, LZ + 16.8], [top, LX + 5.6, LZ + 8.6, { yaw: yawTo(LX + 5.6, LZ + 8.6, LX, LZ) }]], w = walk(VA, kk)(t); go(VA, kk, t, { armL: [1.4, -.2], armR: [1.4, .2], y: hiGround(w.x, w.z, .35) }); }
  } else if (t < dieT) {
    const scan = Math.sin(t * 2.2), cling = Math.abs(Math.sin(t * 5));
    at(K, LX + 1.6, LZ + 1.8, LX + 14, LZ + 6, t, { y: TOWER_Y, kneel: t > X('k-why', -.6) ? 1 : 0, lean: .2, armL: [.9 + .5 * Math.max(0, scan), -.3], armR: [.9 + .5 * Math.max(0, -scan), .3], elbowL: .6, elbowR: .6, headYaw: t > X('k-why', -.6) ? 0 : .7 * scan, headPitch: t > X('k-why', -.4) ? -.25 : .1 });
    at(VA, LX + .4, LZ + 2.0, LX + 2, LZ - 1, t, { y: TOWER_Y, crouch: .15 + .06 * cling, armL: [1.5, -.3], armR: [1.5, .3], elbowL: .8 + .3 * cling, elbowR: .8 + .3 * cling, headYaw: .5 * Math.sin(t * 3.1) });
  } else {
    still(K, LX + 1.6, LZ + 1.8, E + .4, t, { y: TOWER_Y, lie: 'back', lean: -.2, armL: [1.6, -.7], armR: [1.6, .7] });
    still(VA, LX + .4, LZ + 2.0, S - .3, t, { y: TOWER_Y, lie: 'front', armL: [.8, -.4], armR: [.8, .4] });
  }
  at(PE, LX - 2, LZ + 2, LX + 2, LZ + 2, t, { y: TOWER_Y, armR: [.9, .2], elbowR: 1.2 });
  const ring = [[LX - 2, LZ - 2, TOWER_Y], [LX, LZ - 2.05, TOWER_Y], [LX - 2, LZ, TOWER_Y], [LX + 5.5, LZ - 4], [LX - 5, LZ + 5]].map(([x, z, y]) => [x, z, y ?? G(x, z)]);
  enders.slice(0, 5).forEach((e, i) => {
    const tb = X('n-peak', 4.8) + i * .7;
    if (t > tb - .3) blinker(e, [[tb - .3, ring[i][0], ring[i][1], ring[i][2], yawTo(ring[i][0], ring[i][1], LX + 2, LZ + 2)], [tb, ring[i][0], ring[i][1], ring[i][2], yawTo(ring[i][0], ring[i][1], LX + 2, LZ + 2)]], t);
  });
  if (t > X('k-why', -1.4)) {
    const kd = t - dieT, wind = clamp((kd + 1.0) / .7), roar = kd > .9 && kd < 3.6 ? Math.sin(clamp((kd - .9) / 2.7) * Math.PI) : 0;
    const vq = kd < -.1 ? { armR: [lerp(2.8, 3.1, wind), .25], elbowR: .2 + .9 * wind, armL: [1.0, -.4], lean: -.2 * wind, twist: -.6 * wind }
      : kd < .9 ? { armR: [.5, -.2], elbowR: .1, armL: [-.5, -.5], lean: .45, twist: .5, crouch: .2 }
        : { armL: [1.6 + 1.2 * roar, -.5], armR: [1.6 + 1.2 * roar, .5], elbowL: .3, elbowR: .3, headPitch: -.35 * roar, lean: -.15 * roar };
    if (kd < 3.6) blinker(VL, [[X('k-why', -1.4), LX + 2, LZ - 1, TOWER_Y, N], [X('k-why', -1.1), LX + 2, LZ - 1, TOWER_Y, S]], t, t > XE('pell-taught', -.4) ? vq : {});
    else go(VL, [[dieT + 3.6, LX + 2, LZ - 1, { yaw: S }], [dieT + 7.6, LX - .4, LZ - 2.2, { yaw: yawTo(LX - .4, LZ - 2.2, LX, LZ) }]], t, { y: TOWER_Y, armR: [.9, .25], elbowR: .3 });
  }
  if (t >= CROWN_FALL) {
    const u = Math.min(t - CROWN_FALL, 1.2), k = u / 1.2;
    FALLEN.visible = true;
    FALLEN.position.set(lerp(LX + 1.6, LX + 1.1, k), TOWER_Y + .1 + Math.sin(k * Math.PI) * .9, lerp(LZ + 1.4, LZ + 2.2, k));
    FALLEN.rotation.set(-2.2 * k, .6, 1.4 * k);
  }
}

function directAshes(t) {
  const crownT = X('n-ilian-crowned', -.6), moveT = X('n-move-east', -.5), smallT = X('n-small-palace', -.4), listenT = X('n-no-listen', -.4), igT = X('ignis-strongest', -.6);
  if (t >= crownT && t < moveT) {
    const kneelAmt = 1 - ease(clamp((t - X('n-ilian-crowned', 1.4)) / 1.0));
    at(IL, TH[0], STEP_Z + 1.4, TH[0], STEP_Z + 8, t, { kneel: kneelAmt, armL: [.4, -.1], armR: [.4, .1] });
    const lower = ease(clamp((t - X('n-ilian-crowned', -.4)) / 1.6)), cheer = t > X('n-ilian-crowned', 3.2) ? Math.abs(Math.sin((t - X('n-ilian-crowned', 3.2)) * 2.2)) : 0;
    at(MO, TH[0] - 1.5, STEP_Z + .7, TH[0], STEP_Z + 1.4, t, t < X('n-ilian-crowned', 2.6) ? { armR: [lerp(2.8, 1.6, lower), .3], armL: [lerp(2.8, 1.6, lower), -.3], elbowR: .3, elbowL: .3, lean: .15 * lower } : { armR: [2.4 * cheer + .6, .2], elbowR: .3, headPitch: -.15 * cheer });
    at(MA, TH[0] - 2.6, STEP_Z + 1.8, TH[0], STEP_Z + 1.4, t, { armL: [1.2, -.1 - .2 * cheer], armR: [1.2, .1 + .2 * cheer], elbowL: .9, elbowR: .9 });
    at(IG, TH[0] + 1.8, STEP_Z + .8, TH[0], STEP_Z + 1.4, t, { armR: [1.8 + 1.0 * cheer, .2], elbowR: .3, headPitch: -.2 * cheer });
    at(GE, TH[0] + 3.0, STEP_Z + 1.8, TH[0], STEP_Z + 1.4, t, { armR: [.8 + 1.8 * Math.abs(Math.sin((t - X('n-ilian-crowned', 3.6)) * 2.0)) * (t > X('n-ilian-crowned', 3.6) ? 1 : 0), .3], elbowR: .4 });
  } else if (t >= moveT && t < smallT) {
    const u = clamp((t - moveT) / Math.max(1, smallT - moveT));
    WAGON.visible = true;
    WAGON.position.set(lerp(50, 62, u), G0, -21.5); WAGON.rotation.y = -Math.PI / 2;
    go(IL, [[moveT, 52, -19.3], [smallT, 64, -19.3, { yaw: E }]], t);
    go(MA, [[moveT, 50.2, -19.7], [smallT, 62.2, -19.7, { yaw: E }]], t);
    ride(HORSE, GE, [[moveT, 47.5, -23], [smallT, 59.5, -23, { yaw: E }]], t);
    [guards[0], guards[1]].forEach((g, i) => go(g, [[moveT, 55 - i * 8, -21.5 + (i ? 1.8 : -1.8)], [smallT, 67 - i * 8, -21.5 + (i ? 1.8 : -1.8), { yaw: E }]], t));
  } else if (t >= smallT && t < listenT) {
    const seatE = ETHRONE.position.y + .42;
    const summon = t >= X('ilian-summon', -.3);
    still(IL, EAST.x, EAST.z + 1.4, S, t, { sit: true, seat: seatE, armR: summon ? [1.85, .22] : [.6 + .5 * Math.max(0, Math.sin(t * 1.3)), .15], elbowR: summon ? .35 : .9, armL: [.5, -.15], elbowL: .9, headYaw: summon ? 0 : .6 * Math.sin(t * .9), headPitch: summon ? 0 : .2 * Math.sin(t * .7), lean: summon ? 0 : .08 * Math.sin(t * 1.6) });
    if (summon) at(MA, EAST.x + 2.3, EAST.z + 2.4, EAST.x, EAST.z + 1.4, t);
    else go(MA, [[smallT, EAST.x + 2.3, EAST.z + 2.4], [smallT + 2.6, EAST.x + 2.3, EAST.z + 4.6], [smallT + 3.2, EAST.x + 2.3, EAST.z + 4.6], [smallT + 5.8, EAST.x + 2.3, EAST.z + 2.4, { yaw: yawTo(EAST.x + 2.3, EAST.z + 2.4, EAST.x, EAST.z + 1.4) }]], t, { headYaw: .4 * Math.sin(t * 1.2) });
    at(guards[0], EAST.x - 2.4, EAST.z + 2.8, EAST.x, EAST.z + 8, t, { armR: [.8, .1], elbowR: .5 });
  } else if (t >= listenT && t < igT) {
    const count = Math.sin(t * 6), toss = clamp((t - X('n-no-listen', 1.2)) / .5);
    at(FL, 100.5, 33, 108, 34, t, t < X('n-no-listen', 1.9) ? { armR: [lerp(1.0, 2.4, toss), -.35 + .8 * toss], elbowR: lerp(1.4, .3, toss), armL: [1.0, .35], elbowL: 1.4, headYaw: -.5 * toss } : { armL: [1.0 + .25 * count, .35], elbowL: 1.4 + .3 * count, armR: [1.0 - .25 * count, -.35], elbowR: 1.4 - .3 * count, lean: .25, headPitch: .3 });
    GOLD.visible = true; GOLD.position.set(101.8, G0, 33.4); GOLD.rotation.y = .6;
    const jt = X('n-no-listen', 4.9), turned = t > jt + 1.2;
    if (t < jt + 1.2) { at(GE, JIN.x - 2.2, -73.0, JIN.x - 4, -62, t, { y: JIN.y, armR: [1.6 + .5 * Math.sin(t * 3), .3], elbowR: .4, look: TU, lookAmt: .4 }); at(TU, JIN.x + 2.2, -73.0, JIN.x + 4, -62, t, { y: JIN.y, armR: [1.2, .2], elbowR: .5, look: GE, lookAmt: .4 }); }
    else { go(GE, [[jt + 1.2, JIN.x - 2.2, -73.0], [jt + 4.2, JIN.x - 2.6, -75.4, { yaw: N }]], t, { y: JIN.y, armR: [.5, .2] }); go(TU, [[jt + 1.4, JIN.x + 2.2, -73.0], [jt + 4.4, JIN.x + 2.6, -75.4, { yaw: N }]], t, { y: JIN.y, armR: [.4 + .8 * Math.abs(Math.sin(t * 2.4)), .2] }); }
    at(JZ, JIN.x - 4.0, -72.0, JIN.x - 6, -62, t, { y: JIN.y });
    at(JW, JIN.x, -72.2, JIN.x, -62, t, { y: JIN.y });
    at(JH, JIN.x + 4.0, -72.0, JIN.x + 6, -62, t, { y: JIN.y });
  } else if (t >= igT) {
    at(IG, QIN.x, -4.5, QIN.x + 20, 30, t, { y: QIN.top, armR: t > X('ignis-strongest', 1.2) ? [1.95, .38] : undefined, elbowR: .25 });
  }
}

// ------------------------------------------------------------------ lighting
const LOOK = {
  day: { sun: [-.45, .78, .45], sunColor: 0xfff0d8, sunI: 3.4, hemiSky: 0xd8e6f6, hemiGround: 0x8a8a6a, hemiI: 1.6, top: 0x5f98d8, horizon: 0xdfe8ee, glow: 0xfff2d0, fog: 0xd4dde4, exposure: 1.0, hills: 0x8a9a8a },
  coast: { sun: [.5, .7, .3], sunColor: 0xfff4e0, sunI: 3.8, hemiSky: 0xd8ecff, hemiGround: 0xc8b890, hemiI: 1.8, top: 0x4a90e0, horizon: 0xe8f2f8, glow: 0xfff6e0, fog: 0xdce8f0, exposure: 1.0, hills: 0x9aaab8 },
  dusk: { sun: [-.7, .16, -.7], sunColor: 0xffa060, sunI: 2.8, hemiSky: 0xa088c0, hemiGround: 0x5a4030, hemiI: .9, top: 0x34428a, horizon: 0xffa868, glow: 0xffb070, fog: 0xc08870, exposure: 1.05, hills: 0x5a4a6a },
  volcano: { sun: [-.6, .18, .7], sunColor: 0xff9a5a, sunI: 2.8, hemiSky: 0x9a6a5e, hemiGround: 0x4a2a1e, hemiI: 1.15, top: 0x2a1a24, horizon: 0xd8703a, glow: 0xff8040, fog: 0x7a4030, exposure: 1.18, hills: 0x2a1a1c },
  swamp: { sun: [.3, .4, .5], sunColor: 0xa6e4d4, sunI: 1.6, hemiSky: 0x6a9694, hemiGround: 0x2a3a2a, hemiI: 1.2, top: 0x1a2a30, horizon: 0x5a7a78, glow: 0x7ab0a8, fog: 0x4a6a68, exposure: 1.35, hills: 0x2a3a3a },
  snow: { sun: [.4, .3, .6], sunColor: 0xd8e4f4, sunI: 1.8, hemiSky: 0xb8c8d8, hemiGround: 0x8a98a8, hemiI: 1.55, top: 0x6a7a90, horizon: 0xc8d4e0, glow: 0xdce4ee, fog: 0xb8c4d0, exposure: 1.08, hills: 0x8a98a8 },
  night: { sun: [.3, .6, .4], sunColor: 0x8aa8ff, sunI: 1.3, hemiSky: 0x5a6aa0, hemiGround: 0x22283a, hemiI: .9, top: 0x081028, horizon: 0x1c2a50, glow: 0x5a7ac0, fog: 0x101a30, exposure: 1.35, hills: 0x141a2c },
  dawn: { sun: [.75, .22, .1], sunColor: 0xffc890, sunI: 2.7, hemiSky: 0xc0a8d0, hemiGround: 0x5a4a40, hemiI: 1.15, top: 0x5a7ab8, horizon: 0xffc8a0, glow: 0xffd0a0, fog: 0xd8b8b0, exposure: 1.06, hills: 0x7a7090 },
  void: { sun: [-.4, .3, .7], sunColor: 0xc89aff, sunI: 1.9, hemiSky: 0x6a4a92, hemiGround: 0x1a1020, hemiI: 1.2, top: 0x10061c, horizon: 0x6a2a8a, glow: 0xc04af0, fog: 0x2a1438, exposure: 1.38, hills: 0x140a1c },
  fire: { sun: [-.6, .2, .7], sunColor: 0xff8a4a, sunI: 2.9, hemiSky: 0x9a6a70, hemiGround: 0x4a2a1e, hemiI: 1.2, top: 0x2a1a30, horizon: 0xc0603a, glow: 0xff8040, fog: 0x6a3a30, exposure: 1.25, hills: 0x1a1016 },
  ash: { sun: [-.4, .5, .6], sunColor: 0xd8c8b0, sunI: 2.3, hemiSky: 0x9a9a9a, hemiGround: 0x4a4440, hemiI: 1.3, top: 0x6a7080, horizon: 0xb0a898, glow: 0xd8c0a0, fog: 0x9a948a, exposure: 1.05, hills: 0x4a4a52 },
};
const SETS = {
  oath: { look: 'day', focus: [GX, G0, 30] }, qin: { look: 'volcano', focus: [QIN.x, G0, 0], key: 3 }, chu: { look: 'swamp', focus: [CHU.x, G0, CHU.z], key: 4 }, qi: { look: 'coast', focus: [101, G0, 34] }, yan: { look: 'snow', focus: [YAN.x, G0, -60] }, jin: { look: 'day', focus: [JIN.x, G0, -72] },
  beacon: { look: 'day', focus: [LX, TOWER_Y, LZ] }, garden: { look: 'day', focus: [CX, G0, CZ] }, disinherit: { look: 'day', focus: [TH[0], G0 + 3, 2] }, scheme: { look: 'dusk', focus: [TH[0], G0 + 3, 2], key: 4 },
  light: { look: 'night', focus: [LX, TOWER_Y, LZ], key: 3 }, realms: { look: 'night', focus: [QIN.x, G0, 0], key: 4 }, rchu: { look: 'night', focus: [CHU.x, G0, CHU.z], key: 4 }, rqi: { look: 'night', focus: [VX, G0, VZ], lamps: [84, 72, 96, 84], key: 4 }, ryan: { look: 'night', focus: [YAN.x, G0, YAN.z], key: 4 }, rjin: { look: 'night', focus: [JIN.x, G0, JIN.z], key: 4 },
  ride: { look: 'night', focus: [0, G0, -40], key: 3 }, prank: { look: 'dawn', focus: [GX, G0, 95] }, again: { look: 'dawn', focus: [GX, G0, 95] },
  rift: { look: 'dusk', focus: [TH[0], G0, 4] }, rvoid: { look: 'void', focus: [DX, G0, DZ], key: 3 },
  siege: { look: 'fire', focus: [GX, G0, 84], key: 2 }, sbeacon: { look: 'night', focus: [LX, TOWER_Y, LZ], key: 3 },
  nqin: { look: 'night', focus: [QIN.x, G0, 0], key: 4 }, nqi: { look: 'night', focus: [VX, G0, VZ], lamps: [84, 72, 96, 84], key: 4 }, nyan: { look: 'night', focus: [YAN.x, G0, YAN.z], key: 4 }, njin: { look: 'night', focus: [JIN.x, G0, JIN.z], key: 4 }, nchu: { look: 'night', focus: [CHU.x, G0, CHU.z], key: 4 },
  fall: { look: 'night', focus: [LX, TOWER_Y, LZ], key: 3 }, ashes: { look: 'ash', focus: [GX, G0, 40] }, emove: { look: 'dawn', focus: [56, G0 + 2, -22] }, east: { look: 'ash', focus: [EAST.x, G0, EAST.z] }, aqin: { look: 'dusk', focus: [QIN.x, G0, 0], key: 3 },
};
const mixLook = (a, b, k) => Object.fromEntries(Object.keys(a).map(key2 => [
  key2,
  ['sunColor', 'hemiSky', 'hemiGround', 'top', 'horizon', 'glow', 'fog', 'hills'].includes(key2)
    ? new T.Color(a[key2]).lerp(new T.Color(b[key2]), k).getHex()
    : Array.isArray(a[key2]) ? a[key2].map((x, i) => lerp(x, b[key2][i], k)) : lerp(a[key2], b[key2], k),
]));
const HILLS_OF = { blueNight: 'night', voidNight: 'void' }; // by day each realm keeps its own hills
function light(name, t) {
  const S0 = SETS[name] ?? SETS.oath;
  let base = LOOK[S0.look];
  if (name === 'again') base = t > X('n-nobody-came', -.4) ? LOOK.night : LOOK.dawn;
  if (name === 'ride') base = mixLook(LOOK.night, LOOK.dawn, ease(clamp((t - X('n-dawn', -1)) / 3)));
  if (name === 'rift' && t >= X('mordrek-oath', -1.4)) base = LOOK.void;
  const Lk = { ...base, ...S0.tint, focus: S0.focus };
  // a shot with a look is lit by the rig (stage.onFrame, after this): no sun, fog or sky by hand, and no lamp on the lens
  const L0 = shotAt(t)?.look, looked = rig.enabled && !!(typeof L0 === 'function' ? L0(t) : L0);
  if (!looked) rig.off(), applyLook(stage, Lk, { fogNear: 80, fogFar: ['night', 'void', 'swamp'].includes(S0.look) ? 260 : 360 });
  // the far hills are the film's own shader, not the rig's: under a look they take the film palette of that look's time
  // of day (the siege's fire-sunset hills stood orange under the blue night)
  const spec = looked ? (typeof L0 === 'function' ? L0(t) : L0) : null, lookName = spec?.name ?? spec?.look?.name;
  const H = (looked && LOOK[HILLS_OF[lookName]]) || Lk;
  for (const p of hillPairs) {
    p.sh.uniforms.color.value.setHex(H.hills);
    p.sh.uniforms.horizon.value.setHex(H.horizon);
    p.sh.uniforms.sunDir.value.set(...H.sun).normalize();
    p.sh.uniforms.sunColor.value.setHex(H.sunColor);
    p.sh.uniforms.hemiGround.value.setHex(H.hemiGround);
  }
  if (!looked) stage.sky.visible = true;
  const lamps = S0.lamps ? lampsOf(...S0.lamps) : [], f = v(...S0.focus);
  lamps.sort((a, b) => a.position.distanceTo(f) - b.position.distanceTo(f));
  POOL.forEach((l, i) => { const s = lamps[i]; l.intensity = s ? 18 : 0; if (s) l.position.copy(s.position).add(v(0, .3, 0)); });
  keyBase = looked ? 0 : (S0.key ?? 1.2) * 6;
}

// ------------------------------------------------------------------ camera shots
const C = D.cams;
const shot = (atT, sceneName, name, cam, lens) => ({ at: atT, scene: sceneName, name, cam, lens });
const fx = (p, l, f = 40) => C.fixed(p, l, f);
const push = (p, l, f = 40, d = .6, f1 = f) => { const P = v(...p), Lv = v(...l), dir = Lv.clone().sub(P).normalize(); return C.move(p, P.clone().addScaledVector(dir, d).toArray(), l, l, f, f1); };
const mv = (p0, p1, l0, l1, f0 = 40, f1 = f0) => C.move(p0, p1, l0, l1, f0, f1);
const follow = (a, off, lookOff = [0, 0, 0], fov = 34) => () => { const h = headPos(a, v()); return { pos: h.clone().add(v(...off)), look: h.clone().add(v(...lookOff)), fov }; };
const fr = (a, dist = 1.6, side = .4, up = 0, fov = 30, fov1) => {
  if (dist < 2.2) { fov *= dist / 2.2; if (fov1) fov1 *= dist / 2.2; side *= 2.2 / dist; dist = 2.2; }
  return Object.assign(C.front(a, { dist, side, up, fov, fov1 }), { cover: { a, dist, side, up, fov } });
};
const track = (a, off, lookOff = [0, -.3, 0], fov = 40) => follow(a, off, lookOff, fov);
const pov = (a, side = 1, fov = 26) => () => ({ pos: v(TH[0] + side * 1.6, DAIS_Y + 1.5, TH[1] + 4.2), look: headPos(a, v()).add(v(0, -.2, 0)), fov });
const PY = TOWER_Y, BY = WALL_TOP;

const shots = [
  // I · The Hallowed Crown
  shot(0, 'oath', 'The Hallowed Citadel', mv([GX + 60, G0 + 46, 150], [GX + 20, G0 + 34, 112], [GX, G0 + 8, 26], [GX, G0 + 16, -6], 42, 40)),
  shot(X('n-open', 3.4), 'oath', 'The throne', mv([GX + 12, G0 + 8, 22], [GX + 8, G0 + 6, 16], [TH[0], G0 + 6, 0], [TH[0], G0 + 5, 0], 40)),
  shot(X('n-five', -.3), 'oath', 'Five great realms', mv([GX + 26, G0 + 64, 120], [GX + 10, G0 + 72, 104], [GX - 30, G0, -6], [GX - 46, G0, -16], 58, 62)),
  shot(X('n-five-qin', -.3), 'qin', 'Warlord Ignis', fx([QIN.x + 3, QIN.top + 1.8, 1.5], [QIN.x, QIN.top + 1.3, -4.5], 44), { focus: IG }),
  shot(X('n-five-qin', 2.6), 'qin', 'The Redstone Legion', fx([QIN.x + 11.5, G0 + 12, 16], [QIN.x - .5, G0 + 5, 4], 54)),
  shot(X('n-five-chu', -.3), 'chu', 'The Bog-Benders', mv([CHU.x + 12, G0 + 3, CHU.z + 10], [CHU.x + 9, G0 + 2.6, CHU.z + 8], [CHU.x - 2, G0 + 3, CHU.z], [CHU.x - 1, G0 + 3, CHU.z], 42), { focus: VI }),
  shot(X('n-five-qi', -.3), 'qi', 'The Merchant Lords', mv([110, G0 + 5, 44], [107, G0 + 3, 40], [101, G0 + 2, 33], [100.5, G0 + 1.8, 34], 44), { focus: FL }),
  shot(X('n-five-yan', -.3), 'yan', 'The Frost-Iron Vigil', mv([YAN.x + 8, G0 + 2, -46], [YAN.x + 6, G0 + 2.4, -48], [YAN.x, YAN.y + 1.6, YAN.z], [YAN.x, YAN.y + 1.8, YAN.z], 40), { focus: AA }),
  shot(X('n-five-jin', -.3), 'jin', 'Jin, the Grand Citadel', mv([JIN.x + 4, G0 + 4.8, -59], [JIN.x + 3, G0 + 4.4, -61], [JIN.x, G0 + 3, -76], [JIN.x, G0 + 3.2, -76], 42), { focus: GE }),
  shot(X('n-oath', -.8), 'oath', 'The lords climb the avenue', track(IG, [1.8, 2.6, -7.5], [0, -.4, 2], 42), { focus: IG }),
  shot(X('n-oath', 3.5), 'oath', 'The court', mv([GX + 3, G0 + 4.2, 20], [GX + 2.6, G0 + 3.8, 17.5], [TH[0], DAIS_Y + 1.6, TH[1]], [TH[0], DAIS_Y + 1.5, TH[1]], 42), { focus: K }),
  shot(X('h-ignis', -.2), 'oath', 'The herald calls Ignis', fr(HE, 2.6, -.5, .05, 32), { focus: HE }),
  shot(X('ignis-gift', -.3), 'oath', 'Ignis', pov(IG, -1, 24), { focus: IG }),
  shot(X('h-vira', -.2), 'oath', 'The herald', fr(HE, 2.6, -.5, .05, 32), { focus: HE }),
  shot(X('vira-gift', -.3), 'oath', 'A potion of friendship', pov(VI, 1, 26), { focus: VI }),
  shot(XE('vira-gift', -.7), 'oath', 'The court steps back', fx([GX - 11.5, G0 + 2.6, 7.0], [GX - 1.5, G0 + 1.5, 9.5], 44)),
  shot(X('h-florin', -.2), 'oath', 'The herald calls Florin', fr(HE, 2.6, -.5, .05, 32), { focus: HE }),
  shot(X('florin-gift', -.2), 'oath', 'Lord Florin', pov(FL, -1, 30), { focus: FL }),
  shot(X('florin-gift', 1.4), 'oath', 'The heaviest', fx([GX + 5.6, G0 + 2.2, STEP_Z - 1.2], [GX, G0 + 1.1, STEP_Z], 34), { focus: FL }),
  shot(X('aaron-gift', -.3), 'oath', 'Ice from the top of the world', pov(AA, 1, 24), { focus: AA }),
  shot(X('aaron-gift', 2.4), 'oath', 'It was bigger', fx([TH[0] + 1.5, DAIS_Y + 1.5, TH[1] + 4.2], [GX, G0 + 1.3, STEP_Z - .4], 20), { focus: AA }),
  shot(X('george-gift', -.3), 'oath', 'Old George', pov(GE, -1, 26), { focus: GE }),
  shot(X('george-ate', -.2), 'oath', 'Tusker ate it', fx([TH[0], DAIS_Y + 1.6, TH[1] + 4.5], [GX, G0 + 1.4, STEP_Z], 34), { focus: GE }),
  shot(X('tusker-shiny', -.3), 'oath', 'Tusker', pov(TU, 1, 26), { focus: TU }),
  shot(X('k-oath', -.6), 'oath', 'Five banners, one oath', fr(K, 3.0, .4, -.3, 34, 30), { focus: K }),
  shot(XE('k-oath', .1), 'oath', 'They bow', fx([TH[0], DAIS_Y + 4.6, TH[1] + 1], [GX, G0 + 1, 14], 50)),

  // II · The Great Beacon
  shot(X('n-beacons', -1.4), 'beacon', 'The Great Beacon', mv([LX + 40, PEAK_Y + 10, LZ + 46], [LX + 26, PEAK_Y + 14, LZ + 30], [LX, PEAK_Y + 6, LZ], [LX, PEAK_Y + 8, LZ], 40)),
  shot(X('pell-forty', -.4), 'beacon', 'Old Pell', fx([LX + 1.7, PY + 3.5, LZ + .7], [LX - 2.0, PY + 1.5, LZ - 2.0], 36), { focus: PE }),
  shot(X('pell-shine', -.3), 'beacon', 'Lovely shine', fx([LX + 1.8, PY + 2.2, LZ - 1.6], [LX - 2.0, PY + 1.6, LZ - 2.0], 32), { focus: PE }),

  // III · The Consort Who Never Laughed
  shot(X('n-young-king', -1.2), 'garden', 'The garden', mv([44, G0 + 9, 18], [48, G0 + 7, 14], [CX, G0 + 1, CZ], [CX, G0 + 1.4, CZ], 42)),
  shot(X('bram-warn', -.4), 'garden', 'Bram', fx([CX - 5.4, G0 + 1.5, CZ + 5.6], [CX - 2.2, G0 + 1.2, CZ + 2.4], 30), { focus: BR }),
  shot(X('k-tomorrow', -.2), 'garden', 'Tomorrow', fr(K, 2.4, .4, .05, 28), { focus: K }),
  shot(X('n-selene', -.4), 'garden', 'Selene arrives', track(SE, [-2, 1.2, 5], [0, -.2, 0], 38), { focus: SE }),
  shot(X('n-cast-aside', -.8), 'disinherit', 'Cast aside', mv([TH[0] - 2.6, DAIS_Y + 1.5, STEP_Z + 6.8], [TH[0] - 2.0, DAIS_Y + 1.4, STEP_Z + 5.8], [TH[0], DAIS_Y + 1.2, TH[1] + 2.0], [TH[0], G0 + 1.4, STEP_Z + 1.5], 46), { focus: MA }),
  shot(X('k-new-heir', -.4), 'disinherit', 'The new heir', fx([TH[0] - 1.2, DAIS_Y + 1.8, TH[1] + 5.6], [TH[0] + .3, DAIS_Y + 1.4, TH[1] + 1.1], 36), { focus: K }),
  shot(X('k-thousand', -.4), 'garden', 'A thousand emeralds', fx([CX - .6, G0 + 1.2, CZ + 6.6], [CX - .9, G0 + 1.9, CZ + 2.2], 36), { focus: K }),
  shot(X('n-montage', -.6), 'garden', 'The jester', fx([CX + 4.6, G0 + 1.6, CZ + 9], [CX + .4, G0 + 1.2, CZ + 3.4], 40), { focus: JE }),
  shot(X('n-montage', 1.2), 'garden', 'Into the fountain', fx([FX + 4.4, G0 + 1.8, FZ - 1], [FX - .4, G0 + .6, FZ - 3.6], 38), { focus: JE }),
  shot(X('n-montage', 2.8), 'garden', 'The slime', fx([CX - 2.8, G0 + 2.1, CZ + 4.8], [CX + 1.4, G0 + .9, CZ + 3.4], 44), { focus: JE }),
  shot(X('n-montage', 5.8), 'garden', 'The king dances', fr(K, 3.4, .6, .1, 38), { focus: K }),
  shot(X('s-not-funny', -.4), 'garden', 'Not funny', fr(SE, 2.3, .25, .05, 22), { focus: SE }),

  // IV · The Pale Chancellor's Scheme (clear of dais pillars at thx±3, thz+2)
  shot(X('g-plan', -1.4), 'scheme', 'Vesper slips in', mv([TH[0] + 2.2, DAIS_Y + 1.6, 5.6], [TH[0] + 1.8, DAIS_Y + 1.6, 4.9], [TH[0] + .6, DAIS_Y + 1.4, 1.5], [TH[0] + .4, DAIS_Y + 1.5, 1.4], 34), { focus: VE }),
  shot(X('g-light', -.2), 'scheme', 'The whisper', fx([TH[0] + 1.7, DAIS_Y + 1.6, 4.4], [TH[0] + .5, DAIS_Y + 1.4, 1.5], 34), { focus: VE }),
  shot(X('b-no', -.4), 'scheme', 'No!', fx([TH[0] - 1.8, DAIS_Y + 1.6, 5.2], [TH[0] - 1.5, DAIS_Y + 1.5, 2.3], 32), { focus: BR }),
  shot(X('k-light', -.4), 'scheme', 'Light it!', fr(K, 2.6, .3, -.25, 32), { focus: K }),

  // V · The False Flame
  shot(X('n-lit', -1.0), 'light', 'The peak at night', mv([LX + 30, PY + 2, LZ + 30], [LX + 16, PY + 4, LZ + 16], [LX, PY, LZ], [LX, PY + 1, LZ], 40)),
  shot(X('pell-finally', -.4), 'light', 'At last!', fx([LX + 1.6, PY + 2.4, LZ + 2.0], [LX - 2.0, PY + 1.6, LZ], 34), { focus: PE }),
  shot(LIT - .2, 'light', 'The beam', mv([LX + 6, PY + 2.4, LZ + 6], [LX + 7, PY + 2.8, LZ + 7], [LX - 1.4, PY + 1.8, LZ], [LX - .8, PY + 2.6, LZ], 54, 56)),
  shot(X('pell-finally', 3.4), 'light', 'Where is the enemy?', fx([LX - 4.5, PY + 2.8, LZ + 4.8], [LX - 2.0, PY + 1.6, LZ + 2.0], 30), { focus: PE }),
  shot(X('n-spread', -.6), 'light', 'Beam after beam', mv([GX + 20, G0 + 40, 118], [GX - 6, G0 + 48, 126], [LX, PY + 16, LZ], [GX, G0 + 26, -50], 62, 66)),
  shot(X('ignis-rally', -.8), 'realms', 'Legion, march!', fx([QIN.x + 2.6, QIN.top + 2.4, -1.0], [QIN.x, QIN.top + 1.5, -4.5], 34), { focus: IG }),
  shot(X('vira-rally', -.6), 'rchu', 'Boats, frogs, daggers', fr(VI, 2.8, .6, .05, 32), { focus: VI }),
  shot(X('florin-shoe', -.3), 'rqi', 'My other shoe!', fx([VX + 3.6, G0 + 1.7, VZ + 3.6], [VX, G0 + 1.2, VZ + .4], 52), { focus: FL }),
  shot(X('aaron-rally', -.6), 'ryan', 'Through the storm', fr(AA, 3.0, .5, -.2, 34), { focus: AA }),
  shot(X('george-ride', -.5), 'rjin', 'Jin rides!', fx([JIN.x, G0 + 2.4, -66.5], [JIN.x, G0 + 2.4, JIN.z], 42), { focus: GE }),
  shot(X('tusker-you', -.2), 'rjin', 'No, you follow me', fx([JIN.x + 2, G0 + 2.4, -66.5], [JIN.x + 2.5, G0 + 1.6, JIN.z], 50), { focus: TU }),

  shot(X('n-ride', -3.0), 'ride', 'Through fire', track(IG, [2.8, .8, 9.5], [-1, -.6, 0], 40), { focus: IG }),
  shot(X('n-ride', 1.4), 'ride', 'And swamp', fx([CHU.x + 16, G0 + 1.6, CHU.z + 16], [CHU.x + 6, G0 + .4, CHU.z + 8], 40)),
  shot(X('n-ride', 3.4), 'ride', 'Over sea and snow', track(AA, [-2.4, 1.0, 7.5], [0, -.6, 0], 40), { focus: AA }),
  shot(X('n-dawn', -.6), 'prank', 'Dawn at the Citadel', mv([GX + 30, G0 + 12, 126], [GX + 22, G0 + 10, 120], [GX, G0 + 4, 96], [GX, G0 + 6, 84], 44)),
  shot(X('florin-where', -.6), 'prank', 'Where is the enemy?', fr(FL, 2.6, .5, .1, 32), { focus: FL }),
  shot(X('n-nobody', -.3), 'prank', 'Cocoa on the gatehouse', fr(K, 3.6, 1.6, .2, 36), { focus: K }),
  shot(X('k-joke', -.3), 'prank', 'Surprise!', fr(K, 2.4, .5, .05, 30), { focus: K }),
  shot(X('n-chaos', -.4), 'prank', 'Chaos', mv([GX + 4, G0 + 9, 120], [GX + 1, G0 + 9.5, 118], [GX, G0 + .5, 100], [GX - 4, G0 + .5, 98], 50)),
  shot(X('n-chaos', 3.0), 'prank', 'Wolves chase piglins', fx([CAMPS.jin[0] + 6.5, G0 + 2.6, CAMPS.jin[1] - 8], [CAMPS.jin[0] - 2, G0 + .6, CAMPS.jin[1] + 1.5], 46)),
  shot(X('n-chaos', 4.6), 'prank', 'The frog', fx([FROG_AT[0] + 7.5, G0 + 1.8, FROG_AT[1] - 5], [FROG_AT[0] - 3, G0 + 1, FROG_AT[1] + 2], 50), { focus: FROGS[0] }),
  shot(X('n-chaos', 7.8), 'prank', 'Into the moat', fx([GX - 11.5, G0 + 2.5, MOAT_Z + 7.5], [GX - 6.5, G0 + .2, MOAT_Z + .5], 40), { focus: FL }),
  shot(X('s-laugh', -.3), 'prank', 'She laughs', fr(SE, 2.4, .35, -.15, 30), { focus: SE }),
  shot(X('k-laughed', -.2), 'prank', 'She laughed!', fr(K, 2.6, -.6, -.1, 34), { focus: K }),
  shot(X('ignis-cold', -.4), 'prank', 'For a joke', fr(IG, 3.8, .9, .3, 26), { focus: IG }),
  shot(X('aaron-snow', -.3), 'prank', 'For a laugh', fr(AA, 3.2, -.6, .2, 26), { focus: AA }),
  shot(X('vira-remember', -.3), 'prank', 'I will remember', fr(VI, 2.4, .3, .05, 24), { focus: VI }),

  // VI · Again, and Again
  shot(X('n-again', -.6), 'again', 'Again', fr(K, 2.8, .8, 0, 34), { focus: K }),
  shot(X('n-fewer', -.4), 'again', 'Half the lords', mv([GX - 4, G0 + 3, 84], [GX - 4, G0 + 3, 86], [GX + 4, G0 + 1, 100], [GX + 4, G0 + 1, 96], 40)),
  shot(AGAIN3 - .2, 'again', 'Only Florin on a pig', fx([GX - 4.4, G0 + 1.6, 90], [GX + 1, G0 + 1.6, 100], 38), { focus: FL }),
  shot(X('florin-done', -.3), 'again', 'Going back to bed!', fr(FL, 2.6, .6, .1, 32), { focus: FL }),
  shot(X('n-nobody-came', -.4), 'again', 'Nobody came', mv([LX + 8, PY + 3, LZ + 9], [LX + 6, PY + 2.2, LZ + 7], [LX, PY + 1.4, LZ], [LX + 1.6, PY + .8, LZ + 1.4], 40), { focus: PE }),

  // VII · The Obsidian Door & The Siege
  shot(X('n-queen', -.6), 'rift', 'A new consort', mv([TH[0] + 3, G0 + 2.6, 15], [TH[0] + 2, G0 + 2.8, 13], [TH[0], DAIS_Y + 1.5, TH[1] + 1.5], [TH[0] - 2, G0 + 1.6, 8], 40), { focus: SE }),
  shot(X('mordrek-oath', -.4), 'rift', 'Lord Mordrek', fr(MO, 2.8, .5, .05, 30), { focus: MO }),
  shot(X('n-door', -.4), 'rift', 'The Obsidian Door', mv([DX - 4, G0 + 3.2, DZ - 14], [DX - 3, G0 + 3.0, DZ - 12], [DX, G0 + 4.5, DZ], [DX, G0 + 4.5, DZ], 40)),
  shot(X('void-take', -.4), 'rift', 'Vex-Ahl awakens', fr(VL, 3.4, .4, -.4, 34), { focus: VL }),

  shot(SIEGE_LIT - 1.2, 'sbeacon', 'Lit again', fx([LX - 5.5, PY + 2.4, LZ + 3.2], [LX - 2, PY + 1.4, LZ], 34), { focus: PE }),
  shot(X('ignis-burn', -.6), 'nqin', 'Let it burn', fx([QIN.x + 2.8, QIN.top + 2.4, -1.2], [QIN.x, QIN.top + 1.5, -4.5], 32), { focus: IG }),
  shot(X('florin-bed', -1.2), 'nqi', 'Goodnight', push([VX + 1.6, G0 + 2, VZ + 2.4], [VX - 2.5, G0 + .8, VZ - 1.3], 36, .2), { focus: FL }),
  shot(X('aaron-no', -.6), 'nyan', 'No', fr(AA, 2.6, .5, .05, 30), { focus: AA }),
  shot(X('george-go', -.4), 'njin', 'Should Jin ride?', fx([JIN.x, G0 + 2.4, -66.5], [JIN.x, G0 + 2.4, JIN.z], 40), { focus: GE }),
  shot(X('vira-remembered', -.4), 'nchu', 'I remembered', fr(VI, 2.4, .3, .05, 26), { focus: VI }),
  shot(X('n-no-help', -.4), 'sbeacon', 'Not one banner', mv([LX + 22, PY - 6, LZ + 24], [LX + 20, PY - 5, LZ + 22], [LX, PY, LZ], [LX, PY + 14, LZ], 40)),

  // the siege: the prologue on the wall, the volleys, the battlements
  shot(CHARGE, 'siege', 'The shadow horde', mv([GX - 18, WALL_TOP + 4.4, 72.6], [GX - 17.5, WALL_TOP + 4.0, 73.6], [GX - 12, G0 + 2, 124], [GX - 11, G0 + 2.6, 120], 30)),
  shot(HORN - .3, 'siege', 'Bram raises his sword', mv([33.5, WALL_TOP + 1.2, 82.5], [33.3, WALL_TOP + 1.1, 82.1], [31.6, WALL_TOP + 2.0, 77.5], [31.8, WALL_TOP + 2.1, 77.5], 30), { focus: BR }),
  shot(W0 - 6.6, 'siege', 'Draw', mv([-1.5, WALL_TOP + 1.7, 85.5], [2.5, WALL_TOP + 1.7, 85.5], [1.5, WALL_TOP + 1.5, 77.4], [5.5, WALL_TOP + 1.5, 77.4], 38)),
  shot(HERO_REL - 1.05, 'siege', 'Anchor', mv(HERO_CHIN.clone().addScaledVector(HERO_DIR, .5).addScaledVector(HERO_RIGHT, 3.6).add(v(0, .25, 0)).toArray(), HERO_CHIN.clone().addScaledVector(HERO_DIR, .5).addScaledVector(HERO_RIGHT, 3.2).add(v(0, .22, 0)).toArray(), HERO_CHIN.clone().addScaledVector(HERO_DIR, .45).add(v(0, -.35, 0)).toArray(), HERO_CHIN.clone().addScaledVector(HERO_DIR, .45).add(v(0, -.33, 0)).toArray(), 38, 34), { fstop: 2.2, focus: ARCHER }),
  shot(HERO_REL - .45, 'siege', 'Loose!', whipCam(whipCam(
    fx(HERO_CHIN.clone().addScaledVector(HERO_DIR, -1.2).addScaledVector(HERO_RIGHT, 1.05).add(v(0, .75, 0)).toArray(), HERO_CHIN.clone().addScaledVector(HERO_DIR, 10).toArray(), 38),
    arrowCam(heroArrowAt, heroArrowVel, { mode: 'side', dist: .85, up: .2, fov: 50 }), HERO_REL + .1, .16),
    arrowCam(heroArrowAt, heroArrowVel, { mode: 'pov', back: 1.1, up: .18, fov: 46 }), HERO_REL + .42, .14)),
  shot(E7_DIES - .2, 'siege', 'The arrows fall', (() => { const z = walk(EW[7], E7_KEYS)(E7_DIES).z; return mv([GX + .8, G0 + 1.1, z - 7.5], [GX + .6, G0 + 1.0, z - 8.5], [GX - 4, G0 + 2.4, z], [GX - 4, G0 + 2.2, z - 2], 44); })()),
  shot(LOOSE[1] + .5, 'siege', 'Fire from the sky', mv([GX - 6, G0 + 1.2, 118], [GX - 5.6, G0 + 1.1, 117], [GX - 2, WALL_TOP + 4, 80], [GX - 2, WALL_TOP + 1, 82], 50, 46)),
  shot(W0 - .3, 'siege', 'Arrows in the dark', mv([GX + 34, G0 + 9, 98], [GX + 31, G0 + 10, 94], [GX, G0 + 8, 98], [GX - 3, G0 + 7, 95], 52)),
  shot(W0 + 3.15, 'siege', 'Onto the battlements', mv([13.8, WALL_TOP + 1.2, 74.0], [14.2, WALL_TOP + 1.3, 74.2], [17.5, WALL_TOP + 1.9, 77.3], [17.6, WALL_TOP + 1.7, 77.8], 42)),
  shot(W0 + 5.0, 'siege', 'Into the moat', mv([21.8, G0 + 1.6, 90.5], [21.6, G0 + 1.5, 90], [17.5, G0 + 10.5, 79.5], [17.5, G0 + .8, 82], 52, 48)),
  shot(W0 + 6.85, 'siege', 'The second walker', mv([45.2, WALL_TOP + 1.2, 74.0], [44.9, WALL_TOP + 1.3, 74.2], [41.5, WALL_TOP + 1.9, 77.3], [41.4, WALL_TOP + 1.8, 77.6], 42)),
  shot(W0 + 9.45, 'siege', 'The burning sky', mv([GX - 15, G0 + 15, 58], [GX - 13, G0 + 16, 60], [GX, G0 + 10, 100], [GX + 4, G0 + 9, 104], 48)),
  shot(X('k-help', -.5), 'siege', 'Save me!', fr(K, 2.5, .5, .05, 30), { focus: K }),
  // the ram, the shield wall, the gate
  shot(RAM0 - 1.1, 'siege', 'The ram', mv([GX + 7.6, G0 + 2.3, 92.5], [GX + 7, G0 + 2.1, 91], [GX, G0 + 1.8, 84], [GX, G0 + 2, 81.5], 46)),
  shot(RAM_HITS[1] - .35, 'siege', 'Brace!', mv([GX + .6, G0 + 5.4, 66.6], [GX + .5, G0 + 5.2, 67.1], [GX, G0 + 1.6, 75.4], [GX, G0 + 1.7, 75.8], 48), { focus: BR }),
  shot(RAM_HITS[2] - .3, 'siege', 'The gate cracks', mv([GX - 8.6, G0 + 4.6, 87.2], [GX - 8.0, G0 + 4.4, 86.6], [GX, G0 + 1.4, 82], [GX, G0 + 1.5, 81.4], 44)),
  shot(RAM_HITS[3] - .3, 'siege', 'Heave', mv([GX + 8.6, G0 + 2.6, 86.5], [GX + 8, G0 + 2.4, 86], [GX, G0 + 1.8, 81], [GX, G0 + 1.8, 80.5], 44)),
  shot(B_ - .25, 'siege', 'The gate bursts', fx([GX + 2.4, G0 + 1.5, 66.5], [GX, G0 + 2.4, 76], 52)),
  shot(B_ + 1.6, 'siege', 'Shield to shield', mv([GX - 6.0, G0 + 1.8, 70.0], [GX - 5.8, G0 + 1.8, 70.3], [GX - 1.8, G0 + 1.8, 72.8], [GX - 1.8, G0 + 1.8, 73.0], 40)),
  shot(B_ + 3.1, 'siege', 'The line holds', mv([GX - .9, G0 + 2.6, 67.3], [GX - .6, G0 + 2.7, 67.6], [GX, G0 + 1.8, 74], [GX, G0 + 1.8, 74], 44), { focus: BR }),
  shot(X('b-go', -.4), 'siege', 'Run!', mv([28.7, WALL_TOP - 1, 75.4], [28.8, WALL_TOP - 1.2, 75.3], [29.5, G0 + 2, 71.6], [29.5, G0 + 2, 71.8], 40), { focus: BR }),
  shot(M_ - .1, 'siege', 'The melee', mv([33.5, G0 + 4.6, 67.4], [33.0, G0 + 4.4, 67.0], [29, G0 + 1.4, 73.5], [28.6, G0 + 1.4, 73.5], 50)),
  shot(M_ + 1.0, 'siege', 'Bram strikes', fx([26.2, G0 + 2.2, 69.6], [29.2, G0 + 1.8, 72.8], 38), { focus: BR }),
  shot(M_ + 2.6, 'siege', 'The fallen', mv([33.8, G0 + 3.4, 68.2], [33.4, G0 + 3.6, 67.8], [29, G0 + 1.0, 72.5], [29, G0 + 1.2, 72.5], 48)),
  shot(VL_IN - .2, 'siege', 'The Harbinger', mv([GX - .1, G0 + 3.8, 70.2], [GX, G0 + 3.6, 70.4], [29.4, G0 + 2.8, 77], [29.5, G0 + 2.9, 76.2], 46), { focus: VL }),
  shot(M_ + 5.6, 'siege', 'The sweep', fx([24.5, G0 + 2.0, 72.8], [29.5, G0 + 1.8, 74.5], 46)),
  shot(M_ + 7.0, 'siege', 'Alone', mv([33.4, G0 + 1.9, 72.2], [33.2, G0 + 1.9, 72.4], [29.5, G0 + 2.0, 75.4], [29.5, G0 + 2.0, 75.4], 40), { focus: BR }),
  shot(M_ + 8.4, 'siege', 'Sparks', fx([GX - 1.15, G0 + 2.4, 72.2], [GX, G0 + 2.9, 76.4], 32), { focus: VL }),
  shot(M_ + 9.5, 'siege', 'Thrown', fx([GX + 7.2, G0 + 2.1, 71.2], [GX, G0 + 1.4, 72.4], 48)),
  shot(M_ + 11.0, 'siege', 'He rises', mv([30.6, G0 + 3.0, 74.6], [30.5, G0 + 2.8, 74.4], [29.8, G0 + .8, 70.2], [29.8, G0 + 1.6, 70.4], 40), { focus: BR }),
  shot(N_ - .2, 'siege', 'The last charge', mv([31.4, G0 + 3.2, 78.6], [31.2, G0 + 3.3, 78.4], [29.6, G0 + 1.2, 71], [29.6, G0 + 1.5, 73], 46)),
  shot(N_ + 3.0, 'siege', 'Steel', fx([32.4, G0 + 1.8, 73.0], [29.6, G0 + 2.1, 75.4], 40)),
  shot(N_ + 5.25, 'siege', 'The final blow', fx([GX - 2.3, G0 + 1.0, 73.0], [GX, G0 + 1.9, 75.2], 34), { focus: BR }),
  shot(N_ + 6.6, 'siege', 'He fell', mv([GX + 2.6, G0 + 2.6, 72.0], [GX + 3.4, G0 + 4.8, 69.4], [GX, G0 + .4, 74.0], [GX, G0 + 1.0, 75.6], 38, 46), { focus: BR }),

  // Fall
  shot(X('n-peak', -2.5), 'fall', 'Flight', track(K, [1.7, 2.1, 3.3], [0, -.1, 0], 46), { focus: K }),
  shot(X('n-peak', 4.2), 'fall', 'They come', mv([LX + 9, PY + 3, LZ + 8], [LX + 8, PY + 2.6, LZ + 7], [LX, PY + 1.4, LZ], [LX + 1, PY + 1.4, LZ + 1], 40)),
  shot(X('k-why', -.6), 'fall', 'Why did no one come', fx([LX + 4.5, PY + 2.5, LZ + 4.5], [LX + 1.6, PY + 1.3, LZ + 1.6], 28), { focus: K }),
  shot(X('pell-taught', -.4), 'fall', 'You taught them', fx([LX - 4.2, PY + 2.6, LZ + 4.5], [LX - 2.0, PY + 1.5, LZ + 2.0], 28), { focus: PE }),
  shot(X('n-king-dies', -.2), 'fall', 'The Old Court dies', fx([LX + 4.4, TOWER_Y + 4.8, LZ + 5.2], [LX + 1.2, TOWER_Y + .5, LZ + 1.8], 40)),

  // VIII · Move East & Ashes of the Oath
  shot(X('n-ruins', -2.2), 'ashes', 'The Citadel in ruins', mv([GX + 2.2, G0 + 5.0, 44], [GX + 1.4, G0 + 4.2, 30], [TH[0], G0 + 4.8, -2], [TH[0], G0 + 4.4, -2], 50)),
  shot(X('n-ilian-crowned', -.6), 'ashes', 'Ilian crowned', fx([TH[0] + 2.0, G0 + 2.2, STEP_Z + 7.4], [TH[0], G0 + 1.4, STEP_Z + 1.2], 42), { focus: IL }),
  shot(X('n-move-east', -.5), 'emove', 'The move east', mv([65, G0 + 3.8, -30], [67, G0 + 3.6, -28], [46, G0 + 2.4, -15], [52, G0 + 2.0, -22], 46)),
  shot(X('n-small-palace', -.4), 'east', 'A smaller palace', mv([EAST.x + 6.2, G0 + 2.8, EAST.z + 10.6], [EAST.x + 5.4, G0 + 2.4, EAST.z + 9.2], [EAST.x, G0 + 1.8, EAST.z - 1.5], [EAST.x, G0 + 1.6, EAST.z], 46), { focus: IL }),
  shot(X('ilian-summon', -.3), 'east', 'Summon the realms', fx([EAST.x - 1.2, G0 + 1.8, EAST.z + 4.6], [EAST.x, G0 + 1.1, EAST.z + 1.4], 34), { focus: IL }),
  shot(X('n-no-listen', -.4), 'nqi', 'Qi ignores the seal', fx([112, G0 + 3.2, 36], [100, G0 + 1.6, 33], 44)),
  shot(X('n-no-listen', 4.9), 'jin', 'United Jin stands apart', fx([JIN.x, G0 + 2.8, -68.2], [JIN.x, G0 + 4.2, -76.5], 58)),
  shot(X('ignis-strongest', -.6), 'aqin', 'The strongest makes the rules', fx([QIN.x + 2.8, QIN.top + 2.2, -1.2], [QIN.x, QIN.top + 1.5, -4.5], 30), { focus: IG }),
  shot(X('n-age', -.4), 'ashes', 'The Age of Broken Blocks', mv([GX, G0 + 26, 148], [GX + 20, G0 + 54, 175], [GX + 10, G0 + 4, 20], [GX, G0 + 4, 0], 46, 54)),
];
shots.sort((a, b) => a.at - b.at);
if (CAM_V2) {
  // the throw off the wall seen from outside, framing the full rising-and-falling knockback arc over the parapet
  shots.push(shot(W0 + 8.92 - .08, 'siege', 'Off the wall', mv([49.5, WALL_TOP + 2.8, 86.5], [49.0, WALL_TOP + 2.4, 86.0], [41.5, WALL_TOP + 1.2, 79.0], [41.5, WALL_TOP - 2.0, 80.5], 58)));
  // "Run!" cut in two: Bram's order, then the line holding as the Praetorians kill (543.9 s) and Bram's kill (545.1 s)
  shots.push(shot(XE('b-go', -1.85), 'siege', 'Hold the gate', mv([24.8, G0 + 2.3, 67.6], [25.2, G0 + 2.2, 67.9], [30.6, G0 + 1.7, 73.0], [30.4, G0 + 1.7, 73.0], 44), { focus: BR }));
  // the sweep from the front and wide, so both Praetorians Vex-Ahl throws stay in the picture to the ground
  const sw = shots.find(x => x.name === 'The sweep');
  sw.cam = mv([29.5, G0 + 4.6, 64.2], [29.6, G0 + 4.3, 64.8], [29.5, G0 + 1.6, 73.4], [29.5, G0 + 1.5, 73.2], 56);
  // frame the animated glTF Siege Ballista + IK operator (three-quarter front view) after ender10 completes its fall
  const sky = shots.find(x => x.name === 'The burning sky');
  if (sky && RIG_V2) {
    sky.at = W0 + 9.9;
    sky.cam = mv([16.3, WALL_TOP + 2.3, 74.0], [16.0, WALL_TOP + 2.2, 74.3], [14.2, WALL_TOP + 1.1, 77.2], [13.8, WALL_TOP + 1.1, 78.8], 44);
  }
  // SWORD_FIGHT.md Case 3 Stage 4: low Dutch-tilt close-up on Bram rising from the dirt scar while Vex-Ahl looms behind
  const rises = shots.find(x => x.name === 'He rises');
  if (rises) {
    const baseRises = mv([31.6, G0 + 1.5, 72.8], [31.2, G0 + 1.75, 72.5], [29.6, G0 + .95, 70.4], [29.6, G0 + 1.55, 70.5], 38);
    rises.cam = (t, k) => ({ ...baseRises(t, k), roll: lerp(.18, .05, k) });
    rises.lens = { fstop: 2.2, focus: BR };
  }
  // Unobstructed medium two-shot for Bram's golden_sword vs Vex-Ahl's netherite_sword X-bind
  const steel = shots.find(x => x.name === 'Steel');
  if (steel) steel.cam = mv([26.6, G0 + 1.85, 72.4], [26.9, G0 + 1.95, 72.6], [29.6, G0 + 2.0, 75.4], [29.6, G0 + 2.1, 75.4], 40);
  shots.sort((a, b) => a.at - b.at);
}

// each shot's lens before the cameras are wrapped (the look below keys a close shot from the side the face is turned to)
for (const sh of shots) { try { sh.fov0 = sh.cam(sh.at, 0)?.fov; } catch { sh.fov0 = undefined; } }
const SHAKES = [
  ...RAM_HITS.map(t => [t, .22]),
  [BURST, .45],
  [VL_IN, .28],
  ...BAT.impacts.filter(i => i.weight >= 3).map(i => [i.t, .18]),
  ...BAT.impacts.filter(i => i.weight === 2 && i.res !== 'block').map(i => [i.t, .06]),
  ...BAT.impacts.filter(i => i.t >= VL_IN && (i.res === 'parry' || i.res === 'shrug' || i.res === 'block')).map(i => [i.t, .15]),
  // Bram's last stand: every blow he gives or takes against the horde shakes the lens harder (WAR_ANIMATION.md, "Intensity")
  ...BAT.impacts.filter(i => i.t >= VL_IN && (i.by === BR || i.to === BR)).map(i => [i.t, i.weight >= 3 ? .26 : .12]),
];
// a punch-in on the heavy blows: the lens jumps 7% tighter and eases back over half a second, rolling a little
const KICKS = BAT.impacts.filter(i => i.weight >= 3 || (i.t >= VL_IN && (i.by === BR || i.to === BR) && i.res !== 'block')).map(i => i.t);
const shaken = cam => (t, k) => {
  const c = cam(t, k);
  c.pos.lerp(c.look, Math.min(.08, .5 / Math.max(1, c.pos.distanceTo(c.look))) * k);
  let a = 0;
  for (const [t0, s] of SHAKES) { const d = t - t0; if (d >= 0 && d < 1) a += s * Math.exp(-d * 6); }
  if (a > .002) {
    const n = v(Math.sin(t * 61.3) + Math.sin(t * 23.1), .7 * (Math.sin(t * 47.9 + 1.3) + Math.sin(t * 17.3)), Math.sin(t * 53.1 + 2.1) + Math.sin(t * 29.7)).multiplyScalar(a * .5);
    c.pos.add(n); c.look.add(n.multiplyScalar(.4));
    c.roll = (c.roll ?? 0) + Math.sin(t * 37.3) * a * .06;
  }
  let kick = 0; for (const t0 of KICKS) { const d = t - t0; if (d >= 0 && d < .6) kick = Math.max(kick, Math.exp(-d * 9)); }
  if (kick > .01) c.fov *= 1 - .07 * kick;
  return c;
};
if (!CAM_V2) for (const sh of shots) sh.cam = shaken(keyed(sh.cam));
else {
  // the slow creep of every shot stays; the shake comes from the blows the shot sees (impactCam), built on first use
  const creep = cam => (t, k) => { const c = cam(t, k); c.pos.lerp(c.look, Math.min(.08, .5 / Math.max(1, c.pos.distanceTo(c.look))) * k); return c; };
  // camera-shots (CAMERA_SHOTS.md 12, "every shot moves, from its first frame to its last"): outside the battle the
  // creep is driven by the shot's own time, not its eased k: a face pushes in 8.5% a second (to a quarter nearer, a
  // third larger), bodies that wait 4% a second and no more than 0.45 m a second. It is a push of the lens (the field of
  // view narrows by the same share), not of the camera: moved forward, the camera blew a foreground block up to half the
  // garden's frame and crept toward walls. The siege keeps its 8% creep: its knockback arcs are framed to the edge.
  const pushOn = (cam, sh) => (t, k) => {
    const c = cam(t, k), d = c.pos.distanceTo(c.look), s = Math.max(0, t - sh.at), face = d < 4.5 && (c.fov ?? 40) <= 36;
    const share = face ? Math.min(.24, .085 * s) : Math.min(.2, .04 * s, .45 * s / Math.max(1, d));
    c.fov = 2 * Math.atan(Math.tan((c.fov ?? 40) * Math.PI / 360) * (1 - share)) * 180 / Math.PI;
    return c;
  };
  for (const sh of shots) { const base = (sh.scene === 'siege' || !PUSH_ON ? creep : c => pushOn(c, sh))(keyed(sh.cam)); let cam = null; sh.cam = (t, k) => (cam ??= impactCam(base, camImpacts()))(t, k); }
}

// ------------------------------------------------------------------ cinematic-look: a look on every shot
// Picked by the scene's colour idea (CINEMATIC_LOOK.md 4 and its "Known limits": goldenHour, neutral with side 'face'
// and overcastBattle are ready; duskSmoke with its band at 0.3; blueNight; backlitFire for Qin's wide and medium shots,
// its close-ups go to goldenHour; pinkDusk not used). The subject is the shot's own focus, and a close shot keys the side the
// face is turned to. The film's own light() still lights a shot when the looks are off (?look=off, or L).
const VOID = withLook(LOOKS.blueNight, {
  name: 'voidNight', key: { color: '#d08aff' }, rim: { color: '#c8a8ff' }, ambient: { sky: '#3a2a6a', ground: '#2a1a40' },
  sky: { zenith: '#0a0414', mid: '#2a1048', horizon: '#5a2484', glow: '#a04ae0', anti: '#1a0a2a', cloud: '#2a1440' }, haze: { color: '#3a1a5a' },
});
const NIGHT_SCENES = ['light', 'realms', 'rchu', 'rqi', 'ryan', 'rjin', 'sbeacon', 'nqin', 'nqi', 'nyan', 'njin', 'nchu', 'fall'];
const SCENE_LOOK = {
  oath: 'goldenHour', beacon: 'goldenHour', prank: 'goldenHour', emove: 'goldenHour',
  garden: 'neutral', disinherit: 'neutral', qi: 'neutral', yan: 'neutral', jin: 'neutral',
  qin: 'backlitFire', siege: 'blueNight', // the siege is at night (between the night beacons and the fall): the burning city is the warm light behind
  chu: 'overcastBattle', ashes: 'overcastBattle', east: 'overcastBattle',
  scheme: 'duskSmoke', aqin: 'duskSmoke', rift: 'duskSmoke',
  rvoid: VOID, ...Object.fromEntries(NIGHT_SCENES.map(n => [n, 'blueNight'])),
  ride: t => t > X('n-dawn', .5) ? 'goldenHour' : 'blueNight',
  again: t => t > X('n-nobody-came', -.4) ? 'blueNight' : 'goldenHour',
};
const DARK_SKIN = new Set([AA, ...norths]);
const BOUNCE = { color: '#f2c8a8', intensity: .9, az: 14, el: -10 }; // the guide's bounce for a dark skin (Known limits 4)
for (const sh of shots) {
  const pick = SCENE_LOOK[sh.scene]; if (!pick) continue;
  const subject = sh.lens?.focus?.isObject3D ? sh.lens.focus : undefined;
  if (subject && Object.keys(sh.lens).length === 1) delete sh.lens; // the look's lens focuses on the subject
  const close = !!subject && (sh.fov0 ?? 40) <= 34;
  sh.look = t => {
    let name = typeof pick === 'function' ? pick(t) : pick;
    if (close && name === 'backlitFire') name = 'goldenHour'; // backlit close-ups are flat (Known limits 9); Qin is by day
    const spec = typeof name === 'string' ? { name } : { look: name };
    if (subject) spec.subject = subject;
    if (close) spec.side = 'face';
    if (name === 'duskSmoke') spec.rim = { edge: .3 };
    if (subject && DARK_SKIN.has(subject)) spec.bounce = BOUNCE;
    return spec;
  };
}
shots.splice(0, shots.length, ...rig.shots(shots));
const shotAt = t => { let s = shots[0]; for (const x of shots) { if (x.at > t) break; s = x; } return s; };

// ------------------------------------------------------------------ arrows, crowd, weather, physics, overlay, soundtrack
// the arrows of the siege: real ballistic arcs, fire arrows from the second volley (the burning sky), arrows that stay
// where they land; an arrow that finds a body goes with it (the body falls)
const flames = new T.InstancedMesh(new T.BoxGeometry(.13, .13, .22), new T.MeshBasicMaterial({ color: new T.Color(3.2, 1.3, .35) }), ARROW_N);
flames.frustumCulled = false; flames.castShadow = false; scene.add(flames);
function drawArrows(t, sceneName) {
  flames.count = 0;
  if (sceneName !== 'siege') return;
  let n = 0, nf = 0;
  for (const a of VOLLEYS) {
    const u = t - a.t0; if (u < 0 || n >= ARROW_N) continue;
    if (a.hit !== null && u > a.flight) continue;
    const T0 = a.flight, k = Math.min(u, T0), vx = (a.to[0] - a.from[0]) / T0, vz = (a.to[2] - a.from[2]) / T0, vy = (a.to[1] - a.from[1] + 4.9 * T0 * T0) / T0;
    _p.set(a.from[0] + vx * k, a.from[1] + vy * k - 4.9 * k * k, a.from[2] + vz * k);
    _d.set(vx, vy - 9.8 * k, vz).normalize(); _q.setFromUnitVectors(Z, _d);
    if (u > T0) _p.addScaledVector(_d, .3);
    _m.compose(_p, _q, _s); arrowMesh.setMatrixAt(n, _m);
    // ARCHERY.md §2 & §4b: crisp 2-3 frame white air-streak trails behind fast airborne arrows
    if (CAM_V2 && u < T0 && (a.streak || u < .45 || n % 5 === 0)) {
      BOLT_STREAKS.show([_p.x, _p.y, _p.z], [vx, vy - 9.8 * k, vz], { length: a.streak ? 2.6 : 1.9, alpha: a.streak ? .85 : .55 });
    }
    if (a.fire && u < T0 + 2.2) {
      const fl = u > T0 ? Math.max(0, 1 - (u - T0) / 2.2) : 1, f = (.8 + .35 * Math.sin(t * 40 + n)) * fl;
      _p.addScaledVector(_d, .42); _s.setScalar(f); _m.compose(_p, _q, _s); flames.setMatrixAt(nf++, _m); _s.setScalar(1); _p.addScaledVector(_d, -.42);
    }
    _p.addScaledVector(_d, -.36); _m.compose(_p, _q, _s); fletch.setMatrixAt(n, _m);
    n++;
  }
  arrowMesh.count = fletch.count = n; flames.count = nf;
  arrowMesh.instanceMatrix.needsUpdate = fletch.instanceMatrix.needsUpdate = flames.instanceMatrix.needsUpdate = true;
}

// ARCHERY.md §2 & §4b: quivering arrows embedded in shields & Vex-Ahl's chest across shots (attachStuckArrow)
const makeStuckArrowMesh = () => {
  const g = new T.Group();
  const shaft = new T.Mesh(new T.BoxGeometry(.045, .045, .78), new T.MeshStandardMaterial({ color: 0x6a4424, roughness: .8 }));
  const tip = new T.Mesh(new T.BoxGeometry(.06, .06, .12), new T.MeshStandardMaterial({ color: 0xb8c0c8, metalness: .7, roughness: .3 }));
  tip.position.z = .42;
  const fl = new T.Mesh(new T.BoxGeometry(.16, .02, .18), new T.MeshStandardMaterial({ color: 0xf4f4f0 }));
  fl.position.z = -.34;
  g.add(shaft, tip, fl);
  return g;
};
const STUCK_ARROWS = CAM_V2 ? [
  // Arrows bristling in Praetorian shields (on handL's -Y front plank face!)
  G7.props.shield && attachStuckArrow(G7.props.shield, makeStuckArrowMesh(), { at: [.08, -.28, -.12], rot: [-Math.PI / 2 + .18, .12, 0], tHit: W0 + 3.8, until: W0 + 18 }),
  g0.props.shield && attachStuckArrow(g0.props.shield, makeStuckArrowMesh(), { at: [-.10, -.28, .06], rot: [-Math.PI / 2 - .14, -.1, 0], tHit: B_ + 1.4, until: N_ + 20 }),
  BR.props.shield && attachStuckArrow(BR.props.shield, makeStuckArrowMesh(), { at: [.11, -.28, -.08], rot: [-Math.PI / 2 + .15, .08, 0], tHit: B_ + 2.8, until: M_ + 7.6 }),
  // Vex-Ahl stalks unflinchingly through archer fire with two arrows bristling from his chest (ARCHERY.md §4b)
  attachStuckArrow(VL.chest, makeStuckArrowMesh(), { at: [-.14, .22, -.34], rot: [.16, .12, 0], tHit: VL_IN + .55, until: N_ + 30 }),
  attachStuckArrow(VL.chest, makeStuckArrowMesh(), { at: [.16, .34, -.35], rot: [-.12, -.18, 0], tHit: M_ + 5.2, until: N_ + 30 }),
].filter(Boolean) : [];

// The armies: every soldier an instanced copy of a finished cast figure (film/guides/CHARACTER.md, "Every character,
// soldiers too"): the realm's own armour, helmet, cloth and weapons, a painted face that acts (stern at rest, fierce in
// a charge or a rally, afraid when he breaks, eyes shut in death), and elbows and knees that bend with the gait
// (cineArmy.js createModelArmy over cineCrowd.js). Never boxes with a skin-coloured head (the user, episode 1 at 6:07).
// character-surface: each army's template is surfaced once with { floor: false } (a material with a light of its own
// cannot be merged into the crowd's atlases) and the crowd's own materials get the floor (createSurfacedArmy).
const modelArmy = o => !SURFACE_ON ? createModelArmy(scene, { faceSets: EXPRESSIONS, ...o })
  : createSurfacedArmy(scene, createModelArmy, { faceSets: EXPRESSIONS, ...o, figure: () => { const f = o.figure(); if (f.userData.kit) surfaceFigure(f, { skin: f.userData.kit.skin, floor: false }); return f; } }).army;
const praetorianArcher = () => { const f = citadelGuard(2, 'sword'); f.props.sword?.removeFromParent(); f.props.shield?.removeFromParent(); delete f.props.sword; delete f.props.shield; f.props.bow = bow(f.handL); f.props.bow.rotation.x = -Math.PI / 2; return f; };
// the End-Walker cast figure is a giant (legs of 1.5 m); the horde's shots were framed on figures about 2.3 m tall
const ENDER_H = 2.3, enderScale = (() => { const f = endWalker(99); f.updateMatrixWorld(true); const h = new T.Box3().setFromObject(f).getSize(new T.Vector3()).y; f.traverse(o => { o.geometry?.dispose?.(); }); return ENDER_H / h; })();
const HORDE = modelArmy({ n: HORDE_N, figure: () => endWalker(7), weapon: 'none', scale: enderScale });
const WALL_ARCHERS = modelArmy({ n: ARCHER_X.length, figure: praetorianArcher, weapon: 'bow' });
function drawSiegeCrowds(t, sceneName) {
  HORDE.hide(); WALL_ARCHERS.hide();
  if (sceneName !== 'siege') return;
  const horde = [];
  for (let i = 0; i < HORDE_N; i++) {
    if (i < 24 && Object.values(HERO_LANES).includes(hordeLane(i))) continue;
    const dt = HORDE_DEAD.get(i) ?? Infinity, u = t - dt;
    if (u > 1.4) continue; // dissolved into smoke
    const x = hordeX(i), z = hordeZ(i, u > 0 ? dt : t) + (u > 0 ? .3 * clamp(u * 4) : 0), moving = u <= 0 && hordeMoving(i, t);
    const fall = u > 0 ? ease(clamp((u - .1) / .45)) : 0;
    // the charge: a loping stride, arms reaching; standing, a sway and a head that turns
    horde.push({ x, y: G(x, z), z, yaw: N, phase: moving ? t * 9.4 + i * 1.7 : t * .8 + i, stride: moving ? 1 : 0, lean: moving ? .3 : 0, dead: fall, fallDir: 1, attack: moving ? 0 : 0, armL: moving ? undefined : .25 + .05 * Math.sin(t * 1.3 + i), armR: moving ? undefined : .25 + .05 * Math.sin(t * 1.1 + i * 2) });
  }
  HORDE.draw(horde);
  if (t < BRAM_DOWN + 30) {
    // ARCHERY.md §1 & §4b: staggered draw -> anchor -> release -> follow-through (0.2-0.5 s offsets, side-on stance)
    WALL_ARCHERS.draw(ARCHER_X.filter((x, j) => j !== 5).map((x, j) => {
      let aL = .12, aR = .1, yaw = S, dr = 0;
      if (t > DRAW - .5) {
        const stagger = (j % 5) * .11;
        aL = lerp(.12, 1.58, ease(clamp((t - DRAW + .5 - stagger * .4) / .5)));
        const rel = LOOSE.map(L => t - (L + stagger)).filter(d => d > -1.35).sort((a, b) => Math.abs(a) - Math.abs(b))[0] ?? 9;
        // draw (0.5 s) -> anchor hold (0.35 s) -> crisp release snap back -> follow-through
        if (rel < -.35) { aR = lerp(.85, 2.25, ease(clamp((rel + .95) / .6))); dr = clamp((rel + .95) / .6); }
        else if (rel < 0) { aR = 2.25 + Math.sin(t * 18 + j) * .02; dr = 1; } // anchor tremor
        else if (rel < .25) { aR = lerp(2.55, 1.15, ease(rel / .25)); dr = 1 - rel / .25; } // string hand springs back past ear
        else aR = .95;
        if (CAM_V2) yaw = S + .42; // side-on archery stance (ARCHERY.md §1)
      }
      return { x, y: WALL_TOP, z: 77.35, yaw, armL: aL, armR: aR, draw: dr, elbowR: .2 + 1.5 * dr, elbowL: .06 };
    }));
  }
}

// the realms' camps: a copy of each realm's own soldier (Qin crossbow-spearmen, Chu bog archers, Qi mariners, Yan scouts,
// Jin wardens) and the End-Walkers coming out of the rift
const CAMP_ARMY = {
  qin: modelArmy({ n: 90, figure: () => qinSoldier(1, 'spear'), weapon: 'spear' }),
  chu: modelArmy({ n: 40, figure: () => bogArcher(1), weapon: 'bow' }),
  qi: modelArmy({ n: 40, figure: () => qiMariner(1), weapon: 'spear' }),
  yan: modelArmy({ n: 40, figure: () => yanScout(0), weapon: 'spear' }),
  jin: modelArmy({ n: 40, figure: () => jinWarden(1), weapon: 'axe' }),
  ender: modelArmy({ n: 110, figure: () => endWalker(5), weapon: 'none', scale: enderScale }),
};
function drawCrowd(t, sceneName) {
  for (const a of Object.values(CAMP_ARMY)) a.hide();
  let list = null, kind = null, n = 0;
  const realms = Object.keys(CAMPS);
  if (sceneName === 'prank') {
    n = 200; kind = i => realms[i % 5];
    list = i => {
      const r = realms[i % 5], [cx, cz] = CAMPS[r], j = Math.floor(i / 5), x = cx - 4 + (j % 6) * 1.4, z = cz + 6 + Math.floor(j / 6) * 1.6;
      const k = clamp((t - ARRIVE + 5 - (j % 7) * .2) / 7);
      return { x, z: lerp(130, z, ease(k)), run: k > 0 && k < 1, yaw: N, seed: i };
    };
  }
  if (sceneName === 'again' && t < AGAIN3 - .2) {
    n = 60; kind = i => i % 2 ? 'jin' : 'chu';
    list = i => { const [cx, cz] = CAMPS[i % 2 ? 'jin' : 'chu'], j = i >> 1; return { x: cx - 3 + (j % 6) * 1.4, z: cz + 6 + Math.floor(j / 6) * 1.6, run: false, yaw: N, seed: i }; };
  }
  if (sceneName === 'rift' && t > OPEN + 3) {
    n = 110; kind = () => 'ender';
    list = i => { const k = clamp((t - OPEN - 3 - (i % 12) * .3) / 8); return { x: DX - 10 + (i % 12) * 1.8, z: DZ - 2 - k * 14 - Math.floor(i / 12) * 1.8, run: k > 0 && k < 1, yaw: N, seed: i }; };
  }
  if (sceneName === 'qin' || sceneName === 'realms' || sceneName === 'aqin') {
    n = 90; kind = () => 'qin';
    list = i => ({ x: QIN.x - 14 + (i % 15) * 2, z: 6 + Math.floor(i / 15) * 2, run: false, yaw: N, seed: i, raise: sceneName === 'realms' && t > X('ignis-rally', .3) });
  }
  if (!list) return;
  const per = {};
  for (let i = 0; i < n; i++) {
    const p = list(i), k = kind(i);
    // nobody in the ranks is a statue: a man waiting shifts and looks about; a rally raises the weapon with a yell
    const f = { x: p.x, y: G(p.x, p.z), z: p.z, yaw: p.yaw + (p.run ? 0 : .12 * Math.sin(t * .4 + p.seed * 1.3)), phase: p.run ? t * 9 + p.seed : t * .6 + p.seed, stride: p.run ? 1 : 0, headPitch: p.run ? 0 : .06 * Math.sin(t * .5 + p.seed), brandish: p.raise ? .85 + .15 * Math.sin(t * 3 + p.seed) : 0 };
    (per[k] ??= []).push(f);
  }
  for (const [k, l] of Object.entries(per)) CAMP_ARMY[k].draw(l);
}

const FLAKE_N = 400;
const flakes = new T.InstancedMesh(new T.BoxGeometry(.06, .06, .06), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, depthWrite: false }), FLAKE_N);
flakes.frustumCulled = false; scene.add(flakes);
function drawWeather(t, sceneName) {
  flakes.count = 0;
  const kind = ['yan', 'ryan', 'nyan'].includes(sceneName) || (sceneName === 'ride' && t > X('n-ride', 3.0)) ? 'snow'
    : (sceneName === 'siege' && t > X('n-walls', 4)) || sceneName === 'ashes' || sceneName === 'fall' ? 'ash'
      : sceneName === 'rift' && t > OPEN ? 'void'
        : sceneName === 'realms' || sceneName === 'qin' || sceneName === 'aqin' ? 'ember' : null;
  if (!kind) return;
  const cam = stage.camera.position, col = { snow: 0xffffff, ash: 0x9a9490, void: 0x42f0ff, ember: 0xff9a40 }[kind];
  flakes.material.color.setHex(col);
  flakes.material.color.multiplyScalar(kind === 'void' || kind === 'ember' ? 2.4 : 1);
  for (let i = 0; i < FLAKE_N; i++) {
    const r1 = (i * .6180339) % 1, r2 = (i * .4142135) % 1, r3 = (i * .7320508) % 1;
    const fall = kind === 'snow' ? 3.2 : kind === 'ember' ? -1.4 : kind === 'void' ? -.8 : .9, wind = kind === 'snow' ? 4 : .6;
    const y = (((r2 * 14 - t * fall) % 14) + 14) % 14;
    _p.set(cam.x - 12 + ((r1 * 24 + t * wind) % 24), cam.y - 5 + y, cam.z - 12 + r3 * 24 + Math.sin(t + i) * .4);
    _q.identity(); _s.setScalar(kind === 'snow' ? 1 : .7); _m.compose(_p, _q, _s); flakes.setMatrixAt(i, _m);
  }
  _s.setScalar(1); flakes.count = FLAKE_N; flakes.instanceMatrix.needsUpdate = true;
}

const directors = {
  oath: directOath, qin: directRealmDay('qin'), chu: directRealmDay('chu'), qi: directRealmDay('qi'), yan: directRealmDay('yan'), jin: directRealmDay('jin'),
  beacon: directBeacon, garden: directGarden, scheme: directScheme, light: directLight,
  realms: directRealms, rchu: directRealms, rqi: directRealms, ryan: directRealms, rjin: directRealms,
  ride: directRide,
  prank: directPrank, again: directAgain, rift: directRift, rvoid: directRift, siege: directSiege,
  sbeacon: directSiegeBeacon, nqin: directRealmsNo, nqi: t => t > X('n-no-listen', -.6) ? directAshes(t) : directRealmsNo(t), nyan: directRealmsNo, njin: directRealmsNo, nchu: directRealmsNo,
  fall: directFall, ashes: directAshes, emove: directAshes, east: directAshes, disinherit: directGarden, aqin: directAshes, jin: t => t > X('n-no-listen', -.6) ? directAshes(t) : directRealmDay('jin')(t),
};
const HEAVY = [...BAT.impacts.filter(i => i.weight >= 3).map(i => [i.t, .1]), ...BAT.impacts.filter(i => i.weight === 2 && i.res !== 'block').map(i => [i.t, .04])].sort((a, b) => a[0] - b[0]);
// v2: per-fighter hit-stops + unmistakable camera impact weights (CAMERA_SHOTS.md §4):
//   heavy/launch/shatter -> 4-frame freeze (0.167 s) + strong directional kick + 3.7° roll + 12% punch-in
//   hero clash/kill/parry -> 2-3 frame freeze + crisp shake + 8% punch-in
//   medium landed blow -> 2-3 frame freeze + directional kick + 5% punch-in
function v2ImpactSpec(i) {
  const hero = i.by === BR.name || i.to === BR.name || i.by === VL.name || i.to === VL.name;
  const blocked = i.res === 'block' || i.res === 'dodge' || i.res === 'miss';
  if (i.weight >= 3 || i.res === 'launch' || i.res === 'shatter') {
    return { stop: 4 / 24, shake: hero ? .58 : .48, punch: .12, roll: .065 };
  }
  if (hero && !blocked) {
    return { stop: i.res === 'parry' ? 2 / 24 : 3 / 24, shake: i.res === 'parry' ? .32 : .38, punch: .08, roll: .04 };
  }
  if (i.weight >= 2 && !blocked) {
    return { stop: 2.5 / 24, shake: .22, punch: .05, roll: .025 };
  }
  return {};
}
const STOPS_BY = {};
const bodyTime = (name, t) => (STOPS_BY[name] ??= hitStop(
  BAT.impacts.filter(i => i.by === name || i.to === name).map(i => (CAM_V2 ? { ...i, ...v2ImpactSpec(i) } : i)),
))(t);
const hitstop = CAM_V2 ? hitStop(BAT.impacts.map(i => ({ ...i, ...v2ImpactSpec(i) }))) : t => { for (const [h, d] of HEAVY) if (t >= h && t < h + d) return h; return t; };
/** The blows for the camera (CAMERA_SHOTS.md): where each lands, the way the one struck goes, the hero's; the ram. */
let CAM_IMPACTS = null;
const camImpacts = () => CAM_IMPACTS ??= [
  ...impactsAt().map(i => {
    const a = fighterPlace(i.by, i.t), b = fighterPlace(i.to, i.t), dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1;
    const hero = i.by === BR.name || i.to === BR.name;
    return { t: i.t, weight: i.weight, res: i.res, by: i.by, to: i.to, at: i.at, dir: [dx / d, -.35, dz / d], hero, ...(CAM_V2 ? v2ImpactSpec(i) : {}) };
  }),
  ...[...RAM_HITS, BURST].map(t => ({ t, weight: 3, res: 'ram', at: [GX, G0 + 2.4, 78.4], dir: [0, -.3, -1], felt: true, ...(CAM_V2 ? { shake: t === BURST ? .68 : .56, punch: .12, roll: .065 } : {}) })),
];
let IMPACTS = null;
/** every blow with the point where it lands (between the two bodies, at chest height) */
const impactsAt = () => IMPACTS ??= BAT.impacts.map(i => {
  const a = fighterPlace(i.by, i.t), b = fighterPlace(i.to, i.t), sb = PLAN[i.to][segAt(i.to, i.t)];
  const y = (sb.y ?? G(b.x, b.z)) + (i.by === VL.name || i.to === VL.name ? 2.0 : 1.5);
  return { ...i, at: [(a.x + b.x) / 2, y, (a.z + b.z) / 2] };
});
// ground scars where thrown bodies come down, staying for the rest of the siege (cineBattleFx.js, as in episode 2)
let SCARS = null;
const scarsOf = () => SCARS ??= createTerrainScars(scene, {
  events: BAT.impacts.filter(c => c.res === 'launch' && !c.wall).map(c => { const T1 = flightTime(c.kb ?? 3, c.h ?? 1.4), q = fighterPlace(c.to, c.t + T1); return { t: c.t + T1, at: [q.x, q.z], radius: c.weight >= 3 ? 1.45 : 1.05, style: 'dirt', scene: 'siege' }; }),
  ground: G,
});
const wrapped = Object.fromEntries(Object.entries(directors).map(([name, fn]) => [name, t => {
  fn(t); scarsOf().update(t, name); drawArrows(t, name); drawCrowd(t, name); drawSiegeCrowds(t, name); drawWeather(t, name); waterAt(t);
  if (name === 'siege') for (const upd of STUCK_ARROWS) upd(t);
  const clash = name === 'siege' && impactsAt().find(c => (c.res === 'parry' || c.res === 'shrug' || c.res === 'shatter') && t >= c.t && t < c.t + .12);
  // the light stands off the contact, toward the lens: at the blades it sat centimetres from armour and burned the
  // middle of the frame white (Bram vs Vex-Ahl); off them it tints both fighters and their steel
  if (clash) { flashLight.position.set(...clash.at).addScaledVector(stage.camera.position.clone().sub(flashLight.position).normalize(), .9); flashLight.intensity = (clash.weight >= 3 ? 6 : 4) * Math.max(0, 1 - (t - clash.t) / .12); }
}]));

let physics = null;
if (query.get('physics') !== 'off') {
  physics = createBake({ from: X('n-montage', 1), duration: story.duration, rate: IS_THEATER ? 30 : 60 }); // half the steps in Theater Mode: a faster load
  const WOOD = [0x4a2a14, 0x5a3a1e, 0x6b4a2c], SPARK = [0xffd080, 0xffa040], SMOKE = [0x2a1a3a, 0x3a2a48, 0x1a1222], DUST = [0x8a7a62, 0x6a5e4c];
  const events = [
    ...RAM_HITS.map((h, i) => ({ t: h, at: [GX, G0 + 1.6, 78.8], count: 10, speed: [2, 5], dir: [0, .4, 1], spread: .5, size: [.05, .14], colors: WOOD, life: 8, seed: 20 + i })),
    { t: BURST, at: [GX, G0 + 2.4, 78.6], count: 40, speed: [3, 8], dir: [0, .3, -1], spread: .6, size: [.06, .3], shape: [.4, .4, 1.4], colors: WOOD, life: 20, seed: 31 },
    ...impactsAt().filter(c => c.res === 'parry' || c.res === 'shrug').map((c, i) => ({ t: c.t, at: c.at, count: c.weight >= 3 || c.res === 'shrug' ? 14 : 7, speed: [2.5, 6], spread: .9, size: [.03, .06], colors: SPARK, life: .5, seed: 50 + i })),
    ...impactsAt().filter(c => c.res === 'block' || c.res === 'shatter').map((c, i) => ({ t: c.t, at: c.at, count: c.res === 'shatter' ? 26 : 4, speed: [1.5, c.res === 'shatter' ? 6 : 3], spread: .8, size: [.04, c.res === 'shatter' ? .2 : .08], colors: WOOD, life: c.res === 'shatter' ? 30 : 4, seed: 150 + i })),
    ...[...HORDE_DEAD].map(([i, dt], k) => ({ t: dt + 1.4, at: [hordeX(i), G0 + .4, hordeZ(i, dt) + .6], count: 7, speed: [.4, 1.6], dir: [0, 1, 0], spread: .7, size: [.12, .3], colors: SMOKE, life: 1.1, seed: 300 + k })),
    ...BAT.impacts.filter(c => c.res === 'kill' && c.to.startsWith('ender')).map((c, k) => { const p = fighterPlace(c.to, c.t + 1.4); return { t: c.t + 1.4, at: [p.x, G0 + .5, p.z], count: 12, speed: [.4, 1.8], dir: [0, 1, 0], spread: .7, size: [.14, .34], colors: SMOKE, life: 1.2, seed: 400 + k }; }),
    ...BAT.impacts.filter(c => c.res === 'launch' && !c.wall).map((c, k) => { const T1 = flightTime(c.kb ?? 3, c.h ?? 1.4), p = fighterPlace(c.to, c.t + T1); return { t: c.t + T1, at: [p.x, G0 + .1, p.z], count: 12, speed: [1, 2.6], dir: [0, 1, 0], spread: 1, size: [.08, .18], colors: DUST, life: 1.4, seed: 500 + k }; }),
  ];
  const chips = physics.debris({ ground: G, restitution: .3, friction: .55, events: events.filter(e => !e.colors.includes(0xffd080)) });
  chips.mesh.material = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .85 });
  const sparks = physics.debris({ ground: G, restitution: .4, friction: .3, events: events.filter(e => e.colors.includes(0xffd080)) });
  sparks.mesh.material = new T.MeshBasicMaterial({ color: new T.Color(1.7, 1.25, .62) }); // HDR 4x bloomed a cluster of sparks into one glare over the bind sparks.mesh.castShadow = sparks.mesh.receiveShadow = false;
}

// ------------------------------------------------------------------ the water (cineWater.js)
// The fountain and the moat move: small waves, rings where something went in, foam. Splashes are water: drops that
// fall back and are gone, a crown of spray. The jester into the fountain, Florin into the moat, guards thrown off the
// wall into the moat.
const sea = animateWater(waterMat), surfaceAt = waterSurfaceAt(stage.world, BLOCKS.WATER);
const SPLASHES = createSplashes(scene, [
  { t: X('n-montage', 1.45), at: [FX - .4, G0 - .3, FZ - 3.4], size: .9 },
  { t: FL_FALL, at: [GX - 7, G0 - .6, MOAT_Z], size: 1.2 },
  ...BAT.impacts.filter(c => c.res === 'launch' && c.wall).map(c => { const p = fighterPlace(c.to, c.t + 1.8); return { t: c.t + 1.82, at: [p.x, G0 - .2, p.z], size: 1.1 }; }),
], { surfaceAt, ripples: sea });
// someone wading or swimming leaves rings round them
const WADERS = [JE, FL], _wp = new T.Vector3();
const wakes = t => {
  const out = [];
  for (const a of WADERS) {
    let vis = true; for (let o = a; o; o = o.parent) if (o.visible === false) vis = false;
    if (!vis) continue;
    a.getWorldPosition(_wp);
    if (![-.6, .2].some(d => stage.world.getVoxel(Math.floor(_wp.x), Math.floor(_wp.y + d), Math.floor(_wp.z)) === BLOCKS.WATER)) continue;
    for (let k = 0; k < 3; k++) out.push({ x: _wp.x, z: _wp.z, t0: (Math.floor(t / .7) - k) * .7, amp: .3 });
  }
  return out;
};
function waterAt(t) { sea.setTime(t, wakes(t)); SPLASHES.update(t); }

const _impProj = new T.Vector3();
function overlay(ink, t, shot) {
  const d = t - BURST; if (d > 0 && d < .4) { ink.fillStyle = `rgba(255,236,200,${.38 * (1 - d / .4)})`; ink.fillRect(0, 0, 1280, 720); }
  const lt = t - LIT; if (lt > 0 && lt < .5) { ink.fillStyle = `rgba(255,248,220,${.3 * (1 - lt / .5)})`; ink.fillRect(0, 0, 1280, 720); }
  // CAMERA_SHOTS.md §4: crisp 2-frame impact flash + live shockwave ring running WHILE bodies freeze in hit-stop
  if (CAM_V2 && shot?.scene === 'siege') {
    for (const c of camImpacts()) {
      const dt = t - c.t;
      if (dt < 0 || dt > .24 || c.silent) continue;
      const heavy = (c.weight ?? 2) >= 3 || c.res === 'shatter' || c.res === 'launch' || c.res === 'ram';
      const heroClash = (c.by === BR.name || c.to === BR.name || c.by === VL.name || c.to === VL.name) && (c.res === 'parry' || c.res === 'shrug' || c.res === 'kill');
      if (!heavy && !heroClash) continue;
      let sx = 640, sy = 360, onScr = false;
      if (c.at) {
        _impProj.set(c.at[0], c.at[1], c.at[2]).project(stage.camera);
        onScr = _impProj.z < 1 && Math.abs(_impProj.x) <= 1.08 && Math.abs(_impProj.y) <= 1.08;
        sx = (_impProj.x * .5 + .5) * 1280;
        sy = (-.5 * _impProj.y + .5) * 720;
      }
      if (!onScr && !c.felt) continue;
      // 1. Two-frame warm-gold impact flash at contact
      if (dt < .09) {
        const a = (1 - dt / .09) * (heavy ? .34 : .22);
        ink.fillStyle = c.res === 'shatter' || c.by === VL.name ? `rgba(180,245,255,${a})` : `rgba(255,236,185,${a})`;
        ink.fillRect(0, 0, 1280, 720);
      }
      // 2. Soft cinematic radial flare + feathered energy ring at the contact point (runs live during frozen hit-stop!)
      if (onScr && dt < .20) {
        const u = dt / .20;
        const r = (heavy ? 36 : 22) + u * (heavy ? 190 : 120);
        const alpha = (1 - u) * (1 - u) * (heavy ? .72 : .52);
        const col = c.by === VL.name ? '110,245,255' : '255,228,155';
        ink.save();
        // a small tinted spark glow at the contact (no white core: a 130 px white orb hid the blades and both faces)
        if (dt < .08) {
          const ga = (1 - dt / .08) * (heavy ? .26 : .18);
          const gr = heavy ? 56 : 38;
          const grad = ink.createRadialGradient(sx, sy, 0, sx, sy, gr);
          grad.addColorStop(0, `rgba(${col},${ga})`);
          grad.addColorStop(.4, `rgba(${col},${ga * .5})`);
          grad.addColorStop(1, `rgba(${col},0)`);
          ink.fillStyle = grad;
          ink.beginPath(); ink.arc(sx, sy, gr, 0, Math.PI * 2); ink.fill();
        }
        // Subtle feathered shockwave ripple
        const ring = ink.createRadialGradient(sx, sy, Math.max(0, r - 18), sx, sy, r + 10);
        ring.addColorStop(0, `rgba(${col},0)`);
        ring.addColorStop(.65, `rgba(${col},${alpha * .45})`);
        ring.addColorStop(1, `rgba(${col},0)`);
        ink.fillStyle = ring;
        ink.beginPath(); ink.arc(sx, sy, r + 10, 0, Math.PI * 2); ink.fill();
        ink.restore();
      }
    }
  }
}
const grade = name => ({ night: 'saturate(.95) brightness(1.02)', fall: 'saturate(.8) contrast(1.06)', ashes: 'saturate(.75) sepia(.12)', siege: 'saturate(1.12) contrast(1.05)', rift: 'saturate(1.1)', qin: 'saturate(1.15) contrast(1.05)', chu: 'saturate(.9)', yan: 'saturate(.8)' })[name] ?? 'saturate(1.08)';

// The score is rendered in windows of a minute (each with the 35 s before it, so long notes and reverb carry over),
// then joined with short crossfades: one audio graph for the whole film would hold tens of thousands of nodes.
function wrapTime(E0, base, until, queue) {
  const E = { ...E0 }, SPAN = new Set(['march', 'gallop', 'steps', 'melee']);
  for (const [k, f] of Object.entries(E0)) {
    if (typeof f !== 'function' || ['hz', 'rr', 'rnd', 'duck'].includes(k)) continue;
    // queued, not built: the nodes are made just before they sound (see soundtrack), so the graph stays small
    E[k] = (t0, ...a) => { if (t0 < base || t0 >= until) return; queue.push({ t: t0 - base, run: () => SPAN.has(k) ? f(t0 - base, a[0] - base, ...a.slice(1)) : f(t0 - base, ...a) }); };
  }
  E.duck = (t0, t1, l) => { if (t1 < base || t0 >= until) return; E0.duck(Math.max(0, t0 - base), t1 - base, l); };
  return E;
}
async function soundtrack() {
  const SR = 48000, BASE = import.meta.env?.BASE_URL ?? '/', PAD = 35, WIN = 60, XF = .5, TAIL = 6, total = story.duration;
  const dec = new OfflineAudioContext(2, 1, SR), voices = new Map();
  for (const line of story.lines) {
    if (!line.voiced) continue;
    const res = await fetch(`${BASE}cinema-broken-g4/audio/${line.id}.wav`); if (!res.ok) continue;
    voices.set(line.id, await dec.decodeAudioData(await res.arrayBuffer()));
  }
  const n = Math.ceil(SR * total), out = [new Float32Array(n), new Float32Array(n)];
  for (let w0 = 0; w0 < total; w0 += WIN) {
    const w1 = Math.min(total, w0 + WIN), base = Math.max(0, w0 - PAD), until = w1 + XF;
    const len = until - base + TAIL, ctx = new OfflineAudioContext(2, Math.ceil(SR * len), SR), queue = [];
    const EW = await composeWindow(ctx, base, until, voices, queue);
    queue.sort((a, b) => a.t - b.t);
    let qi = 0;
    const STEP = 1, upTo = t => { while (qi < queue.length && queue[qi].t < t) queue[qi++].run(); };
    upTo(STEP);
    for (let ts = STEP; ts < len - .1; ts += STEP) {
      const at = Math.round((ts - .6) * SR / 128) * 128 / SR;
      ctx.suspend(at).then(() => { upTo(ts + STEP); ctx.resume(); });
    }
    const buf = await ctx.startRendering();
    // pure tones swept fast in pitch (the video-game "boo"), kept for the sound check (film/scripts/check-film-sound.mjs)
    for (const sw of EW.sweeps) { const at = sw.t + base; if (at >= w0 && at < w1) SWEEPS.push({ ...sw, t: +at.toFixed(2) }); }
    for (let c = 0; c < 2; c++) {
      const src = buf.getChannelData(c), dst = out[c];
      const i0 = Math.floor(w0 * SR), i1 = Math.min(n, Math.floor((w1 + XF) * SR));
      for (let i = i0; i < i1; i++) {
        const t = i / SR, j = Math.round((t - base) * SR);
        if (j < 0 || j >= src.length) continue;
        let g = 1;
        if (w0 > 0 && t < w0 + XF) g = (t - w0) / XF;
        if (w1 < total && t > w1) g = 1 - (t - w1) / XF;
        dst[i] += src[j] * g;
      }
    }
  }
  // the cold open (story.coldOpen, claudeDirector.js): each flashed-forward clip carries the finished sound of its own
  // moment (voices, steel, music), copied from the mix with 40 ms edges, so picture and sound cut together
  for (const c of story.coldOpen?.clips ?? []) for (let ch = 0; ch < 2; ch++) {
    const d = out[ch], a = Math.floor(c.at * SR), s = Math.floor(c.from * SR), len = Math.floor((c.to - c.from) * SR), f = Math.floor(.04 * SR);
    for (let i = 0; i < len && a + i < s; i++) { const g = Math.min(1, i / f, (len - i) / f); d[a + i] = d[a + i] * (1 - g) + d[s + i] * g; }
  }
  const buffer = dec.createBuffer(2, n, SR); buffer.copyToChannel(out[0], 0); buffer.copyToChannel(out[1], 1);
  const report = story.lines.filter(l => voices.has(l.id)).map(l => ({ id: l.id, start: l.start, duration: +voices.get(l.id).duration.toFixed(3) }));
  return { buffer, report: { voiced: report.length, of: story.lines.length, lines: report, sweeps: SWEEPS } };
}
async function renderAudioRange(tStart = 472, tEnd = 558) {
  const SR = 48000, BASE = import.meta.env?.BASE_URL ?? '/', PAD = 40, WIN = 60, XF = .5, TAIL = 6;
  const dec = new OfflineAudioContext(2, 1, SR), voices = new Map();
  for (const line of story.lines) {
    if (!line.voiced || line.start + (line.duration ?? line.est) < tStart - PAD || line.start > tEnd) continue;
    const res = await fetch(`${BASE}cinema-broken-g4/audio/${line.id}.wav`); if (!res.ok) continue;
    voices.set(line.id, await dec.decodeAudioData(await res.arrayBuffer()));
  }
  const span = tEnd - tStart, n = Math.ceil(SR * span), out = [new Float32Array(n), new Float32Array(n)], rangeSweeps = [];
  for (let w0 = tStart; w0 < tEnd; w0 += WIN) {
    const w1 = Math.min(tEnd, w0 + WIN), base = Math.max(0, w0 - PAD), until = w1 + XF;
    const len = until - base + TAIL, ctx = new OfflineAudioContext(2, Math.ceil(SR * len), SR), queue = [];
    const EW = await composeWindow(ctx, base, until, voices, queue);
    queue.sort((a, b) => a.t - b.t);
    let qi = 0;
    const STEP = 1, upTo = t => { while (qi < queue.length && queue[qi].t < t) queue[qi++].run(); };
    upTo(STEP);
    for (let ts = STEP; ts < len - .1; ts += STEP) {
      const at = Math.round((ts - .6) * SR / 128) * 128 / SR;
      ctx.suspend(at).then(() => { upTo(ts + STEP); ctx.resume(); });
    }
    const buf = await ctx.startRendering();
    for (const sw of EW.sweeps) { const at = sw.t + base; if (at >= w0 && at < w1) rangeSweeps.push({ ...sw, t: +at.toFixed(2) }); }
    for (let c = 0; c < 2; c++) {
      const src = buf.getChannelData(c), dst = out[c];
      const i0 = Math.floor((w0 - tStart) * SR), i1 = Math.min(n, Math.floor((w1 + XF - tStart) * SR));
      for (let i = i0; i < i1; i++) {
        const t = tStart + i / SR, j = Math.round((t - base) * SR);
        if (j < 0 || j >= src.length) continue;
        let g = 1;
        if (w0 > tStart && t < w0 + XF) g = (t - w0) / XF;
        if (w1 < tEnd && t > w1) g = 1 - (t - w1) / XF;
        dst[i] += src[j] * g;
      }
    }
  }
  const buffer = dec.createBuffer(2, n, SR); buffer.copyToChannel(out[0], 0); buffer.copyToChannel(out[1], 1);
  return { buffer, sweeps: rangeSweeps };
}
const SWEEPS = [];
async function composeWindow(ctx, base, until, voices, queue) {
  const SR = ctx.sampleRate;
  const master = ctx.createDynamicsCompressor(); master.threshold.value = -16; master.knee.value = 8; master.ratio.value = 3.5; master.attack.value = .006; master.release.value = .25;
  const limiter = ctx.createDynamicsCompressor(); limiter.threshold.value = -2; limiter.ratio.value = 20; limiter.attack.value = .001; limiter.release.value = .1;
  master.connect(limiter).connect(ctx.destination);
  const E = wrapTime(createEpicSound(ctx, { seed: 11, master }), base, until, queue);
  const { strings, spiccato, horn, warHorn, choir, timpani, warDrum, fieldDrum, bell, flute, pluck } = E;
  const report = [];

  // ---------------------------------------------------------------- the voices (and the music ducks under them)
  const voiceVerb = ctx.createConvolver(); voiceVerb.buffer = E.hall.buffer; const vvOut = ctx.createGain(); vvOut.gain.value = .5; voiceVerb.connect(vvOut).connect(master);
  for (const line of story.lines) {
    if (!voices.has(line.id) || line.start < base || line.start >= until) continue;
    const src = ctx.createBufferSource(); src.buffer = voices.get(line.id);
    const g = ctx.createGain(); g.gain.value = line.who === 'vexAhl' ? .95 : 1.05; src.connect(g).connect(master);
    const send = ctx.createGain(); send.gain.value = line.who === 'vexAhl' ? .55 : ['oath', 'scheme', 'siege', 'sbeacon', 'fall'].includes(line.scene) ? .16 : line.face ? .09 : .06; g.connect(send).connect(voiceVerb);
    src.start(line.start - base);
    E.duck(line.start, line.start + src.buffer.duration, line.scene === 'siege' ? .62 : .5);
  }

  // ---------------------------------------------------------------- the score (D minor; the court in D dorian)
  const DM = ['D3', 'F3', 'A3'], BB = ['Bb2', 'D3', 'F3'], CC = ['C3', 'E3', 'G3'], GM = ['G2', 'Bb2', 'D3'], FF = ['F2', 'A2', 'C3'], AA7 = ['A2', 'C#3', 'E3'];
  const oct = (ch, k = 1) => ch.map(n => n.replace(/-?\d$/, d => String(+d + k)));
  /** a chord progression for a section: each chord len seconds in strings (and optionally choir / horns) */
  function progression(t0, chords, len, o = {}) {
    chords.forEach((ch, i) => {
      const t = t0 + i * len;
      strings(t, len * .92, ch, { gain: o.gain ?? .045, a: o.a ?? .9, r: o.r ?? 1.4, bright: o.bright ?? 1, trem: o.trem ?? 0 });
      if (o.bass !== false) strings(t, len * .92, [ch[0].replace(/\d$/, d => String(+d - 1))], { gain: (o.gain ?? .045) * 1.1, a: .7, r: 1.4, bright: .6 });
      if (o.choir) choir(t, len * .9, oct(ch, 1).slice(0, 2), { vowel: o.vowel ?? 'a', gain: o.choir, a: 1, r: 1.6 });
      if (o.horns) horn(t + .05, len * .8, [ch[0], ch[2]], { gain: o.horns, a: .5, r: .9 });
    });
  }
  /** the main theme (horns): heroic, rising, falling to the tonic */
  const THEME = [['D3', 1.2], ['A3', .8], ['G3', .4], ['F3', .4], ['E3', .8], ['D3', 1.6], ['F3', .8], ['G3', .4], ['A3', 1.2], ['C4', .6], ['A3', 1.4]];
  function theme(t0, { gain = .06, scale = 1, up = 0, choirG = 0 } = {}) {
    let t = t0;
    for (const [n, d] of THEME) { const note = n.replace(/\d$/, x => String(+x + up)); horn(t, d * scale * .9, [note], { gain, a: .18, r: .5 }); if (choirG) choir(t, d * scale, [note.replace(/\d$/, x => String(+x + 1))], { gain: choirG, a: .25, r: .6, vowel: 'o' }); t += d * scale; }
    return t;
  }
  /** a battle ostinato: driving spiccato strings in 16ths, war drums on the beat, from t0 to t1 */
  function battle(t0, t1, { bpm = 126, gain = .05, drums = .4, roots = ['D2', 'D2', 'Bb1', 'C2'] } = {}) {
    const q = 60 / bpm, s16 = q / 4, bar = q * 4;
    let i = 0;
    for (let t = t0; t < t1 - .05; t += s16, i++) {
      const b = Math.floor(i / 16), root = roots[b % roots.length], n = i % 16;
      if (n % 2 === 0) spiccato(t, E.hz(root) * 2 ** ((12 + (n % 4 ? 7 : 0)) / 12), { gain: gain * (n % 4 === 0 ? .8 : .5), len: .22 });
      if (n % 8 === 0) warDrum(t, { gain: drums * (n === 0 ? 1 : .6), pitch: n === 8 ? 1.12 : 1 });
      if (n === 14 || n === 15) fieldDrum(t, { gain: drums * .3 });
    }
    for (let t = t0, k = 0; t < t1 - bar * .5; t += bar * 2, k++) horn(t, bar * 1.7, [roots[k % roots.length].replace(/\d$/, d => String(+d + 1)), roots[k % roots.length].replace(/\d$/, d => String(+d + 2))], { gain: gain * 1.1, a: .4 });
  }
  /** the court's folk dance (lute and recorder in D dorian) for the comedy */
  const DOR = ['D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5'];
  function folk(t0, t1, { bpm = 108, gain = .16, flutes = true, drum = .12, seed = 1 } = {}) {
    const q = 60 / bpm; let i = 0, step = seed;
    const tune = [4, 3, 2, 0, 1, 2, 3, 1, 4, 5, 4, 3, 2, 1, 0, 0];
    for (let t = t0; t < t1 - .1; t += q / 2, i++) {
      const bass = ['D3', 'A2', 'C3', 'A2', 'D3', 'G2', 'A2', 'D3'][Math.floor(i / 4) % 8];
      if (i % 4 === 0) pluck(t, bass, { gain: gain * 1.1, len: 1.6, bright: .45, p: -.2 });
      if (i % 2 === 1) pluck(t, bass.replace(/\d$/, d => String(+d + 1)), { gain: gain * .55, len: .8, bright: .55, p: -.2 });
      if (flutes && i % 2 === 0) { const n = tune[(i / 2 + step) % 16]; if ((i / 2) % 8 !== 7) flute(t, DOR[n], q * .9, { gain: gain * .32, p: .25 }); }
      if (i % 2 === 0) fieldDrum(t, { gain: drum * (i % 8 === 0 ? 1 : .5) });
    }
  }
  /** a lament: high strings and a choir, slow */
  function lament(t0, chords, len, gain = .04) { progression(t0, chords, len, { gain, a: 1.6, r: 2.4, choir: gain * .8, vowel: 'o', bright: .8 }); }

  const at0 = id => X(id), end = id => XE(id);
  // I · the overture: the empire, the realms
  E.drone(0, 18, ['D1', 'A1'], { gain: .05 });
  progression(.6, [DM, BB, CC, DM], 4.2, { gain: .04, choir: .028, horns: .03 });
  timpani(15.6, 'D2', { roll: 1.2, gain: .35 });
  theme(at0('n-open') + 1.0, { gain: .05, choirG: .015 });
  battle(at0('n-five') - .2, at0('h-ignis') - 1.2, { bpm: 92, gain: .03, drums: .22, roots: ['D2', 'Bb1', 'C2', 'A1'] });
  // the oath: a bell, a fanfare for each lord, then the court's folk for the gifts
  bell(at0('n-oath') - .4, 'D3', { gain: .16 }); bell(at0('n-oath') + 2.6, 'A2', { gain: .12 });
  progression(at0('n-oath'), [DM, GM], 3, { gain: .03 });
  for (const id of ['h-ignis', 'h-vira', 'h-florin']) { for (const [d, n] of [[0, 'D4'], [.18, 'D4'], [.36, 'A4']]) horn(at0(id) - .7 + d, .16, [n, n.replace('4', '3')], { gain: .045, a: .03, r: .25 }); }
  folk(at0('ignis-gift') + .2, at0('k-oath') - .6, { bpm: 104, gain: .12, drum: .08 });
  progression(at0('k-oath') - .3, [DM, BB, CC, DM], 1.6, { gain: .05, horns: .045, choir: .03 });
  timpani(at0('k-oath') - .3, 'D2', { roll: .8, gain: .35 }); timpani(end('k-oath') + .1, 'D2', { gain: .5 });
  E.murmur(at0('n-oath'), end('k-oath') - at0('n-oath'), { gain: .035 });
  // II · the beacon: wind on the peak, a harp, high strings
  E.wind(at0('n-beacons') - 1.5, 21, { gain: .08 });
  progression(at0('n-beacons') - 1, [DM, FF, GM, DM], 4.5, { gain: .028, bright: .7 });
  for (let t = at0('n-beacons'), i = 0; t < end('pell-shine'); t += .45, i++) pluck(t, ['D4', 'F4', 'A4', 'D5', 'A4', 'F4'][i % 6], { gain: .07, len: 2.2, bright: .8, p: .3 });
  // III · the garden: the folk dance, the jester's tumble, then "Not funny" (silence and one low note)
  folk(at0('n-young-king') - 1, at0('s-not-funny') - .4, { bpm: 112, gain: .13, seed: 4 });
  pluck(at0('s-not-funny') + .2, 'D2', { gain: .25, len: 3, bright: .3 });
  // IV · the scheme: low tremolo strings, harp ticking like a clock; "No!" a horn stab; "Light it!" a drum
  progression(at0('g-plan') - 1.2, [['D2', 'A2', 'Eb3'], ['C2', 'G2', 'D3'], ['Bb1', 'F2', 'C#3'], ['A1', 'E2', 'C3']], 6.4, { gain: .035, trem: 7, bright: .6, bass: false });
  for (let t = at0('g-plan'), i = 0; t < end('k-light'); t += .5, i++) pluck(t, i % 2 ? 'A2' : 'D3', { gain: .06, len: .7, bright: .4, p: -.3 });
  horn(at0('b-no') - .1, .7, ['D3', 'A3'], { gain: .06, a: .05 });
  timpani(end('k-light') + .1, 'D2', { gain: .55 }); E.boom(end('k-light') + .1, { gain: .35 });
  // V · the false flame: the peak at night, a riser, the beacon catching, beam after beam
  E.wind(at0('n-lit') - 1.5, 24, { gain: .09 });
  E.drone(at0('n-lit') - 1, LIT - at0('n-lit') + 1, ['D1', 'A1'], { gain: .04 });
  E.riser(LIT - 2.2, 2.2, { gain: .16 });
  E.ignite(LIT, { gain: .7, burn: 6 }); timpani(LIT, 'D2', { gain: .6 });
  progression(LIT, [DM, BB, CC, ['A2', 'C#3', 'E3']], 2.4, { gain: .05, choir: .035, horns: .05 });
  for (let k = 0; k < 6; k++) { bell(SPREAD + .5 + k * .55 + 1, k % 2 ? 'A2' : 'D3', { gain: .05 * (1 - k * .1), p: (k - 2.5) * .25 }); warDrum(SPREAD + .5 + k * .55, { gain: .25 }); }
  // the realms rise: war drums and spiccato under each lord; marching; a horn per realm
  battle(at0('ignis-rally') - .8, at0('n-ride') - 3.2, { bpm: 112, gain: .035, drums: .3, roots: ['D2', 'D2', 'Bb1', 'A1'] });
  E.march(at0('ignis-rally') + 1.5, at0('vira-rally') - .6, { gain: .1 });
  warHorn(end('ignis-rally') - .2, 1.8, 'D2', { gain: .16 });
  E.wind(at0('aaron-rally') - .6, 5, { gain: .1, high: 1.6 });
  E.waves(at0('florin-shoe') - .5, 5, { gain: .08 });
  // the ride through the night: the gallop, the horns
  battle(at0('n-ride') - 3.0, ARRIVE - .3, { bpm: 132, gain: .04, drums: .32, roots: ['D2', 'C2', 'Bb1', 'A1'] });
  E.gallop(at0('n-ride') - 3.0, ARRIVE + 1, { gain: .14, riders: 5 });
  E.march(ARRIVE - .3, ARRIVE + 4, { gain: .1 });
  // the prank: a heroic arrival cut short; "Surprise!" the folk; the chaos; the cold faces
  theme(at0('n-dawn') - .3, { gain: .055, scale: .7 });
  folk(at0('k-joke') + .4, at0('ignis-cold') - .6, { bpm: 128, gain: .13, seed: 7 });
  E.splash(FL_FALL, { gain: .55, size: 1.4 }); E.grunt(FL_FALL - .5, { gain: .16, pitch: 1.2, len: .5, vowel: 'o' }); E.squelch(SQUASH, { gain: .5 }); E.grunt(SQUASH + .05, { gain: .12, pitch: 1.5 }); E.gallop(SQUASH - 2.1, SQUASH + .8, { gain: .12, riders: 1 });
  E.gallop(at0('n-chaos'), at0('n-chaos') + 4, { gain: .1, riders: 3 });
  E.drone(at0('ignis-cold') - .5, end('vira-remember') - at0('ignis-cold') + 2, ['D1', 'Ab1'], { gain: .045 });
  // VI · again and again: the folk, thinner each time; then nobody came (one high string line)
  folk(at0('n-again') - .5, at0('n-fewer') - .3, { bpm: 100, gain: .1, seed: 2, drum: .05 });
  folk(at0('n-fewer'), end('florin-done'), { bpm: 88, gain: .07, flutes: false, drum: 0 });
  E.ignite(AGAIN1, { gain: .35, burn: 2 });
  strings(at0('n-nobody-came') - .5, 6, ['A4'], { gain: .03, a: 1.5, r: 2 }); strings(at0('n-nobody-came') + 5, 5, ['F4'], { gain: .028, a: 1.2, r: 2.4 });
  E.wind(at0('n-nobody-came') - .5, 9, { gain: .06 });
  // VII · the rift: the dark (a low drone, a low choir, a heartbeat), the door, the Harbinger's voice
  E.drone(at0('n-queen') - .6, OPEN - at0('n-queen') + 1, ['D1', 'A1'], { gain: .04 });
  progression(at0('n-queen') - .6, [['D3', 'F3', 'Bb3'], ['C3', 'F3', 'A3']], 4.6, { gain: .025, bright: .7 });
  for (let t = at0('mordrek-oath') - .4; t < CHARGE - .5; t += 1.6) { warDrum(t, { gain: .2, pitch: .7 }); warDrum(t + .28, { gain: .12, pitch: .7 }); }
  E.boom(OPEN, { gain: .7, len: 3 }); E.drone(OPEN, CHARGE - OPEN, ['D1', 'Eb1', 'A1'], { gain: .06 });
  choir(OPEN + .5, CHARGE - OPEN - 1, ['D3', 'Eb3'], { vowel: 'u', gain: .05, a: 3, r: 2 });
  E.boom(at0('void-take'), { gain: .5 }); choir(at0('void-take') - .3, 4, ['D2', 'A2', 'Eb3'], { vowel: 'a', gain: .05, a: .6, r: 2 });

  // ---------------------------------------------------------------- VII · the siege
  // the prologue: the dark field, a drum like a heartbeat, the war horn, the bows drawn, "Loose!"
  E.drone(CHARGE - .5, LOOSE[0] - CHARGE + 1, ['D1', 'A1'], { gain: .05 });
  for (let t = CHARGE, i = 0; t < LOOSE[0] - .3; t += 1.15, i++) warDrum(t, { gain: .28 + i * .03, pitch: .8 });
  warHorn(HORN, 3.4, 'D2', { gain: .42, p: .1 }); warHorn(HORN + 3.7, 2.2, 'A1', { gain: .3, p: -.2 });
  E.march(CHARGE, CHARGE + RUN_T + .6, { rate: 3.0, gain: .09, p: .1 }); // the running horde
  E.wind(CHARGE - 1, 30, { gain: .06 });
  strings(DRAW - .3, LOOSE[0] - DRAW + .2, ['D4', 'Eb4'], { gain: .03, a: 1.6, r: .2, trem: 11 }); E.riser(DRAW, LOOSE[0] - DRAW, { gain: .12 });
  for (let j = 0; j < 10; j++) E.mail(DRAW + j * .12, { gain: .05, p: (j - 5) * .15, n: 3 }); // the archers' kit as they draw
  E.roar(LOOSE[0] - .1, .7, { gain: .2, voices: 3, pitch: .8 }); // Bram: "Loose!"
  for (const L of LOOSE) E.volley(L, 30, { flight: 1.8, gain: .65 });
  for (let t = W0 - 2; t < W0 + 17; t += 1.35) E.arrowBy(t, { len: .42, gain: .24, p0: (t * 1.7 % 1.4) - .7, p1: .7 - (t * 1.7 % 1.4), pitch: .9 + (t % .3) });
  for (let k = 0; k < LOOSE.length; k++) E.arrowRain(LOOSE[k] + 1.6, .9, 26, { gain: .2, kinds: ['earth', 'earth', 'armor', 'wood'] });
  for (const a of ARROW_KILLS) { E.arrowHit(a.t, 'flesh', { gain: .25, p: clamp((a.at[0] - GX) / 25, -1, 1) * .8 }); E.poof(a.t + 1.4, { gain: .06 }); }
  // the battle music: from the first volley to the cut away to the beacon
  timpani(LOOSE[0], 'D2', { gain: .6 }); E.boom(LOOSE[0], { gain: .3 });
  battle(LOOSE[0], X('pell-anyone', -1.3), { bpm: 126, gain: .045, drums: .38 });
  choir(LOOSE[0] + 4, 14, ['D3', 'A3'], { vowel: 'a', gain: .04, a: 2 });
  E.roar(W0 + 1, 6, { gain: .06, voices: 16, pitch: .75, vowel: 'o' }); // the horde
  E.fire(W0 + 6, X('n-move-east', 2) - W0 - 6, { gain: .08 });
  // the wall: blinks, the bash, the fall into the moat; the second fight
  const WALL = BLOWS.filter(b => b.t < B_ - 1);
  for (const b of WALL) blowSound(b);
  E.blink(W0 + 3.4, { gain: .3, p: -.4 }); E.blink(W0 + 6.4, { gain: .3, p: .4 });
  E.splash(W0 + 4.7 + 1.82, { gain: .6, size: 1.6, p: -.3 }); E.splash(W0 + 8.9 + 1.82, { gain: .55, size: 1.5, p: .3 });
  // the beacon lit again, the realms that do not come: the music falls to a lament
  E.ignite(SIEGE_LIT, { gain: .5, burn: 4 }); E.wind(SIEGE_LIT - 1, 8, { gain: .07 });
  lament(X('pell-anyone', 1), [DM, BB, GM, AA7, DM, BB, GM, AA7], 3.9, .03);
  E.drone(X('n-no-help', -.3), RAM0 - X('n-no-help') + .5, ['D1', 'A1'], { gain: .05 });
  // the ram: heavy drums + sub concussion on every blow, the gate exploding inward
  for (const h of RAM_HITS) { E.ramHit(h, { gain: .9 }); warDrum(h, { gain: .55, pitch: .7 }); E.explosionBass(h, { gain: .52, len: .34 }); }
  E.march(RAM0 - 4, RAM0 - .4, { rate: 2.6, gain: .1 }); E.roar(RAM0 - 3.5, 3.6, { gain: .12, voices: 8, pitch: .7, vowel: 'u' });
  for (let k = 0; k < 4; k++) strings(RAM_HITS[k], 1.1, [['D3', 'Eb3'], ['D3', 'E3'], ['D3', 'F3'], ['D3', 'F#3']][k], { gain: .03, a: .05, r: .3 });
  E.riser(RAM_HITS[3] + .2, B_ - RAM_HITS[3] - .2, { gain: .2 });
  E.gateBurst(B_, { gain: 1.05 }); timpani(B_, 'D2', { gain: .75 });
  E.roar(B_ + .4, 2.4, { gain: .26, voices: 16, pitch: .9, vowel: 'a' }); // the guards' cry as they meet them
  // the melee: tutti battle music; crisp steel clashes, arrow whooshes, explosion bass on Vex-Ahl & Bram's stand
  battle(B_ + .2, M_ + 8.7, { bpm: 132, gain: .05, drums: .44, roots: ['D2', 'Bb1', 'C2', 'A1'] });
  choir(B_ + .2, M_ + 8.4 - B_, ['D3', 'A3', 'D4'], { vowel: 'a', gain: .038, a: 1.2, r: .6 });
  for (const b of BLOWS.filter(b => b.t > B_ - 1)) blowSound(b);
  E.melee(B_ + .8, M_ + 8.6, { gain: .23, density: 4.6 });
  for (let t = B_ + 1.2; t < N_ + 4.5; t += 2.2) E.arrowBy(t, { len: .38, gain: .22, p0: -.6, p1: .6, pitch: 1.05 });
  for (const name of Object.keys(PLAN)) for (const s of PLAN[name]) if (s.blink && s.t0 > B_ - 1) E.blink(s.t0, { gain: name === VL.name ? .55 : .3, p: 0 });
  E.explosionBass(VL_IN, { gain: .82, len: .44 }); warHorn(VL_IN + .2, 2.6, 'C2', { gain: .24 }); // Vex-Ahl breaches the gate
  for (let t = VL_IN + .5; t < VL_IN + 1.7; t += .6) { E.bodyFall(t, { gain: .28 }); E.mail(t, { gain: .08 }); }
  E.explosionBass(M_ + 6.0, { gain: .72, len: .38 });
  // sparks off obsidian chest & throw into the arch
  strings(M_ + 9.0, 1.2, ['D2', 'Eb2'], { gain: .03, a: .05, r: .4 });
  E.swordClash(M_ + 8.9, { gain: .85, heavy: 1.8 }); E.explosionBass(M_ + 8.9, { gain: .58, len: .34 });
  E.explosionBass(M_ + 9.9, { gain: .85, len: .44 });
  // Bram rises: the theme, then final furious clashes and the fatal blow
  theme(M_ + 10.8, { gain: .045, scale: .75, choirG: .02 });
  timpani(N_ + 1.2, 'D2', { roll: .6, gain: .45 });
  battle(N_ + 1.2, N_ + 5.75, { bpm: 138, gain: .048, drums: .44, roots: ['D2', 'D2', 'Bb1', 'C2'] });
  E.roar(N_ + 1.3, 1.4, { gain: .18, voices: 3, pitch: .85 });
  E.melee(N_ + 1.4, N_ + 5.7, { gain: .25, density: 4.8 });
  E.swordClash(N_ + 3.4, { gain: .85, heavy: 1.7 }); E.swordClash(N_ + 4.5, { gain: .85, heavy: 1.7 });
  // the final blow: sharp steel + deep explosion impact; then lament
  E.swordClash(N_ + 5.8, { gain: .92, heavy: 1.9 }); E.explosionBass(N_ + 5.8, { gain: .95, len: .52 }); timpani(N_ + 5.8, 'D2', { gain: .55 });
  lament(N_ + 6.6, [DM, BB, FF, AA7, DM], 3.6, .04);
  bell(N_ + 6.6, 'D3', { gain: .12 });

  // the fall: wind at the peak, the walkers' blinks, the lament; the crown on the stones
  E.wind(X('n-peak', -2.5), 25, { gain: .08 });
  for (let i = 0; i < 5; i++) E.blink(X('n-peak', 4.8) + i * .7, { gain: .25, p: (i - 2) * .3 });
  E.blink(X('k-why', -1.4), { gain: .4 });
  progression(X('k-why', -.5), [['D3', 'F3', 'A3'], ['Bb2', 'D3', 'G3'], ['A2', 'C#3', 'E3']], 3.2, { gain: .035, choir: .02, vowel: 'o' });
  for (const [d, f] of [[1.6, 2600], [1.9, 3100], [2.15, 2800]]) E.noise(CROWN_FALL + d, .002, { f0: f, type: 'bandpass', q: 30, gain: .3, r: .35 }); // gold on stone
  bell(CROWN_FALL + 1.6, 'D2', { gain: .2 });
  // VIII · ashes: fire, the elegy, the banner tearing, the theme for the end
  E.fire(X('n-ruins', -2), 14, { gain: .1 });
  lament(X('n-ruins', -1.6), [DM, BB, FF, CC, DM, BB, GM, AA7], 3.2, .035);
  E.drone(X('ignis-strongest', -.6), 6, ['D1', 'A1'], { gain: .04 });
  bell(X('n-ilian-crowned'), 'D3', { gain: .14 });
  warDrum(X('n-no-listen'), { gain: .3 });
  theme(X('n-age', -.4), { gain: .06, choirG: .025 });
  progression(X('n-age', -.4), [DM, BB, CC, DM, DM], 2.4, { gain: .045, choir: .03 });
  timpani(X('n-age', 11), 'D2', { roll: 1.6, gain: .4 }); timpani(X('n-age', 12.8), 'D2', { gain: .7 }); E.boom(X('n-age', 12.8), { gain: .4 });

  // ---------------------------------------------------------------- foley for the rest of the film
  E.splash(X('n-montage', 1.45), { gain: .45 }); E.squelch(X('n-montage', 3.0), { gain: .45 });
  E.steps(at0('n-oath'), at0('h-ignis'), { rate: 1.8, gain: .05 });

  /** one blow: the swing, then what it meets (steel, a shield, a body), and the fall that follows */
  function blowSound(b) {
    const m = BAT.blows.find(x => x === b) ?? b, p = 0;
    const heavy = b.move === 'overhead' || b.move === 'sweep' || b.by === VL.name;
    const swing = { chop: .09, slash: .08, thrust: .07, bash: .08, overhead: .1, sweep: .11 }[b.move];
    if (b.move !== 'bash') E.swish(b.t - swing - .06, { gain: heavy ? .22 : .13, len: heavy ? .26 : .18, p, pitch: heavy ? .85 : 1 });
    if (b.res === 'parry') E.swordClash(b.t, { gain: heavy || b.to === VL.name ? .72 : .5, heavy: heavy || b.to === VL.name ? 1.65 : 1.15, p });
    if (b.res === 'shrug') { E.swordClash(b.t, { gain: .65, heavy: 1.45, p }); E.arrowHit(b.t, 'armor', { gain: .42 }); }
    if (b.res === 'block') { E.shieldHit(b.t, { gain: heavy ? .62 : .44, p }); E.swordClash(b.t, { gain: .24, heavy: 1.1, p }); }
    if (b.res === 'shatter') { E.shieldHit(b.t, { gain: .75, p, breaks: true }); E.swordClash(b.t, { gain: .38, heavy: 1.4, p }); }
    if (b.res === 'hit') { E.bodyHit(b.t, { gain: .42, p }); }
    if (b.res === 'kill') {
      E.bodyHit(b.t, { gain: .48, p });
      if (b.to.startsWith('ender')) { E.poof(b.t + 1.4, { gain: .22 }); E.noise(b.t, .25, { f0: 600, f1: 350, type: 'lowpass', gain: .12, r: .3 }); }
      else { E.mail(b.t + .03, { gain: .3, p }); E.bodyFall(b.t + .57, { gain: .5, p }); }
    }
    if (b.res === 'launch' && !b.silent) {
      E.bodyHit(b.t, { gain: .55, p }); E.swordClash(b.t, { gain: .45, heavy: 1.5, p }); E.shieldHit(b.t, { gain: .42, p });
      if (!b.wall) E.bodyFall(b.t + flightTime(b.kb ?? 3, b.h ?? 1.4), { gain: .6, p });
    }
    if (b.res === 'launch' && b.silent && !b.wall) E.bodyFall(b.t + flightTime(b.kb ?? 3, b.h ?? 1.4) + .05, { gain: .45, p: .3 });
    void m;
  }
  function rr(a, b2) { return E.rr(a, b2); }
  return E;
}


const wavB64 = (await import('./claudeSound.js')).wavBase64;
await D.mount({ shots, directors: wrapped, reset, light, grade, physics, overlay, watch: [SLIME], soundtrack, wavBase64: wavB64 });

window.pilot.wavRangeBase64 = async (t0 = 472, t1 = 558) => {
  const r = await renderAudioRange(t0, t1);
  return { wav: await wavB64(r.buffer), sweeps: r.sweeps };
};

// a camera lab for framing shots: render time t from a given camera (the shot's own camera is put back after)
window.pilot.camLab = (t, pos, look, fov) => { const all = D.shots ?? shots; const sh = [...all].reverse().find(x => x.at <= t) ?? all[0]; const old = sh.cam; sh.cam = () => ({ pos: v(...pos), look: v(...look), fov }); try { return window.pilot.poster(t); } finally { sh.cam = old; } };
window.pilot.debug = { cast, stage, rig, splashes: SPLASHES.splashes }; // for film/scripts/eval-film.mjs probes
// the finished skills' checks: check-film-look.mjs (the frame's look), check-film-surface.mjs (the figures' surfaces),
// and the acting faces' design audit (auditFaceDesign: what each face would need to act)
window.pilot.lookProbe = createLookProbe({ stage, rig, cast, render: t => window.pilot.renderFrame(t) });
window.pilot.surfaceProbe = createSurfaceProbe({ stage, cast, render: t => window.pilot.renderFrame(t), subjects: () => rig.current.actors });
window.pilot.faceDesign = () => FACE_DESIGN;
// the blows for film/scripts/check-film-camera.mjs (CAMERA_SHOTS.md): every contact of the siege, and the ram on the gate
window.pilot.crowd = () => crowdFigures(); window.pilot.THREE = T; // the armies as drawn (check-film-crowdcam.mjs)
window.pilot.impacts = () => camImpacts().map(({ dir, ...i }) => i);
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.skillTelemetry = t => {
  const sh = [...shots].reverse().find(x => t >= x.at) ?? shots[0];
  const idx = shots.indexOf(sh), shEnd = shots[idx + 1]?.at ?? story.duration;
  const activeImp = CAM_V2 ? camImpacts().find(c => !c.silent && t >= c.t && t < c.t + .38 && ((c.weight ?? 2) >= 2 && !['block', 'dodge', 'miss'].includes(c.res))) : null;
  const inStop = activeImp && (activeImp.stop ?? 0) > 0 && t < activeImp.t + activeImp.stop;
  const rigTags = [];
  if (RIG_V2 && sh.scene === 'siege') {
    if (t < BRAM_DOWN + 30 && BALLISTA?.root.visible) rigTags.push('glTF Ballista + IK');
    if (t > RAM0 - .5 && t < BURST + .3) rigTags.push('Ram Crew IK');
    if (t > M_ + 7.0 && t < M_ + 8.3) rigTags.push('2H Greatsword IK');
    if (t > N_ + 3.2 && t < N_ + 5.1) rigTags.push('X-Bind');
    if (sh.name === 'He rises') rigTags.push('Dutch-Tilt Knockdown');
    if (t > B_ + 5.5 && t < N_ + 6.3) rigTags.push('BVH Cleaves');
    rigTags.push('MC Swords + HandL Shields + Bolt Streaks');
  }
  return {
    mode: CAM_V2 ? 'v2' : 'before',
    shotName: sh.name,
    shotLen: +(shEnd - sh.at).toFixed(2),
    hitStop: inStop ? { frames: Math.round(activeImp.stop * 24), ms: Math.round(activeImp.stop * 1000) } : null,
    impact: activeImp ? {
      label: activeImp.res === 'ram' ? (Math.abs(activeImp.t - BURST) < .1 ? 'GATE BURST' : 'RAM IMPACT') : `${activeImp.by} → ${activeImp.to} (${activeImp.res})`,
      shake: activeImp.shake ?? .22,
      punchPct: Math.round((activeImp.punch ?? .07) * 100),
      rollDeg: +(((activeImp.roll ?? .03) * 180) / Math.PI).toFixed(1),
    } : null,
    rigTags,
  };
};

// ------------------------------------------------------------------ shot & solid checks
const solidAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !PASS_LIGHT.has(id); };
const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
// ------------------------------------------------------------------ the checks (film/scripts/check-film-*.mjs)
const cam = stage.camera, seen = o => onScreen(cam, o), anySeen = list => list.some(seen);
// in the water: the block at the body's middle (or just under it) is water
const inWater = a => { const q = a.getWorldPosition(new T.Vector3()); return [-1.2, -.6, .2, .6].some(d => stage.world.getVoxel(Math.floor(q.x), Math.floor(q.y + d), Math.floor(q.z)) === BLOCKS.WATER); };
const SHOWS = {
  'florin-gift': [['the chest of gold', () => seen(GOLD)]],
  'n-montage': [['the jester in the fountain\'s water', t => seen(JE) && (t < X('n-montage', 1.8) || inWater(JE)), { words: 'The jester tumbled into the fountain.' }], ['the jester', () => seen(JE)], ['the slime', t => t < X('n-montage', 3) || seen(SLIME)], ['the king dancing', t => t < X('n-montage', 6.4) || seen(K)]],
  'pell-finally': [['the beam rising', t => t < LIT || seen(GREAT)]],
  'n-five-qin': [['the Redstone Legion and Ignis', () => seen(IG) || anySeen(pillagers), { words: 'Warlord Ignis and his Redstone Legion', share: .8 }]],
  'n-five-chu': [['Vira and the Bog-Benders', () => seen(VI) || anySeen(bogs), { words: 'Spymaster Vira and her Bog-Benders', share: .8 }]],
  'n-five-qi': [['the Merchant Lords', () => seen(FL) || seen(QS), { words: 'the Merchant Lords of Qi', share: .8 }]],
  'n-five-yan': [['the Frost-Iron Vigil', () => seen(AA) || anySeen(norths), { words: 'the Frost-Iron Vigil', share: .8 }]],
  'n-five-jin': [['Jin: villagers and piglins together', () => anySeen(wardens) && anySeen(piglins), { words: 'villager and piglin stood beneath one banner', share: .7 }]],
  'n-spread': [['beams across the world', () => Object.values(REALM_BEAMS).some(b => b.visible && seen(b)) || FAR.some(f => f.visible && seen(f))]],
  'n-ride': [['the armies riding', () => anySeen([IG, AA, GE, TU]) || SHIPS[2].visible && seen(SHIPS[2]) || BOATS.some(seen)]],
  'n-chaos': [['wolves chasing piglins', () => seen(WOLVES[1]) && anySeen(piglins), { words: 'Wolves chased piglins' }],
    ['the ravager flattening a frog', t => onScreen(cam, FROGS[0], { minSize: .004 }) && (t > SQUASH + .3 || seen(RAV[1])), { words: 'a ravager flattened a frog' }],
    ['Florin headfirst into the water of the moat', t => seen(FL) && (t < FL_FALL + .2 || inWater(FL)), { words: 'Lord Florin tumbled headfirst into the moat' }]],
  'n-selene': [['Selene entering the court', () => seen(SE), { words: 'Consort Selene entered the court', share: .7 }]],
  's-laugh': [['Selene laughing', () => seen(SE.head ?? SE)]],
  'n-fewer': [['fewer lords', () => anySeen([GE, TU, VI, FL])], ['only one lord', t => t < AGAIN3 || seen(FL)]],
  'n-door': [['the door opening', t => t < OPEN || seen(DOOR)]],
  'n-walls': [['the End-Walkers charging', () => anySeen(enders) || HORDE.shown.length > 0], ['arrows in the air', () => arrowMesh.count > 0]],
  'b-go': [['the gate burst open', t => t < BURST || seen(LEAVES)]],
  'n-bram-fell': [['Bram fighting', () => seen(BR)]],
  'n-peak': [['the king fleeing', () => seen(K)]],
  'n-cast-aside': [['Maren and Ilian', () => seen(MA) && seen(IL)]],
  'n-ilian-crowned': [['Ilian crowned', () => seen(IL)]],
  'n-move-east': [['moving east', () => seen(WAGON) && seen(IL)]],
  'n-small-palace': [['smaller Eastern Palace', () => seen(ETHRONE) && seen(IL)]],
  'n-no-listen': [['united Jin banner', t => t < X('n-no-listen', 4.9) || seen(JIN_BANNER)]],
};
SHOWS['n-king-dies'] = [['Vex-Ahl strikes them down', () => onScreen(cam, VL) && onScreen(cam, K), { words: 'Vex-Ahl struck down both Emperor Aurelian' }]];
const UNSTAGED = { 'n-age': 'a promise of the episodes to come: "every realm fought to become the First Hegemon" is the next age, told over the ruins' };
window.pilot.unstaged = () => UNSTAGED;
window.pilot.claims = () => SHOWS;
window.pilot.checkHorses = () => cast.filter(a => /horse/i.test(a.name) && !a.isHorse).map(a => ({ name: a.name, why: 'is a hand-built horse: use gameHorse() from cineHorse.js' }));
window.pilot.checkArchery = () => archeryChecker({ shots: [{ label: 'the hero archer at the first End-Walker', arrow: HERO_ARROW, stringHand: ARCHER.handR, bowHand: ARCHER.handL, head: ARCHER.head, target: EW[7], release: HERO_REL, impact: E7_DIES, cue: E7_DIES, setup: null, speed: [45, 70] }], render: t => window.pilot.renderFrame(t), camera: stage.camera });
window.pilot.checkStory = (o = {}) => claimChecker({ claims: SHOWS, lines: story.lines, render: t => window.pilot.renderFrame(t), ...o });
window.pilot.stillness = (o = {}) => stillness({ lines: story.lines, render: t => window.pilot.renderFrame(t), cast, camera: cam, ...o });
window.pilot.storySheets = (o = {}) => storySheets({ lines: story.lines, capture: t => window.pilot.capture(t), ...o });
const SOLID_PROPS = [{ name: 'the gate', obj: LEAVES, while: t => t < BURST }, { name: 'the throne', obj: THRONE }, { name: 'the Eastern throne', obj: ETHRONE }, { name: 'the couch', obj: COUCH }, { name: "Florin's bed", obj: BED }];
window.pilot.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12 } = {}) => {
  const found = [], A = new T.Box3(), M = new T.Box3(), P = new T.Vector3();
  const body = (a, arms = true) => {
    A.makeEmpty(); const skip = new Set(arms ? [] : ['armL', 'armR'].map(k => a[k]).filter(Boolean));
    const under = o => { for (; o && o !== a; o = o.parent) if (skip.has(o)) return true; return false; };
    a.traverse(o => { if (o.isMesh && shown(o) && !under(o) && !o.material?.transparent && o.material?.blending !== T.AdditiveBlending && !o.isPoints) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); A.union(M.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } });
    if (A.isEmpty()) return null; const s = A.getSize(P).multiplyScalar(.12); return A.clone().expandByVector(s.negate());
  };
  for (let t = from; t <= to; t = +(t + step).toFixed(4)) {
    window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    const props = SOLID_PROPS.filter(p => shown(p.obj) && (p.while?.(t) ?? true)).map(p => ({ name: p.name, box: new T.Box3().setFromObject(p.obj).expandByScalar(-.03) }));
    for (const a of cast) {
      if (!shown(a)) continue;
      const b = body(a); if (!b) continue;
      const core = body(a, false) ?? b, g = a.userData.gait ?? {};
      if (!(g.sit || g.lie || g.ride)) for (const p of props) if (core.intersectsBox(p.box)) found.push([a.name, p.name, t]);
      const lo = b.min, hi = b.max, h = hi.y - lo.y; let inBlock = null;
      for (const fx2 of [.3, .5, .7]) for (const fy of [.3, .55, .8]) for (const fz of [.3, .5, .7]) { const x = lo.x + (hi.x - lo.x) * fx2, y = lo.y + h * fy, z = lo.z + (hi.z - lo.z) * fz; if (g.lie && y < G(x, z) + .05) continue; if (!inBlock && solidAt(x, y, z)) inBlock = [x, y, z].map(Math.floor); }
      if (inBlock) found.push([a.name, 'a block', t, inBlock]);
    }
    if (Math.round(t / step) % 24 === 0) await new Promise(r => setTimeout(r, 0));
  }
  const out = [];
  for (const [what, through, t, atp] of found) { const last = out.findLast(o => o.what === what && o.through.startsWith(through)); if (last && t - last.to <= step * 1.5) last.to = t; else out.push({ what, through: atp ? `${through} at ${atp}` : through, from: t, to: t }); }
  return out.sort((a, b) => a.from - b.from);
};
window.pilot.checkShots = async () => {
  const out = [], ray = new T.Raycaster(), P = new T.Vector3(), D3 = new T.Vector3(), cam = stage.camera;
  const things = [...cast, ...PROPS];
  const voxelHit = (o, d, far) => { for (let s = .05; s < far; s += .05) if (solidAt(o.x + d.x * s, o.y + d.y * s, o.z + d.z * s)) return s; return Infinity; };
  const owner = o => { while (o && !cast.includes(o)) o = o.parent; return o; };
  const layoutShots = shots.map((s, i) => ({ ...s, end: shots[i + 1]?.at ?? story.duration }));
  for (const sh of layoutShots) {
    for (const k of [.15, .5, .85]) {
      const t = +(sh.at + (sh.end - sh.at) * k).toFixed(2);
      window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
      const o = cam.position;
      if (solidAt(o.x, o.y, o.z)) { out.push({ shot: sh.name, t, problem: 'the lens is inside a block' }); continue; }
      let near = 0; const who = new Map();
      for (let gx = 0; gx < 11; gx++) for (let gy = 0; gy < 7; gy++) {
        ray.setFromCamera(new T.Vector2(-1 + (gx + .5) / 5.5, -1 + (gy + .5) / 3.5), cam); ray.far = 1.5;
        const h = ray.intersectObjects(things, true).find(x => shown(x.object) && !x.object.isPoints && !x.object.material?.transparent);
        const vv = voxelHit(ray.ray.origin, ray.ray.direction, 1.5);
        if (h || vv < 1.5) { near++; const name = h && h.distance < vv ? (owner(h.object)?.name ?? 'a prop') : 'a block'; who.set(name, (who.get(name) ?? 0) + 1); }
      }
      if (near / 77 > .12) out.push({ shot: sh.name, t, problem: `${Math.round(near / 77 * 100)}% covered within 1.5 m (${[...who].map(([n, c]) => n + ' ' + c).join(', ')})` });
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
  }
  return out;
};
