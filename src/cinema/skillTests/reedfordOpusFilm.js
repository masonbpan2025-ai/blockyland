// The Battle of Reedford, built by Opus from film/guides/tests/MAGIC_VFX/ANNOTATED_STORY.md alone (2026-12-01): the
// plan's 49 shots on the closed skills, without the earlier builds' code. The cut list and the clocks are in
// reedfordOpusStory.js, the tactical plan and the battle in reedfordOpusPlan.js; this file is the set, the cast, the
// crowds, the five acts' staging and lenses, the faces, the light, the sound and what Theater Mode needs.
//   Act I     the shamans' glowing volley onto the shield line (cineArchery + cineMagicFx), then the attack act of the
//             camera-shots test (skillTests/cameraShotsAttack.js: staff, bolt, fire), placed on this field
//   Act II    Galen's order, the rank (cineArchery.rankOrder), the archer's shot (its times by cineArcherShot), the
//             arrows on two arcs (leaving 40 degrees up, arriving 50 down: the field is too short for one real arc)
//   Act III   the foot through the archers' files on the battle's own tracks (cineGait.route, cineActing.runStyle)
//   Act IV    the wedge: five full mounts on the battle's riders' tracks (cineRide), cuts from the saddle, a man bowled
//   Act V     the breach: the sword-fight test's own acts (skillTests/swordFightMoves.js) played on the field
// Copies of polished figures stand in for every other man (cineArmy.createModelArmy through cineFigureSurface).
import * as T from 'three';
import { REEDFORD_OPUS_STORY as story, CUT, T as TT, END, BIG, FPS, F, TM2, battle, filmAt, B, FINISH, ATTACK_FRAMES } from './reedfordOpusStory.js';
import { UNITS, UNIT, KEY, makeBattle } from './reedfordOpusPlan.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook } from '../claudeStage.js';
import { buildReedfordField, reedfordGround, G0 } from '../reedfordField.js';
import * as RC from '../reedfordCast.js';
import { createDirector } from '../claudeDirector.js';
import * as IF from '../ironFigure.js';
import { CAST_KIT } from '../brokenCastGemini4.js';
import { createMinecraftSword, createMinecraftShield } from '../minecraftWeapons.js';
import { createLookRig } from '../cineLook.js';
import { faceScript, replacePaintedFace } from '../cineFaceAct.js';
import { createEpicSound } from '../epicSound.js';
import { wavBase64 } from '../claudeSound.js';
import { EXPRESSIONS } from '../claudeFace.js';
import { route } from '../cineGait.js';
import * as A from '../cineActing.js';
import * as S from '../cineSwordFight.js';
import * as R from '../cineRide.js';
import * as AB from '../cineArmyBattle.js';
import * as AR from '../cineArchery.js';
import * as SF from '../cineFigureSurface.js';
import * as CS from '../cineCrowdShots.js';
import { createMagicFx } from '../cineMagicFx.js';
import { gameHorse } from '../cineHorse.js';
import { createModelArmy, crowdFigures } from '../cineArmy.js';
import { impactCam, smearOf, camAxes, toScreen } from '../cineCamera.js';
import { createArrowTrail } from '../cineArcherShot.js';
import { createAttack } from './cameraShotsAttack.js';
import { createMoves as createSwordMoves } from './swordFightMoves.js';
import { compactCast, compactPilot } from '../cineCompact.js';

const { SKIN } = CAST_KIT, SKINS = [SKIN.light, SKIN.villager, SKIN.olive, SKIN.dark];
const PI = Math.PI, D2R = PI / 180, v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const WEST = PI / 2, EAST = -PI / 2;
const facing = (dx, dz) => Math.atan2(-dx, -dz);
const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const NEGZ = v(0, 0, -1), POSZ = v(0, 0, 1);
const SHOT_OF = t => CUT.findLast(s => t >= s.at - 1e-7) ?? CUT[0];
const add = A.addPose;

// ================================================================== the field (reedfordField.js; MAGIC_VFX.md section 5)
const stage = await createStage({ seed: 4417, chunks: 6, cine: true });
const { scene } = stage;
const field = buildReedfordField(stage);
const MW = meshWorld(stage, { water: { color: 0x4a6a64, opacity: .86 }, surfaces: { pbr: true } });
if (MW?.water?.isMaterial) MW.water.roughness = .62; else if (MW?.water?.material) MW.water.material.roughness = .62;   // (a muddy river: the low sun glints white off a glassy one)
Object.assign(stage, addSkyAndHorizon(stage, field.ranges), { groundAt: reedfordGround });
const G = () => G0;

// ================================================================== the light: natural at dusk (2.3)
const SUN = [-.86, .2, .2];
applyLook(stage, { sun: SUN, sunColor: 0xffb48c, sunI: 2.6, hemiSky: 0x8e9ae0, hemiGround: 0x8a6c7a, hemiI: .85, top: 0x3f4aa6, horizon: 0xffa48c, glow: 0xff9a70, fog: 0xb49ad0, exposure: 1.24, hills: 0x6a6886, focus: [0, G0, 0] }, { fogNear: 60, fogFar: 240 });
const rig = createLookRig(stage, { default: 'natural' });
const DUSK = { sky: { zenith: '#3f4aa6', mid: '#9a78c8', horizon: '#ffa48c', glow: '#ff9a70', anti: '#7e84cc', glowWide: .45, clouds: .45, cloud: '#f0c8c8', disc: 1 },
  haze: { color: '#b49ad0', start: 2, reach: 240, hills: .7 }, grade: { saturation: 1.14, contrast: 1.06 }, fill: { intensity: 1.0 }, ambient: { sky: '#8e9ae0', ground: '#8a6c7a', intensity: .85 }, exposure: 1.24 };
const LOOK_MORE = {
  duel: { fill: { intensity: 2.6, color: '#e6c0b0' }, exposure: 1.36 },
  land: { fill: { intensity: 2.2, color: '#e6c0b0' }, exposure: 1.30, sky: { disc: .35, glowWide: .4 } },
  big: { exposure: 1.32, sun: { shadow: .5 }, sky: { disc: .12, glowWide: .32 }, air: { strength: .05, density: .006, g: .6, reach: 60 }, bloom: { strength: .14, radius: .5, threshold: 1.5 }, grade: { saturation: 1.08, contrast: 1.04 } },
  wide: { sky: { disc: .35 }, air: { strength: .05, density: .006, g: .6, reach: 60 }, bloom: { strength: .14, radius: .5, threshold: 1.5 } },
};
const LOOK_KIND = { hit2: 'land', land: 'land', into: 'land', saddle: 'land', arc: 'wide', up: 'wide', ...Object.fromEntries([...BIG].map(k => [k, 'big'])),
  ...Object.fromEntries(['duel', 'duel1', 'duel5', 'duel6', 'duel7', 'duel2', 'duel3', 'duel4', 'board', 'board2', 'board3', 'board4', 'board5', 'grass', 'runners'].map(k => [k, 'duel'])) };
const CLOSE = new Set(CUT.map(s => s.id).filter(id => !BIG.has(id) && !['arc', 'up', 'sky'].includes(id)));

// ================================================================== the cast (2.6)
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
async function arm(f, item, length = 1.0, { hand = 'R', depth = .06 } = {}) {
  f.props.weapon = await createMinecraftSword(f['hand' + hand], item, { length, depth, hand, metalness: .28, roughness: .6 });
  f.props.tip = tipOf(f.props.weapon, length); if (!/axe/.test(item)) A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f); return f;
}
const board = (f, plank) => { f.props.shield = createMinecraftShield(f.handL, { width: .62, height: .94, gripGap: .125, ...(plank ? { plankColor: plank } : {}) }); f.props.shield.userData.face = .185; f.props.shield.userData.compact = false; return f; };
/** The acting face on a cast-kit figure (FACIAL_ACTING.md): a clean pixel skin with eyes, brows and a mouth that act. */
const IRIS_ALLY = ['#2a4a8a', '#4a3a1e', '#2e6a3a', '#5a4a2a', '#3a5a8a'], IRIS_CHU = ['#3a5a2a', '#4a3a1e', '#2a2a1a', '#5a4a2a'];
function kitFace(fig, { skin, iris, hair = '#2a1c14', beard }) { replacePaintedFace(fig, { skin, iris, hair: [hair, 0], beard, browThick: .44 }, IF.paintedFace); fig.userData.skin = skin; return fig; }

const galen = RC.galen(), balin = RC.balin(), tusker = RC.tusker();
const REALM = ['qi', 'qi', 'yan', 'qi', 'qi', 'luvale', 'qi', 'song', 'qi', 'yan'];
const allies = REALM.map((r, i) => { const f = RC.allianceSoldier(i, r); f.name = `ally${i}`; return kitFace(f, { skin: SKINS[i % 4], iris: IRIS_ALLY[i % 5], hair: ['#2a1c14', '#3e2a1a', '#1e1814'][i % 3], beard: i % 3 === 1 ? '#3a2a1c' : undefined }); });
const jins = [0, 1].map(i => kitFace(RC.jinAxeman(i), { skin: SKINS[(i + 1) % 4], iris: '#4a3a1e', hair: '#2a1c14', beard: i % 2 ? '#2a1c14' : '#3a2416' }));
const archers = Array.from({ length: 8 }, (_, i) => kitFace(RC.allianceArcher(i), { skin: SKINS[i % 4], iris: IRIS_ALLY[i % 5], hair: ['#2a1c14', '#3e2a1a', '#1e1814'][i % 3], beard: i % 3 === 1 ? '#3a2a1c' : undefined }));
const riders = Array.from({ length: 5 }, (_, i) => { const f = RC.allianceRider(i); return kitFace(f, { skin: SKINS[(10 + i) % 4], iris: IRIS_ALLY[i], hair: '#2a1c14', beard: (10 + i) % 3 === 1 ? '#3a2a1c' : undefined }); });
const HORSE_SIZE = 1.42;
const horses = ['chestnut', 'creamy', 'gray', 'brown', 'white'].map((coat, i) => R.createRideHorse({ name: `horse${i}`, coat, size: HORSE_SIZE }));
const boltArchers = [9, 10, 12, 13, 16].map((i, k) => { const f = RC.allianceArcher(i); f.name = `boltArcher${k}`; kitFace(f, { skin: SKINS[i % 4], iris: IRIS_ALLY[k], hair: ['#2a1c14', '#3e2a1a', '#1e1814'][i % 3], beard: i % 3 === 1 ? '#3a2a1c' : undefined });
  f.props.bow = AR.makeBow({ side: 1 }); f.props.bow.rotation.x = PI / 2; f.handL.add(f.props.bow); return f; });
const fireShields = [10, 11, 12, 13, 14].map((i, k) => { const f = RC.allianceSoldier(i, ['qi', 'qi', 'yan', 'qi', 'song'][k]); f.name = k ? `fireShield${k}` : 'qiLeader';
  if (!k) { f.props.helmet?.removeFromParent(); f.props.helmet = null; SF.hairShell(f, '#2a1c14', { crown: .08, len: .3, seed: 5 }); }
  return kitFace(f, { skin: SKINS[i % 4], iris: IRIS_ALLY[k], hair: '#2a1c14', beard: i % 3 === 1 ? '#3a2a1c' : undefined }); });
const GLOW_ARROW = { glow: 3.6, shaft: '#a47cff', head: '#e4d4ff', fletch: '#f04cff' };
const shamans = [0, 1, 2, 3, 4].map(i => RC.chuShaman(i));
const witch = RC.chuWitch(); witch.props.staff = RC.chuStaff(witch.handR);
const witchF = RC.chuWitch(); witchF.name = 'witchThrow';
{ const m = new T.Mesh(new T.BoxGeometry(.15, .15, .15), new T.MeshStandardMaterial({ color: '#ffb040', emissive: '#ff8a20', emissiveIntensity: 2.6, roughness: .5 }));
  m.name = 'ember'; m.position.set(0, -.03, 0); m.castShadow = false; m.userData.compact = false; m.userData.noFrame = true; witchF.handR.add(m); witchF.props.ember = m; }
const planted = new T.Group(); planted.name = 'the planted staff'; planted.position.set(-10.2, G0 + .42, 7.5); planted.rotation.z = .09; planted.visible = false; scene.add(planted); RC.chuStaff(planted);
// Chu's bog-warriors: sword and board for odd i and i >= 10, an axe otherwise; 1, 7, 8, 12 the sword-fight test's raider (the sword in the LEFT hand, no board)
const LEFTY = new Set([1, 7, 8, 12]);
const bogs = Array.from({ length: 21 }, (_, i) => { const f = RC.bogWarrior(i, { weapon: LEFTY.has(i) || i % 2 || i >= 10 ? 'sword' : 'axe' });
  return kitFace(f, { skin: SKINS[(i + 2) % 4], iris: IRIS_CHU[i % 4], hair: '#141010', beard: i % 3 === 1 ? '#2a1c14' : undefined }); });
await Promise.all([
  arm(galen, 'iron_sword', 1.0), arm(balin, 'iron_sword', 1.05), arm(tusker, 'iron_axe', 1.2, { depth: .09 }),
  ...allies.map(f => arm(f, 'iron_sword', 1.0)), ...jins.map(f => arm(f, 'iron_axe', 1.05)), ...riders.map(f => arm(f, 'iron_sword', 1.05)),
  ...fireShields.map(f => arm(f, 'iron_sword', 1.0)),
  ...bogs.map((f, i) => LEFTY.has(i) ? arm(f, 'iron_sword', 1.0, { hand: 'L' }) : arm(f, f.userData.weapon === 'axe' ? 'iron_axe' : 'iron_sword', 1.0)),
]);
board(balin); allies.forEach(f => board(f)); fireShields.forEach(f => board(f));
bogs.forEach((f, i) => { if (!LEFTY.has(i) && f.userData.weapon === 'sword') board(f, '#3a1e16'); });
const people = [galen, balin, tusker, ...allies, ...jins, ...archers, ...riders, ...boltArchers, ...fireShields, ...shamans, witch, witchF, ...bogs];
for (const a of [...people, ...horses]) scene.add(a);
for (const h of horses) h.visible = false;
const [ally0, ally1, ally2, ally3, ally4, ally5, ally6, ally7, ally8, ally9] = allies, [jin0, jin1] = jins;
const qiLeader = fireShields[0];

// ================================================================== the crowds (copies of polished figures; 2.6 "The crowds")
function bladeAhead(f) {
  const w = f.props.weapon; if (!w) return; f.updateMatrixWorld(true);
  const inv = f.matrixWorld.clone().invert(), base = w.getWorldPosition(v()).applyMatrix4(inv), cur = w.localToWorld(v(0, .8, 0)).applyMatrix4(inv).sub(base).normalize();
  const qf = new T.Quaternion().setFromUnitVectors(cur, v(0, -.25, -1).normalize()), figQ = f.getWorldQuaternion(new T.Quaternion()), parQ = w.parent.getWorldQuaternion(new T.Quaternion());
  w.quaternion.premultiply(parQ.clone().invert().multiply(figQ.clone().multiply(qf).multiply(figQ.clone().invert())).multiply(parQ));
}
const template = async (make, item, shield, bow) => { const f = make(); if (item) { await arm(f, item, 1.0); bladeAhead(f); } if (shield) board(f, shield === true ? undefined : shield); if (bow) { f.props.bow = AR.makeBow({ side: 1 }); f.props.bow.rotation.x = PI / 2; f.handL.add(f.props.bow); } return f; };
const T_CHU = [await template(() => RC.bogWarrior(30, { floor: false }), 'iron_axe'), await template(() => RC.bogWarrior(31, { floor: false }), 'iron_sword', '#3a1e16')];
const T_FOOT = [await template(() => RC.allianceSoldier(20, 'qi', { floor: false }), 'iron_sword', true), await template(() => RC.jinAxeman(20, { floor: false }), 'iron_axe')];
const T_ARCH = [await template(() => RC.allianceArcher(20, { floor: false }), null, false, true)];
const T_RIDER = [await template(() => RC.allianceRider(20, { floor: false }), 'iron_sword')];
const COATS = ['white', 'creamy', 'chestnut', 'brown', 'black', 'gray', 'darkbrown'];
const army = (name, templates, n, o = {}) => { const r = SF.createSurfacedArmy(scene, createModelArmy, { n, figures: templates.map(t => () => t), faceSets: EXPRESSIONS, expressions: ['shock', 'pain'], ...o }); r.name = name; return r; };
const CROWDS = {
  chu: army('Chu\'s bog-warriors', T_CHU, 140, { weapon: 'axe' }),
  foot: army('the alliance\'s foot', T_FOOT, 84, { weapon: 'sword' }),
  archers: army('the alliance\'s archers', T_ARCH, 52, { weapon: 'bow' }),
  horse: army('the alliance\'s horse', T_RIDER, 20, { kind: 'horse', weapon: 'sword', horses: ['brown', 'gray'].map(c => () => gameHorse({ name: 'crowdHorse ' + c, coat: COATS.indexOf(c), marking: 0, scale: HORSE_SIZE })) }),
};
const CROWD_OF = u => (u.side === 'chu' ? 'chu' : u.kind === 'archer' ? 'archers' : u.kind === 'horse' ? 'horse' : 'foot');
const showMeshes = (meshes, on) => { for (const m of meshes) m.visible = on; };
let DRAWN = {};
function drawCrowds(lists) { DRAWN = lists; for (const [k, c] of Object.entries(CROWDS)) { const L = lists[k]; if (!L?.length) { c.army.hide(); showMeshes(c.meshes, false); continue; } c.army.draw(L); showMeshes(c.meshes, true); } }

