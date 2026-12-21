// Skill test for film/guides/CAMERA_SHOTS.md, sections 20-21: how a large group is filmed, and how the lens goes from it
// to a few (crowdShotsStory.js has the four cases and the reference shot each is held against). The general part is
// src/cinema/cineCrowdShots.js: the big views' lenses (passAndRise, turningWide, overTheMass, craneInto), the lens of
// the few (fewLens), who is readable (readableOf), and a host doing one thing (standing, advancing, marching, fleeing,
// riding). This file is the field, the people, the four stagings and their shots.
// The closed skills are used as they stand: the crowds are copies of polished figures (cineArmy.createModelArmy through
// cineFigureSurface.createSurfacedArmy, as the magic-vfx test makes them; the horse the game's horse of cineHorse.js);
// units and routes are cineArmyBattle's (makeUnit, routeAt, copyPose); the people are the series' own designs
// (reedfordCast.js: Galen, Balin, Tusker, alliance soldiers and riders, Chu's bog-warriors); runners run by cineGait
// under cineActing.runStyle (5.4-5.8 m/s, each his own phase), the order is cineActing.act, the riders the horse-riding
// kit (cineRide: createRideHorse, ridePath, createMount; a gallop of 14.5 m/s), the faces cineFaceAct's faceScript,
// the lenses of the few cineShots' frameFor, pushIn, truck, travelCam, whipIn and whipSmear, the light the `natural`
// look of a clear day, the figures compacted for Theater Mode (cineCompact).
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { CROWD_SHOTS_STORY as story, CUT, T as AT, FPS, MARCH, LEAD_IN } from './crowdShotsStory.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../claudeStage.js';
import { createDirector } from '../claudeDirector.js';
import * as IF from '../ironFigure.js';
import { CAST_KIT } from '../brokenCastGemini4.js';
import { createMinecraftSword, createMinecraftShield } from '../minecraftWeapons.js';
import { watchLayers } from '../../outfitLayers.js';
import { compactCast, compactPilot } from '../cineCompact.js';
import { createLookRig, createLookProbe } from '../cineLook.js';
import { faceScript, replacePaintedFace } from '../cineFaceAct.js';
import { createEpicSound } from '../epicSound.js';
import { wavBase64 } from '../claudeSound.js';
import { EXPRESSIONS } from '../claudeFace.js';
import { route } from '../cineGait.js';
import * as A from '../cineActing.js';
import * as R from '../cineRide.js';
import * as AB from '../cineArmyBattle.js';
import * as RC from '../reedfordCast.js';
import * as SF from '../cineFigureSurface.js';
import { makeBow } from '../cineArchery.js';
import { gameHorse } from '../cineHorse.js';
import { createModelArmy, crowdFigures } from '../cineArmy.js';
import { frameFor, pushIn, truck, travelCam, whipIn, smearOf, whipSmear, poseOf, inPicture } from '../cineCamera.js';
import { mergeLand } from './armyRushBattleSet.js';
import * as CS from '../cineCrowdShots.js';

const { SKIN } = CAST_KIT;
const PI = Math.PI, F = 1 / FPS, D2R = PI / 180, v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const SOUTH = PI, EAST = -PI / 2, WEST = PI / 2;   // a figure's yaw facing +z, +x, -x (cineSwordFight.facing: atan2(-dx, -dz))

// ------------------------------------------------------------------ the field: a plain before a fort, a road out of its gate
const GY = 3;
const stage = await createStage({ seed: 6203, chunks: 6, cine: true });
const { scene, put, fill } = stage;
const STONE = B.STONE_BRICKS ?? B.COBBLESTONE ?? B.STONE, PLANK = B.SPRUCE_PLANKS ?? B.OAK_PLANKS, ROADB = B.COARSE_DIRT ?? B.DIRT, HAY = B.HAY_BLOCK ?? B.YELLOW_WOOL ?? B.GRASS;
/** The road: straight south out of the gate, then a long bend to the east (the column winds on it). */
const roadX = z => (z <= -40 ? 0 : 16 * smooth(-40, 30, z));
for (let x = -96; x <= 95; x++) for (let z = -96; z <= 95; z++) {
  put(x, 0, z, B.DIRT); put(x, 1, z, B.DIRT);
  const road = z > -78 && Math.abs(x + .5 - roadX(z)) < 1.6;
  put(x, 2, z, road ? (rand(x, z, 9) < .3 ? (B.GRAVEL ?? ROADB) : ROADB) : (rand(x, z, 2) < .012 ? ROADB : B.GRASS));
  fill(x, 3, z, x, 20, z, B.AIR);
}
// the fort (north): a wall with a gate, corner towers under plank roofs, a keep; fields of hay before it
function wall(x0, z0, x1, z1, h = 6) { fill(x0, GY, z0, x1, GY + h - 1, z1, STONE); for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if ((x + z) % 2 === 0) put(x, GY + h, z, STONE); }
function tower(cx, cz, r = 2, h = 10, flag = B.BLUE_WOOL ?? B.RED_WOOL) {
  fill(cx - r, GY, cz - r, cx + r, GY + h - 1, cz + r, STONE);
  for (let i = 0; i <= r + 1; i++) fill(cx - r - 1 + i, GY + h + i, cz - r - 1 + i, cx + r + 1 - i, GY + h + i, cz + r + 1 - i, PLANK);
  for (let y = GY + h + r + 2; y < GY + h + r + 5; y++) put(cx, y, cz, B.OAK_LOG);
  put(cx + 1, GY + h + r + 4, cz, flag); put(cx + 2, GY + h + r + 4, cz, flag); put(cx + 1, GY + h + r + 3, cz, flag);
}
wall(-32, -79, 32, -78); wall(-32, -93, 32, -92); wall(-32, -93, -31, -78); wall(31, -93, 32, -78);
fill(-1, GY, -79, 1, GY + 3, -78, B.AIR);                                   // the gate
for (const [x, z] of [[-32, -78], [32, -78], [-32, -93], [32, -93]]) tower(x, z, 2, 10);
tower(-5, -78, 1, 8); tower(5, -78, 1, 8);
fill(-7, GY, -90, 7, GY + 9, -84, STONE); for (let i = 0; i <= 4; i++) fill(-8 + i, GY + 10 + i, -91 + i, 8 - i, GY + 10 + i, -83 - i, PLANK);   // the keep
for (const [x0, x1] of [[-28, -10], [10, 28]]) for (let x = x0; x <= x1; x++) for (let z = -75; z <= -68; z++) put(x, 2, z, HAY);
function tree(x, z, h = 5) {
  for (let y = GY; y < GY + h; y++) put(x, y, z, B.OAK_LOG);
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = h - 2; dy <= h + 1; dy++) {
    if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy - h) * 2 > 3) continue;
    if (dx || dz || dy >= h) put(x + dx, GY + dy, z + dz, B.OAK_LEAVES);
  }
}
// woods along the east and west edges and the corners (they close the plain; nobody goes there), and two tall oaks
// that come into the foreground of the standing host's arc as it ends (VP 13:59.6: a tree at the right, for parallax)
for (let i = 0; i < 150; i++) { const side = i % 2 ? 1 : -1, x = side * (80 + Math.floor(rand(i, 1, 3) * 14)), z = -92 + Math.floor(rand(i, 2, 3) * 184); tree(x, z, 5 + Math.floor(rand(i, 3, 3) * 4)); }
for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (66 + Math.floor(rand(i, 4, 3) * 14)), z = (rand(i, 5, 3) < .5 ? 88 : -90) + Math.floor(rand(i, 6, 3) * 6); tree(x, z, 5 + Math.floor(rand(i, 7, 3) * 3)); }
tree(41, 13, 9); tree(46, 8, 7);
// the alliance's standards on the plain before the fort (where its host stands in act A)
function standard(x, z, c, h = 7) { for (let y = GY; y < GY + h; y++) put(x, y, z, B.OAK_LOG); for (let y = GY + h - 3; y < GY + h; y++) { put(x + 1, y, z, c); put(x + 2, y, z, c); } }
standard(-27, -60, B.BLUE_WOOL ?? B.WHITE_WOOL); standard(27, -60, B.BLUE_WOOL ?? B.WHITE_WOOL, 8); standard(0, -68, B.YELLOW_WOOL ?? B.WHITE_WOOL, 9);
const LAND = mergeLand(stage, meshWorld(stage, { surfaces: { pbr: true } }).chunkMeshes);   // (the chunks in blocks of 64 m, for the draw budget: the army-rush-battle test's)
Object.assign(stage, addSkyAndHorizon(stage, [
  [0, -190, 0, 1, 18, 0x7f8fa6, 2], [190, 0, 1, 0, 16, 0x8796aa, 4], [-190, 0, 1, 0, 16, 0x8292a8, 6], [0, 190, 0, -1, 18, 0x8a98ac, 8],
]), { groundAt: () => GY });
stage.groundPlane.material.color.set(0x47632e);   // (the land beyond the blocks, in the grass's own tone as it is lit)
// The light: a clear day, the sun in the south-east at 40 degrees (the host that stands facing south is lit on its
// faces; the fort's walls are lit). `natural` with its time and its sun declared: no named look, nothing here asks for one.
const SUN = { dir: [.5, .64, .58], color: '#fff0d6', intensity: 3.0 };
applyLook(stage, { sun: SUN.dir, sunColor: 0xfff0d6, sunI: 3.0, hemiSky: 0xbcd6ff, hemiGround: 0x7c8a58, hemiI: 1.45, top: 0x4c8cd8, horizon: 0xd6e6f0, glow: 0xfff2d0, fog: 0xcfe0e8, exposure: 1.0, hills: 0x7f8fa6, focus: [0, 3, 0] }, { fogNear: 80, fogFar: 420 });
const rig = createLookRig(stage, { default: 'natural' });
const LOOK = subject => ({ name: 'natural', time: 'day', sun: SUN, subject });

