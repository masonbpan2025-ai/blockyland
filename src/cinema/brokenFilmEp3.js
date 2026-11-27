// The Age of Broken Blocks · Episode 3 · Cracks in the Gold
// Epic GoT / LotR-style fantasy block drama across 8 chapters:
//   I–III: Cao Gui's Three Tests & The Three Drums at Longspoon Ford (辙乱旗靡)
//   IV:    Galen's Last Warning & The Turnip Stew
//   V:     Sixty-Seven Days Behind Sealed Gold & Pouring Rain Cairn
//   VI–VII: The Gentleman of Redwater Ford & Crushed by Etiquette
//   VIII:  Prelude to Jin — The Stag in Midnight Snow
import * as T from 'three';
import { BLOCKS } from '../blocks.js';
import { BROKEN_STORY_EP3 as story, L, LEND } from './brokenStoryEp3.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from './claudeStage.js';
import { createDirector, v, S, N, E, Wd } from './claudeDirector.js';
import { facing, clamp, ease, lerp } from './claudeActors.js';
import {
  haldor, galen, balin, yorick, slythe, kaelen,
  vira, george, tusker, qiMariner, bogArcher, jinWarden, courtier, beast,
  corin, lucian, luNeighbor, luSoldier, sorin, songKnight, zorn, bogWarrior,
  livia, caspian, hugh, jorah,
  warChariot, qiWarDrum, brickSealWall, stoneCairn, stewTable, wheelTracks,
} from './brokenCastEp3.js';
import {
  buildEp3Sets, EP3_SITES, SITES, G0,
  fire, flag, EMBLEMS, brazier, chest, ship, throne,
} from './brokenSetsEp3.js';
import { createBattle, flightTime, combatExpression } from './brokenBattle.js';
import { createBladeSmears, createTerrainScars } from './cineBattleFx.js';
import { part } from './ironFigure.js';
import { createBake } from './cineBake.js';
import { route, timed } from './cineGait.js';
import { animateWater, waterSurfaceAt, createSplashes } from './cineWater.js';
import { onScreen, claimChecker, storySheets, stillness } from './cineStory.js';
import { createEpicSound } from './epicSound.js';

const query = new URLSearchParams(location.search);
const X = (id, k = 0) => L(id) + k;
const XE = (id, k = 0) => LEND(id) + k;

// ------------------------------------------------------------------ stage, world & water
const stage = await createStage({ seed: 2050, chunks: 7, cine: true });
const { scene } = stage;
const { groundAt } = buildEp3Sets(stage);
const { lightSources, water: waterMat } = meshWorld(stage, {
  lights: true,
  water: true,
  surfaces: query.get('surfaces') === 'off' ? false : { pbr: true },
});
Object.assign(stage, addSkyAndHorizon(stage, [
  [0, -260, 0, 1, 18, 0x8a9a8a, 1],
  [270, 0, 1, 0, 16, 0x9aa69a, 3],
  [-270, 0, 1, 0, 16, 0x8a7a6a, 7],
  [0, 270, 0, -1, 18, 0x9aa69a, 5],
]), { groundAt });

const G = (x, z) => groundAt(x, z);
const rawSurfAt = waterSurfaceAt(stage.world, BLOCKS.WATER);
const surfAt = (x, z) => rawSurfAt(x, z, G0);
const waterCtrl = animateWater(waterMat, { chop: .95 });

// Alpine terraced mountain ring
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
    const k = 1 - tier / (layers + .4), slabH = hgt / layers;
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
const POOL = Array.from({ length: 10 }, () => { const l = new T.PointLight(0xffb070, 0, 12, 2); scene.add(l); return l; });
const lampsOf = (x0, z0, x1, z1) => lightSources.filter(s => s.position.x >= x0 && s.position.x <= x1 && s.position.z >= z0 && s.position.z <= z1);
const yawTo = (x, z, tx, tz) => facing(tx - x, tz - z);

// ------------------------------------------------------------------ coordinates & props
const LUV = EP3_SITES.luvale;
const LS = EP3_SITES.longspoon;
const RW = EP3_SITES.redwater;
const PORT = EP3_SITES.goldport;
const JIN_KEEP = SITES.jin.keep; // [10, -84]
const QI_DAIS_Y = G0 + 2;

const QI_THRONE = throne(scene); QI_THRONE.position.set(PORT.throneX, QI_DAIS_Y, PORT.throneZ + .5); QI_THRONE.rotation.y = -Math.PI / 2;
const CHARIOT = warChariot(scene);
const QI_DRUM = qiWarDrum(scene); QI_DRUM.position.set(10.5, G0, 107.0); QI_DRUM.visible = false;
const TRACKS = wheelTracks(scene); TRACKS.position.set(3.5, G0, 107.5); TRACKS.visible = false;
const STEW_TABLE = stewTable(scene); STEW_TABLE.position.set(89.8, G0 + 1, 31.0); STEW_TABLE.visible = false;
const BRICK_WALL = brickSealWall(scene); BRICK_WALL.position.set(92.4, G0 + 1, 31.0); BRICK_WALL.visible = false;
const STONE_CAIRN = stoneCairn(scene); STONE_CAIRN.position.set(98.2, G0, 31.0); STONE_CAIRN.visible = false;
const EMERALD_CHEST = chest(scene, 0x2ee86a); EMERALD_CHEST.position.set(-22.2, G0, 93.8);
const JIN_PLATTER = part(scene, [.58, .06, .44], [0, 0, 0], '#d49a3a', { metalness: .7 });
part(JIN_PLATTER, [.32, .16, .24], [0, .1, 0], '#8e4022');
part(JIN_PLATTER, [.18, .06, .18], [.12, .08, .06], '#2ee86a'); // glowing poison roast
JIN_PLATTER.visible = false;

const SHIPS = [ship(scene), ship(scene)];
SHIPS[0].position.set(112, G0 - 1.6, 12.6); SHIPS[0].rotation.y = Math.PI / 2;
SHIPS[1].position.set(112, G0 - 1.6, 51.6); SHIPS[1].rotation.y = Math.PI / 2;

const FLAGS = [
  flag(scene, [-14.2, G0, 94.5], '#6b3a92', EMBLEMS.crown, 4.2),
  flag(scene, [15.5, G0, 103.5], '#2a5ab0', EMBLEMS.anchor, 5.2),
  flag(scene, [15.5, G0, 112.5], '#2a5ab0', EMBLEMS.anchor, 5.2),
  flag(scene, [99, G0, 25], '#2a5ab0', EMBLEMS.anchor, 5.0),
  flag(scene, [99, G0, 37], '#2a5ab0', EMBLEMS.anchor, 5.0),
  flag(scene, [45, G0, 96], '#e6e2da', EMBLEMS.crown, 4.6),
  flag(scene, [67, G0, 97], '#1a6a58', EMBLEMS.wave, 4.6),
];
// Drooping side-tilted Qi banners (辙乱旗靡)
const DROOP_FLAGS = [
  flag(scene, [4.2, G0, 105.6], '#2a5ab0', EMBLEMS.anchor, 3.6),
  flag(scene, [6.4, G0, 108.8], '#2a5ab0', EMBLEMS.anchor, 3.4),
  flag(scene, [8.6, G0, 106.4], '#2a5ab0', EMBLEMS.anchor, 3.5),
];
DROOP_FLAGS.forEach((df, i) => {
  df.rotation.z = .86 + i * .06;
  df.rotation.x = -.15 + i * .12;
  df.visible = false;
});
const DROOP_ANCHOR = flag(scene, [96.6, G0, 28.4], '#2a5ab0', EMBLEMS.anchor, 4.2);
DROOP_ANCHOR.rotation.z = .42;
DROOP_ANCHOR.visible = false;

const BRAZIERS = [
  brazier(scene, [86.5, G0 + 1, 26.5]),
  brazier(scene, [86.5, G0 + 1, 35.5]),
];
const PORT_FIRES = [
  fire(scene, [99.5, G0, 15.0], { size: 1.5, light: 16 }),
  fire(scene, [99.5, G0, 47.0], { size: 1.5, light: 16 }),
];

// ------------------------------------------------------------------ cast
const CO = corin(), LU = lucian(), NE = luNeighbor();
const HA = haldor(), GA = galen(), BA = balin(), YO = yorick(), SL = slythe(), KA = kaelen();
const SO = sorin(), VI = vira(), ZO = zorn();
const LI = livia(), CA = caspian(), HU = hugh(), JO = jorah(), GE = george(), TU = tusker();

const luSoldiers = Array.from({ length: 6 }, (_, i) => luSoldier(i));
const mariners = Array.from({ length: 6 }, (_, i) => qiMariner(i));
const songK = Array.from({ length: 5 }, (_, i) => songKnight(i));
songK[0].name = 'songCap'; // Speaker for Song's vanguard captain!
const bogW = Array.from({ length: 4 }, (_, i) => bogWarrior(i));
const bogArchers = [bogArcher(0), bogArcher(1)];
const wardens = [jinWarden(0), jinWarden(1)];
const courtiers = [courtier(0), courtier(1)];

const HORSE_LU = beast({ kind: 'horse', name: 'horseLu', coat: '#68442a' });
const HORSE_HA = beast({ kind: 'horse', name: 'horseHa', coat: '#e8e0d0' });
const HORSE_BA = beast({ kind: 'horse', name: 'horseBa', coat: '#8a5e3b' });
const HORSE_CA = beast({ kind: 'horse', name: 'horseCa', coat: '#3c2a24' });
const HORSE_HU = beast({ kind: 'horse', name: 'horseHu', coat: '#706054' });
const FROGS = [beast({ kind: 'frog', name: 'frog0' }), beast({ kind: 'frog', name: 'frog1', coat: '#8a6a3a' })];

const cast = [
  CO, LU, NE, HA, GA, BA, YO, SL, KA, SO, VI, ZO, LI, CA, HU, JO, GE, TU,
  ...luSoldiers, ...mariners, ...songK, ...bogW, ...bogArchers, ...wardens, ...courtiers,
  HORSE_LU, HORSE_HA, HORSE_BA, HORSE_CA, HORSE_HU, ...FROGS,
];

// ------------------------------------------------------------------ flying arrows
const ARROW_N = 64;
const arrows = new T.InstancedMesh(new T.BoxGeometry(.05, .05, .85), new T.MeshStandardMaterial({ color: 0xd8c89a, roughness: .5 }), ARROW_N);
arrows.frustumCulled = false; scene.add(arrows);
const arrowMat = new T.Matrix4(), arrowV = new T.Vector3(), arrowP = new T.Vector3(), arrowQ = new T.Quaternion(), arrowZ = new T.Vector3(0, 0, -1), arrowS = new T.Vector3(1, 1, 1);

