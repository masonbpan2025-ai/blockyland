// The Age of Broken Blocks · Episode 1 · Ashes of the Oath: the film. The story and its reasons are in
// BROKEN_BLOCKS_STORY.md, the lines and timeline in brokenStory.js, the cast in brokenCast.js (bendy figures,
// ironFigure.js), the sets in brokenSets.js. Made in the craft of blocky war animation (film/guides/WAR_ANIMATION.md):
// short shots in action and long ones to look, low angles for power, faces whose one thick brow acts, armies that
// move in waves, arrows on real arcs, debris that falls and stays, beacons whose beams cross the sky.
import * as T from 'three';
import { BLOCKS } from '../blocks.js';
import { BROKEN_STORY as story, L, LEND } from './brokenStory.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook } from './claudeStage.js';
import { createDirector, v, S, N, E, Wd } from './claudeDirector.js';
import { facing, clamp, ease, lerp } from './claudeActors.js';
import { king, selene, glint, guard, bram, pell, herald, jester, maren, mordrek, courtier, pillager, ignis, vira, bogBender, florin, mariner, aaron, northman, george, tusker, piglin, warden, endWalker, voidlord, beast, slime, crown, torch, cup } from './brokenCast.js';
import { buildSets, SITES, G0, landHeight, fire, beam, flag, EMBLEMS, splitBanner, ship, boat, voidDoor, ram, gateLeaves, throne, couch, chest, bed, brazier } from './brokenSets.js';
import { part, glowBox } from './ironFigure.js';
import { createBake } from './cineBake.js';
import { route, timed } from './cineGait.js';
import { onScreen, claimChecker, storySheets, stillness } from './cineStory.js';

const query = new URLSearchParams(location.search);
const X = (id, k = 0) => L(id) + k, XE = (id, k = 0) => LEND(id) + k;