// ------------------------------------------------------------------ the people the lens comes close to (the series' designs)
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
const STEEL = { metalness: .28, roughness: .6 };
async function arm(f, item, length = 1.0, o = {}) { f.props.weapon = await createMinecraftSword(f.handR, item, { length, depth: .06, hand: 'R', ...STEEL, ...o }); f.props[/axe/.test(item) ? 'axe' : 'sword'] = f.props.weapon; f.props.tip = tipOf(f.props.weapon, length); if (!/axe/.test(item)) A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f); return f; }
const board = (f, plank = '#734827') => { f.props.shield = createMinecraftShield(f.handL, { width: .62, height: .94, gripGap: .125, plankColor: plank }); f.props.shield.userData.face = .185; return f; };
const actingFace = (fig, look) => { replacePaintedFace(fig, look, IF.paintedFace); fig.userData.skin = look.skin; return fig; };
/** A man the lens reads close goes bare-headed with the series' hair and an acting face (FACIAL_ACTING.md), as the camera-shots test's attack act makes its leader. */
function bareFace(f, name, { skin, iris, hair, beard }) { f.name = name; for (const k of ['helmet', 'hood']) if (f.props[k]) { f.props[k].removeFromParent(); f.props[k] = null; } SF.hairShell(f, hair, { crown: .08, len: .3, seed: 5 }); return actingFace(f, { skin, iris, hair: [hair, 0], beard, browThick: .44 }); }
const galen = RC.galen(), balin = RC.balin(), tusker = RC.tusker();
const ally1 = bareFace(RC.allianceSoldier(2, 'qi'), 'ally1', { skin: SKIN.olive, iris: '#2e7a3a', hair: '#2a1c14' });
const ally2 = bareFace(RC.allianceSoldier(5, 'qi'), 'ally2', { skin: SKIN.villager, iris: '#4a3a1e', hair: '#3e2a1a', beard: '#3e2a1a' });
const bog0 = RC.bogWarrior(0, { weapon: 'axe' }), bog1 = RC.bogWarrior(1, { weapon: 'sword' });
const run0 = bareFace(RC.bogWarrior(3), 'run0', { skin: SKIN.villager, iris: '#3a5a2a', hair: '#1e1814' });
const run1 = bareFace(RC.bogWarrior(4), 'run1', { skin: SKIN.olive, iris: '#4a3a1e', hair: '#2a1c14', beard: '#2a1c14' });
const run2 = bareFace(RC.bogWarrior(6), 'run2', { skin: SKIN.light, iris: '#3a5a2a', hair: '#3a2a1c' });
const rider0 = RC.allianceRider(0), rider1 = RC.allianceRider(1);
const HORSE_SIZE = 1.42;                                    // (the northern horses: film/guides/HORSE_RIDING.md)
const horse0 = R.createRideHorse({ name: 'horse0', coat: 'chestnut', size: HORSE_SIZE }), horse1 = R.createRideHorse({ name: 'horse1', coat: 'gray', size: HORSE_SIZE });
await Promise.all([arm(galen, 'iron_sword', 1.0), arm(balin, 'iron_sword', 1.05), arm(tusker, 'iron_axe', 1.2, { depth: .09 }), arm(ally1, 'iron_sword', 1.0), arm(ally2, 'iron_sword', 1.0),
  arm(bog0, 'iron_axe', 1.0), arm(bog1, 'iron_sword', 1.0), arm(run2, 'iron_sword', 1.0), arm(rider0, 'iron_sword', 1.05), arm(rider1, 'iron_sword', 1.05)]);
board(balin); board(ally1); board(ally2); board(bog1, '#3a1e16');
const people = [galen, balin, tusker, ally1, ally2, bog0, bog1, run0, run1, run2, rider0, rider1], horses = [horse0, horse1];
for (const a of [...people, ...horses]) scene.add(a);
for (const h of horses) h.visible = false;

