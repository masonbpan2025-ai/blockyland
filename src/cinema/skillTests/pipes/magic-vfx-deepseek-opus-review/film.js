// The battle of Reedford (召陵): the whole film for the magic-vfx film of the deepseek-opus-review pipeline.
//
// Built from film/guides/tests/MAGIC_VFX/ANNOTATED_STORY.md: 49 shots and 2006 frames at 30 a second, five acts. The
// cut is story.js, the tactical plan is plan.js; this file is the set, the cast, the staging and the lenses, the faces,
// the effects, the look, the sound and the pilot. The closed skill tests supply the attack act (cameraShotsAttack), the
// two close fights (swordFightMoves) and the crowd-shot lenses (cineCrowdShots); the shared engine supplies the field,
// the cast, the archery, the riding, the acting, the look and the compact cast for Theater Mode.
//
// Independence: the existing magic-vfx / reedford-battle films are not read, copied or imported. C1-C9 and the "copy"
// items of the plan are rebuilt from the plan's own words, its numbers and the guides; DELIVERY.md says where.
import * as THREE from 'three';
import { BLOCKS as Bk } from '../../../../blocks.js';
import { STORY, CUT, T, F, FPS, DURATION, B, filmAt, LAG, LINES } from './story.js';
import { G0, PLACES, RANK, UNIT, simAt, SIM_T, UNITS, BOG_ROLE, planReport } from './plan.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook } from '../../../claudeStage.js';
import { buildReedfordField, reedfordGround, REEDFORD } from '../../../reedfordField.js';
import * as RC from '../../../reedfordCast.js';
import * as A from '../../../cineActing.js';
import * as S from '../../../cineSwordFight.js';
import * as AR from '../../../cineArchery.js';
import * as R from '../../../cineRide.js';
import * as CS from '../../../cineCrowdShots.js';
import * as IF from '../../../ironFigure.js';
import { createMinecraftSword, createMinecraftShield } from '../../../minecraftWeapons.js';
import { createLookRig } from '../../../cineLook.js';
import { createDirector } from '../../../claudeDirector.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { replacePaintedFace, faceScript, auditFaceDesign } from '../../../cineFaceAct.js';
import { createMagicFx, blastThrow, twirlTurn } from '../../../cineMagicFx.js';
import { createAttack } from '../../cameraShotsAttack.js';
import { ATTACK_FRAMES } from '../../cameraShotsStory.js';
import { createMoves } from '../../swordFightMoves.js';
import * as SW from '../../swordFightStory.js';
import { createDustInstanced } from '../../../cineActing.js';
import { createEpicSound } from '../../../epicSound.js';
import { wavBase64 } from '../../../claudeSound.js';
import { twoSharp, frameFor, smearOf, whipSmear, timeRamp, LETTERBOX } from '../../../cineShots.js';
import { hitStop, impactCam } from '../../../cineCamera.js';

const PI = Math.PI, D2R = PI / 180;
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const hash = (i, s = 0) => { const a = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return a - Math.floor(a); };
const G = reedfordGround;

// ------------------------------------------------------------------ set: the valley of the river crossing
const stage = await createStage({ seed: 4417, chunks: 6, cine: true });
const field = buildReedfordField(stage);
const MW = meshWorld(stage, { water: { color: 0x4a6a64, opacity: .86 }, surfaces: { pbr: true } });
if (MW?.water) MW.water.roughness = .62;
Object.assign(stage, addSkyAndHorizon(stage, field.ranges), { groundAt: reedfordGround });
const { scene } = stage;

// the light of the film: natural at dusk, the sun low behind Chu and the river (ANNOTATED_STORY.md 2.3)
const SUN = [-.86, .2, .2];
const BASE = {
  sun: SUN, sunColor: 0xffb48c, sunI: 3.2, hemiSky: 0x7a86c8, hemiGround: 0x6a5a48, hemiI: 1.0,
  top: 0x3f4aa6, mid: 0x9a78c8, horizon: 0xffa48c, glow: 0xffb48c, fog: 0xb49ad0, exposure: 1.24,
  hills: 0x6f6a8a, focus: [-10, G0 + 1, 2],
};
applyLook(stage, BASE);
const rig = createLookRig(stage, { default: 'natural' });

// ------------------------------------------------------------------ cast
const DECK = G0 + 2;
const tipOf = (prop, len) => { const o = new THREE.Object3D(); o.position.y = len; prop.add(o); return o; };
const STEEL = { metalness: .28, roughness: .6 };
async function arm(f, hand, item, length, depth = .06) {
  f.props.weapon = await createMinecraftSword(f['hand' + hand], item, { length, depth, hand, ...STEEL });
  f.props.tip = tipOf(f.props.weapon, length);
  A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f);
  return f;
}
function board(f, hand = 'L') {
  const sh = createMinecraftShield(f['hand' + hand], { width: .62, height: .94, gripGap: .125 });
  sh.userData.face = .185; f.props.shield = sh;
  return sh;
}

const galen = RC.galen(), balin = RC.balin(), tusker = RC.tusker();
const archers = Array.from({ length: 8 }, (_, i) => RC.allianceArcher(i));
const REALMS = ['qi', 'qi', 'yan', 'qi', 'qi', 'luvale', 'qi', 'song', 'qi', 'yan'];
const allies = REALMS.map((r, i) => RC.allianceSoldier(i, r));
const jins = [0, 1].map(i => RC.jinAxeman(i));
const riders = [0, 1, 2, 3, 4].map(i => RC.allianceRider(i));
const boltArchers = [9, 10, 12, 13, 16].map((k, i) => { const f = RC.allianceArcher(k); f.name = `boltArcher${i}`; return f; });
const FSH = [[10, 'qi'], [11, 'qi'], [12, 'yan'], [13, 'qi'], [14, 'song']];
const fireShields = FSH.map(([k, r], i) => { const f = RC.allianceSoldier(k, r); f.name = `fireShield${i}`; return f; });
const shamans = [0, 1, 2, 3, 4].map(i => RC.chuShaman(i));
const witch = RC.chuWitch();
witch.props.staff = RC.chuStaff(witch.handR);
const witchF = RC.chuWitch(); witchF.name = 'witchThrow';
const bogs = Array.from({ length: 21 }, (_, i) => RC.bogWarrior(i, { weapon: (i % 2 === 1 || i >= 10) ? 'sword' : 'axe' }));
const leftSword = new Set([1, 7, 12]);
const mounted = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);

// weapons: swords and axes in the right hand (the three left-handed men in the left), boards on the left arm
for (const f of [galen, balin, ...allies, ...riders]) await arm(f, 'R', 'iron_sword', f === balin ? 1.05 : 1.0);
await arm(tusker, 'R', 'iron_axe', 1.2, .09);
await Promise.all(jins.map(f => arm(f, 'R', 'iron_axe', 1.05)));
for (const f of bogs) { const hand = leftSword.has(+f.name.slice(3)) ? 'L' : 'R'; await arm(f, hand, f.userData.weapon === 'sword' ? 'iron_sword' : 'iron_axe', f.userData.weapon === 'sword' ? 1.0 : 1.05, f.userData.weapon === 'sword' ? .06 : .09); }
for (const f of [...allies, ...fireShields, ...bogs.filter((_, i) => (i % 2 === 1 || i >= 10) && !leftSword.has(i))]) if (!leftSword.has(+String(f.name).replace(/^\D+/, ''))) board(f);
board(balin);
const ally7 = allies[7], ally0 = allies[0], ally2 = allies[2], ally5 = allies[5], ally6 = allies[6], ally8 = allies[8], ally9 = allies[9];
ally7.props.shield.visible = false;                         // the sword-fight test's man: no board in the duel
if (bogs[1].props.shield) bogs[1].props.shield.visible = false;

// the five shamans' bows and the hero rank's
const bowO = { hand: 'L', cheek: .055, arrow: { glow: 3.6, shaft: '#a47cff', head: '#e4d4ff', fletch: '#f04cff' } };
for (const f of shamans) f.userData.arch = AR.createArcher(f, { ...bowO, pose: q => poseQ(f, q) });
for (const f of [...archers, ...boltArchers]) f.userData.arch = AR.createArcher(f, { hand: 'L', pose: q => poseQ(f, q) });
for (const f of fireShields) f.userData.arch = null;
const ember = (() => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(.15, .15, .15), new THREE.MeshStandardMaterial({ color: 0xffb040, emissive: 0xff8a20, emissiveIntensity: 2.6, roughness: .4 }));
  m.userData.compact = false; m.userData.noFrame = true; witchF.handR.add(m); witchF.props.ember = m; return m;
})();
const planted = new THREE.Group(); planted.position.set(PLACES.plantedStaff[0], G0 + .42, PLACES.plantedStaff[1]); planted.rotation.z = .09; planted.visible = false;
scene.add(planted); RC.chuStaff(planted);

// acting faces for every full figure but the masked casters (FACIAL_ACTING.md; the user's note of 2026-12-01)
const LOOK_OF = (skin, iris, hair, beard = hair) => ({ skin, iris, hair: [hair, 0], beard, browThick: .44 });
const SKIN = ['#c49068', '#b98058', '#a8845e', '#8a6444'];
const scripts = [];
for (const [i, f] of [...archers, ...allies, ...boltArchers, ...fireShields].entries()) {
  const look = LOOK_OF(SKIN[i % 4], ['#3a6a8a', '#4a3a1e', '#2e7a3a', '#5a4a2a'][i % 4], ['#2a1c14', '#3e2a1a', '#1e1814'][i % 3], '#2a1c14');
  if (!f.userData.actingFace) { replacePaintedFace(f, look, IF.paintedFace); f.userData.actingFace = look; }
  if (auditFaceDesign(look).length) console.warn('face design', f.name, auditFaceDesign(look));
}
for (const [i, f] of [...jins, ...bogs, ...riders].entries()) {
  const look = LOOK_OF(SKIN[i % 4], '#3a5a2a', ['#241c16', '#3a2416', '#1e1410'][i % 3], i % 3 ? '#2a1c14' : undefined);
  if (!f.userData.actingFace) { replacePaintedFace(f, look, IF.paintedFace); f.userData.actingFace = look; }
}
// the masked casters keep their bone masks and glowing eyes: no acting face on them (the one exception the user's word allows)

const horses = ['chestnut', 'creamy', 'gray', 'brown', 'white'].map((coat, i) => R.createRideHorse({ name: `horse${i}`, coat, size: 1.42 }));
for (const h of horses) { h.visible = false; scene.add(h); }
const mounts = riders.map((rider, i) => R.createMount(horses[i], rider, q => { const { x, z, yaw, ...rest } = q; D.act(rider, { x: x ?? 0, z: z ?? 0, yaw: yaw ?? 0, phase: 0, stride: 0 }, NOW, rest); }));

// every full figure of the film (the horses are drawn with their mounts)
const PEOPLE = [galen, balin, tusker, ...archers, ...allies, ...jins, ...riders, ...boltArchers, ...fireShields, ...shamans, witch, witchF, ...bogs];
const HORSE_LIST = [...horses];
const peopleByName = Object.fromEntries(PEOPLE.map(f => [f.name, f]));