// ------------------------------------------------------------------ the stage and the sets
const stage = await createStage({ seed: 1066, chunks: 7, cine: true });
const { scene } = stage;
const { groundAt } = buildSets(stage);
const { lightSources } = meshWorld(stage, { lights: true, surfaces: query.get('surfaces') === 'off' ? false : { pbr: true } });
Object.assign(stage, addSkyAndHorizon(stage, [[0, -260, 0, 1, 18, 0x8a9a8a, 1], [270, 0, 1, 0, 16, 0x9aa69a, 3], [-270, 0, 1, 0, 16, 0x8a7a6a, 7], [0, 270, 0, -1, 18, 0x9aa69a, 5]]), { groundAt });
const G = (x, z) => groundAt(x, z);
// the far ranges, drawn with a shader whose colour is a live uniform (see warFilm.js: white hills at night otherwise)
const hillPairs = [];
for (const o of stage.mountains.children) {
  let p = hillPairs.find(p => p.orig === o.material);
  if (!p) { p = { orig: o.material, sh: new T.ShaderMaterial({ fog: false, uniforms: { color: { value: new T.Color() } }, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 color; void main(){ gl_FragColor = vec4(color, 1.); }' }) }; hillPairs.push(p); }
  o.material = p.sh;
}
const PASS_LIGHT = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'SHORT_GRASS', 'TALL_GRASS', 'POPPY', 'DANDELION', 'OAK_LEAVES', 'SPRUCE_LEAVES', 'CHERRY_LEAVES', 'MANGROVE_LEAVES', 'PINK_PETALS', 'LILY_PAD', 'WATER', 'LAVA', 'DARK_OAK_FENCE', 'OAK_FENCE', 'VINE', 'DEAD_BUSH', 'WHEAT', 'IRON_BARS', 'GLASS'].map(k => BLOCKS[k]).filter(Boolean));
const key = new T.PointLight(0xfff0e0, 0, 18, 1.6); key.position.set(.5, .6, .2); stage.camera.add(key); scene.add(stage.camera);
let keyBase = 0;
const keyed = cam => (t, k) => { const c = cam(t, k), d = c.pos.distanceTo(c.look); key.intensity = keyBase * Math.min(1, (d / 4.5) ** 2); return c; };
const POOL = Array.from({ length: 10 }, () => { const l = new T.PointLight(0xffb070, 0, 12, 2); scene.add(l); return l; });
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

// ------------------------------------------------------------------ props
const THRONE = throne(scene); THRONE.position.set(TH[0], DAIS_Y, TH[1] - .3); THRONE.rotation.y = Math.PI;
const COUCH = couch(scene); COUCH.position.set(CX, G0, CZ); COUCH.rotation.y = Math.PI;
const GOLD = chest(scene), EMERALDS = chest(scene, 0x2ee86a); EMERALDS.position.set(CX + 2.2, G0, CZ + .6); EMERALDS.rotation.y = -.5;
const BED = bed(scene); BED.position.set(VX - 2.5, G0, VZ - 1.5);
const SLIME = slime(scene, 1.1);
const ICE = part(scene, [.24, .24, .24], [0, 0, 0], { all: '#a8d0f0' }, { roughness: .1 }), PUDDLE = part(scene, [.5, .02, .4], [0, 0, 0], { all: '#7ab0e0' }, { roughness: .05 });
const GIFTCROWN = new T.Group(); scene.add(GIFTCROWN); crown(GIFTCROWN, 0, { gem: 0xff4040, w: .4 });
const FALLEN = new T.Group(); scene.add(FALLEN); crown(FALLEN, 0);
const SHOE = part(scene, [.23, .1, .27], [VX + 1.6, G0 + .05, VZ + 2.2], '#3a2a1e');
const CARROT = new T.Group(); part(CARROT, [.04, 1.3, .04], [0, .5, 0], '#6a4a2c'); part(CARROT, [.02, .5, .02], [0, 1.1, -.25], '#d8d0c0', null, [.9, 0, 0]); part(CARROT, [.08, .22, .08], [0, .9, -.45], '#e87a1a');
// the beacons: the Great Beacon on its peak, each realm's tower, and far ones on the edge of the world
const GREAT = beam(scene, [LX, PEAK_Y + 10, LZ], { color: 0xfff0c0, light: 22, width: .5 });
const TOWERS = { qin: [QIN.x, G0 + 17, -7.5], chu: [SITES.chu.tower[0] + .5, G0 + 14, SITES.chu.tower[1] + .5], jin: [10.5, G0 + 18, -83.5], yan: [96.5, G0 + 18, -71.5], qi: [114.5, G0 + 18, 26.5] };
const REALM_BEAMS = Object.fromEntries(Object.entries(TOWERS).map(([k, p]) => [k, beam(scene, p, { color: 0xfff0c0, light: 14 })]));
const FAR = [[160, -150], [240, -40], [250, 90], [170, 200], [40, 260], [-140, 230], [-250, 100], [-250, -60], [-170, -200], [10, -260]].map(([x, z]) => beam(scene, [x, 12, z], { color: 0xfff0c0, far: true, width: 1.4, height: 300 }));
const REALM_ORDER = ['jin', 'qin', 'yan', 'chu', 'qi'];
// fires: braziers by the throne, the realms' hearths, the burning Citadel
const BRAZIERS = [brazier(scene, [TH[0] - 5.5, G0 + 1, 5.5]), brazier(scene, [TH[0] + 5.5, G0 + 1, 5.5])];
const HEARTHS = [fire(scene, [QIN.x - 10, G0, 3], { size: 1.2, light: 16 }), fire(scene, [QIN.x + 10, G0, 3], { size: 1.2, light: 16 }), fire(scene, [JIN.x - 7, G0 + 1, -70], { size: .9 }), fire(scene, [YAN.x + 4, G0, -57], { size: 1 })];
const CITY_FIRES = [[16, 9, 30], [42, 9, 40], [2, 9, 48], [58, 9, 50], [20, 9, 62], [-1, 8, 32], [44, 8, 64], [22, 19, 77], [36, 19, 77], [29, 21, -6]].map(([x, y, z]) => fire(scene, [x, y, z], { size: 2.4, light: 18 }));
const gateFire = fire(scene, [GX, G0, 77], { size: 1.6, light: 20 });
const LEAVES = gateLeaves(scene, [GX, G0, 78.5]);
const RAM = ram(scene);
const DOOR = voidDoor(scene, [DX, G0 + 1, DZ], [7, 9]);
const SHIPS = [ship(scene), ship(scene), ship(scene)]; SHIPS[0].position.set(112, G0 - 1.6, 12.6); SHIPS[0].rotation.y = Math.PI / 2; SHIPS[1].position.set(112, G0 - 1.6, 51.6); SHIPS[1].rotation.y = Math.PI / 2;
const BOATS = [boat(scene), boat(scene)];
const JIN_BANNER = splitBanner(scene, [JIN.x, G0 + 2, -76.5], 9);
// banners of the realms and the crown
const FLAGS = [
  ...[[GX - 4.5, BAL_Z + .4], [GX + 4.5, BAL_Z + .4]].map(([x, z]) => flag(scene, [x, WALL_TOP, z], '#a01e1e', EMBLEMS.crown, 3.4)),
  ...[[TH[0] - 7.5, 3], [TH[0] + 7.5, 3]].map(([x, z]) => flag(scene, [x, G0, z], '#a01e1e', EMBLEMS.crown, 5.5)),
  ...[[QIN.x - 6, -3], [QIN.x + 6, -3]].map(([x, z]) => flag(scene, [x, QIN.wallY, z], '#8a1414', EMBLEMS.sun, 4)),
  flag(scene, [CHU.x + 4, CHU.y, CHU.z + 2.6], '#1a8a8a', EMBLEMS.wave, 4), flag(scene, [CHU.x - 10, CHU.y, CHU.z - 4], '#2a8a5a', EMBLEMS.wave, 4),
  flag(scene, [99, G0, 30], '#2a5ab0', EMBLEMS.anchor, 5), flag(scene, [VX + 6, G0, VZ - 3], '#2a5ab0', EMBLEMS.anchor, 4),
  flag(scene, [YAN.x - 5, YAN.y, YAN.z], '#4a5a6a', EMBLEMS.owl, 4), flag(scene, [YAN.x + 5, YAN.y, YAN.z], '#4a5a6a', EMBLEMS.owl, 4),
  flag(scene, [JIN.x - 6, G0, -70], '#5a2a7a', EMBLEMS.jin, 5), flag(scene, [JIN.x + 6, G0, -70], '#5a2a7a', EMBLEMS.jin, 5),
  flag(scene, [DX - 6, G0, DZ - 7], '#3a3638', EMBLEMS.ash, 4),
];
// the armies' standards, carried on the march and planted on the field
const STD = { qin: flag(scene, [0, 0, 0], '#8a1414', EMBLEMS.sun, 3.6), chu: flag(scene, [0, 0, 0], '#1a8a8a', EMBLEMS.wave, 3.6), qi: flag(scene, [0, 0, 0], '#2a5ab0', EMBLEMS.anchor, 3.6), yan: flag(scene, [0, 0, 0], '#4a5a6a', EMBLEMS.owl, 3.6), jin: flag(scene, [0, 0, 0], '#5a2a7a', EMBLEMS.jin, 3.6) };

// ------------------------------------------------------------------ the cast
const K = king(), SE = selene(), GL = glint(), BR = bram(), PE = pell(), HE = herald(), JE = jester(), MA = maren(), MO = mordrek();
const IG = ignis(), VI = vira(), FL = florin(), AA = aaron(), GE = george(), TU = tusker(), VL = voidlord();
const guards = Array.from({ length: 10 }, (_, i) => guard(i + 1, i < 7 ? 'spear' : 'bow'));
const courtiers = Array.from({ length: 6 }, (_, i) => courtier(i));
const pillagers = Array.from({ length: 7 }, (_, i) => pillager(i, i < 5 ? 'crossbow' : 'pike'));
const bogs = Array.from({ length: 5 }, (_, i) => bogBender(i, i < 3 ? 'bow' : 'trident'));
const mariners = Array.from({ length: 4 }, (_, i) => mariner(i));
const norths = Array.from({ length: 4 }, (_, i) => northman(i));
const wardens = Array.from({ length: 3 }, (_, i) => warden(i)), piglins = Array.from({ length: 3 }, (_, i) => piglin(i));
const enders = Array.from({ length: 10 }, (_, i) => endWalker(i + 1));
const RAV = [beast({ kind: 'ravager', name: 'ravager0' }), beast({ kind: 'ravager', name: 'ravager1', coat: '#4a4a50' })];
const FROGS = [beast({ kind: 'frog', name: 'frog0' }), beast({ kind: 'frog', name: 'frog1', coat: '#8a6a3a' })];
const WOLVES = Array.from({ length: 4 }, (_, i) => beast({ kind: 'wolf', name: `wolf${i}`, coat: ['#c8c4be', '#8a8680', '#e8e4de', '#6a6660'][i], scale: i === 0 ? 1.5 : 1.35 }));
const PIG = beast({ kind: 'pig', name: 'pig', scale: 1.2 }), HOG = beast({ kind: 'hoglin', name: 'hoglin' }), HORSE = beast({ kind: 'horse', name: 'horse', coat: '#e8e0d0' });
const cast = [K, SE, GL, BR, PE, HE, JE, MA, MO, IG, VI, FL, AA, GE, TU, VL, ...guards, ...courtiers, ...pillagers, ...bogs, ...mariners, ...norths, ...wardens, ...piglins, ...enders, ...RAV, ...FROGS, ...WOLVES, PIG, HOG, HORSE];
const messenger = guards[3];
FL.handL.add(CARROT); CARROT.rotation.x = -1.2; CARROT.visible = false;
const COCOA = [cup(SE.handR, '#f2ead8')]; COCOA[0].visible = false;
const torches = [...pillagers.slice(0, 4), ...norths.slice(0, 2), ...guards.slice(0, 3)].map(a => { const t = torch(a.handL); t.rotation.x = -.3; t.userData.light.distance = 14; return t; });

// ------------------------------------------------------------------ the director
const D = await createDirector({ story, stage, cast, audioDir: 'cinema-broken1', voiceScript: 'node scripts/narrate-claude.mjs broken-blocks-1 --tts=gemini' });
const { act, still, headPos } = D;
const at = (a, x, z, tx, tz, t, q = {}) => still(a, x, z, yawTo(x, z, tx, tz), t, q);
const routes = new Map();
const walk = (a, keys, o = {}) => { const k = a.name + JSON.stringify(keys) + JSON.stringify(o); let r = routes.get(k); if (!r) routes.set(k, r = route(keys, { leg: a, ...o })); return r; };
const go = (a, keys, t, q = {}) => { const w = walk(a, keys)(t); act(a, w, t, q); return w; };
/** A beast on a route, and its rider in the saddle (sitting astride, bouncing with it). */
function ride(h, rider, keys, t, q = {}, hq = {}) {
  const w = walk(h, keys)(t); act(h, w, t, { ...hq, y: hq.y ?? G(w.x, w.z) });
  if (rider) act(rider, { x: w.x, z: w.z, yaw: w.yaw, phase: 0, stride: 0 }, t, { sit: true, seat: h.userData.seatY, y: h.position.y, legLz: -.4, legRz: .4, ride: true, lean: .15 + .2 * (w.run ?? 0), ...q });
  return w;
}
const fwd = a => v(-Math.sin(a.rotation.y), 0, -Math.cos(a.rotation.y));
/** An End-Walker that blinks: it stands at each point from its time on; around each jump, purple motes and a squash. */
function blinker(a, pts, t, q = {}) {
  let i = 0; while (i < pts.length - 1 && t >= pts[i + 1][0]) i++;
  const [, x, z, y, yaw] = pts[i], near = pts.some(p => Math.abs(t - p[0]) < .3 && p !== pts[0]), d = Math.min(...pts.slice(1).map(p => Math.abs(t - p[0])), 9);
  still(a, x, z, yaw ?? S, t, { y: y ?? G(x, z), skid: near, squash: d < .15 ? 1 + (.15 - d) * 3 : 1, ...q });
  a.props.aura.visible = d < .35;
  if (a.props.aura.visible) a.props.aura.children.forEach((m, k) => { m.position.y = .3 + ((k * .37 + t * 2.2) % 1) * 2.6; });
}

// ------------------------------------------------------------------ the beats (times tied to the lines)
const LIT = X('pell-finally', 2.6), SPREAD = X('n-spread', -.6);
const ARRIVE = X('n-dawn', .6), FL_FALL = X('n-chaos', 5.4), SQUASH = X('n-chaos', 3.2);
const AGAIN1 = X('n-again', .2), AGAIN2 = X('n-fewer', -.2), AGAIN3 = X('n-fewer', 3.2);
const OPEN = X('n-door', 1.0), CHARGE = X('n-walls', -4.6), VOLLEY = X('n-walls', 1.2), RAM0 = X('k-help', -.4), BURST = X('b-go', -3.2), LAST = X('n-bram-fell', -3.6);
const SIEGE_LIT = X('pell-anyone', -.9), CROWN_FALL = XE('pell-taught', .4), CROWN_REST = [LX + 3.5, groundAt(LX + 3.5, LZ + 9.5) - .05, LZ + 9.5];
/** How the Great Beacon burns (0 … 1) at t: the joke, again and again, the siege, the fall. */
function greatBurn(t) {
  const on = (t0, t1, up = .8) => clamp((t - t0) / up) * (1 - clamp((t - t1) / 1.5));
  return Math.max(on(LIT, X('n-dawn', 3)), on(AGAIN1 - .3, X('n-queen', -1.5)), on(SIEGE_LIT, X('n-ruins', 2)));
}
/** A realm's tower answers the Great Beacon a little after it (in the order of REALM_ORDER). */
function towerBurn(t, i) {
  const chain = (t0, step) => clamp((t - t0 - i * step) / .4);
  const g = greatBurn(t);
  return Math.min(g, Math.max(chain(SPREAD + .5, .55), t > AGAIN1 + 1 ? 1 : 0, t > SIEGE_LIT + 1 ? chain(SIEGE_LIT + 1, .7) : 0));
}
const ENDER_BLINK = .55; // seconds between an End-Walker's blinks in a charge

// fights: one list of clashes for the picture (sparks), the sound (clangs) and the camera (shake)
const CLASHES = [];
function duel(t0, t1, p = .95, seed = 1, aOnly = false) {
  const blows = [];
  for (let tb = t0 + .35, i = 0; tb < t1 - .2; tb += p * (.85 + ((seed * 7 + i * 3) % 5) * .07), i++) blows.push({ t: tb, by: aOnly ? 0 : i % 2, hit: (seed + i) % 4 === 3 });
  return blows;
}
/** The pose of a fighter in a duel at t: wind-up, strike, recover; guard (shield up) as the other strikes. */
function fightPose(blows, me, t) {
  const q = { legL: .35, kneeL: .3, legR: -.3, kneeR: .15, crouch: .08, lean: .1, armL: [1.2, -.25], elbowL: 1.2, armR: [.9, .15], elbowR: .9 };
  for (const b of blows) {
    const u = t - b.t; if (u < -.4 || u > .5) continue;
    if (b.by === me) { const wind = clamp((u + .4) / .3), strike = clamp(u / .1); q.armR = [lerp(lerp(.9, 2.9, wind), .4, strike), lerp(.15, -.25, strike)]; q.elbowR = lerp(lerp(.9, 1.6, wind), .15, strike); q.lean = .1 + .32 * strike - .1 * wind; q.twist = lerp(.35 * wind, -.4, strike); q.legL = .35 + .25 * strike; }
    else if (u > -.25 && u < .35) { const k = 1 - Math.abs(u) / .35; if (b.hit) { q.lean = -.35 * k; q.headPitch = -.3 * k; q.armL = [.4, -.6 * k]; q.armR = [.5, .6 * k]; q.twist = .3 * k; } else { q.armL = [1.9, -.15]; q.elbowL = .4; q.lean = -.05; } }
  }
  return q;
}
function clashesOf(blows, at) { for (const bl of blows) CLASHES.push({ t: bl.t, at, hit: bl.hit }); return blows; }

// ------------------------------------------------------------------ expressions
const EX = D.expressions;
EX('king', [[0, 'proud'], [X('k-oath', -.2), 'excited'], [X('n-young-king'), 'bored'], [X('k-tomorrow', -.3), 'sleepy'], [X('n-selene', 2), 'surprised'], [X('k-beautiful', -.2), 'joy'], [X('n-never-laughed', 2), 'worried'],
  [X('k-thousand', -.3), 'excited'], [X('n-montage', 6), 'joy'], [X('s-not-funny', .4), 'shock'], [X('g-plan', .3), 'curious'], [X('g-light', 4), 'greedy'], [X('b-no', .4), 'sulk'], [X('k-light', -.2), 'stern'],
  [X('n-spread', -.5), 'excited'], [X('n-nobody', 1), 'knowing'], [X('k-joke', -.2), 'joy'], [X('n-chaos', 1), 'joy'], [X('s-laugh', .4), 'surprised'], [X('k-laughed', -.2), 'joy'], [X('n-again', 1), 'greedy'], [X('n-queen'), 'proud'],
  [X('n-walls', 1), 'shock'], [X('k-help', -.3), 'cry'], [X('b-go', .3), 'shock'], [X('n-peak', -1), 'cry'], [X('k-why', -.3), 'sad'], [X('pell-taught', .5), 'pained']]);
EX('selene', [[0, 'bored'], [X('n-never-laughed', 1), 'sulk'], [X('n-montage'), 'bored'], [X('s-not-funny', -.3), 'sulk'], [X('n-spread'), 'bored'], [X('n-chaos', 4), 'curious'], [X('s-laugh', -.2), 'joy'], [X('ignis-cold'), 'happy'], [X('n-queen'), 'knowing'], [X('n-walls'), 'shock']]);
EX('glint', [[0, 'knowing'], [X('g-plan', -.3), 'greedy'], [X('b-no', .5), 'sulk'], [X('k-light', 1), 'knowing'], [X('k-laughed', 1.5), 'greedy']]);
EX('bram', [[0, 'calm'], [X('bram-warn', -.3), 'worried'], [X('k-tomorrow', .4), 'sad'], [X('g-light', 2), 'stern'], [X('b-no', -.2), 'stern'], [X('k-light', 1), 'sad'], [X('n-walls'), 'determined'], [X('b-go', -.2), 'determined'], [X('n-bram-fell', 3), 'pained']]);
EX('florin', [[0, 'happy'], [X('florin-gift', 2), 'pained'], [X('aaron-gift'), 'proud'], [X('florin-shoe', -1.2), 'sleepy'], [X('florin-shoe', -.3), 'shock'], [X('florin-where', -.5), 'pained'], [X('n-nobody', 1.5), 'surprised'], [X('n-chaos', 1), 'worried'], [FL_FALL + .6, 'cry'], [X('n-fewer', 2), 'sulk'], [X('florin-done', -.2), 'stern'], [X('florin-bed', -1), 'sleepy'], [X('florin-bed'), 'sulk']]);
EX('ignis', [[0, 'stern'], [X('ignis-gift', -.2), 'proud'], [X('ignis-rally', -.3), 'determined'], [X('florin-where', 1), 'worried'], [X('k-joke', 1), 'stern'], [X('ignis-cold', -.3), 'stern'], [X('ignis-burn', -.3), 'knowing'], [X('ignis-strongest', -.3), 'knowing']]);
EX('vira', [[0, 'knowing'], [X('vira-gift', -.2), 'greedy'], [X('vira-rally', -.3), 'calm'], [X('k-joke', 1), 'stern'], [X('vira-remember', -.3), 'knowing'], [X('vira-remembered', -.3), 'happy']]);
EX('aaron', [[0, 'calm'], [X('aaron-gift', 2.6), 'sad'], [X('aaron-rally', -.3), 'determined'], [X('k-joke', 1), 'stern'], [X('aaron-snow', -.3), 'bored'], [X('aaron-no', -.3), 'stern']]);
EX('george', [[0, 'proud'], [X('george-ate', -.3), 'stern'], [X('george-ride', -.3), 'determined'], [X('k-joke', 1), 'shock'], [X('george-go', -.3), 'worried'], [X('n-jin-split'), 'stern']]);
EX('tusker', [[0, 'happy'], [X('george-ate', 0), 'worried'], [X('tusker-shiny', -.2), 'worried'], [X('tusker-you', -.3), 'stern'], [X('k-joke', 1), 'stern'], [X('tusker-decide', -.3), 'sulk'], [X('n-jin-split'), 'stern']]);
EX('pell', [[0, 'calm'], [X('pell-forty', 1.8), 'sad'], [X('pell-shine', -.2), 'proud'], [X('n-lit', .5), 'surprised'], [X('pell-finally', -.2), 'excited'], [X('pell-finally', 3.6), 'curious'], [X('n-nobody-came'), 'sad'], [X('pell-anyone', -.5), 'sad'], [X('pell-taught', -.3), 'calm']]);
EX('mordrek', [[0, 'stern'], [X('void-take', .5), 'knowing']]);
EX('maren', [[0, 'sad']]);
EX('herald', [[0, 'proud']]);
EX('jester', [[0, 'excited'], [X('n-montage', 1.6), 'shock'], [X('n-montage', 4), 'pained']]);
for (const a of [...guards, ...pillagers, ...bogs, ...mariners, ...norths, ...wardens, ...piglins]) EX(a.name, [[0, 'calm'], [X('n-oath'), 'stern'], [X('k-joke', 1), 'stern'], [CHARGE, 'determined']]);
for (const a of courtiers) EX(a.name, [[0, 'calm'], [X('vira-gift', .5), 'worried'], [X('n-montage'), 'happy'], [X('s-not-funny'), 'worried']]);

// ------------------------------------------------------------------ per-frame props
const PROPS = [THRONE, COUCH, GOLD, EMERALDS, BED, SLIME, ICE, PUDDLE, GIFTCROWN, SHOE, LEAVES, RAM, ...SHIPS, ...BOATS, CARROT, ...torches];
function reset(t) {
  for (const a of cast) { a.userData.airborne = false; if (a.props.aura) a.props.aura.visible = false; }
  for (const p of [GOLD, SLIME, ICE, PUDDLE, GIFTCROWN, RAM, FALLEN, SHIPS[2], ...BOATS]) p.visible = false;
  for (const tch of torches) { tch.visible = false; tch.userData.light.intensity = 0; }
  for (const s of Object.values(STD)) s.visible = false;
  CARROT.visible = false; COCOA[0].visible = false; K.props.cup.visible = false; PE.props.broom.visible = false; PE.props.torch.visible = false;
  K.props.crown.visible = t < CROWN_FALL; SHOE.visible = true;
  FL.wear(t > X('florin-shoe', -3) && t < X('n-fewer', -1) || t > X('florin-bed', -2) && t < X('n-no-help') ? 'pyjamas' : 'robe');
  GREAT.userData.update(t, greatBurn(t));
  REALM_ORDER.forEach((k, i) => REALM_BEAMS[k].userData.update(t, towerBurn(t, i)));
  FAR.forEach((f, i) => f.userData.update(t, Math.min(greatBurn(t), Math.max(clamp((t - SPREAD - 2 - i * .25) / .5), t > AGAIN1 + 2 ? 1 : 0, t > SIEGE_LIT + 3 ? clamp((t - SIEGE_LIT - 3 - i * .35) / .5) : 0))));
  for (const b of BRAZIERS) b.userData.fire.userData.update(t, t < X('n-walls', -6) ? 1 : 0);
  for (const h of HEARTHS) h.userData.update(t, 1);
  const burning = clamp((t - BURST) / 4); CITY_FIRES.forEach((f, i) => f.userData.update(t, t > X('n-walls', 6 + i * 1.5) && t < X('n-trust', 2) ? Math.min(1, burning + .4) : 0)); gateFire.userData.update(t, t > BURST && t < X('n-trust') ? .8 : 0);
  for (const s of FLAGS) s.userData.update(t);
  for (const s of Object.values(STD)) s.userData.update(t);
  const [lL, lR] = LEAVES.userData.leaves, shake = RAM_HITS.reduce((a, h) => a + Math.max(0, 1 - Math.abs(t - h) * 6) * .05, 0), open = ease(clamp((t - BURST) / .5));
  lL.rotation.y = -1.6 * open + shake; lR.rotation.y = 1.6 * open - shake;
  EMERALDS.userData.lid.rotation.x = t > X('k-thousand', .6) && t < X('s-not-funny', 2) || t > X('k-laughed', 1) ? -1.3 : 0;
  DOOR.userData.update(t, clamp((t - OPEN) / 2.2) * (1 - clamp((t - X('n-trust', 3)) / 1)));
  JIN_BANNER.userData.update(t, ease(clamp((t - X('n-jin-split', .4)) / 2.6)));
  SHIPS.forEach((s, i) => { s.position.y = G0 - 1.6 + Math.sin(t * .9 + i) * .08; s.rotation.z = Math.sin(t * .7 + i * 2) * .025; });
  arrowMesh.count = fletch.count = 0; flashLight.intensity = 0;
}

// ------------------------------------------------------------------ effects: arrows, flashes
const ARROW_N = 220;
const arrowMesh = new T.InstancedMesh(new T.BoxGeometry(.06, .06, .9), new T.MeshStandardMaterial({ color: 0x5a3a1e, roughness: .8 }), ARROW_N);
const fletch = new T.InstancedMesh(new T.BoxGeometry(.18, .02, .2), new T.MeshStandardMaterial({ color: 0xf2f2f2, emissive: 0x404040 }), ARROW_N);
arrowMesh.castShadow = true; arrowMesh.frustumCulled = fletch.frustumCulled = false; scene.add(arrowMesh, fletch);
const _m = new T.Matrix4(), _q = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(1, 1, 1), _d = new T.Vector3(), Z = new T.Vector3(0, 0, 1);
const flashLight = new T.PointLight(0xffd8a0, 0, 30, 2); scene.add(flashLight);

// ------------------------------------------------------------------ the scenes
// 1 · the oath: the Citadel from the air; the realms one by one; the lords' procession; the court and the gifts
const LORDS = [IG, VI, FL, AA, GE, TU];
const QUEUE = [[GX - 5.4, 12.5], [GX - 3.2, 12.5], [GX - 1, 12.5], [GX + 1.2, 12.5], [GX + 3.4, 12.5], [GX + 5.2, 12.5]];
const CALLS = { ignis: ['h-ignis', 'ignis-gift'], vira: ['h-vira', 'vira-gift'], florin: ['h-florin', 'florin-gift'], aaron: ['aaron-gift', 'aaron-gift'], george: ['george-gift', 'george-ate'], tusker: ['george-gift', 'tusker-shiny'] };
const STEP_Z = 7.2; // where a lord stands before the dais to present
function directOath(t) {
  // the procession up the avenue (n-oath), then the lords wait in a line on the forum
  const P0 = X('n-oath', -1.6), inCourt = X('h-ignis', -1);
  const bow = t > X('k-oath', 1.6) ? { lean: .55, armL: [.7, .2], armR: [.7, -.2], elbowL: 1.5, elbowR: 1.5 } : {};
  LORDS.forEach((a, i) => {
    const [qx, qz] = QUEUE[i];
    if (t < inCourt) { go(a, timed(P0 + i * .5, P0 + i * .5 + 11, [[GX + (i % 2 ? 1.4 : -1.4), 66 - i * 2.2], [GX + (i % 2 ? 1.4 : -1.4), 30 - i * 2.2]]), t); return; }
    const [c0, c1] = CALLS[a.name], up = X(c0, -.2), done = XE(c1, .6);
    const sx = a === TU ? GX + 1.2 : a === GE ? GX - 1.2 : GX;
    if (t > up && t < done + 1.2 && a !== TU) go(a, [[up, qx, qz], [up + 1.6, sx, STEP_Z, { yaw: N }], [done, sx, STEP_Z], [done + 1.2, qx, qz, { yaw: N }]], t, giftPose(a, t));
    else if (a === TU && t > up && t < done + 1.2) go(a, [[up + .3, qx, qz], [up + 1.9, sx, STEP_Z, { yaw: N }], [done, sx, STEP_Z], [done + 1.2, qx, qz, { yaw: N }]], t, giftPose(a, t));
    else still(a, qx, qz, N, t, { ...bow, look: t > X('h-ignis') ? K : undefined, lookAmt: .4 });
  });
  // the king on his throne; he rises for the oath
  const sitQ = { sit: true, seat: DAIS_Y + .5, armL: [.5, -.2], armR: [.5, .2], elbowL: .8, elbowR: .8 };
  if (t < X('k-oath', -.5)) still(K, TH[0], TH[1], S, t, sitQ);
  else go(K, [[X('k-oath', -.5), TH[0], TH[1], { yaw: S }], [X('k-oath', .4), TH[0], TH[1] + 1]], t, { y: DAIS_Y, armL: [2.6, -.4], elbowL: .2, armR: [1.6, .4], elbowR: .4, headPitch: -.1 });
  at(GL, TH[0] + 2.2, TH[1] + 1.2, TH[0], 8, t, { y: DAIS_Y, armL: [.9, .2], armR: [.9, -.2], elbowL: 1.6, elbowR: 1.6 });
  at(BR, TH[0] - 2.2, TH[1] + 1.2, TH[0], 8, t, { y: DAIS_Y });
  at(MA, TH[0] - 1.4, TH[1] - .2, TH[0], 8, t, { y: DAIS_Y, armL: [.6, .1], armR: [.6, -.1], elbowL: 1.4, elbowR: 1.4 });
  at(HE, GX + 7.6, 6.4, GX, 8, t, t > X('h-ignis', -.3) && t < XE('h-florin') && [['h-ignis'], ['h-vira'], ['h-florin']].some(([id]) => t > X(id, -.3) && t < XE(id)) ? { armR: [2.4, .3], elbowR: .3, headPitch: -.2 } : {});
  courtiers.forEach((c, i) => { const x = i < 3 ? GX - 9.6 : GX + 9.6, z = 6 + (i % 3) * 2.6; const back = t > X('vira-gift', 1) && t < XE('vira-gift', 1.5); at(c, x + (back ? (i < 3 ? -.8 : .8) : 0), z, GX, z, t, { lean: t > X('k-oath', 1.6) ? .5 : back ? -.2 : 0 }); });
  guards.slice(0, 4).forEach((g, i) => at(g, [TH[0] - 4.6, TH[0] + 4.6][i % 2], [TH[1] - .6, 4.2][i >> 1], [TH[0] - 4.6, TH[0] + 4.6][i % 2], 20, t, { y: G(TH[0] - 4.6, i >> 1 ? 4.2 : -.6) }));
  // the gifts
  GOLD.visible = true;
  const fg = X('florin-gift', 1.2), drop = X('florin-gift', 3.4);
  if (t < X('h-florin')) { GOLD.position.set(QUEUE[2][0], G0, QUEUE[2][1] + 1.6); GOLD.rotation.y = 0; }
  else if (t < fg) { const m = mariners[0].position.clone().add(mariners[1].position).multiplyScalar(.5); GOLD.position.set(m.x, G0 + .7, m.z - .3); GOLD.rotation.y = 0; }
  else if (t < drop) { FL.updateMatrixWorld(true); GOLD.position.copy(FL.position).addScaledVector(fwd(FL), .55); GOLD.position.y = G0 + .55 + .12 * Math.sin(t * 9) * (1 - clamp((t - fg) / 2)) - clamp((t - fg) / 2.2) * .45; GOLD.rotation.set(0, FL.rotation.y, Math.sin(t * 7) * .08); }
  else { GOLD.position.copy(FL.position).addScaledVector(fwd(FL), .6); GOLD.position.y = G0 - .12; GOLD.rotation.set(.12, FL.rotation.y, -.05); }
  // the mariners carry the chest up behind Florin, then stand back
  mariners.slice(0, 2).forEach((m, i) => { const up = X('h-florin', -.4); if (t < up || t > fg) at(m, QUEUE[2][0] + (i ? .8 : -.8), QUEUE[2][1] + 2.4, GX, 0, t); else go(m, [[up, QUEUE[2][0] + (i ? .8 : -.8), QUEUE[2][1] + 2.4], [fg - .2, GX + (i ? .75 : -.75), STEP_Z + 1.4, { yaw: N }]], t, { armL: [1.1, i ? .1 : -.1], armR: [1.1, i ? .1 : -.1], elbowL: .9, elbowR: .9 }); });
  // Aaron's ice: a block in his hands that has become a cube and a puddle
  if (t > X('aaron-gift', -.4) && t < XE('aaron-gift', 1)) { ICE.visible = PUDDLE.visible = true; AA.updateMatrixWorld(true); const p = AA.position.clone().addScaledVector(fwd(AA), .45); ICE.position.set(p.x, G0 + 1.15, p.z); PUDDLE.position.set(p.x, G0 + 1.05, p.z); }
  // George's crown on a cushion... and Tusker chewing
  if (t > X('george-gift', -.4) && t < X('george-ate', .3)) { GIFTCROWN.visible = true; GE.updateMatrixWorld(true); const p = GE.position.clone().addScaledVector(fwd(GE), .5); GIFTCROWN.position.set(p.x, G0 + 1.2, p.z); GIFTCROWN.scale.setScalar(1 - clamp((t - X('george-gift', 2)) / .3)); }
}
function giftPose(a, t) {
  const n = a.name;
  if (n === 'ignis' && t > X('ignis-gift', -.2)) return { armR: [1.6, .1], elbowR: .2, armL: [1.4, -.2], elbowL: .4 };
  if (n === 'vira' && t > X('vira-gift', -.2)) return { armR: [1.5, .1], elbowR: .3, lean: .1 };
  if (n === 'florin' && t > X('florin-gift', 1.2)) return { armL: [1.2, -.3], armR: [1.2, .3], elbowL: .7, elbowR: .7, lean: .3 + .1 * Math.sin(t * 9), crouch: .15 + clamp((t - X('florin-gift', 1.2)) / 2.2) * .2 };
  if (n === 'florin' && t > X('florin-gift', -.2)) return { armR: [2.2, .5], elbowR: .3 };
  if (n === 'aaron' && t > X('aaron-gift', -.2)) return { armL: [1.3, -.1], armR: [1.3, .1], elbowL: .5, elbowR: .5, headPitch: t > X('aaron-gift', 2.4) ? .35 : 0 };
  if (n === 'george' && t > X('george-gift', -.2)) return t > X('george-ate', -.2) ? { look: TU, lookAmt: .9, armL: [.9, -.2], elbowL: 1.8, armR: [1.5, .4], elbowR: .4 } : { armL: [1.3, -.1], armR: [1.3, .1], elbowL: .5, elbowR: .5 };
  if (n === 'tusker') return t > X('tusker-shiny', -.3) ? { headPitch: .3, armR: [.5, .3], armL: [.9, -.2], elbowL: 1.4 } : t > X('george-gift', 2) ? { armL: [2.2, -.1], elbowL: 1.9, look: GE, lookAmt: .5 } : {};
  return {};
}
// the realms by day, one shot each (n-five-a, n-five-b): their lords among their people
function directRealmDay(name) {
  return t => {
    if (name === 'qin') { at(IG, QIN.x, -4.5, QIN.x, 20, t, { y: QIN.top, armR: [2.4, .2], elbowR: .2 }); pillagers.forEach((p, i) => at(p, QIN.x - 9 + i * 3, 4 + (i % 2) * 2.4, QIN.x, -4, t, { armR: [1.1, .1], elbowR: 1.2 })); RAV.forEach((r, i) => still(r, QIN.x + (i ? 8 : -8), 9, N, t, { breathe: t })); }
    if (name === 'chu') { at(VI, CHU.x, CHU.z, CHU.x + 6, CHU.z + 4, t, { y: CHU.y, armR: [1.3, .2], elbowR: .5 }); bogs.forEach((b, i) => at(b, CHU.x - 3 - i * 1.6, CHU.z + (i % 2 ? 1.2 : -1), CHU.x + 6, CHU.z + 4, t, { y: CHU.y })); FROGS.forEach((f, i) => still(f, CHU.x + 3 + i * 2.6, CHU.z + 5 + i, Wd + .5, t, { y: G0 - .4 })); }
    if (name === 'qi') { at(FL, 100.5, 34, 112, 30, t, { armR: [2.2, .4], elbowR: .4 }); mariners.forEach((m, i) => at(m, 99 + (i % 2) * 2, 30 - i * 1.4, 112, 30, t)); }
    if (name === 'yan') { at(AA, YAN.x, YAN.z, YAN.x, -40, t, { y: YAN.y }); norths.forEach((n, i) => at(n, YAN.x + (i < 2 ? -2.4 - i * 2 : 2.4 + (i - 2) * 2), YAN.z, YAN.x + (i < 2 ? -2.4 : 2.4), -40, t, { y: YAN.y })); WOLVES.forEach((w, i) => still(w, YAN.x - 3 + i * 2, -56 + (i % 2), S, t, { breathe: t })); }
    if (name === 'jin') { at(GE, JIN.x - 1.4, JIN.z, JIN.x, -60, t, { y: JIN.y }); at(TU, JIN.x + 1.6, JIN.z, JIN.x, -60, t, { y: JIN.y, armR: [.9, .2], elbowR: .6 }); wardens.forEach((w, i) => at(w, JIN.x - 6 + i * 2, -69.5, JIN.x, -80, t)); piglins.forEach((p, i) => at(p, JIN.x + 3 + i * 2, -69.5, JIN.x, -80, t)); }
  };
}
// 2 · the Great Beacon by day: Pell sweeps the tower, polishes the beacon
function directBeacon(t) {
  const sweep = t < X('pell-forty', -.6);
  if (sweep) { PE.props.broom.visible = true; go(PE, [[X('n-beacons'), LX + 2, LZ + 2], [X('n-signal', -1), LX - 2, LZ + 2], [X('n-signal', 2), LX - 2, LZ - 2]], t, { y: TOWER_Y, armR: [.9 + .4 * Math.sin(t * 6), .1], elbowR: .5, armL: [.7 + .3 * Math.sin(t * 6), -.1], elbowL: .7, lean: .25 }); }
  else at(PE, LX - 2, LZ - 2, LX, LZ, t, t > X('pell-shine', -.3) ? { y: TOWER_Y, armR: [1.5 + .3 * Math.sin(t * 9), .1 + .2 * Math.sin(t * 9)], elbowR: .4, lean: .2 } : { y: TOWER_Y, armR: [2.6, .4], elbowR: .3 });
}
// 3 · the garden: the lazy king on his couch, Bram's warning, Selene arrives, the jester and the slime, the dance
function directGarden(t) {
  const seat = COUCH.position.y + .45, dance0 = X('n-montage', 6.4), dance1 = X('s-not-funny', .3);
  if (t > dance0 && t < dance1 + .8) {
    const u = t - dance0, frz = t > dance1 - .2;
    go(K, [[dance0 - .6, CX, CZ + 1.4], [dance0, CX, CZ + 3, { yaw: S }]], t, frz ? { armL: [2.8, -1], armR: [.4, 1.2], elbowL: .2, elbowR: .4, legL: .6, kneeL: 1.2, legR: -.1, crouch: 0, headRoll: .3 } : { armL: [1.6 + Math.sin(u * 7) * 1.1, -.6 - .4 * Math.sin(u * 7)], armR: [1.6 - Math.sin(u * 7) * 1.1, .6 + .4 * Math.sin(u * 7)], elbowL: .6, elbowR: .6, twist: Math.sin(u * 3.5) * .5, headRoll: Math.sin(u * 7) * .2 });
  } else if (t > X('k-beautiful', -.6) && t < X('k-thousand', 2)) go(K, [[X('k-beautiful', -.6), CX - .6, CZ + .4], [X('k-beautiful', .6), CX - .9, CZ + 2.2, { yaw: yawTo(CX - .9, CZ + 2.2, CX - 2.6, CZ + 3.4) }], [X('k-thousand', 1.2), CX - .9, CZ + 2.2], [X('k-thousand', 2), CX - .6, CZ + .4, { yaw: S }]], t, t > X('k-thousand', -.3) && t < X('k-thousand', 1.2) ? { armR: [2.5, .3], elbowR: .2 } : { armL: [1.4, -.3], armR: [1.4, .3], elbowL: 1, elbowR: 1 });
  else { K.props.cup.visible = t < X('n-selene'); still(K, CX - .6, CZ + .1, S, t, { sit: true, seat, lean: -.25, armR: [1.2 + (t > X('n-lazy') && t < X('bram-warn') ? .6 * Math.max(0, Math.sin(t * 2)) : 0), .3], elbowR: 1.5, armL: [.3, -.4], legLz: -.2, legRz: .3 }); }
  at(courtiers[0], CX + 3.4, CZ - .6, CX, CZ, t, { armR: [1.8 + .3 * Math.sin(t * 3), .2 + .2 * Math.sin(t * 3)], elbowR: .3 });
  // Bram hurries in with the news, kneels, and is waved away
  if (t > X('n-lazy', .5) && t < X('n-selene', 1)) {
    const w0 = X('n-lazy', .5), w1 = X('bram-warn', -.2), leave = X('k-tomorrow', 1.4);
    go(BR, [[w0, CX - 9, CZ + 6], [w1, CX - 2.2, CZ + 2.4, { yaw: yawTo(CX - 2.2, CZ + 2.4, CX, CZ) }], [leave, CX - 2.2, CZ + 2.4], [leave + 3, CX - 10, CZ + 6]], t, t > w1 && t < leave ? { kneel: 1, lean: .3, armR: [1.4, .1], elbowR: .5 } : {});
  }
  // Selene comes up the path from the palace with two attendants; she sits by the king, unmoved
  const s0 = X('n-selene', -.2), sitB = t > X('n-never-laughed', 3.4);
  if (t > s0) {
    go(SE, [[s0, CX - 12, CZ + 5], [X('k-beautiful', -.4), CX - 2.6, CZ + 3.4, { yaw: yawTo(CX - 2.6, CZ + 3.4, CX - .9, CZ + 2.2) }], [X('n-never-laughed', 2), CX - 2.6, CZ + 3.4], [X('n-never-laughed', 3.2), CX + .6, CZ + .1, { yaw: S }]], t,
      sitB ? { sit: true, seat, armL: [.6, .1], armR: [.6, -.1], elbowL: 1.3, elbowR: 1.3, look: t > X('n-montage') ? (t < X('n-montage', 4) ? JE : K) : undefined, lookAmt: .5 } : { armL: [.6, .1], armR: [.6, -.1], elbowL: 1.4, elbowR: 1.4 });
    [courtiers[2], courtiers[3]].forEach((c, i) => go(c, [[s0 + .3, CX - 13 - i, CZ + 6.4 - i * 2.6], [X('k-beautiful', -.2), CX - 4.4 - i, CZ + 4.4 + i * 1.4, { yaw: E }]], t));
  }
  // the jester: juggles, backs toward the fountain, falls in; climbs out; the slime bounces on him; he lies flat
  if (t > X('n-montage', -1.2) && t < X('s-not-funny', 2)) {
    const fall = X('n-montage', 1.4), out = X('n-montage', 3.2), squash = X('n-montage', 4.4);
    if (t < fall) go(JE, [[X('n-montage', -1.2), CX + 1, CZ + 3.4], [fall - .3, FX - .4, FZ - 4.2, { back: true }]], t, { armL: [2.4 + .5 * Math.sin(t * 11), -.3], armR: [2.4 - .5 * Math.sin(t * 11), .3], elbowL: .5, elbowR: .5 });
    else if (t < out) { const k = clamp((t - fall) / .35); still(JE, FX - .4, FZ - 3.6 + k * .4, N, t, { y: G0 - .7 * k + .15 * Math.sin(t * 4), lean: -1.1 * k, armL: [2.8, -.6 + .3 * Math.sin(t * 8)], armR: [2.8, .6 - .3 * Math.sin(t * 8)], elbowL: .2, elbowR: .2, crouch: 0 }); JE.userData.airborne = true; }
    else if (t < squash) go(JE, [[out, FX - .4, FZ - 4.8], [squash - .4, CX + 1.6, CZ + 4.2, { yaw: N }]], t, { armL: [.6, -.5], armR: [.6, .5], lean: .2 });
    else { const k = clamp((t - squash) / .2); still(JE, CX + 1.6, CZ + 4.2, N, t, { lie: k > .5 ? 'front' : undefined, lean: k * 1.4, y: G0, armL: [3, -.6], armR: [3, .6], legL: -.2, legR: .2, squash: 1 - .4 * k }); JE.userData.airborne = true; }
    // the slime: bounces in from the hedge, lands on the jester, wobbles
    if (t > X('n-montage', 3.0)) {
      SLIME.visible = true; const u = t - X('n-montage', 3.0), hops = Math.min(3, u / .5), x = lerp(CX + 6.5, CX + 1.6, clamp(u / 1.4)), z = lerp(CZ + 7, CZ + 4.2, clamp(u / 1.4)), base = t > squash ? G0 + .3 : G0;
      const hop = u < 1.4 ? Math.abs(Math.sin(hops * Math.PI)) * 1.3 : 0, sq = u < 1.4 ? 1 - .25 * (1 - Math.abs(Math.sin(hops * Math.PI))) : 1 + .12 * Math.sin(t * 14) * Math.exp(-(u - 1.4) * 2);
      SLIME.position.set(x, base + hop, z); SLIME.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    }
  }
}
// 4 · the scheme: at the throne at dusk, Glint whispers; Bram objects; the king commands
function directScheme(t) {
  const sitQ = { sit: true, seat: DAIS_Y + .5, armL: [.5, -.2], armR: [.5, .2], elbowL: .8, elbowR: .8 };
  if (t < X('k-light', -.5)) still(K, TH[0], TH[1], S, t, { ...sitQ, look: t < X('b-no') ? GL : BR, lookAmt: .6 });
  else go(K, [[X('k-light', -.5), TH[0], TH[1], { yaw: S }], [X('k-light', .3), TH[0], TH[1] + .9]], t, t > X('k-light', 2.4) ? { y: DAIS_Y, armR: [2.2, .2], elbowR: .1, lean: .1 } : { y: DAIS_Y, armL: [1.2, -.4], elbowL: 1.4 });
  go(GL, [[X('g-plan', -2.4), TH[0] + 1.6, TH[1] + 3.6], [X('g-plan', -.6), TH[0] + 1.1, TH[1] + .9, { yaw: yawTo(TH[0] + 1.1, TH[1] + .9, TH[0], TH[1]) }], [X('b-no', -.2), TH[0] + 1.1, TH[1] + .9], [X('b-no', .8), TH[0] + 1.8, TH[1] + 2, { yaw: yawTo(TH[0] + 1.8, TH[1] + 2, TH[0] - 2, TH[1] + 2) }]], t,
    t > X('g-plan', -.6) && t < X('b-no') ? { y: DAIS_Y, lean: .35, armR: [1.6, .35], elbowR: 1.9, look: K, lookAmt: .8 } : { y: DAIS_Y, armL: [.9, .2], armR: [.9, -.2], elbowL: 1.6, elbowR: 1.6 });
  go(BR, [[X('g-light', 1), TH[0] - 1.6, TH[1] + 3.6], [X('b-no', -.4), TH[0] - 1.6, TH[1] + 1.6, { yaw: yawTo(TH[0] - 1.6, TH[1] + 1.6, TH[0], TH[1]) }]], t, t > X('b-no', -.3) && t < XE('b-no') ? { y: DAIS_Y, armR: [1.7, .3], elbowR: .2, lean: .15 } : { y: DAIS_Y });
  at(SE, TH[0] - 1.4, TH[1] - .2, TH[0], 8, t, { y: DAIS_Y });
}
// 5 · the light: the messenger climbs to the tower; Pell lights the Great Beacon at last; the beams spread
function directLight(t) {
  go(messenger, [[X('n-lit', -.8), LX + 2, LZ + 2], [X('n-lit', 2), LX + 2, LZ - 1.2, { yaw: yawTo(LX + 2, LZ - 1.2, LX - 2, LZ - 2) }]], t, { y: TOWER_Y, armR: t > X('n-lit', 2.2) ? [2.4, .3] : undefined, elbowR: .3 });
  PE.props.torch.visible = true; PE.props.torch.userData.light.intensity = 4;
  const toFire = X('pell-finally', 1.6);
  go(PE, [[X('n-lit', 1), LX - 2, LZ - 2, { yaw: yawTo(LX - 2, LZ - 2, LX + 2, LZ - 1.2) }], [toFire, LX - 2, LZ, { yaw: E }], [X('pell-finally', 3.6), LX - 2, LZ], [X('pell-finally', 4.6), LX - 2, LZ + 2, { yaw: yawTo(LX - 2, LZ + 2, LX - 14, LZ + 14) }]], t,
    t > toFire - .3 && t < LIT + .2 ? { y: TOWER_Y, armR: [1.4, .2], elbowR: .4, lean: .3 } : t > LIT + .2 && t < X('pell-finally', 4.4) ? { y: TOWER_Y, armL: [2.8, -.5 - .3 * Math.sin(t * 9)], armR: [2.8, .5 + .3 * Math.sin(t * 9)], elbowL: .2, elbowR: .2, headPitch: -.2 } : { y: TOWER_Y, armL: [.6, -.1], armR: t > X('pell-finally', 4.6) ? [1.7, .4] : undefined, elbowR: .2 });
  // the king, Selene and Glint watch from the gate balcony
  at(K, GX - 1, BAL_Z, LX, LZ, t, { y: WALL_TOP, armR: [2.6, .3], elbowR: .2 }); at(SE, GX + .6, BAL_Z, LX, LZ, t, { y: WALL_TOP }); at(GL, GX + 2.2, BAL_Z - .6, LX, LZ, t, { y: WALL_TOP, lean: .2 });
}
// 6 · the realms woken in the night: each lord, each army
function directRealms(t) {
  // Qin: Ignis on the gate tower; pillagers with torches; the ravagers
  at(IG, QIN.x, -4.5, QIN.x, 20, t, { y: QIN.top, armR: t > X('ignis-rally', -.2) ? [2.9, .2] : [1.2, .2], elbowR: .2 });
  pillagers.forEach((p, i) => { if (i < 4) { torches[i].visible = true; torches[i].userData.light.intensity = 3; } go(p, [[X('ignis-rally', .4) + i * .1, QIN.x - 9 + i * 3, 4 + (i % 2) * 2.4, { yaw: N }], [X('ignis-rally', 4) + i * .1, QIN.x - 9 + i * 3 + 6, 14 + (i % 2) * 2.4]], t); });
  RAV.forEach((r, i) => still(r, QIN.x + (i ? 8 : -8), 9, N, t, { breathe: t, headPitch: t > X('ignis-rally') ? -.3 : 0 }));
  // Chu: Vira on the dock; bog-benders into the boats; frogs
  at(VI, CHU.x, CHU.z, CHU.x + 6, CHU.z + 4, t, { y: CHU.y, armR: t > X('vira-rally', -.2) ? [1.8, .5] : [1.3, .2], elbowR: .3 });
  bogs.forEach((b, i) => at(b, CHU.x - 3 - i * 1.6, CHU.z + (i % 2 ? 1.2 : -1), CHU.x + 6, CHU.z + 4, t, { y: CHU.y }));
  FROGS.forEach((f, i) => still(f, CHU.x + 3 + i * 2.6, CHU.z + 5 + i, Wd + .5, t, { y: G0 - .4 }));
  BOATS.forEach((b, i) => { b.visible = true; b.position.set(CHU.x + 1 + i * 3, G0 - .45 + Math.sin(t * 1.4 + i) * .04, CHU.z + 4); b.rotation.y = .3 * i; });
  // Qi: Florin wakes in his villa and hops about for his shoe; then out of the door
  const wake = X('florin-shoe', -.4);
  if (t < wake) still(FL, VX - 2.5, VZ - 1.3, S, t, { lie: 'back', y: G0 + .55, armL: [0, -.2], armR: [0, .2] });
  else { const u = t - wake; go(FL, [[wake, VX - 2.5, VZ - .4], [wake + 1.2, VX, VZ + .6], [wake + 2.4, VX + 1.8, VZ + 1.6], [wake + 3.4, VX + .4, VZ + .4], [wake + 5, VX - 5.4, VZ + .4, { yaw: Wd }]], t, { crouch: 0, armL: [1.8 + Math.sin(u * 10) * .6, -.7], armR: [1.8 - Math.sin(u * 10) * .6, .7], elbowL: .4, elbowR: .4, headYaw: Math.sin(u * 4) * .6 }); FL.userData.airborne = true; }
  BED.userData.quilt.position.y = t < wake ? .5 : .3; BED.userData.quilt.rotation.x = t < wake ? 0 : -.6;
  // Yan: Aaron on the rampart in the snow; his northmen; the wolves below
  at(AA, YAN.x, YAN.z, YAN.x, -40, t, { y: YAN.y, armR: t > X('aaron-rally', .2) ? [2.2, .3] : undefined, elbowR: .3 });
  norths.forEach((n, i) => { if (i < 2) { torches[4 + i].visible = true; torches[4 + i].userData.light.intensity = 3; } at(n, YAN.x + (i < 2 ? -2.4 - i * 2 : 2.4 + (i - 2) * 2), YAN.z, YAN.x, -40, t, { y: YAN.y }); });
  WOLVES.forEach((w, i) => still(w, YAN.x - 3 + i * 2, -56 + (i % 2), S, t, { breathe: t, headPitch: -.2 }));
  // Jin: George and Tusker each point the other way, then each storms off his own way
  const split = X('tusker-you', 1.2);
  if (t < split) { at(GE, JIN.x - 1.4, JIN.z, JIN.x, -60, t, { y: JIN.y, armR: t > X('george-ride', -.2) ? [2.6, .7] : undefined, elbowR: .2 }); at(TU, JIN.x + 1.6, JIN.z, JIN.x, -60, t, { y: JIN.y, armL: t > X('tusker-you', -.2) ? [2.6, -.7] : undefined, elbowL: .2, armR: [.9, .2], elbowR: .6, look: t > X('george-ride') ? GE : undefined, lookAmt: .8 }); }
  else { go(GE, [[split, JIN.x - 1.4, JIN.z], [split + 2.5, JIN.x - 6.5, JIN.z + 4.5]], t, { y: JIN.y }); go(TU, [[split, JIN.x + 1.6, JIN.z], [split + 2.5, JIN.x + 6.5, JIN.z + 4.5]], t, { y: JIN.y }); }
  wardens.forEach((w, i) => at(w, JIN.x - 6 + i * 2, -69.5, JIN.x, -80, t)); piglins.forEach((p, i) => at(p, JIN.x + 3 + i * 2, -69.5, JIN.x, -80, t));
}
// 7 · the ride: fire, swamp, sea and snow; at dawn, the field before the Citadel
const RIDE0 = X('n-ride', -3.0);
function directRide(t) {
  // Qin: Ignis on his ravager past the lava, the legion behind
  ride(RAV[0], IG, [[RIDE0, QIN.x - 16, -34], [RIDE0 + 10, QIN.x + 22, -34, { yaw: E }]], t, { armR: [2.6, .2], elbowR: .2 });
  pillagers.slice(0, 4).forEach((p, i) => { torches[i].visible = true; torches[i].userData.light.intensity = 3; go(p, [[RIDE0 + .6 + i * .3, QIN.x - 22 - (i % 2) * 2.4, -37 + (i % 2) * 2.4], [RIDE0 + 10.6 + i * .3, QIN.x + 14 - (i % 2) * 2.4, -37 + (i % 2) * 2.4]], t); });
  STD.qin.visible = true; STD.qin.position.copy(RAV[0].position).add(v(-.6, 1.2, .8));
  // Chu: boats through the swamp, frogs leaping beside them
  BOATS.forEach((b, i) => { b.visible = true; const k = clamp((t - RIDE0) / 12); b.position.set(CHU.x + 2 + i * 2.6 + k * 10, G0 - .45 + Math.sin(t * 1.4 + i) * .05, CHU.z + 6 + k * 3); b.rotation.y = -Math.PI / 2 + .1; });
  bogs.slice(0, 2).forEach((b, i) => { still(b, BOATS[i].position.x, BOATS[i].position.z, E, t, { sit: true, seat: G0 - .2, y: G0 - .45, armL: [1.2 + .5 * Math.sin(t * 3 + i), -.2], armR: [1.2 + .5 * Math.sin(t * 3 + i), .2], elbowL: .6, elbowR: .6 }); });
  FROGS.forEach((f, i) => go(f, [[RIDE0 + i * .4, CHU.x + 1 + i * 3, CHU.z + 9], [RIDE0 + 12 + i * .4, CHU.x + 13 + i * 3, CHU.z + 12]], t, { y: G0 - .4 }));
  STD.chu.visible = true; STD.chu.position.copy(BOATS[0].position).add(v(0, .1, .9));
  // Qi: the flagship under sail with Florin at the rail (still in pyjamas)
  SHIPS[2].visible = true; const sk = clamp((t - RIDE0) / 14); SHIPS[2].position.set(124, G0 - 1.6 + Math.sin(t * .9) * .1, lerp(70, 10, sk)); SHIPS[2].rotation.set(0, 0, Math.sin(t * .7) * .04);
  at(FL, 124, SHIPS[2].position.z - 4.6, 124, SHIPS[2].position.z - 30, t, { y: SHIPS[2].position.y + 1.3, armR: [2.4, .3], elbowR: .3 }); FL.userData.airborne = true;
  // Yan: the wolves through the snow forest, Aaron on the lead wolf
  ride(WOLVES[0], AA, [[RIDE0, 120, -50], [RIDE0 + 10, 70, -50, { yaw: Wd }]], t, { armR: [1.2, .2] }, {});
  WOLVES.slice(1).forEach((w, i) => ride(w, norths[i], [[RIDE0 + .4 + i * .3, 124 + i * 2.6, -47 + (i % 2) * 3], [RIDE0 + 10.4 + i * .3, 74 + i * 2.6, -47 + (i % 2) * 3, { yaw: Wd }]], t));
  // Jin: George on his horse and Tusker on his hoglin, side by side, arguing all the way
  ride(HORSE, GE, [[RIDE0, -30, -54], [RIDE0 + 12, 30, -54, { yaw: E }]], t, { armR: [1.4 + .5 * Math.sin(t * 4), .3], elbowR: .4, look: TU, lookAmt: .6 });
  ride(HOG, TU, [[RIDE0, -30, -50.6], [RIDE0 + 12, 30, -50.6, { yaw: E }]], t, { armL: [1.4 + .5 * Math.sin(t * 4 + 2), -.3], elbowL: .4, look: GE, lookAmt: .6 });
  STD.jin.visible = true; STD.jin.position.copy(HORSE.position).add(v(-.6, 1.4, .8));
}
// 8 · the prank: the armies on the field at dawn; the king and Selene with cocoa on the balcony; chaos; the moat
const CAMPS = { qin: [GX - 16, 98], chu: [GX - 7, 106], qi: [GX + 2, 96], yan: [GX + 11, 104], jin: [GX + 18, 97] };
function directPrank(t) {
  const arrive = (who, dx, dz, lag = 0) => [[ARRIVE - 6 + lag, CAMPS[who][0] + dx * 1.4, 124], [ARRIVE + 2 + lag, CAMPS[who][0] + dx, CAMPS[who][1] + dz, { yaw: N }]];
  const chaos0 = X('n-chaos', -.2);
  // Ignis on his ravager; the legion
  ride(RAV[0], IG, arrive('qin', 0, 0), t, t > X('ignis-cold', -.3) ? { armR: [1.2, .2] } : {});
  pillagers.slice(0, 4).forEach((p, i) => go(p, arrive('qin', -3 + i * 2, 3.4, .4 + i * .15), t));
  // Vira on foot, frogs and bog-benders
  go(VI, arrive('chu', 0, -1, .8), t); FROGS.forEach((f, i) => go(f, arrive('chu', -2.4 + i * 4.8, 2, .6 + i * .3), t, { y: G0 }));
  bogs.slice(0, 3).forEach((b, i) => go(b, arrive('chu', -2 + i * 2, 4.4, 1 + i * .2), t));
  // Florin: on foot, in pyjamas and one shoe, out of breath; in the chaos he backs into the moat
  const down = X('florin-where', -1.4);
  if (t < FL_FALL) go(FL, [[ARRIVE - 4, GX + 1.6, 118], [down, GX + 1.6, 88, { yaw: N }], [X('n-chaos', 1.2), GX + 1.6, 88], [FL_FALL - .35, GX - 5, MOAT_Z + 1.6, { back: true }], [FL_FALL, GX - 5, MOAT_Z + 1.2]], t,
    t < X('n-nobody') ? { lean: .5, armL: [.5, -.2], armR: [.5, .2], elbowL: .2, elbowR: .2, crouch: .15 } : { look: K, lookAmt: .6 });
  else { const k = clamp((t - FL_FALL) / .4); still(FL, GX - 5, MOAT_Z + 1.2 - k * 1.1, N, t, { y: lerp(G0, G0 - 1.3, k) + (k >= 1 ? .1 * Math.sin(t * 3) : 0), lean: -1.2 * k, fly: k < 1 ? k * 1.4 : 0, armL: [2.8, -.6 + .3 * Math.sin(t * 8)], armR: [2.8, .6 - .3 * Math.sin(t * 8)], elbowL: .2, elbowR: .2 }); FL.userData.airborne = true; }
  mariners.slice(0, 2).forEach((m, i) => go(m, arrive('qi', -1.4 + i * 2.8, 3, .5 + i * .2), t));
  // Aaron on his wolf, the pack
  ride(WOLVES[0], AA, arrive('yan', 0, 0, .3), t);
  // in the chaos the wolves chase the piglins round in circles
  WOLVES.slice(1).forEach((w, i) => { if (t < chaos0 + .4) go(w, arrive('yan', -2.4 + i * 2.4, 2.6, .5 + i * .2), t); else { const u = t - chaos0 - .4, a = u * 1.6 + i * 2.1, r = 4.6; act(w, { x: CAMPS.jin[0] - 2 + Math.cos(a) * r, z: CAMPS.jin[1] + 1 + Math.sin(a) * r, yaw: facing(-Math.sin(a), Math.cos(a)), phase: u * 11 + i, stride: .5, run: 1 }, t); } });
  piglins.forEach((p, i) => { if (t < chaos0) go(p, arrive('jin', -2 + i * 2, 3, .6 + i * .2), t); else { const u = t - chaos0, a = u * 1.6 + i * 2.1 + .7, r = 4.6; act(p, { x: CAMPS.jin[0] - 2 + Math.cos(a) * r, z: CAMPS.jin[1] + 1 + Math.sin(a) * r, yaw: facing(-Math.sin(a), Math.cos(a)), phase: u * 12 + i, stride: .62, run: 1 }, t, { armL: [2.6, -.4], armR: [2.6, .4] }); } });
  // George on his horse, Tusker on his hoglin
  ride(HORSE, GE, arrive('jin', -1.4, 0, .1), t); ride(HOG, TU, arrive('jin', 1.6, 0, .3), t);
  // the ravager steps on a frog: the frog squashes flat... then pops up again
  if (t > SQUASH - 1.4 && t < SQUASH + 4) {
    const k = clamp((t - SQUASH) / .12), pop = clamp((t - SQUASH - 1.6) / .3);
    still(FROGS[0], CAMPS.chu[0] - 2.4 + 6, CAMPS.chu[1] - 2, E, t, { y: G0, squash: 1 - .8 * k + .8 * pop });
    ride(RAV[1], null, [[SQUASH - 1.4, CAMPS.chu[0] + 3.6 - 4, CAMPS.chu[1] - 2], [SQUASH + .6, CAMPS.chu[0] + 3.6 + 2.6, CAMPS.chu[1] - 2, { yaw: E }]], t);
  }
  // on the balcony: the king and Selene with cocoa; the king laughs over the parapet; Glint gets his emeralds
  COCOA[0].visible = true; K.props.cup.visible = true;
  at(K, GX - .8, BAL_Z, GX - .8, 100, t, { y: WALL_TOP, armR: t > X('k-joke', -.2) && t < X('n-chaos') ? [2.4, .4] : t > X('k-laughed') ? [2.8, .3] : [1.2, .2], elbowR: .5, armL: t > X('k-laughed') ? [2.8, -.3] : undefined, lean: t > X('k-joke') && t < X('k-joke', 2) ? -.25 + .1 * Math.sin(t * 14) : 0 });
  at(SE, GX + .8, BAL_Z, GX + .8, 100, t, t > X('s-laugh', -.1) && t < X('k-laughed', 1) ? { y: WALL_TOP, lean: .3 + .1 * Math.sin(t * 15), headPitch: -.18, armL: [.45, .3], armR: [.45, -.3], elbowL: 1.7, elbowR: 1.7 } : { y: WALL_TOP, armR: [1.2, .1], elbowR: 1.4 });
  at(GL, GX + 2.6, BAL_Z - .6, GX + 2.6, 100, t, t > X('k-laughed', 1) ? { y: WALL_TOP, lean: .6, armL: [.8, .2], armR: [.8, -.2], elbowL: 1.6, elbowR: 1.6 } : { y: WALL_TOP });
  STD.qin.visible = STD.chu.visible = STD.qi.visible = STD.yan.visible = STD.jin.visible = true;
  for (const [k, [x, z]] of Object.entries(CAMPS)) { STD[k].position.set(x + 2.6, G0, z + 4.6); }
}
// 9 · again and again: half the lords; then only Florin on his pig; then nobody
function directAgain(t) {
  at(K, GX - .8, BAL_Z, GX - .8, 100, t, { y: WALL_TOP, armR: [2.6 + (t > AGAIN3 ? .3 * Math.sin(t * 8) : 0), .3], elbowR: .2 }); at(SE, GX + .8, BAL_Z, GX + .8, 100, t, { y: WALL_TOP });
  if (t < AGAIN3 - .2) {
    ride(HORSE, GE, [[AGAIN2 - 3, GX + 14, 124], [AGAIN2 + 2, GX + 6, 96, { yaw: N }]], t);
    ride(HOG, TU, [[AGAIN2 - 2.6, GX + 17, 124], [AGAIN2 + 2.4, GX + 9, 97, { yaw: N }]], t);
    go(VI, [[AGAIN2 - 3.4, GX - 10, 124], [AGAIN2 + 1.8, GX - 6, 96, { yaw: N }]], t);
  } else if (t < X('n-nobody-came', -.4)) {
    const turn = X('florin-done', 1.2);
    CARROT.visible = true;
    ride(PIG, FL, [[AGAIN3 - .3, GX + 1, 112], [X('florin-done', -1.2), GX + 1, 92, { yaw: N }], [turn, GX + 1, 92, { yaw: S }], [turn + 4, GX + 1, 106]], t, { armL: [1.5, -.2], elbowL: .4, armR: t > X('florin-done', -.2) && t < turn ? [2.6, .5] : [.9, .2], elbowR: .3 });
  }
  if (t > X('n-nobody-came', -.4)) { at(PE, LX + 2, LZ + 2, LX + 14, LZ + 14, t, { y: TOWER_Y, sit: true, seat: TOWER_Y + .45, headPitch: .3, armR: [1.6, .3], elbowR: 2.2 }); }
}
// 10 · the rift: Maren sent away; Mordrek at the obsidian door; the End-Walkers come out
function directRift(t) {
  if (t < X('n-queen', 5.2)) {
    // the throne: Selene crowned; Maren led away down the steps by two guards
    at(K, TH[0] + .6, TH[1] + 1.2, TH[0] - .6, TH[1] + 1.2, t, { y: DAIS_Y, armR: [2.2, .2], elbowR: .5 });
    at(SE, TH[0] - .6, TH[1] + 1.2, TH[0] + .6, TH[1] + 1.2, t, { y: DAIS_Y, lean: .1 });
    go(MA, [[X('n-queen', -.4), TH[0] - 1.6, TH[1] + 2.6], [X('n-queen', 5.4), TH[0] - 3, 12, { yaw: S }]], t, { headPitch: .3, armL: [.9, -.1], elbowL: 1.6 });
    guards.slice(4, 6).forEach((g, i) => go(g, [[X('n-queen', -.2), TH[0] - 2.8 + i * 2.2, TH[1] + 3], [X('n-queen', 5.6), TH[0] - 4.2 + i * 2.6, 13.2, { yaw: S }]], t));
    return;
  }
  // Mordrek before the door with his staff; the door opens; the End-Walkers step out and walk past him; Vex-Ahl last
  at(MO, DX + 1.6, DZ - 7, DX, DZ, t, t > X('n-door', -.2) && t < OPEN + 2 ? { armR: [2.6, .2], elbowR: .2, lean: -.1 } : { armR: [1.2, .2], elbowR: .4 });
  const out = (i, lag) => [[OPEN + 2 + lag, DX - 2 + (i % 3) * 2, DZ - .5], [OPEN + 6.5 + lag, DX - 6 + (i % 5) * 3, DZ - 8 - (i % 2) * 2.4, { yaw: N }]];
  enders.slice(0, 6).forEach((e, i) => { if (t > OPEN + 1.8 + i * .45) go(e, out(i, i * .45), t); });
  if (t > X('void-take', -2.6)) go(VL, [[X('void-take', -2.6), DX, DZ - .4], [X('void-take', -.3), DX, DZ - 3.6, { yaw: N }]], t, t > X('void-take', 1.4) ? { armR: [2.8, .2], elbowR: .2 } : {});
}
// 11 · the siege: the End-Walkers' charge, blinks onto the walls, arrows, the ram, the gate; the king begs
const RAM_HITS = [0, 1.4, 2.8, 4.2, 5.4].map(k => RAM0 + k);
const ATTACK = enders.map((e, i) => ({ e, lane: -12 + (i % 5) * 6 + (i > 4 ? 3 : 0), row: Math.floor(i / 5), seed: i }));
const DEFEND = guards.slice(0, 7).map((s, i) => ({ s, x: GX - 5 + (i % 4) * 3.2, z: 72.5 - Math.floor(i / 4) * 2.2 }));
const PAIRS = DEFEND.slice(0, 4).map((d, i) => ({ d, e: enders[i], blows: duel(BURST + .8 + i * .3, LAST + 5, .9, i + 3) }));
for (const p of PAIRS) clashesOf(p.blows, [p.d.x, G0 + 1.5, p.d.z + .85]);
const BR_BLOWS = duel(LAST - .4, X('n-bram-fell', 3), .75, 11);
clashesOf(BR_BLOWS, [GX + .1, G0 + 1.6, 75.25]);
function directSiege(t) {
  const tf = hitstop(t), inside = t > BURST - .6;
  if (t < X('b-go', 1)) at(K, GX - .8, BAL_Z, GX - .8, 110, t, { y: WALL_TOP, armR: t > X('k-help', -.2) && t < XE('k-help') ? [2.6, .4] : [1.4, .3], elbowR: .4, armL: [1.4, -.3], elbowL: .4, lean: -.1 });
  // archers on the wall: draw, loose, draw again
  guards.slice(7, 10).forEach((s, i) => { const draw = (t * .8 + i * .37) % 1, ax = [GX - 10, GX + 10.5, GX + 14][i]; at(s, ax, BAL_Z, ax, 110, t, { y: WALL_TOP, armL: [1.6, -.1], elbowL: .1, armR: [1.6, .3 + .2 * draw], elbowR: 1.4 + draw, twist: -.3 }); });
  // the charge: End-Walkers blink across the field in jumps, the last jump onto the wall's top or to the gate
  for (const { e, lane, row, seed } of ATTACK) {
    if (inside && PAIRS.some(p => p.e === e)) continue;
    const x = GX + lane, pts = [[0, x, 124 + row * 3, undefined, N]];
    for (let k = 1; k <= 4; k++) pts.push([CHARGE + k * ENDER_BLINK * 2 + seed * .17 + row * .3, x + Math.sin(seed + k) * 2, 124 + row * 3 - k * 9, undefined, N]);
    if (seed % 3 === 0) pts.push([CHARGE + 10 * ENDER_BLINK + seed * .17, GX + clamp(.3 * lane + (seed - 5) * .3, -4, 4), BAL_Z - .6, WALL_TOP, S]);
    blinker(e, pts, t, t > CHARGE + 6 ? { armL: [2.4, -.3], armR: [2.4, .3], elbowL: .3, elbowR: .3, headPitch: -.2 } : {});
  }
  // the ram, pushed by thralls over the bridge; the gate bursts
  if (t > RAM0 - 4 && t < BURST + 1) {
    RAM.visible = true; const k = ease(clamp((t - (RAM0 - 4)) / 3.6)); RAM.position.set(GX, G0, lerp(96, 81.6, k)); RAM.rotation.y = 0;
    RAM.userData.log.position.z = RAM_HITS.reduce((a, h) => { const u = t - h; return u > -.8 && u < .3 ? (u < 0 ? .9 * (-u / .8) : 0) : a; }, 0);
  }
  if (inside) {
    for (const p of PAIRS) {
      const { d, e } = p, fallen = d.s === guards[1] && t > LAST + 1.4;
      at(d.s, d.x, d.z, d.x, 80, t, fallen ? { kneel: 1, lean: .6, armR: [.4, .2] } : fightPose(p.blows, 0, tf));
      at(e, d.x + (d.x > GX ? -.2 : .2), d.z + 1.8, d.x, d.z, t, fightPose(p.blows, 1, tf));
    }
    DEFEND.slice(4).forEach((d, i) => {
      if (i < 2) {
        const u = t - BURST, x0 = GX + (i ? 1.6 : -1.6), z0 = 75.6, vz = -4.2 - i * .6, vy = 3.4, x1 = x0 + (i ? 1.2 : -1.2) * Math.min(u, .7);
        if (u < 0) { at(d.s, x0, z0, x0, 80, t, { armL: [1.9, -.2], elbowL: .4, armR: [.9, .15], elbowR: .9, legL: .35, kneeL: .3, legR: -.4, crouch: .12, lean: .25 }); return; }
        const fl = Math.min(u, .62), y = G0 + vy * fl - 4.9 * fl * fl, z = z0 + vz * fl + (u > .62 ? vz * .25 * Math.min(1, (u - .62) / .4) : 0);
        still(d.s, x1, z, S, t, { y: Math.max(G0, y), lie: u > .62 ? 'back' : undefined, fly: u < .62 ? -2.2 * fl / .62 : 0, armL: [2.6, -.8], armR: [2.6, .8], legL: .6, legR: .2, kneeL: .5 }); d.s.userData.airborne = true;
        return;
      }
      at(d.s, d.x, d.z - 3, d.x, 80, t, { armL: [1.2, -.25], elbowL: 1.2, armR: [.9, .15], elbowR: .9, legL: .35, kneeL: .3, legR: -.4, crouch: .1 });
    });
    const fallB = clamp((t - X('n-bram-fell', 2.4)) / .8);
    at(BR, GX, 74.4, GX, 80, t, fallB > 0 ? { kneel: Math.min(1, fallB * 2), lie: fallB > .7 ? 'back' : undefined, lean: -.3 * fallB, armR: [.6, .3] } : t < X('b-go', 1) ? { armR: [2.6, .2], elbowR: .2, armL: [1.2, -.3], look: K, lookAmt: .4 } : fightPose(BR_BLOWS, 0, tf));
    at(VL, GX + .2, 76.2, GX, 74.4, t, fightPose(BR_BLOWS, 1, tf));
    if (t > X('b-go', .6)) go(K, [[X('b-go', .6), GX - .8, BAL_Z], [X('b-go', 4.6), GX - 3.6, BAL_Z - .8]], t, { y: WALL_TOP });
  }
}
// the beacon at the siege; the realms that do not come
function directSiegeBeacon(t) {
  PE.props.torch.visible = t < SIEGE_LIT + .3; PE.props.torch.userData.light.intensity = 4;
  at(PE, LX - 2, LZ, LX, LZ, t, t < SIEGE_LIT + .3 ? { y: TOWER_Y, armR: [1.4, .2], elbowR: .4, lean: .3 } : { y: TOWER_Y, headPitch: .25, armL: [.3, -.1], armR: [.3, .1] });
}
function directRealmsNo(t) {
  // Ignis watches the beam from his tower and turns his back on it
  const turn = X('ignis-burn', 1.4);
  still(IG, QIN.x, -4.5, t < turn ? yawTo(QIN.x, -4.5, LX, LZ) : yawTo(QIN.x, -4.5, QIN.x, 30), t, { y: QIN.top });
  // Florin in bed: he lifts his head, rolls over
  const roll = clamp((t - X('florin-bed', 1.6)) / .6);
  still(FL, VX - 2.5, VZ - 1.3, S, t, { lie: roll > .5 ? 'front' : 'back', y: G0 + .55, headPitch: roll > 0 ? 0 : -.5 * clamp((t - X('florin-bed', -1.4)) / .5), armL: [0, -.2], armR: [0, .2] });
  BED.userData.quilt.position.y = .5; BED.userData.quilt.rotation.x = 0;
  // Aaron on the rampart: a long look, one word, and he walks away
  if (t < X('aaron-no', 1)) at(AA, YAN.x, YAN.z, LX, LZ, t, { y: YAN.y }); else go(AA, [[X('aaron-no', 1), YAN.x, YAN.z], [X('aaron-no', 4), YAN.x + 5, YAN.z]], t, { y: YAN.y });
  // George and Tusker in the yard: each waiting for the other to decide
  at(GE, JIN.x - 1.4, JIN.z, JIN.x + 1.6, JIN.z, t, { y: JIN.y, armR: t > X('george-go', -.2) ? [1.4, .4] : undefined, elbowR: .6 });
  at(TU, JIN.x + 1.6, JIN.z, JIN.x - 1.4, JIN.z, t, { y: JIN.y, armL: [2.2, -.1], elbowL: 1.9, armR: [2.2, .1], elbowR: 1.9 });
  // Vira on her dock, smiling at the beam
  at(VI, CHU.x, CHU.z, LX, LZ, t, { y: CHU.y, armR: [1.3, .2], elbowR: 1.2 });
}
// 12 · the fall: the king flees up to the Great Beacon; the End-Walkers blink in round him; the crown falls
function directFall(t) {
  const f0 = X('n-peak', -3), top = X('n-peak', 4.6);
  if (t < top) go(K, [[f0, LX + 14, LZ + 16], [top, LX + 6.5, LZ + 8, { yaw: yawTo(LX + 6.5, LZ + 8, LX, LZ) }]], t, { armL: [2, -.4], armR: [-.6, .3], lean: .2 });
  else at(K, LX + 2, LZ + 2, LX, LZ, t, { y: TOWER_Y, kneel: t > X('k-why', -.6) ? 1 : 0, lean: .2, armL: [.9, -.3], armR: [.9, .3], elbowL: .6, elbowR: .6, headPitch: t > X('k-why', -.4) ? -.25 : .1 });
  at(PE, LX - 2, LZ + 2, LX + 2, LZ + 2, t, { y: TOWER_Y, armR: [.9, .2], elbowR: 1.2 });
  // the End-Walkers blink in onto the battlements round the platform, one after another
  const ring = [[LX - 2, LZ - 2], [LX + 2, LZ - 2], [LX, LZ - 2], [LX - 2, LZ], [LX + 2, LZ]];
  enders.slice(0, 5).forEach((e, i) => { const tb = X('n-peak', 5.2) + i * .7; if (t > tb - .3) blinker(e, [[tb - .3, ring[i][0], ring[i][1], TOWER_Y, yawTo(ring[i][0], ring[i][1], LX + 2, LZ + 2)], [tb, ring[i][0], ring[i][1], TOWER_Y, yawTo(ring[i][0], ring[i][1], LX + 2, LZ + 2)]], t); });
  if (t > X('k-why', -1.4)) blinker(VL, [[X('k-why', -1.4), LX + 2, LZ - 1, TOWER_Y, N], [X('k-why', -1.1), LX + 2, LZ - 1, TOWER_Y, S]], t, t > XE('pell-taught', -.4) ? { armR: [3, .2], elbowR: .2 } : {});
  // the crown: knocked off as the cut comes; it falls from the tower and lands in the ash below
  if (t >= CROWN_FALL) {
    const u = Math.min(t - CROWN_FALL, 1.6), k = u / 1.6, y0 = TOWER_Y + 1.9, y1 = CROWN_REST[1];
    FALLEN.visible = true; FALLEN.position.set(lerp(LX + 2, CROWN_REST[0], k), Math.max(y1, y0 + 2 * u - 4.9 * u * u), lerp(LZ + 2, CROWN_REST[2], k)); FALLEN.rotation.set(-3 * k, .6, 2 * k);
  }
}
// 13 · ashes: the Citadel burnt; the crown in the ash; Ignis at sunset; Jin's banner tears
function directAshes(t) {
  if (t > X('n-ruins', 2) && t < X('n-trust', -1)) { FALLEN.visible = true; FALLEN.position.set(...CROWN_REST); FALLEN.rotation.set(.2, .6, .35); }
  if (t > X('ignis-strongest', -1.5) && t < X('n-jin-split', -.3)) at(IG, QIN.x, -4.5, QIN.x + 20, 30, t, { y: QIN.top, armR: t > X('ignis-strongest', 1.5) ? [1.6, .2] : undefined, elbowR: 1.9 });
  if (t > X('n-jin-split', -.6)) { at(GE, JIN.x - 3.5, JIN.z + 3.6, JIN.x - 6, JIN.z + 9, t, { look: TU, lookAmt: .5 }); at(TU, JIN.x + 3.5, JIN.z + 3.6, JIN.x + 6, JIN.z + 9, t, { look: GE, lookAmt: .5 }); }
}

// ------------------------------------------------------------------ light: one look per scene
const LOOK = {
  day: { sun: [-.45, .78, .45], sunColor: 0xfff0d8, sunI: 3.4, hemiSky: 0xd8e6f6, hemiGround: 0x8a8a6a, hemiI: 1.6, top: 0x5f98d8, horizon: 0xdfe8ee, glow: 0xfff2d0, fog: 0xd4dde4, exposure: 1.0, hills: 0x8a9a8a },
  coast: { sun: [.5, .7, .3], sunColor: 0xfff4e0, sunI: 3.8, hemiSky: 0xd8ecff, hemiGround: 0xc8b890, hemiI: 1.8, top: 0x4a90e0, horizon: 0xe8f2f8, glow: 0xfff6e0, fog: 0xdce8f0, exposure: 1.0, hills: 0x9aaab8 },
  dusk: { sun: [-.7, .16, -.7], sunColor: 0xffa060, sunI: 2.8, hemiSky: 0xa088c0, hemiGround: 0x5a4030, hemiI: .9, top: 0x34428a, horizon: 0xffa868, glow: 0xffb070, fog: 0xc08870, exposure: 1.05, hills: 0x5a4a6a },
  volcano: { sun: [-.6, .18, .7], sunColor: 0xff8a4a, sunI: 2.6, hemiSky: 0x8a5a50, hemiGround: 0x4a2a1e, hemiI: 1.0, top: 0x2a1a24, horizon: 0xd8703a, glow: 0xff8040, fog: 0x7a4030, exposure: 1.15, hills: 0x2a1a1c },
  swamp: { sun: [.3, .4, .5], sunColor: 0x9ad8c8, sunI: 1.2, hemiSky: 0x5a7a7a, hemiGround: 0x2a3a2a, hemiI: 1.0, top: 0x1a2a30, horizon: 0x5a7a78, glow: 0x7ab0a8, fog: 0x4a6a68, exposure: 1.3, hills: 0x2a3a3a },
  snow: { sun: [.4, .3, .6], sunColor: 0xd8e4f4, sunI: 1.6, hemiSky: 0xb8c8d8, hemiGround: 0x8a98a8, hemiI: 1.5, top: 0x6a7a90, horizon: 0xc8d4e0, glow: 0xdce4ee, fog: 0xb8c4d0, exposure: 1.05, hills: 0x8a98a8 },
  night: { sun: [.3, .6, .4], sunColor: 0x8aa8ff, sunI: 1.2, hemiSky: 0x5a6aa0, hemiGround: 0x22283a, hemiI: .85, top: 0x081028, horizon: 0x1c2a50, glow: 0x5a7ac0, fog: 0x101a30, exposure: 1.35, hills: 0x141a2c },
  dawn: { sun: [.75, .22, .1], sunColor: 0xffc890, sunI: 2.6, hemiSky: 0xc0a8d0, hemiGround: 0x5a4a40, hemiI: 1.1, top: 0x5a7ab8, horizon: 0xffc8a0, glow: 0xffd0a0, fog: 0xd8b8b0, exposure: 1.05, hills: 0x7a7090 },
  void: { sun: [-.4, .3, .7], sunColor: 0xc89aff, sunI: 1.6, hemiSky: 0x5a3a7a, hemiGround: 0x1a1020, hemiI: 1.0, top: 0x10061c, horizon: 0x6a2a8a, glow: 0xc04af0, fog: 0x2a1438, exposure: 1.3, hills: 0x140a1c },
  fire: { sun: [-.6, .2, .7], sunColor: 0xff8a4a, sunI: 2.8, hemiSky: 0x9a6a70, hemiGround: 0x4a2a1e, hemiI: 1.15, top: 0x2a1a30, horizon: 0xc0603a, glow: 0xff8040, fog: 0x6a3a30, exposure: 1.25, hills: 0x1a1016 },
  ash: { sun: [-.4, .5, .6], sunColor: 0xd8c8b0, sunI: 2.2, hemiSky: 0x9a9a9a, hemiGround: 0x4a4440, hemiI: 1.3, top: 0x6a7080, horizon: 0xb0a898, glow: 0xd8c0a0, fog: 0x9a948a, exposure: 1.05, hills: 0x4a4a52 },
};
const SETS = {
  oath: { look: 'day', focus: [GX, G0, 30] }, qin: { look: 'volcano', focus: [QIN.x, G0, 0], key: 3 }, chu: { look: 'swamp', focus: [CHU.x, G0, CHU.z], key: 4 }, qi: { look: 'coast', focus: [101, G0, 34] }, yan: { look: 'snow', focus: [YAN.x, G0, -60] }, jin: { look: 'day', focus: [JIN.x, G0, -72] },
  beacon: { look: 'day', focus: [LX, TOWER_Y, LZ] }, garden: { look: 'day', focus: [CX, G0, CZ] }, scheme: { look: 'dusk', focus: [TH[0], G0 + 3, 2], key: 4 },
  light: { look: 'night', focus: [LX, TOWER_Y, LZ], key: 3 }, realms: { look: 'night', focus: [QIN.x, G0, 0], key: 4 }, rchu: { look: 'night', focus: [CHU.x, G0, CHU.z], key: 4 }, rqi: { look: 'night', focus: [VX, G0, VZ], lamps: [84, 72, 96, 84], key: 4 }, ryan: { look: 'night', focus: [YAN.x, G0, YAN.z], key: 4 }, rjin: { look: 'night', focus: [JIN.x, G0, JIN.z], key: 4 },
  ride: { look: 'night', focus: [0, G0, -40], key: 3 }, prank: { look: 'dawn', focus: [GX, G0, 95] }, again: { look: 'dawn', focus: [GX, G0, 95] },
  rift: { look: 'dusk', focus: [TH[0], G0, 4] }, rvoid: { look: 'void', focus: [DX, G0, DZ], key: 3 },
  siege: { look: 'fire', focus: [GX, G0, 84], key: 2 }, sbeacon: { look: 'night', focus: [LX, TOWER_Y, LZ], key: 3 },
  nqin: { look: 'night', focus: [QIN.x, G0, 0], key: 4 }, nqi: { look: 'night', focus: [VX, G0, VZ], lamps: [84, 72, 96, 84], key: 4 }, nyan: { look: 'night', focus: [YAN.x, G0, YAN.z], key: 4 }, njin: { look: 'night', focus: [JIN.x, G0, JIN.z], key: 4 }, nchu: { look: 'night', focus: [CHU.x, G0, CHU.z], key: 4 },
  fall: { look: 'night', focus: [LX, TOWER_Y, LZ], key: 3 }, ashes: { look: 'ash', focus: [GX, G0, 40] }, aqin: { look: 'dusk', focus: [QIN.x, G0, 0], key: 3 }, ajin: { look: 'ash', focus: [JIN.x, G0, JIN.z] },
};
const mixLook = (a, b, k) => Object.fromEntries(Object.keys(a).map(key => [key, ['sunColor', 'hemiSky', 'hemiGround', 'top', 'horizon', 'glow', 'fog', 'hills'].includes(key) ? new T.Color(a[key]).lerp(new T.Color(b[key]), k).getHex() : Array.isArray(a[key]) ? a[key].map((x, i) => lerp(x, b[key][i], k)) : lerp(a[key], b[key], k)]));
function light(name, t) {
  const S0 = SETS[name] ?? SETS.oath;
  let base = LOOK[S0.look];
  if (name === 'again') base = t > X('n-nobody-came', -.4) ? LOOK.night : LOOK.dawn;
  if (name === 'ride') base = mixLook(LOOK.night, LOOK.dawn, ease(clamp((t - X('n-dawn', -1)) / 3)));
  if (name === 'rift' && t > X('n-queen', 5.2)) base = LOOK.void;
  const Lk = { ...base, ...S0.tint, focus: S0.focus };
  applyLook(stage, Lk, { fogNear: 80, fogFar: ['night', 'void', 'swamp'].includes(S0.look) ? 260 : 360 });
  const mixHex = (a, b, k) => { const c = i => Math.round(((a >> i) & 255) * (1 - k) + ((b >> i) & 255) * k); return (c(16) << 16) | (c(8) << 8) | c(0); };
  for (const p of hillPairs) p.sh.uniforms.color.value.setHex(p.orig.userData.far ? mixHex(Lk.hills, Lk.horizon, .3) : Lk.hills);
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
const push = (p, l, f = 40, d = .6, f1 = f) => { const P = v(...p), Lv = v(...l), dir = Lv.clone().sub(P).normalize(); return C.move(p, P.clone().addScaledVector(dir, d).toArray(), l, l, f, f1); };
const mv = (p0, p1, l0, l1, f0 = 40, f1 = f0) => C.move(p0, p1, l0, l1, f0, f1);
const follow = (a, off, lookOff = [0, 0, 0], fov = 34) => () => { const h = headPos(a, v()); return { pos: h.clone().add(v(...off)), look: h.clone().add(v(...lookOff)), fov }; };
// a face shot keeps the lens at least 2.2 m off (the shot check's rule); closer framing comes from a longer lens
const fr = (a, dist = 1.6, side = .4, up = 0, fov = 30, fov1) => { if (dist < 2.2) { fov *= dist / 2.2; if (fov1) fov1 *= dist / 2.2; side *= 2.2 / dist; dist = 2.2; } return Object.assign(C.front(a, { dist, side, up, fov, fov1 }), { cover: { a, dist, side, up, fov } }); };
const track = (a, off, lookOff = [0, -.3, 0], fov = 40) => follow(a, off, lookOff, fov);
/** From the dais beside the throne (the king's view), on a lord presenting below. */
const pov = (a, side = 1, fov = 26) => () => ({ pos: v(TH[0] + side * 1.5, DAIS_Y + 1.75, TH[1] + 3), look: headPos(a, v()).add(v(0, -.15, 0)), fov });
const PY = TOWER_Y, BY = WALL_TOP;
const shots = [
  // 1 · the Hallowed Crown
  shot(0, 'oath', 'The Hallowed Citadel', mv([GX + 60, G0 + 46, 150], [GX + 20, G0 + 34, 112], [GX, G0 + 6, 30], [GX, G0 + 8, 10], 42, 40)),
  shot(X('n-open', 3.6), 'oath', 'The throne', mv([GX + 12, G0 + 8, 22], [GX + 8, G0 + 6, 16], [TH[0], G0 + 6, 0], [TH[0], G0 + 5, 0], 40)),
  shot(X('n-five-a', 1.6), 'qin', 'The Redstone Legion', mv([QIN.x + 6, G0 + 1.4, 18], [QIN.x + 4, G0 + 1.2, 15], [QIN.x, QIN.top + 2, -4], [QIN.x, QIN.top + 1.4, -4], 44), { focus: IG }),
  shot(X('n-five-a', 5.4), 'chu', 'The Bog-Benders', mv([CHU.x + 12, G0 + 3, CHU.z + 10], [CHU.x + 9, G0 + 2.6, CHU.z + 8], [CHU.x - 2, G0 + 3, CHU.z], [CHU.x - 1, G0 + 3, CHU.z], 42), { focus: VI }),
  shot(X('n-five-b', -.2), 'qi', 'The Merchant Lords', mv([110, G0 + 5, 44], [107, G0 + 3, 40], [101, G0 + 2, 33], [100.5, G0 + 1.8, 34], 44), { focus: FL }),
  shot(X('n-five-b', 3.2), 'yan', 'The Frost-Iron Vigil', mv([YAN.x + 8, G0 + 2, -46], [YAN.x + 6, G0 + 2.4, -48], [YAN.x, YAN.y + 1.6, YAN.z], [YAN.x, YAN.y + 1.8, YAN.z], 40), { focus: AA }),
  shot(X('n-five-b', 6.4), 'jin', 'Jin, the Grand Citadel', mv([JIN.x + 3, G0 + 2.6, -63], [JIN.x + 2, G0 + 2.8, -65], [JIN.x, G0 + 3, -76], [JIN.x, G0 + 3.4, -76], 40), { focus: GE }),
  shot(X('n-oath', -.8), 'oath', 'The lords climb the avenue', track(IG, [3.4, .4, -6.5], [0, -.4, 2], 40), { focus: IG }),
  shot(X('h-ignis', -.8), 'oath', 'The court', mv([GX + 3, G0 + 4.2, 19], [GX + 2.6, G0 + 3.8, 16.4], [TH[0], DAIS_Y + 1.6, TH[1]], [TH[0], DAIS_Y + 1.5, TH[1]], 42), { focus: K }),
  shot(X('ignis-gift', -.3), 'oath', 'Ignis', pov(IG, -1, 24), { focus: IG }),
  shot(X('h-vira', -.2), 'oath', 'The herald', fr(HE, 2.4, -.5, .05, 32), { focus: HE }),
  shot(X('vira-gift', -.3), 'oath', 'A potion of friendship', pov(VI, 1, 22), { focus: VI }),
  shot(X('vira-gift', 2.6), 'oath', 'The court steps back', fx([GX - 2, G0 + 2.4, 18], [GX - 2, G0 + 1.8, 8], 46)),
  shot(X('h-florin', -.2), 'oath', 'Lord Florin', pov(FL, -1, 32), { focus: FL }),
  shot(X('florin-gift', 1.4), 'oath', 'The heaviest', fx([GX - 2.8, G0 + 1.4, STEP_Z + 3.4], [GX, G0 + 1, STEP_Z], 40), { focus: FL }),
  shot(X('aaron-gift', -.3), 'oath', 'Ice from the top of the world', pov(AA, 1, 24), { focus: AA }),
  shot(X('aaron-gift', 2.8), 'oath', 'It was bigger', fx([TH[0] + 1.5, DAIS_Y + 1.75, TH[1] + 3], [GX, G0 + 1.3, STEP_Z - .4], 18), { focus: AA }),
  shot(X('george-gift', -.3), 'oath', 'Old George', pov(GE, -1, 26), { focus: GE }),
  shot(X('george-ate', -.2), 'oath', 'Tusker', pov(TU, 1, 30), { focus: TU }),
  shot(X('k-oath', -.6), 'oath', 'Five banners, one oath', fr(K, 3.0, .4, -.3, 34, 30), { focus: K }),
  shot(XE('k-oath', .1), 'oath', 'They bow', fx([TH[0], DAIS_Y + 4.6, TH[1] + 1], [GX, G0 + 1, 13], 50)),
  // 2 · the Great Beacon
  shot(X('n-beacons', -1.4), 'beacon', 'The Great Beacon', mv([LX + 40, PEAK_Y + 10, LZ + 46], [LX + 26, PEAK_Y + 14, LZ + 30], [LX, PEAK_Y + 6, LZ], [LX, PEAK_Y + 8, LZ], 40)),
  shot(X('n-signal', -.3), 'beacon', 'Tower to tower', mv([LX - 4, PY + 3, LZ - 4], [LX - 4.5, PY + 3.4, LZ - 3], [LX + 60, PY - 10, LZ + 40], [TOWERS.jin[0], G0 + 10, TOWERS.jin[2]], 44)),
  shot(X('pell-forty', -.4), 'beacon', 'Old Pell', fr(PE, 2.6, .8, .2, 34), { focus: PE }),
  shot(X('pell-shine', -.3), 'beacon', 'Lovely shine', fx([LX - 4.4, PY + 1.6, LZ - 3.4], [LX - .6, PY + 1.6, LZ - .6], 34), { focus: PE }),
  // 3 · the garden
  shot(X('n-young-king', -1.2), 'garden', 'The garden', mv([44, G0 + 9, 18], [48, G0 + 7, 14], [CX, G0 + 1, CZ], [CX, G0 + 1.4, CZ], 42)),
  shot(X('n-lazy', -.2), 'garden', 'Feasts and fireworks', fr(K, 3.0, .9, .1, 34), { focus: K }),
  shot(X('bram-warn', -.4), 'garden', 'Bram', fx([CX - 5.4, G0 + 1.5, CZ + 5.6], [CX - 2.2, G0 + 1.2, CZ + 2.4], 30), { focus: BR }),
  shot(X('k-tomorrow', -.2), 'garden', 'Tomorrow', fr(K, 2.2, .4, .05, 28), { focus: K }),
  shot(X('n-selene', -.4), 'garden', 'Selene arrives', mv([CX - 6, G0 + 1.6, CZ + 12], [CX - 5, G0 + 1.7, CZ + 11], [CX - 12, G0 + 1.6, CZ + 5], [CX - 4, G0 + 1.6, CZ + 3.4], 38), { focus: SE }),
  shot(X('n-selene', 3.6), 'garden', 'Selene', fr(SE, 2.4, .5, .05, 28), { focus: SE }),
  shot(X('k-beautiful', -.4), 'garden', 'Beautiful!', fx([CX - 4.6, G0 + 1.7, CZ + 5.8], [CX - .9, G0 + 1.7, CZ + 2.2], 30), { focus: K }),
  shot(X('n-never-laughed', -.2), 'garden', 'She never laughed', fr(SE, 2.2, .25, .05, 24, 21), { focus: SE }),
  shot(X('k-thousand', -.4), 'garden', 'A thousand emeralds', fx([CX - .6, G0 + 1.2, CZ + 6.6], [CX - .9, G0 + 1.9, CZ + 2.2], 36), { focus: K }),
  shot(X('n-montage', -.6), 'garden', 'The jester', fx([CX + 4.6, G0 + 1.6, CZ + 9], [CX + .4, G0 + 1.2, CZ + 3.4], 40), { focus: JE }),
  shot(X('n-montage', 1.2), 'garden', 'Into the fountain', fx([FX + 4.4, G0 + 1.8, FZ - 1], [FX - .4, G0 + .6, FZ - 3.6], 38), { focus: JE }),
  shot(X('n-montage', 3.0), 'garden', 'The slime', fx([CX + 5.6, G0 + 1.4, CZ + 9.4], [CX + 2.2, G0 + .9, CZ + 4.6], 38), { focus: JE }),
  shot(X('n-montage', 6.2), 'garden', 'The king dances', fr(K, 3.4, .6, .1, 38), { focus: K }),
  shot(X('s-not-funny', -.4), 'garden', 'Not funny', fr(SE, 2.2, .2, .05, 22), { focus: SE }),
  shot(XE('s-not-funny', .15), 'garden', 'Frozen', fr(K, 3.0, .9, .1, 34), { focus: K }),
  // 4 · the scheme
  shot(X('g-plan', -1.4), 'scheme', 'Glint slips in', mv([TH[0] + 4.6, DAIS_Y + 1.6, TH[1] + 4.6], [TH[0] + 3.8, DAIS_Y + 1.6, TH[1] + 4], [TH[0] + 1, DAIS_Y + 1.4, TH[1] + .9], [TH[0] + .6, DAIS_Y + 1.5, TH[1] + .6], 32), { focus: GL }),
  shot(X('g-light', -.2), 'scheme', 'The whisper', fx([TH[0] + 1.9, DAIS_Y + 1.6, TH[1] + 2.9], [TH[0] + .5, DAIS_Y + 1.4, TH[1] + .6], 34), { focus: GL }),
  shot(X('b-no', -.4), 'scheme', 'No!', fx([TH[0] - 3.4, DAIS_Y + 1.6, TH[1] + 4.2], [TH[0] - 1.6, DAIS_Y + 1.6, TH[1] + 1.6], 30), { focus: BR }),
  shot(X('k-light', -.4), 'scheme', 'Light it!', fr(K, 2.6, .3, -.25, 32), { focus: K }),
  // 5 · the light
  shot(X('n-lit', -1.2), 'light', 'The peak at night', mv([LX + 30, PY + 2, LZ + 30], [LX + 16, PY + 4, LZ + 16], [LX, PY, LZ], [LX, PY + 1, LZ], 40)),
  shot(X('pell-finally', -.4), 'light', 'At last!', fr(PE, 2.4, .6, .05, 32), { focus: PE }),
  shot(LIT - .5, 'light', 'The beam', mv([LX + 10, PY + .5, LZ + 9], [LX + 10.5, PY + .6, LZ + 9.6], [LX, PY + 2, LZ], [LX, PY + 12, LZ], 50, 54)),
  shot(X('pell-finally', 3.8), 'light', 'Where is the enemy?', fr(PE, 2.2, .5, .05, 30), { focus: PE }),
  shot(X('n-spread', -.6), 'light', 'Beam after beam', mv([GX + 20, G0 + 40, 118], [GX - 6, G0 + 48, 126], [LX, PY + 16, LZ], [GX, G0 + 26, -50], 62, 66)),
  shot(X('n-spread', 3.2), 'light', 'The king watches', fr(K, 3.0, 1.2, .1, 34), { focus: K }),
  // 6 · the realms in the night
  shot(X('ignis-rally', -1.4), 'realms', 'The Legion wakes', mv([QIN.x + 4, G0 + 1.4, 20], [QIN.x + 3, G0 + 1.6, 17], [QIN.x, QIN.top + 6, -6], [QIN.x, QIN.top + 1.6, -4.5], 40), { focus: IG }),
  shot(X('ignis-rally', .2), 'realms', 'Legion, march!', fr(IG, 2.8, .4, -.3, 32), { focus: IG }),
  shot(X('vira-rally', -.8), 'rchu', 'Boats, frogs, potions', fr(VI, 2.8, .6, .05, 32), { focus: VI }),
  shot(X('florin-shoe', -1.8), 'rqi', 'Lord Florin asleep', push([VX + 2, G0 + 2, VZ + 2.6], [VX - 2.5, G0 + .8, VZ - 1.3], 40, .3), { focus: FL }),
  shot(X('florin-shoe', .2), 'rqi', 'My other shoe!', fx([VX + 3.6, G0 + 1.7, VZ + 3.6], [VX, G0 + 1.2, VZ + .4], 52), { focus: FL }),
  shot(X('aaron-rally', -.8), 'ryan', 'Through the storm', fr(AA, 3.0, .5, -.2, 34), { focus: AA }),
  shot(X('george-ride', -.6), 'rjin', 'Jin rides!', fx([JIN.x, G0 + 2.4, -66.5], [JIN.x, G0 + 2.4, JIN.z], 42), { focus: GE }),
  shot(X('tusker-you', -.2), 'rjin', 'No, you follow me', fr(TU, 2.6, .4, .05, 30), { focus: TU }),
  // 7 · the ride
  shot(X('n-ride', -3.0), 'ride', 'Through fire', track(IG, [2.4, .4, 9], [-1, -.6, 0], 40), { focus: IG }),
  shot(X('n-ride', .8), 'ride', 'And swamp', fx([CHU.x + 16, G0 + 1.6, CHU.z + 16], [CHU.x + 6, G0 + .4, CHU.z + 8], 40)),
  shot(X('n-ride', 2.4), 'ride', 'Over sea', mv([112, G0 + 4, 40], [112, G0 + 4, 30], [124, G0 + 5, 40], [124, G0 + 5, 26], 44)),
  shot(X('n-ride', 4.0), 'ride', 'And snow', track(AA, [-2, .6, 7], [0, -.6, 0], 40), { focus: AA }),
  shot(X('n-ride', 5.8), 'ride', 'Arguing all the way', track(GE, [1.6, .4, 6.8], [0, -.5, 0], 38), { focus: GE }),
  shot(X('n-dawn', -.6), 'prank', 'Dawn at the Citadel', mv([GX + 30, G0 + 12, 126], [GX + 22, G0 + 10, 120], [GX, G0 + 4, 96], [GX, G0 + 6, 84], 44)),
  // 8 · the prank
  shot(X('florin-where', -.6), 'prank', 'Where is the enemy?', fr(FL, 2.6, .5, .1, 32), { focus: FL }),
  shot(X('n-nobody', -.3), 'prank', 'No enemy', mv([GX + 4, G0 + 1.2, 92], [GX + 3, G0 + 1.4, 91], [GX, G0 + 2.6, 96], [GX, BY + 2, BAL_Z], 42)),
  shot(X('n-nobody', 3.6), 'prank', 'Cocoa on the gate tower', fr(K, 3.6, 1.6, .2, 36), { focus: K }),
  shot(X('k-joke', -.3), 'prank', 'Surprise!', fr(K, 2.4, .5, .05, 30), { focus: K }),
  shot(X('n-chaos', -.4), 'prank', 'Chaos', mv([GX + 4, G0 + 9, 120], [GX + 1, G0 + 9.5, 118], [GX, G0 + .5, 100], [GX - 4, G0 + .5, 98], 50)),
  shot(SQUASH - 1, 'prank', 'The frog', fx([CAMPS.chu[0] + 8, G0 + 1.2, CAMPS.chu[1] + 3.6], [CAMPS.chu[0] + 3.6, G0 + .5, CAMPS.chu[1] - 2], 40)),
  shot(FL_FALL - 1, 'prank', 'Into the moat', fx([GX - 1.4, G0 + 1.6, MOAT_Z + 6], [GX - 5, G0 + .4, MOAT_Z + .6], 40), { focus: FL }),
  shot(X('s-laugh', -.3), 'prank', 'She laughs', fr(SE, 2.4, .35, -.15, 30), { focus: SE }),
  shot(X('k-laughed', -.2), 'prank', 'She laughed!', fr(K, 2.6, -.6, -.1, 34), { focus: K }),
  shot(X('ignis-cold', -.4), 'prank', 'For a laugh', fr(IG, 2.4, .4, .05, 28), { focus: IG }),
  shot(X('aaron-snow', -.3), 'prank', 'For a joke', fr(AA, 2.4, -.4, .05, 28), { focus: AA }),
  shot(X('vira-remember', -.3), 'prank', 'I will remember', fr(VI, 2.2, .3, .05, 24), { focus: VI }),
  // 9 · again
  shot(X('n-again', -.6), 'again', 'Again', fr(K, 2.8, .8, 0, 34), { focus: K }),
  shot(X('n-fewer', -.4), 'again', 'Half the lords', mv([GX - 4, G0 + 3, 84], [GX - 4, G0 + 3, 86], [GX + 4, G0 + 1, 100], [GX + 4, G0 + 1, 96], 40)),
  shot(AGAIN3 - .2, 'again', 'Only one', fx([GX - 4.4, G0 + 1.6, 90], [GX + 1, G0 + 1.6, 100], 38), { focus: FL }),
  shot(X('florin-done', -.3), 'again', 'I\'m done!', fr(FL, 2.6, .6, .1, 32), { focus: FL }),
  shot(X('n-nobody-came', -.4), 'again', 'Nobody came', mv([LX + 8, PY + 3, LZ + 9], [LX + 6, PY + 2.2, LZ + 7], [LX, PY + 1.4, LZ], [LX + 1.6, PY + .8, LZ + 1.4], 40), { focus: PE }),
  // 10 · the rift
  shot(X('n-queen', -.6), 'rift', 'A new queen', mv([TH[0] + 3, G0 + 2.6, 15], [TH[0] + 2, G0 + 2.8, 13], [TH[0], DAIS_Y + 1.5, TH[1] + 1.5], [TH[0] - 2, G0 + 1.6, 8], 40), { focus: SE }),
  shot(X('n-queen', 5.2), 'rift', 'Lord Mordrek', fr(MO, 3, .6, .1, 32), { focus: MO }),
  shot(X('mordrek-oath', -.3), 'rift', 'I break mine to you', fr(MO, 2.4, -.4, -.1, 28), { focus: MO }),
  shot(X('n-door', -.4), 'rift', 'The door', mv([DX - 3, G0 + 3.5, DZ - 15], [DX - 2, G0 + 3.2, DZ - 13], [DX, G0 + 5, DZ], [DX, G0 + 5, DZ], 40)),
  shot(X('n-endwalkers', -.4), 'rift', 'The End-Walkers', fx([DX - 5, G0 + .8, DZ - 9], [DX, G0 + 3.4, DZ - 2], 44)),
  shot(X('void-take', -.4), 'rift', 'This world is ours', fr(VL, 3.2, .3, -.5, 34), { focus: VL }),
  // 11 · the siege
  shot(X('n-walls', -5.4), 'siege', 'The charge', mv([GX + 30, G0 + 14, 108], [GX + 20, G0 + 12, 100], [GX, G0 + 2, 116], [GX, G0 + 4, 86], 46)),
  shot(X('n-walls', -1.6), 'siege', 'Blinking', fx([GX - 3, G0 + .6, 96], [GX + 2, G0 + 2.2, 112], 40)),
  shot(VOLLEY - .5, 'siege', 'Arrows', mv([GX + 9, G0 + .8, 104], [GX + 8, G0 + 1.0, 103], [GX - 2, BY + 4, 80], [GX - 2, BY + 2, 82], 56)),
  shot(X('k-help', -.5), 'siege', 'Save me!', fr(K, 2.4, .5, .05, 30), { focus: K }),
  shot(SIEGE_LIT - 1.2, 'sbeacon', 'Lit again', fx([LX - 5.5, PY + 1.8, LZ + 2.6], [LX - 2, PY + 1.4, LZ], 34), { focus: PE }),
  shot(X('ignis-burn', -.6), 'nqin', 'Let it burn', fr(IG, 2.8, .5, -.2, 32), { focus: IG }),
  shot(X('florin-bed', -1.4), 'nqi', 'Not a fourth time', push([VX + 1.6, G0 + 2, VZ + 2.4], [VX - 2.5, G0 + .8, VZ - 1.3], 36, .2), { focus: FL }),
  shot(X('aaron-no', -.8), 'nyan', 'No', fr(AA, 2.6, .5, .05, 30), { focus: AA }),
  shot(X('george-go', -.4), 'njin', 'Should we ride?', fx([JIN.x, G0 + 2.4, -66.5], [JIN.x, G0 + 2.4, JIN.z], 40), { focus: GE }),
  shot(X('vira-remembered', -.4), 'nchu', 'I remembered', fr(VI, 2.4, .3, .05, 26), { focus: VI }),
  shot(X('n-no-help', -.4), 'sbeacon', 'Not one banner', mv([LX + 22, PY - 6, LZ + 24], [LX + 20, PY - 5, LZ + 22], [LX, PY, LZ], [LX, PY + 14, LZ], 40)),
  shot(Math.max(XE('n-no-help', .1), RAM_HITS[2] - .3), 'siege', 'The ram', fx([GX + 6, G0 + 1.4, 88], [GX, G0 + 2, 79], 40)),
  shot(BURST - .4, 'siege', 'The gate bursts', fx([GX + 4.5, G0 + 2.6, 66], [GX, G0 + 3, 78], 46)),
  shot(X('b-go', -.4), 'siege', 'Run!', fr(BR, 2.8, 1.6, .1, 32), { focus: BR }),
  shot(XE('b-go', .2), 'siege', 'The melee', mv([GX + 7, G0 + 2.8, 67.5], [GX + 6, G0 + 3.2, 66.5], [GX, G0 + 1.4, 75], [GX - 1, G0 + 1.4, 75], 44)),
  shot(LAST - .6, 'siege', 'The last stand', fr(BR, 3.0, 2.0, .2, 36), { focus: BR }),
  shot(X('n-bram-fell', 2.2), 'siege', 'He fell', fx([GX + 3.2, G0 + 1.1, 73.2], [GX, G0 + .6, 74.4], 34), { focus: BR }),
  // 12 · the fall
  shot(X('n-peak', -3), 'fall', 'Flight', track(K, [-3.4, .4, 3.6], [0, -.2, 0], 40), { focus: K }),
  shot(X('n-peak', 4.6), 'fall', 'They come', mv([LX + 9, PY + 3, LZ + 8], [LX + 8, PY + 2.6, LZ + 7], [LX, PY + 1.4, LZ], [LX + 1, PY + 1.4, LZ + 1], 40)),
  shot(X('k-why', -.6), 'fall', 'Why did no one come', fr(K, 2.2, .3, .05, 26), { focus: K }),
  shot(X('pell-taught', -.4), 'fall', 'You taught them', fr(PE, 2.4, -.4, .05, 28), { focus: PE }),
  shot(CROWN_FALL - .2, 'fall', 'The crown falls', fx([LX + 10, CROWN_REST[1] + 2, LZ + 14], [LX + 3, CROWN_REST[1] + 3.5, LZ + 7], 44)),
  // 13 · ashes of the oath
  shot(X('n-ruins', -2.4), 'ashes', 'The Citadel in ashes', mv([GX + 40, G0 + 30, 140], [GX + 30, G0 + 24, 120], [GX, G0 + 4, 40], [GX, G0 + 6, 30], 44)),
  shot(X('n-ruins', 2.6), 'ashes', 'The crown in the ashes', fx([CROWN_REST[0] + 1.6, CROWN_REST[1] + 1.1, CROWN_REST[2] + 1.8], CROWN_REST, 30)),
  shot(X('n-trust', -.4), 'ashes', 'The realms', mv([GX + 40, G0 + 60, 60], [GX + 30, G0 + 70, 50], [GX, G0, 0], [GX, G0, 0], 60)),
  shot(X('ignis-strongest', -.6), 'aqin', 'The strongest makes the rules', fr(IG, 2.6, -.4, -.2, 28), { focus: IG }),
  shot(X('n-jin-split', -.6), 'ajin', 'The banner tears', fx([JIN.x, G0 + 2.6, -64], [JIN.x, G0 + 5, -77], 44)),
  shot(X('n-age', -.4), 'ashes', 'The Age of Broken Blocks', mv([GX, G0 + 20, 150], [GX, G0 + 60, 190], [GX, G0, 40], [GX, G0, 0], 44, 52)),
];
shots.sort((a, b) => a.at - b.at);
// coverage: a held shot on one actor longer than 5.5 s is cut into angles (film/guides/WAR_ANIMATION.md, "Cut often")
{ const extra = [];
  shots.forEach((sh, i) => {
    const c = sh.cam.cover, end = shots[i + 1]?.at ?? story.duration, d = end - sh.at; if (!c || d < 5.5) return;
    const s = Math.sign(c.side || 1), n = d > 9 ? 3 : 2; if (/last stand/.test(sh.name)) return;
    const alts = [fr(c.a, Math.max(2.3, c.dist * .9), .3 * s, 0, 26), fr(c.a, Math.max(3, c.dist * 1.5), 1.5 * s, .35, 38)];
    for (let k = 1; k < n; k++) extra.push(shot(sh.at + d * k / n, sh.scene, `${sh.name} (${k === 1 ? 'close' : 'wide'})`, alts[k - 1], sh.lens));
  });
  shots.push(...extra); shots.sort((a, b) => a.at - b.at); }
for (const s of shots) if (['The Great Beacon', 'The garden', 'The peak at night', 'Lord Florin asleep', 'Dawn at the Citadel', 'A new queen', 'The Citadel in ashes', 'The realms', 'Again', 'The Redstone Legion', 'The door'].includes(s.name)) s.dissolve = 1.0;
const SHAKES = [...RAM_HITS.map(t => [t, .1]), [BURST, .25], ...CLASHES.filter(c => c.hit).map(c => [c.t, .05])];
const shaken = cam => (t, k) => { const c = cam(t, k); c.pos.lerp(c.look, Math.min(.08, .5 / Math.max(1, c.pos.distanceTo(c.look))) * k); let a = 0; for (const [t0, s] of SHAKES) { const d = t - t0; if (d >= 0 && d < 1) a += s * Math.exp(-d * 6); } if (a > .002) { const n = v(Math.sin(t * 61.3) + Math.sin(t * 23.1), .7 * (Math.sin(t * 47.9 + 1.3) + Math.sin(t * 17.3)), Math.sin(t * 53.1 + 2.1) + Math.sin(t * 29.7)).multiplyScalar(a * .5); c.pos.add(n); c.look.add(n.multiplyScalar(.4)); } return c; };
for (const sh of shots) sh.cam = shaken(keyed(sh.cam));

// ------------------------------------------------------------------ arrows: the wall's archers into the charge (g = 9.8)
const VOLLEYS = [];
{ let s = 5; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let k = 0; k < 7; k++) for (let i = 0; i < 18; i++) { const t0 = VOLLEY - 1.2 + k * 1.6 + rnd() * .3, x = GX - 12 + rnd() * 24; VOLLEYS.push({ t0, from: [x, WALL_TOP + 1.6, 77], to: [x + (rnd() - .5) * 8, G0, 92 + rnd() * 22], flight: 1.3 + rnd() * .5 }); } }
function drawArrows(t, sceneName) {
  if (sceneName !== 'siege') return;
  let n = 0;
  for (const a of VOLLEYS) {
    const u = t - a.t0; if (u < 0 || n >= ARROW_N) continue;
    const T0 = a.flight, k = Math.min(u, T0), vx = (a.to[0] - a.from[0]) / T0, vz = (a.to[2] - a.from[2]) / T0, vy = (a.to[1] - a.from[1] + 4.9 * T0 * T0) / T0;
    _p.set(a.from[0] + vx * k, a.from[1] + vy * k - 4.9 * k * k, a.from[2] + vz * k); _d.set(vx, vy - 9.8 * k, vz).normalize(); _q.setFromUnitVectors(Z, _d);
    if (u > T0) _p.addScaledVector(_d, .25);
    _m.compose(_p, _q, _s); arrowMesh.setMatrixAt(n, _m); _p.addScaledVector(_d, -.36); _m.compose(_p, _q, _s); fletch.setMatrixAt(n, _m); n++;
  }
  arrowMesh.count = fletch.count = n; arrowMesh.instanceMatrix.needsUpdate = fletch.instanceMatrix.needsUpdate = true;
}

// ------------------------------------------------------------------ the armies: an instanced crowd of small figures
const CROWD_N = 300;
const crowdParts = [[.46, .66, .26], [.46, .5, .44], [.2, .7, .2], [.2, .7, .2]].map(([w, h, d]) => new T.InstancedMesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ roughness: .9 }), CROWD_N));
const crowdEyes = new T.InstancedMesh(new T.BoxGeometry(.36, .06, .02), new T.MeshBasicMaterial({ color: new T.Color(0xe07aff).multiplyScalar(2.4) }), CROWD_N);
for (const m of [...crowdParts, crowdEyes]) { m.castShadow = true; m.frustumCulled = false; scene.add(m); }
crowdEyes.castShadow = false;
const ARMY = { qin: [0x2e2a2e, 0x8e9997], chu: [0x3a5a2e, 0xc39a7c], qi: [0x2a4a9a, 0xd9b394], yan: [0x2a2a32, 0xa87c5e], jin: [0x5a2a7a, 0xe9a3a0], ender: [0x121014, 0x16131a] };
const c0 = new T.Color();
function paintCrowd(kindOf) { for (let i = 0; i < CROWD_N; i++) { const [b, h] = ARMY[kindOf(i)]; c0.setHex(b); crowdParts[0].setColorAt(i, c0); crowdParts[2].setColorAt(i, c0); crowdParts[3].setColorAt(i, c0); c0.setHex(h); crowdParts[1].setColorAt(i, c0); } for (const m of crowdParts) m.instanceColor.needsUpdate = true; }
const crowdHide = () => { for (const m of [...crowdParts, crowdEyes]) m.count = 0; };
const _e = new T.Euler();
let painted = '';
function drawCrowd(t, sceneName) {
  crowdHide();
  let list = null, kind = null, n = 0;
  const realms = Object.keys(CAMPS);
  if (sceneName === 'prank' || (sceneName === 'ride' && t > X('n-dawn', -1))) { n = 220; kind = i => realms[i % 5]; list = i => { const r = realms[i % 5], [cx, cz] = CAMPS[r], j = Math.floor(i / 5), x = cx - 4 + (j % 6) * 1.4, z = cz + 6 + Math.floor(j / 6) * 1.6; const k = clamp((t - ARRIVE + 5 - (j % 7) * .2) / 7); return { x, z: lerp(130, z, ease(k)), run: k > 0 && k < 1, yaw: N, seed: i }; }; }
  if (sceneName === 'again' && t < AGAIN3 - .2) { n = 60; kind = i => i % 2 ? 'jin' : 'chu'; list = i => { const [cx, cz] = CAMPS[i % 2 ? 'jin' : 'chu'], j = i >> 1; return { x: cx - 3 + (j % 6) * 1.4, z: cz + 6 + Math.floor(j / 6) * 1.6, run: false, yaw: N, seed: i }; }; }
  if (sceneName === 'siege' && t < BURST + 3 || sceneName === 'rift' && t > OPEN + 3) { n = sceneName === 'siege' ? CROWD_N : 120; kind = () => 'ender'; list = sceneName === 'siege' ? i => { const lane = (i % 40) - 20, row = Math.floor(i / 40), x = GX + lane * 1.6 + (row % 2) * .8, z0 = 134 + row * 3.4, z1 = 92 + row * 2.4 + (i % 3); const k = clamp((t - CHARGE - row * .35 - (i % 5) * .1) / 9); return { x, z: lerp(z0, z1, ease(k)), run: k > 0 && k < 1, yaw: N, seed: i, tall: 1.5 }; } : i => { const k = clamp((t - OPEN - 3 - (i % 12) * .3) / 8); return { x: DX - 10 + (i % 12) * 1.8, z: DZ - 2 - k * 14 - Math.floor(i / 12) * 1.8, run: k > 0 && k < 1, yaw: N, seed: i, tall: 1.5 }; }; }
  if (sceneName === 'qin' || sceneName === 'realms' || sceneName === 'aqin') { n = 90; kind = () => 'qin'; list = i => ({ x: QIN.x - 14 + (i % 15) * 2, z: 6 + Math.floor(i / 15) * 2, run: false, yaw: N, seed: i, raise: sceneName === 'realms' && t > X('ignis-rally', .3) }); }
  if (!list) return;
  const key2 = sceneName + (sceneName === 'prank' ? '' : n); if (painted !== key2) { paintCrowd(kind); painted = key2; }
  for (let i = 0; i < n; i++) {
    const p = list(i), tall = p.tall ?? 1, ph = t * (p.run ? 9 : 0) + p.seed, y0 = G(p.x, p.z), bob = p.run ? Math.abs(Math.sin(ph)) * .1 : 0, sw = p.run ? Math.sin(ph) * .7 : 0;
    _q.setFromEuler(_e.set(p.run ? -.25 : 0, p.yaw, 0, 'YXZ'));
    _s.set(1, tall, 1); _p.set(p.x, y0 + .7 * tall + .33 + bob, p.z); _m.compose(_p, _q, _s); crowdParts[0].setMatrixAt(i, _m);
    _s.set(1, 1, 1); _p.set(p.x, y0 + 1.4 * tall + .7 + bob, p.z); _m.compose(_p, _q, _s); crowdParts[1].setMatrixAt(i, _m);
    if (kind(i) === 'ender') { _p.set(p.x - Math.sin(p.yaw) * .23, y0 + 1.4 * tall + .74 + bob, p.z - Math.cos(p.yaw) * .23); _m.compose(_p, _q, _s); crowdEyes.setMatrixAt(i, _m); } else { _s.set(0, 0, 0); _m.compose(_p, _q, _s); crowdEyes.setMatrixAt(i, _m); _s.set(1, 1, 1); }
    for (const [j, s] of [[2, -1], [3, 1]]) { const r = v(Math.cos(p.yaw) * .12 * s, 0, -Math.sin(p.yaw) * .12 * s); _q.setFromEuler(_e.set(sw * s + (p.raise && s > 0 ? -2.6 : 0), p.yaw, 0, 'YXZ')); _s.set(1, tall, 1); _p.set(p.x + r.x, y0 + .35 * tall + bob, p.z + r.z); _m.compose(_p, _q, _s); crowdParts[j].setMatrixAt(i, _m); }
  }
  _s.set(1, 1, 1);
  for (const m of [...crowdParts, crowdEyes]) { m.count = n; m.instanceMatrix.needsUpdate = true; }
}

