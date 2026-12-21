// The Age of Broken Blocks · Episode 1 · Ashes of the Oath (Gemini 4 Hydrogen Edition)
// Built on brokenCastGemini4.js, brokenStoryGemini4.js, and brokenSets.js.
import * as T from 'three';
import { BLOCKS } from '../../../blocks.js';
import { BROKEN_STORY_G4 as story, L, LEND } from './brokenStoryGemini4.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook } from '../../claudeStage.js';
import { createDirector, v, S, N, E, Wd, whipCam, arrowCam } from '../../claudeDirector.js';
import { facing, clamp, ease, lerp } from '../../claudeActors.js';
import {
  emperor, consort, vesper, citadelGuard, bram, pell, herald, jester, maren, mordrek, courtier,
  princeIlian, princeValen,
  ignis, qinSoldier, vira, bogAssassin, bogArcher, bogBoatman,
  florin, qiScholar, qiMariner, aaron, yanScout,
  george, tusker, jinWarden, jinZhaoRider, jinHanSmith, piglinBrute,
  vexAhl, witherCultist, endWalker, beast, slime, crown, torch, cup, bow, scroll,
} from '../../brokenCastGemini4.js';
import {
  buildSets, SITES, G0, landHeight, fire, beam, flag, EMBLEMS,
  splitBanner, ship, boat, voidDoor, ram, gateLeaves, throne, humbleThrone, citadelRuins, wagon, couch, chest, bed, brazier,
} from '../../brokenSetsGemini4.js';
import { part, gazeForTarget, paintedFace, wristFists } from '../../ironFigure.js';
import { EXPRESSIONS } from '../../claudeFace.js';
import { bvhToTracks, sampleBvhPose, sampleSwordCleaveBvh } from '../../cineBvh.js';
import { loadGltfProp, createSampleAnimatedGltf } from '../../cineGltfProp.js';
import { gameHorse, horseGait } from '../../cineHorse.js';
import * as R from '../../cineRide.js';
import { createBake } from '../../cineBake.js';
import { route, timed, ramp } from '../../cineGait.js';
import { onScreen, claimChecker, storySheets, stillness, archeryChecker } from '../../cineStory.js';
import { createBattle, flightTime, combatExpression } from '../../brokenBattle.js';
import { createBladeSmears, createTerrainScars, createBoltStreaks, attachStuckArrow } from '../../cineBattleFx.js';
import { createMinecraftSword, createMinecraftShield } from '../../minecraftWeapons.js';
import { createEpicSound } from '../../epicSound.js';
import { animateWater, createSplashes, waterSurfaceAt } from '../../cineWater.js';
import { hitStop, impactCam, fightTier } from '../../cineCamera.js';
import { timeRamp, twoSharp, fightWhip, whipSmear } from '../../cineShots.js';
import { createModelArmy, crowdFigures } from '../../cineArmy.js';
import { createLookRig, createLookProbe } from '../../cineLook.js';
import { surfaceFigure, createSurfacedArmy, createSurfaceProbe } from '../../cineFigureSurface.js';
import { replacePaintedFace, auditFaceDesign, faceScript, auditFaces } from '../../cineFaceAct.js';
import { createGateDuel } from './brokenGateDuel.js';
import { createGatePairs, gatePairTimes } from './brokenGatePairs.js';
import { createKingFalls } from './brokenKingFalls.js';
// clips 9-12, round 02 (12-01): the wall's second fight on the sword kit
import { createWallPair } from './brokenWallPair.js';
import { gripAtGuard } from '../../cineActing.js';
// clips 9-12 (build-critic round 01): the archery kit and the camera skill's archer's shot for the siege's first arrow,
// the wall rank's order, and the body-acting calls for Bram's order (ARCHERY.md, CAMERA_SHOTS.md 17, BODY_ACTING.md)
import * as AR from '../../cineArchery.js';
import * as CA from '../../cineActing.js';
import { archerShot, archerShotTimes } from '../../cineArcherShot.js';
import { travelCam } from '../../cineShots.js';
// clips 9-12, round 02: Florin's candle beside his lord's bed (N-25, 12-04)
import { nightStand } from '../../brokenSetsGemini4.js';
// clips 9-12, round 01 (second builder): a pushed lens on a framed key
import { pushIn } from '../../cineShots.js';
// clips 5-8 (build-critic round 01): the speaking shots as lenses found for the speaker (CAMERA_SHOTS.md 11)
import { framedShot } from '../../cineShots.js';
// clips 5-8 (round 01, second builder): each lens's side measured clear of the cast and the set (headSeen, frameFor)
import { frameFor as frameForB, headSeen as headSeenB, inPicture as inPictureB, camAxes as camAxesB, LETTERBOX as LETTERBOX_B } from '../../cineShots.js';
import { episodeFaces, OLD_TO_NEW } from './brokenFacesGemini4.js';
import { dressFigure, siegeArms, gameItems } from './brokenDressGemini4.js';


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
// A clip (a Theater bundle built with --from/--to, or ?theater&from=&to=) builds only what its window shows: the figures
// that appear in it (and their faces and surfaces), the armies it draws, the world near its cameras and the physics
// round it. The whole film builds everything.
// ?clip=<from>-<to>: clip mode without Theater Mode, for the film checks (film/scripts/clipQuery.mjs, a check's --clip):
// only that stretch's scenes are set up, so a check loads in about a minute instead of six (film/BUILDER_CRITIC.md,
// "Speed-up 1"). Its light, surfaces and physics stay the export's, as a check's are without it.
const CLIP_Q = /^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)$/.exec(query.get('clip') ?? '');
const CLIP = window.__THEATER_CONFIG__?.to != null ? { from: +window.__THEATER_CONFIG__.from || 0, to: +window.__THEATER_CONFIG__.to }
  : IS_THEATER && query.has('to') ? { from: +query.get('from') || 0, to: +query.get('to') }
  : CLIP_Q && +CLIP_Q[2] > +CLIP_Q[1] ? { from: +CLIP_Q[1], to: +CLIP_Q[2] } : null;
const X = (id, k = 0) => L(id) + k;
const XE = (id, k = 0) => LEND(id) + k;

// ------------------------------------------------------------------ stage and sets
const stage = await createStage({ seed: 1066, chunks: 7, cine: true });
const { scene } = stage;
const { groundAt } = buildSets(stage);
// (clips 9-12, build-critic round 02: 09-01 and 09-02) the night ride's own ground, in the game's blocks: a lava channel beside
// Ignis's way north of Qin's wall ("across lava": its glow the fire the ride's look declares, low behind him), and snow on
// the frozen north where Aaron's wolves run ("and blizzard"). Laid before the world is meshed.
// (round 02, after the rebuild: the channel was on the lens's side of the ride, under it and never in the picture; now on the far
//  side, beyond the standard-bearer and the torch-runners, only where the ground is plain: the trees at x -63..-49 stand)
for (let x = -95; x <= -20; x++) for (const [z, b] of [[-40, BLOCKS.MAGMA_BLOCK], [-41, BLOCKS.LAVA], [-42, BLOCKS.LAVA], [-43, BLOCKS.MAGMA_BLOCK]]) { const plain = [-1, 0, 1].every(d => groundAt(x + .5, z + d + .5) === G0); if (plain) stage.put(x, G0 - 1, z, b); }
for (let x = 0; x <= 126; x++) for (let z = -52; z <= -34; z++) { const y = groundAt(x + .5, z + .5) - 1; if (y >= G0 - 1 && y <= G0 + 2) stage.put(x, y, z, BLOCKS.SNOW); }
const MESHED = meshWorld(stage, { lights: true, water: true, surfaces: (IS_THEATER || query.get('surfaces') === 'off') ? false : { pbr: true } });
const { lightSources, water: waterMat } = MESHED;
Object.assign(stage, addSkyAndHorizon(stage, [
  [0, -260, 0, 1, 18, 0x8a9a8a, 1],
  [270, 0, 1, 0, 16, 0x9aa69a, 3],
  [-270, 0, 1, 0, 16, 0x8a7a6a, 7],
  [0, 270, 0, -1, 18, 0x9aa69a, 5],
]), { groundAt });
const G = (x, z) => groundAt(x, z);

// cinematic-look (film/guides/CINEMATIC_LOOK.md, "Start from natural"): the default look is natural. It films the light
// light() sets for each scene (its sun, sky, haze, lamps and exposure are kept) and adds the lens (the background soft
// by the size of the shot), a weak fill near the lens and Theater Mode's fine shadows. No named look: none of the
// episode's scenes has the one staging a named look assumes, and under them the user saw lights with no source and
// outlines on the dark End-Walkers (the siege, 2026-11-26). Made before the mountains below are swapped for the film's
// own hill shader (the rig keeps the stage's hill colours to give back, and that shader has none; light() still colours
// the hills). Plants, glass and torches do not stop the key.
stage.lookPass = id => PASS_LIGHT.has(id);
const rig = createLookRig(stage, { default: 'natural' });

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
// The 264 slabs of the far hills were a draw call each on every frame of the film: merged into one mesh per shader. The
// picture is the same: the shader reads each vertex's world position and normal, now baked into the geometry.
{
  const byMat = new Map();
  for (const m of [...stage.mountains.children]) {
    if (!m.isMesh || !m.geometry.index) continue;
    m.updateMatrix(); const g = m.geometry.clone().applyMatrix4(m.matrix);
    if (!byMat.has(m.material)) byMat.set(m.material, []);
    byMat.get(m.material).push(g); stage.mountains.remove(m); m.geometry.dispose();
  }
  for (const [mat, gs] of byMat) {
    const n = gs.reduce((s, g) => s + g.attributes.position.count, 0), out = new T.BufferGeometry(), idx = [];
    const attrs = ['position', 'normal', 'uv'].filter(k => gs.every(g => g.attributes[k]));
    const arrays = Object.fromEntries(attrs.map(k => [k, new Float32Array(n * gs[0].attributes[k].itemSize)]));
    let base = 0;
    for (const g of gs) {
      for (const k of attrs) arrays[k].set(g.attributes[k].array, base * g.attributes[k].itemSize);
      for (const i of g.index.array) idx.push(base + i);
      base += g.attributes.position.count; g.dispose();
    }
    for (const k of attrs) out.setAttribute(k, new T.BufferAttribute(arrays[k], gs[0].attributes[k].itemSize));
    out.setIndex(idx); out.computeBoundingSphere();
    stage.mountains.add(new T.Mesh(out, mat));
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
const BED = bed(scene); BED.position.set(VX - 2.5, G0, VZ - 2.75);
// (build-critic round 02, N-25: a lord's bed, 3.3 m long, its head 0.1 m off the villa's north wall) where a lord lies on it: his feet 1.08 m from its middle toward the foot, his head 0.45 m clear of the board (his nightcap's tassel 0.1)
const BED_LIE = { x: VX - 2.5, z: VZ - 2.75 + 1.08 };
const NIGHT_STAND = nightStand(scene, [VX - 4.05, G0, VZ - 3.95]); // (12-04) a candle low behind his head, on the side away from the lens
const SLIME = slime(scene, 1.1);
const ICE = part(scene, [.24, .24, .24], [0, 0, 0], { all: '#a8d0f0' }, { roughness: .1 });
const PUDDLE = part(scene, [.5, .02, .4], [0, 0, 0], { all: '#7ab0e0' }, { roughness: .05 });
const GIFTCROWN = new T.Group(); scene.add(GIFTCROWN); crown(GIFTCROWN, 0, { gem: 0xff4040, w: .4 });
const FALLEN = new T.Group(); scene.add(FALLEN); crown(FALLEN, 0);
const SHOE = part(scene, [.23, .1, .27], [VX + 1.6, G0 + .05, VZ + 2.2], '#3a2a1e');
const CARROT = await createMinecraftSword(null, 'carrot_on_a_stick', { length: .98, hand: 'L' }); // the game's own (it was built from three boxes); (round 02, N-23) at the game's size, the iron sword's: an item in the hand is drawn at one scale

const GREAT = beam(scene, [LX, PEAK_Y + 10, LZ], { color: 0xfff0c0, light: 22, width: .5 });
const TOWERS = { qin: [QIN.x, G0 + 17, -7.5], chu: [SITES.chu.tower[0] + .5, G0 + 14, SITES.chu.tower[1] + .5], jin: [10.5, G0 + 18, -83.5], yan: [96.5, G0 + 18, -71.5], qi: [114.5, G0 + 18, 26.5] };
const REALM_BEAMS = Object.fromEntries(Object.entries(TOWERS).map(([k, p]) => [k, beam(scene, p, { color: 0xfff0c0, light: 14 })]));
const FAR = [[160, -150], [240, -40], [250, 90], [170, 200], [40, 260], [-140, 230], [-250, 100], [-250, -60], [-170, -200], [10, -260]].map(([x, z]) => beam(scene, [x, 12, z], { color: 0xfff0c0, far: true, width: 1.4, height: 300 }));
const REALM_ORDER = ['jin', 'qin', 'yan', 'chu', 'qi'];

const BRAZIERS = [brazier(scene, [TH[0] - 5.5, G0 + 1, 5.5]), brazier(scene, [TH[0] + 5.5, G0 + 1, 5.5])];
// (build-critic round 02, clips 13-16, the user's N-12 "this scene is too dark. You can use some cinematic look", reopened at
// 0.11-0.15 after three turns of exposure, fill and an invented lamp behind them) the method that closed N-13: the scene's own
// fire. A brazier (the kit's, as the throne hall's) in Jin's yard in front of George and Tusker on the lenses' side, and one
// behind them in the picture; one on Chu's dock at Vira's front-left. Lit only for these lines, declared to their looks
// (CINEMATIC_LOOK N5: a night with one local source); hidden the rest of the film
const REALM_FIRES = { jin: [brazier(scene, [JIN.x - .2, JIN.y, -70.6]), brazier(scene, [JIN.x + .3, JIN.y, -76.4])], chu: [brazier(scene, [CHU.x - 1.2, CHU.y, CHU.z - 1.1])] };
const HEARTHS = [fire(scene, [QIN.x - 10, G0, 3], { size: 1.2, light: IS_THEATER ? 0 : 16 }), fire(scene, [QIN.x + 10, G0, 3], { size: 1.2, light: IS_THEATER ? 0 : 16 }), fire(scene, [JIN.x - 7, G0 + 1, -70], { size: .9 }), fire(scene, [YAN.x + 4, G0, -57], { size: 1 })];
const CITY_FIRES = [[16, 9, 30], [42, 9, 40], [2, 9, 48], [58, 9, 50], [20, 9, 62], [-1, 8, 32], [44, 8, 64], [22, 19, 77], [36, 19, 77], [29, 21, -6]].map(([x, y, z], i) => fire(scene, [x, y, z], { size: 2.4, light: IS_THEATER && i < 7 ? 0 : 18 }));
const gateFire = fire(scene, [GX, G0, 77], { size: 1.6, light: 12 });
for (const m of gateFire.children) if (m.isMesh) m.material.color.multiplyScalar(.7); // (it bloomed white at the top of "He fell")
// (13-04, the user's N-13, round 01: the method changed after job 3 measured the ram at mean 0.12 with 22% black: not a
// fourth turn of exposure, the scene's own light) two fires burning before the gate where the defenders' fire arrows fell
// (clip 12), behind the ram's crew from its lenses: the crew dark against fire-lit ground and gate (blueNight's staging, a
// warm light low behind the figures), declared as the ram shots' sources. The set's own fire().
// (build-critic round 02, G13-06: at size 1.3 the right fire, on the line from "Heave"'s lens to the crew, bloomed white over
// the left half of the frame, 539.2) the flames smaller, the light they give the crew the same (N-13 stays closed by it)
const RAM_FIRES = [[GX - 3.1, 82.2], [GX + 3.3, 83.0]].map(([x, z]) => fire(scene, [x, groundAt(x, z), z], { size: .75, light: 16 }));
const LEAVES = gateLeaves(scene, [GX, G0, 78.5]);
const RAM = ram(scene);
// Animated glTF 2.0 Golden Siege Ballista on the west battlements (RIG_ANIMATION.md §4: deterministic update + IK grip)
// (build-critic round 02, the user's N-28, 2026-11-28, of 'The burning sky': "I don't get what this is. Is it an invented
// item, if so why is it invented? Is it supposed to be a mounted crossbow?": a sample model from an old glTF test that the
// story never asked for, firing nothing; round 01's 12-09 asked for it out) never built or shown. G9 keeps his sword and
// shield, and the shot shows the burning sky its name says: the rank's fire arrows over the horde
const BALLISTA = null;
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
// (build-critic round 02, the user's N-22: "All archers are holding the bow in the wrong way") the hero's five neighbours on the
// wall are archers of the archery kit too (createArcher, below: RANK_NEAR); the rest of the rank stays the crowd
const RANK_C = [12, 13, 14, 15, 16].map(i => citadelGuard(i, 'sword'));
for (const a of RANK_C) for (const k of ['sword', 'spear', 'shield']) if (a.props[k]) { a.props[k].parent?.remove(a.props[k]); delete a.props[k]; }

// SWORD_FIGHT.md: equip every siege soldier & enemy with authentic 3D pixel-extruded Minecraft swords (+Y blade on handR)
// and properly held Minecraft shields (rear U-handle on handL, plank strictly ahead along -Y -> zero fist clipping!)
// the siege's weapons (SWORD_FIGHT.md): brokenDressGemini4.js siegeArms, shared with the cast page
if (RIG_V2) await siegeArms({ BR, guards, VL, enders });

for (const k of ['sword', 'spear', 'shield']) if (ARCHER.props[k]) { ARCHER.props[k].parent?.remove(ARCHER.props[k]); delete ARCHER.props[k]; }
ARCHER.props.bow = bow(ARCHER.handL); ARCHER.props.bow.rotation.x = -Math.PI / 2; ARCHER.props.bow.scale.setScalar(1.25);
// the game's own items in place of the kit's hand-built ones (film/README.md, "Use the game and the skills first";
// brokenDressGemini4.js gameItems; what stays the kit's, and why: INVENTIONS.md beside this file). The hero archer keeps
// his bow: his shot is a draw, and the game's bow is a picture with no string to draw.
await Promise.all([K, SE, VE, BR, PE, HE, JE, MA, MO, IL, VA, IG, VI, BA, FL, QS, AA, GE, TU, JW, JZ, JH, VL, ARCHER, ...guards, ...courtiers, ...pillagers, ...bogs, ...mariners, ...norths, ...wardens.slice(1), ...piglins, ...cultists, ...enders]
  .map(a => gameItems(a, a === ARCHER ? { keep: ['bow'] } : {})));

const RAV = [beast({ kind: 'ravager', name: 'ravager0' }), beast({ kind: 'ravager', name: 'ravager1', coat: '#4a4a50' })];
const FROGS = [beast({ kind: 'frog', name: 'frog0' }), beast({ kind: 'frog', name: 'frog1', coat: '#8a6a3a' })];
const WOLVES = Array.from({ length: 4 }, (_, i) => beast({ kind: 'wolf', name: `wolf${i}`, coat: ['#c8c4be', '#8a8680', '#e8e4de', '#6a6660'][i], scale: i === 0 ? 1.5 : 1.35 }));
const PIG = beast({ kind: 'pig', name: 'pig', scale: 1.2 }), HOG = beast({ kind: 'hoglin', name: 'hoglin' });
// George's horse: the game's own (createHorseModel) on the horse-riding skill's rig (HORSE_RIDING.md: cineRide.js), at
// 1.68 of the game's size (the user's "about 50% bigger"), legs that fold at knee and hock, the gait from its route's
// speed, no white stripe on its head. Not in the director's cast (it has no face): reset() hides it, rideHorse() shows it.
const HORSE = R.createRideHorse({ name: 'horse', coat: 'white', size: 1.68 }); scene.add(HORSE);

const cast = [
  K, SE, VE, BR, PE, HE, JE, MA, IL, VA, MO, IG, VI, BA, FL, QS, AA, GE, TU, JZ, JH, VL, ARCHER,
  ...guards, ...courtiers, ...pillagers, ...bogs, ...mariners, ...norths, ...wardens, ...piglins, ...cultists, ...enders,
  ...RAV, ...FROGS, ...WOLVES, PIG, HOG, ...RANK_C,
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
// (build-critic round 02, clips 13-16, 14-A: the flight was black after two looks and two lens moves; the method changed
//  to the scene's own light, CINEMATIC_LOOK N5 "a night with one local source": the emperor carries the game's torch up
//  the peak in his free right hand (the sceptre is put away from the young king on), declared to the flight's look; it
//  is hidden with the other torches every frame and lit by directFall during the flight only)
// (round 02, 15-D / G15-03: "The scrolls went out" with no scroll) the seal's scroll in Florin's hand on the quay (the kit's scroll()), thrown away over his shoulder
const FL_SCROLL = scroll(FL.handR); FL_SCROLL.visible = false;
const FLEE_TORCH = torch(K.handR); FLEE_TORCH.rotation.x = -.25; FLEE_TORCH.userData.light.distance = 14; torches.push(FLEE_TORCH);

// ------------------------------------------------------------------ the finished foundation skills (2026-11-26)
// facial-acting (film/guides/FACIAL_ACTING.md): the human cast's painted kit faces become acting faces (eyes with
// whites, irises and lids, brows of the hair's colour, a mouth on a clean pixel skin); the film's own expression
// tracks, blinks and lip sync still drive them (installActingFace keeps face.set). character-surface
// (CHARACTER_SURFACE.md): every kit figure, and every army's template (modelArmy below), cleaned with the one call
// surfaceFigure. cinematic-look (CINEMATIC_LOOK.md): a look on every shot (LOOK_OF below). ?faces=off, ?surface=off and
// ?look=off (or the L key while it plays) show the film without each.
const SKILL = k => (query.get(k) ?? window.__THEATER_CONFIG__?.[k] ?? 'on') !== 'off';
const FACES_ON = SKILL('faces'), SURFACE_ON = SKILL('surface'), PUSH_ON = SKILL('push'); // ?push=off: the film's old 8% creep
// canAct, irisFor and actingLookOf (with the lords' bearing) are in brokenDressGemini4.js, shared with the cast page
const FACE_DESIGN = [];
/** The acting faces and the surfaces, on these figures. The whole film dresses every figure now; a clip dresses only
 *  the figures its window shows, once it knows them (before the director mounts, below): surfacing every figure took
 *  31 s of a load, most of it on figures a clip never shows. */
function dressFigures(list) {
  for (const a of list) {
    const problems = dressFigure(a, { faces: FACES_ON, surface: SURFACE_ON });
    if (problems.length) FACE_DESIGN.push({ who: a.name, problems });
  }
}
if (!CLIP) dressFigures(cast);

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
/** George on his horse along keys [[t, x, z, opts], ...] (the same keys ride() takes): cineRide's route, mount and seat.
 *  extra: the rider's own arm (the reins go into his left fist), e.g. a waving right arm. (HORSE_RIDING.md section 3) */
const HORSE_PATHS = new Map(), MOUNTS = new Map(); let RIDE_T = 0;
function rideHorse(rider, keys, t, extra = null) {
  const key = JSON.stringify(keys);
  let path = HORSE_PATHS.get(key);
  if (!path) HORSE_PATHS.set(key, path = R.ridePath(keys.map(([kt, x, z, o]) => [kt, x, z, ...(o?.stop ? [{ stop: true }] : [])]), { horse: HORSE, groundAt: G }));
  let mount = MOUNTS.get(rider);
  if (!mount) MOUNTS.set(rider, mount = R.createMount(HORSE, rider, q => { const { x, z, yaw, ...rest } = q; D.act(rider, { x, z, yaw, phase: 0, stride: 0 }, RIDE_T, rest); }));
  RIDE_T = t; HORSE.visible = true; rider.visible = true;
  const st = path.at(t);
  mount.ride(st, extra ? { path, hands: 'left', extra } : { path });
  return st;
}
/** A beacon's beam seen close (the "Lit again" shot 5 m from the Great Beacon, Ignis at Qin's tower): its core blooms
 *  into a white disc over whoever stands at the beacon (most of it the foot, a glowing ball 0.9 m across on the beacon).
 *  As the lens comes within 16 m the foot fades with the square of the distance (3 % at 6 m), the sleeve and halo to
 *  15 %, the core to 40 % and the light to 45 % (beam() in brokenSetsGemini4.js is the series' own, left as it is). */
function nearBeam(b) {
  const near = clamp((stage.camera.position.distanceTo(b.position) - 4) / 12);
  b.children.forEach((m, i) => {
    if (m.material) { m.material.userData.o0 ??= m.material.opacity; m.material.opacity = m.material.userData.o0 * (i === 0 ? .4 + .6 * near : i === 3 ? near * near : .15 + .85 * near); }
    if (m.isPointLight) m.intensity *= .45 + .55 * near;
  });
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
const SIEGE_LIT = X('pell-anyone', -.9), CROWN_FALL = Math.round(X('n-king-dies', .1) * 30) / 30, CROWN_REST = [LX + 3.5, groundAt(LX + 3.5, LZ + 9.5) - .05, LZ + 9.5];

function greatBurn(t) {
  const on = (t0, t1, up = .8) => clamp((t - t0) / up) * (1 - clamp((t - t1) / 1.5));
  return Math.max(on(LIT, X('n-dawn', 3)), on(AGAIN1 - .3, X('n-queen', -1.5)), on(SIEGE_LIT, X('n-ruins', 2)));
}
function towerBurn(t, i) {
  const chain = (t0, step) => clamp((t - t0 - i * step) / .4);
  const g = greatBurn(t);
  // (round 02, B2-07-05: the chain of clip 7 was over in 3 s of a 10 s wide) each tower catches 1.6 s after the one before, on its own shot
  return Math.min(g, Math.max(chain(SPREAD + .5, 1.6), t > AGAIN1 + 1 ? 1 : 0, t > SIEGE_LIT + 1 ? chain(SIEGE_LIT + 1, .7) : 0));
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
// the film's older expression keys: they still drive a painted face (?faces=off), and the face script below carries
// them over as beats of the facial-acting catalogue (brokenFacesGemini4.js OLD_TO_NEW)
const EX_KEYS = {};
const EX = (name, keys) => { EX_KEYS[name] = keys; D.expressions(name, keys); };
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
// (build-critic round 02, A2-14, G04-02: Maren wept from the first frame, through the comic oath) a reserved queen at the
// oath, a doubt at the potion; her sorrow from Selene's coming, her grief when she is cast aside
EX('maren', [[0, 'calm'], [X('vira-gift', 4.9), 'bored'], [X('florin-gift', 1.0), 'calm'], [X('n-selene', 2), 'sad'], [X('n-cast-aside', -.2), 'cry'], [X('n-ilian-crowned'), 'relieved']]);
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
  for (const p of [FL_SCROLL, GOLD, SLIME, ICE, PUDDLE, GIFTCROWN, RAM, FALLEN, WAGON, SHIPS[2], ...BOATS, HORSE, ...LORD_HORSES.values()]) p.visible = false;
  for (const b of BEAST_RIDES) b.visible = false; if (BEARER.props.spear) BEARER.props.spear.visible = true; // (clips 9-12, round 02: the game's wolves and pig, the standard-bearer's horse)
  if (AA_ARCH) { AA_ARCH.bow.visible = IN_C(t); if (AA_GAME_BOW) AA_GAME_BOW.visible = !IN_C(t); } // (N-22: Aaron's bow is the archery kit's in clips 9-12)
  BOG_ARCH.forEach((a, i) => { if (!a) return; a.bow.visible = IN_C(t); if (BOG_BOWS[i]) BOG_BOWS[i].visible = !IN_C(t); });
  if (BALLISTA) { BALLISTA.root.visible = false; if (G9.props.sword) G9.props.sword.visible = true; if (G9.props.shield) G9.props.shield.visible = true; }
  for (const tch of torches) { tch.visible = false; tch.userData.light.intensity = 0; }
  for (const s of Object.values(STD)) s.visible = false;
  CARROT.visible = false; COCOA[0].visible = false; K.props.cup.visible = false;
  K.props.sceptre.visible = t < X('n-young-king');
  PE.props.lantern.visible = false; PE.props.broom.visible = false; PE.props.torch.visible = false;
  K.props.crown.visible = t < CROWN_FALL; SHOE.visible = true; // (14-01: off his head on the frame he is cut; it was on it 1.1 s more, beside the crown that flew)
  // (build-critic round 02, 14-G / G14-05: the crown was on him 4.7 s before "crowned") it is set on his head as Mordrek's hands come down on it
  if (IL.props.circlet) IL.props.circlet.visible = t < X('n-ilian-crowned', 5.45);
  if (IL.props.crown) IL.props.crown.visible = t >= X('n-ilian-crowned', 5.45);
  if (IL.props.scroll) IL.props.scroll.visible = t >= X('ilian-summon', -.4) && t < X('n-no-listen', 4);
  NIGHT_STAND.userData.flame.userData.update(t, t > X('florin-bed', -3) && t < X('n-no-help') ? 1 : 0);
  FL.wear((t > X('florin-shoe', -3) && t < X('n-fewer', -1)) || (t > X('florin-bed', -2) && t < X('n-no-help')) ? 'pyjamas' : 'robe');
  GREAT.userData.update(t, greatBurn(t));
  REALM_ORDER.forEach((k, i) => REALM_BEAMS[k].userData.update(t, towerBurn(t, i)));
  for (const b of [GREAT, ...Object.values(REALM_BEAMS)]) nearBeam(b);
  FAR.forEach((f, i) => f.userData.update(t, Math.min(greatBurn(t), Math.max(clamp((t - SPREAD - 2 - i * .25) / .5), t > AGAIN1 + 2 ? 1 : 0, t > SIEGE_LIT + 3 ? clamp((t - SIEGE_LIT - 3 - i * .35) / .5) : 0))));
  for (const b of BRAZIERS) b.userData.fire.userData.update(t, t < X('n-walls', -6) ? 1 : 0);
  { const on = t > X('george-go', -1.5) && t < X('n-no-help', -.5); for (const b of [...REALM_FIRES.jin, ...REALM_FIRES.chu]) { b.visible = on; b.userData.fire.userData.update(t, on ? 1 : 0); } } // (round 02, N-12)
  for (const h of HEARTHS) h.userData.update(t, 1);
  const burning = clamp((t - BURST) / 4);
  CITY_FIRES.forEach((f, i) => f.userData.update(t, t > X('n-walls', 6 + i * 1.5) && t < X('n-move-east', 2) ? Math.min(1, burning + .4) : 0));
  gateFire.userData.update(t, t > BURST && t < X('n-move-east') ? .8 : 0);
  RAM_FIRES.forEach(f => f.userData.update(t, t > X('n-walls', 6) && t < X('n-move-east') ? .9 : 0)); // (13-04: lit with the city's fires)
  RUINS.userData.update(t, t >= X('n-ruins', -3.0));
  for (const s of FLAGS) s.userData.update(t);
  for (const s of Object.values(STD)) s.userData.update(t);
  const [lL, lR] = LEAVES.userData.leaves;
  const shake = RAM_HITS.reduce((a, h) => a + Math.max(0, 1 - Math.abs(t - h) * 6) * .05, 0);
  const ub = t - BURST, open = ub < 0 ? 0 : ub < .26 ? (ub / .26) ** 2 : 1 - .07 * Math.sin((ub - .26) * 13) * Math.exp(-(ub - .26) * 4);
  lL.rotation.y = 1.55 * open + shake; lR.rotation.y = -1.55 * open - shake;
  if (BR.props.shield) BR.props.shield.visible = !(t > M_ + 7.6 && t < N_ + 40);
  EMERALDS.userData.lid.rotation.x = (t > X('k-thousand', .6) && t < X('s-not-funny', 2)) ? -1.3 * ease(clamp((t - X('k-thousand', .6)) / .4)) : t > X('k-laughed', 1) ? -1.3 : 0; // (06-03: it opens in 0.4 s at "A thousand emeralds", not on one frame)
  DOOR.userData.update(t, clamp((t - OPEN) / 2.2) * (1 - clamp((t - X('n-move-east', 2)) / 1)));
  JIN_BANNER.userData.update(t);
  SHIPS.forEach((s, i) => { s.position.y = G0 - 1.6 + Math.sin(t * .9 + i) * .08; s.rotation.z = Math.sin(t * .7 + i * 2) * .025; });
  arrowMesh.count = fletch.count = 0;
  HSEQ?.loose.shots.hideArrows(); HVOL?.hideArrows(); // the hero archer's arrows (cineArchery): shown again by directArcher
  for (const r of RANK_K) r.seq.hideArrows?.(); // (round 02) the rank archers' arrows, likewise
  flashLight.intensity = 0;
}

// ------------------------------------------------------------------ arrows
const ARROW_N = 300;
// (12-09, handed on by group C; build-critic round 01) the volleys' arrows are the archery kit's arrow (cineArchery.makeWarArrow:
// a shaft, an iron head, fletching, in its own colours), turned nose to +Z for the flight's orientation below; not a brown box
const ARROW_GEO = (() => { const g = AR.makeWarArrow().children[0].geometry.clone(); g.rotateY(Math.PI); return g; })();
const arrowMesh = new T.InstancedMesh(ARROW_GEO, new T.MeshStandardMaterial({ vertexColors: true, roughness: .6 }), ARROW_N);
const fletch = new T.InstancedMesh(new T.BoxGeometry(.18, .02, .2), new T.MeshStandardMaterial({ color: 0xf2f2f2, emissive: 0x404040 }), ARROW_N);
arrowMesh.castShadow = true; arrowMesh.frustumCulled = fletch.frustumCulled = false; fletch.visible = false; // (the kit's arrow has its own fletching)
scene.add(arrowMesh, fletch);
const _m = new T.Matrix4(), _q = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(1, 1, 1), _d = new T.Vector3(), Z = new T.Vector3(0, 0, 1);
const flashLight = new T.PointLight(0xffd8a0, 0, 30, 2);
const SMEARS = createBladeSmears(scene, { color: 0xdde4ee, opacity: .34 }); // slim and faint, so bloom does not turn it into a white ribbon over the contact
const BOLT_STREAKS = createBoltStreaks(scene, { max: 36, color: 0xfff4d6, opacity: .58 });
scene.add(flashLight);

// ------------------------------------------------------------------ scene directors
// ------------------------------------------------------------------ clips 2-4: the court and the oath (build-critic round 01, group A)
// The court acts through body-acting (cineActing.js: act on an idle, lineup, reach, pointArm, POSES; BODY_ACTING.md 2-3):
// every change a beat (anticipation, strike, a hold that lives, a settle), nobody parked, and a crowd that answers on its
// own delays. What a hand carries stays in the carry (the arm's carry is written into the idle's base, withCarry), so a
// beat that takes that arm starts from where the carry had it. The lenses are found for the figures as this director
// poses them (camera-shots: frameFor through framedShot, from the floor, at three-quarters; CAMERA_SHOTS.md 11), and each
// listener's reaction is cut in on its face-script time (brokenFacesGemini4.js; FACIAL_ACTING.md 5). The gifts are the
// game's where the game has them (the ice block, the potion), held in a hand. Each performance is made on first use.
const { carryAsDesigned } = await import('./brokenDressGemini4.js');
const ACTS_A = new Map();
const actA = (key, make) => { let f = ACTS_A.get(key); if (!f) ACTS_A.set(key, f = make()); return f; };
let LENS_SOLVE = false; // while framedShot poses the court to find a lens: no head turned by a look (it would carry into the first frame drawn)
const lookAt = (target, amt = .4) => (LENS_SOLVE ? {} : { look: target, lookAmt: amt });
/** A pose with the arms that carry something set to the carry (ironFigure.js CARRY_BESIDE), its wrists left to the rig. */
function withCarry(fig, pose, free = '') {
  carryAsDesigned(fig);
  const c = fig.userData.carry, out = { ...pose }; if (!c) return out;
  for (const k of ['L', 'R']) {
    if (free.includes(k)) continue;
    const kind = fig['hand' + k]?.children.find(p => p.visible !== false && p.userData?.hold)?.userData.hold, cc = c[kind]; if (!cc) continue;
    const s = k === 'R' ? 1 : -1; out['arm' + k] = [cc.fwd, s * cc.out, -s * (cc.turn ?? 0)]; out['elbow' + k] = cc.elbow; delete out['wrist' + k];
  }
  return out;
}
/** Pose `fig` on `mark` ({ x, z, yaw, y? }) from a performance at t, its head kept level (as playB). */
function playA(fig, mark, perf, t, extra = {}) {
  const m = { ...mark, y: mark.y ?? G(mark.x, mark.z) }, r = CA.resolve(fig, m, typeof perf === 'function' ? perf(t) : perf);
  poseA(fig, r, t, { ...r.q, y: m.y, headRoll: clamp((r.q.headRoll ?? 0) * .2, -.06, .06) - (r.q.tilt ?? 0), ...extra });
  return r;
}
// (the user's N-22, 2026-11-28: "take a look at how skeleton hold bow in Minecraft. All archers are holding the bow in the
// wrong way"; build-critic round 02, A2-23, A2-29, Gcast-01) Aaron and the three Bog-Bender archers are the archery kit's
// archers in clips 2-4 too, as in clips 8-12 (AA_ARCH, BOG_ARCH: createArcher, archer.carry): the bow upright in the left
// fist, out in front and low, as the game's skeleton holds it; the game's bow item hidden while they are posed so
const BOW_FRONT = [-.55, -.7, .45]; // (0.4 m ahead, 0.68 m out: no face hidden from 0, 30 or 45 degrees, eyes or low; builder-01-04/tools/study-bowarm.mjs)
function poseA(fig, place, t, q = {}) {
  const b = bogs.indexOf(fig), arch = fig === AA ? AA_ARCH : b >= 0 && b < 3 ? BOG_ARCH[b] : null, game = fig === AA ? AA_GAME_BOW : b >= 0 ? BOG_BOWS[b] : null;
  if (!arch) return act(fig, place, t, q);
  const { q: _q, ...pl } = place;
  try { arch.bow.visible = true; if (game) game.visible = false; RIDE_T = t; arch.carry({ phase: 0, stride: 0, ...pl, ...q, ...armKeys(fig, 'bowFront', 'L', BOW_FRONT, .95) }, { tilt: .35 + .3 * (pl.run ?? q.run ?? 0) }); }
  catch (e) { if (!WARN_A.has('arch')) { WARN_A.add('arch'); console.warn('[clips 2-4] the archer\'s carry:', e); } arch.bow.visible = false; if (game) game.visible = true; act(fig, place, t, q); }
}
const WARN_A = new Set();
const goA = (a, keys, t, q = {}) => { const w = walk(a, keys)(t); poseA(a, w, t, q); return w; };
/** Where `to` (a world point) lies from a mark, as [right, up, forward]: a direction for pointArm / reach. */
const towardA = (m, to, up = 0) => { const f = [-Math.sin(m.yaw), -Math.cos(m.yaw)], r = [-f[1], f[0]], d = [to[0] - m.x, to[2] - m.z], n = Math.hypot(...d) || 1; return [(d[0] * r[0] + d[1] * r[1]) / n, up, (d[0] * f[0] + d[1] * f[1]) / n]; };
// (a beat with a top, the weapon travelling on at the top of the wind-up, needs its wind pose: act() blends toward it)
const beatA = (name, at, hit, o = {}) => ({ name, at: onFrame(at), hit, anticipation: 9, top: o.wind ? 1 : 0, strike: 5, hold: 30, settle: 12, over: .04, give: .2, show: false, ...o });

const LORDS = [IG, VI, FL, AA, GE, TU];
const QUEUE = [[GX - 5.4, 13], [GX - 3.2, 13], [GX - 1, 13], [GX + 1.2, 13], [GX + 3.4, 13], [GX + 5.2, 13]];
const CALLS = { ignis: ['h-ignis', 'ignis-gift'], vira: ['h-vira', 'vira-gift'], florin: ['h-florin', 'florin-gift'], aaron: ['aaron-gift', 'aaron-gift'], george: ['george-gift', 'tusker-shiny'], tusker: ['george-gift', 'tusker-shiny'] }; // (round 01, second builder: George stays beside Tusker through "...It was shiny", his doubt is on Tusker's line)
// STEP_Z places every lord 3 full blocks in front of the dais steps (z = 6..7): (round 01, second builder) 9 left a lens
// on a lord's face at 22-42 degrees no room between him and the steps, so the shots were taken from his side
const STEP_Z = 10.0;
// (round 01, second builder: each lord crossed to one step before the throne, 5.6-7.7 m in 1.4 s, a sprint at 4-5.5 m/s,
//  on screen for Aaron and George, the next lord crossing the last on his way back) each steps out of the line straight
//  ahead, 3 m in WALK_A at a walk (cineGait routes), presents turned to the throne, and steps back into his place; the
//  walk starts early enough (UP_SHIFT) to end before his first beat. Tusker steps to George's right, 1.25 m off, near
//  enough to reach the crown in George's hand (1.0 m: their bodies met at 2:10.4, check-film-motion)
const WALK_A = 2.0, UP_SHIFT = { aaron: -1.0, george: -.6, tusker: -.3 };
const STEP_X = { tusker: QUEUE[4][0] + 1.25 };
const stepOf = a => { const x = STEP_X[a.name] ?? QUEUE[LORDS.indexOf(a)]?.[0] ?? GX; return { x, z: STEP_Z, yaw: yawTo(x, STEP_Z, TH[0], TH[1]) }; };
const K_SEAT = { x: TH[0], z: TH[1], yaw: S, y: DAIS_Y }, K_UP = { x: TH[0], z: TH[1] + 1, yaw: S, y: DAIS_Y }, HE_MARK = { x: GX + 7.6, z: 6.4, yaw: yawTo(GX + 7.6, 6.4, GX, 10) };
const KING_CHEST = [TH[0], DAIS_Y + 1.3, TH[1]];
const VE_MARK = { x: TH[0] + 2.2, z: TH[1] + 1.2, yaw: yawTo(TH[0] + 2.2, TH[1] + 1.2, TH[0], 10), y: DAIS_Y }, BR_MARK = { x: TH[0] - 2.2, z: TH[1] + 1.2, yaw: yawTo(TH[0] - 2.2, TH[1] + 1.2, TH[0], 10), y: DAIS_Y }, MA_MARK = { x: TH[0] - 1.4, z: TH[1] - .2, yaw: yawTo(TH[0] - 1.4, TH[1] - .2, TH[0], 10), y: DAIS_Y };
const BA_STEP = { x: QUEUE[1][0] - 1.15, z: STEP_Z + .9, yaw: yawTo(QUEUE[1][0] - 1.15, STEP_Z + .9, TH[0], TH[1]) }, BA_QUEUE = { x: QUEUE[1][0] - .9, z: QUEUE[1][1] + 1.1, yaw: yawTo(QUEUE[1][0] - .9, QUEUE[1][1] + 1.1, GX, 0) };
// the cuts of clips 2-4 (the shot list below is made on them)
const CUT_A = {
  hall2: X('n-open', 7.0), dais: X('n-open', 10.0),
  igShow: X('ignis-gift', -1.9), igSmile: X('ignis-gift', 1.4), igFire: X('ignis-gift', 3.6), igMostly: X('ignis-gift', 5.5), heVira: X('h-vira', -.16),
  vira: X('h-vira', 2.44), kSmile: X('vira-gift', .95), insists: X('vira-gift', 2.95), tryIt: X('vira-gift', 4.55), back: XE('vira-gift', -.7),
  florin: X('h-florin', 2.37), kJoy: X('florin-gift', 1.03), heavy: X('florin-gift', 2.63),
  aaron: X('aaron-gift', -1.05), kSurprise: X('aaron-gift', .95), bigger: X('aaron-gift', 2.55), kDoubt: X('aaron-gift', 4.35),
  george: X('george-gift', -.22), kBeams: X('george-gift', 2.58), eats: X('george-gift', 4.38), tribute: X('george-ate', -.07), again: X('george-ate', 2.13), shiny: X('tusker-shiny', -.23), gDoubt: X('tusker-shiny', 1.47),
  oath: X('k-oath', -.67), beacon: X('k-oath', 2.13), answer: X('k-oath', 3.83), ignis: X('k-oath', 5.33), bow: XE('k-oath', .1),
};
// the crown's gag (04-03): George carries it up in his left fist and presents it; on "forged by our finest smiths" Tusker,
// at his right, leans in, takes it in his left hand, brings it to his snout and eats it, on screen; George's hand is empty
const CROWN_GRAB = X('george-gift', 5.0), CROWN_MOUTH = CROWN_GRAB + .42, CROWN_GONE = CROWN_MOUTH + .4;
// Florin's chest (04-01): the mariners carry it up; it is in his hands (off screen, in the emperor's shot) and on two
// straight arms at the cut into "The heaviest"; it sags him, he sets it down, and a hand goes to his back
const CHEST_TAKE = CUT_A.kJoy + .25, CHEST_SAG = X('florin-gift', 3.0), CHEST_DOWN = X('florin-gift', 3.55), LUMBAR = X('florin-gift', 4.3);
const BOW_DELAY = [0, 7, 11, 16, 22, 26]; // frames: a court answers its leader on its own delays, never as one (BODY_ACTING.md)

// the game's own gifts where it has them (film/README.md, the first rule): Vira's potion is the game's (a potion of harming,
// brokenDressGemini4.js gameItems), Aaron's ice the game's ice block, both in a hand; the chest and the crown stay the kit's
// (INVENTIONS.md: the game's chest is a block of the world, not a thing one carries; the game has no crown)
const ICE_TEX = await (await import('../../claudeStage.js')).blockTex('ice.png').catch(() => null);
const GAME_ICE = new T.Mesh(new T.BoxGeometry(.3, .3, .3), ICE_TEX ? new T.MeshStandardMaterial({ map: ICE_TEX, roughness: .12, metalness: 0 }) : new T.MeshStandardMaterial({ color: 0xa8d0f0, roughness: .1 }));
GAME_ICE.castShadow = GAME_ICE.receiveShadow = true; GAME_ICE.visible = false; scene.add(GAME_ICE);
// the kit's gold that read as a dark brown box (04-03): the surface skill's gold (CHARACTER_SURFACE.md, KINDS.gold: rough
// 0.45, metal 0.45; polished kit metal reads dark with nothing to reflect)
GIFTCROWN.traverse(m => { for (const mt of [].concat(m.material ?? [])) if (mt?.isMeshStandardMaterial && mt.metalness > .5) { mt.metalness = .45; mt.roughness = .45; } });

/** The emperor on his throne (seated: the arms and the head act): a lazy wave now and then on the hall's shots (02-01),
 *  the lords beckoned up, a lean in when he is pleased, a shrink back from the potion. */
const kingSeatA = () => actA('kingSeatA', () => {
  const P = CA.posesFor(K), add = CA.addPose, SIT = add(P.restStand, { lean: -.18 });
  const arms = (Lh, Rh) => ({ ...SIT, ...CA.reach(K, SIT, { side: 'L', blade: null, ...Lh }), ...CA.reach(K, SIT, { side: 'R', blade: null, ...Rh }) });
  const REST = arms({ toward: [-.3, -.55, 1], extend: .62 }, { toward: [.3, -.5, 1], extend: .64 });
  const WAVE = arms({ toward: [-.3, -.55, 1], extend: .62 }, { toward: [.5, .55, .65], extend: .92 }), BECKON = arms({ toward: [-.3, -.55, 1], extend: .62 }, { toward: [.2, .2, 1], extend: .72 });
  const PLEASED = add(REST, { lean: .1, headPitch: .06 }), SHRINK = add(arms({ toward: [-.4, .05, 1], extend: .55 }, { toward: [.4, .05, 1], extend: .55 }), { lean: -.32, headPitch: -.1 });
  const wave = at => beatA('a lazy wave', at, WAVE, { anticipation: 8, strike: 7, hold: 16, settle: 14, then: REST });
  return CA.act(K, { base: CA.idle(43, { base: REST, kinds: ['glance', 'chinUp'], period: 2.3, arms: .4 }), beats: [
    wave(X('n-open', 4.3)), wave(CUT_A.hall2 + .7), wave(X('n-open', 9.4)),
    beatA('beckons', X('n-oath', 4.4), BECKON, { hold: 26, then: REST }),
    beatA('pleased', X('ignis-gift', 1.7), PLEASED, { hold: 70, then: REST }),
    beatA('pleased', X('vira-gift', 1.5), PLEASED, { hold: 50, then: REST }),
    beatA('the potion', X('vira-gift', 4.75), SHRINK, { anticipation: 3, strike: 4, hold: 40, then: REST }),
    beatA('delighted', X('florin-gift', 1.25), PLEASED, { hold: 40, then: REST }),
    beatA('pleased', X('george-gift', 2.9), PLEASED, { hold: 40, then: REST })] });
});
/** The emperor's oath on his feet (04-05): the arm up on "Five banners, one oath!" (POSES.commandRaise: straight at the
 *  end), a point to the Great Beacon on "When the Great Beacon burns", his fist to his chest on "you ride to me!". */
const kingOath = () => actA('kingOath', () => {
  const P = CA.posesFor(K), add = CA.addPose, B0 = CA.idle(47, { base: withCarry(K, P.heroStand), kinds: ['chinUp', 'glance'], period: 1.9 });
  const RAISE = CA.pointArm(K, add(withCarry(K, P.heroStand), { headPitch: -.06 }), [.15, 1, .25], { side: 'R', via: 'side', blade: null }); // (round 02, G04-04: commandRaise's free arm, the sceptre's, thrown out to the side as a Y; his sceptre kept in its carry)
  // (the point with the free left hand: the sceptre's hand, coming down from it, swept the upright sceptre through his head)
  const BEACON = CA.pointArm(K, add(P.heroStand, { lean: .04, twist: -.15 }), towardA(K_UP, [LX, 0, LZ], .45), { side: 'L', blade: null });
  const TO_ME = { ...withCarry(K, add(P.heroStand, { lean: .06, headPitch: .04 })), ...CA.reach(K, P.heroStand, { side: 'L', toward: [.35, -.05, .5], extend: .5, blade: null }) };
  return CA.act(K, { base: B0, beats: [beatA('one oath', X('k-oath', .45), RAISE, { hold: 48, then: B0 }), beatA('the Great Beacon', X('k-oath', 2.75), BEACON, { hold: 42, then: B0 }), beatA('ride to me', X('k-oath', 5.25), TO_ME, { hold: 40, then: B0 })] });
});
/** The herald's three calls (03-07): the arm up and straight at its end (POSES.commandRaise), held through the call. */
const heraldCalls = () => actA('herald', () => {
  const P = CA.posesFor(HE), add = CA.addPose, B0 = CA.idle(53, { base: P.heroStand, kinds: ['chinUp', 'glance'], period: 2.0 });
  // (round 02, G03-04, stalled: commandRaise throws the free arm out level to the side, a Y over the courtier beside him, and
  //  its shoulder read as parted from the body from three quarters) the call's arm up from his own stand, the other at rest
  const CALL = CA.pointArm(HE, add(P.heroStand, { headPitch: -.12 }), [.2, 1, .2], { side: 'R', via: 'side', blade: null });
  return CA.act(HE, { base: B0, beats: ['h-ignis', 'h-vira', 'h-florin'].map(id => beatA('calls', X(id, .15), CALL, { wind: add(P.heroStand, { lean: .1, hips: [0, 0, .04] }), hold: Math.round((XE(id) - X(id) - .6) * 30), then: B0 })) });
});
/** The six lords waiting in their line (lineup: each his own stand, gestures and periods), then the bow, each on his own
 *  delay after the oath (04-06). */
let QUEUE_IDLES = null;
const queueIdle = i => (QUEUE_IDLES ??= CA.lineup(6, 13, {
  bases: LORDS.map((a, j) => { const P = CA.posesFor(a); return withCarry(a, [P.heroStand, P.restStand, CA.mirrorPose(P.restStand), P.heroStand, CA.mirrorPose(P.heroStand), P.restStand][j]); }), // (Tusker's stand narrow and not mirrored: a wide right foot walked into his axe)
  kinds: [['glance', 'chinUp'], ['glance', 'shiftFoot'], ['chinUp', 'adjust'], ['glance', 'lookDown'], ['shiftFoot', 'glance'], ['glance', 'chinUp']] }))[i]; // (Tusker's 'tap' swung the axe hand into his chest)
const lordWait = i => actA('wait' + i, () => {
  const a = LORDS[i], base = queueIdle(i), BOW = CA.addPose(base.base, { lean: .46, spine: .14, headPitch: .4 });
  return CA.act(a, { base, beats: [beatA('bows', CUT_A.bow + .3 + BOW_DELAY[i] / 30, BOW, { wind: CA.addPose(base.base, { lean: -.04, headPitch: -.08 }), anticipation: 6, strike: 9, hold: Infinity, over: .02, give: 0, then: BOW })] });
});
/** Each lord at the step, presenting his gift to the emperor (03-04, 03-05, 04-01..04-04): his idle, then the beats. */
const giftOf = a => actA('gift' + a.name, () => {
  const P = CA.posesFor(a), add = CA.addPose, m = stepOf(a), rest = withCarry(a, P.restStand), seed = 31 + LORDS.indexOf(a) * 7;
  const toK = towardA(m, KING_CHEST, .3), offer = (side, o = {}) => ({ ...rest, ...CA.reach(a, rest, { side, toward: [toK[0] + (side === 'R' ? .14 : -.14), toK[1], toK[2]], extend: .93, blade: null, ...o }) });
  const B0 = CA.idle(seed, { base: rest, kinds: ['chinUp', 'shiftFoot'], period: 2.1 }); // (a lord presenting to his emperor does not glance about: a glance turned Ignis's face from the lens at 1:20)
  if (a === IG) { const OFFER = offer('R'); return CA.act(a, { base: B0, beats: [beatA('presents the crossbow', X('ignis-gift', .35), OFFER, { hold: 140, then: OFFER }), beatA('...Mostly', X('ignis-gift', 5.35), add(OFFER, { shrugL: .07, shrugR: .07, headRoll: .1, headPitch: .05, twist: -.08 }), { anticipation: 6, hold: 26, then: B0 })] }); }
  if (a === VI) { const OFFER = offer('R', { extend: .9 }); return CA.act(a, { base: B0, beats: [beatA('presents the potion', X('vira-gift', .3), OFFER, { hold: 95, then: OFFER }), beatA('my assassin insists', X('vira-gift', 3.55), add(OFFER, { headYaw: .55, twist: .1 }), { anticipation: 7, hold: 60, then: OFFER })] }); }
  if (a === FL) {
    const SHOW = CA.pointArm(a, add(rest, { twist: -.12 }), [.8, -.18, .6]);
    const HOLD = add({ ...rest, ...CA.reach(a, rest, { side: 'R', toward: [.17, -.42, .9], extend: .99, blade: null }), ...CA.reach(a, rest, { side: 'L', toward: [-.17, -.42, .9], extend: .99, blade: null }) }, { lean: -.08 });
    const SAG = add({ ...rest, ...CA.reach(a, rest, { side: 'R', toward: [.17, -.75, .6], extend: .99, blade: null }), ...CA.reach(a, rest, { side: 'L', toward: [-.17, -.75, .6], extend: .99, blade: null }) }, { lean: .34, spine: .12, headPitch: .14 });
    const DOWN = add({ ...rest, ...CA.reach(a, rest, { side: 'R', toward: [.26, -.95, .26], extend: .99, blade: null }), ...CA.reach(a, rest, { side: 'L', toward: [-.26, -.95, .26], extend: .99, blade: null }) }, { lean: .62, spine: .16, headPitch: -.1 });
    const BACK = add({ ...rest, ...CA.reach(a, rest, { side: 'R', toward: [.55, -.55, -.62], extend: .62, blade: null }), ...CA.reach(a, rest, { side: 'L', toward: [-.35, -1, .2], extend: .95, blade: null }) }, { lean: -.16, spine: -.08, headPitch: -.16, headRoll: .1 });
    return CA.act(a, { base: B0, beats: [beatA('pure coastal gold', X('florin-gift', .25), SHOW, { hold: 18, then: B0 }),
      beatA('takes the chest', CHEST_TAKE, HOLD, { anticipation: 6, strike: 6, hold: Infinity, then: HOLD }),
      beatA('oof', CHEST_SAG, SAG, { anticipation: 4, top: 0, strike: 4, hold: Infinity, over: .07, then: SAG }),
      beatA('sets it down', CHEST_DOWN, DOWN, { anticipation: 3, top: 0, strike: 7, hold: Infinity, over: .02, then: DOWN }),
      beatA('my lumbar!', LUMBAR, BACK, { anticipation: 4, strike: 6, hold: Infinity, over: .05, then: BACK })] });
  }
  if (a === AA) {
    const OFFER = offer('R', { extend: .88 }), LOOK = { ...add(rest, { headPitch: .3, lean: .05 }), ...CA.reach(a, rest, { side: 'R', toward: [.08, -.05, .9], extend: .78, blade: null }) };
    return CA.act(a, { base: CA.idle(seed, { base: { ...rest, ...ICE_CARRY(a, rest) }, kinds: ['glance'], period: 2.4 }), beats: [beatA('presents the ice', X('aaron-gift', 1.45), OFFER, { hold: 50, then: OFFER }), beatA('It was bigger', X('aaron-gift', 3.4), LOOK, { anticipation: 7, hold: Infinity, then: LOOK })] });
  }
  if (a === GE) {
    // (build-critic round 02, A2-19, G04-03, stalled: his gold staff, carried in between in his right hand, stood between
    // him and Tusker at his right and crossed Tusker's face in "Tusker eats it", "Did you eat the tribute?" and "Tusker",
    // which bestSide's five rays did not see) at the step he grounds it at his right side, a little behind him: the fist
    // at the hip behind the shoulder's line, the staff upright (the carry's torso frame), behind the plane of both faces,
    // so no lens before them sees it cross one (a scene that poses the arm owns it: CHARACTER_DESIGN.md, the carry)
    const staffBack = { armR: [-.32, .14, 0], elbowR: .25 }, restG = { ...rest, ...staffBack }, carried = { ...rest, ...CROWN_CARRY(a, rest) };
    // (the crown held out and across toward his right, where Tusker stands: within Tusker's reach)
    const OFFER = { ...restG, ...CA.reach(a, restG, { side: 'L', toward: [.85, .2, .5], extend: .95, blade: null }) }, EMPTY = add(OFFER, { headPitch: .3, headYaw: -.12 }); // (round 01, second builder: held out further to his right, where Tusker now stands 1.25 m off)
    const ACCUSE = { ...add(restG, { twist: -.22, headYaw: -.45, lean: .04 }), ...CA.reach(a, restG, { side: 'L', toward: [.55, -.12, .85], extend: .9, blade: null }) };
    return CA.act(a, { base: CA.idle(seed, { base: carried, kinds: ['glance'], period: 2.2 }), beats: [
      beatA('grounds his staff', X('george-gift', 1.25), { ...carried, ...staffBack }, { anticipation: 4, strike: 8, hold: Infinity, then: { ...carried, ...staffBack } }),
      beatA('presents the crown', X('george-gift', 2.4), OFFER, { hold: Infinity, then: OFFER }),
      beatA('the empty hand', CROWN_GONE + .55, EMPTY, { anticipation: 4, strike: 6, hold: 24, then: EMPTY }),
      beatA('Tusker.', X('george-ate', -.15), ACCUSE, { anticipation: 8, hold: Infinity, then: ACCUSE }),
      beatA('takes up his staff', XE('tusker-shiny', .15), { ...ACCUSE, armR: rest.armR, elbowR: rest.elbowR }, { anticipation: 3, strike: 8, hold: Infinity, then: { ...ACCUSE, armR: rest.armR, elbowR: rest.elbowR } })] });
  }
  if (a === TU) {
    const GUILT = add(rest, { headPitch: .4, shrugL: .07, shrugR: .07, lean: .06, twist: .1 }), SHINY = add(GUILT, { headPitch: .18, headYaw: .32 });
    return CA.act(a, { base: B0, beats: [beatA('caught', X('george-ate', 1.45), GUILT, { anticipation: 4, strike: 6, hold: Infinity, then: GUILT }), beatA('...It was shiny', X('tusker-shiny', .15), SHINY, { anticipation: 6, strike: 7, hold: Infinity, then: SHINY })] });
  }
  return B0;
});
// Aaron's ice and George's crown carried up the hall in one hand, the forearm forward and the fist at the waist
const ICE_CARRY = (a, rest) => CA.reach(a, rest, { side: 'R', toward: [.1, -.4, .9], extend: .68, blade: null });
const CROWN_CARRY = (a, rest) => CA.reach(a, rest, { side: 'L', toward: [-.1, -.4, .9], extend: .68, blade: null });
const ICE_Q = () => actA('iceQ', () => ICE_CARRY(AA, CA.posesFor(AA).restStand)), CROWN_Q = () => actA('crownQ', () => CROWN_CARRY(GE, CA.posesFor(GE).restStand));
/** Tusker's bite: his left hand reaches the crown in George's fist, takes it to his snout and lets go; his body leans in. */
function tuskerBite(t, q) {
  const w = clamp((t - (CROWN_GRAB - .3)) / .3) * (1 - clamp((t - CROWN_GONE - .15) / .35));
  if (w <= 0) return q;
  GE.updateMatrixWorld(true);
  const m = stepOf(TU), fw = v(-Math.sin(m.yaw), 0, -Math.cos(m.yaw)), snout = v(m.x, G(m.x, m.z) + (TU.height ?? 1.8) * (TU.baseScale ?? 1) * .8, m.z).addScaledVector(fw, .55);
  const crown = GE.handL.getWorldPosition(v()).add(v(0, .07, 0)).lerp(snout, ease(clamp((t - CROWN_GRAB) / (CROWN_MOUTH - CROWN_GRAB)))), lean = ease(clamp((t - (CROWN_GRAB - .35)) / .35)) * (1 - ease(clamp((t - CROWN_GONE) / .5)));
  return { ...q, lean: (q.lean ?? 0) + .22 * lean, twist: (q.twist ?? 0) + .4 * lean, headYaw: (q.headYaw ?? 0) + .3 * lean, headPitch: (q.headPitch ?? 0) + (t > CROWN_MOUTH && t < CROWN_GONE ? .12 * Math.abs(Math.sin((t - CROWN_MOUTH) * 15.7)) : 0), reachL: [crown.x, crown.y - .05, crown.z, w] };
}
/** The courtiers step back from the potion (03-06), each on his own delay, and bow after the oath. */
const courtOf = i => actA('court' + i, () => {
  const c = courtiers[i], P = CA.posesFor(c), add = CA.addPose, base = withCarry(c, P.restStand), B0 = CA.idle(61 + i * 5, { base, kinds: ['glance', 'shiftFoot'], period: 2.5 });
  const BACK = CA.blendPose(base, P.recoil, .5, c), BOW = add(base, { lean: .42, spine: .12, headPitch: .36 });
  return CA.act(c, { base: B0, beats: [beatA('steps back', X('vira-gift', 4.75) + BOW_DELAY[i] / 30, BACK, { anticipation: 3, top: 0, strike: 5, hold: 34, settle: 14, over: .05, then: B0 }),
    beatA('bows', CUT_A.bow + .5 + BOW_DELAY[5 - i] / 30, BOW, { anticipation: 6, strike: 9, hold: Infinity, over: .02, give: 0, then: BOW })] });
});
const idleA = (fig, seed, kinds = ['glance', 'shiftFoot'], o = {}) => actA('idle' + fig.name, () => { const P = CA.posesFor(fig); return CA.idle(seed, { base: withCarry(fig, CA.addPose(P.restStand, o)), kinds, period: 2.4 }); });

function directOath(t) {
  const P0 = X('n-oath', -1.6), inCourt = X('h-ignis', -.2) - 1e-3;
  LORDS.forEach((a, i) => {
    const [qx, qz] = QUEUE[i], q0 = { x: qx, z: qz, yaw: N };
    if (t < inCourt) {
      goA(a, timed(P0 + i * .5, P0 + i * .5 + 11, [[GX + (i % 2 ? 1.4 : -1.4), 58 - i * 2.2], [GX + (i % 2 ? 1.4 : -1.4), 44 - i * 2.2]]), t); // (round 01, second builder: 34 m in 11 s was a run, 3.1 m/s; 14 m, a lord's walk of 1.3 m/s)
      return;
    }
    const [c0, c1] = CALLS[a.name], up = X(c0, -.2) + (UP_SHIFT[a.name] ?? 0), done = XE(c1, .6), s = stepOf(a);
    const carryQ = a === AA ? ICE_Q() : a === GE && t < CROWN_GRAB ? CROWN_Q() : {};
    if (t > up && t < up + WALK_A) goA(a, [[up, qx, qz], [up + WALK_A, s.x, s.z, { yaw: s.yaw }]], t, carryQ);
    else if (t >= up + WALK_A && t <= done) playA(a, s, a === TU ? tt => tuskerBite(tt, giftOf(a)(tt)) : giftOf(a), t, lookAt(a === TU && t > X('george-ate') ? GE : K, a === TU || a === GE ? .3 : .4));
    else if (t > done && t < done + WALK_A * 1.3) goA(a, [[done, s.x, s.z, { back: true }], [done + WALK_A * 1.3, qx, qz, { yaw: N }]], t); // (back into his place without turning his back on the throne)
    else playA(a, q0, lordWait(i), t, t > X('h-ignis') ? lookAt(K) : {});
  });
  // Vira's shadow assassin stands beside her in the queue and steps up behind her during her presentation; he leans in on "insists"
  if (t >= inCourt) {
    const vUp = X('h-vira', -.2), vDone = XE('vira-gift', .6);
    const baAct = actA('assassin', () => { const P = CA.posesFor(BA), base = withCarry(BA, P.restStand), B0 = CA.idle(67, { base, kinds: ['glance', 'chinUp'], period: 2.2 });
      return CA.act(BA, { base: B0, beats: [beatA('insists', X('vira-gift', 3.95), CA.addPose(base, { lean: .2, headPitch: .22, hips: [0, 0, .06] }), { anticipation: 6, hold: 30, then: B0 }), beatA('bows', CUT_A.bow + .3 + 14 / 30, CA.addPose(base, { lean: .46, spine: .14, headPitch: .4 }), { anticipation: 6, strike: 9, hold: Infinity, give: 0, then: CA.addPose(base, { lean: .46, spine: .14, headPitch: .4 }) })] }); });
    // (round 01, second builder: at a walk, once Ignis is back in his place beside the assassin's path; back without turning)
    const bUp = vUp + 2.7;
    if (t > bUp && t < bUp + WALK_A) go(BA, [[bUp, BA_QUEUE.x, BA_QUEUE.z], [bUp + WALK_A, BA_STEP.x, BA_STEP.z, { yaw: BA_STEP.yaw }]], t);
    else if (t >= bUp + WALK_A && t <= vDone) playA(BA, BA_STEP, baAct, t, lookAt(K, .3));
    else if (t > vDone && t < vDone + WALK_A * 1.3) go(BA, [[vDone, BA_STEP.x, BA_STEP.z, { back: true }], [vDone + WALK_A * 1.3, BA_QUEUE.x, BA_QUEUE.z, { yaw: BA_QUEUE.yaw }]], t);
    else playA(BA, BA_QUEUE, baAct, t);
  }
  // the emperor: on his throne until the oath, then on his feet a step forward (the rise is a short walk off the seat)
  if (t < X('k-oath', -.5)) {
    const q = kingSeatA()(t);
    still(K, TH[0], TH[1], S, t, { sit: true, seat: DAIS_Y + .5, lean: q.lean, spine: q.spine, armL: q.armL, elbowL: q.elbowL, wristL: q.wristL, armR: q.armR, elbowR: q.elbowR, wristR: q.wristR, headYaw: q.headYaw, headPitch: q.headPitch, headRoll: q.headRoll });
  } else if (t < X('k-oath', .4)) go(K, [[X('k-oath', -.5), TH[0], TH[1] + .6, { yaw: S }], [X('k-oath', .4), K_UP.x, K_UP.z]], t, { y: DAIS_Y }); /* (round 02, A2-24, G04-04: standing up at the seat's place he stood in the throne for 0.33 s: he rises onto his feet, in front of the seat) */
  else playA(K, K_UP, kingOath(), t);
  playA(VE, VE_MARK, idleA(VE, 71, ['glance', 'chinUp']), t);
  playA(BR, BR_MARK, idleA(BR, 73, ['glance', 'shiftFoot'], { headPitch: -.04 }), t);
  playA(MA, MA_MARK, idleA(MA, 79, ['glance', 'chinUp']), t, lookAt(K, .3)); // (A2-14: a queen's bearing at the oath, not grief's downcast head)
  playA(HE, HE_MARK, heraldCalls(), t);
  courtiers.forEach((c, i) => {
    const x = i < 3 ? GX - 9.6 : GX + 9.6, z = 7 + (i % 3) * 2.6, face = i < 3 ? E : Wd, xb = x + (i < 3 ? -.8 : .8);
    if (t < X('n-oath', -2)) { go(c, [[X('n-open', 2), x + (i < 3 ? 1.4 : -1.4), z + 7], [X('n-five', -.5) + i * .3, x, z, { yaw: face }]], t, lookAt(K, .3)); return; }
    // the step back: a walk of 0.8 m backwards, the recoil on top of it (its arms and lean); then they stand where they stepped to
    const b0 = X('vira-gift', 4.75) + BOW_DELAY[i] / 30, b1 = b0 + .7, r = courtOf(i)(t);
    if (t > b0 - .1 && t < b1) go(c, [[b0 - .1, x, z], [b1, xb, z, { back: true, yaw: face }]], t, { lean: r.lean, spine: r.spine, headPitch: r.headPitch, armL: r.armL, armR: r.armR, elbowL: r.elbowL, elbowR: r.elbowR });
    else playA(c, { x: t >= b1 ? xb : x, z, yaw: face }, r, t);
  });
  guards.slice(0, 4).forEach((g, i) => at(g, [TH[0] - 5.4, TH[0] + 5.4][i % 2], [TH[1] - .6, 4.4][i >> 1], [TH[0] - 5.4, TH[0] + 5.4][i % 2], 20, t, { y: G(TH[0] - 5.4, i >> 1 ? 4.4 : -.6) }));

  // the gifts, in the hands that hold them
  GOLD.visible = true; // (its full metre: his fists at its two ends, the arms spread to it; another scene shows it too, so it is not scaled)
  if (FL.props.sceptre) FL.props.sceptre.visible = !(t >= CUT_A.kJoy && t < CUT_A.aaron);
  const fg = X('florin-gift', 1.0), MAR_UP = X('h-florin', -1.4), MAR_HOME = [GX + 7.2, QUEUE[5][1] + 1.6], MAR_LANE = QUEUE[5][1] - 2.3;
  const mid = (a, out = v()) => { a.updateMatrixWorld(true); const l = a.handL.getWorldPosition(v()), r = a.handR.getWorldPosition(v()); return out.copy(l).add(r).multiplyScalar(.5); };
  if (t < MAR_UP) { GOLD.position.set(MAR_HOME[0], G0, MAR_HOME[1] - .9); GOLD.rotation.set(0, 0, 0); }
  else if (t < CHEST_TAKE) { mariners[0].updateMatrixWorld(true); mariners[1].updateMatrixWorld(true); const m = mariners[0].handR.getWorldPosition(v()).add(mariners[1].handL.getWorldPosition(v())).multiplyScalar(.5); GOLD.position.set(m.x, m.y - .22, m.z); GOLD.rotation.set(0, mariners[0].rotation.y, 0); }
  else { const m = mid(FL), rest = v(stepOf(FL).x, G0, STEP_Z - .62), k = ease(clamp((t - CHEST_DOWN) / .32)); m.y = Math.max(G0, m.y - .2); GOLD.position.copy(m.lerp(rest, k)); GOLD.rotation.set(0, N, 0); }
  // the two mariners carry the chest up between them, to Florin's right, and go back once he has it
  // (round 01, second builder: they cut through the queue into Aaron at 1:42.5, check-film-motion, and ran back at 4.7 m/s
  //  through "The heaviest") they wait with it at the hall's east side beyond the queue, come in along a lane in front of
  //  it, and go back the same way, at a walk (cineGait routes)
  mariners.slice(0, 2).forEach((m, i) => {
    const upM = MAR_UP, qx = MAR_HOME[0] + (i ? .7 : -.7), qz = MAR_HOME[1], home = CHEST_TAKE + 3.6, back = home + 7.2, mx = stepOf(FL).x + 1.45 + (i ? .55 : -.55), mz = STEP_Z + .35;
    // (build-critic round 02, G04-01: both arms typed forward to the chest, and the spear in each right fist stood up through
    //  the chest and across both faces) each porter holds the chest by its end with the hand on its side, an arm of body-acting's
    //  reach, and carries his spear in the other as the cast carries it (the carry in between): the porter on the chest's
    //  left has his on his left for the carry, back in his right once the chest is Florin's
    const inner = i ? 'L' : 'R', sp = m.props.spear, carrying = t >= upM && t < CHEST_TAKE, hold = carrying && !i ? m.handL : m.handR;
    if (sp && sp.parent !== hold) hold.add(sp);
    const carry = carrying ? (() => { const P = CA.posesFor(m), base = withCarry(m, P.restStand, inner), r = CA.reach(m, base, { side: inner, toward: [i ? -.4 : .4, -.38, .83], extend: .82, blade: null }); return { ['arm' + inner]: r['arm' + inner], ['elbow' + inner]: r['elbow' + inner], ...(base['arm' + (i ? 'R' : 'L')] ? { ['arm' + (i ? 'R' : 'L')]: base['arm' + (i ? 'R' : 'L')], ['elbow' + (i ? 'R' : 'L')]: base['elbow' + (i ? 'R' : 'L')] } : {}) }; })() : {};
    if (t < upM || t > back) playA(m, { x: qx, z: qz, yaw: yawTo(qx, qz, GX, 0) }, idleA(m, 83 + i * 4), t);
    else if (t < fg - .2) go(m, [[upM, qx, qz], [upM + 2.3, qx, MAR_LANE], [fg - .2, mx, mz, { yaw: N }]], t, carry);
    else if (t < home) still(m, mx, mz, N, t, t < CHEST_TAKE ? carry : {});
    else go(m, [[home, mx, mz], [home + 4.4, qx, MAR_LANE], [back, qx, qz, { yaw: N }]], t);
  });
  // Aaron's ice (the game's block) on his palm from the walk up to his line's end, melting a little as he talks (04-02)
  GAME_ICE.visible = t > X('aaron-gift', -.4) && t < XE('aaron-gift', 1);
  if (GAME_ICE.visible) { AA.updateMatrixWorld(true); const p = AA.handR.getWorldPosition(v()); GAME_ICE.scale.setScalar(1 - .22 * clamp((t - X('aaron-gift')) / 5.7)); GAME_ICE.position.set(p.x, p.y + .2 * GAME_ICE.scale.x, p.z); GAME_ICE.rotation.y = AA.rotation.y; }
  // George's crown: in his left fist until Tusker takes it, then in Tusker's left hand to his snout, and into it
  GIFTCROWN.visible = t > X('george-gift', -.4) && t < CROWN_GONE; GIFTCROWN.scale.setScalar(1);
  if (GIFTCROWN.visible) {
    GE.updateMatrixWorld(true); TU.updateMatrixWorld(true);
    if (t < CROWN_GRAB) { const p = GE.handL.getWorldPosition(v()); GIFTCROWN.position.set(p.x, p.y + .07, p.z); GIFTCROWN.rotation.set(0, GE.rotation.y, 0); }
    else {
      const p = TU.handL.getWorldPosition(v()).add(v(0, .07, 0)), inMouth = TU.head.localToWorld(v(0, .22, -.14)), k = ease(clamp((t - CROWN_GRAB) / (CROWN_MOUTH - CROWN_GRAB))), g = ease(clamp((t - CROWN_MOUTH) / (CROWN_GONE - CROWN_MOUTH)));
      GIFTCROWN.position.copy(p.lerp(inMouth, g)); GIFTCROWN.scale.setScalar(1 - .5 * g); GIFTCROWN.rotation.set(.5 * k, TU.rotation.y + 1.2 * k, 0);
    }
  }
}

// the lenses of clips 2-4 (camera-shots: frameFor through framedShot, CAMERA_SHOTS.md 11): each found for its figures as
// this director poses them at the key's time, from the floor at three-quarters; the film's push moves every hold (pushOn)
const { shotKind: shotKindA } = await import('../../cineShots.js');
const oathPose = t => { LENS_SOLVE = true; try { directOath(t); } finally { LENS_SOLVE = false; } };
/** A lens for the subject as the court stands at film time `of`; more keys ({ t }) and ease false: a lens that travels with it. */
const framedA = (subject, of, o = {}, more = [], smoothly = true) => {
  try { return framedShot({ pose: oathPose, subject, ease: smoothly, keys: [{ t: of, ...o }, ...more.map(k => ({ ...o, ...k }))] }); }
  catch (e) { console.error('[clips 2-4] no lens found by framedShot; a plain front lens instead:', e); return D.cams.front([].concat(subject)[0], { dist: 3.2, side: .4, up: 0, fov: 34 }); }
};
const kindA = (name, o = {}) => ({ ...shotKindA(name), ...o });
// (build-critic round 02, A2-15, G03-07: the emperor's close-ups were sized 1.6-1.9 by the head with his crown counted in it,
// so the crown's top sat 12% under the frame's top and his mouth under the subtitles: "delight" read sleepy and "beams"
// showed no smile) a close-up of the crowned king is sized 1.3, the crown's top 6% under the frame's top: the head is 40%
// of the picture's height and the mouth above the subtitles' band, at 55-60% down
const kingCU = side => kindA('closeUp', { size: 1.3, side, tilt: 0, headroom: .06 });
// (round 01, second builder: the gifts' faces stood 55-75 degrees off the lens, two speakers were filmed from behind and
//  Vira's staff and Tusker's axe crossed their faces, each on a side typed for its shot: the method that failed) the side
//  is found by looking: camera-shots' bestSide (CAMERA_SHOTS.md 11) tries sides within 45 degrees of the face, nearest
//  first, in the shot's own poses (its first frame, the key, its last frame), and keeps the first from which the head is
//  seen whole past the figure's own arms and what they hold and past the others in the shot; a side whose lens would
//  stand in the dais's steps is not tried. What it found is kept in window.__sidesA for the probe.
const { bestSide: bestSideA, frameFor: frameForA } = await import('../../cineShots.js');
const FACE_SIDES_A = [-22, 22, -32, 32, -42, 42];
const SIDES_SEEN_A = (globalThis.__sidesA = {});
// `fig` may be two figures (a two-shot): the side is scored by the less seen of their heads. Of the sides that see the
// heads best, the one the face is most turned to is kept (bestSide alone keeps the first, though a head turned to the
// one beside him faces another side: George's accusation stood 60 degrees off the first).
/** The share of a figure's face (its head's front, 5 x 5 points from the fringe to the chin) that a lens at `eye` does not
 *  see: a ray to the point meets one of `others` (and what they hold) or the figure's own body other than its head. */
const RAY_A = new T.Raycaster(), shownA = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
function faceCoverA(eye, fig, others = []) {
  fig.updateWorldMatrix(true, true);
  const hs = fig.spec?.head?.size ?? [.5, .625, .5], under = o => { for (; o; o = o.parent) if (o === fig.head) return true; return false; }, blockers = [fig, ...others.filter(o => o?.isObject3D && o.visible !== false)];
  let hid = 0, n = 0;
  for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) {
    const p = fig.head.localToWorld(new T.Vector3((-.4 + .2 * a) * hs[0], (.15 + .175 * b) * hs[1], -hs[2] / 2 - .012)), d = p.clone().sub(eye), L = d.length(); n++;
    RAY_A.set(eye, d.divideScalar(L)); RAY_A.near = .05; RAY_A.far = L - .02;
    if (RAY_A.intersectObjects(blockers, true).some(h => h.object.isMesh && shownA(h.object) && !under(h.object))) hid++;
  }
  return hid / n;
}
function faceSideA(fig, o, times, others = [], pose = oathPose) {
  try {
    const figs = [].concat(fig), opts = { ...o }; delete opts.side;
    pose(times[1] ?? times[0]); // (the lens is solved on the key's pose: a lean there lowers it into the steps)
    const clear = FACE_SIDES_A.filter(s => { const c = frameForA(figs.length > 1 ? figs : figs[0], { ...opts, side: s }); return c.pos.y > G(c.pos.x, c.pos.z) + .1; });
    const sides = clear.length ? clear : FACE_SIDES_A, poses = times.map(t => () => pose(t));
    const runs = figs.map(f => bestSideA(f, { ...opts, ...(f === figs[0] ? {} : { size: (opts.size ?? 1) * .8 }) }, { sides, poses, others: [...others, ...figs].filter(x => x && x !== f) }).all);
    const all = sides.map((side, i) => ({ side, seen: Math.min(...runs.map(a => a[i].seen)), facing: runs[0][i].facing }));
    // (build-critic round 02, A2-19, G04-03: bestSide's headSeen sends five rays to the head's middle plane, and a thin staff
    // across the face passed between them) each side is scored again on the face itself, as the shot's own lens sees it
    // at the key: 25 rays to the head's front, past the others (and what they hold) and the figure's own arms and props
    pose(times[1] ?? times[0]);
    for (const a of all) { const c = frameForA(figs.length > 1 ? figs : figs[0], { ...opts, side: a.side }); a.cover = Math.max(...figs.map(f => faceCoverA(c.pos, f, [...others, ...figs].filter(x => x && x !== f)))); a.seen = Math.min(a.seen, 1 - 1.5 * a.cover); }
    const top = Math.max(...all.map(a => a.seen)), best = all.filter(a => a.seen >= top - .05).reduce((a, b) => (b.facing > a.facing + .02 ? b : a));
    SIDES_SEEN_A[`${figs.map(f => f.name).join('+')} ${times[0].toFixed(2)}`] = { side: best.side, seen: +best.seen.toFixed(2), facing: +best.facing.toFixed(2), clear: clear.length };
    return best.side;
  } catch (e) { console.error('[clips 2-4] bestSide failed; the front three-quarter instead:', e); return -25; }
}
/** A lens on `fig`'s face for the stretch [t0, t1] of a shot, keyed at `of`, from the side bestSide finds (above). */
const faceA = (fig, of, o, [t0, t1], others = [], subject = fig, more = [], smoothly = true) => framedA(subject, of, { ...o, side: faceSideA(fig, o, [t0 + .05, of, t1 - .05], others) }, more, smoothly);
const faceR = (name, fig, of, o, [t0, t1], others = [], subject = fig) => framedR(name, subject, of, { ...o, side: faceSideA(fig, o, [t0 + .05, of, t1 - .05], others, realmPose(name)) });

// clips 2-3: the five realms by day (build-critic round 01, group A: 02-02..02-05, 03-01, 03-02). Each lord's gesture is
// one beat on an idle (POSES.commandRaise: the arm straight at its end; a wave, a cheer), his people stand in a line-up
// (each his own stand and gestures) or march at a soldier's pace, each a step off his neighbour; a crowd's cheer is a
// beat on its own delay for every man (7-22 frames: BODY_ACTING.md "Timing"). What each carries stays in the carry.
const REALM_DELAY = [0, 7, 11, 16, 22, 9, 14, 19]; // frames
const realmLord = (fig, key, seed, at, kind = 'raise', o = {}) => actA('realm' + key, () => {
  const P = CA.posesFor(fig), add = CA.addPose, base = withCarry(fig, P.heroStand), B0 = CA.idle(seed, { base, kinds: ['chinUp', 'glance'], period: 2.1 });
  const side = o.side ?? 'R', RAISE = CA.pointArm(fig, add(P.commandRaise ?? P.heroStand, { headPitch: -.08 }), [side === 'R' ? .2 : -.2, 1, .25], { side, via: 'side', blade: null });
  const WAVE = { ...base, ...CA.reach(fig, base, { side: o.side ?? 'R', toward: o.toward ?? [.6, .35, .7], extend: .95, blade: null }) };
  return CA.act(fig, { base: B0, beats: [beatA(kind, at, kind === 'raise' ? RAISE : WAVE, { hold: o.hold ?? 50, then: B0 }), ...(o.again ? [beatA(kind, o.again, kind === 'raise' ? RAISE : WAVE, { hold: 30, then: B0 })] : [])] });
});
const realmCrowd = (list, key, seed, at, o = {}) => list.map((fig, i) => actA(`crowd${key}${i}`, () => {
  const P = CA.posesFor(fig), add = CA.addPose, base = withCarry(fig, i % 2 ? CA.mirrorPose(P.restStand) : P.restStand);
  const B0 = CA.idle(seed + i * 11, { base, kinds: [['glance', 'shiftFoot'], ['chinUp', 'glance'], ['lookDown', 'glance']][i % 3], period: 2.2 + .3 * (i % 3) });
  // (only the cheering arm goes up: the other keeps its carry; P.cheer's own raised right arm swung an axe through a chest)
  const side = o.side ?? 'L', CHEER = CA.pointArm(fig, add(base, { headPitch: -.1, lean: -.05 }), [side === 'R' ? .1 : -.1, 1, .15], { side, via: 'front', blade: null });
  return CA.act(fig, { base: B0, beats: at === null ? [] : [beatA('cheers', at + REALM_DELAY[i % REALM_DELAY.length] / 30, CHEER, { anticipation: 7, strike: 5, hold: 26, then: B0 })] });
}));
function directRealmDay(name) {
  return t => {
    if (name === 'qin') {
      const T0 = X('n-five-qin', -.5), T1 = XE('n-five-qin', .4);
      playA(IG, { x: QIN.x, z: -4.5, yaw: yawTo(QIN.x, -4.5, QIN.x, 20), y: QIN.top }, realmLord(IG, 'qin', 91, X('n-five-qin', .7), 'raise'), t);
      // the Legion marches on the field below him at a soldier's pace (about 1.5 m/s), each man a step off the next
      pillagers.forEach((p, i) => go(p, [[T0 + .13 * i, QIN.x - 10 + i * 2.2, -1.5], [T1 + .13 * i, QIN.x + i * 2.2, -1.5, { yaw: E }]], t));
      RAV.forEach((r, i) => still(r, QIN.x + 17, 8 + i * 5, N, t, { breathe: t }));
    }
    if (name === 'chu') {
      const T0 = X('n-five-chu', -.5), T1 = XE('n-five-chu', .4), look = [CHU.x + 6, 0, CHU.z + 4];
      const mk = (x, z) => ({ x, z, yaw: yawTo(x, z, look[0], look[2]), y: CHU.y });
      playA(VI, mk(CHU.x, CHU.z), realmLord(VI, 'chu', 93, X('n-five-chu', 1.2), 'raise', { side: 'L' }), t);
      // her people a line-up, staggered in depth, each his own stand and gestures (BODY_ACTING.md "A line-up is five people, not one copied")
      const LINE = actA('chuLine', () => CA.lineup(6, 21, { kinds: [['glance', 'chinUp'], ['glance', 'shiftFoot'], ['lookDown', 'glance'], ['chinUp', 'shiftFoot'], ['glance', 'lookDown'], ['shiftFoot', 'chinUp']], bases: [BA, ...bogs].map((f, j) => { const P = CA.posesFor(f); return withCarry(f, [P.restStand, P.heroStand, CA.mirrorPose(P.restStand), P.heroStand, CA.mirrorPose(P.heroStand), P.restStand][j]); }) }));
      const DEPTH = [1.2, -1.3, .7, -.5, 1.5, -.9];
      [BA, ...bogs].forEach((b, i) => playA(b, mk(CHU.x - 1.4 - i * 1.5, CHU.z + DEPTH[i]), LINE[i], t));
      FROGS.forEach((f, i) => go(f, [[T0 + i * .4, CHU.x + 3 + i * 2.6, CHU.z + 5 + i], [T1, CHU.x + 6 + i * 2.6, CHU.z + 6.5 + i, { yaw: E }]], t, { y: G0 - .4 + .35 * Math.abs(Math.sin((t - T0) * 4 + i)) }));
    }
    if (name === 'qi') {
      const T0 = X('n-five-qi', -.5), mk = (x, z) => ({ x, z, yaw: yawTo(x, z, 112, 30) });
      playA(FL, mk(100.5, 34), realmLord(FL, 'qi', 95, X('n-five-qi', .9), 'wave', { toward: [.5, .45, .7], again: X('n-five-qi', 2.6) }), t);
      playA(QS, mk(99.0, 33.2), idleA(QS, 97, ['glance', 'chinUp']), t);
      // the mariners heave their spears up, each on his own delay (02-05: one sine for four)
      const CHEERS = realmCrowd(mariners, 'qi', 101, X('n-five-qi', 1.3), { side: 'R' });
      mariners.forEach((m, i) => playA(m, mk(99 + (i % 2) * 2, 30 - i * 1.4), CHEERS[i], t));
    }
    if (name === 'yan') {
      const Y0 = X('n-five-yan', -.5), mk = (x) => ({ x, z: YAN.z, yaw: yawTo(x, YAN.z, x, -40), y: YAN.y });
      playA(AA, mk(YAN.x), realmLord(AA, 'yan', 99, X('n-five-yan', .8), 'raise', { side: 'R' }), t);
      const LINE = actA('yanLine', () => CA.lineup(4, 23, { kinds: [['glance', 'chinUp'], ['glance', 'shiftFoot'], ['lookDown', 'glance'], ['chinUp', 'shiftFoot'], ['glance', 'lookDown'], ['shiftFoot', 'chinUp']], bases: norths.map((f, j) => { const P = CA.posesFor(f); return withCarry(f, [P.heroStand, P.restStand, CA.mirrorPose(P.heroStand), CA.mirrorPose(P.restStand)][j]); }) }));
      norths.forEach((n, i) => playA(n, { ...mk(YAN.x + (i < 2 ? -2.4 - i * 2 : 2.4 + (i - 2) * 2)), z: YAN.z - .35 }, LINE[i], t)); // (round 01, second builder: what two of them carry stood in the merlons ahead, 0:54-0:59, check-film-solids: a step back from them)
      // (build-critic round 02, A2-30, Gcast-04: the kit's box wolves walked here while the film rides the game's) the
      // Yan's dire-wolves are the game's wolf (cineRide createRideBeast, the ones Aaron and his scouts ride in clips 8-9),
      // walking on the riding kit's route below the rampart
      { const T0 = X('n-five-yan', -.5), T1 = XE('n-five-yan', .4); for (const w of WOLVES) w.visible = false;
        WOLF_RIDES.forEach((w, i) => { const x = YAN.x - 6.5 + i * 2.6, z = -56 + (i % 2); if (rideBeast(w, null, Object.assign([[T0, x, z], [T1, x + 3, z, { stop: true }]], { ground: EASED_GROUND }), t)) w.visible = true; }); }
    }
    if (name === 'jin') {
      const mk = (x, z) => ({ x, z, yaw: yawTo(x, z, JIN.x, -60), y: JIN.y }), mkG = (x, z) => ({ x, z, yaw: yawTo(x, z, JIN.x, -60) });
      playA(GE, mk(JIN.x - 1.4, JIN.z), idleA(GE, 103, ['chinUp', 'glance']), t);
      playA(TU, mk(JIN.x + 1.6, JIN.z), idleA(TU, 105, ['glance', 'chinUp']), t);
      playA(JZ, mk(JIN.x - 3.6, JIN.z + 1.2), idleA(JZ, 107, ['glance', 'shiftFoot']), t);
      playA(JH, mk(JIN.x + 3.6, JIN.z + 1.2), idleA(JH, 109, ['glance', 'chinUp']), t);
      // villager wardens and piglins side by side in the yard under the one banner, cheering, each on his own delay: one people
      const people = [...wardens, ...piglins], CHEERS = realmCrowd(people, 'jin', 111, X('n-five-jin', 2.2), { side: 'L' });
      // (round 02, A2-12, G03-01: three wardens at one end and three piglins at the other, piglin 1 in a block) side by side,
      // a warden, a piglin, a warden..., 1.5 m apart, in front of the lords' platform under the banner
      // (seen in builder-01-04/frames/c3/t60200.jpg: a line across the middle stood in the lens of 'George and Tusker') a gap of
      // 5 m before the lords, three each side
      people.forEach((p, i) => { const k = i < 3 ? 2 * i : 2 * (i - 3) + 1; playA(p, mkG(JIN.x + [-5.5, -4, -2.5, 2.5, 4, 5.5][k], -70.55 + (k % 2 ? .45 : 0)), CHEERS[i], t); });
    }
  };
}
// the realms' lenses (camera-shots: frameFor through framedShot, as each realm's director poses its people)
const realmPose = name => t => { LENS_SOLVE = true; try { directRealmDay(name)(t); } finally { LENS_SOLVE = false; } };
const framedR = (name, subject, of, o = {}, more = [], smoothly = true) => {
  try { return framedShot({ pose: realmPose(name), subject, ease: smoothly, keys: [{ t: of, ...o }, ...more.map(k => ({ ...o, ...k }))] }); }
  catch (e) { console.error('[clips 2-3] no lens found by framedShot; a plain front lens instead:', e); return D.cams.front([].concat(subject)[0], { dist: 3.4, side: .4, up: 0, fov: 36 }); }
};

// ------------------------------------------------------------------ clips 5-8 (build-critic round 01, group B)
// The bodies of clips 5-8 act through body-acting (cineActing.js: act, idle, reach, pointArm, POSES), each performance
// made on first use as clips 9-12's are; a figure stands on its mark through CA.resolve (both feet on the ground) with
// its head kept level. The speaking shots are lenses found for the speaker as the scene's director poses him
// (camera-shots: frameFor through framedShot, CAMERA_SHOTS.md 11), moved by the film's own push (pushOn, section 12).
const ACTS_B = new Map();
const actB = (key, make) => { let f = ACTS_B.get(key); if (!f) ACTS_B.set(key, f = make()); return f; };
const heightOf = fig => (fig.height ?? 1.8) * (fig.baseScale ?? 1);
/** Pose `fig` on `mark` ({ x, z, yaw, y }) from a cineActing performance at t, the head kept level (as directAgain's king). */
// (a mistake in this group's new code must not stop the page for the other clips: it is said once on the console and
//  the figure stands, or the lens is the director's plain one, instead)
const WARNED_B = new Set(), warnB = (k, e) => { if (!WARNED_B.has(k)) { WARNED_B.add(k); console.warn(`clips 5-8 (${k}):`, e); } };
function playB(fig, mark, perf, t, extra = {}) {
  const m = { ...mark, y: mark.y ?? G(mark.x, mark.z) };
  try {
    const r = CA.resolve(fig, m, typeof perf === 'function' ? perf(t) : perf);
    act(fig, r, t, { ...r.q, y: m.y, headRoll: clamp((r.q.headRoll ?? 0) * .2, -.06, .06) - (r.q.tilt ?? 0), ...extra });
    return r;
  } catch (e) { warnB(fig.name, e); still(fig, m.x, m.z, m.yaw, t, { y: m.y }); return null; }
}
const safeB = (k, f) => { try { return f(); } catch (e) { warnB(k, e); return {}; } };
// (round 01, second builder: the first builder's typed sides were turned twice and its frames still showed lenses behind
//  a king's head, a shoulder, a wall or the back of Selene's head in "Bram strides in", "No!", "Vesper doubts", "Bram's
//  grief", "He climbs" and "Jin rides!". CAMERA_SHOTS.md's known limit: "nothing checks what stands between the lenses
//  and the figures". The method now: each lens's side is measured, not typed. The side asked for is tried first, then
//  the skill's usual sides (bestSide's order); a side passes when the lens is in the open, the face is turned to it, the
//  skill's headSeen sees the whole head past the cast, no block stands on the line to the eyes, and blocks or other
//  figures fill under 30% of the picture within 2.2 m of the lens (check-film-crowdcam's limit), at every key's time.)
const LEAF_B = new Set(['OAK_LEAVES', 'SPRUCE_LEAVES', 'CHERRY_LEAVES', 'MANGROVE_LEAVES'].map(k => BLOCKS[k]).filter(Boolean));
const SEE_B = new Set([...PASS_LIGHT].filter(id => !LEAF_B.has(id))); // (leaves hide a face; glass, grass, water and torches do not)
const voxB = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return !!id && !SEE_B.has(id); };
const shownB = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
const RAY_B = new T.Raycaster(), CAM_B = new T.PerspectiveCamera(32, 16 / 9, .05, 500), V_B = new T.Vector3();
const SIDES_B = ['frontLeft', 'frontRight', -65, 65, 'front', -20, 20, -90, 90];
/** How clear lens c is on fig's face (0..1): 0 inside a block, on the back of the head or behind a wall; else headSeen
 *  past the other figures, held down when blocks or figures fill the picture's near 2.2 m. */
function lensScoreB(c, fig, subj) {
  const p = c.pos; if (voxB(p.x, p.y, p.z)) return 0;
  if ((inPictureB(c, fig).facing ?? 1) < .3) return 0;
  const eye = fig.head.localToWorld(new T.Vector3(0, .5 * (fig.spec?.head?.size?.[1] ?? .6), 0)), d = eye.clone().sub(p), L = d.length(); d.divideScalar(L);
  for (let s = .1; s < L - .3; s += .05) if (voxB(p.x + d.x * s, p.y + d.y * s, p.z + d.z * s)) return 0;
  const others = [...cast, HORSE, SLIME, COUCH, THRONE, EMERALDS, GOLD, BED, ...BOATS].filter(a => a && !subj.includes(a) && a.parent && shownB(a) && a.getWorldPosition(V_B).distanceTo(p) < Math.max(8, L + 1)); // (round 02: and the props: the slime stood over half of "The king dances")
  for (const a of others) a.updateMatrixWorld(true);
  CAM_B.fov = c.fov; CAM_B.position.copy(p); CAM_B.up.set(0, 1, 0); CAM_B.lookAt(c.look); CAM_B.updateProjectionMatrix(); CAM_B.updateMatrixWorld(true);
  const seen = headSeenB(CAM_B, fig, others), ax = camAxesB(c), th = Math.tan(c.fov * Math.PI / 360), vy = 1 - 2 * LETTERBOX_B;
  let near = 0;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) {
    const r = ax.fwd.clone().addScaledVector(ax.right, (-1 + (i + .5) / 4) * th * 16 / 9).addScaledVector(ax.up, (-1 + (j + .5) / 2) * vy * th).normalize();
    let hit = false; for (let s = .15; s < 2.2 && !hit; s += .1) hit = voxB(p.x + r.x * s, p.y + r.y * s, p.z + r.z * s);
    if (!hit && others.length) { RAY_B.set(p, r); RAY_B.near = .05; RAY_B.far = 2.2; hit = RAY_B.intersectObjects(others, true).some(h => h.object.isMesh && shownB(h.object)); }
    if (hit) near++;
  }
  // (round 02, B2-X-04: four lenses this scored 0.97-1 had a ledge, a white block, a wall over 35-59% of the picture,
  //  2.5-6 m off: what fills the picture counts at ANY distance up to the subject, not only within 2.2 m) every ray to
  //  0.9 of the way to the eyes: a block standing on the land (not the slope or the floor seen before him) or a figure
  const Lf = L * .9; let far = 0;
  if (near <= 9) for (let i = 0; i < 8 && far <= 8; i++) for (let j = 0; j < 4; j++) {
    const r = ax.fwd.clone().addScaledVector(ax.right, (-1 + (i + .5) / 4) * th * 16 / 9).addScaledVector(ax.up, (-1 + (j + .5) / 2) * vy * th).normalize();
    let hit = false; for (let s = .15; s < Lf && !hit; s += .2) { const X = p.x + r.x * s, Y = p.y + r.y * s, Z = p.z + r.z * s; hit = voxB(X, Y, Z) && Math.floor(Y) >= G0 + landHeight(Math.floor(X), Math.floor(Z)); }
    if (!hit && others.length) { RAY_B.set(p, r); RAY_B.near = .05; RAY_B.far = Lf; hit = RAY_B.intersectObjects(others, true).some(h => h.object.isMesh && shownB(h.object)); }
    if (hit) far++;
  }
  return near > 9 || far > 8 ? Math.min(seen, .2) : seen * (1 - near / 64) * (1 - far / 64);
}
const LENS_SIDES_B = []; // (what each lens chose: { of, asked, side, size, score }, read by a probe for the delivery)
window.__lensSidesB = LENS_SIDES_B;
function clearSideB(direct, subject, o, times) {
  const subj = [].concat(subject), fig = subj.find(a => a?.isObject3D && a.head);
  if (!fig) return o.side;
  const tries = [o.side ?? 'front', ...SIDES_B].filter((s, i, a) => a.indexOf(s) === i), size = o.size ?? .75;
  let best = null;
  // (each time is posed as a frame is, every figure hidden first and shown by the director that poses it: a figure
  //  another scene's lens left standing here is not in the way; what was shown is given back afterwards)
  const pool = [...cast, HORSE], vis = pool.map(a => a.visible);
  const poseAt = t => { for (const a of pool) a.visible = false; direct(t); };
  try {
    // (the size asked for first; when no side of it is clear, the same sides a third closer: a yard's wall or a crowd
    //  between a far lens and its subject is often behind a near one; then from over the heads, as a crowd is filmed)
    for (const pass of [{ size }, { size: size * 1.35 }, { size, height: 'over' }]) {
      for (const side of tries) {
        let score = 1;
        for (const t of times) { poseAt(t); score = Math.min(score, lensScoreB(frameForB(subject, { ...o, ...pass, side }), fig, subj)); if (score < .5) break; }
        if (!best || score > best.score + 1e-9) best = { side, ...pass, score };
        if (score >= .85) break;
      }
      if (best.score >= .85) break;
    }
  } finally { pool.forEach((a, i) => { a.visible = vis[i]; }); }
  LENS_SIDES_B.push({ of: +times[0].toFixed(2), asked: [o.side, size], side: best.side, size: +best.size.toFixed(2), height: best.height ?? o.height, score: +best.score.toFixed(2) });
  return best;
}
/** A lens found for `subject` as the scene's director `direct` poses it at film time `of` (frameFor via framedShot), on
 *  the side measured clear (clearSideB; `clear: false` keeps the side asked for). */
const framedB = (direct, subject, of, { ease = true, clear = true, ...o } = {}, more = []) => {
  try {
    const k0 = { fov: 32, ...o };
    // (round 02, B2-X-04 and B2-07-02) a single-key lens is scored over the two seconds round its key, every half second:
    // Selene's idle moved into the line to the speaker 0.3 s after the one key "No!" was scored at
    if (clear) { try { const b = clearSideB(direct, subject, k0, [of, ...(more.length ? more.map(k => k.t) : [of - 1, of - .5, of + .5, of + 1])]); if (b?.side !== undefined) Object.assign(k0, { side: b.side, size: b.size }, b.height ? { height: b.height } : {}); } catch (e) { warnB('clear side ' + of.toFixed(1), e); } }
    return framedShot({ pose: t => direct(t), subject, ease, keys: [{ t: of, ...k0 }, ...more.map(k => ({ ...k0, ...k }))] });
  } catch (e) { warnB('lens ' + of.toFixed(1), e); const a = Array.isArray(subject) ? subject[0] : subject; return D.cams.front(a, { dist: 3, side: .7, up: .1, fov: 34 }); }
};
/** (round 02) a lens placed by a skill's own rule (a test's lens, a travelling lens), or `fallback()` if it cannot be made */
const safeLensB = (k, make, fallback) => { try { const c = make(); c(0); return c; } catch (e) { warnB('lens ' + k, e); return fallback(); } };

// 05-01, 05-02: "Forty years I've polished this beacon": he polishes it (a hand on the beacon's iron, rubbed in strokes
// of 14 frames, the other braced beside it), straightens on "Forty years!", sags on "Never lit it once." and presents it
// on "...Lovely shine on it, though" with a straight arm (pointArm). By day the lantern stays hung up: no lamp on his face.
const PELL_MARK = { x: LX - 2.3, z: LZ - .35, yaw: E, y: TOWER_Y }, /* (round 02, j2 solids 275.6-282: his body in the beacon's iron base 0.45 m in front of him: 0.35 m further back) */ BEACON_TOP = [LX, TOWER_Y + 2.05, LZ];
// (round 02, B2-05-01: "Forty years I've polished this beacon" and his hands lay on the iron base's top 1.3 m short of the
// beacon) he stands ON the beacon's iron base (a block high, three wide, the beacon block in its middle: the game's
// beacon), 0.5 m from the beacon block's west face, and his strokes land on that face (0-1 m over his feet)
const PELL_ON_BASE = { x: LX - 1.0, z: LZ - .1, yaw: E, y: TOWER_Y + 1 };
const pellPolish = () => actB('pell', () => {
  const P = CA.posesFor(PE), add = CA.addPose, H = heightOf(PE), T0 = X('pell-forty', -.4);
  // (headPitch: + lifts the head, as POSES.lookUp. Round 01, second builder, seen at 152.9-156.2: lean .46 with the head
  //  dropped -.12 more put his face 40 degrees under level and the lens saw the top of his head through his line; now
  //  the head is held up against the stoop as the skill's own stooped poses hold it, hunch .34/.42, crouchReady .46/.34.
  //  The build of 14:37, before the first builder turned this sign at 14:40, had +.34 and his face to the lens: after/c5)
  const BENT = add(P.restStand, { lean: .34, spine: .08, headPitch: .3, hips: [0, -.02, .06] });
  // (round 02) the left hand braced on the beacon block's top edge, the right rubbing its face in strokes across it
  const RUB = s => { const q = { ...BENT, ...CA.reach(PE, BENT, { side: 'L', at: [-.24 / H, 1.07 / H, .45 / H], blade: null }) }; return { ...q, ...CA.reach(PE, q, { at: [(.06 + .16 * s) / H, .66 / H, .37 / H], blade: null }) }; }; // (studied on the film's Pell, builder-05-08/tools/pell-base.mjs: the rubbing fist 0-2 cm on the beacon block's face, the left on its top)
  const R0 = RUB(-1), R1 = RUB(1), UP = add(P.restStand, { lean: -.06, headPitch: .12 }), SAD = add(P.restStand, { lean: .1, spine: .06, headPitch: .08 }); // (SAD: the face's grief nods the head -.2 itself; -.26 here as well put it 50 degrees down at 158.0-161.3)
  const SHOW = CA.pointArm(PE, add(P.restStand, { lean: -.04, twist: .16, headPitch: .14 }), [.35, .12, .9]); // (round 02: out over the beacon's top, not into it: solids 161.6)
  const strokes = Array.from({ length: 6 }, (_, k) => ({ name: 'polish', at: onFrame(T0 + .75 + .47 * k), wind: k % 2 ? R1 : R0, hit: k % 2 ? R0 : R1, anticipation: k ? 3 : 10, top: 0, strike: 10, hold: 1, settle: 0, over: 0, sink: 0, then: k % 2 ? R0 : R1, show: false }));
  return CA.act(PE, { base: CA.idle(23, { base: P.restStand, kinds: ['glance', 'shiftFoot'], period: 1.7 }), beats: [...strokes,
    { name: 'Forty years!', at: onFrame(X('pell-forty', 3.4)), wind: add(BENT, { lean: .08 }), hit: UP, anticipation: 6, top: 1, strike: 7, hold: 24, settle: 8, over: .04, then: CA.idle(25, { base: UP, kinds: ['glance', 'shiftFoot'], period: 1.6, arms: 1 }), show: false }, // (round 02: acting check, his arms held 160 frames: a hold that lives)
    { name: 'Never lit it once', at: onFrame(X('pell-forty', 4.9)), wind: add(UP, { lean: .02 }), hit: SAD, anticipation: 4, top: 0, strike: 12, hold: 30, settle: 10, over: 0, then: CA.idle(27, { base: SAD, kinds: ['lookDown', 'shiftFoot'], period: 1.8, arms: 1 }), show: false },
    { name: 'Lovely shine', at: onFrame(X('pell-shine', .5)), wind: add(SAD, { twist: -.12, hips: [0, 0, .03] }), hit: SHOW, anticipation: 8, top: 1, strike: 5, hold: 40, settle: 10, over: .04, give: .2, then: add(P.restStand, { headPitch: .1 }) }] });
});
function directBeacon(t) {
  const sweep = t < X('pell-forty', -.4);
  if (sweep) {
    PE.props.broom.visible = true;
    // (round 02, B2-05-02, the user's N-19 pattern: the broom swung on a sine) he walks to the beacon with his broom carried
    // (body-acting's runStyle: the held thing carried, the walk from the route)
    const w = walk(PE, [[X('n-beacons'), LX + 2, LZ + 2], [X('pell-forty', -2.6), LX - 2, LZ + 2], [X('pell-forty', -.4), PELL_MARK.x, PELL_MARK.z, { yaw: E }]])(t); act(PE, w, t, { y: TOWER_Y, ...CA.runStyle(w, { carry: 'weapon' }) });
  } else playB(PE, PELL_ON_BASE, pellPolish(), t); // (from the cut into "Old Pell": the walk's stop and the stand never meet on screen; round 02: up on the beacon's base)
}

// clips 5-6: the cuts the garden's shots are made on (the shot list below uses them), and its marks
const CUT_B = {
  youngKing: X('n-young-king', 3.2), feast: X('n-young-king', 6.4), bram: X('bram-warn', -.4), groggy: X('bram-warn', 2.2), tomorrow: X('k-tomorrow', -.2), doubt: X('k-tomorrow', 2.3),
  selene: X('n-selene', -.4), never: X('n-selene', 4.6), cast: X('n-cast-aside', -.8), maren: X('n-cast-aside', 3.6), court: X('n-cast-aside', 7.2), heir: X('k-new-heir', -.4), grief: X('k-new-heir', .9), led: X('k-new-heir', 2.4), laurel: X('k-new-heir', 4.5),
  thousand: X('k-thousand', -.4), doubts: X('k-thousand', 3.5),
};
const BRAM_MARK = { x: CX - 2.2, z: CZ + 3.0, yaw: yawTo(CX - 2.2, CZ + 3.0, CX - .6, CZ + .1) }, SE_MARK = { x: CX - 2.6, z: CZ + 3.4, yaw: yawTo(CX - 2.6, CZ + 3.4, CX - .9, CZ + 2.2) };
const KE_MARK = { x: CX - .9, z: CZ + 2.2, yaw: yawTo(CX - .9, CZ + 2.2, CX + 1, CZ + 8) } /* (to the court: a lens on his face stands in the open garden, not in the pavilion's pillars) */, DANCE_MARK = { x: CX, z: CZ + 3, yaw: S };
const DIS = { K: { x: TH[0], z: TH[1] + 1.0, yaw: S, y: DAIS_Y }, SE: { x: TH[0] - 1.5, z: TH[1] + .8, yaw: S, y: DAIS_Y }, VA: { x: TH[0] + 1.3, z: TH[1] + 1.4, yaw: S, y: DAIS_Y }, MA: { x: TH[0] - .9, z: STEP_Z, yaw: N }, IL: { x: TH[0] + .7, z: STEP_Z + .2, yaw: N } };
const DANCERS = [courtiers[4], courtiers[5]], DANCER_MARKS = [{ x: CX + 2.7, z: CZ + 3.6, yaw: S - .5 }, { x: CX + .9, z: CZ + 4.4, yaw: S + .4 }];
/** Where `to` (a world point) lies from a mark, as [right, up, forward] (a direction for pointArm / reach) */
const towardB = (m, to, up = 0) => { const f = [-Math.sin(m.yaw), -Math.cos(m.yaw)], r = [-f[1], f[0]], d = [to[0] - m.x, to[2] - m.z], n = Math.hypot(...d) || 1; return [(d[0] * r[0] + d[1] * r[1]) / n, up, (d[0] * f[0] + d[1] * f[1]) / n]; };
// 05-03: the young emperor on his couch (seated: the arms only are acted): his laurel touched, his cup to his mouth
const kingCouch = () => actB('kingCouch', () => {
  const P = CA.posesFor(K), add = CA.addPose, SIT = add(P.restStand, { lean: -.2 });
  const arms = (Lh, Rh) => ({ ...SIT, ...CA.reach(K, SIT, { side: 'L', blade: null, ...Lh }), ...CA.reach(K, SIT, { side: 'R', blade: null, ...Rh }) });
  const REST = arms({ toward: [-.25, -.45, 1], extend: .62 }, { toward: [.3, -1, .25], extend: .95 }), SIP = arms({ toward: [.62, .62, .48], extend: .56 }, { toward: [.3, -1, .25], extend: .95 }), LAUREL = arms({ toward: [-.25, -.45, 1], extend: .62 }, { toward: [-.42, 1, .12], extend: .86 });
  const sip = (at, name) => ({ name, at: onFrame(at), hit: SIP, anticipation: 8, top: 0, strike: 7, hold: 14, settle: 12, over: .02, then: REST, show: false });
  return CA.act(K, { base: CA.idle(29, { base: REST, kinds: ['glance', 'chinUp'], period: 2.2, arms: .5 }), beats: [
    { name: 'the laurel', at: onFrame(CUT_B.youngKing + .9), wind: REST, hit: LAUREL, anticipation: 9, top: 1, strike: 6, hold: 22, settle: 12, over: .02, then: REST, show: false },
    sip(CUT_B.youngKing + 2.5, 'a sip'), sip(CUT_B.feast + 1.0, 'a sip'), sip(CUT_B.feast + 3.1, 'a sip'), sip(CUT_B.groggy + 2.6, 'a sip')] });
});
// 05-03: "He preferred feasts and toga dances": two courtiers dance before the couch, each to his own count (cheer and its
// mirror, the hips leading: act() on an idle, as groupRun gives runners their own phase)
const danceOf = (fig, i) => actB('dance' + fig.name, () => {
  const P = CA.posesFor(fig), add = CA.addPose, A = add(P.cheer, { twist: .3, hips: [.03, 0, .05] }), B = add(CA.mirrorPose(P.cheer), { twist: -.3, hips: [-.03, 0, .05] });
  const t0 = X('n-young-king', -1.2) + .3 * i, step = [.52, .61][i];
  return CA.act(fig, { base: CA.idle(51 + i * 9, { base: P.restStand, kinds: ['glance', 'shiftFoot'] }), beats: Array.from({ length: Math.ceil((CUT_B.bram - t0) / step) }, (_, k) => ({ name: 'dance', at: onFrame(t0 + .4 + k * step), hit: k % 2 ? B : A, anticipation: 3, top: 0, strike: 7, hold: 2, settle: 0, over: .05, then: k % 2 ? B : A, show: false })) });
});
// 05-05: Bram kneels to warn (POSES.kneelBeside: both feet on the ground), points north on "the northern wastes", and
// rises after the emperor's answer; every change a beat (anticipation, strike, a hold that lives, a settle)
const bramKneel = () => actB('bramKneel', () => {
  // (round 02, B2-05-05 and 05-08, the user's N-18: the kneeling sword ran up past his chin, and the point at the north
  //  stuck into the next shot) kneeling, his sword fist low at his hip and out to his right (body-acting's carryArm
  //  'hip'), and he points north with his free left hand
  const P = CA.posesFor(BR), add = CA.addPose, KNEEL = CA.carryArm(BR, add(P.kneelBeside, { headPitch: .36 }), 'hip', { blade: null }); /* (no wrist key: the held sword stays the in-between carry's upright, N-18, now from a fist low at his hip, 0.5 m out to his right, beside his head and not before it: builder-05-08/tools/bram-kneel.mjs) */ // (his eyes up to the seated emperor: kneelBeside looks down at someone lying)
  const KNEELING = CA.idle(37, { base: KNEEL, kinds: ['glance'], period: 2.4, arms: .4, energy: .5 });
  const POINT = CA.pointArm(BR, KNEEL, [-.35, .32, 1], { side: 'L', blade: null });
  return CA.act(BR, { base: CA.idle(33, { base: P.restStand, kinds: ['glance'], period: 2 }), beats: [
    { name: 'kneels', at: onFrame(CUT_B.bram + .6), wind: add(P.restStand, { lean: .16, hips: [0, .02, .1] }), hit: KNEEL, anticipation: 10, top: 1, strike: 7, hold: 6, settle: 6, over: .03, then: KNEELING, show: false },
    { name: 'the northern wastes', at: onFrame(X('bram-warn', 1.9)), wind: add(KNEEL, { twist: -.1 }), hit: POINT, anticipation: 7, top: 1, strike: 5, hold: 30, settle: 10, over: .04, give: .2, then: KNEELING, show: false },
    { name: 'rises', at: onFrame(CUT_B.selene + .3), wind: add(KNEEL, { lean: .42 }), hit: P.restStand, anticipation: 6, top: 0, strike: 12, hold: 4, settle: 6, over: .02, then: P.restStand, show: false }] });
});
// 06-01: "the cold and stately Consort Selene": she arrives at a walk and stands with her chin up
const seleneStand = () => actB('seleneStand', () => { const P = CA.posesFor(SE); return CA.idle(41, { base: CA.addPose(P.restStand, { headPitch: .05 }), kinds: ['chinUp', 'shiftFoot'], period: 2.1 }); });
// 06-02: the decree: Aurelian points them out ("cast out"), sends them off ("disinherited"), opens a hand to Selene
// ("Selene is Empress now!") and raises his arm for Valen ("shall wear the laurel"); Valen answers with his own arm up
const kingDecree = () => actB('kingDecree', () => {
  const P = CA.posesFor(K), add = CA.addPose, B0 = CA.idle(17, { base: P.heroStand, kinds: ['chinUp', 'glance'], period: 1.8 });
  const AT_THEM = CA.pointArm(K, add(P.heroStand, { lean: .1 }), towardB(DIS.K, [TH[0] - .1, 0, STEP_Z], -.36));
  const OUT = CA.pointArm(K, add(P.heroStand, { lean: .06, twist: -.2 }), [.75, -.12, .65]);
  const TO_HER = CA.pointArm(K, add(P.heroStand, { twist: -.25, headYaw: .35 }), [1, -.15, .25]);
  const UP = CA.pointArm(K, add(P.commandRaise ?? P.heroStand, { headPitch: -.1 }), [.15, 1, .25], { side: 'R', via: 'side' });
  const beat = (at, name, hit, o = {}) => ({ name, at: onFrame(at), wind: add(P.heroStand, { lean: .1, hips: [0, 0, .04] }), hit, anticipation: 9, top: 1, strike: 5, hold: 36, settle: 12, over: .04, give: .2, then: B0, show: false, ...o });
  return CA.act(K, { base: B0, beats: [beat(X('n-cast-aside', 2.0), 'cast out', AT_THEM), beat(X('n-cast-aside', 6.0), 'disinherited', OUT, { hold: 30 }), beat(X('k-new-heir', .3), 'Selene is Empress', TO_HER, { hold: 40 }), beat(X('k-new-heir', 4.65), 'Valen shall wear the laurel', UP, { hold: 46 })] });
});
const valenCheer = () => actB('valen', () => { const P = CA.posesFor(VA), B0 = CA.idle(19, { base: P.restStand, kinds: ['glance', 'chinUp'] });
  return CA.act(VA, { base: B0, beats: [{ name: 'the laurel is mine', at: onFrame(X('k-new-heir', 4.95)), wind: P.cheerWind, hit: CA.pointArm(VA, P.cheer, [.1, 1, .1], { via: 'front' }), anticipation: 7, top: 0, strike: 5, hold: 24, settle: 10, over: .04, give: .2, then: B0, show: false }] }); });
const griefOf = (fig, seed) => actB('grief' + fig.name, () => { const P = CA.posesFor(fig); return CA.idle(seed, { base: CA.addPose(P.restStand, { headPitch: -.22, lean: .12, spine: .08 }), kinds: ['lookDown', 'shiftFoot'], period: 2.6, energy: .6 }); });
// 06-03: "Still nothing? Fine! A thousand emeralds...": his arms thrown out, then a straight arm at the chest
const kingEmeralds = () => actB('kingEmeralds', () => {
  const P = CA.posesFor(K), add = CA.addPose, B0 = CA.idle(21, { base: P.heroStand, kinds: ['glance', 'chinUp'], period: 1.7 });
  const WIDE = add(P.heroStand, { lean: -.08, headPitch: .12 }), FLUNG = { ...WIDE, ...CA.reach(K, WIDE, { toward: [1, -.15, .35], extend: .97, blade: null }), ...CA.reach(K, WIDE, { side: 'L', toward: [-1, -.15, .35], extend: .97, blade: null }) };
  const AT_CHEST = CA.pointArm(K, add(P.heroStand, { lean: .06, twist: .25 }), towardB(KE_MARK, [CX + 2.2, 0, CZ + .6], -.3), { side: 'L', blade: null });
  return CA.act(K, { base: B0, beats: [
    { name: 'Fine!', at: onFrame(X('k-thousand', .6)), wind: add(P.heroStand, { lean: .12, hips: [0, 0, .05] }), hit: FLUNG, anticipation: 7, top: 1, strike: 4, hold: 12, settle: 8, over: .05, then: B0, show: false },
    { name: 'a thousand emeralds', at: onFrame(X('k-thousand', 2.1)), wind: add(P.heroStand, { lean: -.04, twist: .2 }), hit: AT_CHEST, anticipation: 8, top: 1, strike: 5, hold: 40, settle: 12, over: .04, give: .2, then: B0, show: false }] });
});
// 06-04: "Even the Emperor danced...": the dance in beats, an arm up to one count and the other to the next, the hips
// leading; he freezes on "...Not funny." (a beat of 2 frames' anticipation, then held still)
const kingDance = () => actB('kingDance', () => {
  // (round 02, B2-06-01, stalled: the lens was changed in round 01 and his face was still in profile behind his raised
  //  sleeve; it is the pose, FACIAL_ACTING.md 6) on each count the head turns back against the trunk's twist, to the lens
  //  in front of him, and is not tipped back
  const P = CA.posesFor(K), add = CA.addPose, A = add(P.cheer, { twist: .32, hips: [.03, 0, .05], headYaw: -.38, headPitch: -.04 }), B = add(CA.mirrorPose(P.cheer), { twist: -.32, hips: [-.03, 0, .05], headYaw: .38, headPitch: -.04 });
  const d0 = X('n-montage', 5.8), d1 = X('s-not-funny', .3), FROZEN = add(A, { lean: -.12, headPitch: -.12, hips: [0, -.02, .02] });
  const beats = Array.from({ length: Math.floor((d1 - .4 - d0) / .44) }, (_, k) => ({ name: 'dance', at: onFrame(d0 + .25 + k * .44), hit: k % 2 ? B : A, anticipation: 3, top: 0, strike: 6, hold: 2, settle: 0, over: .06, then: k % 2 ? B : A, show: false }));
  return CA.act(K, { base: CA.idle(27, { base: P.heroStand }), beats: [...beats, { name: 'frozen', at: onFrame(d1 - .2), hit: FROZEN, anticipation: 2, top: 0, strike: 3, hold: Infinity, over: 0, sink: 0, breath: 0, then: FROZEN, show: false }] });
});
function directGarden(t) {
  if (t >= CUT_B.cast && t < CUT_B.thousand) {
    // the throne hall: Aurelian strips Maren and Ilian and names Selene and young Valen (06-02)
    playB(K, DIS.K, kingDecree(), t);
    playB(SE, DIS.SE, seleneStand(), t);
    playB(VA, DIS.VA, valenCheer(), t);
    if (t < CUT_B.led) {
      playB(MA, DIS.MA, griefOf(MA, 61), t, { look: K, lookAmt: .5 });
      playB(IL, DIS.IL, griefOf(IL, 67), t, { look: K, lookAmt: .6 });
      [guards[0], guards[1]].forEach((g, i) => at(g, TH[0] - 2.6 + i * 5.2, STEP_Z + .6, TH[0], STEP_Z + .6, t));
    } else {
      // ... and they are led out of the hall (from the cut into "Valen shall wear the laurel")
      const L0 = CUT_B.led; // (round 02, B2-06-02: led out in a shot of their own, before Valen's laurel)
      go(MA, [[L0, DIS.MA.x, DIS.MA.z], [L0 + 3.2, TH[0] - 5.4, STEP_Z + 3.6, { yaw: Wd + .6 }]], t, { look: K, lookAmt: .3 });
      go(IL, [[L0 + .3, DIS.IL.x, DIS.IL.z], [L0 + 3.4, TH[0] - 3.6, STEP_Z + 4.4, { yaw: Wd + .6 }]], t);
      [guards[0], guards[1]].forEach((g, i) => go(g, [[L0 + .2 * i, TH[0] - 2.6 + i * 5.2, STEP_Z + .6], [L0 + 3.4, TH[0] - 6.6 + i * 1.6, STEP_Z + 2.6 + i * 2.2, { yaw: Wd + .6 }]], t));
    }
    return;
  }
  const seat = COUCH.position.y + .45, dance0 = X('n-montage', 5.8), dance1 = X('s-not-funny', .3);
  if (t > dance0 && t < X('g-plan', -1.4)) playB(K, DANCE_MARK, kingDance(), t); // (06-04) from the cut into "The king dances" (he sat until it), frozen to the scene's end (he jumped back onto the couch at 232.7 and Selene's head turned to him: the back of her head filled "Not funny")
  else if (t >= CUT_B.thousand && t < X('n-montage', -.6)) playB(K, KE_MARK, kingEmeralds(), t); // (06-03) to her, and to the chest; he sits again at the cut into the jester's shot
  else {
    K.props.cup.visible = t < X('n-selene');
    const q = safeB('king couch', () => kingCouch()(t));
    still(K, CX - .6, CZ + .1, S, t, { sit: true, seat, lean: -.25, armL: q.armL, elbowL: q.elbowL, wristL: q.wristL, armR: q.armR, elbowR: q.elbowR, wristR: q.wristR, headYaw: q.headYaw, headPitch: q.headPitch, legLz: -.2, legRz: .3 });
  }
  playB(courtiers[0], { x: CX + 4.4, z: CZ - 1.2, yaw: yawTo(CX + 4.4, CZ - 1.2, CX, CZ) }, actB('attendant', () => CA.idle(57, { base: CA.posesFor(courtiers[0]).restStand, kinds: ['glance', 'shiftFoot'] })), t);
  if (t >= X('n-young-king', -1.2) && t < CUT_B.bram) DANCERS.forEach((d, i) => playB(d, DANCER_MARKS[i], danceOf(d, i), t));

  if (t > X('n-young-king', -1.2) - 1e-3 && t < X('n-selene', 6)) {
    // 05-05: he walks in, kneels from the cut into his shot, rises after the answer and walks off from the cut into Selene's
    const w0 = X('n-young-king', -1.2) - 1e-3, w1 = CUT_B.bram, off = CUT_B.selene;
    if (t >= w1 && t < off) playB(BR, BRAM_MARK, bramKneel(), t);
    else go(BR, [[w0, CX - 15, CZ + 8], [w1, BRAM_MARK.x, BRAM_MARK.z, { yaw: BRAM_MARK.yaw }], [off, BRAM_MARK.x, BRAM_MARK.z], [off + 5, CX + 9, CZ + 6]], t);
  }
  const s0 = CUT_B.selene - 1e-3, sitB = t > X('k-thousand', -.5);
  if (t > s0) {
    if (sitB) {
      still(SE, CX + .6, CZ + .1, S, t, { sit: true, seat, armL: [.6, .1], armR: [.6, -.1], elbowL: 1.3, elbowR: 1.3, look: t > X('n-montage') ? (t < X('n-montage', 4) ? JE : K) : undefined, lookAmt: .5 });
    } else if (t < CUT_B.never) {
      // 06-01: a stately walk (6.2 m in 5 s), arriving on the cut into "She never laughed"
      // (round 02, B2-06-06: both elbows typed at 1.4 rad for the whole walk) her hands folded before her waist, each fist
      // brought there by body-acting's reach
      const hands = safeB('selene hands', () => actB('seleneHands', () => { const P = CA.posesFor(SE), b = P.restStand; const q = { ...CA.reach(SE, b, { side: 'L', at: [-.03, .56, .15], blade: null }), ...CA.reach(SE, b, { side: 'R', at: [.03, .56, .15], blade: null }) }; return { armL: q.armL, elbowL: q.elbowL, wristL: q.wristL, armR: q.armR, elbowR: q.elbowR, wristR: q.wristR }; }));
      go(SE, [[s0, CX - 8.8, CZ + 4.6], [CUT_B.never, SE_MARK.x, SE_MARK.z, { yaw: SE_MARK.yaw }]], t, hands);
    } else playB(SE, SE_MARK, seleneStand(), t);
    [courtiers[2], courtiers[3]].forEach((c, i) => go(c, [[s0, CX - 10.4 - i, CZ + 6.2 - i * 2.4], [CUT_B.never + .4, CX - 4.4 - i, CZ + 4.4 + i * 1.4, { yaw: E }]], t));
  }
  if (t > X('n-montage', -1.2) && t < X('s-not-funny', 2)) {
    const fall = X('n-montage', 1.4), out = X('n-montage', 3.0), squash = X('n-montage', 4.2);
    // (round 02, B2-06-04, N-19's pattern: the arms swung on a sine) the run to the fountain on its route, the arms by runStyle
    if (t < fall - .3) { const w = walk(JE, [[X('n-montage', -1.2), CX + 1, CZ + 3.4], [fall - .3, FX - .4, FZ - 6.0, { back: true }]])(t); act(JE, w, t, CA.runStyle(w, { carry: 'pump', who: CA.groupRun(1, 7)[0] })); }
    else if (t < out) { const k = clamp((t - (fall - .3)) / .5); still(JE, FX - .4, FZ - 6.0 + ease(k) * 2.4, N, t, { y: G0 + 1.1 * Math.sin(k * Math.PI) * (k < .5 ? 1 : 0) + (k < .5 ? 0 : .55 - 1.25 * (k - .5) * 2), fly: .25 * k, lean: -1.1 * k, armL: [2.8, -.5], armR: [2.8, .5], elbowL: .2, elbowR: .2, crouch: 0 }); JE.userData.airborne = true; }
    else if (t < out + .45) { const k = clamp((t - out) / .45); still(JE, FX - .4, FZ - 3.6 - 2.4 * ease(k), S, t, { y: G0 - .7 + 1.9 * Math.sin(k * Math.PI * .5) - .2 * k, fly: .3 * (1 - k), armL: [2.6, -.4], armR: [2.6, .4] }); JE.userData.airborne = true; }
    else if (t < squash) go(JE, [[out + .45, FX - .4, FZ - 6.0], [squash - .1, CX + 1.6, CZ + 4.2, { yaw: N }]], t, { armL: [.6, -.5], armR: [.6, .5], lean: .2 });
    // (round 02, B2-06-04: a squash typed as a lean and a scale) the slime lands on him and he goes down where he stands,
    // folded onto his face (body-acting collapse 'fold'), and lies flattened under it; the typed pose if it cannot be made
    else { const k = clamp((t - squash) / .2); try { const fold = actB('jesterFold', () => CA.collapse(JE, { at: squash, kind: 'fold', mark: { x: CX + 1.6, z: CZ + 4.2, yaw: N }, dir: [0, -1], ground: G0, drop: false })); const q = fold(t), r = CA.resolve(JE, { y: G0 }, q); act(JE, r, t, { ...r.q, y: q.y ?? G0, ...(t > fold.flat ? { squash: .72 } : {}) }); }
      catch (e) { warnB('jester fold', e); still(JE, CX + 1.6, CZ + 4.2, N, t, { lie: k > .5 ? 'front' : undefined, lean: k * 1.4, y: G0, armL: [3, -.6], armR: [3, .6], legL: -.2, legR: .2, squash: 1 - .4 * k }); JE.userData.airborne = true; } }
    if (t > X('n-montage', 2.8)) {
      SLIME.visible = true;
      const u = t - X('n-montage', 2.8), hops = Math.min(3, u / .5), x = lerp(CX + 6.5, CX + 1.6, clamp(u / 1.4)), z = lerp(CZ + 7, CZ + 4.2, clamp(u / 1.4)), base = t > squash ? G0 + .3 : G0;
      const hop = u < 1.4 ? Math.abs(Math.sin(hops * Math.PI)) * 1.3 : 0, sq = u < 1.4 ? 1 - .25 * (1 - Math.abs(Math.sin(hops * Math.PI))) : 1 + .12 * Math.sin(t * 14) * Math.exp(-(u - 1.4) * 2);
      SLIME.position.set(x, base + hop, z); SLIME.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    }
  }
}

// clip 7: the scheme's cuts (dialogue cut at 1.4-4.2 s, each reaction of the face script on screen: 07-01), its marks
const CUT_S = { slips: X('g-plan', -1.4), listens: X('g-plan', 2.8), whisper: X('g-light', -.2), hears: X('g-light', 3.8), joy: X('g-light', 6.3), stride: X('b-no', -1.8), no: X('b-no', -.4), vdoubt: X('b-no', 1.8), contempt: X('b-no', 3.9), light: X('k-light', -.5), grief: X('k-light', 3.4), lightIt: X('k-light', 4.6) };
const SCH = { K: { x: TH[0], z: TH[1] + .9, yaw: S, y: DAIS_Y }, VE: { x: TH[0] + 1.5, z: TH[1] + 1.1, yaw: yawTo(TH[0] + 1.5, TH[1] + 1.1, TH[0], TH[1]), y: DAIS_Y }, SE: { x: TH[0] - 2.3, z: TH[1] - .9, yaw: S, y: DAIS_Y }, /* (round 02, B2-07-02: off the line from "No!"'s lens to Bram, which she stood on through three rounds) */
  BR0: { x: TH[0] - 2.0, z: TH[1] + 3.9, yaw: yawTo(TH[0] - 2.0, TH[1] + 3.9, TH[0], TH[1]), y: DAIS_Y }, BR: { x: TH[0] - 1.6, z: TH[1] + 1.6, yaw: yawTo(TH[0] - 1.6, TH[1] + 1.6, TH[0], TH[1]), y: DAIS_Y } };
// the emperor on his throne (the arms acted on the seated body), then up on his feet from the cut into "Light it!": a fist
// to his chest on "I am the High Emperor!" and the arm straight up on "Light it!" (as his "light it again" in clip 10)
const kingThrone = () => actB('kingThrone', () => { const P = CA.posesFor(K), SIT = CA.addPose(P.restStand, { lean: -.1 });
  return CA.idle(31, { base: { ...SIT, ...CA.reach(K, SIT, { side: 'L', toward: [-.3, -.7, .75], extend: .7, blade: null }), ...CA.reach(K, SIT, { toward: [.3, -.7, .75], extend: .7, blade: null }) }, kinds: ['glance', 'chinUp'], period: 2.3, arms: .6 }); });
const kingLightIt = () => actB('kingLightIt', () => {
  const P = CA.posesFor(K), add = CA.addPose, B0 = CA.idle(17, { base: P.heroStand, kinds: ['chinUp', 'glance'], period: 1.6 });
  const CHEST = { ...add(P.heroStand, { lean: -.08, headPitch: .12 }), ...CA.reach(K, P.heroStand, { at: [-.04, .68, .13], blade: null }) };
  const UP = CA.pointArm(K, add(P.commandRaise ?? P.heroStand, { headPitch: -.1 }), [.15, 1, .25], { side: 'R', via: 'side' });
  return CA.act(K, { base: B0, beats: [
    { name: 'I am the High Emperor', at: onFrame(X('k-light', .8)), wind: add(P.heroStand, { lean: .1, hips: [0, 0, .04] }), hit: CHEST, anticipation: 8, top: 1, strike: 4, hold: 30, settle: 10, over: .03, then: B0, show: false },
    { name: 'Light it!', at: onFrame(X('k-light', 4.9)), wind: add(P.heroStand, { lean: .1, hips: [0, 0, .04] }), hit: UP, anticipation: 9, top: 2, strike: 4, hold: 40, settle: 12, over: .05, give: .2, then: B0, show: false }] });
});
// Vesper: a hand to his mouth as he leans in to whisper (a reach that folds and comes down), the hand opened out on "Light
// the Great Beacon", both hands spread on "now THAT is comedy"; his head to Bram on "No!"
const vesperScheme = () => actB('vesper', () => {
  const P = CA.posesFor(VE), add = CA.addPose, B0 = CA.idle(43, { base: P.restStand, kinds: ['glance', 'shiftFoot'], period: 1.9 }), IN = add(P.restStand, { lean: .3, spine: .08, headPitch: .06 });
  const HUSH = { ...IN, ...CA.reach(VE, IN, { side: 'L', at: [.02, .82, .2], blade: null }) }, OPEN = CA.pointArm(VE, add(P.restStand, { lean: .1, twist: .15 }), [.75, .35, .55]);
  const SPREAD = add(P.restStand, { lean: -.05 }), BOTH = { ...SPREAD, ...CA.reach(VE, SPREAD, { toward: [.9, -.05, .5], extend: .95, blade: null }), ...CA.reach(VE, SPREAD, { side: 'L', toward: [-.9, -.05, .5], extend: .95, blade: null }) };
  return CA.act(VE, { base: B0, beats: [
    { name: 'the whisper', at: onFrame(X('g-plan', .3)), wind: add(P.restStand, { lean: .12 }), hit: HUSH, anticipation: 8, top: 1, strike: 6, hold: 50, settle: 12, over: .02, then: B0, show: false },
    { name: 'Light the Great Beacon', at: onFrame(X('g-light', .4)), wind: add(P.restStand, { twist: -.1 }), hit: OPEN, anticipation: 8, top: 1, strike: 6, hold: 40, settle: 12, over: .04, give: .2, then: B0, show: false },
    { name: 'now THAT is comedy', at: onFrame(X('g-light', 5.6)), wind: add(P.restStand, { lean: .1, hips: [0, 0, .04] }), hit: BOTH, anticipation: 7, top: 1, strike: 5, hold: 30, settle: 12, over: .04, then: B0, show: false }] });
});
// Bram: on watch at the back of the dais, then a stride in (1.7 m/s) and "No!" with the whole body on the line from the
// back heel to the point (POSES.commandPoint)
const bramNo = () => actB('bramNo', () => {
  const P = CA.posesFor(BR), add = CA.addPose, B0 = CA.idle(47, { base: P.restStand, kinds: ['glance', 'shiftFoot'], period: 2 });
  const NO = CA.pointArm(BR, P.commandPoint ?? P.restStand, [0, .12, 1]);
  return CA.act(BR, { base: B0, beats: [{ name: 'No!', at: onFrame(X('b-no', .2)), wind: add(P.restStand, { lean: -.06, hips: [0, -.02, .04] }), hit: NO, anticipation: 6, top: 1, strike: 4, hold: 40, settle: 12, over: .04, give: .2, then: B0, show: false }] });
});
const bramWatch = () => actB('bramWatch', () => CA.idle(49, { base: CA.posesFor(BR).restStand, kinds: ['glance', 'shiftFoot'], period: 2.2 }));
const seleneScheme = () => actB('seleneScheme', () => CA.idle(53, { base: CA.addPose(CA.posesFor(SE).restStand, { headPitch: -.05 }), kinds: ['chinUp', 'glance'], period: 2.4 }));
function directScheme(t) {
  if (t < CUT_S.light) {
    const q = safeB('king throne', () => kingThrone()(t));
    still(K, TH[0], TH[1], S, t, { sit: true, seat: DAIS_Y + .5, armL: q.armL, elbowL: q.elbowL, wristL: q.wristL, armR: q.armR, elbowR: q.elbowR, wristR: q.wristR, look: t < X('b-no') ? VE : BR, lookAmt: .6 });
  } else playB(K, SCH.K, kingLightIt(), t); // (07-03) on his feet from the cut into "Light it!"
  playB(VE, SCH.VE, vesperScheme(), t, t > X('b-no') ? { look: BR, lookAmt: .7 } : { look: K, lookAmt: .6 });
  if (t < CUT_S.stride) playB(BR, SCH.BR0, bramWatch(), t);
  else if (t < CUT_S.no) go(BR, [[CUT_S.stride, SCH.BR0.x, SCH.BR0.z, { yaw: SCH.BR0.yaw }], [CUT_S.no, SCH.BR.x, SCH.BR.z, { yaw: SCH.BR.yaw }]], t, { y: DAIS_Y });
  else playB(BR, SCH.BR, bramNo(), t);
  playB(SE, SCH.SE, seleneScheme(), t);
}

// clip 7, the false flame (07-04, 07-05): "an imperial messenger climbed to the mountain peak": he runs up the mountain
// and the tower's stair (a cineGait route over the ground, runStyle's run), and is on the tower top from the cut into
// "The order", where he gives it with a straight arm at the beacon. Pell, on his mark beside it, starts ("Really?!"),
// reaches the torch to the beacon on the beat it catches (LIT), punches it up on "At LAST!" (POSES.cheer) and turns, the
// head first, to look out on "...Wait. Where's the enemy?"
const CUT_L = { climb: X('n-lit', 1.0), order: X('n-lit', 2.6) };
const MSG_MARK = { x: LX + 2.4, z: LZ + 1.5, /* (round 02, j2 solids 275.9-282: he stood in the iron base's corner; 0.3 m east, clear of the parapet's merlons) */ yaw: yawTo(LX + 2.4, LZ + 1.5, PELL_MARK.x, PELL_MARK.z), y: TOWER_Y };
// (round 02, B2-07-01, stalled twice: the climb was staged up the stair beside the tower and through the slope's trees,
// where no lens stood clear: a trunk over 59% of the picture, a black wall, a speck that rose a block a frame on the
// stair) the climb on the open north-east slope below the tower, 10 m up it in the 3.6 s of the two shots (2.8 m/s,
// runStyle's run on a cineGait route), on the director's smooth ground so the body rises with the slope and never a
// block at a time; the stair is not on screen (he is on the tower top from the cut into "The order", as before).
// Route and lenses chosen without a browser against the set's blocks (builder-05-08/tools/climb.mjs, climb2.mjs).
const MSG_RUN = [[X('n-lit', -1.0), LX + 11.3, LZ - 13.5], [CUT_L.order, LX + 5.5, LZ - 5.3]];
const messengerOrder = () => actB('messenger', () => {
  const P = CA.posesFor(messenger), add = CA.addPose, B0 = CA.idle(71, { base: P.restStand, kinds: ['glance'], period: 2 });
  const AT = CA.pointArm(messenger, add(P.restStand, { lean: .08 }), towardB(MSG_MARK, [LX, 0, LZ], .1), { blade: null, side: 'L' });
  return CA.act(messenger, { base: B0, beats: [{ name: 'light it', at: onFrame(CUT_L.order + .7), wind: add(P.restStand, { lean: .12, hips: [0, 0, .04] }), hit: AT, anticipation: 8, top: 1, strike: 5, hold: 40, settle: 12, over: .04, give: .2, then: B0, show: false }] });
});
const pellLight = () => actB('pellLight', () => {
  // (round 02, B2-07-04: his torch's top pointed 54 degrees under the horizon for 436 frames) the torch held upright
  // between beats: the forearm forward, the torch standing in the fist (reach with the held thing's line up, CHARACTER_DESIGN
  // "the right way round")
  const P = CA.posesFor(PE), add = CA.addPose, H = heightOf(PE), HELD = { ...P.restStand, ...CA.reach(PE, P.restStand, { toward: [.8, -.75, .15], extend: .9, blade: [.05, 1, .12] }) }, B0 = CA.idle(73, { base: HELD, kinds: ['glance', 'shiftFoot'], period: 1.8, arms: .4 });
  const START = add(HELD, { lean: -.1, headPitch: .14, hips: [0, -.02, .02] }), BENT = add(P.restStand, { lean: .3, headPitch: -.1 });
  const TO_FIRE = { ...BENT, ...CA.reach(PE, BENT, { at: [.06, 1.45 / H, 1.25 / H], blade: 'arm' }) }, LOOK_OUT = add(HELD, { twist: .35, headYaw: .55, lean: .06 });
  return CA.act(PE, { base: B0, leads: { ...CA.LEAD, head: 2.5 }, beats: [
    { name: 'Really?!', at: onFrame(X('pell-finally', .9)), hit: START, anticipation: 4, top: 0, strike: 5, hold: 18, settle: 8, over: .03, then: B0, show: false },
    { name: 'the torch to the beacon', at: onFrame(LIT - .1), wind: add(P.restStand, { lean: .16, twist: -.1 }), hit: TO_FIRE, anticipation: 9, top: 1, strike: 7, hold: 8, settle: 6, over: .02, then: TO_FIRE, show: false },
    { name: 'At LAST!', at: onFrame(LIT + .55), wind: P.cheerWind, hit: CA.pointArm(PE, P.cheer, [.1, 1, .1], { via: 'front', blade: 'arm' }), anticipation: 6, top: 0, strike: 5, hold: 30, settle: 10, over: .04, give: .15, then: B0, show: false },
    { name: "Where's the enemy?", at: onFrame(X('pell-finally', 4.1)), wind: add(HELD, { headYaw: .2 }), hit: LOOK_OUT, anticipation: 4, top: 0, strike: 10, hold: 60, settle: 10, over: .02, then: CA.idle(75, { base: LOOK_OUT, kinds: ['glance'], period: 2 }), show: false }] });
});
function directLight(t) {
  if (t < CUT_L.order) { const w = walk(messenger, MSG_RUN)(t); act(messenger, w, t, { ...CA.runStyle(w, { carry: 'weapon' }), y: D.smoothGround(w.x, w.z) }); } // (the guard's spear carried at the run; round 02: the smooth ground of the slope)
  else playB(messenger, MSG_MARK, messengerOrder(), t);
  PE.props.torch.visible = true; PE.props.torch.userData.light.intensity = 4;
  if (t >= LIT) beaconLit(GREAT); // (as clips 10 and 12: the beam's column at full strength, no white ball over Pell in "The beam")
  playB(PE, PELL_MARK, pellLight(), t, t < X('pell-finally', .6) ? { look: messenger, lookAmt: .7 } : {});
  // (round 02, B2-07-09: the balcony's three were typed statues, his arm at 2.6 rad) each on an idle of his own, the
  // emperor's arm up at the beacon as a straight reach (body-acting pointArm), turned to the peak
  const bal = (fig, x, z, seed, base) => playB(fig, { x, z, yaw: yawTo(x, z, LX, LZ), y: WALL_TOP }, u => actB('balcony' + fig.name, () => CA.idle(seed, { base: base(CA.posesFor(fig)), kinds: ['glance', 'shiftFoot'], period: 2.2, arms: .3 }))(u), t);
  bal(K, GX - 1, BAL_Z, 141, P => CA.pointArm(K, P.heroStand, [.1, .75, .65], { side: 'R', via: 'side', blade: null }));
  bal(SE, GX + .6, BAL_Z, 143, P => P.restStand);
  bal(VE, GX + 2.2, BAL_Z - .6, 147, P => CA.addPose(P.restStand, { lean: .14 }));
}

// clip 8, the realms answer (08-01..08-04): each lord's order is a beat (a wind-up of about 9 frames, a strike of 5, a
// straight arm held with the elbow's give, a settle: as clip 10's king gives his), and his men answer it on delays of
// their own (7, 11, 16, 22 frames: BODY_ACTING "Timing") by moving: the Legion marches, the Bog-Benders go to their
// boats, the Vigil's scouts raise their arms. George answers "Jin rides!" on his horse (the riding kit: the game's horse,
// a rear on the word: HORSE_RIDING "A rear"), and rides off when Tusker will not follow. Florin wakes in his bed, the
// head first (eased, as clip 12's Florin lifts his), and from the cut into "My other shoe!" runs about his room
// (runStyle; no `airborne`, so the motion check reads him).
const CUT_R = { march: X('ignis-rally', 3.0), move: X('vira-rally', 4.2), wakes: X('florin-shoe', -1.4), shoe: X('florin-shoe', .25) };
const ANSWER = [7, 11, 16, 22, 9, 13, 19].map(f => f / 30); // (frames after the order; never one delay)
const MARKS_R = { IG: { x: QIN.x, z: -4.5, yaw: S, y: QIN.top }, VI: { x: CHU.x, z: CHU.z, yaw: yawTo(CHU.x, CHU.z, CHU.x + 6, CHU.z + 4), y: CHU.y }, AA: { x: YAN.x, z: YAN.z - .35, yaw: S, y: YAN.y }, /* (round 02: his dip into the merlon at x 95) */
  TU: { x: JIN.x + 1.6, z: JIN.z, yaw: yawTo(JIN.x + 1.6, JIN.z, JIN.x - 1.7, JIN.z), y: JIN.y }, GE_H: [JIN.x - 1.7, JIN.z] }; // (TU: turned to George, whom he answers: square to the south, his look and the face script turned the head 90 degrees and the lens had the back of it at 318.4-322)
const lordOrder = (fig, key, at, toward, o = {}) => actB(key, () => {
  const P = CA.posesFor(fig), add = CA.addPose, B0 = CA.idle(o.seed ?? 81, { base: P.heroStand, kinds: ['chinUp', 'glance'], period: 1.7 });
  const UP = CA.pointArm(fig, add(P.commandRaise ?? P.heroStand, { headPitch: -.08 }), toward, { side: o.side ?? 'R', via: 'side', ...(o.blade !== undefined ? { blade: o.blade } : {}) });
  return CA.act(fig, { base: B0, beats: [{ name: key, at: onFrame(at), wind: add(P.commandDip ?? P.heroStand, { hips: [0, 0, .04] }), hit: UP, anticipation: 9, top: 2, strike: 5, hold: 40, settle: 12, over: .05, give: .2, then: B0, show: false }] });
});
const menAnswer = (fig, i, at) => actB('answer' + fig.name, () => {
  const P = CA.posesFor(fig), B0 = CA.idle(91 + i * 7, { base: [P.restStand, CA.mirrorPose(P.restStand), P.heroStand, P.hunch][i % 4], kinds: [['glance', 'shiftFoot'], ['chinUp', 'glance'], ['shiftFoot', 'lookDown'], ['glance', 'chinUp']][i % 4] });
  return CA.act(fig, { base: B0, beats: [{ name: 'answer', at: onFrame(at + ANSWER[i % ANSWER.length]), wind: P.cheerWind, hit: CA.pointArm(fig, P.cheer, [.1 * (i % 2 ? -1 : 1), 1, .1], { via: 'front', blade: null }), anticipation: 5, top: 1, strike: 5, hold: 26 + 4 * i, settle: 10, over: .04, give: .2, then: B0, show: false }] });
});
const tuskerNo = () => actB('tuskerNo', () => {
  const P = CA.posesFor(TU), add = CA.addPose, B0 = CA.idle(97, { base: P.heroStand, kinds: ['glance', 'chinUp'], period: 1.5 });
  const AT_HIM = CA.pointArm(TU, add(P.heroStand, { lean: .1, twist: .2 }), towardB(MARKS_R.TU, [MARKS_R.GE_H[0], 0, MARKS_R.GE_H[1]], .05), { side: 'L', blade: null });
  const ME = { ...add(P.heroStand, { lean: -.1, headPitch: .1 }), ...CA.reach(TU, P.heroStand, { side: 'L', at: [.04, .66, .12], blade: null }) };
  return CA.act(TU, { base: B0, beats: [
    { name: 'No! YOU', at: onFrame(X('tusker-you', .5)), wind: add(P.heroStand, { lean: -.06 }), hit: AT_HIM, anticipation: 7, top: 1, strike: 4, hold: 14, settle: 6, over: .05, give: .2, then: AT_HIM, show: false },
    { name: 'follow ME!', at: onFrame(X('tusker-you', 1.5)), wind: add(AT_HIM, { lean: -.04 }), hit: ME, anticipation: 4, top: 1, strike: 4, hold: 16, settle: 10, over: .03, then: B0, show: false }] });
});
// George's ride (08-01): his horse stands on Jin's yard, rears on "Jin rides!", and walks off west at the split
// (round 02, B2-08-01/08-08: "a riding line ... is a gallop on screen", HORSE_RIDING.md 12) when Tusker will not follow,
// George turns his horse down off the yard's platform and away through the gate at a canter, then a gallop: it walked
// 4.4 m in 4.2 s. The ground is the director's smooth ground (the platform's one-block step taken as a slope).
const GE_RIDE = () => actB('geRide', () => {
  const [x, z] = MARKS_R.GE_H, split = X('tusker-you', 1.2);
  return R.ridePath([[X('ignis-rally', -2), x, z, { stop: true }], [split, x, z, { stop: true }], [split + 1.0, x + .6, z + 1.3], [split + 1.9, JIN.x - .2, z + 3.7], [split + 2.8, JIN.x, z + 7.0], [split + 3.8, JIN.x, z + 15.5]], { horse: HORSE, groundAt: D.smoothGround, yaw0: S, rears: [{ at: X('george-ride', .35), up: 9, hold: 16, down: 7 }] });
});
// (round 02, B2-08-01, stalled twice: a lens measured round the yard stood behind its wall; the wall filled 59% of the
// picture, the rear was the horse's belly and George's head was cut by the wall's beam) the horse-riding test's own lens
// for a rear (horseRidingMoves.js cams.rear: low, ahead and to the near side, looking up, every distance a share of the
// rider's height on his horse, R.mountMeasure; HORSE_RIDING.md 8), at George's mark: 3.6 m ahead and 6.2 m out to the
// horse's left, 0.7 m over its ground, looking up at 0.61 of the rider's height, closing in as the test's does. Scored
// without a browser against the yard's blocks: 2-9% of the picture blocked (the platform's edge at the bottom), none
// within 2.2 m (builder-05-08/tools/jin-lens.mjs).
const jinRear = () => { const m = R.mountMeasure(HORSE, GE), hY = m.head, [x, z] = MARKS_R.GE_H, t0 = X('george-ride', -.5), GY = JIN.y;
  // (studied on the film's George and the game's horse through the kit's rear, tools/jin-rear.mjs: at the test's .61 the
  //  hooves fell under the frame; looking at .52 his head and raised hand stay in the top half through the rear)
  return t => { const u = Math.max(0, t - t0); return { pos: v(x + (1.55 - .03 * u) * hY, GY + .18 * hY, z + .9 * hY), look: v(x, GY + (.52 + .02 * u) * hY, z + .03 * hY), fov: 44 }; }; };
const geArm = () => actB('geArm', () => {
  const P = CA.posesFor(GE), add = CA.addPose, B0 = CA.idle(99, { base: P.heroStand, kinds: ['glance'], period: 1.6, arms: .4 });
  const UP = CA.pointArm(GE, add(P.heroStand, { headPitch: -.08 }), [.15, 1, .3], { via: 'front' }), ON = CA.pointArm(GE, add(P.heroStand, { twist: -.3 }), [.45, .25, .85]);
  return CA.act(GE, { base: B0, beats: [
    { name: 'Jin rides!', at: onFrame(X('george-ride', .45)), wind: add(P.heroStand, { lean: .06 }), hit: UP, anticipation: 8, top: 1, strike: 5, hold: 24, settle: 10, over: .05, give: .2, then: B0, show: false },
    { name: 'Tusker, follow me!', at: onFrame(X('george-ride', 2.0)), wind: add(P.heroStand, { twist: .1 }), hit: ON, anticipation: 6, top: 1, strike: 5, hold: 26, settle: 10, over: .04, give: .2, then: B0, show: false }] });
});
function directRealms(t) {
  playB(IG, MARKS_R.IG, lordOrder(IG, 'ignisOrder', CUT_R.march - .25, [.12, 1, .2], { seed: 83, blade: null }), t);
  pillagers.forEach((p, i) => {
    if (i < 4) { torches[i].visible = true; torches[i].userData.light.intensity = 3; }
    const t0 = CUT_R.march + ANSWER[i % ANSWER.length]; // (08-02) they march on the word, each on his own delay
    go(p, [[t0, QIN.x - 9 + i * 2.2, -1.5, { yaw: N }], [t0 + 4.2, QIN.x - 3 + i * 2.2, -1.5]], t);
  });
  RAV.forEach((r, i) => still(r, QIN.x + 17, 8 + i * 5, N, t, { breathe: t, headPitch: -.3 * ease(clamp((t - X('ignis-rally') - .2 * i) / .45)) })); // (round 02, B2-08-07: the heads dropped on one frame)

  playB(VI, MARKS_R.VI, lordOrder(VI, 'viraOrder', CUT_R.move - .2, towardB(MARKS_R.VI, [CHU.x + 2.5, 0, CHU.z + 4], .25), { seed: 85, side: 'R' }), t);
  playB(BA, { x: CHU.x - 1.4, z: CHU.z + 1.2, yaw: yawTo(CHU.x - 1.4, CHU.z + 1.2, CHU.x + 6, CHU.z + 4), y: CHU.y }, u => actB('bogAssassin', () => CA.idle(149, { base: CA.posesFor(BA).heroStand, kinds: ['adjust', 'glance'], period: 2.0 }))(u), t); // (round 02, B2-08-07: her arms were typed bent)
  // (08-02) on "Move." the Bog-Benders go down to the boats, each on his own delay
  // (round 02, B2-08-02: the walk to the boats crossed: six men within 0.43-0.71 m of each other) each man's place at
  // the boats in the order he stands in, so no two ways cross; (N-22) the three archers' bows carried by the archery kit
  // (createArcher, archer.carry: the bow standing in the bow hand, as the game's skeleton holds it), as in clips 9-12
  bogs.forEach((b, i) => { const x = CHU.x - 3 - i * 1.6, z = CHU.z + (i % 2 ? 1.2 : -1), t0 = CUT_R.move + ANSWER[i], arch = i < 3 ? BOG_ARCH[i] : null;
    if (arch) { arch.bow.visible = true; if (BOG_BOWS[i]) BOG_BOWS[i].visible = false; }
    const q = t < t0 ? { x, z, yaw: yawTo(x, z, CHU.x + 6, CHU.z + 4), phase: 0, stride: 0 } : walk(b, [[t0, x, z], [t0 + 2.6, CHU.x + 4.6 - i * 1.6, CHU.z + 2.3 + .5 * (i % 2), { yaw: S }]])(t);
    try { if (arch) carryC(arch, b, { ...q, y: CHU.y }, t); else act(b, q, t, { y: CHU.y }); } catch (e) { warnB('bog archer ' + i, e); if (arch) { arch.bow.visible = false; if (BOG_BOWS[i]) BOG_BOWS[i].visible = true; } act(b, q, t, { y: CHU.y }); } });
  FROGS.forEach((f, i) => still(f, CHU.x + 3 + i * 2.6, CHU.z + 5 + i, Wd + .5, t, { y: G0 - .4 }));
  BOATS.forEach((b, i) => { b.visible = true; b.position.set(CHU.x + 1 + i * 3, G0 - .45 + Math.sin(t * 1.4 + i) * .04, CHU.z + 4); b.rotation.y = .3 * i; });

  // (08-04) asleep; woken by the beacon (the head comes up first, 9 frames eased, the face's alarm with it); up and
  // running round his room from the cut into "My other shoe!"
  if (t < CUT_R.shoe) {
    const up = ease(clamp((t - X('florin-shoe', -.9)) / .3));
    still(FL, BED_LIE.x, BED_LIE.z, S, t, { lie: 'back', y: G0 + .55, headPitch: -.42 * up, headYaw: .24 * up * ease(clamp((t - X('florin-shoe', -.6)) / .3)), armL: [.4 * up, -.2], armR: [.4 * up, .2] });
  } else {
    const w = walk(FL, [[CUT_R.shoe, VX - 2.5, VZ - .4], [CUT_R.shoe + 1.2, VX, VZ + .6], [CUT_R.shoe + 2.4, VX + 1.2, VZ + .9], [CUT_R.shoe + 3.4, VX + .2, VZ + .1], [CUT_R.shoe + 5, VX - 3.3, VZ + .9, { yaw: Wd }]])(t); // (round 02: he is still in the room at the cut, toward the second lens)
    act(FL, w, t, { ...CA.runStyle(w, { carry: 'pump', who: CA.groupRun(1, 5)[0] }), look: SHOE, lookAmt: .5 });
  }
  BED.userData.quilt.position.y = t < CUT_R.shoe ? .5 : .3; BED.userData.quilt.rotation.x = t < CUT_R.shoe ? 0 : -.6;

  // (round 02, N-22 and B2-08-03: his bow carried as a pole, gripped by its lower limb past his face) Aaron is the
  // archery kit's archer here as in clips 9-12: the bow in his left fist, carried by archer.carry, his order given with
  // the right arm; (B2-08-03: "Dire-wolves" with no wolf on screen; the kit's box wolves stood off the picture) the game's
  // dire-wolves he and his scouts ride in clip 9 wait beside him on the rampart (cineRide's createRideBeast, standing on
  // the riding kit's route); his scouts a few steps further along the wall
  { const perf = lordOrder(AA, 'aaronOrder', X('aaron-rally', 1.4), [.1, .75, .65], { seed: 87, side: 'R' });
    if (AA_ARCH) { AA_ARCH.bow.visible = true; if (AA_GAME_BOW) AA_GAME_BOW.visible = false;
      const m = MARKS_R.AA, r = safeB('aaron order', () => CA.resolve(AA, m, perf(t)));
      try { if (!r?.q) throw new Error('no pose'); RIDE_T = t; AA_ARCH.carry({ ...r.q, ...aaBowArm(), x: r.x, z: r.z, yaw: r.yaw, y: m.y, headRoll: clamp((r.q.headRoll ?? 0) * .2, -.06, .06) - (r.q.tilt ?? 0) }); }
      catch (e) { warnB('aaron archer', e); AA_ARCH.bow.visible = false; if (AA_GAME_BOW) AA_GAME_BOW.visible = true; playB(AA, m, perf, t); } }
    else playB(AA, MARKS_R.AA, perf, t); }
  norths.forEach((n, i) => { if (i < 2) { torches[4 + i].visible = true; torches[4 + i].userData.light.intensity = 3; } const x = YAN.x + (i < 2 ? -4 - i * 2 : 4 + (i - 2) * 2); /* (round 02: between the merlons) */ playB(n, { x, z: YAN.z - .4, yaw: S, y: YAN.y }, menAnswer(n, i, X('aaron-rally', 1.4)), t); }); // (round 02, j2 solids: their arms in the outer row's merlons: 0.4 m back on the walk)
  [[WOLF_RIDES[0], 2.4], [WOLF_RIDES[1], -2.6]].forEach(([w, dx]) => { const x = YAN.x + dx, z = YAN.z + .5; if (rideBeast(w, null, [[X('aaron-rally', -3), x + .02, z], [XE('aaron-rally', 4), x, z, { stop: true }]], t)) w.visible = true; }); // (along the wall walk, z -62..-60, both heading west: the walk is narrower than a dire-wolf is long)

  // (08-01) George on his horse; Tusker on foot beside him, then off the other way
  try { const path = GE_RIDE(); let mount = MOUNTS.get(GE);
    if (!mount) MOUNTS.set(GE, mount = R.createMount(HORSE, GE, q => { const { x, z, yaw, ...rest } = q; D.act(GE, { x, z, yaw, phase: 0, stride: 0 }, RIDE_T, rest); }));
    RIDE_T = t; HORSE.visible = true; GE.visible = true;
    const q = safeB('george arm', () => geArm()(t)); mount.ride(path.at(t), { path, hands: 'left', extra: { armR: q.armR, elbowR: q.elbowR, wristR: q.wristR } });
  } catch (e) { warnB('george ride', e); at(GE, JIN.x - 1.4, JIN.z, JIN.x, -60, t, { y: JIN.y }); }
  const split = X('tusker-you', 3.4); // (he stands his ground while George rides off, and goes his own way at the end: his shot held an empty yard for 2.5 s)
  if (t < split) playB(TU, MARKS_R.TU, tuskerNo(), t, { look: t > X('george-ride') ? GE : undefined, lookAmt: .8 });
  else go(TU, [[split, MARKS_R.TU.x, MARKS_R.TU.z], [split + 2.5, JIN.x + 4.6, JIN.z - .6]], t, { y: JIN.y }); // (along the platform: off its end was a step of a block)
  // (round 02, B2-08-04: the wardens and piglins stood statues 46-146 frames in George's way out) the yard's men on
  // either side of the way to the gate, each on an idle of his own (body-acting), turned to George and his horse
  wardens.forEach((w, i) => { const m = JIN_MEN[i]; playB(w, { x: m[0], z: m[1], yaw: yawTo(m[0], m[1], MARKS_R.GE_H[0], MARKS_R.GE_H[1]), y: G0 }, u => actB('jinIdle' + i, () => CA.idle(101 + 7 * i, { base: CA.posesFor(w).restStand, kinds: [['glance', 'shiftFoot'], ['chinUp', 'adjust'], ['shiftFoot', 'glance']][i % 3] }))(u), t, { look: GE, lookAmt: .5 }); });
  piglins.forEach((p, i) => { const m = JIN_MEN[3 + i]; playB(p, { x: m[0], z: m[1], yaw: yawTo(m[0], m[1], MARKS_R.GE_H[0], MARKS_R.GE_H[1]), y: G0 }, u => actB('pigIdle' + i, () => CA.idle(131 + 5 * i, { base: CA.posesFor(p).heroStand, kinds: [['adjust', 'shiftFoot'], ['glance', 'heft'], ['shiftFoot', 'chinUp']][i % 3] }))(u), t, { look: GE, lookAmt: .4 }); });
}
const JIN_MEN = [[3.2, -70.4], [4.7, -69.1], [2.9, -67.9], [17.3, -70.6], [18.2, -68.9], [16.6, -67.6]]; // (the yard's floor, either side of the way from the platform to the gate)

// (round 01's LEVEL_B, clips 5-8's heads levelled after the face script, is replaced by headsLast: build-critic round 02)

const RIDE0 = X('n-ride', -3.0);
// ------------------------------------------------------------------ clips 9-10: the lords on the game's horse
// (build-critic round 01, 09-01/09-02) No line names Ignis's ravager or Tusker's hoglin: they ride the game's horse, as
// George does, through the riding kit (cineRide.js: createRideHorse, ridePath, createMount: the hips on the saddle, the
// feet at the stirrups, the fists on the reins, the gait from the route's speed). The horses of these clips, in one
// table (HORSE_RIDING.md, who rides what): George white 1.68 (HORSE, above), Ignis chestnut 1.68, Tusker gray 1.68 (a
// chestnut and a gray keep their detail on the shaded side at night; a black one is a flat cut-out there).
const LORD_HORSES = new Map([[IG, R.createRideHorse({ name: 'horseIgnis', coat: 'chestnut', size: 1.68 })], [TU, R.createRideHorse({ name: 'horseTusker', coat: 'gray', size: 1.68 })]]);
for (const h of LORD_HORSES.values()) { h.visible = false; scene.add(h); }
const ridePathOf = (horse, keys) => { const k = horse.name + JSON.stringify(keys); let p = HORSE_PATHS.get(k); if (!p) HORSE_PATHS.set(k, p = R.ridePath(keys.map(([kt, x, z, o]) => [kt, x, z, ...(o?.stop ? [{ stop: true }] : [])]), { horse, groundAt: keys.ground ?? G })); return p; };
/** rideHorse() for a lord on his own horse: the same calls (the route, the mount, the seat) */
function rideLord(rider, keys, t, extra = null) {
  const horse = LORD_HORSES.get(rider), path = ridePathOf(horse, keys);
  let mount = MOUNTS.get(rider);
  if (!mount) MOUNTS.set(rider, mount = R.createMount(horse, rider, q => { const { x, z, yaw, ...rest } = q; D.act(rider, { x, z, yaw, phase: 0, stride: 0 }, RIDE_T, rest); }));
  RIDE_T = t; horse.visible = true; rider.visible = true;
  const st = path.at(t);
  mount.ride(st, extra ? { path, hands: 'left', extra } : { path });
  return st;
}
/** an arrival that pulls up at its last key (ridePath carries a horse still moving at its last key on for 1.2 s) */
const pullUp = keys => keys.map((k, i) => (i === keys.length - 1 ? [k[0], k[1], k[2], { ...(k[3] ?? {}), stop: true }] : k));
// ------------------------------------------------------------------ clips 9-12 (build-critic round 02): the game's wolf and pig on the riding kit
// (the user's N-21, 2026-11-28: "why this guy keeps looking at this angle while riding a fast running wolf? This doesn't
// look natural") The Yan's dire-wolves and Florin's pig are the game's wolf and pig (cineRide.js createRideBeast: the
// models src/mobs.js draws, on their own sheets, each leg cut at its middle) ridden with the horse-riding kit: a route
// whose speed picks the gait (no hop), every paw planted, the rider seated by the kit (hips on its back, the shins beside
// it, the fists on reins tied to the wolf's collar: the game's collar, a tamed wolf's), the head level in the world
// (headsLast) and the eyes on the way ahead. The film's ride() (a box beast, a typed sit and lean, nothing for the head)
// carries no rider in clips 9-12 now. The story keeps the dire-wolves ("Dire-wolves. Ride through the storm.").
const YAN_COLLAR = '#4a5a6a';
const WOLF_RIDES = [R.createRideBeast({ kind: 'wolf', name: 'wolfAaron', size: 2.4, collar: YAN_COLLAR }),
  ...['#c9c2b8', '#f2eee8', '#9d968c'].map((tint, i) => R.createRideBeast({ kind: 'wolf', name: `wolfYan${i}`, size: 2.2, tint, collar: YAN_COLLAR }))];
const PIG_RIDE = R.createRideBeast({ kind: 'pig', name: 'pigFlorin', size: 1.5 });
// (N-10, round 02: the Qin standard "in nobody's hand" beside Ignis) a Qin standard-bearer on the game's horse at his
// far flank, the standard upright in his right fist (the spear's carry: CHARACTER_DESIGN.md), the cloth streaming back
const BEARER = pillagers[5], BEARER_HORSE = R.createRideHorse({ name: 'horseQinBearer', coat: 'creamy', size: 1.68 });
const BEAST_RIDES = [...WOLF_RIDES, PIG_RIDE, BEARER_HORSE];
for (const b of BEAST_RIDES) { b.visible = false; scene.add(b); }
const BEAST_MOUNTS = new Map();
/** rideHorse() for a rider (or nobody) on one of the game's beasts or a given horse, along keys [[t, x, z, opts], ...]: the
 *  kit's route, mount and seat; the eyes 14 m ahead on its way at their own height. o: { hands, extra (the rider's own
 *  arm keys), archer (cineArchery's archer: his carry stands his bow up in the bow hand) }. */
function rideBeast(beast, rider, keys, t, o = {}) {
  try { return rideBeast0(beast, rider, keys, t, o); } catch (e) { warnC('ride ' + beast.name, e); if (rider) { rider.visible = true; } return null; }
}
function rideBeast0(beast, rider, keys, t, o) {
  const path = ridePathOf(beast, keys), st = path.at(t);
  RIDE_T = t; beast.pose(st);
  if (!rider) return st;
  rider.visible = true;
  let mount = BEAST_MOUNTS.get(rider);
  if (!mount || mount.horse !== beast) BEAST_MOUNTS.set(rider, mount = R.createMount(beast, rider, q => { const { x, z, yaw, ...rest } = q; D.act(rider, { x, z, yaw, phase: 0, stride: 0 }, RIDE_T, rest); }));
  const eyes = st.G + R.mountMeasure(beast, rider).eyes, ahead = v(st.x - Math.sin(st.yaw) * 14, eyes, st.z - Math.cos(st.yaw) * 14);
  const q = mount.keys(st, { path, hands: o.hands ?? 'reins', extra: { look: ahead, lookAmt: .6, ...((typeof o.extra === 'function' ? o.extra(t) : o.extra) ?? {}) } });
  if (o.archer) { o.archer.carry(q); R.finishSeat(beast, rider, q); } else mount.put(q);
  return st;
}
/** An arm's keys from body-acting's reach (the arm straight at the end of a reach, folded short of it), made once a figure. */
const ARM_KEYS = new Map();
const armKeys = (fig, key, side, toward, extend) => { const k = fig.name + key; let r = ARM_KEYS.get(k); if (!r) { const q = CA.reach(fig, CA.posesFor(fig).heroStand, { side, toward, extend, blade: null }); r = { ['arm' + side]: q['arm' + side], ['elbow' + side]: q['elbow' + side] }; ARM_KEYS.set(k, r); } return r; };
// a scout's torch held forward and up in his left fist (the reins knotted on the wolf's withers under his right)
const torchArm = a => armKeys(a, 'torch', 'L', [-.3, .35, .9], .95);
// (09-06: Tusker's golden axe stood before his face from the reins) the reins in his left fist, the axe low at his horse's shoulder
const tuAxeLow = () => armKeys(TU, 'axeLow', 'R', [.4, -.85, .35], .97);
// the night ride: Aaron and his three scouts at a canter, on lines north of George's and Tusker's (z -50.6 to -54)
// (round 02, after the rebuild: check-film-motion and check-film-solids, the riders lurching a metre a frame where the ground steps a
//  block, and riding up the Imperial Keep's corner towers (x 40-46, z -45..-39) and over its roof from 330.7: the route
//  ends east of the keep, the lanes are those the solids check found clear (z -44, -41, -42.5), and the ground under
//  them is eased as the riding kit takes it (ridePath's groundAt; IG_RIDE.ground below, the same easing). They wait at
//  the east edge until the ride is on its way (nobody films them before "Over sea and snow")
const EASED_GROUND = (x, z) => { let s = 0; for (let i = -4; i <= 4; i++) { let m = Infinity; for (let j = -4; j <= 4; j++) m = Math.min(m, G(x + (i + j) * .5, z)); s += m; } return s / 9; };
const AA_RIDE = [[RIDE0 + 3, 118, -44], [RIDE0 + 12, 50, -44]];
AA_RIDE.ground = EASED_GROUND;
const SCOUT_RIDE = [0, 1, 2].map(i => Object.assign([[RIDE0 + 3 + .25 * i, 120.5 + 1.8 * i, i === 1 ? -42.5 : -41], [RIDE0 + 12 + .25 * i, 52.5 + 1.8 * i, i === 1 ? -42.5 : -41]], { ground: EASED_GROUND })); // (inside the world: it ends at x 127)
const BEARER_RIDE = [[RIDE0 - 1, QIN.x - 17, -36.4], [RIDE0 + 6.2, QIN.x + 53, -36.4]];
BEARER_RIDE.ground = EASED_GROUND;
// (N-22, round 02: "take a look at how skeleton hold bow in Minecraft. All archers are holding the bow in the wrong way")
// Aaron is an archer of the archery kit in clips 9-12 (createArcher: the bow in his left fist, the string at rest), and
// he carries it between shots with archer.carry, as the game's skeleton holds its bow: up, in front, in a fist that
// holds it at its middle. His kit bow (the game's bow item) is hidden in these clips and shown in the others (reset).
let AA_ARCH = null; const AA_GAME_BOW = AA.props.bow;
try {
  AA_ARCH = AR.createArcher(AA, { hand: 'L', root: scene, quiver: false, fists: false, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, back, ...rest } = q; D.act(AA, { x, z, yaw, phase, stride, run, back }, RIDE_T, rest); } });
  AA_ARCH.bow.visible = false;
} catch (e) { console.error('[clips 9-12] Aaron as an archer (createArcher) could not be made; he keeps the kit bow:', e); AA_ARCH = null; }
AA.props.bow = AA_GAME_BOW;
const IN_C = t => t >= 323.2 && t < 516.2; // (clips 9-12)
// (N-22, round 02) the three Bog-Bender archers too, in clips 9-12: their bows carried by the archery kit, the game's bow item
// hidden there and shown in the other clips (reset)
const BOG_BOWS = bogs.slice(0, 3).map(b => b.props.bow), BOG_ARCH = bogs.slice(0, 3).map((b, i) => {
  try { const a = AR.createArcher(b, { hand: 'L', root: scene, quiver: false, fists: false, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, back, ...rest } = q; D.act(b, { x, z, yaw, phase, stride, run, back }, RIDE_T, rest); } }); a.bow.visible = false; b.props.bow = BOG_BOWS[i]; return a; }
  catch (e) { console.error('[clips 9-12] a Bog-Bender as an archer (createArcher):', e); b.props.bow = BOG_BOWS[i]; return null; }
});
/** Pose an archer of clips 9-12 with keys q, his bow carried by the kit (or the figure as before if it could not be made). */
const carryC = (arch, fig, q, t) => { if (arch) { RIDE_T = t; arch.carry(q); } else { const { x, z, yaw, phase = 0, stride = 0, run, ...rest } = q; act(fig, { x, z, yaw, phase, stride, run }, t, rest); } };
// Aaron's bow carried: the bow arm out in front and low, the skeleton's (a straight arm, the bow standing in the fist)
const aaBowArm = () => armKeys(AA, 'bowCarry', 'L', [-.4, -.5, .75], .95); // (out to his left and low: the bow's top under his chin from a lens on his face, 12-11)
// Florin on his pig: the carrot on a stick held out in front like a fishing rod (the game's carrot_on_a_stick, held as
// the game holds it, N-23), his sceptre low at his side, shaken at the king on "Another prank?!" (a body-acting beat)
let FL_PIG = null;
const florinPig = () => FL_PIG ??= (() => {
  const P = CA.posesFor(FL), add = CA.addPose, B0 = P.restStand;
  const arms = Rh => ({ ...B0, ...CA.reach(FL, B0, { side: 'L', toward: [.1, .12, 1], extend: .9, blade: null }), ...CA.reach(FL, B0, { side: 'R', blade: null, ...Rh }) });
  const REST = arms({ toward: [.35, -.85, .4], extend: .95 }), SHAKE = arms({ toward: [.25, .9, .35], extend: .97 });
  return CA.act(FL, { base: CA.idle(63, { base: REST, kinds: ['glance'], period: 1.9, arms: .15 }), beats: [
    { name: 'another prank?!', at: onFrame(X('florin-done', .35)), wind: add(REST, {}), hit: SHAKE, anticipation: 7, top: 1, strike: 4, hold: 36, settle: 12, over: .05, give: .2, then: REST, show: false }] });
})();
const florinPigArms = t => { const q = florinPig()(t); return { armL: q.armL, elbowL: q.elbowL, armR: q.armR, elbowR: q.elbowR }; };
/** The carrot on a stick as the game holds it: the rod out from his fist toward a point above and ahead of the pig's
 *  snout, its picture upright (the line and the carrot hang below the rod's tip, before the snout). After the pose. */
function holdRod() {
  const hand = FL.handL; FL.updateMatrixWorld(true); PIG_RIDE.updateMatrixWorld(true);
  const fist = hand.getWorldPosition(v()), fwd = v(-Math.sin(PIG_RIDE.rotation.y), 0, -Math.cos(PIG_RIDE.rotation.y));
  const tip = PIG_RIDE.head.localToWorld(v(0, -.08, .32)).addScaledVector(fwd, .3).add(v(0, .95, 0)); // (a little under level ahead of him: from a lord's seat on a pig this big the carrot hangs before the pig's eyes)
  const Y = tip.sub(fist).normalize(), up = v(0, 1, 0), Z = up.clone().addScaledVector(Y, -up.dot(Y)).normalize(), Xa = Y.clone().cross(Z);
  const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(Xa, Y, Z));
  CARROT.quaternion.copy(hand.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));
}
// the pig's way: up to the gate, a halt for his line, then round to his left (away from the line's lens) and home
const PIG_KEYS = turn => [[AGAIN3 - .3, GX + 1, 112], [X('florin-done', -1.2), GX + 1, 92, { stop: true }], [turn, GX + 1, 92, { stop: true }], [turn + 1, GX + .2, 90.6], [turn + 2, GX - 1.2, 90.8], [turn + 3, GX - 1.6, 92.6], [turn + 4.2, GX - .6, 95.5], [turn + 7, GX + 1, 106]];
// (09-03) "five armies thundered": Ignis at a canter (9.7 m/s on a horse of 1.68: cineRide gaitSpeed('canter', 1.68)),
// the lens travelling beside him (travelCam, the riding test's "beside"), the torch-bearers running behind him
const IG_RIDE = [[RIDE0 - 1, QIN.x - 14, -34], [RIDE0 + 6.2, QIN.x + 56, -34]];
// (round 01, second builder: check-film-motion, "ignis lurches: rises 1.00 m in one frame" at 326.9, on screen in "Through
//  fire", where the flat Qin field ends at x -54 and the ground steps up a block) the ride's ground eased over 4 m along
//  the route and never above the blocks' own (an erosion, then a mean): the horse climbs the step in about 0.4 s and a
//  hoof over it is a few frames in the block, never in the air (ridePath reads it for the body and every hoof)
IG_RIDE.ground = (x, z) => { let s = 0; for (let i = -4; i <= 4; i++) { let m = Infinity; for (let j = -4; j <= 4; j++) m = Math.min(m, G(x + (i + j) * .5, z)); s += m; } return s / 9; };
// (round 01, second builder: check-film-bodies, "ignis: crossbow (hand R) through the chest, 0.14 m deep", 323.5-371.5:
//  both fists on the reins laid the crossbow in his right across his chest) he rides one-handed, the reins in his left
//  fist (the riding kit's hands: 'left'), the crossbow held forward in his right, as he already holds it from his line
//  in clip 10, where the check finds nothing
const IG_HOLD = { armR: [1.05, .32], elbowR: .4 };
function directRide(t) {
  rideLord(IG, IG_RIDE, t, IG_HOLD);
  pillagers.slice(0, 4).forEach((p, i) => { torches[i].visible = true; torches[i].userData.light.intensity = 3; const w = walk(p, [[RIDE0 - .6 + i * .3, QIN.x - 9 - i * 1.4, -37.6], [RIDE0 + 10.6 + i * .3, QIN.x + 40 - i * 1.4, -37.6]])(t); act(p, w, t, { y: EASED_GROUND(w.x, w.z) }); }); // (round 02: in file on one lane north of the standard-bearer's, on the eased ground; j2's second lane, -38.6, ran into the house at x -63..-57, z -44..-39 and lurched 0.8 m (studies/world.mjs: 1.0 m a frame there, 0.11 on this lane))
  // a banner carried at speed streams behind its pole (the cloth hangs off the pole's +X, and the ravager rides east:
  // turned half round it flies back, clear of Ignis, not forward across his face: the user, 2026-11-28, clip 9)
  // (N-10, round 02) the standard in its bearer's right fist, upright, held a metre up its pole, the cloth streaming back
  if (BEARER.props.spear) BEARER.props.spear.visible = false;
  rideBeast(BEARER_HORSE, BEARER, BEARER_RIDE, t, { hands: 'left', extra: armKeys(BEARER, 'standard', 'R', [.3, .15, .55], .78) });
  STD.qin.visible = true; STD.qin.position.copy(BEARER.handR.getWorldPosition(v())).add(v(0, -1.05, 0)); STD.qin.rotation.y = Math.PI;

  BOATS.forEach((b, i) => { b.visible = true; const k = clamp((t - RIDE0) / 12); b.position.set(CHU.x + 2 + i * 2.6 + k * 10, G0 - .45 + Math.sin(t * 1.4 + i) * .05, CHU.z + 6 + k * 3); b.rotation.y = -Math.PI / 2 + .1; });
  // (round 02, 09-04: they 'rowed' with no oar, the arms swung by a sine) sitting in the boats, the fists on the knees
  bogs.slice(0, 2).forEach((b, i) => carryC(BOG_ARCH[i], b, { x: BOATS[i].position.x, z: BOATS[i].position.z, yaw: E, sit: true, seat: G0 - .2, y: G0 - .45, ...armKeys(b, 'boatL', 'L', [-.25, -.45, .85], .9), ...armKeys(b, 'boatR', 'R', [.12, -.6, .8], .72) }, t)); // (the bow standing in the left fist)
  FROGS.forEach((f, i) => go(f, [[RIDE0 + i * .4, CHU.x + 1 + i * 3, CHU.z + 9], [RIDE0 + 12 + i * .4, CHU.x + 13 + i * 3, CHU.z + 12]], t, { y: G0 - .05 }));
  STD.chu.visible = true; STD.chu.position.copy(BOATS[0].position).add(v(0, .1, .9));

  SHIPS[2].visible = true;
  const sk = clamp((t - RIDE0) / 14);
  SHIPS[2].position.set(124, G0 - 1.6 + Math.sin(t * .9) * .1, lerp(70, 10, sk));
  SHIPS[2].rotation.set(0, 0, Math.sin(t * .7) * .04);
  at(FL, 124, SHIPS[2].position.z - 4.6, 124, SHIPS[2].position.z - 30, t, { y: SHIPS[2].position.y + 1.3, ...armKeys(FL, 'onward', 'R', [.2, .7, .75], .97) }); // (round 02: his arm straight out over the bow, onward: reach, not a typed bent arm)
  FL.userData.airborne = true;

  // (N-21, N-22, round 02) Aaron and his scouts on the game's wolves, on the riding kit; his bow carried as the archery kit carries it
  rideBeast(WOLF_RIDES[0], AA, AA_RIDE, t, { archer: AA_ARCH, hands: 'knot', extra: aaBowArm() });
  WOLF_RIDES.slice(1).forEach((w, i) => rideBeast(w, norths[i], SCOUT_RIDE[i], t, i < 2 ? { hands: 'knot', extra: torchArm(norths[i]) } : {}));
  // (09-05) the two Yan scouts beside Aaron carry their torches through the night ride: the light the look declares
  for (const i of [4, 5]) { torches[i].visible = true; torches[i].userData.light.intensity = 3; }

  rideHorse(GE, [[RIDE0, -30, -54], [RIDE0 + 12, 30, -54, { yaw: E }]], t, { ...armKeys(GE, 'rideCarry', 'R', [.3, -.35, .85], .9), look: TU, lookAmt: .5 }); // (round 02, 09-04: the arm pumped by a sine)
  rideLord(TU, [[RIDE0, -30, -50.6], [RIDE0 + 12, 30, -50.6]], t, tuAxeLow()); // (09-01) on the game's horse beside George; (round 02, 09-06) the reins in his left fist, the axe low at the horse's shoulder
  STD.jin.visible = true; STD.jin.position.copy(HORSE.position).add(v(-.6, 1.4, .8)); STD.jin.rotation.y = Math.PI; // streaming behind (above)
}

const CAMPS = CAMPS0, CHASE = {};
// Florin out of breath at the gate (09-10; made on first use): body-acting's hunch, alive (the chest heaving), and a beat
// up onto his feet for "We came... to save you!" (4 frames of wind-up, 8 of strike, the hard breathing after it)
let FLORIN_WHERE = null;
const florinWhere = () => FLORIN_WHERE ??= (() => {
  const P = CA.posesFor(FL), add = CA.addPose;
  return CA.act(FL, { base: CA.idle(5, { base: P.hunch, kinds: ['shiftFoot', 'glance'], period: 1.1, energy: 1.2 }), beats: [
    { name: 'up to the king', at: onFrame(X('florin-where', 3.0)), wind: add(P.hunch, { lean: .08 }), hit: add(P.restStand, { headPitch: -.3, lean: -.04 }), anticipation: 4, top: 0, strike: 8, hold: 90, settle: 10, breath: .045, then: add(P.restStand, { headPitch: -.26 }), show: false }] });
})();
// (build-critic round 02, the user's N-19, 2026-11-28: "they are drinking cocoa but their arms are flipped over their head
// instead of sending the drink to their mouth"; 09-04, 10-02) the king and Selene on the gatehouse as body-acting
// performances, as clip 5's couch sips are (kingCouch): each sip a beat that reaches the cup to the mouth (CA.reach from
// the shoulder, the arm folded short of straight at the lips) with the head meeting it, on an idle that lives, each on
// their own count; the king's "Surprise!" an arm flung out on a straight reach with a laugh of the trunk, and "She
// laughed!" body-acting's cheer (cheerWind, then cheer); her laugh beats of the trunk. They were a sine of the clock.
// Made on first use; a mistake is said once on the console and the figure stands (playC).
const WARNED_C = new Set(), warnC = (k, e) => { if (!WARNED_C.has(k)) { WARNED_C.add(k); console.warn(`clips 9-12 (${k}):`, e); } };
function playC(fig, mark, perf, t, extra = {}) {
  const m = { ...mark, y: mark.y ?? G(mark.x, mark.z) };
  try {
    const r = CA.resolve(fig, m, typeof perf === 'function' ? perf(t) : perf);
    act(fig, r, t, { ...r.q, y: m.y, headRoll: clamp((r.q.headRoll ?? 0) * .2, -.06, .06) - (r.q.tilt ?? 0), ...extra });
    return r;
  } catch (e) { warnC(fig.name, e); still(fig, m.x, m.z, m.yaw, t, { y: m.y }); return null; }
}
const ACTS_C = new Map(), actC = (key, make) => { let f = ACTS_C.get(key); if (!f) ACTS_C.set(key, f = make()); return f; };
/** A drinker's performance: cup in hand `side`, sips at the given hit times, then the beats `more` (each { name, at, hit, ... }). */
function drinker(fig, side, sips, more = () => [], seed = 41) {
  const P = CA.posesFor(fig), add = CA.addPose, S = side === 'L' ? 1 : -1, o = side === 'L' ? 'R' : 'L';
  const arms = (cup, free = { toward: [S * .3, -1, .25], extend: .95 }) => ({ ...P.restStand, ...CA.reach(fig, P.restStand, { side, blade: null, ...cup }), ...CA.reach(fig, P.restStand, { side: o, blade: null, ...free }) });
  const REST = arms({ toward: [-S * .2, -.45, 1], extend: .62 }), SIP = add(arms(side === 'L' ? { toward: [.7, .45, .7], extend: .7 } : { toward: [-.7, .3, .9], extend: .8 }), { headPitch: .12, lean: -.02 }); // (round 02: found in studies/sip2.mjs: the fist 3 cm from a point 13 cm before the mouth, the cup at the lips, not inside the head)
  const sip = (at, name = 'a sip') => ({ name, at: onFrame(at), wind: REST, hit: SIP, anticipation: 8, top: 0, strike: 7, hold: 14, settle: 12, over: .02, then: REST, show: false });
  return { P, add, arms, REST, perf: CA.act(fig, { base: CA.idle(seed, { base: REST, kinds: ['glance', 'chinUp'], period: 2.1, arms: .4 }), beats: [...sips.map(s => sip(s)), ...more(REST, arms, P, add)] }) };
}
const kingGate = () => actC('kingGate', () => drinker(K, 'L', [X('n-nobody', .7), X('n-nobody', 3.5), X('n-nobody', 6.3)], (REST, arms, P, add) => {
  const FLUNG = add(arms({ toward: [-.2, -.45, 1], extend: .62 }, { toward: [.8, .5, .35], extend: .97 }), { lean: -.14, headPitch: -.12 });
  const DOUBLED = add(FLUNG, { lean: .12, headPitch: .1 }), WIND = add(P.cheerWind, {}), CHEER = add(P.cheer, { headPitch: -.1 });
  return [
    { name: 'surprise!', at: onFrame(X('k-joke', .35)), wind: add(REST, { lean: .06 }), hit: FLUNG, anticipation: 7, top: 1, strike: 5, hold: 30, settle: 0, over: .05, then: FLUNG, show: false },
    { name: 'laughs', at: onFrame(X('k-joke', 1.6)), wind: FLUNG, hit: DOUBLED, anticipation: 3, top: 0, strike: 6, hold: 16, settle: 10, over: .04, then: FLUNG, show: false },
    { name: 'laughs again', at: onFrame(X('k-joke', 2.7)), wind: FLUNG, hit: DOUBLED, anticipation: 3, top: 0, strike: 6, hold: 14, settle: 18, over: .04, then: REST, show: false },
    { name: 'she laughed!', at: onFrame(X('k-laughed', .25)), wind: WIND, hit: CHEER, anticipation: 9, top: 2, strike: 5, hold: 80, settle: 14, over: .06, give: .2, then: REST, show: false },
  ];
}, 43).perf);
const seleneGate = () => actC('seleneGate', () => drinker(SE, 'R', [X('n-nobody', 1.6), X('n-nobody', 4.7), X('n-nobody', 7.2)], (REST, arms, P, add) => {
  const LAUGH = add(arms({ toward: [.25, -.6, .8], extend: .6 }, { toward: [.45, -.55, .6], extend: .55 }), { lean: .26, headPitch: -.16 });
  const BOB = add(LAUGH, { lean: .08, headPitch: .06 });
  const bob = (k, then = LAUGH) => ({ name: 'laughs', at: onFrame(X('s-laugh', .2 + .55 * k)), wind: LAUGH, hit: BOB, anticipation: 2, top: 0, strike: 4, hold: 4, settle: 6, over: .03, then, show: false });
  return [{ name: 'she laughs', at: onFrame(X('s-laugh', .05)), wind: add(REST, { lean: -.06 }), hit: LAUGH, anticipation: 5, top: 0, strike: 5, hold: 8, settle: 0, over: .04, then: LAUGH, show: false },
    bob(0), bob(1), bob(2), bob(3, add(REST, { headPitch: -.05 }))];
}, 47).perf);
const CHAOS_QIN = CA.groupRun(4, 23);
const viraShouts = () => actC('viraShouts', () => {
  const P = CA.posesFor(VI), add = CA.addPose, at0 = onFrame(X('n-chaos', .4)), toChase = CA.pointArm(VI, add(P.heroStand, { lean: .08 }), [.75, .15, .65], { side: 'R' });
  return CA.act(VI, { base: CA.idle(77, { base: P.heroStand, kinds: ['glance', 'shiftFoot'], period: 1.4 }), beats: [
    { name: 'stop this!', at: at0, wind: add(P.heroStand, { lean: -.05 }), hit: toChase, anticipation: 7, top: 1, strike: 4, hold: 45, settle: 14, over: .05, give: .2, then: P.heroStand, show: false }] });
});
function directPrank(t) {
  const arrive = (who, dx, dz, lag = 0) => [[ARRIVE - 6 + lag, CAMPS[who][0] + dx * 1.4, 124], [ARRIVE + 2 + lag, CAMPS[who][0] + dx, CAMPS[who][1] + dz, { yaw: N }]];
  const chaos0 = X('n-chaos', -.2);
  rideLord(IG, pullUp(arrive('qin', 0, 0)), t, t > X('ignis-cold', -.3) ? { armR: [1.2, .2], elbowR: .3 } : IG_HOLD); // (09-01) the game's horse (IG_HOLD: the crossbow out of his chest)
  // (round 02, 09-09: the Qin crossbowmen and Vira stood looking on through "Pandemonium broke loose") at the chaos the
  // crossbowmen scatter back from the wolves at a run (body-acting's runStyle, each at his own phase), looking back over
  // a shoulder; Vira, on her mark, points her staff at the chase and shouts (an act() beat)
  pillagers.slice(0, 4).forEach((p, i) => { const keys = [...arrive('qin', -3 + i * 2, 3.4, .4 + i * .15)], end = keys.at(-1), t0 = chaos0 + .35 + .22 * i;
    const w = walk(p, [...keys, [t0, end[1], end[2]], [t0 + 1.6, end[1] - 4.5 - 1.2 * i, end[2] + 3 + (i % 2) * 2]])(t);
    act(p, w, t, t > t0 ? { ...CA.runStyle(w, { carry: 'pump', who: CHAOS_QIN[i] }), look: WOLF_RIDES[1 + (i % 3)], lookAmt: .45 } : {}); });
  { const keys = arrive('chu', 0, -1, .8), end = keys.at(-1);
    if (t < chaos0 + .3) go(VI, keys, t); else playC(VI, { x: end[1], z: end[2], yaw: N }, viraShouts(), t); }
  go(BA, arrive('chu', -1.5, .5, .9), t);
  // frog 0 sits apart, west of the Bog-Benders' camp, where the ravager flattens it (and it peels itself up after)
  if (t < SQUASH) still(FROGS[0], FROG_AT[0], FROG_AT[1], S + .6, t, { y: G0 + .12 * Math.max(0, Math.sin(t * 2.3)), squash: 1 + .06 * Math.sin(t * 9) });
  else { const k = clamp((t - SQUASH) / .1), up = clamp((t - SQUASH - 2.6) / .35); still(FROGS[0], FROG_AT[0], FROG_AT[1], N, t, { y: G0, squash: 1 - .85 * k + .85 * up }); }
  go(FROGS[1], arrive('chu', 2.4, 2, .9), t, { y: G0 });
  // the second ravager comes with the Legion, waits behind it, and charges across the field at the chaos
  { const d = [FROG_AT[0] - RAV_WAIT[0], FROG_AT[1] - RAV_WAIT[1]], n = Math.hypot(...d), u = [d[0] / n, d[1] / n];
    ride(RAV[1], null, [...arrive('qin', RAV_WAIT[0] - CAMPS.qin[0], RAV_WAIT[1] - CAMPS.qin[1], .5), [SQUASH - 2.1, ...RAV_WAIT], [SQUASH, FROG_AT[0] - 1.0 * u[0], FROG_AT[1] - 1.0 * u[1]], [SQUASH + .8, FROG_AT[0] + 1.3 * u[0], FROG_AT[1] + 1.3 * u[1], { yaw: facing(u[0], u[1]) }]], t); }
  bogs.slice(0, 3).forEach((b, i) => carryC(BOG_ARCH[i], b, walk(b, arrive('chu', -2 + i * 2, 4.4, 1 + i * .2))(t), t)); // (N-22, round 02: the bow carried by the archery kit)

  const down = X('florin-where', -1.4), DIVE = FL_FALL - .45;
  if (t >= X('florin-where', -.6) && t < X('n-nobody')) {
    // (09-10) "Where... is the enemy?! We came... to save you!": doubled over, hands to his knees, gasping (body-acting's
    // hunch in an idle that lives), then up onto his feet to call it to the king on the gatehouse (an act() beat); the
    // head kept level (the gate duel's levelHead: before, it was rolled 10-25 degrees for 8.6 s). From the cut, so the
    // run's stop and the hunch never meet on screen.
    const q = florinWhere()(t), r = CA.resolve(FL, { x: GX + 1.6, z: 88, yaw: N, y: G(GX + 1.6, 88) }, q);
    act(FL, r, t, { ...r.q, headRoll: clamp((r.q.headRoll ?? 0) * .2, -.06, .06) - (r.q.tilt ?? 0), ...(t > X('florin-where', 2.9) ? { look: K, lookAmt: .3 } : {}) });
  } else if (t < DIVE) {
    // he gapes at the chaos, then a wolf's dash sends him running, and he trips at the moat's edge
    const fw = walk(FL, [[ARRIVE - 4, GX + 1.6, 118], [down, GX + 1.6, 88, { yaw: N }], [X('n-chaos', 7.7), GX + 1.6, 88], [DIVE, GX - 7, MOAT_Z + 2.1]])(t);
    act(FL, fw, t, t < X('n-nobody') ? { lean: .5, armL: [.5, -.2], armR: [.5, .2], elbowL: .2, elbowR: .2, crouch: .15 } : t < X('n-chaos', 7.7) ? { look: t < X('n-chaos', 3) ? K : WOLF_RIDES[1], lookAmt: .7 } : { ...CA.runStyle(fw, { carry: 'pump', who: CA.groupRun(1, 7)[0] }), look: WOLF_RIDES[1], lookAmt: .4 }); // (round 02, 09-08: a run that leans and pumps, not two arms held up)
  } else {
    // headfirst: pitched over the edge, into the water, legs kicking in the air
    const k = clamp((t - DIVE) / .45), sink = clamp((t - DIVE - .3) / .5);
    // (round 02, 09-08: arms straight up and legs kicking by a sine, his back to the lens) the arms thrown out ahead as he
    // goes over (reach), the legs splayed, turned to the lens across the moat
    still(FL, GX - 7, MOAT_Z + 2.1 - 2.3 * ease(k), yawTo(GX - 7, MOAT_Z + 2.1, GX - 11.2, MOAT_Z + .4), t, { y: G0 + .7 * ease(k) - .25 * sink + (sink >= 1 ? .05 * Math.sin(t * 3) : 0), fly: 2.85 * ease(k), ...armKeys(FL, 'diveL', 'L', [-.45, .15, 1], .97), ...armKeys(FL, 'diveR', 'R', [.45, .15, 1], .97), legL: .45 * k, legR: -.2 * k, kneeL: .5, kneeR: .3, crouch: 0 });
    FL.userData.airborne = true;
  }
  mariners.slice(0, 2).forEach((m, i) => go(m, arrive('qi', -1.4 + i * 2.8, 3, .5 + i * .2), t));
  rideBeast(WOLF_RIDES[0], AA, pullUp(arrive('yan', 0, 0, .3)), t, { archer: AA_ARCH, hands: 'knot', extra: aaBowArm() }); // (N-21, N-22, round 02)
  // (09-06, round 02: three wolves in one clump and no piglin seen chased; the chase's numbers were turned once already,
  // so the method changed) three pairs a third of the circle apart, each wolf 4 m behind its own piglin on one clock, so
  // chaser and chased are one line in the lens and no two bodies share a place; the wolves the game's (rideBeast, no
  // rider: the kit's gait from the route, every paw planted). (09-03) The piglins' panic is the free left arm thrown up;
  // the axe arm is left to its carry, so the golden axe's edge stays forward (the grip check's 97 edge-backward).
  const chase = (i, wolf, from, t0) => {
    const c = [CAMPS.jin[0] - 2, CAMPS.jin[1] - 1], r = 6.5, w = 1.0, tc = chaos0 + 1.6, lead = wolf ? 2.4 : 1.6;
    const p0 = arrive('jin', -2, 3, .6).at(-1).slice(1), A = Math.atan2(p0[1] - c[1], p0[0] - c[0]) + i * 2.094 + (wolf ? .62 : 0);
    const pts = [[t0, from[0], from[1], { stop: true }]];
    for (let u = lead; u < 40; u += .3) { const a = A - w * (t0 + u - tc); pts.push([t0 + u, c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    return pts;
  };
  CHASE.w ??= [0, 1, 2].map(i => chase(i, true, arrive('yan', -2.4 + i * 2.4, 2.6, .5 + i * .2).at(-1).slice(1), chaos0 + .4));
  CHASE.p ??= piglins.map((p, i) => chase(i, false, arrive('jin', -2 + i * 2, 3, .6 + i * .2).at(-1).slice(1), chaos0));
  WOLF_RIDES.slice(1).forEach((w, i) => rideBeast(w, null, t < chaos0 + .4 ? pullUp(arrive('yan', -2.4 + i * 2.4, 2.6, .5 + i * .2)) : CHASE.w[i], t));
  piglins.forEach((p, i) => {
    if (t < chaos0) go(p, arrive('jin', -2 + i * 2, 3, .6 + i * .2), t);
    else go(p, CHASE.p[i], t, { armL: [2.6, -.4] });
  });
  rideHorse(GE, arrive('jin', -1.4, 0, .1), t);
  rideLord(TU, pullUp(arrive('jin', 1.6, 0, .3)), t, tuAxeLow()); // (09-06, round 02: the axe low, off his face)


  COCOA[0].visible = true; K.props.cup.visible = true;
  // "sipping cocoa on the gatehouse": the cup to the lips, each on their own count (N-19: kingGate, seleneGate above)
  // (round 01, second builder: check-film-solids, "emperor goes through a block at 28,14,78", 354.6-355.1 and
  //  361.9-363.2: his sip and his "Surprise!" arm went into the parapet) 0.3 m back from it
  playC(K, { x: GX - .8, z: BAL_Z - .3, yaw: yawTo(GX - .8, BAL_Z - .3, GX - .8, 100), y: WALL_TOP }, kingGate(), t);
  playC(SE, { x: GX + .8, z: BAL_Z - .4, yaw: yawTo(GX + .8, BAL_Z - .4, GX + .8, 100), y: WALL_TOP }, seleneGate(), t);
  at(VE, GX + 2.6, BAL_Z - .6, GX + 2.6, 100, t, t > X('k-laughed', 1) ? { y: WALL_TOP, lean: .6, armL: [.8, .2], armR: [.8, -.2], elbowL: 1.6, elbowR: 1.6 } : { y: WALL_TOP });
  STD.qin.visible = STD.chu.visible = STD.qi.visible = STD.yan.visible = STD.jin.visible = true;
  for (const [k, [x, z]] of Object.entries(CAMPS)) { STD[k].position.set(x + 2.6, G0, z + 4.6); STD[k].rotation.y = 0; } // standing at the camps
}

/** (10-02, 12-06) A lit beacon as the game draws one, in clips 10 and 12's beacon shots: the beam's column at its full
 *  strength (nearBeam had faded it to half within 16 m of the lens, so the beacon Pell says is lit read unlit) and no
 *  glowing ball at its foot (bloomed into a white disc two metres across over Pell's head). Called after reset. */
function beaconLit(b) { b.children.forEach((m, i) => { if (m.material?.userData.o0 !== undefined) m.material.opacity = m.material.userData.o0 * ([1, .7, .45, .04][i] ?? 1); }); }
// (10-05) "lit the beacon a second time, and a third": the king's order twice, as body-acting beats (the arm straight up
// on the order: pointArm; a wind-up of 9 frames, a strike of 4, a hold that lives and a settle), not one half-bent arm
// pumped up and down for 8 s
let K_AGAIN = null;
const kingAgain = () => K_AGAIN ??= (() => {
  const P = CA.posesFor(K), add = CA.addPose;
  const UP = CA.pointArm(K, add(P.commandRaise ?? P.heroStand, { headPitch: -.1 }), [.15, 1, .25], { side: 'R', via: 'side' });
  const beat = (at, name) => ({ name, at: onFrame(at), wind: add(P.heroStand, { lean: .1, hips: [0, 0, .04] }), hit: UP, anticipation: 9, top: 2, strike: 4, hold: 26, settle: 12, over: .05, give: .2, then: P.heroStand, show: false });
  return CA.act(K, { base: CA.idle(17, { base: P.heroStand, kinds: ['chinUp', 'glance'], period: 1.6 }), beats: [beat(X('n-again', 1.0), 'light it again'), beat(X('n-again', 3.7), 'and again')] });
})();
// (round 02, 09-04) Selene's claps: the hands apart, then meeting before her chest (reach, folded), each clap a beat of 3
// frames in, 1 held, 4 back, on a rhythm of her own that slows as she tires of it; the trunk bobs with them
const seleneClaps = () => actC('seleneClaps', () => {
  const P = CA.posesFor(SE), add = CA.addPose, B0 = P.restStand;
  const pair = (l, r, ext, o = {}) => add({ ...B0, ...CA.reach(SE, B0, { side: 'L', toward: l, extend: ext, blade: null }), ...CA.reach(SE, B0, { side: 'R', toward: r, extend: ext, blade: null }) }, o);
  const OPEN = pair([-.3, .15, 1], [.3, .15, 1], .62), SHUT = pair([.1, .12, 1], [-.1, .12, 1], .55, { lean: .05, headPitch: .04 }), REST = pair([-.2, -.9, .3], [.2, -.9, .3], .95);
  const beats = []; let tc = X('n-again', .5);
  for (let k = 0; tc < XE('n-again', -.6); k++) { beats.push({ name: 'clap', at: onFrame(tc), wind: OPEN, hit: SHUT, anticipation: 3, top: 0, strike: 3, hold: 1, settle: 4, over: .03, then: OPEN, show: false }); tc += .44 + .03 * (k % 3) + .012 * k; }
  beats.push({ name: 'done', at: onFrame(XE('n-again', -.2)), wind: OPEN, hit: REST, anticipation: 4, top: 0, strike: 8, hold: 10, settle: 10, then: REST, show: false });
  return CA.act(SE, { base: CA.idle(53, { base: REST, kinds: ['glance'], period: 2 }), beats });
});
// (round 02, 09-04) Pell looks out for the armies: his hand up to shade his eyes (reach, folded to the brow), the head over
// to the left, then to the right, then the hand down: each a beat. Only the arm and head keys are taken (he walks on his route).
let PELL_LOOK = null;
const pellLooks = (look0, back0) => { const f = PELL_LOOK ??= (() => {
  const P = CA.posesFor(PE), add = CA.addPose, B0 = P.restStand, SHADE = { ...B0, ...CA.reach(PE, B0, { side: 'R', toward: [-.5, .7, .8], extend: .95, blade: null }) }; // (studies/shade.mjs: the fist 6 cm from a point 10 cm before his brow)
  return CA.act(PE, { base: CA.idle(59, { base: B0, kinds: ['glance'], period: 2 }), beats: [
    { name: 'he looks out', at: onFrame(look0 + .1), wind: B0, hit: add(SHADE, { headYaw: .32, headPitch: -.06 }), anticipation: 6, top: 0, strike: 7, hold: 30, settle: 0, then: add(SHADE, { headYaw: .32, headPitch: -.06 }), show: false },
    { name: 'and the other way', at: onFrame(look0 + 1.6), wind: add(SHADE, { headYaw: .32 }), hit: add(SHADE, { headYaw: -.34, headPitch: -.04 }), anticipation: 3, top: 0, strike: 12, hold: 30, settle: 0, then: add(SHADE, { headYaw: -.34 }), show: false },
    { name: 'nobody', at: onFrame(back0 - .2), wind: SHADE, hit: add(B0, { headPitch: .12 }), anticipation: 3, top: 0, strike: 9, hold: 10, settle: 12, then: B0, show: false }] });
})(); return t => { const q = f(t); return { armR: q.armR, elbowR: q.elbowR, wristR: q.wristR, headYaw: q.headYaw, headPitch: q.headPitch }; }; };
function directAgain(t) {
  // "lit the beacon a second time, and a third": the king's order, twice; she claps
  { const m = { x: GX - .8, z: BAL_Z, yaw: yawTo(GX - .8, BAL_Z, GX - .8, 100), y: WALL_TOP }, r = CA.resolve(K, m, kingAgain()(t));
    act(K, r, t, { ...r.q, y: WALL_TOP, headRoll: clamp((r.q.headRoll ?? 0) * .2, -.06, .06) - (r.q.tilt ?? 0) }); }
  playC(SE, { x: GX + .8, z: BAL_Z - .4, yaw: yawTo(GX + .8, BAL_Z - .4, GX + .8, 100), y: WALL_TOP }, seleneClaps(), t); // (round 02, 09-04: a clap of the hands by a sine)
  if (t < AGAIN3 - .2) {
    rideHorse(GE, [[AGAIN2 - 3, GX + 16, 124], [AGAIN2 + 2, GX + 8, 96, { yaw: N }]], t);
    rideLord(TU, pullUp([[AGAIN2 - 2.6, GX + 19, 124], [AGAIN2 + 2.4, GX + 11, 97, { yaw: N }]]), t, tuAxeLow()); // (round 02, 09-06: the axe low, off his face)
    go(VI, [[AGAIN2 - 3.4, GX - 12, 124], [AGAIN2 + 1.8, GX - 8, 96, { yaw: N }]], t);
  } else if (t < X('n-nobody-came', -.4)) {
    const turn = XE('florin-done', .15); // (10-06) he turns for home after his line, not inside it
    // (N-21, N-23, round 02) on the game's pig, saddled, on the riding kit; the carrot on a stick at the game's size held out
    // ahead like a fishing rod over the pig's snout (holdRod), the sceptre low, shaken at the king on "Another prank?!"
    CARROT.visible = true;
    rideBeast(PIG_RIDE, FL, PIG_KEYS(turn), t, { hands: 'none', extra: florinPigArms });
    try { holdRod(); } catch (e) { warnC('the carrot on a stick', e); }
  }
  if (t > X('n-nobody-came', -.4)) {
    beaconLit(GREAT); // (10-02) no white disc over Pell
    PE.props.lantern.visible = true;
    const up0 = X('n-nobody-came', -.2), look0 = up0 + 1.6, back0 = up0 + 4.6, sit0 = back0 + 1.4;
    if (t < up0 || t > sit0) at(PE, LX + 2, LZ + 2, LX + 14, LZ + 14, t, { y: TOWER_Y, sit: true, seat: TOWER_Y + .45, headPitch: .3, armR: [1.6, .3], elbowR: 2.2 });
    // (round 01, second builder: check-film-solids, "pell goes through a block at -79,44,-79", 425.0-429.7: LX + 3.1,
    //  LZ + 3.0 is inside the tower top's corner merlon) to the embrasure beside it, x -79, z -80, to look out
    else go(PE, [[up0, LX + 2, LZ + 2], [look0, LX + 3.0, LZ + 2.0, { yaw: yawTo(LX + 3.0, LZ + 2.0, LX + 14, LZ + 14) }], [back0, LX + 3.0, LZ + 2.0], [sit0, LX + 2, LZ + 2, { yaw: yawTo(LX + 2, LZ + 2, LX + 14, LZ + 14) }]], t,
      t > look0 - .4 && t < back0 + .6 ? { y: TOWER_Y, ...pellLooks(look0, back0)(t) } : { y: TOWER_Y }); // (round 02, 09-04: the head swung by a sine, the arm held bent)
  }
}

// clip 11 (build-critic round 01): the picture on the words (11-02: the cut to Mordrek on "Lord Mordrek", not 10 s later),
// Mordrek's vow and the unlocking as body-acting beats (11-01, 11-03: the staff up on a straight arm on "Now let the dark
// take yours!", then pointed at the door as it opens), and the three cultists each in a stance and a life of his own
// (11-05: they stood in one pose). All made on first use.
const MO_CUT = X('n-queen', 4.0), MO_DARK = XE('mordrek-oath', -2.6);
let MO_ACT = null, CULT_ACT = null;
// (behind Mordrek, who stands at DX + 1.6, DZ - 7 facing the door, and to his right, the west: clear of the line from
//  each of the four lenses below to him: the wide from the south-east, his face from his front-right, the door from his left)
const CULT_AT = [[DX - 1.4, DZ - 8.6], [DX + .1, DZ - 9.9], [DX - 2.6, DZ - 9.4]];
/** (clip 11, round 01, second builder) a lens found for Mordrek and his staff's lit head as directRift poses them at
 *  film time `of` (camera-shots frameFor through framedShot, CAMERA_SHOTS.md 11: the raised staff inside the picture),
 *  pushed in from the shot's first frame (section 12: every shot moves). The typed lenses it replaces stood behind a
 *  cultist and saw his arm. */
const staffTip = () => MO.props.staff.localToWorld(v(0, 1.75, 0));
const riftLens = (of, from, o, rate = .05) => {
  try { return pushIn(framedShot({ pose: t => directRift(t), subject: () => [MO, staffTip()], ease: false, keys: [{ t: of, ...o }] }), { from, rate }); }
  catch (e) { console.error('[clips 9-12] the rift lens', of, e); return D.cams.front(MO, { dist: 3.4, side: 1.6, up: .3, fov: 40 }); }
};
const mordrekAct = () => MO_ACT ??= (() => {
  const P = CA.posesFor(MO), add = CA.addPose;
  const UP = CA.pointArm(MO, add(P.heroStand, { lean: -.08 }), [.15, 1, .2], { side: 'R', via: 'front' });
  const AT_DOOR = CA.pointArm(MO, add(P.heroStand, { lean: .1 }), [0, .25, 1], { side: 'R' });
  return CA.act(MO, { base: CA.idle(13, { base: P.heroStand, kinds: ['chinUp', 'glance'], period: 1.8 }), beats: [
    { name: 'let the dark take yours', at: onFrame(MO_DARK + .3), wind: add(P.heroStand, { lean: .12, hips: [0, 0, .04] }), hit: UP, anticipation: 9, top: 2, strike: 5, hold: 50, settle: 12, over: .05, give: .2, then: P.heroStand, show: false },
    { name: 'the staff at the door', at: onFrame(OPEN - .1), wind: add(P.heroStand, { lean: -.06 }), hit: AT_DOOR, anticipation: 7, top: 1, strike: 5, hold: 60, settle: 12, over: .05, give: .2, then: P.heroStand, show: false }] });
})();
const cultActs = () => CULT_ACT ??= cultists.map((c, i) => {
  const P = CA.posesFor(c), base = [P.heroStand, P.restStand, P.challenge ?? P.heroStand][i % 3];
  return CA.idle(31 + i * 7, { base: CA.pointArm(c, base, [.12 * (i - 1), .5 + .14 * i, 1], { side: 'R' }), kinds: ['shiftFoot', 'glance'], period: 1.3 + .2 * i, arms: .3 });
});
const kingPresents = () => actC('kingPresents', () => {
  const P = CA.posesFor(K), add = CA.addPose, B0 = P.heroStand;
  const TO_HER = { ...B0, ...CA.reach(K, B0, { side: 'R', toward: [.3, .2, 1], extend: .96, blade: null }) }, TO_COURT = add({ ...B0, ...CA.reach(K, B0, { side: 'R', toward: [.95, .25, .2], extend: .97, blade: null }) }, { headYaw: -.45, twist: -.15 });
  return CA.act(K, { base: CA.idle(67, { base: B0, kinds: ['chinUp', 'glance'], period: 1.8 }), beats: [
    { name: 'my new consort', at: onFrame(X('n-queen', .5)), wind: add(B0, { lean: .06 }), hit: TO_HER, anticipation: 8, top: 1, strike: 5, hold: 34, settle: 0, over: .04, then: TO_HER, show: false },
    { name: 'to the court', at: onFrame(X('n-queen', 2.3)), wind: TO_HER, hit: TO_COURT, anticipation: 4, top: 0, strike: 9, hold: 40, settle: 14, over: .04, then: B0, show: false }] });
});
const seleneCurtsy = () => actC('seleneCurtsy', () => {
  const P = CA.posesFor(SE), add = CA.addPose, B0 = P.restStand, DIP = add(B0, { lean: .34, crouch: .22, headPitch: .26 });
  return CA.act(SE, { base: CA.idle(71, { base: B0, kinds: ['glance'], period: 2.1 }), beats: [
    { name: 'a curtsy', at: onFrame(X('n-queen', 1.2)), wind: add(B0, { lean: -.04 }), hit: DIP, anticipation: 6, top: 2, strike: 10, hold: 14, settle: 16, over: .03, then: add(B0, { headYaw: .3 }), show: false }] });
});
function directRift(t) {
  if (t < MO_CUT - 1e-3) {
    // (round 02, 09-04: both arms swung by a sine) the king presents her to the court, she curtsies: body-acting beats
    playC(K, { x: TH[0] + .6, z: TH[1] + 1.2, yaw: yawTo(TH[0] + .6, TH[1] + 1.2, TH[0] - .6, TH[1] + 1.2), y: DAIS_Y }, kingPresents(), t);
    playC(SE, { x: TH[0] - .6, z: TH[1] + 1.2, yaw: yawTo(TH[0] - .6, TH[1] + 1.2, TH[0] + .6, TH[1] + 1.2), y: DAIS_Y }, seleneCurtsy(), t);
    go(MA, [[X('n-queen', -.4), TH[0] - 1.0, TH[1] + 5.9], [X('n-queen', 4.6), TH[0] - 3, 12], [X('n-queen', 9.4), TH[0] - 3.4, 18.5, { yaw: S }]], t, { headPitch: .3, armL: [.9, -.1], elbowL: 1.6 });
    guards.slice(4, 6).forEach((g, i) => go(g, [[X('n-queen', -.2), TH[0] - 3.2 + i * 6.4, TH[1] + 4.8], [X('n-queen', 4.8), TH[0] - 4.2 + i * 2.6, 13.2, { yaw: S }]], t));
    return;
  }
  { const r = CA.resolve(MO, { x: DX + 1.6, z: DZ - 7, yaw: yawTo(DX + 1.6, DZ - 7, DX, DZ), y: G(DX + 1.6, DZ - 7) }, mordrekAct()(t));
    act(MO, r, t, { ...r.q, headRoll: clamp((r.q.headRoll ?? 0) * .2, -.06, .06) - (r.q.tilt ?? 0) }); }
  // (round 01, second builder, seen at 450.7-456.7: standing 1.5 m before him, between him and the door, a cultist filled
  //  the half of "Let the dark take yours" and his arm and staff were all of "He unlocks the door") behind their lord in
  //  a shallow arc, so that a lens on his face or from his side has nobody between
  cultists.forEach((c, i) => { const [x, z] = CULT_AT[i], r = CA.resolve(c, { x, z, yaw: yawTo(x, z, DX, DZ), y: G(x, z) }, cultActs()[i](t)); act(c, r, t, r.q); });
  // (round 01, second builder: check-film-solids, "ender4 / ender6 go through a block", 460.5-461.4: from the door
  //  straight to their places they walked sideways through the door's obsidian jamb) straight out through the opening
  //  first, then fanning out; the last two stand 2.2 m out, clear of the sill
  const out = (i, lag) => [[OPEN + 1.8 + lag, DX + (i % 2 ? 1.2 : -1.2), DZ - .5], [OPEN + 2.7 + lag, DX + (i % 2 ? 1.2 : -1.2), DZ - 2.5], [OPEN + 4.8 + lag, DX + [-2.4, 2.4, -5, 5, -8, 8][i], DZ - [3.6, 3.6, 2.6, 2.6, 2.2, 2.2][i], { yaw: N }]]; // out of the door, left and right in turn, fanning out to both sides, the later ones in front
  // (round 01, second builder: check-film-motion, "ender1..6 and vexAhl lurch: drop 0.5 m in one frame" at 458-463, as
  //  each walked off the door's obsidian sill, x DX +-5.5, z to DZ - 1.5) the step down eased over 0.7 m past its edge
  const offSill = (fig, keys) => { const p = walk(fig, keys)(t), hi = G(DX, DZ - 1), lo = G(p.x, DZ - 3.2);
    const k = Math.min(clamp((p.z - (DZ - 2.2)) / .7), clamp((DX + 6.2 - Math.abs(p.x - DX)) / .7)); return lo + (hi - lo) * ease(k); };
  enders.slice(0, 6).forEach((e, i) => { if (t > OPEN + 1.8 + i * .6) { go(e, out(i, i * .6), t, { y: offSill(e, out(i, i * .6)) }); if (t < OPEN + 2.05 + i * .6) e.userData.poof = true; } });
  if (t > X('void-take', -2.6)) { const VK = [[X('void-take', -2.6), DX, DZ - .4], [X('void-take', -.3), DX, DZ - 3.6, { yaw: N }]]; go(VL, VK, t, { y: offSill(VL, VK), ...(t > X('void-take', 1.4) ? { armR: [2.6, .25], elbowR: .2 } : {}) }); if (t < X('void-take', -2.35)) VL.userData.poof = true; }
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
// (on the film's frame grid: every time of a fight is a whole number of frames, SWORD_FIGHT.md section 7; the duels at
// the gate, brokenGateDuel.js, put their contacts at these times plus whole frames)
const onFrame = t => Math.round(t * 30) / 30;
const RAM0 = XE('n-no-help', .55), RAM_HITS = [0, 1.3, 2.5, 3.6].map(k => RAM0 + k), BURST = onFrame(RAM0 + 4.7);
const MEL = onFrame(XE('b-go', .2)), NBF = onFrame(X('n-bram-fell')), LAST = NBF;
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
// (build-critic round 02, the user's N-30, 2026-11-28: "the End-Walker army were rushing in the beginning but they are just
// standing there in this scene", over "Vex-Ahl's shadow horde fell upon the walls as Praetorian arrows filled the burning
// sky"; it stood from the end of the charge to W0 + 18 and then crept by a lerp) each runner on a route of his own (cineGait
// route: the gait, phase and stride from the path; BODY_ACTING.md runs): his own start and speed (5.0-6.4 m/s, the
// battle runner's), from the charge straight on to the moat's edge with no stop, the back ranks arriving behind the front
// ones; there the ranks press on the walls and the gate (hordeGait). Clip 13 (from W0 + 18) finds them where it always
// did, massed at the moat 90 + 2.1 m a row back: the two clips stay joined.
const HORDE_LEG = .8, HORDE_ROUTES = new Map(); // (the crowd's End-Walker is 2.3 m tall: ENDER_H below)
const hordeEnd = i => { const row = Math.floor(i / 24); return [hordeX(i) + .25 * Math.sin(i * 1.9), 90 + row * 2.1 + .3 * Math.sin(i * 3.3)]; };
function hordeRoute(i) {
  let r = HORDE_ROUTES.get(i); if (r) return r;
  const row = Math.floor(i / 24), x = hordeX(i), z0 = 132 + row * 2.6, [x1, z1] = hordeEnd(i), sp = 5.0 + 1.4 * ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1, t0 = CHARGE + hordeStart(i);
  HORDE_ROUTES.set(i, r = { f: route([[t0 - 1, x, z0], [t0, x, z0], [t0 + Math.hypot(x1 - x, z1 - z0) / sp, x1, z1]], { leg: HORDE_LEG, accel: .6 }), arrive: t0 + Math.hypot(x1 - x, z1 - z0) / sp });
  return r;
}
function hordeZ(i, t) { return hordeRoute(i).f(t).z; }
const hordeMoving = (i, t) => { const r = hordeRoute(i); return t > r.arrive - 30 && t < r.arrive + .2 && t > CHARGE + hordeStart(i); };
/** A runner of the horde at t, for the crowd: on his route, then pressing at the walls (treading, leaning in, striking
 *  at the wall and the gate by turns, the rank surging on and back), each at his own phase. */
function hordeGait(i, t) {
  try { return hordeGait0(i, t); } catch (e) { warnC('the horde', e); return { x: hordeX(i), z: 100, phase: 0, stride: 0, lean: 0, attack: 0 }; }
}
// (round 02, for the lead's final rebuild: N-30 reopened for clip 13, builder D and the Gemini critic G13-08: after the gate
//  burst the horde beyond it stood in its rows) from the burst each runner goes on, on a route of his own (cineGait route):
//  the ranks close up in a wedge on the moat's bank, the lanes before the bridge onto it, two each side of the ram (its
//  frame is 2 m wide on the bridge till N_ + 12), pressing there, treading and striking, while Bram holds the gate; from a
//  second after he falls (NBF) they stream in through the gate, front first, left and right of the middle where he lies,
//  and on up the avenue between its lamp posts. Each his own start, speed and phase (studies/horde-pour.mjs).
const HORDE_POUR = new Map(), STREAM0 = NBF + 1.0, RAM_HALF = 1.0;
const hordeHash = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
/** a runner pressing where he stands (cx, cz) since ta: treading, the rank surging on and back, a third striking */
const hordePress = (i, t, cx, cz, ta, sw = 0) => { const k = clamp((t - ta) / .6), ph = i * 1.37; return { x: cx, z: cz - .35 * k * (.5 + .5 * Math.sin(t * .9 + ph)), phase: t * 4.2 + ph, stride: .3 * k + sw * (1 - k), lean: .22, attack: i % 3 === 0 ? k * (.5 + .5 * Math.sin(t * 2.6 + ph)) : 0 }; };
function hordePour(i) {
  let p = HORDE_POUR.get(i); if (p) return p;
  const r = hordeRoute(i), row = Math.floor(i / 24), end = r.f(r.arrive + 5), dx = end.x - GX, side = Math.sign(dx) || 1;
  // the wedge: the lanes closed up toward the bridge; those within 3.3 m of its middle go onto it, two lanes each side of the ram
  const lane = Math.abs(hordeLane(i)), bridge = lane <= 2, xw = GX + side * (3.4 + Math.max(0, Math.abs(dx) - 5.85) * .62) + (hordeHash(i, 1) - .5) * .2;
  const xa = bridge ? GX + side * (lane === 1 ? 1.7 : 2.65) + (hordeHash(i, 1) - .5) * .12 : xw;
  const za = bridge ? 80.2 + row * 1.3 + hordeHash(i, 2) * .25 : 84.2 + row * 1.45 + Math.abs(xa - GX) * .04 + hordeHash(i, 2) * .3;
  const a0 = BURST + .15 + row * .12 + hordeHash(i, 3) * .5, from = hordePress(i, a0, end.x, end.z, r.arrive);
  const aEnd = a0 + Math.max(.4, Math.hypot(xa - from.x, za - from.z) / (2.4 + 1.2 * hordeHash(i, 4)));
  const routeA = route([[a0 - 1, from.x, from.z], [a0, from.x, from.z], [aEnd, xa, za]], { leg: HORDE_LEG, accel: .6 });
  // the stream: to the bridge's foot if he is on the bank, across it beside the ram, through the gate, up the avenue
  const xb = bridge ? xa : GX + side * (lane % 2 ? 2.0 : 2.85), xc = GX + side * (1.4 + 2.4 * hordeHash(i, 5));
  const b0 = Math.max(aEnd + .3, STREAM0 + (za - 80.2) / 3.0 + (bridge ? 0 : 1.0 + (Math.abs(xa - GX) - 3.4) * .6) + hordeHash(i, 6) * .2), spB = 4.6 + 1.0 * hordeHash(i, 7);
  const keysB = [[b0 - 1, xa, za], [b0, xa, za]]; let tt = b0, px = xa, pz = za;
  const hop = (x, z) => { tt += Math.hypot(x - px, z - pz) / spB; keysB.push([tt, x, z]); px = x; pz = z; };
  if (!bridge) hop(xb, 84.6);
  hop(xb, 76.0); hop(xc, 60.0 - (b0 - STREAM0) * 2.2);
  HORDE_POUR.set(i, p = { a0, aEnd, routeA, xa, za, b0, bEnd: tt, xe: xc, ze: pz, routeB: route(keysB, { leg: HORDE_LEG, accel: .6 }), bridge });
  return p;
}
function hordeGait0(i, t) {
  const r = hordeRoute(i);
  if (t < r.arrive) { const w = r.f(t); return { x: w.x, z: w.z, phase: w.phase, stride: w.stride, lean: .32 * clamp(w.run ?? (w.stride > .8 ? 1 : 0)), attack: 0 }; }
  const P = t >= BURST ? hordePour(i) : null;
  if (!P || t < P.a0) { const w = r.f(t); return hordePress(i, t, w.x, w.z, r.arrive, w.stride); }
  if (t < P.aEnd) { const w = P.routeA(t); return { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, stride: w.stride, lean: .26, attack: 0 }; }
  if (t < P.b0) return hordePress(i, t, P.xa, P.za, P.aEnd, P.routeA(P.aEnd - .02).stride);
  if (t >= P.bEnd) return { ...hordePress(i, t, P.xe, P.ze, P.bEnd, P.routeB(P.bEnd - .02).stride), attack: 0 }; // (in, up the avenue: treading where he is, as the shots move on)
  const w = P.routeB(t); return { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, stride: w.stride, lean: .32 * clamp(w.run ?? (w.stride > .8 ? 1 : 0)), attack: 0 };
}

// the volleys: from the archers on the wall, rippled release, flights of 1.6-2.1 s; about a third find a body
const ARCHER_X = [-3, -1, 1, 3, 5, 7, 9, 11, 47, 49, 51, 53, 55, 57, 59, 61].map(x => x + .5);
const HERO_KEYS = x => [[CHARGE, x, 132], [CHARGE + RUN_T, x, 100]];
// (the hero's release 0.2 s after Bram's "Loose!", on a frame: a rank looses 0.2-0.5 s after its order, ARCHERY.md 5)
const AX = ARCHER_X[5], AZ = 77.35, HERO_REL = onFrame(LOOSE[0] + .2), E7_KEYS = HERO_KEYS(heroX(HERO_LANES[7]));
// the hero arrow flies at 55 m/s (ARCHERY.md: 50-60) to where the running End-Walker will be when it lands
const HERO_FLIGHT = (() => { let f = .85; for (let k = 0; k < 4; k++) f = Math.hypot(walk(EW[7], E7_KEYS)(HERO_REL + f).z - AZ, heroX(HERO_LANES[7]) - (ARCHER_X[5])) / 55; return f; })();
const E7_DIES = HERO_REL + HERO_FLIGHT;
// the archer's shot's film times, from numbers alone (cineArcherShot.archerShotTimes, CAMERA_SHOTS.md 17): the lens in on
// the draw (4 + 18 + 10 frames to the release), the release again in slow motion, the pull-out, the arrival. E7_DIES is
// the arrival on the siege's clock (the scene's); HERO_TM.hit is the same arrival on the film's (where its sound goes).
const HERO_TM = archerShotTimes({ at: HERO_REL - 32 / 30, distance: HERO_FLIGHT * 55, speed: 55 });
// the wall's rank on Bram's order (ARCHERY.md 5: rankOrder): every archer his own release 0.2-0.5 s after it and his own
// hold, the cycle spread over the seconds the rank is seen before it ("Draw", from W0 - 6.6), never a row in one pose
const RANK_ORD = AR.rankOrder(ARCHER_X.length, { order: LOOSE[0], react: [.2, .5], seed: 5, since: W0 - 6.6 });
const RANK_TM = RANK_ORD.map(o => AR.shotTimes(o.release, o.beats));
const VOLLEYS = [], HORDE_DEAD = new Map(), ARROW_KILLS = [];
{
  let s = 5; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  LOOSE.forEach((L0, k) => {
    for (let j = 0; j < 30; j++) {
      // (the first volley is the rank's on Bram's order, each archer at his own release (RANK_ORD); the hero's place is
      //  his own arrow (the archer's shot below), so that slot is his neighbour's second arrow. rnd() is drawn as before.)
      const ja = k === 0 && j % ARCHER_X.length === 5 ? 6 : j % ARCHER_X.length, r0 = rnd();
      const t0 = k === 0 ? RANK_ORD[ja].release + (j >= ARCHER_X.length || ja !== j % ARCHER_X.length ? 1.1 : 0) : L0 + r0 * .45, x0 = ARCHER_X[ja] + (rnd() - .5) * .4, flight = 1.6 + rnd() * .5, tl = t0 + flight;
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
      VOLLEYS.push({ t0, from: [x0, WALL_TOP + 2.3, 77.6], to, flight, fire: true, hit, k, ja, first: j < ARCHER_X.length && ja === j });
      if (hit !== null) ARROW_KILLS.push({ t: tl, at: to });
    }
  });
  // the hero archer's arrow for the hero in the front row (EW[7]): drawn by itself (HERO_ARROW below)
  const x = heroX(HERO_LANES[7]), tl = E7_DIES;
  const w = walk(EW[7], E7_KEYS)(tl);
  ARROW_KILLS.push({ t: HERO_TM.hit, at: [x, G0 + 1.6, w.z] }); // (its sound on the film's clock: the arrival after the slow motion, CAMERA_SHOTS.md 17)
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

// ------------------------------------------------------------------ the hero archer (ARCHERY.md, CAMERA_SHOTS.md 17)
// The siege's first arrow is the two skills' own shot (build-critic round 01, 12-01: "Draw" showed no draw and the arrow
// flew as a glowing brick): the archer is cineArchery's createArcher (the bow in a fist that turns with it, the string
// from tip to tip through the drawing fingers, the arrow on the string and the bow hand until its frame, a straight bow
// arm), played inside cineArcherShot's archerShot through its `shooter`, as the archery test's Act II plays it
// (archeryMoves.js): the lens goes in while he draws, the release is seen again in slow motion, the lens pulls out to
// where the arrow goes, and it arrives IN End-Walker 7's chest (bodyBox, its point 0.1 m in) with a 3-frame hit-stop; he
// goes down on the hit frame. The slow motion is the siege's clock (heroClock, read by `wrapped`): the scene is taken back
// to the release at the first cut and runs at 1/18-1/12; at the cut after the arrival it is given back (the seconds the
// slow motion took go by in that cut, as the finisher's do), so nothing later in the siege moves. After it he looses with
// the volleys (archer.shots at LOOSE[1..5], into the ground before the horde).
const HERO_TO = (() => { const w = walk(EW[7], E7_KEYS)(E7_DIES); return v(heroX(HERO_LANES[7]), G0 + 1.55, w.z - .15); })();
if (ARCHER.props.bow) { ARCHER.props.bow.parent?.remove(ARCHER.props.bow); delete ARCHER.props.bow; } // (createArcher makes the bow that is drawn)
let HERO_T = 0, FILM_T = 0; // the film time of the frame being drawn (the siege poses on its own clock; the streak reads the film's rate)
// (guarded: these lines were written while no page could be loaded to try them, build-critic round 01. If anything of the
//  archer's shot throws, it is reported on the console and the film plays without it (heroOK below) instead of not loading.)
let HK = null, heroBody = null;
try {
  HK = AR.createArcher(ARCHER, { hand: 'L', root: scene, cheek: .045, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, back, ...rest } = q; D.act(ARCHER, { x, z, yaw, phase, stride, run, back }, HERO_T, rest); } });
  /** side-on on his mark on the wall, the feet a shoulder apart on the line of fire, a breath on top (archeryMoves.js standBody) */
  const R0 = CA.resolve(ARCHER, { x: AX, z: AZ, yaw: Math.atan2(HERO_TO.z - AZ, -(HERO_TO.x - AX)), y: WALL_TOP }, { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] });
  heroBody = s => ({ ...R0.q, x: R0.x, z: R0.z, yaw: R0.yaw, y: WALL_TOP, lean: .012 * Math.sin(s * 1.7 + 3), tilt: .012 * Math.sin(s * 1.3 + 6.3), spine: -.012 * Math.sin(s * 2.3 + 9.9) });
} catch (e) { console.error('[clips 9-12] the hero archer (createArcher) could not be made:', e); }
/** End-Walker 7 at the siege's time s: running in the front row, then struck down where the arrow finds him (false: gone) */
function poseE7(s) {
  const e = EW[7], x = heroX(HERO_LANES[7]);
  if (s <= E7_DIES) { go(e, E7_KEYS, s); return true; }
  const u = s - E7_DIES; if (u >= 1.4) return false;
  still(e, x, walk(e, E7_KEYS)(E7_DIES).z + .3 * Math.min(1, u * 4), N, s, { ...BAT.fatePose({ kind: 'dead', u }), skid: true });
  if (u > 1.2) e.userData.poof = true;
  return true;
}
// (made on first use: End-Walker 7's fall reads the battle table, BAT, below)
let HSEQ = null, HVOL = null;
const heroSeq = () => HSEQ ??= (() => {
  poseE7(E7_DIES - 1 / 30); EW[7].updateMatrixWorld(true); // he is read where he is when he is struck
  const depth = EW[7].spec?.torso?.size?.[2] ?? .3, aim = EW[7].chest.localToWorld(v(.04, .3, -depth / 2 - .03));
  // (the pull-out's wide 30 degrees toward the archer's end of the line and the arrival's lens 40 degrees round to his
  //  side, a little further off: with the defaults both stood inside the running horde (the no-browser study,
  //  builder-09-12/tools/study.mjs: the wide at x 9.8 z 115.8 in its left flank, the arrival in its front row); the
  //  archer at 0.35 of the slow-motion wide's height, not 0.62: the shot goes 16 degrees down off the wall and the
  //  level lens lost the arrow out of the bottom of the picture 20 frames into the slow motion)
  const seq = archerShot({ archer: ARCHER, base: { x: AX, z: AZ }, target: EW[7], aim, times: HERO_TM, side: 1, size: .35, wide: { side: 30 }, hit: { side: 40, size: .75 },
    shooter: HK.shooter({ body: heroBody, stick: { ...AR.bodyBox(EW[7], 'chest', { armour: .03 }), poseAt: s => poseE7(s), sink: .1 }, sink: .14, clear: .3 }) });
  seq.loose.shots.solveAll();
  return seq;
})();
const heroVolleys = () => HVOL ??= (() => {
  // (from the third volley: the second is loosed inside the seconds the archer's shot gives back at its last cut)
  const q = HK.shots(LOOSE.slice(2, 6).map((L, i) => ({ release: AR.releaseAt(L + .27), target: [GX - 7 + 4.5 * i, G0, 95 - .8 * i], speed: 52, bodyAt: heroBody, name: `the hero archer, volley ${i + 3}` })));
  AR.solveShots([q]);
  return q;
})();
/** Is the archer's shot built (made once, on first use)? false: it threw, and the siege plays without it */
let HERO_OK = null;
const heroOK = () => HERO_OK ??= (() => { if (!HK) return false; try { heroSeq(); heroVolleys(); return true; } catch (e) { console.error("[clips 9-12] the archer's shot (archerShot) could not be built; the siege plays without it:", e); return false; } })();
// (build-critic round 02, the user's N-22: "take a look at how skeleton hold bow in Minecraft. All archers are holding the
// bow in the wrong way"; 12-03: the rank's bows stood at their sides in the hands of men meant to be drawing) the hero's
// five neighbours on the wall are archers of the archery kit (ARCHERY.md section 5: the front of a rank as createArcher
// figures, the rest the crowd): side-on on their marks, each looses the arrows of the volleys that were his (the
// first on Bram's order at rankOrder's own release and hold, then one in each volley), on the volley's own arc and time
// (flightArc's `time`), so the kills the volleys make are the same; between shots the bow stands in the bow hand.
const RANK_NEAR = [2, 3, 4, 6, 7];
let RANK_OK = false, RANK_K = [];
try {
  RANK_K = RANK_C.map((fig, n) => {
    const ja = RANK_NEAR[n], x = ARCHER_X[ja], to = [x + 1.5, 104];
    const arch = AR.createArcher(fig, { hand: 'L', root: scene, cheek: .045, pose: q => { const { x: qx, z, yaw, phase = 0, stride = 0, run, back, ...rest } = q; D.act(fig, { x: qx, z, yaw, phase, stride, run, back }, HERO_T, rest); } });
    const R0 = CA.resolve(fig, { x, z: AZ, yaw: Math.atan2(to[1] - AZ, -(to[0] - x)), y: WALL_TOP }, { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] });
    const body = s2 => ({ ...R0.q, x: R0.x, z: R0.z, yaw: R0.yaw, y: WALL_TOP, lean: .012 * Math.sin(s2 * 1.7 + n * 2.1), tilt: .012 * Math.sin(s2 * 1.3 + n), spine: -.012 * Math.sin(s2 * 2.3 + n * 3.3) });
    const mine = VOLLEYS.filter(a => a.first && a.ja === ja && a.k < 6).sort((a, b) => a.t0 - b.t0);
    const seq = arch.shots(mine.map((a, m) => ({ release: AR.releaseAt(a.t0), target: a.hit !== null ? [a.to[0], G0, a.to[2] + .5] : a.to, time: a.flight, bodyAt: body, beats: m === 0 ? RANK_ORD[ja].beats : { hold: 8 + 3 * n }, name: 'rank archer ' + ja + ', volley ' + (a.k + 1) })));
    return { fig, arch, body, seq, mine };
  });
  AR.solveShots(RANK_K.map(r => r.seq));
  for (const r of RANK_K) for (const a of r.mine) a.kit = true;
  RANK_OK = true;
} catch (e) { console.error('[clips 9-12] the rank archers (createArcher) could not be made; the crowd draws them:', e); RANK_K = []; RANK_OK = false; }
/** The rank archers at the siege's time t (in the shots that show the wall: posed; elsewhere their arrows only). */
function directRank(t, on) { for (const r of RANK_K) { if (on) r.seq.at(t, r.body(t)); else { r.fig.visible = false; r.seq.arrowsAt(t); } } }
/** The siege's clock through the archer's shot: the film's outside it */
const heroClock = t => (t >= HERO_TM.at && t < HERO_TM.end && heroOK() ? heroSeq().clock(t) : t);
function directArcher(t) {
  const on = t < BRAM_DOWN + 30;
  ARCHER.visible = on; if (!on) { HSEQ?.loose.shots.hideArrows(); HVOL?.hideArrows(); return; }
  if (!heroOK()) { still(ARCHER, AX, AZ, yawTo(AX, AZ, HERO_TO.x, HERO_TO.z), t, { y: WALL_TOP }); return; }
  HERO_T = t;
  const seq = heroSeq(), vol = heroVolleys();
  if (t < HERO_REL + 1) {
    seq.direct(t, FILM_T >= HERO_TM.at && FILM_T < HERO_TM.hit ? seq.warp.rate(FILM_T) : 1); vol.arrowsAt(t);
    // (behind the arrow, its streak would lie back through the lens: a bar across the picture)
    if (FILM_T >= HERO_TM.slowEnd && FILM_T < HERO_TM.cutToHit && seq.streak) seq.streak.visible = false;
  }
  else { vol.at(t, heroBody(t)); seq.loose.shots.arrowsAt(t); }
  if (t > HERO_TM.anchor - .3 && t < HERO_REL) ARCHER.userData.faceOverride = { ...(EXPRESSIONS.strain ?? {}), gazeX: 0, gazeY: -.2 };
  if (RANK_OK) try { directRank(t, true); } catch (e) { warnC('rank archers', e); }
}

// ------------------------------------------------------------------ the melee, as data (brokenBattle.js)
const [g0, g1, g2, g3, g4, g5, g6] = guards;
// (build-critic round 01, 13-01) two of the guards' pairs on the sword-fight kit (brokenGatePairs.js): g3 v End-Walker 3
// and g6 v End-Walker 5. Their contacts on the frame grid, for the battle table's rows below (sounds, sparks, the lens)
// and for the pairs themselves; after his man is down each End-Walker blinks to the gate for Vex-Ahl.
const PAIRS = { B_, M_, e3In: B_ + .3, clash: B_ + 1.4, over3: B_ + 6.2, e5In: B_ + 1.4, cut6: B_ + 3.6333, kill6: M_ + 1.5, out3: M_ + 2.9, in3: M_ + 3.7, out5: M_ + 2.7, in5: M_ + 3.9 };
const PT = gatePairTimes(PAIRS);
// The blows, to the sword rules (film/guides/SWORD_FIGHT.md, the user's review of 2026-11-27, and film/README.md
// guideline 12): a sword fight is SWINGS (chop: from over the head; slash: across; sweep: back across) that land on the
// other man's blade (parry) or shield (block), or that he ducks out of (dodge); a thrust is rare (3 in 46 blade blows)
// and never at a shield. A blade that reaches a regular soldier puts him DOWN WHERE HE STANDS (kill: he falls on the
// spot and fights no more); a blade throws nobody. Only a shove or a bash (an End-Walker's arm, a shield) or a heavy
// blow on a shield throws a man (launch). Bram alone, set up by the story as the gate's hero, is thrown and rises.
// on: what the blow meets (for the audit of what swords do and the camera's fightTier: no frozen frame on steel).
const BLOWS = [
  // on the wall: EW[6] bashed off into the moat; EW[9]'s blow ducked, then cut down where he stands
  { t: W0 + 4.0, by: EW[6], to: G7, move: 'chop', res: 'block', on: 'board' },
  { t: W0 + 4.7, by: G7, to: EW[6], move: 'bash', res: 'launch', kb: 2, h: 1.2, wall: true, on: 'body' },
  { t: W0 + 7.3, by: G8, to: EW[9], move: 'slash', res: 'parry', on: 'blade' },
  { t: W0 + 7.3 + 12 / 30, by: EW[9], to: G8, move: 'slash', res: 'dodge', on: 'air' },
  { t: W0 + 7.3 + 21 / 30, by: G8, to: EW[9], move: 'slash', res: 'kill', on: 'body' },
  // the gate bursts: the End-Walkers come through it shoving; two of the braced rank are thrown back by it
  { t: B_ + .75, by: EW[0], to: g0, move: 'chop', res: 'block', on: 'board' },
  { t: B_ + .75, by: EW[1], to: g1, move: 'bash', res: 'launch', kb: 3.0, h: 1.2, side: -.32, on: 'body' },
  { t: B_ + .78, by: EW[2], to: g2, move: 'bash', res: 'launch', kb: 3.0, h: 1.2, side: .32, on: 'body' },
  // g0 v E0: a cut on his blade, a cut on the shield, an overhead he ducks, an overhead on the blade, the cut that ends it
  { t: B_ + 1.7, by: g0, to: EW[0], move: 'slash', res: 'parry', on: 'blade' },
  { t: B_ + 2.5, by: EW[0], to: g0, move: 'slash', res: 'block', on: 'board' },
  { t: B_ + 3.3, by: g0, to: EW[0], move: 'chop', res: 'dodge', on: 'air' },
  { t: B_ + 4.1, by: EW[0], to: g0, move: 'chop', res: 'parry', on: 'blade' },
  { t: B_ + 5.0, by: g0, to: EW[0], move: 'slash', res: 'kill', on: 'body' },
  // g3 v E3 (build-critic round 01, 13-01: on the sword-fight kit, brokenGatePairs.js): the clash run, three cuts on
  // three parries 7 frames apart; his overhead on the high blade, a bind, borne down; his rising cut through g3
  { t: PT.c1, by: EW[3], to: g3, move: 'chop', res: 'parry', on: 'blade' },
  { t: PT.c2, by: g3, to: EW[3], move: 'slash', res: 'parry', on: 'blade' },
  { t: PT.c3, by: EW[3], to: g3, move: 'sweep', res: 'parry', on: 'blade' },
  { t: PT.c4, by: EW[3], to: g3, move: 'overhead', res: 'parry', on: 'blade', weight: 3 },
  { t: PT.c5, by: EW[3], to: g3, move: 'slash', res: 'kill', on: 'body' },
  // g4 v E1: the bash drives E1 back; E1's overhead cuts g4 down
  { t: B_ + 2.0, by: EW[1], to: g4, move: 'chop', res: 'block', on: 'board' },
  { t: B_ + 2.9, by: g4, to: EW[1], move: 'slash', res: 'parry', on: 'blade' },
  { t: B_ + 3.8, by: EW[1], to: g4, move: 'slash', res: 'dodge', on: 'air' },
  { t: B_ + 4.7, by: g4, to: EW[1], move: 'bash', res: 'hit', on: 'body' },
  { t: B_ + 5.6, by: EW[1], to: g4, move: 'chop', res: 'kill', on: 'body' },
  // g5 v E2: g5 cuts E2 down
  { t: B_ + 2.05, by: EW[2], to: g5, move: 'slash', res: 'block', on: 'board' },
  { t: B_ + 2.95, by: g5, to: EW[2], move: 'slash', res: 'parry', on: 'blade' },
  { t: B_ + 3.85, by: EW[2], to: g5, move: 'chop', res: 'dodge', on: 'air' },
  { t: B_ + 4.75, by: g5, to: EW[2], move: 'slash', res: 'kill', on: 'body' },
  // g6 v E5 (13-01, on the kit): g6's level cut, leant out of; the kick throws g6 (a kick is what moves a man: 'hit',
  // not 'launch', so the battle table throws nobody); g6 up again, his diagonal on E5's blade, E5's diagonal through him
  { t: PT.p1, by: g6, to: EW[5], move: 'slash', res: 'dodge', on: 'air' },
  { t: PT.p2, by: EW[5], to: g6, move: 'bash', res: 'hit', on: 'body', weight: 3 },
  { t: PT.p3, by: g6, to: EW[5], move: 'slash', res: 'parry', on: 'blade' },
  { t: PT.p4, by: EW[5], to: g6, move: 'chop', res: 'kill', on: 'body' },
  // Bram v E4 (he shouts "Run!" between the two exchanges), then v E1 (13-17: exchanges of contacts 9-14 frames apart,
  // brokenGateDuel.js; each time here is the duel's own contact frame)
  { t: B_ + 2.1333, by: EW[4], to: BR, move: 'chop', res: 'block', on: 'board' },
  { t: B_ + 2.6, by: BR, to: EW[4], move: 'slash', res: 'parry', on: 'blade' },
  { t: B_ + 3.0, by: BR, to: EW[4], move: 'bash', res: 'hit', on: 'body' },
  { t: B_ + 7.3333, by: EW[4], to: BR, move: 'chop', res: 'block', on: 'board' },
  { t: B_ + 7.6667, by: EW[4], to: BR, move: 'slash', res: 'dodge', on: 'air' },
  { t: B_ + 7.9667, by: BR, to: EW[4], move: 'slash', res: 'kill', on: 'body' },
  { t: M_ + 2.0333, by: EW[1], to: BR, move: 'slash', res: 'parry', on: 'blade' },
  { t: M_ + 2.4333, by: BR, to: EW[1], move: 'chop', res: 'kill', on: 'body' },
  // Vex-Ahl's one great sweep: on g0's shield, which throws him (a heavy blow on a board), and on into g5, who goes
  // down where he stands; then Bram alone: his shield shattered, his counter caught on Vex-Ahl's blade in sparks, a
  // shove that throws him, the hero up again, two cuts on the blade, and the thrust that ends it (the blow that decides)
  { t: M_ + 6.0, by: VL, to: g0, move: 'sweep', res: 'launch', kb: 3.0, h: 1.3, side: -.3, on: 'board', weight: 3 },
  { t: M_ + 6.06, by: VL, to: g5, move: 'sweep', res: 'kill', on: 'body', silent: true },
  { t: M_ + 7.6, by: VL, to: BR, move: 'overhead', res: 'shatter', on: 'board', weight: 3 },
  { t: M_ + 8.9, by: BR, to: VL, move: 'slash', res: 'parry', on: 'blade' },
  { t: M_ + 9.9, by: VL, to: BR, move: 'bash', res: 'launch', kb: 2.8, h: 1.2, side: .1, rise: 1.5, on: 'body', hero: true },
  { t: N_ + 3.4, by: BR, to: VL, move: 'chop', res: 'parry', on: 'blade', ...(CAM_V2 ? { hold: .45 } : {}) },
  { t: N_ + 4.5, by: BR, to: VL, move: 'slash', res: 'parry', on: 'blade', ...(CAM_V2 ? { hold: .48 } : {}) },
  { t: N_ + 5.8, by: VL, to: BR, move: 'thrust', res: 'kill', on: 'body', finisher: true },
].map(b => ({ ...b, by: b.by.name, to: b.to.name }));
const BAT = createBattle(BLOWS);
const ACT = Object.fromEntries(cast.map(a => [a.name, a]));
// Bram's three fights (with E4, E1 and Vex-Ahl) on the sword-fight kit, blow by blow (brokenGateDuel.js; the blows
// above give their times, sounds, sparks and camera impacts; the duel poses the four bodies while it owns them)
// (built only where it is shown: the whole film, the cold open, or a clip over the siege; it takes some seconds)
const SIEGE_SHOWN = !CLIP || CLIP.from < (story.coldOpen?.length ?? 0) || (CLIP.to > BRAM_DOWN && CLIP.from < N_ + 14);
const GD = (() => { if (!(RIG_V2 && SIEGE_SHOWN)) return null; try { return createGateDuel({ bram: BR, e4: EW[4], e1: EW[1], vl: VL }, {
  GY: G(GX, 74), pose: (fig, w, t, q) => D.act(fig, w, t, q), GX, look: null, // (13-02, method changed after job 3: the face script already turns his eyes and head to the emperor for "Majesty, run!" (to: emperor, the head 60%); this second look stacked on it turned his block head up and round until it read as tilted, 545.1-545.7)
  times: { B_, M_, N_, BRAM_DOWN, B_GO0: X('b-go', -.2), B_GO1: X('b-go', 1.3) }, // (he looks up at the emperor for "Majesty, run!", then back at E4 for "I'll hold the gate!")
}); } catch (e) { console.error('[clips 13-16] the gate duel (brokenGateDuel.js) could not be built; the battle table poses Bram:', e); return null; } })();
// (13-01) the two pairs of guards on the kit; the other guards' pairs stay on the battle table, behind and soft
// (guarded: written in round 01 while the page could not be tried; if it throws, the console says so and those four
//  fighters stay on the battle table instead of the page not loading for every clip)
const GP = (() => { if (!GD) return null; try { return createGatePairs({ g3, e3: EW[3], g6, e5: EW[5] }, { GY: G(GX, 74), pose: (fig, w, t, q) => D.act(fig, w, t, q), GX, times: PAIRS }); } catch (e) { console.error('[clips 13-16] the gate pairs (brokenGatePairs.js) could not be built; the battle table poses them:', e); return null; } })();
// (clips 9-12, round 02, 12-01: the wall's second fight on the sword kit, as the gate's pairs are: brokenWallPair.js; the
//  blows' three rows above carry its times. Guarded: if it throws, the console says so and the battle table poses them)
const WP = (() => { if (!(RIG_V2 && (!CLIP || CLIP.from < (story.coldOpen?.length ?? 0) || (CLIP.to > W0 + 6 && CLIP.from < W0 + 40)))) return null; try { return createWallPair({ g: G8, e: EW[9] }, { GY: WALL_TOP, pose: (fig, w, t, q) => D.act(fig, w, t, q), times: { T0: W0 + 6.4, P1: W0 + 7.3, axis: [.98, .196], walker: { x: 43.3, z: 77.05 }, fallDir: [1, -.15], armsIn: .35 } }); } catch (e) { console.error('[clips 9-12] the wall pair (brokenWallPair.js) could not be built; the battle table poses them:', e); return null; } })();
const kitOwns = (a, t) => !!(GD?.owns(a, t) || GP?.owns(a, t) || WP?.owns(a, t));
// (round 01, check-film-camera 15:43: the kit's kills held their contact 1 frame) a blade in a body that is not the blow
// that decides holds the two bodies 2-3 frames and catches up (CAMERA_SHOTS.md, fightTier: "as impactTier"); steel, a
// board, a dodge, the kick and the finisher do not stop. One clock for each module, so a duel's stop does not hold the pairs.
// (build-critic round 02, 13-B: checkBlows measured all four kills "held-in-body", 30-42 degrees on in 4 frames where a cut
// goes through 90-180: the 2-3 frame stop froze each blade in the body, and the catch-up carried it on late. As played
// with no stop they go on 127-133 degrees (tools/study.mjs). SWORD_FIGHT.md R5 and R10: a cut on a body goes through, no
// frozen frame, the blow that decides in slow motion.) No stop on the kit's kills: the clocks stay for a declared stop.
const kitStop = list => { try { return hitStop((list ?? []).filter(i => i.res === 'kill' && !i.finisher && i.stop > 0), { tier: fightTier }); } catch (e) { console.error('[clips 13-16] the kit’s hit-stop:', e); return t => t; } };
const GD_STOP = kitStop(GD?.impacts), GP_STOP = kitStop(GP?.impacts);

// each fighter's plan: segments in time order. hold: stand and fight at `at` (facing `foe`, an actor or a point);
// move: walk or run along `keys` with the gait; ram: push the ram at an offset from it; blink: an End-Walker's jump
// (a hold that starts somewhere else, with the flash). `at: 'rest'` = wherever the last segment left the fighter.
// (13-01: g3 and g6, whose fights are on the kit, braced where their fights will be: room for a two-shot of each pair)
// (and the battle table's three pairs further back, out of the two-shots' way: REVIEW-13-16, the melee plan, 'spread the
// pairs fanwise inside the gate, 3-4 m apart ... the others further back'; their End-Walkers blink to them)
const SW = { g0: [GX - 2.8, 70.0], g1: [GX - .8, 73.4], g2: [GX + .8, 73.4], g3: [GX + 3.5, 71.4], g4: [GX + 1.6, 67.6], g5: [GX + 3.6, 67.6], g6: [GX - 1.0, 65.0] };
const GATE = [GX, 80];
const hold = (t0, at, foe, o = {}) => ({ t0, at, foe, ...o });
const move = (t0, keys, o = {}) => ({ t0, keys, ...o });
const VL_IN = M_ + 4.4;
// The blow that decides, in slow motion (CAMERA_SHOTS.md: fightTier, finisherSlowMo; SWORD_FIGHT.md R10): from the frame
// after Vex-Ahl's thrust, 15 film frames at a fifth of the speed, never frozen; then the cut to "He fell", on which the
// scene's clock catches the film's again (the 12 frames the slow stretch lost go by in the cut: the film's length and
// its voices are unchanged). Everything in the siege is posed by this clock; the lens and the cut list stay on the film's.
const SLOW0 = N_ + 5.8 + 1 / 30, SLOW1 = SLOW0 + 15 / 30;
const SLOW = timeRamp([{ t: SLOW0, rate: 1 / 5, cut: true }, { t: SLOW1, rate: 1, cut: true, back: -(SLOW1 - SLOW0) * (1 - 1 / 5) }]);
// (build-critic round 02, 14-D: the emperor's death, the blow that ends the Old Court, played at full speed) in slow motion as the
// siege's finisher is (CAMERA_SHOTS S17, finisherSlowMo's numbers: from the frame after the contact, 15 film frames at a
// fifth), the clock given back at the cut to "The Old Court dies"
const KSLOW0 = CROWN_FALL + 1 / 30, KSLOW1 = KSLOW0 + 15 / 30;
const KSLOW = timeRamp([{ t: KSLOW0, rate: 1 / 5, cut: true }, { t: KSLOW1, rate: 1, cut: true, back: -(KSLOW1 - KSLOW0) * (1 - 1 / 5) }]);
const PLAN = {
  [g0.name]: [hold(-1e9, SW.g0, GATE, { brace: true }), hold(B_ + .3, SW.g0, EW[0]), hold(B_ + 5.6, 'rest', GATE),
    move(M_ + 4.1, [[M_ + 4.1, 'rest'], [M_ + 5.6, GX - 1.15, 74.7]], { run: true }), hold(M_ + 5.6, [GX - 1.15, 74.7], VL)],
  [g1.name]: [hold(-1e9, SW.g1, GATE, { brace: true }), hold(B_ + .3, SW.g1, EW[1])],
  [g2.name]: [hold(-1e9, SW.g2, GATE, { brace: true }), hold(B_ + .3, SW.g2, EW[2])],
  [g3.name]: [hold(-1e9, SW.g3, GATE, { brace: true }), hold(B_ + .3, SW.g3, EW[3])],
  [g4.name]: [hold(-1e9, SW.g4, GATE, { brace: true }), hold(B_ + 1.4, SW.g4, EW[1])],
  [g5.name]: [hold(-1e9, SW.g5, GATE, { brace: true }), hold(B_ + 1.4, SW.g5, EW[2]), hold(B_ + 5.4, 'rest', GATE),
    move(M_ + 3.5, [[M_ + 3.5, 'rest'], [M_ + 5.65, GX + 1.15, 74.7]], { run: true }), hold(M_ + 5.65, [GX + 1.15, 74.7], VL)],
  [g6.name]: [hold(-1e9, SW.g6, GATE, { brace: true }), hold(B_ + 1.8, SW.g6, EW[5]), hold(B_ + 6.4, 'rest', EW[3])],
  [BR.name]: [hold(-1e9, [GX, 71.0], GATE, { brace: true }), move(B_ + .9, [[B_ + .9, GX, 71.0], [B_ + 1.7, GX, 72.4]]), hold(B_ + 1.7, [GX, 72.4], EW[4]),
    hold(B_ + 7.1, 'rest', EW[1]), hold(M_ + 2.4, 'rest', GATE),
    move(M_ + 6.3, [[M_ + 6.3, 'rest'], [M_ + 7.0, GX, 74.8]], { run: true }), hold(M_ + 7.0, [GX, 74.8], VL),
    move(M_ + 8.25, [[M_ + 8.25, 'rest'], [M_ + 8.55, GX, 74.35]]), hold(M_ + 8.55, [GX, 74.35], VL),
    move(N_ + 1.2, [[N_ + 1.2, 'rest'], [N_ + 2.7, GX + .1, 75.0]], { run: true }), hold(N_ + 2.7, [GX + .1, 75.0], VL)],
  [VL.name]: CAM_V2
    ? [hold(VL_IN, [GX, 78.6], [GX, 70], { blink: true }), move(VL_IN + .35, [[VL_IN + .35, GX, 78.6], [VL_IN + 1.2, GX, 76.4]]), hold(VL_IN + 1.2, [GX, 76.4], BR)]
    : [hold(VL_IN, [GX, 78.6], [GX, 70], { blink: true }), move(VL_IN + .5, [[VL_IN + .5, GX, 78.6], [VL_IN + 1.7, GX, 76.4]]), hold(VL_IN + 1.7, [GX, 76.4], BR)],
  [EW[0].name]: [{ t0: -1e9, ram: [-1.3, -.9] }, hold(B_ + .3, [GX - 2.8, 71.5], g0, { blink: true })],
  [EW[1].name]: [{ t0: -1e9, ram: [1.3, -.9] }, hold(B_ + .3, [GX - .8, 74.9], g1, { blink: true }),
    hold(B_ + 1.6, [GX + 1.6, 69.1], g4, { blink: true }),
    move(B_ + 6.4, [[B_ + 6.4, 'rest'], [B_ + 7.2, GX - .85, 73.8]]), hold(B_ + 7.2, [GX - .85, 73.8], BR)],
  [EW[2].name]: [{ t0: -1e9, ram: [-1.3, 1.3] }, hold(B_ + .3, [GX + .8, 74.9], g2, { blink: true }),
    hold(B_ + 1.6, [GX + 3.6, 69.1], g5, { blink: true })],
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
// (12-08, round 01, second builder: check-film-solids, "ender10 goes through a block at 42,14,78", 490.5-490.7 and
//  492.15-493.9, the critic's "legs inside a merlon" at 492.9) he blinks onto the wall walk, 0.4 m in from the parapet's
//  row, not into the embrasure between two merlons (he is cut down where he stands; EW[6], thrown off over the parapet,
//  keeps his place in the embrasure)
PLAN[EW[9].name] = [hold(W0 + 6.4, [41.5, 77.75], G8, { y: WALL_TOP, blink: true })];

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
      // (clips 9-12, round 02, 12-01: he fell as a rigid Y and through the wall's face) out over the parapet before he drops
      // below its top (2.6 m/s out: past the face at z 79 by 0.65 s, when he is back at the walk's height), and as a body
      // that flails as it falls (body-acting's fall), tipping over backwards, away from the wall (he faces in, at the guard),
      // not one held shape
      const T0 = 1.82, uu = Math.min(u, T0), FALL = (WALL_FALLS[name] ??= CA.posesFor(ACT[name]).fall);
      return { x: bx, z: bz + 2.6 * uu, y: WALL_TOP + 3.2 * uu - 4.9 * uu * uu, yaw: y0, q: { ...FALL, fly: -1.1 * Math.min(1, u / 1.1), airborne: true, skid: true }, s, k, st, L, sunk: u > T0 - .05, splash: L.t + T0 };
    }
    const [back, side, h] = BAT.launchOffset(L, u);
    x = bx - f0[0] * back + r0[0] * side; z = bz - f0[1] * back + r0[1] * side; up = h; yaw = y0;
  }
  return { x, z, up, yaw, st, s, k, L };
}

const WALL_FALLS = {}; // (round 02, 12-01: the body-acting fall of each figure thrown off the wall)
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

// (build-critic round 02, 13-F / G13-05: the battle table's dead in the gate lay on their backs with both arms, swords and
// shields straight up at the sky) a body that a blade put down lies as body-acting's collapse lays one on its back
// (cineActing.js collapse BACK): the arms out on the ground, the sword and the board with them
const DEAD_FLAT = { armL: [-.25, -.9], elbowL: .35, armR: [-.2, .8], elbowR: .5, legL: .08, legR: -.05, kneeL: .12, kneeR: .3, headPitch: .12 };
// (build-critic round 02, 13-G: the ram's crew walked beside the beam with one hand on it and the other arm straight out in the
// air, "like sleepwalkers") a second hold on the log for each man, 0.45 m further back along it, for his other hand (the
// set's grips are one a man, RIG_ANIMATION.md section 4; these are added beside them on the swinging log)
let RAM_G2 = null;
const RAM_GRIPS2 = () => RAM_G2 ??= (RAM.userData.grips ?? []).map(g => { const o = new T.Object3D(); o.position.set(g.position.x, g.position.y, g.position.z + .45); g.parent.add(o); return o; });
/** Pose every fighter of the siege at time t (tf: the time the bodies are frozen at, for the hit-stop). */
function directMelee(t, tf) {
  const ramCrewIdx = Object.fromEntries(EW.slice(0, 6).map((e, i) => [e.name, i]));
  for (const name of Object.keys(PLAN)) {
    const k = segAt(name, t); if (k < 0) continue;
    if (name === BR.name && t < BRAM_DOWN) continue; // still on the wall
    const a = ACT[name], s = PLAN[name][k];
    if (kitOwns(a, t)) continue; // in one of Bram's duels or the two pairs on the kit: posed by them (directSiege)
    if (s.keys) { go(a, resolveKeys(name, k), t); continue; }
    if (s.ram) {
      if (t < RAM0 - 4.2) continue;
      if (RIG_V2 && a.props?.sword) a.props.sword.visible = false; // bare IK hands grip ram log pegs
      const [x, z] = basePos(name, t, k), sw = ramSwing(t), heave = t > RAM0 - .5;
      if (t < RAM0 - .4) { go(a, [[RAM0 - 4, x, 97 + s.ram[1]], [RAM0 - .4, x, 81.05 + s.ram[1]]], t, { armL: [1.4, .1], armR: [1.4, -.1], elbowL: .6, elbowR: .6, lean: .3 }); continue; }
      const idx = ramCrewIdx[name];
      const grip = RIG_V2 && RAM.userData.grips?.[idx];
      const grip2 = RIG_V2 && RAM_GRIPS2()?.[idx];
      const ik = grip ? (s.ram[0] < 0 ? { ikR: grip, poleR: [.35, -.35, .85], wristR: [-.35, 0, .15], shrugR: .05 * Math.max(0, -sw), ...(grip2 ? { ikL: grip2, poleL: [-.35, -.35, .85], wristL: [-.35, 0, -.15] } : {}) } : { ikL: grip, poleL: [-.35, -.35, .85], wristL: [-.35, 0, -.15], shrugL: .05 * Math.max(0, -sw), ...(grip2 ? { ikR: grip2, poleR: [.35, -.35, .85], wristR: [-.35, 0, .15] } : {}) }) : {};
      still(a, x, z - sw * .45, N, t, { armL: [1.45, .05], armR: [1.45, -.05], elbowL: .5 - sw * .3, elbowR: .5 - sw * .3, lean: heave ? .25 - sw * .45 : .25, legL: .45, kneeL: .4, legR: -.4, crouch: .12, shuffle: true, autoShrug: RIG_V2, ...ik });
      continue;
    }
    const tb = CAM_V2 ? bodyTime(name, t) : tf;
    const P = fighterPlace(name, tb, k);
    if (P.sunk) continue; // under the water
    let q = rigBattlePose(a, { ...P.st.pose, shuffle: true }, P.st, tb);
    const fate = BAT.fatePose(P.st.fate, { crumple: name.startsWith('ender') });
    if (P.L?.wall) q = P.q;
    else if (fate) q = { ...q, ...fate, ...(P.st.fate.kind === 'dead' && fate.lie === 'back' && t > B_ ? DEAD_FLAT : {}) }; // (round 02, 13-F / G13-05: the gate's dead lay with both arms and swords straight up)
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

// Bram's order on the wall (made on first use): the archery test's captain (archeryMoves.js), fitted to Bram by the
// body-acting calls: an idle that lives, "the arm up" (5 frames of wind-up, 5 of strike, held with the elbow's give) on
// the war horn, and "Loose!" (4 + 1 + 4 frames) down at the horde, its contact on LOOSE[0]
let BRAM_ORDER = null;
const bramOrder = () => BRAM_ORDER ??= (() => {
  const P = CA.posesFor(BR), add = CA.addPose, F = 1 / 30, T_UP = onFrame(HORN + .55), T_ORD = onFrame(LOOSE[0]);
  const UP = CA.pointArm(BR, add(P.heroStand, { lean: -.06, headPitch: .1 }), [.2, 1, .1], { side: 'R', via: 'side' });
  const DOWN = CA.pointArm(BR, add(P.heroStand, { lean: .14 }), [.06, -.3, 1], { side: 'R' });
  return CA.act(BR, { base: CA.idle(11, { base: P.heroStand, kinds: ['chinUp', 'glance'], period: 1.6 }), beats: [
    { name: 'the arm up', at: T_UP, wind: add(P.heroStand, { lean: .1, hips: [0, 0, .04] }), hit: UP, anticipation: 5, top: 0, strike: 5, hold: Math.round((T_ORD - T_UP) / F) - 12, settle: 2, over: .05, give: .2, then: UP, show: false },
    { name: 'loose!', at: T_ORD, wind: add(UP, { lean: -.1, spine: -.06 }), hit: DOWN, anticipation: 4, top: 1, strike: 4, hold: 16, settle: 10, over: .05, give: .2, then: add(P.heroStand, { headPitch: .12 }), show: false }] });
})();
// (round 02, 12-08, 09-04) the king on his parapet: his hands on it as he watches the horde come; "Light the Great Beacon!"
// with his arm straight up at the tower (pointArm); "Save me!" with both hands drawn up to his chest; each a beat
const kingHelp = () => actC('kingHelp', () => {
  const P = CA.posesFor(K), add = CA.addPose, B0 = add(P.restStand, { lean: .08 });
  const GRIP = { ...B0, ...CA.reach(K, B0, { side: 'L', toward: [-.2, -.3, 1], extend: .8, blade: null }), ...CA.reach(K, B0, { side: 'R', toward: [.2, -.3, 1], extend: .8, blade: null }) };
  const BEACON = CA.pointArm(K, add(GRIP, { lean: -.06, headPitch: -.15 }), [.2, .95, .3], { side: 'R' });
  const SAVE = add({ ...B0, ...CA.reach(K, B0, { side: 'L', toward: [.3, .15, .7], extend: .5, blade: null }), ...CA.reach(K, B0, { side: 'R', toward: [-.3, .15, .7], extend: .5, blade: null }) }, { lean: -.12, headPitch: -.08, crouch: .08 });
  return CA.act(K, { base: CA.idle(73, { base: GRIP, kinds: ['glance'], period: 1.4, energy: 1.2 }), beats: [
    { name: 'light the beacon!', at: onFrame(X('k-help', .2)), wind: add(GRIP, { lean: .12 }), hit: BEACON, anticipation: 8, top: 1, strike: 4, hold: 40, settle: 0, over: .05, give: .2, then: BEACON, show: false },
    { name: 'save me!', at: onFrame(XE('k-help', -1.1)), wind: BEACON, hit: SAVE, anticipation: 4, top: 0, strike: 6, hold: 30, settle: 16, over: .04, then: GRIP, show: false }] });
});
function directSiege(t) {
  const tf = hitstop(t);
  // the king on the balcony; he runs when Bram tells him to
  if (t < X('b-go', 1)) playC(K, { x: GX - .8, z: BAL_Z, yaw: yawTo(GX - .8, BAL_Z, GX - .8, 110), y: WALL_TOP }, kingHelp(), t); // (round 02, 12-08: the arm switched up on one frame and held bent)
  else go(K, [[X('b-go', 1), GX - .8, BAL_Z], [X('b-go', 4.6), GX - 3.6, BAL_Z - .8]], t, { y: WALL_TOP });
  // Bram on the wall commands the first volley, then goes down to the gate
  if (t < BRAM_DOWN) {
    // the captain's order as the archery test gives it (ARCHERY.md 5; archeryMoves.js `captain`; BODY_ACTING.md): the
    // sword arm goes straight up (pointArm: the blade on the forearm's line, so it stands up out of the fist, never hangs
    // across his face: 12-03) and comes down straight at the horde on "Loose!", as act() beats; the head level (the
    // gate duel's levelHead: the user's note on Bram's tilted head)
    const q = bramOrder()(t), mark = { x: GX + 2.6, z: BAL_Z - .55, yaw: yawTo(GX + 2.6, BAL_Z - .55, GX + 2.6, 110), y: WALL_TOP };
    const r = CA.resolve(BR, mark, q);
    D.act(BR, r, t, { ...r.q, y: WALL_TOP, headRoll: clamp((r.q.headRoll ?? 0) * .2, -.06, .06) - (r.q.tilt ?? 0) });
  }
  // (N-28, round 02) G9 on the wall with his own sword and shield, as the cast has him: a guard's stance that lives, his
  // eyes on the horde (body-acting's heroStand in an idle); the ballista he pumped is gone, and so are the archer's arms
  // typed on a swordsman
  if (t < BRAM_DOWN + 30) playC(G9, { x: 19.5, z: 76.9, yaw: yawTo(19.5, 76.9, 19.5, 90), y: WALL_TOP }, actC('g9wall', () => CA.idle(71, { base: CA.posesFor(G9).heroStand, kinds: ['glance', 'shiftFoot'], period: 1.5 })), t);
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
  GD?.direct(GD_STOP(t));
  GP?.direct(GP_STOP(t));
  if (WP) try { WP.direct(t); } catch (e) { warnC('the wall pair', e); }
}

const PELL_OUT = yawTo(LX - 2.4, LZ, LX - 20, LZ + 9), PELL_TURN = [[SIEGE_LIT + .3, LX - 2.4, LZ, { yaw: yawTo(LX - 2.4, LZ, LX, LZ) }], [SIEGE_LIT + .32, LX - 2.4, LZ, { yaw: PELL_OUT }]];
function directSiegeBeacon(t) {
  PE.props.torch.visible = t < SIEGE_LIT + .3; PE.props.torch.userData.light.intensity = 4;
  // (12-06) the torch into the beacon; then he turns from the fire on the spot, in small steps (cineGait's turn at a
  // stop), to look out over the dark land for the riders, and says his line to the lens with the fire behind him
  if (t > SIEGE_LIT) beaconLit(GREAT);
  if (t < SIEGE_LIT + .3) at(PE, LX - 2.4, LZ, LX, LZ, t, { y: TOWER_Y, armR: [1.4, .2], elbowR: .4, lean: .3 });
  else act(PE, walk(PE, PELL_TURN, { turnTime: .75 })(t), t, { y: TOWER_Y, headPitch: .12, armL: [.3, -.1], armR: [.3, .1] });
}

/** (clips 12, build-critic round 01) a standing speaker of these clips: body-acting's heroStand in an idle that lives */
const REALM_IDLES = new Map();
const realmIdle = (fig, seed) => { let f = REALM_IDLES.get(fig); if (!f) REALM_IDLES.set(fig, f = CA.idle(seed, { base: CA.posesFor(fig).heroStand, kinds: ['chinUp', 'glance'], period: 1.7 })); return f; };
// (round 01's LEVEL_C, clips 9-12's speakers and riders levelled after the face script, is replaced by headsLast, which
//  holds every acting figure's head upright last in the frame: build-critic round 02, group B, N-15)
function directRealmsNo(t) {
  // (12-05) Ignis does not turn inside his line: he watches the beacon burn and says it to it; the lens is on his face
  // (the turn of 180 degrees in one frame, half-way through "Let it burn", is gone)
  // (round 01's frames: the speaker's gesture raised his gauntlet across his face mid-line; a body from body-acting's
  //  heroStand in an idle that lives has its own arms, and the head kept level)
  { const m = { x: QIN.x, z: -4.5, yaw: yawTo(QIN.x, -4.5, LX, LZ), y: QIN.top }, r = CA.resolve(IG, m, realmIdle(IG, 23)(t));
    act(IG, r, t, { ...r.q, y: QIN.top, headRoll: clamp((r.q.headRoll ?? 0) * .2, -.06, .06) - (r.q.tilt ?? 0) }); }
  // (12-04) Florin stays on his back: lying 'front' is the figure turned end to end, which flipped him over in one
  // frame mid-line. He lifts his head off the pillow to say it and lays it down again on "goodnight" (10 frames, eased
  // in and out), and the quilt comes up to his chin
  const up = ease(clamp((t - X('florin-bed', -1.4)) / .35)), down = ease(clamp((t - XE('florin-bed', -.75)) / (10 / 30)));
  // (round 01's frames: lying from VZ - 1.3 his head was past the headboard; 0.6 m toward the foot it is on the pillow)
  still(FL, BED_LIE.x, BED_LIE.z, S, t, { lie: 'back', y: G0 + .55, headPitch: -.42 * up * (1 - down), headYaw: 0, armL: [0, -.2], armR: [0, .2] }); // (12-04: on "goodnight" he lies back, his face up the pillow to the lens over his knees)
  BED.userData.quilt.position.y = .5 + .04 * down; BED.userData.quilt.rotation.x = 0;
  if (t < X('aaron-no', 1)) { const m = { x: YAN.x, z: YAN.z, yaw: yawTo(YAN.x, YAN.z, LX, LZ), y: YAN.y }, r = CA.resolve(AA, m, realmIdle(AA, 29)(t)), q = { ...r.q, y: YAN.y, headRoll: clamp((r.q.headRoll ?? 0) * .2, -.06, .06) - (r.q.tilt ?? 0), headYaw: 0 }; // (12-07: the head square to the lens, not turned into the hood by a gesture)
    if (AA_ARCH) { RIDE_T = t; AA_ARCH.carry({ ...q, ...armKeys(AA, 'bowSide', 'L', [-.55, -.8, .1], .97), x: r.x, z: r.z, yaw: r.yaw }); } else act(AA, r, t, q); } // (N-22, round 02: the bow carried by the archery kit; after the rebuild, at his side: held before him its top limb crossed his face in the close-up)
  else if (AA_ARCH) { RIDE_T = t; AA_ARCH.carry({ ...walk(AA, [[X('aaron-no', 1), YAN.x, YAN.z], [X('aaron-no', 4), YAN.x + 5, YAN.z]])(t), y: YAN.y }); }
  else go(AA, [[X('aaron-no', 1), YAN.x, YAN.z], [X('aaron-no', 4), YAN.x + 5, YAN.z]], t, { y: YAN.y });
  // (13-03, build-critic round 01: clip 13's Jin and Chu lines) no arm typed by hand: each body from the body-acting
  // poses with an idle that lives (BODY_ACTING.md; film/README.md first rule 2), the head level; what each holds is left
  // to its carry (CHARACTER_DESIGN.md: Tusker's golden axe low at his side, not two forearms folded across his face)
  standActing(GE, JIN.x - 1.4, JIN.z, JIN.x + 1.6, JIN.z, JIN.y, jinActs().GE(t), t);
  standActing(TU, JIN.x + 1.6, JIN.z, JIN.x - 1.4, JIN.z, JIN.y, jinActs().TU(t), t);
  standActing(VI, CHU.x, CHU.z, LX, LZ, CHU.y, jinActs().VI(t), t);
}
/** A body standing on a mark, posed by cineActing (resolve), the head kept level (the gate duel's levelHead) */
function standActing(a, x, z, tx, tz, y, pose, t) { const r = CA.resolve(a, { x, z, yaw: yawTo(x, z, tx, tz), y }, pose); act(a, r, t, { ...r.q, y, headRoll: clamp((r.q.headRoll ?? 0) * .2, -.06, .06) - (r.q.tilt ?? 0) }); }
let JIN_ACTS = null, PELL_IDLE = null, IL_ORDER = null;
/** Ilian's "Send the imperial seal!": the arm drawn back, then straight out and up toward the door (15-03) */
const ilianOrder = () => IL_ORDER ??= (() => {
  const P0 = CA.POSES.ready, arm = (toward, extend) => ({ ...P0, ...CA.reach(IL, P0, { side: 'R', toward, extend, blade: null }) });
  // (build-critic round 02, 15-C / G15-02: straight at the lens his forearm and fist lay across half his face, 641-643) out to
  // his right and up toward the hall's south door, across the lens's line, the lens on his other side
  const rest = arm([.2, -.9, .45], .75), up = arm([.85, .45, .45], .99), wind = arm([.4, -.1, .1], .55);
  return CA.act(IL, { base: rest, beats: [{ name: 'send the seal', at: onFrame(X('ilian-summon', .3)), wind, hit: up, anticipation: 9, top: 1, strike: 4, hold: 75, settle: 14, over: .04, give: .2, then: rest, show: false }] });
})();
const pellIdle = t => (PELL_IDLE ??= CA.idle(34, { base: CA.posesFor(PE).restStand, kinds: ['glance', 'shiftFoot'], period: 2.1 }))(t);
/** George asks, Tusker refuses, Vira remembers: their stances and idles (made on first use) */
const jinActs = () => JIN_ACTS ??= (() => {
  const P = a => CA.posesFor(a), add = CA.addPose;
  // George asks with an open hand toward Tusker (a reach that ends on a straight arm, an act() beat), then lets it fall
  const GB = P(GE).heroStand, ask = CA.reach(GE, GB, { side: 'R', toward: [.35, -.1, 1], extend: .97, blade: null });
  const GE_ACT = CA.act(GE, { base: CA.idle(31, { base: GB, kinds: ['glance', 'shiftFoot'], period: 1.5 }), beats: [
    { name: 'should Jin ride?', at: onFrame(X('george-go', .25)), wind: add(GB, { lean: -.04 }), hit: { ...GB, ...ask }, anticipation: 6, top: 0, strike: 6, hold: 30, settle: 12, over: .03, give: .2, then: GB, show: false }] });
  // Tusker will not move: weight back on one leg, the axe hanging at his side, his chin up at George
  const TB = add(P(TU).restStand, { lean: -.06, headPitch: -.06 });
  const TU_IDLE = CA.idle(32, { base: TB, kinds: ['chinUp', 'shiftFoot'], period: 1.8, carry: 'R' });
  const VI_IDLE = CA.idle(33, { base: P(VI).heroStand, kinds: ['chinUp', 'glance'], period: 1.6 });
  return { GE: GE_ACT, TU: TU_IDLE, VI: VI_IDLE };
})();

// (14-01, build-critic round 01) the emperor's death on the sword-fight kit (brokenKingFalls.js): Vex-Ahl's one cut stood
// by standCut, the king and the boy down where they kneel (goDown), the crown off his head on the contact frame (dropPath).
// Made on first use; guarded: if it throws, the console says so and the fall plays as it did before this round.
let KING_FALLS;
const kingFalls = () => (KING_FALLS === undefined ? (KING_FALLS = (() => { try {
  const KM = { x: LX + 1.6, z: LZ + 1.8, yaw: yawTo(LX + 1.6, LZ + 1.8, LX + 14, LZ + 6) }, VM = { x: LX + .4, z: LZ + 2.0, yaw: yawTo(LX + .4, LZ + 2.0, LX + 1.6, LZ + 1.8) };
  return createKingFalls({ vl: VL, king: K, valen: VA }, { GY: TOWER_Y, pose: (fig, w, tt, q) => D.act(fig, w, tt, q), nudge: .15, drop: .32, /* (round 01: as played the sweep passed over his chest, 16 cm short at 0.79 of the blade; 0.32 m lower and 0.15 m nearer it is in him at 0.63, tools/nudge-king.mjs) */ times: { from: X('n-peak', 4.2), kneel: X('k-why', -.9), blink: X('k-why', -1.4), turn: X('k-why', -1.0), cut: CROWN_FALL },
    marks: { king: KM, valen: VM, vl0: { x: LX + 2, z: LZ - 1, yaw: yawTo(LX + 2, LZ - 1, KM.x, KM.z) } } });
} catch (e) { console.error('[clips 13-16] the death of the emperor (brokenKingFalls.js) could not be built; the fall plays as before:', e); return null; } })()) : KING_FALLS);
// (14-04, round 01, the builder that took over: check-film-motion 15:58, "emperor lurches: rises 1.0 m in one frame" every
// half second of the flight, 9:31-9:37) the steps up the peak are whole blocks: a body set on the block under it jumps a
// metre in one frame at each. Its height is the mean of the support along its next 0.3 s of route, never below the
// block it stands on: it rises over about 7 frames before each step and lands on the edge (a hop up, as in the game).
function climbY(fig, kk, t, r) {
  const wt = walk(fig, kk); let m = 0;
  for (let k = 0; k <= 6; k++) { const q = wt(t + k * .05); m += hiGround(q.x, q.z, r); } // (job 3, motion: with the window behind him too he still jumped 0.3-0.45 m at each edge; ahead only, the rise ends on the edge)
  const now = wt(t);
  return Math.max(hiGround(now.x, now.z, r), m / 7);
}
// (build-critic round 02, 14-A: "fled" was 15 m in 6.7 s, a hurried walk past a pine 0.9 m off) a run: 20 m up the steps
// in 6.7 s, clear of the peak's pines (round-02/builder-13-16/tools/peak.mjs: 2.4 m and more from every trunk), the boy
// a step behind and to his father's left; the emperor's torch held up ahead of him (FLEE_TORCH, CINEMATIC_LOOK N5)
const FLEE_T0 = X('n-peak', -2.5), FLEE_T1 = X('n-peak', 4.2);
const FLEE_K = [[FLEE_T0, LX + 18.0, LZ + 24.4], [FLEE_T1, LX + 6.5, LZ + 8, { yaw: yawTo(LX + 6.5, LZ + 8, LX, LZ) }]];
const FLEE_VA = [[FLEE_T0 + .2, LX + 17.26, LZ + 24.92], [FLEE_T1, LX + 5.6, LZ + 8.6, { yaw: yawTo(LX + 5.6, LZ + 8.6, LX, LZ) }]];
let FLEE_ARM = null; // (after j1: the torch held before his chest burned his robe white: out to his right side and up)
const fleeArm = () => FLEE_ARM ??= (() => { try { const r = CA.reach(K, CA.posesFor(K).restStand, { side: 'R', toward: [.75, .6, .3], extend: .85, blade: null }); return Object.fromEntries(Object.entries(r).filter(([k]) => /R$/.test(k))); } catch (e) { warnC('the torch arm', e); return {}; } })();
/** (round 02, 14-A) CAMERA_SHOTS S9, a run at the lens, on ground that climbs: ahead of `a` on his straight route by
 *  `ahead` m, closing to `ahead1` by `until` (they gain on it and grow), `side` m to his right, `low` m over the steps it
 *  stands over (their mean over 0.6 s, so it rises with the steps and never jumps a block), looking at the two faces
 *  coming up at it. travelCam takes one ground height; the peak climbs 16 m under this run (fleeCam rode inside the hut). */
const runAtLens = (a, b, kk, { ahead = 4.2, ahead1 = 2.6, side = 1.4, low = .7, fov = 42, from = kk[0][0], until = kk.at(-1)[0] } = {}) => {
  const [, x0, z0] = kk[0], [, x1, z1] = kk.at(-1), n = Math.hypot(x1 - x0, z1 - z0) || 1, d = [(x1 - x0) / n, (z1 - z0) / n], r = [-d[1], d[0]], w = walk(a, kk);
  const xz = t => { const p = w(t), ah = lerp(ahead, ahead1, clamp((t - from) / Math.max(.1, until - from))); return [p.x + d[0] * ah + r[0] * side, p.z + d[1] * ah + r[1] * side]; };
  return t => { const [x, z] = xz(t); let g = 0; for (let k = -3; k <= 3; k++) { const [qx, qz] = xz(t + k * .1); g += hiGround(qx, qz, .6); }
    const ha = headPos(a, v()), hb = headPos(b, v()); return { pos: v(x, g / 7 + low, z), look: ha.clone().lerp(hb, .4).add(v(0, -.2, 0)), fov }; };
};
/** (round 02, 14-A, "to the Great Beacon": the words' destination on screen) from below and behind them on the steps,
 *  looking up past the two climbing with the torch to the lit beacon over them; a slow push */
const toBeacon = (t0, t1) => { const w = walk(K, FLEE_K), p = w(t0), q = w(Math.min(t1, t0 + 1.5)), [, x0, z0] = FLEE_K[0], [, x1, z1] = FLEE_K[1], n = Math.hypot(x1 - x0, z1 - z0), d = [(x1 - x0) / n, (z1 - z0) / n], r = [-d[1], d[0]];
  const px = p.x - d[0] * 3.4 + r[0] * 1.6, pz = p.z - d[1] * 3.4 + r[1] * 1.6, py = hiGround(px, pz, .6) + 1.3, head = v(q.x, climbY(K, FLEE_K, t0 + 1.5, .45) + 1.9, q.z), look = head.lerp(v(LX, TOWER_Y + 2.5, LZ), .3);
  return mv([px, py, pz], [px + d[0] * .9, py + .25, pz + d[1] * .9], look.toArray(), look.toArray(), 50, 48); };
let BEACON_L5;
const BEACON_LINE = () => (BEACON_L5 === undefined ? (BEACON_L5 = (() => { try { return CA.lineup(5, 61); } catch (e) { console.error('[clips 13-16] the beacon line-up:', e); return null; } })()) : BEACON_L5);
function directFall(t) {
  const f0 = X('n-peak', -2.5), top = X('n-peak', 4.2), dieT = X('n-king-dies', .1), killU = clamp((t - dieT) / .45);
  const KF = t >= top ? kingFalls() : null;
  if (t < top) {
    // (round 02, 14-A) the run up the steps with the emperor's torch (the routes above; round 01's walk was 15 m from
    // LX+17.5, LZ+19.7 at the old man's pace)
    FLEE_TORCH.visible = true; FLEE_TORCH.userData.light.intensity = 4;
    go(K, FLEE_K, t, { lean: .26, ...fleeArm(), y: climbY(K, FLEE_K, t, .45) });
    go(VA, FLEE_VA, t, { lean: .2, y: climbY(VA, FLEE_VA, t, .35) });
  } else if (KF) {
    // (posed by the kit below)
  } else if (t < dieT) {
    const scan = Math.sin(t * 2.2), cling = Math.abs(Math.sin(t * 5));
    at(K, LX + 1.6, LZ + 1.8, LX + 14, LZ + 6, t, { y: TOWER_Y, kneel: t > X('k-why', -.6) ? 1 : 0, lean: .2, armL: [.9 + .5 * Math.max(0, scan), -.3], armR: [.9 + .5 * Math.max(0, -scan), .3], elbowL: .6, elbowR: .6, headYaw: t > X('k-why', -.6) ? 0 : .7 * scan, headPitch: t > X('k-why', -.4) ? -.25 : .1 });
    at(VA, LX + .4, LZ + 2.0, LX + 2, LZ - 1, t, { y: TOWER_Y, crouch: .15 + .06 * cling, armL: [1.5, -.3], armR: [1.5, .3], elbowL: .8 + .3 * cling, elbowR: .8 + .3 * cling, headYaw: .5 * Math.sin(t * 3.1) });
  } else {
    still(K, LX + 1.6, LZ + 1.8, E + .4, t, { y: TOWER_Y, lie: 'back', lean: -.2, armL: [1.6, -.7], armR: [1.6, .7] });
    still(VA, LX + .4, LZ + 2.0, S - .3, t, { y: TOWER_Y, lie: 'front', armL: [.8, -.4], armR: [.8, .4] });
  }
  // (14-02, 14-06) Pell from the body-acting poses with an idle that lives, not one arm held up at one angle for 14 s
  if (KF) standActing(PE, LX - 2, LZ + 2, LX + 2, LZ + 2, TOWER_Y, pellIdle(t), t); else at(PE, LX - 2, LZ + 2, LX + 2, LZ + 2, t, { y: TOWER_Y, armR: [.9, .2], elbowR: 1.2 });
  // (round 02, solids of round 01: two of them stood half inside the beacon's iron base) a metre clear of it, between the merlons
  // (after j1, solids: at a metre from the base they stood in the parapet's merlons; round 01's places for the two that were
  // clear, the third between the base and a merlon, the one on the slope on its highest neighbour. FOR THE LEAD'S FINAL REBUILD)
  const ring = [[LX - 2, LZ - 2, TOWER_Y], [LX + 1.0, LZ - 2.0, TOWER_Y], [LX - 2, LZ, TOWER_Y], [LX + 5.5, LZ - 4], [LX - 5, LZ + 5]].map(([x, z, y]) => [x, z, y ?? hiGround(x, z, .5)]);
  enders.slice(0, 5).forEach((e, i) => {
    const tb = X('n-peak', 4.8) + i * .7;
    // (build-critic round 02, 14-F: the five stood in one pose) once each has blinked in he stands in a stance of his own with an
    // idle that lives (BODY_ACTING S1, CA.lineup: five stances, each his own timing), turned to the emperor
    if (t > tb + .35 && BEACON_LINE()) standActing(e, ring[i][0], ring[i][1], LX + 2, LZ + 2, ring[i][2], BEACON_LINE()[i](t), t);
    else if (t > tb - .3) blinker(e, [[tb - .3, ring[i][0], ring[i][1], ring[i][2], yawTo(ring[i][0], ring[i][1], LX + 2, LZ + 2)], [tb, ring[i][0], ring[i][1], ring[i][2], yawTo(ring[i][0], ring[i][1], LX + 2, LZ + 2)]], t);
  });
  if (KF) { KF.direct(t, { look: true }); if (Math.abs(t - X('k-why', -1.4)) < .2) VL.userData.poof = true; }
  else if (t > X('k-why', -1.4)) {
    const kd = t - dieT, wind = clamp((kd + 1.0) / .7), roar = kd > .9 && kd < 3.6 ? Math.sin(clamp((kd - .9) / 2.7) * Math.PI) : 0;
    const vq = kd < -.1 ? { armR: [lerp(2.8, 3.1, wind), .25], elbowR: .2 + .9 * wind, armL: [1.0, -.4], lean: -.2 * wind, twist: -.6 * wind }
      : kd < .9 ? { armR: [.5, -.2], elbowR: .1, armL: [-.5, -.5], lean: .45, twist: .5, crouch: .2 }
        : { armL: [1.6 + 1.2 * roar, -.5], armR: [1.6 + 1.2 * roar, .5], elbowL: .3, elbowR: .3, headPitch: -.35 * roar, lean: -.15 * roar };
    if (kd < 3.6) blinker(VL, [[X('k-why', -1.4), LX + 2, LZ - 1, TOWER_Y, N], [X('k-why', -1.1), LX + 2, LZ - 1, TOWER_Y, S]], t, t > XE('pell-taught', -.4) ? vq : {});
    else go(VL, [[dieT + 3.6, LX + 2, LZ - 1, { yaw: S }], [dieT + 7.6, LX - .4, LZ - 2.2, { yaw: yawTo(LX - .4, LZ - 2.2, LX, LZ) }]], t, { y: TOWER_Y, armR: [.9, .25], elbowR: .3 });
  }
  const cr = KF?.crownAt(t);
  if (cr) { FALLEN.visible = true; FALLEN.position.copy(cr.pos); FALLEN.quaternion.copy(cr.quat); }
  else if (!KF && t >= CROWN_FALL) {
    const u = Math.min(t - CROWN_FALL, 1.2), k = u / 1.2;
    FALLEN.visible = true;
    FALLEN.position.set(lerp(LX + 1.6, LX + 1.1, k), TOWER_Y + .1 + Math.sin(k * Math.PI) * .9, lerp(LZ + 1.4, LZ + 2.2, k));
    FALLEN.rotation.set(-2.2 * k, .6, 1.4 * k);
  }
}

// (build-critic round 02, clips 14-16, pattern 1, the user's N-19 kind: the coronation's cheers by |sin|, Mordrek's arms by
// lerp, Ilian's idle on the throne, Florin's "counting" and George's and Tusker's arms at Jin by sines, Ignis's fist switched
// up on one frame and held) each a body-acting beat (CA.act: anticipation, strike, a hold that lives, a settle) on an idle
// that lives, as jinActs and ilianOrder are made; made on first use
let ASHES_ACTS = null;
const ashesActs = () => ASHES_ACTS ??= (() => {
  const P = a => CA.posesFor(a), add = CA.addPose, C0 = X('n-ilian-crowned');
  const both = (a, base, toward, extend = .95) => ({ ...base, ...CA.reach(a, base, { side: 'L', toward: [-toward[0], toward[1], toward[2]], extend, blade: null }), ...CA.reach(a, base, { side: 'R', toward, extend, blade: null }) });
  // Mordrek lifts both hands over the kneeling prince (BODY_ACTING S10, the two-handed overhead lift) and brings them down
  // onto his head on "crowned" (the second half of the line, C0 + 5.3), then steps back into his stance
  const MB = P(MO).restStand, UP = both(MO, add(MB, { lean: -.05 }), [.15, 1, .35]), SET = both(MO, add(MB, { lean: .22 }), [.1, -.2, 1], .9);
  const MO_ACT = CA.act(MO, { base: CA.idle(51, { base: MB, kinds: ['glance'], period: 2.2 }), beats: [
    { name: 'the hands raised', at: onFrame(C0 + .6), wind: add(MB, { lean: .06 }), hit: UP, anticipation: 9, top: 1, strike: 6, hold: 119, settle: 0, over: .03, give: .15, then: UP, show: false },
    { name: 'crowned', at: onFrame(C0 + 5.3), wind: UP, hit: SET, anticipation: 4, top: 1, strike: 6, hold: 24, settle: 14, over: .03, give: .15, then: MB, show: false }] });
  // the lords answer each at his own time (BODY_ACTING S3, the staggered answer): a fist straight up; Maren's hands to her chest
  const raise = (a, seed, at) => { const B = P(a).heroStand, UPA = CA.pointArm(a, add(B, { lean: -.06, headPitch: -.1 }), [.15, 1, .2], { side: 'R' }); return CA.act(a, { base: CA.idle(seed, { base: B, kinds: ['glance', 'chinUp'], period: 1.9 }), beats: [{ name: 'cheer', at: onFrame(at), wind: add(B, { lean: .08 }), hit: UPA, anticipation: 7, top: 1, strike: 4, hold: 40, settle: 12, over: .05, give: .2, then: B, show: false }] }); };
  const MA_B = P(MA).restStand, HEART = both(MA, MA_B, [.25, .25, .6], .45);
  const MA_ACT = CA.act(MA, { base: CA.idle(52, { base: MA_B, kinds: ['glance', 'shiftFoot'], period: 2.4 }), beats: [{ name: 'her son crowned', at: onFrame(C0 + 5.7), wind: add(MA_B, { lean: -.04 }), hit: add(HEART, { lean: .06, headPitch: .06 }), anticipation: 6, top: 0, strike: 7, hold: 70, settle: 16, over: .03, give: .15, then: MA_B, show: false }] });
  // Florin on the quay: the seal's scroll thrown away over his shoulder (a reach out and back, an act beat), then an idle
  const FB = P(FL).restStand, FT = add(FB, { twist: -.25 }), TOSS = CA.reach(FL, FT, { side: 'R', toward: [.6, .7, -.4], extend: .95, blade: null });
  const FL_ACT = CA.act(FL, { base: CA.idle(54, { base: FB, kinds: ['glance', 'adjust'], period: 1.7 }), beats: [{ name: 'thrown away', at: onFrame(X('n-no-listen', 1.4)), wind: add(FB, { twist: .15, lean: .05 }), hit: { ...FT, ...TOSS }, anticipation: 8, top: 1, strike: 4, hold: 10, settle: 14, over: .05, give: .2, then: FB, show: false }] });
  // Ignis on Qin's wall, "the strongest makes the rules": the fist straight up (pointArm, BODY_ACTING S7), held, then down
  const IB = P(IG).heroStand, FIST = CA.pointArm(IG, add(IB, { lean: -.05, headPitch: -.08 }), [.1, 1, .15], { side: 'R' });
  const IG_ACT = CA.act(IG, { base: CA.idle(55, { base: IB, kinds: ['chinUp', 'glance'], period: 1.8 }), beats: [{ name: 'the strongest', at: onFrame(X('ignis-strongest', 1.5)), wind: add(IB, { lean: .1, hips: [0, 0, .04] }), hit: FIST, anticipation: 9, top: 1, strike: 4, hold: 75, settle: 14, over: .05, give: .2, then: IB, show: false }] });
  return { MO: MO_ACT, MA: MA_ACT, IG_C: raise(IG, 56, C0 + 6.0), GE_C: raise(GE, 57, C0 + 6.35), FL: FL_ACT, IG: IG_ACT,
    IL_SEAT: CA.idle(53, { base: { armL: [.5, -.15], elbowL: .9, armR: [.6, .15], elbowR: .9 }, kinds: ['glance', 'chinUp'], period: 2.3, energy: .6 }),
    GE_J: CA.idle(58, { base: P(GE).heroStand, kinds: ['glance', 'shiftFoot'], period: 1.6 }), TU_J: CA.idle(59, { base: add(P(TU).restStand, { lean: -.06 }), kinds: ['chinUp', 'shiftFoot'], period: 1.9, carry: 'R' }) };
})();
/** A body on a mark from a body-acting pose, its height the director's own (walkY), the head kept level */
const standHere = (a, x, z, tx, tz, pose, t, extra = {}) => { const r = CA.resolve(a, { x, z, yaw: yawTo(x, z, tx, tz) }, pose); act(a, r, t, { ...r.q, headRoll: clamp((r.q.headRoll ?? 0) * .2, -.06, .06) - (r.q.tilt ?? 0), ...extra }); };
let ASHES_BAD = false;
const ashesOK = () => { if (ASHES_BAD) return false; try { return !!ashesActs(); } catch (e) { ASHES_BAD = true; console.error('[clips 13-16] the ashes acts could not be built; the old posing plays:', e); return false; } };
function directAshes(t) {
  const crownT = X('n-ilian-crowned', -.6), moveT = X('n-move-east', -.5), smallT = X('n-small-palace', -.4), listenT = X('n-no-listen', -.4), igT = X('ignis-strongest', -.6);
  if (t >= crownT && t < moveT) {
    const kneelAmt = 1 - ease(clamp((t - X('n-ilian-crowned', 6.0)) / 1.0)); // (round 02, 14-G: he kneels to be crowned, and rises crowned; he rose at +1.4, before it)
    at(IL, TH[0], STEP_Z + 1.4, TH[0], STEP_Z + 8, t, { kneel: kneelAmt, armL: [.4, -.1], armR: [.4, .1] });
    if (ashesOK()) { const A = ashesActs();
      standHere(MO, TH[0] - 1.5, STEP_Z + .7, TH[0], STEP_Z + 1.4, A.MO(t), t); standHere(MA, TH[0] - 2.6, STEP_Z + 1.8, TH[0], STEP_Z + 1.4, A.MA(t), t);
      standHere(IG, TH[0] + 1.8, STEP_Z + .8, TH[0], STEP_Z + 1.4, A.IG_C(t), t); standHere(GE, TH[0] + 3.0, STEP_Z + 1.8, TH[0], STEP_Z + 1.4, A.GE_C(t), t);
    } else {
    const lower = ease(clamp((t - X('n-ilian-crowned', -.4)) / 1.6)), cheer = t > X('n-ilian-crowned', 3.2) ? Math.abs(Math.sin((t - X('n-ilian-crowned', 3.2)) * 2.2)) : 0;
    at(MO, TH[0] - 1.5, STEP_Z + .7, TH[0], STEP_Z + 1.4, t, t < X('n-ilian-crowned', 2.6) ? { armR: [lerp(2.8, 1.6, lower), .3], armL: [lerp(2.8, 1.6, lower), -.3], elbowR: .3, elbowL: .3, lean: .15 * lower } : { armR: [2.4 * cheer + .6, .2], elbowR: .3, headPitch: -.15 * cheer });
    at(MA, TH[0] - 2.6, STEP_Z + 1.8, TH[0], STEP_Z + 1.4, t, { armL: [1.2, -.1 - .2 * cheer], armR: [1.2, .1 + .2 * cheer], elbowL: .9, elbowR: .9 });
    at(IG, TH[0] + 1.8, STEP_Z + .8, TH[0], STEP_Z + 1.4, t, { armR: [1.8 + 1.0 * cheer, .2], elbowR: .3, headPitch: -.2 * cheer });
    at(GE, TH[0] + 3.0, STEP_Z + 1.8, TH[0], STEP_Z + 1.4, t, { armR: [.8 + 1.8 * Math.abs(Math.sin((t - X('n-ilian-crowned', 3.6)) * 2.0)) * (t > X('n-ilian-crowned', 3.6) ? 1 : 0), .3], elbowR: .4 });
    }
  } else if (t >= moveT && t < smallT) {
    const u = clamp((t - moveT) / Math.max(1, smallT - moveT));
    WAGON.visible = true;
    WAGON.position.set(lerp(50, 62, u), G0, -21.5); WAGON.rotation.y = -Math.PI / 2;
    go(IL, [[moveT, 52, -19.3], [smallT, 64, -19.3, { yaw: E }]], t);
    go(MA, [[moveT, 50.2, -19.7], [smallT, 62.2, -19.7, { yaw: E }]], t);
    rideHorse(GE, [[moveT, 47.5, -23], [smallT, 59.5, -23, { yaw: E }]], t);
    [guards[0], guards[1]].forEach((g, i) => go(g, [[moveT, 55 - i * 8, -21.5 + (i ? 1.8 : -1.8)], [smallT, 67 - i * 8, -21.5 + (i ? 1.8 : -1.8), { yaw: E }]], t));
  } else if (t >= smallT && t < listenT) {
    const seatE = ETHRONE.position.y + .42;
    const summon = t >= X('ilian-summon', -.3);
    // (15-03) the order on a straight arm, an act() beat on reach (a wind-up of 9 frames, a hold, the settle), not one bent angle
    const ord = summon ? Object.fromEntries(Object.entries(ilianOrder()(t)).filter(([k]) => /^(arm|elbow|wrist)R$/.test(k))) : null;
    still(IL, EAST.x, EAST.z + 1.4, S, t, { sit: true, seat: seatE, ...(ashesOK() ? Object.fromEntries(Object.entries(ashesActs().IL_SEAT(t)).filter(([k]) => /^(arm|elbow|wrist|shrug)[LR]$|^head(Yaw|Pitch)$|^(lean|spine)$/.test(k))) : {}), ...(ord ?? {}) }); // (round 02, 15-B: a seated idle that lives, not three sines)
    if (summon) at(MA, EAST.x + 2.3, EAST.z + 2.4, EAST.x, EAST.z + 1.4, t);
    else go(MA, [[smallT, EAST.x + 2.3, EAST.z + 2.4], [smallT + 2.6, EAST.x + 3.9, EAST.z + 1.3], [smallT + 3.2, EAST.x + 3.9, EAST.z + 1.3], [smallT + 5.8, EAST.x + 2.3, EAST.z + 2.4, { yaw: yawTo(EAST.x + 2.3, EAST.z + 2.4, EAST.x, EAST.z + 1.4) }]], t, { headYaw: .4 * Math.sin(t * 1.2) });
    at(guards[0], EAST.x - 2.4, EAST.z + 2.8, EAST.x, EAST.z + 8, t, { armR: [.8, .1], elbowR: .5 });
  } else if (t >= listenT && t < igT) {
    const count = Math.sin(t * 6), toss = clamp((t - X('n-no-listen', 1.2)) / .5);
    FL_SCROLL.visible = t < X('n-no-listen', 1.4 + 2 / 30);
    if (ashesOK()) standHere(FL, 100.5, 33, 108, 34, ashesActs().FL(t), t); // (round 02, 15-D: the toss an act beat, then an idle; no counting by sin)
    else at(FL, 100.5, 33, 108, 34, t, t < X('n-no-listen', 1.9) ? { armR: [lerp(1.0, 2.4, toss), -.35 + .8 * toss], elbowR: lerp(1.4, .3, toss), armL: [1.0, .35], elbowL: 1.4, headYaw: -.5 * toss } : { armL: [1.0 + .25 * count, .35], elbowL: 1.4 + .3 * count, armR: [1.0 - .25 * count, -.35], elbowR: 1.4 - .3 * count, lean: .25, headPitch: .3 });
    GOLD.visible = true; GOLD.position.set(101.8, G0, 33.4); GOLD.rotation.y = .6;
    const jt = X('n-no-listen', 4.9), turned = t > jt + 1.2;
    if (t < jt + 1.2 && ashesOK()) { standActing(GE, JIN.x - 2.2, -73.0, JIN.x - 4, -62, JIN.y, ashesActs().GE_J(t), t); standActing(TU, JIN.x + 2.2, -73.0, JIN.x + 4, -62, JIN.y, ashesActs().TU_J(t), t); } // (round 02, 15-E: idles, not arms by sines)
    else if (t < jt + 1.2) { at(GE, JIN.x - 2.2, -73.0, JIN.x - 4, -62, t, { y: JIN.y, armR: [1.6 + .5 * Math.sin(t * 3), .3], elbowR: .4, look: TU, lookAmt: .4 }); at(TU, JIN.x + 2.2, -73.0, JIN.x + 4, -62, t, { y: JIN.y, armR: [1.2, .2], elbowR: .5, look: GE, lookAmt: .4 }); }
    else { go(GE, [[jt + 1.2, JIN.x - 2.2, -73.0], [jt + 4.2, JIN.x - 2.6, -75.4, { yaw: N }]], t, { y: JIN.y, armR: [.5, .2] }); go(TU, [[jt + 1.4, JIN.x + 2.2, -73.0], [jt + 4.4, JIN.x + 2.6, -75.4, { yaw: N }]], t, { y: JIN.y }); }
    at(JZ, JIN.x - 4.0, -72.0, JIN.x - 6, -62, t, { y: JIN.y });
    at(JW, JIN.x, -72.2, JIN.x, -62, t, { y: JIN.y });
    at(JH, JIN.x + 4.0, -72.0, JIN.x + 6, -62, t, { y: JIN.y });
  } else if (t >= igT) {
    if (ashesOK()) standActing(IG, QIN.x, -4.5, QIN.x + 20, 30, QIN.top, ashesActs().IG(t), t); // (round 02, 16-A: the fist an act beat on a straight arm)
    else at(IG, QIN.x, -4.5, QIN.x + 20, 30, t, { y: QIN.top, armR: t > X('ignis-strongest', 1.2) ? [1.95, .38] : undefined, elbowR: .25 });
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
  // the siege is at night (between the night beacons and the fall; the user, 2026-11-26: "keep the night"). Its one
  // strong light is the city burning inside the walls, north of the gate: low, warm, from there for every shot (a light
  // that moved with the lens read as "a light source at this corner"); the night sky gives a dim, cool fill overhead
  // the siege's night (2026-11-27, second look: the first was too dark to see the horde in the wide shots): a deep blue
  // sky with the burning city's orange low on its horizon, the fires' warm key and the sky's fill strong enough that the
  // dark End-Walkers stand against lit ground, and a haze lighter than they are, so a distant horde reads as silhouettes
  // (third look, 2026-11-28: the ram inside the gate, in the walls' shadow from the low key, was still too dark: more of
  // the sky's fill and a little more exposure)
  siegeNight: { sun: [0, .35, -1], sunColor: 0xffa060, sunI: 2.6, hemiSky: 0x7c8ac0, hemiGround: 0x4a382e, hemiI: 1.75, top: 0x18234a, horizon: 0xa8583a, glow: 0xff8a44, fog: 0x3a3246, exposure: 1.5, hills: 0x231c2c },
};
const SETS = {
  oath: { look: 'day', focus: [GX, G0, 30] }, qin: { look: 'volcano', focus: [QIN.x, G0, 0], key: 3 }, chu: { look: 'swamp', focus: [CHU.x, G0, CHU.z], key: 4 }, qi: { look: 'coast', focus: [101, G0, 34] }, yan: { look: 'snow', focus: [YAN.x, G0, -60] }, jin: { look: 'day', focus: [JIN.x, G0, -72] },
  beacon: { look: 'day', focus: [LX, TOWER_Y, LZ] }, garden: { look: 'day', focus: [CX, G0, CZ] }, disinherit: { look: 'day', focus: [TH[0], G0 + 3, 2] }, scheme: { look: 'dusk', focus: [TH[0], G0 + 3, 2], key: 4 },
  light: { look: 'night', focus: [LX, TOWER_Y, LZ], key: 3 }, realms: { look: 'night', focus: [QIN.x, G0, 0], key: 4 }, rchu: { look: 'night', focus: [CHU.x, G0, CHU.z], key: 4 }, rqi: { look: 'night', focus: [VX, G0, VZ], lamps: [84, 72, 96, 84], key: 4 }, ryan: { look: 'night', focus: [YAN.x, G0, YAN.z], key: 4 }, rjin: { look: 'night', focus: [JIN.x, G0, JIN.z], key: 4 },
  ride: { look: 'night', focus: [0, G0, -40], key: 3 }, prank: { look: 'dawn', focus: [GX, G0, 95] }, again: { look: 'dawn', focus: [GX, G0, 95] },
  rift: { look: 'dusk', focus: [TH[0], G0, 4] }, rvoid: { look: 'void', focus: [DX, G0, DZ], key: 3 },
  siege: { look: 'siegeNight', focus: [GX, G0, 84], key: 2 }, sbeacon: { look: 'night', focus: [LX, TOWER_Y, LZ], key: 3 },
  nqin: { look: 'night', focus: [QIN.x, G0, 0], key: 4 }, nqi: { look: 'night', focus: [VX, G0, VZ], lamps: [84, 72, 96, 84], key: 4 }, nyan: { look: 'night', focus: [YAN.x, G0, YAN.z], key: 4 }, njin: { look: 'night', focus: [JIN.x, G0, JIN.z], key: 4 }, nchu: { look: 'night', focus: [CHU.x, G0, CHU.z], key: 4 },
  fall: { look: 'night', focus: [LX, TOWER_Y, LZ], key: 3 }, ashes: { look: 'ash', focus: [GX, G0, 40] }, emove: { look: 'dawn', focus: [56, G0 + 2, -22] }, east: { look: 'ash', focus: [EAST.x, G0, EAST.z] }, aqin: { look: 'dusk', focus: [QIN.x, G0, 0], key: 3 },
};
const mixLook = (a, b, k) => Object.fromEntries(Object.keys(a).map(key2 => [
  key2,
  ['sunColor', 'hemiSky', 'hemiGround', 'top', 'horizon', 'glow', 'fog', 'hills'].includes(key2)
    ? new T.Color(a[key2]).lerp(new T.Color(b[key2]), k).getHex()
    : Array.isArray(a[key2]) ? a[key2].map((x, i) => lerp(x, b[key2][i], k)) : lerp(a[key2], b[key2], k),
]));
const HILLS_OF = { blueNight: 'night', voidNight: 'void', neutralNight: 'night' }; // by day each realm keeps its own hills
function light(name, t) {
  const S0 = SETS[name] ?? SETS.oath;
  let base = LOOK[S0.look];
  if (name === 'again') base = t > X('n-nobody-came', -.4) ? LOOK.night : LOOK.dawn;
  if (name === 'ride') base = mixLook(LOOK.night, LOOK.dawn, ease(clamp((t - X('n-dawn', -1)) / 3)));
  if (name === 'rift' && t >= X('mordrek-oath', -1.4)) base = LOOK.void;
  const Lk = { ...base, ...S0.tint, focus: S0.focus };
  // a shot with a named look is lit by the rig (stage.onFrame, after this): no sun, fog or sky by hand, and no lamp on
  // the lens. A shot under natural keeps this light (rig.keeps), and the rig adds the lens and its fill after it.
  const sh0 = shotAt(t), L0 = sh0?.look, looked = rig.enabled && !!(typeof L0 === 'function' ? L0(t) : L0) && !rig.keeps(sh0, t);
  if (!looked) rig.off(), applyLook(stage, Lk, { fogNear: 80, fogFar: ['night', 'siegeNight', 'void', 'swamp'].includes(S0.look) ? 260 : 360 });
  // (13-12, build-critic round 01) the stage's block clouds are white boxes lit by their own emissive in a night sky: left
  // out of the nights of clips 13-14 (CINEMATIC_LOOK.md: bloom on what glows, "and nothing else burnt to white")
  if (stage.clouds && !looked && t >= 516.1 && t < 622 && ['night', 'siegeNight'].includes(S0.look)) stage.clouds.visible = false;
  // (clips 11-12, round 01, second builder: 12-11, and seen at 476.1 and 451.7) the same over the siege's prologue and the
  // realms' night answers, and over the void sky at the world's edge, where they stood as white boxes in the purple
  if (stage.clouds && !looked && t >= 433 && t < 516.1 && (['night', 'siegeNight', 'void'].includes(S0.look) || (name === 'rift' && t >= X('mordrek-oath', -1.4)))) stage.clouds.visible = false;
  if (stage.clouds && !looked && name === 'again' && t > X('n-nobody-came', -.4)) stage.clouds.visible = false; // (round 02, 10-04: two white clouds in "Nobody came"'s night)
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
  // the lamp on the lens is the old film's (?look=off): under natural its weak fill near the lens takes its place
  keyBase = looked || rig.enabled ? 0 : (S0.key ?? 1.2) * 6;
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
/** Over the face of a body lying on its back: above the head, toward the feet and a little to one side, looking down
 *  at it (clips 9-12, 12-04: frameFor sizes a standing figure; a lying one "comes back short", CAMERA_SHOTS.md limits) */
/** (12-04, round 02: "Goodnight" was looked down on from over his head three times, its face rolled 30 degrees in the
 *  picture and the lens inside him on its first frame; the method changed) a lens set from the picture: beside the lord's
 *  bed on its open side, 0.9 m over the mattress, square to the face he turns to it on the pillow, the candle low behind
 *  his head; it moves in 7% over the shot. Typed: frameFor sizes standing figures only (CAMERA_SHOTS.md limits). */
// (round 02, after the rebuild: from beside the bed the face was in profile under the quilt's fold, rolled 50 degrees in
//  the picture with the candle's glare over it, heads12.json faceToLens 0.1; now from over his knees, 1.5 m down the bed
//  and 1 m over his face, square to the face lying up the pillow, the candle out of the picture to the left)
// (round 02, for the lead's final rebuild: j2 had his face in the picture but rolled 25-30 degrees, the quilt's fold over
//  his chin and, on the first frame, the lens inside him: it read his head before he was laid in the bed on that frame)
//  The lens is set from the bed, not from the figure: his head lies 1.51 m up the bed from BED_LIE and 0.70 m over the
//  floor (studies/goodnight.mjs, the film's florin() laid as the film lays him); 1.0 m toward his feet and 1.6 m up,
//  square to the face, looking at the face (0.22 m toward the crown from the neck), no side offset (16 degrees of roll)
const BED_HEAD = v(BED_LIE.x, G0 + .70, BED_LIE.z - 1.51), BED_FEET = v(0, 0, 1);
const bedSide = (t, k = 0) => ({ pos: BED_HEAD.clone().addScaledVector(BED_FEET, 1.0 - .1 * k).add(v(0, 1.6 - .05 * k, 0)), look: BED_HEAD.clone().addScaledVector(BED_FEET, -.22).add(v(0, .22, 0)), fov: 32 });
const overFace = (a, { up = 1.25, toFeet = .85, side = .35, fov = 34 } = {}) => () => {
  const h = headPos(a, v()), f = (a.hips ?? a).getWorldPosition(v()).sub(h).setY(0).normalize(), r = v(-f.z, 0, f.x);
  return { pos: h.clone().addScaledVector(f, toFeet).addScaledVector(r, side).add(v(0, up, 0)), look: h.clone().addScaledVector(f, .12), fov };
};
const PY = TOWER_Y, BY = WALL_TOP;
// (build-critic round 01, clips 13-16: 13-01, 13-06, 13-07) the gate's melee cut as single fights (CAMERA_SHOTS.md section
// 20, SWORD_FIGHT.md section 6): each exchange in a two-shot at knee height from the side of the line, both whole and
// both sharp (twoSharp: the sword-fight test's pair()), a board from the attacker's end, one action a shot
// (FIGHT_PACE), a fight's whip (fightWhip) between two fights. The lenses read the fighters' marks (pure functions of
// the siege's time), so a framing is the same whenever it is asked.
const GM = { bram: t => GD?.marks.bram(t) ?? { x: GX, z: 72.4, yaw: Math.PI }, e4: t => GD?.marks.e4(t) ?? { x: GX, z: 75.3 }, e1: t => GD?.marks.e1(t) ?? { x: GX, z: 75.2 },
  g3: t => GP?.marks.g3(t) ?? { x: GX + 3.5, z: 71.4 }, e3: t => GP?.marks.e3(t) ?? { x: GX + 3.5, z: 73.9 }, g6: t => GP?.marks.g6(t) ?? { x: GX - 1, z: 65 }, e5: t => GP?.marks.e5(t) ?? { x: GX - 3.3, z: 65 } };
/** A pair's two-shot: from `side` (1 / -1) of the line from a's mark to b's, d m off, h m up, az degrees round toward b,
 *  turning `turn` degrees and closing `push` m a second from t0, looking `up` m over the ground between them; both sharp. */
const pairCam = (A, B, ma, mb, { side = 1, az = 0, d = 5.2, h = .62, up = 1.3, fov = 40, roll = 0, turn = 0, push = 0, t0 = 0, bias = 0 } = {}) => twoSharp(t => {
  const a = ma(t), b = mb(t), dx = b.x - a.x, dz = b.z - a.z, n = Math.hypot(dx, dz) || 1, ux = dx / n, uz = dz / n, px = -uz * side, pz = ux * side;
  const k = (az + turn * (t - t0)) * Math.PI / 180, dd = d - push * (t - t0), mx = (a.x + b.x) / 2 + bias * dx / 2, mz = (a.z + b.z) / 2 + bias * dz / 2, gy = G(mx, mz);
  return { pos: v(mx + (px * Math.cos(k) + ux * Math.sin(k)) * dd, gy + h, mz + (pz * Math.cos(k) + uz * Math.sin(k)) * dd), look: v(mx, gy + up, mz), fov, roll };
}, A, B);
/** A fixed lens that looks at a mark (and keeps both sharp): over a shoulder at the face or the board a blow is for */
const atMark = (pos, m, { up = 1.4, fov = 36, roll = 0, A = null, B = null, drift = [0, 0, 0], t0 = 0 } = {}) => { const c = t => { const p = m(t), dt = t - t0; return { pos: v(pos[0] + drift[0] * dt, pos[1] + drift[1] * dt, pos[2] + drift[2] * dt), look: v(p.x, G(p.x, p.z) + up, p.z), fov, roll }; }; return A && B ? twoSharp(c, A, B) : c; };
/** A face in a medium close, three-quarter from its front (`side` degrees round toward the sword hand), from the mark's way */
const faceAt = (m, { side = 35, dist = 2.8, h = 1.85, up = 2.0, fov = 30, roll = 0, push = .25, t0 = 0 } = {}) => t => { const p = m(t), f = [-Math.sin(p.yaw), -Math.cos(p.yaw)], r = [Math.cos(p.yaw), -Math.sin(p.yaw)], k = side * Math.PI / 180, d = dist - push * (t - t0), gy = G(p.x, p.z);
  return { pos: v(p.x + (f[0] * Math.cos(k) + r[0] * Math.sin(k)) * d, gy + h, p.z + (f[1] * Math.cos(k) + r[1] * Math.sin(k)) * d), look: v(p.x + f[0] * .1, gy + up, p.z + f[1] * .1), fov, roll }; };
/** (round 01, seen in the frames of 15:19: "Run!" had Bram's mouth under the subtitle, "Why did no one come" the kneeling
 *  king's head filling the frame) a face in a medium close from the HEAD's own place, whatever the body does (a crouch, a
 *  lean, a kneel: frameFor comes back short on those, CAMERA_SHOTS.md known limits): `side` degrees round from the front
 *  the mark faces, `dist` m off and `dh` m over the eyes, looking at the face; the head is centred, above the subtitles. */
const faceHead = (fig, m, { side = 30, dist = 2.9, dh = .1, fov = 30, push = .2, t0 = 0, floor = .45, aim = -.04 } = {}) => t => { const p = m(t), h = headPos(fig, v()), f = [-Math.sin(p.yaw), -Math.cos(p.yaw)], r = [Math.cos(p.yaw), -Math.sin(p.yaw)], k = side * Math.PI / 180, d = dist - push * Math.max(0, t - t0);
  const px = h.x + (f[0] * Math.cos(k) + r[0] * Math.sin(k)) * d, pz = h.z + (f[1] * Math.cos(k) + r[1] * Math.sin(k)) * d;
  return { pos: v(px, Math.max(h.y + dh, G(px, pz) + floor), pz), look: v(h.x, h.y + aim, h.z), fov }; }; // (never in the ground: a man lying down has his head 0.3 m up; floor: over what lies round him)
/** (14-04, round 01, seen at 570.4-577.0: 4.5 m ahead of the king and 0.25 m over his head the lens was inside the steps
 *  they climb: 6.7 s of rock) ahead of the two on their way up and to one side, riding `over` m above the highest ground
 *  within a metre of it, looking down the steps at their faces. dir: their way (the route's), unit. */
const fleeCam = (a, b, dir, { ahead = 4.4, side = 1.4, over = 1.9, fov = 40 } = {}) => () => { const ha = headPos(a, v()), hb = headPos(b, v()), mid = ha.clone().lerp(hb, .35), r = v(-dir[1], 0, dir[0]);
  const pos = mid.clone().add(v(dir[0] * ahead, 0, dir[1] * ahead)).addScaledVector(r, side); pos.y = Math.max(mid.y + .4, hiGround(pos.x, pos.z, 1.0) + over); return { pos, look: mid.clone().add(v(0, -.25, 0)), fov }; };
const MLENS = {}; // the melee's lenses, by shot
// (round 01, the builder that took over) "On the board", "Run!", "Out of the duck", "Alone", "He rises" and "The last charge"
// were chosen by a search on the kit's figures as the film plays them (build-critic/round-01/builder-13-16/tools/
// lens-search4.mjs): both fighters' heads in every frame, no fighter or gatehouse wall nearer than 2.2 m over more than
// 16% of the frame, nothing of the gatehouse between the lens and a chest. The battle table's figures are not in it.
{
  const F1 = 1 / 30, T_BOARD = B_ + 2.1333, T_STEEL = B_ + 2.6, T_RUN0 = PT.p1 - 11 * F1;
  // (round 01, seen at 541.7-542.2 and check-film-crowdcam: the east gate tower's courtyard face, z 74 from x GX+4.5, stood 1-1.5 m beside the lenses on this side and filled their left third) turned toward the courtyard, clear of it
  MLENS.clash = pairCam(g3, EW[3], GM.g3, GM.e3, { side: -1, az: -24, d: 5.0, h: .6, up: 1.45, fov: 40, turn: 6, push: .3, t0: PT.c1 - 4 * F1 });
  // (round 01, seen at 542.4-542.5: from 2.55 m up E4's arm was a soft slab over the board) higher in the gate's passage, past his sword shoulder and over it: the board's face and the blade on it beside his head
  MLENS.board = atMark([GX + 1.4, G0 + 4.4, 78.6], GM.bram, { up: 1.55, fov: 38, A: BR, B: EW[4], drift: [-.15, -.05, -.1], t0: T_BOARD - 6 * F1 });
  MLENS.steel = pairCam(BR, EW[4], GM.bram, GM.e4, { side: 1, az: -14, d: 4.7, h: .62, up: 1.45, fov: 40, turn: 5, push: .3, t0: T_STEEL - 6 * F1 });
  MLENS.kick = fightWhip(pairCam(g6, EW[5], GM.g6, GM.e5, { side: 1, az: -10, d: 6.2, h: .5, up: 1.25, fov: 42, push: -.4, bias: -.2, t0: T_RUN0 }), { at: T_RUN0, from: MLENS.steel });
  // (build-critic round 02, 13-A/13-R: at 60 degrees round his face was 64-95 degrees off the lens, the cheek guard to it)
  // he turns to the emperor for the line and E4 circles out to his left (brokenGateDuel.js); from 20 degrees off his front,
  // a little under his eyes: his face within 30 degrees of the lens on every frame, nothing between (tools/run-lens.mjs)
  MLENS.run = faceHead(BR, GM.bram, { side: 20, dist: 3.2, dh: -.15, fov: 30, push: .2, t0: X('b-go', .3) }); // (round 01: his head in a crouch was below the lens's aim, the mouth under the subtitle)
  MLENS.king = t => { const dt = t - X('b-go', 1.2), h = K.head ? K.head.getWorldPosition(v()) : v(GX - 1.5, WALL_TOP + 2.2, BAL_Z); return { pos: v(GX + .4 - .3 * dt, G0 + 9.0 + .1 * dt, 72.2), look: h.add(v(0, -.35, 0)), fov: 34 }; }; // (round 02, 13-H / G13-13: from 6.4 m up the parapet filled 60 % of the frame; from 9 m it clears the wall's top 1.2 m under the line to him: waist up) // (from the courtyard up at the balcony: he turns and runs)
  MLENS.bind = pairCam(g3, EW[3], GM.g3, GM.e3, { side: -1, az: -20, d: 5.4, h: .8, up: 1.75, fov: 42, turn: -5, push: .3, t0: PT.c4 - 10 * F1 }); // (round 01, check-film-camera: the overhead on the high blade, 2.6 m up, landed out of the picture at d 4.6; check-film-crowdcam: the tower's face within 2.2 m at az -4)
  // (round 01, seen at 547.0-547.3: from behind End-Walker 3 his back hid the cut and the guard) the clash's side, a little toward the End-Walker's end and higher: the guard's front as the rising cut goes through and he goes down on his side, toward the lens's right
  MLENS.g3down = pairCam(g3, EW[3], GM.g3, GM.e3, { side: -1, az: -10, d: 5.4, h: 2.4, up: 1.1, fov: 44, push: .2, t0: PT.c5 - 12 * F1 }); // (high, onto the fall: not a repeat of "Borne down" at knee height; clear of the tower)
  MLENS.under = pairCam(BR, EW[4], GM.bram, GM.e4, { side: 1, az: -22, d: 4.8, h: .6, up: 1.35, fov: 40, turn: 7, push: .35, t0: B_ + 7.3333 - 10 * F1 });
  // (round 01, seen at 548.1-548.3: 2.5 m from Bram his arm and face filled the frame, the cut and E4 out of it) a two-shot from his sword side, square to the pair (22 degrees from "Under the cut"), clear of the west tower
  MLENS.through = pairCam(BR, EW[4], GM.bram, GM.e4, { side: 1, az: -20, d: 5.0, h: 1.8, up: 1.2, fov: 38, turn: 4, push: .25, t0: B_ + 7.9667 - 7 * F1 }); // (job 3: at az 0 the west gate leaf, swung open into the courtyard, stood 1-3 m off and covered the right half; searched again with the leaves in, tools/lens-search6.mjs; high, a cut from "Under the cut"'s low angle)
  MLENS.g6down = pairCam(g6, EW[5], GM.g6, GM.e5, { side: 1, az: 12, d: 5.2, h: .6, up: 1.3, fov: 40, turn: -6, push: .3, t0: PT.p3 - 8 * F1 });
  // (round 01, seen at 549.8-550.3: a black slab filled the right half and E1 was lost on his own blow) the blow that kills him past Bram's sword shoulder at E1's face (SWORD_FIGHT.md section 6), from the courtyard, clear of the west side
  MLENS.e1 = atMark([GX - 1.3, G0 + 2.6, 70.6], GM.e1, { up: 2.0, fov: 36, A: BR, B: EW[1], drift: [.1, 0, .15], t0: M_ + 2.0333 - 10 * F1 });
  const GV = t => GD?.marks.vl(t) ?? { x: GX, z: 76.4 };
  MLENS.alone = atMark([GX + 2.2, G0 + 5.2, 78.6], GM.bram, { up: 1.35, fov: 38, A: BR, B: VL, drift: [-.1, -.05, -.1], t0: M_ + 7.0 }); // (round 01, seen at 555.15-555.4: at 3.3 m up his sword arm crossed the line to the board, a dark slab over it; now over his shoulder, still in the arch)
  MLENS.sparks = pairCam(BR, VL, GM.bram, GV, { side: 1, az: -30, d: 4.4, h: .7, up: 1.75, fov: 42, turn: 4, push: .2, t0: M_ + 8.4 });
  // (build-critic round 02, 13-F / G13-06: from 0.6 m up a dead guard's raised sword arm, 1-2 m off, filled 60 % of the frame
  //  at 557.8; the dead now lie flat, DEAD_FLAT) over the dead, 1.25 m up
  MLENS.thrown = pairCam(BR, VL, GM.bram, GV, { side: 1, az: -34, d: 6.0, h: 1.25, up: 1.4, fov: 44, push: -.3, bias: -.3, t0: M_ + 9.5 });
  MLENS.charge = pairCam(BR, VL, GM.bram, GV, { side: 1, az: -30, d: 5.6, h: .6, up: 1.5, fov: 44, turn: 4, push: .2, t0: N_ - .2 }); // (13-14, round 01, seen at 559.9-562.65: at az -35 Bram was half out of the left edge while he was 6 m from Vex-Ahl)
  MLENS.steel2 = pairCam(BR, VL, GM.bram, GV, { side: 1, az: -26, d: 4.4, h: .7, up: 1.7, fov: 40, turn: 5, push: .25, t0: N_ + 3.0 });
  MLENS.bind2 = pairCam(VL, BR, GV, GM.bram, { side: -1, az: 22, d: 4.6, h: .55, up: 1.6, fov: 40, turn: -5, push: .25, t0: N_ + 4.15 });
  MLENS.final = pairCam(BR, VL, GM.bram, GV, { side: 1, az: -6, d: 5.6, h: .95, up: 1.3, fov: 42, push: .15, t0: N_ + 5.25 }); // (round 02, 13-E)
  MLENS.times = { T_BOARD, T_STEEL, T_RUN0 };
}

const shots = [
  // I · The Hallowed Crown
  shot(0, 'oath', 'The Hallowed Citadel', mv([GX + 60, G0 + 46, 150], [GX + 20, G0 + 34, 112], [GX, G0 + 8, 26], [GX, G0 + 16, -6], 42, 40)),
  shot(X('n-open', 3.4), 'oath', 'The throne', mv([GX + 12, G0 + 8, 22], [GX + 8, G0 + 6, 16], [TH[0], G0 + 6, 0], [TH[0], G0 + 5, 0], 40)),
  // (02-01: the throne's 9.5 s on one lens cut in three: the hall, the emperor's lazy wave (act beats on an idle), the court round the dais)
  shot(CUT_A.hall2, 'oath', 'Aurelian', framedA(K, CUT_A.hall2 + .8, kingCU(-25)), { focus: K }),
  shot(CUT_A.dais, 'oath', 'The dais', framedA([K, VE, BR, MA], CUT_A.dais + 1, { size: .55, side: 8, height: 'knee', fov: 40 }), { focus: K }),
  shot(X('n-five', -.3), 'oath', 'Five great realms', mv([GX + 26, G0 + 64, 120], [GX + 10, G0 + 72, 104], [GX - 30, G0, -6], [GX - 46, G0, -16], 58, 62)),
  // (clips 2-3, build-critic round 01, group A: the realms' lenses found by frameFor through framedShot, 3-4.5 s a place)
  // (round 02, G02-03: the raised crossbow off the top: headroom .26 at size 1.0 put the lens against his body, a black frame (builder-01-04/frames/c2/t36100.jpg): back to round 01's lens for the lead's rebuild)
  shot(X('n-five-qin', -.3), 'qin', 'Warlord Ignis', framedR('qin', IG, X('n-five-qin', 1.4), kindA('lowHero', { size: 1.2, side: -30, also: [IG.props.crossbow] })), { focus: IG }),
  // (build-critic round 02, A2-08, G02-01, stalled: the declared dusk did not light it, 0.04 then 0.06, 62% black: from side
  //  70, south of the file, the lens looked north into the blackstone wall 9 m tall behind them) the method changed: the lens
  //  is ahead of the file and to its south, at the shin (CAMERA_SHOTS S2), looking back along it to the west, where the
  //  sky, the terracotta mesas and the lava pools are; the wall is a band at the edge, not the ground of the picture (seen:
  //  0.11-0.12, the dusk sky behind the file; its second key travelled into a red wall, 0.05: one key, the film's push)
  shot(X('n-five-qin', 2.6), 'qin', 'The Redstone Legion', framedR('qin', pillagers.slice(1, 5), X('n-five-qin', 3.4), kindA('lineUp', { size: .6, side: 30 }))),
  shot(X('n-five-chu', -.3), 'chu', 'The Bog-Benders', framedR('chu', [VI, BA, ...bogs.slice(0, 2)], X('n-five-chu', 1.5), kindA('lineUp', { size: .62, side: 15 })), { focus: VI }),
  // (round 02, A2-09, G02-05: a close-up of her hat, her face under the subtitles; the close-up's Dutch tilt) her hat counted
  // in her head's height (it is in its corners), the face above the subtitle band, the lens travelling round her
  shot(X('n-five-chu', 3.4), 'chu', 'Spymaster Vira', framedR('chu', VI, X('n-five-chu', 4.4), kindA('closeUp', { size: 1.1, side: -25, tilt: 4, headroom: .05 }), [{ t: X('n-five-chu', 6.8), side: -10 }]), { focus: VI }),
  // (round 02, A2-10, G02-02: from the knee the lens stood behind the quay's sandstone parapet, half the frame, Florin cut
  //  by the edge) Florin is the subject, the scholar and two mariners kept in the picture (also), from the chest over the
  //  parapet, travelling round him through the 5 s of the line
  shot(X('n-five-qi', -.3), 'qi', 'The Merchant Lords', framedR('qi', FL, X('n-five-qi', 1.7), { size: .72, side: 18, height: 'chest', fov: 40, also: [QS, mariners[0], mariners[1]] }, [{ t: X('n-five-qi', 4.4), side: 34 }]), { focus: FL }),
  shot(X('n-five-yan', -.3), 'yan', 'The Frost-Iron Vigil', framedR('yan', AA, X('n-five-yan', 1.4), kindA('twoShot', { size: 1.05, side: -25, height: 'chest', headroom: .2, also: norths.slice(0, 2) }), [{ t: X('n-five-yan', 4.6), side: -12 }]), { focus: AA }),
  // (build-critic round 02, A2-12, G03-01, stalled twice: "where villager and piglin stood beneath one banner" was said
  //  over George and Tusker, 0.3 s after the people's shot ended (check-film-story: MISSING n-five-jin, seen 0 s), and the
  //  banner was poles at the top edge seen through the gate's pillars) the method changed: the order follows the words.
  //  The lords of Jin first, on "the stout citadel of Jin"; then, from inside the gate at the shin, the people standing
  //  side by side under the banner, its cloth and top inside the picture (also), held through the words and on
  shot(X('n-five-jin', -.3), 'jin', 'George and Tusker', faceR('jin', [GE, TU], X('n-five-jin', 1.4), kindA('twoShot', { size: 1.3, height: 'chest' }), [X('n-five-jin', -.3), X('n-five-jin', 3.6)], [...wardens, ...piglins, JZ, JH]), { focus: GE }),
  shot(X('n-five-jin', 3.6), 'jin', 'Jin, the Grand Citadel', framedR('jin', [...wardens, ...piglins], X('n-five-jin', 4.6), { size: .42, side: 0, height: 'shin', fov: 56, headroom: .02, also: [JIN_BANNER, v(JIN.x, G0 + 11.3, -76.5)] }, [{ t: X('n-five-jin', 7.8), size: .46 }], false), { focus: JW }),
  // (clips 2-4, build-critic round 01, group A: lenses found by frameFor through framedShot as directOath poses the court,
  //  from the floor at three-quarters, each listener's reaction cut in on its face-script time; no single face past 3 s.
  //  A lord at the step is filmed from 55-75 degrees round: nearer his front the lens stood in the dais's bottom steps)
  shot(X('n-oath', -.8), 'oath', 'The lords climb the avenue', framedA([IG, VI, FL], X('n-oath', -.4), { size: .55, side: 0, height: 'chest', fov: 38, headroom: .1 }, [1.2, 2.4, 3.6].map(d => ({ t: X('n-oath', -.4 + d) })), false), { focus: IG }), // (round 01, second builder: from their side at the shin the travelling lens went through the avenue's trees and pillars, 100% of the frame at 1:09.3: ahead of them on the avenue's middle, their faces to it)
  shot(X('n-oath', 3.5), 'oath', 'The court', mv([GX + 3, G0 + 4.2, 20], [GX + 2.6, G0 + 3.8, 17.5], [TH[0], DAIS_Y + 1.6, TH[1]], [TH[0], DAIS_Y + 1.5, TH[1]], 42), { focus: K }),
  shot(X('h-ignis', -.2), 'oath', 'The herald calls Ignis', framedA(HE, X('h-ignis', 1.0), { size: 1.25, height: 'knee', side: -30, tilt: 0, fov: 38, also: [HE.handR] }), { focus: HE }), // (round 02, G03-04: the 4 degrees of tilt rolled his head in the frame)
  // (round 01, second builder) every lord's shot takes its side from bestSide (faceA, above), not a typed one: the
  // typed sides of 55-75 degrees showed Ignis's and George's backs, Aaron's hood and Vira's staff across her face; and a
  // court is filmed level (tilt 0: closeUp's 10 degrees of Dutch tilt rolled every head in the frame)
  shot(CUT_A.igShow, 'oath', 'Ignis', faceA(IG, X('ignis-gift', 1.0), kindA('twoShot', { size: 1.3, height: 'chest', also: [IG.props.crossbow] }), [CUT_A.igShow, CUT_A.igSmile]), { focus: IG }),
  shot(CUT_A.igSmile, 'oath', 'The emperor is pleased', framedA(K, CUT_A.igSmile + .5, kingCU(20)), { focus: K }),
  shot(CUT_A.igFire, 'oath', 'Fireproof', faceA(IG, CUT_A.igFire + .8, kindA('closeUp', { size: 1.8, tilt: 0, also: [IG.props.crossbow] }), [CUT_A.igFire, CUT_A.igMostly]), { focus: IG }),
  shot(CUT_A.igMostly, 'oath', '...Mostly', framedA(K, CUT_A.igMostly + .5, kingCU(-18)), { focus: K }),
  shot(CUT_A.heVira, 'oath', 'The herald', faceA(HE, X('h-vira', 1.0), kindA('closeUp', { size: 1.8, tilt: 0, also: [HE.handR] }), [CUT_A.heVira, CUT_A.vira]), { focus: HE }),
  shot(CUT_A.vira, 'oath', 'A potion of friendship', faceA(VI, X('vira-gift', .6), kindA('twoShot', { size: 1.25, height: 'chest', also: [VI.props.potion] }), [CUT_A.vira, CUT_A.kSmile], [BA]), { focus: VI }),
  shot(CUT_A.kSmile, 'oath', 'The emperor smiles', framedA(K, CUT_A.kSmile + .5, kingCU(15)), { focus: K }),
  shot(CUT_A.insists, 'oath', 'My assassin insists', faceA([VI, BA], CUT_A.insists + .9, kindA('twoShot', { size: 1.2, height: 'chest', fov: 42, also: [VI.props.potion] }), [CUT_A.insists, CUT_A.tryIt]), { focus: BA }),
  shot(CUT_A.tryIt, 'oath', 'Try it', framedA([K, VE], CUT_A.tryIt + .5, kindA('twoShot', { size: 1.15, side: -10 })), { focus: K }),
  shot(CUT_A.back, 'oath', 'The court steps back', framedA(courtiers.slice(0, 3), CUT_A.back + .7, { size: .7, side: 20, height: 'chest', fov: 40 })), // (round 01, second builder: from the waist the yard's grass covered 38% of the frame, check-film-crowdcam)
  shot(X('h-florin', -.2), 'oath', 'The herald calls Florin', faceA(HE, X('h-florin', 1.0), { size: .75, height: 'shin', fov: 40, also: [HE.handR] }, [X('h-florin', -.2), CUT_A.florin]), { focus: HE }),
  shot(CUT_A.florin, 'oath', 'Lord Florin', faceA(FL, X('florin-gift', .3), { size: 1.0, height: 'chest', fov: 38, also: [mariners[0], mariners[1], GOLD] }, [CUT_A.florin, CUT_A.kJoy], [mariners[0], mariners[1]]), { focus: FL }),
  shot(CUT_A.kJoy, 'oath', 'The emperor delights', framedA(K, CUT_A.kJoy + .5, kingCU(-15)), { focus: K }),
  shot(CUT_A.heavy, 'oath', 'The heaviest', faceA(FL, CHEST_SAG + .2, kindA('twoShot', { size: 1.1, height: 'chest', also: [GOLD] }), [CUT_A.heavy, CUT_A.aaron]), { focus: FL }),
  shot(CUT_A.aaron, 'oath', 'Ice from the top of the world', faceA(AA, X('aaron-gift', .4), { size: .95, height: 'chest', fov: 36, also: [GAME_ICE] }, [CUT_A.aaron, CUT_A.kSurprise], [], AA, [{ t: X('aaron-gift', 1.4) }], false), { focus: AA }),
  shot(CUT_A.kSurprise, 'oath', 'The emperor, surprised', framedA(K, CUT_A.kSurprise + .5, kingCU(20)), { focus: K }),
  shot(CUT_A.bigger, 'oath', 'It was bigger', faceA(AA, X('aaron-gift', 3.6), kindA('closeUp', { size: 1.8, tilt: 0, also: [GAME_ICE] }), [CUT_A.bigger, CUT_A.kDoubt]), { focus: AA }),
  shot(CUT_A.kDoubt, 'oath', 'On Tuesday', framedA(K, CUT_A.kDoubt + .5, kingCU(-20)), { focus: K }),
  shot(CUT_A.george, 'oath', 'Old George', faceA([GE, TU], X('george-gift', 2.3), { size: .9, height: 'chest', fov: 42, also: [TU, GIFTCROWN] }, [CUT_A.george, CUT_A.kBeams]), { focus: GE }),
  shot(CUT_A.kBeams, 'oath', 'The emperor beams', framedA(K, CUT_A.kBeams + .5, kingCU(10)), { focus: K }),
  shot(CUT_A.eats, 'oath', 'Tusker eats it', faceA([TU, GE], CROWN_GRAB, kindA('twoShot', { size: 1.25, height: 'chest', also: [GIFTCROWN] }), [CUT_A.eats, CUT_A.tribute], [], [GE, TU]), { focus: TU }),
  shot(CUT_A.tribute, 'oath', 'Did you eat the tribute?', faceA([GE, TU], X('george-ate', 1.0), kindA('twoShot', { size: 1.35, height: 'chest', fov: 42 }), [CUT_A.tribute, CUT_A.again]), { focus: GE }),
  shot(CUT_A.again, 'oath', 'Again?!', faceA(GE, CUT_A.again + .6, kindA('closeUp', { size: 1.9, tilt: 0 }), [CUT_A.again, CUT_A.shiny], [TU]), { focus: GE }),
  shot(CUT_A.shiny, 'oath', 'Tusker', faceA(TU, X('tusker-shiny', .6), kindA('closeUp', { size: 1.9, tilt: 0 }), [CUT_A.shiny, CUT_A.gDoubt], [GE]), { focus: TU }),
  shot(CUT_A.gDoubt, 'oath', 'George', faceA(GE, CUT_A.gDoubt + .5, kindA('closeUp', { size: 1.9, tilt: 0 }), [CUT_A.gDoubt, CUT_A.oath], [TU]), { focus: GE }),
  shot(CUT_A.oath, 'oath', 'Five banners, one oath', framedA(K, X('k-oath', 1.0), kindA('lowHero', { size: 1.0, side: -20, headroom: .22, also: [K.props.sceptre] })), { focus: K }), // (G04-04: the raised arm and the crown cut by the top: room above the head for the raise)
  shot(CUT_A.beacon, 'oath', 'When the Great Beacon burns', framedA(K, X('k-oath', 3.1), kingCU(30)), { focus: K }),
  shot(CUT_A.answer, 'oath', 'The lords answer', framedA([AA, GE, TU], X('k-oath', 4.5), { size: .95, side: 0, height: 'chest', fov: 38 }), { focus: GE }),
  shot(CUT_A.ignis, 'oath', 'Ignis answers', framedA([IG, VI], X('k-oath', 6.0), { size: 1.2, side: 10, height: 'chest', fov: 36 }), { focus: IG }),
  // (round 01, second builder: from the east at eye height the herald's dark coat filled the left 40% of the frame) the
  // bow seen as the one they bow to sees it: from the front, over the dais, every lord in the frame
  shot(CUT_A.bow, 'oath', 'They bow', framedA(LORDS, CUT_A.bow + 1.0, { size: .45, side: 0, height: 'high', fov: 44 })),

  // II · The Great Beacon
  shot(X('n-beacons', -1.4), 'beacon', 'The Great Beacon', mv([LX + 40, PEAK_Y + 10, LZ + 46], [LX + 26, PEAK_Y + 14, LZ + 30], [LX, PEAK_Y + 6, LZ], [LX, PEAK_Y + 8, LZ], 40)),
  // (round 02, B2-05-02: one 9.7 s crane showed one tower for "linked by stone towers to every realm") the crane cut to
  // 5.4 s, then from the beacon's tower top over the land to Jin's keep tower 92 m east, the lens turning on to Yan's
  // (STORY_CONSISTENCY rule 1)
  shot(X('n-beacons', 4.0), 'beacon', 'Linked by towers', mv([LX + 2.2, TOWER_Y + 2.6, LZ - .4], [LX + 2.4, TOWER_Y + 2.8, LZ - .6], [TOWERS.jin[0], TOWERS.jin[1] - 4, TOWERS.jin[2]], [TOWERS.yan[0], TOWERS.yan[1] - 4, TOWERS.yan[2]], 30, 34)),
  // (build-critic round 01, clips 5-8) every speaking shot is a lens found for its speaker as the scene poses him
  // (framedB: frameFor through framedShot, CAMERA_SHOTS.md 11), on the face's side (a three-quarter, never a back), and a
  // listener's reaction in the face script is a cut to that face on its time (FACIAL_ACTING.md 5); dialogue shots of
  // 1.4-4.6 s (CAMERA_SHOTS.md 3). The film's own push (pushOn) moves each one from its first frame.
  // 05-01: the polish, with the beacon he speaks of in the picture; the lens over the tower's floor, so stone and not
  // the white sky is behind him (05-02)
  shot(X('pell-forty', -.4), 'beacon', 'Old Pell', framedB(directBeacon, PE, X('pell-forty', 1.3), { size: .72, side: -35, height: 1.55, fov: 34, also: [BEACON_TOP] }), { focus: PE }),
  shot(X('pell-forty', 3.2), 'beacon', 'Forty years!', framedB(directBeacon, PE, X('pell-forty', 4.4), { size: 1.25, side: 'frontLeft', height: 1.9, fov: 30 }), { focus: PE }),
  shot(X('pell-shine', -.3), 'beacon', 'Lovely shine', framedB(directBeacon, PE, X('pell-shine', 1.0), { size: .8, side: -60, height: 'chest', fov: 32, x: -.25, also: [BEACON_TOP] }), { focus: PE }),

  // III · The Consort Who Never Laughed
  // 05-03: the establishing crane cut at 4.4 s (it ended on a gold block a metre from the lens), then the young emperor
  // and his laurel, then the feast and the dance
  shot(X('n-young-king', -1.2), 'garden', 'The garden', mv([44, G0 + 9, 18], [45.6, G0 + 8.2, 16.4], [CX, G0 + 1, CZ], [CX, G0 + 1.2, CZ], 42)),
  shot(CUT_B.youngKing, 'garden', 'The young emperor', framedB(directGarden, K, CUT_B.youngKing + 1.6, { size: .7, side: 'front', height: 'chest', fov: 34 }), { focus: K }),
  shot(CUT_B.feast, 'garden', 'Feasts and toga dances', framedB(directGarden, DANCERS, CUT_B.feast + 1.2, { size: .5, side: 'front', height: 'chest', fov: 38, also: [K] })),
  // 05-04: Bram from the emperor's side of the pavilion (it stood behind his back), the emperor's groggy answer, his line,
  // Bram's doubt (05-06: the close-up wide enough for the crown)
  shot(CUT_B.bram, 'garden', 'Bram', framedB(directGarden, BR, CUT_B.bram + 1.6, { size: .62, side: 'frontLeft', height: 'chest', fov: 32 }), { focus: BR }),
  shot(CUT_B.groggy, 'garden', 'The emperor yawns', framedB(directGarden, K, CUT_B.groggy + .8, { size: .75, side: 'frontLeft', height: 'chest', fov: 32 }), { focus: K }),
  shot(CUT_B.tomorrow, 'garden', 'Tomorrow', framedB(directGarden, K, X('k-tomorrow', .6), { size: 1.15, side: 'front', height: 'chest', fov: 28, headroom: .14 }), { focus: K }),
  shot(CUT_B.doubt, 'garden', 'Bram doubts', framedB(directGarden, BR, X('k-tomorrow', 2.7), { size: .85, side: 'frontLeft', height: 'chest', fov: 30, headroom: .2 }), { focus: BR }),
  // 06-01: she walks in, the lens ahead of her on her face's side (it rode behind her head), then her face as she stops
  shot(CUT_B.selene, 'garden', 'Selene arrives', framedB(directGarden, SE, CUT_B.selene + .3, { size: .62, side: 'frontRight', height: 'chest', fov: 34, ease: false }, [1.5, 2.7, 3.9, 4.7].map(d => ({ t: CUT_B.selene + .3 + d }))), { focus: SE }),
  shot(CUT_B.never, 'garden', 'She never laughed', framedB(directGarden, SE, CUT_B.never + .8, { size: 1.15, side: 'frontRight', height: 'chest', fov: 28 }), { focus: SE }),
  // 06-02: the decree in six shots: the court from behind the cast-out (his face and his point), their faces, the new
  // empress and the heir on the dais, his line, their grief on its time, Valen's laurel as they are led out
  shot(CUT_B.cast, 'disinherit', 'Cast aside', mv([TH[0] - 2.6, DAIS_Y + 1.5, STEP_Z + 6.8], [TH[0] - 2.2, DAIS_Y + 1.45, STEP_Z + 6.2], [TH[0], DAIS_Y + 1.2, TH[1] + 2.0], [TH[0], DAIS_Y + 1.1, TH[1] + 2.0], 46), { focus: K }),
  // (round 02, B2-06-05: the decree's point on faces 5 px wide for 4.4 s) after 2 s of the hall, his point at them in a
  // medium over the cast-out queen and prince (camera-shots 3 and 11)
  shot(X('n-cast-aside', 1.2), 'disinherit', 'Cast out', framedB(directGarden, K, X('n-cast-aside', 2.3), { size: .75, side: 'frontLeft', height: 'chest', fov: 34 }), { focus: K }),
  shot(CUT_B.maren, 'disinherit', 'Maren and Ilian', framedB(directGarden, [MA, IL], CUT_B.maren + 1.2, { size: .95, side: 'frontLeft', height: 'eye', fov: 34 }) /* (4.4 m over the floor showed the tops of their heads at 201-204: now level with their eyes, below the dais's lip) */, { focus: MA }),
  shot(CUT_B.court, 'disinherit', 'The new Empress', framedB(directGarden, [K, SE, VA], CUT_B.court + 1.0, { size: .5, side: 'front', height: 'waist', fov: 38 }), { focus: K }),
  shot(CUT_B.heir, 'disinherit', 'The new heir', framedB(directGarden, K, X('k-new-heir', .6), { size: 1.0, side: 'front', height: 'chest', fov: 30, x: .2 }), { focus: K }),
  shot(CUT_B.grief, 'disinherit', "Maren's grief", framedB(directGarden, [MA, IL], X('k-new-heir', 1.4), { size: 1.1, side: 'frontRight', height: 'eye', fov: 30 }), { focus: MA }),
  // (round 02, B2-06-02: "cast out his lawful Queen Maren" and nobody was seen to go) Maren and Ilian led out between the
  // guards, the lens travelling with them on their faces' side, her look back at the emperor
  shot(CUT_B.led, 'disinherit', 'Led out', framedB(directGarden, [MA, IL], CUT_B.led + .7, { size: .5, side: 'front', height: 'chest', fov: 38, ease: false, clear: false }, [.7, 1.4].map(d => ({ t: CUT_B.led + .7 + d }))), { focus: MA }),
  shot(CUT_B.laurel, 'disinherit', 'Valen shall wear the laurel', framedB(directGarden, [K, VA], X('k-new-heir', 5.0), { size: .7, side: -25, height: 'chest', fov: 34 }), { focus: K }),
  // 06-03: to the court, his face to the lens, the arm at the chest; her doubt on its time
  shot(CUT_B.thousand, 'garden', 'A thousand emeralds', framedB(directGarden, K, X('k-thousand', 2.4), { size: .45, side: 'front', height: 'waist', fov: 38, also: [EMERALDS, [EMERALDS.position.x, EMERALDS.position.y + .9, EMERALDS.position.z]] }) /* (round 02, B2-06-03: the chest was out of the frame: wider, and the open chest's top asked for too) */, { focus: K }),
  shot(CUT_B.doubts, 'garden', 'She doubts', framedB(directGarden, SE, X('k-thousand', 4.0), { size: 1.0, side: -30, height: 'chest', fov: 30 }), { focus: SE }),
  shot(X('n-montage', -.6), 'garden', 'The jester', fx([CX + 4.6, G0 + 1.6, CZ + 9], [CX + .4, G0 + 1.2, CZ + 3.4], 40), { focus: JE }),
  shot(X('n-montage', 1.2), 'garden', 'Into the fountain', fx([FX + 4.4, G0 + 1.8, FZ - 1], [FX - .4, G0 + .6, FZ - 3.6], 38), { focus: JE }),
  shot(X('n-montage', 2.8), 'garden', 'The slime', fx([CX - 2.8, G0 + 2.1, CZ + 4.8], [CX + 1.4, G0 + .9, CZ + 3.4], 44), { focus: JE }),
  shot(X('n-montage', 5.8), 'garden', 'The king dances', framedB(directGarden, K, X('n-montage', 7.0), { size: .8, side: 'front', height: 'chest', fov: 36 }), { focus: K }), /* (a hand lens held his face in profile behind his raised sleeve at 227.7-231.0) */
  shot(X('s-not-funny', -.4), 'garden', 'Not funny', framedB(directGarden, SE, X('s-not-funny', .6), { size: 1.0, side: -30, height: 'chest', fov: 28 }), { focus: SE }),

  // IV · The Pale Chancellor's Scheme (07-01): cut as dialogue, every face on the lens's side, each reaction on its time
  // (lenses clear of the dais's pillars at thx±3, thz-1 / thz+2 and its lanterns at thx±2, thz+3)
  shot(CUT_S.slips, 'scheme', 'Vesper slips in', framedB(directScheme, VE, X('g-plan', .9), { size: .8, side: 'frontLeft', height: 'chest', fov: 34 }), { focus: VE }),
  shot(CUT_S.listens, 'scheme', 'The emperor listens', framedB(directScheme, K, X('g-plan', 3.3), { size: .85, side: 'front', height: 'chest', fov: 32 }), { focus: K }),
  shot(CUT_S.whisper, 'scheme', 'The whisper', framedB(directScheme, VE, X('g-light', .9), { size: 1.1, side: 'frontLeft', height: 'chest', fov: 30 }), { focus: VE }),
  shot(CUT_S.hears, 'scheme', 'Bram hears', framedB(directScheme, BR, X('g-light', 4.6), { size: 1.0, side: 'frontRight', height: 'chest', fov: 30 }), { focus: BR }),
  shot(CUT_S.joy, 'scheme', 'Joy', framedB(directScheme, K, X('g-light', 6.8), { size: 1.2, side: 'front', height: 'chest', fov: 28 }), { focus: K }),
  shot(CUT_S.stride, 'scheme', 'Bram strides in', framedB(directScheme, BR, CUT_S.stride + .9, { size: .62, side: 'frontLeft', height: 'chest', fov: 34 }), { focus: BR }),
  shot(CUT_S.no, 'scheme', 'No!', framedB(directScheme, BR, X('b-no', .6), { size: .9, side: 'frontLeft', height: 'chest', fov: 32 }), { focus: BR }),
  shot(CUT_S.vdoubt, 'scheme', 'Vesper doubts', framedB(directScheme, VE, X('b-no', 2.3), { size: 1.1, side: 'frontLeft', height: 'chest', fov: 30 }), { focus: VE }),
  shot(CUT_S.contempt, 'scheme', 'Contempt', framedB(directScheme, K, X('b-no', 4.4), { size: 1.2, side: 'front', height: 'chest', fov: 28 }), { focus: K }),
  shot(CUT_S.light, 'scheme', 'Light it!', framedB(directScheme, K, X('k-light', 1.0), { size: .7, side: 'front', height: 'knee', fov: 36 }), { focus: K }),
  shot(CUT_S.grief, 'scheme', "Bram's grief", framedB(directScheme, BR, X('k-light', 3.8), { size: 1.1, side: 'frontLeft', height: 'chest', fov: 30 }), { focus: BR }),
  shot(CUT_S.lightIt, 'scheme', 'My beacon, my rules', framedB(directScheme, K, X('k-light', 5.4), { size: .65, side: 'front', height: 'waist', fov: 38, also: [VE] }), { focus: K }),

  // V · The False Flame (07-04): the climb on screen, the order given on the tower top, the beacon lit (07-05)
  // (round 02, B2-07-01) the climb on the open slope: from below him on the slope, the tower and its beacon over him
  // (a lens with no block within 2.2 m and none on the picture between it and him: climb.mjs), rising a little; then
  // travelling beside him a little ahead, three-quarter front (camera-shots travelCam, aim 1, as the horse test's
  // beside), at the height of the slope under him; no block on the picture or on the line to his head on any frame
  shot(X('n-lit', -1.0), 'light', 'The peak at night', safeLensB('peak', () => { const t0 = X('n-lit', -1.0); return t => { const u = clamp((t - t0) / 2); return { pos: v(LX + 11.92, PEAK_Y - 4.5 + .4 * u, LZ - 19.18), look: v(LX + 5.71, PEAK_Y + 2.3 + .3 * u, LZ - 6.64), fov: 50 }; }; }, () => framedB(directLight, messenger, X('n-lit', -.4), { size: .12, side: 'frontRight', height: 'waist', fov: 42, also: [[LX, PY + 1.5, LZ]] })), { focus: messenger }),
  shot(CUT_L.climb, 'light', 'He climbs', safeLensB('climb', () => { const sub = t => walk(messenger, MSG_RUN)(t), tc = travelCam(sub, { side: -1, dist: 3.6, height: 2.3, lookUp: 1.25, ahead: 2.2, gain: 0, aim: 1, from: CUT_L.climb, fov: 40, ground: 0 }); return t => { const c = tc(t), w = sub(t), g = D.smoothGround(w.x, w.z); c.pos.y += g; c.look.y += g; return c; }; }, () => framedB(directLight, messenger, CUT_L.climb + .1, { size: .45, side: 'right', height: 'waist', fov: 36, ease: false }, [.6, 1.2, 1.55].map(d => ({ t: CUT_L.climb + .1 + d })))), { focus: messenger }),
  shot(CUT_L.order, 'light', 'The order', framedB(directLight, [messenger, PE], CUT_L.order + 1.0, { size: .55, side: 'front', facing: -.43, height: 2.2, fov: 36 }), { focus: messenger }),
  // (round 02, B2-07-04: he lit it as a speck in the wide) a medium with the beacon in it, held through the torch's reach
  // to the fire (the beat at LIT); the column rises in the wide after it; the cheer with room over his raised fist
  shot(X('pell-finally', -.4), 'light', 'At last!', framedB(directLight, PE, X('pell-finally', 1.0), { size: .62, side: 'frontLeft', height: 'chest', fov: 34, headroom: .16, also: [BEACON_TOP] }), { focus: PE }),
  shot(LIT + .15, 'light', 'The beam', mv([LX + 6, PY + 2.4, LZ + 6], [LX + 7, PY + 2.8, LZ + 7], [LX - 1.4, PY + 1.8, LZ], [LX - .8, PY + 2.6, LZ], 54, 56)),
  shot(X('pell-finally', 3.4), 'light', 'Where is the enemy?', framedB(directLight, PE, X('pell-finally', 4.8), { size: .75, side: 'frontLeft', height: 'chest', fov: 30, headroom: .22 }), { focus: PE }),
  // (round 02, B2-07-05, story-consistency "a list is a montage") "Beam after beam ... from tower to tower": Jin's tower
  // catching, seen from the Great Beacon; Qin's; Yan's; then the wide over the realm as Chu's and Qi's catch
  shot(X('n-spread', -.6), 'light', 'Jin catches', mv([LX + 2.2, TOWER_Y + 2.6, LZ - .4], [LX + 2.6, TOWER_Y + 3.0, LZ - .7], [TOWERS.jin[0], TOWERS.jin[1] + 4, TOWERS.jin[2]], [TOWERS.jin[0], TOWERS.jin[1] + 12, TOWERS.jin[2]], 30, 32)),
  shot(X('n-spread', 1.32), 'light', 'Qin catches', mv([TOWERS.qin[0] + 22, TOWERS.qin[1] + 6, TOWERS.qin[2] + 22], [TOWERS.qin[0] + 19, TOWERS.qin[1] + 7, TOWERS.qin[2] + 19], [TOWERS.qin[0], TOWERS.qin[1] + 4, TOWERS.qin[2]], [TOWERS.qin[0], TOWERS.qin[1] + 14, TOWERS.qin[2]], 38, 36)),
  shot(X('n-spread', 3.02), 'light', 'Yan catches', mv([TOWERS.yan[0] - 22, TOWERS.yan[1] + 6, TOWERS.yan[2] + 22], [TOWERS.yan[0] - 19, TOWERS.yan[1] + 7, TOWERS.yan[2] + 19], [TOWERS.yan[0], TOWERS.yan[1] + 4, TOWERS.yan[2]], [TOWERS.yan[0], TOWERS.yan[1] + 14, TOWERS.yan[2]], 38, 36)),
  shot(X('n-spread', 4.62), 'light', 'Beam after beam', mv([GX + 20, G0 + 40, 118], [GX - 6, G0 + 48, 126], [LX, PY + 16, LZ], [GX, G0 + 26, -50], 62, 66)),
  // clip 8 (08-01..08-04): each lord's order, then his men moving on it
  shot(X('ignis-rally', -.8), 'realms', 'Legion, march!', framedB(directRealms, IG, CUT_R.march, { size: 1.0, side: 'front', height: 'chest', fov: 32 }), { focus: IG }),
  shot(CUT_R.march, 'realms', 'The Legion marches', framedB(directRealms, pillagers.slice(0, 4), CUT_R.march + 1.0, { size: .35, side: 'frontRight', height: 4.5, fov: 40 }) /* (over the Legion's heads: at chest height a man of the ranks stood at the lens) */),
  shot(X('vira-rally', -.6), 'rchu', 'Boats, frogs, daggers', framedB(directRealms, VI, X('vira-rally', 2.0), { size: 1.0, side: 'front', height: 'chest', fov: 32 }), { focus: VI }),
  // (round 02, B2-08-02: "Boats, frogs, daggers" with no boat or frog on screen; a lens on her face cannot hold them, they
  // are where she looks) the boats and the frogs on the water as she names them (her voice over them), then her "Move."
  // with her arm at them, then her men going down to them with the boats in the picture
  shot(X('vira-rally', 1.7), 'rchu', 'Boats and frogs', mv([CHU.x + 5.5, G0 + 2.2, CHU.z + 11.5], [CHU.x + 5.1, G0 + 2.1, CHU.z + 10.9], [CHU.x + 2.8, G0 - .2, CHU.z + 4.6], [CHU.x + 2.6, G0 - .2, CHU.z + 4.6], 40)), /* (placed over the water south-south-east of them and scored against the blocks: none on the picture, the two boats and both frogs inside it, builder-05-08/tools/boats.mjs) */
  shot(X('vira-rally', 3.23), 'rchu', 'Move.', framedB(directRealms, VI, CUT_R.move - .1, { size: .75, side: 'frontLeft', height: 'chest', fov: 34 }), { focus: VI }),
  shot(CUT_R.move, 'rchu', 'To the boats', mv([CHU.x + 1.5, G0 + 7.5, CHU.z + 10.0], [CHU.x + 1.3, G0 + 7.2, CHU.z + 9.4], [CHU.x + .6, G0 + 3.4, CHU.z + 1.6], [CHU.x + .6, G0 + 3.4, CHU.z + 1.6], 40)), /* (round 02: the dock's side covered half of the framed lens; placed over the water, builder-05-08/tools/toboats.mjs. After j2, for the lead's final rebuild, not seen: the men were cut at the top, so the lens looks up to them) */
  shot(CUT_R.wakes, 'rqi', 'Florin wakes', overFace(FL), { focus: FL }),
  shot(CUT_R.shoe, 'rqi', 'My other shoe!', C.follow([VX + 3.6, G0 + 1.7, VZ + 3.6], [VX + 3.2, G0 + 1.6, VZ + 3.2], FL, [0, -.45, 0], 42), { focus: FL }),
  // (round 02, B2-08-05: his back to the lens through "WHERE IS MY OTHER SHOE?!" as he turned back across the room, then a
  // lamp-lit wall over 40%) from the cut on his turn, a second lens on the room's west side that he runs back toward
  // (scored against the room's blocks: nothing on the picture, tools/shoe.mjs)
  shot(CUT_R.shoe + 2.35, 'rqi', 'Where is it?', C.follow([VX - 4.0, G0 + 1.8, VZ + 2.5], [VX - 3.9, G0 + 1.7, VZ + 2.7], FL, [0, -.45, 0], 46), { focus: FL }),
  shot(X('aaron-rally', -.6), 'ryan', 'Through the storm', framedB(directRealms, AA, X('aaron-rally', 2.0), { size: .7, side: 'frontRight', height: 'chest', fov: 34, headroom: .14, also: [WOLF_RIDES[1]] }), { focus: AA }),
  shot(X('george-ride', -.5), 'rjin', 'Jin rides!', safeLensB('jin rear', jinRear, () => framedB(directRealms, [GE, HORSE], X('george-ride', .7), { size: .55, side: -25, height: 2.6, fov: 38 })), { focus: GE }),
  shot(X('tusker-you', -.2), 'rjin', 'No, you follow me', framedB(directRealms, TU, X('tusker-you', 1.0), { size: .72, side: 'frontLeft', height: 'chest', fov: 36, headroom: .16 }) /* (round 02, j2: at .9 the piglin's head was over the top of the frame) */, { focus: TU }),

  // (09-03) beside the canter at the horse's back, travelling with it (camera-shots travelCam, HORSE_RIDING.md 8: the
  // ground streams past; a lens tied to the rider's head held him still in a still field for 4.4 s)
  // (round 01, second builder, seen at 324.9-325.3: 12 m out at z -22 the lens ran behind the Qin field's basalt pillar
  //  at x -72..-70, z -26..-23, and its bark-brown face filled the whole picture) 7 m out, at z -27, the pillar behind the
  //  lens and the lava pool at x -74..-71 between it and the horse: "through fire" on the words; a wider lens for the
  //  horse of 1.68 and its rider whole
  shot(X('n-ride', -3.0), 'ride', 'Through fire', travelCam(t => ridePathOf(LORD_HORSES.get(IG), IG_RIDE).sample(t), { side: 1, dist: 7, height: 1.5, ground: G(QIN.x, -34), lookUp: 2.1, fov: 42, from: RIDE0, gain: 0 }), { focus: IG }),
  // (round 02, 09-02: a list in a line is a montage, each word on screen as it is said, timed to the narration's pauses)
  shot(X('n-ride', .7), 'ride', 'Across lava', travelCam(t => ridePathOf(LORD_HORSES.get(IG), IG_RIDE).sample(t), { side: 1, dist: 6.0, height: 1.45, ground: G(QIN.x, -34), lookUp: 1.75, fov: 46, from: X('n-ride', .7), gain: 0 }), { focus: IG }),
  shot(X('n-ride', 4.35), 'ride', 'And swamp', fx([CHU.x + 16, G0 + 1.6, CHU.z + 16], [CHU.x + 6, G0 + .4, CHU.z + 8], 40)),
  shot(X('n-ride', 5.1), 'ride', 'Over sea', track(FL, [-4.5, .9, -4.2], [0, -.45, 0], 40), { focus: FL }), // (round 02, 09-02: "sea" on screen: Qi's ship under sail, Florin at its bow)
  shot(X('n-ride', 6.0), 'ride', 'Over sea and snow', track(AA, [-2.4, 1.0, -5.5], [0, -.6, 0], 40), { focus: AA }), // (round 02, for the lead's final rebuild: from the wolves' north side, clear of every block (studies/world.mjs lensCheck); from the south it went through a house and a tree, 332.3-334.3)
  shot(X('n-dawn', -.6), 'prank', 'Dawn at the Citadel', mv([GX + 30, G0 + 12, 126], [GX + 22, G0 + 10, 120], [GX, G0 + 4, 96], [GX, G0 + 6, 84], 44)),
  // (09-10) two shots of about 4 s, not one of 8.6: doubled over (a medium that shows the body), then up to the king
  shot(X('florin-where', -.6), 'prank', 'Where is the enemy?', push([GX + 1.75, G0 + 1.55, 85.0], [GX + 1.6, G0 + 1.3, 88], 38, .3), { focus: FL }), // (round 02, 09-05: the method changed, the lens square to his bowed head from in front, not from below and to the side)
  shot(X('florin-where', 2.9), 'prank', 'We came to save you!', fr(FL, 3.0, -.3, 1.25, 30), { focus: FL }), // (round 02, 09-05: up where his upturned face points, toward the king, so his head reads level in the picture)
  shot(X('n-nobody', -.3), 'prank', 'Cocoa on the gatehouse', fr(K, 3.6, 1.6, .2, 36), { focus: K }),
  shot(X('n-nobody', 3.9), 'prank', 'Selene sips', track(SE, [.9, -.05, 2.7], [0, -.2, 0], 34), { focus: SE }), // (round 02, 09-12: the 8.4 s on one lens cut in two, her own sip in the second)
  shot(X('k-joke', -.3), 'prank', 'Surprise!', fr(K, 3.1, .5, .12, 30), { focus: K }), // (round 02, 09-13: his face 60% of the frame and the crown cut: a close-up's 35-45%)
  // (round 02, 10-06: the lords' answers to "Surprise!" were written in the face script and never filmed) Ignis's fury, Vira's
  // contempt, each on its own beat, then back to the laughing king
  shot(X('k-joke', 1.85), 'prank', 'Ignis is not amused', fr(IG, 2.6, .6, .1, 30), { focus: IG }),
  shot(X('k-joke', 2.6), 'prank', 'Vira is not amused', fr(VI, 2.4, -.5, .05, 30), { focus: VI }),
  shot(X('k-joke', 3.4), 'prank', 'Morning cardio', fr(K, 3.1, -.4, .12, 30), { focus: K }),
  shot(X('n-chaos', -.4), 'prank', 'Chaos', mv([GX + 6, G0 + 7.5, 117], [GX + 2.5, G0 + 2.8, 107], [GX + 1, G0 + .8, 99], [GX - 2, G0 + 1.1, 97], 48)), // (round 02, 09-09: a crane down into the camps, not a held wide of seventy)
  shot(X('n-chaos', 3.0), 'prank', 'Wolves chase piglins', fx([CAMPS.jin[0] + 6.5, G0 + 2.6, CAMPS.jin[1] - 8], [CAMPS.jin[0] - 2, G0 + .6, CAMPS.jin[1] + 1.5], 46)),
  shot(X('n-chaos', 4.6), 'prank', 'The frog', fx([FROG_AT[0] + 7.5, G0 + 1.8, FROG_AT[1] - 5], [FROG_AT[0] - 3, G0 + 1, FROG_AT[1] + 2], 50), { focus: FROGS[0] }),
  shot(X('n-chaos', 7.8), 'prank', 'Into the moat', mv([GX - 11.7, G0 + 1.5, MOAT_Z + 1.5], [GX - 11.2, G0 + 1.35, MOAT_Z + 1.2], [GX - 5.5, G0 + .6, MOAT_Z + 1.9], [GX - 6.6, G0 + .3, MOAT_Z + .7], 40), { focus: FL }), // (round 02, 09-08, after the rebuild: from along the moat, his run from the right and the dive into the water in the picture; the lens before lost him off its left edge as he went over)
  shot(X('s-laugh', -.3), 'prank', 'She laughs', fr(SE, 2.4, .35, -.15, 30), { focus: SE }),
  shot(X('k-laughed', -.2), 'prank', 'She laughed!', fr(K, 2.6, -.6, -.1, 34), { focus: K }),
  shot(X('ignis-cold', -.4), 'prank', 'For a joke', fr(IG, 3.8, .9, .3, 26), { focus: IG }),
  shot(X('aaron-snow', -.3), 'prank', 'For a laugh', fr(AA, 3.2, -.6, .2, 26), { focus: AA }),
  shot(X('vira-remember', -.3), 'prank', 'I will remember', fr(VI, 2.9, .3, .14, 28), { focus: VI }), // (10-04) her head and hat inside the picture

  // VI · Again, and Again
  shot(X('n-again', -.6), 'again', 'Again', fr(K, 2.8, .8, 0, 34), { focus: K }),
  shot(X('n-fewer', -.4), 'again', 'Half the lords', mv([GX - 4, G0 + 3, 84], [GX - 4, G0 + 3, 86], [GX + 4, G0 + 1, 100], [GX + 4, G0 + 1, 96], 40)),
  // (10-08) the lens goes with him as he rides in (it held 1.7 s on an empty field after he left a fixed frame)
  shot(AGAIN3 - .2, 'again', 'Only Florin on a pig', C.follow([GX - 4.4, G0 + 2.2, 98], [GX - 3.4, G0 + 2.3, 90.5], FL, [0, -.35, 0], 38), { focus: FL }),
  // (10-06) a lens that stays where his face is for the line (it swung round with the pig before): he turns after it
  shot(X('florin-done', -.3), 'again', 'Going back to bed!', fx([GX + 1.9, G0 + 2.7, 89.0], [GX + 1, G0 + 2.45, 92], 32), { focus: FL }),
  shot(X('n-nobody-came', -.4), 'again', 'Nobody came', mv([LX + 8, PY + 3, LZ + 9], [LX + 6, PY + 2.2, LZ + 7], [LX, PY + 1.4, LZ], [LX + 1.6, PY + .8, LZ + 1.4], 40), { focus: PE }),

  // VII · The Obsidian Door & The Siege
  shot(X('n-queen', -.6), 'rift', 'A new consort', mv([TH[0] + 3, G0 + 2.6, 15], [TH[0] + 2, G0 + 2.8, 13], [TH[0], DAIS_Y + 1.5, TH[1] + 1.5], [TH[0] - 2, G0 + 1.6, 8], 40), { focus: SE }),
  // (11-02) on "Lord Mordrek ... at the world's edge": the man the words name, at the door, as they name him
  // (round 01, second builder: the lens stood inside the camp's grey wool tent, x -78..-74, z 94..98, and the picture was
  //  black for 5.7 s, 437.7-442.7) from over the camp's west side, 2 m clear of the tent: Mordrek and his men before the
  //  door under the void sky, pushing in
  shot(MO_CUT, 'rvoid', "The world's edge", riftLens(MO_CUT + 1.5, MO_CUT, { size: .5, side: 'frontLeft', height: 'chest', fov: 40 }), { focus: MO }), // (round 02, 11-01: his face, the void behind him; the lens stood behind his back)
  shot(X('mordrek-oath', -.4), 'rift', 'Lord Mordrek', fr(MO, 2.8, .5, .05, 30), { focus: MO }),
  // (11-01) "Now let the dark take yours!": low before him, the staff raised on a straight arm inside the picture
  // (round 01, second builder: the typed lens had a cultist between it and him) found for him with the staff's head as it
  //  is raised (frameFor: his head and the staff's head inside, the frame as tight as that allows), from his front-right
  shot(MO_DARK, 'rift', 'Let the dark take yours', riftLens(MO_DARK + 1.0, MO_DARK, { size: .68, side: 'frontRight', height: 'chest', fov: 34 }), { focus: MO }), // (round 02, 11-02: at 1.1 of the frame his face fell under the subtitles)
  // (11-03) "he unlocked the Obsidian Door": Mordrek's staff at the door, from the side (both in the picture), then the door
  // (round 01, second builder: the typed lens saw a cultist's arm and staff) a back three-quarter from his left (his men
  //  are on his right): he in the left of the picture, the staff pointed past him at the door's opening, which is inside
  //  the picture (frameFor `also`)
  shot(X('n-door', -.4), 'rift', 'He unlocks the door', riftLens(OPEN + .5, X('n-door', -.4), { size: .55, side: 'frontLeft', height: 'chest', fov: 40, x: -.3, also: [v(DX - 3, G0 + 1, DZ), v(DX + 3, G0 + 1, DZ), v(DX, G0 + 5.5, DZ)] }, .04), { focus: MO }),
  shot(OPEN + .9, 'rift', 'The Obsidian Door', mv([DX - 4, G0 + 3.2, DZ - 14], [DX - 3, G0 + 3.0, DZ - 12], [DX, G0 + 4.5, DZ], [DX, G0 + 4.5, DZ], 40)),
  shot(X('void-take', -.4), 'rift', 'Vex-Ahl awakens', fr(VL, 3.4, .4, -.4, 34), { focus: VL }),
  shot(X('void-take', 4.4), 'rift', 'Take the Citadel', fr(VL, 6.5, -2.2, .4, 40), { focus: VL }), // (round 02, 11-05: 9.7 s on one close-up cut in two, the second wider with his host behind him)

  shot(SIEGE_LIT - 1.2, 'sbeacon', 'Lit again', fx([LX - 5.5, PY + 2.4, LZ + 3.2], [LX - 2, PY + 1.4, LZ], 34), { focus: PE }),
  // (12-06) his line to the lens, the fire he lit behind him (he has turned from it): before, 7.8 s of the back of his head
  shot(SIEGE_LIT + .7, 'sbeacon', 'Will anyone come?', push([LX - 5.1, PY + 1.78, LZ + .85], [LX - 2.4, PY + 1.52, LZ], 30, .25), { focus: PE }),
  // (12-05) on his face, three-quarter from his left, clear of his own tower's beacon 3 m ahead of him
  shot(X('ignis-burn', -.6), 'nqin', 'Let it burn', fr(IG, 2.6, .65, .2, 30), { focus: IG }), // (round 02, 12-07: the method changed, the lens near square to his face, not 34 degrees round to his quiver's side)
  // (12-04) over his face as he lies (a lens for a body on its back: frameFor sizes a standing one, CAMERA_SHOTS limits)
  shot(X('florin-bed', -1.2), 'nqi', 'Goodnight', bedSide, { focus: FL }), // (12-04, round 02: the method changed; see bedSide)
  // (12-07) nearly on the line his face points along, a little low, so the eyes are seen under the hood's brim
  // (round 01, second builder, seen at 514.7-516.0: his face points about 50 degrees to his left of his body, so from
  //  his front the hood's side panel was two thirds of the head and the face a strip at its edge) to his left by as much
  shot(X('aaron-no', -.6), 'nyan', 'No', fr(AA, 2.2, -2.4, -.06, 24), { focus: AA }),
  // (13-03, 13-05) shot and reverse shot, each face within 50 degrees of the lens on its own line, past the other's shoulder
  shot(X('george-go', -.4), 'njin', 'Should Jin ride?', follow(GE, [3.6, .1, 1.9], [0, -.12, 0], 28), { focus: GE }), // (round 01, seen at 517.2-518.2: along the line to Tusker his gold pauldron covered half the frame, then all of it; now 28 degrees off it, his shoulder at the edge)
  // (build-critic round 02, 13-Q / G13-01: past George's shoulder his head, soft at 0.65 m, covered 25-46 % of the frame
  //  and half of Tusker's face) a single on Tusker 40 degrees off the line to George: George 54 degrees off the axis and
  //  2.4 m from the lens, out of the picture
  shot(X('tusker-decide', -.35), 'njin', 'You decide', follow(TU, [-2.8, 0, 2.4], [0, -.15, 0], 28), { focus: TU }),
  // (build-critic round 02, G13-13 / 13-J, stalled: typed wider and higher in round 01, the hat's top still cut on every frame)
  // the lens found by frameFor as directRealmsNo poses her (framedB), her head with room above it for the hat
  shot(X('vira-remembered', -.4), 'nchu', 'I remembered', framedB(directRealmsNo, VI, X('vira-remembered', .5), { size: .85, height: 'chest', headroom: .3, fov: 30 }), { focus: VI }),
  shot(X('n-no-help', -.4), 'sbeacon', 'Not one banner', mv([LX + 22, PY - 6, LZ + 24], [LX + 20, PY - 5, LZ + 22], [LX, PY, LZ], [LX, PY + 14, LZ], 40)),
  // (build-critic round 02, 13-K / G13-13: 5.7 s of two beams on black, nothing of "not a single banner answered") then the
  // old steward by the fire, waiting, looking out over the dark land for riders that do not come; the beacon 37 degrees
  // off the lens, out of the picture, its fire his light
  shot(X('n-no-help', 2.9), 'sbeacon', 'Pell waits', follow(PE, [-.59, -.25, 2.52], [0, -.08, 0], 30), { focus: PE }),

  // the siege: the prologue on the wall, the volleys, the battlements
  shot(CHARGE, 'siege', 'The shadow horde', mv([GX - 18, WALL_TOP + 4.4, 72.6], [GX - 17.5, WALL_TOP + 4.0, 73.6], [GX - 12, G0 + 2, 124], [GX - 11, G0 + 2.6, 120], 30)),
  shot(HORN - .3, 'siege', 'Bram raises his sword', mv([33.5, WALL_TOP + 1.2, 82.5], [33.3, WALL_TOP + 1.1, 82.1], [31.6, WALL_TOP + 2.0, 77.5], [31.8, WALL_TOP + 2.1, 77.5], 30), { focus: BR }),
  // (12-02, round 01, second builder: from 1.7 m over the wall's top the merlons hid every bow, and nobody read as
  //  drawing) from 3.2 m over it, looking down 13 degrees: the bows and the drawing arms over the merlons
  shot(W0 - 6.6, 'siege', 'The rank draws', mv([-1.5, WALL_TOP + 3.2, 85.5], [2.5, WALL_TOP + 3.1, 85.3], [1.5, WALL_TOP + 1.3, 77.4], [5.5, WALL_TOP + 1.3, 77.4], 38)),
  // the archer's shot (CAMERA_SHOTS.md 17, archerShot): the lens in on the draw, the release again in slow motion and the
  // pull-out to where the arrow goes, the arrival on End-Walker 7 (its impact on the lens); the next shot starts on the
  // frame the siege's clock is given back (heroClock)
  ...(heroOK() ? heroSeq().shots.map(sh => Object.assign(shot(sh.at, 'siege', { draw: 'Draw', loose: 'Loose!', hit: 'The first arrow' }[sh.id], sh.id === 'hit' ? impactCam(sh.cam, [heroSeq().impact]) : sh.cam), sh.smear ? { smear: sh.smear } : {})) : []),
  // (round 01, seen in the frames) where the arrow goes: behind the arrow from the end of the slow motion to the cut
  // before it lands, the walker growing ahead of it (arrowCam 'pov': CAMERA_SHOTS.md 17's Known limit, "a pull-out over
  // 18 m shows two small figures ... follow the arrow with arrowCam"; the pull-out's wide here showed the wall and
  // neither the archer, the arrow nor the walker)
  // (round 01, second builder, seen at 481.0-482.5: 1.3 m behind and level with the arrow its vanes were seen end-on, a
  //  pale X a quarter of the picture high in the middle of it) 2.4 m behind and 0.55 m over it, a little to its side:
  //  the shaft is seen along its length in the lower third, pointing at the walker in the middle
  ...(heroOK() ? [shot(HERO_TM.slowEnd, 'siege', 'Where it goes', arrowCam(t => heroSeq().flight.at(heroSeq().clock(t)).pos, t => heroSeq().flight.at(heroSeq().clock(t)).vel, { mode: 'pov', back: 2.4, up: .55, side: 1.6, fov: 44 }))] : []),
  shot(heroOK() ? HERO_TM.end : W0 - .3, 'siege', 'Arrows in the dark', mv([GX + 34, G0 + 9, 98], [GX + 31, G0 + 10, 94], [GX, G0 + 8, 98], [GX - 3, G0 + 7, 95], 52)),
  // (12-08, the lens only: the fights are still the battle table's) each blow filmed past the attacker's sword shoulder
  // at the struck man's face (SWORD_FIGHT.md; CAMERA_SHOTS.md 19): End-Walker 6's chop on the guard's board from outside
  // the wall over the walker's shoulder, then the guard's bash from behind the guard at the walker's face
  shot(W0 + 3.15, 'siege', 'Onto the battlements', twoSharp(mv([18.4, WALL_TOP + 2.5, 79.95], [18.3, WALL_TOP + 2.45, 79.8], [17.5, WALL_TOP + 1.75, 76.55], [17.5, WALL_TOP + 1.7, 76.6], 40), G7, EW[6])),
  shot(W0 + 4.45, 'siege', 'The bash', twoSharp(mv([13.9, WALL_TOP + 1.9, 77.2], [14.2, WALL_TOP + 1.85, 77.25], [17.5, WALL_TOP + 1.8, 77.4], [17.5, WALL_TOP + 1.6, 77.6], 44), G7, EW[6])), // (round 02, 12-01: the exchange in profile with both sharp, from along the wall walk; it was the back of the guard's helmet)
  shot(W0 + 5.0, 'siege', 'Into the moat', mv([21.8, G0 + 1.6, 90.5], [21.6, G0 + 1.5, 90], [17.5, G0 + 10.5, 79.5], [17.5, G0 + .8, 82], 52, 48)),
  shot(W0 + 6.85, 'siege', 'The second walker', twoSharp(mv([42.1, WALL_TOP + 1.6, 72.0], [42.1, WALL_TOP + 1.55, 72.3], [42.1, WALL_TOP + 1.45, 76.85], [42.1, WALL_TOP + 1.4, 76.85], 44), G8, EW[9])), // (round 02, 12-01: the fight on the kit runs along the wall walk: the parry in profile, both sharp)
  // (12-08) the walker's chop that the guard ducks, past the walker's shoulder at the guard's face
  shot(W0 + 7.5, 'siege', 'Under the chop', twoSharp(mv([39.0, WALL_TOP + 2.3, 78.1], [39.25, WALL_TOP + 2.25, 78.05], [43.45, WALL_TOP + 2.25, 77.15], [43.45, WALL_TOP + 2.05, 77.15], 42), G8, EW[9])), // (round 02, 12-01: from 7.75 to 7.5, so his cut at the guard's head and the duck are in it)
  shot(W0 + 9.45, 'siege', 'The burning sky', mv([GX - 15, G0 + 15, 58], [GX - 13, G0 + 16, 60], [GX, G0 + 10, 100], [GX + 4, G0 + 9, 104], 48)),
  shot(X('k-help', -.5), 'siege', 'Save me!', fr(K, 3.0, .5, .16, 32), { focus: K }), // (12-14) the crown inside the picture
  // the ram, the shield wall, the gate
  shot(RAM0 - 1.1, 'siege', 'The ram', mv([GX + 7.6, G0 + 2.3, 92.5], [GX + 7, G0 + 2.1, 91], [GX, G0 + 1.8, 84], [GX, G0 + 2, 81.5], 46)),
  shot(RAM_HITS[1] - .35, 'siege', 'Brace!', mv([GX + .6, G0 + 5.4, 66.6], [GX + .5, G0 + 5.2, 67.1], [GX, G0 + 1.6, 75.4], [GX, G0 + 1.7, 75.8], 48), { focus: BR }),
  shot(RAM_HITS[2] - .3, 'siege', 'The gate cracks', mv([GX - 8.6, G0 + 4.6, 87.2], [GX - 8.0, G0 + 4.4, 86.6], [GX, G0 + 1.4, 82], [GX, G0 + 1.5, 81.4], 44)),
  shot(RAM_HITS[3] - .3, 'siege', 'Heave', mv([GX + 8.6, G0 + 2.6, 86.5], [GX + 8, G0 + 2.4, 86], [GX, G0 + 1.8, 81], [GX, G0 + 1.8, 80.5], 44)),
  // (round 01, seen at 540.1-541.5: the rank moved back for the two-shots put guard 5's helmet 1.3 m from this lens) back and over the braced rank: their backs below, the gate bursting beyond
  shot(B_ - .25, 'siege', 'The gate bursts', fx([GX + 2.6, G0 + 2.9, 63.6], [GX, G0 + 2.0, 76], 50)),
  // (13-01, 13-06, 13-07) one wide of the masses (The gate bursts), then the single fights, one action a shot (FIGHT_PACE)
  shot(PT.c1 - 4 / 30, 'siege', 'Clash', MLENS.clash),
  shot(MLENS.times.T_BOARD - 6 / 30, 'siege', 'On the board', MLENS.board),
  shot(MLENS.times.T_STEEL - 6 / 30, 'siege', 'Steel and the bash', MLENS.steel),
  Object.assign(shot(MLENS.times.T_RUN0, 'siege', 'The kick', MLENS.kick), { smear: whipSmear(MLENS.kick) }),
  shot(PT.p2 + 12 / 30, 'siege', 'Run!', MLENS.run, { focus: BR }),
  shot(X('b-go', 1.23), 'siege', 'The emperor runs', MLENS.king, { focus: K }),
  shot(PT.c4 - 10 / 30, 'siege', 'Borne down', MLENS.bind),
  shot(PT.c5 - 12 / 30, 'siege', 'Down where he stands', MLENS.g3down), // (round 01, check-film-camera: 0.33 s read as a glitch; from the push up out of the bind, 0.47 s)
  shot(B_ + 7.3333 - 10 / 30, 'siege', 'Under the cut', MLENS.under),
  shot(B_ + 7.9667 - 7 / 30, 'siege', 'Out of the duck', MLENS.through),
  shot(PT.p3 - 8 / 30, 'siege', 'The second guard falls', MLENS.g6down),
  shot(M_ + 2.0333 - 10 / 30, 'siege', 'Bram strikes', MLENS.e1),
  shot(M_ + 2.6, 'siege', 'The fallen', mv([GX - 3.6, G0 + 3.0, 63.6], [GX - 3.2, G0 + 3.2, 63.9], [GX + 1.2, G0 + .8, 70.5], [GX + 1.0, G0 + 1.0, 70.8], 50)), // (13-08: the two guards the kit put down where they stood)
  // (build-critic round 02, G13-12 / 13-C: straight behind Bram his helmet and plume stood over Vex-Ahl's chest as he came)
  // past Bram's left shoulder from 2.4 m to his side: the giant whole in the arch beside him
  shot(VL_IN - .2, 'siege', 'The Harbinger', mv([GX + 2.4, G0 + 2.4, 70.4], [GX + 2.2, G0 + 2.3, 70.7], [GX - .2, G0 + 2.8, 77], [GX - .1, G0 + 2.9, 76.4], 46), { focus: VL }),
  shot(M_ + 5.6, 'siege', 'The sweep', fx([24.5, G0 + 2.0, 72.8], [29.5, G0 + 1.8, 74.5], 46)),
  // (13-07) the board from the attacker's end: past Vex-Ahl's sword shoulder, the board's face and its pieces in the picture
  shot(M_ + 7.0, 'siege', 'Alone', MLENS.alone),
  // (13-07) Bram's cut on the high blade in a two-shot from the side (the gatehouse towers keep the lens 4.4 m off)
  shot(M_ + 8.4, 'siege', 'Sparks', MLENS.sparks),
  // (13-07) the kick and the throw, whole, nothing between the lens and the two
  shot(M_ + 9.5, 'siege', 'Thrown', MLENS.thrown),
  // (13-09, round 01, seen at 558.9-559.7: the lens stood beside Vex-Ahl, his sword a soft bar across it, and Bram's head came up rolled) Bram's head from his front-side, 3.2 m off and a little under it, rising with him
  shot(M_ + 10.2, 'siege', 'He rises', faceHead(BR, GM.bram, { side: -45, dist: 3.8, dh: -.2, fov: 40, push: 0, floor: 1.6 /* (job 3: at 0.45 m the battle table's heap of dead stood between the lens and him, 558.0-559.2) */ }), { focus: BR }), // (round 01: from the frame after he lands, 558.0; "Thrown" ended on a pale slab within 2.2 m at 558.07, check-film-crowdcam)
  // (13-14) the charge from the side, both whole (Vex-Ahl not a slab across the near third)
  shot(N_ - .2, 'siege', 'The last charge', MLENS.charge),
  shot(N_ + 3.0, 'siege', 'Steel', MLENS.steel2),
  shot(N_ + 4.15, 'siege', 'Bind', MLENS.bind2), // (13-06: each bind in its own shot)
  // (13-15) the blow that decides from in front of the man who gives it, at his knees on his sword side, the struck man's
  // back in the near corner (SWORD_FIGHT.md section 6); both sharp
  // (build-critic round 02, 13-E / G13-12: from in front of Vex-Ahl Bram's back and plume filled the right half and the
  //  point in him was on no frame; in the slow motion he folded under the subtitles) broadside to the line of the thrust,
  //  both whole and sharp (SWORD_FIGHT.md section 6, CAMERA_SHOTS S15), aimed low enough to keep his fold in the picture
  // (round 02, after j1: broadside at 5.6 m the lens stood inside the east gate tower, the whole shot a wall) from the
  // courtyard 47 degrees off the line of the thrust, 4.4 m from the pair, the line to them inside the passage (FOR THE LEAD'S FINAL REBUILD)
  shot(N_ + 5.25, 'siege', 'The final blow', twoSharp(mv([GX + 3.4, G0 + 1.1, 71.9], [GX + 3.2, G0 + 1.1, 72.1], [GX + .05, G0 + 1.5, 75.0], [GX + .05, G0 + 1.3, 75.0], 46), BR, VL), { focus: BR }),
  shot(SLOW1, 'siege', 'He fell', mv([GX + 2.6, G0 + 2.6, 72.0], [GX + 3.4, G0 + 4.8, 69.4], [GX, G0 + .4, 74.0], [GX, G0 + 1.0, 75.6], 38, 46), { focus: BR }),

  // Fall
  // (build-critic round 02, 14-A, stalled twice: fleeCam's lens rode over the steps into the keeper's hut, 575.2-577.0
  //  black) the run at the lens (CAMERA_SHOTS S9) for the first 3.7 s, low over the steps ahead of them, their faces and
  //  the torch coming up at it; then from below them up to the lit beacon they run to ("to the Great Beacon")
  shot(FLEE_T0, 'fall', 'Flight', runAtLens(K, VA, FLEE_K, { ahead: 4.2, ahead1: 2.6, side: 1.4, low: .7, fov: 42, until: FLEE_T0 + 3.7 }), { focus: K }),
  shot(FLEE_T0 + 3.7, 'fall', 'To the beacon', toBeacon(FLEE_T0 + 3.7, FLEE_T1), { focus: K }),
  // (14-05) the lens moved so that the beacon's core is 17 degrees off the king, not a white disc behind his head
  // (build-critic round 02, 14-K, stalled: at 17 degrees off the king the beacon's core was a white disc beside his head for
  //  3.6 s) from over the stair's head, 60 degrees round from where he kneels facing: the beacon 35 degrees off the lens's
  //  axis, outside a 34-degree lens; its light kept as the shot's declared source
  shot(X('n-peak', 4.2), 'fall', 'They come', mv([LX + 4.5, PY + 1.95, LZ - .8], [LX + 4.25, PY + 1.85, LZ - .55], [LX + 1.5, PY + 1.15, LZ + 1.85], [LX + 1.45, PY + 1.15, LZ + 1.85], 34)),
  // (round 01, seen at 581.4-584.4: his kneeling, leaning head was nearer than the lens's fixed aim and filled the frame) from his head's own place, 20 degrees off his face as before, 2.8 m off
  shot(X('k-why', -.6), 'fall', 'Why did no one come', faceHead(K, () => ({ yaw: yawTo(LX + 1.6, LZ + 1.8, LX + 14, LZ + 6) }), { side: 20, dist: 3.6, dh: -.15, aim: -.14, fov: 30, push: .1, t0: X('k-why', -.6) } /* (job 3: at 2.8 m over his eyes the bowed, crowned head filled the frame with the crown; now 3.6 m and under the eyes, at the face) */), { focus: K }), // (14-03) at his eyes, 20 degrees off his face, the crown inside the picture (was from above: a crown for a face)
  // (14-02) Pell's line on his face (three-quarter from his front, the beacon off to the side, not behind his head)
  shot(X('pell-taught', -.4), 'fall', 'You taught them', mv([LX + .75, PY + 1.95, LZ + 3.4], [LX + .55, PY + 1.9, LZ + 3.25], [LX - 2, PY + 1.85, LZ + 2], [LX - 2, PY + 1.82, LZ + 2], 30), { focus: PE }),
  // (14-01) the blow: from beside the tower top at the height of the king's chest, Vex-Ahl whole with the king near and the boy
  // beyond (both sharp); then the wide of the two lying (3 s, not 9.4), then the steward who watched it
  shot(CROWN_FALL - 16 / 30, 'fall', 'The blow', twoSharp(mv([LX + .2, PY + 2.1, LZ + 5.2], [LX + .35, PY + 2.05, LZ + 4.9], [LX + 1.84, PY + 1.15, LZ + .69], [LX + 1.84, PY + 1.05, LZ + .75], 40), VL, K) /* (job 3: at 1.1 m a merlon of the parapet hid the lower third and the fall; over it) */), // (round 01, the builder that took over: from the east the king was a soft head in the near corner with Pell and the boy behind him, check-film-faces 589.97; now from in front of Vex-Ahl, his face 6 degrees from the lens, the king's back near, nothing within 2.2 m: tools/lens-king.mjs)
  // (build-critic round 02, 14-E / G14-03: a high wide where the dead were specks) low off the tower's corner, 3.7 m from
  // them, over the corner merlon: the emperor and the boy where they fell, the crown on the stones
  shot(KSLOW1, 'fall', 'The Old Court dies', mv([LX + 3.8, TOWER_Y + 3.0, LZ + 4.6], [LX + 3.6, TOWER_Y + 3.0, LZ + 4.4], [LX + 1.0, TOWER_Y + .35, LZ + 1.9], [LX + 1.0, TOWER_Y + .4, LZ + 1.9], 40)), // (round 02, after j1: at 1.6 m up the corner merlon filled the frame; 3 m up the line clears it by 1.2 m. FOR THE LEAD'S FINAL REBUILD)
  shot(CROWN_FALL + 4.0, 'fall', 'Pell', mv([LX + .9, PY + 1.8, LZ + 3.3], [LX + .5, PY + 1.75, LZ + 3.0], [LX - 2, PY + 1.8, LZ + 2], [LX - 2, PY + 1.78, LZ + 2], 30), { focus: PE }),

  // VIII · Move East & Ashes of the Oath
  shot(X('n-ruins', -2.2), 'ashes', 'The Citadel in ruins', mv([GX + 2.2, G0 + 5.0, 44], [GX + 1.4, G0 + 4.2, 30], [TH[0], G0 + 4.8, -2], [TH[0], G0 + 4.4, -2], 50)),
  shot(X('n-ilian-crowned', -.6), 'ashes', 'Ilian crowned', fx([TH[0] + 2.0, G0 + 2.2, STEP_Z + 7.4], [TH[0], G0 + 1.4, STEP_Z + 1.2], 42), { focus: IL }),
  // (build-critic round 02, 14-G / G14-05: one lens for 11.9 s) the crown set on his head, close, from his front toward Mordrek;
  // then the lords answering it, each at his own time
  shot(X('n-ilian-crowned', 4.5), 'ashes', 'Crowned', follow(IL, [-.9, .25, 2.7], [-.3, .3, 0], 34), { focus: IL }),
  shot(X('n-ilian-crowned', 7.4), 'ashes', 'The lords cheer', follow(IL, [1.5, .35, 5.2], [1.1, .1, -.6], 44), { focus: IL }),
  shot(X('n-move-east', -.5), 'emove', 'The move east', mv([65, G0 + 3.8, -30], [67, G0 + 3.6, -28], [46, G0 + 2.4, -15], [52, G0 + 2.0, -22], 46)),
  shot(X('n-small-palace', -.4), 'east', 'A smaller palace', mv([EAST.x + 6.2, G0 + 2.8, EAST.z + 10.6], [EAST.x + 5.4, G0 + 2.4, EAST.z + 9.2], [EAST.x, G0 + 1.8, EAST.z - 1.5], [EAST.x, G0 + 1.6, EAST.z], 46), { focus: IL }),
  shot(X('ilian-summon', -.3), 'east', 'Summon the realms', fx([EAST.x + 1.6, G0 + 1.75, EAST.z + 4.4], [EAST.x - .2, G0 + 1.2, EAST.z + 1.4], 34), { focus: IL }), // (round 02, 15-C: on his left, the order goes out to his right)
  shot(X('n-no-listen', -.4), 'nqi', 'Qi ignores the seal', fx([112, G0 + 3.2, 36], [100, G0 + 1.6, 33], 44)),
  shot(X('n-no-listen', 4.9), 'jin', 'United Jin stands apart', fx([JIN.x, G0 + 2.8, -68.2], [JIN.x, G0 + 4.2, -76.5], 58)),
  shot(X('ignis-strongest', -.6), 'aqin', 'The strongest makes the rules', fx([QIN.x + 3.0, QIN.top + 2.0, -1.0], [QIN.x, QIN.top + 1.75, -4.5], 26), { focus: IG }), // (16-01) the lens on his head, 4.6 m off so the face push does not crop it
  shot(X('n-age', -.4), 'ashes', 'The Age of Broken Blocks', mv([GX, G0 + 26, 148], [GX + 20, G0 + 54, 175], [GX + 10, G0 + 4, 20], [GX, G0 + 4, 0], 46, 54)),
];
shots.sort((a, b) => a.at - b.at);
if (CAM_V2) {
  // (round 02, 12-01: "Off the wall" filmed a throw the sword kit does not make: a blade puts him down where he stands)
  // down on the wall walk, the guard over him, and gone in the game's puff of smoke
  shots.push(shot(W0 + 8.84, 'siege', 'Down on the walk', mv([50.6, WALL_TOP + 1.9, 75.9], [50.3, WALL_TOP + 1.8, 75.95], [44.6, WALL_TOP + .5, 77.0], [44.4, WALL_TOP + .45, 77.0], 44)));
  // ("Hold the gate", the line holding as the Praetorians kill, was cut: the melee is now its single fights, build-critic round 01)
  // the sweep from the front and wide, so both Praetorians Vex-Ahl throws stay in the picture to the ground
  const sw = shots.find(x => x.name === 'The sweep');
  sw.cam = mv([29.5, G0 + 4.6, 64.2], [29.6, G0 + 4.3, 64.8], [29.5, G0 + 1.6, 73.4], [29.5, G0 + 1.5, 73.2], 56);
  // (N-28, round 02) the burning sky: from the wall walk behind the rank, up over the horde, as the sixth volley's fire
  // arrows climb and fall (LOOSE[5]: the archery kit's arrows, drawArrows); it framed the ballista before
  const sky = shots.find(x => x.name === 'The burning sky');
  if (sky) sky.cam = mv([GX - 14, WALL_TOP + 1.9, 75.0], [GX - 13.2, WALL_TOP + 2.0, 75.4], [GX + 1.5, WALL_TOP + 7.5, 97], [GX + 2.5, WALL_TOP + 5.5, 101], 52);
  // SWORD_FIGHT.md Case 3 Stage 4: low Dutch-tilt close-up on Bram rising from the dirt scar while Vex-Ahl looms behind
  const rises = shots.find(x => x.name === 'He rises');
  if (rises) {
    // (13-09) low and 2.8 m off, beside where he lies and rises, no Dutch tilt on the rise (it rolled a tilted head 40 degrees)
    // (round 01, seen at 558.9-559.7: this fixed lens had a soft sword and a board across its near half, and lost his head
    //  as he came up) the shot's own lens, on his head as it rises (faceHead, in the shot list above)
    rises.lens = { fstop: 2.2, focus: BR };
  }
  // Unobstructed medium two-shot for Bram's golden_sword vs Vex-Ahl's netherite_sword X-bind
  const steel = shots.find(x => x.name === 'Steel');
  // (13-07: 'Steel' is MLENS.steel2, a two-shot of the binds)
  shots.sort((a, b) => a.at - b.at);
}

// clip 1 (build-critic round 01, group A): the cold open's stretches, chosen on the siege as it is built now. It opens on
// the gate's burst (01-01: it opened on 0.7 s of an End-Walker's body at the lens), then the archer's draw and release
// on archerShot (01-02: no bow was on the frame; the times are HERO_TM's, since the siege's clock is slowed there), then
// the first arrow arriving (01-04: "The arrows fall" showed no arrow), then "Save me!" and the gate's duel as before.
// Without the archer's shot (heroOK false) the story's own stretches stay.
// (round 01, second builder: chosen on times, its first 0.7 s showed "Save me!" with no line, the arrival ended on a
//  walker's black body at the lens, and 1.8 s of black closed it) each stretch is now read off the shot list by the
//  shots' own names, so it follows groups C and D's shots as they move: the burst from its cut, the arrival cut 0.55 s
//  after its first frame (before the next walker comes at the lens), and the duel run on into "He rises" so the black
//  before the title is half a second. What was chosen is in window.__coldOpenA for the probe.
if (story.coldOpen?.clips?.length >= 6 && heroOK()) {
  const byName = n => shots.find(s => s.name === n), endOf = s => shots[shots.indexOf(s) + 1]?.at ?? s.at + 2;
  // (build-critic round 02, the method changed after two rounds of choosing stretches by time and then by name, A2-01..06,
  //  G01-01..04: "Save me!" stayed the king 65 degrees off the lens with his crown cut, "Lit again" Pell's back, the arrow
  //  still in the air at its cut, two frames of "Clash" inside the burst, 1.2-1.3 s of black before the title) the stretches
  //  are chosen by what they show: each ends a frame before the next shot's cut (no sliver of another shot); the ram's
  //  heave, lit by the gate's fires (N-13's shots), opens it; the arrow is run on to its hit and 0.4 s past it, so the
  //  struck walker is seen; the king's line is left out while its lens shows his profile and Pell's back (group C's shots:
  //  put back when "Save me!" faces the lens, COLD_LINE_A); and the duel runs on to fill the cold open to 0.35 s before
  //  the title (it gave way first before)
  const COLD_LINE_A = false;
  const gate = byName('The gate bursts'), rises = byName('He rises'), heave = byName('Heave');
  const keep = story.coldOpen.clips.slice(3).map(({ from, to, subs }) => ({ from, to, ...(subs ? { subs } : {}) })).filter((c, i) => COLD_LINE_A || i !== 0);
  const upTo = (s, len) => Math.min(s.at + len, endOf(s) - 1 / 30);
  const parts = [...(heave ? [{ from: heave.at + 1 / 30, to: upTo(heave, 1.3) }] : []), { from: gate ? gate.at + 1 / 30 : BURST - .25, to: gate ? upTo(gate, 1.6) : BURST + 1.35 }, { from: HERO_TM.anchor - .35, to: HERO_TM.cut + .5 }, { from: HERO_TM.cutToHit, to: Math.min(HERO_TM.end, HERO_TM.hit + .4) }, ...keep];
  let at0 = 0; const clips = parts.map(p => { const c = { at: +at0.toFixed(3), ...p }; at0 += p.to - p.from; return c; });
  const room = story.coldOpen.length - .35;
  if (at0 < room && rises) { const add = room - at0; clips.at(-1).to += add; at0 += add; } // (the duel runs on past "He rises" to fill it)
  if (at0 > room) { const cut = at0 - room; clips.at(-1).to -= cut; at0 -= cut; } // (the duel's tail gives way first)
  story.coldOpen.clips = clips;
  window.__coldOpenA = clips.map(c => ({ ...c, shots: shots.filter(s => s.at < c.to && endOf(s) > c.from).map(s => s.name) }));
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

// ------------------------------------------------------------------ cinematic-look: natural on every shot
// Every shot is under natural (the rig's default): the light is the film's own (light() above, per scene: its time of
// day, sun, sky, haze and lamps), and natural adds the lens, a weak fill near it and Theater Mode's fine shadows. A shot
// with a subject names it, so the lens focuses there and the face is exposed for. No band of light on any outline: the
// user's notes on the named looks (2026-11-26/27: "a weird glow and outline", a light "at this corner" with no source).
// The film's own light() still lights a shot when the looks are off (?look=off, or L), with its old lamp on the lens.
// The realms at night (the beacon lit again and again, the lords who will not come) are lit by blueNight
// (CINEMATIC_LOOK.md: "a night with a warm light low behind the figures"): each realm's own torch or lantern stands
// behind the figures in its scene, and the shot declares it as the look's source, 2.5 m behind the scene's focus from
// the lens and a little above it. The film's own night (LOOK.night) was too dark to read a face (the user,
// 2026-11-28: "this scene is too dark. You can use some cinematic look to make it much better").
const NIGHT_REALMS = new Set(['realms', 'rchu', 'rqi', 'ryan', 'rjin', 'nqin', 'nqi', 'nyan', 'njin', 'nchu']);
const lampBehind = sh => {
  const F = SETS[sh.scene]?.focus; if (!F) return [];
  let c; try { c = sh.cam(sh.at, 0); } catch { return []; } if (!c?.pos) return [];
  const fx = F[0], fz = F[2], d = Math.hypot(fx - c.pos.x, fz - c.pos.z) || 1;
  return [{ at: [fx + (fx - c.pos.x) / d * 2.5, (F[1] ?? G0) + 1.4, fz + (fz - c.pos.z) / d * 2.5], kind: 'lamp', color: '#ffb48a', intensity: 22 }];
};
for (const sh of shots) {
  const subject = sh.lens?.focus?.isObject3D ? sh.lens.focus : undefined;
  if (NIGHT_REALMS.has(sh.scene)) {
    if (subject && Object.keys(sh.lens).length === 1) delete sh.lens;
    sh.look = { name: 'blueNight', ...(subject ? { subject } : {}), sources: lampBehind(sh) };
    continue;
  }
  if (!subject) continue;
  if (Object.keys(sh.lens).length === 1) delete sh.lens; // the look's lens focuses on the subject
  sh.look = { name: 'natural', subject };
}
// clips 2-4 (build-critic round 01, group A): every close shot of a face in the court and the realms keys the side the
// face is turned to (CINEMATIC_LOOK.md: "Every close shot says side: 'face'"); the lords on Qin's wall and Yan's rampart,
// lit from above and behind, take the warm bounce from low beside the lens the look skill gives a dark skin (limit 4; 02-02)
{
  const BOUNCE_A = { color: '#f2c8a8', intensity: 1, az: 14, el: -10 };
  const FACES_A = new Set(['Aurelian', 'The herald calls Ignis', 'Ignis', 'The emperor is pleased', 'Fireproof', '...Mostly', 'The herald', 'A potion of friendship', 'The emperor smiles', 'My assassin insists', 'Try it',
    'Lord Florin', 'The emperor delights', 'The heaviest', 'Ice from the top of the world', 'The emperor, surprised', 'It was bigger', 'On Tuesday', 'Old George', 'The emperor beams', 'Tusker eats it', 'Did you eat the tribute?', 'Again?!',
    'Tusker', 'George', 'Five banners, one oath', 'When the Great Beacon burns', 'The lords answer', 'Ignis answers', 'The herald calls Florin', 'Spymaster Vira', 'George and Tusker', 'Warlord Ignis', 'The Frost-Iron Vigil']);
  const scenesA = new Set(['oath', 'qin', 'chu', 'qi', 'yan', 'jin']);
  for (const s of shots) if (scenesA.has(s.scene) && FACES_A.has(s.name) && s.look?.name === 'natural') s.look = { ...s.look, side: 'face', ...(['qin', 'yan'].includes(s.scene) ? { bounce: BOUNCE_A } : {}) };
  // (round 01, second builder: the realms measured 0.04-0.14 of the frame's light (measure-look --judge, against 0.16):
  //  the Legion a black frame, Ignis 0.14, the marsh 0.12-0.14; their sets have no light of their own on the field) each
  //  declares its setting (CINEMATIC_LOOK.md: "A scene with no light of its own declares its setting in the shot"): the
  //  volcanic west at dusk, the misty marshes overcast; the Legion's wide takes the look too, on its middle man
  const SETTING_A = { qin: 'dusk', chu: 'overcast' };
  const legion = shots.find(s => s.scene === 'qin' && s.name === 'The Redstone Legion');
  if (legion && !legion.look) legion.look = { name: 'natural', subject: pillagers[2] };
  // (round 02, A2-08, G02-01: Qin's lava declared as the scene's own fires, CINEMATIC_LOOK.md, as N-13 was closed: the
  //  three pools of the set, brokenSetsGemini4.js section IV)
  const SOURCES_A = { qin: [[-72.5, -29], [-95, 9.5], [-61, -19]].map(([x, z]) => ({ at: [x, G0 - .2, z], kind: 'fire', color: '#ff7a2a', intensity: 2.2 })) };
  for (const s of shots) if (SETTING_A[s.scene] && s.look?.name === 'natural') s.look = { ...s.look, time: SETTING_A[s.scene], ...(SOURCES_A[s.scene] ? { sources: [...(s.look.sources ?? []), ...SOURCES_A[s.scene]] } : {}) };
}
// clips 9-12 (build-critic round 01): what the critic found in the light of these clips, with the look skill's own keys
{
  const BOUNCE = { color: '#f2c8a8', intensity: 1, az: 14, el: -10 }; // CINEMATIC_LOOK.md limit 4: dark skins are under-exposed
  const mine = new Set(['ride', 'prank', 'again', 'rift', 'rvoid', 'siege', 'sbeacon', 'nqin', 'nqi', 'nyan']);
  const named = (name, scene) => shots.filter(s => s.name === name && s.scene === scene && mine.has(s.scene));
  // 10-03 (and the speakers of 09-10, 12-04..12-07): every close shot of a speaking face keys the side the face is
  // turned to (limit 3) and takes a warm bounce from low beside the lens (Ignis's cheek was 33/255, Vira's 33, Aaron's 38)
  for (const [name, scene] of [['Where is the enemy?', 'prank'], ['We came to save you!', 'prank'], ['Surprise!', 'prank'], ['Ignis is not amused', 'prank'], ['Vira is not amused', 'prank'], ['Morning cardio', 'prank'], ['She laughs', 'prank'], ['She laughed!', 'prank'],
    ['For a joke', 'prank'], ['For a laugh', 'prank'], ['I will remember', 'prank'], ['Again', 'again'], ['Going back to bed!', 'again'], ['Lord Mordrek', 'rift'],
    ['Save me!', 'siege'], ['Let it burn', 'nqin'], ['Goodnight', 'nqi'], ['No', 'nyan']])
    for (const s of named(name, scene)) if (s.look) s.look = { ...s.look, side: 'face', bounce: BOUNCE };
  // 12-06: the beacon he has just lit burns behind him, low and warm: blueNight's own staging, its source declared
  for (const s of named('Will anyone come?', 'sbeacon')) s.look = { name: 'blueNight', subject: PE, side: 'face', bounce: BOUNCE, sources: [{ at: [LX, PY + 2.2, LZ], kind: 'fire', color: '#ffb070', intensity: 24 }] };
  // 09-05: the night ride by the torches the riders carry (the pillagers' beside Ignis, the Yan scouts' beside Aaron),
  // declared where they are on each frame: blueNight ("any night scene"; one lamp lights about 6 blocks, limit 8)
  const torchLights = list => () => list.map(i => ({ at: torches[i].getWorldPosition(v()).toArray(), kind: 'fire', color: '#ffa860', intensity: 16 }));
  for (const [name, subject, list] of [['Through fire', IG, [0, 1, 2, 3]], ['Across lava', IG, [0, 1, 2, 3]], ['Over sea and snow', AA, [4, 5]]])
    for (const s of named(name, 'ride')) { const src = torchLights(list); delete s.lens; s.look = () => ({ name: 'blueNight', subject, side: 'face', bounce: BOUNCE, sources: [...src(), ...(name === 'Through fire' || name === 'Across lava' ? [{ at: [LORD_HORSES.get(IG).position.x + 1.5, G0 - .2, -41.5], kind: 'fire', color: '#ff8a30', intensity: 28 }] : [])] }); }
  // (round 02, 09-02) "sea": Qi's ship at night under the moon (natural: no lamp on the ship, so the setting is declared)
  for (const s of named('And swamp', 'ride')) s.look = { name: 'natural', time: 'night', bounce: BOUNCE, sources: [{ kind: 'moon', dir: [-.4, .7, -.5] }] }; // (09-01: the marsh at 0.07: its setting declared)
  for (const s of named('Over sea', 'ride')) s.look = { name: 'natural', subject: FL, side: 'face', bounce: BOUNCE, time: 'night', sources: [{ kind: 'moon', dir: [-.4, .7, -.5] }] };
  // 12-01: the archer's draw is lit for his face (natural, the siege's own light)
  for (const s of named('Draw', 'siege')) s.look = { name: 'natural', subject: ARCHER, side: 'face', bounce: BOUNCE };
  // 12-04 (round 02: 0.10 of the frame's light under a lamp declared where none stood): the candle on the night table, low
  // behind his head, is the light it declares (blueNight's staging: a warm light low behind the figure)
  for (const s of named('Goodnight', 'nqi')) s.look = { name: 'blueNight', subject: FL, side: 'face', bounce: BOUNCE, sources: [{ at: NIGHT_STAND.userData.flame.getWorldPosition(v()).toArray(), kind: 'fire', color: '#ffb070', intensity: 14 }] };
  // 12-05 (round 02; the user's N-17 reopened: the siege of clip 12 read as a sunset, an orange sky and a lit olive field,
  // under the film's siegeNight palette) every siege shot of clip 12 as a night, by CINEMATIC_LOOK.md: from the field,
  // looking at the walls, blueNight with the lights behind the figures declared (the gatehouse towers' lanterns, the game's
  // LANTERN blocks on their outer faces, and from W0 + 6 the city burning beyond the wall); from the wall, looking out over
  // the horde, where nothing lights the field behind them, natural with its setting declared: night, the moon, the lanterns
  const GATE_C = [[GX - 7, 6.5], [GX + 7, 6.5], [GX - 7, 10.5], [GX + 7, 10.5]].map(([x, y]) => ({ at: [x, G0 + y, 79.5], kind: 'lamp', color: '#ffb46a', intensity: 14 }));
  for (const s of shots) if (s.scene === 'siege' && s.at >= 473.7 && s.at < 498) {
    let c = null; try { c = s.cam(s.at, 0); } catch { c = null; }
    const prev = typeof s.look === 'function' ? null : s.look, subject = prev?.subject ?? (s.lens?.focus?.isObject3D ? s.lens.focus : undefined);
    const city = s.at > X('n-walls', 6) ? [{ at: [GX, G0 + 13, 70], kind: 'fire', color: '#ff9a50', intensity: 20 }] : [];
    const face = subject ? { subject, side: 'face' } : {};
    s.look = c?.pos && c.pos.z > 84 ? { name: 'blueNight', ...face, bounce: BOUNCE, sources: [...GATE_C, ...city] }
      : { name: 'natural', ...face, bounce: BOUNCE, time: 'night', sources: [{ kind: 'moon', dir: [-.35, .6, .72] }, ...GATE_C, ...city] };
  }
}
// clips 5-8 (build-critic round 01): the light of these clips, by their scene names and the cinematic-look skill's keys
{
  const BOUNCE = { color: '#f2c8a8', intensity: 1, az: 14, el: -10 }; // (CINEMATIC_LOOK.md limit 4, as clips 9-12 use it)
  const mineB = new Set(['beacon', 'garden', 'disinherit', 'scheme', 'light', 'realms', 'rchu', 'rqi', 'ryan', 'rjin']);
  const ofB = shots.filter(s => mineB.has(s.scene));
  // 05-02 and every close or medium shot of a face in these clips: the key on the side the face is turned to (limit 3)
  for (const s of ofB) if (s.look && s.look.subject && typeof s.look === 'object') s.look = { ...s.look, side: 'face' };
  // 07-02: the scheme is at dusk in the throne hall, under its four real lights: the two braziers before the dais and the
  // two lanterns on it (natural "declares its setting": time and sources); the faces exposed for, a warm bounce
  const HALL = [{ at: [TH[0] - 2, G0 + 4.6, 4.5], kind: 'lamp', color: '#ffc070', intensity: 8 }, { at: [TH[0] + 2, G0 + 4.6, 4.5], kind: 'lamp', color: '#ffc070', intensity: 8 },
    { at: [TH[0] - 5.5, G0 + 2, 5.5], kind: 'fire', color: '#ff9a50', intensity: 14 }, { at: [TH[0] + 5.5, G0 + 2, 5.5], kind: 'fire', color: '#ff9a50', intensity: 14 }];
  for (const s of ofB) if (s.scene === 'scheme') s.look = { name: 'natural', ...(s.look?.subject ? { subject: s.look.subject, side: 'face' } : {}), time: 'dusk', sources: HALL, expose: true, bounce: BOUNCE };
  // 07-04: the peak at night, lit as the realms' nights are (blueNight: "a night with a warm light low behind the
  // figures"): Pell's torch on the tower top, where it is on each frame, and from LIT the beacon's fire
  const fireAt = () => [{ at: PE.props.torch.getWorldPosition(v()).toArray(), kind: 'fire', color: '#ffa860', intensity: 16 }];
  const beaconFire = t => (t >= LIT ? [{ at: [LX, PY + 2.2, LZ], kind: 'fire', color: '#ffb070', intensity: 24 }] : []);
  for (const s of ofB) if (s.scene === 'light' && !['Beam after beam', 'Jin catches', 'Qin catches', 'Yan catches'].includes(s.name)) { const subject = s.look?.subject, at0 = s.at; s.look = t => ({ name: 'blueNight', ...(subject ? { subject, side: 'face' } : {}), bounce: BOUNCE, sources: [...fireAt(), ...beaconFire(t ?? at0)] }); }
  // 08-05: the realms' nights stay blueNight (the loop above); their speakers' faces take the warm bounce too
  for (const s of ofB) if (NIGHT_REALMS.has(s.scene) && s.look?.subject) s.look = { ...s.look, side: 'face', bounce: BOUNCE };
  // (round 02, B2-X-02: the climb measured 0.08-0.11 of the frame's light, "To the boats" 0.13, Tusker's yard 0.11 and
  // all warm; the bar is 0.16) not another turn of exposure (BUILDER_CRITIC.md 4): each of these nights declares its
  // setting (CINEMATIC_LOOK.md, "A scene with no light of its own declares its setting"): natural at night, the moon
  // as its key (high in the east, over the lenses' shoulder), and the lights the place really has: Pell's torch on the
  // tower over the slope; the lanterns of the Chu dock and of Jin's yard (the set's own lantern blocks, lampsOf), warm
  // against the cool moon; each face exposed for (expose)
  const lampsNear = (x, z, r) => lampsOf(x - r, z - r, x + r, z + r).slice(0, 4).map(l => ({ at: l.position.toArray(), kind: 'lamp', color: '#ffb46a', intensity: 10 }));
  for (const s of ofB) {
    // (measured without the letterbox, round 02: natural at night with the moon read 0.07-0.15 here (j1); blueNight with the
    //  places' real lights read darker still, 0.04-0.14 (j2), so the moon is kept: the better of the two seen. Neither
    //  reaches the bar of 0.16 on these wide, dark slopes and waters: see the delivery, 'Still short')
    const MOON_B = [.55, .8, .1];
    if (s.scene === 'light' && (s.name === 'The peak at night' || s.name === 'He climbs')) s.look = () => ({ name: 'natural', subject: messenger, time: 'night', expose: true, bounce: BOUNCE, sources: [{ kind: 'moon', dir: MOON_B }, ...fireAt()] });
    if (s.scene === 'rchu' && s.name === 'Boats and frogs') s.look = { name: 'natural', time: 'night', bounce: BOUNCE, sources: [{ kind: 'moon', dir: MOON_B }, ...lampsNear(CHU.x, CHU.z, 14)] };
    if (s.scene === 'rchu' && s.name === 'To the boats') s.look = { name: 'natural', subject: bogs[0], time: 'night', expose: true, bounce: BOUNCE, sources: [{ kind: 'moon', dir: MOON_B }, ...lampsNear(CHU.x, CHU.z, 14)] };
    if (s.scene === 'rjin' && s.name === 'No, you follow me') s.look = { name: 'natural', subject: TU, side: 'face', time: 'night', expose: true, bounce: BOUNCE, sources: [{ kind: 'moon', dir: MOON_B }, ...lampsNear(JIN.x, -70, 12)] };
  }
}
// clips 13-16 (build-critic round 01): the light of these clips, by the look skill's own keys
{
  const BOUNCE = { color: '#f2c8a8', intensity: 1, az: 14, el: -10 }; // (CINEMATIC_LOOK.md limit 4, as clips 9-12)
  const ofD = shots.filter(s => s.at >= 516.1);
  // 13-05: the realms' faces in clip 13 (George, Tusker, Vira) under blueNight with the lamp behind them, keyed from the side
  // the face is turned to, a warm bounce from low beside the lens, the face exposed for
  for (const s of ofD) if (NIGHT_REALMS.has(s.scene) && s.look?.subject) s.look = { ...s.look, side: 'face', bounce: BOUNCE, expose: true };
  // (build-critic round 02, the user's N-12, stalled at 0.11-0.15 under blueNight with a lamp no one could see) the change of
  // method that closed N-13: the scene's own fire, the braziers in Jin's yard and on Chu's dock (REALM_FIRES), declared as
  // the shot's sources under natural at night (CINEMATIC_LOOK N5, a night with one local source)
  const fireOf = b => { const p = b.userData.fire.position; return { at: [p.x, p.y + .6, p.z], kind: 'fire', color: '#ffa860', intensity: 16 }; };
  for (const s of ofD) if ((s.scene === 'njin' || s.scene === 'nchu') && s.at < X('n-no-help', -.5)) s.look = { name: 'natural', subject: s.look?.subject ?? (s.scene === 'nchu' ? VI : GE), time: 'night', side: 'face', sources: REALM_FIRES[s.scene === 'nchu' ? 'chu' : 'jin'].map(fireOf) };
  // 13-04: the ram against the gate's own light (the user, 8:56: "too dark"): the lanterns on the two gatehouse towers'
  // outer faces (brokenSetsGemini4.js: a LANTERN at G0 + 6 and G0 + 10 on each) and the city burning over the wall stand
  // behind the crew from these lenses: blueNight's own staging ("a night with a warm light low behind the figures"), the
  // sources declared
  const GATE_LIGHT = [[GX - 7, 6.5], [GX + 7, 6.5], [GX - 7, 10.5], [GX + 7, 10.5]].map(([x, y]) => ({ at: [x, G0 + y, 79.5], kind: 'lamp', color: '#ffb46a', intensity: 14 }));
  const CITY_GLOW = { at: [GX, G0 + 13, 70], kind: 'fire', color: '#ff9a50', intensity: 20 };
  for (const s of ofD) if (s.scene === 'siege' && ['The ram', 'The gate cracks', 'Heave'].includes(s.name)) s.look = { name: 'blueNight', subject: EW[0], expose: true, sources: [...GATE_LIGHT, CITY_GLOW, ...RAM_FIRES.map(f => ({ at: [f.position.x, f.position.y + .8, f.position.z], kind: 'fire', color: '#ff9a50', intensity: 16 }))] };
  // (round 01, the builder that took over, measured on the frames of 15:19 with measure-look --judge --night: "The ram" mean
  // 0.05-0.06 with 49-57% black, "The gate cracks" 0.09, against 0.16 and 12%: darker than before the round, because the
  // exposure is found for End-Walker 0's face, which is black) the night's own exposure and its blue ambient lifted on the
  // two shots outside the gate, so the walls and the ground read blue and the crew stand dark against them; the sources
  // stay the scene's (CINEMATIC_LOOK.md: "never a night that is only dark")
  for (const s of ofD) if (s.scene === 'siege' && ['The ram', 'The gate cracks'].includes(s.name) && s.look) s.look = { ...s.look, exposure: s.name === 'The ram' ? 1.35 : 1.2, ambient: { sky: '#34508c', ground: '#46588c', intensity: s.name === 'The ram' ? 1.3 : 1.1 } };
  // 14-05: the beacon's night (clip 14): blueNight with the beacon's fire declared behind them, as 12-06 lights Pell at the
  // same fire; the close shots keyed from the side the face is turned to
  const BEACON = [{ at: [LX, PY + 2.2, LZ], kind: 'fire', color: '#ffb070', intensity: 24 }];
  for (const s of ofD) if (s.name === 'Pell waits') s.look = { name: 'natural', subject: PE, time: 'night', side: 'face', sources: BEACON }; // (round 02, 13-K)
  const FALL_SUBJECT = { 'Flight': K, 'They come': K, 'Why did no one come': K, 'You taught them': PE, 'The blow': VL, 'The Old Court dies': K, 'Pell': PE };
  for (const s of ofD) if (s.scene === 'fall' && FALL_SUBJECT[s.name]) { const close = ['Why did no one come', 'You taught them', 'Pell'].includes(s.name); if (s.lens && Object.keys(s.lens).length === 1) delete s.lens; s.look = { name: 'blueNight', subject: FALL_SUBJECT[s.name], ...(close ? { side: 'face', bounce: BOUNCE } : {}), sources: BEACON }; }
  // (14-04, round 01: the method changed after job 3 measured the flight at mean 0.04 with 65% black under blueNight: that look
  // assumes a warm light low behind the figures, which the path up the peak does not have; the beacon is far ahead and up.
  // CINEMATIC_LOOK.md: a scene with no light of its own declares its setting: natural at night, with the moon, here ahead of
  // them and high, so the faces turned to the lens take it; the beacon stays a source)
  // (build-critic round 02, 14-A: natural with the moon measured 0.02-0.05, the method failed twice) CINEMATIC_LOOK N5,
  // a night with one local source: the torch the emperor carries, declared where it is on each frame, and the beacon
  // (after j1: "Flight" measured 0.19-0.26 with the torch under natural; "To the beacon" 0.05-0.09, 62-82 % black: from below,
  // the torch and the beacon are both beyond the climbers, blueNight's own staging, the look "He climbs" takes on this
  // mountain at 0.21-0.25. FOR THE LEAD'S FINAL REBUILD)
  for (const s of ofD) if (s.scene === 'fall' && s.name === 'To the beacon') s.look = () => ({ name: 'blueNight', subject: [K, VA], sources: [{ at: FLEE_TORCH.getWorldPosition(v()).toArray(), kind: 'fire', color: '#ffa860', intensity: 14 }, ...BEACON] });
  for (const s of ofD) if (s.scene === 'fall' && s.name === 'Flight') s.look = () => ({ name: 'natural', subject: [K, VA], time: 'night', side: 'face', sources: [{ at: FLEE_TORCH.getWorldPosition(v()).toArray(), kind: 'fire', color: '#ffa860', intensity: 14 }, { kind: 'moon', dir: [-.52, .64, -.56] }, ...BEACON] });
  // Bram's "Run!" and the emperor turning to it: faces, keyed from the side each face is turned to
  for (const s of ofD) if (s.scene === 'siege' && ['Run!', 'The emperor runs'].includes(s.name) && s.look) s.look = { ...s.look, side: 'face', bounce: BOUNCE };
  // 15-02, 15-03, 16-01: the faces of clips 15-16 keyed from the side each is turned to, with the warm bounce; Ignis at
  // dusk with a cool fill (CINEMATIC_LOOK.md limit 7)
  for (const s of ofD) if (['A smaller palace', 'Summon the realms', 'The strongest makes the rules'].includes(s.name) && s.look) s.look = { ...s.look, side: 'face', bounce: BOUNCE, ...(s.scene === 'aqin' ? { fill: { color: '#8fa8ff' } } : {}) };
}
shots.splice(0, shots.length, ...rig.shots(shots));
const shotAt = t => { let s = shots[0]; for (const x of shots) { if (x.at > t) break; s = x; } return s; };
// the scenes a clip's window shows (every scene when the whole film plays)
// what a clip shows, as stretches of the film proper: the cold open (story.coldOpen, the first seconds) flashes moments
// of the siege, so a clip that holds it shows those moments, not the shots its own seconds fall on
const CLIP_WINDOWS = !CLIP ? null : (() => {
  const co = story.coldOpen, out = [];
  if (co && CLIP.from < co.length) co.clips.forEach((c, i) => { const end = co.clips[i + 1]?.at ?? co.length, a = Math.max(CLIP.from, c.at), b = Math.min(CLIP.to, end); if (b > a) out.push([c.from + (a - c.at), c.from + (b - c.at)]); });
  if (CLIP.to > (co?.length ?? 0)) out.push([Math.max(CLIP.from, co?.length ?? 0), CLIP.to]);
  return out;
})();
const CLIP_SCENES = CLIP ? new Set(shots.filter((s, i) => CLIP_WINDOWS.some(([a, b]) => s.at < b && (shots[i + 1]?.at ?? story.duration) > a)).map(s => s.scene)) : null;
const inClip = (...names) => !CLIP_SCENES || names.some(n => CLIP_SCENES.has(n));
/** An army a clip does not show: nothing built, nothing drawn. */
const NO_ARMY = () => ({ kind: 'foot', size: 0, shown: [], draw() {}, hide() {} });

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
    if (a.kit && RANK_OK) continue; // (round 02: this arrow is loosed by a rank archer of the archery kit, and drawn by it)
    const u = t - a.t0; if (u < 0 || n >= ARROW_N) continue;
    if (a.hit !== null && u > a.flight) continue;
    const T0 = a.flight, k = Math.min(u, T0), vx = (a.to[0] - a.from[0]) / T0, vz = (a.to[2] - a.from[2]) / T0, vy = (a.to[1] - a.from[1] + 4.9 * T0 * T0) / T0;
    _p.set(a.from[0] + vx * k, a.from[1] + vy * k - 4.9 * k * k, a.from[2] + vz * k);
    _d.set(vx, vy - 9.8 * k, vz).normalize(); _q.setFromUnitVectors(Z, _d);
    if (u > T0) _p.addScaledVector(_d, .12); // (in the ground by its head, the fletching standing out: ARCHERY.md, an arrow IN what it hits)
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
  // (build-critic round 02, G13-11: centred 0.28 m out, the 0.96 m arrow went through the board into the fist behind it) its
  // point 3.5 cm into the board's face (y -0.185), the shaft standing out in front: centred 0.62 m out (the gate's two)
  g0.props.shield && attachStuckArrow(g0.props.shield, makeStuckArrowMesh(), { at: [-.10, -.62, .06], rot: [-Math.PI / 2 - .14, -.1, 0], tHit: B_ + 1.4, until: N_ + 20 }),
  BR.props.shield && attachStuckArrow(BR.props.shield, makeStuckArrowMesh(), { at: [.11, -.62, -.08], rot: [-Math.PI / 2 + .15, .08, 0], tHit: B_ + 2.8, until: M_ + 7.6 }),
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
const HORDE = !inClip('siege') ? NO_ARMY() : modelArmy({ n: HORDE_N, figure: () => endWalker(7), weapon: 'none', scale: enderScale });
const WALL_ARCHERS = !inClip('siege') ? NO_ARMY() : modelArmy({ n: ARCHER_X.length, figure: praetorianArcher, weapon: 'bow' });
// (round 02, after the rebuild: check-film-crowdcam, "The first arrow: camera inside a foot at 483.37 s"; on their own routes
//  some runners ran through the arrival's lens, a head filling the picture at 483.0) the runners whose route comes within
//  1.8 m of that lens while it is on are not in the charge for the shot's seconds (the scene's clock), so none appears or
//  goes in the picture
let HIT_CLEAR = null;
const hitClear = () => HIT_CLEAR ??= (() => {
  const out = { set: new Set(), s0: Infinity, s1: -Infinity };
  try {
    if (!heroOK()) return out;
    const h = heroSeq().shots.find(q => q.id === 'hit'); if (!h) return out;
    const end = h.end ?? h.at + h.frames / 30, cams = [];
    for (let k = 0; k <= 10; k++) { const p = h.cam(h.at + (end - h.at) * k / 10, k / 10).pos; cams.push([p.x ?? p[0], p.z ?? p[2]]); }
    out.s0 = heroClock(h.at) - .05; out.s1 = heroClock(end - 1e-3) + .05;
    for (let i = 0; i < HORDE_N; i++) for (let k = 0; k <= 16 && !out.set.has(i); k++) { const g = hordeGait(i, out.s0 + (out.s1 - out.s0) * k / 16); if (cams.some(([cx, cz]) => Math.hypot(g.x - cx, g.z - cz) < 1.8)) out.set.add(i); }
  } catch (e) { warnC('the arrival lens clear of the horde', e); }
  return out;
})();
function drawSiegeCrowds(t, sceneName) {
  HORDE.hide(); WALL_ARCHERS.hide();
  if (sceneName !== 'siege') return;
  const horde = [], HC = hitClear(), clearing = t >= HC.s0 && t <= HC.s1;
  for (let i = 0; i < HORDE_N; i++) {
    if (i < 24 && Object.values(HERO_LANES).includes(hordeLane(i))) continue;
    if (clearing && HC.set.has(i)) continue;
    const dt = HORDE_DEAD.get(i) ?? Infinity, u = t - dt;
    if (u > 1.4) continue; // dissolved into smoke
    const g = hordeGait(i, u > 0 ? dt : t), x = g.x, z = g.z + (u > 0 ? .3 * clamp(u * 4) : 0);
    const fall = u > 0 ? ease(clamp((u - .1) / .45)) : 0;
    // (N-30, round 02) the charge on each runner's route without a stop, then the ranks pressing on the walls (hordeGait)
    const gy = G(x, z), land = G0 + landHeight(Math.floor(x), Math.floor(z)); // (round 02, G13-08: two runners stood 3 m up on the highway's lamp posts: a post is not ground)
    horde.push({ x, y: gy - land > 1.5 ? land : gy, z, yaw: g.yaw ?? N, phase: g.phase, stride: u > 0 ? 0 : g.stride, lean: u > 0 ? 0 : g.lean, dead: fall, fallDir: 1, attack: u > 0 ? 0 : g.attack });
  }
  HORDE.draw(horde);
  if (t < BRAM_DOWN + 30) {
    // ARCHERY.md §1 & §4b: staggered draw -> anchor -> release -> follow-through (0.2-0.5 s offsets, side-on stance)
    WALL_ARCHERS.draw(ARCHER_X.map((x, ja) => [x, ja]).filter(([x, ja]) => ja !== 5 && !(RANK_OK && RANK_NEAR.includes(ja))).map(([x, ja], j) => {
      let aL = .12, aR = .1, yaw = S, dr = 0;
      const tm = RANK_TM[ja];
      if (t < LOOSE[1] - 1.35 && t > tm.take - .2) {
        // the first volley on Bram's order, each archer through the cycle at his own moments (rankOrder's beats, the
        // archery kit's frame counts: AR.shotTimes): to the quiver, nocked low, the bow up, the draw, a hold of his own,
        // the release and the string hand back, the bow down after the follow-through. (A crowd copy has no wrist to
        // solve: only its arms' angles are posed; ARCHERY.md 5.)
        const k = (a, b) => ease(clamp((t - a) / Math.max(1e-3, b - a)));
        aL = t < tm.raise ? .12 + .2 * k(tm.take, tm.nocked) : t < tm.follow ? lerp(.32, 1.58, k(tm.raise, tm.raised)) : lerp(1.58, .4, k(tm.follow, tm.recover));
        if (t < tm.nocked) aR = lerp(.1, 1.3, k(tm.take, tm.grasp)) - .6 * k(tm.nock, tm.nocked);
        else if (t < tm.draw) aR = .7;
        else if (t < tm.anchor) { dr = k(tm.draw, tm.anchor); aR = lerp(.85, 2.25, dr); }
        else if (t < tm.release) { dr = 1; aR = 2.25 + Math.sin(t * 18 + j) * .02; }
        else if (t < tm.release + .25) { const u = (t - tm.release) / .25; aR = lerp(2.55, 1.15, ease(u)); dr = 1 - u; }
        else aR = .95;
        if (CAM_V2) yaw = S + .42;
      } else if (t >= LOOSE[1] - 1.35 && t > DRAW - .5) {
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
const CAMPED = inClip('prank', 'again', 'rift', 'qin', 'realms', 'aqin'), camp = make => CAMPED ? make() : NO_ARMY();
const CAMP_ARMY = {
  qin: camp(() => modelArmy({ n: 90, figure: () => qinSoldier(1, 'spear'), weapon: 'spear' })),
  chu: camp(() => modelArmy({ n: 40, figure: () => bogArcher(1), weapon: 'bow' })),
  qi: camp(() => modelArmy({ n: 40, figure: () => qiMariner(1), weapon: 'spear' })),
  yan: camp(() => modelArmy({ n: 40, figure: () => yanScout(0), weapon: 'spear' })),
  jin: camp(() => modelArmy({ n: 40, figure: () => jinWarden(1), weapon: 'axe' })),
  ender: camp(() => modelArmy({ n: 110, figure: () => endWalker(5), weapon: 'none', scale: enderScale })),
};
const CHAOS_RUN = CA.groupRun(200, 9); // (09-07) the camps' 200 runners at the chaos, each at his own phase
function drawCrowd(t, sceneName) {
  for (const a of Object.values(CAMP_ARMY)) a.hide();
  let list = null, kind = null, n = 0;
  const realms = Object.keys(CAMPS);
  if (sceneName === 'prank') {
    n = 200; kind = i => realms[i % 5];
    list = i => {
      const r = realms[i % 5], [cx, cz] = CAMPS[r], j = Math.floor(i / 5), x = cx - 4 + (j % 6) * 1.4, z = cz + 6 + Math.floor(j / 6) * 1.6;
      const k = clamp((t - ARRIVE + 5 - (j % 7) * .2) / 7);
      // (09-07) "Pandemonium broke loose": the camps break on the word, each man at a moment of his own, running 4-8 m
      // every way and pulling up to look about (body-acting's groupRun: each runner his own phase, cadence and lean)
      const u = t - (X('n-chaos', -.1) + (j % 7) * .14 + (i % 3) * .09);
      if (u > 0) {
        // (away from the wall, behind their lords: round 01's frames had a runner stop between Vira and the lens of her line)
        const a = ((i * .618034 + (i % 5) * .13) % 1 - .5) * 2.6, d = 4 + (i * 7) % 5, s = Math.min(d, 4.2 * u), fx = Math.sin(a), fz = Math.cos(a), g = CHAOS_RUN[i];
        return { x: x + fx * s, z: z + fz * s, run: s < d, yaw: s < d ? facing(fx, fz) : facing(fx, fz) + .5 * Math.sin(t * .9 + i), seed: i, phase0: g.phase, cadence: g.cadence, lean: CA.runLean(4.2) * g.lean };
      }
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
    list = i => ({ x: QIN.x - 14 + (i % 15) * 2, z: 6 + Math.floor(i / 15) * 2, run: false, yaw: N, seed: i, raise: sceneName === 'realms' ? clamp((t - CUT_R.march - (7 + (i * 7) % 16) / 30) / (5 / 30)) : false }); // (08-02) the Legion raises on Ignis's word, each man on his own delay (7-22 frames), up in 5
  }
  if (!list) return;
  const per = {};
  for (let i = 0; i < n; i++) {
    const p = list(i), k = kind(i);
    // nobody in the ranks is a statue: a man waiting shifts and looks about; a rally raises the weapon with a yell
    const f = { x: p.x, y: G(p.x, p.z), z: p.z, yaw: p.yaw + (p.run ? 0 : .12 * Math.sin(t * .4 + p.seed * 1.3)), phase: p.run ? (p.phase0 !== undefined ? t * 9 * p.cadence + p.phase0 : t * 9 + p.seed) : t * .6 + p.seed, stride: p.run ? 1 : 0, headPitch: p.run ? 0 : .06 * Math.sin(t * .5 + p.seed), brandish: p.raise ? (p.raise === true ? 1 : ease(p.raise)) * (.85 + .15 * Math.sin(t * 3 + p.seed)) : 0, ...(p.run && p.lean !== undefined ? { lean: p.lean } : {}) };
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
// (2026-11-27, the sword-fight skill applied: CAMERA_SHOTS.md fightTier, SWORD_FIGHT.md R10) no frozen frame on steel:
// a blow met by a blade, a shield or the air is felt in the lens (shake, punch-in) and never stops the picture; a blow
// that lands on a body keeps its 2-3 frames; the blow that decides (finisher) is not frozen either
function v2ImpactSpec(i) {
  const hero = i.by === BR.name || i.to === BR.name || i.by === VL.name || i.to === VL.name;
  const steel = ['block', 'parry', 'dodge', 'miss', 'shatter'].includes(i.res) || ['blade', 'board', 'air'].includes(i.on);
  if (i.finisher) return { stop: 0, shake: .5, punch: .1, roll: .05 };
  if (i.weight >= 3 || i.res === 'launch' || i.res === 'shatter') {
    return { stop: steel ? 0 : 3 / 24, shake: hero ? .58 : .48, punch: .12, roll: .065 };
  }
  if (hero) return steel ? { stop: 0, shake: .28, punch: .06, roll: .03 } : { stop: 3 / 24, shake: .38, punch: .08, roll: .04 };
  if (i.weight >= 2 && !steel) {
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
  // a blow of one of Bram's duels lands where the duel stood it (the middle of the blade on the board, the blade, the body)
  const kit = [...(GD?.impacts ?? []), ...(GP?.impacts ?? []), ...(WP?.impacts ?? [])].find(g => g.at && Math.abs(g.t - i.t) < .02 && g.by === i.by && (!g.to || g.to === i.to));
  if (kit) return { ...i, at: kit.at };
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
let FACES = null; // the face script (built before the director mounts, below: a clip first learns which figures it shows)
const wrapped = Object.fromEntries(Object.entries(directors).map(([name, fn]) => [name, t0 => {
  // the siege's own clock: the archer's shot's slow motion (heroClock, given back at its last cut; the identity outside
  // HERO_TM.at..end) and the finisher's (SLOW above)
  FILM_T = t0;
  const t = name === 'siege' ? SLOW(heroClock(t0)) : name === 'fall' ? KSLOW(t0) : t0;
  HEADS_T = t;
  // (the heads are held upright by headsLast, below, after the director's looks and faces: build-critic round 02, N-15.
  //  Round 01, group C: a comment had been put mid-line here and switched off drawArrows, drawCrowd, drawSiegeCrowds,
  //  drawWeather and waterAt)
  fn(t); FACES?.apply(t); scarsOf().update(t, name); drawArrows(t, name); drawCrowd(t, name); drawSiegeCrowds(t, name); drawWeather(t, name); waterAt(t);
  if (name === 'siege') for (const upd of STUCK_ARROWS) upd(t);
  const clash = name === 'siege' && impactsAt().find(c => (c.res === 'parry' || c.res === 'shrug' || c.res === 'shatter') && t >= c.t && t < c.t + .12);
  // the light stands off the contact, toward the lens: at the blades it sat centimetres from armour and burned the
  // middle of the frame white (Bram vs Vex-Ahl); off them it tints both fighters and their steel
  if (clash) { flashLight.position.set(...clash.at).addScaledVector(stage.camera.position.clone().sub(flashLight.position).normalize(), .9); flashLight.intensity = (clash.weight >= 3 ? 6 : 4) * Math.max(0, 1 - (t - clash.t) / .12); }
}]));
// (build-critic round 02, the user's N-15, "why is the commander's head tilted in a weird way?", for the whole film) ONE
// head pass, the last step of every frame: after the director's pose, the face script, the director's own looks
// (claudeDirector applyLooks, which ran after the wrapped director and turned heads again) and its talking nods, every
// acting figure's head is held upright in the world by body-acting's uprightHead (cineActing.js): its heading kept (a
// rider looks where he goes, a speaker at whom he speaks to), its nod within 12 degrees down and 15 up, its roll within
// 4. Round 01's three levellings (LEVEL_B, LEVEL_C, brokenGateDuel's relevelHeads) took out only the eye line's roll;
// the heads the critics measured at 17-40 degrees were nods stacked on the pose (a lean, the pose's headPitch, an
// idle's lookDown or chinUp, the face's emotion), which from three quarters read as a tilt (builder-05-08 round 02,
// tools/heads-study.mjs). A body lying, in the air, gone in a puff or far over (a bow, a fall) is left alone; a scene
// whose story tilts a head names it in HEAD_FREE ([figures, from, to, 'free' | uprightHead's limits]). The eyes are
// aimed again (the face script's eyesOnly) where a head was turned more than 2 degrees.
let HEADS_T = 0;
const HEAD_FREE = [];
// (build-critic round 02, clips 13-16, 13-A, the user’s N-15: Bram’s head read tilted where uprightHead left it alone, his trunk
// over 43 degrees: out of the duck into his rising cut, 548.0-548.7, and getting up from the kick, 558.0-559.8) his head held
// up there too, over a trunk up to 66 degrees off upright, and upright in the picture (picture: true)
// (after j1, heads13.json: his nod sat at uprightHead's 15 degrees up through the melee, looking up at 2.9-3.4 m giants, and
// from the side a nod reads as a tilt: 12-15 degrees in the picture in "Out of the duck", "Bram strikes", "The second guard
// falls") through the melee his nod up is held to 7 degrees, the eyes take the rest. FOR THE LEAD'S FINAL REBUILD
HEAD_FREE.push([[BR], B_ + 7.9667 - 7 / 30, B_ + 7.9667 + 16 / 30, { trunk: 1.15, over: .05, up: .12, picture: true }], [[BR], M_ + 10.2, N_ - .2, { trunk: 1.15, over: .05, up: .12, picture: true }], [[BR], B_ + 1, N_ + 5.8, { up: .12, picture: true }]);
// (build-critic round 02, clips 1-4, A2-20, the user's N-15: Florin's head rolled about 19 degrees in the picture as he set
// the chest down, 109.0-109.6: his trunk 45 degrees over, which uprightHead leaves alone, studied in builder-01-04/tools/
// study-kit.mjs) his head held up over the bend as Bram's is, looking down at the chest no more than 20 degrees, and upright
// in the picture
HEAD_FREE.push([[FL], CHEST_SAG - .1, LUMBAR + .6, { trunk: 1.15, over: .05, down: .35, picture: true }]);
let HEADS_WARNED = false;
function headsLast() {
  const moved = [];
  for (const a of cast) {
    if (!a?.head || !a.visible || !a.parent || a.userData.airborne || a.userData.poof) continue;
    const g = a.userData.gait; if (g?.lie || g?.fly) continue;
    const free = HEAD_FREE.find(([who, t0, t1]) => HEADS_T >= t0 && HEADS_T < t1 && who.includes(a)); if (free?.[3] === 'free') continue;
    try { const r = CA.uprightHead(a, free?.[3]); const pic = r && (free?.[3] === undefined || free[3].picture) ? CA.uprightInPicture(a, stage.camera) : 0; if (r && (r.moved > .035 || pic > .035)) moved.push(a.name); }
    catch (e) { if (!HEADS_WARNED) { HEADS_WARNED = true; console.warn('headsLast:', e); } }
  }
  if (moved.length && FACES) { try { const known = new Set(FACES.names ?? []); const only = moved.filter(n => known.has(n)); if (only.length) FACES.apply(HEADS_T, only, { eyesOnly: true }); } catch (e) { if (!HEADS_WARNED) { HEADS_WARNED = true; console.warn('headsLast (eyes):', e); } } }
}
{ const before = stage.onFrame; stage.onFrame = (t, shot, cam) => { headsLast(); before?.(t, shot, cam); }; }
// (clips 9-12, round 02, for the lead's final rebuild: in "Goodnight" his head was turned 45-80 degrees on the pillow by
//  something after the pose, j2's probe: yawOffBody -45..-81, the face rolled 25-30 in the picture; headsLast leaves a body
//  that lies alone) a sleeper's head lies straight up the pillow, face up: its turn and roll are taken out, its lift kept
const SLEEP = [X('florin-bed', -2), X('n-no-help')];
{ const before = stage.onFrame; stage.onFrame = (t, shot, cam) => { before?.(t, shot, cam); if (t >= SLEEP[0] && t < SLEEP[1] && FL.visible && FL.userData.gait?.lie && FL.head) { FL.head.rotation.y = 0; FL.head.rotation.z = 0; FL.head.updateMatrixWorld(true); } }; }
window.__headsLast = headsLast;

let physics = null;
if (query.get('physics') !== 'off') {
  // a clip bakes from 20 s before its window (debris that fell then still lies there) to its end
  const W0 = CLIP ? Math.min(...CLIP_WINDOWS.map(w => w[0])) : 0, W1 = CLIP ? Math.max(...CLIP_WINDOWS.map(w => w[1])) : story.duration;
  const B0 = CLIP ? Math.max(X('n-montage', 1), W0 - 20) : X('n-montage', 1), B1 = CLIP ? Math.min(story.duration, W1 + 1) : story.duration;
  physics = createBake({ from: B0, duration: Math.max(B0 + 1, B1), rate: IS_THEATER ? 30 : 60 }); // half the steps in Theater Mode: a faster load
  const WOOD = [0x4a2a14, 0x5a3a1e, 0x6b4a2c], SPARK = [0xffd080, 0xffa040], SMOKE = [0x2a1a3a, 0x3a2a48, 0x1a1222], DUST = [0x8a7a62, 0x6a5e4c];
  const events = [
    ...RAM_HITS.map((h, i) => ({ t: h, at: [GX, G0 + 1.6, 78.8], count: 10, speed: [2, 5], dir: [0, .4, 1], spread: .5, size: [.05, .14], colors: WOOD, life: 8, seed: 20 + i })),
    { t: BURST, at: [GX, G0 + 2.4, 78.6], count: 40, speed: [3, 8], dir: [0, .3, -1], spread: .6, size: [.06, .3], shape: [.4, .4, 1.4], colors: WOOD, life: 20, seed: 31 },
    ...impactsAt().filter(c => c.res === 'parry' || c.res === 'shrug').map((c, i) => ({ t: c.t, at: c.at, count: c.weight >= 3 || c.res === 'shrug' ? 14 : 7, speed: [2.5, 6], spread: .9, size: [.03, .06], colors: SPARK, life: .5, seed: 50 + i })),
    ...impactsAt().filter(c => c.res === 'block' || c.res === 'shatter').map((c, i) => ({ t: c.t, at: c.at, count: c.res === 'shatter' ? 26 : 4, speed: [1.5, c.res === 'shatter' ? 6 : 3], spread: .8, size: [.04, c.res === 'shatter' ? .2 : .08], colors: WOOD, life: c.res === 'shatter' ? 30 : 4, seed: 150 + i })),
    ...[...HORDE_DEAD].map(([i, dt], k) => ({ t: dt + 1.4, at: [hordeX(i), G0 + .4, hordeZ(i, dt) + .6], count: 7, speed: [.4, 1.6], dir: [0, 1, 0], spread: .7, size: [.12, .3], colors: SMOKE, life: 1.1, seed: 300 + k })),
    ...BAT.impacts.filter(c => c.res === 'kill' && c.to.startsWith('ender')).map((c, k) => { const p = fighterPlace(c.to, c.t + 1.4); return { t: c.t + 1.4, at: WP?.lies && c.to === EW[9].name ? WP.lies : [p.x, G0 + .5, p.z], count: 12, speed: [.4, 1.8], dir: [0, 1, 0], spread: .7, size: [.14, .34], colors: SMOKE, life: 1.2, seed: 400 + k }; }),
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
  // (clips 9-12, the archer's shot: CAMERA_SHOTS.md 17, "the release sounds once, at full speed, in the close-up ... the
  //  arrival at seq.times.hit"; nothing at full speed inside the slow motion: what the first volley does while the lens is
  //  on the archer is heard on the cut after it, HERO_TM.end, when the siege's clock is given back)
  const inArch = t => t > HERO_TM.cut && t < HERO_TM.end, afterArch = t => (inArch(t) ? HERO_TM.end + .05 + (t % .4) : t);
  for (let t = Math.max(W0 - 2, HERO_TM.end); t < W0 + 17; t += 1.35) E.arrowBy(t, { len: .42, gain: .24, p0: (t * 1.7 % 1.4) - .7, p1: .7 - (t * 1.7 % 1.4), pitch: .9 + (t % .3) });
  for (let k = 0; k < LOOSE.length; k++) E.arrowRain(afterArch(LOOSE[k] + 1.6), .9, 26, { gain: .2, kinds: ['earth', 'earth', 'armor', 'wood'] });
  for (const a of ARROW_KILLS) { const ta = a.t === HERO_TM.hit ? a.t : afterArch(a.t); E.arrowHit(ta, 'flesh', { gain: .25, p: clamp((a.at[0] - GX) / 25, -1, 1) * .8 }); E.poof(ta + 1.4, { gain: .06 }); }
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


const wavB64 = (await import('../../claudeSound.js')).wavBase64;
// ------------------------------------------------------------------ a clip: only what its window shows
// The window is played through once with its own directors, without drawing (12 poses a second): every figure seen is
// kept and dressed (faces, surfaces), every other figure leaves the scene; the world's chunks farther than 80 blocks
// from every camera of the window are dropped (each is draw calls on every frame it is in the lens).
const CLIP_REPORT = {};
/**
 * One draw a surface kind instead of one a face: a kit figure is boxes with a material on each face, and every face
 * is a draw call of its own in the picture and again in the sun's shadow (a Praetorian was 320 draws a frame). The
 * faces of a box that are the same kind of surface (the same roughness, metal, glow, layer offset and sky) are drawn
 * from one small atlas of their pixel pictures, each face's UVs moved into its own cell; faces of another kind (a
 * bevelled plate's cut edge) keep a material of their own. Only plain opaque standard materials are merged; the
 * picture is the same, pixel for pixel (nearest filtering, no mipmaps). Returns { boxes, before, after } (draws).
 */
function mergeBoxFaces(root) {
  let boxes = 0, before = 0, after = 0;
  const keyOf = m => [m.roughness, m.metalness, !!(m.emissiveMap || m.emissive.getHex()), m.emissiveIntensity, m.envMap?.uuid ?? '', m.envMapIntensity, m.side, m.polygonOffset, m.polygonOffsetFactor, m.polygonOffsetUnits, m.depthWrite, m.flatShading, m.map?.flipY ?? true, m.userData.surface ?? ''].join('|');
  const plain = m => m?.isMeshStandardMaterial && !m.transparent && !m.alphaTest && (!m.emissiveMap || m.emissiveMap.image?.width > 0) && !m.normalMap && !m.roughnessMap && !m.metalnessMap && !m.aoMap && !m.alphaMap && !m.onBeforeCompile?.length && (!m.map || (m.map.image?.width > 0 && !m.map.isVideoTexture));
  root.traverse(o => {
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || !Array.isArray(o.material) || !o.geometry?.groups?.length || !o.geometry.attributes.uv) return;
    const geo = o.geometry, groups = geo.groups, mats = o.material;
    if (!groups.every(g => plain(mats[g.materialIndex]))) return;
    const classes = new Map(); // key -> material indices
    for (const g of groups) { const k = keyOf(mats[g.materialIndex]); if (!classes.has(k)) classes.set(k, new Set()); classes.get(k).add(g.materialIndex); }
    if ([...classes.values()].every(s => s.size === 1)) return; // nothing to merge
    const g2 = geo.clone(); if (!g2.index) g2.setIndex([...Array(g2.attributes.position.count).keys()]);
    const uv = g2.attributes.uv, index = Array.from(g2.index.array);
    const vertsOf = g => { const out = new Set(); for (let i = g.start; i < g.start + g.count; i++) out.add(index ? index[i] : i); return out; };
    const owner = new Map(); for (const g of groups) for (const vi of vertsOf(g)) { if (owner.has(vi) && owner.get(vi) !== g.materialIndex) return; owner.set(vi, g.materialIndex); }
    const newMats = [], cellOf = new Map(); // material index -> { class, x, y, cell, W, H }
    let ci = 0;
    for (const [, set] of classes) {
      const list = [...set], cell = Math.max(4, ...list.map(i => { const im = mats[i].map?.image; return im ? Math.max(im.width, im.height) : 4; }));
      const cols = Math.ceil(Math.sqrt(list.length)), rows = Math.ceil(list.length / cols), cv = document.createElement('canvas');
      cv.width = cols * cell; cv.height = rows * cell; const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
      const glows = list.some(i => mats[i].emissiveMap || mats[i].emissive.getHex()), ev = glows ? document.createElement('canvas') : null, ectx = ev?.getContext('2d');
      if (ev) { ev.width = cv.width; ev.height = cv.height; ectx.imageSmoothingEnabled = false; ectx.fillStyle = '#000'; ectx.fillRect(0, 0, ev.width, ev.height); }
      list.forEach((i, n) => {
        const m = mats[i], x = (n % cols) * cell, y = Math.floor(n / cols) * cell, colour = '#' + m.color.getHexString(T.SRGBColorSpace);
        if (m.map?.image) { ctx.drawImage(m.map.image, x, y, cell, cell); if (colour !== '#ffffff') { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = colour; ctx.fillRect(x, y, cell, cell); ctx.globalCompositeOperation = 'source-over'; } }
        else { ctx.fillStyle = colour; ctx.fillRect(x, y, cell, cell); }
        if (ectx && (m.emissiveMap || m.emissive.getHex())) { const glow = '#' + m.emissive.getHexString(T.SRGBColorSpace); if (m.emissiveMap?.image) { ectx.drawImage(m.emissiveMap.image, x, y, cell, cell); if (glow !== '#ffffff') { ectx.globalCompositeOperation = 'multiply'; ectx.fillStyle = glow; ectx.fillRect(x, y, cell, cell); ectx.globalCompositeOperation = 'source-over'; } } else { ectx.fillStyle = glow; ectx.fillRect(x, y, cell, cell); } }
        cellOf.set(i, { cls: ci, x, y, cell, W: cv.width, H: cv.height });
      });
      const base = mats[list[0]], tex = new T.CanvasTexture(cv);
      tex.magFilter = tex.minFilter = T.NearestFilter; tex.generateMipmaps = false; tex.colorSpace = T.SRGBColorSpace; tex.flipY = base.map?.flipY ?? true;
      const mat = base.clone(); mat.map = tex; mat.color.set(0xffffff);
      if (ev) { const et = new T.CanvasTexture(ev); et.magFilter = et.minFilter = T.NearestFilter; et.generateMipmaps = false; et.colorSpace = T.SRGBColorSpace; et.flipY = tex.flipY; mat.emissiveMap = et; mat.emissive.set(0xffffff); }
      mat.needsUpdate = true; newMats.push(mat); ci++;
    }
    // every vertex's UV into its face's cell (flipY: v = 0 is the bottom of the picture)
    for (const [vi, i] of owner) {
      const c = cellOf.get(i), plainFace = !mats[i].map, u = plainFace ? .5 : Math.min(1, Math.max(0, uv.getX(vi))), v = plainFace ? .5 : Math.min(1, Math.max(0, uv.getY(vi)));
      uv.setXY(vi, (c.x + u * c.cell) / c.W, 1 - (c.y + c.cell) / c.H + v * c.cell / c.H);
    }
    uv.needsUpdate = true;
    // the triangles in one run per class, one group each
    const runs = newMats.map(() => []);
    for (const g of groups) { const cls = cellOf.get(g.materialIndex).cls; for (let i = g.start; i < g.start + g.count; i++) runs[cls].push(index ? index[i] : i); }
    const flat = runs.flat();
    g2.setIndex(flat);
    g2.clearGroups(); let at = 0; runs.forEach((r, cls) => { g2.addGroup(at, r.length, cls); at += r.length; });
    before += groups.length; after += newMats.length; boxes++;
    o.geometry = g2; o.material = newMats.length === 1 ? newMats[0] : newMats;
    if (newMats.length === 1) g2.clearGroups();
  });
  return { boxes, before, after };
}
/** Nothing small casts a shadow: an eye, a brow, a trim or a gem's shadow is a speck, and each is a draw in the sun's
 *  shadow pass. */
function noSmallShadows(root, radius = .12) {
  let n = 0;
  root.traverse(o => { if (!o.isMesh || !o.castShadow) return; o.geometry.boundingSphere ?? o.geometry.computeBoundingSphere(); if ((o.geometry.boundingSphere?.radius ?? 1) * Math.max(o.scale.x, o.scale.y, o.scale.z) < radius || /^face:/.test(o.name)) { o.castShadow = false; n++; } });
  return n;
}
if (CLIP) {
  const started = performance.now(), seen = new Set(), eyes = [];
  for (const [w0, w1] of CLIP_WINDOWS) for (let t = w0; t <= w1; t += 1 / 6) {
    const sh = shotAt(t), i = shots.indexOf(sh), end = shots[i + 1]?.at ?? story.duration;
    for (const a of cast) a.visible = false;
    reset(t); wrapped[sh.scene](t);
    for (const a of cast) if (a.visible) seen.add(a);
    const c = sh.cam(t, clamp((t - sh.at) / Math.max(1e-3, end - sh.at)));
    eyes.push([c.pos.x, c.pos.z], [c.look.x, c.look.z]);
  }
  dressFigures([...seen]);
  let merged = { boxes: 0, before: 0, after: 0 }, unshadowed = 0;
  for (const a of seen) { const m = mergeBoxFaces(a); merged = { boxes: merged.boxes + m.boxes, before: merged.before + m.before, after: merged.after + m.after }; unshadowed += noSmallShadows(a); }
  CLIP_REPORT.merged = merged; CLIP_REPORT.unshadowed = unshadowed;
  for (const a of cast) if (!seen.has(a)) a.removeFromParent();
  let dropped = 0;
  for (const [ck, meshes] of MESHED.chunkMeshes) {
    const [cx, cz] = ck.split(',').map(Number), x = cx * 16 + 8, z = cz * 16 + 8;
    if (eyes.some(([ex, ez]) => Math.hypot(x - ex, z - ez) < 80)) continue;
    for (const m of meshes) { m.removeFromParent(); m.geometry.dispose(); }
    dropped++;
  }
  Object.assign(CLIP_REPORT, { from: CLIP.from, to: CLIP.to, scenes: [...CLIP_SCENES], figures: seen.size, of: cast.length, chunksDropped: dropped, chunks: MESHED.chunkMeshes.size, ms: Math.round(performance.now() - started) });
  console.log(`clip ${CLIP.from}-${CLIP.to}: ${seen.size} of ${cast.length} figures, ${dropped} of ${MESHED.chunkMeshes.size} chunks dropped, ${merged.boxes} boxes merged (${merged.before} face materials to ${merged.after}), ${unshadowed} small pieces without shadows (${CLIP_REPORT.ms} ms)`);
}

// ------------------------------------------------------------------ facial-acting: the faces written from the story
// (film/guides/FACIAL_ACTING.md, section 5). One script for every figure with an acting face (in a clip, those it
// dressed): each spoken line gives its speaker an emotion and a look at whom it is said to, the listeners turn to the
// speaker and react on the word that causes it, the wordless beats are the film's older keys (EX) in the catalogue's
// emotions, and the faces know the cuts (no blink or twitch on one). Applied at the end of every scene's director
// (wrapped), after the bodies are posed; the director's own face() then leaves an acted face alone.
if (FACES_ON) {
  const actors = Object.fromEntries(cast.filter(a => a.face?.acting && (!CLIP || a.parent)).map(a => [a.name, a]));
  const has = n => typeof n === 'string' ? !!actors[n] : true;
  const { lines: LF, beats: extra } = episodeFaces(X, XE, { FL_FALL, SQUASH, CHARGE });
  const ownLines = name => story.lines.filter(l => l.who === name).map(l => [l.start - .6, l.start + (l.duration ?? l.est) + .4]);
  const newOf = old => OLD_TO_NEW[old] ?? ['calm', 1];
  const opening = {}, beats = [];
  for (const [name, keys] of Object.entries(EX_KEYS)) {
    if (!actors[name]) continue;
    opening[name] = newOf(keys[0][1])[0]; // the face it opens with
    const mine = ownLines(name);
    for (const [t, old] of keys.slice(1)) {
      if (mine.some(([a, b]) => t > a && t < b)) continue; // the line says what this face does then
      const [emotion, amount] = newOf(old);
      beats.push({ t, who: name, emotion, ...(amount !== 1 ? { amount } : {}) });
    }
  }
  for (const b of extra) if (actors[b.who]) beats.push(b);
  // clips 13-16 (build-critic round 01; FACIAL_ACTING.md: a face written from the story, beat by beat). 13-10: Bram's last
  // stand (the blows' own beats come below: pain on the board, fear on the kick); 14-06: Vex-Ahl blinking in at the
  // beacon, the cut, and the old steward who watches it
  for (const b of [
    { t: N_ + .25, who: BR.name, emotion: 'pain', amount: .6 }, { t: N_ + 1.25, who: BR.name, emotion: 'shout', amount: .9 }, { t: N_ + 2.9, who: BR.name, emotion: 'resolve' },
    { t: X('k-why', -1.25), who: K.name, emotion: 'alarm' }, { t: X('k-why', -1.15), who: VA.name, emotion: 'fear' },
    { t: CROWN_FALL - .5, who: K.name, emotion: 'fear' }, { t: CROWN_FALL - .35, who: VL.name, emotion: 'fury', amount: .9 },
    { t: CROWN_FALL + .04, who: K.name, emotion: 'pain' }, { t: CROWN_FALL + .14, who: VA.name, emotion: 'pain' },
    { t: CROWN_FALL + .2, who: PE.name, emotion: 'grief' }, { t: CROWN_FALL + 1.15, who: VL.name, emotion: 'shout' },
    // (build-critic round 02, 14-C / G14-02: Pell calm while Vex-Ahl wound up behind his emperor) alarm as the sword goes up,
    // fear on the blow (FACIAL_ACTING S1: the eyes first, then alarm); Bram's rise and charge from the kick
    { t: CROWN_FALL - 1.0, who: PE.name, emotion: 'alarm', amount: .9 }, { t: CROWN_FALL - .12, who: PE.name, emotion: 'fear' },
  ]) if (actors[b.who] && !ownLines(b.who).some(([a, c]) => b.t > a && b.t < c)) beats.push(b);
  // the fight (FACIAL_ACTING.md section 5, "Battles"): fury on the strike, resolve behind a parry or a shield, a flinch
  // out of the way of a dodged blow, pain on the cut that drops him, fear when he is thrown; then resolve again
  const fightBeat = (who, t, emotion, amount) => { if (actors[who] && !ownLines(who).some(([a, b]) => t > a && t < b)) beats.push({ t, who, emotion, ...(amount ? { amount } : {}) }); };
  for (const b of BLOWS) {
    fightBeat(b.by, b.t - .32, b.move === 'bash' ? 'shout' : 'fury', .85);
    fightBeat(b.by, b.t + .55, 'resolve');
    if (b.res === 'kill') fightBeat(b.to, b.t + .04, 'pain');
    else if (b.res === 'launch') fightBeat(b.to, b.t + .04, 'fear');
    else if (b.res === 'dodge') fightBeat(b.to, b.t - .2, 'alarm', .7);
    else if (b.res === 'parry' || b.res === 'block' || b.res === 'shatter' || b.res === 'hit') fightBeat(b.to, b.t - .22, b.res === 'shatter' || b.res === 'hit' ? 'pain' : 'resolve', b.res === 'shatter' ? .8 : undefined);
    if (b.res === 'launch' && b.rise) fightBeat(b.to, b.t + flightTime(b.kb ?? 3, b.h ?? 1.4) + b.rise + .4, 'resolve');
    if (b.res === 'kill' && b.t > B_ && !String(b.to).startsWith('ender')) fightBeat(b.to, b.t + 1.2, 'asleep'); // (round 02, 13-F: the gate's dead lay with their eyes open and calm; once down, the eyes shut)
  }
  // (build-critic round 02, the user's N-27, 2026-11-28, of the archer drawing on the wall: "the guard's facial expression is
  // too calm. In this scene he needs to look much more intense, like shout or alarm") the faces seen close in clips 9-12
  // with no line act their moment (FACIAL_ACTING.md section 5): the archer's alarm as he sees the horde, the strain of the
  // full draw (brows down, the jaw set), the mouth open on the release, set again after it (the siege's own clock: the
  // slow motion shows the release again with it); Bram's order; Aaron on his wolf through the storm; Florin on his pig,
  // woken for the third time
  for (const b of [
    { t: HERO_REL - 1.1, who: ARCHER.name, emotion: 'alarm', amount: .9 }, { t: HERO_REL - .55, who: ARCHER.name, emotion: 'resolve' },
    { t: HERO_REL - .06, who: ARCHER.name, emotion: 'shout', amount: .9 }, { t: HERO_REL + .9, who: ARCHER.name, emotion: 'resolve', amount: .8 },
    { t: LOOSE[0] - 1.6, who: BR.name, emotion: 'resolve' }, { t: LOOSE[0] - .2, who: BR.name, emotion: 'shout' }, { t: LOOSE[0] + .9, who: BR.name, emotion: 'resolve' },
    { t: RIDE0 + 3.6, who: AA.name, emotion: 'resolve', amount: .8 }, { t: AGAIN3 + .2, who: FL.name, emotion: 'groggy', amount: .7 },
    // the chaos: Vira shouts at it, then scorns it; the Qin crossbowmen and the piglins each afraid in his own way (09-09)
    { t: X('n-chaos', .45), who: VI.name, emotion: 'shout', amount: .8 }, { t: X('n-chaos', 2.3), who: VI.name, emotion: 'contempt', amount: .7 },
    ...pillagers.slice(0, 4).map((p, i) => ({ t: X('n-chaos', .5 + .2 * i), who: p.name, emotion: ['fear', 'alarm', 'surprise', 'fear'][i], amount: .65 + .1 * (i % 3) })),
    ...piglins.map((p, i) => ({ t: X('n-chaos', .2 + .25 * i), who: p.name, emotion: i === 1 ? 'alarm' : 'fear', amount: .8 })),
    // the rank archers beside him, each his own: fear or alarm at the horde, the strain of the draw, a shout on the release
    ...RANK_C.flatMap((f, n) => { const ja = RANK_NEAR[n], tm = RANK_TM[ja], rel = RANK_ORD[ja].release; return [{ t: tm.take - .4 - .15 * n, who: f.name, emotion: n % 2 ? 'fear' : 'alarm', amount: .6 + .08 * n }, { t: tm.raise, who: f.name, emotion: 'resolve', amount: .8 + .04 * n }, { t: rel - .05, who: f.name, emotion: 'shout', amount: .7 + .05 * (n % 3) }, { t: rel + .7, who: f.name, emotion: n % 3 === 1 ? 'fear' : 'resolve', amount: .7 }]; }),
  ]) if (actors[b.who] && !ownLines(b.who).some(([x0, x1]) => b.t > x0 && b.t < x1)) beats.push(b);
  // two faces never change on one frame (FACIAL_ACTING.md section 4): beats closer than 3 frames are put 3 frames apart
  // (only where they meet: in the melee a dozen faces change within a second, and a wider spread would carry them late)
  beats.sort((a, b) => a.t - b.t);
  for (let i = 1; i < beats.length; i++) if (beats[i].t - beats[i - 1].t < .1) beats[i].t = beats[i - 1].t + .1;
  const lines = story.lines.filter(l => l.who && actors[l.who]).map(l => {
    const f = LF[l.id] ?? {};
    return { ...l, face: l.who, emotion: f.emotion ?? 'speaking', ...(f.amount !== undefined ? { amount: f.amount } : {}), ...(f.after ? { after: f.after } : {}),
      ...(f.to && has(f.to) ? { to: f.to } : {}), react: (f.react ?? []).filter(x => has(x.who)) };
  });
  FACES = faceScript({ cast: actors, cuts: shots.map(s => s.at), opening, lines, beats, duration: story.duration });
}

await D.mount({ shots, directors: wrapped, reset, light, grade, physics, overlay, watch: [SLIME], soundtrack, wavBase64: wavB64 });
window.pilot.clip = () => CLIP_REPORT;
// check-film-faces.mjs: every acting face against its script, with the drawn frame's pixels (FACIAL_ACTING.md section 8)
if (FACES) {
  const px = new Uint8Array(4);
  const sample = (x, y) => { const gl = stage.renderer.getContext(); gl.readPixels(Math.round((x * .5 + .5) * (gl.drawingBufferWidth - 1)), Math.round((y * .5 + .5) * (gl.drawingBufferHeight - 1)), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return [px[0], px[1], px[2]]; };
  window.pilot.faceReport = (o = {}) => auditFaces({ script: FACES, renderFrame: t => window.pilot.renderFrame(t), camera: stage.camera, duration: story.duration, fps: story.fps, shotAt: t => shots.findLast(s => t >= s.at)?.at, sample, ...o });
}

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
// the sword fight's audit (SWORD_FIGHT.md section 8, with the rules of what swords do): every blow of the siege as it is
// played on the film's own figures. Ask it with one shutter sample a frame (?export&samples=1). o: { from, to } in film s
// (build-critic round 01, clips 13-16) where the gate's duels and pairs were stood on the film's own figures
window.pilot.gateStands = () => ({ duels: GD?.stands ?? null, pairs: GP?.stands ?? null });
window.pilot.checkBlows = async (o = {}) => {
  const { auditBlows } = await import('../../cineSwordFight.js');
  const kindOf = m => (m === 'bash' ? 'bash' : m === 'thrust' ? 'thrust' : 'cut');
  // Bram's duels as the duel declares them (each blow with its plane, what it meets and what follows); the guards' pairs from the battle table
  const kit = [...(GD ? GD.blows.filter(b => b.to) : []), ...(GP?.blows ?? []), ...(WP?.blows ?? []), ...((o.to ?? 1e9) > 589 ? kingFalls()?.blows ?? [] : [])], covered = b => kit.some(k => Math.abs(k.at - b.t) < .02 && k.by.name === b.by);
  const blows = [...kit, ...BAT.blows.filter(b => !covered(b)).map(b => ({ at: b.t, by: ACT[b.by], to: ACT[b.to], kind: kindOf(b.move), on: b.on, weight: b.weight ?? (b.move === 'sweep' || b.move === 'overhead' ? 3 : 2), stopped: b.on !== 'body', hero: !!b.hero || b.to === BR.name, finisher: !!b.finisher, name: `${b.by} ${b.move} on ${b.to} (${b.res})` }))]
    .filter(b => (o.from == null || b.at >= o.from) && (o.to == null || b.at <= o.to));
  // (round 01, 15:30: the audit stopped on the battle table's background guards, who hold the film's sword but are not
  // armed for the kit (no props.weapon / tip: brokenGatePairs.armForKit arms g3 and g6 only). Their blows are left out and
  // counted; the kit's own blows are all audited.)
  const armed = f => !!(f?.props?.weapon && f?.props?.tip), ok = b => armed(b.by) && (b.on !== 'blade' || armed(b.to)) && (b.kind !== 'bash' || !!b.by?.props?.shield); // (job 3: a bash is measured from the attacker's board: one with none stopped the audit too)
  const left = blows.filter(b => !ok(b));
  if (left.length) console.warn(`[clips 13-16] checkBlows: ${left.length} blows of the battle table's background pairs not audited (not armed for the kit): ${[...new Set(left.map(b => b.by?.name))].join(', ')}`);
  const sure = blows.filter(ok);
  return auditBlows({ render: t => window.pilot.renderFrame(t), blows: sure, fighters: [...new Set(sure.flatMap(b => [b.by, b.to]))], swords: true });
};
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
  'n-chaos': [['wolves chasing piglins', () => WOLF_RIDES.slice(1).some(seen) && anySeen(piglins), { words: 'Wolves chased piglins' }],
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
// clips 5-8 (build-critic round 01, STORY_CONSISTENCY rule 1): the actions their lines state, on screen when said
{
  const pointSeen = p => { cam.updateMatrixWorld(); const q = v(...p), c = q.clone().applyMatrix4(cam.matrixWorldInverse); if (c.z > -cam.near) return false; q.project(cam); return Math.abs(q.x) < .95 && Math.abs(q.y) < .95; };
  Object.assign(SHOWS, {
    'pell-forty': [['Pell polishing the beacon, and the beacon', t => seen(PE) && pointSeen(BEACON_TOP), { words: "Forty years I've polished this beacon" }]],
    'n-young-king': [['the young emperor', () => seen(K), { words: 'young Aurelian took the laurel' }], ['the toga dances', () => anySeen(DANCERS), { words: 'He preferred feasts and toga dances to war' }]],
    'n-lit': [['the messenger climbing', () => seen(messenger), { words: 'an imperial messenger climbed to the mountain peak' }]],
    'ignis-rally': [['the Legion marching', t => t < CUT_R.march || anySeen(pillagers), { words: 'Redstone Legion, march' }]],
    'vira-rally': [['the Bog-Benders going to the boats', t => t < CUT_R.move || anySeen(bogs), { words: 'Move' }]],
    'george-ride': [['George on his horse', () => seen(GE) && seen(HORSE), { words: 'Jin rides' }]],
  });
}
const UNSTAGED = { 'n-age': 'a promise of the episodes to come: "every realm fought to become the First Hegemon" is the next age, told over the ruins' };
window.pilot.unstaged = () => UNSTAGED;
window.pilot.claims = () => SHOWS;
window.pilot.checkHorses = () => cast.filter(a => /horse/i.test(a.name) && !a.isHorse).map(a => ({ name: a.name, why: 'is a hand-built horse: use gameHorse() from cineHorse.js' }));
// the archery skill's own audit (ARCHERY.md 10, as the archery test declares its shots): the hero's shot, which flies on
// the siege's clock (`film` maps a scene time back to the film's: archeryMoves.js filmOf), and his volleys after it
const archeryAudit = () => {
  if (!heroOK()) return [];
  const seq = heroSeq(), sh = seq.loose.shots.list[0], TM = HERO_TM; sh.name = "the hero archer: the archer's shot";
  const filmOf = sc => { if (sc <= TM.release + 4 / 30) return sc; let lo = TM.cut, hi = TM.end; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (seq.clock(m) < sc) lo = m; else hi = m; } return hi; };
  return [{ who: sh.name, archer: HK, shot: sh, clock: seq.clock, film: filmOf, target: { fig: EW[7], name: EW[7].name }, from: TM.at, until: TM.end - 1 / 30 },
    ...heroVolleys().list.map(s => ({ who: s.name, archer: HK, shot: s, target: null, from: s.tm.take - .2, until: s.flight.hit + .5 }))];
};
// the riding kit's own audit (HORSE_RIDING.md, check-film-horses.mjs reads it) over clips 9-10's mounts: George, and Ignis
// and Tusker on their horses (09-01); George's right hand is his own (a wave), the reins in his left
window.pilot.checkRiding = (o = {}) => R.auditRide({ render: t => window.pilot.renderFrame(t), groundAt: G, fps: 30, from: X('n-ride', -3), to: X('n-nobody-came', -.5),
  mounts: [{ name: 'George', horse: HORSE, rider: GE, hands: 'left' }, { name: 'Ignis', horse: LORD_HORSES.get(IG), rider: IG }, { name: 'Tusker', horse: LORD_HORSES.get(TU), rider: TU },
    // (round 02, N-21) the game's wolves and pig on the riding kit, and the Qin standard-bearer
    { name: 'Aaron', horse: WOLF_RIDES[0], rider: AA, hands: 'none' }, ...[0, 1, 2].map(i => ({ name: 'scout ' + i, horse: WOLF_RIDES[1 + i], rider: norths[i], hands: 'none', riderUntil: X('n-dawn', -1) })), { name: 'Florin on the pig', horse: PIG_RIDE, rider: FL, hands: 'none' }, { name: 'the standard-bearer', horse: BEARER_HORSE, rider: BEARER, hands: 'left' }], ...o });
window.pilot.checkArcheryForm = (o = {}) => AR.auditArchery({ render: t => window.pilot.renderFrame(t), shots: archeryAudit(), ranks: [], fps: 30, ...o });
window.pilot.checkArchery = async () => archeryAudit().map(S => ({ label: S.who, release: (S.film ?? (s => s))(S.shot.release), flight: S.shot.flight.time, distance: S.shot.flight.from.distanceTo(S.shot.flight.to), problems: S.shot.flight.speed < AR.ARCHERY_LIMITS.speed[0] || S.shot.flight.speed > AR.ARCHERY_LIMITS.speed[1] ? [`the arrow flies at ${S.shot.flight.speed.toFixed(0)} m/s (a bow's arrow: ${AR.ARCHERY_LIMITS.speed.join('-')} m/s)`] : [] }));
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
      if (g.lie && shown(BED) && a.head) { const hb = new T.Box3().setFromObject(a.head).expandByScalar(-.02); for (const bd of BED.userData.boards ?? []) if (hb.intersectsBox(new T.Box3().setFromObject(bd))) found.push([a.name, "Florin's bed's board (his head)", t]); } // (N-25: a lying head in the bed's boards)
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