// ------------------------------------------------------------------ the crowds: copies, never what a viewer reads
const templateOf = (make, armIt) => { const f = make(); return f; };
async function crowdTemplate(make, armIt) { const f = make(); if (armIt) await armIt(f); return f; }
const chuAxe = await crowdTemplate(() => RC.bogWarrior(0, { weapon: 'axe' }), f => arm(f, 'R', 'iron_axe', 1.05, .09));
const chuSword = await crowdTemplate(() => RC.bogWarrior(1, { weapon: 'sword' }), f => arm(f, 'R', 'iron_sword', 1.0));
board(chuSword);
const qiBoard = await crowdTemplate(() => RC.allianceSoldier(0, 'qi'), async f => { await arm(f, 'R', 'iron_sword', 1.0); board(f); });
const jinAxe = await crowdTemplate(() => RC.jinAxeman(0), f => arm(f, 'R', 'iron_axe', 1.05));
const archTpl = await crowdTemplate(() => RC.allianceArcher(0), f => { f.userData.arch = AR.createArcher(f, { hand: 'L', pose: q => poseQ(f, q) }); });
for (const tpl of [chuAxe, chuSword, qiBoard, jinAxe, archTpl]) tpl.updateMatrixWorld(true);

const armies = {};
const armyOf = (key, figures, n, extra = {}) => {
  const { army, meshes, templates } = SF_createSurfacedArmy(key, figures, n, extra);
  armies[key] = army; return army;
};
// (createSurfacedArmy is imported below as a name of its own: the module is used as SF)
import * as SF from '../../../cineFigureSurface.js';
import { createModelArmy } from '../../../cineArmy.js';
function SF_createSurfacedArmy(key, figures, n, extra) {
  const r = SF.createSurfacedArmy(scene, createModelArmy, { n, figures, expressions: ['shock', 'pain'], ...extra });
  return r;
}
armyOf('chu', [() => chuAxe, () => chuSword], 48, { kind: 'foot', weapon: 'axe' });
armyOf('qi', [() => qiBoard], 28, { kind: 'foot', weapon: 'sword' });
armyOf('jin', [() => jinAxe], 18, { kind: 'foot', weapon: 'axe' });
armyOf('arch', [() => archTpl], 36, { kind: 'foot', weapon: 'bow' });

// ------------------------------------------------------------------ the acting helpers
let NOW = 0;
/** How a figure is posed: the director's own act (a walker sample and a pose). */
function poseFig(fig, w, t, q) { return D.act(fig, w, t, q); }
/** createArcher's pose callback: a full pose with the body's place in it. */
function poseQ(fig, q) { return D.act(fig, { x: q.x ?? fig.position.x, z: q.z ?? fig.position.z, yaw: q.yaw ?? fig.rotation.y, phase: q.phase ?? 0, stride: q.stride ?? 0 }, NOW, q); }
const P = A.POSES;
const idleFor = (seed, base, kinds = ['shiftFoot', 'glance', 'chinUp']) => A.idle(seed, { base, kinds, period: 1.05, energy: .9 });
function stand(fig, x, z, yaw, t, q = P.heroStand) {
  const r = A.resolve(fig, { x, z, yaw, y: G(x, z) }, q);
  D.act(fig, { x: r.x, z: r.z, yaw: r.yaw, phase: 0, stride: 0 }, t, r.q);
  return r;
}
function run(fig, x, z, yaw, t, speed = 5.8, seed = 1, q = null) {
  const w = { x, z, yaw, phase: seed * 2.4 + t * speed * 1.25, stride: clamp(speed / 6, 0, 1), run: 1 };
  D.act(fig, w, t, q ?? A.runStyle(w, { carry: 'board', weight: .6 + .1 * (seed % 3) }));
}
function put(fig, p, t) {
  const r = A.resolve(fig, { x: p.x, z: p.z, yaw: p.yaw ?? fig.rotation.y, y: p.y ?? G(p.x, p.z) }, p);
  D.act(fig, { x: r.x, z: r.z, yaw: r.yaw, phase: 0, stride: 0 }, t, r.q);
}

// ------------------------------------------------------------------ the attack act (C1: two figures of the witch, the planted staff)
let ATK = null;
function makeAttack() {
  ATK = createAttack(
    { witch, thrower: witchF, archers: boltArchers, shields: fireShields },
    { GY: G0, pose: (fig, w, t, q) => D.act(fig, w, t, q), at: T.staff, root: scene, frames: ATTACK_FRAMES,
      places: { bolt: PLACES.bolt, fire: PLACES.fire, witch: [PLACES.witch[0], PLACES.witch[1], G0], thrower: PLACES.witch } });
  return ATK;
}

// ------------------------------------------------------------------ the two close fights (the sword-fight test's own moves and lenses)
/**
 * The test's fight is played on its own ground. A transform (a turn and a move) puts it on the breach: the figures
 * are posed through it and every lens of the test is passed through it, so the blows, the contacts and the framing are
 * the test's own; only their place in the world changes.
 */
function fightAt(bal, rae, target, th) {
  const box = { xf: null };
  const mv = createMoves({ balin: bal, raider: rae }, { GY: G0, pose: (fig, w, t, q) => {
    const xf = box.xf;
    if (!xf) { D.act(fig, w, t, q); return; }
    const [x, z] = xf.p(w.x, w.z);
    D.act(fig, { x, z, yaw: xf.yaw(w.yaw), phase: w.phase ?? 0, stride: w.stride ?? 0 }, t, q);
  } });
  mv.xfBox = box;
  mv.setOrigin = sceneTime => {
    const p = mv.marks.whereA(sceneTime), c = Math.cos(th), s = Math.sin(th);
    box.xf = { p: (x, z) => [target[0] + (x - p.x) * c + (z - p.z) * s, target[1] - (x - p.x) * s + (z - p.z) * c], yaw: y => y + th };
    box.xf.v = q => { const [x, z] = box.xf.p(q.x, q.z); return v(x, q.y, z); };
    mv.xf = box.xf;
  };
  mv.worldCam = (name, sceneTime) => (t, k) => {
    const s = sceneTime(t), c = mv.cams[name](s, k), xf = box.xf;
    const out = { ...c, pos: xf ? xf.v(c.pos) : c.pos, look: xf ? xf.v(c.look) : c.look };
    if (c.lens?.focus?.isVector3 && xf) out.lens = { ...c.lens, focus: xf.v(c.lens.focus) };
    return out;
  };
  return mv;
}

// ------------------------------------------------------------------ arrows: a range shot on its own arc, ending IN what it hits
function arrowMesh(opts = {}) { const m = AR.makeWarArrow(opts); m.visible = false; scene.add(m); return m; }
function flightOf(to, hit, { from = null, speed = 50, up = null, t0 = null } = {}) {
  const tv = v(...to), start = from ? v(...from) : v(tv.x - 22, tv.y + 24, tv.z + 4);
  return AR.flightArc({ from: start, to: tv, release: t0 ?? hit - 2.4, time: (hit - (t0 ?? hit - 2.4)), speed });
}
const ARROWS = [];
function makeArrow(o) { const a = arrowMesh(o.mesh); ARROWS.push(a); return a; }
function placeArrowMesh(m, f, s) { const e = f.at(s); m.visible = e.on || e.done; if (m.visible) { m.position.copy(e.pos); m.quaternion.setFromUnitVectors(v(0, 0, 1), e.dir.clone().negate()); } return e; }

// ------------------------------------------------------------------ dust and sparks
const dust = createDustInstanced(scene, { color: 0xc9b48a, max: 420, life: .8, opacity: .5 });

// ------------------------------------------------------------------ the faces (FACIAL_ACTING.md; one script for the film)
let script = null;
const CHU_LINE = v(-20, G0 + 1.8, 4), SKY_W = v(-25, G0 + 30, 0), FIRE_AT = v(8.1, G0 + 1.2, 19.2);
const STRAIN = { lidU: .45, lidL: .35, browY: -.6, browTilt: 18, mouthOpen: .3, mouthW: 2.2, smile: -.5, teeth: 1, headPitch: -.04 };

// ------------------------------------------------------------------ the director and the two acts (built after the cast)
const D = await createDirector({ story: STORY, stage, cast: [...PEOPLE], audioDir: null });

// the attack act's own figures are posed by its own director; its faces are the script's
ATK = makeAttack();
for (const [name, fig] of Object.entries(ATK.faceCast)) { if (!fig.userData.actingFace) fig.userData.actingFace = true; }

// the two sword-fight acts: the pair's own moves, translated and turned onto the breach
const DUEL = fightAt(ally7, bogs[7], PLACES.duel, -30 * D2R);
const BOARD = fightAt(balin, bogs[1], PLACES.board, -45 * D2R);
// the pair behind the board fight, soft (Ally 2 and Bog 12)
const BEHIND = fightAt(ally2, bogs[12], PLACES.behind, -50 * D2R);
DUEL.setOrigin(6.267); BOARD.setOrigin(11.2); BEHIND.setOrigin(11.2);

const FIGHTS = {
  duel: { mv: DUEL, from: [6.267, 6.833, 7.333, 7.733, 8.367, 8.867], shot: ['duel', 'duel1', 'duel5', 'duel6', 'duel7'], cam: ['clashA', 'clashB', 'apart', 'bind', 'off'],
    later: [{ film: 56.933, scene: 21.533, shot: 'duel2', cam: 'duck5' }, { film: 57.567, scene: 22.17, shot: 'duel3', cam: 'cut5' }], fin: 'duel4', finScene: null, act: 'duel' },
  board: { mv: BOARD, from: [11.2, 12.0, 12.53, 13.07, 13.53], shot: ['board', 'board2', 'board3', 'board4', 'board5'], cam: ['block', 'lean', 'sweep', 'bash', 'kick'], act: 'shield' },
};
DUEL.finScene = DUEL.times.T_CUT + F;