// ------------------------------------------------------------------ weather: snow in the north, ash and embers, purple motes at the door
const FLAKE_N = 400, flakes = new T.InstancedMesh(new T.BoxGeometry(.06, .06, .06), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, depthWrite: false }), FLAKE_N);
flakes.frustumCulled = false; scene.add(flakes);
function drawWeather(t, sceneName) {
  flakes.count = 0;
  const kind = ['yan', 'ryan', 'nyan'].includes(sceneName) || (sceneName === 'ride' && t > X('n-ride', 3.6) && t < X('n-ride', 5.8)) ? 'snow' : sceneName === 'siege' && t > X('n-walls', 6) || sceneName === 'ashes' || sceneName === 'fall' ? 'ash' : sceneName === 'rift' && t > OPEN ? 'void' : sceneName === 'realms' || sceneName === 'qin' || sceneName === 'aqin' ? 'ember' : null;
  if (!kind) return;
  const cam = stage.camera.position, col = { snow: 0xffffff, ash: 0x9a9490, void: 0xe07aff, ember: 0xff9a40 }[kind];
  flakes.material.color.setHex(col); flakes.material.color.multiplyScalar(kind === 'void' || kind === 'ember' ? 2.4 : 1);
  for (let i = 0; i < FLAKE_N; i++) {
    const r1 = (i * .6180339) % 1, r2 = (i * .4142135) % 1, r3 = (i * .7320508) % 1, fall = kind === 'snow' ? 3.2 : kind === 'ember' ? -1.4 : kind === 'void' ? -.8 : .9, wind = kind === 'snow' ? 4 : .6;
    const y = (((r2 * 14 - t * fall) % 14) + 14) % 14;
    _p.set(cam.x - 12 + ((r1 * 24 + t * wind) % 24), cam.y - 5 + y, cam.z - 12 + r3 * 24 + Math.sin(t + i) * .4);
    _q.identity(); _s.setScalar(kind === 'snow' ? 1 : .7); _m.compose(_p, _q, _s); flakes.setMatrixAt(i, _m);
  }
  _s.setScalar(1); flakes.count = FLAKE_N; flakes.instanceMatrix.needsUpdate = true;
}

