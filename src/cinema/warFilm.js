// 战国风云 · 第一集 · 烽火戏诸侯 (The Warring States, episode 1: The Beacon Fires): the film. The story and its reasons
// are in WARRING_STATES_STORY.md, the lines and timeline in warStory.js, the cast in warCast.js (bendy figures,
// ironFigure.js), the sets in warSets.js. Made in the craft of blocky war animation (film/guides/WAR_ANIMATION.md):
// short shots in action and long ones to look, low angles for power, shallow focus on faces, brows that act, armies
// that move in waves, arrows on real arcs, debris that falls and stays.
import * as T from 'three';
import { BLOCKS } from '../blocks.js';
import { WAR_STORY as story, L, LEND } from './warStory.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook } from './claudeStage.js';
import { createDirector, v, S, N, E, Wd } from './claudeDirector.js';
import { facing, clamp, ease, lerp } from './claudeActors.js';
import { king, baosi, guo, zheng, qi, jin, qin, keeper, shen, herald, courtier, soldier, rong, rongChief, horse, ge, torch, banner, mian } from './warCast.js';
import { buildSets, SITES, G0, landHeight, fire, beacon, farBeacon, chariot, bigFish, guqin, goldChest, sedan, ram, gateLeaves, standard } from './warSets.js';
import { part, glowBox } from './ironFigure.js';
import { createBake } from './cineBake.js';
import { route, timed, paced } from './cineGait.js';
import { onScreen, claimChecker, storySheets, stillness } from './cineStory.js';

const query = new URLSearchParams(location.search);
const X = (id, k = 0) => L(id) + k, XE = (id, k = 0) => LEND(id) + k;

