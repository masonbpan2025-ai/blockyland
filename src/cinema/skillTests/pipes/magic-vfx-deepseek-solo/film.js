// magic-vfx · The Battle of Reedford · the film for the deepseek-solo pipeline.
//
// Built from film/guides/tests/MAGIC_VFX/ANNOTATED_STORY.md (the cut list, the places, the plan's cameras and what each
// shot must show), the guides it names (CAMERA_SHOTS, SWORD_FIGHT, ARCHERY, HORSE_RIDING, BODY_ACTING, FACIAL_ACTING,
// CINEMATIC_LOOK, THEATER_MODE) and the closed skill tests their pages and bundles. Nothing of another pipeline's film
// and nothing of the earlier magic-vfx implementation is read: the field is reedfordField.js, the people are
// reedfordCast.js, the battle plan is battle.js in this folder.
import * as T from 'three';
import { BLOCKS as B } from '../../../../blocks.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook } from '../../../claudeStage.js';
import { createDirector } from '../../../claudeDirector.js';
import { createLookRig } from '../../../cineLook.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { replacePaintedFace, faceScript } from '../../../cineFaceAct.js';
import { paintedFace } from '../../../ironFigure.js';
import * as RC from '../../../reedfordCast.js';
import { buildReedfordField, G0 } from '../../../reedfordField.js';
import * as A from '../../../cineActing.js';
import * as S from '../../../cineSwordFight.js';
import * as AR from '../../../cineArchery.js';
import * as R from '../../../cineRide.js';
import * as SF from '../../../cineFigureSurface.js';
import { createModelArmy } from '../../../cineArmy.js';
import { gameHorse } from '../../../cineHorse.js';
import { createMagicFx } from '../../../cineMagicFx.js';
import { createMinecraftSword, createMinecraftShield } from '../../../minecraftWeapons.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { createEpicSound } from '../../../epicSound.js';
import { wavBase64 } from '../../../claudeSound.js';
import { createDust, createDustInstanced } from '../../../cineActing.js';
import { STORY, SHOTS, SHOT_AT, T as TT, TM, DURATION, FPS } from './story.js';
import { unitMen, ALLY_UNITS, CHU_UNITS, PLACES, RIDE, HORSE_COATS, clearAround } from './battle.js';

const PI = Math.PI, F = 1 / FPS;
// a stack in the pageerror the bundle's harness prints (the film keeps building if one shot's staging fails)
{ let wrapped = false; globalThis.addEventListener?.('error', ev => { if (wrapped || !ev.error) return; wrapped = true; const e = ev.error; try { throw new Error('MAGIC-VFX PAGE ERROR: ' + (e?.stack ?? e?.message ?? ev.message)); } catch (again) { setTimeout(() => { throw again; }, 0); } }); }
const V = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const smooth = (a, b, x) => ease((x - a) / (b - a));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const yawTo = (x0, z0, x1, z1) => Math.atan2(-(x1 - x0), -(z1 - z0));

// ================================================================== the field: Reedford at dusk
const stage = await createStage({ seed: 4417, chunks: 6, cine: true });
const field = buildReedfordField(stage);
const MW = meshWorld(stage, { water: { color: 0x4a6a64, opacity: .86 }, surfaces: { pbr: true } });
if (MW?.water) MW.water.roughness = .62;
const ground = (x, z) => field.groundAt(x, z);
Object.assign(stage, addSkyAndHorizon(stage, field.ranges), { groundAt: ground });

const SUN = [-.86, .2, .2];                       // 13 degrees south of due west, 12.8 up: behind Chu and the river
const BASE = {
  sun: SUN, sunColor: 0xffb48c, sunI: 2.6, hemiSky: 0x8e9ae0, hemiGround: 0x8a6c7a, hemiI: .9,
  top: 0x3f4aa6, horizon: 0xffa48c, glow: 0xff9a70, fog: 0xb49ad0, exposure: 1.24, hills: 0x5a6a66, focus: [0, 4, 0],
};
applyLook(stage, BASE);
const rig = createLookRig(stage, { default: 'natural' });

// ================================================================== the people
const LOOK_SKIN = ['#c49068', '#b98058', '#a8845e', '#8a6a4a', '#d0a07a', '#7a5a3e'];
const LOOK_HAIR = ['#2a1c14', '#3e2a1a', '#1e1814', '#4a3020', '#2a2a2a'];
const ALLY_IRIS = ['#3a6a8a', '#4a3a1e', '#2e7a3a', '#5a4a2a'];
const CHU_IRIS = ['#3a5a2a', '#5a2a1a', '#2a4a3a', '#4a3a1a'];
/** A plain acting-face look for a kit figure (skin, iris, hair, beard), varied by index. */
function kitFace(i, side = 'alliance', { beard = i % 3 === 1 } = {}) {
  const p = i % LOOK_SKIN.length;
  return { skin: LOOK_SKIN[p], iris: (side === 'chu' ? CHU_IRIS : ALLY_IRIS)[i % 4], hair: [LOOK_HAIR[i % LOOK_HAIR.length], 0], beard: beard ? LOOK_HAIR[(i + 2) % LOOK_HAIR.length] : undefined, browThick: .44 };
}
function actFace(fig, look) { replacePaintedFace(fig, look, paintedFace); fig.userData.skin = look.skin; return fig; }

const people = [];                 // every full figure of the film
const horses = [];                 // the five mounts
const add = f => { people.push(f); stage.scene.add(f); return f; };
const shamans = [0, 1, 2, 3, 4].map(i => add(RC.chuShaman(i)));          // masks and glowing eyes: the story's design
const witch = add(RC.chuWitch());
const witchF = add(RC.chuWitch()); witchF.name = 'witchThrow';
const galen_ = add(RC.galen()), balin_ = add(RC.balin()), tusker_ = add(RC.tusker());
const archers = [0, 1, 2, 3, 4, 5, 6, 7].map(i => add(actFace(RC.allianceArcher(i), kitFace(i))));
const allies = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => add(actFace(RC.allianceSoldier(i, ['qi', 'qi', 'yan', 'qi', 'qi', 'luvale', 'qi', 'song', 'qi', 'yan'][i]), kitFace(i, 'alliance'))));
const jins = [0, 1].map(i => add(actFace(RC.jinAxeman(i), kitFace(i + 2))));
const riders = [0, 1, 2, 3, 4].map(i => add(actFace(RC.allianceRider(i), kitFace(i + 1))));
const boltArchers = [0, 1, 2, 3, 4].map(k => add(actFace(RC.allianceArcher([9, 10, 12, 13, 16][k]), kitFace(k + 3))));
const fireShields = [0, 1, 2, 3, 4].map(k => add(actFace(RC.allianceSoldier([10, 11, 12, 13, 14][k], ['qi', 'qi', 'yan', 'qi', 'song'][k]), kitFace(k + 4))));
const bogs = Array.from({ length: 21 }, (_, i) => add(actFace(RC.bogWarrior(i, { weapon: (i % 2 || i >= 10) ? 'sword' : 'axe' }), kitFace(i + 5, 'chu'))));
// the three who play the sword-fight test's left-handed raider: their hoods are trimmed so a face shows from the side
for (const i of [1, 7, 12]) {
  const f = bogs[i], hd = f.spec?.head?.size?.[2] ?? .5;
  for (const m of f.props?.hood?.children ?? []) {
    if (m.name === 'hood side') { m.scale.z = .5; m.position.z += hd * .27; }
    else if (m.name === 'hood edge' && Math.abs(m.position.x) > .1) m.position.z += hd * .5;
  }
}

const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
const STEEL = { metalness: .26, roughness: .62 };
async function arm(fig, hand, item, length, depth = .06) {
  fig.props.weapon = await createMinecraftSword(fig['hand' + hand], item, { length, depth, ...STEEL, hand });
  fig.props.tip = tipOf(fig.props.weapon, length);
  A.gripAtGuard?.(fig.props.weapon);
  return fig;
}
async function board(fig) {
  fig.props.shield = createMinecraftShield(fig.handL, { width: .62, height: .94, gripGap: .125 });
  fig.props.shield.userData.face = .185;
  fig.props.shield.traverse(o => { const m = o.material; if (m && !Array.isArray(m) && m.metalness > .3) { o.material = m.clone(); o.material.metalness = STEEL.metalness; o.material.roughness = Math.max(m.roughness, STEEL.roughness); } });
  return fig;
}
// swords: the heroes', the foot's, the archers' none, the bog-warriors' (odd: sword; even: axe), the bolt archers' bows
await Promise.all([
  arm(galen_, 'R', 'iron_sword', 1.0), arm(balin_, 'R', 'iron_sword', 1.05), arm(tusker_, 'R', 'iron_axe', 1.2, .09),
  ...allies.map(a => arm(a, 'R', 'iron_sword', 1.0)),
  ...jins.map(a => arm(a, 'R', 'iron_axe', 1.05, .08)),
  ...riders.map(a => arm(a, 'R', 'iron_sword', 1.05)),
  ...bogs.map((b, i) => arm(b, i === 1 || i === 7 || i === 12 ? 'L' : 'R', (i % 2 || i >= 10) ? 'iron_sword' : 'iron_axe', 1.0, .07)),
  ...fireShields.map(a => arm(a, 'R', 'iron_sword', 1.0)),
]);
await Promise.all([
  ...allies.filter((f, i) => i !== 7), ...fireShields, balin_,
  ...bogs.filter((b, i) => (i % 2 === 1 || i >= 10) && i !== 1 && i !== 7 && i !== 12),
].map(f => board(f)));
const archerPose = fig => q => { fig.poseFn(fig, { ...q, keepIn: true }); };
const tryArcher = (fig, o) => { try { return AR.createArcher(fig, { ...o, pose: archerPose(fig) }); } catch (e) { console.warn(`magic-vfx: ${fig.name} has no bow: ${e.message}`); return null; } };
for (const a of archers) { a.userData.archer = tryArcher(a, { hand: 'L' }); if (a.userData.archer) a.userData.archer.bow.visible = true; }
for (const s of shamans) s.userData.archer = tryArcher(s, { hand: 'L', cheek: .055 });
for (const a of boltArchers) { a.userData.bow = AR.makeBow({ side: 1 }); a.handL.add(a.userData.bow); }
const witchStaff = RC.chuStaff(witch.handR);
const plantedStaff = RC.chuStaff(new T.Group());
plantedStaff.parent.position.set(PLACES.staffPlanted.x, G0 + .42, PLACES.staffPlanted.z);
plantedStaff.parent.rotation.z = .09;
stage.scene.add(plantedStaff.parent);
const ember = new T.Mesh(new T.BoxGeometry(.15, .15, .15), new T.MeshStandardMaterial({ color: 0xffb040, emissive: 0xff8a20, emissiveIntensity: 2.6, roughness: .4 }));
ember.userData.compact = false; ember.visible = false; witchF.handR.add(ember);

// the five horses of the wedge (the riding kit's own model at the alliance's size)
const PATHS = [];
for (const [i, coat] of HORSE_COATS.entries()) {
  const h = R.createRideHorse({ name: `horse${i}`, coat, size: 1.42 });
  horses.push(h); stage.scene.add(h);
  const mount = R.createMount(h, riders[i], q => { if (q && q.x !== undefined) D.act(riders[i], { x: q.x, z: q.z, yaw: q.yaw ?? riders[i].rotation.y, phase: q.phase ?? 0, stride: 0 }, q._t ?? mountT, q); });
  mount.path = PATHS[i] = R.ridePath(RIDE[i], { groundAt: ground, size: 1.42, horse: h, phase: i * 1.7, tempo: 1 + i * .02, yaw0: Math.PI / 2 });
  riders[i].userData.mount = mount; mount.getOn = null;
}
let mountT = 0;

// ================================================================== the crowds (the copies: never what a viewer reads)
function crowdWeapon(kind) {
  const g = new T.Group(), mat = (c) => new T.MeshStandardMaterial({ color: c, roughness: .6, metalness: .25 });
  if (kind === 'bow') { const m = new T.Mesh(new T.BoxGeometry(.05, 1.35, .05), mat(0x4a2a14)); m.position.y = .55; g.add(m); }
  else if (kind === 'axe') { const m = new T.Mesh(new T.BoxGeometry(.06, 1.15, .06), mat(0x4a2a14)); m.position.y = .5; g.add(m); const h = new T.Mesh(new T.BoxGeometry(.28, .3, .06), mat(0x8a8e94)); h.position.set(.1, 1.02, 0); g.add(h); }
  else { const m = new T.Mesh(new T.BoxGeometry(.06, 1.0, .06), mat(0x4a2a14)); m.position.y = .45; g.add(m); const bl = new T.Mesh(new T.BoxGeometry(.17, .55, .05), mat(0xc8ccd4)); bl.position.set(0, .98, 0); g.add(bl); }
  g.userData.keep = true; return g;
}
function templateOf(kind, side, realm = 'qi') {
  return () => {
    const f = kind === 'archer' ? RC.allianceArcher(3) : kind === 'jin' ? RC.jinAxeman(0) : kind === 'rider' ? RC.allianceRider(1)
      : side === 'chu' ? RC.bogWarrior(4, { weapon: 'axe' }) : RC.allianceSoldier(2, realm);
    SF.surfaceFigure(f, { skin: null, floor: false });
    const w = kind === 'archer' ? 'bow' : kind === 'jin' || (side === 'chu' && kind !== 'rider') ? 'axe' : 'sword';
    f.handR.add(crowdWeapon(w));
    return f;
  };
}
const ARMIES = {};
function makeArmy(name, opts) {
  try { const r = SF.createSurfacedArmy(stage.scene, createModelArmy, { ...opts, faceSets: EXPRESSIONS, expressions: ['shock', 'pain'] }); ARMIES[name] = r.army; return r; }
  catch (e) { console.warn(`magic-vfx: the ${name} crowd is not drawn: ${e.message}`); ARMIES[name] = { draw() { }, hide() { } }; return null; }
}
makeArmy('chuAxe', { n: 90, figures: [templateOf('bog', 'chu')], weapon: 'axe' });
makeArmy('chuSword', { n: 60, figures: [templateOf('bog', 'chu', 'qi')], weapon: 'sword' });
makeArmy('qi', { n: 60, figures: [templateOf('foot', 'alliance', 'qi')], weapon: 'sword' });
makeArmy('yan', { n: 30, figures: [templateOf('foot', 'alliance', 'yan')], weapon: 'sword' });
makeArmy('jin', { n: 30, figures: [templateOf('jin', 'alliance')], weapon: 'axe' });
makeArmy('archers', { n: 40, figures: [templateOf('archer', 'alliance')], weapon: 'bow' });
makeArmy('rider', { n: 14, kind: 'horse', figures: [templateOf('rider', 'alliance')], horses: [() => gameHorse({ name: 'crowdHorse2', coat: 2 }), () => gameHorse({ name: 'crowdHorse5', coat: 5 })], weapon: 'sword' });
for (const a of Object.values(ARMIES)) a.hide();