// ================================================================== the director
const D = await createDirector({ story, stage, cast: people, audioDir: null });
let now = 0;
const pose = (fig, w, t, q) => D.act(fig, w, t, q);
const play = (fig, mark, p, t = now, extra) => { const r = A.resolve(fig, { y: G0, ...mark }, p); pose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
const placed = (fig, p, t = now) => { const r = A.resolve(fig, { y: p.y ?? G0 }, p); pose(fig, r, t, r.q); return r; };
const headOf = (fig, up = .32) => { fig.updateMatrixWorld(true); return fig.head.localToWorld(v(0, up, 0)); };
const finite = p => p && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z);
/** The few sharp (cineCrowdShots.fewSharp); a head that is not where it should be (a figure not posed) is left out, and a lens that comes out NaN is replaced by a deep one. */
const lensFew = (c, few, o = {}) => { const heads = few.filter(f => f.visible !== false).map(f => headOf(f)).filter(finite);
  const out = heads.length ? CS.fewSharp(c, heads, { behind: o.behind ?? 6, min: o.min ?? .22, ...o }) : CS.deepLens(c, c.look, 8);
  return Number.isFinite(out.lens?.fstop) && (typeof out.lens.focus === 'number' ? Number.isFinite(out.lens.focus) : finite(out.lens.focus)) ? out : CS.deepLens(c, c.look, 4); };

// ================================================================== the battle (reedfordOpusPlan.js)
const BLAST_AT = { bolt: [12.4, -15.2], fire: [7.6, 23.4] };   // (the fire moved from (7.6, 19.8): see DELIVERY.md, the foot's lane)
const BATTLE = makeBattle({ startleEvents: [
  { t: battle(TT.strike + 30 * F), at: BLAST_AT.bolt, r: 6, kind: 'blast', side: 'ally' },
  { t: battle(TT.throw + 50 * F), at: BLAST_AT.fire, r: 6, kind: 'blast', side: 'ally' },
  { t: battle(TT.behind + 26 * F), at: [9.22, 11.4], r: 6, kind: 'down', side: 'ally' },
] });
/** The battle's men a full figure plays (his copy is not drawn while the figure is). */
const MAN = {
  archer: ['fa2:3', 'fa2:2', 'fa2:1', 'fa2:0', 'fa2:7', 'fa2:6', 'fa2:5', 'fa2:4'], shield: ['fs2:3', 'fs2:2', 'fs2:1', 'fs2:0'],   // allies 3-6 and the hero rank (fa2's front two ranks)
  march: ['fi1:0', 'fi1:1', 'fi1:2', 'fi1:3', 'fi1:4'], files: ['fi2:0', 'fi2:1', 'fi2:2', 'fi2:3', 'fi2:4'],
};
const releasesOf = new Map(); for (const e of BATTLE.events) if (e.kind === 'loose') { if (!releasesOf.has(e.who)) releasesOf.set(e.who, []); releasesOf.get(e.who).push(e.t); }
const drawOf = (id, b) => { const L = releasesOf.get(id); if (!L) return 0; for (const r of L) { if (b < r - 1.2) return 0; if (b <= r) return smooth(r - 1.1, r - .4, b); if (b < r + .35) return 1 - smooth(r, r + .3, b); } return 0; };
const seedOf = id => BATTLE.byId(id)?.seed ?? 1;

// ================================================================== arrows on two arcs (2.8)
// An arrow from a bow 30-80 m off at 45-52 m/s on one real arc flies nearly flat. Every flight is covered by a cut: it
// LEAVES on its own arc (`up` degrees), is in no picture for the middle of its flight, and ARRIVES on the real arc that
// ends IN what it strikes (`down` degrees).
const g9 = 9.8;
function leaveArc({ from, head, speed, up, release }) {
  const V = v(head[0] * speed * Math.cos(up * D2R), speed * Math.sin(up * D2R), head[1] * speed * Math.cos(up * D2R)), P0 = from.clone();
  return { release, speed, at(s) { const u = s - release, pos = P0.clone().addScaledVector(V, u); pos.y -= 4.9 * u * u; const vel = V.clone(); vel.y -= g9 * u; return { pos, dir: vel.clone().normalize(), vel, on: true, done: false }; } };
}
function arriveArc({ to, head, speed, down, hit }) {
  const V = v(head[0] * speed * Math.cos(down * D2R), -speed * Math.sin(down * D2R), head[1] * speed * Math.cos(down * D2R));
  return { hit, speed, dirAt: V.clone().normalize(), at(s) { const u = Math.min(0, s - hit), pos = to.clone().addScaledVector(V, u); pos.y -= 4.9 * u * u; const vel = V.clone(); vel.y -= g9 * u; return { pos, dir: vel.clone().normalize(), vel, on: s < hit, done: s >= hit }; } };
}
const unit2 = (dx, dz) => { const n = Math.hypot(dx, dz) || 1; return [dx / n, dz / n]; };
/** Where an arrow that arrives along `dir` and goes `sink` into a point stands: its middle (its point is along -Z of its mesh). */
const centreFor = (point, dir, sink, L = .98) => point.clone().addScaledVector(dir, sink - L / 2);
function stickTo(part, centre, dir) {
  if (!part) return { part: null, p: centre.clone(), q: new T.Quaternion().setFromUnitVectors(NEGZ, dir.clone().normalize()) };
  part.updateWorldMatrix(true, false);
  return { part, p: part.worldToLocal(centre.clone()), q: part.getWorldQuaternion(new T.Quaternion()).invert().multiply(new T.Quaternion().setFromUnitVectors(NEGZ, dir.clone().normalize())) };
}
const _q = new T.Quaternion();
const shownIn = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
function placeStuck(mesh, st) {
  if (st.part) { if (!shownIn(st.part)) { mesh.visible = false; return; } st.part.updateWorldMatrix(true, false); mesh.position.copy(st.part.localToWorld(st.p.clone())); mesh.quaternion.copy(st.part.getWorldQuaternion(_q).multiply(st.q)); }
  else { mesh.position.copy(st.p); mesh.quaternion.copy(st.q); }
  mesh.visible = true;
}
const STREAK_MAT = new T.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending });
const STREAK_GEO = new T.BoxGeometry(.03, .03, 1);
/** The film's own arrows (the close shots'): { mesh, spent, streak, leave, arrive, release, leaveEnd, arriveFrom, hit, stuck } */
const ARROWS = [];
function makeFilmArrow({ glow = false, leave = null, leaveEnd = null, arrive, arriveFrom, stuck, name }) {
  const mesh = AR.makeWarArrow(glow ? GLOW_ARROW : {}), spent = glow ? AR.makeWarArrow({ shaft: '#cdb894', head: '#d8d8d8', fletch: '#e8dcc8' }) : null, streak = new T.Mesh(STREAK_GEO, STREAK_MAT);
  for (const m of [mesh, spent, streak].filter(Boolean)) { m.visible = false; m.userData.noFrame = true; m.frustumCulled = false; scene.add(m); }
  const a = { name, glow, mesh, spent, streak, leave, leaveEnd, arrive, arriveFrom, hit: arrive.hit, stuck };
  ARROWS.push(a); return a;
}
function updateArrows(b, rate = 1, streaks = true) {
  for (const a of ARROWS) {
    a.mesh.visible = false; a.streak.visible = false; if (a.spent) a.spent.visible = false;
    let e = null;
    if (a.leave && b >= a.leave.release && b < a.leaveEnd) e = a.leave.at(b);
    else if (b >= a.arriveFrom && b < a.hit) e = a.arrive.at(b);
    if (e) { AR.placeArrow(a.mesh, e.pos, e.dir); const len = a.arrive.speed * rate / FPS; if (streaks && len > .3 && rate >= .25) { a.streak.visible = true; a.streak.position.copy(e.pos).addScaledVector(e.dir, -.49 - len / 2); a.streak.quaternion.setFromUnitVectors(POSZ, e.dir); a.streak.scale.set(1, 1, len); } continue; }
    if (b >= a.hit && a.stuck) { const m = a.spent && b > a.hit + 3 ? a.spent : a.mesh; placeStuck(m, a.stuck); }
  }
}

// ================================================================== act I: the shamans' glowing volley onto the shield line
const DECK = G0 + 2;
const KNEEL = { footL: [-.19, .12, 0], footR: [.17, -.2, 0], hips: [0, -.03, .44] }, STANCE = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] };
const sideOn = (from, to) => Math.atan2(to[1] - from.z, -(to[0] - from.x));   // a right-handed archer (bow in the left hand) side-on to `to`
function standBody(fig, mark, toward, { kneel = false, seed = 1, y = G0 } = {}) {
  const R0 = A.resolve(fig, { x: mark.x, z: mark.z, yaw: sideOn(mark, toward), y }, kneel ? KNEEL : STANCE);
  return s => ({ ...R0.q, x: R0.x, z: R0.z, yaw: R0.yaw, y, lean: (kneel ? .05 : 0) + .012 * Math.sin(s * 1.7 + seed), tilt: .012 * Math.sin(s * 1.3 + seed * 2.1), spine: -.012 * Math.sin(s * 2.3 + seed * 3.3) });
}
const kitOf = (fig, o = {}) => AR.createArcher(fig, { hand: 'L', root: scene, cheek: fig.userData.cheek ?? .045, ...o, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, back, ...rest } = q; pose(fig, { x, z, yaw, phase, stride, run, back }, now, rest); } });
// the shield men of fa2's line: allies 3-6, facing west; their boards over their heads under a falling volley (C2, C6)
const SHIELD_MARK = [[9.18, 4.2], [9.22, 6.6], [9.19, 9.0], [9.22, 11.4]].map(([x, z]) => ({ x, z, yaw: WEST }));
const SHIELD_MEN = [ally3, ally4, ally5, ally6];
const boardUp = (fig, p, a) => S.aimBoard(fig, p, { normal: [0, Math.sin(a), Math.cos(a)], up: [0, Math.cos(a), -Math.sin(a)] });
const PS = SHIELD_MEN.map(f => A.posesFor(f));
const GUARD = SHIELD_MEN.map((f, j) => A.blendPose(PS[j].ready, PS[j].shieldBrace, [.4, .55, .3, .45][j], f));
const UPP = [
  boardUp(ally3, add(PS[0].shieldHigh, { headYaw: .35, headPitch: -.1 }), .92),
  boardUp(ally4, add(A.blendPose(PS[1].shieldBrace, PS[1].shieldHigh, .5, ally4), { crouch: .12 }), .8),
  boardUp(ally5, add(A.blendPose(PS[2].shieldHigh, PS[2].shieldCrush, .45, ally5), { twist: -.28 }), .95),
  boardUp(ally6, A.blendPose(PS[3].shieldHigh, PS[3].shieldBrace, .3, ally6), .88),
];
const G1 = TT.glowhit, GV = [17, 21, 27, 31].map(n => G1 + n * F);           // the first glowing volley's arrivals in the four boards (act I: battle = film)
const BV = { behind: B.behind, h5: B.behind + 25 * F, h6: B.behind + 26 * F, g: B.behind + 24 * F };   // the second: the ground, Ally 5's board, Ally 6's chest (C3)
const ally6Hit = { t: BV.h6, dir: [1, 0], w: 1.4 };
const ally6Fall = A.collapse(ally6, { at: BV.h6 + F, kind: 'knees', from: s => GUARD[3], mark: SHIELD_MARK[3], dir: [1, 0], ground: G0 });
const shieldActs = SHIELD_MEN.map((fig, j) => {
  const idle = A.idle(61 + 7 * j, { base: GUARD[j], kinds: ['shiftFoot', 'glance'], period: 1.2, energy: .6, carry: { L: 'board' } });
  const beats = [];
  const up = (at, hit, o = {}) => beats.push({ name: 'the board up', at, wind: o.wind ?? GUARD[j], hit, anticipation: o.anticipation ?? 3, top: 0, strike: o.strike ?? 5, hold: o.hold ?? 400, settle: 8, over: .05, then: o.then ?? hit, show: false });
  if (j === 0) { up(G1 + 6 * F, UPP[0], { hold: 24 }); up(G1 + 32 * F, add(A.blendPose(UPP[0], GUARD[0], .5, ally3), { headYaw: -.42 }), { wind: UPP[0], hold: 400 }); }
  if (j === 1) { up(G1 + 9 * F, UPP[1], { hold: 20 }); up(G1 + 26 * F, boardUp(ally4, add(A.blendPose(PS[1].shieldBrace, PS[1].shieldCrush, .85, ally4), { headPitch: -.1 }), .8), { wind: UPP[1] }); }
  if (j === 2) { up(G1 + 4 * F, UPP[2]); up(B.behind + 6 * F, add(A.blendPose(UPP[2], GUARD[2], .6, ally5), { headPitch: .15 }), { wind: UPP[2], anticipation: 4, strike: 8, hold: 2 }); up(B.behind + 17 * F, UPP[2], { wind: GUARD[2], anticipation: 1, strike: 4 }); }
  if (j === 3) { up(G1 + 12 * F, add(GUARD[3], { headPitch: .38 }), { strike: 6, hold: 6 }); up(G1 + 21 * F, UPP[3], { wind: add(GUARD[3], { headPitch: .38 }), anticipation: 0, strike: 5, hold: 12 }); up(G1 + 38 * F, add(GUARD[3], { headPitch: .1 }), { wind: UPP[3], anticipation: 2, strike: 8 });
    up(B.behind + 20 * F, add(A.blendPose(GUARD[3], UPP[3], .4, ally6), { headPitch: .3 }), { anticipation: 2, strike: 6 }); }
  return A.act(fig, { base: idle, beats, life: s => ({ spine: -.02 * Math.sin(s * 3.3 + j), headYaw: .04 * Math.sin(s * 2.7 + j * 2) }) });
});
const HITS = [[], [], [], []];   // each shield man's arrivals (stagger)
function shieldManAt(j, s) {
  const fig = SHIELD_MEN[j], m = SHIELD_MARK[j];
  if (j === 3 && s > BV.h6 + F) { const p = ally6Fall(s); return placed(fig, p.lie ? { ...p } : p); }
  let p = shieldActs[j](s);
  if (j === 3 && s < B.behind + 20 * F && s > B.behind - .1) p = add(p, { headYaw: -.55 * (1 - smooth(B.behind + 18 * F, B.behind + 22 * F, s)) });   // (he looks at the fire burning to the south, his board let down)
  const st = AR.stagger(HITS[j], s, { mass: 1, facing: WEST });
  return play(fig, { x: m.x + st.push[0], z: m.z + st.push[1], yaw: m.yaw }, add(p, { lean: st.lean, spine: st.spine, twist: st.twist, tilt: st.tilt, headPitch: st.headPitch }));
}
HITS[0].push({ t: GV[0], dir: [1, 0], w: .7 }); HITS[1].push({ t: GV[1], dir: [1, 0], w: .7 }); HITS[2].push({ t: GV[2], dir: [1, 0], w: .6 }, { t: BV.h5, dir: [1, 0], w: .7 }); HITS[3].push({ t: GV[3], dir: [1, 0], w: .8 }, ally6Hit);

// the five shamans on the deck (2: shamans)
const SH_POS = [[-61.2, -27.6], [-62.3, -25.9], [-61.0, -24.1], [-62.4, -22.5], [-60.6, -29.6]], SH_REL = [16, 19, 23, 26, 34];
const SH_KIT = shamans.map(f => kitOf(f, { cheek: .055, arrow: GLOW_ARROW }));
const SH_TARGET = [0, 1, 2, 3].map(j => [SHIELD_MARK[j].x, SHIELD_MARK[j].z]).concat([[5.8, 9.0]]);
const SH_SEQ = shamans.map((f, i) => {
  const mark = { x: SH_POS[i][0], z: SH_POS[i][1] }, body = standBody(f, mark, SH_TARGET[i], { seed: 3 + i, y: DECK });
  const from = v(mark.x, DECK + 1.4, mark.z), head = unit2(SH_TARGET[i][0] - mark.x, SH_TARGET[i][1] - mark.z), sky = from.clone().add(v(head[0] * 36, 32, head[1] * 36));
  const seq = SH_KIT[i].shots([{ release: AR.releaseAt(TT.shamans + SH_REL[i] * F), target: sky, speed: 50, beats: { take: false, set: 24, hold: 16 }, bodyAt: body, then: 'hold', clear: .85, name: `shaman ${i}` }]);
  seq.solveAll(); return { fig: f, seq, body, head };
});
// where each glowing arrow of the first volley goes in (the board's sky-side face; the ground), on the frame it arrives
const SINK_BOARD = .035, SINK_CHEST = .1, SINK_GROUND = .16;
function boardPoint(fig, at = [.08, .12]) { fig.updateMatrixWorld(true); return fig.props.shield.localToWorld(v(at[0], -(fig.props.shield.userData.face ?? .185), at[1])); }
const FIRST = SH_SEQ.map((S_, i) => {
  const sh = S_.seq.list[0], hit = i < 4 ? GV[i] : G1 + 38 * F, down = 50;
  let point, part = null, dir;
  const head = S_.head;
  const d = v(head[0] * Math.cos(down * D2R), -Math.sin(down * D2R), head[1] * Math.cos(down * D2R));
  if (i < 4) { shieldManAt(i, hit); point = boardPoint(SHIELD_MEN[i], [[.08, .12], [-.1, .16], [.06, .1], [.2, .1]][i]); part = SHIELD_MEN[i].props.shield; }
  else point = v(SH_TARGET[4][0], G0, SH_TARGET[4][1]);
  const centre = centreFor(point, d, i < 4 ? SINK_BOARD : SINK_GROUND);
  const arrive = arriveArc({ to: centre, head, speed: 50, down, hit });
  const a = makeFilmArrow({ glow: true, arrive, arriveFrom: TT.arc, stuck: stickTo(part, centre, d), name: `shaman ${i}'s arrow` });
  return { a, sh, arrive, flight: { release: sh.release, hit, speed: 50, at: s => (s < TT.arc ? sh.flight.at(s) : arrive.at(s)) } };
});
const fx = createMagicFx(scene, { ground: G });
fx.arrows({ id: 'the shamans\' first volley', star: .5, shots: FIRST.map((q, i) => ({ release: q.sh.release, flight: q.flight, eyes: shamans[i].userData.eyes, eyeK: 2.4, bow: s => shamans[i].props.bow.getWorldPosition(v()), mesh: q.a.mesh })) });
// Archer 3 kneels behind Ally 6 (glowhit)
const RANK = [[10.6, 4.24, true], [10.6, 6.61, true], [10.6, 8.98, true], [10.6, 11.38, true], [12.2, 4.21, false], [12.2, 6.61, false], [12.2, 9.04, false], [12.2, 11.39, false]];
const AK = archers.map(f => kitOf(f));
const CHU_FRONT = -20;
const rankBody = archers.map((f, i) => standBody(f, { x: RANK[i][0], z: RANK[i][1] }, [CHU_FRONT, RANK[i][1]], { kneel: RANK[i][2], seed: 5 + i }));