// ------------------------------------------------------------------ sound
async function soundtrack() {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * DURATION), SR), E = createEpicSound(ctx, { seed: 113 });
  E.wind(0, DURATION, { gain: .035 });
  E.strings(0, T.staff, ['D3', 'A3', 'F4'], { gain: .03 });
  E.strings(T.staff, T.galen - T.staff, ['Bb2', 'F3', 'D4'], { gain: .034, trem: .15 });
  E.strings(T.galen, T.march - T.galen, ['C3', 'G3', 'Eb4'], { gain: .034 });
  E.strings(T.march, T.horse - T.march, ['D3', 'A3', 'D4'], { gain: .032 });
  E.strings(T.horse, T.pour - T.horse, ['C3', 'G3', 'C4'], { gain: .036, trem: .1 });
  E.strings(T.pour, DURATION, ['D3', 'A3', 'F4'], { gain: .03 });
  E.warDrum(T.shamans - .6, { gain: .35 }); E.warDrum(T.shamans + .2, { gain: .28 });
  for (const i of [0, 1, 2, 3, 4]) { E.bowRelease(T.shamans + (16 + [0, 3, 7, 10, 18][i]) * F, { gain: .22 }); E.arrowBy(T.shamans + (18 + [0, 3, 7, 10, 18][i]) * F, { gain: .1 }); }
  for (const f of [17, 21, 27, 31, 38]) E.arrowHit(T.glowhit + f * F, 'wood', { gain: .2 });
  E.riser(T.staff, 1.2, { gain: .18 }); E.explosionBass(T.staff + 30 * F, { gain: .5 });
  E.explosionBass(T.strike + 30 * F, { gain: .7 }); E.timpani(T.strike + 30 * F, 'D1', { gain: .3 });
  E.swish(T.throw + 19 * F, { gain: .2 }); E.fire(T.follow + .4, 3.2, { gain: .22 });
  E.explosionBass(T.follow + 26 * F, { gain: .75 }); E.bodyHit(T.landing, { gain: .5 });
  E.grunt(filmAt(0) + T.galen + 12 * F - .1, { gain: .16, vowel: 'a', len: .4 });
  E.grunt(T.galen + 31 * F - .1, { gain: .16, pitch: 1.05, vowel: 'o', len: .32 });
  for (let t = T.galen + .2; t < T.thin; t += 1.9) { E.volley(t, 12, { gain: .07 }); E.arrowRain(t + 1.1, 1.2, 8, { gain: .06 }); }
  for (const f of [2, 5, 8, 11, 13]) E.bowRelease(T.loose + f * F, { gain: .2 });
  E.bowRelease(T.draw + 32 * F, { gain: .26 });
  E.arrowHit(T.hit2 + 3 * F, 'flesh', { gain: .4 }); E.bodyHit(T.hit2 + 3 * F, { gain: .25 });
  E.arrowRain(T.sky, .8, 6, { gain: .16 }); E.arrowRain(T.land, 1.5, 10, { gain: .12 });
  for (const f of [5, 10, 16, 22]) E.arrowHit(T.land + f * F, 'earth', { gain: .14 });
  E.march(T.march, T.files, { gain: .18 }); E.warHorn(T.files + 1.2, 2.4, 'D2', { gain: .22 });
  E.gallop(T.horse + .4, T.above, { gain: .3 }); E.gallop(T.above, T.atlens, { gain: .3 }); E.gallop(T.atlens, T.into, { gain: .32 });
  E.roar(T.into + .35, { gain: .35 });
  for (const [t, w] of [[T.into + .4, 3], [T.saddle + .3, 3], [T.bowled + .4, 3]]) { E.swish(t - .12, { gain: .25 }); E.bodyHit(t, { gain: .4 }); E.warDrum(t, { gain: .3, pitch: .8 }); }
  E.bodyFall(T.bowled + .5, { gain: .35 });
  E.warHorn(T.through + .2, 2.4, 'D2', { gain: .26 }); E.gallop(T.pour, T.runin, { gain: .2 });
  E.march(T.runin, T.grass, { gain: .16 });
  E.swordClash(T.grass + 14 * F, { gain: .4 }); E.bodyFall(T.grass + 50 * F, { gain: .5 }); E.bodyHit(T.grass + 46 * F, { gain: .45 }); E.swish(T.grass + 45 * F, { gain: .2 });
  for (const sc of [DUEL, BOARD]) for (const b of sc.blows) { if (b.kind === 'kick') { E.bodyHit(b.at, { gain: .5 }); continue; } if (b.kind === 'bash') { E.shieldHit(b.at, { gain: .4 }); continue; } E.swish(b.at - .1, { gain: .18 }); if (b.on === 'blade') E.swordClash(b.at, { gain: .4 }); else if (b.on === 'board') E.shieldHit(b.at, { gain: .45 }); else if (b.on === 'body') { E.bodyHit(b.at, { gain: .4 }); E.grunt(b.at + .03, { gain: .12, vowel: 'a', len: .2 }); } }
  E.bodyFall(DUEL.times.T_DOWN, { gain: .55 }); E.bodyFall(BOARD.times.T_KICKED, { gain: .55 });
  for (const s of CUT) if (s.id === 'split') E.roar(s.at + .2, { gain: .4 });
  E.roar(T.split + .3, { gain: .4 });
  E.timpani(T.last + 1.2, 'D2', { gain: .22 });
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

// ================================================================== the arrows in the air
const NEGZ = v(0, 0, -1);
const EAST = -PI / 2, WEST = PI / 2;
const yawTo = (x0, z0, x1, z1) => Math.atan2(-(x1 - x0), -(z1 - z0));
const GLOW = Array.from({ length: 20 }, () => { const m = AR.makeWarArrow({ length: 1.0, shaft: '#a47cff', head: '#e4d4ff', fletch: '#f04cff', thick: .034, glow: 2.6 }); m.visible = false; scene.add(m); return m; });
const WOOD = Array.from({ length: 20 }, () => { const m = AR.makeWarArrow({ length: 1.0, shaft: '#c89a58', head: '#e6e9ee', fletch: '#f4efe2', thick: .034 }); m.visible = false; scene.add(m); return m; });
const arcs = new Map();
function arcFor(key, from, to, t0, t1) {
  let a = arcs.get(key);
  if (!a) { a = AR.flightArc({ from, to, release: t0, time: t1 - t0 }); arcs.set(key, a); }
  return a;
}
/** An arrow on its own arc, and where it stands when it has arrived (a point, or what it went into). */
function showArrow(mesh, key, from, to, t0, t1, t, { rest = null } = {}) {
  const a = arcFor(key, from, to, t0, t1), e = a.at(t);
  if (t >= t1) { mesh.visible = true; mesh.position.copy(rest ?? v(...to)); if (rest) mesh.quaternion.copy(rest.q ?? new THREE.Quaternion()); else mesh.quaternion.setFromUnitVectors(NEGZ, a.at(t1 - 1e-4).dir); return null; }
  if (t >= t0) { mesh.visible = true; mesh.position.copy(e.pos); mesh.quaternion.setFromUnitVectors(NEGZ, e.dir); return e; }
  mesh.visible = false; return null;
}
function hideArrows() { for (const m of [...GLOW, ...WOOD]) m.visible = false; }
const stuck = (fig, part, offset = [0, 0, 0], q = null) => { fig.updateMatrixWorld(true); const p = fig[part].localToWorld(v(...offset)); return Object.assign(p, { q }); };

// ================================================================== the crowd band behind the few
function band(ids, t, n, { guard = 0, draw = 0, yaw = null, template = null } = {}) {
  const out = [], per = Math.max(1, Math.ceil(n / Math.max(1, ids.length)));
  for (const id of ids) {
    const u = UNIT[id], [x, z] = simAt(id, SIM_T(B(t))), [x0, z0] = simAt(id, SIM_T(B(t - .12))), [x1, z1] = simAt(id, SIM_T(B(t) + .12));
    const vx = (x1 - x0) / .24, vz = (z1 - z0) / .24, sp = Math.hypot(vx, vz);
    const fyaw = sp > .4 ? Math.atan2(-vx, -vz) : (yaw ?? u.facing);
    const cols = Math.max(1, Math.round(Math.sqrt(per))), rows = Math.ceil(per / cols);
    for (let i = 0; i < per; i++) {
      const r = Math.floor(i / cols), c = i % cols;
      const ox = (c - (cols - 1) / 2) * 1.5 + (hash(i + n, 1) - .5) * .5, oz = (r - (rows - 1) / 2) * 1.6 + (hash(i + n, 2) - .5) * .5;
      out.push({ x: x + ox, z: z + oz, yaw: fyaw + (hash(i, 3) - .5) * .2, phase: hash(i, 4) * 6.28 + B(t) * sp * 2.1, stride: clamp(sp / 6), speed: sp,
        guard, draw, dead: 0, ...(template ? { template: template(i) } : {}) });
    }
  }
  return out;
}
function drawArmy(key, list) { const a = armies[key]; if (!a) return; if (list?.length) a.draw(list); else a.hide(); }
function drawAll(t, { chu = true, qi = true, jin = true, arch = true } = {}) {
  drawArmy('chu', chu ? band(['ei1', 'ei2', 'ei2r', 'ei3', 'ei3r', 'ei4'], t, 48, { template: i => i % 2 }) : null);
  drawArmy('qi', qi ? band(['fs1', 'fi1', 'fs3', 'fi2'], t, 20) : null);
  drawArmy('jin', jin ? band(['fi2'], t, 10) : null);
  drawArmy('arch', arch ? band(['fa1', 'fa2', 'fa3'], t, 30, { draw: .3 }) : null);
}
function fleeStates(ids, t, n) {
  const out = [], per = Math.max(1, Math.ceil(n / ids.length)), t0 = T.split - .4;
  for (const id of ids) {
    const u = UNIT[id], [x, z] = simAt(id, SIM_T(B(T.split) - .02));
    for (let i = 0; i < per; i++) {
      const back = (t - t0) * (4.8 + 1.4 * hash(i, 5)), side = (hash(i, 6) - .5) * 26;
      out.push({ x: x - back * (.9 + .1 * hash(i, 7)) + side * .25, z: z + side * .6, yaw: Math.atan2(back, -side * .6), phase: hash(i, 8) * 6.28 + t * 9, stride: .95, speed: 5.5, dead: 0,
        ...(hash(i, 9) < .3 ? { headYaw: 1.1 } : {}), ...(hash(i, 10) < .3 ? { drop: { x: x - 1, z: z + 1, yaw: hash(i, 11) * 6.28, u: 1 } } : {}) });
    }
  }
  return out;
}