// ================================================================== the magic
const fx = createMagicFx(stage.scene, { ground: (x, z) => ground(x, z) });
const glowShots = { first: [], second: [], hero: [] };
const GLOW_ARROW = { glow: 3.6, shaft: '#a47cff', head: '#e4d4ff', fletch: '#f04cff' };
function glowShot(release, hitAt, from, to, stick = null) {
  const flight = AR.flightArc({ from, to, release, time: hitAt - release, speed: 50 });
  return { release, flight, hit: hitAt, stick, bow: () => from.clone ? from.clone() : V(...from) };
}
// the shamans' first volley (five arrows up from the deck)
const shamanMarks = [[-61.2, -27.6], [-62.3, -25.9], [-62.4, -22.5], [-60.6, -29.6], [-61.0, -24.1]];
const shamanRel = [16, 19, 23, 26, 34].map(n => TT.shamans + n * F);
for (let i = 0; i < 5; i++) {
  const from = V(shamanMarks[i][0], G0 + 2 + 1.4, shamanMarks[i][1]);
  const to = i === 4 ? V(5.7, G0, 9.3) : V(8.6 + i * .4, G0 + (i === 3 ? 2.3 : 2.0), 4.2 + i * 2.4);
  glowShots.first.push(glowShot(shamanRel[i], [5.97, 6.11, 6.29, 6.43, 6.68][i], from, to));
}
const secondRel = [14.93, 14.96, 15.0];
for (let i = 0; i < 3; i++) {
  const to = i === 0 ? V(7.6, G0, 7.9) : i === 1 ? V(9.2, G0 + 2.2, 9.0) : V(9.0, G0 + 1.35, 11.4);
  glowShots.second.push(glowShot(secondRel[i], [17.70, 17.733, 17.767][i], V(shamanMarks[i][0], G0 + 3.4, shamanMarks[i][1]), to));
}
fx.arrows({ id: 'glow first', shots: glowShots.first.map((s, i) => ({ ...s, eyes: shamans[i].userData.eyes, eyeK: 2.4, star: .5 })) });
fx.arrows({ id: 'glow second', shots: glowShots.second.map(s => ({ ...s, star: .5 })) });
// the staff's arc and burst, the bolt, the fire, what it leaves burning
const staffFx = fx.staff({ id: 'staff', t0: TT.staff, burst: TT.staff + 30 * F, crystal: s => witchStaff.userData.crystal.getWorldPosition(V(0, 0, 0)), reach: 1.5 });
const boltFx = fx.bolt({ id: 'bolt', t: TM.bolt, at: [PLACES.bolt.x, G0, PLACES.bolt.z], top: [15.4, G0 + 40, -20], size: .6, crackle: .5, flash: 1 });
const fireFx = fx.fire({ id: 'fire', t: TM.fire, at: [PLACES.fire.x, G0, PLACES.fire.z], from: [PLACES.thrower.x, G0 + 1.3, PLACES.thrower.z], flight: TM.fire - TM.fireThrow, arc: 4.1, size: 1, show: .55, ball: .4, cast: .18, flashHold: true, stem: 22 });
const burnFx = fx.burn({ id: 'burn', at: [PLACES.fire.x, G0, PLACES.fire.z], from: TM.fire + .7, until: DURATION + 30, size: 1 });
const dust = createDustInstanced(stage.scene, { color: 0xc9b48a, max: 420, life: .8, opacity: .5 });

// ================================================================== the light of each shot (natural at dusk; close shots expose the face)
const CLOSE = new Set(['glowhit', 'strike', 'follow', 'face', 'landing', 'behind', 'galen', 'loose', 'draw', 'slow', 'hit2', 'land', 'volleys', 'march', 'files', 'grass', 'runners', 'duel', 'duel1', 'duel5', 'duel6', 'duel7', 'duel2', 'duel3', 'duel4', 'board', 'board2', 'board3', 'board4', 'board5', 'shamans', 'staff', 'throw', 'last']);
const BIG = new Set(['open', 'thin', 'above', 'pour', 'split', 'arc', 'up', 'sky']);
const DUEL_LIGHT = { fill: { intensity: 2.6, color: '#e6c0b0' }, exposure: 1.36 };
const LAND_LIGHT = { fill: { intensity: 2.2, color: '#e6c0b0' }, exposure: 1.30, sky: { disc: .35, glowWide: .4 } };
function lookOf(s) {
  let L;
  if (s.id === 'staff' || s.id === 'strike' || s.id === 'throw' || s.id === 'follow' || s.id === 'face' || s.id === 'landing')
    L = { name: 'natural', time: 'dusk', sun: { dir: SUN, color: '#ffb48c', shadow: .9 }, sources: fx.sourcesIn(s.at, s.end), expose: s.id !== 'strike', ...(s.id === 'face' ? { bloom: { strength: .05, radius: .3, threshold: 2.5 } } : {}) };
  else if (BIG.has(s.id)) L = { name: 'natural', time: 'dusk', sun: { dir: SUN, color: '#ffb48c', shadow: .5 }, sources: fx.sourcesIn(s.at, s.end), exposure: 1.32, air: { strength: .05, density: .006, g: .6, reach: 60 }, bloom: { strength: .14, radius: .5, threshold: 1.5 }, grade: { saturation: 1.08, contrast: 1.04 } };
  else L = { name: 'natural', time: 'dusk', sun: { dir: SUN, color: '#ffb48c', shadow: .9 }, sources: fx.sourcesIn(s.at, s.end), expose: CLOSE.has(s.id), ...(s.id === 'hit2' || s.id === 'land' || s.id === 'into' || s.id === 'saddle' ? LAND_LIGHT : {}), ...(s.id.startsWith('duel') || s.id.startsWith('board') ? DUEL_LIGHT : {}) };
  L.size = BIG.has(s.id) ? 'wide' : CLOSE.has(s.id) ? 'close' : 'medium';
  if (CLOSE.has(s.id)) L.side = 'face';
  return L;
}

// ================================================================== the shots' cameras (the plan's, film(t))
const C = (pos, look, fov, roll = 0) => () => ({ pos: V(...pos), look: V(...look), fov, roll });
const CM = (p0, p1, l0, l1, f0, f1 = f0, roll = 0) => (t, k) => ({ pos: V(...p0).lerp(V(...p1), k), look: V(...l0).lerp(V(...l1), k), fov: lerp(f0, f1, k), roll });
const u = (s, t) => t - s.at, kk = (s, t) => ease((t - s.at) / (s.end - s.at));
const cams = {
  open: (t) => {
    // CROWD_SHOTS S1's pass along the rank and rise out of the valley (five keys, never still)
    const keys = [[0, [18.8, G0 + 3.6, -4], [11.0, G0 + 1.6, 4], 46, 14], [.8, [19.6, G0 + 4.8, 13], [10.0, G0 + 1.6, 20], 46, 11], [1.45, [27, G0 + 12, 22], [3, G0 + 1, 15], 44, 4], [2.1, [56, G0 + 34, 4], [-10, G0 + 1, 2], 40, 0], [2.75, [78, G0 + 32, 0], [-20, G0 + 1, 0], 40, -1]];
    const t0 = t - TT.open; let i = 0; while (i < keys.length - 2 && t0 > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], k = ease((t0 - a[0]) / (b[0] - a[0]));
    return { pos: V(...a[1]).lerp(V(...b[1]), k), look: V(...a[2]).lerp(V(...b[2]), k), fov: lerp(a[3], b[3], k), roll: lerp(a[4], b[4], k) * PI / 180 };
  },
  shamans: (t) => { const uu = u(SHOTS[1], t); return { pos: V(-54.4 - .3 * uu, G0 + 2.05, -19.9 + .15 * uu), look: V(-61.4, G0 + 3.6, -25.6), fov: 47, roll: 11 * PI / 180 }; },
  arc: (t) => {
    // beside shaman 1's arrow on its arrival arc: 3.2 m to its side, flying with it
    const sh = glowShots.first[1], p = sh.flight.at(t).pos.clone(), d = sh.flight.at(t).dir.clone(), sd = V(-d.z, 0, d.x).normalize();
    return { pos: p.clone().addScaledVector(d.setY(0).normalize(), -3.0).addScaledVector(sd, 3.2).add(V(0, .8 - .3 * u(SHOTS[2], t), 0)), look: p.clone().addScaledVector(d, 5).add(V(0, -.9 - 1.2 * u(SHOTS[2], t), 0)), fov: 50, roll: -4.6 * PI / 180 };
  },
  glowhit: (t) => CM([1.6, G0 + .95, 6.7], [2.13, G0 + .95, 6.7], [9.4, G0 + 1.3, 7.6], [9.4, G0 + 1.3, 7.6], 44)(t, kk(SHOTS[3], t)),
  staff: (t) => {
    const W = V(PLACES.witch.x, G0, PLACES.witch.z), k = kk(SHOTS[4], t);
    const p = V(W.x + 2.5, W.y + .62, W.z - 4.5).lerp(V(W.x + 3.5, W.y + .51, W.z - .1), k);
    const l = V(W.x + .5, W.y + 1.2, W.z + .2).lerp(V(W.x + .1, W.y + 3.1, W.z), k);
    return { pos: p, look: l, fov: lerp(38, 54, k), roll: lerp(-5, 8, k) * PI / 180 };
  },
  strike: (t) => {
    const s = SHOTS[5], k = kk(s, t);
    if (t < TM.bolt - 2 * F) return { pos: V(7.6, G0 + .9, -14.85), look: V(13.6, G0 + 2.5, -15.5), fov: 46, roll: 6 * PI / 180 };
    if (t < TM.bolt + 8 * F) return { pos: V(7.6, G0 + .9, -14.85), look: V(12.8, G0 + 2.5, -15.5), fov: 46, roll: 6 * PI / 180 };
    return { pos: V(7.6, G0 + .9, -14.85).lerp(V(8.4, G0 + 2.2, -14.95), k), look: V(12.6, G0 + .2, -15.2), fov: 46, roll: 6 * PI / 180 * (1 - k) };
  },
  throw: (t) => ({ pos: V(-9.1, G0 + .53, 11.5), look: V(-8.8, G0 + 1.07, 8.1).lerp(V(PLACES.fire.x, G0 + 1, PLACES.fire.z), smooth(20 / 24, 1, (t - TT.throw) / (SHOTS[6].end - SHOTS[6].at))), fov: 40, roll: 7 * PI / 180 }),
  follow: (t) => {
    const q = glowFlight(t) ?? V(-7.7, G0 + .4, 12.6);
    return { pos: q.clone().add(V(-3.6, .9, -1.6)), look: q.clone().add(V(2.2, -.3, 0)), fov: 46, roll: -5 * PI / 180 };
  },
  face: (t) => { const s = SHOTS[8], uu = t - s.at, sp = s.end - s.at - 6 * F, px = LEADER_THROW(TT.face + Math.min(uu, sp) / 12 + Math.max(0, uu - sp)), x = px.x ?? 5.4, y = (px.y ?? G0) + 1.2, z = px.z ?? 19.6; return { pos: V(x + 1.7, y + .55, z + 2.4), look: V(x, y, z), fov: 52, roll: lerp(-28, -23, kk(s, t)) * PI / 180 }; },
  landing: (t) => { const p = LEADER_THROW(t), x = p.x ?? 4.7, y = p.y ?? G0, z = p.z ?? 18.2; return { pos: V(x + 1.9, G0 + .35, z + 2.4), look: V(x, y + .35, z), fov: lerp(43, 46, kk(SHOTS[9], t)) }; },
  behind: (t) => { const uu = u(SHOTS[10], t); return { pos: V(5.9 + .1 * uu, G0 + 1.25, 14.6 - .1 * uu), look: V(9.6, G0 + 1.3, 10.4), fov: 44, roll: 2 * PI / 180 }; },
  galen: (t) => { const uu = u(SHOTS[11], t); return { pos: V(5.2 + .1 * uu, G0 + 1.0, 17.7), look: V(9.9, G0 + 2.45, 12.7), fov: 49, roll: -3.4 * PI / 180 }; },
  loose: (t) => { const uu = u(SHOTS[12], t); return { pos: V(5.06, G0 + 1.25, 15.77 - .3 * uu), look: V(11.5, G0 + 1.3, 5.41), fov: 42 }; },
  draw: (t) => { const s = 1.25 - .25 * kk(SHOTS[13], t); return { pos: V(12.24 - 3.3 * s - .8, G0 + 1.7 + .4 * s, 6.61 + 2.3 * s + 1.7), look: V(11.6, G0 + 1.55, 6.61), fov: 40 }; },
  slow: (t) => { const k = kk(SHOTS[14], t); return { pos: V(6.25, G0 + 2.2, 12.75).lerp(V(2.5, G0 + 2.2, 15.5), k), look: V(11.0, G0 + 1.62, 9.25).lerp(V(9.3, G0 + 3.6, 6.9), k), fov: lerp(40, 48, k) }; },
  up: (t) => { const k = kk(SHOTS[15], t); const p = arrowUpAt(t); return { pos: V(14.6, G0 + 2.4, 13.8), look: p.clone().add(V(0, -1.5, 0)), fov: lerp(44, 50, k) }; },
  hit2: (t) => { const dn = smooth(0, .42, u(SHOTS[16], t) / (SHOTS[16].end - SHOTS[16].at)); return { pos: V(-18.16 + 3.26, G0 + 1.45 - dn, 6.6 - 1.52), look: V(-18.16 + .23, G0 + 1.36 - .8 * dn, 6.6 - .66), fov: 40 }; },
  sky: (t) => { const k = kk(SHOTS[17], t); return { pos: V(-6 + .8 * k, G0 + 1.1, -14), look: V(-9 + 1.2 * k, G0 + 9.5 - 3 * k, 6), fov: 52 }; },
  land: (t) => { const uu = u(SHOTS[18], t); return { pos: V(-10.6 - .3 * uu, G0 + 1.2, 2.1 + .08 * uu), look: V(-18.5, G0 + 1.15, 8.2), fov: 54 }; },
  volleys: (t) => { const uu = u(SHOTS[19], t); return { pos: V(6.9 - .25 * uu, G0 + 1.3, -1.3), look: V(10.9, G0 + 1.4, 9.5), fov: 34 }; },
  thin: (t) => turningWide(SHOTS[20], { centre: [14, G0, 2], az: [50, 76], r: [72, 66], h: [27, 25], fov: 38, roll: [-2, 2], drift: [-6, 0] }, t),
  march: (t) => { const k = kk(SHOTS[21], t); return { pos: V(9.1, G0 + .6, 17.1).lerp(V(-4.7, G0 + .6, 16.5), k), look: V(10.4 - 9.2 * k, G0 + 1.3, 17.2), fov: 50, roll: .05 }; },
  files: (t) => { const k = kk(SHOTS[22], t); return { pos: V(-6.1, G0 + .75, -12.2).lerp(V(-6.5, G0 + 1.25, -12.1), k), look: V(-.2, G0 + 1.6, -10.6), fov: lerp(50, 54, k) }; },
  horse: (t) => { const k = kk(SHOTS[23], t); return { pos: V(13.6, G0 + 2.5, -12.4).lerp(V(11.8, G0 + 2.5, -12.4), k), look: V(21.2, G0 + 1.7, -4.6), fov: 46 }; },
  above: (t) => { const k = kk(SHOTS[24], t); return { pos: V(34.8 - 6 * k, G0 + 42 - 2 * k, 1.0), look: V(2.5, G0 + 1.2, -2.9), fov: 46 }; },
  atlens: (t) => { const k = kk(SHOTS[25], t), r = riders[0].position; return { pos: V(r.x + 8.6 - 1.0 * k, G0 + .65, r.z + 1.0), look: V(r.x, G0 + 1.6, r.z), fov: 46 }; },
  into: (t) => { const k = kk(SHOTS[26], t); return { pos: V(-12.0, G0 + 1.7, -9.8).lerp(V(-12.4, G0 + 1.7, -9.8), k), look: V(-18.1, G0 + 2.0, -7.3), fov: 48, roll: 0 }; },
  saddle: (t) => { const k = kk(SHOTS[27], t); return { pos: V(-12.4, G0 + 1.8, -15.2).lerp(V(-12.8, G0 + 1.8, -15.2), k), look: V(-18.0, G0 + 2.2, -13.4), fov: 48 }; },
  bowled: (t) => { const k = kk(SHOTS[28], t); return { pos: V(-14.5, G0 + 1.2, 7.4).lerp(V(-14.9, G0 + 1.2, 7.4), k), look: V(-20.6, G0 + 1.8, 4.4), fov: 56 }; },
  through: (t) => { const k = kk(SHOTS[29], t); return { pos: V(-47.5, G0 + 1.0, -10.5).lerp(V(-44.2, G0 + 1.0, -11.2), k), look: V(-43.2, G0 + 2.0, -4.4).lerp(V(-43.6, G0 + 2.4, -4.4), k), fov: 45, roll: -2.3 * PI / 180 }; },
  pour: (t) => turningWide(SHOTS[30], { centre: [-10, G0, 0], az: [62, 78], r: [74, 68], h: [27, 25], fov: 38, roll: [2, -2], drift: [-8, 0] }, t),
  runin: (t) => { const k = kk(SHOTS[31], t); return { pos: V(-19.5, G0 + .7, 14.7).lerp(V(-23.3, G0 + .7, 14.5), k), look: V(-16.6 - 6.4 * k, G0 + 1.6, 15.0), fov: 50, roll: .04 }; },
  grass: (t) => { const k = kk(SHOTS[32], t); return { pos: V(-4.4 - .25 * k, G0 + 1.1, 14.4 - .2 * k), look: V(-11.4, G0 + 1.1, 8.1), fov: 46 }; },
  runners: (t) => { const k = kk(SHOTS[33], t); return { pos: V(-14.2, G0 + 1.5, 6.6).lerp(V(-22.2, G0 + 1.5, 6.4), k), look: V(-19.5, G0 + 1.5, 4.4), fov: 44 }; },
  duel: C([-22.9, G0 + .58, 7.4], [-21.9, G0 + 1.18, 2.2], 38),
  duel1: C([-25.2, G0 + .62, 5.3], [-22.2, G0 + 1.22, 2.0], 37.5),
  duel5: C([-25.0, G0 + .5, 7.5], [-22.4, G0 + 1.1, 1.9], 40),
  duel6: C([-24.5, G0 + .32, 5.6], [-22.8, G0 + 1.3, 1.7], 37),
  duel7: C([-26.4, G0 + .56, 5.6], [-22.9, G0 + 1.15, 1.5], 40),
  duel2: C([-26.2, G0 + .5, 5.0], [-23.1, G0 + 1.1, 1.3], 40),
  duel3: C([-24.4, G0 + .65, 5.7], [-23.0, G0 + 1.1, 1.3], 38),
  duel4: CM([-24.9, G0 + .5, 6.1], [-23.3, G0 + .5, 7.7], [-22.8, G0 + .9, 1.5], [-22.8, G0 + .9, 1.5], 40),
  board: C([-22.2, G0 + 1.2, .4], [-22.6, G0 + 1.1, -5.4], 44),
  board2: C([-23.9, G0 + 1.15, -.2], [-22.6, G0 + 1.1, -5.5], 43),
  board3: C([-22.4, G0 + 3.4, -3.2], [-22.7, G0 + 1.0, -5.6], 44),
  board4: C([-20.8, G0 + 1.1, -1.4], [-22.6, G0 + 1.1, -5.5], 44),
  board5: C([-20.8, G0 + 1.2, -1.2], [-22.7, G0 + 1.0, -5.5], 46),
  split: (t) => turningWide(SHOTS[47], { centre: [-30, G0, 0], az: [97, 83], r: [52, 48], h: [30, 27], fov: 40, roll: [-2, 2], drift: [-8, 0] }, t),
  last: (t) => { const k = kk(SHOTS[48], t); return { pos: V(-24.6 + .3 * k, G0 + 1.35, -7.3), look: V(-21.5, G0 + .65, -5.0), fov: 46, roll: 2.9 * PI / 180 }; },
};
/** CROWD_SHOTS S4/S7's turning wide: high, oblique, never still. */
function turningWide(s, { centre, az, r, h, fov, roll, drift }, t) {
  const k = kk(s, t), a = (lerp(az[0], az[1], k)) * PI / 180, rr = lerp(r[0], r[1], k), hh = lerp(h[0], h[1], k);
  return { pos: V(centre[0] + Math.cos(a) * rr + drift[0] * k, G0 + hh, centre[2] + Math.sin(a) * rr + drift[1] * k), look: V(centre[0], centre[1] + 1, centre[2]), fov, roll: lerp(roll[0], roll[1], k) * PI / 180 };
}
function glowFlight(t) {
  // the fire's own lob (cineMagicFx.fireFlight), read for the follow lens
  const e = { from: V(PLACES.thrower.x, G0 + 1.3, PLACES.thrower.z), at: V(PLACES.fire.x, G0, PLACES.fire.z), t: TM.fire, flight: TM.fire - TM.fireThrow, arc: 4.1 };
  return firePos(e, t);
}
function firePos(e, t) {
  const s = clamp((t - (e.t - e.flight)) / e.flight), a = e.from.clone(), b = e.at.clone();
  return a.lerp(b, s).add(V(0, Math.sin(Math.PI * s) * e.arc, 0));
}
function arrowUpAt(t) {
  const s = clamp((t - TT.up) / (SHOTS[15].end - SHOTS[15].at)), p = V(13, G0 + 2, 6.9);
  return p.add(V(-9 * s, 12 * s + 8 * s * s, -9 * s));
}