// ================================================================== act II: the alliance answers (the hero rank: fa2's front two ranks)
const ORDER_B = battle(TT.galen + 38 * F);                        // the order + 5 frames (the plan's ORDER)
const ORD1 = AR.rankOrder(8, { order: ORDER_B, react: [.2, .55], seed: 5, since: B.galen });
const V2 = { 5: battle(TM2.release + 1e-6) - F / 2, 6: battle(23.05), 0: battle(23.55), 3: battle(24.05), 1: battle(24.6), 2: battle(TT.slow + .2) + .19, 4: battle(TT.slow + .2) + .24, 7: battle(TT.slow + .2) + .29 };
const ORD3 = AR.rankOrder(8, { order: B.volleys + .55, react: [.05, .5], seed: 9, since: B.volleys - 1 });
// (the first volley's releases go to the archers by their second's: each needs 1.9 s from one to the next; archer 5 holds for his own shot)
{ const sorted = [...ORD1].sort((a, b) => a.release - b.release), who = [0, 1, 2, 3, 4, 6, 7].sort((a, b) => V2[a] - V2[b]); who.forEach((i, k) => { ORD1[i] = sorted[k]; if (ORD1[i].release > V2[i] - 1.95) ORD1[i] = { ...ORD1[i], release: AR.releaseAt(V2[i] - 1.95) }; }); }
const ALOFT = 40, DOWN2 = 52;
const CHU_MARK = { 2: [-16.68, 3.4], 9: [-19.07, 4.9], 3: [-18.16, 6.6], 4: [-16.68, 9.8], 11: [-18.89, 8.3] };
const V2_TARGET = { 1: { bog: 2, at: B.land + 8 * F, part: 'chest' }, 2: { bog: 9, at: B.land + 14 * F, part: 'board' }, 6: { bog: 4, at: B.land + 20 * F, part: 'chest' }, 7: { bog: 11, at: B.land + 26 * F, part: 'board' },
  0: { ground: [-17.6, 5.6], at: B.land + 4 * F }, 3: { ground: [-16.9, 7.9], at: B.land + 17 * F }, 4: { ground: [-18.2, 2.6], at: B.land + 32 * F }, 5: { bog: 3, at: battle(TM2.hit + 1e-6), part: 'chest' } };
// Chu's five of the close shots (hit2, land), facing east; Bog 3 turned toward the lens
const PB_ = Object.fromEntries(Object.keys(CHU_MARK).map(k => [k, A.posesFor(bogs[k])]));
const chuGuard = k => (bogs[k].props.shield ? A.blendPose(PB_[k].ready, PB_[k].shieldBrace, .45, bogs[k]) : PB_[k].ready);
const chuUp = (k, a) => S.aimBoard(bogs[k], add(PB_[k].shieldHigh, { crouch: .1 }), { normal: [0, Math.sin(a), Math.cos(a)], up: [0, Math.cos(a), -Math.sin(a)] });
const CHU_HITS = { 2: [], 3: [], 4: [], 9: [], 11: [] };
const H3 = V2_TARGET[5].at;
const chuActs = {
  3: A.act(bogs[3], { base: A.idle(301, { base: chuGuard(3), kinds: ['shiftFoot', 'glance'], period: 1.1, energy: .7, carry: { L: 'board' } }), beats: [{ name: 'he looks up', at: B.hit2, wind: chuGuard(3), hit: add(chuGuard(3), { headPitch: .35 }), anticipation: 1, strike: 3, hold: 400, settle: 8, show: false }] }),
  9: A.act(bogs[9], { base: A.idle(309, { base: chuGuard(9), kinds: ['shiftFoot', 'glance'], period: 1.1, energy: .7, carry: { L: 'board' } }), beats: [
    { name: 'to the struck man', at: H3 + 2 * F, wind: chuGuard(9), hit: add(A.blendPose(chuGuard(9), PB_[9].shieldHigh, .45, bogs[9]), { twist: -.45, headYaw: -.6, lean: -.12 }), anticipation: 2, strike: 4, hold: 10, settle: 10, show: false },
    { name: 'the board over his head', at: B.land + 3 * F, wind: chuGuard(9), hit: chuUp(9, 1.05), anticipation: 2, strike: 5, hold: 18, settle: 8, then: chuUp(9, 1.05), show: false },
    { name: 'he looks over the rim', at: B.land + 30 * F, wind: chuUp(9, 1.05), hit: add(A.blendPose(chuUp(9, 1.05), chuGuard(9), .65, bogs[9]), { headPitch: .1 }), anticipation: 3, strike: 6, hold: 400, show: false }] }),
  11: A.act(bogs[11], { base: A.idle(311, { base: chuGuard(11), kinds: ['shiftFoot', 'glance'], period: 1.0, energy: .7, carry: { L: 'board' } }), beats: [
    { name: 'to the struck man', at: H3 + 4 * F, wind: chuGuard(11), hit: add(chuGuard(11), { twist: .4, headYaw: .65 }), anticipation: 2, strike: 4, hold: 18, settle: 10, show: false },
    { name: 'the board over his head', at: B.land + 10 * F, wind: chuGuard(11), hit: chuUp(11, 1.1), anticipation: 2, strike: 5, hold: 400, then: chuUp(11, 1.1), show: false }] }),
  2: A.act(bogs[2], { base: A.idle(302, { base: chuGuard(2), kinds: ['shiftFoot', 'glance'], period: 1.2, energy: .7 }), beats: [] }),
  4: A.act(bogs[4], { base: A.idle(304, { base: chuGuard(4), kinds: ['shiftFoot', 'chinUp'], period: 1.0, energy: .7 }), beats: [] }),
};
const CHU_YAW = { 3: EAST + .55, 9: EAST, 11: EAST, 2: EAST + .1, 4: EAST - .15 };
const chuFalls = {};
// (diagnostic: the first time a figure comes out of a pose with a head that is not a number, what went into it is said once)
const NAN_SEEN = new Set(), badKeys = o => Object.entries(o ?? {}).filter(([, x]) => (typeof x === 'number' && !Number.isFinite(x)) || (Array.isArray(x) && x.some(y => typeof y === 'number' && !Number.isFinite(y)))).map(([k]) => k);
function nanCheck(fig, where, info = {}) { fig.updateMatrixWorld(true); const h = fig.head.getWorldPosition(v()); if (Number.isFinite(h.x + h.y + h.z) || NAN_SEEN.has(fig.name + where)) return;
  NAN_SEEN.add(fig.name + where); const chain = []; for (let o = fig.head; o; o = o.parent) chain.push(o.name + ':' + [o.position.x, o.rotation.x, o.rotation.y, o.scale.x].map(n => Number.isFinite(n) ? 'ok' : 'NaN').join('/'));
  console.warn('NAN', fig.name, where, JSON.stringify({ ...info, chain: chain.slice(0, 8) })); }
function chuManAt(k, s) {
  const fig = bogs[k], [x, z] = CHU_MARK[k], mark = { x, z, yaw: CHU_YAW[k] };
  if (chuFalls[k] && s > chuFalls[k].at) { const p = chuFalls[k](s), r = placed(fig, p); nanCheck(fig, 'fall', { s, bad: badKeys(p), rq: badKeys(r.q) }); return r; }
  const st = AR.stagger(CHU_HITS[k], s, { mass: k === 3 ? 1 / 1.3 : 1, facing: mark.yaw }), p = add(chuActs[k](s), { lean: st.lean, spine: st.spine, twist: st.twist, tilt: st.tilt, headPitch: st.headPitch });
  const r = play(fig, { ...mark, x: x + st.push[0], z: z + st.push[1] }, p); nanCheck(fig, 'stand', { s, bad: badKeys(p), rq: badKeys(r.q), st: badKeys(st), push: st.push });
  return r;
}
// the hero rank's shots: the first volley (the order), the second (the archer's shot and his rank's), the third (volleys)
const groundNear = (x, z, i, n) => [x + (hash(i, n) - .5) * 3, z + (hash(i, n + 1) - .5) * 4];
const SECOND = {};
const HERO_SEQ = archers.map((f, i) => {
  const list = [];
  const sky = (from, to) => { const h = unit2(to[0] - from.x, to[1] - from.z); return from.clone().add(v(h[0] * 34, 34 * Math.tan(ALOFT * D2R), h[1] * 34)); };
  const from = v(RANK[i][0], G0 + 1.4, RANK[i][1]);
  if (i !== 5) list.push({ release: ORD1[i].release, beats: { ...ORD1[i].beats }, v: 1, to: groundNear(-18.5, RANK[i][1] - 1, i, 1) });
  list.push({ release: AR.releaseAt(V2[i]), beats: i === 5 ? { take: false, draw: 18, raise: 5, hold: 10, set: 30 } : { take: true, set: 3, hold: 8 }, v: 2, to: V2_TARGET[i].ground ?? CHU_MARK[V2_TARGET[i].bog] });
  list.push({ release: ORD3[i].release, beats: { ...ORD3[i].beats, take: true }, v: 3, to: groundNear(-22, RANK[i][1] - 2, i, 7) });
  const specs = list.map(q => ({ release: q.release, target: sky(from, q.to), speed: 48, beats: q.beats, bodyAt: rankBody[i], then: q.v === 2 && i === 5 ? 'hold' : undefined, clear: .85, name: `archer ${i} volley ${q.v}`, v: q.v, goal: q.to }));
  let seq = null;
  for (const keep of [[1, 2, 3], [2, 3], [1, 2], [2]]) { try { seq = AK[i].shots(specs.filter(q => keep.includes(q.v))); if (keep.length < 3) console.warn(`archer ${i}: volleys ${keep.join(', ')} only`); break; } catch (e) { console.warn(`archer ${i} (${keep}): ${e.message}`); } }
  seq.solveAll(); return seq;
});
const SLOW_HEROES = [5, 1, 0, 6, 3];
// the arrivals of the hero rank's arrows (two arcs: seen leaving for .5 s, arriving for the last 1.8 s)
const LEAVE_SEEN = .5, ARRIVE_SEEN = 1.8;
const HERO_ARROWS = [];
function heroArrivals() {
  for (const [i, seq] of HERO_SEQ.entries()) for (const sh of seq.list) {
    const tgt = sh.v === 2 ? V2_TARGET[i] : null, to = sh.goal, from = v(RANK[i][0], G0 + 1.4, RANK[i][1]);
    const head = unit2(to[0] - from.x, to[1] - from.z), down = tgt?.part === 'chest' ? 40 : DOWN2;
    const d = v(head[0] * Math.cos(down * D2R), -Math.sin(down * D2R), head[1] * Math.cos(down * D2R));
    const hit = tgt ? tgt.at : sh.release + 2.2 + .15 * hash(i, sh.v);
    let point, part = null, sink = SINK_GROUND;
    if (tgt?.bog !== undefined) {
      const k = tgt.bog, fig = bogs[k];
      if (tgt.part === 'chest') { chuManAt(k, hit); fig.updateMatrixWorld(true); const dep = fig.spec?.torso?.size?.[2] ?? .3; point = fig.chest.localToWorld(v(k === 3 ? .18 : (k === 2 ? -.12 : .12), k === 3 ? .05 : .15, -dep / 2 - .03)); part = fig.chest; sink = SINK_CHEST; }
      else { chuManAt(k, hit); point = boardPoint(fig, k === 9 ? [.05, -.12] : [-.08, -.1]); part = fig.props.shield; sink = SINK_BOARD; }
    } else point = v(to[0], G0, to[1]);
    const centre = centreFor(point, d, sink), arrive = arriveArc({ to: centre, head, speed: 48, down, hit });
    const leaveEnd = i === 5 && sh.v === 2 ? battle(TT.hit2 + 1e-6) : Math.min(sh.release + LEAVE_SEEN, hit - .05);
    const a = makeFilmArrow({ arrive, arriveFrom: i === 5 && sh.v === 2 ? leaveEnd : hit - ARRIVE_SEEN, stuck: stickTo(part, centre, d), name: `archer ${i} volley ${sh.v}` });
    a.leaveSeq = sh; a.leaveEnd = leaveEnd;
    HERO_ARROWS.push(a);
    if (i === 5 && sh.v === 2) SECOND.archer = { a, sh, arrive, leaveEnd };
    if (tgt?.part === 'chest') { CHU_HITS[tgt.bog].push({ t: hit, dir: head, w: tgt.bog === 3 ? 1.3 : 1 }); const k = tgt.bog;
      chuFalls[k] = Object.assign(A.collapse(bogs[k], { at: hit + F, kind: 'knees', from: s => chuActs[k](Math.min(s, hit)), mark: { x: CHU_MARK[k][0], z: CHU_MARK[k][1], yaw: CHU_YAW[k] }, dir: [-head[0], -head[1]].map(c => -c), ground: G0, stay: k === 3 }), { at: hit + F }); }
    if (tgt?.part === 'board') CHU_HITS[tgt.bog].push({ t: hit, dir: head, w: .7 });
  }
}
// (the falls must exist before any arrival that is posed at a later time is solved: chest hits first)
heroArrivals();
// the second glowing volley (C3): three arrivals, loosed off screen under `landing`
const SECOND_GLOW = [{ to: 'ground', at: BV.g }, { to: 'board', at: BV.h5 }, { to: 'chest', at: BV.h6 }].map((q, k) => {
  const from = v(SH_POS[[3, 1, 4][k]][0], DECK + 1.4, SH_POS[[3, 1, 4][k]][1]);
  let point, part = null, sink = SINK_GROUND, down = 47;
  if (q.to === 'ground') point = v(9.19 - 1.2, G0, 9.3);
  else if (q.to === 'board') { shieldManAt(2, q.at); point = boardPoint(ally5, [-.12, .2]); part = ally5.props.shield; sink = SINK_BOARD; }
  else { shieldManAt(3, q.at - 1e-4); ally6.updateMatrixWorld(true); const dep = ally6.spec?.torso?.size?.[2] ?? .3; point = ally6.chest.localToWorld(v(.14, .1, -dep / 2 - .03)); part = ally6.chest; sink = SINK_CHEST; down = 40; }
  const head = unit2(point.x - from.x, point.z - from.z), d = v(head[0] * Math.cos(down * D2R), -Math.sin(down * D2R), head[1] * Math.cos(down * D2R));
  const centre = centreFor(point, d, sink), arrive = arriveArc({ to: centre, head, speed: 50, down, hit: q.at });
  const a = makeFilmArrow({ glow: true, arrive, arriveFrom: q.at - 1.6, stuck: stickTo(part, centre, d), name: `the second glowing volley ${k}` });
  return { a, arrive };
});
fx.arrows({ id: 'the shamans\' second volley', star: .5, shots: SECOND_GLOW.map(q => ({ release: q.arrive.hit - 1.6, flight: { release: q.arrive.hit - 1.6, hit: q.arrive.hit, speed: 50, at: q.arrive.at }, mesh: q.a.mesh })) });
// Galen's two orders (C4)
const PG = A.posesFor(galen), GSTAND = A.idle(3, { base: PG.heroStand, kinds: ['glance', 'shiftFoot'], energy: .5, alive: 1.3, arms: .3, carry: 'R' });
const G_UP = { ...PG.commandRaise, ...A.reach(galen, PG.commandRaise, { side: 'R', toward: [.2, 1, .1], extend: 1, blade: 'arm' }) };
const G_DOWN = { ...PG.commandPoint, ...A.reach(galen, PG.commandPoint ?? PG.heroStand, { side: 'R', toward: [.1, .02, 1], extend: 1, blade: 'arm' }) };
const galenAct = A.act(galen, { base: GSTAND, beats: [
  { name: '"Archers!"', at: battle(TT.galen + 14 * F), wind: add(PG.heroStand, { lean: .08 }), hit: G_UP, anticipation: 5, top: 1, strike: 4, hold: 15, settle: 4, then: G_UP, show: false },
  { name: '"Loose!"', at: battle(TT.galen + 33 * F), wind: add(G_UP, { lean: -.08, spine: -.05 }), hit: G_DOWN, anticipation: 4, top: 0, strike: 3, hold: 16, settle: 12, then: G_DOWN, show: false }] });
const GALEN_MARK = { x: 9.6, z: 14.0, yaw: WEST - .25 };
const TRAIL = createArrowTrail(scene, { size: .09, life: .16, opacity: .7 });
/** Pose the hero rank at battle time b (the second volley's archer 5 on his own leaving flight, his arrow's trail in slow motion). */
function heroRank(b, which = [0, 1, 2, 3, 4, 5, 6, 7], extra = {}) {
  for (const i of which) { const body = rankBody[i](b), x = extra[i]; HERO_SEQ[i].at(b, x ? add(body, x(b)) : body, { rate: battle.rate(now) }); }
}
function heroLeaving(b) {   // the hero rank's own arrows (archer.shots places them on their leaving arcs): hidden once out of their leaving window
  for (const a of HERO_ARROWS) { const sh = a.leaveSeq; if (b >= sh.release + .02 && b >= a.leaveEnd) sh.mesh.visible = false; if (sh.streak && b >= a.leaveEnd) sh.streak.visible = false; }
}