// ------------------------------------------------------------------ the crowds: copies of polished figures
// (the magic-vfx test's way: a template's blade is turned in its fist to point ahead with the arm down, so a copy, which
// moves only its arm's joints, never carries it pointing back over the shoulder)
function bladeAhead(f) {
  const w = f.props.weapon; if (!w) return; f.updateMatrixWorld(true);
  const inv = f.matrixWorld.clone().invert(), base = w.getWorldPosition(v(0, 0, 0)).applyMatrix4(inv), cur = w.localToWorld(v(0, .8, 0)).applyMatrix4(inv).sub(base).normalize();
  const qf = new T.Quaternion().setFromUnitVectors(cur, v(0, -.25, -1).normalize()), figQ = f.getWorldQuaternion(new T.Quaternion()), parQ = w.parent.getWorldQuaternion(new T.Quaternion());
  w.quaternion.premultiply(parQ.clone().invert().multiply(figQ.clone().multiply(qf).multiply(figQ.clone().invert())).multiply(parQ));
}
const template = async (make, item, shield, bow) => { const f = make(); if (item) { await arm(f, item, 1.0); bladeAhead(f); } if (shield) board(f, shield === true ? '#734827' : shield); if (bow) { f.props.bow = makeBow({ side: 1 }); f.props.bow.rotation.x = PI / 2; f.handL.add(f.props.bow); } return f; };
const T_QI = [await template(() => RC.allianceSoldier(20, 'qi', { floor: false }), 'iron_sword', true)];
const T_CHU = [await template(() => RC.bogWarrior(20, { floor: false }), 'iron_axe'), await template(() => RC.bogWarrior(21, { floor: false }), 'iron_sword', '#3a1e16')];
const T_ARCH = [await template(() => RC.allianceArcher(20, { floor: false }), null, false, true)];
const T_RIDER = [await template(() => RC.allianceRider(20, { floor: false }), 'iron_sword')];
const COATS = ['white', 'creamy', 'chestnut', 'brown', 'black', 'gray', 'darkbrown'];
const army = (name, templates, n, o = {}) => { const r = SF.createSurfacedArmy(scene, createModelArmy, { n, figures: templates.map(t => () => t), faceSets: EXPRESSIONS, expressions: [], ...o }); r.name = name; return r; };
const CROWDS = {
  qi: army('the alliance\'s foot', T_QI, 350, { weapon: 'sword' }),
  chu: army('Chu\'s bog-warriors', T_CHU, 440, { weapon: 'axe' }),
  archers: army('the alliance\'s archers', T_ARCH, 80, { weapon: 'bow' }),
  horse: army('the alliance\'s horse', T_RIDER, 90, { kind: 'horse', weapon: 'sword', horses: ['chestnut', 'gray', 'brown'].map(c => () => gameHorse({ name: 'crowdHorse ' + c, coat: COATS.indexOf(c), marking: 0, scale: HORSE_SIZE })) }),
};
const showMeshes = (meshes, on) => { for (const m of meshes) m.visible = on; };
let DRAWN = {};                                              // what the last frame drew, by crowd (for the focus count)
function drawCrowds(lists) { DRAWN = lists; for (const [k, c] of Object.entries(CROWDS)) { const L = lists[k]; if (!L?.length) { c.army.hide(); showMeshes(c.meshes, false); continue; } c.army.draw(L); showMeshes(c.meshes, true); } }
/** Nobody of a crowd stands in the lens: the copies within r metres of it are left out of the frame. */
const offLens = (list, c, r = 2.6) => (c ? list.filter(f => (f.x - c.pos.x) ** 2 + (f.z - c.pos.z) ** 2 > r * r) : list);