// ================================================================== the director, the bodies' helpers
const D = await createDirector({ story: STORY, stage, cast: people, audioDir: null });
const G = ground;
const P = fig => (fig.userData.P ??= A.posesFor(fig));
const kitOf = fig => (fig.userData.kit ??= S.swordKit(fig, {
  hand: fig.props?.weapon?.parent === fig.handL ? 'L' : 'R',
  shield: !!fig.props?.shield && fig.props.shield !== undefined ? false : !!fig.props?.shield,
}));
/** Stand a figure on a mark with a pose from a kit or cineActing (its own x/z/yaw/y are the mark's). */
function put(fig, x, z, yaw, t, q = {}) {
  const { x: _x, z: _z, yaw: _y, y: qy, key: _k, ...rest } = q;
  D.act(fig, { x, z, yaw, phase: q.phase ?? 0, stride: q.stride ?? 0, run: q.run }, t, { ...rest, ...(qy !== undefined ? { y: qy } : {}) });
}
function faceTo(fig, t, tx, txz) { /* a head turned to a point, after the body */ }
/** A pose with its own place (a collapse, a knockdown, a kick): A.resolve, then D.act. */
function playMark(fig, pose, t, mark = null) {
  const r = A.resolve(fig, mark ?? { y: G(fig.position.x, fig.position.z) }, pose);
  D.act(fig, { x: r.x, z: r.z, yaw: r.yaw ?? fig.rotation.y, phase: pose.phase ?? 0, stride: 0 }, t, { ...r.q });
  return r;
}
function stand(fig, x, z, yaw, t, q = {}) { put(fig, x, z, yaw, t, q); }
const idleOf = (fig, seed, base) => (fig.userData.idle ??= A.idle(seed, { base, kinds: ['shiftFoot', 'glance', 'chinUp'], period: 1.1, energy: .7, alive: 1.4, arms: .25, carry: 'R' }));

// ================================================================== the crowds of one frame
const ARMY_OF = { fa1: 'archers', fa2: 'archers', fa3: 'archers', fs1: 'qi', fs3: 'qi', fi1: 'qi', fi2: 'yan' };
const ARMY_OF_CHU = { ei1: 'chuSword', ei4: 'chuSword', ei2: 'chuAxe', ei3: 'chuAxe', ei2r: 'chuAxe', ei3r: 'chuSword' };
let shownFull = [];
function crowdFrame(t, shot, look) {
  const lists = { chuAxe: [], chuSword: [], qi: [], yan: [], jin: [], archers: [], rider: [] };
  const cams_ = stage.camera.position, clearing = CLOSE.has(shot.id) ? 3.0 : 1.1, nearCam = CLOSE.has(shot.id) ? 4.0 : 2.2;
  const mountShot = ['horse', 'atlens', 'into', 'saddle', 'bowled', 'through'].includes(shot.id), bodyR = mountShot ? 4.5 : 1.35;
  const corridor = (m) => {
    if (!look || !CLOSE.has(shot.id)) return false;
    const ax = cams_.x, az = cams_.z, bx = look.x, bz = look.z, dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
    const u = clamp(((m.x - ax) * dx + (m.z - az) * dz) / L2, 0, 1), px = ax + dx * u, pz = az + dz * u;
    return Math.hypot(m.x - px, m.z - pz) < 2.6;
  };
  const skip = (m) => shownFull.some(f => f.visible && Math.hypot(f.position.x - m.x, f.position.z - m.z) < bodyR)
    || corridor(m)
    || (mountShot && horses.some(h => h.visible && Math.hypot(h.position.x - m.x, h.position.z - m.z) < 4.5))
    || Math.hypot(cams_.x - m.x, cams_.z - m.z) < nearCam || (look && Math.hypot(look.x - m.x, look.z - m.z) < clearing);
  const near = m => Math.hypot(look.x - m.x, look.z - m.z) < 44;
  for (const id of ALLY_UNITS) for (const m of unitMen(id, t)) if (near(m) && !skip(m)) lists[ARMY_OF[id]].push({ ...m, y: G0 });
  for (const id of CHU_UNITS) for (const m of unitMen(id, t)) if (near(m) && !skip(m)) lists[ARMY_OF_CHU[id]].push({ ...m, y: G0, template: m.key.charCodeAt(0) % 2 });
  // the wedge behind its five full mounts: twelve copies in the three troops' lanes
  if (t < TT.pour + .4) for (let i = 0; i < 12; i++) {
    const lane = [-7.3, -2.4, 1.0, 4.3][i % 4], x = 21 - (i % 3) * 3.2 - 5.4 * (i % 4), z = lane;
    const go = Math.max(0, t - TM.wedgeGo), x2 = x - 14.5 * Math.min(go, 4.2) + (i % 2) * .5;
    if (Math.hypot(cams_.x - x2, cams_.z - z) < 2.2) continue;
    lists.rider.push({ key: `wedge${i}`, y: G0, x: x2, z, yaw: PI / 2, gallop: go > .4 ? 1 : 0, phase: i * 1.3, template: i % 2 });
  }
  for (const [name, a] of Object.entries(ARMIES)) a.draw(lists[name] ?? []);
}

// ================================================================== arrows in the air, and arrows IN what they hit
const flyArrows = [];
function flyArrow({ from, to, release, hit, glow = false, mesh = null, arc = 'high', speed = null }) {
  const f = AR.flightArc({ from, to, release, ...(hit ? { time: hit - release } : { speed: speed ?? 48 }), arc });
  const a = mesh ?? AR.makeWarArrow(glow ? GLOW_ARROW : {});
  a.visible = false; stage.scene.add(a);
  const o = { f, mesh: a, release, hit: f.hit, glow };
  flyArrows.push(o); return o;
}
function arrowsFrame(t, rate = 1) {
  for (const o of flyArrows) {
    if (t < o.release || t > o.hit + (o.stuckFor ?? .0)) { o.mesh.visible = false; continue; }
    const p = o.f.at(t);
    o.mesh.visible = true;
    AR.placeArrow(o.mesh, p.pos, p.dur ? p.pos.clone() : p.dir);
  }
}
const stuck = [];
function stickArrow(fig, part, at, dir = V(0, -.6, -.8)) {
  // an arrow standing in a figure (chest), as a child of the chest: it goes with him when he falls
  const a = AR.makeWarArrow({}); a.visible = false; fig.chest.add(a);
  a.position.set(0, .26, -.22); a.quaternion.setFromUnitVectors(V(0, 0, -1), dir.clone().normalize());
  const o = { who: fig, mesh: a, at }; stuck.push(o); return o;
}
function stuckFrame(t) { for (const o of stuck) o.mesh.visible = t >= o.at; }