// ------------------------------------------------------------------ the directors, by scene
const directors = { oath: directOath, qin: directRealmDay('qin'), chu: directRealmDay('chu'), qi: directRealmDay('qi'), yan: directRealmDay('yan'), jin: directRealmDay('jin'), beacon: directBeacon, garden: directGarden, scheme: directScheme, light: directLight,
  realms: directRealms, rchu: directRealms, rqi: directRealms, ryan: directRealms, rjin: directRealms, ride: t => t > X('n-dawn', -1) ? directPrank(t) : directRide(t), prank: directPrank, again: directAgain, rift: directRift, rvoid: directRift, siege: directSiege,
  sbeacon: directSiegeBeacon, nqin: directRealmsNo, nqi: directRealmsNo, nyan: directRealmsNo, njin: directRealmsNo, nchu: directRealmsNo, fall: directFall, ashes: directAshes, aqin: directAshes, ajin: directAshes };
const HEAVY = [...RAM_HITS, BURST, ...CLASHES.filter(c => c.hit).map(c => c.t)].sort((a, b) => a - b);
/** Hit-stop: the fighters hold still for two frames at a heavy impact, then snap on. */
const hitstop = t => { for (const h of HEAVY) if (t >= h && t < h + .066) return h; return t; };
const wrapped = Object.fromEntries(Object.entries(directors).map(([name, fn]) => [name, t => {
  fn(t); drawArrows(t, name); drawCrowd(t, name); drawWeather(t, name);
  const clash = name === 'siege' && CLASHES.find(c => t >= c.t && t < c.t + .25);
  if (clash) { flashLight.position.set(...clash.at); flashLight.intensity = 30 * (1 - (t - clash.t) / .25); }
}]));