// ------------------------------------------------------------------ the stage and the sets
const stage = await createStage({ seed: 771, chunks: 7, cine: true });
const { scene } = stage;
const { groundAt } = buildSets(stage);
const { lightSources } = meshWorld(stage, { lights: true, surfaces: query.get('surfaces') === 'off' ? false : { pbr: true } });
Object.assign(stage, addSkyAndHorizon(stage, [[0, -260, 0, 1, 18, 0x8a9a8a, 1], [270, 0, 1, 0, 16, 0x9aa69a, 3], [-270, 0, 1, 0, 16, 0x8a9a8a, 7], [0, 270, 0, -1, 18, 0x9aa69a, 5]]), { groundAt });
const G = (x, z) => groundAt(x, z);
// the far ranges: drawn with a shader whose colour is a live uniform, copied each frame from the colour applyLook sets
// (with the basic material the colour set by a scene's look never reached the GPU after the first frame: white hills at night)
const hillPairs = [];
for (const o of stage.mountains.children) {
  let p = hillPairs.find(p => p.orig === o.material);
  if (!p) { p = { orig: o.material, sh: new T.ShaderMaterial({ fog: false, uniforms: { color: { value: new T.Color() }, linearOut: { value: 0 } }, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 color; uniform float linearOut; void main(){ vec3 c = color; if (linearOut > .5) c = pow(c, vec3(2.2)) * 1.25; gl_FragColor = vec4(c, 1.); }' }) }; hillPairs.push(p); }
  o.material = p.sh;
}
const PASS_LIGHT = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'SHORT_GRASS', 'TALL_GRASS', 'POPPY', 'DANDELION', 'OAK_LEAVES', 'SPRUCE_LEAVES', 'CHERRY_LEAVES', 'AZALEA_LEAVES', 'PINK_PETALS', 'LILY_PAD', 'WATER', 'DARK_OAK_FENCE', 'OAK_FENCE'].map(k => BLOCKS[k]).filter(Boolean));
const key = new T.PointLight(0xfff0e0, 0, 18, 1.6); key.position.set(.5, .6, .2); stage.camera.add(key); scene.add(stage.camera);
let keyBase = 0;
const keyed = cam => (t, k) => { const c = cam(t, k), d = c.pos.distanceTo(c.look); key.intensity = keyBase * Math.min(1, (d / 4.5) ** 2); return c; };
const POOL = Array.from({ length: 10 }, () => { const l = new T.PointLight(0xffb070, 0, 12, 2); scene.add(l); return l; });
const lampsOf = (x0, z0, x1, z1) => lightSources.filter(s => s.position.x >= x0 && s.position.x <= x1 && s.position.z >= z0 && s.position.z <= z1);
const yawTo = (x, z, tx, tz) => facing(tx - x, tz - z);

// ------------------------------------------------------------------ places
const HJ = SITES.haojing, GX = HJ.gate[0], WALL_Z = 78, WALL_TOP = G0 + 10;
const [LX, LZ] = SITES.li.peak, PEAK_Y = G0 + landHeight(LX, LZ), TOWER_Y = groundAt(LX + 1.5, LZ + 1.5); // the platform as built (read from the world)
const [TX, TZ] = SITES.li.terrace, TER_Y = G0 + 12;
const [MX, MZ] = SITES.li.mud;
const [QX, QZ] = SITES.camp.qiTent;

// ------------------------------------------------------------------ props
const throne = new T.Group(); throne.position.set(GX, G(GX, -5.6), -5.6); scene.add(throne);
part(throne, [1.3, .5, .9], [0, .25, 0], { all: '#5a1a10', top: '#b81f2a' }); part(throne, [1.5, 1.6, .2], [0, .8, -.42], { all: '#3a1208', front: g => { g.r(0, 0, 1, 1, '#3a1208'); g.r(.1, .1, .8, .8, '#d8b04a'); g.r(.2, .2, .6, .6, '#8a1a14'); } });
for (const s of [-1, 1]) part(throne, [.16, .4, .9], [s * .7, .55, 0], '#3a1208');
const couch = new T.Group(); couch.position.set(60, G(60, -6.6), -6.6); scene.add(couch);
part(couch, [2.4, .42, 1], [0, .21, 0], { all: '#6a2a14', top: '#c8a04a' }); part(couch, [2.4, .7, .18], [0, .55, -.45], '#6a2a14'); for (const s of [-1, 1]) part(couch, [.18, .55, 1], [s * 1.2, .35, 0], '#6a2a14');
const grapeTable = part(scene, [.8, .5, .6], [58.2, G0 + 1.25, -5.0], '#5a2a14'); const grapes = new T.Group(); grapes.position.set(58.2, G0 + 1.55, -5); scene.add(grapes);
for (let i = 0; i < 9; i++) glowBox(grapes, [.07, .07, .07], [(i % 3 - 1) * .07, Math.floor(i / 3) * .06, (i % 2) * .05], 0x6a2a8a, .25);
const fish = bigFish(scene), qin7 = guqin(scene); qin7.position.set(68.4, G0 + 1, -2.2); qin7.rotation.y = Math.PI / 2;
const gold = goldChest(scene); gold.position.set(57.4, G0 + 1, -2.4);
const chair = sedan(scene);
const cup = part(scene, [.09, .1, .09], [0, 0, 0], '#d8b04a', { metalness: .8, roughness: .3 });
const scroll = part(scene, [.06, .4, .06], [0, 0, 0], '#e8dcc0');
const broom = new T.Group(); part(broom, [.05, 1.4, .05], [0, -.3, 0], '#8a6a44'); part(broom, [.4, .22, .12], [0, -1.05, 0], '#d8b45a'); scene.add(broom);
const woodpile = new T.Group(); woodpile.position.set(LX, TOWER_Y, LZ); scene.add(woodpile);
for (let i = 0; i < 9; i++) part(woodpile, [.18, .18, 1.4], [(i % 3 - 1) * .2, .1 + Math.floor(i / 3) * .17, 0], '#6b4a2c', null, [0, i % 2 ? .4 : -.3, 0]);
const BEACON = beacon(scene, [LX, TOWER_Y + .3, LZ], { size: 1.3, light: 12 });
const HILL_BEACONS = SITES.hills.map(([x, z]) => beacon(scene, [x, G0 + landHeight(x, z) + 6, z], { size: 1.4 }));
// the chain of fires on the far ridges, in the order it spreads (each a little later than the last)
const FAR = [[160, 40, -150], [230, 46, -60], [250, 48, 60], [190, 44, 170], [60, 42, 250], [-120, 44, 240], [-240, 46, 120], [-250, 48, -40], [-180, 44, -190], [20, 40, -250]].map(p => farBeacon(scene, p, 6));
const campFire = fire(scene, [SITES.camp.fire[0], G0, SITES.camp.fire[1]], { size: 1.1 }), rongFire = fire(scene, [SITES.rong.fire[0], G0, SITES.rong.fire[1]], { size: 1.3, light: 18 });
// Haojing burning (the siege and the ruins): fires on the roofs and in the gate
const CITY_FIRES = [[16, 9, 30], [42, 9, 40], [2, 9, 48], [58, 9, 50], [20, 9, 62], [-1, 8, 32], [44, 8, 64], [29, 21, 77], [29, 21, 0]].map(([x, y, z]) => beacon(scene, [x, y, z], { size: 2.4 }));
const gateFire = fire(scene, [GX, G0, 76], { size: 1.6, light: 20 });
const leaves = gateLeaves(scene, [GX, G0, 77.6]);
const ramProp = ram(scene);
const tents = [];
const qiBed = new T.Group(); qiBed.position.set(QX - 2.6, G0, QZ - 1.4); scene.add(qiBed);
part(qiBed, [1.2, .45, 2.2], [0, .22, 0], { all: '#5a3a1e', top: '#e8e0d0' }); const quilt = part(qiBed, [1.15, .14, 1.5], [0, .5, .3], { all: '#3a5a9a', top: g => { g.noise('#3a5a9a', .05, 2, 2); for (let i = 0; i < 4; i++) g.r(.1 + i * .22, .1, .1, .8, '#e0c060'); } }); part(qiBed, [.6, .16, .4], [0, .52, -.8], '#f2ead8');
const fallenCrown = new T.Group(); scene.add(fallenCrown); mian(fallenCrown, 0);
const shoe = part(scene, [.23, .1, .27], [QX + 2.2, G0 + .05, QZ + 1.6], '#2a1e16');
const tribute = goldChest(scene); tribute.position.set(GX + 3.2, G(GX + 3.2, -2), -2); tribute.rotation.y = -.4;
// standards: the lords' banners in the hall, on the chariots, at the camp; the Quanrong's wolf banner
const STANDARDS = [standard(scene, [GX - 5.2, G(GX - 5.2, -4.6), -4.6], '#8a1a14', '周', 4.5), standard(scene, [GX + 5.2, G(GX + 5.2, -4.6), -4.6], '#8a1a14', '周', 4.5),
  standard(scene, [GX - 9.4, WALL_TOP, 76.4], '#8a1a14', '周', 3.4), standard(scene, [GX + 8.6, WALL_TOP, 76.4], '#8a1a14', '周', 3.4),
  standard(scene, [-88, G0, 57], '#3a2a1a', '戎', 4), standard(scene, [-94, G0, 58], '#5a1a1a', '申', 4)];

// chariots (three lords): Qi, Jin, Qin
const CHARIOTS = [chariot(scene, { c: '#2a4a8a', trim: '#e0c060' }), chariot(scene, { c: '#6a1a14', trim: '#1a1414' }), chariot(scene, { c: '#1a1a20', trim: '#6a1a14' })];
const chBanners = [['#2a4a8a', '齐'], ['#8a1e1a', '晋'], ['#1a1a20', '秦']].map(([c, g], i) => { const s = standard(scene, [0, 0, 0], c, g, 3.2); CHARIOTS[i].add(s); s.position.set(-.55, 1, .45); return s; });

// ------------------------------------------------------------------ effects: arrows, dust, mud, splash
const additive = (c, opacity = .85) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
const ARROW_N = 220;
const arrowMesh = new T.InstancedMesh(new T.BoxGeometry(.06, .06, .9), new T.MeshStandardMaterial({ color: 0x5a3a1e, roughness: .8 }), ARROW_N);
const fletch = new T.InstancedMesh(new T.BoxGeometry(.18, .02, .2), new T.MeshStandardMaterial({ color: 0xf2f2f2, emissive: 0x404040 }), ARROW_N);
arrowMesh.castShadow = true; arrowMesh.frustumCulled = fletch.frustumCulled = false; scene.add(arrowMesh, fletch);
const _m = new T.Matrix4(), _q = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(1, 1, 1), _d = new T.Vector3(), Z = new T.Vector3(0, 0, 1);
const flashLight = new T.PointLight(0xffd8a0, 0, 30, 2); scene.add(flashLight);
const ring = new T.Mesh(new T.RingGeometry(.6, 1, 48), new T.MeshBasicMaterial({ color: 0xb8a080, transparent: true, opacity: .5, depthWrite: false, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; scene.add(ring);

// ------------------------------------------------------------------ the cast
const K = king(), B = baosi(), GUO = guo(), ZH = zheng(), QI = qi(), JIN = jin(), QIN = qin(), KP = keeper(), SH = shen(), RC = rongChief(), HE = herald();
const courtiers = Array.from({ length: 9 }, (_, i) => courtier(i, 'minister'));
const acrobats = [0, 1].map(i => courtier(i, 'acrobat'));
const soldiers = Array.from({ length: 16 }, (_, i) => soldier(i, i < 11 ? 'ge' : 'bow'));
const warriors = Array.from({ length: 18 }, (_, i) => rong(i + 1, i < 8 ? 'axe' : i < 14 ? 'sabre' : 'bow'));
const horses = Array.from({ length: 6 }, (_, i) => horse({ name: `horse${i}`, coat: ['#7a4a2a', '#3a2a1e', '#a8783e', '#e8e0d0', '#5a3a22', '#2a2220'][i] }));
const steeds = Array.from({ length: 6 }, (_, i) => horse({ name: `steed${i}`, coat: ['#4a3a2a', '#6a5a4a', '#2a2420', '#8a6a4a', '#3a3028', '#5a4a3a'][i], mane: '#141010' }));
const donkey = horse({ name: 'donkey', coat: '#8a8a88', mane: '#4a4a48', donkey: true });
const cast = [K, B, GUO, ZH, QI, JIN, QIN, KP, SH, RC, HE, ...courtiers, ...acrobats, ...soldiers, ...warriors, ...horses, ...steeds, donkey];
const servants = courtiers.slice(6, 8), musician = courtiers[8], fan = new T.Group(); part(fan, [.04, .9, .04], [0, .3, 0], '#5a3a1e'); part(fan, [.5, .5, .03], [0, .85, 0], '#e8d8a0'); courtiers[5].handR.add(fan);
// held things: the king's cup, Guo's tablet, the keeper's torch and broom, Jin's sword, the chief's axe
K.handR.add(cup); cup.position.set(0, -.04, -.06);
const kpTorch = torch(KP.handR); kpTorch.rotation.x = -.4;
const torches = [QIN, JIN, ...soldiers.slice(0, 6)].map(a => { const t = torch(a.handL); t.rotation.x = -.3; t.userData.light.distance = 14; return t; });
const zhengBanner = banner(soldiers[2].handL, '#2e5a3a', '郑');
// the riders who run the king down carry torches (the only light on the plain but the beacon's)
const riderTorches = warriors.slice(12, 16).map(a => { const t = torch(a.handL); t.rotation.x = -.3; t.userData.light.distance = 14; t.userData.light.intensity = 6; return t; });

// ------------------------------------------------------------------ the director
const D = await createDirector({ story, stage, cast, audioDir: 'cinema-war1', voiceScript: 'node scripts/narrate-claude.mjs warring-states-1 --tts=gemini' });
const { act, still, headPos } = D;
const at = (a, x, z, tx, tz, t, q = {}) => still(a, x, z, yawTo(x, z, tx, tz), t, q);
const routes = new Map();
const walk = (a, keys, o = {}) => { const k = a.name + JSON.stringify(keys) + JSON.stringify(o); let r = routes.get(k); if (!r) routes.set(k, r = route(keys, { leg: a, ...o })); return r; };
const go = (a, keys, t, q = {}) => { const w = walk(a, keys)(t); act(a, w, t, q); return w; };
/** A horse on a route, and its rider in the saddle (sitting, legs astride, bouncing with the horse). */
function ride(h, rider, keys, t, q = {}, hq = {}) {
  const w = walk(h, keys)(t); act(h, w, t, hq);
  if (rider) act(rider, { x: w.x, z: w.z, yaw: w.yaw, phase: 0, stride: 0 }, t, { sit: true, seat: h.userData.seatY, y: h.position.y, legLz: -.35, legRz: .35, ride: true, lean: .15 + .2 * (w.run ?? 0), ...q });
  return w;
}
/** A chariot behind two horses on a route: the car follows the pair, wheels turning; the lord stands in it. */
function drive(i, keys, t, lord, q = {}, hq = {}) {
  const [h0, h1] = [horses[i * 2], horses[i * 2 + 1]], c = CHARIOTS[i];
  const w = walk(h0, keys)(t), f = v(-Math.sin(w.yaw), 0, -Math.cos(w.yaw)), r = v(-f.z, 0, f.x);
  act(h0, { ...w, x: w.x - r.x * .55, z: w.z - r.z * .55 }, t, hq); act(h1, { ...w, x: w.x + r.x * .55, z: w.z + r.z * .55 }, t, hq);
  c.visible = true; c.position.set(w.x - f.x * 3.1, G(w.x - f.x * 3.1, w.z - f.z * 3.1), w.z - f.z * 3.1); c.rotation.set(0, w.yaw, 0);
  c.userData.roll((w.phase ?? 0) * .5);
  if (lord) act(lord, { x: c.position.x + f.x * .1, z: c.position.z + f.z * .1, yaw: w.yaw, phase: 0, stride: 0 }, t, { y: c.position.y + 1.01 + Math.abs(Math.sin(w.phase ?? 0)) * .05 * (w.stride ?? 0), ride: true, crouch: .08, ...q });
  return { w, f, r, c };
}
const fwd = a => v(-Math.sin(a.rotation.y), 0, -Math.cos(a.rotation.y));
/** A point `d` metres in front of an actor at height y (for props carried between two people). */
const before = (a, d, y) => a.position.clone().addScaledVector(fwd(a), d).add(v(0, y, 0));

// ------------------------------------------------------------------ the beats (times tied to the lines)
const CROWN_FALL = XE('k-why', .3);
const LIT = X('keeper-finally', 2.3), SPREAD = X('n-spread', -.4), FAR_STEP = .55;
const ARRIVE = X('n-dawn', 1.0), QI_FALL = X('n-chaos', 3.2);
const AGAIN1 = X('n-again', .2), AGAIN2 = X('n-fewer', -.2), AGAIN3 = X('n-fewer', 3.4);
const CHARGE = X('n-walls', -4.6), VOLLEY = X('n-walls', 1.2), RAM0 = X('k-help', -.6), BURST = X('z-go', -3.2), LAST = X('n-zheng-fell', -3.6);
const SIEGE_LIT = X('keeper-anyone', -.8);
/** How far the beacon on Mount Li burns (0 … 1) at t: the joke, again and again, and the siege. */
function beaconBurn(t) {
  const on = (t0, t1, up = .7) => clamp((t - t0) / up) * (1 - clamp((t - t1) / 1.5));
  return Math.max(on(LIT, X('qi-shoes', -1)), on(X('n-spread', -2), X('n-spread', 99)), on(AGAIN1 - .4, AGAIN3 + 6), on(SIEGE_LIT, story.duration));
}

// fights: one list of clashes, for the picture (sparks), the sound (clangs) and the camera (shake)
const CLASHES = [];
/** Two fighters trading blows from t0 to t1 (period p): A strikes, B blocks or is hit, then B strikes back. */
function duel(t0, t1, p = .95, seed = 1, aOnly = false) {
  const blows = [];
  for (let tb = t0 + .35, i = 0; tb < t1 - .2; tb += p * (.85 + ((seed * 7 + i * 3) % 5) * .07), i++) blows.push({ t: tb, by: aOnly ? 0 : i % 2, hit: (seed + i) % 4 === 3 });
  return blows;
}
/** The pose of a fighter in a duel at t: wind-up, strike, recover; guard (shield up) as the other strikes. */
function fightPose(blows, me, t, weapon = 'ge') {
  const q = { legL: .35, kneeL: .3, legR: -.3, kneeR: .15, crouch: .08, lean: .1, armL: [1.2, -.25], elbowL: 1.2, armR: weapon === 'bow' ? [1.4, .1] : [.9, .15], elbowR: .9 };
  for (const b of blows) {
    const u = t - b.t;
    if (u < -.4 || u > .5) continue;
    if (b.by === me) { // wind-up from .4 s before, the blow lands at b.t, recovery after
      const wind = clamp((u + .4) / .3), strike = clamp(u / .1);
      q.armR = [lerp(lerp(.9, 2.9, wind), .4, strike), lerp(.15, -.25, strike)]; q.elbowR = lerp(lerp(.9, 1.6, wind), .15, strike); q.lean = .1 + .32 * strike - .1 * wind; q.twist = lerp(.35 * wind, -.4, strike); q.legL = .35 + .25 * strike;
    } else if (u > -.25 && u < .35) {
      const k = 1 - Math.abs(u) / .35;
      if (b.hit) { q.lean = -.35 * k; q.headPitch = -.3 * k; q.armL = [.4, -.6 * k]; q.armR = [.5, .6 * k]; q.twist = .3 * k; }
      else { q.armL = [1.9, -.15]; q.elbowL = .4; q.lean = -.05; }
    }
  }
  return q;
}
function clashesOf(blows, at) { for (const bl of blows) CLASHES.push({ t: bl.t, at, hit: bl.hit }); return blows; }

// ------------------------------------------------------------------ expressions
const EX = D.expressions;
EX('king', [[0, 'proud'], [X('k-one-heart', -.2), 'excited'], [X('n-different'), 'bored'], [X('k-tomorrow', -.3), 'sleepy'], [X('n-baosi', 2), 'surprised'], [X('k-beautiful', -.2), 'joy'], [X('n-never-laughed', 2), 'worried'],
  [X('k-thousand', -.3), 'excited'], [X('n-montage', 5.5), 'joy'], [X('b-not-funny', .5), 'shock'], [X('g-plan', .3), 'curious'], [X('g-light', 3), 'greedy'], [X('z-no', .4), 'sulk'], [X('k-light-it', -.2), 'stern'],
  [X('n-spread', -.5), 'excited'], [X('n-nobody', 1), 'knowing'], [X('k-joke', -.2), 'joy'], [X('n-chaos', 1), 'joy'], [X('b-laugh', .4), 'surprised'], [X('k-she-laughed', -.2), 'joy'], [X('n-again', 1), 'greedy'],
  [X('n-walls', 1), 'shock'], [X('k-help', -.3), 'cry'], [X('z-go', .3), 'shock'], [X('n-mount-li', -1), 'cry'], [X('k-why', -.3), 'sad']]);
EX('baosi', [[0, 'bored'], [X('n-never-laughed', 1), 'sulk'], [X('n-montage'), 'bored'], [X('b-not-funny', -.3), 'sulk'], [X('n-spread'), 'bored'], [X('n-chaos', 2.4), 'curious'], [X('b-laugh', -.2), 'joy'], [X('jin-angry'), 'happy'], [X('n-walls'), 'shock']]);
EX('guo', [[0, 'knowing'], [X('g-plan', -.3), 'greedy'], [X('z-no', .5), 'sulk'], [X('k-light-it', 1), 'knowing'], [X('k-she-laughed', 1.5), 'greedy']]);
EX('zheng', [[0, 'calm'], [X('z-raid', -.3), 'worried'], [X('k-tomorrow', .4), 'sad'], [X('g-light', 2), 'stern'], [X('z-no', -.2), 'stern'], [X('k-light-it', 1), 'sad'], [X('n-walls'), 'determined'], [X('z-go', -.2), 'determined'], [X('n-zheng-fell', 3), 'pained']]);
EX('qi', [[0, 'happy'], [X('qi-fish', 2.2), 'pained'], [X('jin-horses'), 'proud'], [X('qi-shoes', -1.2), 'sleepy'], [X('qi-shoes', -.3), 'shock'], [X('qi-where', -.5), 'pained'], [X('n-nobody', 1.5), 'surprised'], [X('n-chaos', 1), 'worried'], [QI_FALL + .6, 'cry'], [X('n-fewer', 2), 'sulk'], [X('qi-done', -.2), 'stern'], [X('qi-fooled', -1), 'sleepy'], [X('qi-fooled'), 'sulk']]);
EX('jin', [[0, 'stern'], [X('jin-horses', -.2), 'proud'], [X('jin-march', -.3), 'determined'], [X('qi-where', 1), 'worried'], [X('k-joke', 1), 'stern'], [X('jin-angry', -.3), 'stern'], [X('jin-fist', -.3), 'knowing']]);
EX('qin', [[0, 'calm'], [X('k-joke', 1.5), 'stern'], [X('qin-fist', -.3), 'knowing']]);
EX('keeper', [[0, 'calm'], [X('keeper-twenty', 1.8), 'sad'], [X('n-lit', .5), 'surprised'], [X('keeper-finally', -.2), 'excited'], [X('keeper-finally', 3.6), 'curious'], [X('n-nobody-came'), 'sad'], [X('keeper-anyone', -.5), 'sad']]);
EX('shen', [[0, 'stern'], [X('rong-charge', 1), 'knowing']]);
EX('rong', [[0, 'greedy'], [X('rong-charge', -.2), 'excited'], [X('n-mount-li', 1), 'stern']]);
EX('herald', [[0, 'proud']]);
for (const a of [...soldiers, ...warriors]) EX(a.name, [[0, 'stern'], [CHARGE, a.name.startsWith('rong') ? 'excited' : 'determined']]);
for (const a of courtiers) EX(a.name, [[0, 'calm'], [X('n-montage'), 'happy'], [X('b-not-funny'), 'worried']]);
EX('minister6', [[0, 'pained']]); EX('minister7', [[0, 'pained']]);
for (const a of acrobats) EX(a.name, [[0, 'excited'], [X('n-montage', 1.6), 'shock']]);
EX('minister8', [[0, 'calm'], [X('n-montage', 3.6), 'shock']]);

// ------------------------------------------------------------------ per-frame props
const PROPS = [fish, qin7, gold, chair, cup, scroll, broom, woodpile, throne, couch, grapeTable, grapes, qiBed, shoe, tribute, leaves, ramProp, fan, kpTorch, ...torches, zhengBanner, ...CHARIOTS];
function reset(t) {
  for (const a of cast) a.userData.airborne = false;
  for (const p of [fish, chair, broom, scroll, ramProp, shoe, fallenCrown]) p.visible = false;
  for (const c of CHARIOTS) c.visible = false;
  for (const tch of [kpTorch, ...torches]) { tch.visible = false; tch.userData.light.intensity = 0; }
  for (const tch of riderTorches) tch.visible = true;
  zhengBanner.visible = false; fan.visible = true; cup.visible = true;
  QI.wear(t > X('qi-shoes', -3) && t < X('n-dawn', 3) || t > X('qi-fooled', -2) && t < X('n-zheng-fell') ? 'pyjamas' : 'robe');
  // the beacons: Mount Li's own, the hill towers after it, the far ridges after them
  const b = beaconBurn(t); BEACON.userData.update(t, b); woodpile.visible = b < .95;
  const chain = (t0, i, step) => clamp((t - t0 - i * step) / .5);
  HILL_BEACONS.forEach((h, i) => h.userData.update(t, Math.min(b, Math.max(chain(SPREAD, i, FAR_STEP), t > AGAIN1 ? 1 : 0, t > SIEGE_LIT + 1 ? chain(SIEGE_LIT + 1, i, FAR_STEP) : 0))));
  FAR.forEach((f, i) => f.userData.update(t, Math.min(b, Math.max(chain(SPREAD + 2.2, i, FAR_STEP * .7), t > AGAIN1 + 2 ? 1 : 0, t > SIEGE_LIT + 3 ? chain(SIEGE_LIT + 3, i, FAR_STEP * .7) : 0))));
  campFire.userData.update(t, 1); rongFire.userData.update(t, 1);
  const burning = clamp((t - BURST) / 4); CITY_FIRES.forEach((f, i) => f.userData.update(t, t > X('n-walls', 6 + i * 1.5) ? Math.min(1, burning + .4) : 0)); gateFire.userData.update(t, t > BURST ? .8 : 0);
  for (const s of STANDARDS) s.userData.update(t); for (const s of chBanners) s.userData.update(t);
  // the gate: shut, shaken by the ram, burst open
  const [lL, lR] = leaves.userData.leaves, shake = RAM_HITS.reduce((a, h) => a + Math.max(0, 1 - Math.abs(t - h) * 6) * .05, 0), open = ease(clamp((t - BURST) / .5));
  lL.rotation.y = -1.6 * open + shake; lR.rotation.y = 1.6 * open - shake;
  gold.userData.lid.rotation.x = t > X('k-thousand', .6) && t < X('b-not-funny', 2) ? -1.3 : 0;
  tribute.userData.lid.rotation.x = t > X('k-she-laughed', 1.2) ? -1.3 : 0;
  qin7.userData.strings[3].visible = t < X('n-montage', 3.6);
  // the effects
  arrowMesh.count = fletch.count = 0; flashLight.intensity = 0; ring.visible = false;
}

// ------------------------------------------------------------------ the scenes
// 1 · the empire: the lords' processions climb the avenue to the hall (seen from the air)
const PROC0 = X('n-zhou', 1), PROC = [[QI, -1.2, 0], [JIN, 1.4, 1.4], [QIN, -1.2, 4.6], [ZH, 1.4, 6.2]];
function directEmpire(t) {
  PROC.forEach(([a, dx, lag], i) => go(a, timed(PROC0 + lag, PROC0 + lag + 15, [[GX + dx, 70 + lag * 1.4], [GX + dx, 20 + lag * 1.4]]), t));
  // their soldiers, two by two behind each lord
  soldiers.slice(0, 8).forEach((s, i) => { const lag = PROC[i >> 1][2] + 1.3 + (i % 2) * .25, dx = PROC[i >> 1][1] + (i % 2 ? .9 : -.9); go(s, timed(PROC0 + lag, PROC0 + lag + 15, [[GX + dx, 70 + lag * 1.4], [GX + dx, 20 + lag * 1.4]]), t); });
  // townsfolk going about the street
  courtiers.slice(0, 4).forEach((c, i) => go(c, timed(PROC0 - 2 + i * 2, PROC0 + 18 + i * 2, [[GX + [-5.6, 5.6, -4.2, 4.2][i], 30 + i * 9], [GX + [-5.6, 5.6, -4.2, 4.2][i], 64 - i * 4]]), t));
  // the guards at the gate
  at(soldiers[12], GX - 10.6, 76.6, GX - 10.6, 90, t, { y: WALL_TOP });
  at(soldiers[13], GX + 9.8, 76.6, GX + 9.8, 90, t, { y: WALL_TOP });
}
// 2 · the court: the king on his throne, the ministers in two rows, the lords bring tribute
const MIN_SPOTS = [[25.6, 1.5], [25.6, 4.5], [25.6, 7.5], [32.4, 1.5], [32.4, 4.5], [32.4, 7.5]];
function directCourt(t) {
  const sitQ = { sit: true, seat: G(GX, -5.6) + .5, armL: [.5, -.2], armR: [.5, .2], elbowL: .8, elbowR: .8 };
  const rise = t > X('k-one-heart', -.4);
  if (!rise) still(K, GX, -5.5, S, t, sitQ);
  else go(K, [[X('k-one-heart', -.4), GX, -5.5, { yaw: S }], [X('k-one-heart', .4), GX, -4.9]], t, { armL: [2.3, -.7], armR: [2.3, .7], elbowL: .2, elbowR: .2, headPitch: -.15 });
  at(ZH, 26.2, -3.4, GX, 2, t); at(GUO, 31.8, -3.4, GX, 2, t, { armL: [.9, .2], armR: [.9, -.2], elbowL: 1.6, elbowR: 1.6 });
  at(HE, 33.2, -1.4, GX, 3, t, t > X('h-qi', -.3) && t < XE('h-qi') ? { armR: [2.2, .3], elbowR: .3, headPitch: -.2 } : {});
  MIN_SPOTS.forEach(([x, z], i) => at(courtiers[i], x, z, GX, z, t, { lean: t > X('k-one-heart', 1.2) ? .5 : 0, armL: [.6, .1], armR: [.6, -.1], elbowL: 1.7, elbowR: 1.7 }));
  at(soldiers[14], 24.6, 9.3, 24.6, 0, t); at(soldiers[15], 33.4, 9.3, 33.4, 0, t);
  // Qi and his two servants carrying the great fish come up the carpet; he bows, then tries to lift it himself
  const c0 = X('n-tribute', 1.2), c1 = X('h-qi', 1.4);
  const wQ = go(QI, [[c0, GX, 12.5], [c1, GX, .6, { yaw: N }]], t, t > X('qi-fish', 1.8) && t < X('jin-horses', -.2) ? { armL: [1.9, -.3], armR: [1.9, .3], elbowL: .6, elbowR: .6, lean: -.25 + .12 * Math.sin(t * 9), crouch: .12 } : t > c1 && t < X('qi-fish', 1.6) ? { lean: .45 * clamp((t - c1) / .5), armL: [.7, .2], armR: [.7, -.2], elbowL: 1.6, elbowR: 1.6 } : {});
  servants.forEach((s, i) => go(s, [[c0 + .4, GX + (i ? .75 : -.75), 14.2], [c1 + .4, GX + (i ? .75 : -.75), 2.6, { yaw: N }]], t, { armL: [1.1, i ? .1 : -.1], armR: [1.1, i ? .1 : -.1], elbowL: .9, elbowR: .9 }));
  fish.visible = true;
  if (t > X('qi-fish', 1.8) && t < X('jin-horses', -.2)) { fish.position.copy(QI.position).add(v(0, 2.05 + .1 * Math.sin(t * 9), 0)).addScaledVector(fwd(QI), .2); fish.rotation.set(0, QI.rotation.y + Math.PI / 2, Math.sin(t * 7) * .12); }
  else if (t > X('jin-horses', -.2)) { fish.position.set(GX - 1.6, G(GX - 1.6, 1) + .35, 1.2); fish.rotation.set(0, .6, Math.PI / 2); }
  else { const m = servants[0].position.clone().add(servants[1].position).multiplyScalar(.5); fish.position.copy(m).add(v(0, 1.05, 0)).addScaledVector(fwd(servants[0]), .35); fish.rotation.set(0, servants[0].rotation.y + Math.PI / 2, 0); }
  fish.userData.tail.rotation.y = Math.sin(t * 11) * (t > X('qi-fish', 1.8) ? .7 : .25);
  // Jin and Qin step up after him; at the king's words all of them bow low
  const j0 = X('qi-fish', 2.6), bow = t > X('k-one-heart', 1.2) ? { lean: .6, armL: [.7, .2], armR: [.7, -.2], elbowL: 1.5, elbowR: 1.5 } : {};
  go(JIN, [[c0 + 1.6, GX - 2.2, 14.5], [c1 + 2.4, GX - 2.0, 3.8], [j0, GX - 1.9, 2.2, { yaw: N }]], t, t > X('jin-horses', -.2) && t < XE('jin-horses') ? { lean: .25, armR: [1.6, .5], elbowR: .3 } : bow);
  go(QIN, [[c0 + 2.6, GX + 2.3, 15.5], [c1 + 3.4, GX + 2.1, 4.4, { yaw: N }]], t, bow);
  if (t > X('k-one-heart', 1.2)) Object.assign(wQ, {});
}
// 3 · the border: the keeper on the beacon tower, by day; the towers on the hills
function directBorder(t) {
  const sweep = t < X('keeper-twenty', -.6);
  broom.visible = sweep;
  if (sweep) { go(KP, [[X('n-beacons'), LX + 1.6, LZ + 1.8], [X('n-signal', -1), LX - 1.6, LZ + 1.8], [X('n-signal', 3), LX - 1.6, LZ - .4], [X('keeper-twenty', -1), LX + 1.4, LZ - .6]], t, { y: TOWER_Y, armR: [.9 + .4 * Math.sin(t * 6), .1], elbowR: .5, armL: [.7 + .3 * Math.sin(t * 6), -.1], elbowL: .7, lean: .25 }); KP.handR.add(broom); broom.position.set(0, 0, 0); broom.rotation.set(-.6, 0, 0); }
  else at(KP, LX + 1.4, LZ - .6, LX + 1.4, LZ + 10, t, { y: TOWER_Y, sit: t > X('keeper-twenty', 1.6), seat: TOWER_Y + .45, armR: t > X('keeper-twenty', 1.6) ? [1.6, .3] : [2.6, .4], elbowR: t > X('keeper-twenty', 1.6) ? 2.2 : .3, headPitch: t > X('keeper-twenty', 1.6) ? .25 : -.1 });
}
// 4 · the palace garden: the lazy king, the duke's warning, Bao Si's arrival, the jesters
function directPalace(t) {
  const lounging = t < X('k-beautiful', -.6) || t > X('k-thousand', 2);
  const kSeat = couch.position.y + .45;
  // the king: on his couch (wine, grapes), up to meet her, back to the couch; then he dances in the montage
  const dance0 = X('n-montage', 5.2), dance1 = X('b-not-funny', .4);
  if (t > dance0 && t < dance1 + .8) {
    const u = t - dance0, frz = t > dance1 - .2;
    go(K, [[dance0 - .6, 60, -4.4], [dance0, 60, -2.5, { yaw: N }]], t, frz ? { armL: [2.8, -1], armR: [.4, 1.2], elbowL: .2, elbowR: .4, legL: .6, kneeL: 1.2, legR: -.1, crouch: 0, headRoll: .3 } : { armL: [1.6 + Math.sin(u * 7) * 1.1, -.6 - .4 * Math.sin(u * 7)], armR: [1.6 - Math.sin(u * 7) * 1.1, .6 + .4 * Math.sin(u * 7)], elbowL: .6, elbowR: .6, twist: Math.sin(u * 3.5) * .5, headRoll: Math.sin(u * 7) * .2 });
  } else if (!lounging) go(K, [[X('k-beautiful', -.6), 60, -6.2], [X('k-beautiful', .6), 59.2, -3.6, { yaw: yawTo(59.2, -3.6, 58.6, -1.6) }], [X('k-thousand', 1.2), 59.2, -3.6], [X('k-thousand', 2), 60, -6.2, { yaw: S }]], t, t > X('k-thousand', -.3) && t < X('k-thousand', 1.2) ? { armR: [2.5, .3], elbowR: .2 } : { armL: [1.4, -.3], armR: [1.4, .3], elbowL: 1, elbowR: 1 });
  else still(K, 60, -6.2, S, t, { sit: true, seat: kSeat, lean: -.25, armR: [1.2 + (t > X('n-lazy') && t < X('z-raid') ? .6 * Math.max(0, Math.sin(t * 2)) : 0), .3], elbowR: 1.5, armL: [.3, -.4], legLz: -.2, legRz: .3 });
  cup.visible = t < X('n-baosi');
  // a servant fans him, another waits
  at(courtiers[5], 62.2, -7.4, 60, -6, t, { armR: [1.8 + .3 * Math.sin(t * 3), .2 + .2 * Math.sin(t * 3)], elbowR: .3 });
  at(courtiers[4], 57.6, -7.4, 60, -6, t);
  // the musician at his guqin; the string snaps
  at(musician, 68.4, -1.0, 68.4, -3, t, t < X('n-montage', 3.6) ? { sitFloor: 1, armL: [1.2 + .15 * Math.sin(t * 8), -.1], armR: [1.2 + .15 * Math.sin(t * 8 + 1), .1], elbowL: .9, elbowR: .9 } : { sitFloor: 1, lean: -.4, armL: [2.4, -.4], armR: [2.4, .4], elbowL: .3, elbowR: .3, headPitch: -.2 });
  // the Duke of Zheng hurries in with the news, kneels, and is waved away
  if (t > X('n-lazy', 1) && t < X('n-baosi', 1)) {
    const w0 = X('n-lazy', 1), w1 = X('z-raid', -.2), leave = X('k-tomorrow', 1.6);
    go(ZH, [[w0, 49, -3.6], [w1, 57.8, -3.4, { yaw: yawTo(57.8, -3.4, 60, -6) }], [leave, 57.8, -3.4], [leave + 3.2, 49, -1]], t, t > w1 && t < leave ? { kneel: 1, lean: .3, armR: [1.4, .1], elbowR: .5 } : {});
    scroll.visible = t < leave; if (t < leave) { ZH.updateMatrixWorld(true); ZH.handR.getWorldPosition(scroll.position); scroll.rotation.set(1.2, ZH.rotation.y, 0); }
  }
  // Bao Si arrives in the sedan chair, steps out, and comes to the pavilion; she sits by the king, unmoved
  const s0 = X('n-baosi', -.4), s1 = X('n-baosi', 3.4), out = X('n-baosi', 4.2);
  if (t > s0 && t < out + .3) {
    const wS = walk(servants[0], [[s0, 43, -1.2], [s1, 54.6, -1.6, { yaw: E }]])(t);
    act(servants[0], { ...wS, x: wS.x + 1.9 }, t, { armL: [.4, -.3], armR: [.4, .3], elbowL: .6, elbowR: .6 }); act(servants[1], { ...wS, x: wS.x - 1.9 }, t, { armL: [.4, -.3], armR: [.4, .3], elbowL: .6, elbowR: .6 });
    chair.visible = true; chair.position.set(wS.x, G(wS.x, wS.z) + .02 + Math.abs(Math.sin(wS.phase)) * .03, wS.z); chair.rotation.y = Math.PI / 2;
  } else if (t >= out + .3 && t < X('n-montage')) { at(servants[0], 56.5, -1.6, 60, -6, t); at(servants[1], 52.7, -1.6, 60, -6, t); chair.visible = true; chair.position.set(54.6, G0, -1.6); chair.rotation.y = Math.PI / 2; }
  if (t > out) {
    const sitB = t > X('n-never-laughed', 3.6);
    go(B, [[out, 55.4, -1.6], [X('k-beautiful', -.4), 58.6, -1.8, { yaw: yawTo(58.6, -1.8, 59.2, -3.6) }], [X('n-never-laughed', 2), 58.6, -1.8], [X('n-never-laughed', 2.9), 60.9, -2.5], [X('n-never-laughed', 4.0), 61.6, -6.0, { yaw: S }]], t,
      sitB ? { sit: true, seat: kSeat, armL: [.6, .1], armR: [.6, -.1], elbowL: 1.3, elbowR: 1.3, look: t > X('n-montage') ? (t < X('n-montage', 3) ? acrobats[0] : t < X('n-montage', 5.2) ? musician : K) : undefined, lookAmt: .5 } : { armL: [.6, .1], armR: [.6, -.1], elbowL: 1.4, elbowR: 1.4 });
  }
  // the thousand gold, held open by a servant
  // the acrobats: a run of flips along the bank; the second lands on the first and both go into the pond
  if (t > X('n-montage', -1) && t < X('b-not-funny', 2)) {
    const a0 = X('n-montage', -.6), flip = clamp((t - X('n-montage', .8)) / .8), fall = clamp((t - X('n-montage', 1.6)) / .6);
    const wA = walk(acrobats[0], [[a0, 49.2, -1.6], [X('n-montage', .8), 52.4, -1.4, { yaw: E }]])(t);
    const splash = t > X('n-montage', 2.2);
    if (!splash) act(acrobats[0], wA, t, flip > 0 ? { y: G(wA.x, wA.z) + Math.sin(flip * Math.PI) * 1.4 + (fall > 0 ? -fall * 1.8 : 0), lean: 0, fly: flip * Math.PI * 2 + fall * 1.2, armL: [3, -.3], armR: [3, .3], legL: .5, legR: .5, kneeL: 1.2, kneeR: 1.2, crouch: 0 } : { armL: [2.6, -.3], armR: [2.6, .3] });
    else still(acrobats[0], 55, 2.5, S, t, { y: G0 - .9 + Math.sin(t * 3) * .05, armL: [2.8, -.6 + .3 * Math.sin(t * 8)], armR: [2.8, .6 - .3 * Math.sin(t * 8)], elbowL: .2, elbowR: .2, crouch: 0 });
    if (flip > 0 && !splash) acrobats[0].userData.airborne = true;
    if (splash) acrobats[0].userData.airborne = true;
    at(acrobats[1], 50.6, -2.6, 53, 0, t, t > X('n-montage', 2.2) ? { armL: [2.6, -.4], armR: [2.6, .4], elbowL: 2, elbowR: 2 } : { armL: [2.2, -.6], armR: [2.2, .6] });
  }
}
// 5 · the scheme: in the hall at dusk, Guo whispers; the Duke objects; the king commands
function directScheme(t) {
  const sitQ = { sit: true, seat: G(GX, -5.6) + .5, armL: [.5, -.2], armR: [.5, .2], elbowL: .8, elbowR: .8 };
  if (t < X('k-light-it', -.5)) still(K, GX, -5.5, S, t, { ...sitQ, look: t < X('z-no') ? GUO : ZH, lookAmt: .6 });
  else go(K, [[X('k-light-it', -.5), GX, -5.5, { yaw: S }], [X('k-light-it', .3), GX, -4.9]], t, t > X('k-light-it', 2.2) ? { armR: [2.2, .2], elbowR: .1, lean: .1 } : { armL: [1.2, -.4], elbowL: 1.4 });
  const whisper = t > X('g-plan', -.6);
  go(GUO, [[X('g-plan', -2.4), 33, -1], [X('g-plan', -.6), GX + 1.1, -4.4, { yaw: yawTo(GX + 1.1, -4.4, GX, -5.5) }], [X('z-no', -.2), GX + 1.1, -4.4], [X('z-no', .8), GX + 2.4, -3.4, { yaw: yawTo(GX + 2.4, -3.4, 26, -2) }]], t,
    whisper && t < X('z-no') ? { lean: .35, armR: [1.6, .35], elbowR: 1.9, look: K, lookAmt: .8 } : { armL: [.9, .2], armR: [.9, -.2], elbowL: 1.6, elbowR: 1.6 });
  go(ZH, [[X('g-light', 1), 25.4, -1.2], [X('z-no', -.4), 26.8, -3.2, { yaw: yawTo(26.8, -3.2, GX, -5.5) }]], t, t > X('z-no', -.3) && t < XE('z-no') ? { armR: [1.7, .3], elbowR: .2, lean: .15 } : {});
  MIN_SPOTS.slice(0, 4).forEach(([x, z], i) => at(courtiers[i], x, z, GX, z, t, { look: t > X('z-no') ? ZH : K, lookAmt: .6 }));
}
// 6 · the beacon: the order runs up Mount Li, the keeper lights his fire at last; then the chain of fires
function directBeacon(t) {
  const lit = t > LIT;
  // the messenger comes up the tower steps with the order
  go(soldiers[3], [[X('n-lit', -.8), LX + 2.6, LZ + 2.4], [X('n-lit', 2.2), LX + 2.4, LZ + .6, { yaw: yawTo(LX + 2.4, LZ + .6, LX, LZ) }]], t, { y: TOWER_Y, armR: t > X('n-lit', 2.4) ? [2.4, .3] : undefined, elbowR: .3 });
  const toFire = X('keeper-finally', 1.2);
  kpTorch.visible = true; kpTorch.userData.light.intensity = 4;
  go(KP, [[X('n-lit', 1), LX - 1.8, LZ - 1.6, { yaw: yawTo(LX - 1.8, LZ - 1.6, LX + 2.4, LZ + .6) }], [toFire, LX - 1.0, LZ - .9, { yaw: yawTo(LX - 1, LZ - .9, LX, LZ) }], [X('keeper-finally', 3.0), LX - 1.0, LZ - .9], [X('keeper-finally', 4.2), LX - 2.2, LZ + 1.2, { yaw: yawTo(LX - 2.2, LZ + 1.2, LX - 12, LZ + 12) }]], t,
    t > toFire - .3 && t < LIT + .2 ? { y: TOWER_Y, armR: [1.2, .2], elbowR: .4, lean: .3, crouch: .2 } : t > LIT + .2 && t < X('keeper-finally', 4) ? { y: TOWER_Y, armL: [2.8, -.5 - .3 * Math.sin(t * 9)], armR: [2.8, .5 + .3 * Math.sin(t * 9)], elbowL: .2, elbowR: .2, headPitch: -.2 } : { y: TOWER_Y, armL: [.6, -.1], armR: t > X('keeper-finally', 4.2) ? [1.7, .4] : undefined, elbowR: .2, look: t > X('keeper-finally', 4.2) ? undefined : null });
  // the king and Bao Si watch from the terrace below
  at(K, TX + 5.4, TZ + 4.2, TX + 20, TZ - 14, t, { y: TER_Y, armR: [2.6, .3], elbowR: .2 });
  at(B, TX + 4.0, TZ + 5.3, TX + 20, TZ - 14, t, { y: TER_Y });
  at(GUO, TX + 2.8, TZ + 3.4, TX + 20, TZ - 14, t, { y: TER_Y, lean: .2 });
}
// 7 · the tents: the Lord of Qi, woken; the Lord of Jin, ready
function directTents(t) {
  const wake = X('qi-shoes', -.4);
  if (t < wake) still(QI, QX - 2.6, QZ - .45, S, t, { lie: 'back', y: G0 + .55, armL: [0, -.2], armR: [0, .2] });
  else {
    // he leaps up and hops about on one shoe, looking for the other
    const u = t - wake;
    go(QI, [[wake, QX - 2.6, QZ - .2], [wake + 1.2, QX + .2, QZ + .4], [wake + 2.4, QX + 1.8, QZ + 1.2], [wake + 3.4, QX + .6, QZ + .2]], t, { crouch: 0, armL: [1.8 + Math.sin(u * 10) * .6, -.7], armR: [1.8 - Math.sin(u * 10) * .6, .7], elbowL: .4, elbowR: .4, headYaw: Math.sin(u * 4) * .6 });
    QI.userData.airborne = true;
  }
  quilt.position.y = t < wake ? .5 : .3; quilt.rotation.x = t < wake ? 0 : -.6;
  shoe.visible = true;
  // a servant bursts in with the news
  go(courtiers[6], [[wake - 1.6, QX, QZ + 6], [wake - .3, QX, QZ + 2.4, { yaw: N }]], t, { armL: [2.2, -.3], armR: [2.2, .3], elbowL: .3, elbowR: .3 });
  // Jin: out of his tent in armour, the sword up; his soldiers run to the chariots
  const j0 = X('jin-march', -1.4);
  go(JIN, [[j0, 86.2, -98.6], [j0 + 1.2, 87.4, -96.8, { yaw: yawTo(87.4, -96.8, 92, -88) }]], t, t > X('jin-march', -.2) ? { armR: [2.9, .2], elbowR: .1 } : {});
  JIN.props.sword.visible = true;
  soldiers.slice(4, 10).forEach((s, i) => go(s, [[X('jin-march', .2) + i * .15, 89 + (i % 3) * 1.6, -94 + Math.floor(i / 3) * 1.8], [X('jin-march', 3.2) + i * .15, 98 + (i % 3) * 1.6, -84 + Math.floor(i / 3) * 1.8]], t));
  for (const [i, s] of soldiers.slice(0, 4).entries()) { torches[2 + i].visible = true; torches[2 + i].userData.light.intensity = 3; at(s, 83.6 + i * 1.6, -88.6, 92, -92, t); }
}
// 8 · the march: three chariots and their soldiers along the road at night, torches; at dawn they stop below Mount Li
const ROAD_Z = -60, MARCH_T0 = X('n-night-ride', -3.4);
const chariotKeys = (i, t0, t1, x1) => [[t0 - .01, 125 + i * 9, ROAD_Z + (i - 1) * 2.4], [t0, 125 + i * 9, ROAD_Z + (i - 1) * 2.4], [t1, x1, ROAD_Z + (i - 1) * 2.6, { yaw: Wd }]];
function directMarch(t) {
  const arrive = ARRIVE;
  [QI, JIN, QIN].forEach((lord, i) => { drive(i, chariotKeys(i, MARCH_T0 + i * .7, arrive + i * .5, -16 + i * 7), t, lord, { armR: lord === JIN ? [2.7, .2] : undefined, elbowR: .1 }); if (lord !== QI) { torches[i ? 0 : 1].visible = true; torches[i ? 0 : 1].userData.light.intensity = 5; } });
  JIN.props.sword.visible = true;
  // soldiers running behind, with torches
  soldiers.slice(0, 8).forEach((s, i) => { go(s, [[MARCH_T0 + 1 + i * .3, 150 + (i % 4) * 2.4, ROAD_Z - 2 + Math.floor(i / 4) * 2.2], [arrive + 3 + i * .3, 6 + (i % 4) * 2.4, ROAD_Z - 2 + Math.floor(i / 4) * 2.2]], t); if (i < 6) { torches[2 + i].visible = true; torches[2 + i].userData.light.intensity = 3; } });
}
// 9 · the joke: the lords below, the king and Bao Si on the terrace; the chaos; the mud; the laugh
function directPrank(t) {
  const stop = (i) => [-16 + i * 7, ROAD_Z + (i - 1) * 2.6];
  // the chariots stand; the lords climb down and look about; then the chaos: they turn and run into each other
  const chaos0 = X('n-chaos', -.2);
  [QI, JIN, QIN].forEach((lord, i) => {
    const [cx, cz] = stop(i);
    if (t < chaos0) drive(i, [[0, cx, cz, { yaw: Wd }]], t, null);
    else drive(i, [[0, cx, cz, { yaw: Wd }]], t, null, {}, { headPitch: .3 * Math.sin(t * 3 + i), headYaw: .4 * Math.sin(t * 2.2 + i) });
  });
  const down = X('qi-where', -1.2);
  // Qi: down from his chariot, panting, looking round; in the chaos he backs into the mud
  go(QI, [[down, -12.9, ROAD_Z - 1.2], [down + 2.2, -19, ROAD_Z - 1.2, { yaw: Wd }], [X('n-chaos', .6), -19, ROAD_Z - 1.2], [QI_FALL - .25, MX + .3, MZ - 1.4, { back: true }], [QI_FALL, MX, MZ - .3]], t,
    t > QI_FALL ? {} : t < X('n-nobody') ? { lean: .5, armL: [.5, -.2], armR: [.5, .2], elbowL: .2, elbowR: .2, crouch: .15 } : { look: K, lookAmt: .6 });
  if (t > QI_FALL) { const k = clamp((t - QI_FALL) / .35); still(QI, MX, MZ - .3, S + Math.PI, t, { lie: k > .5 ? 'front' : undefined, lean: k * 1.4, y: G0 - .25, armL: [3, -.4], armR: [3, .4], legL: -.4, legR: -.2 }); QI.userData.airborne = true; }
  go(JIN, [[down + .4, -5.9, ROAD_Z + 1.4], [down + 2.6, -12.4, ROAD_Z + 1.6, { yaw: Wd }], [X('n-chaos', .3), -12.4, ROAD_Z + 1.6], [X('n-chaos', 2.2), -10.6, ROAD_Z + 4.6, { yaw: yawTo(-10.6, ROAD_Z + 4.6, TX + 6, TZ + 4) }]], t, t > X('jin-angry', -.4) ? { armL: [1.2, -.1], elbowL: 1.8, armR: [.4, .3] } : t > X('qi-where') && t < X('n-nobody', 3) ? { headYaw: Math.sin(t * 1.4) * .9 } : {});
  go(QIN, [[down + .8, 1.1, ROAD_Z + 4.2], [down + 3, -5.2, ROAD_Z + 4.4, { yaw: Wd }]], t, { look: t > X('k-joke') ? K : undefined, lookAmt: .7 });
  JIN.props.sword.visible = t < X('n-chaos');
  // soldiers: formed up; in the chaos two pairs run straight into each other and go down on their backs, the rest mill
  for (const [i, j, mx2, mz2] of [[0, 1, 8.6, ROAD_Z - 4.2], [2, 3, 13.2, ROAD_Z - .6]]) {
    const hit = chaos0 + 1.1 + i * .2;
    for (const [k, s2] of [[i, -1], [j, 1]]) {
      const s = soldiers[k], x0 = 6 + (k % 4) * 2.4, z0 = ROAD_Z - 2 + Math.floor(k / 4) * 2.2, cx = mx2 + s2 * .5;
      if (t < hit) go(s, t < chaos0 ? [[0, x0, z0, { yaw: Wd }]] : [[chaos0 + k * .1, x0, z0, { yaw: Wd }], [hit, cx, mz2]], t, { headYaw: s2 * .6 });
      else { const u = clamp((t - hit) / .35); still(s, cx + s2 * .5 * u, mz2, facing(-s2, 0), t, { lie: u > .6 ? 'back' : undefined, lean: -1.2 * u, y: G0 + (u > .6 ? 0 : .2 * Math.sin(u * Math.PI)), armL: [2.6, -.6], armR: [2.6, .6], legL: .9 * u, legR: .5 * u }); s.userData.airborne = true; }
    }
  }
  soldiers.slice(4, 8).forEach((s, i0) => { const i = i0 + 4;
    const x0 = 6 + (i % 4) * 2.4, z0 = ROAD_Z - 2 + Math.floor(i / 4) * 2.2;
    go(s, t < chaos0 ? [[0, x0, z0, { yaw: Wd }]] : [[chaos0 + i * .12, x0, z0, { yaw: Wd }], [chaos0 + 1.3 + i * .12, x0 + [-2, 2, -1, 1.5, 2.2, -2.4, .8, -1.2][i], z0 + [2, -1.6, 2.4, 1, -2.2, -1, 2.6, -2.6][i]], [chaos0 + 2.8 + i * .12, x0 + [1, -1, 2, -1.5, -.5, 1, -1, 1.6][i], z0 + [-1, 1, -1, 2, 1, 2, -.6, .6][i]]], t, { headYaw: Math.sin(t * 2 + i) * .5 });
  });
  // on the terrace: the king and Bao Si with wine; the king leans on the balustrade and laughs; Guo collects
  at(K, TX + 5.6, TZ + 3.6, TX + 20, TZ + 2, t, { y: TER_Y, armR: t > X('k-joke', -.2) && t < X('n-chaos') ? [2.4, .4] : t > X('k-she-laughed') ? [2.8, .3] : [1.2, .2], elbowR: .5, armL: t > X('k-she-laughed') ? [2.8, -.3] : undefined, lean: t > X('k-joke') && t < X('k-joke', 2) ? -.25 + .1 * Math.sin(t * 14) : 0 });
  at(B, TX + 4.4, TZ + 5.2, TX + 20, TZ + 4, t, t > X('b-laugh', -.1) && t < X('k-she-laughed', 1) ? { y: TER_Y, lean: .3 + .1 * Math.sin(t * 15), headPitch: -.18, armL: [.45, .3], armR: [.45, -.3], elbowL: 1.7, elbowR: 1.7 } : { y: TER_Y, armL: [.6, .1], armR: [.6, -.1], elbowL: 1.3, elbowR: 1.3 });
  at(GUO, TX + 2.4, TZ + 3, TX + 6, TZ + 4, t, t > X('k-she-laughed', 1) ? { y: TER_Y, lean: .6, armL: [.8, .2], armR: [.8, -.2], elbowL: 1.6, elbowR: 1.6 } : { y: TER_Y });
  cup.visible = true;
}
// 10 · again and again: fewer lords each time; then only Qi, on a donkey
function directAgain(t) {
  // the second time: two chariots at dawn
  if (t < AGAIN3 - .2) {
    [0, 2].forEach(i => drive(i, [[AGAIN2 - 2.4, 30 + i * 6, ROAD_Z + (i - 1) * 2.6], [AGAIN2 + 1.2, -12 + i * 6, ROAD_Z + (i - 1) * 2.6, { yaw: Wd }]], t, i ? QIN : QI));
    at(K, TX + 5.6, TZ + 3.6, TX + 20, TZ + 2, t, { y: TER_Y, armR: [2.6, .3], elbowR: .2 }); at(B, TX + 4.4, TZ + 5.2, TX + 20, TZ + 4, t, { y: TER_Y });
  } else {
    // the third time: Qi alone on a donkey; he looks up, sees the king waving, and turns for home
    const turn = X('qi-done', .9);
    const w = walk(donkey, [[AGAIN3 - .3, 4, ROAD_Z + .4], [X('qi-done', -1.2), -8, ROAD_Z + .4, { yaw: Wd }], [turn, -8, ROAD_Z + .4, { yaw: E }], [turn + 4, 4, ROAD_Z + .2]])(t);
    act(donkey, w, t);
    act(QI, { x: w.x, z: w.z, yaw: w.yaw, phase: 0, stride: 0 }, t, { sit: true, seat: donkey.userData.seatY, y: donkey.position.y, legLz: -.5, legRz: .5, ride: true, armL: t > X('qi-done', -.2) && t < turn ? [1.4, -.4] : [.9, -.2], armR: t > X('qi-done', -.2) && t < turn ? [2.6, .5] : [.9, .2], elbowL: 1, elbowR: .3 });
    at(K, TX + 5.6, TZ + 3.6, TX + 20, TZ + 2, t, { y: TER_Y, armR: [2.6 + .3 * Math.sin(t * 8), .5], elbowR: .3 });
  }
  if (t > X('n-nobody-came', -.4)) { kpTorch.visible = false; at(KP, LX + 1.6, LZ + 1.4, LX + 14, LZ + 14, t, { y: TOWER_Y, sit: true, seat: TOWER_Y + .45, headPitch: .3, armR: [1.6, .3], elbowR: 2.2 }); }
}
// 11 · betrayal: the Marquis of Shen and the Quanrong chief at the fire; the warriors roar
function directBetrayal(t) {
  const [fx, fz] = SITES.rong.fire;
  if (t < X('n-alliance', -.6)) {
    // Shen alone in his tent-camp reading the news; he crumples it
    at(SH, fx + 3.4, fz + 4, fx, fz, t, t < X('shen-fool', -.3) ? { armL: [1.2, -.1], armR: [1.2, .1], elbowL: 1.3, elbowR: 1.3, headPitch: .2 } : { armR: [2.4, .3], elbowR: .3, lean: .1 });
    scroll.visible = t < X('shen-fool', .2); if (scroll.visible) { SH.updateMatrixWorld(true); SH.handR.getWorldPosition(scroll.position); scroll.rotation.set(Math.PI / 2, SH.rotation.y, 0); }
  } else {
    go(SH, [[X('n-alliance', -.6), fx + 3.4, fz + 4], [X('n-alliance', 1.4), fx + 1.4, fz + 2.6, { yaw: yawTo(fx + 1.4, fz + 2.6, fx - 1.4, fz + 2.6) }]], t, t > X('n-alliance', 1.6) && t < X('rong-charge') ? { armR: [1.4, -.2], elbowR: .3 } : {});
  }
  RC.props.axe.visible = true;
  go(RC, [[X('n-alliance', -.4), fx - 4, fz + 4], [X('n-alliance', 1.4), fx - 1.4, fz + 2.6, { yaw: yawTo(fx - 1.4, fz + 2.6, fx + 1.4, fz + 2.6) }], [X('rong-charge', -.4), fx - 1.4, fz + 2.6, { yaw: S }]], t,
    t > X('rong-charge', -.3) ? { armR: [3.0, .3], elbowR: .1, headPitch: -.2 } : t > X('n-alliance', 1.6) ? { armR: [1.4, .2], elbowR: .3 } : {});
  // warriors around the fire: they raise their weapons with the chief's cry
  warriors.slice(0, 12).forEach((w, i) => { const a = i / 12 * Math.PI * 1.4 + Math.PI * .8, r = 6 + (i % 3) * 1.4, x = fx + Math.cos(a) * r, z = fz + 2 + Math.sin(a) * r; at(w, x, z, fx, fz + 2, t, t > X('rong-charge', .1) ? { armR: [2.8 + .2 * Math.sin(t * 9 + i), .3], elbowR: .2, headPitch: -.2 } : {}); });
}
// 12 · the siege: the charge, the volleys, the ram, the gate; the king calls for the beacons; the Duke's last stand
const RAM_HITS = [0, 1.4, 2.8, 4.2, 5.4].map(k => RAM0 + k);
const ATTACK = warriors.map((w, i) => ({ w, lane: -14 + (i % 9) * 3.6 + (i > 8 ? 1.8 : 0), row: Math.floor(i / 9), seed: i }));
const DEFEND = soldiers.slice(0, 11).map((s, i) => ({ s, x: GX - 5 + (i % 6) * 2, z: 72 - Math.floor(i / 6) * 2.2 }));
const PAIRS = DEFEND.slice(0, 6).map((d, i) => ({ d, w: warriors[i], blows: duel(BURST + .8 + i * .3, LAST + 5, .9, i + 3) }));
for (const p of PAIRS) clashesOf(p.blows, [p.d.x, G0 + 1.5, p.d.z + .85]);
const ZH_BLOWS = duel(LAST - .4, X('n-zheng-fell', 3), .75, 11);
clashesOf(ZH_BLOWS, [GX + .1, G0 + 1.6, 75.25]);
function directSiege(t) {
  const tf = hitstop(t); // the fighters' clock, with its two-frame holds on the heavy blows
  const inside = t > BURST - .6;
  // the king on the wall: frightened, calling for the beacons; then he runs
  if (t < X('z-go', 1)) at(K, GX - 9, 76.4, GX - 9, 110, t, { y: WALL_TOP, armR: t > X('k-help', -.2) && t < XE('k-help') ? [2.6, .4] : [1.4, .3], elbowR: .4, armL: [1.4, -.3], elbowL: .4, lean: -.1 });
  // archers on the wall: draw, loose, draw again
  soldiers.slice(11, 16).forEach((s, i) => { const draw = (t * .8 + i * .37) % 1, ax = [GX - 18, GX - 14.4, GX + 10, GX + 13.6, GX + 17.2][i]; at(s, ax, 76.6, ax, 110, t, { y: WALL_TOP, armL: [1.6, -.1], elbowL: .1, armR: [1.6, .3 + .2 * draw], elbowR: 1.4 + draw, twist: -.3 }); });
  // the Quanrong charge: from the far field to the wall; the ram crew runs the ram up to the gate
  for (const { w, lane, row, seed } of ATTACK) {
    if (inside && PAIRS.some(p => p.w === w)) continue;
    const x = GX + lane, z0 = 122 + row * 3, z1 = 84 + row * 2.6 + (seed % 3) * .5;
    go(w, [[CHARGE + row * .5 + (seed % 4) * .15, x, z0, { yaw: N }], [CHARGE + 5 + row * .5 + (seed % 4) * .2, x + (seed % 2 ? .4 : -.4), z1, { yaw: N }]], t, t > CHARGE + 5 ? { armR: [2.6 + .3 * Math.sin(t * 6 + seed), .2], elbowR: .3, headPitch: -.3 } : {});
  }
  // the ram: rolled to the gate, swung, the gate bursts
  if (t > RAM0 - 4 && t < BURST + 1) {
    ramProp.visible = true; const k = ease(clamp((t - (RAM0 - 4)) / 3.6)); ramProp.position.set(GX, G0, lerp(98, 81.8, k)); ramProp.rotation.y = 0;
    const swing = RAM_HITS.reduce((a, h) => { const u = t - h; return u > -.8 && u < .3 ? (u < 0 ? -1.2 * Math.sin(-u / .8 * Math.PI / 2) : -1.2 * (1 - u / .3)) * 0 + (u < 0 ? .9 * (-u / .8) : 0) : a; }, 0);
    ramProp.userData.log.position.z = swing;
  }
  // after the gate bursts: the Duke and his guards hold the gateway; the Quanrong pour in
  if (inside) {
    zhengBanner.visible = true;
    for (const p of PAIRS) {
      const { d, w } = p, fallen = d.s === soldiers[1] && t > LAST + 1.4;
      at(d.s, d.x, d.z, d.x, 78, t, fallen ? { kneel: 1, lean: .6, armR: [.4, .2] } : fightPose(p.blows, 0, tf));
      at(w, d.x + (d.x > GX ? -.2 : .2), d.z + 1.7, d.x, d.z, t, fightPose(p.blows, 1, tf, 'axe'));
    }
    // the two men nearest the gate are thrown back by the bursting leaves: a ballistic arc (g = 9.8), a tumble, a
    // bounce, then they lie where they land; the others brace behind
    DEFEND.slice(6).forEach((d, i) => {
      if (i < 2) {
        const u = t - BURST, x0 = GX + (i ? 1.6 : -1.6), z0 = 75.6, vz = -4.2 - i * .6, vy = 3.4, x1 = x0 + (i ? 1.2 : -1.2) * Math.min(u, .7);
        if (u < 0) { at(d.s, x0, z0, x0, 79, t, { armL: [1.9, -.2], elbowL: .4, armR: [.9, .15], elbowR: .9, legL: .35, kneeL: .3, legR: -.4, crouch: .12, lean: .25 }); return; }
        const fl = Math.min(u, .62), y = G0 + vy * fl - 4.9 * fl * fl, z = z0 + vz * Math.min(u, .62) + (u > .62 ? vz * .25 * Math.min(1, (u - .62) / .4) : 0);
        still(d.s, x1, z, S, t, { y: Math.max(G0, y), lie: u > .62 ? 'back' : undefined, fly: u < .62 ? -2.2 * fl / .62 : 0, armL: [2.6, -.8], armR: [2.6, .8], legL: .6, legR: .2, kneeL: .5 }); d.s.userData.airborne = true;
        return;
      }
      at(d.s, d.x, d.z - 3, d.x, 78, t, { armL: [1.2, -.25], elbowL: 1.2, armR: [.9, .15], elbowR: .9, legL: .35, kneeL: .3, legR: -.4, crouch: .1 });
    });
    ZH.props.helmet.visible = true;
    const fallZ = clamp((t - X('n-zheng-fell', 2.4)) / .8);
    at(ZH, GX, 74.4, GX, 80, t, fallZ > 0 ? { kneel: Math.min(1, fallZ * 2), lie: fallZ > .7 ? 'back' : undefined, lean: -.3 * fallZ, armR: [.6, .3] } : t < X('z-go', 1) ? { armR: [2.6, .2], elbowR: .2, armL: [1.2, -.3], look: K, lookAmt: .4 } : fightPose(ZH_BLOWS, 0, tf, 'sword'));
    at(RC, GX + .2, 76.1, GX, 74.4, t, fightPose(ZH_BLOWS, 1, tf, 'axe'));
    RC.props.axe.visible = true;
    // the king runs off up the avenue
    if (t > X('z-go', .6)) go(K, [[X('z-go', .6), GX - 9, 76.4], [X('z-go', 4.6), GX - 24, 76.6]], t, { y: WALL_TOP });
  }
}
// 13 · the keeper at the siege, and Qi in bed (cut in from the siege): the beacons burn, nobody comes
function directSiegeBeacon(t) {
  kpTorch.visible = t < SIEGE_LIT + .3; kpTorch.userData.light.intensity = 4;
  at(KP, LX - 1.5, LZ + .5, LX, LZ, t, t < SIEGE_LIT + .3 ? { y: TOWER_Y, armR: [1.2, .2], elbowR: .4, lean: .3, crouch: .2 } : { y: TOWER_Y, headPitch: .25, armL: [.3, -.1], armR: [.3, .1] });
}
function directSiegeBed(t) {
  // he sees the glow on the tent wall, lifts his head, and rolls back over
  const roll = clamp((t - X('qi-fooled', 1.8)) / .6);
  still(QI, QX - 2.6, QZ - .45, S, t, { lie: roll > .5 ? 'front' : 'back', y: G0 + .55, headPitch: roll > 0 ? 0 : -.5 * clamp((t - X('qi-fooled', -1.4)) / .5), armL: [0, -.2], armR: [0, .2] });
  quilt.position.y = .5; quilt.rotation.x = 0;
}
// 14 · the fall: Mount Li at night; the king flees, the riders close in; the crown in the mud
function directFall(t) {
  const f0 = X('n-mount-li', -2.6), trip = X('n-mount-li', 6.4);
  K.props.mian.crown.visible = t < CROWN_FALL;
  // the crown: knocked from his head as he falls forward, it tumbles on an arc into the mud and lies there
  if (t >= CROWN_FALL) {
    const u = Math.min(t - CROWN_FALL, .55), k = u / .55, from = v(MX + 1.5, G0 + 1.3, MZ - .9), to = v(MX + .5, G0 - .12, MZ - .1);
    fallenCrown.visible = true; fallenCrown.position.set(lerp(from.x, to.x, k), from.y + 1.6 * u - 4.9 * u * u + (to.y - from.y + 4.9 * .3025 - .88) * k, lerp(from.z, to.z, k)); fallenCrown.rotation.set(-1.9 * k, .6, .8 * k);
  }
  if (t < trip) go(K, [[f0, 16, ROAD_Z - 2], [trip, MX + 2.2, MZ - 1.2]], t, { armL: [2, -.4], armR: [-.6, .3], lean: .2, look: t > X('n-mount-li', 3) ? steeds[0] : undefined, lookAmt: .5 });
  else at(K, MX + 1.6, MZ - .8, MX + 8, MZ - 6, t, { kneel: 1, lean: .25, armL: [.9, -.3], armR: [.9, .3], elbowL: .6, elbowR: .6, headPitch: t > X('k-why', -.4) ? -.25 : .1 });
  // the riders: from the road behind him and round to cut him off
  steeds.forEach((h, i) => {
    const x0 = 34 + i * 3, z0 = ROAD_Z - 4 + (i % 3) * 3, end = [[MX + 7, MZ - 6], [MX + 9, MZ - 1], [MX + 5, MZ + 4], [MX - 3, MZ + 5], [MX - 5, MZ - 3], [MX + 1, MZ - 8]][i];
    ride(h, warriors[12 + i], [[f0 + .6 + i * .2, x0, z0], [trip + 1.4 + i * .25, end[0], end[1], { yaw: yawTo(end[0], end[1], MX + 1.6, MZ - .8) }]], t, i === 0 ? {} : { armR: [2.4, .2], elbowR: .4 });
  });
  // the chief, on foot, walks up to him; raises his axe (the cut comes before the blow)
  RC.props.axe.visible = true;
  go(RC, [[trip + 2, MX + 9, MZ + 1.5], [X('k-why', 1), MX + 3.1, MZ - 1.6, { yaw: yawTo(MX + 3.1, MZ - 1.6, MX + 1.6, MZ - .8) }]], t, t > X('k-why', 1.4) ? { armR: [3.0, .3], elbowR: .4 } : {});
}
// 15 · a new age: the ruins; the lords on the terrace at sunset
function directEast(t) {
  if (t > X('n-trust', -.4)) {
    at(JIN, TX + 5.4, TZ + 3.4, TX + 30, TZ + 40, t, { y: TER_Y, look: t > X('qin-fist', -.2) ? QIN : undefined, lookAmt: .6 });
    at(QIN, TX + 3.8, TZ + 4.6, TX + 30, TZ + 40, t, { y: TER_Y, look: t > X('jin-fist') && t < X('qin-fist', 2) ? JIN : undefined, lookAmt: .6, armR: t > X('qin-fist', 3) ? [1.6, .2] : undefined, elbowR: 1.9 });
  }
}

// ------------------------------------------------------------------ light: one look per scene
const LOOK = {
  day: { sun: [-.45, .78, .45], sunColor: 0xfff0d8, sunI: 3.4, hemiSky: 0xd8e6f6, hemiGround: 0x8a8a6a, hemiI: 1.6, top: 0x5f98d8, horizon: 0xdfe8ee, glow: 0xfff2d0, fog: 0xd4dde4, exposure: 1.0, hills: 0x8a9a8a },
  hall: { sun: [-.45, .78, .45], sunColor: 0xfff0d8, sunI: 2.6, hemiSky: 0xc0a080, hemiGround: 0x5a4030, hemiI: 1.1, top: 0x5f98d8, horizon: 0xdfe8ee, glow: 0xfff2d0, fog: 0xd4dde4, exposure: 1.1, hills: 0x8a9a8a },
  dusk: { sun: [-.7, .16, -.7], sunColor: 0xffa060, sunI: 2.8, hemiSky: 0xa088c0, hemiGround: 0x5a4030, hemiI: .9, top: 0x34428a, horizon: 0xffa868, glow: 0xffb070, fog: 0xc08870, exposure: 1.05, hills: 0x5a4a6a },
  night: { sun: [.3, .6, .4], sunColor: 0x8aa8ff, sunI: 1.2, hemiSky: 0x5a6aa0, hemiGround: 0x22283a, hemiI: .85, top: 0x081028, horizon: 0x1c2a50, glow: 0x5a7ac0, fog: 0x101a30, exposure: 1.35, hills: 0x141a2c },
  dawn: { sun: [.75, .22, .1], sunColor: 0xffc890, sunI: 2.6, hemiSky: 0xc0a8d0, hemiGround: 0x5a4a40, hemiI: 1.1, top: 0x5a7ab8, horizon: 0xffc8a0, glow: 0xffd0a0, fog: 0xd8b8b0, exposure: 1.05, hills: 0x7a7090 },
  fire: { sun: [-.6, .2, .7], sunColor: 0xff8a4a, sunI: 2.8, hemiSky: 0x9a6a70, hemiGround: 0x4a2a1e, hemiI: 1.15, top: 0x2a1a30, horizon: 0xc0603a, glow: 0xff8040, fog: 0x6a3a30, exposure: 1.25, hills: 0x1a1016 },
  ash: { sun: [-.4, .5, .6], sunColor: 0xd8c8b0, sunI: 2.2, hemiSky: 0x9a9a9a, hemiGround: 0x4a4440, hemiI: 1.3, top: 0x6a7080, horizon: 0xb0a898, glow: 0xd8c0a0, fog: 0x9a948a, exposure: 1.05, hills: 0x4a4a52 },
};
const SETS = {
  empire: { look: 'day', focus: [GX, G0, 40] }, court: { look: 'hall', focus: [GX, G0 + 3, 2], lamps: [14, -9, 44, 11], key: 5 }, border: { look: 'day', focus: [LX, TOWER_Y, LZ] },
  palace: { look: 'day', focus: [60, G0, -3] }, scheme: { look: 'hall', focus: [GX, G0 + 3, -2], lamps: [14, -9, 44, 11], tint: { sunI: .6, hemiI: .5, exposure: 1.2 }, key: 6 },
  beacon: { look: 'night', focus: [LX, TOWER_Y, LZ], key: 3 }, tents: { look: 'night', focus: [QX, G0, QZ], lamps: [60, -112, 127, -70], key: 4 }, march: { look: 'night', focus: [40, G0, ROAD_Z], key: 3 },
  prank: { look: 'dawn', focus: [-20, G0, -58] }, again: { look: 'dawn', focus: [-10, G0, -60] }, betrayal: { look: 'dusk', focus: [-90, G0, 62], key: 3 },
  siege: { look: 'fire', focus: [GX, G0, 84], key: 2 }, sbeacon: { look: 'night', focus: [LX, TOWER_Y, LZ], key: 3 }, sbed: { look: 'night', focus: [QX, G0, QZ], lamps: [60, -112, 127, -70], key: 3 },
  fall: { look: 'night', focus: [MX, G0, MZ], key: 3 }, east: { look: 'ash', focus: [GX, G0, 40] },
};
const mixLook = (a, b, k) => Object.fromEntries(Object.keys(a).map(key => [key, ['sunColor', 'hemiSky', 'hemiGround', 'top', 'horizon', 'glow', 'fog', 'hills'].includes(key) ? new T.Color(a[key]).lerp(new T.Color(b[key]), k).getHex() : Array.isArray(a[key]) ? a[key].map((x, i) => lerp(x, b[key][i], k)) : lerp(a[key], b[key], k)]));
function light(name, t) {
  const S0 = SETS[name];
  let base = LOOK[S0.look];
  if (name === 'again') base = t > X('n-nobody-came', -.4) ? LOOK.night : LOOK.dawn;
  if (name === 'march') base = mixLook(LOOK.night, LOOK.dawn, ease(clamp((t - X('n-dawn', -1)) / 3)));
  if (name === 'east' && t > X('n-trust', -.4)) base = { ...LOOK.dusk, sun: [.55, .22, .65], sunI: 3.2, hemiI: 1.2, exposure: 1.15 };
  const Lk = { ...base, ...S0.tint, focus: S0.focus };
  applyLook(stage, Lk, { fogNear: 80, fogFar: S0.look === 'night' ? 260 : 360 });
  // the near ranges take the look's hill colour; the far ones a little of the horizon in it, mixed in display colours
  // (claudeStage's setHills mixes toward white in linear light, which turns the far ranges nearly white)
  const mixHex = (a, b, k) => { const c = i => Math.round(((a >> i) & 255) * (1 - k) + ((b >> i) & 255) * k); return (c(16) << 16) | (c(8) << 8) | c(0); };
  const nearHex = Lk.hills, farHex = mixHex(Lk.hills, Lk.horizon, .3);
  for (const p of hillPairs) p.sh.uniforms.color.value.setHex(p.orig.userData.far ? farHex : nearHex);
  stage.sky.visible = true;
  const lamps = S0.lamps ? lampsOf(...S0.lamps) : [], f = v(...S0.focus);
  lamps.sort((a, b) => a.position.distanceTo(f) - b.position.distanceTo(f));
  POOL.forEach((l, i) => { const s = lamps[i]; l.intensity = s ? 18 : 0; if (s) l.position.copy(s.position).add(v(0, .3, 0)); });
  keyBase = (S0.key ?? 1.2) * 6;
}

// ------------------------------------------------------------------ shots
const C = D.cams;
const shot = (at, scene, name, cam, lens) => ({ at, scene, name, cam, lens });
const fx = (p, l, f = 40) => C.fixed(p, l, f);
/** A slow push in (the reference's held shots breathe forward): from p toward l by `d` metres. */
const push = (p, l, f = 40, d = .6, f1 = f) => { const P = v(...p), Lv = v(...l), dir = Lv.clone().sub(P).normalize(); return C.move(p, P.clone().addScaledVector(dir, d).toArray(), l, l, f, f1); };
/** A slow sideways drift (a crane or a track), from p0 to p1, looking from l0 to l1. */
const mv = (p0, p1, l0, l1, f0 = 40, f1 = f0) => C.move(p0, p1, l0, l1, f0, f1);
/** A camera that follows an actor's head from an offset (world), with lag-free framing. */
const follow = (a, off, lookOff = [0, 0, 0], fov = 34) => () => { const h = headPos(a, v()); return { pos: h.clone().add(v(...off)), look: h.clone().add(v(...lookOff)), fov }; };
/** In front of an actor (along its facing), framing its face; side > 0 to its right, up above its eyes. */
// a face shot keeps the lens at least 1.8 m off (the shot check's rule); closer framing comes from a longer lens
const fr = (a, dist = 1.6, side = .4, up = 0, fov = 30, fov1) => { if (dist < 1.8) { fov *= dist / 1.8; if (fov1) fov1 *= dist / 1.8; side *= 1.8 / dist; dist = 1.8; } return Object.assign(C.front(a, { dist, side, up, fov, fov1 }), { cover: { a, dist, side, up, fov } }); };
/** A side-on tracking shot that rides along with an actor (world offset), looking at it. */
const track = (a, off, lookOff = [0, -.3, 0], fov = 40) => follow(a, off, lookOff, fov);
const TU = TER_Y;
const shots = [
  // 1 · the empire
  shot(0, 'empire', 'Haojing from the air', mv([GX + 60, G0 + 46, 150], [GX + 20, G0 + 34, 112], [GX, G0 + 6, 30], [GX, G0 + 8, 10], 42, 40)),
  shot(X('n-zhou', 3.4), 'empire', 'The great hall', mv([GX + 26, G0 + 10, 30], [GX + 14, G0 + 8, 24], [GX, G0 + 12, 0], [GX, G0 + 13, 0], 40)),
  shot(X('n-son', -.4), 'empire', 'The lords climb the avenue', track(QI, [3.4, .4, -6.5], [0, -.4, 2], 40), { focus: QI }),
  shot(X('n-son', 3.2), 'empire', 'Banners and spears', mv([GX - 3.6, G0 + .6, 30], [GX - 3.4, G0 + .9, 29], [GX, G0 + 2.4, 46], [GX, G0 + 2.4, 44], 30), { focus: JIN }),
  // 2 · the court
  shot(X('n-tribute', -.6), 'court', 'The court', mv([GX + 3.2, G0 + 5.4, 9.2], [GX + 3.0, G0 + 4.8, 6.4], [GX, G0 + 4.8, -6], [GX, G0 + 4.6, -6], 46), { focus: K }),
  shot(X('h-qi', -.5), 'court', 'The herald', fr(HE, 2.2, .6, .05, 32), { focus: HE }),
  shot(X('qi-fish', -.4), 'court', 'Qi and the great fish', fr(QI, 3.2, .9, .2, 36), { focus: QI }),
  shot(X('qi-fish', 2.0), 'court', 'So heavy!', fx([GX - 2.6, G0 + 3.8, -2.6], [GX, G0 + 4.8, .8], 38), { focus: QI }),
  shot(X('jin-horses', -.3), 'court', 'Jin', fr(JIN, 2.0, -.5, 0, 30), { focus: JIN }),
  shot(X('k-one-heart', -.6), 'court', 'One heart, one will', fr(K, 2.8, .4, -.1, 34, 30), { focus: K }),
  shot(XE('k-one-heart', .15), 'court', 'They bow', fx([GX, G0 + 7.6, -5.4], [GX, G0 + 3.4, 4], 50)),
  // 3 · the border
  shot(X('n-beacons', -1.4), 'border', 'Mount Li', mv([LX + 40, PEAK_Y + 10, LZ + 46], [LX + 26, PEAK_Y + 14, LZ + 30], [LX, PEAK_Y + 6, LZ], [LX, PEAK_Y + 8, LZ], 40)),
  shot(X('n-signal', -.3), 'border', 'Tower to tower', mv([LX - 4, TOWER_Y + 3, LZ - 4], [LX - 4.5, TOWER_Y + 3.4, LZ - 3], [LX + 60, TOWER_Y - 10, LZ + 40], [SITES.hills[0][0], TOWER_Y - 16, SITES.hills[0][1]], 44)),
  shot(X('n-signal', 4.2), 'border', 'The keeper', fr(KP, 2.6, .8, .2, 34), { focus: KP }),
  shot(X('keeper-twenty', -.4), 'border', 'Never once', fr(KP, 1.7, .4, .05, 30), { focus: KP }),
  // 4 · the palace
  shot(X('n-different', -1.2), 'palace', 'The garden', mv([44, G0 + 9, 18], [48, G0 + 7, 14], [60, G0 + 1, -4], [60, G0 + 1.4, -5], 42)),
  shot(X('n-lazy', -.2), 'palace', 'Wine and music', fr(K, 3.0, .9, .1, 34), { focus: K }),
  shot(X('n-lazy', 2.4), 'palace', 'The guqin', fx([65.0, G0 + 2.0, -4.8], [68.4, G0 + 1.0, -1.0], 34), { focus: musician }),
  shot(X('z-raid', -.4), 'palace', 'The duke', fr(ZH, 2.0, -.6, .1, 32), { focus: ZH }),
  shot(X('k-tomorrow', -.2), 'palace', 'Tomorrow', fr(K, 1.7, .4, .05, 30), { focus: K }),
  shot(X('n-baosi', -.4), 'palace', 'The sedan chair', mv([50, G0 + 1.4, 4], [53, G0 + 1.6, 3], [46, G0 + 1.4, -1.2], [54, G0 + 1.4, -1.6], 38)),
  shot(X('n-baosi', 4.0), 'palace', 'Bao Si', fr(B, 2.2, .5, .05, 28), { focus: B }),
  shot(X('k-beautiful', -.4), 'palace', 'Beautiful!', fr(K, 1.9, -.5, .05, 30), { focus: K }),
  shot(X('n-never-laughed', -.2), 'palace', 'She never laughed', fr(B, 1.4, .25, .05, 26, 22), { focus: B }),
  shot(X('k-thousand', -.4), 'palace', 'A thousand gold', fr(K, 2.6, .8, -.3, 34), { focus: K }),
  shot(X('n-montage', -.6), 'palace', 'The acrobats', fx([50.4, G0 + 1.6, 3.0], [52.8, G0 + 1.8, -.8], 40), { focus: acrobats[0] }),
  shot(X('n-montage', 2.4), 'palace', 'The string snaps', fx([65.6, G0 + 1.9, -4.4], [68.4, G0 + 1.1, -1.0], 30), { focus: musician }),
  shot(X('n-montage', 5.0), 'palace', 'The king dances', fr(K, 3.4, .6, .1, 38), { focus: K }),
  shot(X('b-not-funny', -.4), 'palace', 'Not funny', fr(B, 1.3, .2, .05, 24), { focus: B }),
  shot(XE('b-not-funny', .15), 'palace', 'Frozen', fr(K, 3.0, .9, .1, 34), { focus: K }),
  // 5 · the scheme
  shot(X('g-plan', -1.4), 'scheme', 'Guo slips in', mv([GX + 4.6, G0 + 5.2, -2.6], [GX + 3.8, G0 + 5.2, -3.2], [GX + 1, G0 + 4.9, -4.4], [GX + .6, G0 + 5.0, -4.8], 32), { focus: GUO }),
  shot(X('g-light', -.2), 'scheme', 'The whisper', fx([GX + 3.6, G0 + 5.3, -3.6], [GX + .5, G0 + 5.0, -5.0], 30), { focus: GUO }),
  shot(X('z-no', -.4), 'scheme', 'No!', fr(ZH, 1.9, -.4, .05, 30), { focus: ZH }),
  shot(X('k-light-it', -.4), 'scheme', 'Light the fires!', fr(K, 2.4, .3, -.25, 32), { focus: K }),
  // 6 · the beacon
  shot(X('n-lit', -1.2), 'beacon', 'Mount Li at night', mv([LX + 30, TOWER_Y + 2, LZ + 30], [LX + 16, TOWER_Y + 4, LZ + 16], [LX, TOWER_Y, LZ], [LX, TOWER_Y + 1, LZ], 40)),
  shot(X('keeper-finally', -.4), 'beacon', 'At last!', fr(KP, 2.0, .6, .05, 32), { focus: KP }),
  shot(LIT - .5, 'beacon', 'Fire!', fx([LX + 4, TOWER_Y + 1.6, LZ + 3.4], [LX, TOWER_Y + 1, LZ], 40)),
  shot(X('keeper-finally', 3.4), 'beacon', 'Where is the enemy?', fr(KP, 1.8, .5, .05, 30), { focus: KP }),
  shot(X('n-spread', -.6), 'beacon', 'The chain of fires', mv([LX + 6, TOWER_Y + 10, LZ + 8], [LX + 16, TOWER_Y + 18, LZ + 22], [LX + 90, TOWER_Y - 6, LZ + 60], [LX + 200, TOWER_Y - 4, LZ + 120], 50, 56)),
  shot(X('n-spread', 3.2), 'beacon', 'The king watches', fr(K, 3.0, 1.2, .1, 34), { focus: K }),
  // 7 · the tents
  shot(X('qi-shoes', -2.0), 'tents', 'The Lord of Qi asleep', push([QX - .8, G0 + 2.2, QZ - 2.8], [QX - 2.6, G0 + .8, QZ - 1.8], 36, .3), { focus: QI }),
  shot(X('qi-shoes', .1), 'tents', 'My shoes!', fx([QX + 3.0, G0 + 1.6, QZ + 2.6], [QX, G0 + 1.4, QZ + .2], 48), { focus: QI }),
  shot(Math.max(XE('qi-shoes', .1), X('jin-march', -1.2)), 'tents', 'Jin', fr(JIN, 2.6, .8, .3, 34), { focus: JIN }),
  // 8 · the march: a tracking shot alongside the column, low by the wheels, ahead of Qi
  shot(X('n-night-ride', -3.4), 'march', 'Torches on the road', mv([96, G0 + 5, ROAD_Z + 13], [80, G0 + 4, ROAD_Z + 11], [120, G0 + 1, ROAD_Z], [86, G0 + 1, ROAD_Z], 40)),
  shot(X('n-night-ride', .6), 'march', 'Alongside', track(JIN, [1.5, .2, 8.5], [-1, -.6, 0], 40), { focus: JIN }),
  shot(X('n-night-ride', 3.4), 'march', 'All night', track(QI, [-4.2, .1, 2.2], [0, -.2, 0], 36), { focus: QI }),
  shot(X('n-dawn', -.8), 'march', 'Dawn at Mount Li', mv([-34, G0 + 6, ROAD_Z + 14], [-30, G0 + 4, ROAD_Z + 12], [10, G0 + 2, ROAD_Z], [-8, G0 + 2, ROAD_Z], 40)),
  // 9 · the prank
  shot(X('qi-where', -.6), 'prank', 'Where is the enemy?', fr(QI, 2.2, .5, .1, 32), { focus: QI }),
  shot(X('n-nobody', -.3), 'prank', 'Not a single enemy', mv([-4, G0 + 1.2, ROAD_Z + 6], [-6, G0 + 1.4, ROAD_Z + 5], [-12, G0 + 2.6, ROAD_Z + 1], [TX + 6, TU + 2, TZ + 4], 42)),
  shot(X('n-nobody', 4.2), 'prank', 'Drinking on the terrace', fr(K, 3.6, 1.6, .2, 36), { focus: K }),
  shot(X('k-joke', -.3), 'prank', 'Hahaha!', fr(K, 2.0, .5, .05, 30), { focus: K }),
  shot(X('n-chaos', -.4), 'prank', 'Chaos', mv([-2, G0 + 7.5, ROAD_Z + 15], [-5, G0 + 8, ROAD_Z + 14], [-10, G0 + .5, ROAD_Z], [-14, G0 + .5, ROAD_Z - 2], 48)),
  shot(QI_FALL - .7, 'prank', 'Into the mud', fx([MX + 3.4, G0 + 1.0, MZ + 2.4], [MX, G0 + .6, MZ - .6], 40), { focus: QI }),
  shot(X('b-laugh', -.3), 'prank', 'She laughs', fr(B, 2.0, .35, -.15, 30), { focus: B }),
  shot(X('k-she-laughed', -.2), 'prank', 'She laughed!', fr(K, 2.4, -.6, -.1, 34), { focus: K }),
  shot(X('jin-angry', -.4), 'prank', 'Jin', fr(JIN, 1.7, .4, .05, 28), { focus: JIN }),
  // 10 · again
  shot(X('n-again', -.6), 'again', 'Again', fr(K, 2.6, .8, 0, 34), { focus: K }),
  shot(X('n-fewer', -.4), 'again', 'Half as many', mv([-22, G0 + 3, ROAD_Z + 8], [-22, G0 + 3, ROAD_Z + 6], [0, G0 + 1, ROAD_Z], [-10, G0 + 1, ROAD_Z], 40)),
  shot(AGAIN3 - .2, 'again', 'Only one', fx([-14, G0 + 1.6, ROAD_Z + 3.4], [-6, G0 + 1.8, ROAD_Z + .4], 38), { focus: QI }),
  shot(X('qi-done', -.3), 'again', 'I\'m done!', fr(QI, 2.4, .6, .1, 32), { focus: QI }),
  shot(X('n-nobody-came', -.4), 'again', 'Nobody came', mv([LX + 8, TOWER_Y + 3, LZ + 9], [LX + 6, TOWER_Y + 2.2, LZ + 7], [LX, TOWER_Y + 1.4, LZ], [LX + 1.6, TOWER_Y + .8, LZ + 1.4], 40), { focus: KP }),
  // 11 · betrayal
  shot(X('n-shen', -.6), 'betrayal', 'The Marquis of Shen', fr(SH, 2.4, .6, .1, 32), { focus: SH }),
  shot(X('n-alliance', -.4), 'betrayal', 'The Quanrong', mv([-75, G0 + 6, 69], [-77, G0 + 4.5, 67], [-90, G0 + 1, 60], [-90, G0 + 1.6, 62.6], 42)),
  shot(X('rong-charge', -.4), 'betrayal', 'Charge!', fr(RC, 2.2, .3, -.6, 32), { focus: RC }),
  // 12 · the siege
  shot(X('n-walls', -5.4), 'siege', 'The charge', mv([GX + 30, G0 + 14, 108], [GX + 20, G0 + 12, 100], [GX, G0 + 2, 116], [GX, G0 + 4, 86], 46)),
  shot(X('n-walls', -1.6), 'siege', 'Running', fx([GX - 3, G0 + .6, 96], [GX + 2, G0 + 1.6, 112], 38)),
  shot(VOLLEY - .5, 'siege', 'Arrows like rain', mv([GX + 9, G0 + .8, 104], [GX + 8, G0 + 1.0, 103], [GX - 2, WALL_TOP + 4, 80], [GX - 2, WALL_TOP + 2, 82], 56)),
  shot(X('k-help', -.5), 'siege', 'Light the beacons!', fr(K, 2.0, .5, .05, 30), { focus: K }),
  shot(SIEGE_LIT - 1.2, 'sbeacon', 'Lit again', fr(KP, 2.0, .6, .1, 30), { focus: KP }),
  shot(X('qi-fooled', -1.8), 'sbed', 'Not a fourth time', push([QX - .2, G0 + 2.2, QZ - 2.4], [QX - 2.6, G0 + .8, QZ - 2.2], 36, .2), { focus: QI }),
  shot(X('n-no-help', -.4), 'sbeacon', 'Not one soldier', mv([-18, G0 + 1.4, ROAD_Z + 1.5], [-22, G0 + 1.6, ROAD_Z + 1.5], [LX, TOWER_Y, LZ], [LX, TOWER_Y + 2, LZ], 40)),
  shot(Math.max(XE('k-help', .1), RAM_HITS[2] - .3), 'siege', 'The ram', fx([GX + 6, G0 + 1.4, 86], [GX, G0 + 2, 79], 40)),
  shot(BURST - .4, 'siege', 'The gate bursts', fx([GX + 4.5, G0 + 2.6, 66], [GX, G0 + 3, 78], 46)),
  shot(X('z-go', -.4), 'siege', 'Go!', fr(ZH, 2.4, 1.6, .1, 32), { focus: ZH }),
  shot(XE('z-go', .2), 'siege', 'The melee', mv([GX + 7, G0 + 2.8, 67.5], [GX + 6, G0 + 3.2, 66.5], [GX, G0 + 1.4, 75], [GX - 1, G0 + 1.4, 75], 44)),
  shot(LAST - .6, 'siege', 'The last stand', fr(ZH, 2.8, 2.0, .2, 36), { focus: ZH }),
  shot(X('n-zheng-fell', 2.2), 'siege', 'He fell', fx([GX + 3.2, G0 + 1.1, 73.2], [GX, G0 + .6, 74.4], 34), { focus: ZH }),
  // 14 · the fall
  shot(X('n-mount-li', -2.8), 'fall', 'Flight', track(K, [-3.4, .1, 2.8], [0, -.2, 0], 38), { focus: K }),
  shot(X('n-mount-li', 3.2), 'fall', 'Riders', mv([MX + 16, G0 + 4, MZ + 10], [MX + 12, G0 + 3, MZ + 8], [MX + 2, G0 + 1, MZ - 1], [MX + 2, G0 + 1, MZ - 1], 44)),
  shot(X('k-why', -.6), 'fall', 'Why did no one come', fr(K, 1.6, .3, .05, 28), { focus: K }),
  shot(CROWN_FALL - .2, 'fall', 'The crown in the mud', fx([MX - .3, G0 + 1.0, MZ + 1.3], [MX + .6, G0 - .1, MZ - .2], 32)),
  // 15 · the east
  shot(X('n-ruins', -2.4), 'east', 'Haojing in ruins', mv([GX + 40, G0 + 30, 140], [GX + 30, G0 + 24, 120], [GX, G0 + 4, 40], [GX, G0 + 6, 30], 44)),
  shot(X('n-trust', -.4), 'east', 'The lords look on', mv([TX + 12, TU + 2, TZ + 8], [TX + 11, TU + 2.2, TZ + 7], [TX + 4.6, TU + 1.7, TZ + 4], [TX + 4.6, TU + 1.8, TZ + 4], 34), { focus: JIN }),
  shot(X('jin-fist', -.3), 'east', 'He can\'t protect himself', fr(JIN, 1.8, .4, .05, 28), { focus: JIN }),
  shot(X('qin-fist', -.3), 'east', 'The biggest fist', fr(QIN, 1.7, -.4, .05, 26), { focus: QIN }),
  shot(X('n-age', -.4), 'east', 'An age of war', mv([TX + 4, TU + 2.4, TZ + 6], [TX + 30, TU + 26, TZ + 50], [TX + 30, TU, TZ + 50], [GX, G0, 40], 40, 50)),
];
shots.sort((a, b) => a.at - b.at);
// Coverage (film/guides/WAR_ANIMATION.md, "Cut often"): a held shot on one actor longer than 5.5 s is cut into angles, a
// close-up from the other side, then a wider three-quarter view, so no shot on a face runs much past three seconds
{ const extra = [];
  shots.forEach((sh, i) => {
    const c = sh.cam.cover, end = shots[i + 1]?.at ?? story.duration, d = end - sh.at; if (!c || d < 5.5) return;
    const s = Math.sign(c.side || 1), n = d > 9 ? 3 : 2; if (/last stand/.test(sh.name)) return;
    const alts = [fr(c.a, Math.max(1.5, c.dist * .78), .3 * s, 0, 28), fr(c.a, Math.max(2.8, c.dist * 1.5), 1.5 * s, .35, 38)];
    for (let k = 1; k < n; k++) extra.push(shot(sh.at + d * k / n, sh.scene, `${sh.name} (${k === 1 ? 'close' : 'wide'})`, alts[k - 1], sh.lens));
  });
  shots.push(...extra); shots.sort((a, b) => a.at - b.at); }
// dissolves between scenes and on the long jumps of time
for (const s of shots) if (['Mount Li', 'The garden', 'Mount Li at night', 'The Lord of Qi asleep', 'Dawn at Mount Li', 'The Marquis of Shen', 'Haojing in ruins', 'The lords look on', 'Again'].includes(s.name)) s.dissolve = 1.0;
/** The camera shakes with the ram, the gate and the heavy blows. */
const SHAKES = [...RAM_HITS.map(t => [t, .1]), [BURST, .25], ...CLASHES.filter(c => c.hit).map(c => [c.t, .05])];
const shaken = cam => (t, k) => { const c = cam(t, k); c.pos.lerp(c.look, Math.min(.08, .5 / Math.max(1, c.pos.distanceTo(c.look))) * k); let a = 0; for (const [t0, s] of SHAKES) { const d = t - t0; if (d >= 0 && d < 1) a += s * Math.exp(-d * 6); } if (a > .002) { const n = v(Math.sin(t * 61.3) + Math.sin(t * 23.1), .7 * (Math.sin(t * 47.9 + 1.3) + Math.sin(t * 17.3)), Math.sin(t * 53.1 + 2.1) + Math.sin(t * 29.7)).multiplyScalar(a * .5); c.pos.add(n); c.look.add(n.multiplyScalar(.4)); } return c; };
for (const sh of shots) sh.cam = shaken(keyed(sh.cam));

// ------------------------------------------------------------------ arrows: volleys on real arcs (g = 9.8)
const VOLLEYS = [];
{ let s = 5; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  // the wall's archers shoot down into the charge; the Quanrong archers shoot up at the wall
  for (let k = 0; k < 7; k++) for (let i = 0; i < 18; i++) { const t0 = VOLLEY - 1.2 + k * 1.6 + rnd() * .3, x = GX - 12 + rnd() * 24; VOLLEYS.push({ t0, from: [x, WALL_TOP + 1.6, 77], to: [x + (rnd() - .5) * 8, G0, 92 + rnd() * 22], flight: 1.3 + rnd() * .5 }); }
  for (let k = 0; k < 5; k++) for (let i = 0; i < 10; i++) { const t0 = VOLLEY + .4 + k * 1.9 + rnd() * .4, x = GX - 12 + rnd() * 24; VOLLEYS.push({ t0, from: [x, G0 + 1.6, 100 + rnd() * 8], to: [x + (rnd() - .5) * 4, WALL_TOP + .2 + rnd() * 1.2, 77.5 + rnd() * 2], flight: 1.4 + rnd() * .4 }); }
}
function drawArrows(t, sceneName) {
  if (sceneName !== 'siege') return;
  let n = 0;
  for (const a of VOLLEYS) {
    const u = t - a.t0; if (u < 0 || n >= ARROW_N) continue;
    const T0 = a.flight, k = Math.min(u, T0), vx = (a.to[0] - a.from[0]) / T0, vz = (a.to[2] - a.from[2]) / T0, vy = (a.to[1] - a.from[1] + 4.9 * T0 * T0) / T0;
    _p.set(a.from[0] + vx * k, a.from[1] + vy * k - 4.9 * k * k, a.from[2] + vz * k);
    _d.set(vx, vy - 9.8 * k, vz).normalize(); _q.setFromUnitVectors(Z, _d);
    if (u > T0) _p.addScaledVector(_d, .25); // stuck in the ground, a quarter of its length in
    _m.compose(_p, _q, _s); arrowMesh.setMatrixAt(n, _m);
    _p.addScaledVector(_d, -.36); _m.compose(_p, _q, _s); fletch.setMatrixAt(n, _m); n++;
  }
  arrowMesh.count = fletch.count = n; arrowMesh.instanceMatrix.needsUpdate = fletch.instanceMatrix.needsUpdate = true;
}

// ------------------------------------------------------------------ the far armies: an instanced crowd of small figures
const CROWD_N = 260;
const crowdParts = [[.46, .66, .26, 1.08], [.42, .42, .42, 1.62], [.2, .7, .2, .35], [.2, .7, .2, .35]].map(([w, h, d]) => new T.InstancedMesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ roughness: .9 }), CROWD_N));
const crowdWeapon = new T.InstancedMesh(new T.BoxGeometry(.05, 1.6, .05), new T.MeshStandardMaterial({ color: 0x5a3a1e }), CROWD_N);
for (const m of [...crowdParts, crowdWeapon]) { m.castShadow = true; m.frustumCulled = false; scene.add(m); }
const RONG_COLS = [0x6a4a2a, 0x5a3a1e, 0x7a5232, 0x4a3e34], ZHOU_COLS = [0x5a1a16, 0x7a2a20];
{ const c = new T.Color(); for (let i = 0; i < CROWD_N; i++) { c.setHex(RONG_COLS[i % 4]); crowdParts[0].setColorAt(i, c); c.setHex(0xb07a52); crowdParts[1].setColorAt(i, c); c.setHex(0x4a3a28); crowdParts[2].setColorAt(i, c); crowdParts[3].setColorAt(i, c); } }
const crowdHide = () => { for (const m of [...crowdParts, crowdWeapon]) m.count = 0; };
const _e = new T.Euler();
function drawCrowd(t, sceneName) {
  crowdHide();
  let list = null;
  if (sceneName === 'siege' && t < BURST + 3) list = i => { const lane = (i % 40) - 20, row = Math.floor(i / 40), x = GX + lane * 1.5 + ((row % 2) * .7), z0 = 132 + row * 3.4, z1 = 92 + row * 2.2 + (i % 3); const k = clamp((t - CHARGE - row * .35 - (i % 5) * .1) / 9); return { x, z: lerp(z0, z1, ease(k)), run: k > 0 && k < 1, yaw: N, seed: i }; };
  if (sceneName === 'betrayal' && t > X('n-alliance', -.6)) list = i => { const a = (i * 2.399) % (Math.PI * 2), r = 12 + (i % 9) * 1.8; return { x: -90 + Math.cos(a) * r, z: 62 + Math.sin(a) * r * .7, run: false, yaw: yawTo(Math.cos(a) * r, Math.sin(a) * r, 0, 0), seed: i, raise: t > X('rong-charge', .2) }; };
  if (!list) return;
  const n = sceneName === 'siege' ? CROWD_N : 140;
  for (let i = 0; i < n; i++) {
    const p = list(i), ph = t * (p.run ? 9 : 0) + p.seed, y0 = G(p.x, p.z), bob = p.run ? Math.abs(Math.sin(ph)) * .1 : 0, sw = p.run ? Math.sin(ph) * .7 : 0;
    _q.setFromEuler(_e.set(p.run ? -.25 : 0, p.yaw, 0, 'YXZ'));
    _p.set(p.x, y0 + 1.08 + bob, p.z); _m.compose(_p, _q, _s); crowdParts[0].setMatrixAt(i, _m);
    _p.set(p.x, y0 + 1.66 + bob, p.z); _m.compose(_p, _q, _s); crowdParts[1].setMatrixAt(i, _m);
    for (const [j, s] of [[2, -1], [3, 1]]) { const r = v(Math.cos(p.yaw) * .12 * s, 0, -Math.sin(p.yaw) * .12 * s); _q.setFromEuler(_e.set(sw * s, p.yaw, 0, 'YXZ')); _p.set(p.x + r.x, y0 + .36 + bob, p.z + r.z); _m.compose(_p, _q, _s); crowdParts[j].setMatrixAt(i, _m); }
    _q.setFromEuler(_e.set(p.raise ? 0 : -.6, p.yaw, 0, 'YXZ')); _p.set(p.x + Math.cos(p.yaw) * .32, y0 + (p.raise ? 2.2 : 1.4) + bob, p.z - Math.sin(p.yaw) * .32); _m.compose(_p, _q, _s); crowdWeapon.setMatrixAt(i, _m);
  }
  for (const m of [...crowdParts, crowdWeapon]) { m.count = n; m.instanceMatrix.needsUpdate = true; }
}

// ------------------------------------------------------------------ embers: sparks drifting up from the burning city
const EMBER_N = 160, embers = new T.InstancedMesh(new T.BoxGeometry(.07, .07, .07), new T.MeshBasicMaterial({ color: new T.Color(3, 1.4, .4), transparent: true, opacity: .85, depthWrite: false, blending: T.AdditiveBlending }), EMBER_N);
embers.frustumCulled = false; scene.add(embers);
function drawEmbers(t, sceneName) {
  embers.count = 0;
  const on = sceneName === 'siege' && t > X('n-walls', 6) || sceneName === 'east' && t < X('n-trust', -.4); if (!on) return;
  for (let i = 0; i < EMBER_N; i++) {
    const r1 = (i * 0.6180339) % 1, r2 = (i * 0.4142135) % 1, life = 3 + r2 * 3, u = ((t + i * .37) % life) / life;
    _p.set(GX - 26 + r1 * 52 + Math.sin(t * .8 + i) * 1.2 + u * 3, G0 + 1 + u * 16, 50 + r2 * 40 + Math.cos(t * .6 + i) * 1.2);
    _q.identity(); _s.setScalar(1 - u * .6); _m.compose(_p, _q, _s); embers.setMatrixAt(i, _m);
  }
  _s.setScalar(1); embers.count = EMBER_N; embers.instanceMatrix.needsUpdate = true;
}

// ------------------------------------------------------------------ the directors, by scene
const directors = { empire: directEmpire, court: directCourt, border: directBorder, palace: directPalace, scheme: directScheme, beacon: directBeacon, tents: directTents, march: directMarch, prank: directPrank, again: directAgain, betrayal: directBetrayal, siege: directSiege, sbeacon: directSiegeBeacon, sbed: directSiegeBed, fall: directFall, east: directEast };
// every frame: the scene's actors, its arrows and crowds, the flashes of the clashes
let lastScene = null;
const HEAVY = [...RAM_HITS, BURST, ...CLASHES.filter(c => c.hit).map(c => c.t)].sort((a, b) => a - b);
/** Hit-stop (the reference's heavy blows): the bodies hold still for two frames at a heavy impact, then snap on. */
const hitstop = t => { for (const h of HEAVY) if (t >= h && t < h + .066) return h; return t; };
const wrapped = Object.fromEntries(Object.entries(directors).map(([name, fn]) => [name, t => {
  fn(t); drawArrows(t, name); drawCrowd(t, name); drawEmbers(t, name); lastScene = name;
  const clash = name === 'siege' && CLASHES.find(c => t >= c.t && t < c.t + .25);
  if (clash) { flashLight.position.set(...clash.at); flashLight.intensity = 30 * (1 - (t - clash.t) / .25); }
  const hit = RAM_HITS.find(h => t >= h && t < h + .6);
  if (name === 'siege' && hit !== undefined) { ring.visible = true; ring.position.set(GX, G0 + .08, 79.4); ring.scale.setScalar(.6 + (t - hit) * 9); ring.material.opacity = .6 * (1 - (t - hit) / .6); }
}]));

// ------------------------------------------------------------------ physics: debris that falls and stays (cineBake.js)
let physics = null;
if (query.get('physics') !== 'off') {
  physics = createBake({ from: X('n-montage', 1), duration: story.duration, rate: 60 });
  const WOOD = [0x4a2a14, 0x5a3a1e, 0x6b4a2c], MUD = [0x4a3622, 0x3a2a18, 0x5a4430], WATERC = [0x9ad0f0, 0xd8f0ff], DUST = [0xb8a888, 0x9a8a6a], SPARK = [0xffd080, 0xffa040];
  const events = [
    { t: X('n-montage', 2.2), at: [55, G0 - .6, 2.5], count: 26, speed: [2, 4.5], spread: .35, size: [.06, .12], colors: WATERC, life: 1.2, seed: 3 },
    { t: QI_FALL + .25, at: [MX, G0 - .3, MZ - .3], count: 30, speed: [1.5, 4], spread: .4, size: [.06, .14], colors: MUD, life: 6, seed: 5 },
    ...[0, 1, 2].map(i => ({ t: ARRIVE + i * .5, at: [-16 + i * 7 + 3, G0 + .1, ROAD_Z + (i - 1) * 2.6], count: 12, speed: [1, 2.5], dir: [1, .6, 0], spread: .6, size: [.1, .2], colors: DUST, life: 1.4, seed: 9 + i })),
    ...RAM_HITS.map((h, i) => ({ t: h, at: [GX, G0 + 1.6, 78.2], count: 10, speed: [2, 5], dir: [0, .4, 1], spread: .5, size: [.05, .14], colors: WOOD, life: 8, seed: 20 + i })),
    { t: BURST, at: [GX, G0 + 2.4, 77.8], count: 40, speed: [3, 8], dir: [0, .3, -1], spread: .6, size: [.06, .3], shape: [.4, .4, 1.4], colors: WOOD, life: 20, seed: 31 },
    ...CLASHES.map((c, i) => ({ t: c.t, at: c.at, count: 6, speed: [2, 5], spread: .9, size: [.03, .06], colors: SPARK, life: .5, seed: 50 + i })),
  ];
  const chips = physics.debris({ ground: G, restitution: .3, friction: .55, events: events.filter(e => !e.colors.includes(0xffd080)) });
  chips.mesh.material = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .85 });
  const sparks = physics.debris({ ground: G, restitution: .4, friction: .3, events: events.filter(e => e.colors.includes(0xffd080)) });
  sparks.mesh.material = new T.MeshBasicMaterial({ color: new T.Color(4, 3, 1.6) }); sparks.mesh.castShadow = sparks.mesh.receiveShadow = false;
}