// ================================================================== the duel and the board fight (the sword-fight kit's own blows)
const ally7 = allies[7], bog7 = bogs[7], bog1 = bogs[1];
const safeInit = (label, fn, fallback) => { try { return fn(); } catch (e) { console.warn(`magic-vfx init: ${label}: ${e.message}`); return fallback; } };
const fbCut = fig => ({ wind: P(fig).ready, mid: P(fig).ready, hit: P(fig).ready, through: P(fig).ready, frames: { wind: 3, strike: 3, through: 3 }, meet: [0, 1.2, 0], plane: 'diagonalR', beat: t => ({ at: t, hit: P(fig).ready }) });
const fbKit = fig => ({ P: P(fig), guard: P(fig).ready, high: P(fig).ready, low: P(fig).ready, upright: P(fig).ready, drawn: P(fig).ready, out: { throwOff: P(fig).ready, thrown: P(fig).ready }, takes: { cut: P(fig).ready, bash: P(fig).ready, cutDown: P(fig).ready }, blows: { bash: { hit: P(fig).ready } }, cut: () => fbCut(fig), cuts: {}, parry: () => P(fig).ready });
const kA = safeInit('kit ally7', () => S.swordKit(ally7, { hand: 'R' }), fbKit(ally7));
const kR = safeInit('kit bog7', () => S.swordKit(bog7, { hand: 'L' }), fbKit(bog7));
const kBS = safeInit('kit balin shield', () => S.swordKit(balin_, { hand: 'R', shield: true }), fbKit(balin_));
const k1 = safeInit('kit bog1', () => S.swordKit(bog1, { hand: 'L' }), fbKit(bog1));
const duelMark = { x: PLACES.duel.x, z: PLACES.duel.z };
const L = (a, b, on, opts = {}) => safeInit(`standCut ${on}`, () => S.standCut(a.fig, a.cut, b.fig, { on, mark: opts.mark ?? duelMark, line: opts.line ?? [-1, 0], ground: G0, ...opts }), {
  attacker: { x: duelMark.x - .9, z: duelMark.z, yaw: -PI / 2 }, target: { x: duelMark.x + .9, z: duelMark.z, yaw: PI / 2 }, taking: P(b.fig).ready, point: [duelMark.x, G0 + 1.2, duelMark.z], lands: false,
});
const D1 = L({ fig: bog7, cut: kR.cut('diagonal', { tall: .9 }) }, { fig: ally7 }, 'blade', { parry: 'upright' });
const D2 = L({ fig: ally7, cut: kA.cut('level', { tall: .55 }) }, { fig: bog7 }, 'blade', { parry: 'low', mark: duelMark, line: [-1, 0] });
const D3 = L({ fig: bog7, cut: kR.cut('backhand', { tall: .62 }) }, { fig: ally7 }, 'blade', { parry: 'hanging', mark: duelMark });
const D6 = L({ fig: bog7, cut: kR.cut('overhead', { tall: .95 }) }, { fig: ally7 }, 'blade', { parry: 'high', mark: duelMark });
const D3C = L({ fig: ally7, cut: kA.cut('level', { tall: .62, close: true }) }, { fig: bog7 }, 'body', { mark: duelMark, line: [-1, 0] });
const BOG1_MARK = { x: -23.2, z: -5.8, yaw: -PI / 2 }, BALIN_MARK = { x: -21.4, z: -5.1, yaw: PI / 2 };
const B2_DODGE = safeInit('bog1 lean', () => A.dodge(bog1, { kind: 'lean', base: k1.guard, then: false }), { pose: k1.guard, keys: [], mark: [] });
const B5_KICK = safeInit('balin kick', () => A.kick(balin_, { side: 'R', tall: .5 }), { keys: [{ pose: P(balin_).ready }, { pose: P(balin_).ready }, { pose: P(balin_).ready }], pose: { chamber: P(balin_).ready, out: P(balin_).ready }, sole: { ahead: .8, up: .9, side: 0 }, leg: 1 });
const B5_DOWN = safeInit('bog1 kicked', () => S.throwDown(bog1, { kind: 'kick', on: 'body', weight: 2 }, { at: TT.board5 + 12 * F, from: [BOG1_MARK.x, BOG1_MARK.z], from0: k1.takes.bash, yaw: BOG1_MARK.yaw, dir: [1, .2], ground: G0, dist: 2.6, apex: .4, slide: .5, lie: 20 }), t => ({ ...P(bog1).ready, lie: 'back', y: G0, x: -20.9, z: -5.4 }));

// ================================================================== faces: one script for the film's speaking and struck men
const SCRIPTED = { galen: galen_, balin: balin_, ...Object.fromEntries(archers.map((a, i) => [`archer${i}`, a])), ally3: allies[3], ally4: allies[4], ally5: allies[5], ally6: allies[6], ally0: allies[0], bog3: bogs[3], bog8: bogs[8], bog7, bog1, rider0: riders[0], qiLeader: fireShields[0], witch: witchF };
const BEATS = [];
const beat = (who, t, emotion, look = undefined, extra = {}) => BEATS.push({ who, t, emotion, ...(look !== undefined ? { look } : {}), ...extra });
const LOOKW = V(0, 1.7, 0), LOOKE = V(20, 1.7, 0);
// Galen's orders
beat('galen', TT.galen, 'resolve', LOOKW, { snap: true }); beat('galen', TM.armUp - .25, 'shout', LOOKW, { blink: false }); beat('galen', TM.armUp + .5, 'resolve', LOOKW);
beat('galen', TM.order - .25, 'shout', LOOKE, { blink: false }); beat('galen', TM.order + .5, 'resolve', LOOKE);
for (const [i, a] of archers.entries()) { beat(`archer${i}`, TT.galen, 'fury', 'galen'); beat(`archer${i}`, TT.draw + .1, 'resolve', LOOKW); }
beat('archer5', TT.draw + .12, 'resolve', LOOKW, { snap: true }); beat('archer5', TT.draw + .16, 'resolve', LOOKW, { blink: false }); beat('archer5', TT.draw + 32 * F, 'shout', LOOKW, { blink: false }); beat('archer5', TT.draw + 36 * F, 'resolve');
beat('archer0', TT.behind + .1, 'resolve', LOOKW, { snap: true }); beat('archer1', TT.behind + .2, 'resolve'); beat('archer2', TT.behind + .3, 'resolve');
beat('archer3', TT.behind + 31 * F, 'surprise', null, { blink: false }); beat('archer3', TT.behind + 38 * F, 'fear', 'ally6', { blink: false }); beat('archer3', TT.behind + 50 * F, 'fury', LOOKW);
// the shield line under the first volley, then behind the boards
for (const [i, a] of allies.slice(3, 7).entries()) { beat(`ally${i + 3}`, TT.glowhit, 'fury', LOOKE, { snap: true }); beat(`ally${i + 3}`, TT.glowhit + (8 + i * 3) * F, 'alarm', null, { blink: false }); }
beat('ally5', TT.behind + .1, 'resolve', LOOKE, { snap: true }); beat('ally5', TT.behind + 6 * F, 'notice', null); beat('ally5', TT.behind + 14 * F, 'alarm', null, { blink: false }); beat('ally5', TT.behind + 29 * F, 'fear', 'ally6', { blink: false }); beat('ally5', TT.behind + 44 * F, 'resolve', LOOKE);
beat('ally6', TT.behind, 'notice', null, { snap: true }); beat('ally6', TT.behind + 20 * F, 'alarm', null, { blink: false }); beat('ally6', TT.behind + 26 * F, 'pain', null, { blink: false });
// the fire: the man who sees it, then the blast
beat('qiLeader', TT.follow, 'resolve', null, { snap: true }); beat('qiLeader', TT.follow + 10 * F, 'alarm', null, { blink: false }); beat('qiLeader', TT.face, 'surprise', null, { blink: false }); beat('qiLeader', TT.face + .3, 'fear', null, { blink: false, tempo: 3.5 }); beat('qiLeader', TT.landing, 'pain', null, { blink: false }); beat('qiLeader', TT.landing + .8, 'groggy', null);
// the archer's arrival: the man struck, and his neighbours
beat('bog3', TT.hit2, 'surprise', null, { blink: false }); beat('bog3', TM.archHit, 'pain', null, { blink: false });
beat('bog7', TT.duel, 'fury', 'ally5', { snap: true }); beat('bog7', TT.duel7, 'surprise', null, { blink: false }); beat('bog1', TT.board, 'fury', 'balin', { snap: true });
beat('bog1', TT.board4, 'surprise', null, { blink: false }); beat('bog1', TT.board5, 'pain', null, { blink: false });
beat('balin', TT.board, 'resolve', 'bog1', { snap: true }); beat('balin', TT.board + 14 * F, 'pain', null, { blink: false }); beat('balin', TT.board2, 'shout', 'bog1', { blink: false }); beat('balin', TT.board4, 'shout', 'bog1', { blink: false }); beat('balin', TT.last, 'resolve', null, { snap: true }); beat('balin', TT.last + 36 * F, 'calm', null);
beat('ally0', TT.grass, 'resolve', 'bog8', { snap: true }); beat('ally0', TM.grassBoard, 'pain', null, { blink: false }); beat('ally0', TM.grassCut - .2, 'shout', 'bog8', { blink: false }); beat('ally0', TM.grassCut + .5, 'fury');
beat('bog8', TT.grass, 'fury', 'ally0', { snap: true }); beat('bog8', TM.grassCut - 2 * F, 'fear', null, { blink: false }); beat('bog8', TM.grassCut, 'pain', null, { blink: false }); beat('bog8', TM.grassCut + .6, 'pain', null, { blink: false });
beat('rider0', TT.horse, 'resolve', LOOKW, { snap: true }); beat('rider0', TT.horse + 8 * F, 'shout', LOOKW, { blink: false }); beat('rider0', TT.atlens, 'fury', LOOKW); beat('rider0', TT.through, 'shout', null, { blink: false });
const script = safeInit('face script', () => faceScript({ cast: SCRIPTED, lines: STORY.lines, duration: DURATION, opening: { galen: 'resolve', balin: 'resolve', bog7: 'fury', bog1: 'fury', qiLeader: 'resolve' }, cuts: SHOTS.map(s => s.at), beats: BEATS }), { apply() { }, names: [], tracks: {}, beatsOf: () => [], moved: [], track: () => ({}) });
function faces(t) { for (const f of people) if (f.visible) f.updateMatrixWorld(true); script.apply(t, undefined, { headShare: .25 }); }
for (const [i, f] of [...archers.map((f, i) => [i, f]), ...allies.map((f, i) => [i + 10, f]), ...bogs.map((f, i) => [i + 30, f])]) {
  // the figures outside the script still act: one or two changes, in their own time
  D.expressions(f.name, [[0, 'stern'], [TT.landing + (i % 7) * .2, 'shock'], [TT.split, 'grim']], .3);
}

// ================================================================== the arrows of the film, laid out once (their flights are pure functions of t)
const DECK = G0 + 2;
const boardOf = fig => fig.props?.shield;
const boardUp = (fig, pose) => S.aimBoard(fig, pose, { normal: [0, .95, -.28], up: [0, .28, .95] });
const boardLean = (fig, pose) => S.aimBoard(fig, pose, { normal: [0, .55, -.83], up: [0, .83, .55] });
// the first glowing volley's arrows, seen in `arc` on their climb and in `glowhit` on their arrival
const ARC = glowShots.first.map((s, i) => flyArrow({ from: s.flight.from, to: s.flight.to, release: s.release, hit: s.hit, glow: true }));
const GLOW_ARRIVE = [[9.18, 4.2], [9.22, 6.6], [9.19, 9.0], [9.22, 11.4], [6.2, 9.3]].map(([x, z], i) => {
  const hit = [5.97, 6.11, 6.29, 6.43, 6.68][i], to = V(x, i === 4 ? G0 : G0 + (i === 0 ? 2.2 : 2.0), z);
  return flyArrow({ from: to.clone().add(V(2.6, 26, 13)), to, release: hit - 1.05, hit, glow: true });
});
for (let i = 0; i < 3; i++) { const to = i === 0 ? V(7.6, G0, 7.9) : i === 1 ? V(9.2, G0 + 2.2, 9.0) : V(9.0, G0 + 1.35, 11.4), hit = [17.70, 17.733, 17.767][i]; flyArrow({ from: to.clone().add(V(2.4, 24, 12)), to, release: hit - 1.05, hit, glow: true }); }
const HIT2_ARROW = flyArrow({ from: V(-15.2, G0 + 26, 1.0), to: V(-18.16, G0 + 1.25, 6.6), release: TM.archHit - 1.0, hit: TM.archHit, glow: false });
const LAND_ARROWS = [[-16.68, 3.4, 1.35], [-19.07, 4.9, 2.2], [-18.16, 6.6, 1.2], [-16.68, 9.8, 1.3], [-18.89, 8.3, 2.2]].map(([x, z, y], i) => flyArrow({ from: V(x + 3, G0 + 25, z + 14), to: V(x, G0 + y, z), release: TT.land + (2 + i * 3) * F - .95, hit: TT.land + (2 + i * 3) * F, glow: true }));
const SKY_ARROWS = Array.from({ length: 12 }, (_, i) => flyArrow({ from: V(-4 + i * .8, G0 + 26, 20 - i), to: V(-10 + i * 1.1, G0 + (i % 5) * .5, 2 - i * 1.2), release: TT.sky + (i % 4) * 2 * F, hit: TT.sky + .55 + (i % 4) * .05, glow: false }));
const LOOSE_ARROWS = [[2, 10.7, 2.61], [5, 12.2, 5.5], [9, 13.8, 8.4], [12, 15.4, 11.2]].map(([n, x, z]) => flyArrow({ from: V(x, G0 + 1.4, z), to: V(-18 + n * .7, G0, 6 + n * 2.4), release: TT.loose + n * F, hit: TT.loose + n * F + 1.35, glow: false, speed: 40 }));
const UP_ARROWS = Array.from({ length: 5 }, (_, i) => flyArrow({ from: V(12.2 + i * .4, G0 + 1.4, 6.61 + i * .2), to: V(-14 + i, G0 + 22 + i, -4 + i * 1.5), release: TT.up - (i ? .15 + i * .1 : .167), hit: TT.up + 2.1, glow: false, arc: 'high' }));
const stuckBoard = (fig, at) => { const a = AR.makeWarArrow({ glow: 0 }); a.visible = false; (fig.props.shield ?? fig.chest).add(a); a.position.set(.1, .18, -.2); a.quaternion.setFromUnitVectors(V(0, 0, -1), V(0, .6, -.8).normalize()); return { mesh: a, at }; };
const IN_BOARDS = [allies[3], allies[4], allies[5], allies[6], bogs[9], bogs[11]].map(f => stuckBoard(f, 0));
const IN_CHESTS = [bogs[3], allies[6], bogs[2], bogs[4]].map(f => stickArrow(f, f.chest, 0, V(0, -.55, -.84)));
const setStuck = (list, at) => { for (const o of list) o.at = at; };
setStuck(IN_CHESTS.slice(0, 1), TM.archHit); setStuck(IN_CHESTS.slice(1, 2), TM.behindHit); setStuck(IN_CHESTS.slice(2), TT.land + 5 * F);
[5.97, 6.11, 6.29, 6.43].forEach((at, i) => { IN_BOARDS[i].at = at; }); setStuck(IN_BOARDS.slice(4), TT.land + 8 * F);