const D = await createDirector({ story, stage, cast: people, audioDir: null });
const pose = (fig, w, t, q) => D.act(fig, w, t, q);
const play = (fig, mark, p, t, extra) => { const r = A.resolve(fig, mark, p); pose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
const headOf = (fig, up = .32) => { fig.updateMatrixWorld(true); return fig.head.localToWorld(v(0, up, 0)); };
/** A unit's route at an even speed v through `at` at time tm (cineArmyBattle.routeAt eases a unit in and out over 0.8 s: the route begins and ends `half` seconds outside). */
const runKeys = (tm, at, dir, sp, half = 8) => { const L = sp * (half - .4); return [[tm - half, at[0] - dir[0] * L, at[1] - dir[1] * L], [tm + half, at[0] + dir[0] * L, at[1] + dir[1] * L]]; };
const noKnots = { share: 0, size: [4, 6], ahead: [0, 0] };

// ================================================================== A: a host standing in its layout
// A crescent before the fort, its wings forward: five blocks of foot on the curve, two of archers behind the middle,
// horse on each wing; the three who lead it twelve metres out in front.
const zFront = x => -52 + .011 * x * x, normalAt = x => { const s = .022 * x, n = Math.hypot(s, 1); return [-s / n, 1 / n]; };
const A_FOOT = [-30, -15, 0, 15, 30].map((x, k) => AB.makeUnit({ id: `aFoot${k}`, side: 'ally', rows: 5, cols: 11, anchor: [x, zFront(x)], facing: normalAt(x), spacing: 1.3, rowGap: 1.5, jitter: .14, seed: 11 + k, knots: noKnots }));
const A_ARCH = [-9, 9].map((x, k) => AB.makeUnit({ id: `aArch${k}`, side: 'ally', kind: 'archer', rows: 3, cols: 12, anchor: [x, -61.5], facing: [0, 1], spacing: 1.3, rowGap: 1.5, jitter: .12, seed: 21 + k, knots: noKnots }));
const A_CAV = [-46, 46].map((x, k) => AB.makeUnit({ id: `aCav${k}`, side: 'ally', kind: 'horse', rows: 2, cols: 9, anchor: [x, -31], facing: [x < 0 ? .38 : -.38, .925], spacing: 2.3, rowGap: 3.4, jitter: .25, seed: 31 + k, knots: noKnots }));
const HOST_MID = [0, -46];
const TRIO = { galen: { x: 0, z: -38, yaw: SOUTH }, balin: { x: -2.4, z: -37.0, yaw: SOUTH + .2 }, tusker: { x: 2.5, z: -36.9, yaw: SOUTH - .22 } };
const T_ORDER = AT.standThree + 22 * F, ANSWER = { balin: T_ORDER + 9 * F, tusker: T_ORDER + 15 * F };
const PG = A.posesFor(galen), PB = A.posesFor(balin), PT = A.posesFor(tusker);
// the order (the army-rush-battle test's): the weapon from low to straight up over the head in 3 frames, held 13 (FR 9:36.80-9:37.43)
function orderMan(fig, P, at, seed) {
  const stand = A.idle(seed, { base: P.heroStand, kinds: ['glance', 'shiftFoot'], energy: .5, alive: 1.3, arms: .3, carry: 'R' });
  const up = { ...P.commandRaise, ...A.reach(fig, P.commandRaise, { side: 'R', toward: [.08, 1, .12], extend: 1, blade: 'arm' }) };
  const low = { ...P.commandSlouch, ...A.reach(fig, P.commandSlouch, { side: 'R', toward: [.2, -1, .3], extend: .95, blade: [.3, -.4, .85] }) };
  return A.act(fig, { base: stand, beats: [{ name: 'the order', at, wind: low, hit: up, anticipation: 8, top: 2, strike: 3, hold: 13, settle: 18, then: up, show: false, give: .15 }] });
}
const galenAct = orderMan(galen, PG, T_ORDER, 3);
const balinAct = A.act(balin, { base: A.idle(31, { base: A.blendPose(PB.ready, PB.shieldBrace, .45), kinds: ['shiftFoot', 'glance'], energy: .7, carry: { L: 'board', R: 'rest' } }),
  beats: [{ name: 'he answers', at: ANSWER.balin, wind: PB.cheerWind, hit: A.addPose(PB.cheer, { tilt: .05, twist: .1 }), anticipation: 5, top: 1, strike: 4, hold: 10, settle: 6, over: .1 }],
  life: t => (t > ANSWER.balin ? { headYaw: .12 * Math.sin(t * 2.3 + 1), armR: [.1 * Math.sin(t * 6.5), 0] } : {}) });
const tuskerAct = A.act(tusker, { base: A.idle(47, { base: PT.hunch, kinds: ['heft', 'lookDown'], period: 1.2 }),
  beats: [{ name: 'he answers', at: ANSWER.tusker, wind: PT.cheerWind, hit: A.addPose(PT.cheer, { tilt: -.07, twist: -.12, lean: -.05 }), anticipation: 6, top: 1, strike: 4, hold: 10, settle: 6, over: .1 }],
  life: t => (t > ANSWER.tusker ? { headYaw: -.14 * Math.sin(t * 2.1 + 2), armR: [.1 * Math.sin(t * 6.1 + 1), 0] } : {}) });
function standPeople(t) { play(galen, TRIO.galen, galenAct(t), t); play(balin, TRIO.balin, balinAct(t), t); play(tusker, TRIO.tusker, tuskerAct(t), t); }
function standCrowd(t, c) {
  // after the order the host answers it: weapons up, each man on his own beat (cineArmy's brandish), behind the three and soft
  const cheer = f => { const h = AB.rnd(Math.round(f.x * 31), Math.round(f.z * 17)), on = smooth(T_ORDER + .45 + .7 * h, T_ORDER + .8 + .7 * h, t); if (on > 0) { f.brandish = on * (.6 + .4 * Math.abs(Math.sin(t * (2.2 + h) + h * 9))); f.expr = 'fierce'; } return f; };
  const near = AT.standThree > t && t >= AT.standFace ? 2.6 : .95;   // (the pass goes 1.25 m from the rank's faces: only a man who would be inside the lens is left out)
  drawCrowds({ qi: offLens(A_FOOT.flatMap(u => CS.standing(u, t, { y: GY })).map(cheer), c, near), archers: A_ARCH.flatMap(u => CS.standing(u, t, { y: GY })), horse: A_CAV.flatMap(u => CS.riding(u, [[0, ...u.anchor], [1, ...u.anchor]], t, { y: GY, size: HORSE_SIZE })) });
}

// ================================================================== B: two hosts rush at each other
// The alliance from the west, Chu from the east, 5.8 m/s each. Five men run ahead of them on the southern flank (three of
// the alliance, two of Chu): the grass shot's five, each in his own room; a sixth cuts across the lens.
const B_Z = 44, B_V = 5.8, TG = AT.rushGrass;                // (TG: the cut to the grass; the plan is written about it)
const B_QI = AB.makeUnit({ id: 'bQi', side: 'ally', rows: 8, cols: 42, anchor: [0, 0], facing: [1, 0], spacing: 1.3, rowGap: 1.5, jitter: .3, seed: 41 });
const B_CHU = AB.makeUnit({ id: 'bChu', side: 'chu', rows: 8, cols: 42, anchor: [0, 0], facing: [-1, 0], spacing: 1.3, rowGap: 1.5, jitter: .3, seed: 43 });
// The two fronts are oblique (cineCrowdShots.advancing's echelon): their northern ends are 6 m apart at the cut to the grass (the wide sees them close
// and touch far off, FR 9:55.8), their southern ends still 67 m apart, with the five 15 m out ahead of them.
const B_ECH = .55, K_QI = runKeys(TG, [-18.5, B_Z], [1, 0], B_V), K_CHU = runKeys(TG, [18.5, B_Z], [-1, 0], B_V);
const tB = [AT.rushWide - 3.5, AT.chaseOver + 3.5];
const lane = (fig, x0, z0, vx, vz = 0) => route([[tB[0], x0 + vx * (tB[0] - TG), z0 + vz * (tB[0] - TG)], [tB[1], x0 + vx * (tB[1] - TG), z0 + vz * (tB[1] - TG)]], { leg: fig });
const B_RUN = {                                              // where each is at the cut to the grass, and how he goes
  balin: lane(balin, -18.75, 75.5, B_V), ally1: lane(ally1, -13.75, 78.6, B_V),
  ally2: lane(ally2, -9.4 - 4.1 * (AT.rushOne - TG), 76.99 + 4.1 * (AT.rushOne - TG), 4.1, -4.1),   // (he cuts across to the leaders' line: on the cut to one man he is 1.1 m in front of the lens)
  bog0: lane(bog0, 18.75, 74.4, -B_V), bog1: lane(bog1, 22.15, 72.2, -B_V),
};
const B_WHO = A.groupRun(5, 23), B_CARRY = { balin: ['shield', { weight: 1 }], ally1: ['shield', { weight: 1 }], ally2: ['shield', { weight: 1 }], bog0: ['weapon', {}], bog1: ['shield', { weight: 1 }] };
const B_FIG = { balin, ally1, ally2, bog0, bog1 };
// (as he closes he lets his sword go low and back, the arm long behind his hip: carried up before him, or raised, it stood across his face from the lens ahead of him on his sword side)
const mixKeys = (a, b, k) => Object.fromEntries(Object.keys(b).map(key => [key, Array.isArray(b[key]) ? b[key].map((x, i) => lerp((Array.isArray(a[key]) ? a[key][i] : a[key]) ?? 0, x, k)) : lerp(a[key] ?? 0, b[key], k)]));
const B_RAISE = A.reach(balin, {}, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }), T_RAISE = TG + 1.3;
function rushPeople(t) { Object.keys(B_RUN).forEach((k, i) => { const w = B_RUN[k](t), rs = A.runStyle(w, { carry: B_CARRY[k][0], who: B_WHO[i], ...B_CARRY[k][1] }), up = k === 'balin' ? smooth(T_RAISE, T_RAISE + 8 * F, t) : 0; pose(B_FIG[k], w, t, up > 0 ? { ...rs, ...mixKeys(rs, B_RAISE, up) } : rs); }); }
function rushCrowd(t, c) { drawCrowds({ qi: offLens(CS.advancing(B_QI, K_QI, t, { y: GY, echelon: -B_ECH }), c), chu: offLens(CS.advancing(B_CHU, K_CHU, t, { y: GY, echelon: B_ECH }), c) }); }