// ------------------------------------------------------------------ the overlay: impact flashes, and the map of the new age
const STATES = [['秦', .2, .46, '#1a1a20'], ['晋', .45, .3, '#8a1e1a'], ['齐', .78, .3, '#2a4a8a'], ['燕', .66, .12, '#4a6a3a'], ['楚', .52, .72, '#7a3a8a'], ['郑', .52, .48, '#2e5a3a'], ['宋', .64, .5, '#9a6a2a'], ['鲁', .72, .42, '#5a7a9a'], ['卫', .6, .38, '#8a8a3a'], ['吴', .78, .7, '#2a7a6a']];
function overlay(ink, t) {
  // the burst of the gate: a white flash
  const d = t - BURST; if (d > 0 && d < .4) { ink.fillStyle = `rgba(255,236,200,${.35 * (1 - d / .4)})`; ink.fillRect(0, 0, 1280, 720); }
  // the map (n-ruins … n-trust): a parchment map, the capital moving east, the states rising round it
  const m0 = X('n-ruins', 2.2), m1 = X('n-trust', -.6);
  if (t > m0 - .6 && t < m1 + .6) {
    const a = Math.min(clamp((t - m0 + .6) / .6), 1 - clamp((t - m1) / .6));
    ink.save(); ink.globalAlpha = a;
    const x0 = 250, y0 = 80, w = 780, h = 520;
    ink.fillStyle = '#e8d8b0'; ink.fillRect(x0, y0, w, h); ink.strokeStyle = '#6a4a2a'; ink.lineWidth = 6; ink.strokeRect(x0 + 8, y0 + 8, w - 16, h - 16);
    ink.strokeStyle = 'rgba(90,120,170,.8)'; ink.lineWidth = 7; ink.beginPath(); ink.moveTo(x0 + .1 * w, y0 + .55 * h); ink.bezierCurveTo(x0 + .4 * w, y0 + .2 * h, x0 + .6 * w, y0 + .7 * h, x0 + .92 * w, y0 + .4 * h); ink.stroke(); // the Yellow River
    ink.beginPath(); ink.moveTo(x0 + .2 * w, y0 + .82 * h); ink.bezierCurveTo(x0 + .5 * w, y0 + .7 * h, x0 + .7 * w, y0 + .95 * h, x0 + .95 * w, y0 + .78 * h); ink.stroke(); // the Yangtze
    const u = clamp((t - m0 - .8) / 2.4), hx = x0 + .3 * w, hy = y0 + .45 * h, lx2 = x0 + .5 * w, ly2 = y0 + .44 * h;
    ink.font = '600 26px "Microsoft YaHei", serif'; ink.textAlign = 'center'; ink.textBaseline = 'middle';
    ink.fillStyle = `rgba(120,30,20,${1 - u * .7})`; ink.fillText('镐京', hx, hy - 30); ink.beginPath(); ink.arc(hx, hy, 9, 0, Math.PI * 2); ink.fill();
    if (u > 0) { ink.strokeStyle = '#8a1a14'; ink.lineWidth = 5; ink.setLineDash([14, 10]); ink.beginPath(); ink.moveTo(hx, hy); ink.lineTo(lerp(hx, lx2, u), lerp(hy, ly2, u)); ink.stroke(); ink.setLineDash([]); }
    if (u >= 1) { ink.fillStyle = '#8a1a14'; ink.fillText('洛邑', lx2, ly2 - 30); ink.beginPath(); ink.arc(lx2, ly2, 9, 0, Math.PI * 2); ink.fill(); }
    STATES.forEach(([name, sx, sy, c], i) => { const k = clamp((t - m0 - 3.2 - i * .25) / .5); if (k <= 0) return; ink.globalAlpha = a * k; ink.fillStyle = c; ink.beginPath(); ink.arc(x0 + sx * w, y0 + sy * h, 30 * k + 6 * Math.sin(t * 3 + i) * k * .2, 0, Math.PI * 2); ink.fill(); ink.fillStyle = '#f6ecd0'; ink.font = '700 30px "Microsoft YaHei", serif'; ink.fillText(name, x0 + sx * w, y0 + sy * h + 1); });
    ink.restore();
  }
}
const grade = name => ({ night: 'saturate(.95) brightness(1.02)', fall: 'saturate(.8) contrast(1.06)', east: 'saturate(.75) sepia(.12)', siege: 'saturate(1.12) contrast(1.05)', sbeacon: 'saturate(.95)', beacon: 'saturate(1.05)' })[name] ?? 'saturate(1.08)';