const ARROWS_LS = [];
for (let k = 0; k < 22; k++) {
  const from = [11.5 + (k % 3) * 1.2, G0 + 1.4, 102.5 + (k % 6) * 2.1];
  const to = [-6.8 + (k % 3) * .8, G0 + 1.0, 103.0 + (k % 6) * 2.0];
  ARROWS_LS.push({ t0: X('ha-drum1', .3) + k * .22, from, to, arc: 2.8 });
}
const ARROWS_CHU = [];
for (let k = 0; k < 14; k++) {
  const from = [63.5 + (k % 2) * 1.2, G0 + 1.4, 98.5 + (k % 5) * 1.8];
  const to = [49.5 + (k % 3) * 1.1, G0 + 1.1, 99.0 + (k % 5) * 1.6];
  ARROWS_CHU.push({ t0: X('n-crushed', -.1) + k * .18, from, to, arc: 2.6 });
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
      arrowV.set(lerp(a.from[0], a.to[0], u2) - x, lerp(a.from[1], a.to[1], u2) + 4 * a.arc * u2 * (1 - u2) - y, lerp(a.from[2], a.to[2], u2) - z).normalize();
      arrowQ.setFromUnitVectors(arrowZ, arrowV);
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
const D = await createDirector({ story, stage, cast, audioDir: 'cinema-broken-ep3', voiceScript: 'node scripts/narrate-claude.mjs broken-blocks-3 --tts=gemini' });
const { act, still, headPos } = D;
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
  if (rider) act(rider, { x: w.x, z: w.z, yaw: w.yaw, phase: 0, stride: 0 }, t, { sit: true, seat: h.userData.seatY, y: h.position.y, legLz: -.4, legRz: .4, ride: true, lean: .15 + .2 * (w.run ?? 0), ...q });
  return w;
}

// ------------------------------------------------------------------ combat engine (reused from Ep 2)
const ACT = Object.fromEntries(cast.map(a => [a.name, a]));
const nm = a => typeof a === 'string' ? a : a.name;
const angLerp = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
const hold = (t0, atP, foe, o = {}) => ({ t0, at: atP, foe, ...o });
const move = (t0, keys, o = {}) => ({ t0, keys, ...o });
const mounted = (t0, horse, keys) => ({ t0, horse, keys });
const gone = t0 => ({ t0, gone: true });
const CHEER = { armR: [2.7, .25], elbowR: .15, armL: [.6, -.3], headPitch: -.15 };
const ROAR = { armL: [2.5, -.45], armR: [2.6, .45], elbowL: .3, elbowR: .3, headPitch: -.3, lean: -.1 };

const floorAt = (x, z) => {
  const g = G(x, z), id = stage.world.getVoxel(Math.floor(x), Math.floor(g), Math.floor(z));
  return id && !PASS_LIGHT.has(id) ? Math.floor(g) + 1 : g;
};
const LONG_ARMS = ['spear', 'axe', 'sword', 'trident', 'staff'], DQ = new T.Quaternion(), DQP = new T.Quaternion(), DBX = new T.Box3(), DV = new T.Vector3();
function dropWeapon(a, k, yaw, floor) {
  for (const n of LONG_ARMS) {
    const w = a.props?.[n] ?? a.userData?.props?.[n]; if (!w) continue;
    const r = w.userData.rest ??= { p: w.position.clone(), q: w.quaternion.clone() };
    w.position.copy(r.p); w.quaternion.copy(r.q);
    if (!(k > 0) || !w.visible) continue;
    a.updateMatrixWorld(true);
    DQ.setFromAxisAngle(DV.set(0, 1, 0), yaw).multiply(new T.Quaternion().setFromAxisAngle(DV.set(1, 0, 0), -Math.PI / 2));
    w.parent.getWorldQuaternion(DQP);
    w.quaternion.slerp(DQP.invert().multiply(DQ), k);
    w.updateMatrixWorld(true);
    DBX.setFromObject(w);
    const lift = clamp(floor + .02 - DBX.min.y, -.03, .03);
    w.getWorldPosition(DV); DV.y += lift * k; w.position.copy(w.parent.worldToLocal(DV));
  }
}
const LIE_LIMBS = { armL: [.3, -.9], armR: [.4, .8], legL: .2, legR: -.15, kneeL: .2, kneeR: 0, elbowL: 0, elbowR: 0, crouch: 0, kneel: 0, lean: 0, twist: 0, tilt: 0, spine: 0, headPitch: -.2 };
function settle(q, k) {
  const u = ease(clamp((k - .35) / .65)), o = { ...q };
  for (const [n, to] of Object.entries(LIE_LIMBS)) {
    const from = q[n] ?? (Array.isArray(to) ? [0, 0] : 0);
    o[n] = Array.isArray(to) ? [lerp(from[0], to[0], u), lerp(from[1], to[1], u)] : lerp(from, to, u);
  }
  return o;
}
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
  const segAt = (name, t) => { const S0 = P[name]; if (!S0) return -1; let k = -1; for (let i = 0; i < S0.length; i++) if (t >= S0[i].t0) k = i; return k; };
  function restOf(name, k) {
    const keyS = name + ':' + k;
    if (!restMemo.has(keyS)) {
      restMemo.set(keyS, [0, 0, G0]);
      const p = place(name, P[name][k].t0 - 1e-3, k - 1);
      restMemo.set(keyS, [p.x, p.z, p.y]);
    }
    return restMemo.get(keyS);
  }
  function keysOf(name, k) {
    const keyS = name + ':' + k;
    if (!keysMemo.has(keyS)) keysMemo.set(keyS, P[name][k].keys.map(([t, x, z, o]) => x === 'rest' ? [t, ...restOf(name, k).slice(0, 2)] : (o ? [t, x, z, o] : [t, x, z])));
    return keysMemo.get(keyS);
  }
  const pushOf = (name, t) => { const k = segAt(name, t); return k < 0 ? 0 : BAT.state(name, t, P[name][k].t0).push; };
  function basePos(name, t, k = segAt(name, t)) {
    if (k < 0) return null;
    const s = P[name][k];
    if (s.horse) { const w = walk(s.horse, s.keys)(t); return [w.x, w.z]; }
    if (s.keys) { const w = walk(ACT[name], keysOf(name, k))(t); return [w.x, w.z]; }
    if (s.gone) return k ? restOf(name, k).slice(0, 2) : [0, 0];
    const atP = s.at === 'rest' ? restOf(name, k).slice(0, 2) : s.at;
    if (s.press && !Array.isArray(s.foe)) {
      const f = foePos(s.foe, s.t0), d = Math.hypot(f[0] - atP[0], f[1] - atP[1]) || 1, lag = t - .35;
      const gap = pushOf(s.foe.name, lag) + pushOf(name, lag);
      return [atP[0] + (f[0] - atP[0]) / d * gap, atP[1] + (f[1] - atP[1]) / d * gap];
    }
    return atP;
  }
  function foePos(foe, t) {
    if (Array.isArray(foe)) return foe;
    const k = segAt(foe.name, t);
    if (k < 0) return [foe.position.x, foe.position.z];
    const s = P[foe.name][k];
    if (s.press) return s.at === 'rest' ? restOf(foe.name, k).slice(0, 2) : s.at;
    return basePos(foe.name, t, k);
  }
  function yawOf(name, t, k) {
    const s = P[name][k];
    if (s.yaw != null) return s.yaw;
    if (s.press && !Array.isArray(s.foe)) {
      const atP = s.at === 'rest' ? restOf(name, k) : s.at, f = foePos(s.foe, s.t0);
      return yawTo(atP[0], atP[1], f[0], f[1]);
    }
    const p = basePos(name, t, k), f = foePos(s.foe, t);
    return yawTo(p[0], p[1], f[0], f[1]);
  }
  function place(name, t, k = segAt(name, t)) {
    const s = P[name][k];
    if (s.horse) { const w = walk(s.horse, s.keys)(t); return { x: w.x, z: w.z, y: G(w.x, w.z) + .55, yaw: w.yaw, s, k, mounted: true }; }
    if (s.keys) { const w = walk(ACT[name], keysOf(name, k))(t); return { x: w.x, z: w.z, y: G(w.x, w.z), yaw: w.yaw, s, k }; }
    if (s.gone) { const [x, z] = basePos(name, t, k); return { x, z, y: G(x, z), s, k }; }
    const st = BAT.state(name, t, s.t0);
    let yaw = st.fate?.kind === 'dead' ? yawOf(name, st.fate.t0, k) : yawOf(name, t, k);
    if (k > 0 && !st.fate && t - s.t0 < .3) {
      const y0 = place(name, s.t0 - 1e-3, k - 1).yaw;
      if (y0 != null) yaw = angLerp(y0, yaw, ease((t - s.t0) / .3));
    }
    const f = [-Math.sin(yaw), -Math.cos(yaw)];
    const [x0, z0] = basePos(name, t, k);
    let x = x0 + f[0] * (st.lunge - st.push), z = z0 + f[1] * (st.lunge - st.push), up = 0, L0 = null;
    if (st.launched && st.launched.t >= s.t0) {
      L0 = st.launched;
      const s0 = BAT.state(name, L0.t - 1e-4, s.t0), y0 = yawOf(name, L0.t, k), f0 = [-Math.sin(y0), -Math.cos(y0)], r0 = [Math.cos(y0), -Math.sin(y0)];
      const [bx0, bz0] = basePos(name, L0.t, k);
      const bx = bx0 + f0[0] * (s0.lunge - s0.push), bz = bz0 + f0[1] * (s0.lunge - s0.push);
      const [back, side, h] = BAT.launchOffset(L0, t - L0.t);
      x = bx - f0[0] * back + r0[0] * side; z = bz - f0[1] * back + r0[1] * side; up = h; yaw = y0;
    }
    const fl = floorAt(x, z), fk = st.fate?.kind === 'down' ? 1 : st.fate?.kind === 'dead' ? clamp((st.fate.u - .12) / .45) : 0;
    return { x, z, y: (fk ? lerp(fl, bodyFloor(x, z, yaw), fk) : fl) + up, up, yaw, st, s, k, L: L0 };
  }
  const HEAVY = BAT.impacts.filter(i => i.weight >= 3).map(i => [i.t, i.stop ?? .09]);
  const hitstop = t => {
    for (const [h, d] of HEAVY) { if (t >= h && t < h + d) return h; const u = t - h - d; if (u >= 0 && u < .3) return t - d * (1 - u / .3) ** 2; }
    return t;
  };
  const ridingArms = (st, q = {}) => st.active
    ? { armR: st.pose.armR, elbowR: st.pose.elbowR, armL: st.pose.armL ?? [1.0, -.3], elbowL: st.pose.elbowL ?? .8, twist: (st.pose.twist ?? 0) * .6, ...q }
    : { armR: [1.95, .2], elbowR: .2, armL: [1.1, -.3], elbowL: .9, ...q };
  function pose(t) {
    const tf = hitstop(t);
    for (const name of Object.keys(P)) {
      const k = segAt(name, t); if (k < 0) continue;
      const a = ACT[name], s = P[name][k];
      if (s.gone) continue;
      if (s.horse && t < s.keys[0][0] - .3) continue;
      if (s.horse) { const stH = BAT.state(name, tf); ride(s.horse, a, s.keys, t, ridingArms(stH)); if (stH.smear) SMEARS.show(a, stH.smear); if (stH.active || stH.reacting) a.userData.faceOverride = combatExpression(stH); continue; }
      if (s.keys) { go(a, keysOf(name, k), t, s.q ?? {}); continue; }
      const p = place(name, tf, k);
      let q = { ...p.st.pose, shuffle: true, ...(p.st.active || p.st.fate ? {} : s.q ?? {}) };
      const fate = BAT.fatePose(p.st.fate); if (fate) q = { ...q, ...fate };
      if (p.st.fate?.kind === 'dead' && !q.lie && q.fly) q = settle(q, -q.fly / (Math.PI / 2));
      const half = (a.spec?.torso?.size?.[2] ?? 0) / 2 * a.scale.y, flat = clamp(-(q.fly ?? 0) / (Math.PI / 2));
      const lift = q.lie ? .28 : p.st.fate?.kind === 'dead' || p.st.fate?.kind === 'flying' ? (.28 + half) * flat : 0;
      still(a, p.x, p.z, p.yaw, t, { ...q, y: p.y + lift, skid: q.skid || !!p.L || BAT.blows.some(b => (b.by === name || b.to === name) && t > b.t - .25 && t < b.t + .6) });
      if (q.airborne || (p.L && p.up > .02)) a.userData.airborne = true;
      if (p.st.smear) SMEARS.show(a, p.st.smear);
      if (p.st.active || p.st.reacting || p.st.binding || p.st.fate) a.userData.faceOverride = combatExpression(p.st);
      const fa = p.st.fate, fk = !fa ? 0 : fa.kind === 'down' ? 1 : fa.kind === 'dead' ? clamp((fa.u - .12) / .45) : fa.kind === 'rising' ? 1 - clamp(fa.k / .45) : 0;
      dropWeapon(a, fk, p.yaw, p.y);
    }
  }
  const fx = BAT.impacts.filter(b => P[b.by] && P[b.to]).map(b => {
    const pb = place(b.by, b.t), pt = place(b.to, b.t);
    const atM = [(pb.x + pt.x) / 2, Math.max(pb.y, pt.y) + 1.25, (pb.z + pt.z) / 2];
    let land = null;
    if (b.res === 'launch') { const T0 = flightTime(b.kb ?? 3, b.h ?? 1.4); const pl = place(b.to, b.t + T0 + .01); land = { t: b.t + T0, at: [pl.x, G(pl.x, pl.z), pl.z] }; }
    return { ...b, at: atM, foot: [pt.x, G(pt.x, pt.z), pt.z], land, big: b.res === 'launch' || b.res === 'shatter' || b.weight >= 3 };
  });
  return { BAT, P, place, pose, segAt, fx, hitstop };
}