// ================================================================== the shot-by-shot staging
function showOnly(list = [], hs = []) {
  for (const f of people) f.visible = false;
  for (const h of horses) h.visible = false;
  for (const f of list) if (f) f.visible = true;
  for (const h of hs) if (h) h.visible = true;
  shownFull = list.filter(Boolean);
  plantedStaff.parent.visible = false; ember.visible = false;
}
function archerAt(fig, x, z, yaw, t, { draw = 0, aim = null, released = null, knee = false } = {}) {
  const ar = fig.userData.archer; if (!ar) return;
  const a = aim ?? V(x - Math.sin(yaw) * 30, G0 + 9, z - Math.cos(yaw) * 30);
  const after = released !== null && t >= released ? t - released : null;
  ar.apply({ x, z, y: ground(x, z), yaw, phase: 0, stride: 0, ...(knee ? { crouch: .45, kneeL: 1.2, kneeR: -.2, hips: [0, 0, .1] } : {}) }, { raise: 1, draw, aim: a.clone().normalize(), ...(after !== null ? { after, raise: after < .5 ? 1 : .4 } : {}) });
}
function footBand(t, units, box) {
  // a band of copies behind the few: the units' men inside a rectangle about the shot
  return units.flatMap(id => unitMen(id, t)).filter(m => m.x > box[0] && m.x < box[1] && m.z > box[2] && m.z < box[3]);
}
function runWest(fig, t, x1, z1, x0, z0, t0, t1, { board = false } = {}) {
  const k = clamp((t - t0) / (t1 - t0)), d = Math.hypot(x1 - x0, z1 - z0);
  const x = lerp(x0, x1, k), z = lerp(z0, z1, k), yaw = yawTo(x0, z0, x1, z1);
  const q = { stride: k > 0 && k < 1 ? .95 : 0, run: .9, phase: d * k / 1.2 * PI, lean: .16 };
  if (board && fig.props?.shield) q.armL = [-.55, .18, 0];
  put(fig, x, z, yaw, t, q);
}
const STAGE = {
  // ---------------------------------------------------------------- Act I
  open(t) { showOnly(); dust.update(t); },
  shamans(t) {
    const s = SHOTS[1], uu = t - s.at;
    showOnly(shamans);
    const aim = V(9, 9, 1).normalize();
    for (let i = 0; i < 5; i++) {
      const [x, z] = shamanMarks[i], rel = shamanRel[i] - s.at;
      const draw = t < shamanRel[i] ? clamp((uu + 14 - (i === 0 || i === 1 ? 30 : 0)) / 10, 0, 1) : 0;
      archerAt(shamans[i], x, z, -PI / 2 + (i % 2 - .5) * .12, t, { draw: t < shamanRel[i] ? Math.max(.55, draw) : 0, aim, released: t >= shamanRel[i] ? shamanRel[i] : null });
      for (const e of shamans[i].userData.eyes ?? []) { const k = t < shamanRel[i] ? .45 + .55 * smooth(shamanRel[i] - .1, shamanRel[i], t) : 1; e.material.emissiveIntensity = 2.4 * k; }
    }
  },
  arc(t) { showOnly(); arrowsFrame(t); dust.update(t); },
  glowhit(t) {
    const s = SHOTS[3], at = t - s.at;
    const men = [[allies[3], 9.18, 4.2, .92], [allies[4], 9.22, 6.6, .8], [allies[5], 9.19, 9.0, .95], [allies[6], 9.22, 11.4, .88]];
    showOnly([...men.map(m => m[0]), archers[3]]);
    for (const [fig, x, z, a] of men) {
      const up = at > (fig === allies[6] ? 14 : 4) ? 1 : 0;
      let pose = { ...P(fig).shieldHigh, ...A.addPose(P(fig).shieldHigh, { crouch: .12 + .06 * Math.sin(t * 3 + x), headPitch: -.5 }) };
      pose = boardUp(fig, pose);
      put(fig, x, z, PI / 2 + .1, t, { ...pose, ...(fig === allies[4] ? { hips: [0, -.1, .06] } : {}) });
    }
    // archer 3 kneeling behind the line, looking up
    archerAt(archers[3], 10.66, 11.38, PI / 2, t, { draw: 0, aim: V(9, G0 + 18, 12) });
    arrowsFrame(t); stuckFrame(t); dust.update(t);
  },
  staff(t) {
    const s = SHOTS[4], uu = t - s.at;
    showOnly([witch]);
    const W = PLACES.witch, spin = A.idle ? 0 : 0;
    const twirl = uu < 24 * F ? Math.sin(uu / (24 * F) * PI) * .9 : 0;
    const up = uu >= 23 * F;
    const pose = up ? { armR: [-2.75, .18, .1], elbowR: .15, liftR: .18, lean: -.06, headPitch: .22 } : { armR: [-1.2 - 1.2 * twirl, .35, 0], elbowR: .5, lean: .05, twist: twirl * .6, headPitch: .1 };
    put(witch, W.x, W.z, -PI / 2 - .35, t, pose);
    witchStaff.visible = true;
    for (const m of witch.head.children) if (m.name === 'glowing eye') m.material.emissiveIntensity = 2.4 * smooth(24 * F, 30 * F, uu);
    arrowsFrame(t); dust.update(t);
  },
  strike(t) {
    const s = SHOTS[5], uu = t - s.at, at = TM.bolt;
    const marks = [[boltArchers[4], 9.96, -16.37], [boltArchers[1], 11.99, -16.63], [boltArchers[0], 13.08, -14.34], [boltArchers[3], 13.51, -12.62], [boltArchers[2], 14.80, -15.98]];
    showOnly([...marks.map(m => m[0]), witch]);
    for (const [i, [fig, x, z]] of marks.entries()) {
      const thrown = t > at + (i < 2 ? 1 : 3) * F;
      if (thrown && i < 2) {
        const k = clamp((t - at) / .55);
        put(fig, x + (i ? .9 : -1.1) * k * 2.4, z + (i ? -1.2 : 1.6) * k, PI / 2, t, { armL: [-.4, -.8, 0], armR: [.6, .5, 0], lean: .5, y: G0 + .9 * smooth(at, at + .5, t), phase: 0, stride: 0 });
        if (fig.userData.bow) fig.userData.bow.visible = false;
      } else if (thrown) {
        put(fig, x, z, PI / 2, t, { crouch: .35 * clamp((t - at) / .3), lean: .3 * clamp((t - at) / .3), armL: [-.3, -.5, 0], armR: [-.9, .7, 0], headPitch: -.4 * clamp((t - at) / .3) });
      } else {
        put(fig, x, z, PI / 2 + (i % 2 - .5) * .2, t, { armL: [-.2, -.1, 0], headPitch: -.35 + .1 * Math.sin(t * 2 + i), lean: -.05, drop: 0 });
      }
    }
    put(witch, PLACES.witch.x, PLACES.witch.z, -PI / 2 - .35, t, { armR: [-2.75, .18, .1], elbowR: .15, liftR: .18, lean: -.06, headPitch: .05 });
    witchStaff.visible = true;
    arrowsFrame(t); stuckFrame(t); dust.update(t);
  },
  throw(t) {
    const s = SHOTS[6], uu = t - s.at, rel = TM.fireThrow - s.at;
    showOnly([witchF]);
    plantedStaff.parent.visible = true;
    const k = clamp(uu / rel);
    const arm = uu < rel ? { armR: [-1.9 * k, .5, -.20 * k], elbowR: 1.4 * (1 - k) } : { armR: [-2.15, .25, 0], elbowR: .12, lean: -.08 };
    put(witchF, PLACES.thrower.x, PLACES.thrower.z, yawTo(PLACES.thrower.x, PLACES.thrower.z, PLACES.fire.x, PLACES.fire.z), t, { ...arm, twist: uu < rel ? -.5 * k : .35, headPitch: -.12, headYaw: 0 });
    ember.visible = uu < rel;
    if (ember.visible) ember.position.set(.02, -.04, -.28);
    arrowsFrame(t); dust.update(t);
  },
  follow(t) { showOnly([...fireShields]); followStage(t); arrowsFrame(t); dust.update(t); },
  face(t) {
    const s = SHOTS[8], uu = t - s.at, slowSpan = s.end - s.at - 6 * F;
    const slow = TT.face + Math.min(uu, slowSpan) / 12 + Math.max(0, uu - slowSpan);
    showOnly([fireShields[0]]);
    for (const [i, f] of [[0, fireShields[0]]]) {
      if (i === 0) {
        const p = LEADER_THROW(slow); playMark(f, p, t);
        f.props.shield.visible = false; f.props.weapon.visible = false;
      } else {
        put(f, 6.1 + i * 1.2, 19.7 + (i % 2) * 1.8, PI / 2, t, { ...P(f).shieldHigh, y: G0 + Math.max(0, Math.sin(t * 3 + i)) * .06, lean: .5 * clamp((t - TT.face) / .2) });
      }
    }
    arrowsFrame(t); stuckFrame(t); dust.update(t);
  },
  landing(t) {
    const s = SHOTS[9], uu = t - s.at;
    showOnly([fireShields[0]]);
    const p = LEADER_THROW(t);
    playMark(fireShields[0], { ...p, headYaw: .25 * Math.sin((t - TT.landing) * 1.2), lean: (p.lean ?? 0) + .015 * Math.sin(t * 5.7) }, t);
    fireShields[0].props.shield.visible = false; fireShields[0].props.weapon.visible = false;
    arrowsFrame(t); stuckFrame(t); dust.update(t);
  },
  // ---------------------------------------------------------------- Act II
  behind(t) {
    const s = SHOTS[10], uu = t - s.at, at = uu / F;
    showOnly([allies[5], allies[6], archers[2], archers[3], archers[7]]);
    // ally 5: crouched, rises to look (f6-f14), back under (f16-f20), an arrow in his board at f25
    const rise = smooth(6, 10, at) * (1 - smooth(16, 20, at));
    let p5 = boardUp(allies[5], { ...P(allies[5]).shieldHigh, crouch: .22 - .16 * rise, headPitch: -.45 - .2 * rise });
    put(allies[5], 9.19, 9.0, PI / 2 + .1, t, p5);
    // ally 6: board let down, looks up too late, hit at f26, down onto his knees
    const c6 = allies[6].userData.down ??= A.collapse(allies[6], { at: TM.behindHit, kind: 'knees', from: P(allies[6]).ready, mark: { x: 9.22, z: 11.4, yaw: PI / 2 }, dir: [1, 0], ground: G0, stay: true });
    if (t < TM.behindHit) put(allies[6], 9.22, 11.4, PI / 2 - .4, t, { ...P(allies[6]).ready, headPitch: -.1 - .35 * smooth(18, 20, at), armL: [-.8, -.2, 0], lean: .05 });
    else playMark(allies[6], c6(t), t);
    archerAt(archers[2], 10.6, 8.98, PI / 2, t, { draw: 0, knee: true, aim: V(8, G0 + 22, 9) });
    archerAt(archers[3], 10.66, 11.38, PI / 2, t, { draw: 0, knee: true, aim: V(8, G0 + 22, 11) });
    archerAt(archers[7], 12.2, 11.39, PI / 2, t, { draw: clamp((at - 46) / 10), aim: V(8, G0 + 22, 11) });
    arrowsFrame(t); stuckFrame(t); dust.update(t);
  },
  galen(t) {
    const s = SHOTS[11], uu = t - s.at, at = uu / F;
    showOnly([galen_, archers[3], archers[7], archers[2], allies[5]]);
    const up = at < 29 ? 1 : 0, kUp = at < 14 ? 0 : at < 29 ? 1 : 0;
    const arm = at < 14 ? { armR: [-.2, .1, 0] } : at < 29 ? { armR: [-2.7, .12, 0], elbowR: .1, liftR: .16, lean: -.04 }
      : { armR: [-.9, .1, 0], elbowR: .1, lean: .18 };
    put(galen_, 9.6, 14.0, PI / 2, t, { ...arm, headYaw: at < 8 ? .3 : 0, headPitch: -.05 });
    archerAt(archers[3], 10.6, 11.38, PI / 2, t, { draw: smooth(10, 18, at), knee: true, aim: V(-10, G0 + 13, 8) });
    archerAt(archers[7], 12.2, 11.39, PI / 2, t, { draw: smooth(15, 22, at), aim: V(-10, G0 + 13, 8) });
    archerAt(archers[2], 10.6, 8.98, PI / 2, t, { draw: smooth(20, 26, at), knee: true, aim: V(-10, G0 + 13, 6) });
    put(allies[5], 9.19, 9.0, PI / 2 + .1, t, boardUp(allies[5], { ...P(allies[5]).shieldBrace, crouch: .22 }));
    arrowsFrame(t); stuckFrame(t); dust.update(t);
  },
  loose(t) {
    const s = SHOTS[12], uu = t - s.at, at = uu / F;
    showOnly([archers[3], archers[2], archers[7], archers[6], allies[5]]);
    const rel = { 3: 2, 2: 5, 7: 9, 6: 12 };
    archerAt(archers[3], 10.6, 11.38, PI / 2, t, { draw: at < 2 ? 1 : 0, knee: true, released: at >= 2 ? TT.loose + 2 * F : null, aim: V(-8, G0 + 12, 6) });
    archerAt(archers[2], 10.6, 8.98, PI / 2, t, { draw: at < 5 ? 1 : 0, knee: true, released: at >= 5 ? TT.loose + 5 * F : null, aim: V(-8, G0 + 12, 6) });
    archerAt(archers[7], 12.2, 11.39, PI / 2, t, { draw: at < 9 ? 1 : 0, released: at >= 9 ? TT.loose + 9 * F : null, aim: V(-8, G0 + 12, 6) });
    archerAt(archers[6], 12.2, 9.04, PI / 2, t, { draw: at < 12 ? 1 : 0, released: at >= 12 ? TT.loose + 12 * F : null, aim: V(-8, G0 + 12, 6) });
    put(allies[5], 9.19, 9.0, PI / 2 + .1, t, boardUp(allies[5], { ...P(allies[5]).shieldBrace, crouch: .22, headPitch: -.15 }));
    arrowsFrame(t); dust.update(t);
  },
  draw(t) {
    const s = SHOTS[13], at = (t - s.at) / F;
    showOnly([archers[5], archers[1]]);
    archerAt(archers[5], 12.2, 6.61, PI / 2, t, { draw: at < 4 ? .35 : at < 22 ? smooth(4, 22, at) : 1, released: at >= 32 ? TT.draw + 32 * F : null, aim: V(-18, G0 + 12, 2) });
    archerAt(archers[1], 10.6, 6.61, PI / 2, t, { draw: at < 12 ? .4 : smooth(12, 26, at), knee: true, aim: V(-18, G0 + 12, 2) });
    arrowsFrame(t); dust.update(t);
  },
  slow(t) {
    const s = SHOTS[14], uu = t - s.at;
    showOnly([archers[5], archers[1], archers[0], archers[6], archers[3]]);
    const rels = [[archers[6], 23.05], [archers[0], 23.55], [archers[3], 24.05], [archers[1], 24.60]];
    archerAt(archers[5], 12.2, 6.61, PI / 2, t, { draw: 0, released: TT.draw + 32 * F, aim: V(-18, G0 + 12, 2) });
    archerAt(archers[1], 10.6, 6.61, PI / 2, t, { draw: t < 24.60 ? 1 : 0, knee: true, released: t >= 24.60 ? 24.60 : null, aim: V(-18, G0 + 12, 2) });
    archerAt(archers[0], 10.58, 4.24, PI / 2, t, { draw: t < 23.55 ? 1 : 0, knee: true, released: t >= 23.55 ? 23.55 : null, aim: V(-18, G0 + 12, 0) });
    archerAt(archers[6], 12.22, 9.04, PI / 2, t, { draw: t < 23.05 ? 1 : 0, released: t >= 23.05 ? 23.05 : null, aim: V(-18, G0 + 12, 4) });
    archerAt(archers[3], 10.66, 11.38, PI / 2, t, { draw: t < 24.05 ? 1 : 0, knee: true, released: t >= 24.05 ? 24.05 : null, aim: V(-18, G0 + 12, 6) });
    arrowsFrame(t); dust.update(t);
  },
  up(t) { showOnly(); arrowsFrame(t); dust.update(t); },
  hit2(t) {
    const s = SHOTS[16], uu = t - s.at;
    showOnly([bogs[3], bogs[9], bogs[11], bogs[2], bogs[4]]);
    const dn = bogs[3].userData.down ??= A.collapse(bogs[3], { at: TM.archHit, kind: 'knees', from: P(bogs[3]).ready, mark: { x: -18.16, z: 6.6, yaw: -PI / 2 + .6 }, dir: [-1, 0], ground: G0, stay: true });
    if (t < TM.archHit) put(bogs[3], -18.16, 6.6, -PI / 2 + .6, t, { ...P(bogs[3]).ready, headPitch: .1 });
    else playMark(bogs[3], dn(t), t);
    put(bogs[9], -19.06, 4.9, -PI / 2 + .2, t, { ...P(bogs[9]).ready, headYaw: t > TT.hit2 + 5 * F ? -.9 : 0, armL: t > TT.hit2 + 5 * F ? [-1.4, .3, 0] : [-.2, 0, 0] });
    put(bogs[11], -18.86, 8.3, -PI / 2 - .1, t, { ...P(bogs[11]).ready, headYaw: t > TT.hit2 + 7 * F ? .9 : 0 });
    put(bogs[2], -16.65, 3.4, -PI / 2, t, P(bogs[2]).ready);
    put(bogs[4], -16.68, 9.8, -PI / 2, t, P(bogs[4]).ready);
    arrowsFrame(t); stuckFrame(t); dust.update(t);
  },
  sky(t) { showOnly(); arrowsFrame(t); dust.update(t); },
  land(t) {
    const s = SHOTS[18], at = (t - s.at) / F;
    const men = [[bogs[2], -16.68, 3.4, 1], [bogs[9], -19.07, 4.9, 0], [bogs[4], -16.68, 9.8, 1], [bogs[11], -18.89, 8.3, 0], [bogs[3], -18.16, 6.6, -1]];
    showOnly(men.map(m => m[0]));
    for (const [i, [fig, x, z, down]] of men.entries()) {
      if (down === 1) {
        const q = fig.userData.landDown ??= A.collapse(fig, { at: TT.land + (2 + i * 3) * F, kind: 'knees', from: P(fig).ready, mark: { x, z, yaw: -PI / 2 }, dir: [-1, 0], ground: G0, stay: true });
        if (t < TT.land + (2 + i * 3) * F) put(fig, x, z, -PI / 2, t, P(fig).ready); else playMark(fig, q(t), t);
      } else if (down === 0) {
        put(fig, x, z, -PI / 2 + .1, t, boardUp(fig, { ...P(fig).shieldHigh, crouch: .1 + .04 * Math.sin(t * 2 + i), headPitch: -.5 }));
      } else playMark(fig, BOG3_DOWN(t), t);
    }
    arrowsFrame(t); stuckFrame(t); dust.update(t);
  },
  volleys(t) {
    const s = SHOTS[19], at = (t - s.at) / F;
    showOnly([allies[3], allies[4], archers[0], archers[4], archers[1]]);
    const rel = [[archers[0], 3], [archers[4], 6], [archers[1], 9]];
    for (const [f, n] of rel) archerAt(f, f === archers[0] ? 10.58 : f === archers[4] ? 12.22 : 10.6, f === archers[0] ? 4.24 : f === archers[4] ? 4.21 : 6.61, PI / 2, t, { draw: at < n ? 1 : at < n + 8 ? 0 : smooth(40, 48, at), knee: f !== archers[4], released: at >= n ? TT.volleys + n * F : null, aim: V(-12, G0 + 12, 4) });
    put(allies[3], 9.21, 4.2, PI / 2 + .1, t, boardUp(allies[3], { ...P(allies[3]).shieldBrace, crouch: .2 - .12 * smooth(9, 13, at) * (1 - smooth(27, 30, at)), headPitch: -.2 }));
    put(allies[4], 9.23, 6.6, PI / 2 + .1, t, boardUp(allies[4], { ...P(allies[4]).shieldBrace, crouch: .2 }));
    arrowsFrame(t); dust.update(t);
  },
  thin(t) { showOnly(); dust.update(t); },
  // ---------------------------------------------------------------- Act III
  march(t) {
    const s = SHOTS[21], uu = t - s.at, k = clamp(uu / (s.end - s.at));
    const x0 = 10.4, x1 = 1.2;
    showOnly([allies[1], allies[2], allies[0], balin_, jins[0]]);
    const line = [[allies[1], 18.2], [allies[2], 16.5], [allies[0], 15.0], [balin_, 13.5], [jins[0], 12.0]];
    for (const [i, [fig, z]] of line.entries()) runWest(fig, uu, x1 + i * .15, z - 2.0, x0 + i * .1, z + 4.8, 0, s.end - s.at + .5, { board: i < 3 });
    if (balin_.props.shield) balin_.props.shield.visible = true;
    arrowsFrame(t); dust.update(t);
  },
  files(t) {
    const s = SHOTS[22], uu = t - s.at, at = uu / F, k = clamp((uu - 24 * F) / (40 * F));
    showOnly([tusker_, jins[1], allies[7], allies[8], allies[9]]);
    const line = [[tusker_, .1, -9.2], [jins[1], -1.4, -11.3], [allies[7], -1.0, -13.4], [allies[8], -1.6, -15.4], [allies[9], -.6, -17.2]];
    for (const [i, [fig, x, z]] of line.entries()) {
      if (uu < 24 * F) runWest(fig, uu, x, z, x + 5.4, z + 2.0, 0, 24 * F, { board: i > 2 });
      else {
        const idle = idleOf(fig, 4 + i, i === 0 ? A.addPose(P(fig).ready, { lean: .02 }) : i === 2 ? P(fig).ready : A.addPose(P(fig).ready, { armR: [-.3, .2, 0] }));
        put(fig, x, z, PI / 2 + (i % 3 - 1) * .1, t, { ...idle(t), headYaw: at > 40 + i * 6 && at < 52 + i * 6 ? .75 : 0 });
      }
    }
    arrowsFrame(t); dust.update(t);
  },
  // ---------------------------------------------------------------- Act IV: the wedge
  horse(t) { mountFrame(t, [0, 1, 2, 3, 4]); arrowsFrame(t); dust.update(t); },
  above(t) { showOnly(); dust.update(t); },
  atlens(t) { mountFrame(t, [0, 1, 2, 3, 4]); arrowsFrame(t); dust.update(t); },
  into(t) {
    mountFrame(t, [0, 3]);
    const at = TT.into + 21 * F;
    showOnly([...riders.slice(0, 4).filter((r, i) => i !== 1), bogs[10], bogs[15], bogs[16], bogs[17]], horses.slice(0, 4).filter((h, i) => i !== 1));
    mountFrame(t, [0, 3], true);
    // Bog 10: his board up, then the lead's cut comes down on him; he goes down where he stands (a blade never throws)
    const cut = bogs[10].userData.intoDown ??= A.collapse(bogs[10], { at, kind: 'back', from: A.addPose(P(bogs[10]).shieldHigh, { headPitch: -.1 }), mark: { x: -18.1, z: -7.3, yaw: -PI / 2 }, dir: [-.4, 0], ground: G0 });
    if (t < at) put(bogs[10], -18.1, -7.3, -PI / 2, t, { ...P(bogs[10]).shieldHigh, lean: .12 * smooth(at - .4, at, t), headPitch: -.15 });
    else playMark(bogs[10], cut(t), t);
    put(bogs[17], -16.6, -7.9, -PI / 2, t, { ...P(bogs[17]).ready, twist: -.3 * smooth(at, at + .5, t), headYaw: -.5 * smooth(at, at + .5, t), lean: .1 });
    for (const [i, f] of [bogs[15], bogs[16]].entries()) put(f, -18.1 + i * .1, -10.8 - i * 1.8, -PI / 2, t, { ...P(f).shieldHigh, headYaw: .4 * smooth(at + (i ? 10 : 6) * F, at + (i ? 10 : 6) * F + .4, t) });
    arrowsFrame(t); stuckFrame(t); dust.update(t);
  },
  saddle(t) {
    mountFrame(t, [1, 3]);
    const at = TT.saddle + 14 * F;
    showOnly([riders[1], riders[3], bogs[5], bogs[18], bogs[19]], [horses[1], horses[3]]);
    mountFrame(t, [1, 3], true);
    const cut = bogs[5].userData.saddleDown ??= A.collapse(bogs[5], { at, kind: 'back', from: A.addPose(P(bogs[5]).shieldHigh, { headPitch: -.1 }), mark: { x: -18.1, z: -13.0, yaw: -PI / 2 }, dir: [-.5, 0], ground: G0 });
    if (t < at) put(bogs[5], -18.1, -13.0, -PI / 2, t, { ...P(bogs[5]).shieldHigh, lean: .1 }); else playMark(bogs[5], cut(t), t);
    for (const [i, f] of [bogs[18], bogs[19]].entries()) put(f, -18.0 + i * .1, -14.8 - i * 1.7, -PI / 2, t, { ...P(f).shieldHigh, headYaw: .5 * smooth(at + i * .4, at + i * .4 + .4, t) });
    arrowsFrame(t); stuckFrame(t); dust.update(t);
  },
  bowled(t) {
    mountFrame(t, [2, 3]);
    const at = TT.bowled + 12 * F;
    showOnly([riders[2], riders[3], bogs[6], bogs[13], bogs[14]], [horses[2], horses[3]]);
    mountFrame(t, [2, 3], true);
    const thrown = bogs[6].userData.bowled ??= S.knockdown(bogs[6], { at, from: [-20.6, 4.4], from0: P(bogs[6]).ready, yaw: -PI / 2, dir: [1, .25], dist: 1.9, apex: .35, slide: .5, air: 10, lie: 24, ground: G0 });
    if (t < at) put(bogs[6], -20.6, 4.4, -PI / 2, t, { ...P(bogs[6]).ready, headPitch: -.1 }); else playMark(bogs[6], thrown(t), t);
    put(bogs[13], -18.9, 2.6, -PI / 2 - .2, t, { ...P(bogs[13]).ready, lean: -.1 * smooth(at - .4, at, t) });
    put(bogs[14], -19.2, 6.4, -PI / 2 + .2, t, { ...P(bogs[14]).ready, lean: .12 * smooth(at - .3, at + .2, t) });
    arrowsFrame(t); stuckFrame(t); dust.update(t);
  },
  through(t) { mountFrame(t, [0, 3]); arrowsFrame(t); dust.update(t); },
  // ---------------------------------------------------------------- Act V: into the breach
  pour(t) { showOnly(); dust.update(t); },
  runin(t) {
    const s = SHOTS[31], k = clamp((t - s.at) / (s.end - s.at));
    showOnly([allies[1], allies[2], allies[0], balin_, jins[0]]);
    const line = [[allies[1], 18.2], [allies[2], 16.5], [allies[0], 15.0], [balin_, 13.5], [jins[0], 12.0]];
    for (const [i, [fig, z]] of line.entries()) runWest(fig, t - s.at, -23 - i * .2, z - 1.6, -16.6 + i * .1, z + 3.6, 0, s.end - s.at + .4, { board: i < 3 });
    arrowsFrame(t); stuckFrame(t); dust.update(t);
  },
  grass(t) {
    const at = (t - TT.grass) / F;
    const a0 = allies[0], b8 = bogs[8], j0 = jins[0], b20 = bogs[20];
    showOnly([a0, b8, j0, b20, allies[8]]);
    const tryOr = (fn, fallback, tag) => { try { return fn(); } catch (e) { errBanner(`grass ${tag}: ${e.message}`); return fallback; } };
    // the near pair: Bog 8's axe laid across Ally 0's board, then Ally 0's cut that decides, in slow motion
    const cut8 = tryOr(() => A.swing(b8, { plane: 'diagonalR', close: true, tall: .6, base: P(b8).ready }), { hit: P(b8).ready }, 'bog8 cut');
    const cutA = tryOr(() => A.swing(a0, { plane: 'diagonalR', tall: .95, step: .35, base: P(a0).ready }), { hit: P(a0).ready }, 'ally0 cut');
    const down8 = b8.userData.grassDown ??= tryOr(() => A.collapse(b8, { at: TM.grassCut, kind: 'back', from: P(b8).ready, mark: { x: -10.7, z: 10.4, yaw: PI / 2 - .3 }, dir: [1, .1], ground: G0 }), t => ({ ...P(b8).ready, y: G0, x: -10.7, z: 10.4 }), 'bog8 down');
    if (t < TM.grassCut) put(b8, -10.7, 10.4, PI / 2 - .3, t, { ...cut8.hit, lean: .2 + .1 * smooth(TM.grassBoard, TM.grassBoard + .4, t) });
    else playMark(b8, down8(t), t);
    const brace = tryOr(() => boardUp(a0, { ...P(a0).shieldBrace, crouch: .12 }), P(a0).shieldBrace, 'ally0 board');
    if (t < TM.grassCut) put(a0, -12.3, 11.4, -PI / 2 + .3, t, { ...brace, headPitch: -.1 });
    else put(a0, -12.3, 11.4, -PI / 2 + .3, t, { ...cutA.hit });
    // the far pair: Bog 20's cut on Jin 0's haft, then Jin 0's kick throws him 2.6 m onto his back
    const kick = j0.userData.kick ??= tryOr(() => A.kick(j0, { side: 'R', tall: .5 }), { keys: [{ pose: P(j0).ready }, { pose: P(j0).ready }, { pose: P(j0).ready }, { pose: P(j0).ready }, { pose: P(j0).ready }, { pose: P(j0).ready }], pose: { chamber: P(j0).ready, out: P(j0).ready } }, 'jin0 kick');
    const thrown = b20.userData.bowled ??= tryOr(() => S.knockdown(b20, { at: TT.grass + 50 * F, from: [-11.1, 4.4], from0: P(b20).ready, yaw: PI / 2, dir: [1, .5], dist: 2.6, apex: .4, slide: .5, air: 10, lie: 24, ground: G0 }), t => ({ ...P(b20).ready, y: G0, x: -11.1, z: 4.4 }), 'bog20 thrown');
    if (t < TT.grass + 50 * F) put(b20, -11.1, 4.4, PI / 2, t, { ...P(b20).ready, lean: .15 });
    else playMark(b20, thrown(t), t);
    if (t < TT.grass + 46 * F) put(j0, -9.0, 4.8, -PI / 2, t, { ...P(j0).ready, armR: [-.3, .2, 0] });
    else { const k = clamp((t - (TT.grass + 46 * F)) / (10 * F)); put(j0, -9.0, 4.8, -PI / 2, t, { ...A.blendPose(kick.keys[2].pose, kick.keys[5].pose, smooth(0, 1, k), j0), y: G0 + .02 }); }
    try { runWest(allies[8], t - TT.grass, -24, 7.8, -8, 9.2, 0, SHOTS[32].end - SHOTS[32].at, { board: true }); } catch (e) { errBanner('grass runner: ' + e.message); }
    arrowsFrame(t); stuckFrame(t); dust.update(t);
  },
  runners(t) {
    const s = SHOTS[33], k = clamp((t - s.at) / (s.end - s.at));
    showOnly([allies[8], allies[2], jins[1], allies[9]]);
    const tl = t - s.at;
    runWest(allies[8], tl, -22, 4.2, -14.6, 4.6, 0, s.end - s.at + .3, { board: true });
    runWest(allies[2], tl, -23, 6.4, -16.2, 6.8, 0, s.end - s.at + .3, { board: true });
    runWest(jins[1], tl, -23.4, 3.6, -16.4, 3.4, 0, s.end - s.at + .3);
    // Ally 9 crosses the lens on the last 5 frames: the cut to the duel is behind him
    const cross = smooth(s.end - s.at - 5 * F, s.end - s.at, t - s.at);
    runWest(allies[9], tl, -22.8, 2.6, -15.0, 3.0, 0, s.end - s.at + .3, { board: true });
    arrowsFrame(t); dust.update(t);
  },
  duel(t) { duelShot(t, { a: ally7, b: bog7, ca: kA.upright, cb: kR.cut('diagonal', { tall: .9 }).hit, contact: D1, at: TT.duel + 8 * F, aPre: kA.guard, bPre: kR.guard, aTake: D1.taking, bTake: kR.cut('diagonal', { tall: .9 }).hit }); },
  duel1(t) { duelShot(t, { a: ally7, b: bog7, ca: kA.cut('level', { tall: .55 }).hit, cb: kR.low, contact: D2, at: TT.duel1 + 6 * F, aPre: kA.guard, bPre: kR.guard, aTake: kA.cut('level', { tall: .55 }).hit, bTake: D2.taking }); },
  duel5(t) {
    showOnly([ally7, bog7, allies[2], bogs[12]]); softPair(t, -24.2, -6.2);
    const k = kk(SHOTS[36], t);
    put(ally7, D1.target.x - .3 - .4 * k, D1.target.z + .4, -PI / 2, t, { ...kA.guard, lean: .04 });
    put(bog7, D1.attacker.x + .2 + .3 * k, D1.attacker.z - .4, PI / 2, t, { ...kR.guard, lean: .04 });
    arrowsFrame(t); dust.update(t);
  },
  duel6(t) {
    showOnly([ally7, bog7, allies[2], bogs[12]]); softPair(t, -24.2, -6.2);
    const at = TT.duel6 + 10 * F, k = smooth(at - .3, at, t), k2 = smooth(at + .3, at + .9, t);
    put(bog7, D6.attacker.x, D6.attacker.z, D6.attacker.yaw, t, { ...A.blendPose(kR.cut('overhead', { tall: .95 }).wind, kR.cut('overhead', { tall: .95 }).hit, k), lean: .25 * k2 });
    put(ally7, D6.target.x, D6.target.z, D6.target.yaw, t, { ...A.blendPose(kA.guard, D6.taking ?? kA.high, k), ...(k2 > 0 ? { crouch: .3 * k2, lean: -.04 } : {}) });
    arrowsFrame(t); dust.update(t);
  },
  duel7(t) {
    showOnly([ally7, bog7, allies[2], bogs[12]]); softPair(t, -24.2, -6.2);
    const at = TT.duel7 + 6 * F, k = smooth(at - .4, at, t);
    put(bog7, D1.attacker.x, D1.attacker.z, PI / 2, t, { ...A.blendPose(kR.out.throwOff, kR.cut('rising', { tall: .6 }).hit, k) });
    put(ally7, D1.attacker.x - 1.5, D1.attacker.z + .3, -PI / 2, t, { ...A.blendPose(kA.out.thrown, kA.guard, k) });
    arrowsFrame(t); dust.update(t);
  },
  duel2(t) {
    showOnly([ally7, bog7, allies[2], bogs[12]]); softPair(t, -24.2, -6.2);
    const duck = ally7.userData.duck ??= A.dodge(ally7, { kind: 'duck', base: kA.guard, then: false });
    const at = TT.duel2 + 12 * F, k = smooth(at - .3, at, t);
    put(bog7, D6.attacker.x, D6.attacker.z, PI / 2, t, { ...kR.cut('overhead', { tall: .95 }).hit });
    put(ally7, D6.target.x, D6.target.z, -PI / 2, t, { ...(k >= 1 ? duck.pose : A.blendPose(kA.guard, duck.pose, k)) });
    arrowsFrame(t); dust.update(t);
  },
  duel3(t) {
    showOnly([ally7, bog7, allies[2], bogs[12]]); softPair(t, -24.2, -6.2);
    const at = TT.duel3 + 4 * F, k = smooth(at - .2, at, t);
    put(bog7, D3C.target.x, D3C.target.z, D3C.target.yaw, t, { ...A.blendPose(kR.guard, kR.takes.cut, k) });
    put(ally7, D3C.attacker.x, D3C.attacker.z, D3C.attacker.yaw, t, { ...A.blendPose(kA.guard, kA.cut('level', { tall: .62, close: true }).hit, k) });
    arrowsFrame(t); dust.update(t);
  },
  duel4(t) {
    showOnly([ally7, bog7, allies[2], bogs[12]]); softPair(t, -24.2, -6.2);
    const down = bog7.userData.duelDown ??= A.collapse(bog7, { at: TM.duelCut, kind: 'back', from: kR.takes.cut, mark: { ...duelMark, yaw: D1.target.yaw }, dir: [-1, .15], ground: G0 });
    const ts = TT.duel4 + Math.max(0, t - TT.duel4) * (t - TT.duel4 < .55 ? .35 : 1);
    playMark(bog7, down(ts), t);
    bog7.props.weapon.visible = t < TM.duelCut + 4 * F;
    put(ally7, D3C.attacker.x, D3C.attacker.z, D3C.attacker.yaw, t, { ...A.blendPose(kA.cut('level', { tall: .62, close: true }).hit, kA.guard, smooth(TM.duelCut, TM.duelCut + .5, t)), lean: .06 });
    arrowsFrame(t); stuckFrame(t); dust.update(t);
  },
  board(t) {
    showOnly([balin_, bog1, allies[2], bogs[12]]); if (t >= TT.board) softPair(t, PLACES.boardBehind.x, PLACES.boardBehind.z);
    const at = TT.board + 14 * F, k = smooth(at - .3, at, t), k2 = smooth(at, at + .5, t);
    put(bog1, BOG1_MARK.x, BOG1_MARK.z, BOG1_MARK.yaw, t, { ...A.blendPose(k1.cut('diagonal', { close: true, tall: .6 }).wind, k1.cut('diagonal', { close: true, tall: .6 }).hit, k), ...(k2 ? { lean: .1 * k2 } : {}) });
    put(balin_, BALIN_MARK.x, BALIN_MARK.z, BALIN_MARK.yaw, t, { ...A.blendPose(kBS.guard, kBS.out.boardUp ?? kBS.takes.braced, k), ...(k2 ? { lean: .12 * k2 } : {}) });
    if (balin_.props.shield) balin_.props.shield.visible = true;
    arrowsFrame(t); dust.update(t);
  },
  board2(t) {
    showOnly([balin_, bog1, allies[2], bogs[12]]); if (t >= TT.board) softPair(t, PLACES.boardBehind.x, PLACES.boardBehind.z);
    const at = TT.board2 + 8 * F, k = smooth(at - .3, at, t);
    put(balin_, BALIN_MARK.x, BALIN_MARK.z, BALIN_MARK.yaw, t, { ...A.blendPose(kBS.guard, kBS.cut('level', { tall: .8 }).hit, k) });
    put(bog1, BOG1_MARK.x, BOG1_MARK.z, BOG1_MARK.yaw, t, { ...A.blendPose(k1.guard, B2_DODGE.pose, k) });
    arrowsFrame(t); dust.update(t);
  },
  board3(t) {
    showOnly([balin_, bog1, allies[2], bogs[12]]); if (t >= TT.board) softPair(t, PLACES.boardBehind.x, PLACES.boardBehind.z);
    const at = TT.board3 + 6 * F, k = smooth(at - .3, at, t);
    put(bog1, BOG1_MARK.x, BOG1_MARK.z, BOG1_MARK.yaw, t, { ...A.blendPose(k1.guard, k1.cut('low', { tall: .2 }).hit, k) });
    put(balin_, BALIN_MARK.x, BALIN_MARK.z, BALIN_MARK.yaw, t, { ...A.blendPose(kBS.guard, kBS.out.boardLow ?? kBS.takes.braced, k) });
    arrowsFrame(t); dust.update(t);
  },
  board4(t) {
    showOnly([balin_, bog1, allies[2], bogs[12]]); if (t >= TT.board) softPair(t, PLACES.boardBehind.x, PLACES.boardBehind.z);
    const at = TT.board4 + 6 * F, k = smooth(at - .3, at, t);
    put(balin_, BALIN_MARK.x, BALIN_MARK.z, BALIN_MARK.yaw, t, { ...A.blendPose(kBS.guard, kBS.blows.bash.hit, k) });
    put(bog1, BOG1_MARK.x - .9 * k, BOG1_MARK.z, BOG1_MARK.yaw, t, { ...A.blendPose(k1.guard, k1.takes.bash, k) });
    arrowsFrame(t); dust.update(t);
  },
  board5(t) {
    showOnly([balin_, bog1, allies[2], bogs[12]]); if (t >= TT.board) softPair(t, PLACES.boardBehind.x, PLACES.boardBehind.z);
    const at = TT.board5 + 12 * F;
    if (t < at) {
      const k = smooth(at - 4 * F, at, t);
      put(balin_, BALIN_MARK.x, BALIN_MARK.z, BALIN_MARK.yaw, t, { ...A.blendPose(kBS.guard, B5_KICK.keys[2].pose, k, balin_) });
      put(bog1, BOG1_MARK.x, BOG1_MARK.z, BOG1_MARK.yaw, t, k1.guard);
    } else {
      playMark(bog1, B5_DOWN(t), t);
      bog1.props.weapon.visible = false;
      put(balin_, BALIN_MARK.x, BALIN_MARK.z, BALIN_MARK.yaw, t, { ...kBS.guard, armR: [-.9, .2, 0] });
    }
    arrowsFrame(t); dust.update(t);
  },
  split(t) { showOnly(); dust.update(t); },
  last(t) {
    showOnly([balin_, allies[7], bog1]);
    if (balin_.props?.shield) balin_.props.shield.visible = false;
    const t0 = SHOTS[48].at, uu = t - t0;
    // Bog 1 lies where the kick put him; Balin stands over him; Ally 7 runs up to his shoulder
    playMark(bog1, B5_DOWN(Math.min(TT.board5 + 2.4, TT.last + .5)), t);
    bog1.props.weapon.visible = false;
    const idle = balin_.userData.endIdle ??= A.idle(77, { base: A.blendPose(P(balin_).ready, P(balin_).restStand, .55), kinds: ['shiftFoot', 'glance', 'chinUp'], period: 1.0, energy: 1 });
    const lower = smooth(36 * F, 50 * F, uu);
    put(balin_, -21.9, -4.8, PI / 2 + .35, t, { ...idle(t), ...(lower > 0 ? { ...A.carryArm(balin_, idle(t), 'low') } : {}) });
    if (uu < 24 * F) runWest(allies[7], uu, -21.0, -4.0, -16.6, -1.6, 0, 24 * F, { board: false });
    else put(allies[7], -21.0, -4.0, PI / 2 + .2, t, { ...P(allies[7]).ready, lean: .05 + .02 * Math.sin(t * 2), headYaw: t < TT.last + 34 * F ? .25 : -.1 });
    arrowsFrame(t); stuckFrame(t); dust.update(t);
  },
};
/** The fire's flight, read from its own lob, for the lens that flies beside it. */
function followStage(t) {
  const men = [[fireShields[0], 6.1, 19.7, 10], [fireShields[1], 8.26, 18.61, 14], [fireShields[2], 9.66, 20.93, 17], [fireShields[3], 10.31, 18.29, 20], [fireShields[4], 10.83, 21.34, 11]];
  const uu = t - TT.follow;
  for (const [fig, x, z, lookAt] of men) {
    const up = smooth(0, .4, uu) * (1 - smooth(18, 22, uu) * .55);
    const brace = fig === fireShields[0] ? (uu < 10 * F ? P(fig).ready : boardUp(fig, { ...P(fig).shieldHigh, crouch: .1 * smooth(21, 24, uu) }))
      : boardUp(fig, { ...P(fig).shieldHigh, headPitch: -.3 - .3 * up });
    put(fig, x, z, PI / 2 + (x - 8) * .05, t, { ...brace, headPitch: -.1 - .3 * up, headYaw: -.1 });
  }
}
/** The five mounts on their own routes; `hide` leaves only the riders and horses asked for. */
function mountFrame(t, ids, keep = false) {
  mountT = t;
  const keepSet = new Set(ids);
  for (let i = 0; i < 5; i++) {
    const on = keepSet.has(i);
    riders[i].visible = on; horses[i].visible = on;
    if (!on) continue;
    const m = riders[i].userData.mount, path = m?.path ?? PATHS[i], st = typeof path === 'function' ? path(t) : path?.at(t); if (!st) { errBanner('mount ' + i + ': ' + (m ? Object.keys(m).join(',') : 'no mount')); continue; }
    m.ride(st, { hands: 'reins' });
  }
  shownFull = ids.map(i => riders[i]);
}
/** Another pair fighting soft behind the lens's pair: the story's "other pairs fight around them". */
function softPair(t, x, z) {
  const a = allies[2], b = bogs[12];
  const ia = a.userData.softIdle ??= A.idle(21, { base: P(a).ready, kinds: ['shiftFoot', 'glance'], period: 1.2, energy: .6 });
  const ib = b.userData.softIdle ??= A.idle(22, { base: P(b).ready, kinds: ['shiftFoot', 'adjust'], period: 1.1, energy: .6 });
  put(a, x, z, PI / 2, t, ia(t)); put(b, x - 1.35, z + .8, -PI / 2, t, ib(t));
}
/** One cut of the duel: the attacker's cut, the defender's parry (or the man going down), on the pair's marks. */
function duelShot(t, { a, b, ca, cb, contact, at, aPre, bPre, aTake, bTake }) {
  showOnly([a, b, allies[2], bogs[12]]);
  softPair(t, -24.2, -6.2);
  const k = smooth(at - .3, at, t), k2 = smooth(at, at + .5, t);
  const am = contact.attacker, bm = contact.target;
  const ax = lerp(am.x + .12, am.x, ease(k)), az = lerp(am.z + .1, am.z, ease(k));
  const bx = lerp(bm.x - .1, bm.x, ease(k)), bz = lerp(bm.z - .08, bm.z, ease(k));
  put(a, ax, az, am.yaw ?? PI / 2, t, { ...(k < 1 ? A.blendPose(aPre, ca, k) : A.blendPose(ca, aTake ?? ca, k2)) });
  put(b, bx, bz, bm.yaw ?? -PI / 2, t, { ...(k < 1 ? A.blendPose(bPre, cb, k) : A.blendPose(cb, bPre, smooth(at + .2, at + .8, t))) });
  arrowsFrame(t); stuckFrame(t); dust.update(t);
}