// ================================================================== act III: the foot on the battle's tracks
/** A full figure on a battle man's own track (sampled every 0.2 s of battle time), running as BODY_ACTING S4's runners and standing when he stops. */
function onTrack(fig, id, from, to, { carry = 'shield', who = {}, stand = null } = {}) {
  const keys = []; for (let b = from; b <= to + 1e-6; b += .2) { const w = BATTLE.where(id, b); keys.push([b, w.x, w.z]); }
  const rt = route(keys, { leg: fig }), P = A.posesFor(fig), base = stand ?? A.idle(hash(fig.id ?? 1, 3) * 99 | 0, { base: fig.props.shield ? A.blendPose(P.ready, P.shieldBrace, .4, fig) : P.heroStand, kinds: ['shiftFoot', 'glance', 'chinUp'], period: 1.0, energy: .8, carry: fig.props.shield ? { L: 'board' } : 'R' });
  return (b, t, more = {}) => {
    const w = rt(b), k = smooth(.6, 1.6, w.speed ?? 0);
    if (k > .02) { const rs = A.runStyle(w, { carry, who, weight: .6 }); pose(fig, { ...w, stride: (w.stride ?? 1) }, t, { ...rs, ...more }); }
    else play(fig, { x: w.x, z: w.z, yaw: more.yaw ?? WEST }, add(base(b), more), t);
    return w;
  };
}
const MARCH5 = [ally1, ally2, ally0, balin, jin0], FILES5 = [tusker, jin1, ally7, ally8, ally9];
const marchRun = MARCH5.map((f, i) => onTrack(f, MAN.march[i], B.march - 1, B.runin + 1.5, { carry: f === jin0 ? 'heavy' : 'shield', who: { phase: i * 1.3, cadence: 1 + .03 * (i - 2), lean: 1 + .04 * i } }));
const runinRun = MARCH5.map((f, i) => onTrack(f, MAN.march[i], B.runin - 1, B.runin + 2, { carry: f === jin0 ? 'heavy' : 'shield', who: { phase: i * 1.1 + .4, cadence: 1 + .03 * (2 - i) } }));
const filesRun = FILES5.map((f, i) => onTrack(f, MAN.files[i], B.files - 1.5, B.files + 3, { carry: f === tusker || f === jin1 ? 'heavy' : 'shield', who: { phase: i * 1.7 } }));
const runLens = (id, man, { from, to, side, h, fov, roll = 0, rise = 0, open = 0, toward = 0 }) => t => {
  const k = clamp((t - TT[id]) / (END[id] - TT[id])), b = battle(t), w = BATTLE.where(man, b), d = lerp(from, to, k);
  return { pos: v(w.x - d, G0 + h + rise * k, w.z + side), look: v(w.x, G0 + 1.15 + .2 * k * rise, w.z + toward * k), fov: fov + open * k, roll };
};

// ================================================================== act IV: the wedge (five full mounts on the riders' tracks)
const MOUNTS = riders.map((rider, i) => ({ rider, horse: horses[i], mount: R.createMount(horses[i], rider, q => { const { x, z, yaw, ...rest } = q; pose(rider, { x, z, yaw, phase: 0, stride: 0 }, now, rest); }) }));
function trackPath(horse, id, from, to, { phase = 0, tempo = 1, stopAt = null, rear = null } = {}) {
  const w0 = BATTLE.where(id, from), keys = [[from - 1, w0.x, w0.z, { stop: true }]];
  let last = null; for (let b = from; b <= to + 1e-6; b += .25) { const w = BATTLE.where(id, b), s = BATTLE.state(id, b).speed; if (stopAt && b > stopAt) break; keys.push([b, w.x, w.z, s < .3 ? { stop: true } : {}]); last = w; }
  if (stopAt) { const w = BATTLE.where(id, stopAt); keys.push([stopAt, w.x - .6, w.z, { stop: true }], [to + 2, w.x - .6, w.z, { stop: true }]); }
  return R.ridePath(keys, { groundAt: reedfordGround, size: HORSE_SIZE, horse, phase, tempo, ...(stopAt ? { skids: [[stopAt - .55, stopAt]] } : {}), ...(rear ? { rears: [rear] } : {}) });
}
const RIDER_MEN = { base: ['fc1:2', 'fc3:5', 'fc2:0', 'fc1:1', 'fc1:0'], into: { 3: 'fc1:1' }, saddle: { 3: 'fc3:4' }, bowled: { 3: 'fc2:1' } };
const W0 = B.horse - .2, W1 = B.through + 1.3;
const STOP0 = battle(TT.through + .48);
const PATHS = RIDER_MEN.base.map((id, i) => trackPath(horses[i], id, W0, W1, { phase: [.1, .45, .7, .25, .85][i], tempo: [1, .95, 1.05, .97, 1.03][i], ...(i === 0 ? { stopAt: STOP0, rear: { at: STOP0 + 2 * F, up: 9, hold: 20, down: 7 } } : {}) }));
const PATHS3 = Object.fromEntries(['into', 'saddle', 'bowled'].map(k => [k, trackPath(horses[3], RIDER_MEN[k][3], W0, W1, { phase: .25, tempo: .97 })]));
PATHS3.through = trackPath(horses[3], 'fc1:1', W0, W1, { phase: .25, tempo: .97, stopAt: STOP0 + .9 });
const pathOf = (i, id) => (i === 3 && PATHS3[id] ? PATHS3[id] : PATHS[i]);
// each rider's sword: carried forward and up, at his own carry; a cut from the saddle (wound up 9, down 3, through 5)
const RCARRY = riders.map((r, i) => A.reach(r, {}, { side: 'R', toward: [.35 + .1 * (i % 2), .55 + .08 * i, .75], extend: .85, blade: 'arm' }));
const RWIND = riders.map(r => A.reach(r, {}, { side: 'R', toward: [.25, .95, -.35], extend: .75, blade: 'arm' }));
const RHIT = riders.map(r => A.reach(r, {}, { side: 'R', toward: [.55, -.6, .35], extend: 1, blade: 'arm' }));
const RTHRU = riders.map(r => A.reach(r, {}, { side: 'R', toward: [.35, -.75, -.45], extend: .95, blade: 'arm' }));
const RALOFT = riders.map(r => A.reach(r, {}, { side: 'R', toward: [.45, .95, -.28], extend: 1, blade: 'arm' }));
function cutKeys(i, b, tc) {
  const f = (b - tc) * FPS;
  if (f < -9 || f > 22) return null;
  if (f < 0) return { arm: A.blendPose(RCARRY[i], RWIND[i], smooth(-9, -1, f)), lean: .1 * smooth(-9, 0, f) };
  if (f < 3) return { arm: A.blendPose(RWIND[i], RHIT[i], smooth(0, 3, f)), lean: .2, twist: .3, tilt: -.3 };
  if (f < 8) return { arm: A.blendPose(RHIT[i], RTHRU[i], smooth(3, 8, f)), lean: .2, twist: .3, tilt: -.3 };
  return { arm: A.blendPose(RTHRU[i], RCARRY[i], smooth(8, 22, f)), lean: .2 * (1 - smooth(8, 22, f)) };
}
/** When a rider's path is level with x (his sword reaches a man there). */
function passTime(path, x, from, to) { let lo = from, hi = to; for (let n = 0; n < 40; n++) { const m = (lo + hi) / 2; if (path.at(m).x > x) lo = m; else hi = m; } return (lo + hi) / 2; }
const rightOf = yaw => [Math.cos(yaw), -Math.sin(yaw)];
// the men of Chu struck from the saddle (C7: no man of Chu is in two places in one act): each placed beside the rider's way at the moment he passes
function struckBeside(i, path, x0, side, from, to) {
  const tc = passTime(path, x0, from, to), st = path.at(tc), r = rightOf(st.yaw);
  return { tc, x: st.x - .3, z: st.z + r[1] * side * 1.65, yaw: facing(st.x - (st.x - .3), r[1] * -side) };
}
const CUT0 = struckBeside(0, PATHS[0], -18.1, 1, B.into, END.into ? battle(END.into) : B.saddle);
const CUT1 = struckBeside(1, PATHS[1], -18.1, 1, B.saddle - .6, battle(END.saddle) + .6);
const BOWL = (() => { const tc = passTime(PATHS[2], -20.6, B.bowled - .5, battle(END.bowled) + .5), st = PATHS[2].at(tc); return { tc, x: st.x - 1.2, z: st.z + .2, at: tc - .04 }; })();
const STRUCK = [
  { fig: bogs[10], ...CUT0, by: 0, kind: 'cut', line: [bogs[17], bogs[15], bogs[16]], shot: 'into' },
  { fig: bogs[5], ...CUT1, by: 1, kind: 'cut', line: [bogs[18], bogs[19]], shot: 'saddle' },
];
for (const s of STRUCK) { s.yaw = facing(1, 0); const P = A.posesFor(s.fig); s.P = P; s.guard = s.fig.props.shield ? A.blendPose(P.ready, P.shieldBrace, .6, s.fig) : P.ready;
  s.braced = s.fig.props.shield ? add(A.blendPose(P.shieldBrace, P.shieldHigh, .3, s.fig), { lean: .12, crouch: .1 }) : add(P.ready, { lean: .1, crouch: .12 });
  s.act = A.act(s.fig, { base: A.idle(500 + s.by, { base: s.guard, kinds: ['shiftFoot'], period: .9, energy: .8, carry: s.fig.props.shield ? { L: 'board' } : 'R' }), beats: [{ name: 'he braces', at: s.tc - 2, wind: s.guard, hit: s.braced, anticipation: 2, strike: 5, hold: 400, then: s.braced, show: false }] });
  s.fall = A.collapse(s.fig, { at: s.tc + F, kind: 'back', from: q => s.act(Math.min(q, s.tc)), mark: { x: s.x, z: s.z, yaw: s.yaw }, dir: [-.3, s.z > 0 ? .9 : -.9], ground: G0, drop: true }); }
// the lines that brace beside them: each his board up on his own beat, turning after the horse, then his head to the man cut down
function lineMen(s) { return s.line.map((fig, j) => { const P = A.posesFor(fig), g = fig.props.shield ? A.blendPose(P.ready, P.shieldBrace, .5, fig) : P.ready, up = fig.props.shield ? add(A.blendPose(P.shieldBrace, P.shieldHigh, .25 + .15 * j, fig), { lean: .1, crouch: .08 * j }) : add(P.ready, { lean: .14, crouch: .1 });
  const z = s.z + (s.z > 0 ? 1 : -1) * (1.5 + 1.7 * j), x = s.x - .2 * j + (j === 2 ? -.8 : 0);
  return { fig, x, z, yaw: EAST + (j - 1) * .12, act: A.act(fig, { base: A.idle(520 + j, { base: g, kinds: ['shiftFoot', 'glance'], period: 1, energy: .8, carry: fig.props.shield ? { L: 'board' } : 'R' }), beats: [
    { name: 'the board up', at: s.tc - 1.6 - .2 * j, wind: g, hit: up, anticipation: 2, strike: 5, hold: 30 + 4 * j, settle: 10, then: up, show: false },
    { name: 'he turns after the horse', at: s.tc + .1 + .07 * j, wind: up, hit: add(up, { twist: -.35, headYaw: .7 }), anticipation: 1, strike: 6, hold: 6, settle: 8, show: false },
    { name: 'to the man cut down', at: s.tc + (6 + 4 * j) * F, wind: add(up, { twist: -.35, headYaw: .7 }), hit: add(up, { twist: .2, headYaw: s.z > 0 ? .9 : -.9, headPitch: -.2 }), anticipation: 2, strike: 5, hold: 400, show: false }] }) }; }); }
for (const s of STRUCK) s.men = lineMen(s);
// the man bowled over (a horse throws a man: cineSwordFight.knockdown)
const BOWLED = (() => { const fig = bogs[6], P = A.posesFor(fig), st = PATHS[2].at(BOWL.at), dir = [-Math.sin(st.yaw), -Math.cos(st.yaw)], yaw = facing(-dir[0], -dir[1]);
  const pre = A.act(fig, { base: A.idle(506, { base: P.ready, kinds: ['shiftFoot'], period: 1, energy: .8, carry: 'R' }), beats: [{ name: 'he sees it', at: BOWL.at - 6 * F, wind: P.ready, hit: add(P.recoil, { lean: -.1 }), anticipation: 1, strike: 4, hold: 400, show: false }] });
  const r0 = A.resolve(fig, { x: BOWL.x, z: BOWL.z, yaw, y: G0 }, pre(BOWL.at)), from0 = { x: r0.x, z: r0.z, yaw: r0.yaw, y: G0, ...r0.q };
  const fall = S.knockdown(fig, { at: BOWL.at, from: [BOWL.x, BOWL.z], dir: [dir[0] * .8 + .2, dir[1] * .8 + (BOWL.z > 0 ? .5 : -.5)], dist: 1.9, apex: .35, slide: .5, ground: G0, yaw, air: 10, from0 });
  return { fig, pre, fall, yaw, at: BOWL.at, men: [bogs[13], bogs[14]].map((f, j) => ({ fig: f, x: BOWL.x + .8 + .6 * j, z: BOWL.z + (j ? -1.9 : 2.0), yaw: EAST + (j ? .3 : -.3) })) }; })();
const ROUT_KEEP = 2;

// ================================================================== act V: the breach (the sword-fight test's acts on the field)
// Each pair is the test's own fight (createMoves): its figures stand in a group placed and turned on the field for
// the shots that show it, so the test's own solves (every contact stood by the kit) hold; its lenses are carried over.
function createPair({ q, r, at, th, testFrom, testShots, label }) {
  const grp = new T.Group(); grp.name = `the ${label} pair`; scene.add(grp);
  const MV = createSwordMoves({ balin: q, raider: r }, { GY: G0, pose: (fig, w, t, qq) => D.act(fig, w, t, qq) });
  // a dropped sword (the test's drops: the raider's sword out of his hand), found once, in the test's own frame (the group's)
  const DROP = MV.drops?.[0]; let drop = null;
  if (DROP && r.props.weapon) { MV.direct.down(MV.warp.film(DROP.at)); r.updateMatrixWorld(true); const w = r.props.weapon;
    drop = { path: A.dropPath({ from: { pos: w.getWorldPosition(v()), quat: w.getWorldQuaternion(new T.Quaternion()) }, at: DROP.at, ground: G0, dir: DROP.dir, frames: 8, far: .45 }), hand: w.parent, home: { p: w.position.clone(), q: w.quaternion.clone() } }; }
  // where the pair stands at the moment the group is placed by (the middle of the two), in the test's own frame
  const at0 = testShots[0].test; MV.direct[testShots[0].scene](at0); q.updateMatrixWorld(true); r.updateMatrixWorld(true);
  const mid = q.position.clone().add(r.position).multiplyScalar(.5);
  grp.rotation.y = th; grp.position.set(at[0], 0, at[1]).sub(mid.clone().setY(0).applyAxisAngle(v(0, 1, 0), th));
  grp.updateMatrixWorld(true);
  const toWorld = p => p.clone().applyMatrix4(grp.matrixWorld);
  const shotOf = id => testShots.find(s => s.id === id);
  const testT = (id, t) => { const s = shotOf(id); return s.test + (t - TT[id]); };
  const cam = id => { const s = shotOf(id), sh = MV.shots.find(x => Math.abs(x.at - s.cam) < 1e-3) ?? MV.shots.findLast(x => x.at <= s.cam + 1e-6);
    return (t, k) => { const c = sh.cam(testT(id, t), k); const out = { pos: toWorld(c.pos), look: toWorld(c.look), fov: c.fov, roll: c.roll ?? 0 };
      if (c.lens) out.lens = { fstop: c.lens.fstop, focus: typeof c.lens.focus === 'number' ? c.lens.focus : c.lens.focus?.isVector3 ? toWorld(c.lens.focus) : c.lens.focus };
      return out; }; };
  function dropped(testTime) {
    if (!drop) return;
    const s = MV.warp ? MV.warp(testTime) : testTime;
    const p = s >= DROP.at ? drop.path(s) : null, w = r.props.weapon;
    if (p) { if (w.parent !== grp) grp.add(w); w.position.copy(p.pos); w.quaternion.copy(p.quat); }
    else if (drop && w.parent !== drop.hand) { drop.hand.add(w); w.position.copy(drop.home.p); w.quaternion.copy(drop.home.q); }
  }
  return {
    MV, grp, q, r, cam, testT, toWorld,
    direct(id, t) { const s = shotOf(id), tt = testT(id, t); for (const f of [q, r]) if (f.parent !== grp) grp.add(f); MV.direct[s.scene](tt); if (q.props.shield) q.props.shield.visible = MV.shieldUp(tt); dropped(tt); return tt; },
    hold(scene_, tt) { for (const f of [q, r]) if (f.parent !== grp) grp.add(f); MV.direct[scene_](tt); if (q.props.shield) q.props.shield.visible = MV.shieldUp(tt); dropped(tt); },
    release() { for (const f of [q, r]) if (f.parent !== scene) scene.add(f); },
  };
}
const SWT = { clashA: 6.2667, clashB: 6.8333, apart: 7.3333, bind: 7.7333, off: 8.3667, duck5: 21.5333, cut5: 22.1667, slow5: 22.4333, block: 11.2, lean: 12.0, sweep: 12.5333, bash: 13.0667, kick: 13.5333, up3: 14.3333 };
const DUEL = createPair({ q: ally7, r: bogs[7], at: [-21.4, 2.5], th: -30 * D2R, label: 'duel', testShots: [
  { id: 'duel', scene: 'duel', test: SWT.clashA, cam: SWT.clashA }, { id: 'duel1', scene: 'duel', test: SWT.clashB, cam: SWT.clashB }, { id: 'duel5', scene: 'duel', test: SWT.apart, cam: SWT.apart },
  { id: 'duel6', scene: 'duel', test: SWT.bind, cam: SWT.bind }, { id: 'duel7', scene: 'duel', test: SWT.off, cam: SWT.off },
  { id: 'duel2', scene: 'down', test: SWT.duck5, cam: SWT.duck5 }, { id: 'duel3', scene: 'down', test: SWT.cut5, cam: SWT.cut5 }, { id: 'duel4', scene: 'down', test: SWT.slow5, cam: SWT.slow5 }] });