// ------------------------------------------------------------------ physics: debris that falls and stays (cineBake.js)
let physics = null;
if (query.get('physics') !== 'off') {
  physics = createBake({ from: X('n-montage', 1), duration: story.duration, rate: 60 });
  const WOOD = [0x4a2a14, 0x5a3a1e, 0x6b4a2c], WATERC = [0x9ad0f0, 0xd8f0ff], SPARK = [0xffd080, 0xffa040], VOID = [0xe07aff, 0xc04af0];
  const events = [
    { t: X('n-montage', 1.45), at: [FX - .4, G0 - .3, FZ - 3.4], count: 26, speed: [2, 4.5], spread: .35, size: [.06, .12], colors: WATERC, life: 1.2, seed: 3 },
    { t: FL_FALL + .3, at: [GX - 5, G0 - .6, MOAT_Z], count: 30, speed: [2, 5], spread: .4, size: [.06, .14], colors: WATERC, life: 1.4, seed: 5 },
    ...RAM_HITS.map((h, i) => ({ t: h, at: [GX, G0 + 1.6, 79.2], count: 10, speed: [2, 5], dir: [0, .4, 1], spread: .5, size: [.05, .14], colors: WOOD, life: 8, seed: 20 + i })),
    { t: BURST, at: [GX, G0 + 2.4, 78.6], count: 40, speed: [3, 8], dir: [0, .3, -1], spread: .6, size: [.06, .3], shape: [.4, .4, 1.4], colors: WOOD, life: 20, seed: 31 },
    ...CLASHES.map((c, i) => ({ t: c.t, at: c.at, count: 6, speed: [2, 5], spread: .9, size: [.03, .06], colors: SPARK, life: .5, seed: 50 + i })),
  ];
  const chips = physics.debris({ ground: G, restitution: .3, friction: .55, events: events.filter(e => !e.colors.includes(0xffd080)) });
  chips.mesh.material = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .85 });
  const sparks = physics.debris({ ground: G, restitution: .4, friction: .3, events: events.filter(e => e.colors.includes(0xffd080)) });
  sparks.mesh.material = new T.MeshBasicMaterial({ color: new T.Color(4, 3, 1.6) }); sparks.mesh.castShadow = sparks.mesh.receiveShadow = false;
  void VOID;
}