// ================================================================== C: horse chases, the enemy runs in disorder
// Chu's men run south, each his own way; the alliance's horse comes on at the gallop from the fort. Three men are last
// (full figures, slower than the rest: that is why they are last); two riders of the line are full mounts.
const TF = AT.chaseFace, CAV_V = 14.5, C_GAP = 38.6;         // (TF: the whip onto the face; then the riders are C_GAP m behind the last man)
const C_CAV = AB.makeUnit({ id: 'cCav', side: 'ally', kind: 'horse', rows: 2, cols: 24, anchor: [0, 0], facing: [0, 1], spacing: 2.6, rowGap: 3.6, jitter: .35, seed: 51 });
const C_MOB = AB.makeUnit({ id: 'cMob', side: 'chu', rows: 9, cols: 30, anchor: [0, 0], facing: [0, 1], spacing: 2.2, rowGap: 2.6, jitter: .9, seed: 53 });
const RUN0_Z = 26, cavZ = t => RUN0_Z - C_GAP + CAV_V * (t - TF), K_CAV = runKeys(TF, [0, RUN0_Z - C_GAP], [0, 1], CAV_V);
const MOB = { from: AT.chaseOver - 1.5, at: [0, 33], speed: [5.6, 6.4] };
const tC = [AT.chaseOver - 3, AT.marchCrane + 3];
const C_RUN = [[run0, 2.0, 0, 5.4, 'pump'], [run1, -.4, -2.0, 5.25, 'pump'], [run2, 4.5, -1.1, 5.3, 'weapon']].map(([fig, x, back, sp, carry]) => ({ fig, carry, go: route([[tC[0], x, RUN0_Z + back + sp * (tC[0] - TF)], [tC[1], x, RUN0_Z + back + sp * (tC[1] - TF)]], { leg: fig }) }));
const C_WHO = A.groupRun(3, 37);
// how each of the three runs: his own look back, his own flinch (BODY_ACTING: a head leads, 4-6 frames; nobody alike)
const glance = (t, at, len = .42) => smooth(at, at + 5 * F, t) * (1 - smooth(at + len, at + len + 6 * F, t));
const C_ACT = [
  t => { const g = glance(t, TF + .78); return { headYaw: .95 * g, twist: .22 * g, lean: .05 * smooth(TF + 1.3, TF + 1.6, t) }; },           // the middle one: one look back over his shoulder, then he drives harder
  t => { const g = Math.max(glance(t, TF + .3, .3), glance(t, TF + 1.55, .5)); return { headYaw: -.9 * g, twist: -.2 * g, tilt: .05 * g }; },   // the left one: twice, the second longer
  t => { const g = glance(t, TF + 1.75, .5); return { headPitch: .18 * (1 - g), headYaw: -.7 * g, twist: -.15 * g }; },                      // the right one: head down, and up to the riders late
];
const laid = (rs, ac) => ({ ...rs, ...ac, lean: (rs.lean ?? 0) + (ac.lean ?? 0), tilt: (rs.tilt ?? 0) + (ac.tilt ?? 0), headPitch: (rs.headPitch ?? 0) + (ac.headPitch ?? 0) });   // (what he does is laid over his run, not in place of it)
function chasePeople(t) { C_RUN.forEach(({ fig, go, carry }, i) => { const w = go(t); pose(fig, w, t, laid(A.runStyle(w, { carry, who: C_WHO[i] }), C_ACT[i](t))); }); }
// the two full mounts: the riders of the line's slots nearest the three, on the horse-riding kit's routes
const groundAt = () => GY;
let now = 0;
const poser = fig => q => { const { x, z, yaw, ...rest } = q; pose(fig, { x, z, yaw, phase: 0, stride: 0 }, now, rest); };
const MOUNTS = [[horse0, rider0, -3.9, 2.2, .1], [horse1, rider1, 6.5, 1.0, .55]].map(([horse, rider, x, lead, phase]) => ({ horse, rider, x, lead, mount: R.createMount(horse, rider, poser(rider)),
  path: R.ridePath([[tC[0], x, cavZ(tC[0]) + lead], [tC[1], x, cavZ(tC[1]) + lead]], { groundAt, horse, phase }) }));
// (his sword up and out to his right: a straight arm, the blade in its line, clear of his face and of his horse's neck; the reins in the left fist)
const levelled = fig => A.reach(fig, {}, { side: 'R', toward: [.5, .78, .38], extend: 1, blade: 'arm' });
const M_ARM = [levelled(rider0), levelled(rider1)];
function chaseRiders(t) { now = t; MOUNTS.forEach((m, i) => { m.horse.visible = true; m.mount.ride(m.path.at(t), { path: m.path, hands: 'left', extra: M_ARM[i] }); }); }
function chaseCrowd(t, c, shotId) {
  const mz = cavZ(t), near = shotId === 'chaseRider' ? 10 : 3.4;   // (the copies that would stand in a full mount, and for the one rider's shot the ones round him: he is alone in focus)
  const cav = CS.riding(C_CAV, K_CAV, t, { y: GY, size: HORSE_SIZE }).filter(f => !MOUNTS.some(m => Math.abs(f.x - m.x) < (m === MOUNTS[0] ? near : 3.4) && Math.abs(f.z - (mz + m.lead)) < (m === MOUNTS[0] ? near + 2 : 6)));
  const mob = CS.fleeing(C_MOB, t, { from: MOB.from, at: MOB.at, speed: MOB.speed, y: GY });
  drawCrowds({ horse: offLens(cav, c, 3.2), chu: offLens(mob, c, 3) });
}

// ================================================================== D: a column on the march
// Out of the fort's gate and down the road, four abreast; Tusker and two soldiers nine metres ahead of its first rank.
const ROAD = CS.pathOf(Array.from({ length: 92 }, (_, i) => { const z = -80 + i * 2; return [roadX(z), z]; }));
const sAtZ = z0 => { let s = 0; while (s < ROAD.length && ROAD.at(s).z < z0) s += .25; return s; };
const TD = AT.marchCrane, WALK = 1.5, HEAD_Z = 44, S_HEAD = sAtZ(HEAD_Z), VAN_GAP = 9;
const D_COL = AB.makeUnit({ id: 'dCol', side: 'ally', rows: 54, cols: 4, anchor: [0, 0], facing: [0, 1], spacing: 1.25, rowGap: 1.6, jitter: .1, seed: 61, knots: noKnots });
const vanZ = t => HEAD_Z + WALK * (t - TD);
const tD = [TD - 4, AT.end + 4];
// (2026-12-16, the scout's INTO: ally1's board marched 13 cm into the heavy's forearm and upper arm 1.6 m from him; they march 2.1 and 1.9 m off now)
const VAN = [[tusker, 0, 0], [ally1, -2.1, -.7], [ally2, 1.9, -.5]].map(([fig, side, back]) => ({ fig, go: route([[tD[0], 16 + side, vanZ(tD[0]) + back], [tD[1], 16 + side, vanZ(tD[1]) + back]], { leg: fig }) }));
const T_CALL = MARCH.with + .3;
const bob = (w, k = 1) => Math.sin((w.phase ?? 0) - .35) * k;
// what each of the three does on the march: Tusker, his axe on his shoulder, turns his head to his men and calls; the man on
// his right looks to him and lifts his board to the call; the man on his left looks back down the column
const D_ACT = [
  (t, w) => { const g = smooth(T_CALL - .2, T_CALL, t) * (1 - smooth(T_CALL + .75, T_CALL + 1.05, t)); return { armR: [PT.shoulderArms.armR[0] + .05 * bob(w), PT.shoulderArms.armR[1], PT.shoulderArms.armR[2] ?? 0], elbowR: PT.shoulderArms.elbowR + .06 * bob(w), wristR: PT.shoulderArms.wristR, headYaw: .55 * g, twist: .14 * g, armL: [.25 + .9 * g, -.2 - .3 * g], elbowL: .3 + .5 * g }; },
  (t, w) => { const g = smooth(T_CALL + .12, T_CALL + .3, t) * (1 - smooth(T_CALL + 1.2, T_CALL + 1.5, t)); return { armL: [.58 + .08 * bob(w) + .5 * g, -.3], elbowL: .95 - .17 * bob(w), wristL: [-.72, .22, -.18], armR: [.45 + .12 * bob(w), .25], elbowR: 1.2 + .2 * bob(w), wristR: [-1.75, 0, -.2], headYaw: -.6 * g }; },
  (t, w) => { const g = glance(t, MARCH.with + .95, .7); return { armL: [.58 + .08 * bob(w), -.3], elbowL: .95 - .17 * bob(w), wristL: [-.72, .22, -.18], armR: [.45 + .12 * bob(w), .25], elbowR: 1.2 + .2 * bob(w), wristR: [-1.75, 0, -.2], headYaw: -.95 * g, twist: -.25 * g }; },
];
function marchPeople(t) { VAN.forEach(({ fig, go }, i) => { const w = go(t); pose(fig, w, t, { ...A.runStyle(w, { who: {} }), ...D_ACT[i](t, w) }); }); }
function marchCrowd(t, c) { drawCrowds({ qi: offLens(CS.marching(ROAD, D_COL, S_HEAD + WALK * (t - TD) - VAN_GAP, t, { y: GY, speed: WALK, t0: tD[0] }), c) }); }