// ------------------------------------------------------------------ the soundtrack: voices, an original score, the sounds of war
async function soundtrack() {
  const SR = 48000, BASE = import.meta.env?.BASE_URL ?? '/', ctx = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR);
  const master = ctx.createDynamicsCompressor(); master.threshold.value = -14; master.ratio.value = 3; master.connect(ctx.destination);
  const ir = ctx.createBuffer(2, SR * 2.4, SR); let seed = 3; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (rnd() * 2 - 1) * Math.exp(-i / SR * 2.6); }
  const verb = ctx.createConvolver(); verb.buffer = ir; const verbOut = ctx.createGain(); verbOut.gain.value = .45; verb.connect(verbOut).connect(master);
  const report = [];
  for (const line of story.lines) {
    if (!line.voiced) continue;
    const res = await fetch(`${BASE}cinema-war1/audio/${line.id}.wav`); if (!res.ok) continue;
    const src = ctx.createBufferSource(); src.buffer = await ctx.decodeAudioData(await res.arrayBuffer());
    const g = ctx.createGain(); g.gain.value = 1; src.connect(g).connect(master);
    const send = ctx.createGain(); send.gain.value = ['court', 'scheme'].includes(line.scene) ? .25 : line.face ? .05 : .03; g.connect(send).connect(verb);
    src.start(line.start); report.push({ id: line.id, start: line.start, duration: +src.buffer.duration.toFixed(3) });
  }
  const sfx = ctx.createGain(); sfx.gain.value = .5; sfx.connect(master); const sfxVerb = ctx.createGain(); sfxVerb.gain.value = .25; sfx.connect(sfxVerb).connect(verb);
  const noise = ctx.createBuffer(1, SR * 3, SR); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; }
  const burst = (t0, len, f0, f1, gain, type = 'lowpass', q = .7, out = sfx) => {
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise; n.loop = true; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + len);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + Math.min(.03, len / 4)); g.gain.exponentialRampToValueAtTime(.0001, t0 + len);
    n.connect(f).connect(g).connect(out); n.start(t0); n.stop(t0 + len + .05);
  };
  const tone = (t0, f0, f1, len, gain, type = 'sine', out = sfx) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + len);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + .008); g.gain.exponentialRampToValueAtTime(.0001, t0 + len);
    o.connect(g).connect(out); o.start(t0); o.stop(t0 + len + .05);
  };
  const drum = (t0, big = 1) => { tone(t0, 95 * big, 42, .5, .5 * big); burst(t0, .12, 1600, 200, .12 * big); };
  const gong = (t0, g = .3) => { for (const [f, k] of [[110, 1], [167, .6], [231, .4], [297, .3]]) tone(t0, f, f * .985, 4.5, g * k, 'sine'); burst(t0, 1.4, 3000, 400, g * .3, 'bandpass', 1.2); };
  const clang = (t0, g = .3) => { for (const f of [1840, 2610, 3920]) tone(t0, f, f * .97, .45, g * .3, 'triangle'); burst(t0, .1, 8000, 2000, g * .4, 'highpass'); };
  // the score: a pentatonic plucked melody (a zither-like pluck) for the court and the garden; war drums for the march
  // and the siege; a gong at the title and at the fall
  const music = ctx.createGain(); music.gain.value = .16; music.connect(master); music.connect(verb);
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21]; // gong mode on D
  const pluck = (t0, semis, gain = .5, len = 1.6) => { const f = 146.83 * 2 ** (semis / 12); tone(t0, f, f * .996, len, gain, 'triangle', music); tone(t0, f * 2, f * 2 * .996, len * .5, gain * .25, 'sine', music); };
  const melody = (t0, t1, bar = 2.4, root = 0) => { let i = 0; for (let tb = t0; tb < t1; tb += bar / 4, i++) { const n = PENTA[(i * 3 + Math.floor(i / 4) * 2 + root) % PENTA.length]; if (i % 8 !== 7) pluck(tb, n, i % 4 === 0 ? .55 : .35); if (i % 4 === 0) pluck(tb, PENTA[(i / 4) % 3] - 12, .4, 2.4); } };
  gong(.6, .35);
  melody(1.5, X('n-tribute', -1)); melody(X('n-tribute', -1), X('k-one-heart', 4), 2.0, 2);
  melody(X('n-different', -1.5), X('b-not-funny', -.5), 1.8, 4);
  for (const t0 of [X('b-not-funny', -.1)]) pluck(t0, -12, .7, 2.5);
  melody(X('n-nobody', 4), X('jin-angry', 3), 1.6, 1);
  for (let tb = X('n-lit', -1), i = 0; tb < X('n-spread', 4); tb += .5, i++) if (i % 4 !== 3) drum(tb, i % 4 === 0 ? 1 : .6);
  for (let tb = MARCH_T0, i = 0; tb < ARRIVE; tb += .42, i++) { drum(tb, i % 4 === 0 ? 1 : .5); if (i % 2) burst(tb, .08, 900, 300, .1); } // drums, and hooves
  for (let tb = X('n-alliance', 1), i = 0; tb < X('n-zheng-fell', 4); tb += .45, i++) if (i % 8 !== 7) drum(tb, i % 4 === 0 ? 1.2 : .6);
  gong(X('n-zhou', -.4), .25); gong(X('n-lit', -.6), .3); gong(CROWN_FALL, .4); gong(X('n-age', -.5), .35);
  // sounds: the fire, the splash, the mud, the laugh's sting, the gallop, arrows, the ram, clashes, the crowd's roar
  burst(LIT, 2.2, 400, 2400, .35, 'bandpass', .8);
  burst(X('n-montage', 2.2), .8, 3000, 500, .3); burst(QI_FALL + .25, .6, 900, 200, .4);
  for (const v0 of VOLLEYS.filter((_, i) => i % 6 === 0)) burst(v0.t0, .5, 2000, 5000, .05, 'bandpass', 2);
  for (const h of RAM_HITS) { tone(h, 70, 35, .7, .7); burst(h, .5, 1200, 150, .5); }
  tone(BURST, 60, 28, 1.6, .8); burst(BURST, 1.8, 2500, 150, .6);
  for (const c of CLASHES) clang(c.t, c.hit ? .25 : .4);
  burst(CHARGE, 9, 300, 900, .25, 'bandpass', .5); burst(X('rong-charge', .4), 3, 300, 800, .3, 'bandpass', .5);
  for (let tb = CHARGE, i = 0; tb < CHARGE + 6; tb += .27, i++) burst(tb, .06, 800, 200, .06);
  return { buffer: await ctx.startRendering(), report: { voiced: report.length, of: story.lines.length, lines: report } };
}