const BOARD = createPair({ q: balin, r: bogs[1], at: [-22.5, -5.5], th: -45 * D2R, label: 'board', testShots: [
  { id: 'board', scene: 'shield', test: SWT.block, cam: SWT.block }, { id: 'board2', scene: 'shield', test: SWT.lean, cam: SWT.lean }, { id: 'board3', scene: 'shield', test: SWT.sweep, cam: SWT.sweep },
  { id: 'board4', scene: 'shield', test: SWT.bash, cam: SWT.bash }, { id: 'board5', scene: 'shield', test: SWT.kick, cam: SWT.kick }] });
// the grass (C7): Ally 0 and Bog 8 play the test's last act, its cut that decides on frame 36 of the shot (the test's T_CUT, 22.4 s)
const GRASS = createPair({ q: ally0, r: bogs[8], at: [-11.5, 10.9], th: 0, label: 'grass', testShots: [{ id: 'grass', scene: 'down', test: 22.4 - 36 * F, cam: SWT.duck5 }] });
for (const P of [DUEL, BOARD, GRASS]) P.release();
// the runners of `runners` and the man who crosses the lens; Ally 8 through the grass
const runnerRoute = (fig, keys, o = {}) => { const rt = route(keys, { leg: fig }); return (b, t) => { const w = rt(b); pose(fig, w, t, A.runStyle(w, { carry: fig.props.shield ? 'shield' : 'heavy', weight: .6, ...o })); return w; }; };
// (Ally 8 is at x -11 as `runners` begins, 3.2 m behind its lens, and runs 5.6 m/s west: through `grass` he runs beyond the pair)
const X8 = b => -11 - 5.6 * (b - B.runners), RE = battle(END.runners);
const RUNNERS = {
  ally8: runnerRoute(ally8, [[B.grass - 1, X8(B.grass - 1), 6.6], [B.runners, X8(B.runners), 4.4], [B.runners + 2, X8(B.runners + 2), 4.3]], { who: { phase: .3 } }),
  ally2: runnerRoute(ally2, [[B.runners - 1, X8(B.runners - 1) + 2.5, 5.6], [B.runners + 3, X8(B.runners + 3) + 2.5, 5.5]], { who: { phase: 1.9 } }),
  jin1: runnerRoute(jin1, [[B.runners - 1, X8(B.runners - 1) + 1.2, 2.9], [B.runners + 3, X8(B.runners + 3) + 1.2, 2.8]], { who: { phase: 3.1, cadence: .96 } }),
  ally9: runnerRoute(ally9, [[RE - .6, -18.4, 6.6], [RE + .3, -23.2, 1.9]], { who: { phase: .9 } }),
};
// last (C9): Balin over the man he put down; Ally 7 runs up from the duel's place
const BLAST_SPOT = () => BOARD.MV.marks?.kicked?.spot;
const PBal = A.posesFor(balin);
const balinLast = A.act(balin, { base: A.idle(77, { base: A.blendPose(PBal.ready, PBal.restStand, .55, balin), kinds: ['shiftFoot', 'glance', 'chinUp'], period: 1.0, energy: 1, carry: { L: 'board', R: 'rest' } }), beats: [
  { name: 'the sword down', at: B.last + 36 * F, wind: PBal.ready, hit: A.carryArm(balin, add(PBal.restStand, { lean: .04, spine: .05 }), 'low'), anticipation: 3, top: 0, strike: 12, hold: 400, settle: 0, show: false }] });

// ================================================================== the attack act (skillTests/cameraShotsAttack.js; C1: the witch throws the fire herself)
const ATK = createAttack({ witch, thrower: witchF, archers: boltArchers, shields: fireShields }, { GY: G0, at: TT.staff, root: scene, frames: ATTACK_FRAMES,
  places: { bolt: BLAST_AT.bolt, fire: BLAST_AT.fire, witch: [-9.5, 8.0, G0], thrower: [-9.5, 8.0] },
  pose: (fig, w, t, q) => {
    // (the landing: he never holds still; a breath and a slow turn of the head toward his men)
    if (fig === qiLeader && t >= TT.landing && t < END.landing) { const u = t - TT.landing; q = { ...q, lean: (q.lean ?? 0) + .015 * Math.sin(u * 2 * PI / 1.1), spine: (q.spine ?? 0) + .015 * Math.sin(u * 2 * PI / 1.1 + 1), headYaw: (q.headYaw ?? 0) + .25 * smooth(TT.landing + .9, END.landing, t) }; }
    return D.act(fig, w, t, q);
  } });
scene.add(ATK.set);
for (let k = -.4; k <= .4; k += .2) { const a = ATK.clock(TT.staff + 1 + k * 9), b = battle(TT.staff + 1 + k * 9); if (Math.abs(a - b) > 1e-3) throw new Error(`reedford: the attack act's clock (${a}) and the film's (${b}) disagree`); }
const ATK_ID = { staff: 'staff', strike: 'strike', throw: 'throw', follow: 'follow', face: 'slow', landing: 'land' };
const atkFall = new Set([...boltArchers, ...fireShields]);

// ================================================================== the dust
const dust = A.createDustInstanced(scene, { color: 0xc9b48a, max: 600, life: .8, opacity: .5 });
const clods = A.createDustInstanced(scene, { color: 0x5e4a30, max: 200, life: .7, opacity: .7 });
for (const e of ATK.events) dust.burst?.({ ...e, t: ATK.clock.film(e.t) }, e.kind === 'land' ? 10 : 6);
for (const [i, p] of PATHS.entries()) for (const e of R.dustEvents(p, { from: KEY.wedgeGo - .3, to: B.through + 1.2, amount: 1.2 })) { dust.burst?.({ ...e, t: filmAt(e.t) }, e.n); if (i % 2 === 0 && e.strength > .3) clods.burst?.({ ...e, t: filmAt(e.t), size: .15 }, 2); }
for (const e of BATTLE.events) if (e.kind === 'land' || e.kind === 'fall') dust.burst?.({ t: filmAt(e.t), kind: 'skid', at: [e.at[0], G0, e.at[1]], dir: [1, 0], strength: e.strength * .5, n: 4, low: .2, back: .2, size: .35 }, 4);

// ================================================================== the engine's volleys (instanced, two arcs)
const AI_N = 420, WAR = AR.makeWarArrow().children[0];
const ARROW_I = new T.InstancedMesh(WAR.geometry, WAR.material, AI_N); ARROW_I.name = 'the volleys\' arrows'; ARROW_I.frustumCulled = false; ARROW_I.userData.noFrame = true; scene.add(ARROW_I);
const STREAK_I = new T.InstancedMesh(STREAK_GEO, STREAK_MAT, AI_N); STREAK_I.name = 'the volleys\' streaks'; STREAK_I.frustumCulled = false; STREAK_I.userData.noFrame = true; scene.add(STREAK_I);
const _m4 = new T.Matrix4(), _p = v(), _s = v(1, 1, 1), _qq = new T.Quaternion();
const VOLLEY = BATTLE.arrows.map(a => { const from = v(a.from[0], G0 + 1.5, a.from[2]), to = v(a.to[0], G0 + a.to[1], a.to[2]), head = unit2(to.x - from.x, to.z - from.z), down = a.into === 'body' ? 40 : 50;
  const d = v(head[0] * Math.cos(down * D2R), -Math.sin(down * D2R), head[1] * Math.cos(down * D2R)), jit = (hash(a.id, 3) - .5) * .2;
  if (a.into !== 'body') d.x += jit, d.z += (hash(a.id, 4) - .5) * .2, d.normalize();
  return { a, leave: leaveArc({ from, head, speed: 47, up: 40, release: a.t0 }), arrive: arriveArc({ to: centreFor(to, d, a.into === 'body' ? .1 : .16), head, speed: 47, down, hit: a.hitAt }), d, ground: a.into !== 'body' }; });
// (an arrow standing in the ground where the wedge rode or the foot ran is trodden flat: three in four are gone after the shock or the melee)
for (const q of VOLLEY) { const p = q.arrive.at(q.a.hitAt).pos, inBreach = p.x < -12 && p.x > -30 && Math.abs(p.z) < 14; q.trod = hash(q.a.id, 9) < .25 ? Infinity : inBreach ? KEY.shock + .5 + Math.max(0, -16 - p.x) / 14.5 : KEY.melee + 1; }
let CAM_NOW = null;
function drawVolleys(b, rate, hiddenMen) {
  let n = 0, ns = 0;
  for (const q of VOLLEY) {
    if (n >= AI_N) break; const a = q.a;
    if (b < a.t0) continue;
    let e = null;
    if (b < a.t0 + .5) e = q.leave.at(b); else if (b >= a.hitAt - 1.7 && b < a.hitAt) e = q.arrive.at(b);
    else if (b >= a.hitAt) {
      if (q.ground && (q.trod < b || (CAM_NOW && CAM_NOW.distanceToSquared(q.arrive.at(a.hitAt).pos) < 9))) continue;
      if (q.ground) { _qq.setFromUnitVectors(NEGZ, q.d); _m4.compose(q.arrive.at(a.hitAt).pos, _qq, _s); ARROW_I.setMatrixAt(n++, _m4); continue; }
      if (a.who && hiddenMen.has(a.who)) continue;
      const w = AB.arrowAt(a, b, { battle: BATTLE, ground: G0 }); if (!w) continue; _qq.setFromUnitVectors(NEGZ, v(...w.d).normalize()); _m4.compose(_p.set(...w.p), _qq, _s); ARROW_I.setMatrixAt(n++, _m4); continue;
    }
    if (!e) continue;
    _qq.setFromUnitVectors(NEGZ, e.dir); _m4.compose(e.pos, _qq, _s); ARROW_I.setMatrixAt(n++, _m4);
    const len = 47 * rate / FPS; if (len > .3 && rate >= .25 && ns < AI_N) { _qq.setFromUnitVectors(POSZ, e.dir); _m4.compose(e.pos.clone().addScaledVector(e.dir, -.46 - len / 2), _qq, v(1, 1, len)); STREAK_I.setMatrixAt(ns++, _m4); }
  }
  ARROW_I.count = n; ARROW_I.instanceMatrix.needsUpdate = true; ARROW_I.visible = n > 0; STREAK_I.count = ns; STREAK_I.instanceMatrix.needsUpdate = true; STREAK_I.visible = ns > 0;
}

// ================================================================== the shots: who is in focus, who is drawn, and every lens (section 4)
const camFlight = keys => CS.flight(keys.map(k => ({ t: k.t, pos: [k.pos[0], G0 + k.pos[1], k.pos[2]], look: [k.look[0], G0 + k.look[1], k.look[2]], fov: k.fov, roll: k.roll })));
const kOf = (id, t) => clamp((t - TT[id]) / (END[id] - TT[id]));
const uOf = (id, t) => t - TT[id];
const SHOTS = {};
const shot = (id, o) => { SHOTS[id] = { id, few: [], figs: [], men: [], ...o }; };
// ---- 1 open: along the rank's backs at head height, out and up the valley (CROWD_SHOTS S1)
{ const fl = camFlight([{ t: 0, pos: [16.8, 1.9, -3], look: [10.4, 1.5, 3], fov: 46, roll: 16 }, { t: .8, pos: [17.6, 3.2, 13], look: [9.5, 1.6, 20], fov: 46, roll: 12 }, { t: 1.45, pos: [27, 12, 22], look: [3, 1, 15], fov: 44, roll: 4 },
  { t: 2.1, pos: [56, 34, 4], look: [-10, 1, 2], fov: 40, roll: 0 }, { t: 2.75, pos: [78, 32, 0], look: [-20, 1, 0], fov: 40, roll: -1 }]);
  const cam = t => { const c = fl(t - TT.open); if (t - TT.open < 1.45) { const f = camAxes(c).fwd; return { ...c, lens: { fstop: .6, focus: c.pos.clone().addScaledVector(f, 4.5) } }; } return CS.deepLens(c, v(-4, G0 + 1, 4), 6); };
  shot('open', { cam, smear: smearOf(cam, { from: TT.open, to: TT.open + 2.1, flow: .6 }) }); }
// ---- 2 shamans
shot('shamans', { few: shamans, figs: shamans, cam: t => { const u = uOf('shamans', t); return lensFew({ pos: v(-54.4 - .3 * u, G0 + 2.05, -19.9 + .15 * u), look: v(-61.4, G0 + 3.6, -25.6), fov: 47, roll: 11 * D2R }, shamans, { behind: 8 }); } });
// ---- 3 arc: beside shaman 1's arrow on its arrival arc, flying with it
{ const ar = FIRST[1].arrive, sd = v(0, 0, 1);
  shot('arc', { cam: t => { const k = uOf('arc', t), p = ar.at(t).pos, vh = v(1, 0, 0); return { pos: p.clone().addScaledVector(vh, -3).addScaledVector(sd, 3.2).add(v(0, .8 - .3 * k, 0)), look: p.clone().addScaledVector(vh, 5).add(v(0, -.9 - 1.2 * k, 0)), fov: 50, roll: -4.6 * D2R, lens: { fstop: 16, focus: p.clone() } }; } }); }
// ---- 4 glowhit: from the gap, low, across the line
{ const base = t => { const k = kOf('glowhit', t); return { pos: v(1.6 + .35 * k, G0 + .95, 6.7), look: v(9.4, G0 + 1.3, 7.6), fov: 44, roll: 2.3 * D2R }; };
  const ic = impactCam(base, GV.map((t, j) => ({ t, weight: 1, at: FIRST[j].arrive.at(t).pos.toArray(), dir: [1, -.6, 0] })));
  const few = [ally3, ally4, ally5, ally6, archers[3]];
  shot('glowhit', { few, figs: few, men: [...MAN.shield, MAN.archer[3]], cam: (t, k) => lensFew(ic(t, k), few) }); }
// ---- 5-10: the attack act's own lenses
for (const [id, k] of Object.entries(ATK_ID)) shot(id, { atk: k, cam: ATK.cams[k], smear: ATK.shots.find(s => s.id === k)?.smear, few: [ATK.shots.find(s => s.id === k)?.subject].flat().filter(Boolean) });
// ---- 11 behind (C3, NEW): before the line's south end, low, looking north-east along and across the files
{ const few = [ally5, ally6, archers[2], archers[3], archers[7]];
  const base = t => { const u = uOf('behind', t); return { pos: v(5.9 + .1 * u, G0 + 1.25, 14.6 - .1 * u), look: v(9.6, G0 + 1.3, 10.4), fov: 44, roll: 2 * D2R }; };
  const ic = impactCam(base, [{ t: filmAt(BV.h6), weight: 2, at: [9.22, G0 + 1.3, 11.4], dir: [1, -.5, 0] }]);
  shot('behind', { few, figs: [...few, ally3, ally4, archers[0], archers[1], archers[4], archers[5], archers[6], galen], men: [...MAN.shield, ...MAN.archer], cam: (t, k) => lensFew(ic(t, k), few) }); }
// ---- 12 galen
{ const few = [galen, archers[3], archers[7], archers[2], ally5];
  shot('galen', { few, figs: [...few, ally3, ally4, ally6, archers[0], archers[1], archers[4], archers[5], archers[6]], men: [...MAN.shield, ...MAN.archer],
    cam: t => { const u = uOf('galen', t), c = { pos: v(6.3 + .1 * u, G0 + .85, 16.3), look: v(10.5, G0 + 1.85, 12.4), fov: 42, roll: -3.4 * D2R }; return lensFew(c, few, { behind: 5 }); } }); }
// ---- 13 loose
{ const few = [archers[3], archers[2], archers[7], archers[6], ally5];
  shot('loose', { few, figs: [...few, ally3, ally4, ally6, archers[0], archers[1], archers[4], archers[5], galen], men: [...MAN.shield, ...MAN.archer],
    cam: t => { const u = uOf('loose', t); return lensFew({ pos: v(5.06, G0 + 1.25, 15.77 - .3 * u), look: v(11.5, G0 + 1.3, 5.41), fov: 42, roll: 0 }, few, { behind: 5 }); } }); }
// ---- 14 draw: going in on him as he draws
{ const few = [archers[5], archers[1]];
  shot('draw', { few, figs: [...few, archers[0], archers[2], archers[4], archers[6]], men: [...MAN.shield, ...MAN.archer],
    cam: t => { const s = lerp(1.25, 1, kOf('draw', t)); return lensFew({ pos: v(12.24 - 3.3 * s, G0 + 1.6 + .4 * s, 6.61 + 2.3 * s), look: v(11.99, G0 + 1.6, 6.61), fov: 34, roll: 0 }, few, { behind: 3, min: 1.2 }); } }); }
// ---- 15 slow: the release again, slowly, in his rank (cut when his arrow reaches the top of the frame)
{ const few = SLOW_HEROES.map(i => archers[i]);
  shot('slow', { few, figs: [...few, archers[2], archers[4], archers[7], ally3, ally4, ally5], men: [...MAN.shield, ...MAN.archer], trail: true,
    cam: t => { const k = smooth(0, 1, (t - TT.slow) / 1.77); const c = { pos: v(lerp(6.25, 2.5, k), G0 + 2.2, lerp(12.75, 15.5, k)), look: v(lerp(11.0, 9.3, k), G0 + lerp(1.62, 3.6, k), lerp(9.25, 6.9, k)), fov: lerp(40, 48, k), roll: 0 };
      return lensFew(c, few, { behind: 4, min: 1.0 }); } }); }
// ---- 16 up (C5, NEW): behind the rank's south end, above its heads, turning with his arrow
{ const fl = () => SECOND.archer.sh.flight;
  shot('up', { trail: true, cam: t => { const b = battle(t), p = fl().at(Math.max(fl().release, b)).pos, ahead = fl().at(Math.max(fl().release, b) + 6 / 48).pos; const k = kOf('up', t);
    return CS.deepLens({ pos: v(14.6, G0 + 2.4, 15.8), look: ahead, fov: lerp(44, 50, k), roll: 0 }, p, 8); } }); }