// ------------------------------------------------------------------ faces: what each man the lens reads feels, and when
const FAR_S = v(0, GY + 1.7, 40), CUTS = CUT.map(s => s.at);
const script = faceScript({
  cast: { galen, balin, tusker, ally1, ally2, run0, run1, run2 }, lines: [], duration: story.duration, cuts: CUTS,
  opening: { galen: 'calm', balin: 'resolve', tusker: 'contempt', ally1: 'resolve', ally2: 'resolve', run0: 'fear', run1: 'fear', run2: 'fear' },
  beats: [
    // A: he looks over the field; his brows come down inside the close-up; the order; the two beside him answer it
    { t: 0, who: 'galen', emotion: 'calm', look: FAR_S, snap: true }, { t: 0, who: 'balin', emotion: 'resolve', look: FAR_S, snap: true }, { t: 0, who: 'tusker', emotion: 'contempt', look: FAR_S, snap: true },
    { t: AT.standFace + .4, who: 'galen', emotion: 'resolve', blink: false },
    { t: T_ORDER - .1, who: 'galen', emotion: 'shout', blink: false }, { t: T_ORDER + .9, who: 'galen', emotion: 'resolve' },
    { t: ANSWER.balin - .1, who: 'balin', emotion: 'shout', blink: false }, { t: ANSWER.balin + .8, who: 'balin', emotion: 'fury' },
    { t: T_ORDER + .15, who: 'tusker', emotion: 'fury', blink: false }, { t: ANSWER.tusker - .08, who: 'tusker', emotion: 'shout', blink: false },
    // B: at the run; alone in the last shot his face goes from set to a shout
    { t: AT.rushWide, who: 'balin', emotion: 'fury', look: null, snap: true }, { t: AT.rushWide, who: 'ally1', emotion: 'fury', look: null, snap: true }, { t: AT.rushWide, who: 'ally2', emotion: 'resolve', look: null, snap: true },
    { t: AT.rushOne + .3, who: 'balin', emotion: 'shout', blink: false },
    // C: three men, three fears
    { t: AT.chaseOver, who: 'run0', emotion: 'fear', look: null, snap: true }, { t: AT.chaseOver, who: 'run1', emotion: 'alarm', look: null, snap: true }, { t: AT.chaseOver, who: 'run2', emotion: 'pain', look: null, snap: true },
    { t: TF + .8, who: 'run0', emotion: 'alarm', blink: false }, { t: TF + 1.35, who: 'run0', emotion: 'fear' },
    { t: TF + .32, who: 'run1', emotion: 'fear', blink: false }, { t: TF + 1.6, who: 'run1', emotion: 'surprise', blink: false },
    { t: TF + 1.8, who: 'run2', emotion: 'fear', blink: false },
    // D: the march; he calls, one answers, one looks back
    { t: TD, who: 'tusker', emotion: 'resolve', look: null, snap: true }, { t: TD, who: 'ally1', emotion: 'calm', look: null, snap: true }, { t: TD, who: 'ally2', emotion: 'calm', look: null, snap: true },
    { t: T_CALL - .12, who: 'tusker', emotion: 'shout', blink: false }, { t: T_CALL + .85, who: 'tusker', emotion: 'smile' },
    { t: T_CALL + .2, who: 'ally1', emotion: 'smile', blink: false }, { t: MARCH.with + 1.0, who: 'ally2', emotion: 'notice', blink: false },
  ],
});
const FACED = [galen, balin, tusker, ally1, ally2, run0, run1, run2];
function faces(t) { for (const a of FACED) if (a.visible) a.updateMatrixWorld(true); script.apply(t, undefined, { headShare: .5 }); }
for (const [f, keys] of [[bog0, [[0, 'fierce']]], [bog1, [[0, 'angry']]], [rider0, [[0, 'fierce']]], [rider1, [[0, 'stern'], [TF, 'fierce']]]]) D.expressions(f.name, keys);
function settle() { for (const a of people) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a); } }

// ------------------------------------------------------------------ the lenses
const END = Object.fromEntries(CUT.map((s, i) => [s.id, CUT[i + 1]?.at ?? CUT.end]));
const cams = {};
// ---- A1 (VP 13:55.000-14:00.800): along the front rank of the eastern block, 1.25 m from its faces; out and up; an arc back to the south-east
{ const u = A_FOOT[4], f = u.facing, tv = [f[1], -f[0]], a = [u.anchor[0] - tv[0] * 4.6, u.anchor[1] - tv[1] * 4.6], b = [u.anchor[0] + tv[0] * 4.6, u.anchor[1] + tv[1] * 4.6];
  // (the film fades in over its first 12 frames: the lens is already on its way along the rank through them, and the reference's 175 frames start after)
  const fly = CS.passAndRise({ at: AT.standArc + LEAD_IN * F, rank: [a, b], out: f, ground: GY, centre: HOST_MID, wide: [[31, 9, -15], [30, 18, 20], [10, 24, 52]], len: END.standArc - AT.standArc - LEAD_IN * F, lookUp: 7, fov: [46, 46] });
  cams.standArc = Object.assign(t => CS.deepLens(fly(t), v(HOST_MID[0], GY + 1, HOST_MID[1]), t < fly.pass[1] ? 4 : 9), { smear: [AT.standArc, fly.smear[1]] }); }
// ---- A2 (VP 14:00.833): the cut lands on his face, from below his chin on the side the sun is on; a push of 8% a second
bodiesAt('stand', AT.standFace + .02);
{ const c0 = frameFor(galen, { size: 2.3, height: 'chest', side: 'frontLeft', tilt: 6, fov: 30, x: .08 }), base = pushIn(() => ({ pos: c0.pos.clone(), look: c0.look.clone(), fov: c0.fov, roll: c0.roll }), { from: AT.standFace, rate: .08, arc: 2 });
  cams.standFace = t => CS.fewLens(base(t), headOf(galen), { behind: 10 }); }