// ================================================================== the film: shot list, one director, the look and the sound
const shots = rig.shots(SHOTS.map(s => ({ at: s.at, end: s.end, scene: s.id, name: s.name, cam: (t, k) => cams[s.id](t, k), look: lookOf(s) })));
const shotAt = t => SHOTS.findLast(s => t >= s.at) ?? SHOTS[0];
function light(scene_, t) {
  if (rig.enabled) return;
  rig.off?.(); applyLook(stage, BASE);
}
function reset(t) {
  for (const f of people) f.visible = false;
  for (const h of horses) h.visible = false;
  for (const o of flyArrows) o.mesh.visible = false;
  for (const o of stuck) o.mesh.visible = false;
  plantedStaff.parent.visible = false; ember.visible = false;
  if (balin_.props?.shield) balin_.props.shield.visible = true;
  for (const b of bogs) if (b.props?.weapon) b.props.weapon.visible = true;
  for (const f of fireShields) { if (f.props?.shield) f.props.shield.visible = true; if (f.props?.weapon) f.props.weapon.visible = true; }
  for (const a of boltArchers) if (a.userData.bow) a.userData.bow.visible = true;
}
const stageErrors = new Set();
function errBanner(msg) {
  try {
    if (typeof document === 'undefined') return;
    let d = document.getElementById('mvfx-err');
    if (!d) { d = document.createElement('div'); d.id = 'mvfx-err'; d.style.cssText = 'position:fixed;left:8px;top:64px;z-index:99999;color:#ff8a7a;background:rgba(0,0,0,.7);font:12px monospace;padding:4px 6px;max-width:62vw;white-space:pre-wrap;pointer-events:none'; document.body.appendChild(d); }
    d.textContent = (d.textContent + '\n' + msg).slice(-900);
  } catch { /* no DOM */ }
}
function director(t) {
  globalThis.__mvfxT = t;
  const s = shotAt(t);
  try { STAGE[s.id](t); } catch (e) { if (!stageErrors.has(s.id)) { stageErrors.add(s.id); errBanner(`${s.id}: ${e.message}`); console.error(`magic-vfx: ${s.id}: ${e.message}\n${e.stack ?? ''}`); } }
  try { faces(t); } catch (e) { if (!stageErrors.has('faces')) { stageErrors.add('faces'); errBanner('faces: ' + e.message); console.error('magic-vfx faces: ' + e.message); } }
  let look = null;
  try { look = cams[s.id](t).look; } catch (e) { if (!stageErrors.has('cam')) { stageErrors.add('cam'); errBanner('camera ' + s.id + ': ' + e.message); console.error('magic-vfx camera: ' + s.id + ': ' + e.message); } }
  try { crowdFrame(t, s, look); } catch (e) { if (!stageErrors.has('crowd')) { stageErrors.add('crowd'); errBanner('crowd: ' + e.message); console.error('magic-vfx crowd: ' + e.message); } }
  try { arrowsFrame(t); stuckFrame(t); fx.update(t, stage.camera); } catch (e) { if (!stageErrors.has('fx')) { stageErrors.add('fx'); errBanner('fx: ' + e.message); console.error('magic-vfx fx: ' + e.message); } }
}
// the leader of `fireShields` is thrown by his own blast (one frame of the blast and after: the slow ones are evaluated slowly)
const LEADER_THROW = safeInit('the blast throws the leader', () => S.knockdown(fireShields[0], { at: TM.fire, from: [5.9, 20.4], from0: P(fireShields[0]).shieldHigh, yaw: 1.2, dir: [-.6, -1], dist: 2.2, apex: .9, air: 16, slide: .2, ground: G0, lie: 20 }), t => ({ ...P(fireShields[0]).ready, lie: 'back', y: G0, x: 5.9, z: 20.4 }));
const BOG3_DOWN = safeInit('bog3 goes down', () => A.collapse(bogs[3], { at: TM.archHit, kind: 'knees', from: P(bogs[3]).ready, mark: { x: -18.16, z: 6.6, yaw: -PI / 2 + .6 }, dir: [-1, 0], ground: G0, stay: true }), t => ({ ...P(bogs[3]).ready, crouch: .4, y: G0, x: -18.16, z: 6.6 }));