// ---- 17 hit2: a three-quarter front of him from his left
{ const S2 = { x: CHU_MARK[3][0], z: CHU_MARK[3][1] }, few = [bogs[3], bogs[9], bogs[11]], H = filmAt(H3);
  const base = t => { const u = uOf('hit2', t), dn = .42 * smooth(H + 3 * F, H + 14 * F, t); return { pos: v(S2.x + 3.26 - .14 * u, G0 + 1.45 - dn, S2.z - 1.52 + .06 * u), look: v(S2.x + .23, G0 + 1.36 - .8 * dn, S2.z - .66), fov: 40, roll: 0 }; };
  const ic = impactCam(base, [{ t: H, weight: 3, at: [S2.x, G0 + 1.3, S2.z], dir: [-.7, -.6, 0] }]);
  shot('hit2', { few, figs: [...few, bogs[2], bogs[4]], cam: (t, k) => lensFew(ic(t, k), few, { behind: 3 }) }); }
// ---- 18 sky: the volley comes down
shot('sky', { figs: [bogs[2], bogs[3], bogs[4], bogs[9], bogs[11]], cam: t => { const k = kOf('sky', t); return { pos: v(-6 + .8 * k, G0 + 1.1, -14), look: v(-9 + 1.2 * k, G0 + 9.5 - 3 * k, 6), fov: 52, roll: 0, lens: { fstop: 5, focus: 22 } }; } });
// ---- 19 land (C6)
{ const few = [bogs[2], bogs[9], bogs[3], bogs[4], bogs[11]];
  const base = t => { const u = uOf('land', t); return { pos: v(-10.6 - .3 * u, G0 + 1.2, 2.1 + .08 * u), look: v(-18.5, G0 + 1.15, 8.2), fov: 54, roll: 0 }; };
  const ic = impactCam(base, [2, 4].map(k => ({ t: filmAt(chuFalls[k].at - F), weight: 1, at: [CHU_MARK[k][0], G0 + 1.3, CHU_MARK[k][1]], dir: [-.8, -.5, 0] })));
  shot('land', { few, figs: few, cam: (t, k) => lensFew(ic(t, k), few, { behind: 4 }) }); }
// ---- 20 volleys
{ const few = [ally3, archers[0], archers[4], ally4, archers[1]];
  shot('volleys', { few, figs: [...few, ally5, ally6, archers[2], archers[3], archers[5], archers[6], archers[7]], men: [...MAN.shield, ...MAN.archer],
    cam: t => { const u = uOf('volleys', t); return lensFew({ pos: v(6.9 - .25 * u, G0 + 1.3, -1.3), look: v(10.9, G0 + 1.4, 9.5), fov: 34, roll: 0 }, few, { behind: 5 }); } }); }
// ---- 21 thin, 31 pour, 48 split: the turning wide; 25 above: over the mass
const wideCam = (id, o, focus) => { const tw = CS.turningWide({ at: TT[id], len: 2.7, ...o, centre: [o.centre[0], G0, o.centre[1]] }); return t => CS.deepLens(tw(t), v(focus[0], G0 + 1, focus[1]), 6); };
shot('thin', { cam: wideCam('thin', { centre: [14, 2], az: [50, 76], r: [72, 66], h: [27, 25], fov: 38, roll: [-2, 2], drift: [-6, 0] }, [-4, 2]) });
shot('pour', { cam: wideCam('pour', { centre: [-10, 0], az: [62, 78], r: [74, 68], h: [27, 25], fov: 38, roll: [2, -2], drift: [-8, 0] }, [-14, 0]), hideUnits: ['fc1', 'fc2', 'fc3'] });
shot('split', { cam: wideCam('split', { centre: [-30, 0], az: [97, 83], r: [60, 55], h: [27, 24], fov: 40, roll: [-2, 2], drift: [-8, 0] }, [-34, 0]), hideUnits: ['fc1', 'fc2', 'fc3'] });
{ const mass = t => { const b = battle(t), a = BATTLE.where('fc1:1', b), c = BATTLE.where('fc3:4', b); return { x: (a.x + c.x) / 2, z: (a.z + c.z) / 2, dir: [-1, 0] }; };
  const over = CS.overTheMass(mass, { at: TT.above, len: 1.0, back: [34, 28], up: [42, 40], side: [2, 0], ahead: [16, 22], ground: G0 });
  const cam = t => CS.deepLens(over(t), over(t).look, 6);
  shot('above', { cam, smear: smearOf(cam, { samples: 3, flow: .6 }), hideUnits: ['fi1', 'fi2'] }); }
// ---- 22 march, 23 files
{ const c = runLens('march', 'fi1:2', { from: 8.4, to: 6.8, side: -1.4, h: .6, fov: 50, roll: .05 });
  shot('march', { few: MARCH5, figs: [...MARCH5, ally6], men: [...MAN.march, MAN.shield[3]], cam: t => lensFew(c(t), MARCH5, { behind: 4 }) }); }
{ const c = runLens('files', 'fi2:2', { from: 7.8, to: 7.0, side: -1.6, h: .75, fov: 50, rise: .5, open: 4, toward: .45 });
  shot('files', { few: FILES5, figs: FILES5, men: MAN.files, cam: t => lensFew(c(t), FILES5, { behind: 4 }) }); }
// ---- 24 horse, 26 atlens, 27 into, 28 saddle, 29 bowled, 30 through
const mid5 = (b, which) => { const P = which.map(i => pathOf(i).at(b)); return v(P.reduce((a, p) => a + p.x, 0) / P.length, 0, P.reduce((a, p) => a + p.z, 0) / P.length); };
{ const few = riders;
  shot('horse', { few, figs: riders, horses: [0, 1, 2, 3, 4], men: RIDER_MEN.base, cam: t => { const b = battle(t), k = kOf('horse', t), m0 = mid5(B.horse, [0, 1, 2, 3, 4]), back = 5.5 * k;
    return lensFew({ pos: v(m0.x - 5.0 - back, G0 + 2.15, m0.z - 6.5), look: v(m0.x + 1.8 - back, G0 + 1.55, m0.z), fov: 46, roll: 0 }, few, { behind: 8 }); } }); }
{ const few = riders;
  shot('atlens', { few, figs: riders, horses: [0, 1, 2, 3, 4], men: RIDER_MEN.base, cam: t => { const b = battle(t), k = kOf('atlens', t), p = pathOf(0).at(b), d = lerp(8.6, 7.6, k);
    return lensFew({ pos: v(p.x - d - 1.2, G0 + .65, p.z + 1.1), look: v(p.x + 2.6, G0 + 1.8, p.z + .4), fov: 46, roll: 0 }, few, { behind: 7 }); } }); }
const struckCam = (s, i, id, { d0, d1, h, back = 0, side = 1.6, lookUp = .1, lookSide = .7 }) => t => {
  const st = pathOf(i, id).at(s.tc), f = [-Math.sin(st.yaw), -Math.cos(st.yaw)], sx = s.x - st.x, sz = s.z - st.z, sn = Math.hypot(sx, sz) || 1, sv = [sx / sn, sz / sn], d = lerp(d0, d1, kOf(id, t)) + back;
  const m = v(s.x, G0, s.z);
  return { pos: v(m.x - f[0] * d + side * sv[0], G0 + h, m.z - f[1] * d + side * sv[1]), look: v(m.x + .1 * f[0] + lookSide * sv[0], G0 + 1.35 + lookUp, m.z + .1 * f[1] + lookSide * sv[1]), fov: 48, roll: 0 }; };
{ const s = STRUCK[0], few = [s.fig, ...s.men.map(q => q.fig), riders[0]], base = struckCam(s, 0, 'into', { d0: 8.3, d1: 7.7, h: 1.7, side: 1.6, lookSide: .7 });
  const ic = impactCam(base, [{ t: filmAt(s.tc), weight: 3, at: [s.x, G0 + 1.5, s.z], dir: [-.4, -.8, 0] }]);
  shot('into', { few, figs: few, horses: [0, 1, 3, 4], men: [...RIDER_MEN.base], cam: (t, k) => lensFew(ic(t, k), few, { behind: 5 }) }); }
{ const s = STRUCK[1], few = [s.fig, ...s.men.map(q => q.fig), riders[1], riders[3]], base = struckCam(s, 1, 'saddle', { d0: 6.6, d1: 6.15, h: 1.75, back: .8, side: 1.4, lookSide: -.3 });
  const ic = impactCam(base, [{ t: filmAt(s.tc), weight: 3, at: [s.x, G0 + 1.5, s.z], dir: [-.4, -.8, 0] }]);
  shot('saddle', { few, figs: few, horses: [1, 3], men: [RIDER_MEN.base[1], RIDER_MEN.saddle[3]], cam: (t, k) => lensFew(ic(t, k), few, { behind: 5 }) }); }
{ const few = [BOWLED.fig, ...BOWLED.men.map(q => q.fig), riders[2], riders[3]];
  const base = t => { const st = PATHS[2].at(BOWLED.at), f = [-Math.sin(st.yaw), -Math.cos(st.yaw)], r = [-f[1], f[0]], k = kOf('bowled', t), side = BOWL.z > 0 ? -1 : 1;
    return { pos: v(BOWL.x - f[0] * (6.3 - .4 * k) + r[0] * 4.2 * side, G0 + 1.1, BOWL.z - f[1] * (6.3 - .4 * k) + r[1] * 4.2 * side), look: v(BOWL.x + f[0] * .6, G0 + 1.25, BOWL.z + f[1] * .6), fov: 56, roll: 0 }; };
  const ic = impactCam(base, [{ t: filmAt(BOWLED.at), weight: 3, at: [BOWL.x, G0 + 1.1, BOWL.z], dir: [-.8, -.3, 0] }]);
  shot('bowled', { few, figs: few, horses: [2, 3], men: [RIDER_MEN.base[2], RIDER_MEN.bowled[3]], cam: (t, k) => lensFew(ic(t, k), few, { behind: 5 }) }); }
{ const few = [riders[0], riders[3]];
  shot('through', { few, figs: few, horses: [0, 3], men: [RIDER_MEN.base[0], 'fc1:1'], cam: t => { const k = kOf('through', t), s0 = PATHS[0].at(STOP0), a = lerp(50, 95, k) * D2R, cx = s0.x, cz = s0.z, r = 6.2;
    return lensFew({ pos: v(cx - Math.cos(a) * r * .55 - 1, G0 + 1.0, cz - Math.sin(a) * r), look: v(cx + .4, G0 + 2.0 + .5 * k, cz), fov: 45, roll: -2.3 * D2R }, few, { behind: 6 }); } }); }
// ---- 32 runin, 33 grass, 34 runners
{ const c = runLens('runin', 'fi1:1', { from: 9.0, to: 7.2, side: -1.2, h: .7, fov: 50, roll: .04 });
  shot('runin', { few: MARCH5, figs: MARCH5, men: MAN.march, cam: t => lensFew(c(t), MARCH5, { behind: 4 }) }); }
{ const few = [ally0, bogs[8], ally8];
  const base = t => { const k = kOf('grass', t); return { pos: v(-7.4 - .25 * k, G0 + .65, 14.2 - .2 * k), look: v(-11.5, G0 + 1.1, 10.6), fov: 46, roll: 0 }; };
  shot('grass', { few, figs: few, men: ['fi2:3', 'fi1:2'], pair: GRASS, cam: t => lensFew(base(t), [ally0, bogs[8]], { behind: 5 }) }); }
{ const few = [ally8, ally2, jin1];
  shot('runners', { few, figs: [...few, ally9], men: ['fi2:3', 'fi1:1', 'fi2:1', 'fi2:4'], cam: t => { const k = kOf('runners', t), w = BATTLE ? null : null, p = v(lerp(-14.2, -22.2, k), G0 + 1.1, lerp(4.6, 4.2, k)); headOf(ally8); return lensFew({ pos: p, look: headOf(ally8, .2), fov: 44, roll: 0 }, few, { behind: 6 }); } }); }
// ---- 35-42 the duel, 43-47 the board fight (the test's own lenses, carried onto the field)
for (const id of ['duel', 'duel1', 'duel5', 'duel6', 'duel7', 'duel2', 'duel3', 'duel4']) { const few = [ally7, bogs[7]], c = DUEL.cam(id);
  shot(id, { few, figs: few, pair: DUEL, men: ['fi2:2'], cam: (t, k) => { const { lens: _l, ...q } = c(t, k); return lensFew(q, few, { behind: 8, min: .12 }); } }); }   // (the pair both sharp, f/.12 at least: the plan's FOCUS; the test's own lens is in its own frame)
for (const id of ['board', 'board2', 'board3', 'board4', 'board5']) { const few = [balin, bogs[1]], c = BOARD.cam(id);
  shot(id, { few, figs: few, pair: BOARD, men: ['fi1:3'], cam: (t, k) => { const { lens: _l, ...q } = c(t, k); return lensFew(q, few, { behind: 8, min: id === 'board3' ? 1.1 : .12 }); } }); }
// ---- 49 last (C9)
const LAST = (() => { const tt = SWT.up3 + .7; BOARD.hold('shield', tt); bogs[1].updateMatrixWorld(true); balin.updateMatrixWorld(true); const body = bogs[1].hips.getWorldPosition(v()), bal = balin.getWorldPosition(v()), yaw = balin.rotation.y + BOARD.grp.rotation.y; BOARD.release();
  const D0 = DUEL.toWorld(v(0, 0, 0)), a7 = route([[B.last - .4, D0.x, D0.z], [B.last + .55, bal.x + .9, bal.z + 1.5], [B.last + 9, bal.x + .9, bal.z + 1.5]], { leg: ally7 });
  return { tt, body, bal, yaw, a7 }; })();
{ const few = [balin, ally7], V = LAST.body, u = unit2(V.x - LAST.bal.x, V.z - LAST.bal.z), p = [-u[1], u[0]];
  shot('last', { few, figs: [balin, ally7, bogs[1], bogs[7]], men: ['fi1:3', 'fi2:2'], cam: t => { const k = kOf('last', t), d = 3.4 + 1.2 - .25 * k;
    return lensFew({ pos: v(V.x + d * u[0] - 1.1 * p[0], G0 + .9, V.z + d * u[1] - 1.1 * p[1]), look: headOf(balin, .15), fov: 36, roll: 2.9 * D2R }, few, { behind: 6 }); } }); }