// ------------------------------------------------------------------ the overlay: the gate's flash, the map of the broken world
const REALMS = [['Redstone Legion', .2, .5, '#8a1414'], ['Bog-Benders', .28, .78, '#1a8a8a'], ['Gilded Maritime', .82, .56, '#2a5ab0'], ['Frost-Iron Vigil', .76, .18, '#4a5a6a'], ['Jin', .48, .2, '#5a2a7a']];
function overlay(ink, t) {
  const d = t - BURST; if (d > 0 && d < .4) { ink.fillStyle = `rgba(255,236,200,${.35 * (1 - d / .4)})`; ink.fillRect(0, 0, 1280, 720); }
  const lt = t - LIT; if (lt > 0 && lt < .5) { ink.fillStyle = `rgba(255,248,220,${.3 * (1 - lt / .5)})`; ink.fillRect(0, 0, 1280, 720); }
  // the map (n-trust): the five realms round the broken crown, drifting apart
  const m0 = X('n-trust', .4), m1 = X('ignis-strongest', -.8);
  if (t > m0 - .6 && t < m1 + .6) {
    const a = Math.min(clamp((t - m0 + .6) / .6), 1 - clamp((t - m1) / .6)), u = clamp((t - m0 - 1) / 6);
    ink.save(); ink.globalAlpha = a;
    const x0 = 250, y0 = 80, w = 780, h = 520;
    ink.fillStyle = '#e8d8b0'; ink.fillRect(x0, y0, w, h); ink.strokeStyle = '#6a4a2a'; ink.lineWidth = 6; ink.strokeRect(x0 + 8, y0 + 8, w - 16, h - 16);
    ink.fillStyle = 'rgba(90,130,190,.55)'; ink.fillRect(x0 + .9 * w, y0 + 16, .1 * w - 16, h - 32); // the eastern sea
    const cx = x0 + .5 * w, cy = y0 + .48 * h;
    // the crown, cracked in two
    ink.fillStyle = '#c8a040'; for (const s of [-1, 1]) { ink.save(); ink.translate(cx + s * (6 + u * 14), cy); ink.rotate(s * u * .25); ink.fillRect(s < 0 ? -44 : 0, -10, 44, 24); for (const x of s < 0 ? [-44, -22] : [10, 32]) ink.fillRect(x, -26, 12, 18); ink.restore(); }
    ink.strokeStyle = '#3a2a1a'; ink.lineWidth = 3; ink.beginPath(); ink.moveTo(cx, cy - 30); ink.lineTo(cx - 6, cy - 8); ink.lineTo(cx + 5, cy + 4); ink.lineTo(cx - 3, cy + 18); ink.stroke();
    ink.font = '700 24px Georgia'; ink.textAlign = 'center'; ink.textBaseline = 'middle';
    REALMS.forEach(([name, sx, sy, c], i) => { const k = clamp((t - m0 - .4 - i * .3) / .5); if (k <= 0) return; const px = x0 + (sx + (sx - .5) * u * .12) * w, py = y0 + (sy + (sy - .5) * u * .12) * h; ink.globalAlpha = a * k; ink.fillStyle = c; ink.beginPath(); ink.arc(px, py, 34 * k, 0, Math.PI * 2); ink.fill(); ink.fillStyle = '#3a2a1a'; ink.fillText(name, px, py + 52); });
    ink.restore();
  }
}
const grade = name => ({ night: 'saturate(.95) brightness(1.02)', fall: 'saturate(.8) contrast(1.06)', ashes: 'saturate(.75) sepia(.12)', siege: 'saturate(1.12) contrast(1.05)', rift: 'saturate(1.1)', qin: 'saturate(1.15) contrast(1.05)', chu: 'saturate(.9)', yan: 'saturate(.8)' })[name] ?? 'saturate(1.08)';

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
    const res = await fetch(`${BASE}cinema-broken1/audio/${line.id}.wav`); if (!res.ok) continue;
    const src = ctx.createBufferSource(); src.buffer = await ctx.decodeAudioData(await res.arrayBuffer());
    const g = ctx.createGain(); g.gain.value = line.who === 'voidlord' ? .9 : 1; src.connect(g).connect(master);
    const send = ctx.createGain(); send.gain.value = line.who === 'voidlord' ? .6 : ['oath', 'scheme'].includes(line.scene) ? .22 : line.face ? .05 : .03; g.connect(send).connect(verb);
    src.start(line.start); report.push({ id: line.id, start: line.start, duration: +src.buffer.duration.toFixed(3) });
  }
  const sfx = ctx.createGain(); sfx.gain.value = .5; sfx.connect(master); const sfxVerb = ctx.createGain(); sfxVerb.gain.value = .25; sfx.connect(sfxVerb).connect(verb);
  const noise = ctx.createBuffer(1, SR * 3, SR); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; }
  const burst = (t0, len, f0, f1, gain, type = 'lowpass', q = .7, out = sfx) => { const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise; n.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + len); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + Math.min(.03, len / 4)); g.gain.exponentialRampToValueAtTime(.0001, t0 + len); n.connect(f).connect(g).connect(out); n.start(t0); n.stop(t0 + len + .05); };
  const tone = (t0, f0, f1, len, gain, type = 'sine', out = sfx) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + len); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + .008); g.gain.exponentialRampToValueAtTime(.0001, t0 + len); o.connect(g).connect(out); o.start(t0); o.stop(t0 + len + .05); };
  const drum = (t0, big = 1) => { tone(t0, 95 * big, 42, .5, .5 * big); burst(t0, .12, 1600, 200, .12 * big); };
  const horn = (t0, f, len = 2.4, g = .2) => { tone(t0, f, f * .995, len, g, 'sawtooth', music); tone(t0, f * 1.5, f * 1.5 * .995, len, g * .5, 'sawtooth', music); };
  const clang = (t0, g = .3) => { for (const f of [1840, 2610, 3920]) tone(t0, f, f * .97, .45, g * .3, 'triangle'); burst(t0, .1, 8000, 2000, g * .4, 'highpass'); };
  const zap = (t0, g = .25) => { tone(t0, 900, 180, .35, g, 'square'); burst(t0, .25, 6000, 900, g * .4, 'bandpass', 3); }; // an End-Walker's blink
  const hum = (t0, len, g = .2) => { for (const f of [55, 82.5, 110]) tone(t0, f, f * 1.01, len, g, 'sine'); burst(t0, len, 400, 2400, g * .3, 'bandpass', 6); }; // a beacon's beam
  // the score: a bright fanfare for the Citadel, a light lute melody for the court and the garden, drums for the
  // march and the siege, an eerie low drone for the void
  const music = ctx.createGain(); music.gain.value = .16; music.connect(master); music.connect(verb);
  const MODE = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15]; // natural minor on D
  const pluck = (t0, semis, gain = .5, len = 1.6) => { const f = 146.83 * 2 ** (semis / 12); tone(t0, f, f * .996, len, gain, 'triangle', music); tone(t0, f * 2, f * 2 * .996, len * .5, gain * .25, 'sine', music); };
  const melody = (t0, t1, bar = 2.4, root = 0) => { let i = 0; for (let tb = t0; tb < t1; tb += bar / 4, i++) { const n = MODE[(i * 3 + Math.floor(i / 4) * 2 + root) % MODE.length]; if (i % 8 !== 7) pluck(tb, n, i % 4 === 0 ? .55 : .35); if (i % 4 === 0) pluck(tb, MODE[(i / 4) % 3] - 12, .4, 2.4); } };
  horn(.6, 146.83, 3); horn(2.2, 196, 2.6); horn(X('n-oath', -.5), 146.83, 2.2); horn(X('k-oath', 1.6), 220, 3);
  melody(1.5, X('n-oath', -1)); melody(X('h-ignis', -1), X('k-oath', 4), 2.0, 2);
  melody(X('n-young-king', -1.5), X('s-not-funny', -.5), 1.8, 4);
  pluck(X('s-not-funny', -.1), -12, .7, 2.5);
  melody(X('n-nobody', 4), X('vira-remember', 3), 1.6, 1);
  for (let tb = X('n-lit', -1), i = 0; tb < X('n-spread', 4); tb += .5, i++) if (i % 4 !== 3) drum(tb, i % 4 === 0 ? 1 : .6);
  for (let tb = RIDE0, i = 0; tb < ARRIVE; tb += .42, i++) { drum(tb, i % 4 === 0 ? 1 : .5); if (i % 2) burst(tb, .08, 900, 300, .1); }
  for (let tb = X('n-walls', -5), i = 0; tb < X('n-bram-fell', 4); tb += .45, i++) if (i % 8 !== 7) drum(tb, i % 4 === 0 ? 1.2 : .6);
  hum(LIT, 6, .22); hum(SIEGE_LIT, 6, .18); hum(AGAIN1, 3, .14);
  for (let tb = OPEN, i = 0; tb < X('void-take', 4); tb += 3, i++) for (const f of [41, 61.7]) tone(tb, f, f * 1.02, 3.2, .18, 'sawtooth', music);
  horn(X('n-ruins', -1), 110, 4, .14); horn(X('n-age', -.5), 146.83, 4, .2);
  burst(X('n-montage', 1.45), .8, 3000, 500, .3); burst(FL_FALL + .3, .8, 3000, 500, .4); tone(SQUASH, 300, 60, .25, .4, 'square');
  for (const v0 of VOLLEYS.filter((_, i) => i % 6 === 0)) burst(v0.t0, .5, 2000, 5000, .05, 'bandpass', 2);
  for (const h of RAM_HITS) { tone(h, 70, 35, .7, .7); burst(h, .5, 1200, 150, .5); }
  tone(BURST, 60, 28, 1.6, .8); burst(BURST, 1.8, 2500, 150, .6);
  for (const c of CLASHES) clang(c.t, c.hit ? .25 : .4);
  for (let k = 0; k < 24; k++) zap(CHARGE + k * ENDER_BLINK * .9 + (k % 3) * .13, .12);
  for (let i = 0; i < 6; i++) zap(X('n-peak', 5.2) + i * .7, .2);
  return { buffer: await ctx.startRendering(), report: { voiced: report.length, of: story.lines.length, lines: report } };
}