await D.mount({ shots, directors: wrapped, reset, light, grade, physics, overlay, soundtrack, wavBase64: (await import('./claudeSound.js')).wavBase64 });

// key frames for review
window.pilot.keyframes = [
  ['01-title', 3, 'Title'], ['02-court', X('qi-fish', 2.6), 'Qi and the great fish'], ['03-keeper', X('keeper-twenty', 1), 'The keeper'], ['04-garden', X('n-lazy', 1), 'The lazy king'],
  ['05-baosi', X('n-never-laughed', 1), 'Bao Si never laughs'], ['06-dance', X('n-montage', 6), 'The king dances'], ['07-scheme', X('g-light', 2), 'Guo\'s plan'], ['08-fire', LIT + 1, 'The fire is lit'],
  ['09-chain', X('n-spread', 2.5), 'The chain of fires'], ['10-shoes', X('qi-shoes', 1.5), 'Where are my shoes?'], ['11-march', X('n-night-ride', 2), 'The night march'], ['12-where', X('qi-where', 1), 'Where is the enemy?'],
  ['13-mud', QI_FALL + .6, 'Into the mud'], ['14-laugh', X('b-laugh', .5), 'She laughs'], ['15-donkey', X('qi-done', .5), 'I\'m done'], ['16-alliance', X('rong-charge', .6), 'Charge!'],
  ['17-charge', X('n-walls', 1), 'The charge'], ['18-arrows', VOLLEY + 1.4, 'Arrows like rain'], ['19-gate', BURST + .3, 'The gate bursts'], ['20-stand', LAST + .8, 'The last stand'],
  ['21-fall', X('k-why', .5), 'Why did no one come'], ['22-map', X('n-ruins', 5.5), 'The capital moves east'], ['23-lords', X('qin-fist', 1), 'The biggest fist'],
].map(([id, t, title]) => ({ id, t: +t.toFixed(2), title }));
window.pilot.debug = { stage, cast, hillPairs };
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.where = () => JSON.stringify({ camera: stage.camera.position.toArray().map(v => +v.toFixed(2)), actors: Object.fromEntries(cast.filter(a => a.visible).map(a => [a.name, a.position.toArray().map(v => +v.toFixed(2))])) });