// ================================================================== the faces (2.7, 5.3)
const CHU_LINE = v(-20, G0 + 1.8, 4), SKY_W = v(-25, G0 + 30, 0), FIRE = v(BLAST_AT.fire[0] + .5, G0 + 1.2, BLAST_AT.fire[1] - .6);
const STRAIN = { lidU: .45, lidL: .35, browY: -.6, browTilt: 18, mouthOpen: .3, mouthW: 2.2, smile: -.5, teeth: 1, headPitch: -.04 };
const fb = (b, who, emotion, o = {}) => ({ t: filmAt(b), who, emotion, ...o });
const BAL_HIT = filmAt(battle(TT.board + 14 * F));
const script = faceScript({
  cast: { galen, tusker, balin, ally0, ally5, ally6, ally7, archer1: archers[1], archer2: archers[2], archer3: archers[3], archer5: archers[5], rider0: riders[0],
    bog3: bogs[3], bog6: bogs[6], bog7: bogs[7], bog8: bogs[8], bog9: bogs[9], bog10: bogs[10], bog11: bogs[11], ...ATK.faceCast },
  lines: story.lines, duration: story.duration, cuts: CUT.map(s => s.at),
  opening: { galen: 'resolve', tusker: 'resolve', balin: 'resolve' },
  beats: [
    ...ATK.faceBeats.map(q => (q.emotion === 'shout' ? { ...q, emotion: 'alarm' } : q)),
    // 4 glowhit (the two of the shield line the script also has later)
    { t: TT.glowhit, who: 'ally5', emotion: 'fury', snap: true }, { t: TT.glowhit + 8 * F, who: 'ally5', emotion: 'fear', look: SKY_W }, { t: TT.glowhit + 40 * F, who: 'ally5', emotion: 'resolve' },
    { t: TT.glowhit, who: 'ally6', emotion: 'fury', snap: true }, { t: TT.glowhit + 13 * F, who: 'ally6', emotion: 'alarm', look: SKY_W }, { t: TT.glowhit + 43 * F, who: 'ally6', emotion: 'fury' },
    { t: TT.glowhit, who: 'archer3', emotion: 'resolve', snap: true }, { t: TT.glowhit + 29 * F, who: 'archer3', emotion: 'alarm', look: SKY_W },
    // 11 behind
    { t: TT.behind, who: 'ally5', emotion: 'resolve', snap: true }, { t: TT.behind + 14 * F, who: 'ally5', emotion: 'alarm', look: SKY_W },
    { t: TT.behind + 29 * F, who: 'ally5', emotion: 'fear', look: ally6 }, { t: TT.behind + 44 * F, who: 'ally5', emotion: 'resolve', look: CHU_LINE },
    { t: TT.behind, who: 'ally6', emotion: 'notice', look: FIRE, snap: true }, { t: TT.behind + 20 * F, who: 'ally6', emotion: 'alarm', look: SKY_W }, { t: TT.behind + 26 * F, who: 'ally6', emotion: 'pain', blink: false },
    { t: TT.behind, who: 'archer2', emotion: 'resolve', snap: true },
    { t: TT.behind + 4 * F, who: 'archer3', emotion: 'resolve' }, { t: TT.behind + 31 * F, who: 'archer3', emotion: 'surprise', look: ally6 }, { t: TT.behind + 38 * F, who: 'archer3', emotion: 'fear' },
    { t: TT.behind + 50 * F, who: 'archer3', emotion: 'fury', look: CHU_LINE },
    // 12 galen; 13 loose
    { t: TT.galen, who: 'galen', emotion: 'resolve', look: ally6, snap: true }, { t: TT.galen + 6 * F, who: 'galen', emotion: 'resolve', look: CHU_LINE },
    { t: TT.galen, who: 'archer3', emotion: 'fury', snap: true }, { t: TT.galen + 16 * F, who: 'archer3', emotion: STRAIN }, { t: TT.loose + 8 * F, who: 'archer3', emotion: 'resolve' },
    { t: TT.galen, who: 'archer2', emotion: 'resolve', snap: true }, { t: TT.galen + 22 * F, who: 'archer2', emotion: STRAIN }, { t: TT.loose + 11 * F, who: 'archer2', emotion: 'resolve' },
    { t: TT.galen, who: 'ally5', emotion: 'resolve', look: CHU_LINE, snap: true }, { t: TT.galen + 14 * F, who: 'ally5', emotion: 'resolve', look: galen }, { t: TT.galen + 30 * F, who: 'ally5', emotion: 'resolve', look: CHU_LINE },
    // 14-15 draw, slow
    { t: TT.draw, who: 'archer5', emotion: 'resolve', snap: true }, { t: TT.draw + 4 * F, who: 'archer5', emotion: STRAIN }, { t: TM2.release - 2 * F, who: 'archer5', emotion: 'shout', amount: .5, blink: false },
    { t: TT.slow, who: 'archer5', emotion: STRAIN, tempo: 3.5, blink: false, snap: true },
    { t: TT.draw, who: 'archer1', emotion: 'resolve', snap: true }, { t: TT.draw + 12 * F, who: 'archer1', emotion: STRAIN }, { t: 24.6, who: 'archer1', emotion: 'resolve', tempo: 3.5, blink: false },
    { t: TT.slow, who: 'archer3', emotion: STRAIN, snap: true, blink: false }, { t: 24.05, who: 'archer3', emotion: 'resolve', tempo: 3.5, blink: false },
    // 17 hit2, 19 land
    { t: TT.hit2, who: 'bog3', emotion: 'surprise', look: v(-8, G0 + 9, 6.6), snap: true }, { t: filmAt(H3), who: 'bog3', emotion: 'pain', blink: false },
    { t: TT.hit2, who: 'bog9', emotion: 'resolve', snap: true }, { t: TT.hit2 + 5 * F, who: 'bog9', emotion: 'alarm', look: bogs[3] }, { t: TT.hit2 + 18 * F, who: 'bog9', emotion: 'fear' },
    { t: TT.hit2, who: 'bog11', emotion: 'resolve', snap: true }, { t: TT.hit2 + 7 * F, who: 'bog11', emotion: 'surprise', look: bogs[3] },
    { t: TT.land, who: 'bog9', emotion: 'fear', snap: true }, { t: TT.land + 30 * F, who: 'bog9', emotion: 'alarm' },
    { t: TT.land, who: 'bog11', emotion: 'fear', snap: true }, { t: TT.land + 34 * F, who: 'bog11', emotion: 'fury', look: v(10, G0 + 1.5, 8) },
    // 22 march, 23 files
    { t: TT.march, who: 'balin', emotion: 'resolve', snap: true }, { t: TT.march + 40 * F, who: 'balin', emotion: 'shout' }, { t: TT.march + 52 * F, who: 'balin', emotion: 'resolve' },
    { t: TT.march, who: 'ally0', emotion: 'fury', snap: true },
    { t: TT.files, who: 'tusker', emotion: 'resolve', look: CHU_LINE, snap: true }, { t: TT.files + 40 * F, who: 'tusker', emotion: 'notice', look: v(22, G0 + 2, -3) }, { t: TT.files + 58 * F, who: 'tusker', emotion: 'fury', look: CHU_LINE },
    { t: TT.files, who: 'ally7', emotion: 'resolve', snap: true },
    // 24-30 the lead rider; the men struck
    { t: TT.horse, who: 'rider0', emotion: 'resolve', look: CHU_LINE, snap: true }, { t: TT.horse + 8 * F, who: 'rider0', emotion: 'shout' },
    { t: TT.into, who: 'rider0', emotion: 'fury', snap: true }, { t: filmAt(CUT0.tc) - 3 * F, who: 'rider0', emotion: 'shout' }, { t: TT.through, who: 'rider0', emotion: 'shout', snap: true },
    { t: TT.into, who: 'bog10', emotion: 'fear', snap: true }, { t: filmAt(CUT0.tc), who: 'bog10', emotion: 'pain', blink: false },
    { t: TT.bowled, who: 'bog6', emotion: 'resolve', snap: true }, { t: filmAt(BOWLED.at) - 6 * F, who: 'bog6', emotion: 'alarm' }, { t: filmAt(BOWLED.at), who: 'bog6', emotion: 'pain', blink: false },
    // 32-33 runin, grass (the test's last act: his cut at the head ducked at f16, the cut that decides at f36)
    { t: TT.runin, who: 'balin', emotion: 'shout', snap: true }, { t: TT.runin, who: 'ally0', emotion: 'fury', snap: true },
    { t: TT.grass, who: 'ally0', emotion: 'resolve', snap: true }, { t: TT.grass + 14 * F, who: 'ally0', emotion: 'fear' }, { t: TT.grass + 28 * F, who: 'ally0', emotion: 'fury' }, { t: TT.grass + 33 * F, who: 'ally0', emotion: 'shout', blink: false },
    { t: TT.grass, who: 'bog8', emotion: 'fury', snap: true }, { t: TT.grass + 17 * F, who: 'bog8', emotion: 'surprise' }, { t: FINISH.grass, who: 'bog8', emotion: 'pain', tempo: 3, blink: false },
    // 35-42 the duel
    { t: TT.duel, who: 'ally7', emotion: 'resolve', snap: true }, { t: TT.duel + 10 * F, who: 'ally7', emotion: 'fury' }, { t: FINISH.duel - 4 * F, who: 'ally7', emotion: 'shout', blink: false },
    { t: TT.duel, who: 'bog7', emotion: 'fury', snap: true }, { t: TT.duel2 + 18 * F, who: 'bog7', emotion: 'surprise' }, { t: FINISH.duel, who: 'bog7', emotion: 'pain', tempo: 3, blink: false },
    // 43-47 the board fight (Balin), 49 last
    { t: TT.board, who: 'balin', emotion: 'resolve', snap: true }, { t: BAL_HIT, who: 'balin', emotion: 'pain' }, { t: TT.board2, who: 'balin', emotion: 'shout' }, { t: TT.board3, who: 'balin', emotion: 'fury' },
    { t: TT.board4, who: 'balin', emotion: 'shout' }, { t: TT.board5 + 15 * F, who: 'balin', emotion: 'resolve' },
    { t: TT.last, who: 'balin', emotion: 'resolve', look: bogs[1], snap: true }, { t: TT.last + 21 * F, who: 'balin', emotion: 'resolve', look: v(-45, G0 + 1.8, 0) }, { t: TT.last + 40 * F, who: 'balin', emotion: 'calm', amount: .8 },
    { t: TT.last, who: 'ally7', emotion: 'fury', snap: true }, { t: TT.last + 30 * F, who: 'ally7', emotion: 'resolve', look: v(-45, G0 + 1.8, 0) },
  ],
});
const SCRIPTED = new Set(Object.keys(script.tracks ?? {}));
// every other full figure: a track of the director's own faces (claudeFace names), changed in 3 frames
const track = (fig, keys) => { if (!SCRIPTED.has(fig.name)) D.expressions(fig.name, keys.map(([t, e]) => [t, e]), .1); };
track(ally3, [[0, 'fierce'], [TT.glowhit + 9 * F, 'surprised'], [TT.glowhit + 16 * F, 'strain'], [TT.glowhit + 34 * F, 'fierce'], [TT.volleys + 9 * F, 'fierce']]);
track(ally4, [[0, 'fierce'], [TT.glowhit + 11 * F, 'worried'], [TT.glowhit + 20 * F, 'strain'], [TT.glowhit + 38 * F, 'dread'], [TT.volleys, 'determined']]);
track(archers[7], [[0, 'stern'], [TT.behind, 'worried'], [TT.behind + 33 * F, 'surprised'], [TT.behind + 46 * F, 'determined'], [TT.galen + 15 * F, 'strain'], [TT.loose + 10 * F, 'determined']]);
track(archers[6], [[0, 'stern'], [TT.galen + 10 * F, 'strain'], [TT.loose + 6 * F, 'determined'], [TT.slow, 'strain']]);
track(archers[0], [[0, 'stern'], [TT.slow, 'strain'], [TT.volleys, 'strain'], [TT.volleys + 20 * F, 'determined']]);
track(archers[4], [[0, 'stern'], [TT.volleys, 'strain'], [TT.volleys + 25 * F, 'determined']]);
for (const k of [2, 4]) track(bogs[k], [[0, 'fierce'], [filmAt(chuFalls[k].at) - 2 * F, 'pained']]);
track(bogs[2], [[0, 'fierce'], [filmAt(chuFalls[2].at) - 2 * F, 'pained']]);
for (const [i, f] of MARCH5.entries()) if (f !== balin && f !== ally0) track(f, [[0, ['fierce', 'determined', 'fierce', 'fierce', 'fierce'][i]], [TT.march + (20 + 9 * i) * F, 'angry'], [TT.march + (36 + 9 * i) * F, 'fierce'], [TT.runin, 'fierce']]);
for (const [i, f] of FILES5.entries()) if (f !== tusker && f !== ally7) track(f, [[0, 'determined'], [TT.files + (30 + 8 * i) * F, i % 2 ? 'fierce' : 'stern'], [TT.runners, i === 1 ? 'angry' : 'fierce']]);
riders.forEach((r, i) => i && track(r, [[0, 'fierce'], [TT.horse + (10 + 3 * i) * F, 'angry'], [TT.atlens, 'fierce'], [TT.through, 'fierce']]));
for (const s of STRUCK) { track(s.fig, [[0, 'dread'], [filmAt(s.tc), 'pained']]); s.men.forEach((m, j) => track(m.fig, [[0, j ? 'dread' : 'fierce'], [filmAt(s.tc) + (6 + 4 * j) * F, j ? 'shock' : 'strain']])); }
BOWLED.men.forEach((m, j) => track(m.fig, [[0, 'dread'], [filmAt(BOWLED.at) + (3 + 4 * j) * F, j ? 'shock' : 'dread']]));
track(bogs[1], [[0, 'fierce'], [filmAt(battle(TT.board4 + 6 * F)), 'surprised'], [filmAt(battle(TT.board5 + 8 * F)), 'pained']]);
track(ally8, [[0, 'fierce'], [TT.runners, 'angry'], [TT.runners + 20 * F, 'fierce']]); track(ally2, [[0, 'fierce'], [TT.runners + 10 * F, 'angry']]); track(jin1, [[0, 'fierce'], [TT.runners + 15 * F, 'determined']]);
for (const [name, keys] of ATK.expressions) if (!SCRIPTED.has(name)) D.expressions(name, keys, .1);
function faces(t) { for (const a of people) if (a.visible) a.updateMatrixWorld(true); script.apply(t, undefined, { headShare: 0 }); for (const a of people) if (a.visible) nanCheck(a, 'face', { t }); }