await D.mount({ shots, directors: wrapped, reset, light, grade, physics, overlay, soundtrack, wavBase64: (await import('./claudeSound.js')).wavBase64 });

// key frames for review
window.pilot.keyframes = [
  ['01-title', 3, 'Title'], ['02-qin', X('n-five-a', 3), 'The Redstone Legion'], ['03-chu', X('n-five-a', 6.5), 'The Bog-Benders'], ['04-qi', X('n-five-b', 1.5), 'The Merchant Lords'], ['05-yan', X('n-five-b', 4.5), 'The Frost-Iron Vigil'], ['06-jin', X('n-five-b', 8), 'Jin'],
  ['07-court', X('florin-gift', 2.6), 'The heaviest'], ['08-pell', X('pell-forty', 1), 'Old Pell'], ['09-garden', X('n-lazy', 1), 'The lazy king'], ['10-selene', X('n-never-laughed', 1), 'Selene'], ['11-slime', X('n-montage', 4.6), 'The slime'],
  ['12-scheme', X('g-light', 2), 'Glint\'s plan'], ['13-beam', LIT + 1.4, 'The beam'], ['14-spread', X('n-spread', 2.5), 'Beam after beam'], ['15-shoe', X('florin-shoe', 1.5), 'My other shoe'], ['16-ride', X('n-ride', 1), 'The ride'],
  ['17-where', X('florin-where', 1), 'Where is the enemy?'], ['18-moat', FL_FALL + .6, 'Into the moat'], ['19-laugh', X('s-laugh', .5), 'She laughs'], ['20-pig', X('florin-done', .5), 'I\'m done'], ['21-door', OPEN + 3, 'The door'],
  ['22-charge', X('n-walls', 1), 'The charge'], ['23-gate', BURST + .3, 'The gate bursts'], ['24-stand', LAST + .8, 'The last stand'], ['25-why', X('k-why', .5), 'Why did no one come'], ['26-map', X('n-trust', 4), 'The broken world'], ['27-banner', X('n-jin-split', 2.4), 'The banner tears'],
].map(([id, t, title]) => ({ id, t: +t.toFixed(2), title }));
window.pilot.debug = { stage, cast, hillPairs };
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.where = () => JSON.stringify({ camera: stage.camera.position.toArray().map(v => +v.toFixed(2)), actors: Object.fromEntries(cast.filter(a => a.visible).map(a => [a.name, a.position.toArray().map(v => +v.toFixed(2))])) });