// ================================================================== the lenses
const CAM = {};
CAM.open = t => CS.flight([
  { t: T.open, pos: [16.8, G0 - 2.1, -3], look: [10.4, G0 - 2.5, 3], fov: 46, roll: 16 },
  { t: T.open + .8, pos: [17.6, G0 - .8, 13], look: [9.5, G0 - 2.4, 20], fov: 46, roll: 12 },
  { t: T.open + 1.45, pos: [27, G0 + 8, 22], look: [3, G0 - 3, 15], fov: 44, roll: 4 },
  { t: T.open + 2.1, pos: [56, G0 + 30, 4], look: [-10, G0 - 3, 2], fov: 40, roll: 0 },
  { t: T.open + 2.75, pos: [78, G0 + 28, 0], look: [-20, G0 - 3, 0], fov: 40, roll: -1 },
])(t);
CAM.shamans = (t, k) => ({ pos: v(-54.4 - .3 * (t - T.shamans), 2.05 + G0 - G0, -19.9 + .15 * (t - T.shamans)), look: v(-61.4, 3.6 + G0, -25.6), fov: 47, roll: 11 * D2R });
CAM.arc = t => {
  const a = arcFor('shaman1', [SHAMAN_MARK[1][0], DECK + 1.4, SHAMAN_MARK[1][1]], [RANK.shields[1][0], G0 + 1.3, RANK.shields[1][1]], T.shamans + 19 / 30, T.glowhit + 21 / 30);
  const e = a.at(Math.max(T.arc, Math.min(t, T.arc + 1.49))), k = t - T.arc;
  const vh = v(e.vel.x, 0, e.vel.z).normalize(), sd = v(-vh.z, 0, vh.x);
  return { pos: e.pos.clone().addScaledVector(vh, -3).addScaledVector(sd, 3.2).add(v(0, .8 - .3 * k, 0)), look: e.pos.clone().addScaledVector(vh, 5).add(v(0, -.9 - 1.2 * k, 0)), fov: 50, roll: -4.6 * D2R };
};
CAM.glowhit = (t, k) => ({ pos: v(1.6 + .35 * k, .95 + G0, 6.7), look: v(9.4, 1.3 + G0, 7.6), fov: 44, roll: 2.3 * D2R });
CAM.behind = (t, k) => ({ pos: v(5.9 + .1 * (t - T.behind), 1.25 + G0, 14.6 - .1 * (t - T.behind)), look: v(9.6, 1.3 + G0, 10.4), fov: 44, roll: 2 * D2R });
CAM.galen = (t, k) => ({ pos: v(6.3 + .1 * (t - T.galen), .85 + G0, 16.3), look: v(10.5, 1.85 + G0, 12.4), fov: 42, roll: -3.4 * D2R });
CAM.loose = (t, k) => ({ pos: v(5.06, 1.25 + G0, 15.77 - .3 * (t - T.loose)), look: v(11.5, 1.3 + G0, 5.41), fov: 42 });
CAM.draw = (t, k) => { const s = lerp(1.25, 1, k); return { pos: v(12.24 - 3.3 * s, 1.6 + G0 + .4 * s, 6.61 + 2.3 * s), look: v(11.99, 1.6 + G0, 6.61), fov: 34 }; };
CAM.slow = (t, k) => ({ pos: v(lerp(6.25, 2.5, k), 2.2 + G0, lerp(12.75, 15.5, k)), look: v(lerp(11.0, 9.3, k), lerp(1.62 + G0, 3.6 + G0, k), lerp(9.25, 6.9, k)), fov: lerp(40, 48, k) });
CAM.up = (t, k) => {
  const a = heroShotArc(1); if (!a) return { pos: v(14.6, 2.4 + G0, 13.8), look: v(2, 14 + G0, 4), fov: 44 };
  const e = a.at(t), ahead = a.at(Math.min(a.hit, t + .2));
  const target = (ahead ?? e).pos.clone().add(v(0, 1, 0));
  return { pos: v(14.6, 2.4 + G0, 13.8), look: target, fov: lerp(44, 50, k) };
};
CAM.hit2 = (t, k) => { const hit = T.hit2 + 3 * F, dn = clamp((t - hit) / (11 * F)) * .42, u = t - T.hit2; return { pos: v(-14.9 - .14 * u, 1.45 + G0 - dn, 5.09 + .06 * u), look: v(-17.93, 1.36 + G0 - .8 * dn, 5.94), fov: 40 }; };
CAM.sky = (t, k) => ({ pos: v(-6 + .8 * k, 1.1 + G0, -14), look: v(-9 + 1.2 * k, 9.5 + G0 - 3 * k, 6), fov: 52 });
CAM.land = (t, k) => ({ pos: v(-10.6 - .3 * (t - T.land), 1.2 + G0, 2.1 + .08 * (t - T.land)), look: v(-18.5, 1.15 + G0, 8.2), fov: 54 });
CAM.volleys = (t, k) => ({ pos: v(6.9 - .25 * (t - T.volleys), 1.3 + G0, -1.3), look: v(10.9, 1.4 + G0, 9.5), fov: 34 });
CAM.thin = CS.turningWide({ at: T.thin, len: 81 / 30, centre: [14, G0, 2], az: [50, 76], r: [72, 66], h: [27, 25], fov: 38, roll: [-2, 2], drift: [-6, 0] });
CAM.march = t => { const [cx, cz] = simAt('fi1', SIM_T(B(t))); return { pos: v(cx - 8.2, .6 + G0, cz + 1.5), look: v(cx - 3.0, 1.2 + G0, cz + .6), fov: 50 }; };
CAM.files = (t, k) => { const [cx, cz] = simAt('fi2', SIM_T(B(t))); return { pos: v(cx - 7.6, .75 + G0 + .5 * k, cz - 1.6), look: v(cx - 2.2, 1.15 + G0, cz + .2), fov: lerp(50, 54, k) }; };
CAM.horse = (t, k) => ({ pos: v(lerp(16.5, 11.0, k), 2.15 + G0, -9.4), look: v(lerp(23.7, 18.2, k), 1.55 + G0, -3.1), fov: 46 });
CAM.above = CS.overTheMass(tt => { const [ax, az] = simAt('fc1', SIM_T(B(tt))); return { x: ax, z: az, dir: [-1, 0] }; }, { at: T.above, len: 30 / 30, back: [34, 28], up: [42, 40], side: [2, 0], ahead: [16, 22], ground: G0 });
CAM.atlens = (t, k) => { const [ax, az] = simAt('fc1', SIM_T(B(t))); return { pos: v(lerp(ax + 13, ax - 3.5, k), .65 + G0, az - 2.3), look: v(ax, 1.5 + G0, az), fov: 46 }; };
CAM.into = (t, k) => ({ pos: v(-11.7 - .5 * k, 1.7 + G0, -11.3), look: v(-19.0, 2.35 + G0, -9.0), fov: 48 });
CAM.saddle = (t, k) => ({ pos: v(-12.1 - .4 * k, 1.75 + G0, -17.4), look: v(-17.9, 2.6 + G0, -12.0), fov: 48 });
CAM.bowled = (t, k) => ({ pos: v(-14.3 - .4 * k, 1.1 + G0, 8.6), look: v(-21.2, 1.95 + G0, 4.9), fov: 56 });
CAM.through = (t, k) => ({ pos: v(-47.5 + 4.7 * k, 1.0 + G0, -11.2 + .9 * k), look: v(-42.3 + .8 * k, 2.0 + G0 + .5 * k, -3.9), fov: 45, roll: -2.3 * D2R });
CAM.pour = CS.turningWide({ at: T.pour, len: 81 / 30, centre: [-10, G0, 0], az: [62, 78], r: [74, 68], h: [27, 25], fov: 38, roll: [2, -2], drift: [-8, 0] });
CAM.runin = t => { const [cx, cz] = simAt('fi1', SIM_T(B(t))); return { pos: v(cx - 9.0, .7 + G0, cz + 1.2), look: v(cx - 3.4, 1.1 + G0, cz + .2), fov: 50, roll: .04 }; };
CAM.grass = (t, k) => ({ pos: v(-5.0 - .25 * (t - T.grass), .6 + G0, 13.3 - .2 * (t - T.grass)), look: v(-11.4, 1.1 + G0, 8.1), fov: 46 });
CAM.runners = (t, k) => { const [cx, cz] = simAt('fi1', SIM_T(B(t))); return { pos: v(cx - 8.6, 1.1 + G0, cz + 1.4), look: v(cx - 4.4, 1.62 + G0, cz + .3), fov: 44 }; };
CAM.split = CS.turningWide({ at: T.split, len: 81 / 30, centre: [-30, G0, 0], az: [97, 83], r: [60, 55], h: [27, 24], fov: 40, roll: [-2, 2], drift: [-8, 0] });
CAM.last = (t, k) => {
  const fp = BOARD.marks.fall(T.last + 2), [vx, vz] = BOARD.xf.p(fp.x, fp.z), V = v(vx, G0, vz), B0 = v(-21.9, G0, -4.8), u = V.clone().sub(B0).setY(0).normalize(), p = v(-u.z, 0, u.x);
  return { pos: V.clone().addScaledVector(u, 3.4 - .25 * (t - T.last)).addScaledVector(p, -1.1).add(v(0, .9, 0)), look: B0.clone().add(v(0, 1.45, 0)), fov: 36, roll: 2.9 * D2R };
};

// ================================================================== the staging, shot by shot
const SHAMAN_MARK = [[-61.2, -27.6], [-62.3, -25.9], [-61.0, -24.1], [-62.4, -22.5], [-60.6, -29.6]];
const SHAMAN_REL = [16, 19, 23, 26, 34];
const SHAMAN_TARGET = [[9.18, 4.2], [9.22, 6.6], [9.19, 9.0], [9.22, 11.4], [6.9, 6.0]];
const SHAMAN_HIT = [17, 21, 27, 31, 38];
const HERO_MARK = { 0: RANK.kneeling[0], 1: RANK.kneeling[1], 2: RANK.kneeling[2], 3: RANK.kneeling[3], 4: RANK.standing[0], 5: RANK.standing[1], 6: RANK.standing[2], 7: RANK.standing[3] };
const bowOf = f => { if (!f.userData.nock) { const m = AR.makeWarArrow({ length: 1.0, shaft: '#a47cff', head: '#e4d4ff', fletch: '#f04cff', thick: .034, glow: 2.6 }); m.visible = false; scene.add(m); f.userData.nock = m; } return f.userData.nock; };
function drawBow(f, x, z, y, yaw, t, rel, aimAt, { drawFrom = -.75, drawLen = .55 } = {}) {
  const d = clamp((t - (rel + drawFrom)) / drawLen), after = t >= rel ? t - rel : null;
  if (f.userData.nock) f.userData.nock.visible = after === null;
  const aim = aimAt.clone().sub(v(x, y + 1.4, z)).normalize();
  f.userData.arch.apply({ x, z, y, yaw, phase: 0, stride: 0 }, { raise: 1, draw: d, after, mesh: bowOf(f), arrow: after === null ? 'string' : undefined, aim });
  return { d, after };
}
function heroShotArc(i) {
  const key = `hero${i}`;
  if (!arcs.has(key)) return null;
  return arcs.get(key);
}
// the hero rank's arrows: five real shots from the standing and kneeling files, on their own arcs to Chu's front
const HERO_SHOTS = [
  { fig: () => archers[5], from: RANK.standing[1], rel: T.draw + 32 * F, hit: T.hit2 + 3 * F, to: [-18.16, G0 + 1.25, 6.6] },
  { fig: () => archers[1], from: RANK.kneeling[1], rel: T.loose + 2 * F, hit: T.loose + 2.4, to: [-18.4, G0, 4.4] },
  { fig: () => archers[2], from: RANK.kneeling[1], rel: T.loose + 5 * F, hit: T.loose + 2.4, to: [-18.2, G0, 8.6] },
  { fig: () => archers[7], from: RANK.standing[3], rel: T.loose + 8 * F, hit: T.loose + 2.5, to: [-18.9, G0, 11.2] },
  { fig: () => archers[3], from: RANK.kneeling[3], rel: T.loose + 13 * F, hit: T.loose + 2.6, to: [-18.1, G0, 11.6] },
];
const HERO_ARC_FROM = [[12.2, G0 + 1.4, 6.61], [10.6, G0 + 1.4, 6.61], [10.6, G0 + 1.4, 8.98], [12.2, G0 + 1.4, 11.39], [10.66, G0 + 1.4, 11.38]];
HERO_SHOTS.forEach((s, i) => arcFor(`hero${i}`, HERO_ARC_FROM[i], s.to, s.rel, s.rel + (s.hit - s.rel)));
SHAMAN_REL.forEach((r, i) => arcFor(`shaman${i}`, [SHAMAN_MARK[i][0], DECK + 1.4, SHAMAN_MARK[i][1]], [SHAMAN_TARGET[i][0], G0 + 1.25, SHAMAN_TARGET[i][1]], T.shamans + r / 30, T.glowhit + SHAMAN_HIT[i] / 30));