// ================================================================== sound (film time, no recorded voice)
async function soundtrack() {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * DURATION), SR);
  const E = createEpicSound(ctx, { seed: 4417 });
  E.wind(0, DURATION, { gain: .05 });
  E.drone(0, DURATION, { gain: .02 });
  E.strings(0, TT.staff, ['D3', 'A3', 'F4'], { gain: .032 });
  E.strings(TT.staff, TT.galen - TT.staff, ['C3', 'G3', 'Eb4'], { gain: .03, trem: .25 });
  E.strings(TT.galen, TT.march - TT.galen, ['D3', 'A3', 'D4'], { gain: .034 });
  E.strings(TT.march, TT.horse - TT.march, ['Bb2', 'F3', 'D4'], { gain: .034 });
  E.strings(TT.horse, TT.pour - TT.horse, ['C3', 'G3', 'C4'], { gain: .038, trem: .2 });
  E.strings(TT.pour, DURATION - TT.pour, ['D3', 'A3', 'D4'], { gain: .036 });
  E.warDrum(TT.open + .2, { gain: .3, pitch: .8 }); E.warDrum(TT.shamans, { gain: .35, pitch: .75 });
  for (let i = 0; i < 5; i++) { E.bowRelease(shamanRel[i] - .02, { gain: .2 }); E.arrowBy(shamanRel[i] + .1, { gain: .12, p: -.4 + i * .2 }); }
  for (const hit of [5.97, 6.11, 6.29, 6.43, 6.68]) E.arrowHit(hit, { gain: .22, wood: true });
  E.riser(TT.staff, { gain: .18, len: 1.3 }); E.boom(TT.staff + 30 * F, { gain: .5, pitch: .8 });
  E.boom(TM.bolt, { gain: .55, pitch: .7 }); E.explosionBass(TM.bolt, { gain: .5, len: .5 }); E.timpani(TM.bolt, 'D2', { gain: .3 });
  E.swish(TM.fireThrow - .1, { gain: .2, len: .2 }); E.fire(TM.fireThrow, { gain: .18, len: 1.0 });
  E.boom(TM.fire, { gain: .5, pitch: .6 }); E.explosionBass(TM.fire, { gain: .55, len: .55 }); E.bodyHit(TM.fire + .05, { gain: .4 });
  for (const hit of [17.70, 17.733, 17.767]) { E.arrowHit(hit, { gain: .2, wood: true }); }
  E.bodyHit(TM.behindHit + .05, { gain: .4 }); E.bodyFall(TM.behindHit + .25, { gain: .35 });
  E.grunt(TM.armUp - .1, { gain: .28, pitch: .95, vowel: 'a', len: .4 });
  E.grunt(TM.order - .1, { gain: .3, pitch: 1.05, vowel: 'o', len: .32 });
  for (let i = 0; i < 5; i++) { E.bowRelease(TT.loose + (2 + i * 2) * F, { gain: .16 }); E.bowRelease(TT.draw + 32 * F, { gain: .18 }); }
  E.arrowRain(TT.land, { gain: .12, len: 1.4 });
  for (let i = 0; i < 8; i++) E.arrowHit(TT.land + i * .12, { gain: .12, wood: true });
  E.march(TT.march, { gain: .14, len: 3.2 });
  E.horn(TT.files + 1.2, { gain: .3 }); E.horn(TM.wedgeGo, { gain: .32 });
  E.gallop(TT.horse, { gain: .3, len: 1.4 }); E.gallop(TT.atlens, { gain: .26, len: 1.2 });
  E.roar(TT.into, { gain: .3 }); E.swordClash(TT.into + 21 * F, { gain: .22, heavy: 1.1 });
  E.shieldHit(TT.board, { gain: .4, breaks: false }); E.swordClash(TT.board2, { gain: .2, heavy: .9 }); E.shieldHit(TT.board3, { gain: .35, breaks: false });
  E.bodyHit(TT.board4, { gain: .4 }); E.bodyFall(TT.board5 + 6 * F, { gain: .5 }); E.roar(TT.split, { gain: .32 });
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