// ---- A3: the three from the knee, the whole of the raised sword inside; a small move across them and in (a dolly along them lost the third man out of the edge: hold 1)
bodiesAt('stand', T_ORDER + 6 * F);
{ const c0 = frameFor(galen, { size: .54, height: 'knee', side: 3, fov: 40, weapon: 1, also: [balin, tusker], x: 0, margin: .1 }), base = pushIn(truck(() => ({ pos: c0.pos.clone(), look: c0.look.clone(), fov: c0.fov, roll: 3 * D2R }), { from: AT.standThree, across: .12 }), { from: AT.standThree, rate: .03, arc: 1.5 });
  cams.standThree = t => CS.fewLens(base(t), headOf(galen), { behind: 11 }); }
// ---- B1 (FR 9:53.167-9:55.867): high over the southern end of the gap, turning 26 degrees across it all the way: the two fronts come in from the
// left and the right and close like a zip far off, the five in the open ground between them (from over one host's corner the two bodies read as
// far apart and not as closing: hold 2)
{ const wide = CS.turningWide({ at: AT.rushWide, len: END.rushWide - AT.rushWide, centre: [0, GY, B_Z - 4], az: [-14, 12], r: [84, 76], h: [31, 27], drift: [0, -6], fov: 40, roll: [-2, 2] });
  cams.rushWide = t => CS.deepLens(wide(t), v(0, GY + 1, B_Z)); }
// ---- B2 (FR 9:55.900): the grass, behind the alliance's two (Balin and a soldier ahead of him), travelling with them and gaining; Chu's two come on beyond them; the third soldier crosses the lens on the last frames
{ const bx = t => -18.75 + B_V * (t - TG);
  const grass = t => { const s = t - TG; return { pos: v(-23.4 + 6.7 * s, GY + .75 + .08 * s, 77.9 - .3 * s), look: v(bx(t) + 6, GY + 1.25, 74.5), fov: 40, roll: (-3 + 2 * s) * D2R }; };
  cams.rushGrass = Object.assign(t => CS.fewLens(grass(t), headOf(balin), { behind: 28, min: .6 }), { smear: [AT.rushOne - 9 * F, AT.rushOne], raw: grass }); }
// ---- B3 (FR 9:58.0): behind the wipe, one man: from ahead of him on his right, low, giving ground slower than he comes
{ const one = travelCam(B_RUN.balin, { side: 1, dist: 2.2, height: 1.0, ground: GY, lookUp: 1.68, ahead: 4.0, gain: -1.3, aim: 1, lookAhead: .4, fov: 36, tilt: 8, from: AT.rushOne });
  cams.rushOne = t => CS.fewLens(one(t), headOf(balin), { behind: 8.5 }); }
// ---- C1 (FR 9:46.933-9:48.933): over the riders from behind, gaining on them from the first frame; they slide out under the lens, the rout grows ahead
{ const over = CS.overTheMass(t => ({ x: 0, z: cavZ(t), dir: [0, 1] }), { at: AT.chaseOver, len: END.chaseOver - AT.chaseOver, back: [26, 6], up: [12, 9], side: [-20, -4], ahead: [34, 40], lookY: [1.2, 1.4], fov: 46, roll: [6, -3], ground: GY });
  cams.chaseOver = Object.assign(t => CS.deepLens(over(t), v(0, GY + 1, cavZ(t) + 40), 6), { smear: [AT.chaseOver, END.chaseOver], raw: over }); }
// ---- C2: the cut LANDS on the middle man's face (2 frames), the lens whips out in 11 to the ground ahead of the three and gives ground slower than they come
{ const ahead3 = travelCam(C_RUN[0].go, { side: 1, dist: .5, height: .55, ground: GY, lookUp: 1.3, ahead: 5.4, gain: -.8, aim: 1, fov: 40, tilt: -6, from: TF });
  const whip = whipIn(ahead3, { at: TF, frames: 11, hold: 2, from: () => frameFor(run0, { size: 2.5, height: 'chest', side: 'frontLeft', tilt: 9, fov: 30 }) });
  cams.chaseFace = Object.assign(t => CS.fewLens(whip(t), headOf(run0), { behind: 7 }), { whip: whip.whip, raw: whip }); }
// ---- C3: one rider, from ahead of him on his right, low; the line behind him soft
{ const one = travelCam(t => MOUNTS[0].path.at(t), { side: 1, dist: 3.8, height: 1.4, ground: GY, lookUp: 2.15, ahead: 7, gain: -1.4, aim: 1, lookAhead: .5, fov: 42, tilt: -7, from: AT.chaseRider });
  cams.chaseRider = t => CS.fewLens(one(t), headOf(rider0), { behind: 8 }); }
// ---- D1: high and off the road, drifting round (the column winds back to the fort); then down to the three at its head with no cut; then backing before them
{ const high = CS.flight([{ t: TD, pos: [60, GY + 26, 94], look: [13, GY + 5, 14], fov: 34, roll: 0 }, { t: TD + 1.4, pos: [55, GY + 24.5, 87], look: [14, GY + 4.5, 20], fov: 34, roll: 0 }, { t: TD + 2.8, pos: [49, GY + 22.5, 80], look: [15, GY + 4, 27], fov: 34, roll: 0 }]);
  const close = t => { const z = vanZ(t), s = t - MARCH.with; return { pos: v(16.9 - .12 * s, GY + 1.45 + .03 * s, z + 4.7 - .45 * s), look: v(16, GY + 1.62, z), fov: 40, roll: -2 * D2R }; };
  const crane = CS.craneInto(high, close, { from: MARCH.down, to: MARCH.with });
  cams.marchCrane = Object.assign(t => { const c = crane(t), few = CS.fewLens(c, headOf(tusker), { behind: VAN_GAP - .5, min: .12 })   /* (as the lens comes down the first rank behind them is at the size a face is read for a few frames: the lens opens to f/0.12-0.2 there) */, k = smooth(MARCH.down, MARCH.down + .5 * (MARCH.with - MARCH.down), t);
    return { ...c, lens: { fstop: +Math.exp(lerp(Math.log(9), Math.log(few.lens.fstop), k)).toFixed(2), focus: few.lens.focus } }; }, { raw: crane }); }