const STAGE = {};
STAGE.open = t => { drawAll(t); };
STAGE.shamans = t => {
  const t0 = T.shamans;
  for (let i = 0; i < 5; i++) {
    const f = shamans[i], [x, z] = SHAMAN_MARK[i], rel = t0 + SHAMAN_REL[i] / 30;
    const aimAt = v(SHAMAN_TARGET[i][0], G0 + 1.3, SHAMAN_TARGET[i][1]);
    drawBow(f, x, z, DECK, yawTo(x, z, aimAt.x, aimAt.z), t, rel, aimAt, { drawFrom: -[.0, .6, .0, -.4, -.6][i] - .5, drawLen: .55 });
    f.visible = true;
    const hit = T.glowhit + SHAMAN_HIT[i] / 30;
    if (t >= rel) showArrow(GLOW[i], `shaman${i}`, [x, DECK + 1.4, z], [SHAMAN_TARGET[i][0], G0 + 1.25, SHAMAN_TARGET[i][1]], rel, hit, t);
  }
};
STAGE.arc = t => {
  for (let i = 0; i < 4; i++) {
    const a = arcFor(`shaman${i}`, [SHAMAN_MARK[i][0], DECK + 1.4, SHAMAN_MARK[i][1]], [SHAMAN_TARGET[i][0], G0 + 1.25, SHAMAN_TARGET[i][1]], T.shamans + SHAMAN_REL[i] / 30, T.glowhit + SHAMAN_HIT[i] / 30);
    const e = a.at(t); if (e.on) { GLOW[i].visible = true; GLOW[i].position.copy(e.pos); GLOW[i].quaternion.setFromUnitVectors(NEGZ, e.dir); }
  }
  drawAll(t, { chu: false, qi: true, jin: true, arch: true });
};
STAGE.glowhit = t => {
  const men = [[allies[3], RANK.shields[0], 17], [allies[4], RANK.shields[1], 21], [allies[5], RANK.shields[2], 27], [allies[6], RANK.shields[3], 31]];
  for (const [f, mark, fr] of men) {
    const hit = T.glowhit + fr * F, late = f === allies[6] ? clamp((t - (T.glowhit + 20 * F)) / (6 * F)) : 1;
    const up = { ...P.ready, armL: [lerp(.5, -2.55, late), -.15], elbowL: lerp(1.2, .22, late), twist: f === allies[5] ? -.28 : 0 };
    stand(f, mark[0], mark[1], EAST, t, up);
    if (t >= hit) { const p = stuck(f, 'handL', [0, .42, 0]); const n = GLOW[men.findIndex(m => m[0] === f)]; n.visible = true; n.position.copy(p); }
  }
  stand(archers[3], RANK.kneeling[3][0], RANK.kneeling[3][1], EAST, t, A.idle(33, { base: P.crouchReady, kinds: ['glance'], period: 1.1 })(t));
  drawAll(t, { chu: true, qi: false, arch: false });
  const g = arcFor('shaman4', [SHAMAN_MARK[4][0], DECK + 1.4, SHAMAN_MARK[4][1]], [SHAMAN_TARGET[4][0], G0 + 1.25, SHAMAN_TARGET[4][1]], T.shamans + 34 / 30, T.glowhit + 38 / 30).at(t);
  if (t >= T.glowhit + 38 * F) { const n = GLOW[4]; n.visible = true; n.position.set(SHAMAN_TARGET[4][0], G0 + .08, SHAMAN_TARGET[4][1]); }
};
STAGE.staff = t => { ATK.direct(t); };
STAGE.strike = t => { ATK.direct(t); };
STAGE.throw = t => { ATK.direct(t); planted.visible = true; };
STAGE.follow = t => { ATK.direct(t); };
STAGE.face = t => { ATK.direct(t); };
STAGE.landing = t => { ATK.direct(t); };
STAGE.behind = t => {
  const t0 = T.behind;
  stand(allies[5], RANK.shields[2][0], RANK.shields[2][1], EAST, t, { ...P.crouchReady, armL: [-2.4, -.1], elbowL: .3, twist: -.2 });
  const hit = t0 + 26 * F;
  if (t < hit) stand(allies[6], RANK.shields[3][0], RANK.shields[3][1], EAST + .5, t, { ...P.ready, armL: t > t0 + 20 * F ? [-2.2, -.1] : [.4, -.2], elbowL: .4 });
  else put(allies[6], fallen('behind6', allies[6], t0 + 26 * F, { x: RANK.shields[3][0], z: RANK.shields[3][1], yaw: EAST + .5 }, P.ready, [1, 0], 'knees')(t), t);
  stand(archers[2], RANK.kneeling[2][0], RANK.kneeling[2][1], EAST, t, A.idle(41, { base: P.crouchReady, kinds: ['glance'], period: 1.1 })(t));
  stand(archers[3], RANK.kneeling[3][0], RANK.kneeling[3][1], EAST, t, t < t0 + 31 * F ? P.crouchReady : { ...P.crouchReady, lean: -.2, headYaw: -.5 });
  stand(archers[7], RANK.standing[3][0], RANK.standing[3][1], EAST, t, t < t0 + 33 * F ? P.ready : { ...P.ready, lean: .2, headYaw: -.6 });
  // three glowing arrows come down across the frame: the ground before Ally 5, Ally 5's board, Ally 6's chest
  const arcs2 = [
    { key: 'b2ground', to: [RANK.shields[2][0] - 1.2, G0 + .05, RANK.shields[2][1] + .3], hit: t0 + 24 * F, mesh: GLOW[5] },
    { key: 'b2board', to: [RANK.shields[2][0], G0 + 1.55, RANK.shields[2][1]], hit: t0 + 25 * F, mesh: GLOW[6] },
    { key: 'b2chest', to: [RANK.shields[3][0], G0 + 1.25, RANK.shields[3][1]], hit: t0 + 26 * F, mesh: GLOW[7] },
  ];
  for (const q of arcs2) {
    const from = [q.to[0] - 20, q.to[1] + 22, q.to[2] + 4];
    showArrow(q.mesh, q.key, from, q.to, q.hit - 2.3, q.hit, t);
    if (t >= q.hit && q.key === 'b2chest') { const p = stuck(allies[6], 'chest', [-.1, .05, -.15]); q.mesh.position.copy(p); }
    if (t >= q.hit && q.key === 'b2board') { const p = stuck(allies[5], 'handL', [0, .42, 0]); q.mesh.position.copy(p); }
  }
  drawAll(t, { chu: true, qi: false, arch: true, jin: false });
};
STAGE.galen = t => {
  const t0 = T.galen;
  const up = A.pointArm(galen, P.commandRaise, [.2, 1, .1], { side: 'R', via: 'side' });
  const down = A.pointArm(galen, P.commandPoint, [.1, .02, 1], { side: 'R' });
  const act = A.act(galen, { base: P.commandSlouch, beats: [{ at: t0 + 14 * F, wind: P.commandDip, hit: up, hold: 15, settle: 4 }, { at: t0 + 33 * F, wind: up, hit: down, hold: 16, settle: 4 }] });
  stand(galen, PLACES.galen[0], PLACES.galen[1], WEST, t, act(t));
  for (const [f, i, rel] of [[archers[3], 3, 2], [archers[7], 7, 6], [archers[2], 2, 15]]) {
    const [x, z] = HERO_MARK[i];
    stand(f, x, z, WEST, t, { ...(i % 2 ? P.crouchReady : P.ready), headYaw: -.2 });
    drawBow(f, x, z, G0, WEST, t, t0 + 33 * F + rel * F, v(-20, G0 + 1.4, 4));
  }
  stand(allies[5], RANK.shields[2][0], RANK.shields[2][1], EAST, t, { ...P.crouchReady, armL: [-2.3, -.1], elbowL: .35 });
  drawAll(t, { chu: true, arch: false, qi: false });
};
STAGE.loose = t => {
  const t0 = T.loose;
  const five = [[archers[3], 3, 2], [archers[2], 2, 5], [archers[7], 7, 8], [archers[6], 6, 11], [allies[5], -1, 13]];
  for (const [f, i, rel] of five) {
    if (i < 0) { stand(f, RANK.shields[2][0], RANK.shields[2][1], EAST, t, { ...P.crouchReady, armL: [-2.2, -.1], elbowL: .35 }); continue; }
    const [x, z] = HERO_MARK[i];
    stand(f, x, z, WEST, t, i % 2 ? P.crouchReady : P.ready);
    drawBow(f, x, z, G0, WEST, t, t0 + rel * F, v(-18.4, G0 + 1.3, 10));
    if (t >= t0 + rel * F) showArrow(WOOD[five.findIndex(q => q[1] === i)], `loose${i}`, [x, G0 + 1.4, z], [-18.4 + i * .2, G0 + .05, 10 + i * .3], t0 + rel * F, t0 + rel * F + 2.1, t);
  }
  drawAll(t, { chu: true, qi: false, arch: true });
};
STAGE.draw = t => {
  const t0 = T.draw;
  stand(archers[5], RANK.standing[1][0], RANK.standing[1][1], WEST, t, P.ready);
  drawBow(archers[5], RANK.standing[1][0], RANK.standing[1][1], G0, WEST, t, t0 + 32 * F, v(-18.16, G0 + 1.25, 6.6), { drawFrom: -28 / 30, drawLen: 26 / 30 });
  stand(archers[1], RANK.kneeling[1][0], RANK.kneeling[1][1], WEST, t, P.crouchReady);
  drawBow(archers[1], RANK.kneeling[1][0], RANK.kneeling[1][1], G0, WEST, t, t0 + 40 * F, v(-18.4, G0, 4.4), { drawFrom: -20 / 30, drawLen: 24 / 30 });
  drawAll(t, { chu: true, qi: false, arch: true });
};
STAGE.slow = t => {
  const t0 = T.slow;
  const five = [[archers[5], 5, RANK.standing[1], 0], [archers[1], 1, RANK.kneeling[1], 24.60], [archers[0], 0, RANK.kneeling[0], 23.55], [archers[6], 6, RANK.standing[2], 23.05], [archers[3], 3, RANK.kneeling[3], 24.05]];
  for (const [f, i, mark, rel] of five) {
    const relT = rel ? rel : T.draw + 32 * F;
    stand(f, mark[0], mark[1], WEST, t, i % 2 ? P.crouchReady : P.ready);
    drawBow(f, mark[0], mark[1], G0, WEST, t, relT, v(-18.2, G0 + 1.3, 7), { drawFrom: -24 / 30, drawLen: 24 / 30 });
    if (t >= relT) { const a = arcFor(`slow${i}`, [mark[0], G0 + 1.4, mark[1]], [-18.2 + i * .3, G0 + .05, 7 + i * .4], relT, relT + 2.4); const e = a.at(t); if (e.on) { GLOW[8 + i].visible = true; GLOW[8 + i].position.copy(e.pos); GLOW[8 + i].quaternion.setFromUnitVectors(NEGZ, e.dir); } }
  }
  drawAll(t, { chu: true, qi: false, arch: true });
};
STAGE.up = t => {
  const a = arcFor('hero0', HERO_ARC_FROM[0], HERO_SHOTS[0].to, HERO_SHOTS[0].rel, HERO_SHOTS[0].hit);
  for (let i = 0; i < 5; i++) {
    const b = arcFor(`hero${i}`, HERO_ARC_FROM[i], HERO_SHOTS[i].to, HERO_SHOTS[i].rel, HERO_SHOTS[i].hit), e = b.at(t);
    if (e.on) { const m = GLOW[10 + i]; m.visible = true; m.position.copy(e.pos); m.quaternion.setFromUnitVectors(NEGZ, e.dir); }
  }
  drawAll(t, { chu: true, qi: false, arch: false });
};
STAGE.hit2 = t => {
  const t0 = T.hit2, hit = t0 + 3 * F;
  if (t < hit) stand(bogs[3], -18.16, 6.6, EAST + .6, t, P.ready);
  else put(bogs[3], fallen('hit2bog3', bogs[3], hit, { x: -18.16, z: 6.6, yaw: EAST + .6 }, P.ready, [-1, .2], 'knees')(t), t);
  stand(bogs[9], -19.06, 4.9, EAST + .3, t, { ...P.ready, headYaw: -.5, armL: [.2, -.3] });
  stand(bogs[11], -18.86, 8.3, EAST - .3, t, { ...P.ready, headYaw: .5 });
  stand(bogs[2], -16.65, 3.4, EAST, t, P.ready); stand(bogs[4], -16.68, 9.8, EAST, t, P.ready);
  // the arrow: out of the sky, 10 cm in the front of his chest, its shaft out past his right shoulder
  const to = [-18.16, G0 + 1.25, 6.6];
  showArrow(GLOW[14], 'hit2arrow', [to[0] - 24, to[1] + 28, to[2] - 3], to, hit - 2.4, hit, t);
  if (t >= hit) { const p = stuck(bogs[3], 'chest', [.2, .05, -.18]); GLOW[14].visible = true; GLOW[14].position.copy(p); GLOW[14].quaternion.setFromUnitVectors(NEGZ, v(Math.cos(.7), .7, -.2)); }
  drawAll(t, { chu: true, qi: false, arch: false });
};
STAGE.sky = t => {
  for (let i = 0; i < 8; i++) {
    const from = [-16 + i * 2.2, G0 + 34 + i, 4 + (i - 4) * 2], to = [-18.5 + (i - 4) * 2.2, G0 + .1, 6.6 + (i - 4) * 2];
    const a = arcFor(`sky${i}`, from, to, T.sky - 1.6 + i * .06, T.sky + .1 + i * .06), e = a.at(t);
    if (e.on) { const m = WOOD[15 + (i % 5)]; m.visible = true; m.position.copy(e.pos); m.quaternion.setFromUnitVectors(NEGZ, e.dir); }
  }
  drawAll(t, { chu: true, qi: false, arch: false });
};
STAGE.land = t => {
  const t0 = T.land;
  const men = [[bogs[2], -16.68, 3.4, 'chest', 8], [bogs[4], -16.68, 9.8, 'chest', 16], [bogs[9], -19.07, 4.9, 'board', 11], [bogs[11], -18.89, 8.3, 'board', 19]];
  for (const [f, x, z, where, fr] of men) {
    const hit = t0 + fr * F;
    if (where === 'board') stand(f, x, z, EAST, t, { ...P.ready, armL: [-2.45, -.1], elbowL: .3, headPitch: -.15 });
    else if (t < hit) stand(f, x, z, EAST, t, P.ready);
    else put(f, fallen(`land${f.name}`, f, hit, { x, z, yaw: EAST }, P.ready, [-1, 0], 'knees')(t), t);
    if (t >= hit) { const p = stuck(f, where === 'board' ? 'handL' : 'chest', where === 'board' ? [0, .42, 0] : [-.1, .05, -.15]); const m = GLOW[15 + men.findIndex(q => q[0] === f)]; m.visible = true; m.position.copy(p); }
  }
  put(bogs[3], fallen('hit2bog3', bogs[3], T.hit2 + 3 * F, { x: -18.16, z: 6.6, yaw: EAST + .6 }, P.ready, [-1, .2], 'knees')(t), t);
  drawAll(t, { chu: true, qi: false, arch: false });
};
STAGE.volleys = t => {
  const five = [[allies[3], RANK.shields[0]], [archers[0], RANK.kneeling[0]], [archers[4], RANK.standing[0]], [allies[4], RANK.shields[1]], [archers[1], RANK.kneeling[1]]];
  for (const [f, m] of five) {
    if (f.props.shield) stand(f, m[0], m[1], EAST, t, { ...P.ready, armL: [-2.2, -.1], elbowL: .35 });
    else { stand(f, m[0], m[1], WEST, t, P.crouchReady); drawBow(f, m[0], m[1], G0, WEST, t, T.volleys + (.55 + .1 * five.indexOf(five.find(q => q[0] === f))) * 1, v(-18.2, G0 + 1.2, 8)); }
  }
  drawAll(t, { chu: true, qi: false, arch: true });
};
STAGE.thin = t => { drawAll(t, { chu: true, qi: true, jin: true, arch: true }); };
const RUNNERS5 = [[allies[1], 0], [allies[2], -2.4], [ally0, -4.8], [balin, 2.4], [jins[0], 4.8]];
STAGE.march = t => {
  const [cx, cz] = simAt('fi1', SIM_T(B(t)));
  for (const [f, dz] of RUNNERS5) run(f, cx - 4 + dz * .1, cz + dz, WEST, t, 5.8, 3 + dz);
  drawAll(t, { chu: true, qi: false, jin: false, arch: true });
};
STAGE.files = t => {
  const [cx, cz] = simAt('fi2', SIM_T(B(t))), halt = clamp((t - T.files) / (24 * F));
  const five = [[tusker, 0], [jins[1], -2.4], [allies[7], -4.8], [allies[8], 2.4], [allies[9], 4.8]];
  for (const [f, dz] of five) {
    const x = cx - 3 + dz * .1, z = cz + dz, sp = 5.8 * (1 - halt);
    if (sp > .6) run(f, x, z, WEST, t, sp, 7 + dz); else stand(f, x, z, WEST, t, A.idle(11 + dz, { base: P.ready, kinds: ['shiftFoot', 'glance', 'chinUp'], period: 1.0 })(t));
  }
  drawAll(t, { chu: true, qi: false, jin: false, arch: true });
};
// ------------------------------------------------------------------ the wedge
const horsePaths = new Map();
function horsePath(i, t0, t1, x0, z0, x1, z1, { stop = false } = {}) {
  const key = `${i}:${t0.toFixed(2)}:${x0.toFixed(1)}:${z0.toFixed(1)}:${x1.toFixed(1)}:${z1.toFixed(1)}`;
  let p = horsePaths.get(key);
  if (!p) { p = R.ridePath([[t0 - .4, x0, z0, { stop: true }], [t0, x0, z0], [t1, x1, z1, ...(stop ? [{ stop: true }] : [])]], { groundAt: () => G0, horse: horses[i], size: 1.42, phase: i * 1.7, tempo: 1 + i * .02 }); horsePaths.set(key, p); }
  return p;
}
function mountPos(i, t) { const st = horsePath(i, T.horse, T.through + 2, 21.5 + i * 1.6, -4.8 + i * 1.3, -43 - i * 2, -3.9 + i * 1.1).at(t); return { x: st.x, z: st.z, st }; }
function showMounts(t, fn) { for (const h of HORSE_LIST) h.visible = true; for (let i = 0; i < 5; i++) { const p = fn(i, t); if (p) mounts[i].ride(p.st, { path: p.path }); } }
STAGE.horse = t => {
  const go = T.horse + .35;
  for (let i = 0; i < 5; i++) {
    const row = [0, 3, 4].includes(i) ? 0 : 1, x0 = [21.5, 25.5, 26.1, 21.7, 22.1][i], z0 = [-4.8, -3.6, -6.2, -2.4, .3][i];
    const path = R.ridePath([[T.horse - 1, x0, z0, { stop: true }], [go + i * .03, x0, z0], [go + 1.6, x0 - 12, z0 - .2], [go + 2.6, x0 - 26, z0 - .4]], { groundAt: () => G0, horse: horses[i], size: 1.42, phase: i * 1.9, tempo: 1 + i * .02 });
    mounts[i].ride(path.at(t), { path });
  }
  for (const h of HORSE_LIST) h.visible = true;
  drawAll(t, { chu: true, qi: true, jin: false, arch: false });
};
STAGE.above = t => {
  const [ax, az] = simAt('fc1', SIM_T(B(t))), OFF = [[0, 0], [1.9, 1.2], [-1.7, -1.4], [1.8, -1.2], [-1.9, 1.5]];
  for (let i = 0; i < 5; i++) {
    const path = R.ridePath([[t - .6, ax + OFF[i][0], az + OFF[i][1]], [t + .6, ax + OFF[i][0] - 1.6, az + OFF[i][1]]], { groundAt: () => G0, horse: horses[i], size: 1.42, phase: i * 1.7, tempo: 1 + i * .02 });
    mounts[i].ride(path.at(t), { path }); HORSE_LIST[i].visible = true;
  }
  drawAll(t, { chu: true, qi: false, jin: false, arch: false });
};
STAGE.atlens = t => {
  const [ax, az] = simAt('fc1', SIM_T(B(t))), OFF = [[0, 0], [1.9, 1.2], [-1.7, -1.4], [1.8, -1.2], [-1.9, 1.5]];
  for (let i = 0; i < 5; i++) {
    const path = R.ridePath([[t - .6, ax + OFF[i][0] + 1.6, az + OFF[i][1]], [t + .6, ax + OFF[i][0] - 1.6, az + OFF[i][1]]], { groundAt: () => G0, horse: horses[i], size: 1.42, phase: i * 1.7, tempo: 1 + i * .02 });
    mounts[i].ride(path.at(t), { path }); HORSE_LIST[i].visible = true;
  }
  drawAll(t, { chu: true, qi: true, jin: false, arch: false });
};
STAGE.into = t => {
  const hit = T.into + .6;
  stand(bogs[10], -18.1, -7.3, EAST + .2, t, t < hit ? { ...P.ready, armL: [-1.6, -.1], elbowL: .5 } : P.ready);
  if (t >= hit) put(bogs[10], fallen('into10', bogs[10], hit, { x: -18.1, z: -7.3, yaw: EAST + .2 }, { ...P.ready, armL: [-1.6, -.1] }, [-1, 0], 'back')(t), t);
  stand(bogs[17], -18.1, -5.8, EAST + .3, t, { ...P.ready, lean: -.3, twist: .3 });
  stand(bogs[15], -18.1, -10.8, EAST, t, { ...P.ready, armL: [-2, -.1] });
  stand(bogs[16], -18.1, -12.6, EAST, t, { ...P.ready, armL: [-2, -.1] });
  // the lead rides through the frame, his blade down
  const path = R.ridePath([[T.into - .4, -12, -7.3], [T.into + .4, -22, -7.3], [T.into + 1.2, -34, -7.3]], { groundAt: () => G0, horse: horses[0], size: 1.42 });
  mounts[0].ride(path.at(t), { path }); HORSE_LIST[0].visible = true;
  drawAll(t, { chu: true, qi: true, jin: false, arch: false });
};
STAGE.saddle = t => {
  const hit = T.saddle + .5;
  if (t < hit) stand(bogs[5], -18.1, -13.0, EAST, t, P.ready); else put(bogs[5], fallen('saddle5', bogs[5], hit, { x: -18.1, z: -13.0, yaw: EAST }, P.ready, [-1, .2], 'back')(t), t);
  stand(bogs[18], -18.0, -14.8, EAST, t, { ...P.ready, lean: -.2 }); stand(bogs[19], -17.9, -16.5, EAST, t, { ...P.ready, lean: .2 });
  const p1 = R.ridePath([[T.saddle - .4, -10, -13.0], [T.saddle + .8, -22, -13.0], [T.saddle + 1.6, -34, -13.0]], { groundAt: () => G0, horse: horses[1], size: 1.42 });
  mounts[1].ride(p1.at(t), { path: p1 }); HORSE_LIST[1].visible = true;
  const p3 = R.ridePath([[T.saddle - .4, -8, -16.5], [T.saddle + .8, -20, -16.5], [T.saddle + 1.6, -32, -16.5]], { groundAt: () => G0, horse: horses[3], size: 1.42 });
  mounts[3].ride(p3.at(t), { path: p3 }); HORSE_LIST[3].visible = true;
  drawAll(t, { chu: true, qi: true, jin: false, arch: false });
};
STAGE.bowled = t => {
  const hit = T.bowled + .45;
  if (t < hit) stand(bogs[6], -20.6, 4.4, EAST, t, { ...P.ready, headPitch: -.1 }); else put(bogs[6], knockdownAt('bowled6', bogs[6], hit, { x: -20.6, z: 4.4, yaw: EAST }, P.ready, [1, 0], 1.9, .35, .5, 10)(t), t);
  stand(bogs[13], -20.6, 6.2, EAST, t, P.ready); stand(bogs[14], -20.6, 2.6, EAST, t, { ...P.ready, lean: -.15 });
  const p2 = R.ridePath([[T.bowled - .35, -12, 4.4], [T.bowled + .55, -21, 4.4], [T.bowled + 1.5, -34, 4.4]], { groundAt: () => G0, horse: horses[2], size: 1.42 });
  mounts[2].ride(p2.at(t), { path: p2 }); HORSE_LIST[2].visible = true;
  drawAll(t, { chu: true, qi: true, jin: false, arch: false });
};
STAGE.through = t => {
  const p = R.ridePath([[T.through - .4, -44, -3.9], [T.through + .2, -43.5, -3.9, { stop: true }], [T.through + 1.2, -43.5, -3.9]], { groundAt: () => G0, horse: horses[0], size: 1.42, rears: [{ at: T.through + .55, up: 9, hold: 20, down: 7 }] });
  mounts[0].ride(p.at(t), { path: p }); HORSE_LIST[0].visible = true;
  const p3 = R.ridePath([[T.through - 1, -39, -6.5], [T.through + 1.3, -38.6, -6.5, { stop: true }], [T.through + 1.7, -38.6, -6.5]], { groundAt: () => G0, horse: horses[3], size: 1.42 });
  mounts[3].ride(p3.at(t), { path: p3 }); HORSE_LIST[3].visible = true;
  drawAll(t, { chu: true, qi: true, jin: false, arch: false });
};
STAGE.pour = t => { drawAll(t, { chu: true, qi: true, jin: true, arch: false }); };
STAGE.runin = t => {
  const [cx, cz] = simAt('fi1', SIM_T(B(t)));
  for (const [f, dz] of RUNNERS5) run(f, cx - 4 + dz * .1, cz + dz, WEST, t, 5.8, 5 + dz);
  drawAll(t, { chu: true, qi: false, jin: false, arch: false });
};
STAGE.runners = t => {
  const [cx, cz] = simAt('fi1', SIM_T(B(t)));
  run(ally8, cx - 3.2, cz + .6, WEST, t, 5.8, 22); run(allies[2], cx - 5.2, cz - .4, WEST, t, 5.6, 23); run(jins[1], cx - 6.4, cz + 1.8, WEST, t, 5.7, 24);
  if (t > T.runners + 40 * F) run(ally9, cx - 9.5 - (t - T.runners - 40 * F) * 6, cz + 3.4, WEST + 1.1, t, 6.2, 25);
  drawAll(t, { chu: true, qi: true, jin: false, arch: false });
};
STAGE.grass = t => {
  const t0 = T.grass, hit = t0 + 36 * F, kick = t0 + 46 * F;
  stand(ally0, -12.3, 11.4, EAST + .4, t, t < hit ? P.ready : P.ready);
  if (t < hit) stand(bogs[8], -10.7, 10.4, WEST + .4, t, t < t0 + 14 * F ? P.ready : { ...P.ready, armL: [-2.1, -.1] });
  else put(bogs[8], fallen('grass8', bogs[8], hit, { x: -10.7, z: 10.4, yaw: WEST + .4 }, P.ready, [-1, .2], 'back')(t), t);
  stand(jins[0], -9.0, 4.8, EAST, t, t < kick ? P.ready : P.ready);
  if (t < kick) stand(bogs[20], -11.1, 4.4, WEST, t, P.ready);
  else put(bogs[20], knockdownAt('grass20', bogs[20], kick, { x: -11.1, z: 4.4, yaw: WEST }, P.ready, [-1, .4], 2.6, .4, .5, 10)(t), t);
  run(ally8, -18 + (t - t0) * 10, 12.6, WEST, t, 5.8, 31);
  drawAll(t, { chu: true, qi: false, jin: false, arch: false });
};
STAGE.split = t => {
  drawArmy('chu', fleeStates(['ei1', 'ei2', 'ei2r', 'ei3', 'ei3r', 'ei4'], t, 48));
  drawArmy('qi', band(['fi1', 'fi2'], t, 20)); drawArmy('jin', null); drawArmy('arch', null);
};
STAGE.last = t => {
  const t0 = T.last;
  stand(balin, -21.9, -4.8, WEST + .3, t, t < t0 + 21 * F ? { ...P.ready, headPitch: .35 } : A.idle(77, { base: { ...P.ready, headPitch: .1 }, kinds: ['glance', 'chinUp', 'shiftFoot'], period: 1.0 })(t));
  if (t < t0 + 24 * F) run(ally7, -22.6 + (t - t0) * 2.6, -1.2 - (t - t0) * 2.4, WEST, t, 5.5, 27);
  else stand(ally7, -20.1, -3.9, WEST + .2, t, A.idle(78, { base: P.ready, kinds: ['glance', 'shiftFoot'], period: 1.0 })(t));
  put(bogs[1], (() => { const p = BOARD.marks.fall(t), [x, z] = BOARD.xf.p(p.x, p.z); return { ...p, x, z, yaw: BOARD.xf.yaw(p.yaw) }; })(), t);
  drawAll(t, { chu: true, qi: true, jin: false, arch: false });
};
// (the fight's own falls are read through its marks; the two helpers below keep one fall per figure and its time)
const falls = new Map();
function fallen(key, fig, at, mark, from, dir, kind = 'knees') {
  let f = falls.get(key);
  if (!f) { f = A.collapse(fig, { at, kind, from, mark, dir, ground: G0, stay: true }); falls.set(key, f); }
  return f;
}
function knockdownAt(key, fig, at, mark, from, dir, dist, apex, slide, air) {
  let f = falls.get(key);
  if (!f) { f = S.knockdown(fig, { at, from: [mark.x, mark.z], from0: from, dir, dist, apex, slide, ground: G0, yaw: mark.yaw, air, lie: 10 }); falls.set(key, f); }
  return f;
}