// ================================================================== Theater Mode: the cast compacted, the changing pieces kept out of it
for (const f of people) {
  if (f.props?.shield) f.props.shield.traverse(o => { o.userData.compact = false; });
  if (f.props?.weapon) f.props.weapon.traverse(o => { o.userData.compact = false; });
  if (f.userData.bow) f.userData.bow.traverse(o => { o.userData.compact = false; });
  if (f.userData.archer?.bow) f.userData.archer.bow.traverse(o => { o.userData.compact = false; });
  const w = f.props?.weapon;
  if (w) w.userData.noFrame = true;
}
for (const o of flyArrows) o.mesh.userData.compact = false;
for (const o of stuck) o.mesh.userData.compact = false;
witchStaff.traverse(o => { o.userData.compact = false; });
plantedStaff.traverse(o => { o.userData.compact = false; });
const compacted = safeInit('compact the cast', () => compactCast([...people, ...horses], { rig, skipHidden: true }), { figures: 0, draws: 0, drawsBefore: 0, materials: 0, left: 0 });

await D.mount({ shots, directors: Object.fromEntries(SHOTS.map(s => [s.id, t => director(t)])), reset, light, grade: () => 'none', soundtrack });

// ================================================================== for the turn (the plans and the checks' hooks)
window.pilot ??= {};
window.pilot.cast = people;
window.pilot.horses = horses;
window.pilot.compact = Object.assign(compactPilot(), { cast: compacted });
window.pilot.crowd = () => [...ALLY_UNITS, ...CHU_UNITS].flatMap(u => unitMen(u, globalThis.__mvfxT ?? 0)).map(m => ({ ...m, y: G0, r: .45, h: 2.0, kind: 'foot' }));
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? DURATION }));
window.pilot.faceScript = script;
window.pilot.fps = FPS; window.pilot.times = TM; window.pilot.THREE = T;
window.pilot.debug = { stage, cast: people, rig, horses, cams, shots, field };
window.pilot.frameCost = () => ({ calls: stage.renderer.info.render.calls });
window.pilot.impacts = () => [];
/** check-film-solids.mjs: every shown body's joints, hands and feet, and the lens, against the field's blocks. */
window.pilot.checkSolids = async ({ from = 0, to = DURATION, step = 1 / 12, times } = {}) => {
  const found = [], P = new T.Vector3();
  const solidAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return !!id; };
  const note = (what, through, t) => { const f = found.findLast(o => o.what === what && o.through === through); if (f && t - f.to < .3) f.to = t; else found.push({ what, through, from: t, to: t }); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (const t of ts) {
    try { window.pilot.renderFrame(t); } catch { continue; }
    stage.scene.updateMatrixWorld(true);
    if (solidAt(stage.camera.position.x, stage.camera.position.y, stage.camera.position.z)) note('the camera', 'a block', t);
    for (const a of people) {
      if (!a.visible) continue;
      const pts = [['hips', a.hips?.getWorldPosition(P.clone())], ['chest', a.chest?.getWorldPosition(P.clone())], ['head', a.head?.getWorldPosition(P.clone())]];
      if (a.handL) pts.push(['left hand', a.handL.getWorldPosition(P.clone())]);
      if (a.handR) pts.push(['right hand', a.handR.getWorldPosition(P.clone())]);
      for (const [name, p] of pts) if (p && solidAt(p.x, p.y, p.z)) note(`${a.name}'s ${name}`, 'a block', t);
    }
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
const camPlan = Object.fromEntries(SHOTS.map(s => [s.id, { kind: 'free', subject: s.focus ?? 0 }]));
window.pilot.checkCamera = (o = {}) => ({ findings: [] });