// ------------------------------------------------------------------ directing a frame
const SHOT_OF = t => CUT.findLast(s => t >= s.at - 1e-6) ?? CUT[0];
const lensOf = (id, t) => { const c = cams[id]; return (c.raw ?? c)(t); };
function bodiesAt(scene_, t) { if (scene_ === 'stand') standPeople(t); else if (scene_ === 'rush') rushPeople(t); else if (scene_ === 'chase') { chasePeople(t); chaseRiders(t); } else marchPeople(t); for (const a of people) if (a.visible) a.updateMatrixWorld(true); }
const directors = {
  stand: t => { const id = SHOT_OF(t).id; standPeople(t); faces(t); settle(); standCrowd(t, lensOf(id, t)); },
  rush: t => { const id = SHOT_OF(t).id; rushPeople(t); faces(t); settle(); rushCrowd(t, lensOf(id, t)); },
  chase: t => { const id = SHOT_OF(t).id; chasePeople(t); chaseRiders(t); faces(t); settle(); chaseCrowd(t, lensOf(id, t), id); },
  march: t => { marchPeople(t); faces(t); settle(); marchCrowd(t, lensOf('marchCrane', t)); },
};
function reset() { for (const h of horses) h.visible = false; }
const SUBJECT = { standFace: galen, standThree: [galen, balin, tusker], rushGrass: [balin, ally1], rushOne: balin, chaseFace: [run0, run1, run2], chaseRider: rider0 };
// the shutter: the pass along the rank, the flight over the riders, the runner who crosses the lens and the whip onto the face are smeared where a renderer draws one sample a frame
const SMEAR = { standArc: smearOf(cams.standArc, { from: cams.standArc.smear[0], to: cams.standArc.smear[1], flow: .6 }), chaseOver: smearOf(cams.chaseOver, { samples: 3, flow: .6 }),
  rushGrass: t => (t >= cams.rushGrass.smear[0] ? 4 : 0), chaseFace: whipSmear(cams.chaseFace) };
const shots = rig.shots(CUT.map(s => ({ at: s.at, scene: s.scene, name: s.name, cam: cams[s.id], look: LOOK(SUBJECT[s.id] ?? (t => cams[s.id](t).look)), ...(SMEAR[s.id] ? { smear: SMEAR[s.id] } : {}) })));

// ------------------------------------------------------------------ sound: wind, drums, feet, hooves
async function soundtrack() {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR), E = createEpicSound(ctx, { seed: 77 });
  E.wind(0, story.duration, { gain: .05 });
  E.strings(0, AT.rushWide, ['D3', 'A3', 'F4'], { gain: .03 }); E.strings(AT.rushWide, AT.chaseOver - AT.rushWide, ['C3', 'G3', 'Eb4'], { gain: .036, trem: .2 });
  E.strings(AT.chaseOver, AT.marchCrane - AT.chaseOver, ['Bb2', 'F3', 'D4'], { gain: .036, trem: .2 }); E.strings(AT.marchCrane, AT.end - AT.marchCrane, ['D3', 'A3', 'D4'], { gain: .032 });
  E.swish(AT.standArc + .05, { gain: .2, len: .8, pitch: .6 }); for (let t = 1.6; t < AT.standFace; t += 1.0) E.warDrum(t, { gain: .2, pitch: .8 });
  E.warDrum(AT.standFace, { gain: .36, pitch: .7 }); E.swish(T_ORDER - .1, { gain: .16, len: .16 }); E.grunt(T_ORDER, { gain: .2, pitch: .9, vowel: 'a', len: .6 }); E.grunt(ANSWER.balin, { gain: .14, pitch: 1.0, vowel: 'a', len: .4 }); E.grunt(ANSWER.tusker, { gain: .16, pitch: .7, vowel: 'o', len: .5 });
  E.roar(T_ORDER + .6, AT.rushWide - T_ORDER - .6, { gain: .14 });
  E.warDrum(AT.rushWide, { gain: .4, pitch: .7 }); E.roar(AT.rushWide, 2.6, { gain: .16 }); E.steps(AT.rushWide, AT.chaseOver, { rate: 9, gain: .2 });
  E.warDrum(AT.rushGrass, { gain: .36, pitch: .8 }); E.swish(AT.rushOne - .2, { gain: .2, len: .22, pitch: .8 }); E.grunt(AT.rushOne + .32, { gain: .2, pitch: .95, vowel: 'a', len: .6 });
  E.warDrum(AT.chaseOver, { gain: .4, pitch: .6 }); E.gallop(AT.chaseOver, AT.marchCrane, { rate: 2.5, gain: .32, riders: 16 }); E.swish(TF, { gain: .2, len: .3, pitch: .8 });
  E.steps(TF, AT.chaseRider, { rate: 8, gain: .16 }); E.warDrum(AT.chaseRider, { gain: .34, pitch: .7 });
  E.march(AT.marchCrane, AT.end, { gain: .14 }); for (let t = AT.marchCrane + .4; t < AT.end; t += .8) E.warDrum(t, { gain: .18, pitch: .9 });
  E.grunt(T_CALL, { gain: .18, pitch: .75, vowel: 'o', len: .5 });
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

// Theater Mode: every full figure and both full mounts' horses drawn in a few calls (cineCompact.js); the copies are instanced already.
const compacted = compactCast([...people, ...horses], { rig, skipHidden: true });
await D.mount({ shots, directors, reset, light: () => {}, grade: () => 'none', soundtrack, wavBase64, watch: [] });

// ------------------------------------------------------------------ for whoever reads the film after me (nothing here is run by the build)
window.pilot.cast = people; window.pilot.crowd = () => crowdFigures(); window.pilot.THREE = T; window.pilot.fps = FPS;
window.pilot.compact = Object.assign(compactPilot(), { cast: compacted });
window.pilot.debug = { stage, cast: people, horses, rig, crowds: CROWDS, land: LAND, cams, units: { A_FOOT, A_ARCH, A_CAV, B_QI, B_CHU, C_CAV, C_MOB, D_COL } };
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.faceScript = script; window.pilot.times = { ...AT, T_ORDER, ANSWER, TG, TF, T_CALL, MARCH };
window.pilot.lookProbe = createLookProbe({ stage, rig, cast: people, render: t => window.pilot.renderFrame(t) });
/** Section 21's count on a frame: who a viewer can read (cineCrowdShots.readableOf: a head 40 px or more, blurred by under 12% of its width), full figures and copies. */
window.pilot.focusAt = t => { window.pilot.renderFrame(t); const c = { ...poseOf(stage.camera), lens: cams[SHOT_OF(t).id](t).lens }; return CS.readableOf(c, { figures: people, copies: Object.entries(DRAWN).flatMap(([k, L]) => (L ?? []).map(f => (k === 'horse' ? { ...f, up: 2.62 } : f))) }); };
/** For each shot: the frame with the most in focus, and (a big view) the least the picture moves in a frame. */
window.pilot.crowdReport = () => CUT.map((s, i) => { const end = CUT[i + 1]?.at ?? CUT.end; let most = { all: -1 }, still = Infinity;
  for (let t = s.at; t < end - 1e-6; t += F) { const r = window.pilot.focusAt(t); if (r.all > most.all) most = { t: +t.toFixed(3), all: r.all, figures: r.figures.map(q => q.name), copies: r.copies }; if (t > s.at + F && t < end - 2 * F) still = Math.min(still, CS.flowOf(cams[s.id], t)); }
  return { shot: s.name, big: !!s.big, most, leastFlow: +still.toFixed(4) }; });
window.pilot.measureShot = (name, t) => { window.pilot.renderFrame(t); const c = poseOf(stage.camera), m = inPicture(c, people.find(a => a.name === name)); return { ...m, tilt: +(c.roll * 180 / PI).toFixed(1), lensY: +(c.pos.y - GY).toFixed(2) }; };