// ================================================================== the two close fights, on the field
const ATTACK_ID = { staff: 'staff', strike: 'strike', throw: 'throw', follow: 'follow', face: 'slow', landing: 'land' };
const FIGHT_SHOT = {
  duel: { mv: 'duel', act: 'duel', scene: 6.267, cam: 'clashA' }, duel1: { mv: 'duel', act: 'duel', scene: 6.833, cam: 'clashB' },
  duel5: { mv: 'duel', act: 'duel', scene: 7.333, cam: 'apart' }, duel6: { mv: 'duel', act: 'duel', scene: 7.733, cam: 'bind' },
  duel7: { mv: 'duel', act: 'duel', scene: 8.367, cam: 'off' }, duel2: { mv: 'duel', act: 'down', scene: 21.533, cam: 'duck5' },
  duel3: { mv: 'duel', act: 'down', scene: 22.17, cam: 'cut5' }, duel4: { mv: 'duel', act: 'down', scene: 22.2, cam: 'slow5' },
  board: { mv: 'board', act: 'shield', scene: 11.2, cam: 'block' }, board2: { mv: 'board', act: 'shield', scene: 12.0, cam: 'lean' },
  board3: { mv: 'board', act: 'shield', scene: 12.53, cam: 'sweep' }, board4: { mv: 'board', act: 'shield', scene: 13.07, cam: 'bash' },
  board5: { mv: 'board', act: 'shield', scene: 13.53, cam: 'kick' },
};
const MV_OF = { duel: DUEL, board: BOARD };
function stageFight(id, t) {
  const q = FIGHT_SHOT[id], mv = MV_OF[q.mv];
  let s = q.scene + (t - T[id]);
  if (q.act === 'down' && id === 'duel4') s = Math.max(DUEL.times.T_CUT + F, 22.2 + (t - T.duel4));
  if (q.act === 'down' && id === 'duel3') s = 22.17 + (t - T.duel3);
  if (q.act === 'down' && id === 'duel2') s = 21.533 + (t - T.duel2);
  mv.direct[q.act](s);
  for (const f of mv.fighters) f.visible = true;
  // the other pair, soft, 8 m behind: the story's "other pairs fight around them"
  if (q.mv === 'duel') { const soft = 11.4 + (t - T.duel); BOARD.direct.shield(Math.max(11.2, Math.min(14.4, soft))); for (const f of BOARD.fighters) f.visible = true; }
  else { const soft = 6.4 + (t - T.board); BEHIND.direct.duel(Math.max(6.2, Math.min(9.6, soft))); for (const f of BEHIND.fighters) f.visible = true; }
  drawAll(t, { chu: true, qi: true, jin: false, arch: false });
}