// ------------------------------------------------------------------ the checks (film/scripts/check-film-*.mjs)
const cam = stage.camera, seen = o => onScreen(cam, o), anySeen = list => list.some(seen);
const SHOWS = {
  'qi-fish': [['the great fish', () => seen(fish)]],
  'n-signal': [['beacon towers on the hills', () => true]],
  'n-montage': [['the acrobats', () => anySeen(acrobats)], ['the guqin', () => seen(qin7)], ['the king dancing', t => t > X('n-montage', 5) && seen(K)]],
  'keeper-finally': [['the fire lit', t => t > LIT && seen(BEACON)]],
  'n-spread': [['fires spreading over the land', () => FAR.some(f => f.visible && seen(f)) || HILL_BEACONS.some(seen)]],
  'n-night-ride': [['chariots on the road at night', () => CHARIOTS.some(seen)]],
  'n-chaos': [['Qi falls into the mud', t => t > QI_FALL && seen(QI)]],
  'b-laugh': [['Bao Si laughing', () => seen(B)]],
  'n-fewer': [['fewer chariots', () => CHARIOTS.some(seen)], ['only one lord', t => t > AGAIN3 && seen(QI)]],
  'n-walls': [['the Quanrong army charging', () => anySeen(warriors) || crowdParts[0].count > 0], ['arrows in the air', () => arrowMesh.count > 0]],
  'z-go': [['the gate burst open', t => t > BURST && seen(leaves)]],
  'n-zheng-fell': [['the Duke fighting', () => seen(ZH)]],
  'n-mount-li': [['the king fleeing', () => seen(K)], ['riders', () => anySeen(steeds)]],
};
window.pilot.checkStory = (o = {}) => claimChecker({ claims: SHOWS, lines: story.lines, render: t => window.pilot.renderFrame(t), ...o });
window.pilot.stillness = (o = {}) => stillness({ lines: story.lines, render: t => window.pilot.renderFrame(t), cast, camera: cam, ...o });
window.pilot.storySheets = (o = {}) => storySheets({ lines: story.lines, capture: t => window.pilot.capture(t), ...o });
const SOLID_PROPS = [{ name: 'the gate', obj: leaves, while: t => t < BURST }, { name: 'the throne', obj: throne }, { name: 'the couch', obj: couch }, { name: 'Qi\'s bed', obj: qiBed }];
window.pilot.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12 } = {}) => {
  const found = [], A = new T.Box3(), M = new T.Box3(), P = new T.Vector3();
  const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
  const solid = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !PASS_LIGHT.has(id); };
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
      for (const fx2 of [.3, .5, .7]) for (const fy of [.3, .55, .8]) for (const fz of [.3, .5, .7]) { const x = lo.x + (hi.x - lo.x) * fx2, y = lo.y + h * fy, z = lo.z + (hi.z - lo.z) * fz; if (!inBlock && solid(x, y, z)) inBlock = [x, y, z].map(Math.floor); }
      if (inBlock) found.push([a.name, 'a block', t, inBlock]);
    }
    if (Math.round(t / step) % 24 === 0) await new Promise(r => setTimeout(r, 0));
  }
  const out = [];
  for (const [what, through, t, atp] of found) { const last = out.findLast(o => o.what === what && o.through.startsWith(through)); if (last && t - last.to <= step * 1.5) last.to = t; else out.push({ what, through: atp ? `${through} at ${atp}` : through, from: t, to: t }); }
  return out.sort((a, b) => a.from - b.from);
};
window.pilot.checkShots = async () => {
  const out = [], ray = new T.Raycaster(), P = new T.Vector3(), D3 = new T.Vector3();
  const solid = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !PASS_LIGHT.has(id); };
  const things = [...cast, ...PROPS];
  const voxelHit = (o, d, far) => { for (let s = .05; s < far; s += .05) if (solid(o.x + d.x * s, o.y + d.y * s, o.z + d.z * s)) return s; return Infinity; };
  const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
  const owner = o => { while (o && !cast.includes(o)) o = o.parent; return o; };
  const layoutShots = shots.map((s, i) => ({ ...s, end: shots[i + 1]?.at ?? story.duration }));
  for (const sh of layoutShots) {
    for (const k of [.08, .3, .5, .7, .92]) {
      const t = +(sh.at + (sh.end - sh.at) * k).toFixed(2);
      window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
      const o = cam.position;
      if (solid(o.x, o.y, o.z)) { out.push({ shot: sh.name, t, problem: 'the lens is inside a block' }); continue; }
      let near = 0; const who = new Map();
      for (let gx = 0; gx < 11; gx++) for (let gy = 0; gy < 7; gy++) {
        ray.setFromCamera(new T.Vector2(-1 + (gx + .5) / 5.5, -1 + (gy + .5) / 3.5), cam); ray.far = 1.5;
        const h = ray.intersectObjects(things, true).find(x => shown(x.object) && !x.object.isPoints && !x.object.material?.transparent);
        const vv = voxelHit(ray.ray.origin, ray.ray.direction, 1.5);
        if (h || vv < 1.5) { near++; const name = h && h.distance < vv ? (owner(h.object)?.name ?? 'a prop') : 'a block'; who.set(name, (who.get(name) ?? 0) + 1); }
      }
      if (near / 77 > .12) out.push({ shot: sh.name, t, problem: `${Math.round(near / 77 * 100)}% of the picture is covered within 1.5 m of the lens (${[...who].map(([n, c]) => n + ' ' + c).join(', ')})` });
      for (const a of cast) {
        if (!a.visible) continue;
        const p = a.position, mid = p.y + .9 * a.scale.y, g = a.userData.gait ?? {};
        if (solid(p.x, mid, p.z) && Math.abs(a.rotation.x) < .5) out.push({ shot: sh.name, t, problem: `${a.name} stands inside a block` });
        const flies = a.userData.airborne || g.ride || g.sit || g.lie || Math.abs(a.rotation.x) > .5;
        if (!flies && p.y - G(p.x, p.z) > .35) out.push({ shot: sh.name, t, problem: `${a.name} floats ${(p.y - G(p.x, p.z)).toFixed(1)} m above the ground` });
      }
      const line = story.lines.find(l => t >= l.start && t < l.start + (l.duration ?? l.est));
      const sp = line?.face && cast.find(a => a.name === line.face);
      if (sp?.visible) {
        const head = headPos(sp, P), ndc = head.clone().project(cam);
        if (Math.abs(ndc.x) > .95 || ndc.y < -.75 || ndc.y > .95 || ndc.z > 1) out.push({ shot: sh.name, t, problem: `${sp.name} speaks (${line.id}) out of the picture` });
        else {
          D3.subVectors(head, o); const dist = D3.length(); D3.normalize(); ray.set(o, D3); ray.far = dist;
          const h = ray.intersectObjects(things, true).find(x => owner(x.object) !== sp && shown(x.object) && !x.object.isPoints && !x.object.material?.transparent);
          const vv = voxelHit(o, D3, dist - .3);
          if (h && h.distance < dist - .3) out.push({ shot: sh.name, t, problem: `${sp.name} speaks (${line.id}) hidden behind ${owner(h.object)?.name ?? 'a prop'}` });
          else if (vv < dist - .3) out.push({ shot: sh.name, t, problem: `${sp.name} speaks (${line.id}) hidden behind a block` });
        }
      }
      await new Promise(r => setTimeout(r, 0));
    }
  }
  return out;
};