// ================================================================== directing a frame
const CULL = new Map();
const copyHead = f => v(f.x, (f.y ?? G0) + 1.62 * (f.tall ?? 1), f.z);
/** The copies a shot leaves out for the whole shot (cullOf): one that would be read (a head of 18 px or more, blurred under a fifth of its width), or that stands inside the lens. */
function cullFor(sh) {
  if (CULL.has(sh.id)) return CULL.get(sh.id);
  const out = new Set(); CULL.set(sh.id, out);
  if (BIG.has(sh.id)) return out;
  for (const t of [TT[sh.id] + F, (TT[sh.id] + END[sh.id]) / 2, END[sh.id] - F]) {
    const c = sh.cam(t, kOf(sh.id, t)), b = battle(t), ax = camAxes(c), tan = Math.tan(c.fov * D2R / 2);
    const d = c.lens?.focus === undefined ? null : typeof c.lens.focus === 'number' ? c.lens.focus : c.lens.focus.clone().sub(c.pos).dot(ax.fwd);
    for (const u of UNITS) for (const s of BATTLE.list(u.id, b, { all: true })) {
      const p = v(s.x, G0 + 1.62, s.z), q = toScreen(c, p, 16 / 9, ax); if (!(q.z > .2)) { if (p.distanceTo(c.pos) < 2.6) out.add(s.id); continue; }
      if (Math.abs(q.x) > 1.1 || Math.abs(q.y) > 1.1) continue;
      const head = .5 / (2 * q.z * tan) * 1080, blur = d && c.lens?.fstop ? CS.blurAt(c.fov, c.lens.fstop, Math.max(.2, d), q.z) : 0;
      if ((head >= 18 && blur < .2 * head) || q.z < 2.4) out.add(s.id);
    }
  }
  return out;
}
let CROWD_SPLIT = null;
/** The copies of every unit at battle time b for a shot: copyPose for each man, his own template; the rout of C8 in `split` and `last`. */
function crowdLists(b, sh, c) {
  const lists = { chu: [], foot: [], archers: [], horse: [] }, big = BIG.has(sh.id), cull = cullFor(sh), men = new Set(big ? [] : sh.men ?? []), figs = big ? [] : (sh.figs ?? []).filter(f => f.visible);
  const figAt = figs.map(f => f.getWorldPosition(v()));
  const routAt = b >= KEY.split && (sh.id === 'split' || sh.id === 'last');
  for (const u of UNITS) {
    if (sh.hideUnits?.includes(u.id)) continue;
    const k = CROWD_OF(u);
    if (routAt && u.side === 'chu') { for (const f of fleeing(u, b)) if (!cull.has(f.id)) lists.chu.push(f); continue; }
    for (const s of BATTLE.list(u.id, b)) {
      if (BATTLE.hiddenAll.has(s.id) || men.has(s.id) || cull.has(s.id)) continue;
      if (u.kind !== 'horse' && figAt.some(p => (p.x - s.x) ** 2 + (p.z - s.z) ** 2 < .81)) continue;
      if (c && (c.pos.x - s.x) ** 2 + (c.pos.z - s.z) ** 2 < 6.8) continue;
      const f = AB.copyPose(s, { i: seedOf(s.id), t: b }); f.key = s.id; f.y = G0;
      if (u.kind === 'horse') { f.stride = clamp(s.speed / 10); f.gallop = clamp((s.speed - 6) / 6); if (s.speed > 6 && (s.cut === null || s.cut === undefined)) { f.armR = 1.5 + .5 * hash(s.idx, 3); f.elbowR = .5; } }
      if (u.kind === 'archer') f.draw = drawOf(s.id, b);
      if (u.kind === 'foot' && s.speed > 2) f.guard = Math.max(f.guard ?? 0, .3);
      lists[k].push(f);
    }
  }
  return lists;
}
/** C8: from T.split - .4 Chu's living men run for the river, each his own way (cineCrowdShots.fleeing); the dead stay the engine's. */
function fleeing(u, b) {
  const living = BATTLE.list(u.id, KEY.split, { all: true }).filter(s => !(s.dead > .5) && !BATTLE.hiddenAll.has(s.id));
  const dead = BATTLE.list(u.id, b).filter(s => s.dead > .5).map(s => { const f = AB.copyPose(s, { i: seedOf(s.id), t: b }); f.key = s.id; f.y = G0; return f; });
  if (!living.length) return dead;
  const ids = new Set(living.map(s => s.id)), front = living.reduce((a, s) => a + s.x, 0) / living.length, zm = living.reduce((a, s) => a + s.z, 0) / living.length;
  const south = zm > 0, way = south ? [-.9, .43] : [-.9, -.43], n = Math.hypot(...way);
  const unitF = { ...u, facing: [way[0] / n, way[1] / n], slots: u.slots.filter(s => ids.has(s.id)) };
  return [...dead, ...CS.fleeing(unitF, b, { from: KEY.split, at: [front, zm], fan: .45, own: .25, speed: [4.8, 6.2], weave: .5, drops: .3, looks: .3, y: G0 })];
}
let HIDDEN_MEN = new Set();
function crowdsAt(t, sh, c) {
  const b = battle(t);
  const lists = crowdLists(b, sh, c); drawCrowds(lists);
  HIDDEN_MEN = new Set([...(sh.men ?? []), ...cullFor(sh), ...BATTLE.hiddenAll]);
  CAM_NOW = c?.pos ?? null; drawVolleys(b, battle.rate(t), HIDDEN_MEN);
}
// ---- the bodies of each shot
const ACT_II_RANK = new Set(['behind', 'galen', 'loose', 'draw', 'slow', 'volleys']);
function archerExtras(id, b) {
  const X = {}, f = n => B[id] + n * F;
  if (id === 'behind') {
    X[2] = s => ({ headPitch: -.25, lean: .12 - .15 * Math.sin(PI * clamp((s - f(28)) / (4 * F))), crouch: .05 });
    X[3] = s => ({ lean: -.2 * smooth(f(31), f(34), s) * (1 - smooth(f(38), f(46), s)) + .25 * smooth(f(38), f(46), s), headYaw: .6 * smooth(f(31), f(35), s) * (1 - smooth(f(48), f(52), s)), headPitch: -.3 * smooth(f(38), f(46), s) * (1 - smooth(f(48), f(52), s)) });
    X[7] = s => ({ headPitch: .4 * (1 - smooth(f(33), f(36), s)) + .4 * smooth(f(46), f(52), s), lean: .25 * smooth(f(33), f(37), s) * (1 - smooth(f(44), f(50), s)), crouch: .15 * smooth(f(33), f(37), s) * (1 - smooth(f(44), f(50), s)), x: .3 * smooth(f(33), f(39), s) });
  }
  if (id === 'glowhit') X[3] = s => ({ headPitch: .4 * smooth(f(8), f(12), s) * (1 - smooth(f(27), f(30), s)) - .25 * smooth(f(27), f(30), s) * (1 - smooth(f(34), f(40), s)), lean: .15 * smooth(f(27), f(30), s) * (1 - smooth(f(34), f(42), s)) });
  return X;
}
function strikeScene(t) {
  const sh = SHOTS[SHOT_OF(t).id], b = battle(t); now = t;
  if (sh.id === 'shamans' || sh.id === 'arc' || (sh.id === 'open' && false)) for (const S_ of SH_SEQ) { if (sh.id === 'shamans') S_.seq.at(b, S_.body(b)); }
  if (sh.id === 'glowhit') { for (let j = 0; j < 4; j++) shieldManAt(j, b); const x = archerExtras('glowhit', b)[3]; AK[3].carry(add(rankBody[3](b), x(b))); }
  if (sh.id !== 'shamans') for (const S_ of SH_SEQ) { S_.seq.list[0].mesh.visible = false; if (S_.seq.list[0].streak) S_.seq.list[0].streak.visible = false; }
  else for (const S_ of SH_SEQ) { const s0 = S_.seq.list[0]; if (b >= TT.arc) s0.mesh.visible = false; }
  common(t, sh);
}
function attackScene(t) {
  const sh = SHOTS[SHOT_OF(t).id]; now = t;
  ATK.direct(t); planted.visible = sh.id === 'throw';
  common(t, sh, { atk: true });
}
function archersScene(t) {
  const sh = SHOTS[SHOT_OF(t).id], b = battle(t); now = t;
  if (ACT_II_RANK.has(sh.id)) {
    const X = archerExtras(sh.id, b);
    if (sh.id === 'behind') { for (const i of [0, 1, 2, 3, 4, 5, 6, 7]) { const { x: dx = 0, ...ex } = X[i] ? X[i](b) : {}, body = add(rankBody[i](b), ex); body.x += dx; AK[i].carry(body); } }
    else heroRank(b, [0, 1, 2, 3, 4, 5, 6, 7], X);
    for (let j = 0; j < 4; j++) if (sh.figs.includes(SHIELD_MEN[j])) shieldManAt(j, b);
    if (sh.id === 'behind' || sh.id === 'galen' || sh.id === 'loose') play(galen, GALEN_MARK, galenAct(b));
    if (sh.trail) TRAIL.update(SECOND.archer.sh.flight, b); else TRAIL.update(null);
  } else if (sh.id === 'up') { for (const seq of HERO_SEQ) seq.arrowsAt(b, { rate: battle.rate(t) }); TRAIL.update(SECOND.archer.sh.flight, b); }
  else { TRAIL.update(null); for (const k of [2, 3, 4, 9, 11]) chuManAt(k, b); if (sh.id === 'thin') for (const k of [2, 3, 4, 9, 11]) bogs[k].visible = false; }
  heroLeaving(b);
  common(t, sh);
}
function footScene(t) {
  const sh = SHOTS[SHOT_OF(t).id], b = battle(t); now = t;
  if (sh.id === 'march') { MARCH5.forEach((f, i) => marchRun[i](b, t)); shieldManAt(3, b); }
  if (sh.id === 'files') { FILES5.forEach((f, i) => { const k = (t - TT.files) / F, look = [40, 52, 0, 46, 0][i], back = look && k > look && k < look + 14 ? Math.sin(PI * clamp((k - look) / 14)) : 0; filesRun[i](b, t, back ? { headYaw: -1.1 * back, twist: -.3 * back } : {}); }); }
  common(t, sh);
}
function wedgeScene(t) {
  const sh = SHOTS[SHOT_OF(t).id], b = battle(t); now = t;
  for (const i of sh.horses ?? []) {
    const M = MOUNTS[i], path = pathOf(i, sh.id), st = path.at(b);
    let extra = { ...RCARRY[i] };
    const cut = i === 0 && sh.id === 'into' ? cutKeys(0, b, CUT0.tc) : i === 1 && sh.id === 'saddle' ? cutKeys(1, b, CUT1.tc) : null;
    if (cut) extra = { ...cut.arm, lean: cut.lean ?? 0, twist: cut.twist ?? 0, tilt: cut.tilt ?? 0 };
    if (sh.id === 'through') { const up = i === 0 ? smooth(STOP0, STOP0 + 9 * F, b) : smooth(STOP0 + 1.1, STOP0 + 1.4, b); extra = { ...A.blendPose(RCARRY[i], RALOFT[i], up), headYaw: i === 0 ? .5 * up : 0 }; }
    M.horse.visible = true; M.mount.ride(st, { path, hands: 'left', extra });
  }
  for (const s of STRUCK) if (sh.id === s.shot) { if (b > s.tc + F) placed(s.fig, s.fall(b)); else play(s.fig, { x: s.x, z: s.z, yaw: s.yaw }, s.act(b)); for (const m of s.men) play(m.fig, { x: m.x, z: m.z, yaw: m.yaw }, m.act(b)); }
  if (sh.id === 'bowled') { const W = BOWLED; if (b > W.at) placed(W.fig, W.fall(b)); else play(W.fig, { x: BOWL.x, z: BOWL.z, yaw: W.yaw }, W.pre(b));
    for (const m of W.men) { const P = A.posesFor(m.fig); play(m.fig, m, add(m.fig.props.shield ? P.shieldBrace : P.ready, { lean: -.1 * smooth(W.at - .3, W.at, b), twist: .2 * smooth(W.at, W.at + .3, b) })); } }
  common(t, sh);
}
function breachScene(t) {
  const sh = SHOTS[SHOT_OF(t).id], b = battle(t); now = t;
  if (sh.id === 'runin') MARCH5.forEach((f, i) => runinRun[i](b, t));
  if (sh.id === 'grass') { GRASS.direct('grass', t); RUNNERS.ally8(b, t); }
  if (sh.id === 'runners') { RUNNERS.ally8(b, t); RUNNERS.ally2(b, t); RUNNERS.jin1(b, t); if (t > END.runners - 6 * F) RUNNERS.ally9(b, t); }
  if (sh.pair && sh.pair !== GRASS) sh.pair.direct(sh.id, t);
  if (sh.id === 'last') {
    BOARD.hold('shield', LAST.tt); DUEL.hold('down', 25.5); scene.add(balin); scene.add(ally7);
    play(balin, { x: LAST.bal.x, z: LAST.bal.z, yaw: LAST.yaw }, balinLast(b));
    const a7 = LAST.a7(b);
    if ((a7.speed ?? 0) > .6) pose(ally7, a7, t, A.runStyle(a7, { carry: 'weapon', weight: .5 })); else play(ally7, { x: a7.x, z: a7.z, yaw: LAST.yaw - .35 }, add(A.posesFor(ally7).heroStand, { lean: .06 + .03 * Math.sin(t * 5), headYaw: .3 * smooth(B.last + 34 * F, B.last + 40 * F, b) }));
  }
  for (const P of [DUEL, BOARD, GRASS]) if (sh.pair !== P && !(sh.id === 'last' && (P === BOARD || P === DUEL))) P.release();
  common(t, sh);
}
const FIRE_FALLEN = new Set(['behind', 'galen', 'loose', 'march']);
function common(t, sh, { atk = false } = {}) {
  // only the figures a shot names are drawn in it (a figure the director posed for continuity but the shot leaves out goes)
  if (!atk && sh.figs?.length) { const keep = new Set(sh.figs); for (const a of people) if (a.visible && !keep.has(a)) a.visible = false; }
  const b = battle(t), c = sh.cam(t, kOf(sh.id, t)), eye = { position: c.pos };
  // what the attack act left: its scars, its fire, what its men dropped, and its fallen in the shots that face that ground
  if (!atk) { if (t >= END.landing) { if (FIRE_FALLEN.has(sh.id)) ATK.bodies('land', b); for (const d of ATK.drops) d(b); ATK.fx.update(b, eye); } else ATK.away(); }
  fx.update(b, eye);
  for (const a of people) if (a.visible) a.updateMatrixWorld(true);
  updateArrows(b, battle.rate(t), sh.id !== 'arc' && sh.id !== 'up');
  dust.update(t); clods.update(t);
  faces(t);
  crowdsAt(t, sh, c);
}
const ARCHER_MESHES = [...SH_SEQ.map(S_ => S_.seq), ...HERO_SEQ].flatMap(seq => seq.list.flatMap(sh => [sh.mesh, sh.streak].filter(Boolean)));
function reset(t, shot_) {
  for (const h of horses) h.visible = false;
  for (const m of ARCHER_MESHES) m.visible = false;
  planted.visible = false; TRAIL.update(null);
  if (shot_?.scene !== 'breach') for (const P of [DUEL, BOARD, GRASS]) P.release();
}
const directors = { strike: strikeScene, attack: attackScene, archers: archersScene, foot: footScene, wedge: wedgeScene, breach: breachScene };

// ================================================================== the shots under the look
const sourcesFor = (from, to) => [...fx.sourcesIn(battle(from), battle(to)), ...ATK.fx.sourcesIn(battle(from), battle(to))];
const lookOf = id => { const sh = SHOTS[id], kind = LOOK_KIND[id], subject = sh.few?.length ? sh.few : (t => sh.cam(t, kOf(id, t)).look);
  const more = kind ? LOOK_MORE[kind] : {}; return { name: 'natural', subject, time: 'dusk', ...DUSK, ...more, sun: { dir: SUN, color: '#ffb48c', intensity: 2.6, ...(more.sun ?? {}) }, sky: { ...DUSK.sky, ...(more.sky ?? {}) }, sources: sourcesFor(TT[id], END[id]), ...(CLOSE.has(id) ? { side: 'face' } : {}) }; };
const shots = rig.shots(CUT.map(s => ({ at: s.at, scene: s.scene, name: s.name, id: s.id, cam: SHOTS[s.id].cam, look: lookOf(s.id), ...(SHOTS[s.id].smear ? { smear: SHOTS[s.id].smear } : {}) })));

// ================================================================== sound (2.12; film time)
async function soundtrack() {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR), E = createEpicSound(ctx, { seed: 91 });
  const at = b => filmAt(b);
  E.wind(0, story.duration, { gain: .05 });
  E.strings(0, TT.staff, ['D3', 'A3', 'F4'], { gain: .03 }); E.strings(TT.staff, TT.behind - TT.staff, ['C3', 'G3', 'Eb4'], { gain: .036, trem: .2 });
  E.strings(TT.behind, TT.march - TT.behind, ['Bb2', 'F3', 'D4'], { gain: .034 }); E.strings(TT.march, TT.pour - TT.march, ['D3', 'A3', 'D4'], { gain: .036, trem: .2 }); E.strings(TT.pour, story.duration - TT.pour, ['C3', 'G3', 'C4'], { gain: .036 });
  for (let t = .4; t < TT.shamans; t += .7) E.warDrum(t, { gain: .22, pitch: .7 });
  for (const q of FIRST) { E.bowRelease(q.sh.release, { gain: .16, p: -.3 }); E.arrowBy(q.sh.release + .1, { len: .3, gain: .14 }); E.arrowHit(q.arrive.hit, 'wood', { gain: .3 }); }
  E.riser(TT.staff, 1.0, { gain: .12 }); E.boom(TT.staff + 30 * F, { gain: .3 });
  E.boom(TT.strike + 30 * F, { gain: .5 }); E.explosionBass(TT.strike + 30 * F, { gain: .4 }); E.timpani(TT.strike + 30 * F, 'D1', { gain: .3 });
  E.swish(TT.throw + 18 * F, { gain: .2, len: .3, pitch: .6 }); E.fire(TT.follow, 1.0, { gain: .12 }); E.explosionBass(TT.follow + 26 * F, { gain: .5 }); E.boom(TT.follow + 26 * F, { gain: .5 });
  E.bodyHit(ATK.times.LAND_F, { gain: .4 }); E.bodyFall(ATK.times.LAND_F + .05, { gain: .4 });
  for (const q of SECOND_GLOW) E.arrowHit(filmAt(q.arrive.hit), q === SECOND_GLOW[2] ? 'armor' : q === SECOND_GLOW[1] ? 'wood' : 'earth', { gain: .3 });
  E.bodyFall(filmAt(BV.h6) + .5, { gain: .3 }); E.grunt(filmAt(BV.h6) + .03, { gain: .14, pitch: .8, vowel: 'o', len: .3 });
  E.grunt(TT.galen + 14 * F - .1, { gain: .2, vowel: 'a', len: .4 }); E.grunt(TT.galen + 33 * F - .1, { gain: .22, pitch: 1.05, vowel: 'o', len: .32 });
  for (const seq of HERO_SEQ) for (const sh of seq.list) { const ft = filmAt(sh.release); E.bowRelease(ft, { gain: .12, p: .1 }); }
  E.bowCreak(TM2.drawAt, { len: .5, gain: .18 }); E.bowRelease(TM2.release, { gain: .3 }); E.swish(TM2.cut, { gain: .12, len: TM2.slowEnd - TM2.cut, pitch: .3 }); E.arrowHit(TM2.hit, 'armor', { gain: .5 }); E.grunt(TM2.hit + .08, { gain: .16, pitch: .8, vowel: 'o', len: .3 });

  E.arrowRain(TT.sky, 2.2, 30, { gain: .14 }); E.arrowRain(TT.volleys, 2.6, 24, { gain: .1 });
  E.march(TT.march, TT.horse, { gain: .12 }); E.steps(TT.march, TT.files + 1.2, { rate: 9, gain: .16 });
  E.warHorn(TT.files + 1.2, 1.6, 'D2', { gain: .2 }); E.warHorn(filmAt(KEY.wedgeGo) - .2, 1.2, 'F2', { gain: .18 });
  E.gallop(filmAt(KEY.wedgeGo), TT.pour, { rate: 2.5, gain: .3, riders: 16 }); E.roar(filmAt(KEY.shock) - .4, 2.2, { gain: .16 });
  for (const s of STRUCK) { E.swordClash(filmAt(s.tc), { gain: .2 }); E.bodyFall(filmAt(s.tc) + .4, { gain: .3 }); }
  E.bodyHit(filmAt(BOWLED.at), { gain: .4 }); E.bodyFall(filmAt(BOWLED.at) + .4, { gain: .35 });
  E.steps(TT.pour, TT.duel, { rate: 9, gain: .18 }); E.roar(TT.pour, 2.6, { gain: .14 }); E.melee(TT.grass, TT.split, { gain: .1 });
  for (const P of [DUEL, BOARD, GRASS]) for (const bl of P.MV.blows) { const film = (() => { for (const sp of SHOTS_FOR(P)) { const tt = bl.at - sp.test + TT[sp.id]; if (tt >= TT[sp.id] - .01 && tt < END[sp.id] + .01) return tt; } return null; })(); if (film === null) continue;
    if (bl.on === 'body') { E.bodyHit(film, { gain: .3 }); E.grunt(film + .05, { gain: .14, pitch: .8, vowel: 'o', len: .3 }); } else if (bl.on === 'board') E.shieldHit(film, { gain: .3 }); else if (bl.kind === 'kick' || bl.kind === 'bash') E.bodyHit(film, { gain: .3 }); else if (bl.on !== 'air') E.swordClash(film, { gain: .26 }); }
  E.roar(TT.split, 2.4, { gain: .16 });
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}
const SHOTS_FOR = P => (P === DUEL ? ['duel', 'duel1', 'duel5', 'duel6', 'duel7', 'duel2', 'duel3', 'duel4'] : P === BOARD ? ['board', 'board2', 'board3', 'board4', 'board5'] : ['grass']).map(id => ({ id, test: P.testT(id, TT[id]) }));

// ================================================================== Theater Mode: every full figure in a few calls (cineCompact), once, last
const compacted = compactCast([...people, ...horses], { rig, skipHidden: true });
await D.mount({ shots, directors, reset, light: () => {}, grade: () => 'none', soundtrack, wavBase64, watch: [] });

// ================================================================== for whoever reads the film after me
window.pilot.cast = people; window.pilot.crowd = () => crowdFigures(); window.pilot.THREE = T; window.pilot.fps = FPS;
window.pilot.compact = Object.assign(compactPilot(), { cast: compacted });
window.pilot.debug = { stage, rig, battle: BATTLE, shots: SHOTS, ATK, DUEL, BOARD, GRASS, ARROWS, crowds: CROWDS };
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.faceScript = script; window.pilot.times = { ...TT, KEY };
window.pilot.frameCost = t => { const info = stage.renderer.info, auto = info.autoReset; info.autoReset = false; info.reset(); window.pilot.renderFrame(t); const r = { t, calls: info.render.calls, triangles: info.render.triangles, figures: people.filter(a => shownIn(a)).length }; info.autoReset = auto; return r; };
window.pilot.camAt = t => { window.pilot.renderFrame(t); const sh = SHOTS[SHOT_OF(t).id]; for (const f of sh.few ?? []) nanCheck(f, 'after the frame', { t }); const c = sh.cam(t, kOf(sh.id, t)); const r = x => (x?.toArray ? x.toArray().map(n => +n.toFixed(3)) : x);
  return JSON.stringify({ id: sh.id, pos: r(c.pos), look: r(c.look), fov: c.fov, roll: c.roll, lens: c.lens && { fstop: c.lens.fstop, focus: r(c.lens.focus) }, few: (sh.few ?? []).map(f => [f.name, f.visible, r(headOf(f))]) }); };
window.pilot.focusAt = t => { window.pilot.renderFrame(t); const sh = SHOTS[SHOT_OF(t).id], c = { pos: stage.camera.position.clone(), look: stage.camera.getWorldDirection(v()).add(stage.camera.position), fov: stage.camera.fov, lens: sh.cam(t, kOf(sh.id, t)).lens };
  return CS.readableOf(c, { figures: people, copies: Object.values(DRAWN).flat() }); };
window.__armyTemplates = [...T_CHU, ...T_FOOT, ...T_ARCH, ...T_RIDER];