// ================================================================== the shots
const NAME = {
  open: 'I · the two hosts drawn up', shamans: 'I · the shamans draw and loose', arc: 'I · the glowing volley over the field',
  glowhit: 'I · onto the shield line', staff: 'I · the witch\'s staff', strike: 'I · lightning among the archers', throw: 'I · she throws a fireball',
  follow: 'I · with the fire', face: 'I · one face in the blast', landing: 'I · the landing', behind: 'II · behind the boards; a comrade is hit',
  galen: 'II · "Archers!" ... "Loose!"', loose: 'II · the rank looses', draw: 'II · one archer draws', slow: 'II · his release, again',
  up: 'II · his arrow flies high', hit2: 'II · into a man of Chu', sky: 'II · the volley comes down', land: 'II · under their boards',
  volleys: 'II · volley after volley', thin: 'II · from above: the ranks loose', march: 'III · the foot runs on', files: 'III · they halt and wait',
  horse: 'IV · the wedge pushes off', above: 'IV · from above: into the gallop', atlens: 'IV · at the gallop', into: 'IV · the shock',
  saddle: 'IV · a cut from the saddle', bowled: 'IV · another rides a man over', through: 'IV · the riders pull up', pour: 'V · the foot pours in',
  runin: 'V · at the knee, with the runners', grass: 'V · on the grass: man meets man', runners: 'V · on, to one fight',
  duel: 'V · a cut and parry', duel1: 'V · a level cut and a backhand', duel5: 'V · apart', duel6: 'V · a bind', duel7: 'V · thrown off',
  duel2: 'V · a duck under the cut', duel3: 'V · the cut that decides', duel4: 'V · down where he stands',
  board: 'V · blows on his board', board2: 'V · a cut leant out of', board3: 'V · a sweep at the legs', board4: 'V · the bash', board5: 'V · the kick',
  split: 'V · Chu split in two', last: 'V · Balin looks across the field',
};
const FSTOP = { open: 14, shamans: 4.5, arc: 16, glowhit: 2.2, behind: 2.4, galen: 2.2, loose: 2.6, draw: 1.8, slow: 2.0, up: 16, hit2: 2.6, sky: 16, land: 3.2, volleys: 2.6, thin: 16, march: 3.0, files: 3.0, horse: 3.2, above: 16, atlens: 3.0, into: 2.8, saddle: 2.8, bowled: 3.0, through: 3.2, pour: 16, runin: 2.8, grass: 2.2, runners: 2.8, split: 16, last: 2.0 };
const SUBJECT = {
  shamans: shamans[0], glowhit: allies[3], behind: allies[5], galen, loose: archers[3], draw: archers[5], slow: archers[5], hit2: bogs[3], land: bogs[9],
  march: balin, files: tusker, horse: riders[0], atlens: riders[0], into: riders[0], saddle: riders[1], bowled: bogs[6], through: riders[0],
  runin: balin, grass: ally0, runners: ally8, duel: bogs[7], duel1: allies[7], duel5: ally7, duel6: ally7, duel7: ally7, duel2: bogs[7], duel3: bogs[7], duel4: bogs[7],
  board: balin, board2: balin, board3: balin, board4: balin, board5: bogs[1], last: balin,
};
const shotDefs = CUT.map((s, i) => {
  const wide = ['open', 'thin', 'above', 'pour', 'split'].includes(s.id);
  const def = {
    id: s.id, at: s.at, end: CUT[i + 1]?.at ?? DURATION, name: NAME[s.id] ?? s.name, scene: s.id,
    cam: CAM[s.id] ?? (t => ({ pos: v(0, 6, 0), look: v(0, 1, 0), fov: 50 })),
    look: { name: 'natural', subject: SUBJECT[s.id] ?? v(-10, G0 + 1, 2), time: 'dusk', sun: SUN, ...(wide ? { exposure: 1.32 } : {}) },
    lens: { fstop: wide ? 14 : (FSTOP[s.id] ?? 3) },
    side: wide ? null : 'face',
  };
  if (ATTACK_ID[s.id]) {
    const a = ATK.shots.find(q => q.id === ATTACK_ID[s.id]);
    def.cam = a.cam;
    def.look = { name: 'natural', subject: a.subject, time: 'dusk', sun: SUN, ...(a.lookMore ?? {}) };
    def.lens = {};
    if (a.smear) def.smear = a.smear;
  }
  if (FIGHT_SHOT[s.id]) {
    const q = FIGHT_SHOT[s.id], mv = MV_OF[q.mv];
    def.cam = mv.worldCam(q.cam, tt => {
      if (q.act === 'down') return (s.id === 'duel4' ? Math.max(mv.times.T_CUT + F, 22.2 + (tt - T[s.id])) : s.id === 'duel3' ? 22.17 + (tt - T[s.id]) : 21.533 + (tt - T[s.id]));
      return q.scene + (tt - T[s.id]);
    });
    def.look = { name: 'natural', subject: q.mv === 'duel' ? allies[7] : balin, time: 'dusk', sun: SUN, fill: { intensity: 2.6, color: '#e6c0b0' }, exposure: 1.36 };
    def.lens = { fstop: .6 };
  }
  if (s.id === 'open') { def.smear = smearOf(CAM.open, { from: 0, to: 2.1, flow: .6 }); def.lens = { fstop: .6, focus: 4.5 }; }
  if (s.id === 'above') def.smear = smearOf(CAM.above, { samples: 3, flow: .6 });
  if (s.id === 'up') { def.lens = { fstop: 8 }; }
  return def;
});
const shots = rig.shots(shotDefs);
const shotAt = t => shots[Math.max(0, shots.findLastIndex(s => t >= s.at - 1e-9))];
function light(scene_, t) {
  const shot = shotAt(t);
  if (shot?.look && rig.enabled && rig.keeps && !rig.keeps(shot, t)) return;
  rig.off?.(); applyLook(stage, BASE);
}