// ------------------------------------------------------------------ Battle 1 · Longspoon Plain (Luvale countercharge on Drum 1 after Qi's 3rd Drum)
const LS_CHG = X('co-charge', 1.4); // Luvale smashes drum then slams east into exhausted Qi!
const LS_BRK = X('n-break', .5);
const LS_HIT = LS_CHG + 2.1;
const [ls0, ls1, ls2, ls3, ls4, ls5] = luSoldiers;
const [qm0, qm1, qm2, qm3, qm4, qm5] = mariners;
const LS_HA_KEYS = [[X('ha-drum1', -.4), 12.8, 107.0], [LS_CHG, 12.8, 107.0], [LS_BRK + 2.5, 22.0, 107.0]];
const LS_BA_KEYS = [[X('ha-drum1', -.4), 13.8, 111.0], [LS_CHG, 13.8, 111.0], [LS_BRK + 2.5, 23.0, 111.0]];

const lsPlan = [
  // Luvale's disciplined phalanx holds immovable at x=-6.5 through Qi's Drums 1..3, then charges east!
  [ls0, [hold(-1e9, [-6.5, 103.5], [10, 103.5], { q: { armL: [1.3, -.1], armR: [.8, .1] } }),
    move(LS_CHG + .5, [[LS_CHG + .5, 'rest'], [LS_HIT, -.8, 103.5, { yaw: E }]], { run: true }), hold(LS_HIT, [-.8, 103.5], qm0, { press: true }),
    hold(LS_BRK + 5.8, 'rest', [18, 105], { q: CHEER })]],
  [ls1, [hold(-1e9, [-6.5, 105.5], [10, 105.5], { q: { armL: [1.3, -.1], armR: [.8, .1] } }),
    move(LS_CHG + .5, [[LS_CHG + .5, 'rest'], [LS_HIT, -.6, 105.5, { yaw: E }]], { run: true }), hold(LS_HIT, [-.6, 105.5], qm1, { press: true }),
    hold(LS_BRK + 5.8, 'rest', [18, 106], { q: CHEER })]],
  [ls2, [hold(-1e9, [-6.5, 107.5], [10, 107.5], { q: { armL: [1.3, -.1], armR: [.8, .1] } }),
    move(LS_CHG + .5, [[LS_CHG + .5, 'rest'], [LS_HIT, -.5, 107.5, { yaw: E }]], { run: true }), hold(LS_HIT, [-.5, 107.5], qm2, { press: true }),
    hold(LS_BRK + 5.8, 'rest', [18, 108], { q: CHEER })]],
  [ls3, [hold(-1e9, [-6.5, 109.5], [10, 109.5], { q: { armL: [1.3, -.1], armR: [.8, .1] } }),
    move(LS_CHG + .5, [[LS_CHG + .5, 'rest'], [LS_HIT, -.6, 109.5, { yaw: E }]], { run: true }), hold(LS_HIT, [-.6, 109.5], qm3, { press: true }),
    hold(LS_BRK + 5.8, 'rest', [18, 110], { q: CHEER })]],
  [ls4, [hold(-1e9, [-7.8, 104.5], [10, 104.5]), move(LS_CHG + .7, [[LS_CHG + .7, 'rest'], [LS_HIT + .5, 1.0, 104.5, { yaw: E }]], { run: true }),
    hold(LS_HIT + .5, [1.0, 104.5], qm4, { press: true }), hold(LS_BRK + 5.8, 'rest', [18, 106], { q: CHEER })]],
  [ls5, [hold(-1e9, [-7.8, 110.5], [10, 110.5]), move(LS_CHG + .7, [[LS_CHG + .7, 'rest'], [LS_HIT + .5, 1.0, 110.5, { yaw: E }]], { run: true }),
    hold(LS_HIT + .5, [1.0, 110.5], qm5, { press: true }), hold(LS_BRK + 5.8, 'rest', [18, 111], { q: CHEER })]],
  // Exhausted Qi front rank: surges halfway forward on Drum 1 (x=7->1.2), then sags on Drums 2-3 before getting crushed!
  [qm0, [hold(-1e9, [7.2, 103.5], [-10, 103.5], { q: ROAR }), move(X('ha-drum1'), [[X('ha-drum1'), 'rest'], [X('co-wait'), 2.4, 103.5], [X('n-drums23', 4), 1.4, 103.5]]),
    hold(X('n-drums23', 4), [1.4, 103.5], ls0, { q: { lean: .18, crouch: .18, headPitch: .15 } })]],
  [qm1, [hold(-1e9, [7.2, 105.5], [-10, 105.5], { q: ROAR }), move(X('ha-drum1'), [[X('ha-drum1'), 'rest'], [X('co-wait'), 2.2, 105.5], [X('n-drums23', 4), 1.2, 105.5]]),
    hold(X('n-drums23', 4), [1.2, 105.5], ls1, { q: { lean: .2, crouch: .2, headPitch: .18 } })]],
  [qm2, [hold(-1e9, [7.2, 107.5], [-10, 107.5], { q: ROAR }), move(X('ha-drum1'), [[X('ha-drum1'), 'rest'], [X('co-wait'), 2.1, 107.5], [X('n-drums23', 4), 1.3, 107.5]]),
    hold(X('n-drums23', 4), [1.3, 107.5], ls2, { q: { lean: .22, crouch: .16, headPitch: .18 } })]],
  [qm3, [hold(-1e9, [7.2, 109.5], [-10, 109.5], { q: ROAR }), move(X('ha-drum1'), [[X('ha-drum1'), 'rest'], [X('co-wait'), 2.3, 109.5], [X('n-drums23', 4), 1.4, 109.5]]),
    hold(X('n-drums23', 4), [1.4, 109.5], ls3, { q: { lean: .18, crouch: .18, headPitch: .14 } })]],
  // Back Qi ranks flee east as frontline crumbles!
  [qm4, [hold(-1e9, [8.6, 104.5], [-10, 104.5]), hold(LS_HIT + .5, [3.2, 104.5], ls4),
    move(LS_BRK + 1.2, [[LS_BRK + 1.2, 4.8, 104.5], [LS_BRK + 5.5, 21.0, 104.5]], { run: true }), gone(LS_BRK + 5.6)]],
  [qm5, [hold(-1e9, [8.6, 110.5], [-10, 110.5]), hold(LS_HIT + .5, [3.2, 110.5], ls5),
    move(LS_BRK + 1.4, [[LS_BRK + 1.4, 4.8, 110.5], [LS_BRK + 5.6, 21.0, 110.5]], { run: true }), gone(LS_BRK + 5.7)]],
  [HA, [mounted(-1e9, HORSE_HA, LS_HA_KEYS)]],
  [BA, [mounted(-1e9, HORSE_BA, LS_BA_KEYS)]],
];
const LS_BLOWS = [
  { t: LS_HIT,      by: ls1, to: qm1, move: 'bash',     res: 'shatter', stop: .12 },
  { t: LS_HIT + .1, by: ls2, to: qm2, move: 'overhead', res: 'launch', kb: 4.5, h: 1.9, stop: .14 },
  { t: LS_HIT + .5, by: ls0, to: qm0, move: 'thrust',   res: 'kill' },
  { t: LS_HIT + .7, by: ls3, to: qm3, move: 'slash',    res: 'block' },
  { t: LS_HIT + 1.3, by: ls1, to: qm1, move: 'overhead', res: 'launch', kb: 4.2, h: 1.8, side: .1, stop: .12 },
  { t: LS_HIT + 1.8, by: ls3, to: qm3, move: 'thrust',   res: 'kill' },
  { t: LS_HIT + 2.3, by: ls4, to: qm4, move: 'bash',     res: 'hit' },
  { t: LS_HIT + 2.7, by: ls5, to: qm5, move: 'slash',    res: 'block' },
];
const lsFight = skirmish(LS_BLOWS, lsPlan);

// ------------------------------------------------------------------ Battle 2 · Redwater Ford (3-to-1 Chu crush after Zorn finishes crossing)
const RW_CRS = X('n-crushed', .3);
const RW_HIT = RW_CRS + 1.2;
const [sk0, sk1, sk2, sk3, sk4] = songK; // sk0 is Song Captain!
const [bw0, bw1, bw2, bw3] = bogW;
const rwPlan = [
  [sk0, [hold(-1e9, [51.6, 100.5], [60, 100.5], { q: { armR: [1.4, .2] } }), hold(RW_CRS, 'rest', bw0)]],
  [sk1, [hold(-1e9, [51.6, 102.0], [60, 102.0]), hold(RW_CRS, 'rest', ZO)]],
  [sk2, [hold(-1e9, [51.6, 103.5], [60, 103.5]), hold(RW_CRS, 'rest', bw1)]],
  [sk3, [hold(-1e9, [50.2, 99.6], [60, 99.6]), hold(RW_CRS, 'rest', bw2)]],
  [sk4, [hold(-1e9, [50.2, 104.2], [60, 104.2]), hold(RW_CRS, 'rest', bw3)]],
  // Commander Zorn & Chu bog-warriors form neat line on west sandbar (x=53.8) then crush Song!
  [ZO,  [hold(-1e9, [53.6, 102.0], sk1), move(RW_CRS, [[RW_CRS, 'rest'], [RW_HIT, 52.8, 102.0]], { run: true }), hold(RW_HIT, [52.8, 102.0], sk1, { press: true })]],
  [bw0, [hold(-1e9, [53.8, 100.4], sk0), move(RW_CRS, [[RW_CRS, 'rest'], [RW_HIT, 52.9, 100.5]], { run: true }), hold(RW_HIT, [52.9, 100.5], sk0, { press: true })]],
  [bw1, [hold(-1e9, [53.8, 103.6], sk2), move(RW_CRS, [[RW_CRS, 'rest'], [RW_HIT, 52.9, 103.5]], { run: true }), hold(RW_HIT, [52.9, 103.5], sk2, { press: true })]],
  [bw2, [hold(-1e9, [54.2, 99.2], sk3),  move(RW_CRS + .2, [[RW_CRS + .2, 'rest'], [RW_HIT + .3, 51.6, 99.6]], { run: true }), hold(RW_HIT + .3, [51.6, 99.6], sk3, { press: true })]],
  [bw3, [hold(-1e9, [54.2, 104.6], sk4), move(RW_CRS + .2, [[RW_CRS + .2, 'rest'], [RW_HIT + .3, 51.6, 104.2]], { run: true }), hold(RW_HIT + .3, [51.6, 104.2], sk4, { press: true })]],
];
const RW_BLOWS = [
  { t: RW_HIT,       by: ZO,  to: sk1, move: 'overhead', res: 'shatter', stop: .14 },
  { t: RW_HIT + .2,  by: bw0, to: sk0, move: 'chop',     res: 'block' },
  { t: RW_HIT + .5,  by: bw1, to: sk2, move: 'thrust',   res: 'kill' },
  { t: RW_HIT + .9,  by: ZO,  to: sk1, move: 'sweep',    res: 'launch', kb: 4.8, h: 2.0, side: .15, stop: .16 },
  { t: RW_HIT + 1.3, by: bw0, to: sk0, move: 'overhead', res: 'launch', kb: 3.8, h: 1.5, side: -.2 },
  { t: RW_HIT + 1.7, by: bw2, to: sk3, move: 'chop',     res: 'kill' },
  { t: RW_HIT + 2.1, by: bw3, to: sk4, move: 'bash',     res: 'launch', kb: 4.2, h: 1.6 },
];
const rwFight = skirmish(RW_BLOWS, rwPlan);