// ------------------------------------------------------------------ the checks (film/scripts/check-film-*.mjs)
const cam = stage.camera, seen = o => onScreen(cam, o), anySeen = list => list.some(seen);
const SHOWS = {
  'florin-gift': [['the chest of gold', () => seen(GOLD)]],
  'n-montage': [['the jester', () => seen(JE)], ['the slime', t => t < X('n-montage', 3) || seen(SLIME)], ['the king dancing', t => t < X('n-montage', 6.4) || seen(K)]],
  'pell-finally': [['the beam rising', t => t < LIT || seen(GREAT)]],
  'n-spread': [['beams across the world', () => Object.values(REALM_BEAMS).some(b => b.visible && seen(b)) || FAR.some(f => f.visible && seen(f))]],
  'n-ride': [['the armies riding', () => anySeen([IG, AA, GE, TU]) || SHIPS[2].visible && seen(SHIPS[2]) || BOATS.some(seen)]],
  'n-chaos': [['Florin falls into the moat', t => t < FL_FALL || seen(FL)]],
  's-laugh': [['Selene laughing', () => seen(SE)]],
  'n-fewer': [['fewer lords', () => anySeen([GE, TU, VI, FL])], ['only one lord', t => t < AGAIN3 || seen(FL)]],
  'n-door': [['the door opening', t => t < OPEN || seen(DOOR)]],
  'n-endwalkers': [['the End-Walkers', () => anySeen(enders) || crowdParts[0].count > 0]],
  'n-walls': [['the End-Walkers charging', () => anySeen(enders) || crowdParts[0].count > 0], ['arrows in the air', () => arrowMesh.count > 0]],
  'b-go': [['the gate burst open', t => t < BURST || seen(LEAVES)]],
  'n-bram-fell': [['Bram fighting', () => seen(BR)]],
  'n-peak': [['the king fleeing', () => seen(K)]],
  'n-jin-split': [['the banner tearing', () => seen(JIN_BANNER)]],
};
window.pilot.checkStory = (o = {}) => claimChecker({ claims: SHOWS, lines: story.lines, render: t => window.pilot.renderFrame(t), ...o });
window.pilot.stillness = (o = {}) => stillness({ lines: story.lines, render: t => window.pilot.renderFrame(t), cast, camera: cam, ...o });
window.pilot.storySheets = (o = {}) => storySheets({ lines: story.lines, capture: t => window.pilot.capture(t), ...o });
const SOLID_PROPS = [{ name: 'the gate', obj: LEAVES, while: t => t < BURST }, { name: 'the throne', obj: THRONE }, { name: 'the couch', obj: COUCH }, { name: 'Florin\'s bed', obj: BED }];
const solidAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !PASS_LIGHT.has(id); };
const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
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
      for (const fx2 of [.3, .5, .7]) for (const fy of [.3, .55, .8]) for (const fz of [.3, .5, .7]) { const x = lo.x + (hi.x - lo.x) * fx2, y = lo.y + h * fy, z = lo.z + (hi.z - lo.z) * fz; if (!inBlock && solidAt(x, y, z)) inBlock = [x, y, z].map(Math.floor); }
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
  const things = [...cast, ...PROPS];
  const voxelHit = (o, d, far) => { for (let s = .05; s < far; s += .05) if (solidAt(o.x + d.x * s, o.y + d.y * s, o.z + d.z * s)) return s; return Infinity; };
  const owner = o => { while (o && !cast.includes(o)) o = o.parent; return o; };
  const layoutShots = shots.map((s, i) => ({ ...s, end: shots[i + 1]?.at ?? story.duration }));
  for (const sh of layoutShots) {
    for (const k of [.08, .3, .5, .7, .92]) {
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
      if (near / 77 > .12) out.push({ shot: sh.name, t, problem: `${Math.round(near / 77 * 100)}% of the picture is covered within 1.5 m of the lens (${[...who].map(([n, c]) => n + ' ' + c).join(', ')})` });
      for (const a of cast) {
        if (!a.visible) continue;
        const p = a.position, mid = p.y + .9 * a.scale.y, g = a.userData.gait ?? {};
        if (solidAt(p.x, mid, p.z) && Math.abs(a.rotation.x) < .5) out.push({ shot: sh.name, t, problem: `${a.name} stands inside a block` });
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