// ================================================================== the faces (one script for the film)
const castObj = {};
for (const f of PEOPLE) if (!f.name.startsWith('shaman') && f !== witch && f !== witchF && !String(f.name).startsWith('boltArcher') && !String(f.name).startsWith('fireShield')) castObj[f.name] = f;
// (the masked casters, and the men the attack act poses with masks, are the exception; the attack's own faces are its own)
for (const [n, f] of Object.entries(ATK.faceCast)) castObj[n] = f;
const opening = {};
for (const f of PEOPLE) opening[f.name] = f.userData.side === 'chu' ? 'fury' : 'resolve';
opening.galen = 'resolve'; opening.tusker = 'resolve'; opening.balin = 'resolve';
const boardFaces = [
  { t: T.board, who: 'balin', emotion: 'resolve', look: bogs[1], snap: true }, { t: T.board + 14 * F, who: 'balin', emotion: 'pain', look: bogs[1] },
  { t: T.board2, who: 'balin', emotion: 'shout', look: bogs[1] }, { t: T.board3, who: 'balin', emotion: 'fury' }, { t: T.board4, who: 'balin', emotion: 'shout' },
  { t: T.board5, who: 'balin', emotion: 'resolve' },
  { t: T.board, who: bogs[1].name, emotion: 'fury', snap: true }, { t: T.board4, who: bogs[1].name, emotion: 'surprise' }, { t: T.board5 + 8 * F, who: bogs[1].name, emotion: 'pain', blink: false, tempo: 3 },
];
const beats = [
  ...boardFaces,
  ...ATK.faceBeats,
  { t: T.galen, who: 'galen', emotion: 'resolve', look: ally6, snap: true }, { t: T.galen + 6 * F, who: 'galen', emotion: 'resolve', look: CHU_LINE },
  { t: T.draw, who: archers[5].name, emotion: 'resolve', snap: true }, { t: T.draw + 4 * F, who: archers[5].name, emotion: STRAIN },
  { t: T.slow, who: archers[5].name, emotion: STRAIN, tempo: 3.5, blink: false, snap: true },
  { t: T.behind, who: allies[5].name, emotion: 'resolve', snap: true }, { t: T.behind + 14 * F, who: allies[5].name, emotion: 'alarm', look: SKY_W },
  { t: T.behind + 29 * F, who: allies[5].name, emotion: 'fear', look: ally6 }, { t: T.behind + 44 * F, who: allies[5].name, emotion: 'resolve', look: CHU_LINE },
  { t: T.behind, who: allies[6].name, emotion: 'notice', look: FIRE_AT, snap: true }, { t: T.behind + 20 * F, who: allies[6].name, emotion: 'alarm', look: SKY_W },
  { t: T.behind + 26 * F, who: allies[6].name, emotion: 'pain', blink: false },
  { t: T.behind, who: archers[2].name, emotion: 'resolve', snap: true },
  { t: T.behind + 31 * F, who: archers[3].name, emotion: 'surprise', look: ally6 }, { t: T.behind + 38 * F, who: archers[3].name, emotion: 'fear' }, { t: T.behind + 50 * F, who: archers[3].name, emotion: 'fury', look: CHU_LINE },
  { t: T.hit2, who: bogs[3].name, emotion: 'surprise', look: v(-8, G0 + 9, 6.6), snap: true }, { t: T.hit2 + 3 * F, who: bogs[3].name, emotion: 'pain', blink: false },
  { t: T.hit2 + 5 * F, who: bogs[9].name, emotion: 'alarm', look: bogs[3] }, { t: T.hit2 + 18 * F, who: bogs[9].name, emotion: 'fear' },
  { t: T.hit2 + 7 * F, who: bogs[11].name, emotion: 'surprise', look: bogs[3] },
  { t: T.files, who: 'tusker', emotion: 'resolve', look: CHU_LINE, snap: true }, { t: T.files + 40 * F, who: 'tusker', emotion: 'notice', look: v(22, G0 + 2, -3) },
  { t: T.files + 58 * F, who: 'tusker', emotion: 'fury', look: CHU_LINE },
  { t: T.march, who: 'balin', emotion: 'resolve', snap: true }, { t: T.march + 40 * F, who: 'balin', emotion: 'shout' }, { t: T.march + 52 * F, who: 'balin', emotion: 'resolve' },
  { t: T.horse, who: 'rider0', emotion: 'resolve', look: CHU_LINE, snap: true }, { t: T.horse + 8 * F, who: 'rider0', emotion: 'shout' },
  { t: T.into, who: bogs[10].name, emotion: 'fear', snap: true }, { t: T.into + .6, who: bogs[10].name, emotion: 'pain', blink: false },
  { t: T.bowled - 6 * F, who: bogs[6].name, emotion: 'alarm' }, { t: T.bowled + .45, who: bogs[6].name, emotion: 'pain', blink: false },
  { t: T.grass + 14 * F, who: allies[0].name, emotion: 'pain' }, { t: T.grass + 30 * F, who: allies[0].name, emotion: 'fury' }, { t: T.grass + 33 * F, who: allies[0].name, emotion: 'shout', blink: false },
  { t: T.grass, who: bogs[8].name, emotion: 'fury', snap: true }, { t: T.grass + 33 * F, who: bogs[8].name, emotion: 'fear' }, { t: T.grass + 36 * F, who: bogs[8].name, emotion: 'pain', tempo: 3, blink: false },
  { t: T.duel, who: allies[7].name, emotion: 'resolve', snap: true }, { t: T.duel3 + 7 * F, who: allies[7].name, emotion: 'shout', blink: false },
  { t: T.duel, who: bogs[7].name, emotion: 'fury', snap: true }, { t: T.duel2 + 18 * F, who: bogs[7].name, emotion: 'surprise' }, { t: T.duel3 + 7 * F, who: bogs[7].name, emotion: 'pain', tempo: 3, blink: false },
  { t: T.last, who: 'balin', emotion: 'resolve', look: bogs[1], snap: true }, { t: T.last + 21 * F, who: 'balin', emotion: 'resolve', look: v(-45, G0 + 1.8, 0) },
  { t: T.last + 40 * F, who: 'balin', emotion: 'calm', amount: .8 },
  { t: T.last, who: allies[7].name, emotion: 'fury', snap: true }, { t: T.last + 30 * F, who: allies[7].name, emotion: 'resolve', look: v(-45, G0 + 1.8, 0) },
];
script = faceScript({ cast: castObj, lines: LINES, duration: DURATION, opening, cuts: CUT.map(s => s.at), beats });

// ================================================================== the directors, one scene each
function reset(t, shot = {}) {
  hideArrows();
  for (const f of PEOPLE) if (f.userData.nock) f.userData.nock.visible = false;
  for (const k in armies) armies[k].hide();
  for (const h of HORSE_LIST) h.visible = false;
  planted.visible = false;
  ember.visible = true;
  balin.props.shield.visible = /^board/.test(shot.id ?? '');
  if (!ATTACK_ID[shot.id]) ATK.away();
}
const directors = Object.fromEntries(CUT.map(s => [s.id, t => {
  NOW = t;
  if (ATTACK_ID[s.id]) { ATK.direct(t); planted.visible = s.id === 'throw'; }
  else if (FIGHT_SHOT[s.id]) { stageFight(s.id, t); ATK.fx.update(t, stage.camera); }
  else { (STAGE[s.id] ?? (() => { }))(t); ATK.fx.update(t, stage.camera); }
  for (const f of PEOPLE) f.updateMatrixWorld?.(true);
  script.apply(t, undefined, { headShare: 0 });
}]));

// ================================================================== Theater Mode: compact the cast, once, last
for (const piece of [witch.props.staff, witchF.props.ember, planted, balin.props.shield, ally7.props.shield, ...PEOPLE.map(f => f.props?.weapon).filter(Boolean)]) piece?.traverse?.(o => { o.userData.compact = false; });
for (const f of PEOPLE) {
  f.face?.group?.traverse?.(o => { o.userData.compact = false; });
  if (['shamans', 'witch', 'witchThrow'].includes(f.name) || shamans.includes(f) || f === witch || f === witchF) for (const o of f.head?.children ?? []) o.traverse?.(q => { q.userData.compact = false; });
}
const compacted = compactCast([...PEOPLE, ...horses], { rig, skipHidden: true });

await D.mount({ shots, directors, reset, light, grade: () => 'none', soundtrack, wavBase64, watch: [] });

// ------------------------------------------------------------------ for the checks and the delivery
window.pilot.cast = [...PEOPLE];
window.pilot.horses = HORSE_LIST;
window.pilot.compact = Object.assign(compactPilot(), { cast: compacted });
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, id: s.id, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? DURATION }));
window.pilot.faceScript = script;
window.pilot.fps = FPS;
window.pilot.story = STORY;
window.pilot.times = { T, F, LAG };
window.pilot.debug = { stage, cast: PEOPLE, rig, ATK, DUEL, BOARD, BEHIND, plan: planReport() };
window.pilot.report = () => ({ shots: shots.length, duration: DURATION, frames: Math.round(DURATION * FPS), lag: +LAG.toFixed(3), battleGalen: +B(T.galen).toFixed(3), plan: planReport() });