const FX = [...lsFight.fx.map(f => ({ ...f, scene: 'longspoon' })), ...rwFight.fx.map(f => ({ ...f, scene: 'redwater' }))];

// Blade smears, persistent ground scars, shockwave rings & restrained contact flashes
const SMEARS = createBladeSmears(scene);
const SCARS = createTerrainScars(scene, {
  events: FX.filter(f => f.land).map(f => ({
    t: f.land.t, at: [f.land.at[0], f.land.at[2]], radius: f.weight >= 3 ? 1.4 : 1.05, style: 'dirt', scene: f.scene,
  })),
  ground: G,
});
const FLASH = new T.PointLight(0xffe0b0, 0, 12, 2); scene.add(FLASH);
const RINGS = Array.from({ length: 6 }, () => {
  const m = new T.Mesh(new T.RingGeometry(.82, 1, 40), new T.MeshBasicMaterial({ color: 0xfff6e8, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return m;
});
const RING_EVENTS = FX.flatMap(f => [
  ...(f.big ? [{ t: f.t, at: f.foot, scene: f.scene, size: f.weight >= 3 ? 3.2 : 2.3 }] : []),
  ...(f.land ? [{ t: f.land.t, at: f.land.at, scene: f.scene, size: 2.5 }] : []),
]);
function drawBattleFx(t, sceneName) {
  SCARS.update(t, sceneName);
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
  for (const f of FX) {
    const u = (t - f.t) / .1;
    const finisher = (f.res === 'launch' || f.res === 'shatter') && f.weight >= 3;
    if (!finisher || u < 0 || u >= 1) continue;
    if (!(stage.camera.position.distanceTo(_fp.set(...f.at)) < 40)) continue;
    _fp.project(stage.camera); if (_fp.z > 1 || Math.abs(_fp.x) > 1.2 || Math.abs(_fp.y) > 1.2) continue;
    const x = (_fp.x + 1) * 640, y = (1 - _fp.y) * 360, R = 185 * (.7 + .3 * u), a = .48 * (1 - u);
    const g = ink.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, `rgba(255,252,236,${a})`); g.addColorStop(.25, `rgba(255,226,150,${a * .7})`); g.addColorStop(1, 'rgba(255,190,90,0)');
    ink.fillStyle = g; ink.fillRect(x - R, y - R, 2 * R, 2 * R);
    ink.strokeStyle = `rgba(255,248,224,${a})`; ink.lineWidth = 3;
    for (let i = 0; i < 12; i++) { const ang = i * Math.PI / 6 + f.t, r0 = R * .18, r1 = R * (.55 + .35 * ((i * 7) % 3) / 2); ink.beginPath(); ink.moveTo(x + Math.cos(ang) * r0, y + Math.sin(ang) * r0); ink.lineTo(x + Math.cos(ang) * r1, y + Math.sin(ang) * r1); ink.stroke(); }
  }
}

// ------------------------------------------------------------------ expressions
const EX = D.expressions;
EX('neighbor', [[0, 'worried']]);
EX('corin', [[0, 'determined'], [X('co-shallow'), 'stern'], [X('co-ride'), 'proud'], [X('co-wait'), 'calm'], [X('co-charge'), 'fierce'], [X('co-flags'), 'knowing']]);
EX('lucian', [[0, 'proud'], [X('co-gods'), 'worried'], [X('lu-law'), 'calm'], [X('co-ride'), 'happy'], [X('lu-mallet'), 'shock'], [X('lu-chase'), 'excited']]);
EX('haldor', [[0, 'proud'], [LS_BRK, 'shock'], [X('n-years'), 'worried'], [X('ha-banish'), 'determined'], [X('ha-stew'), 'pained'], [X('n-walled'), 'sad'], [X('ha-alone'), 'pained']]);
EX('galen', [[0, 'pained'], [X('ga-three'), 'stern']]);
EX('balin', [[0, 'calm'], [X('n-sixtyseven'), 'sad']]);
EX('slythe', [[0, 'knowing'], [X('sl-lock'), 'happy']]);
EX('yorick', [[0, 'happy']]);
EX('kaelen', [[0, 'knowing']]);
EX('songCap', [[0, 'worried'], [X('sc-mud'), 'shock']]);
EX('sorin', [[0, 'proud'], [X('so-draw'), 'pained']]);
EX('vira', [[0, 'knowing'], [X('vi-wait'), 'happy']]);
EX('zorn', [[0, 'fierce']]);
EX('livia', [[0, 'knowing']]);
EX('george', [[0, 'worried'], [X('ge-escape'), 'determined']]);
EX('tusker', [[0, 'fierce']]);
EX('caspian', [[0, 'determined'], [X('ca-stag'), 'fierce']]);
EX('hugh', [[0, 'determined']]);
EX('jorah', [[0, 'calm']]);

// ------------------------------------------------------------------ Redwater splashes
const SPLASHES = createSplashes(scene, [
  { t: X('n-redwater', .8), at: [57.2, 100.5], size: 1.0 },
  { t: X('sc-mud', .5), at: [56.8, 102.0], size: 1.1 },
  { t: X('so-wait', 1.2), at: [56.0, 103.4], size: .95 },
  { t: RW_HIT + 2.4, at: [55.2, 99.6], size: .9 },
], { surfaceAt: surfAt, ripples: waterCtrl });

// ------------------------------------------------------------------ per-frame reset
const PROPS = [QI_THRONE, CHARIOT, QI_DRUM, TRACKS, STEW_TABLE, BRICK_WALL, STONE_CAIRN, EMERALD_CHEST, JIN_PLATTER, ...SHIPS];
function reset(t) {
  SMEARS.begin();
  for (const a of cast) { a.userData.airborne = false; a.userData.onChariot = false; a.userData.faceOverride = null; }
  for (const p of [QI_DRUM, TRACKS, STEW_TABLE, BRICK_WALL, STONE_CAIRN, JIN_PLATTER]) p.visible = false;
  for (const df of DROOP_FLAGS) df.visible = false;
  DROOP_ANCHOR.visible = false;
  for (const f of PORT_FIRES) f.visible = false;
  arrows.count = 0;

  // Chariot is visible in luvale & longspoon scenes
  CHARIOT.visible = t < X('n-years', -.3);

  // Corin props (mallet to beat chariot drum at co-charge, sword after)
  if (CO.props?.mallet) CO.props.mallet.visible = t >= X('co-ride') && t < X('co-charge', 1.5);
  if (CO.props?.sword)  CO.props.sword.visible = t >= X('co-charge', 1.5) && t < X('n-years', -.3);

  // Lucian spice-bread during lu-food..lu-rites, sword in battle
  if (LU.props?.bread) LU.props.bread.visible = t >= X('lu-food', -.3) && t < X('co-gods');
  if (LU.props?.sword) LU.props.sword.visible = t >= X('co-wait', -.5) && t < X('n-years', -.3);

  // Haldor golden circlet + sword in Ch. II, crown + frail cup in Ch. IV
  const isOlderHaldor = t >= X('n-years', -.4);
  if (HA.props?.circlet) HA.props.circlet.visible = !isOlderHaldor;
  if (HA.props?.crown)   HA.props.crown.visible = isOlderHaldor;
  if (HA.props?.sword)   HA.props.sword.visible = !isOlderHaldor;
  if (HA.props?.cup)     HA.props.cup.visible = t >= X('ha-stew', -.3) && t < X('n-walled');

  // Galen chains/sash off on his deathbed
  if (GA.props?.chains) GA.props.chains.visible = false;
  if (GA.props?.sash)   GA.props.sash.visible = true;
  if (GA.props?.bow)    GA.props.bow.visible = false;
  if (GA.props?.ledger) GA.props.ledger.visible = false;

  // Sorin's crutch replaces sword during his limping retreat
  const soHurt = t >= X('so-draw', -.3);
  if (SO.props?.sword)  SO.props.sword.visible = !soHurt;
  if (SO.props?.crutch) SO.props.crutch.visible = soHurt;

  SHIPS.forEach((s, i) => { s.position.y = G0 - 1.6 + Math.sin(t * .9 + i) * .08; s.rotation.z = Math.sin(t * .7 + i * 2) * .025; });
  for (const f of [...FLAGS, ...DROOP_FLAGS, DROOP_ANCHOR]) f.userData.update(t);
  for (const b of BRAZIERS) b.userData.fire.userData.update(t, 1);
}

// ------------------------------------------------------------------ scene directors
function directLuvale(t) {
  EMERALD_CHEST.visible = false;
  // Chariot waits cleanly in front of Lucian's courtyard facing East
  CHARIOT.position.set(-16.8, G0, 96.4);
  CHARIOT.rotation.y = -Math.PI / 2;
  still(HORSE_LU, -12.1, 96.4, E, t, { y: G0 });

  at(NE, -19.6, 93.2, -18.0, 91.8, t, { armR: t < X('co-shallow') ? [1.2, .1] : [.4, .1] });
  if (t < X('co-ride', -.2)) {
    const stepForward = t >= X('co-shallow', .4);
    const cx = stepForward ? -17.2 : -18.0;
    const cz = stepForward ? 92.2 : 91.8;
    at(CO, cx, cz, stepForward ? -15.2 : -19.6, stepForward ? 92.8 : 93.2, t, {
      armR: t >= X('co-shallow') && t < X('lu-food') ? [1.3, .15] : [.45, .1],
    });
    at(LU, -15.2, 92.8, cx, cz, t, {
      armL: t >= X('lu-food', -.3) && t < X('co-gods') ? [1.1, -.15] : [.4, -.1],
      armR: t >= X('lu-law', -.3) ? [1.2, .15] : [.5, .1],
    });
  } else {
    // Leap onto the waiting war chariot together!
    still(LU, -16.8, 96.0, E, t, { y: G0 + .65 });
    still(CO, -16.8, 96.8, E, t, { y: G0 + .65, armR: [1.5, .2] });
    LU.userData.onChariot = true;
    CO.userData.onChariot = true;
  }
  luSoldiers.slice(0, 4).forEach((s, i) => at(s, -23.2 + i * 1.4, 95.8, -16.8, 96.4, t));
}

function directLongspoon(t) {
  QI_DRUM.visible = true;
  drawArrows(t, ARROWS_LS);
  // Chariot holds & advances along open south command wing (z = 113.2) clearly outside shield phalanx (z = 103.5..110.5)
  const chX = t < LS_CHG + .5 ? -10.0 : t < X('co-halt') ? lerp(-10.0, -1.5, ease(clamp((t - LS_CHG - .5) / 6.0))) : -1.5;
  CHARIOT.position.set(chX, G0, 113.2);
  CHARIOT.rotation.y = -Math.PI / 2;
  still(HORSE_LU, chX + 4.7, 113.2, E, t, { y: G0 });

  // Lucian stands at front right of chariot; Corin steps off at co-flags to inspect ruts!
  still(LU, chX, 112.8, E, t, {
    y: G0 + .65,
    armR: (t >= X('lu-mallet', -.3) && t < X('co-wait')) || (t >= X('lu-chase', -.3) && t < X('co-halt')) ? [1.85, .25] : [1.0, .1],
  });
  LU.userData.onChariot = true;

  if (t < X('co-flags', -.4)) {
    const beatDrum = t >= X('co-charge', .2) && t < LS_CHG + 1.0;
    still(CO, chX, 113.6, E, t, {
      y: G0 + .65,
      armR: beatDrum ? [2.1 - .9 * Math.abs(Math.sin((t - X('co-charge')) * 9)), .2] : t >= X('co-wait', -.2) && t < X('co-charge') ? [1.1, .1] : [.8, .1],
      armL: [1.0, -.15],
    });
    CO.userData.onChariot = true;
  } else {
    // Disembark to crouch beside tangled wheel ruts & drooping banners (视其辙乱，望其旗靡)!
    const w = go(CO, timed(X('co-flags', -.4), X('co-flags', 1.4), [[chX, 111.6], [2.4, 108.0, { yaw: E }]]), t, {
      crouch: t > X('co-flags', 1.3) && t < X('n-lesson', -.6) ? .45 : 0,
      headPitch: t > X('co-flags', 1.3) && t < X('n-lesson', -.6) ? .35 : -.05,
      armR: t > X('co-flags', 3.4) ? [1.8, .2] : [1.1, .1],
    });
    if (w && w.x < 0) CO.userData.onChariot = false;
  }

  // Tangled tracks & drooping Qi banners appear when Qi breaks (Ch. III)
  if (t >= LS_BRK) {
    TRACKS.visible = true;
    for (const df of DROOP_FLAGS) df.visible = true;
  }
  // Qi drummers at QI_DRUM (clear of drum base x=9.6..11.4)
  const drumActive = (t >= X('ha-drum1', -.2) && t < X('co-wait')) || (t >= X('n-drums23', -.2) && t < X('co-charge'));
  at(courtiers[0], 12.1, 106.4, 10.5, 107.0, t, { armR: drumActive ? [1.7 + .5 * Math.sin(t * 14), .2] : [.7, .1] });
  at(courtiers[1], 12.1, 107.6, 10.5, 107.0, t, { armR: drumActive ? [1.7 - .5 * Math.sin(t * 14), .2] : [.7, .1] });

  lsFight.pose(t);
}

function directGalenBed(t) {
  STEW_TABLE.visible = true;
  if (t < X('ha-stew', -.3)) {
    // Dying Galen on clear eastern dais space; Haldor clearly east of dais step (x=88.0 > 87.0); Three Shadows by stairs
    still(GA, 85.4, 30.8, S, t, { y: G(85.4, 30.8) + .28, lie: 'back', headPitch: .15, armR: [1.0, .1] });
    at(HA, 88.0, 31.0, 85.4, 30.8, t, { crouch: .2, armR: t >= X('ha-banish') ? [1.5, .2] : [.8, .1] });
    const backStep = t >= X('ha-banish', 2.0) ? 94.6 : 92.2;
    at(YO, backStep, 28.6, 88.0, 31.0, t);
    at(SL, backStep, 30.4, 88.0, 31.0, t, { lean: .2 });
    at(KA, backStep, 32.2, 88.0, 31.0, t);
  } else {
    // Turnip Stew Comic Beat: Haldor tastes grey turnip soup beside STEW_TABLE (89.8, 31.0) & immediately summons Yorick!
    still(GA, 85.4, 30.8, S, t, { y: G(85.4, 30.8) + .28, lie: 'back' });
    const sip = t < X('ha-stew', 3.4);
    at(HA, 87.8, 31.0, 89.8, 31.0, t, {
      armR: sip ? [1.5, .15] : [1.8, .35],
      elbowR: sip ? 1.1 : .2,
      headPitch: sip ? .1 : -.22,
    });
    go(YO, timed(X('ha-stew', 2.2), XE('ha-stew'), [[94.2, 29.0], [91.4, 29.8, { yaw: yawTo(91.4, 29.8, 87.8, 31.0) }]]), t);
    at(SL, 94.6, 32.4, 87.8, 31.0, t);
    at(KA, 94.6, 33.8, 87.8, 31.0, t);
  }
}

function directSealed(t) {
  for (const f of PORT_FIRES) f.userData.update(t, 1);
  if (t < X('n-sixtyseven', -.4)) {
    BRICK_WALL.visible = true;
    // Aging Haldor trapped inside palace room (x=87.5); Three Shadows bar outside doorway (x=93.8..95.0)
    still(HA, 87.8, 31.0, E, t, { y: G(87.8, 31.0), crouch: .3, lean: .18, headPitch: .15, armR: [1.3, .1] });
    at(SL, 93.8, 31.0, 99.0, 31.0, t, { armR: t >= X('sl-lock') ? [1.6, .25] : [.6, .1] });
    at(YO, 94.4, 29.0, 99.0, 29.0, t);
    at(KA, 94.4, 33.0, 99.0, 33.0, t);
    mariners.slice(0, 2).forEach((m, i) => at(m, 97.5, 29.2 + i * 3.6, 94.0, 31.0, t));
  } else {
    // 67 Days Later: pouring rain on open Goldport eastern quay (completely clear of x=96 colonnade pillars!)
    STONE_CAIRN.position.set(100.8, G0, 31.0);
    STONE_CAIRN.visible = true;
    DROOP_ANCHOR.position.set(101.4, G0, 28.4);
    DROOP_ANCHOR.visible = true;
    at(BA, 99.0, 31.0, 100.8, 31.0, t, { crouch: .22, headPitch: .32, armL: [.8, -.15] });
  }
}

function directRedwater(t) {
  drawArrows(t, ARROWS_CHU);
  // River frogs on south reeds
  still(FROGS[0], 54.0, 97.5, E, t, { y: G0 });
  still(FROGS[1], 54.2, 106.5, E, t, { y: G0 });

  if (t < X('n-crushed', -.3)) {
    // West Bank: Sorin lectures Song Knights with Golden Rulebook while Chu wades wet through B.WATER (x=58.5..55.5)
    at(SO, 48.8, 102.0, 56.5, 102.0, t, {
      armR: t >= X('so-wait') ? [1.7, .3] : [.6, .1],
      armL: [1.2, -.2],
    });
    songK.forEach((sk, i) => {
      const sx = i < 3 ? 51.4 : 50.6, sz = i < 3 ? 100.4 + i * 1.6 : (i === 3 ? 99.2 : 104.2);
      at(sk, sx, sz, 57.0, sz, t, {
        armR: i === 0 && t >= X('sc-mud') && t < X('so-wait') ? [1.9, .2] : [.7, .1],
      });
    });

    // Chu wades across Ford (x=58.2 -> 53.8) during so-wait -> dries/lines up before vi-wait!
    const wadeT0 = X('n-redwater'), wadeT1 = X('so-wait', 5.2);
    const wxZ = go(ZO, timed(wadeT0, wadeT1, [[58.2, 102.0], [56.8, 102.0], [53.6, 102.0]]), t, {
      y: surfAt(t < X('so-wait', 3.5) ? 56.8 : 53.6, 102.0) - (t < X('so-wait', 3.5) ? 0.55 : 0),
    });
    if (wxZ.x >= 55 && wxZ.x <= 59.5) ZO.position.y = G0 - .55; else ZO.position.y = G0;

    bogW.forEach((bw, i) => {
      const tz = [100.4, 103.6, 99.2, 104.6][i], tx = i < 2 ? 53.8 : 54.2;
      const w = go(bw, timed(wadeT0, wadeT1, [[58.5, tz], [56.8, tz], [tx, tz]]), t);
      if (w.x >= 55 && w.x <= 59.5) bw.position.y = G0 - .55; else bw.position.y = G0;
    });
    at(VI, 60.8, 102.0, 48.8, 102.0, t, {
      armR: t >= X('vi-wait', 2.4) ? [1.85, .2] : [.5, .1],
    });
    bogArchers.forEach((ba, i) => at(ba, 62.6, 100.0 + i * 4.0, 51.0, 102.0, t));
  } else if (t < X('so-draw', -.3)) {
    // 3-to-1 Crush on West Bank
    at(SO, 48.2, 102.0, 52.8, 102.0, t, { crouch: .2, armR: [.8, .2] });
    at(VI, 58.6, 102.0, 52.0, 102.0, t, { y: G0 - .55, armR: [1.7, .2] }); // Vira mid-ford cheering assault!
    bogArchers.forEach((ba, i) => at(ba, 61.6, 100.0 + i * 4.0, 51.0, 102.0, t));
    rwFight.pose(t);
  } else {
    // Humiliated Sorin limps west on crutch while clutching Golden Rulebook!
    go(SO, timed(X('so-draw', -.3), XE('so-draw', .4), [[48.2, 102.0], [43.5, 102.0]]), t, {
      crouch: .25, lean: .15, armR: [1.1, .1], armL: [1.2, -.2],
    });
    at(VI, 53.6, 102.0, 44.0, 102.0, t);
    at(ZO, 52.6, 100.6, 44.0, 102.0, t, ROAR);
    bogW.slice(0, 2).forEach((bw, i) => at(bw, 52.8, 103.4 + i * 1.4, 44.0, 102.0, t, CHEER));
  }
}

function directJinSnow(t) {
  const [jkx] = JIN_KEEP; // 10
  if (t < X('ge-escape', -.3)) {
    // Midnight poison trap inside Copper Keep courtyard terrace (y = G0 + 1)
    JIN_PLATTER.visible = true;
    JIN_PLATTER.position.set(jkx + .9, G(jkx + .9, -73.0) + 1.0, -73.0);
    at(LI, jkx, -73.2, jkx + .9, -73.0, t, { armR: [1.4, .2] });
    wardens.forEach((w, i) => at(w, jkx - 2.6 + i * 5.2, -74.0, jkx, -73.0, t));
  } else if (t < X('ca-stag', -.3)) {
    // Gate chains smashed! George (+X clear of horses) & Tusker-Khan (-X) open the south gate (-66) onto snow plain (-62)
    at(GE, jkx + 2.2, -62.5, jkx, -59.5, t, { armR: [1.8, .3] });
    at(TU, jkx - 2.2, -62.5, jkx, -59.5, t, { armR: [1.9, .35] });
    ride(HORSE_CA, CA, [[X('ge-escape', -.3), jkx, -64.5], [X('ca-stag'), jkx, -59.5]], t);
    ride(HORSE_HU, HU, [[X('ge-escape', -.3), jkx - 1.6, -65.2], [X('ca-stag'), jkx - 2.2, -60.5]], t);
    go(JO, timed(X('ge-escape', -.3), X('ca-stag'), [[jkx + 1.5, -65.2], [jkx + 2.0, -61.0]]), t);
  } else {
    // Prince Caspian looks back at Copper Keep then rides into the northern blizzard!
    at(GE, jkx + 2.2, -62.5, jkx, -52.0, t);
    at(TU, jkx - 2.2, -62.5, jkx, -52.0, t);
    ride(HORSE_CA, CA, [[X('ca-stag'), jkx, -59.5], [XE('ca-stag', -.8), jkx, -59.5], [story.duration, jkx, -50.0]], t, {
      headYaw: t < XE('ca-stag', -1.0) ? Math.PI : 0, // glances back over shoulder at Copper Keep!
      armR: t < XE('ca-stag', -1.0) ? [1.7, .2] : [.9, .1],
    });
    ride(HORSE_HU, HU, [[X('ca-stag'), jkx - 2.2, -60.5], [XE('ca-stag', -.8), jkx - 2.2, -60.5], [story.duration, jkx - 2.2, -51.0]], t);
    go(JO, [[X('ca-stag'), jkx + 2.0, -61.0], [story.duration, jkx + 2.0, -52.0]], t);
  }
}

// ------------------------------------------------------------------ camera shots (fov >= 38 on tall headgear/helmets)
const mv = (p0, p1, l0, l1, f0 = 44, f1 = f0) => (t, k) => {
  const e = ease(k);
  return { pos: v(lerp(p0[0], p1[0], e), lerp(p0[1], p1[1], e), lerp(p0[2], p1[2], e)), look: v(lerp(l0[0], l1[0], e), lerp(l0[1], l1[1], e), lerp(l0[2], l1[2], e)), fov: lerp(f0, f1, e) };
};
const fx = (p, l, f = 40) => () => ({ pos: v(...p), look: v(...l), fov: f });
const fr = (a, d = 2.8, side = .45, dy = .1, fov = 40) => () => {
  const h = headPos(a, new T.Vector3());
  const y = a.rotation.y, r = v(Math.cos(y), 0, -Math.sin(y)), f = v(-Math.sin(y), 0, -Math.cos(y));
  return { pos: h.clone().addScaledVector(f, d).addScaledVector(r, side).add(v(0, dy, 0)), look: h.clone().add(v(0, -.12, 0)), fov };
};
const track = (a, off, lookOff = [0, 1.15, 0], fov = 42) => () => ({
  pos: v(a.position.x + off[0], a.position.y + off[1], a.position.z + off[2]),
  look: v(a.position.x + lookOff[0], a.position.y + lookOff[1], a.position.z + lookOff[2]),
  fov,
});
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

const shots = [
  // I · Luvale Courtyard & Three Tests
  shot(0, 'luvale', 'Three Qi armies gather west of Luvale', mv([-22, G0 + 5.8, 102], [-18, G0 + 3.2, 99], [-17, G0 + 1.4, 92.5], [-18, G0 + 1.4, 92.5], 44)),
  shot(X('ne-meat', -.3), 'luvale', 'Leave war to the meat-eaters!', fx([-21.8, G0 + 2.3, 95.0], [-19.6, G0 + 1.5, 93.2], 40)),
  shot(X('co-shallow', -.2), 'luvale', 'Meat-eaters are shallow', fx([-16.4, G0 + 2.3, 94.8], [-18.0, G0 + 1.5, 91.8], 40)),
  shot(X('lu-food', -.3), 'luvale', 'Cloaks and spice-bread shared', fx([-13.0, G0 + 2.4, 94.8], [-15.2, G0 + 1.6, 92.8], 42)),
  shot(X('co-favor', -.2), 'luvale', 'Small favors never reach ten thousand huts', fx([-15.8, G0 + 2.3, 94.6], [-17.2, G0 + 1.5, 92.2], 40)),
  shot(X('lu-rites', -.3), 'luvale', 'Flawless sheep and temple jade', mv([-13.4, G0 + 2.3, 95.0], [-14.2, G0 + 2.3, 94.2], [-17.2, G0 + 1.4, 92.2], [-15.8, G0 + 1.4, 92.6], 42)),
  shot(X('co-gods', -.2), 'luvale', 'Small honesty buys no miracle', fx([-15.6, G0 + 2.3, 94.6], [-17.2, G0 + 1.5, 92.2], 40)),
  shot(X('lu-law', -.3), 'luvale', 'Fair judgment in every lawsuit', fx([-12.8, G0 + 2.4, 94.6], [-15.2, G0 + 1.6, 92.8], 42)),
  shot(X('co-ride', -.2), 'luvale', 'Corin boards the royal chariot', mv([-12.5, G0 + 2.8, 100.5], [-13.5, G0 + 2.5, 99.2], [-16.6, G0 + 1.9, 96.2], [-16.6, G0 + 1.9, 96.4], 42)),

  // II · Three Drums at Longspoon Plain
  shot(X('n-field', -.4), 'longspoon', 'Longspoon Plain: Qi shields vs Luvale wall', mv([-6, G0 + 9.5, 120], [2, G0 + 7.2, 118], [0, G0 + 1.6, 107], [2, G0 + 1.6, 107], 48)),
  shot(X('ha-drum1', -.3), 'longspoon', 'Haldor orders Qi First Drum!', mv([16.2, G0 + 3.8, 110.5], [14.5, G0 + 3.2, 109.5], [11.5, G0 + 2.0, 107.0], [11.0, G0 + 1.8, 107.0], 42)),
  shot(X('lu-mallet', -.2), 'longspoon', 'Lucian reaches for the drum mallet', fx([-6.5, G0 + 2.6, 110.2], [-10.0, G0 + 2.0, 112.8], 40)),
  shot(X('co-wait', -.2), 'longspoon', 'Corin holds Luvale immovable', fx([-6.5, G0 + 2.5, 116.2], [-10.0, G0 + 2.0, 113.6], 40)),
  shot(X('n-drums23', -.3), 'longspoon', 'Second and Third Drums exhaust Qi', mv([6.5, G0 + 4.4, 115.0], [-1.5, G0 + 3.4, 113.5], [2.5, G0 + 1.4, 106.5], [-1.0, G0 + 1.4, 106.5], 44)),
  shot(X('co-charge', -.2), 'longspoon', 'Corin beats Luvale First Drum: CHARGE!', fx([-6.2, G0 + 2.8, 116.4], [-10.0, G0 + 2.0, 113.4], 42)),
  shot(LS_HIT - .1, 'longspoon', 'Luvale thunder crashes into Qi!', two(lsFight, ls2, qm2, LS_HIT, { dist: 4.5, side: 1, up: 1.4, fov: 48 })),

  // III · Tangled Tracks & Drooping Banners
  shot(LS_BRK + 1.2, 'longspoon', 'Qi legions shatter eastward!', mv([-3, G0 + 6.5, 117], [3, G0 + 4.5, 116], [1, G0 + 1.4, 107], [4, G0 + 1.4, 107], 48)),
  shot(X('lu-chase', -.2), 'longspoon', 'Lucian urges immediate pursuit', fr(LU, 2.9, .4, .12, 42)),
  shot(X('co-halt', -.2), 'longspoon', 'Corin halts the chariot', fr(CO, 2.9, -.4, .12, 42)),
  shot(X('co-flags', -.2), 'longspoon', 'Tangled wheel-ruts and drooping flags!', mv([1.2, G0 + 3.0, 111.4], [2.4, G0 + 2.2, 110.2], [4.5, G0 + .9, 107.2], [5.8, G0 + 1.1, 107.0], 42)),
  shot(X('n-lesson', -.3), 'longspoon', 'First drum surges, third runs dry', mv([18.5, G0 + 4.5, 113.0], [16.5, G0 + 3.4, 111.5], [14.0, G0 + 2.2, 107.5], [13.5, G0 + 2.2, 107.5], 44)),

  // IV · Galen's Last Warning & Turnip Stew
  shot(X('n-years', -.4), 'galenBed', 'Dying Galen as three shadows grin', mv([90.5, G0 + 3.4, 34.8], [89.2, G0 + 2.8, 33.4], [85.4, QI_DAIS_Y + .5, 30.8], [92.2, G0 + 2.2, 30.5], 44)),
  shot(X('ha-banish', -.2), 'galenBed', 'Must I banish Yorick, Slythe, and Kaelen?', fr(HA, 2.7, .38, .12, 40)),
  shot(X('ga-three', -.2), 'galenBed', 'He who betrays kin, body, and father', fx([86.2, QI_DAIS_Y + 2.0, 33.8], [85.4, QI_DAIS_Y + .55, 30.8], 42)),
  shot(X('ha-stew', -.3), 'galenBed', 'Flat turnip stew brings Yorick back', mv([89.4, G0 + 3.0, 35.2], [88.9, G0 + 2.7, 34.6], [88.6, G0 + 2.2, 31.0], [89.8, G0 + 2.1, 30.8], 44)),

  // V · Sixty-Seven Days Behind Sealed Gold
  shot(X('n-walled', -.4), 'sealed', 'Three shadows brick Haldor inside', mv([96.8, G0 + 3.8, 35.0], [95.8, G0 + 3.2, 34.0], [92.8, G0 + 2.4, 31.0], [93.8, G0 + 2.2, 31.0], 44)),
  shot(X('sl-lock', -.2), 'sealed', 'Nobody opens a stone till our prince wins', fr(SL, 2.7, .35, .08, 40)),
  shot(X('ha-alone', -.2), 'sealed', 'Haldor dies alone behind locked gold', fx([90.8, G0 + 2.6, 33.2], [87.8, G0 + 2.2, 31.0], 40)),
  shot(X('n-sixtyseven', -.4), 'sealed', 'Balin mourns in pouring rain', mv([103.2, G0 + 2.8, 34.8], [103.6, G0 + 2.4, 33.8], [100.0, G0 + 1.3, 31.0], [100.4, G0 + 1.1, 31.0], 44)),

  // VI & VII · The Gentleman of Redwater Ford
  shot(X('n-redwater', -.4), 'redwater', 'Redwater Ford: Sorin meets Vira', mv([47, G0 + 6.8, 111.5], [53, G0 + 4.8, 109.5], [56, G0 + 1.4, 102], [57, G0 + 1.4, 102], 46)),
  shot(X('sc-mud', -.2), 'redwater', 'Chu is stuck waist-deep in mud!', fr(songK[0], 2.7, .35, .1, 42)),
  shot(X('so-wait', -.2), 'redwater', 'A gentleman never strikes wet boots!', fx([47.6, G0 + 2.5, 105.0], [48.8, G0 + 1.6, 102.0], 44)),
  shot(X('vi-wait', -.2), 'redwater', 'Vira laughs: Flatten the idiot!', fr(VI, 2.8, -.38, .1, 40)),
  shot(X('n-crushed', -.3), 'redwater', 'Zorn and Chu sweep Song into reeds!', mv([50, G0 + 5.8, 110], [52, G0 + 3.6, 108.5], [52, G0 + 1.4, 102], [51.5, G0 + 1.4, 102], 48)),
  shot(X('so-draw', -.2), 'redwater', 'An honorable draw... ow my knee!', track(SO, [2.6, 2.0, 2.4], [0, 1.2, 0], 42)),

  // VIII · Prelude to Jin: The Stag in Snow
  shot(X('n-jinprelude', -.4), 'jinSnow', 'Livia poisons Jin at Copper Keep', mv([JIN_KEEP[0] + 4.2, G0 + 3.6, -68.6], [JIN_KEEP[0] + 2.6, G0 + 2.8, -69.8], [JIN_KEEP[0] + .3, G0 + 2.3, -73.0], [JIN_KEEP[0] + .4, G0 + 2.2, -73.0], 42)),
  shot(X('ge-escape', -.2), 'jinSnow', 'George & Tusker burst the north gate!', mv([JIN_KEEP[0] + 4.8, G0 + 3.2, -58.0], [JIN_KEEP[0] + 3.4, G0 + 2.8, -59.5], [JIN_KEEP[0], G0 + 1.8, -62.5], [JIN_KEEP[0], G0 + 1.8, -60.5], 44)),
  shot(X('ca-stag', -.2), 'jinSnow', 'Caspian vows Jin’s stag will return', mv([JIN_KEEP[0] + 3.6, G0 + 2.8, -56.2], [JIN_KEEP[0] + 3.2, G0 + 2.8, -53.2], [JIN_KEEP[0], G0 + 2.2, -59.5], [JIN_KEEP[0], G0 + 2.2, -55.0], 44)),
];
shots.sort((a, b) => a.at - b.at);

const SHAKES = FX.flatMap(f => [[f.t, f.big ? .18 : f.res === 'block' ? .02 : .045], ...(f.land ? [[f.land.t, .07]] : [])]);
const shaken = cam => (t, k) => {
  const c = cam(t, k);
  c.pos.lerp(c.look, Math.min(.06, .4 / Math.max(1, c.pos.distanceTo(c.look))) * k);
  let a = 0;
  for (const [t0, s0] of SHAKES) { const d = t - t0; if (d >= 0 && d < 1) a += s0 * Math.exp(-d * 6); }
  if (a > .002) {
    const n = v(Math.sin(t * 61.3) + Math.sin(t * 23.1), .7 * (Math.sin(t * 47.9 + 1.3) + Math.sin(t * 17.3)), Math.sin(t * 53.1 + 2.1) + Math.sin(t * 29.7)).multiplyScalar(a * .5);
    c.pos.add(n); c.look.add(n.multiplyScalar(.4));
  }
  return c;
};
for (const sh of shots) sh.cam = shaken(sh.cam);

// ------------------------------------------------------------------ weather particles (pouring rain / blizzard snow)
const FLAKE_N = 280;
const flakes = new T.InstancedMesh(new T.BoxGeometry(.05, .28, .05), new T.MeshBasicMaterial({ color: 0xbfd4ee, transparent: true, opacity: .82, depthWrite: false }), FLAKE_N);
flakes.frustumCulled = false; scene.add(flakes);
const _p = new T.Vector3(), _q = new T.Quaternion(), _s = new T.Vector3(1, 1, 1), _m = new T.Matrix4();
function drawWeather(t, sceneName) {
  flakes.count = 0;
  const isRain = sceneName === 'sealed' && t >= X('n-sixtyseven', -.4);
  const isSnow = sceneName === 'jinSnow';
  if (!isRain && !isSnow) return;
  const cam = stage.camera.position;
  flakes.material.color.setHex(isSnow ? 0xffffff : 0xa8c8ea);
  for (let i = 0; i < FLAKE_N; i++) {
    const r1 = (i * .6180339) % 1, r2 = (i * .4142135) % 1, r3 = (i * .7320508) % 1;
    const fall = isSnow ? 3.2 : 11.5, wind = isSnow ? 4.4 : 2.0;
    const y = (((r2 * 14 - t * fall) % 14) + 14) % 14;
    _p.set(cam.x - 12 + ((r1 * 24 + t * wind) % 24), cam.y - 5 + y, cam.z - 12 + r3 * 24 + Math.sin(t + i) * .3);
    _q.identity();
    if (isSnow) _s.set(1.2, .22, 1.2); else _s.set(.6, 1.3, .6);
    _m.compose(_p, _q, _s); flakes.setMatrixAt(i, _m);
  }
  flakes.count = FLAKE_N; flakes.instanceMatrix.needsUpdate = true;
}

const directors = { luvale: directLuvale, longspoon: directLongspoon, galenBed: directGalenBed, sealed: directSealed, redwater: directRedwater, jinSnow: directJinSnow };
const wrapped = Object.fromEntries(Object.entries(directors).map(([name, fn]) => [name, t => {
  fn(t);
  waterCtrl.setTime(t);
  SPLASHES.update(t);
  drawWeather(t, name);
  drawBattleFx(t, name);
}]));

// ------------------------------------------------------------------ lighting & color grading
const LOOK = {
  day:     { sun: [-.45, .78, .45], sunColor: 0xfff0d8, sunI: 2.9, hemiSky: 0xd8e6f6, hemiGround: 0x8a8a6a, hemiI: 1.5, top: 0x5f98d8, horizon: 0xdfe8ee, glow: 0xfff2d0, fog: 0xd4dde4, exposure: 1.0, hills: 0x8a9a8a },
  mist:    { sun: [.35, .6, .4],   sunColor: 0xffecd0, sunI: 2.6, hemiSky: 0xd0dce8, hemiGround: 0x727864, hemiI: 1.45, top: 0x5882b4, horizon: 0xd4dce4, glow: 0xffe8c8, fog: 0xc8d2da, exposure: 1.02, hills: 0x788878 },
  dusk:    { sun: [-.7, .22, -.6], sunColor: 0xffb878, sunI: 2.4, hemiSky: 0xa090b8, hemiGround: 0x5a4838, hemiI: 1.1, top: 0x384478, horizon: 0xebb088, glow: 0xffb880, fog: 0xb88874, exposure: 1.05, hills: 0x685870 },
  rain:    { sun: [.3, .4, .5],    sunColor: 0x9ab0cc, sunI: 1.5, hemiSky: 0x72849a, hemiGround: 0x303840, hemiI: 1.25, top: 0x202a38, horizon: 0x586878, glow: 0x78889a, fog: 0x4a5866, exposure: 1.22, hills: 0x384450 },
  swamp:   { sun: [.3, .5, .5],    sunColor: 0xd8ece4, sunI: 2.1, hemiSky: 0x9abeb8, hemiGround: 0x465848, hemiI: 1.35, top: 0x3a6468, horizon: 0x9eb8b4, glow: 0xb8d8d0, fog: 0x8aa8a4, exposure: 1.15, hills: 0x4a6864 },
  night:   { sun: [.3, .6, .4],    sunColor: 0x98b4ff, sunI: 1.45, hemiSky: 0x6272a8, hemiGround: 0x262c40, hemiI: 1.0, top: 0x0a142c, horizon: 0x24345c, glow: 0x6888d0, fog: 0x16223c, exposure: 1.32, hills: 0x1a2438 },
};
const SETS = {
  luvale:    { look: 'day',   focus: [LUV.x, G0, LUV.z] },
  longspoon: { look: 'mist',  focus: [0, G0, 108] },
  galenBed:  { look: 'dusk',  focus: [88, G0 + 1, 31], key: 2.2 },
  sealed:    { look: 'rain',  focus: [94, G0 + 1, 31], key: 2.4 },
  redwater:  { look: 'swamp', focus: [RW.fordX, G0, RW.z], key: 1.8 },
  jinSnow:   { look: 'night', focus: [JIN_KEEP[0], G0, -64], key: 2.8 },
};
function light(name, t) {
  const S0 = SETS[name] ?? SETS.luvale;
  const lookKey = (name === 'sealed' && t < X('n-sixtyseven', -.4)) ? 'dusk' : S0.look;
  const Lk = { ...LOOK[lookKey], focus: S0.focus };
  applyLook(stage, Lk, { fogNear: 80, fogFar: ['night', 'rain'].includes(lookKey) ? 260 : 360 });
  for (const p of hillPairs) {
    p.sh.uniforms.color.value.setHex(Lk.hills);
    p.sh.uniforms.horizon.value.setHex(Lk.horizon);
    p.sh.uniforms.sunDir.value.set(...Lk.sun).normalize();
    p.sh.uniforms.sunColor.value.setHex(Lk.sunColor);
    p.sh.uniforms.hemiGround.value.setHex(Lk.hemiGround);
  }
  stage.sky.visible = true;
  const cx = stage.camera.position.x, cz = stage.camera.position.z;
  const nearLamps = lampsOf(cx - 24, cz - 24, cx + 24, cz + 24).slice(0, POOL.length);
  POOL.forEach((l, i) => {
    const src = nearLamps[i];
    l.intensity = src ? (name === 'jinSnow' || name === 'galenBed' ? 16 : 6) : 0;
    if (src) l.position.copy(src.position).add(v(0, .3, 0));
  });
  keyBase = (S0.key ?? 1.2) * 5;
}
const grade = name => ({ sealed: 'saturate(.86) contrast(1.06)', jinSnow: 'saturate(.9) brightness(1.04)', redwater: 'saturate(1.02)' })[name] ?? 'saturate(1.06)';

// ------------------------------------------------------------------ baked battle debris (ZERO sweeps!)
let physics = null;
if (query.get('physics') !== 'off') {
  physics = createBake({ from: Math.max(0, LS_HIT - .2), duration: story.duration, rate: 60 });
  physics.debris({
    ground: G, restitution: .38, friction: .35,
    events: FX.flatMap((f, i) => {
      const chips = f.scene === 'redwater' ? [0x4a5e34, 0x725838, 0xc8d0d8] : [0x6a4a2a, 0x7a7a72, 0x4e6a34];
      const ev = [];
      if (f.res !== 'block' || f.weight >= 3) ev.push({ t: f.t, at: f.at, count: f.big ? 16 : 8, speed: [2.2, 5.2], spread: .9, size: [.03, .06], colors: [0xffe2a0, 0xfff4d8], life: .45, seed: 100 + i });
      if (f.big) ev.push({ t: f.t + .02, at: [f.foot[0], f.foot[1] + .15, f.foot[2]], count: 20, speed: [1.6, 4.0], spread: .75, size: [.06, .14], colors: chips, seed: 300 + i });
      if (f.land) ev.push({ t: f.land.t, at: [f.land.at[0], f.land.at[1] + .12, f.land.at[2]], count: 24, speed: [1.4, 3.8], spread: .8, size: [.06, .14], colors: chips, seed: 500 + i });
      return ev;
    }),
  });
}

function overlay(ink, t) {
  drawFlares(ink, t);
  const s = t - X('co-charge', .8);
  if (s > 0 && s < .22) { ink.fillStyle = `rgba(255,220,120,${.24 * (1 - s / .22)})`; ink.fillRect(0, 0, 1280, 720); }
}

// ------------------------------------------------------------------ epic LotR / GoT score & battle foley (ZERO sweeps!)
function blowSound(E0, f, quiet = 1) {
  const p = Math.max(-.6, Math.min(.6, Math.sin(f.at[0] * 1.7 + f.at[2]) * .6)), g = quiet;
  E0.swish(f.t - .1, { gain: (f.big ? .2 : .13) * g, p });
  if (f.res === 'block') { E0.shieldHit(f.t, { gain: .32 * g, p }); E0.mail(f.t + .03, { gain: .1 * g, p }); }
  else if (f.res === 'parry') E0.swordClash(f.t, { gain: .3 * g, p });
  else if (f.res === 'shatter') { E0.shieldHit(f.t, { gain: .45 * g, p, breaks: true }); E0.swordClash(f.t + .02, { gain: .2 * g, heavy: 1.4, p }); }
  else {
    E0.swordClash(f.t - .01, { gain: (f.big ? .3 : .2) * g, heavy: f.big ? 1.5 : 1, p });
    E0.bodyHit(f.t + .01, { gain: (f.big ? .5 : .35) * g, p });
    E0.mail(f.t + .04, { gain: .14 * g, p });
    if (f.res === 'kill') E0.bodyFall(f.t + .55, { gain: .35 * g, p });
  }
  if (f.land) { E0.bodyFall(f.land.t, { gain: .5 * g, p }); E0.mail(f.land.t + .02, { gain: .12 * g, p }); }
}

async function soundtrack() {
  const SR = 48000, BASE = import.meta.env?.BASE_URL ?? '/', total = story.duration;
  const dec = new OfflineAudioContext(2, 1, SR), ctx = new OfflineAudioContext(2, Math.ceil(SR * total), SR);
  const master = ctx.createDynamicsCompressor(); master.threshold.value = -16; master.connect(ctx.destination);
  const E0 = createEpicSound(ctx, { seed: 33, master });
  const lineReport = [];
  let voiced = 0;

  for (const line of story.lines) {
    if (!line.voiced) { lineReport.push({ id: line.id, ok: false }); continue; }
    const res = await fetch(`${BASE}cinema-broken-ep3/audio/${line.id}.wav`);
    if (!res.ok) { lineReport.push({ id: line.id, ok: false }); continue; }
    const buf = await dec.decodeAudioData(await res.arrayBuffer());
    const src = ctx.createBufferSource(); src.buffer = buf; src.connect(master); src.start(line.start);
    E0.duck(line.start, line.start + buf.duration, .45);
    voiced++; lineReport.push({ id: line.id, ok: true, duration: +buf.duration.toFixed(2) });
  }

  // Ch. I · Luvale Courtyard & Three Tests
  E0.strings(0, 20, ['D3', 'A3', 'E4'], { gain: .048 });
  ['D4', 'E4', 'F#4', 'A4'].forEach((n, i) => E0.flute(X('lu-law', .5) + i * .75, n, .7, { gain: .045 }));
  E0.strings(X('lu-law', -.3), 14, ['D3', 'A3', 'D4'], { gain: .052 });

  // Ch. II & III · Three Drums at Longspoon & Tangled Tracks
  E0.wind(X('n-field', -.4), 16, { gain: .045 });
  E0.march(X('n-field'), X('ha-drum1', 1.2), { rate: 1.8, gain: .08 });
  for (let i = 0; i < 6; i++) E0.warDrum(X('ha-drum1', .3) + i * .35, { gain: .2, pitch: .9 }); // Qi Drum 1
  E0.roar(X('ha-drum1', .8), 2.4, { gain: .18, voices: 16 });
  E0.volley(X('ha-drum1', .4), 14, { flight: 1.4, gain: .18 });
  for (let i = 0; i < 5; i++) E0.warDrum(X('n-drums23', .4) + i * .48, { gain: .14, pitch: .85 }); // Qi Drum 2
  for (let i = 0; i < 4; i++) E0.warDrum(X('n-drums23', 6.2) + i * .62, { gain: .10, pitch: .78 }); // Qi Drum 3 fading!
  for (let i = 0; i < 4; i++) E0.warDrum(X('co-charge', 1.2) + i * .22, { gain: .24, pitch: 1.05 }); // Luvale First Drum!
  E0.warHorn(LS_CHG + .2, 2.6, 'D2', { gain: .19 });
  E0.roar(LS_CHG + .4, 2.8, { gain: .2, voices: 18 });
  E0.melee(LS_HIT, LS_BRK + 3.5, { density: 3, gain: .13 });
  for (let i = 0; i < 28; i++) E0.spiccato(LS_HIT - .8 + i * .25, ['D3', 'D3', 'F3', 'D3', 'G3', 'F3', 'E3', 'C3'][i % 8], { gain: .052 });
  E0.strings(LS_HIT, 8.5, ['D2', 'A2', 'D3', 'F3'], { gain: .05 });
  for (const f of lsFight.fx) blowSound(E0, f);
  E0.warHorn(X('co-flags', 3.4), 2.0, 'F2', { gain: .16 });
  E0.gallop(X('co-flags', 3.8), X('n-years', -.3), { rate: 2.8, gain: .11, riders: 3 });

  // Ch. IV · Galen's Warning & Flat Turnip Stew
  E0.strings(X('n-years', -.4), 24, ['D3', 'F3', 'A3'], { gain: .048 });
  E0.bell(X('ga-three', .6), 'D3', { gain: .12 });
  ['G3', 'B3', 'D4', 'G4'].forEach((n, i) => E0.pluck(X('ha-stew', .4) + i * .32, n, { gain: .055 }));

  // Ch. V · Sixty-Seven Days Behind Sealed Gold
  E0.strings(X('n-walled', -.4), 22, ['C3', 'G3', 'Eb4'], { gain: .05 });
  E0.bell(X('sl-lock', 1.0), 'D2', { gain: .14 });
  E0.waves(X('n-sixtyseven', -.4), 16, { gain: .045 });
  E0.horn(X('n-sixtyseven', .2), 12, ['D3', 'A3', 'Eb4'], { gain: .055 });

  // Ch. VI & VII · The Gentleman of Redwater Ford
  E0.waves(X('n-redwater', -.4), 20, { gain: .04 });
  E0.splash(X('n-redwater', .8), { gain: .16, size: 1.0 });
  E0.splash(X('sc-mud', .5), { gain: .16, size: 1.0 });
  E0.splash(X('so-wait', 1.2), { gain: .15, size: .95 });
  E0.roar(X('n-crushed', .2), 2.5, { gain: .19, voices: 16 });
  E0.volley(X('n-crushed', -.1), 10, { flight: 1.2, gain: .16 });
  E0.melee(RW_HIT, RW_HIT + 4.5, { density: 3, gain: .12 });
  for (const f of rwFight.fx) blowSound(E0, f);
  ['F3', 'A3', 'C4', 'F4'].forEach((n, i) => E0.pluck(X('so-draw', .4) + i * .35, n, { gain: .055 }));

  // Ch. VIII · Prelude to Jin: Copper Keep Blizzard
  E0.wind(X('n-jinprelude', -.4), 26, { gain: .055 });
  E0.strings(X('n-jinprelude', -.2), 24, ['D3', 'A3', 'F4'], { gain: .05 });
  E0.swordClash(X('ge-escape', .8), { gain: .24 });
  E0.timpani(X('ge-escape', 1.2), 'D2', { gain: .24 });
  E0.gallop(X('ca-stag', 2.0), story.duration - .2, { rate: 2.6, gain: .12, riders: 2 });
  E0.horn(X('ca-stag', .4), 10, ['D3', 'A3', 'D4'], { gain: .062 });

  const buffer = await ctx.startRendering();
  return { buffer, report: { voiced, of: story.lines.length, sweeps: E0.sweeps, lines: lineReport } };
}

await D.mount({ shots, directors: wrapped, reset, light, grade, physics, overlay, soundtrack, wavBase64: (await import('./claudeSound.js')).wavBase64 });

// ------------------------------------------------------------------ QA & story claims
const SHOWS = {
  'ne-meat':      [['Neighbor warns Corin', () => onScreen(stage.camera, NE)]],
  'co-shallow':   [['Corin speaks on court', () => onScreen(stage.camera, CO)]],
  'lu-law':       [['Duke Lucian defends fair trials', () => onScreen(stage.camera, LU)]],
  'co-ride':      [['Corin & Lucian board chariot', () => CHARIOT.visible && onScreen(stage.camera, CO) && onScreen(stage.camera, CHARIOT)]],
  'ha-drum1':     [['Haldor by Qi War Drum', () => QI_DRUM.visible && onScreen(stage.camera, HA)]],
  'co-charge':    [['Corin beats war drum for charge', () => CHARIOT.visible && onScreen(stage.camera, CO)]],
  'co-flags':     [['Corin inspects tangled wheel tracks and drooping flags', () => TRACKS.visible && onScreen(stage.camera, CO) && onScreen(stage.camera, TRACKS)]],
  'ga-three':     [['Dying Galen warns Haldor', () => onScreen(stage.camera, GA)]],
  'ha-stew':      [['Haldor tastes turnip stew at table', () => STEW_TABLE.visible && onScreen(stage.camera, HA) && onScreen(stage.camera, STEW_TABLE)]],
  'sl-lock':      [['Bricked seal wall blocks Haldor chamber', () => BRICK_WALL.visible && onScreen(stage.camera, SL) && onScreen(stage.camera, BRICK_WALL)]],
  'n-sixtyseven': [['Balin mourns beside stone cairn in rain', () => STONE_CAIRN.visible && onScreen(stage.camera, BA) && onScreen(stage.camera, STONE_CAIRN)]],
  'sc-mud':       [['Song Captain points at Chu crossing river', () => onScreen(stage.camera, songK[0])]],
  'so-wait':      [['Sorin holds rulebook refusing to strike', () => onScreen(stage.camera, SO)]],
  'vi-wait':      [['Spymaster Vira commands Chu assault', () => onScreen(stage.camera, VI)]],
  'n-crushed':    [['Zorn & bog warriors crush Song knights', () => onScreen(stage.camera, ZO) || onScreen(stage.camera, songK[1])]],
  'so-draw':      [['Sorin limps away on crutch', () => SO.props.crutch.visible && onScreen(stage.camera, SO)]],
  'n-jinprelude': [['Livia holds poison platter in Copper Keep', () => JIN_PLATTER.visible && onScreen(stage.camera, LI)]],
  'ca-stag':      [['Caspian & Hugh ride into winter snow', () => onScreen(stage.camera, CA)]],
};

const SOLID_PROPS = [
  { name: 'Qi Throne', obj: QI_THRONE },
  { name: 'Chariot', obj: CHARIOT },
  { name: 'Qi War Drum', obj: QI_DRUM },
  { name: 'Stew Table', obj: STEW_TABLE },
  { name: 'Brick Seal Wall', obj: BRICK_WALL },
  { name: 'Stone Cairn', obj: STONE_CAIRN },
  { name: 'Emerald Chest', obj: EMERALD_CHEST },
  ...SHIPS.map((s, i) => ({ name: `Ship ${i}`, obj: s })),
];

window.pilot.fights = { longspoon: lsFight, redwater: rwFight };
window.pilot.debug = { stage, cast };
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
      if (!(g.sit || g.lie || g.ride)) for (const p of props) if (!(p.name === 'Chariot' && a.userData.onChariot) && core.intersectsBox(p.box)) found.push([a.name, p.name, t]);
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
      const flies = a.userData.airborne || a.userData.onChariot || g.ride || g.sit || g.lie || Math.abs(a.rotation.x) > .5;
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
window.pilot.checkStory = o => claimChecker({ claims: SHOWS, lines: story.lines, render: window.pilot.renderFrame, ...o });
window.pilot.storySheets = () => storySheets(story, window.pilot.renderFrame);
window.pilot.stillness = (o = {}) => stillness({ lines: story.lines, render: t => window.pilot.renderFrame(t), cast, camera: stage.camera, ...o });
